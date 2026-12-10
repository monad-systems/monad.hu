/**
 * Hero illustration: one block that splits into three platform layers, in the
 * style of the social preview image (public/og_1200_630.png).
 *
 * It is plain SVG and CSS. The motion (styles/_theme.scss) plays once and ends
 * within three seconds, so WCAG 2.2.2 asks for no pause control. Without motion
 * the markup below is already the finished picture.
 */

// Bottom to top, which is also the paint order.
const LAYERS = [
  {
    label: 'ARCHITECTURE',
    icon: (
      <>
        <circle cx="12" cy="5" r="3" />
        <circle cx="5" cy="19" r="3" />
        <circle cx="19" cy="19" r="3" />
        <path d="M10.7 7.7 6.4 16.3M13.3 7.7l4.3 8.6" />
      </>
    ),
  },
  {
    label: 'PLATFORMS',
    icon: (
      <>
        <rect x="3" y="3" width="18" height="5" rx="1" />
        <rect x="3" y="9.5" width="18" height="5" rx="1" />
        <rect x="3" y="16" width="18" height="5" rx="1" />
        <path d="M6 5.5h3M6 12h3M6 18.5h3M17.5 5.5h.1M17.5 12h.1M17.5 18.5h.1" />
      </>
    ),
  },
  {
    label: 'DELIVERY',
    icon: (
      <>
        <path d="M12 2 20 5v6c0 5-4 9-8 11-4-2-8-6-8-11V5Z" />
        <path d="m8.5 11.5 2.5 2.5 4.5-5" />
      </>
    ),
  },
];

const WIDTH = 360;
const HEIGHT = 474;

// Direction and length of the left and the right edge of a top face.
const LEFT_EDGE = [214, 51];
const RIGHT_EDGE = [146, -46];

const SLAB_HEIGHT = 68;
const SLAB_PITCH = 91;
const SLAB_GAP = SLAB_PITCH - SLAB_HEIGHT;
const TOP_SLAB_Y = 170;
const BASE_Y = TOP_SLAB_Y + (LAYERS.length - 1) * SLAB_PITCH + SLAB_HEIGHT;
const ICON_SCALE = 34 / 24;

const round = (value) => Math.round(value * 10) / 10;
const points = (...list) =>
  list.map(([x, y]) => `${round(x)},${round(y)}`).join(' ');

// A point on the top face at height y; a and b run 0–1 along its two edges.
const onFace = (y, a, b) => [
  LEFT_EDGE[0] * a + RIGHT_EDGE[0] * b,
  y + LEFT_EDGE[1] * a + RIGHT_EDGE[1] * b,
];

const faceLine = (y, from, to) =>
  `M${points(onFace(y, ...from), onFace(y, ...to))}`;

const steps = (from, to) =>
  Array.from({ length: to - from + 1 }, (_, i) => from + i);

const topFaceGrid = [
  ...steps(1, 7).map((k) => faceLine(TOP_SLAB_Y, [k / 8, 0], [k / 8, 1])),
  ...steps(1, 5).map((k) => faceLine(TOP_SLAB_Y, [0, k / 6], [1, k / 6])),
].join('');

const floorGrid = [
  ...steps(-4, 12).map((k) => faceLine(BASE_Y, [k / 8, -0.9], [k / 8, 1.7])),
  ...steps(-5, 10).map((k) => faceLine(BASE_Y, [-0.5, k / 6], [1.5, k / 6])),
].join('');

function Box({ y, height }) {
  const left = onFace(y, 0, 0);
  const front = onFace(y, 1, 0);
  const right = onFace(y, 1, 1);
  const back = onFace(y, 0, 1);
  const down = ([x, top]) => [x, top + height];

  return (
    <>
      <polygon
        points={points(left, front, right, back)}
        fill="url(#hero-stack-top)"
      />
      <polygon
        points={points(left, front, down(front), down(left))}
        fill="url(#hero-stack-left)"
      />
      <polygon
        points={points(front, right, down(right), down(front))}
        fill="url(#hero-stack-right)"
      />
      <path
        className="hero-stack__edge"
        d={`M${points(left, front, right, back)}Z M${points(
          left,
          down(left),
          down(front),
          down(right),
          right,
        )} M${points(front, down(front))}`}
      />
    </>
  );
}

