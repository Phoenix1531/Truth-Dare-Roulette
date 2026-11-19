import { useId, type ReactNode } from "react";
import type { Environment } from "@/lib/questions/types";
import { C, decorative, safeId, sparkle } from "./colors";

const S = { stroke: C.ink, strokeWidth: 2.5, strokeLinejoin: "round", strokeLinecap: "round" } as const;
const gloss = { fill: "none", stroke: C.white, strokeWidth: 2, strokeLinecap: "round", opacity: 0.6 } as const;

function Restaurant() {
  return (
    <>
      <path d="M48 16H60V26Q60 32 54 32Q48 32 48 26Z" fill={C.coral} {...S} />
      <path d="M60 19Q63 19 63 23Q63 27 60 27" fill="none" stroke={C.ink} strokeWidth={5} />
      <path d="M60 19Q63 19 63 23Q63 27 60 27" fill="none" stroke={C.coral} strokeWidth={2} />
      <path d="M52 6Q50 9 52 12M56 6Q54 9 56 12" fill="none" stroke={C.cream} strokeWidth={1.8} strokeLinecap="round" opacity={0.8} />
      <circle cx={30} cy={40} r={19} fill={C.cream} {...S} />
      <circle cx={30} cy={40} r={12} fill="#efe4ff" {...S} strokeWidth={2} />
      <circle cx={30} cy={40} r={5} fill={C.pink} {...S} strokeWidth={2} />
      <path d="M18 31Q21 26 26 25" {...gloss} />
      <path d="M3.5 14V24Q3.5 29 7 29Q10.5 29 10.5 24V14M7 14V24" fill="none" stroke={C.ink} strokeWidth={4.5} strokeLinecap="round" />
      <path d="M3.5 14V24Q3.5 29 7 29Q10.5 29 10.5 24V14M7 14V24" fill="none" stroke={C.violetLight} strokeWidth={1.8} strokeLinecap="round" />
      <rect x={5} y={27} width={4} height={30} rx={2} fill={C.violetLight} stroke={C.ink} strokeWidth={2} />
    </>
  );
}

function Hostel() {
  const bunk = (y: number, blanket: string) => (
    <>
      <rect x={11} y={y} width={42} height={9} rx={3} fill={C.cream} {...S} />
      <rect x={26} y={y} width={27} height={9} rx={3} fill={blanket} {...S} />
      <ellipse cx={19} cy={y - 1} rx={6} ry={4} fill={C.white} {...S} strokeWidth={2} />
    </>
  );
  return (
    <>
      <rect x={6} y={8} width={6} height={50} rx={3} fill={C.violet} {...S} />
      <rect x={52} y={8} width={6} height={50} rx={3} fill={C.violet} {...S} />
      {bunk(22, C.blue)}
      {bunk(44, C.pink)}
      <path d="M30 26H48M30 48H48" {...gloss} opacity={0.4} />
      <path d={sparkle(32, 9, 5)} fill={C.yellow} stroke={C.ink} strokeWidth={1.5} />
    </>
  );
}

function Outdoor() {
  return (
    <>
      <path d="M48 5A10 10 0 1 0 60 19A8 8 0 1 1 48 5Z" fill={C.yellow} {...S} />
      <path d="M2 56L22 20L42 56Z" fill={C.violet} {...S} />
      <path d="M22 20L16 31L20 29L23 33L27 29Z" fill={C.cream} {...S} strokeWidth={2} />
      <path d="M24 58L42 26L60 58Z" fill={C.coral} {...S} />
      <path d="M42 36L35 58H49Z" fill={C.ink} />
      <path d="M38 32L30 47" {...gloss} />
      <path d="M2 58H62" stroke={C.mint} strokeWidth={3} strokeLinecap="round" />
    </>
  );
}

function Classroom() {
  return (
    <>
      <rect x={4} y={6} width={46} height={32} rx={4} fill="#1e6f5c" stroke={C.yellowDeep} strokeWidth={4} />
      <rect x={2} y={4} width={50} height={36} rx={5} fill="none" {...S} />
      <path d="M11 30L15 16L19 30M12.5 25H17.5M24 23H32M28 19V27" fill="none" stroke={C.cream} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
      <path d={sparkle(41, 21, 6)} fill="none" stroke={C.yellow} strokeWidth={1.6} />
      <path d="M34 50V57Q46 63 58 57V50" fill={C.violet} {...S} />
      <path d="M28 46L46 38L64 46L46 54Z" fill={C.violet} {...S} />
      <path d="M46 46L58 49V58" fill="none" stroke={C.yellow} strokeWidth={2.2} strokeLinecap="round" />
      <circle cx={58} cy={59} r={2.5} fill={C.yellow} stroke={C.ink} strokeWidth={1.5} />
      <path d="M36 44L44 40.5" {...gloss} />
    </>
  );
}

