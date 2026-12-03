"use client";

import { QUICK_CREATE_DIRECTIONS } from "@/lib/randomizer/engine";
import {
  RANDOMIZER_LOCK_KEYS,
  type QuickCreateDirectionId,
  type RandomizerHistoryEntry,
  type RandomizerLockKey,
  type RandomizerLocks,
} from "@/types/randomizer";

export interface RandomizerPanelProps {
  locks: RandomizerLocks;
  history: readonly RandomizerHistoryEntry[];
  lastDirection: QuickCreateDirectionId | null;
  onRandomizeEverything: () => void;
  onSurpriseMe: () => void;
  onQuickCreate: (direction: QuickCreateDirectionId) => void;
  onShuffleElement: (element: RandomizerLockKey) => void;
  onToggleLock: (element: RandomizerLockKey) => void;
  onLockAll: () => void;
  onUnlockAll: () => void;
  onUndo: () => void;
  onRestoreHistory: (entryId: string) => void;
}

const ELEMENT_LABELS: Record<RandomizerLockKey, string> = {
  theme: "Theme",
  layout: "Layout",
  filter: "Filter",
  background: "Background",
  stickers: "Stickers",
  typography: "Typography",
  frames: "Frames",
  decorations: "Decorations",
};

export function RandomizerPanel({
  locks,
  history,
  lastDirection,
  onRandomizeEverything,
  onSurpriseMe,
  onQuickCreate,
  onShuffleElement,
  onToggleLock,
  onLockAll,
  onUnlockAll,
  onUndo,
  onRestoreHistory,
}: RandomizerPanelProps) {
  const lockedCount = RANDOMIZER_LOCK_KEYS.filter((k) => locks[k]).length;

  return (
    <section
      aria-label="Randomizer and Quick Create"
      className="space-y-5 rounded-3xl border border-[#f2d6e0] bg-white/90 p-5 shadow-xl shadow-[#e6c5d2]/25 backdrop-blur-sm"
    >
      {/* Header + Undo */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-serif text-xl text-[#654c55]">
            Randomizer &amp; Quick Create
          </h2>
          <p className="text-xs text-[#9c7b87]">
            Explore complete looks, lock favorites &amp; shuffle individual parts
          </p>
        </div>

        <button
          type="button"
          disabled={history.length === 0}
          onClick={onUndo}
          aria-label="Undo last randomization"
          className="rounded-full border border-[#edd0dc] bg-[#fff8fa] px-3.5 py-1.5 text-xs font-medium text-[#755762] transition hover:bg-[#fcecf2] disabled:cursor-not-allowed disabled:opacity-40"
        >
          ↶ Undo Mix
        </button>
      </div>

      {/* Primary Actions */}
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        <button
          type="button"
          onClick={onRandomizeEverything}
          className="rounded-full bg-[#d994ad] px-4 py-2.5 text-xs font-semibold text-white shadow-md shadow-[#e6c5d2]/40 transition hover:-translate-y-0.5 hover:bg-[#c77d99]"
        >
          🎲 Randomize Everything
        </button>

        <button
          type="button"
          onClick={onSurpriseMe}
          className="rounded-full border border-[#d994ad] bg-[#fff5f8] px-4 py-2.5 text-xs font-semibold text-[#9a4d6a] transition hover:-translate-y-0.5 hover:bg-[#fceaf1]"
        >
          ✨ Surprise Me
        </button>
      </div>

      {/* Quick Create Directions */}
      <div className="space-y-2.5">
        <span className="block text-xs font-medium uppercase tracking-[0.16em] text-[#a78290]">
          Quick Create Direction
        </span>

        <div className="flex flex-wrap gap-1.5">
          {QUICK_CREATE_DIRECTIONS.map((dir) => {
            const active = lastDirection === dir.id;
            return (
              <button
                key={dir.id}
                type="button"
                onClick={() => onQuickCreate(dir.id)}
                title={dir.tagline}
                aria-pressed={active}
                style={{
                  backgroundColor: active ? "#d58ba5" : dir.accentBg,
                  color: active ? "#ffffff" : dir.accentText,
                }}
                className="rounded-full px-3 py-1.5 text-[11px] font-semibold transition hover:opacity-90"
              >
                {dir.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Individual Shuffle & Lock Controls */}
      <div className="space-y-2.5 rounded-2xl border border-[#f3dce5] bg-[#fff9fb] p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-medium uppercase tracking-[0.16em] text-[#a78290]">
            Shuffle &amp; Lock ({lockedCount}/{RANDOMIZER_LOCK_KEYS.length} locked)
          </span>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onLockAll}
              className="rounded-full border border-[#ebd0db] bg-white px-2.5 py-0.5 text-[10px] font-medium text-[#755762] transition hover:bg-[#fcecf2]"
            >
              Lock All
            </button>
            <button
              type="button"
              onClick={onUnlockAll}
              className="rounded-full border border-[#ebd0db] bg-white px-2.5 py-0.5 text-[10px] font-medium text-[#755762] transition hover:bg-[#fcecf2]"
            >
              Unlock All
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {RANDOMIZER_LOCK_KEYS.map((key) => {
            const locked = locks[key];
            const label = ELEMENT_LABELS[key];
            return (
              <div
                key={key}
                className={`flex items-center justify-between gap-1.5 rounded-2xl border px-2.5 py-2 transition ${
                  locked
                    ? "border-[#d994ad] bg-[#fff1f6]"
                    : "border-[#f0d6e0] bg-white"
                }`}
              >
                <button
                  type="button"
                  disabled={locked}
                  onClick={() => onShuffleElement(key)}
                  aria-label={`Shuffle ${label}`}
                  className="min-w-0 flex-1 text-left text-xs font-semibold text-[#5c434c] transition hover:text-[#b86785] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  ↻ {label}
                </button>

                <button
                  type="button"
                  onClick={() => onToggleLock(key)}
                  aria-pressed={locked}
                  aria-label={`${locked ? "Unlock" : "Lock"} ${label}`}
                  className={`rounded-full px-2 py-0.5 text-[10px] font-semibold transition ${
                    locked
                      ? "bg-[#d58ba5] text-white"
                      : "bg-[#f8eaf0] text-[#7c5d69] hover:bg-[#f0dce4]"
                  }`}
                >
                  {locked ? "Locked" : "Lock"}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Recent Generated Mixes (Compare & Restore) */}
      {history.length > 0 ? (
        <div className="space-y-2">
          <span className="block text-xs font-medium uppercase tracking-[0.16em] text-[#a78290]">
            Previous Mixes (Restore)
          </span>
          <div className="flex flex-wrap gap-1.5">
            {history.slice(0, 4).map((entry) => (
              <button
                key={entry.id}
                type="button"
                onClick={() => onRestoreHistory(entry.id)}
                className="rounded-full border border-[#ebd0db] bg-[#fff8fa] px-3 py-1 text-[11px] font-medium text-[#6e515c] transition hover:border-[#d58ba5] hover:bg-[#fceaf1]"
              >
                ↺ {entry.label}
              </button>
            ))}
          </div>
        </div>
      ) : null}
    </section>
  );
}