// Each socket sits on the top face; the wire runs up to a ringed node.
const LEADS = [
  { socket: onFace(TOP_SLAB_Y, 0.36, 0.22), node: [46, 78], side: true },
  { socket: onFace(TOP_SLAB_Y, 0.5, 0.52), node: [146, 24] },
  { socket: onFace(TOP_SLAB_Y, 0.78, 0.74), node: [326, 86], side: true },
].map(({ socket: [sx, sy], node: [nx, ny], side }) => {
  const dir = Math.sign(sx - nx);
  const r = 12;
  const turn = side ? ny + 12 : ny + 52;
  const wire = side
    ? `M${points([sx, sy])}V${round(turn + r)}Q${points(
        [sx, turn],
        [sx - dir * r, turn - 2],
      )}L${points([nx + dir * 20, ny + 3])}`
    : `M${points([sx, sy])}V${round(turn + r)}Q${points(
        [sx, turn],
        [sx - dir * r, turn],
      )}H${round(nx + dir * 8)}Q${points([nx, turn], [nx, turn - 8])}V${ny + 20}`;

  return { sx: round(sx), sy: round(sy), nx, ny, wire };
});

function Illustration() {
  return (
    <svg
      className="hero-stack"
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="hero-stack-top" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="hsl(205 45% 13%)" />
          <stop offset="1" stopColor="hsl(200 62% 19%)" />
        </linearGradient>
        <linearGradient id="hero-stack-left" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="hsl(215 30% 11%)" />
          <stop offset="1" stopColor="hsl(var(--background))" />
        </linearGradient>
        <linearGradient id="hero-stack-right" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="hsl(220 26% 9%)" />
          <stop offset="1" stopColor="hsl(201 58% 17%)" />
        </linearGradient>
        <radialGradient id="hero-stack-fade">
          <stop offset="0" stopColor="#fff" />
          <stop offset="0.45" stopColor="#fff" stopOpacity="0.7" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <mask
          id="hero-stack-floor"
          maskUnits="userSpaceOnUse"
          x={WIDTH / 2 - 290}
          y={BASE_Y - 125}
          width="580"
          height="250"
        >
          <ellipse
            cx={WIDTH / 2}
            cy={BASE_Y}
            rx="290"
            ry="125"
            fill="url(#hero-stack-fade)"
          />
        </mask>
      </defs>

      <g mask="url(#hero-stack-floor)">
        <path className="hero-stack__grid" d={floorGrid} />
      </g>

      {LAYERS.map(({ label, icon }, i) => {
        const y = TOP_SLAB_Y + (LAYERS.length - 1 - i) * SLAB_PITCH;
        // Where the layer starts: pushed into the middle one, gaps closed.
        const closed = `${(i - 1) * SLAB_GAP}px`;

        return (
          <g
            key={label}
            className="hero-stack__layer"
            style={{ '--closed': closed }}
          >
            <Box y={y} height={SLAB_HEIGHT} />
            {i === LAYERS.length - 1 && (
              <path className="hero-stack__grid" d={topFaceGrid} />
            )}
            <g
              className="hero-stack__label"
              transform={`matrix(1 ${LEFT_EDGE[1] / LEFT_EDGE[0]} 0 1 0 ${y})`}
            >
              <g
                className="hero-stack__icon"
                transform={`translate(26 17) scale(${ICON_SCALE})`}
              >
                {icon}
              </g>
              <text x="80" y="39">
                {label}
              </text>
            </g>
          </g>
        );
      })}

      {/* The unsplit block; only the animation ever shows it. */}
      <g className="hero-stack__block">
        <Box y={TOP_SLAB_Y + SLAB_GAP} height={SLAB_HEIGHT * LAYERS.length} />
      </g>

      {LEADS.map(({ sx, sy, nx, ny, wire }, i) => (
        <g key={wire} style={{ '--lead': i }}>
          <path className="hero-stack__wire" pathLength="1" d={wire} />
          <g className="hero-stack__socket">
            <ellipse cx={sx} cy={sy} rx="9" ry="4.5" />
            <circle cx={sx} cy={sy} r="4" />
          </g>
          <g className="hero-stack__node">
            <circle className="hero-stack__halo" cx={nx} cy={ny} r="20" />
            <circle className="hero-stack__ring" cx={nx} cy={ny} r="13" />
            <circle cx={nx} cy={ny} r="6" />
          </g>
        </g>
      ))}
    </svg>
  );
}

export default function HeroStack() {
  return (
    <div className="hero-bg">
      <div className="site-container hero-bg__inner">
        <Illustration />
      </div>
    </div>
  );
}
