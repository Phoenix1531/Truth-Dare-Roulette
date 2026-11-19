import { useId } from "react";
import { C, decorative, safeId, sparkle } from "./colors";

const BUBBLE = "M18 14H82Q94 14 94 26V62Q94 74 82 74H48L30 91L33 74H18Q6 74 6 62V26Q6 14 18 14Z";
const QMARK = "M38 34Q38 22 50 22Q62 22 62 33Q62 41 54 45Q50 47 50 53";

/** Truth: glossy question mark on a blue→violet speech bubble. */
export function TruthArt({ size = 72 }: { size?: number }) {
  const g = `truth-${safeId(useId())}`;
  return (
    <svg className="art-truth" viewBox="0 0 100 100" width={size} height={size} {...decorative}>
      <defs>
        <linearGradient id={g} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={C.sky} />
          <stop offset="1" stopColor={C.violet} />
        </linearGradient>
      </defs>
      <path d={BUBBLE} fill={`url(#${g})`} stroke={C.ink} strokeWidth={3.5} strokeLinejoin="round" />
      <path d="M14 40V28Q14 21 21 21H44" fill="none" stroke={C.white} strokeWidth={4} strokeLinecap="round" opacity={0.4} />
      <path d={QMARK} fill="none" stroke={C.ink} strokeWidth={17} strokeLinecap="round" strokeLinejoin="round" />
      <path d={QMARK} fill="none" stroke={C.cream} strokeWidth={10.5} strokeLinecap="round" strokeLinejoin="round" />
      <path d="M41 31Q42 26 47 25" fill="none" stroke={C.white} strokeWidth={3} strokeLinecap="round" />
      <circle cx={50} cy={64} r={6.5} fill={C.cream} stroke={C.ink} strokeWidth={3} />
      <circle cx={48} cy={62} r={1.8} fill={C.white} />
      <g className="art-sparkle" fill={C.yellow} stroke={C.ink} strokeWidth={1.5} strokeLinejoin="round">
        <path d={sparkle(89, 10, 8)} />
        <path d={sparkle(9, 86, 6)} />
        <path d={sparkle(76, 88, 4)} />
      </g>
    </svg>
  );
}
