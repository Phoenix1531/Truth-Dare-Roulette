"use client";

import { useState, type CSSProperties, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Flame, Plus, Repeat, Scale, Trash, UserRound } from "lucide-react";
import { Face } from "@/components/Brand";
import { EnvironmentArt, PartyCrowd } from "@/components/art";
import { createPlayer, type GameSettings, type Player } from "@/lib/game/engine";
import { DIFFICULTIES, ENVIRONMENTS, ENVIRONMENT_META, type Difficulty, type Environment } from "@/lib/questions/types";

/** Decorative accent per place: tints the tile's art bubble and bottom lip. */
const ENV_ACCENT: Record<Environment, string> = {
  RESTAURANT: "#ff7a59",
  HOSTEL: "#ff4f8b",
  OUTDOOR: "#34d399",
  CLASSROOM: "#3b9cff",
  OFFICE: "#8b5cf6",
  BEACH: "#ffb03b",
  INDOOR: "#a855f7",
  ROAD_TRIP: "#ffc93d",
  GENERAL: "#22d3ee",
};

const LEVELS: Record<Difficulty, { emoji: string; label: string; hint: string; color: string }> = {
  EASY: { emoji: "😇", label: "Easy", hint: "Warm-up", color: "#34d399" },
  MEDIUM: { emoji: "😏", label: "Medium", hint: "Spicy", color: "#ffd93d" },
  EXTREME: { emoji: "😈", label: "Extreme", hint: "No mercy", color: "#ff8a6a" },
};

