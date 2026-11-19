import type { ReactNode } from "react";
import { C, decorative } from "./colors";

const SKIN = ["#6b3e26", "#ffd7b5", "#e0a372", "#c68642", "#f1c27d"];
const HAIR = { dark: "#2b1a12", brown: "#5a2d1a", ginger: "#e8642a" };

/** Outlined limb: thick ink stroke under a skin-coloured stroke. */
function Arm({ d, skin }: { d: string; skin: string }) {
  return (
    <>
      <path d={d} fill="none" stroke={C.ink} strokeWidth={12} strokeLinecap="round" />
      <path d={d} fill="none" stroke={skin} strokeWidth={6.5} strokeLinecap="round" />
    </>
  );
}

const Hand = ({ x, y, skin }: { x: number; y: number; skin: string }) => (
  <circle cx={x} cy={y} r={6.5} fill={skin} stroke={C.ink} strokeWidth={2.5} />
);

const UP_R = "M15 34Q30 12 30 -20";
const UP_L = "M-15 34Q-30 12 -30 -20";

interface PersonProps {
  x: number;
  skin: string;
  shirt: string;
  scale?: number;
  back?: ReactNode;
  front?: ReactNode;
  arms: ReactNode;
}

function Person({ x, skin, shirt, scale = 1, back, front, arms }: PersonProps) {
  return (
    <g transform={`translate(${x} ${140 - 62 * scale}) scale(${scale})`}>
      {arms}
      {back}
      <path d="M-23 64C-23 36-13 22 0 22S23 36 23 64Z" fill={shirt} stroke={C.ink} strokeWidth={3} />
      <path d="M-14 34Q-12 28-6 26" fill="none" stroke={C.white} strokeWidth={3} strokeLinecap="round" opacity={0.45} />
      <circle r={17} fill={skin} stroke={C.ink} strokeWidth={3} />
      <path d="M-9-1q3-4 6 0M3-1q3-4 6 0" fill="none" stroke={C.ink} strokeWidth={2.5} strokeLinecap="round" />
      <path d="M-7 5Q0 15 7 5Z" fill={C.ink} />
      <circle cx={-11} cy={5} r={3} fill={C.pink} opacity={0.45} />
      <circle cx={11} cy={5} r={3} fill={C.pink} opacity={0.45} />
      {front}
    </g>
  );
}

const CONFETTI: [number, number, string, number][] = [
  [20, 18, C.yellow, 20], [78, 8, C.pink, -30], [146, 22, C.mint, 45], [214, 6, C.coral, 10],
  [286, 20, C.blue, -20], [340, 10, C.yellow, 35], [118, 50, C.violetLight, 60], [300, 54, C.pink, -45],
];

/** Row of five cheering party-goers, 360×140, scales to full width. */
export function PartyCrowd() {
  const [s1, s2, s3, s4, s5] = SKIN;
  return (
    <svg className="art-party-crowd" viewBox="0 0 360 140" width="100%" preserveAspectRatio="xMidYMax meet" {...decorative}>
      {CONFETTI.map(([x, y, c, r], i) => (
        <rect key={i} className="art-confetti" x={x} y={y} width={7} height={4} rx={1.5} fill={c} transform={`rotate(${r} ${x} ${y})`} />
      ))}

      {/* 1 — afro, both arms in a V */}
      <Person
        x={38} skin={s1} shirt={C.coral}
        arms={<><Arm d={UP_L} skin={s1} /><Arm d={UP_R} skin={s1} /><Hand x={-30} y={-22} skin={s1} /><Hand x={30} y={-22} skin={s1} /></>}
        back={<circle cy={-5} r={23} fill={HAIR.dark} stroke={C.ink} strokeWidth={3} />}
      />

      {/* 2 — party hat, one hand waving */}
      <Person
        x={108} skin={s2} shirt={C.blue}
        arms={<><Arm d="M-15 34Q-32 20 -34 -6" skin={s2} /><Hand x={-34} y={-8} skin={s2} /></>}
        front={
          <>
            <path d="M-12-12L0-46 12-12Z" fill={C.yellow} stroke={C.ink} strokeWidth={2.5} strokeLinejoin="round" />
            <path d="M-8-23 7-28M-4-34 4-37" stroke={C.pink} strokeWidth={3} strokeLinecap="round" />
            <circle cy={-48} r={5} fill={C.pink} stroke={C.ink} strokeWidth={2} />
          </>
        }
      />

      {/* 3 — long hair, centre, both arms straight up */}
      <Person
        x={180} skin={s3} shirt={C.yellow} scale={1.1}
        arms={<><Arm d="M-14 34Q-24 8 -22 -26" skin={s3} /><Arm d="M14 34Q24 8 22 -26" skin={s3} /><Hand x={-22} y={-28} skin={s3} /><Hand x={22} y={-28} skin={s3} /></>}
        back={<path d="M-20 4C-24-24 24-24 20 4L22 30H-22Z" fill={HAIR.brown} stroke={C.ink} strokeWidth={3} strokeLinejoin="round" />}
        front={<path d="M-16-6C-12-21 12-21 16-6C8-12-4-12-16-6Z" fill={HAIR.brown} stroke={C.ink} strokeWidth={2} strokeLinejoin="round" />}
      />

      {/* 4 — cap, peace sign */}
      <Person
        x={252} skin={s4} shirt={C.mint}
        arms={
          <>
            <Arm d="M-15 34Q-30 14 -30 -16" skin={s4} />
            <path d="M-30-22-34-36M-30-22-25-36" stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
            <path d="M-30-22-34-36M-30-22-25-36" stroke={s4} strokeWidth={3.5} strokeLinecap="round" />
            <Hand x={-30} y={-18} skin={s4} />
          </>
        }
        front={
          <>
            <path d="M-17-4C-17-23 17-23 17-4Z" fill={C.violet} stroke={C.ink} strokeWidth={2.5} strokeLinejoin="round" />
            <path d="M10-6H29Q31-2 27 0H10Z" fill={C.violet} stroke={C.ink} strokeWidth={2.5} strokeLinejoin="round" />
            <path d="M-10-12Q-6-18 0-18" fill="none" stroke={C.white} strokeWidth={2.5} strokeLinecap="round" opacity={0.5} />
          </>
        }
      />

      {/* 5 — ginger bun, fist pump */}
      <Person
        x={322} skin={s5} shirt={C.pink}
        arms={<><Arm d="M15 34Q34 18 32 -12" skin={s5} /><Hand x={32} y={-14} skin={s5} /></>}
        back={<circle cy={-21} r={8} fill={HAIR.ginger} stroke={C.ink} strokeWidth={2.5} />}
        front={<path d="M-17-2C-17-23 17-23 17-2C10-11-10-11-17-2Z" fill={HAIR.ginger} stroke={C.ink} strokeWidth={2.5} strokeLinejoin="round" />}
      />
    </svg>
  );
}
