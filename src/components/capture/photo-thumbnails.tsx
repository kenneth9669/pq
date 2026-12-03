"use client";

import type { CapturedPhoto, SessionPhase } from "@/types/photo-booth";

export interface PhotoThumbnailsProps {
  slots: (CapturedPhoto | null)[];
  phase: SessionPhase;
  targetSlotIndex: number;
  retakeSlotIndex: number | null;
  isCameraReady: boolean;
  onRetakePhoto: (slotIndex: number) => void;
}

export function PhotoThumbnails({
  slots,
  phase,
  targetSlotIndex,
  retakeSlotIndex,
  isCameraReady,
  onRetakePhoto,
}: PhotoThumbnailsProps) {
  const capturedCount = slots.filter(Boolean).length;
  const isTimerRunning =
    phase === "countdown" || phase === "interval" || phase === "capturing";
  const canTriggerRetake =
    isCameraReady &&
    !isTimerRunning &&
    (phase === "completed" || phase === "manual_active" || phase === "paused");

  return (
    <section
      aria-label="Captured photo thumbnails"
      className="rounded-3xl border border-[#f2d6e0] bg-white/85 p-5 shadow-xl shadow-[#e6c5d2]/25 backdrop-blur-sm"
    >
      <div className="mb-3.5 flex items-center justify-between">
        <h2 className="font-serif text-xl text-[#654c55]">Session Strip</h2>
        <span className="rounded-full bg-[#fdf1f5] px-3 py-1 text-xs font-semibold tabular-nums text-[#8c6574]">
          {capturedCount} / {slots.length}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-2">
        {slots.map((photo, index) => {
          const isTarget =
            (isTimerRunning || phase === "manual_active" || phase === "paused") &&
            targetSlotIndex === index;
          const isBeingRetaken = retakeSlotIndex === index;

          return (
            <div
              key={index}
              className={`group relative overflow-hidden rounded-2xl border bg-[#fff8fa] p-2 transition ${
                isBeingRetaken || isTarget
                  ? "border-[#d994ad] ring-2 ring-[#f1cad8]"
                  : "border-[#f0d5df]"
              }`}
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-[#f7e5ed]">
                {photo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={photo.objectUrl}
                    alt={`Captured photo ${index + 1}`}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-xs font-medium tabular-nums text-[#c49eae]">
                    #{index + 1}
                  </div>
                )}

                <span className="absolute left-2 top-2 rounded-full bg-white/90 px-2 py-0.5 text-[11px] font-semibold tabular-nums text-[#654c55] shadow-sm">
                  {index + 1}
                </span>
              </div>

              {photo && (
                <div className="mt-2 flex items-center justify-between gap-1 px-0.5">
                  <span className="text-[11px] tabular-nums text-[#a4838f]">
                    {photo.width}×{photo.height}
                  </span>
                  <button
                    type="button"
                    disabled={!canTriggerRetake}
                    onClick={() => onRetakePhoto(index)}
                    aria-label={`Retake photo ${index + 1}`}
                    className="min-h-7 rounded-full border border-[#ebd0db] bg-white px-2.5 py-1 text-[11px] font-medium text-[#7b5563] transition hover:border-[#d994ad] hover:bg-[#fcecf2] disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    Retake
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
