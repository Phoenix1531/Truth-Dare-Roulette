"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Face } from "@/components/Brand";
import { createPlayer, type GameSettings, type Player } from "@/lib/game/engine";
import { DIFFICULTIES, ENVIRONMENTS, ENVIRONMENT_META, type Difficulty } from "@/lib/questions/types";

export function PlayersStep({ players, onChange, onNext }: { players: Player[]; onChange: (p: Player[]) => void; onNext: () => void }) {
  const [name, setName] = useState("");
  const duplicate = players.some((p) => p.name.toLowerCase() === name.trim().toLowerCase());

  const add = () => {
    if (!name.trim() || duplicate || players.length >= 16) return;
    onChange([...players, createPlayer(name, players.length)]);
    setName("");
  };

  return (
    <>
      <div className="stack" style={{ textAlign: "center", gap: 4 }}>
        <h2 className="title">Who&apos;s Playing? 🎉</h2>
        <p className="muted">Add your crew to the game</p>
      </div>

      <form
        className="name-input"
        onSubmit={(e) => {
          e.preventDefault();
          add();
        }}
      >
        <span aria-hidden style={{ marginRight: 8, opacity: 0.7 }}>
          👤
        </span>
        <input placeholder="Enter a name…" value={name} maxLength={20} onChange={(e) => setName(e.target.value)} autoFocus enterKeyHint="done" aria-label="Player name" />
        <motion.button whileTap={{ scale: 0.85, rotate: 90 }} disabled={!name.trim() || duplicate} aria-label="Add player">
          +
        </motion.button>
      </form>
      {duplicate && <p className="muted" style={{ color: "var(--coral)", marginTop: -12, paddingLeft: 18 }}>That name is already in.</p>}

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
                style={{ width: 38, height: 38, border: 0, fontSize: "1rem" }}
                onClick={() => onChange(players.filter((x) => x.id !== p.id))}
                aria-label={`Remove ${p.name}`}
              >
                🗑️
              </motion.button>
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>

      {players.length === 0 && (
        <div className="stack screen--center" style={{ flex: 1, opacity: 0.8, gap: 6 }}>
          <span style={{ fontSize: "4rem" }}>🙌🥳🤪</span>
          <p className="muted">Add at least 2 players to start.</p>
        </div>
      )}

      <div className="spacer" />
      <AnimatePresence>
        {players.length > 0 && (
          <motion.span key={players.length} className="pill count-badge" initial={{ scale: 1.4 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 500, damping: 15 }}>
            👥 {players.length} Player{players.length === 1 ? "" : "s"}
          </motion.span>
        )}
      </AnimatePresence>
      <button className="btn btn--primary btn--block" disabled={players.length < 2} onClick={onNext}>
        Next →
      </button>
    </>
  );
}

export function EnvironmentStep({ settings, onChange, onNext }: { settings: GameSettings; onChange: (s: GameSettings) => void; onNext: () => void }) {
  return (
    <>
      <div className="stack" style={{ textAlign: "center", gap: 4 }}>
        <h2 className="title">Where are you? 📍</h2>
        <p className="muted">Dares will fit your surroundings.</p>
      </div>
      <div className="env-grid">
        {ENVIRONMENTS.map((env, i) => {
          const meta = ENVIRONMENT_META[env];
          return (
            <motion.button
              key={env}
              className="env-card"
              aria-pressed={settings.environment === env}
              onClick={() => onChange({ ...settings, environment: env })}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05, type: "spring", stiffness: 300, damping: 24 }}
              whileTap={{ scale: 0.95 }}
              style={env === "GENERAL" ? { gridColumn: "1 / -1" } : undefined}
            >
              <span className="emoji">{meta.emoji}</span>
              <strong>{meta.label}</strong>
              <small>{meta.blurb}</small>
            </motion.button>
          );
        })}
      </div>
      <div className="spacer" />
      <button className="btn btn--primary btn--block" onClick={onNext}>
        Next →
      </button>
    </>
  );
}

function Switch({ label, hint, checked, onChange }: { label: string; hint: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="switch-row">
      <div>
        <strong>{label}</strong>
        <p className="muted" style={{ fontSize: "0.85rem" }}>
          {hint}
        </p>
      </div>
      <button className="switch" role="switch" aria-checked={checked} aria-label={label} onClick={() => onChange(!checked)} />
    </div>
  );
}

export function PreferencesStep({ settings, onChange, onStart }: { settings: GameSettings; onChange: (s: GameSettings) => void; onStart: () => void }) {
  const toggleDifficulty = (d: Difficulty) => {
    const has = settings.difficulties.includes(d);
    if (has && settings.difficulties.length === 1) return;
    onChange({ ...settings, difficulties: has ? settings.difficulties.filter((x) => x !== d) : [...settings.difficulties, d] });
  };

  return (
    <>
      <div className="stack" style={{ textAlign: "center", gap: 4 }}>
        <h2 className="title">House Rules 📜</h2>
      </div>

      <div className="card stack">
        <strong>Difficulty</strong>
        <div className="chips">
          {DIFFICULTIES.map((d) => (
            <button key={d} className="chip" aria-pressed={settings.difficulties.includes(d)} onClick={() => toggleDifficulty(d)}>
              {d === "EASY" ? "😇 Easy" : d === "MEDIUM" ? "😏 Medium" : "😈 Extreme"}
            </button>
          ))}
        </div>
      </div>

      <div className="card">
        <Switch
          label="No repeats"
          hint="Never show the same question twice this game."
          checked={settings.uniqueQuestions}
          onChange={(v) => onChange({ ...settings, uniqueQuestions: v })}
        />
        <Switch
          label="Fair turns"
          hint="Players who haven't gone yet are more likely to land."
          checked={settings.fairTurns}
          onChange={(v) => onChange({ ...settings, fairTurns: v })}
        />
        <Switch
          label="Mature content"
          hint="Include 18+ questions."
          checked={settings.allowMature}
          onChange={(v) => onChange({ ...settings, allowMature: v })}
        />
      </div>

      <div className="spacer" />
      <button className="btn btn--primary btn--block" onClick={onStart}>
        Let&apos;s Spin! →
      </button>
    </>
  );
}
