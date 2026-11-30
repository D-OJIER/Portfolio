import { useEffect, useRef, useState } from 'react';
import { quotes } from '../data/quotes';
import { useGame } from '../game/GameContext';
import { playSound } from '../game/sound';
import WandererSprite from './Wanderer';
import { world } from '../game/world';

/*
 * The wanderer: a tiny platformer character living on the page.
 *
 * It stands on "ledges" (the top edges of cards, the floor dividers, the
 * letters of the name), walks along them, jumps between them and falls with
 * gravity, so it never covers text. Its brain is a plain if/else ladder:
 *
 *   being dragged                     -> dangle; on release, get thrown
 *   ledge vanished under it           -> fall to the next one
 *   left behind by scrolling          -> drop in from the top of the screen
 *   cursor swiped at it               -> run / jump away ("Eek!")
 *   asleep and you come back          -> wake up with a hop
 *   long quiet                        -> sit, then sleep ("z z")
 *   cursor resting nearby             -> turn, walk over, say hi
 *   otherwise, pick one:
 *     stroll along the ledge
 *     jump to another ledge on screen
 *     interact with the section below it (wiggle a skill, read a message,
 *       poke an interest card, stomp on a title, comment on a project...)
 *     look around / hop
 *
 * Also: steps on the letters of the name (they dip), cheers at cloud shots,
 * notices theme changes, and shares a quote when clicked.
 */

const W = 30;
const H = 32;
const G = 1500; // gravity, px/s^2
const WALK = 55;
const RUN = 170;
const SIT_AFTER = 13000;
const SLEEP_AFTER = 24000;
const LEDGES = '.pixel-border, .floor-head, .hero-word, .descend-btn, .soapstone-mark, .timeline .tl-pip';
const SHORT_QUOTES = quotes.filter((q) => q.text.length <= 64);

