/** Midnight Carnival illustration palette (mirrors src/styles/tokens.css). */
export const C = {
  ink: "#2a1150",
  night: "#1a0940",
  night2: "#3b1784",
  violet: "#8b5cf6",
  violetLight: "#a78bfa",
  coral: "#ff7a59",
  pink: "#ff4f8b",
  yellow: "#ffd93d",
  yellowDeep: "#ffb03b",
  blue: "#3b82f6",
  sky: "#38bdf8",
  mint: "#34d399",
  cream: "#fff6ec",
  white: "#ffffff",
  /** Muted violet for thin line work that must read on the night background. */
  wire: "#7a5cc8",
} as const;

/** Shared props for decorative SVGs: hidden from assistive tech, never focusable. */
export const decorative = { "aria-hidden": true, focusable: "false" } as const;

/** Make a React useId() value safe for use inside url(#…). */
export const safeId = (id: string) => id.replace(/[^a-zA-Z0-9_-]/g, "");

/** Four-point sparkle path centred on (cx, cy) with radius r. */
export const sparkle = (cx: number, cy: number, r: number) =>
  `M${cx} ${cy - r}Q${cx} ${cy} ${cx + r} ${cy}Q${cx} ${cy} ${cx} ${cy + r}Q${cx} ${cy} ${cx - r} ${cy}Q${cx} ${cy} ${cx} ${cy - r}Z`;
