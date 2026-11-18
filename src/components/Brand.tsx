import type { CSSProperties } from "react";
import type { Player } from "@/lib/game/engine";

export function Logo({ size = "lg", className = "" }: { size?: "lg" | "sm"; className?: string }) {
  return (
    <h1 className={`logo ${size === "sm" ? "logo--sm" : ""} ${className}`} style={size === "lg" ? { fontSize: "2.4rem" } : undefined}>
      <span className="l-top">
        Truth <span className="l-or">or</span> Dare
      </span>
      <span className="l-bottom">Roulette</span>
    </h1>
  );
}

/** Saved games from before faces existed fall back to the player's initial. */
export function Face({ player, size = 44, style }: { player: Player; size?: number; style?: CSSProperties }) {
  return (
    <span className="face" style={{ "--pc": player.color, width: size, height: size, fontSize: size * 0.56, ...style } as CSSProperties}>
      {player.face ?? player.name[0]?.toUpperCase()}
    </span>
  );
}