function Indoor({ g }: { g: string }) {
  return (
    <>
      <defs>
        <linearGradient id={g} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={C.violetLight} />
          <stop offset="1" stopColor={C.violet} />
        </linearGradient>
      </defs>
      <path d="M52 32Q50 44 54 50Q58 56 54 62M45 51Q44 56 47 62" fill="none" stroke={C.wire} strokeWidth={1.5} strokeLinecap="round" />
      <ellipse cx={52} cy={22} rx={9} ry={11} fill={C.pink} {...S} />
      <path d="M50 33h4l-2-2z" fill={C.pink} {...S} strokeWidth={1.5} />
      <ellipse cx={46} cy={42} rx={7} ry={9} fill={C.yellow} {...S} />
      <path d="M47 15Q49 13 51 13M42 37Q43 35 45 35" {...gloss} opacity={0.8} />
      <path d="M24 2V18" stroke={C.wire} strokeWidth={2} />
      <circle cx={24} cy={36} r={18} fill={`url(#${g})`} {...S} />
      <path d="M24 18V54M24 18Q12 36 24 54M24 18Q36 36 24 54M8.4 27H39.6M6 36H42M8.4 45H39.6" fill="none" stroke={C.ink} strokeWidth={1.2} opacity={0.55} />
      <rect x={13} y={27} width={6} height={5} fill={C.white} opacity={0.7} />
      <rect x={28} y={41} width={5} height={4} fill={C.sky} opacity={0.8} />
      <path d={sparkle(6, 10, 5)} fill={C.yellow} stroke={C.ink} strokeWidth={1.5} />
    </>
  );
}

function RoadTrip() {
  return (
    <>
      <rect x={16} y={9} width={24} height={7} rx={2} fill={C.violet} {...S} strokeWidth={2} />
      <path d="M5 34V26Q5 16 15 16H46Q53 16 56 24L59 34Z" fill={C.cream} {...S} />
      <path d="M5 34H59V45Q59 49 55 49H9Q5 49 5 45Z" fill={C.coral} {...S} />
      <rect x={10} y={20} width={11} height={9} rx={2} fill={C.sky} {...S} strokeWidth={2} />
      <rect x={25} y={20} width={11} height={9} rx={2} fill={C.sky} {...S} strokeWidth={2} />
      <path d="M41 20H50Q52 20 53 23L55 29H41Z" fill={C.sky} {...S} strokeWidth={2} />
      <path d="M12 22L15 22M27 22L30 22" {...gloss} opacity={0.9} />
      <circle cx={57} cy={40} r={2} fill={C.yellow} stroke={C.ink} strokeWidth={1.2} />
      {[18, 46].map((x) => (
        <g key={x}>
          <circle cx={x} cy={49} r={6.5} fill={C.ink} />
          <circle cx={x} cy={49} r={2.5} fill={C.cream} />
        </g>
      ))}
      <path d="M2 60H10M22 60H32M44 60H54" stroke={C.yellow} strokeWidth={2.5} strokeLinecap="round" />
    </>
  );
}

function General() {
  const bits: [number, number, string, number][] = [[6, 12, C.pink, 30], [54, 6, C.yellow, -20], [60, 46, C.coral, 50], [4, 50, C.violetLight, -40]];
  return (
    <>
      <circle cx={31} cy={34} r={21} fill={C.blue} {...S} />
      <path d="M17 22Q24 18 28 23Q31 28 25 30Q22 34 26 40Q22 44 18 38Q14 32 13 28Z" fill={C.mint} {...S} strokeWidth={2} />
      <path d="M36 15Q44 16 48 24Q43 26 40 22Q36 22 36 15ZM38 38Q44 34 48 38Q46 46 40 48Q36 44 38 38Z" fill={C.mint} {...S} strokeWidth={2} />
      <path d="M18 18Q22 15 26 14" {...gloss} />
      {bits.map(([x, y, c, r], i) => (
        <rect key={i} className="art-confetti" x={x} y={y} width={7} height={4} rx={1.5} fill={c} stroke={C.ink} strokeWidth={1} transform={`rotate(${r} ${x} ${y})`} />
      ))}
      <path d={sparkle(56, 24, 5)} fill={C.yellow} stroke={C.ink} strokeWidth={1.5} />
    </>
  );
}

