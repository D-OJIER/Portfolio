import { useEffect, useMemo, useRef, useState } from 'react';
import { projects } from '../../data/portfolio';
import { useGame } from '../../game/GameContext';
import ProjectGeometry from '../geometry/ProjectGeometry';
import MockScreen from '../geometry/MockScreens';
import Icon from '../Icon';
import snapshot from '../../data/repos.json';
import { useRepos } from '../../hooks/useRepos';

const HOVER_DELAY = 140; // ms before a hovered card expands (avoids flicker)

const SCROLL_SPEED = 28; // px per second
const END_PAUSE = 1400; // ms to rest at each end

// Screens auto-scroll back and forth while the card is open. The native
// scrollbar is hidden and replaced by a pixel track you can click or drag.
function Screens({ screens, active }) {
  const stripRef = useRef(null);
  const holdRef = useRef(false);
  const [bar, setBar] = useState({ size: 1, pos: 0 });
  const hasMock = screens.some((s) => !s.image);

  useEffect(() => {
    const el = stripRef.current;
    const measure = () => {
      const max = el.scrollWidth - el.clientWidth;
      setBar({ size: Math.min(1, el.clientWidth / el.scrollWidth), pos: max > 0 ? el.scrollLeft / max : 0 });
    };
    measure();
    el.addEventListener('scroll', measure, { passive: true });
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => {
      el.removeEventListener('scroll', measure);
      ro.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!active || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const el = stripRef.current;
    let raf;
    let lastT = performance.now();
    let pauseUntil = lastT + 900;
    let dir = 1;
    let pos = el.scrollLeft;
    const tick = (now) => {
      const dt = Math.min(now - lastT, 64);
      lastT = now;
      const max = el.scrollWidth - el.clientWidth;
      if (max > 2 && !holdRef.current && now > pauseUntil) {
        pos += (dir * SCROLL_SPEED * dt) / 1000;
        if (pos >= max) {
          pos = max;
          dir = -1;
          pauseUntil = now + END_PAUSE;
        } else if (pos <= 0) {
          pos = 0;
          dir = 1;
          pauseUntil = now + END_PAUSE;
        }
        el.scrollLeft = pos;
      } else {
        pos = el.scrollLeft; // follow manual scrolling
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [active]);

  const hold = (on) => () => {
    holdRef.current = on;
  };

  // Click or drag on the track to move.
  const seek = (e) => {
    const el = stripRef.current;
    const track = e.currentTarget.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - track.left) / track.width));
    el.scrollLeft = ratio * (el.scrollWidth - el.clientWidth);
  };
  const onTrackDown = (e) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    holdRef.current = true;
    seek(e);
  };
  const onTrackMove = (e) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) seek(e);
  };
  const onTrackUp = () => {
    holdRef.current = false;
  };
  const step = (dir) => {
    const el = stripRef.current;
    el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: 'smooth' });
  };

  const scrollable = bar.size < 0.99;

  return (
    <div className="project-screens">
      <div
        className="screen-strip"
        ref={stripRef}
        onPointerEnter={hold(true)}
        onPointerLeave={hold(false)}
        onTouchStart={hold(true)}
        onTouchEnd={() => setTimeout(hold(false), 2000)}
        onFocus={hold(true)}
        onBlur={hold(false)}
      >
        {screens.map((screen) => (
          <figure className="screen" key={screen.label}>
            {screen.image ? (
              <img src={screen.image} alt={screen.label} loading="lazy" />
            ) : (
              <MockScreen id={screen.mock} />
            )}
            <figcaption>{screen.label}</figcaption>
          </figure>
        ))}
      </div>
      <div className="strip-footer">
        {scrollable && (
          <>
            <button type="button" className="strip-step" onClick={() => step(-1)} aria-label="Previous screens">
              ◄
            </button>
            <div
              className="strip-track"
              onPointerDown={onTrackDown}
              onPointerMove={onTrackMove}
              onPointerUp={onTrackUp}
              onPointerCancel={onTrackUp}
              aria-hidden="true"
            >
              <span
                className="strip-thumb"
                style={{ width: `${bar.size * 100}%`, left: `${bar.pos * (1 - bar.size) * 100}%` }}
              />
            </div>
            <button type="button" className="strip-step" onClick={() => step(1)} aria-label="Next screens">
              ►
            </button>
          </>
        )}
        {hasMock && <span className="screen-note">Mock-up</span>}
      </div>
    </div>
  );
}

// ---- Every documented GitHub repo joins the featured projects -------------
const FEATURED_REPOS = new Set(['rentease', '1campus']);
const pretty = (name) => name.replace(/[-_]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()).trim();
const githubCard = (name) => `https://opengraph.githubassets.com/1/${snapshot.user}/${name}`;
const siteShot = (url) => `https://s0.wp.com/mshots/v1/${encodeURIComponent(url)}?w=900&h=560`;

// Pick an emblem that hints at what the repo does.
function emblemFor(repo) {
  const text = `${repo.name} ${repo.description}`.toLowerCase();
  if (/video|webrtc|detect|observer|camera/.test(text)) return 'radar';
  if (/analytic|dashboard|data|metric|insight/.test(text)) return 'bars';
  if (/progress|growth|level|campaign|evolution/.test(text)) return 'ascend';
  if (/crossword|word|puzzle|rune|game/.test(text)) return 'letters';
  if (/social|chat|community|campus/.test(text)) return 'hub';
  return 'code';
}

