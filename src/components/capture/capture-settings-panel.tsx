"use client";

import {
  COUNTDOWN_OPTIONS,
  INTERVAL_OPTIONS,
  PHOTO_COUNT_OPTIONS,
  type CaptureMode,
  type CaptureSettings,
  type CountdownSeconds,
  type IntervalSeconds,
  type PhotoCount,
  type SessionPhase,
} from "@/types/photo-booth";

export interface CaptureSettingsPanelProps {
  settings: CaptureSettings;
  phase: SessionPhase;
  layoutSlotCount?: PhotoCount;
  isPhotoCountCustomized?: boolean;
  onSelectPhotoCount: (count: PhotoCount) => void;
  onAlignPhotoCountWithLayout?: (slotCount: PhotoCount) => void;
  onSelectCountdown: (seconds: CountdownSeconds) => void;
  onSelectInterval: (seconds: IntervalSeconds) => void;
  onSelectMode: (mode: CaptureMode) => void;
}

export function CaptureSettingsPanel({
  settings,
  phase,
  layoutSlotCount,
  isPhotoCountCustomized = false,
  onSelectPhotoCount,
  onAlignPhotoCountWithLayout,
  onSelectCountdown,
  onSelectInterval,
  onSelectMode,
}: CaptureSettingsPanelProps) {
  const canEditPhotoCount = phase === "idle";
  const canEditMode = phase === "idle" || phase === "completed";
  const canEditTiming =
    phase === "idle" || phase === "paused" || phase === "completed";

  return (
    <section
      aria-label="Capture settings"
      className="rounded-3xl border border-[#f2d6e0] bg-white/85 p-5 shadow-xl shadow-[#e6c5d2]/25 backdrop-blur-sm"
    >
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-serif text-xl text-[#654c55]">Booth Settings</h2>
        <span className="text-xs text-[#c78da3]" aria-hidden="true">
          ♡
        </span>
      </div>

      <div className="space-y-4">
        {/* Capture Mode */}
        <div>
          <span className="mb-2 block text-xs font-medium uppercase tracking-[0.18em] text-[#a78290]">
            Capture Mode
          </span>
          <div
            role="group"
            aria-label="Capture mode"
            className="grid grid-cols-2 gap-2 rounded-full border border-[#f0d5df] bg-[#fff7fa] p-1"
          >
            {(["automatic", "manual"] as const).map((modeOption) => {
              const selected = settings.mode === modeOption;
              return (
                <button
                  key={modeOption}
                  type="button"
                  disabled={!canEditMode}
                  aria-pressed={selected}
                  onClick={() => onSelectMode(modeOption)}
                  className={`min-h-9 rounded-full px-3 py-1.5 text-xs font-medium capitalize transition disabled:cursor-not-allowed disabled:opacity-55 ${
                    selected
                      ? "bg-[#d994ad] text-white shadow-sm"
                      : "text-[#7d5e69] hover:bg-[#fbeaf0]"
                  }`}
                >
                  {modeOption}
                </button>
              );
            })}
          </div>
        </div>

        {/* Number of Photos */}
        <div>
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="text-xs font-medium uppercase tracking-[0.18em] text-[#a78290]">
              Photos
            </span>
            <div className="flex items-center gap-2">
              {canEditPhotoCount &&
                layoutSlotCount !== undefined &&
                isPhotoCountCustomized &&
                settings.photoCount !== layoutSlotCount &&
                onAlignPhotoCountWithLayout && (
                  <button
                    type="button"
                    onClick={() =>
                      onAlignPhotoCountWithLayout(layoutSlotCount)
                    }
                    className="rounded-full bg-[#fcebf1] px-2.5 py-0.5 text-[11px] font-medium text-[#9e5370] transition hover:bg-[#f7d8e4]"
                  >
                    Match layout ({layoutSlotCount})
                  </button>
                )}
              <span className="text-xs text-[#9c7b87]">
                {settings.photoCount}{" "}
                {settings.photoCount === 1 ? "shot" : "shots"}
              </span>
            </div>
          </div>
          <div
            role="group"
            aria-label="Number of photos"
            className="grid grid-cols-7 gap-1.5"
          >
            {PHOTO_COUNT_OPTIONS.map((count) => {
              const selected = settings.photoCount === count;
              return (
                <button
                  key={count}
                  type="button"
                  disabled={!canEditPhotoCount}
                  aria-pressed={selected}
                  aria-label={`${count} photos`}
                  onClick={() => onSelectPhotoCount(count)}
                  className={`min-h-9 rounded-full border text-xs font-semibold tabular-nums transition disabled:cursor-not-allowed disabled:opacity-55 ${
                    selected
                      ? "border-[#d994ad] bg-[#d994ad] text-white shadow-sm"
                      : "border-[#efd3de] bg-[#fff9fb] text-[#755762] hover:border-[#dfb2c4] hover:bg-[#fcecf2]"
                  }`}
                >
                  {count}
                </button>
              );
            })}
          </div>
        </div>

        {/* Automatic Timing Controls */}
        {settings.mode === "automatic" && (
          <>
            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-medium uppercase tracking-[0.18em] text-[#a78290]">
                  Countdown
                </span>
                <span className="text-xs text-[#9c7b87]">
                  {settings.countdownSeconds}s
                </span>
              </div>
              <div
                role="group"
                aria-label="Countdown seconds"
                className="grid grid-cols-3 gap-2"
              >
                {COUNTDOWN_OPTIONS.map((seconds) => {
                  const selected = settings.countdownSeconds === seconds;
                  return (
                    <button
                      key={seconds}
                      type="button"
                      disabled={!canEditTiming}
                      aria-pressed={selected}
                      aria-label={`${seconds} seconds countdown`}
                      onClick={() => onSelectCountdown(seconds)}
                      className={`min-h-9 rounded-full border px-3 py-1.5 text-xs font-medium tabular-nums transition disabled:cursor-not-allowed disabled:opacity-55 ${
                        selected
                          ? "border-[#d994ad] bg-[#d994ad] text-white shadow-sm"
                          : "border-[#efd3de] bg-[#fff9fb] text-[#755762] hover:border-[#dfb2c4] hover:bg-[#fcecf2]"
                      }`}
                    >
                      {seconds}s
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-medium uppercase tracking-[0.18em] text-[#a78290]">
                  Interval
                </span>
                <span className="text-xs text-[#9c7b87]">
                  {settings.intervalSeconds}s between shots
                </span>
              </div>
              <div
                role="group"
                aria-label="Interval between photos"
                className="grid grid-cols-3 gap-2"
              >
                {INTERVAL_OPTIONS.map((seconds) => {
                  const selected = settings.intervalSeconds === seconds;
                  return (
                    <button
                      key={seconds}
                      type="button"
                      disabled={!canEditTiming}
                      aria-pressed={selected}
                      aria-label={`${seconds} seconds interval`}
                      onClick={() => onSelectInterval(seconds)}
                      className={`min-h-9 rounded-full border px-3 py-1.5 text-xs font-medium tabular-nums transition disabled:cursor-not-allowed disabled:opacity-55 ${
                        selected
                          ? "border-[#d994ad] bg-[#d994ad] text-white shadow-sm"
                          : "border-[#efd3de] bg-[#fff9fb] text-[#755762] hover:border-[#dfb2c4] hover:bg-[#fcecf2]"
                      }`}
                    >
                      {seconds}s
                    </button>
                  );
                })}
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
