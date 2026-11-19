import { useId } from "react";
import { C, decorative, safeId, sparkle } from "./colors";

const BURST =
  "M50 6L60.2 20.6L77 14.8L76.7 32.6L93.7 37.8L83 52L93.7 66.2L76.7 71.4L77 89.2L60.2 83.4L50 98L39.8 83.4L23 89.2L23.3 71.4L6.3 66.2L17 52L6.3 37.8L23.3 32.6L23 14.8L39.8 20.6Z";
const BOLT = "M60 10L28 56H47L39 92L74 42H55L66 10Z";

/** Dare: glossy yellow lightning bolt over a pink→coral burst. */
export function DareArt({ size = 72 }: { size?: number }) {
  const id = safeId(useId());
  const burst = `dare-burst-${id}`;
  const bolt = `dare-bolt-${id}`;
  return (
    <svg className="art-dare" viewBox="0 0 100 100" width={size} height={size} {...decorative}>
      <defs>
        <linearGradient id={burst} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={C.pink} />
          <stop offset="1" stopColor={C.coral} />
        </linearGradient>
        <linearGradient id={bolt} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={C.yellow} />
          <stop offset="1" stopColor={C.yellowDeep} />
        </linearGradient>
      </defs>
      <path className="art-burst" d={BURST} fill={`url(#${burst})`} stroke={C.ink} strokeWidth={3.5} strokeLinejoin="round" />
      <circle cx={50} cy={52} r={26} fill={C.yellow} opacity={0.22} />
      <path d={BOLT} fill={`url(#${bolt})`} stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />
      <path d="M58 16L36 49H42L60 17Z" fill={C.white} opacity={0.7} />
      <path d="M57 47L46 80" stroke={C.white} strokeWidth={2.5} strokeLinecap="round" opacity={0.45} />
      <g className="art-sparkle" fill={C.cream} stroke={C.ink} strokeWidth={1.5} strokeLinejoin="round">
        <path d={sparkle(86, 14, 6)} />
        <path d={sparkle(14, 84, 5)} />
      </g>
    </svg>
  );
}
