import { floors } from '../../data/floors';
import { useDescent } from '../../hooks/useDescent';

// Stays in place while you travel: the floor's name and a large watermark
// code swap in place, and the background tint changes behind the page,
// so the eye always has one fixed point.
export default function FloorAnchor() {
  const { floor } = useDescent();
  const f = floors[floor];
  return (
    <>
      <div className="floor-bg" aria-hidden="true" />
      <div className="floor-watermark" aria-hidden="true">
        <span key={f.id}>{f.code}</span>
      </div>
      <div className={floor === 0 ? 'floor-anchor at-surface' : 'floor-anchor'} aria-live="polite">
        <span className="fa-code">▼ {f.code}</span>
        <span className="fa-title" key={f.id}>
          {f.title}
        </span>
        <span className="fa-depth">-{String(f.depth).padStart(3, '0')} m</span>
      </div>
    </>
  );
}
