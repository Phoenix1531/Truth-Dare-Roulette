"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Flag, MapPin, SlidersHorizontal, Users, X } from "lucide-react";
import { EnvironmentPicker, PlayerEditor, RulesEditor } from "@/components/play/SetupSteps";
import type { GameSettings, Player } from "@/lib/game/engine";

type Tab = "players" | "place" | "rules";

const TABS: { id: Tab; label: string; Icon: typeof Users }[] = [
  { id: "players", label: "Players", Icon: Users },
  { id: "place", label: "Place", Icon: MapPin },
  { id: "rules", label: "Rules", Icon: SlidersHorizontal },
];

/**
 * Mid-game settings sheet: edit players, place and house rules without
 * walking back through setup. Changes apply live; End game asks once.
 */
export function GameMenu({
  open,
  onClose,
  players,
  settings,
  onPlayersChange,
  onSettingsChange,
  onEndGame,
}: {
  open: boolean;
  onClose: () => void;
  players: Player[];
  settings: GameSettings;
  onPlayersChange: (p: Player[]) => void;
  onSettingsChange: (s: GameSettings) => void;
  onEndGame: () => void;
}) {
  const [tab, setTab] = useState<Tab>("players");
  const [confirmEnd, setConfirmEnd] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) {
      setConfirmEnd(false);
      return;
    }
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="sheet-backdrop" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <motion.div
            className="sheet"
            role="dialog"
            aria-modal="true"
            aria-label="Game menu"
            onClick={(e) => e.stopPropagation()}
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", stiffness: 340, damping: 34 }}
          >
            <div className="sheet-grip" aria-hidden />
            <div className="sheet-head">
              <h2 className="title" style={{ fontSize: "1.5rem" }}>
                Game <em>Menu</em>
              </h2>
              <button ref={closeRef} className="icon-btn" onClick={onClose} aria-label="Close menu">
                <X size={20} strokeWidth={2.6} aria-hidden />
              </button>
            </div>

            <div className="seg" role="tablist" aria-label="Game settings">
              {TABS.map(({ id, label, Icon }) => (
                <button key={id} role="tab" aria-selected={tab === id} className="seg-btn" onClick={() => setTab(id)}>
                  <Icon size={18} strokeWidth={2.4} aria-hidden />
                  {label}
                </button>
              ))}
            </div>

            <div className="sheet-body stack" role="tabpanel">
              {tab === "players" && <PlayerEditor players={players} onChange={onPlayersChange} minPlayers={2} />}
              {tab === "place" && (
                <>
                  <p className="hint">Changes which dares come up from the next spin.</p>
                  <EnvironmentPicker value={settings.environment} onChange={(environment) => onSettingsChange({ ...settings, environment })} />
                </>
              )}
              {tab === "rules" && <RulesEditor settings={settings} onChange={onSettingsChange} />}
            </div>

            <div className="sheet-foot">
              {confirmEnd ? (
                <div className="end-confirm" role="alertdialog" aria-label="End game?">
                  <p>
                    <strong>End this game?</strong> You&apos;ll see the final scores, then players and history are cleared.
                  </p>
                  <div className="row">
                    <button className="btn btn--outline" style={{ flex: 1 }} onClick={() => setConfirmEnd(false)}>
                      Keep playing
                    </button>
                    <button className="btn btn--danger" style={{ flex: 1 }} onClick={onEndGame}>
                      End game
                    </button>
                  </div>
                </div>
              ) : (
                <div className="row">
                  <button className="btn btn--outline btn--danger-outline" style={{ flex: 1 }} onClick={() => setConfirmEnd(true)}>
                    <Flag size={18} aria-hidden /> End game
                  </button>
                  <button className="btn btn--done" style={{ flex: 1.4 }} onClick={onClose}>
                    Back to game
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
