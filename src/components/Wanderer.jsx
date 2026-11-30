// Original pixel character: a small hooded wanderer carrying a lantern.
// Body uses currentColor (white in dark mode); eyes and lantern use the accent.

const BODY = [
  '.........BB......',
  '........BBB......',
  '.......BBBB......',
  '......BBBBBB.....',
  '.....BBBBBBBB....',
  '....BBBBBBBBBB...',
  '...BBB......BBB..',
  '...BB........BB..',
  '...BB........BB..',
  '...BB........BB..',
  '....BB......BB...',
  '....BBBBBBBBBB.B.',
  '...BBBBBBBBBBB.B.',
  '...BBBBBBBBBBB...',
  '..BBBBBBBBBBBB...',
  '..BBBBBBBBBBBB...',
];
const EYES = [
  [6, 7], [7, 7], [6, 8], [7, 8],
  [10, 7], [11, 7], [10, 8], [11, 8],
];
const LANTERN = [
  [14, 13], [15, 13], [16, 13],
  [14, 14], [15, 14], [16, 14],
  [15, 15],
];
const LEGS_A = [
  [5, 16], [6, 16], [10, 16], [11, 16],
  [5, 17], [6, 17], [10, 17], [11, 17],
];
const LEGS_B = [
  [6, 16], [7, 16], [9, 16], [10, 16],
  [7, 17], [9, 17],
];

const toPath = (cells) => cells.map(([x, y]) => `M${x} ${y}h1v1h-1z`).join('');
const BODY_PATH = toPath(
  BODY.flatMap((row, y) => [...row].map((c, x) => (c === 'B' ? [x, y] : null)).filter(Boolean)),
);
const EYES_PATH = toPath(EYES);
const LANTERN_PATH = toPath(LANTERN);
const LEGS_A_PATH = toPath(LEGS_A);
const LEGS_B_PATH = toPath(LEGS_B);

/** The sprite as a standalone <svg>, or nested at x/y/size inside a scene. */
export default function WandererSprite({ className = 'wanderer-sprite', x, y, size }) {
  const nested = size !== undefined;
  return (
    <svg
      className={className}
      viewBox="0 0 17 18"
      shapeRendering="crispEdges"
      aria-hidden="true"
      {...(nested ? { x, y, width: size, height: (size * 18) / 17 } : {})}
    >
      <path className="w-body" d={BODY_PATH} />
      <path className="w-legs legs-a" d={LEGS_A_PATH} />
      <path className="w-legs legs-b" d={LEGS_B_PATH} />
      <g className="w-eyes">
        <path d={EYES_PATH} />
      </g>
      <path className="w-lantern" d={LANTERN_PATH} />
    </svg>
  );
}
