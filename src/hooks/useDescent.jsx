import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { floors, floorDomId } from '../data/floors';

const DescentContext = createContext(null);
const OFFSET = 90; // a floor counts as reached when its top is this far down the viewport

export function useDescent() {
  return useContext(DescentContext);
}

// ---- The elevator: snappy floor-to-floor travel --------------------------
const SNAP_MS = 560;
let animating = false;
let lockUntil = 0;

const floorEls = () => floors.map((f) => document.getElementById(floorDomId(f.id))).filter(Boolean);
const pageTop = (el) => el.getBoundingClientRect().top + window.scrollY;
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

// Big "▼ B3 · The Archive" flash on arrival.
function flashFloor(index) {
  const flash = document.querySelector('.floor-flash');
  const f = floors[index];
  if (!flash || !f || index === 0) return;
  flash.querySelector('.ff-code').textContent = `▼ ${f.code}`;
  flash.querySelector('.ff-title').textContent = f.title;
  flash.querySelector('.ff-depth').textContent = `-${String(f.depth).padStart(3, '0')} m`;
  flash.classList.remove('show');
  void flash.offsetWidth;
  flash.classList.add('show');
}

// Height of the phone top bar (0 when the rail is on the side).
function barOffset() {
  const r = document.querySelector('.rail-left')?.getBoundingClientRect();
  return r && r.width > r.height ? r.bottom : 0;
}

function ride(top, index) {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const max = document.documentElement.scrollHeight - window.innerHeight;
  const to = Math.max(0, Math.min(max, top - (index === 0 ? 0 : barOffset())));
  flashFloor(index);
  if (reduce) {
    window.scrollTo(0, to);
    return;
  }
  const from = window.scrollY;
  const start = performance.now();
  animating = true;
  document.body.classList.add('riding');
  const stepFn = (now) => {
    const t = Math.min(1, (now - start) / SNAP_MS);
    window.scrollTo(0, from + (to - from) * ease(t));
    if (t < 1) requestAnimationFrame(stepFn);
    else {
      animating = false;
      lockUntil = performance.now() + 380; // swallow trackpad inertia
      document.body.classList.remove('riding');
      document.body.classList.remove('landed');
      void document.body.offsetWidth;
      document.body.classList.add('landed');
    }
  };
  requestAnimationFrame(stepFn);
}

export function scrollToFloor(id) {
  const index = floors.findIndex((f) => f.id === id);
  const el = document.getElementById(floorDomId(id));
  if (!el) return;
  ride(index === 0 ? 0 : pageTop(el), index);
}

function currentIndex(els) {
  const y = window.scrollY + 2;
  let idx = 0;
  els.forEach((el, i) => {
    if (pageTop(el) <= y) idx = i;
  });
  return idx;
}

// Move one floor in `dir` if the current floor's edge is already on screen;
// returns false when the floor still has content to scroll through.
function step(dir) {
  const els = floorEls();
  const idx = currentIndex(els);
  const el = els[idx];
  const r = el.getBoundingClientRect();
  const vh = window.innerHeight;
  if (dir > 0) {
    if (r.bottom > vh + 6) return false;
    if (!els[idx + 1]) return false;
    ride(pageTop(els[idx + 1]), idx + 1);
    return true;
  }
  if (r.top < -6) return false;
  if (!els[idx - 1]) return false;
  const prev = els[idx - 1];
  const pr = prev.getBoundingClientRect();
  // Land at the bottom of a tall floor so going up feels continuous.
  ride(Math.max(pageTop(prev), pr.bottom + window.scrollY - vh), idx - 1);
  return true;
}

function useElevator() {
  useEffect(() => {
    const busy = () => document.body.classList.contains('no-scroll');
    const onWheel = (e) => {
      if (e.ctrlKey || busy()) return;
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return; // sideways (screen strips)
      if (animating || performance.now() < lockUntil) {
        e.preventDefault();
        return;
      }
      const dir = Math.sign(e.deltaY);
      if (dir && step(dir)) e.preventDefault();
    };
    const onKey = (e) => {
      if (busy() || e.target.closest?.('input, textarea, select, [contenteditable]')) return;
      const down = e.key === 'PageDown' || (e.key === ' ' && !e.shiftKey);
      const up = e.key === 'PageUp' || (e.key === ' ' && e.shiftKey);
      if (!down && !up) return;
      if (animating) {
        e.preventDefault();
        return;
      }
      if (step(down ? 1 : -1)) e.preventDefault();
    };
    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('keydown', onKey);
    };
  }, []);
}

/**
 * Tracks how far down the floors the reader is.
 * - `floor`: index of the current floor (React state, changes rarely)
 * - `subscribe(cb)`: cb(progress) on every frame the scroll changes, where
 *   progress runs continuously from 0 (surface) to floors.length - 1.
 * Also writes --depth (0..1) on <html> for CSS.
 */
export function DescentProvider({ children }) {
  useElevator();
  const [floor, setFloor] = useState(0);
  const listeners = useRef(new Set());
  const progressRef = useRef(0);

  useEffect(() => {
    const last = floors.length - 1;
    let raf = 0;
    const update = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const y = window.scrollY;
      const stops = floors.map((f) => {
        const el = document.getElementById(floorDomId(f.id));
        if (!el) return max;
        return Math.min(el.getBoundingClientRect().top + y - OFFSET, max);
      });
      stops[0] = 0;
      let p = last;
      for (let i = 0; i < last; i++) {
        if (y < stops[i + 1]) {
          p = i + Math.max(0, y - stops[i]) / Math.max(1, stops[i + 1] - stops[i]);
          break;
        }
      }
      progressRef.current = p;
      document.documentElement.style.setProperty('--depth', (p / last).toFixed(4));
      listeners.current.forEach((cb) => cb(p));
      setFloor(Math.min(last, Math.floor(p + 0.15)));
    };
    const request = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    request();
    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', request);
    const ro = new ResizeObserver(request);
    ro.observe(document.body);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', request);
      window.removeEventListener('resize', request);
      ro.disconnect();
    };
  }, []);

  const subscribe = useCallback((cb) => {
    listeners.current.add(cb);
    cb(progressRef.current);
    return () => listeners.current.delete(cb);
  }, []);

  // Each floor has its own background; CSS reads html[data-floor].
  useEffect(() => {
    document.documentElement.dataset.floor = floors[floor].id;
  }, [floor]);

  const value = useMemo(() => ({ floor, subscribe }), [floor, subscribe]);
  return <DescentContext.Provider value={value}>{children}</DescentContext.Provider>;
}
