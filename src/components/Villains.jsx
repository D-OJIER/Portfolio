import { useEffect, useRef } from 'react';
import { useGame } from '../game/GameContext';
import { world } from '../game/world';
import { playSound } from '../game/sound';

/*
 * Villains: software bugs that invade the page.
 *  - crawlers (NullPointer, Off-by-one, Memory Leak) walk along ledges and
 *    go after the wanderer when it is on the same ledge;
 *  - glitches (404, Race Condition, Merge Conflict) float through the air
 *    and drift towards the wanderer.
 * Click one to shoot it; the wanderer fights them too. Touching the
 * wanderer hurts it. At most two at a time, and none while you're reading
 * a dialog or have turned them off in the HUD.
 */

const G = 1500;
const MAX_FOES = 2;
const FIRST_SPAWN = [14000, 22000];
const NEXT_SPAWN = [26000, 45000];
const TYPES = {
  crawler: { w: 24, h: 16, hp: 2, speed: 34, names: ['NullPointer', 'Off-by-one', 'Memory Leak'] },
  glitch: { w: 22, h: 24, hp: 1, speed: 46, names: ['404', 'Race Condition', 'Merge Conflict'] },
};

const rand = (a, b) => a + Math.random() * (b - a);
const pick = (list) => list[Math.floor(Math.random() * list.length)];

// Pixel bitmaps: B = body, E = eye, L / M = legs (two frames).
const BUG = [
  '..B......B..',
  '...B....B...',
  '..BBBBBBBB..',
  '.BBEBBBBEBB.',
  'BBBBBBBBBBBB',
  '.BBBBBBBBBB.',
  '..L.L..L.L..',
  '.M.M....M.M.',
];
const GHOST = [
  '...BBBB...',
  '..BBBBBB..',
  '.BBBBBBBB.',
  '.BEEBBEEB.',
  'BBBBBBBBBB',
  'BBBBBBBBBB',
  'BBBBBBBBBB',
  'BBBBBBBBBB',
  'B.BB.BB.B.',
  '.M..M..M.M',
];
const toPath = (rows, ch) =>
  rows.flatMap((row, y) => [...row].map((c, x) => (c === ch ? `M${x} ${y}h1v1h-1z` : ''))).join('');
const SVG = {
  crawler: `<svg viewBox="0 0 12 8" shape-rendering="crispEdges"><path class="f-body" d="${toPath(BUG, 'B')}"/><path class="f-eye" d="${toPath(BUG, 'E')}"/><path class="f-legs a" d="${toPath(BUG, 'L')}"/><path class="f-legs b" d="${toPath(BUG, 'M')}"/></svg>`,
  glitch: `<svg viewBox="0 0 10 10" shape-rendering="crispEdges"><path class="f-body" d="${toPath(GHOST, 'B')}"/><path class="f-eye" d="${toPath(GHOST, 'E')}"/><path class="f-legs b" d="${toPath(GHOST, 'M')}"/></svg>`,
};

let uid = 0;