function Office() {
  return (
    <>
      <rect x={8} y={14} width={38} height={26} rx={3} fill={C.violet} {...S} />
      <rect x={12} y={18} width={30} height={18} rx={1.5} fill={C.sky} stroke={C.ink} strokeWidth={2} />
      <path d="M16 23H30M16 28H26M16 32H34" stroke={C.white} strokeWidth={2} strokeLinecap="round" opacity={0.85} />
      <path d="M3 40H51L47 47H7Z" fill={C.violetLight} {...S} />
      <rect x={44} y={6} width={15} height={14} rx={1.5} fill={C.yellow} {...S} strokeWidth={2} transform="rotate(8 51 13)" />
      <path d="M47 12H55M47 16H52" stroke={C.ink} strokeWidth={1.5} strokeLinecap="round" transform="rotate(8 51 13)" />
      <path d="M44 44H58V54Q58 60 51 60Q44 60 44 54Z" fill={C.coral} {...S} />
      <path d="M58 47Q62 47 62 51Q62 55 58 55" fill="none" stroke={C.ink} strokeWidth={4.5} />
      <path d="M58 47Q62 47 62 51Q62 55 58 55" fill="none" stroke={C.coral} strokeWidth={1.8} />
      <path d="M48 40Q46 37 48 34M53 40Q51 37 53 34" fill="none" stroke={C.cream} strokeWidth={1.6} strokeLinecap="round" opacity={0.8} />
      <path d="M15 20L22 20" {...gloss} />
    </>
  );
}

function Beach() {
  return (
    <>
      <circle cx={50} cy={13} r={8} fill={C.yellow} {...S} />
      <path d="M50 1V3M62 13H60M58.5 4.5L57 6M41.5 4.5L43 6" stroke={C.yellow} strokeWidth={2.5} strokeLinecap="round" />
      <path d="M8 30Q24 6 44 28Z" fill={C.pink} {...S} />
      <path d="M8 30Q16 22 19 13M44 28Q34 20 30 10" fill="none" stroke={C.ink} strokeWidth={2} />
      <path d="M19 13Q24 24 30 10" fill={C.cream} stroke={C.ink} strokeWidth={2} strokeLinejoin="round" />
      <path d="M26 23L22 52" stroke={C.ink} strokeWidth={4.5} strokeLinecap="round" />
      <path d="M26 23L22 52" stroke={C.cream} strokeWidth={1.8} strokeLinecap="round" />
      <path d="M2 50Q14 44 30 50Q46 56 62 50V62H2Z" fill={C.yellowDeep} {...S} />
      <path d="M2 56Q10 52 18 56Q26 60 34 56Q42 52 50 56Q56 59 62 56" fill="none" stroke={C.sky} strokeWidth={3} strokeLinecap="round" />
      <circle cx={46} cy={46} r={4.5} fill={C.blue} {...S} strokeWidth={2} />
      <path d="M43 44Q46 42 49 44" fill="none" stroke={C.white} strokeWidth={1.5} />
    </>
  );
}

/** One distinct flat-cartoon icon per play environment. */
export function EnvironmentArt({ env, size = 48 }: { env: Environment; size?: number }) {
  const g = `env-${safeId(useId())}`;
  const art: Record<Environment, ReactNode> = {
    RESTAURANT: <Restaurant />,
    HOSTEL: <Hostel />,
    OUTDOOR: <Outdoor />,
    CLASSROOM: <Classroom />,
    OFFICE: <Office />,
    BEACH: <Beach />,
    INDOOR: <Indoor g={g} />,
    ROAD_TRIP: <RoadTrip />,
    GENERAL: <General />,
  };
  return (
    <svg className="art-env" data-env={env} viewBox="0 0 64 64" width={size} height={size} {...decorative}>
      {art[env]}
    </svg>
  );
}
