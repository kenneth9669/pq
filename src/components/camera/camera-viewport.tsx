"use client";

import { useEffect, useRef } from "react";
import { renderLiveCameraFrame } from "@/lib/effects/live-camera-renderer";
import type { CameraEffectId } from "@/types/effects";
import type { CameraStatus, SessionPhase } from "@/types/photo-booth";
import type { FilterPresetId } from "@/types/photo-edit";

export interface CameraViewportProps {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  status: CameraStatus;
  isVideoReady: boolean;
  isMirrored: boolean;
  errorMessage: string | null;
  phase: SessionPhase;
  remainingSeconds: number;
  capturedCount: number;
  totalCount: number;
  isFlashing: boolean;
  filterPreset?: FilterPresetId;
  effectId?: CameraEffectId;
  effectIntensity?: number;
  onRetryCamera: () => void;
  onVideoLoaded: () => void;
}

export function CameraViewport({
  videoRef,
  status,
  isVideoReady,
  isMirrored,
  errorMessage,
  phase,
  remainingSeconds,
  capturedCount,
  totalCount,
  isFlashing,
  filterPreset = "natural",
  effectId = "none",
  effectIntensity = 65,
  onRetryCamera,
  onVideoLoaded,
}: CameraViewportProps) {
  const showVideo = status === "ready" && isVideoReady;
  const hasLiveFx = filterPreset !== "natural" || effectId !== "none";
  const fxCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const mirrorBufferRef = useRef<HTMLCanvasElement | null>(null);
  const trailBufferRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!showVideo || !hasLiveFx) {
      trailBufferRef.current = null;
      return;
    }

    let rafId = 0;
    let lastDrawTime = 0;
    let active = true;

    const tick = (now: number) => {
      if (!active) return;
      if (now - lastDrawTime >= 32) {
        lastDrawTime = now;
        const videoEl = videoRef.current;
        const canvasEl = fxCanvasRef.current;
        if (videoEl && canvasEl) {
          const result = renderLiveCameraFrame({
            video: videoEl,
            canvas: canvasEl,
            isMirrored,
            filterPreset,
            effectId,
            effectIntensity,
            mirrorBuffer: mirrorBufferRef.current,
            trailBuffer: trailBufferRef.current,
          });
          mirrorBufferRef.current = result.mirrorBuffer;
          trailBufferRef.current = result.trailBuffer;
        }
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      active = false;
      window.cancelAnimationFrame(rafId);
      trailBufferRef.current = null;
    };
  }, [
    showVideo,
    hasLiveFx,
    videoRef,
    isMirrored,
    filterPreset,
    effectId,
    effectIntensity,
  ]);

  const isSessionActive =
    phase === "countdown" ||
    phase === "interval" ||
    phase === "capturing" ||
    phase === "paused" ||
    phase === "manual_active";

  return (
    <div className="relative overflow-hidden rounded-[2rem] border-4 border-white bg-[#f6e4ec] shadow-2xl shadow-[#cdaab7]/35">
      <div className="relative aspect-[4/3] w-full bg-[#f4dfe8] sm:aspect-[16/10] lg:aspect-[4/3]">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          onLoadedMetadata={onVideoLoaded}
          onLoadedData={onVideoLoaded}
          onCanPlay={onVideoLoaded}
          className={`h-full w-full object-cover transition-opacity duration-300 ${
            isMirrored ? "-scale-x-100" : ""
          } ${showVideo && !hasLiveFx ? "opacity-100" : "opacity-0"}`}
        />

        {showVideo && hasLiveFx ? (
          <canvas
            ref={fxCanvasRef}
            aria-label="Live camera preview with active filter and effect"
            className="absolute inset-0 h-full w-full object-cover"
          />
        ) : null}

        {/* Shutter flash feedback */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 bg-white transition-opacity duration-150 ${
            isFlashing ? "opacity-85" : "opacity-0"
          }`}
        />

        {/* Progress indicator during active capture or when photos exist */}
        {showVideo && (isSessionActive || capturedCount > 0) && (
          <div className="pointer-events-none absolute right-4 top-4 z-10 flex items-center gap-2">
            {phase === "paused" && (
              <span className="rounded-full bg-white/90 px-3 py-1 text-xs font-semibold tracking-wide text-[#8c5f70] shadow-sm backdrop-blur-sm">
                Paused
              </span>
            )}
            <span
              aria-label={`Capture progress ${capturedCount} of ${totalCount}`}
              className="rounded-full bg-[#654c55]/80 px-3.5 py-1 text-xs font-semibold tabular-nums tracking-wider text-white shadow-sm backdrop-blur-sm"
            >
              {capturedCount} / {totalCount}
            </span>
          </div>
        )}

        {/* Large numeric countdown indicator — strictly numeric, no captions or messages */}
        {showVideo && phase === "countdown" && remainingSeconds > 0 && (
          <div
            role="timer"
            aria-live="assertive"
            aria-atomic="true"
            className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center"
          >
            <div className="flex h-28 w-28 items-center justify-center rounded-full border-2 border-white/80 bg-[#654c55]/45 shadow-2xl backdrop-blur-md sm:h-36 sm:w-36">
              <span className="font-serif text-6xl font-semibold tabular-nums text-white drop-shadow sm:text-7xl">
                {remainingSeconds}
              </span>
            </div>
          </div>
        )}

        {/* Camera loading / requesting state */}
        {(status === "requesting" || (status === "ready" && !isVideoReady)) && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 bg-[#fdf3f7]/95 p-6 text-center">
            <div
              aria-hidden="true"
              className="h-11 w-11 animate-spin rounded-full border-3 border-[#edd0dc] border-t-[#d994ad]"
            />
            <p className="font-serif text-xl text-[#654c55]">
              Preparing camera
            </p>
            <p className="max-w-xs text-xs leading-relaxed text-[#987b85]">
              Please allow camera access if prompted by your browser.
            </p>
          </div>
        )}

        {/* Idle camera prompt */}
        {status === "idle" && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-4 bg-[#fdf3f7]/95 p-6 text-center">
            <p className="font-serif text-2xl text-[#654c55]">Camera paused</p>
            <button
              type="button"
              onClick={onRetryCamera}
              className="rounded-full bg-[#d994ad] px-7 py-3 text-xs font-medium tracking-wide text-white shadow-md shadow-[#e8c4d1]/60 transition hover:bg-[#c77d99]"
            >
              Enable camera
            </button>
          </div>
        )}

        {/* Permission denied state */}
        {status === "denied" && (
          <div
            role="alert"
            className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 bg-[#fdf3f7]/95 p-6 text-center"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#f8dce6] text-lg text-[#b76e89]">
              !
            </div>
            <h2 className="font-serif text-2xl text-[#654c55]">
              Camera access denied
            </h2>
            <p className="max-w-sm text-xs leading-relaxed text-[#8c6c77]">
              {errorMessage ??
                "PRETTY needs permission to use your camera. Enable camera access in your browser's site settings, then try again."}
            </p>
            <button
              type="button"
              onClick={onRetryCamera}
              className="mt-2 rounded-full bg-[#d994ad] px-7 py-3 text-xs font-medium tracking-wide text-white shadow-md shadow-[#e8c4d1]/60 transition hover:bg-[#c77d99]"
            >
              Try again
            </button>
          </div>
        )}

        {/* Unavailable camera state */}
        {status === "unavailable" && (
          <div
            role="alert"
            className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 bg-[#fdf3f7]/95 p-6 text-center"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#f8dce6] text-lg text-[#b76e89]">
              ×
            </div>
            <h2 className="font-serif text-2xl text-[#654c55]">
              Camera unavailable
            </h2>
            <p className="max-w-sm text-xs leading-relaxed text-[#8c6c77]">
              {errorMessage ??
                "No compatible camera was found on this device. Connect a camera and try again."}
            </p>
            <button
              type="button"
              onClick={onRetryCamera}
              className="mt-2 rounded-full bg-[#d994ad] px-7 py-3 text-xs font-medium tracking-wide text-white shadow-md shadow-[#e8c4d1]/60 transition hover:bg-[#c77d99]"
            >
              Check again
            </button>
          </div>
        )}

        {/* Generic camera error state */}
        {status === "error" && (
          <div
            role="alert"
            className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 bg-[#fdf3f7]/95 p-6 text-center"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#f8dce6] text-lg text-[#b76e89]">
              !
            </div>
            <h2 className="font-serif text-2xl text-[#654c55]">
              Camera unavailable right now
            </h2>
            <p className="max-w-sm text-xs leading-relaxed text-[#8c6c77]">
              {errorMessage ??
                "Something prevented the camera from starting. Close other apps using the camera and retry."}
            </p>
            <button
              type="button"
              onClick={onRetryCamera}
              className="mt-2 rounded-full bg-[#d994ad] px-7 py-3 text-xs font-medium tracking-wide text-white shadow-md shadow-[#e8c4d1]/60 transition hover:bg-[#c77d99]"
            >
              Retry camera
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
