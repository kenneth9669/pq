"use client";

import Link from "next/link";
import type { CaptureMode, SessionPhase } from "@/types/photo-booth";

export interface CaptureControlsProps {
  mode: CaptureMode;
  phase: SessionPhase;
  isCameraReady: boolean;
  capturedCount: number;
  totalCount: number;
  retakeSlotIndex: number | null;
  captureError: string | null;
  onStartSession: () => void;
  onPauseSession: () => void;
  onResumeSession: () => void;
  onCancelSession: () => void;
  onRestartSession: () => void;
  onResetSession: () => void;
  onCaptureManualPhoto: () => void;
}

export function CaptureControls({
  mode,
  phase,
  isCameraReady,
  capturedCount,
  totalCount,
  retakeSlotIndex,
  captureError,
  onStartSession,
  onPauseSession,
  onResumeSession,
  onCancelSession,
  onRestartSession,
  onResetSession,
  onCaptureManualPhoto,
}: CaptureControlsProps) {
  const isAutoRunning =
    phase === "countdown" || phase === "interval" || phase === "capturing";
  const isRetakingSingle = retakeSlotIndex !== null;

  return (
    <div className="rounded-3xl border border-[#f2d6e0] bg-white/85 p-4 shadow-lg shadow-[#e6c5d2]/25 backdrop-blur-sm sm:px-6">
      {captureError && (
        <p
          role="alert"
          className="mb-3 rounded-2xl bg-[#fce8ef] px-4 py-2 text-center text-xs font-medium text-[#9e4768]"
        >
          {captureError}
        </p>
      )}

      {/* IDLE STATE */}
      {phase === "idle" && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-[#8c6c77]">
            <span className="font-semibold text-[#654c55]">
              {mode === "automatic" ? "Automatic" : "Manual"}
            </span>{" "}
            · {totalCount} {totalCount === 1 ? "photo" : "photos"}
          </div>

          {mode === "automatic" ? (
            <button
              type="button"
              disabled={!isCameraReady}
              onClick={onStartSession}
              className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full bg-[#d994ad] px-8 py-3 text-sm font-medium tracking-wide text-white shadow-md shadow-[#e8c4d1]/60 transition hover:-translate-y-0.5 hover:bg-[#c77d99] disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-50 sm:flex-initial"
            >
              <span>Start Auto Capture</span>
            </button>
          ) : (
            <div className="flex flex-1 flex-wrap items-center justify-end gap-2.5 sm:flex-initial">
              <button
                type="button"
                disabled={!isCameraReady}
                onClick={onStartSession}
                className="min-h-11 rounded-full border border-[#edd0dc] bg-[#fff8fa] px-5 py-2.5 text-xs font-medium text-[#755762] transition hover:bg-[#fcecf2] disabled:cursor-not-allowed disabled:opacity-50"
              >
                Start Manual Session
              </button>
              <button
                type="button"
                disabled={!isCameraReady}
                onClick={onCaptureManualPhoto}
                aria-label="Take photo"
                className="inline-flex min-h-12 items-center justify-center gap-2.5 rounded-full bg-[#d994ad] px-7 py-3 text-sm font-medium tracking-wide text-white shadow-md shadow-[#e8c4d1]/60 transition hover:-translate-y-0.5 hover:bg-[#c77d99] disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <span
                  aria-hidden="true"
                  className="h-3.5 w-3.5 rounded-full border-2 border-white bg-white/40"
                />
                <span>
                  Take Photo ({Math.min(capturedCount + 1, totalCount)} /{" "}
                  {totalCount})
                </span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* AUTOMATIC ACTIVE (COUNTDOWN / INTERVAL / CAPTURING) — strictly essential controls & progress */}
      {isAutoRunning && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="rounded-full bg-[#fdf1f5] px-4 py-1.5 text-xs font-semibold tabular-nums text-[#654c55]">
            {isRetakingSingle
              ? `Photo ${(retakeSlotIndex ?? 0) + 1} / ${totalCount}`
              : `${capturedCount} / ${totalCount}`}
          </span>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              disabled={phase === "capturing"}
              onClick={onPauseSession}
              className="min-h-11 rounded-full border border-[#dfb2c4] bg-[#fff8fa] px-6 py-2.5 text-xs font-semibold tracking-wide text-[#654c55] transition hover:bg-[#fcecf2] disabled:cursor-not-allowed disabled:opacity-50"
            >
              Pause
            </button>
            <button
              type="button"
              onClick={onCancelSession}
              className="min-h-11 rounded-full border border-[#edd0dc] bg-white px-6 py-2.5 text-xs font-medium tracking-wide text-[#9c6277] transition hover:bg-[#fdf0f4]"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* PAUSED STATE */}
      {phase === "paused" && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="rounded-full bg-[#fdf1f5] px-4 py-1.5 text-xs font-semibold tabular-nums text-[#654c55]">
            {isRetakingSingle
              ? `Photo ${(retakeSlotIndex ?? 0) + 1} / ${totalCount}`
              : `${capturedCount} / ${totalCount}`}
          </span>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              disabled={!isCameraReady}
              onClick={onResumeSession}
              className="min-h-11 rounded-full bg-[#d994ad] px-6 py-2.5 text-xs font-semibold tracking-wide text-white shadow-sm transition hover:bg-[#c77d99] disabled:cursor-not-allowed disabled:opacity-50"
            >
              Resume
            </button>
            {!isRetakingSingle && (
              <button
                type="button"
                disabled={!isCameraReady}
                onClick={onRestartSession}
                className="min-h-11 rounded-full border border-[#edd0dc] bg-[#fff8fa] px-5 py-2.5 text-xs font-medium text-[#755762] transition hover:bg-[#fcecf2] disabled:cursor-not-allowed disabled:opacity-50"
              >
                Restart
              </button>
            )}
            <button
              type="button"
              onClick={onCancelSession}
              className="min-h-11 rounded-full border border-[#edd0dc] bg-white px-5 py-2.5 text-xs font-medium text-[#9c6277] transition hover:bg-[#fdf0f4]"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* MANUAL ACTIVE STATE */}
      {phase === "manual_active" && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="rounded-full bg-[#fdf1f5] px-4 py-1.5 text-xs font-semibold tabular-nums text-[#654c55]">
            {isRetakingSingle
              ? `Retaking Photo ${(retakeSlotIndex ?? 0) + 1}`
              : `${capturedCount} / ${totalCount}`}
          </span>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              disabled={!isCameraReady}
              onClick={onCaptureManualPhoto}
              aria-label={
                isRetakingSingle
                  ? `Capture replacement for photo ${(retakeSlotIndex ?? 0) + 1}`
                  : `Capture photo ${capturedCount + 1} of ${totalCount}`
              }
              className="inline-flex min-h-12 items-center justify-center gap-2.5 rounded-full bg-[#d994ad] px-7 py-3 text-sm font-medium tracking-wide text-white shadow-md shadow-[#e8c4d1]/60 transition hover:-translate-y-0.5 hover:bg-[#c77d99] disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span
                aria-hidden="true"
                className="h-3.5 w-3.5 rounded-full border-2 border-white bg-white/40"
              />
              <span>
                {isRetakingSingle
                  ? `Capture Photo ${(retakeSlotIndex ?? 0) + 1}`
                  : "Shutter"}
              </span>
            </button>

            {!isRetakingSingle && capturedCount > 0 && (
              <button
                type="button"
                disabled={!isCameraReady}
                onClick={onRestartSession}
                className="min-h-11 rounded-full border border-[#edd0dc] bg-[#fff8fa] px-5 py-2.5 text-xs font-medium text-[#755762] transition hover:bg-[#fcecf2] disabled:cursor-not-allowed disabled:opacity-50"
              >
                Restart
              </button>
            )}

            <button
              type="button"
              onClick={onCancelSession}
              className="min-h-11 rounded-full border border-[#edd0dc] bg-white px-5 py-2.5 text-xs font-medium text-[#9c6277] transition hover:bg-[#fdf0f4]"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* COMPLETED STATE */}
      {phase === "completed" && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-[#f8dce6] px-3.5 py-1 text-xs font-semibold tabular-nums text-[#7a4f60]">
              {capturedCount} / {totalCount} complete
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onResetSession}
              className="min-h-11 rounded-full border border-[#edd0dc] bg-[#fff8fa] px-5 py-2.5 text-xs font-medium text-[#755762] transition hover:bg-[#fcecf2]"
            >
              Change Settings
            </button>
            <button
              type="button"
              disabled={!isCameraReady}
              onClick={onRestartSession}
              className="min-h-11 rounded-full border border-[#e3b3c6] bg-[#fdf0f5] px-5 py-2.5 text-xs font-medium text-[#7a4f60] transition hover:bg-[#fae2ec] disabled:cursor-not-allowed disabled:opacity-50"
            >
              Restart Session
            </button>
            <Link
              href="/editor"
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-[#d994ad] px-6 py-2.5 text-xs font-semibold tracking-wide text-white shadow-md shadow-[#e8c4d1]/60 transition hover:-translate-y-0.5 hover:bg-[#c77d99]"
            >
              <span>Choose Layout</span>
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