function repoToProject(repo) {
  const screens = [];
  if (repo.homepage) screens.push({ label: 'Live site', image: siteShot(repo.homepage) });
  screens.push({ label: 'On GitHub', image: githubCard(repo.name), wide: true });
  return {
    name: pretty(repo.name),
    description: repo.description,
    geometry: emblemFor(repo),
    tags: [repo.language, ...(repo.topics ?? []).slice(0, 2)].filter(Boolean),
    repo: repo.url,
    live: repo.homepage,
    screens,
  };
}

const TRACK_SPEED = 26; // px per second
const TRACK_PAUSE = 1600; // ms at each end

export default function Projects() {
  const { actions } = useGame();
  const { repos } = useRepos();
  const [active, setActive] = useState(null);
  const timer = useRef(null);
  const trackRef = useRef(null);
  const hoverRef = useRef(false);

  const items = useMemo(
    () => [
      ...projects.items,
      ...repos
        .filter((r) => r.description && !FEATURED_REPOS.has(r.name.toLowerCase()))
        .sort((a, b) => Date.parse(b.pushedAt) - Date.parse(a.pushedAt))
        .map(repoToProject),
    ],
    [repos],
  );
  const hidden = repos.filter((r) => !r.description).length;

  useEffect(() => () => clearTimeout(timer.current), []);

  // The row drifts sideways by itself; it pauses only while a project is
  // hovered (or open on touch), and rests briefly at each end.
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const el = trackRef.current;
    let raf;
    let last = performance.now();
    let dir = 1;
    let pauseUntil = last + 1200;
    let pos = el.scrollLeft;
    const tick = (now) => {
      const dt = Math.min(now - last, 64);
      last = now;
      const max = el.scrollWidth - el.clientWidth;
      const held = hoverRef.current || active !== null;
      if (max > 2 && !held && now > pauseUntil) {
        pos += (dir * TRACK_SPEED * dt) / 1000;
        if (pos >= max) {
          pos = max;
          dir = -1;
          pauseUntil = now + TRACK_PAUSE;
        } else if (pos <= 0) {
          pos = 0;
          dir = 1;
          pauseUntil = now + TRACK_PAUSE;
        }
        el.scrollLeft = pos;
      } else pos = el.scrollLeft; // follow manual scrolling
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [active]);

  const open = (i, delay = 0) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setActive(i);
      actions.projectSeen(items[i].name, Math.min(items.length, 3));
      // Keep the opened card in view.
      const card = trackRef.current?.children[i];
      card?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' });
    }, delay);
  };
  const close = () => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setActive(null), HOVER_DELAY);
  };

  return (
    <section id="projects" className="pixel-border" data-tab="B4 · Quests">
      <span className="panel-tab">B4 · Quests</span>
      <div className="projects-head">
        <h2>{projects.title}</h2>
        <p className="kicker">
          {items.length} quests · synced with GitHub
        </p>
      </div>
      <div
        className={active === null ? 'project-grid project-track' : 'project-grid project-track has-active'}
        ref={trackRef}
        onPointerLeave={(e) => {
          if (e.pointerType !== 'mouse') return;
          hoverRef.current = false;
          close();
        }}
      >
        {items.map((project, i) => {
          const isActive = active === i;
          return (
            <article
              className={isActive ? 'project-item active' : 'project-item'}
              key={project.name}
              onPointerEnter={(e) => {
                if (e.pointerType !== 'mouse') return;
                hoverRef.current = true;
                open(i, HOVER_DELAY);
              }}
            >
              <div className="project-geo">
                <ProjectGeometry kind={project.geometry} />
              </div>
              <span className="stage-tag">
                Stage {Math.floor(i / 3) + 1}-{(i % 3) + 1}
                {project.live && <span className="live-dot"> · Live</span>}
              </span>
              <h3>{project.name}</h3>
              <p>{project.description}</p>
              <ul className="tag-list" aria-label="Built with">
                {project.tags.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
              <div className="project-actions">
                <button
                  type="button"
                  className="project-toggle"
                  aria-expanded={isActive}
                  onClick={() => (isActive ? setActive(null) : open(i))}
                >
                  {isActive ? '▼ Hide screens' : '► View screens'}
                </button>
                {project.repo && (
                  <a className="project-repo" href={project.repo} target="_blank" rel="noopener noreferrer">
                    Source <Icon name="arrow" size={10} />
                  </a>
                )}
                {project.live && (
                  <a className="project-repo" href={project.live} target="_blank" rel="noopener noreferrer">
                    Play <Icon name="arrow" size={10} />
                  </a>
                )}
              </div>
              <div className="project-expand" aria-hidden={!isActive}>
                <Screens screens={project.screens} active={isActive} />
              </div>
            </article>
          );
        })}
        {hidden > 0 && (
          <a
            className="project-item project-more"
            href={`https://github.com/${snapshot.user}?tab=repositories`}
            target="_blank"
            rel="noopener noreferrer"
          >
            <span className="more-count">+{hidden}</span>
            <span>more on GitHub</span>
            <Icon name="arrow" size={14} />
          </a>
        )}
      </div>
    </section>
  );
}
