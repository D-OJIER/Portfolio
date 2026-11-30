import { offDuty } from '../../data/portfolio';

// Small animated scene per interest (viewBox 120 x 64).
function Bike() {
  const spokes = (cx) =>
    [0, 45, 90, 135].map((a) => (
      <line key={a} className="od-thin" x1={cx - 9} y1="44" x2={cx + 9} y2="44" transform={`rotate(${a} ${cx} 44)`} />
    ));
  return (
    <svg viewBox="0 0 120 64">
      <polyline className="od-hills" points="0,40 18,28 34,36 52,22 70,34 88,26 104,34 120,28" />
      <line className="od-road" x1="0" y1="56" x2="120" y2="56" />
      <g className="od-bike">
        <g className="od-wheel">
          <circle className="od-line" cx="40" cy="44" r="10" />
          {spokes(40)}
        </g>
        <g className="od-wheel">
          <circle className="od-line" cx="80" cy="44" r="10" />
          {spokes(80)}
        </g>
        <polyline className="od-line" points="40,44 54,30 72,30 80,44 60,44 54,30" />
        <line className="od-line" x1="72" y1="30" x2="76" y2="22" />
        <line className="od-acc-line" x1="72" y1="22" x2="80" y2="22" />
        <rect className="od-acc" x="50" y="26" width="8" height="3" />
      </g>
      {[0, 1, 2].map((i) => (
        <line key={i} className="od-wind" x1="96" y1={18 + i * 8} x2="112" y2={18 + i * 8} style={{ animationDelay: `${i * 0.3}s` }} />
      ))}
    </svg>
  );
}

function MapRoute() {
  return (
    <svg viewBox="0 0 120 64">
      <path className="od-coast" d="M6 50 Q20 36 30 44 T56 34 T84 40 T114 22" />
      <path className="od-route" d="M14 52 C 34 20, 60 58, 82 30 S 104 14, 108 18" />
      <g className="od-pin">
        <path className="od-acc" d="M108 4 a6 6 0 0 1 6 6 c0 5 -6 10 -6 10 c0 0 -6 -5 -6 -10 a6 6 0 0 1 6 -6 z" />
        <rect className="od-bg" x="106" y="8" width="4" height="4" />
      </g>
      <rect className="od-ink" x="11" y="49" width="6" height="6" />
    </svg>
  );
}

function Reel() {
  return (
    <svg viewBox="0 0 120 64">
      <g className="od-strip">
        {Array.from({ length: 12 }, (_, i) => (
          <g key={i}>
            <rect className="od-dim" x={i * 20} y="48" width="16" height="10" />
            <rect className="od-bg" x={i * 20 + 2} y="50" width="3" height="2" />
          </g>
        ))}
      </g>
      <g className="od-spin">
        <circle className="od-line" cx="40" cy="24" r="18" />
        {[0, 72, 144, 216, 288].map((a) => (
          <circle key={a} className="od-ink" cx="40" cy="13" r="4" transform={`rotate(${a} 40 24)`} />
        ))}
        <circle className="od-acc" cx="40" cy="24" r="3" />
      </g>
      <polygon className="od-beam" points="62,20 116,6 116,40" />
    </svg>
  );
}

function Equalizer() {
  return (
    <svg viewBox="0 0 120 64">
      {Array.from({ length: 11 }, (_, i) => (
        <rect
          key={i}
          className="od-bar"
          x={12 + i * 9}
          y="14"
          width="6"
          height="42"
          style={{ animationDelay: `${(i * 0.17) % 0.9}s`, animationDuration: `${0.7 + (i % 3) * 0.2}s` }}
        />
      ))}
      {[0, 1].map((i) => (
        <g key={i} className="od-note" style={{ animationDelay: `${i * 1.2}s` }}>
          <rect className="od-acc" x={88 + i * 12} y="20" width="2" height="12" />
          <rect className="od-acc" x={84 + i * 12} y="30" width="6" height="4" />
        </g>
      ))}
    </svg>
  );
}

function Pad() {
  return (
    <svg viewBox="0 0 120 64">
      <path className="od-line" d="M30 18 h60 a14 14 0 0 1 14 14 v6 a12 12 0 0 1 -22 6 l-4 -6 h-36 l-4 6 a12 12 0 0 1 -22 -6 v-6 a14 14 0 0 1 14 -14 z" />
      <rect className="od-ink" x="34" y="26" width="4" height="14" />
      <rect className="od-ink" x="29" y="31" width="14" height="4" />
      {[
        [82, 26],
        [90, 32],
        [74, 32],
        [82, 38],
      ].map(([x, y], i) => (
        <rect key={i} className="od-btn" x={x - 2.5} y={y - 2.5} width="5" height="5" style={{ animationDelay: `${i * 0.35}s` }} />
      ))}
      <text className="od-score" x="60" y="10" textAnchor="middle">
        1UP
      </text>
    </svg>
  );
}

function Phone() {
  return (
    <svg viewBox="0 0 120 64">
      <rect className="od-line" x="44" y="4" width="32" height="56" />
      <rect className="od-dim" x="48" y="10" width="24" height="40" />
      <rect className="od-acc od-boot" x="52" y="16" width="16" height="10" />
      <rect className="od-line thin" x="51" y="40" width="18" height="5" />
      <rect className="od-acc od-flash" x="52" y="41" width="16" height="3" />
      <rect className="od-ink" x="56" y="54" width="8" height="2" />
      {[0, 1, 2].map((i) => (
        <rect key={i} className="od-bit" x={24 - i * 8} y={30 + (i % 2) * 8} width="4" height="4" style={{ animationDelay: `${i * 0.4}s` }} />
      ))}
    </svg>
  );
}

// Mythology: Mjolnir hovering over a Greek key border, lightning crackling.
function Myth() {
  const key = Array.from({ length: 8 }, (_, i) => i * 14 + 4);
  return (
    <svg viewBox="0 0 120 64">
      <g className="od-hammer">
        <rect className="od-ink" x="40" y="8" width="40" height="18" />
        <rect className="od-bg" x="44" y="12" width="32" height="2" />
        <rect className="od-acc" x="58" y="14" width="4" height="4" />
        <rect className="od-ink" x="57" y="26" width="6" height="18" />
        <rect className="od-acc" x="56" y="30" width="8" height="2" />
        <rect className="od-acc" x="56" y="36" width="8" height="2" />
        <rect className="od-ink" x="55" y="44" width="10" height="4" />
      </g>
      <polyline className="od-bolt" points="34,6 28,16 34,16 26,30" />
      <polyline className="od-bolt late" points="88,8 94,18 88,18 96,30" />
      {key.map((x) => (
        <path key={x} className="od-key" d={`M${x} 60 v-6 h10 v4 h-6 v-2`} />
      ))}
    </svg>
  );
}

const ART = { bike: Bike, map: MapRoute, reel: Reel, eq: Equalizer, pad: Pad, phone: Phone, temple: Myth };

export default function OffDuty() {
  return (
    <section id="offduty" className="pixel-border" data-tab="B5 · Off Duty">
      <span className="panel-tab">B5 · Off Duty</span>
      <h2>{offDuty.title}</h2>
      <p className="kicker">{offDuty.kicker}</p>
      <div className="od-grid">
        {offDuty.items.map((item) => {
          const Art = ART[item.art];
          return (
            <article key={item.id} className={`od-card od-${item.id}`}>
              <div className="od-art" aria-hidden="true">
                <Art />
              </div>
              <h3>{item.title}</h3>
              {item.text && <p>{item.text}</p>}
            </article>
          );
        })}
      </div>
    </section>
  );
}