/** Name input + player list. Shared by the setup step and the in-game menu. */
export function PlayerEditor({ players, onChange, minPlayers = 0 }: { players: Player[]; onChange: (p: Player[]) => void; minPlayers?: number }) {
  const [name, setName] = useState("");
  const duplicate = players.some((p) => p.name.toLowerCase() === name.trim().toLowerCase());
  const canRemove = players.length > minPlayers;

  const add = () => {
    if (!name.trim() || duplicate || players.length >= 16) return;
    onChange([...players, createPlayer(name, players.length)]);
    setName("");
  };

  return (
    <>
      <form
        className="name-input"
        onSubmit={(e) => {
          e.preventDefault();
          add();
        }}
      >
        <UserRound size={20} aria-hidden style={{ marginRight: 8, opacity: 0.7, flex: "none" }} />
        <input
          placeholder="Enter a name…"
          value={name}
          maxLength={20}
          onChange={(e) => setName(e.target.value)}
          enterKeyHint="done"
          aria-label="Player name"
          aria-invalid={duplicate || undefined}
          aria-describedby={duplicate ? "name-error" : undefined}
        />
        <motion.button whileTap={{ scale: 0.85, rotate: 90 }} disabled={!name.trim() || duplicate} aria-label="Add player">
          <Plus size={24} strokeWidth={3} aria-hidden />
        </motion.button>
      </form>
      {duplicate && (
        <p id="name-error" className="error-text" role="alert" style={{ marginTop: -12, paddingLeft: 18 }}>
          That name is already in.
        </p>
      )}

      <motion.ul className="stack" style={{ listStyle: "none", padding: 0, margin: 0, gap: 10 }} layout>
        <AnimatePresence initial={false}>
          {players.map((p) => (
            <motion.li
              key={p.id}
              layout
              initial={{ opacity: 0, x: -40, scale: 0.8 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 60, scale: 0.8 }}
              transition={{ type: "spring", stiffness: 420, damping: 28 }}
              className="player-row"
              style={{ "--pc": p.color } as React.CSSProperties}
            >
              <Face player={p} />
              <strong>{p.name}</strong>
              <motion.button
                whileTap={{ scale: 0.8 }}
                className="icon-btn"
                disabled={!canRemove}
                onClick={() => onChange(players.filter((x) => x.id !== p.id))}
                aria-label={`Remove ${p.name}`}
              >
                <Trash size={18} aria-hidden />
              </motion.button>
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>
      {!canRemove && minPlayers > 0 && <p className="hint">You need at least {minPlayers} players to keep spinning.</p>}
    </>
  );
}

export function PlayersStep({ players, onChange, onNext }: { players: Player[]; onChange: (p: Player[]) => void; onNext: () => void }) {
  return (
    <>
      <div className="step-head">
        <h2 className="title">
          Who&apos;s <em>Playing?</em>
        </h2>
        <p className="muted">Add your crew to the game</p>
      </div>

      <PlayerEditor players={players} onChange={onChange} />

      {players.length === 0 && (
        <div className="crowd-empty">
          <div className="crowd-art" aria-hidden>
            <PartyCrowd />
          </div>
          <p className="muted">Add at least 2 players to start the party.</p>
        </div>
      )}

      <div className="spacer" />
      <div className="step-cta">
        <AnimatePresence>
          {players.length > 0 && (
            <motion.span
              key={players.length}
              className="pill count-badge"
              role="status"
              initial={{ scale: 1.4 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 500, damping: 15 }}
            >
              👥 {players.length} Player{players.length === 1 ? "" : "s"}
            </motion.span>
          )}
        </AnimatePresence>
        <button className="btn btn--primary btn--block" disabled={players.length < 2} onClick={onNext}>
          Next →
        </button>
      </div>
    </>
  );
}

export function EnvironmentPicker({ value, onChange }: { value: Environment; onChange: (env: Environment) => void }) {
  return (
    <div className="env-grid" role="group" aria-label="Where are you playing?">
      {ENVIRONMENTS.map((env, i) => {
        const meta = ENVIRONMENT_META[env];
        return (
          <motion.button
            key={env}
            className={`env-card ${env === "GENERAL" ? "env-card--wide" : ""}`}
            aria-pressed={value === env}
            onClick={() => onChange(env)}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05, type: "spring", stiffness: 300, damping: 24 }}
            whileTap={{ scale: 0.95 }}
            style={{ "--ec": ENV_ACCENT[env] } as CSSProperties}
          >
            <span className="env-art" aria-hidden>
              <EnvironmentArt env={env} size={env === "GENERAL" ? 52 : 48} />
            </span>
            <span className="env-text">
              <strong>{meta.label}</strong>
              <small>{meta.blurb}</small>
            </span>
          </motion.button>
        );
      })}
    </div>
  );
}

export function EnvironmentStep({ settings, onChange, onNext }: { settings: GameSettings; onChange: (s: GameSettings) => void; onNext: () => void }) {
  return (
    <>
      <div className="step-head">
        <h2 className="title">
          Where are <em>you?</em>
        </h2>
        <p className="muted">Dares will fit your surroundings.</p>
      </div>
      <EnvironmentPicker value={settings.environment} onChange={(environment) => onChange({ ...settings, environment })} />
      <div className="spacer" />
      <div className="step-cta">
        <button className="btn btn--primary btn--block" onClick={onNext}>
          Next →
        </button>
      </div>
    </>
  );
}

function Switch({ icon, label, hint, checked, onChange }: { icon: ReactNode; label: string; hint: string; checked: boolean; onChange: (v: boolean) => void }) {
  const id = `rule-${label.replace(/\W+/g, "-").toLowerCase()}`;
  return (
    <div className="rule">
      <span className="rule-icon" aria-hidden>
        {icon}
      </span>
      <div className="rule-text">
        <strong id={id}>{label}</strong>
        <p className="hint" id={`${id}-hint`}>
          {hint}
        </p>
      </div>
      <button className="switch" role="switch" aria-checked={checked} aria-labelledby={id} aria-describedby={`${id}-hint`} onClick={() => onChange(!checked)} />
    </div>
  );
}

export function RulesEditor({ settings, onChange }: { settings: GameSettings; onChange: (s: GameSettings) => void }) {
  const toggleDifficulty = (d: Difficulty) => {
    const has = settings.difficulties.includes(d);
    if (has && settings.difficulties.length === 1) return;
    onChange({ ...settings, difficulties: has ? settings.difficulties.filter((x) => x !== d) : [...settings.difficulties, d] });
  };

  return (
    <>
      <div className="card">
        <h3 className="section-label" id="level-label">
          How wild? <span className="hint" style={{ fontFamily: "var(--font-rounded)", fontSize: "0.8rem" }}>pick one or more</span>
        </h3>
        <div className="level-grid" role="group" aria-labelledby="level-label">
          {DIFFICULTIES.map((d) => (
            <motion.button
              key={d}
              whileTap={{ scale: 0.92 }}
              className="level"
              aria-pressed={settings.difficulties.includes(d)}
              onClick={() => toggleDifficulty(d)}
              style={{ "--lc": LEVELS[d].color } as CSSProperties}
            >
              <span className="level-emoji" aria-hidden>
                {LEVELS[d].emoji}
              </span>
              {LEVELS[d].label}
              <small>{LEVELS[d].hint}</small>
            </motion.button>
          ))}
        </div>
      </div>

      <div className="card rules-card">
        <Switch
          icon={<Repeat size={20} strokeWidth={2.4} />}
          label="No repeats"
          hint="Never show the same question twice this game."
          checked={settings.uniqueQuestions}
          onChange={(v) => onChange({ ...settings, uniqueQuestions: v })}
        />
        <Switch
          icon={<Scale size={20} strokeWidth={2.4} />}
          label="Fair turns"
          hint="Players who haven't gone yet are more likely to land."
          checked={settings.fairTurns}
          onChange={(v) => onChange({ ...settings, fairTurns: v })}
        />
        <Switch
          icon={<Flame size={20} strokeWidth={2.4} />}
          label="Mature content"
          hint="Include 18+ questions."
          checked={settings.allowMature}
          onChange={(v) => onChange({ ...settings, allowMature: v })}
        />
      </div>
    </>
  );
}

export function PreferencesStep({ settings, onChange, onStart }: { settings: GameSettings; onChange: (s: GameSettings) => void; onStart: () => void }) {
  return (
    <>
      <div className="step-head">
        <h2 className="title">
          House <em>Rules</em>
        </h2>
        <p className="muted">Set the vibe before the first spin.</p>
      </div>

      <RulesEditor settings={settings} onChange={onChange} />

      <div className="spacer" />
      <div className="step-cta">
        <button className="btn btn--primary btn--block" onClick={onStart}>
          Let&apos;s Spin! →
        </button>
      </div>
    </>
  );
}
