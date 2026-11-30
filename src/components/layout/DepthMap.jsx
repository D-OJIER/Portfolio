import { useEffect, useRef } from 'react';
import { floors } from '../../data/floors';
import { scrollToFloor, useDescent } from '../../hooks/useDescent';

const last = floors.length - 1;

// The depth meter: a path with a node per floor. Vertical in the side rail,
// horizontal in the phone top bar. A lantern marks how far down you are.
export default function DepthMap() {
  const { floor, subscribe } = useDescent();
  const trackRef = useRef(null);
  const markRef = useRef(null);

  useEffect(
    () =>
      subscribe((p) => {
        const track = trackRef.current;
        const mark = markRef.current;
        if (!track || !mark) return;
        const vertical = track.clientHeight > track.clientWidth;
        const frac = p / last;
        const pos = frac * (vertical ? track.clientHeight : track.clientWidth);
        track.style.setProperty('--p', frac);
        mark.style.transform = vertical ? `translateY(${pos}px)` : `translateX(${pos}px)`;
      }),
    [subscribe],
  );

  return (
    <div className="depth-map">
      <div className="map-track" ref={trackRef}>
        <div className="map-nodes" id="navLinks">
          {floors.map((f, i) => (
            <a
              key={f.id}
              href={`#floor-${f.id}`}
              className={`headerLink map-node${i === floor ? ' current' : ''}${i < floor ? ' visited' : ''}`}
              style={{ '--pos': i / last }}
              aria-current={i === floor ? 'location' : undefined}
              onClick={(e) => {
                e.preventDefault();
                scrollToFloor(f.id);
              }}
            >
              <span className="map-pip" aria-hidden="true" />
              <span className="map-code">{f.code}</span>
              <span className="map-label">{f.name}</span>
            </a>
          ))}
        </div>
        <span className="map-lantern" ref={markRef} aria-hidden="true">
          <svg viewBox="0 0 7 9" shapeRendering="crispEdges">
            <path className="lantern-frame" d="M2 0h3v1H2zM1 1h5v1H1zM1 2h1v5H1zM5 2h1v5H5zM1 7h5v1H1zM2 8h3v1H2z" />
            <path className="lantern-flame" d="M3 3h1v1H3zM2 4h3v2H2z" />
          </svg>
        </span>
      </div>
    </div>
  );
}
