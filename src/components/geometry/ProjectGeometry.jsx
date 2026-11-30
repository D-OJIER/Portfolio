import { useEffect, useRef } from 'react';

// Animated geometric emblems, one per project, each hinting at what the
// project does. Pure SVG + CSS animations (see "Project geometry" in style.css).

// RentEase: lender (square) and renter (circle) hand items back and forth.
function Handoff() {
  const out = 'M84 52 C 104 22, 136 22, 156 52';
  const back = 'M156 68 C 136 98, 104 98, 84 68';
  return (
    <svg className="geo geo-handoff" viewBox="0 0 240 120" aria-hidden="true">
      <path className="geo-track" d={out} />
      <path className="geo-track" d={back} />
      <g className="geo-node">
        <rect className="geo-frame" x="48" y="44" width="32" height="32" />
        <rect className="geo-solid pulse-a" x="55" y="51" width="18" height="18" />
      </g>
      <g className="geo-node">
        <circle className="geo-frame" cx="176" cy="60" r="17" />
        <circle className="geo-solid pulse-b" cx="176" cy="60" r="9" />
      </g>
      <rect className="geo-packet" x="-4" y="-4" width="8" height="8" transform="rotate(45)">
        <animateMotion dur="2.8s" repeatCount="indefinite" path={out} calcMode="spline" keyTimes="0;1" keySplines="0.6 0 0.4 1" />
      </rect>
      <rect className="geo-packet" x="-4" y="-4" width="8" height="8" transform="rotate(45)">
        <animateMotion dur="2.8s" begin="-1.4s" repeatCount="indefinite" path={back} calcMode="spline" keyTimes="0;1" keySplines="0.6 0 0.4 1" />
      </rect>
    </svg>
  );
}

// Parker: parking bays light up as cars arrive and leave; a scanner sweeps.
function Bays() {
  const bays = Array.from({ length: 14 }, (_, i) => ({
    x: 22 + (i % 7) * 29,
    y: i < 7 ? 18 : 70,
    delay: ((i * 7) % 11) * 0.45,
  }));
  return (
    <svg className="geo geo-bays" viewBox="0 0 240 120" aria-hidden="true">
      <line className="geo-track" x1="12" y1="60" x2="228" y2="60" />
      {bays.map((b, i) => (
        <g key={i}>
          <rect className="geo-bay" x={b.x} y={b.y} width="22" height="32" />
          <rect
            className="geo-car"
            x={b.x + 5}
            y={b.y + 6}
            width="12"
            height="20"
            style={{ animationDelay: `${b.delay}s` }}
          />
        </g>
      ))}
      <rect className="geo-scan" x="0" y="10" width="3" height="100" />
    </svg>
  );
}

// Campus One: a hub broadcasting messages to every corner of campus.
function Hub() {
  const spokes = Array.from({ length: 6 }, (_, i) => {
    const a = (i / 6) * Math.PI * 2 - Math.PI / 2;
    return { x: 120 + Math.cos(a) * 46, y: 60 + Math.sin(a) * 46, i };
  });
  return (
    <svg className="geo geo-hub" viewBox="0 0 240 120" aria-hidden="true">
      <circle className="geo-ripple" cx="120" cy="60" r="14" />
      <circle className="geo-ripple delay" cx="120" cy="60" r="14" />
      {spokes.map((s) => (
        <g key={s.i}>
          <line className="geo-track" x1="120" y1="60" x2={s.x} y2={s.y} />
          <circle className="geo-sat" cx={s.x} cy={s.y} r="6" style={{ animationDelay: `${s.i * 0.3}s` }} />
          <circle className="geo-pulse" r="3">
            <animateMotion
              dur="1.8s"
              begin={`-${s.i * 0.3}s`}
              repeatCount="indefinite"
              path={`M120 60 L${s.x.toFixed(1)} ${s.y.toFixed(1)}`}
            />
          </circle>
        </g>
      ))}
      <polygon className="geo-solid spin-slow" points="120,44 134,52 134,68 120,76 106,68 106,52" />
    </svg>
  );
}

