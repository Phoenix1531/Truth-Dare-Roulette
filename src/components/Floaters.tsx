const COLORS = ["#a78bfa", "#ff5fa2", "#ffd93d", "#ff7a59", "#60a5fa"];

// Fixed positions so server and client render the same markup.
const DOTS = [
  [8, 14, 10],
  [86, 9, 8],
  [72, 32, 12],
  [14, 48, 8],
  [90, 61, 10],
  [30, 78, 12],
  [62, 88, 8],
  [48, 22, 6],
];

/** Slow-drifting carnival lights. Pure CSS transforms so they never block the main thread. */
export function Floaters() {
  return (
    <div className="floaters" aria-hidden>
      {DOTS.map(([x, y, size], i) => {
        const c = COLORS[i % COLORS.length];
        return (
          <i
            key={i}
            style={{
              left: `${x}%`,
              top: `${y}%`,
              width: size,
              height: size,
              background: c,
              boxShadow: `0 0 ${size * 1.6}px ${c}`,
              animationDuration: `${7 + (i % 4) * 2}s`,
              animationDelay: `${-i * 1.3}s`,
            }}
          />
        );
      })}
    </div>
  );
}