export default function Villains() {
  const { actions, foesOn } = useGame();
  const layerRef = useRef(null);
  const onRef = useRef(foesOn);
  onRef.current = foesOn;

  useEffect(() => {
    const layer = layerRef.current;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;
    let lastT = performance.now();
    let nextSpawn = performance.now() + rand(...FIRST_SPAWN);

    const view = () => ({ sx: window.scrollX, sy: window.scrollY, vw: window.innerWidth, vh: window.innerHeight });
    const blocked = () =>
      document.hidden || document.body.classList.contains('no-scroll') || document.querySelector('.start-screen');

    const announce = (type, foe) =>
      window.dispatchEvent(new CustomEvent('arcade:foe', { detail: { type, name: foe.name, by: foe.lastBy, both: foe.hitBy.size > 1 } }));

    const remove = (foe) => {
      foe.alive = false;
      world.foes.delete(foe);
      foe.el.remove();
    };

    const kill = (foe, by) => {
      if (!foe.alive) return;
      foe.lastBy = by;
      const r = foe.el.getBoundingClientRect();
      actions.defeatFoe(r.left + r.width / 2, r.top + r.height / 2, by, foe.hitBy.size > 1);
      announce('down', foe);
      remove(foe);
    };

    const spawn = () => {
      const kind = Math.random() < 0.55 ? 'crawler' : 'glitch';
      const t = TYPES[kind];
      const { sx, sy, vw, vh } = view();
      const foe = {
        id: ++uid,
        kind,
        name: pick(t.names),
        w: t.w,
        h: t.h,
        hp: t.hp,
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        ground: null,
        dir: Math.random() < 0.5 ? -1 : 1,
        alive: true,
        hitBy: new Set(),
        lastBy: null,
        bumpReady: 0,
        offscreenSince: 0,
        phase: Math.random() * Math.PI * 2,
      };
      if (kind === 'crawler') {
        const visible = world.ledges.filter((l) => l.y > sy + 90 && l.y < sy + vh - 30 && l.x2 - l.x1 > 120);
        if (!visible.length) return;
        const l = pick(visible);
        foe.x = rand(l.x1 + 10, l.x2 - foe.w - 10);
        foe.y = sy - foe.h - 8; // falls in from the top
      } else {
        const fromLeft = Math.random() < 0.5;
        foe.x = fromLeft ? world.walls.left + 4 : world.walls.right - foe.w - 4;
        foe.dir = fromLeft ? 1 : -1;
        foe.y = sy + rand(vh * 0.2, vh * 0.7);
        foe.baseY = foe.y;
      }
      const el = document.createElement('div');
      el.className = `foe foe-${kind} spawning`;
      el.innerHTML = `${SVG[kind]}<span class="foe-name">${foe.name}</span><span class="foe-hp" style="--hp:${foe.hp};--max:${foe.hp}"></span>`;
      el.setAttribute('role', 'button');
      el.setAttribute('aria-label', `${foe.name}: click to shoot`);
      el.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        e.stopPropagation();
        foe.hit(1, 'player', e.clientX < el.getBoundingClientRect().left + foe.w / 2 ? 1 : -1);
      });
      el.addEventListener('click', (e) => e.stopPropagation());
      layer.appendChild(el);
      foe.el = el;
      foe.box = () => ({ x: foe.x, y: foe.y, w: foe.w, h: foe.h });
      foe.hit = (dmg, by, dir = 0) => {
        if (!foe.alive) return;
        foe.hp -= dmg;
        foe.hitBy.add(by);
        foe.lastBy = by;
        el.style.setProperty('--hp', Math.max(0, foe.hp));
        el.classList.remove('hit');
        void el.offsetWidth;
        el.classList.add('hit');
        playSound(by === 'player' ? 'pop' : 'click');
        if (foe.hp <= 0) kill(foe, by);
        else {
          foe.vx = dir * 160;
          if (foe.kind === 'crawler') {
            foe.vy = -260;
            foe.ground = null;
          }
        }
      };
      world.foes.add(foe);
      setTimeout(() => el.classList.remove('spawning'), 2600);
      announce('spawn', foe);
    };

    const place = (foe) => {
      foe.el.style.transform = `translate(${Math.round(foe.x)}px, ${Math.round(foe.y)}px)`;
      foe.el.style.setProperty('--dir', foe.dir);
    };

    const overlap = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

    const step = (foe, dt, now) => {
      const wb = world.wanderer?.box();
      if (foe.kind === 'crawler') {
        if (foe.ground) {
          const fresh = world.ledges.find((l) => l.el === foe.ground.el);
          if (!fresh) foe.ground = null;
          else foe.ground = fresh;
        }
        if (foe.ground) {
          const g = foe.ground;
          foe.y = g.y - foe.h;
          // Chase the wanderer if it stands on the same ledge.
          if (wb && Math.abs(wb.y + wb.h - g.y) < 4 && wb.x + wb.w > g.x1 && wb.x < g.x2) {
            foe.dir = wb.x + wb.w / 2 < foe.x + foe.w / 2 ? -1 : 1;
          }
          foe.x += foe.dir * TYPES.crawler.speed * dt + foe.vx * dt;
          foe.vx *= 0.9;
          if (foe.x < g.x1) {
            foe.x = g.x1;
            foe.dir = 1;
          } else if (foe.x + foe.w > g.x2) {
            foe.x = g.x2 - foe.w;
            foe.dir = -1;
          }
        } else {
          const prev = foe.y + foe.h;
          foe.vy = Math.min(foe.vy + G * dt, 1200);
          foe.x += foe.vx * dt;
          foe.y += foe.vy * dt;
          foe.x = Math.max(world.walls.left, Math.min(world.walls.right - foe.w, foe.x));
          const fx = foe.x + foe.w / 2;
          if (foe.vy > 0) {
            const hit = world.ledges
              .filter((l) => prev <= l.y + 1 && foe.y + foe.h >= l.y && fx >= l.x1 && fx <= l.x2)
              .sort((a, b) => a.y - b.y)[0];
            if (hit) {
              foe.ground = hit;
              foe.vy = 0;
              foe.vx = 0;
            }
          }
          if (foe.y > document.documentElement.scrollHeight) remove(foe);
        }
      } else {
        // Glitch: float in a wave, drifting towards the wanderer.
        foe.phase += dt * 2.2;
        if (wb) {
          const tx = wb.x + wb.w / 2;
          if (Math.abs(tx - (foe.x + foe.w / 2)) > 30) foe.dir = tx < foe.x ? -1 : 1;
          foe.baseY += Math.sign(wb.y - 10 - foe.baseY) * 18 * dt;
        }
        foe.x += foe.dir * TYPES.glitch.speed * dt + foe.vx * dt;
        foe.vx *= 0.92;
        foe.y = foe.baseY + Math.sin(foe.phase) * 14;
        if (foe.x < world.walls.left || foe.x + foe.w > world.walls.right) foe.dir *= -1;
        foe.x = Math.max(world.walls.left, Math.min(world.walls.right - foe.w, foe.x));
      }
      // Bump into the wanderer.
      if (wb && now > foe.bumpReady && overlap(foe.box(), wb)) {
        foe.bumpReady = now + 1400;
        world.wanderer.hurt(wb.x + wb.w / 2 < foe.x + foe.w / 2 ? -1 : 1, foe.name);
        foe.vx = (foe.x + foe.w / 2 < wb.x + wb.w / 2 ? -1 : 1) * 120;
      }
      // Wander off for good if left behind.
      const { sy, vh } = view();
      const visible = foe.y + foe.h > sy && foe.y < sy + vh;
      if (!visible) {
        if (!foe.offscreenSince) foe.offscreenSince = now;
        if (now - foe.offscreenSince > 6000) remove(foe);
      } else foe.offscreenSince = 0;
      if (foe.alive) place(foe);
    };

    const frame = (now) => {
      const dt = Math.min(now - lastT, 50) / 1000;
      lastT = now;
      if (!onRef.current) {
        world.foes.forEach(remove);
      } else {
        world.foes.forEach((f) => step(f, dt, now));
        if (now > nextSpawn) {
          nextSpawn = now + rand(...NEXT_SPAWN);
          if (!blocked() && world.foes.size < MAX_FOES) spawn();
        }
      }
      raf = requestAnimationFrame(frame);
    };

    if (!reduce) raf = requestAnimationFrame(frame);
    // Let other code (and testing) summon one on demand.
    window.__summonFoe = () => onRef.current && spawn();
    return () => {
      cancelAnimationFrame(raf);
      world.foes.forEach(remove);
      delete window.__summonFoe;
    };
  }, [actions]);

  return <div className="foes" ref={layerRef} aria-live="off" />;
}