const rand = (a, b) => a + Math.random() * (b - a);
const pick = (list) => list[Math.floor(Math.random() * list.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

const OFF_DUTY_LINES = {
  ride: 'Vroom! Take me along?',
  travel: 'Where to next?',
  films: 'Popcorn, anyone?',
  music: '♪ ♫ ♪',
  games: 'Player 2, ready.',
  roms: "Flashing… don't unplug!",
  myth: 'Zeus? Is that you?',
};

const SECTION_LINES = {
  profile: ['He builds things. Good things.', 'An SDE now. Fancy.'],
  education: ['Graduated in 2026!', 'Back to school…'],
  projects: ['Ooh, quests!', 'He built all of these?'],
  contact: ['Say hi to him!', 'Go on, send a message.'],
};

function wiggle(el) {
  if (!el) return;
  el.classList.remove('wiggle');
  void el.offsetWidth;
  el.classList.add('wiggle');
  el.addEventListener('animationend', () => el.classList.remove('wiggle'), { once: true });
}

export default function Roamer() {
  const { actions } = useGame();
  const rootRef = useRef(null);
  const [bubble, setBubble] = useState(null);

  useEffect(() => {
    const root = rootRef.current;
    const body = root.querySelector('.roamer-body');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const st = {
      x: 0,
      y: -200,
      vx: 0,
      vy: 0,
      ground: null,
      mode: 'spawn', // spawn | idle | walk | run | air | sit | sleep | held
      until: 0,
      targetX: null,
      onArrive: null,
      facing: 1,
      lastActivity: performance.now(),
      offscreenSince: 0,
      mouse: { x: -999, y: -999, t: 0, nearSince: 0 },
      threatAt: 0,
      startled: false,
      steppedLetter: null,
      drag: null,
      greeted: false,
      hp: 3,
      invulnUntil: 0,
      koUntil: 0,
      attackReady: 0,
      jumpReady: 0,
      airStrike: null,
    };
    let ledges = [];
    let walls = { left: 0, right: window.innerWidth }; // page x range it may occupy
    let raf = 0;
    let lastT = performance.now();
    let lastDecision = 0;
    let lastCollect = 0;
    let bubbleTimer;

    // ---- helpers ---------------------------------------------------------
    const say = (text, ms = 2600) => {
      clearTimeout(bubbleTimer);
      setBubble(text);
      bubbleTimer = setTimeout(() => setBubble(null), ms);
    };
    const cls = (name, on) => root.classList.toggle(name, on);
    // One-shot body animations share a single slot, so they never pile up
    // (stacked classes made later rules win and animations stopped replaying).
    const ONE_SHOT = { hop: 450, land: 250, attack: 300, hurt: 500 };
    let shotTimer;
    const flash = (name) => {
      if (name in ONE_SHOT) {
        clearTimeout(shotTimer);
        Object.keys(ONE_SHOT).forEach((c) => cls(c, false));
        void root.offsetWidth;
        cls(name, true);
        shotTimer = setTimeout(() => cls(name, false), ONE_SHOT[name]);
        return;
      }
      cls(name, false);
      void root.offsetWidth;
      cls(name, true);
    };
    // Turn only when the target is clearly on the other side (no flip-flopping).
    const face = (dx) => {
      if (Math.abs(dx) > 10) st.facing = dx < 0 ? -1 : 1;
    };
    const place = () => {
      root.style.transform = `translate3d(${st.x.toFixed(1)}px, ${Math.round(st.y)}px, 0)`;
      root.style.setProperty('--face', st.facing);
    };
    const MODES = ['walking', 'running', 'air', 'sitting', 'sleeping', 'held', 'hidden'];
    const setMode = (mode, ms = 0) => {
      st.mode = mode;
      st.until = performance.now() + ms;
      MODES.forEach((c) => cls(c, false));
      const c = { walk: 'walking', run: 'running', air: 'air', sit: 'sitting', sleep: 'sleeping', held: 'held', spawn: 'hidden' }[mode];
      if (c) cls(c, true);
    };
    const view = () => ({ sx: window.scrollX, sy: window.scrollY, vw: window.innerWidth, vh: window.innerHeight });
    const feet = () => ({ fx: st.x + W / 2, fy: st.y + H });

    // ---- the world: ledges in page coordinates ---------------------------
    const collect = () => {
      const { sx, sy } = view();
      const out = [];
      for (const el of document.querySelectorAll(LEDGES)) {
        if (el.closest('.rail, .ach-backdrop, .start-screen')) continue;
        const r = el.getBoundingClientRect();
        if (r.width < 24 || r.height === 0) continue;
        let x1 = r.left;
        let x2 = r.right;
        let y = r.top;
        let kind = 'panel';
        if (el.matches('.floor-head')) {
          kind = 'line';
          const title = el.querySelector('.floor-title')?.getBoundingClientRect();
          const depth = el.querySelector('.floor-depth')?.getBoundingClientRect();
          if (title) x1 = title.right + 10;
          if (depth) x2 = depth.left - 10;
          y = r.top + r.height / 2;
        } else if (el.matches('.hero-word')) {
          kind = 'title';
          y = r.top + r.height * 0.14; // top of the letters, not the line box
        } else if (el.matches('.soapstone-mark')) {
          kind = 'stone';
        } else if (el.matches('.descend-btn')) {
          kind = 'button';
        } else {
          const tab = el.querySelector(':scope > .panel-tab')?.getBoundingClientRect();
          if (tab) x1 = Math.max(x1, tab.right + 8);
          x2 -= 22; // chamfered corner
        }
        if (x2 - x1 < W * 0.8) continue;
        out.push({ el, kind, x1: x1 + sx, x2: x2 + sx, y: y + sy, section: el.closest('section')?.id ?? kind });
      }
      ledges = out;
      world.ledges = out;
      // Walls: the inner edges of the side rails (or the screen on phones).
      const railL = document.querySelector('.rail-left')?.getBoundingClientRect();
      const railR = document.querySelector('.rail-right')?.getBoundingClientRect();
      const vw = window.innerWidth;
      walls = {
        left: sx + (railL && railL.height > railL.width ? railL.right + 4 : 4),
        right: sx + (railR && railR.height > railR.width ? railR.left - 4 : vw - 4),
      };
      world.walls = walls;
    };
    const onScreen = (l, margin = 60) => {
      const { sy, vh } = view();
      return l.y > sy + margin && l.y < sy + vh - 20;
    };
    const ledgeFor = (el) => ledges.find((l) => l.el === el);

    // ---- motion primitives -----------------------------------------------
    const walkTo = (x, mode = 'walk', onArrive = null) => {
      const g = st.ground;
      if (!g) return;
      const tx = clamp(x, g.x1 - W / 2 + 4, g.x2 - W / 2 - 4);
      if (reduce) {
        st.x = tx;
        place();
        setMode('idle', rand(1500, 3000));
        onArrive?.();
        return;
      }
      st.targetX = tx;
      st.onArrive = onArrive;
      face(tx - st.x);
      setMode(mode);
    };
    const jumpTo = (ledge, landX, then = null) => {
      const { fx, fy } = feet();
      const lx = clamp(landX, ledge.x1 + 6, ledge.x2 - 6);
      if (reduce) {
        st.ground = ledge;
        st.x = lx - W / 2;
        st.y = ledge.y - H;
        place();
        setMode('idle', 2000);
        then?.();
        return;
      }
      const dx = lx - fx;
      const dy = ledge.y - fy;
      const T = clamp(0.38 + Math.abs(dx) / 520 + Math.max(0, -dy) / 520, 0.42, 1.05);
      st.vx = dx / T;
      st.vy = (dy - 0.5 * G * T * T) / T;
      st.ground = null;
      st.facing = dx < 0 ? -1 : 1;
      st.onArrive = then;
      setMode('air');
      playSound('jump');
    };
    const hop = () => flash('hop');
    const land = (ledge) => {
      st.ground = ledge;
      st.vx = 0;
      st.vy = 0;
      st.y = ledge.y - H;
      flash('land');
      setMode('idle', rand(900, 2200));
      const done = st.onArrive;
      st.onArrive = null;
      done?.();
      if (ledge.kind === 'button') wiggle(ledge.el);
    };
    const dropIn = () => {
      const { sy } = view();
      const visible = ledges.filter((l) => onScreen(l, 90));
      if (!visible.length) return false;
      const l = pick(visible);
      st.x = rand(l.x1, l.x2 - W);
      st.y = sy - H - 10;
      st.vx = 0;
      st.vy = 0;
      st.ground = null;
      setMode('air');
      return true;
    };

    // ---- interactions with the page --------------------------------------
    const visibleIn = (sel, container) =>
      [...container.querySelectorAll(sel)].filter((el) => {
        const r = el.getBoundingClientRect();
        return r.width > 0 && r.top > 40 && r.bottom < window.innerHeight - 40;
      });
    // Walk to the point on the ledge above `el`, stomp, then do `effect`.
    const visit = (el, effect) => {
      const r = el.getBoundingClientRect();
      walkTo(r.left + window.scrollX + r.width / 2 - W / 2, 'walk', () => {
        hop();
        setTimeout(effect, 220);
      });
    };
    const interact = () => {
      const g = st.ground;
      const host = g.el.closest('section') ?? g.el;
      switch (g.kind === 'panel' ? g.section : g.kind) {
        case 'title': {
          walkTo(st.x < (g.x1 + g.x2) / 2 ? g.x2 : g.x1);
          if (!st.greeted) {
            st.greeted = true;
            say('Nice name.', 1800);
          }
          return true;
        }
        case 'stone': {
          const stone = g.el.closest('.soapstone');
          if (stone && !stone.classList.contains('read')) {
            hop();
            say('…a message.', 2200);
            setTimeout(() => g.el.click(), 300);
          } else say('Already read this one.', 1800);
          return true;
        }
        case 'button':
          hop();
          wiggle(g.el);
          say('Down we go!', 1600);
          return true;
        case 'skills': {
          const items = visibleIn('.skill-list li', host);
          if (!items.length) return false;
          const it = pick(items);
          visit(it, () => {
            wiggle(it);
            say(`${it.textContent}? Neat.`, 2200);
          });
          return true;
        }
        case 'interests': {
          const items = visibleIn('.quest-cloud li', host);
          if (!items.length) return false;
          const it = pick(items);
          visit(it, () => {
            wiggle(it);
            say(/bike/i.test(it.textContent) ? 'Bike rides? Take me along!' : `${it.textContent}. Good taste.`, 2400);
          });
          return true;
        }
        case 'offduty': {
          const cards = visibleIn('.od-card', host);
          if (!cards.length) return false;
          const card = pick(cards);
          visit(card, () => {
            card.classList.add('poked');
            setTimeout(() => card.classList.remove('poked'), 2600);
            say(OFF_DUTY_LINES[card.className.match(/od-(\w+)/)?.[1]] ?? 'Ooh.', 2400);
          });
          return true;
        }
        case 'repos': {
          const cards = visibleIn('.repo-card', host);
          if (!cards.length) return false;
          const card = pick(cards);
          visit(card, () => {
            wiggle(card);
            const name = card.querySelector('h3')?.textContent ?? 'this one';
            say(pick([`${name}? Let's play.`, `${name}. Classic.`, 'So many quests…']), 2200);
          });
          return true;
        }
        default: {
          const lines = SECTION_LINES[g.section];
          const heading = host.querySelector('h2');
          hop();
          wiggle(heading);
          say(lines ? pick(lines) : pick(['Hm.', '…', 'Hello down there.']), 2000);
          return true;
        }
      }
    };

    // ---- combat -------------------------------------------------------------
    const nearestFoe = (x, y) => {
      const { sy, vh } = view();
      let best = null;
      let bestD = 420;
      world.foes.forEach((f) => {
        if (!f.alive) return;
        const b = f.box();
        if (b.y + b.h < sy || b.y > sy + vh) return;
        const d = Math.hypot(b.x + b.w / 2 - x, b.y + b.h - y);
        if (d < bestD) {
          best = f;
          bestD = d;
        }
      });
      return best;
    };
    const showHearts = () => {
      root.style.setProperty('--hearts', st.hp);
      flash('show-hearts');
    };
    const hurt = (dir) => {
      const now = performance.now();
      if (now < st.invulnUntil || st.mode === 'held' || st.mode === 'spawn' || now < st.koUntil) return;
      st.invulnUntil = now + 1300;
      st.hp -= 1;
      showHearts();
      flash('hurt');
      st.ground = null;
      st.vx = dir * 230;
      st.vy = -380;
      setMode('air');
      if (st.hp <= 0) {
        st.koUntil = now + 2800;
        cls('ko', true);
        say('…ugh.', 1600);
        actions.wandererEvent('knocked-out');
        setTimeout(() => {
          cls('ko', false);
          st.hp = 3;
          showHearts();
          say(pick(["I'm fine!", 'Again!', 'Round two.']), 1400);
        }, 2800);
      } else say(pick(['Ow!', 'Oof!', 'Hey!']), 900);
    };
    world.wanderer = { box: () => ({ x: st.x, y: st.y, w: W, h: H }), hurt };

    // ---- brain --------------------------------------------------------------
    const decide = (now) => {
      if (st.mode === 'held') return;
      const { sx, sy, vw, vh } = view();
      const visible = st.x + W > sx && st.x < sx + vw && st.y + H > sy && st.y < sy + vh;

      if (st.mode === 'spawn') {
        if (document.querySelector('.start-screen')) {
          st.until = now + 700; // let the intro finish first
          return;
        }
        if (now > st.until && dropIn()) say(pick(['Hello!', 'Hi there.', '*lands*']), 1500);
        return;
      }
      if (!visible) {
        if (!st.offscreenSince) st.offscreenSince = now;
        if (now - st.offscreenSince > 1100 && dropIn()) st.offscreenSince = 0;
        return;
      }
      st.offscreenSince = 0;
      if (!st.ground) return; // in the air: physics handles it
      if (now < st.koUntil) return; // knocked out

      const { fx: wx, fy: wy } = feet();
      // Villains on screen: hunt them down.
      const foe = nearestFoe(wx, wy);
      if (foe && st.mode !== 'held') {
        if (st.mode === 'sleep' || st.mode === 'sit') {
          say('!', 700);
          hop();
          setMode('idle');
        }
        const b = foe.box();
        const ex = b.x + b.w / 2;
        const ey = b.y + b.h;
        const dx = ex - wx;
        const dy = ey - wy;
        face(dx);
        place();
        if (Math.abs(dx) < 34 && Math.abs(dy) < 36) {
          if (now > st.attackReady) {
            st.attackReady = now + 650;
            flash('attack');
            setTimeout(() => {
              const bb = foe.box();
              if (Math.abs(bb.x + bb.w / 2 - (st.x + W / 2)) < 46 && Math.abs(bb.y + bb.h - (st.y + H)) < 50) {
                foe.hit(1, 'wanderer', st.facing);
              }
            }, 140);
          }
          return;
        }
        // Glitch hovering just above: leap at it.
        if (dy < -24 && Math.abs(dx) < 70 && now > st.attackReady) {
          st.attackReady = now + 1000;
          st.vx = dx * 2.2;
          st.vy = -Math.min(760, Math.sqrt(2 * G * (-dy + 24)));
          st.ground = null;
          st.airStrike = foe;
          setMode('air');
          flash('attack');
          playSound('jump');
          return;
        }
        const g = st.ground;
        if (ex > g.x1 - 10 && ex < g.x2 + 10 && Math.abs(dy) < 60) {
          if (st.mode !== 'run' || Math.abs((st.targetX ?? 0) - (ex - W / 2)) > 24) walkTo(ex - st.facing * 18 - W / 2, 'run');
          return;
        }
        if (foe.ground && foe.ground.el !== g.el && now > st.jumpReady) {
          st.jumpReady = now + 1400;
          jumpTo(foe.ground, ex - st.facing * 30);
          return;
        }
        if (st.mode !== 'run') walkTo(ex - W / 2, 'run');
        return;
      }

      const { fx, fy } = feet();
      const m = st.mouse;
      const dist = Math.hypot(m.x + sx - fx, m.y + sy - (fy - H / 2));
      const idleFor = now - st.lastActivity;

      // Cursor swiped at it: run or jump away.
      if (now - st.threatAt < 500 && st.mode !== 'run') {
        st.threatAt = 0;
        say(pick(['Eek!', '!!', 'Hey!']), 1000);
        if (!st.startled) {
          st.startled = true;
          actions.wandererEvent('startled');
        }
        const away = m.x + sx < fx ? 1 : -1;
        const g = st.ground;
        const room = away > 0 ? g.x2 - fx : fx - g.x1;
        if (room > 90) walkTo(fx + away * Math.min(room - 10, 220) - W / 2, 'run');
        else {
          const escape = ledges
            .filter((l) => l !== g && onScreen(l) && Math.abs(l.y - fy) < 320)
            .sort((a, b) => Math.abs(a.y - fy) - Math.abs(b.y - fy))[0];
          if (escape) jumpTo(escape, away > 0 ? escape.x1 + 40 : escape.x2 - 40);
          else hop();
        }
        return;
      }
      if (st.mode === 'walk' || st.mode === 'run') return;

      if (st.mode === 'sleep') {
        if (idleFor < 500) {
          say('…! Oh, hi.', 1400);
          hop();
          setMode('idle', 1200);
        }
        return;
      }
      if (st.mode === 'sit' && idleFor < 1000) {
        setMode('idle', 500);
        return;
      }
      if (idleFor > SLEEP_AFTER) {
        setMode('sleep');
        actions.wandererEvent('night-watch');
        return;
      }
      if (idleFor > SIT_AFTER) {
        if (st.mode !== 'sit') setMode('sit');
        return;
      }

      // Cursor resting nearby: come over and say hi.
      if (dist < 180 && now - m.t > 500) {
        face(m.x + sx - fx);
        place();
        if (!m.nearSince) m.nearSince = now;
        if (now - m.nearSince > 1000) {
          m.nearSince = now + 6000;
          const g = st.ground;
          const cx = m.x + sx;
          if (cx > g.x1 && cx < g.x2 && Math.abs(cx - fx) > 60) walkTo(cx - st.facing * 46 - W / 2);
          else hop();
          say(pick(['Hi!', '?', 'Oh, hello.', 'Need something?']), 1300);
        }
        return;
      }
      m.nearSince = 0;
      if (now < st.until) return;

      const roll = Math.random();
      const g = st.ground;
      if (roll < 0.3 && g.x2 - g.x1 > 120) {
        walkTo(rand(g.x1, g.x2 - W));
        return;
      }
      if (roll < 0.55) {
        const options = ledges.filter(
          (l) => l !== g && onScreen(l) && Math.abs((l.x1 + l.x2) / 2 - fx) < 520 && l.y - fy > -200 && l.y - fy < 380,
        );
        if (options.length) {
          const l = pick(options);
          jumpTo(l, clamp(fx, l.x1 + 20, l.x2 - 20) + rand(-60, 60));
          return;
        }
      }
      if (roll < 0.85 && interact()) {
        st.until = now + rand(2500, 4500);
        return;
      }
      if (Math.random() < 0.5) {
        st.facing = -st.facing;
        place();
      } else hop();
      setMode('idle', rand(1500, 3500));
    };

    // ---- physics, every frame -------------------------------------------
    const stepLetters = () => {
      const g = st.ground;
      let letter = null;
      if (g && g.kind === 'title' && st.mode !== 'air') {
        const { fx } = feet();
        letter = [...g.el.children].find((el) => {
          const r = el.getBoundingClientRect();
          return fx >= r.left + window.scrollX && fx <= r.right + window.scrollX;
        });
      }
      if (letter !== st.steppedLetter) {
        st.steppedLetter?.classList.remove('stepped');
        letter?.classList.add('stepped');
        st.steppedLetter = letter;
      }
    };

    const frame = (now) => {
      const dt = Math.min(now - lastT, 50) / 1000;
      lastT = now;
      if (now - lastCollect > 450) {
        lastCollect = now;
        collect();
        // Keep standing on the same element even if it moved.
        if (st.ground) {
          const again = ledgeFor(st.ground.el);
          const { fx } = feet();
          if (!again || fx < again.x1 - 4 || fx > again.x2 + 4) {
            st.ground = null;
            setMode('air');
          } else st.ground = again;
        }
      }

      if (st.mode !== 'held' && st.mode !== 'spawn') {
        if (st.ground) {
          st.y = st.ground.y - H;
          if (st.targetX !== null && (st.mode === 'walk' || st.mode === 'run')) {
            const speed = st.mode === 'run' ? RUN : WALK;
            const d = st.targetX - st.x;
            if (Math.abs(d) <= speed * dt) {
              st.x = st.targetX;
              st.targetX = null;
              setMode('idle', rand(1200, 3200));
              const done = st.onArrive;
              st.onArrive = null;
              done?.();
            } else st.x += Math.sign(d) * speed * dt;
          }
        } else {
          const prevFy = st.y + H;
          st.vy = Math.min(st.vy + G * dt, 1400);
          st.x += st.vx * dt;
          st.y += st.vy * dt;
          // Bounce off the walls.
          if (st.x < walls.left) {
            st.x = walls.left;
            st.vx = Math.abs(st.vx) * 0.45;
          } else if (st.x + W > walls.right) {
            st.x = walls.right - W;
            st.vx = -Math.abs(st.vx) * 0.45;
          }
          const { fx, fy } = feet();
          if (st.airStrike) {
            const b = st.airStrike.box();
            if (!st.airStrike.alive) st.airStrike = null;
            else if (st.x < b.x + b.w && st.x + W > b.x && st.y < b.y + b.h && st.y + H > b.y) {
              st.airStrike.hit(1, 'wanderer', st.facing);
              st.airStrike = null;
            }
          }
          if (st.vy > 0) {
            const hit = ledges
              .filter((l) => prevFy <= l.y + 1 && fy >= l.y && fx >= l.x1 && fx <= l.x2)
              .sort((a, b) => a.y - b.y)[0];
            if (hit) land(hit);
          }
          if (st.y > document.documentElement.scrollHeight) dropIn();
        }
        place();
      }
      stepLetters();

      if (now - lastDecision > 280) {
        lastDecision = now;
        decide(now);
      }
      raf = requestAnimationFrame(frame);
    };

    // ---- senses -------------------------------------------------------------
    const onMove = (e) => {
      const now = performance.now();
      const m = st.mouse;
      const dt = Math.max(1, now - m.t);
      const speed = (Math.hypot(e.clientX - m.x, e.clientY - m.y) / dt) * 1000;
      m.x = e.clientX;
      m.y = e.clientY;
      m.t = now;
      st.lastActivity = now;
      const r = body.getBoundingClientRect();
      const d = Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2));
      if (speed > 900 && d < 120 && !st.drag) st.threatAt = now;
      const look = clamp((e.clientX - (r.left + r.width / 2)) / 160, -1, 1) * st.facing;
      root.style.setProperty('--look', look.toFixed(2));
    };
    const onActivity = () => {
      st.lastActivity = performance.now();
    };
    const onPop = (e) => {
      st.lastActivity = performance.now();
      const r = root.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight || !st.ground) return;
      st.facing = e.detail.x < r.left ? -1 : 1;
      place();
      hop();
      say(pick(['Nice shot!', 'Whoa!', 'Again!', '★']), 1400);
    };
    const onFoe = (e) => {
      const { type, name, by, both } = e.detail;
      st.lastActivity = performance.now();
      if (type === 'spawn') {
        if (st.ground) hop();
        say(pick([`A wild ${name}!`, `${name}?! Not on my watch.`, `Look out: ${name}!`]), 2000);
      } else if (both) say('Teamwork!', 1400);
      else if (by === 'player') say(pick(['Nice shot!', 'Squashed!', 'Thanks!']), 1300);
      else say(pick(['Got it!', 'Debugged.', 'Bug fixed.']), 1300);
    };
    window.addEventListener('arcade:foe', onFoe);
    const onSummon = () => {
      if (st.ground) hop();
      say(pick(['Summoned!', 'A new ally?', 'He will answer.']), 1800);
    };
    window.addEventListener('arcade:summon', onSummon);
    const themeWatch = new MutationObserver(() => {
      if (st.ground && st.mode !== 'sleep') {
        hop();
        say(pick(['Ooh, new colours.', 'Fancy.', 'I like this one.']), 1600);
      }
    });
    themeWatch.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

    // Pick up, drag and throw; a click without dragging is a poke.
    const onDown = (e) => {
      e.preventDefault();
      body.setPointerCapture(e.pointerId);
      st.drag = {
        sx: e.pageX,
        sy: e.pageY,
        ox: e.pageX - st.x,
        oy: e.pageY - st.y,
        moved: 0,
        vx: 0,
        vy: 0,
        t: performance.now(),
        px: e.pageX,
        py: e.pageY,
      };
    };
    const onDrag = (e) => {
      const d = st.drag;
      if (!d) return;
      d.moved = Math.max(d.moved, Math.hypot(e.pageX - d.sx, e.pageY - d.sy));
      if (d.moved < 6) return;
      if (st.mode !== 'held') {
        st.ground = null;
        setMode('held');
        say(pick(['Whoa!', 'Put me down!', 'Hey!']), 1400);
      }
      const now = performance.now();
      const dt = Math.max(1, now - d.t) / 1000;
      d.vx = d.vx * 0.6 + ((e.pageX - d.px) / dt) * 0.4;
      d.vy = d.vy * 0.6 + ((e.pageY - d.py) / dt) * 0.4;
      d.t = now;
      d.px = e.pageX;
      d.py = e.pageY;
      st.x = e.pageX - d.ox;
      st.y = e.pageY - d.oy;
      place();
    };
    const onUp = () => {
      const d = st.drag;
      st.drag = null;
      st.lastActivity = performance.now();
      if (!d) return;
      if (d.moved < 6) {
        if (st.mode === 'sleep') setMode('idle', 1500);
        hop();
        playSound('jump');
        const q = pick(SHORT_QUOTES);
        actions.quoteRead(q.text);
        say(q.text, 4200);
        actions.pokeWanderer();
        return;
      }
      st.vx = clamp(d.vx, -900, 900);
      st.vy = clamp(d.vy, -900, 900);
      setMode('air');
      if (d.moved > 40) actions.wandererEvent('air-mail');
    };

    setMode('spawn', 900);
    collect();
    raf = requestAnimationFrame(frame);
    window.addEventListener('mousemove', onMove, { passive: true });
    window.addEventListener('scroll', onActivity, { passive: true });
    window.addEventListener('keydown', onActivity);
    window.addEventListener('touchstart', onActivity, { passive: true });
    window.addEventListener('arcade:pop', onPop);
    body.addEventListener('pointerdown', onDown);
    body.addEventListener('pointermove', onDrag);
    body.addEventListener('pointerup', onUp);
    body.addEventListener('pointercancel', onUp);

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(bubbleTimer);
      themeWatch.disconnect();
      window.removeEventListener('arcade:foe', onFoe);
      window.removeEventListener('arcade:summon', onSummon);
      world.wanderer = null;
      st.steppedLetter?.classList.remove('stepped');
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('scroll', onActivity);
      window.removeEventListener('keydown', onActivity);
      window.removeEventListener('touchstart', onActivity);
      window.removeEventListener('arcade:pop', onPop);
      body.removeEventListener('pointerdown', onDown);
      body.removeEventListener('pointermove', onDrag);
      body.removeEventListener('pointerup', onUp);
      body.removeEventListener('pointercancel', onUp);
    };
  }, [actions]);

  return (
    <div className="roamer hidden" ref={rootRef}>
      <button type="button" className="roamer-body" aria-label="The wanderer: click to talk, drag to throw">
        <WandererSprite className="wanderer-sprite" />
      </button>
      <span className="roamer-hearts" aria-hidden="true">
        <i />
        <i />
        <i />
      </span>
      <span className="roamer-z" aria-hidden="true">
        z<span>z</span>
      </span>
      {bubble && (
        <span className="roamer-bubble" role="status">
          {bubble}
        </span>
      )}
    </div>
  );
}