// Radar: a sweep finds blips (video / detection projects).
function Radar() {
  const blips = [
    [150, 40],
    [92, 78],
    [140, 86],
  ];
  return (
    <svg className="geo geo-radar" viewBox="0 0 240 120" aria-hidden="true">
      {[18, 34, 50].map((r) => (
        <circle key={r} className="geo-track" cx="120" cy="60" r={r} />
      ))}
      <line className="geo-track" x1="64" y1="60" x2="176" y2="60" />
      <line className="geo-track" x1="120" y1="6" x2="120" y2="114" />
      <path className="geo-sweep" d="M120 60 L120 8 A52 52 0 0 1 165 34 Z" />
      {blips.map(([x, y], i) => (
        <rect key={i} className="geo-blip" x={x - 3} y={y - 3} width="6" height="6" style={{ animationDelay: `${i * 0.9}s` }} />
      ))}
    </svg>
  );
}

// Bars: a little dashboard with a trend line (analytics projects).
function Bars() {
  const heights = [30, 52, 40, 68, 58, 80, 72];
  return (
    <svg className="geo geo-bars" viewBox="0 0 240 120" aria-hidden="true">
      <line className="geo-track" x1="40" y1="100" x2="200" y2="100" />
      {heights.map((h, i) => (
        <rect key={i} className="geo-bar" x={50 + i * 21} y={100 - h} width="13" height={h} style={{ animationDelay: `${i * 0.12}s` }} />
      ))}
      <polyline className="geo-trend" points={heights.map((h, i) => `${56 + i * 21},${92 - h}`).join(' ')} />
    </svg>
  );
}

// Ascend: a figure climbing steps that keep rising (growth / progression).
function Ascend() {
  return (
    <svg className="geo geo-ascend" viewBox="0 0 240 120" aria-hidden="true">
      {[0, 1, 2, 3, 4].map((i) => (
        <rect key={i} className={i === 4 ? 'geo-solid' : 'geo-step'} x={60 + i * 26} y={96 - i * 16} width="26" height={8 + i * 16} />
      ))}
      <rect className="geo-climber" x="64" y="80" width="10" height="12">
        <animateMotion dur="3.2s" repeatCount="indefinite" path="M0 0 L26 -16 L52 -32 L78 -48 L104 -64" calcMode="discrete" keyTimes="0;0.2;0.4;0.6;0.8" />
      </rect>
      <polygon className="geo-star" points="190,14 194,22 202,22 196,28 198,36 190,31 182,36 184,28 178,22 186,22" />
    </svg>
  );
}

// Letters: a word grid where letters light up in turn (word games).
function Letters() {
  const word = 'ECHOES';
  return (
    <svg className="geo geo-letters" viewBox="0 0 240 120" aria-hidden="true">
      {Array.from({ length: 4 }, (_, row) =>
        Array.from({ length: 8 }, (_, col) => {
          const lit = row === 1 && col > 0 && col <= word.length;
          return (
            <g key={`${row}-${col}`}>
              <rect className={lit ? 'geo-cell lit' : 'geo-cell'} x={48 + col * 18} y={22 + row * 20} width="16" height="16" style={{ animationDelay: `${col * 0.18}s` }} />
              {lit && (
                <text className="geo-letter" x={56 + col * 18} y={34 + row * 20} textAnchor="middle" style={{ animationDelay: `${col * 0.18}s` }}>
                  {word[col - 1]}
                </text>
              )}
            </g>
          );
        }),
      )}
    </svg>
  );
}

// Code: lines being typed with a blinking caret (everything else).
function Code() {
  const lines = [
    [0, 60],
    [12, 90],
    [12, 50],
    [24, 70],
    [12, 40],
    [0, 30],
  ];
  return (
    <svg className="geo geo-code" viewBox="0 0 240 120" aria-hidden="true">
      <rect className="geo-track" x="40" y="10" width="160" height="100" />
      <text className="geo-brackets" x="50" y="26">{'</>'}</text>
      {lines.map(([indent, w], i) => (
        <rect key={i} className="geo-line" x={56 + indent} y={36 + i * 11} width={w} height="5" style={{ animationDelay: `${i * 0.35}s` }} />
      ))}
      <rect className="geo-caret" x="94" y="91" width="6" height="7" />
    </svg>
  );
}

const SHAPES = { handoff: Handoff, bays: Bays, hub: Hub, radar: Radar, bars: Bars, ascend: Ascend, letters: Letters, code: Code };

export default function ProjectGeometry({ kind }) {
  const ref = useRef(null);
  // SMIL motion isn't covered by the CSS reduced-motion rules; pause it here.
  useEffect(() => {
    const svg = ref.current?.querySelector('svg');
    if (svg && window.matchMedia('(prefers-reduced-motion: reduce)').matches) svg.pauseAnimations();
  }, []);
  const Shape = SHAPES[kind];
  return <div ref={ref} className="geo-wrap">{Shape && <Shape />}</div>;
}
