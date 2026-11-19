import { C, decorative } from "./colors";

const BULB_COLORS = [C.yellow, C.pink, C.violetLight, C.blue, C.coral];
const HOOK_Y = 4;
const SAG = 14;
const SCALLOPS = 3;
const PER_SCALLOP = 4;

/** Wire: three sagging scallops across a 0–100 wide box (stretched to full width). */
const WIRE = Array.from({ length: SCALLOPS }, (_, i) => {
  const x0 = (100 / SCALLOPS) * i;
  const x1 = (100 / SCALLOPS) * (i + 1);
  return `${i === 0 ? `M${x0} ${HOOK_Y}` : ""}Q${(x0 + x1) / 2} ${HOOK_Y + SAG * 2} ${x1} ${HOOK_Y}`;
}).join("");

/** Bulb positions sit exactly on the quadratic wire: y = hook + 4·sag·t(1−t). */
const BULBS = Array.from({ length: SCALLOPS * PER_SCALLOP }, (_, i) => {
  const s = Math.floor(i / PER_SCALLOP);
  const t = ((i % PER_SCALLOP) + 0.5) / PER_SCALLOP;
  return {
    x: ((s + t) * 100) / SCALLOPS,
    y: HOOK_Y + 4 * SAG * t * (1 - t),
    color: BULB_COLORS[i % BULB_COLORS.length],
    tilt: (t - 0.5) * -24,
  };
});

/** Carnival bulb garland spanning the full width, 48px tall. */
export function StringLights() {
  return (
    <svg className="art-string-lights" width="100%" height={48} {...decorative}>
      <svg viewBox="0 0 100 48" preserveAspectRatio="none" width="100%" height="100%" overflow="visible">
        <path d={WIRE} fill="none" stroke={C.wire} strokeWidth={2.5} vectorEffect="non-scaling-stroke" />
      </svg>
      {BULBS.map((b, i) => (
        <svg key={i} x={`${b.x}%`} y={b.y} width={1} height={1} overflow="visible">
          <g transform={`rotate(${b.tilt.toFixed(1)})`}>
            <g className="art-bulb" style={{ animationDelay: `${(i % 5) * 0.35}s` }}>
              <circle cx={0} cy={14} r={12} fill={b.color} opacity={0.22} />
              <rect x={-3.5} y={-1} width={7} height={6} rx={1.5} fill={C.wire} stroke={C.ink} strokeWidth={1} />
              <path
                d="M0 4C6 4 8 10 8 13.5C8 18.5 4.5 21.5 0 21.5S-8 18.5-8 13.5C-8 10-6 4 0 4Z"
                fill={b.color}
                stroke={C.ink}
                strokeWidth={2}
              />
              <ellipse cx={-3} cy={11} rx={1.8} ry={3.2} fill={C.white} opacity={0.75} />
            </g>
          </g>
        </svg>
      ))}
    </svg>
  );
}
