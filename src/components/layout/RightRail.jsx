import { useEffect, useRef, useState } from 'react';
import { floors, MAX_DEPTH } from '../../data/floors';
import { useDescent } from '../../hooks/useDescent';
import Hud from '../arcade/Hud';

const clock = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata' });

function useClock() {
  const [now, setNow] = useState(() => clock.format(new Date()));
  useEffect(() => {
    const id = setInterval(() => setNow(clock.format(new Date())), 15000);
    return () => clearInterval(id);
  }, []);
  return now;
}

// Right side of the frame (bottom bar on phones): live readouts + HUD.
export default function RightRail() {
  const { floor, subscribe } = useDescent();
  const time = useClock();
  const depthRef = useRef(null);
  const meterRef = useRef(null);

  useEffect(
    () =>
      subscribe((p) => {
        const frac = p / (floors.length - 1);
        if (depthRef.current) depthRef.current.textContent = `-${String(Math.round(frac * MAX_DEPTH)).padStart(3, '0')}`;
        if (meterRef.current) meterRef.current.style.setProperty('--fill', frac);
      }),
    [subscribe],
  );

  return (
    <aside className="rail rail-right" aria-label="Status">
      <div className="readouts">
        <div className="readout">
          <span className="readout-label">Chennai</span>
          <span className="readout-value">{time}</span>
        </div>
        <div className="readout">
          <span className="readout-label">Depth m</span>
          <span className="readout-value" ref={depthRef}>
            -000
          </span>
          <span className="depth-meter" ref={meterRef} aria-hidden="true" />
        </div>
        <div className="readout">
          <span className="readout-label">Floor</span>
          <span className="readout-value">{floors[floor].code}</span>
        </div>
      </div>
      <Hud />
    </aside>
  );
}
