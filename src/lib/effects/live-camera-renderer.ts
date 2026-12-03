import {
  getFilterPresetDefinition,
  drawEditedPhotoToContext,
} from "@/lib/photo-edit-engine";
import { computeCoverCrop } from "@/lib/layout-engine/geometry";
import { sanitizeEffectIntensity } from "@/lib/effects/pixel-effects";
import type { CameraEffectId } from "@/types/effects";
import {
  DEFAULT_CROP_SETTINGS,
  type FilterPresetId,
  type PhotoEditState,
} from "@/types/photo-edit";

export interface LiveCameraFrameOptions {
  video: HTMLVideoElement;
  canvas: HTMLCanvasElement;
  isMirrored: boolean;
  filterPreset: FilterPresetId;
  effectId: CameraEffectId;
  effectIntensity: number;
  /** Optional reusable buffer for mirrored frame pre-flip & motion-trails blending */
  mirrorBuffer?: HTMLCanvasElement | null;
  trailBuffer?: HTMLCanvasElement | null;
}

/**
 * Renders one live `<video>` frame into `canvas` using the shared
 * `drawEditedPhotoToContext` pipeline, plus temporal blending for `motion-trails`.
 *
 * Uses `maxEffectEdge: 460` so real-time preview stays smooth (~30fps) without
 * restarting or interrupting the underlying `MediaStream`.
 */
export function renderLiveCameraFrame(options: LiveCameraFrameOptions): {
  mirrorBuffer: HTMLCanvasElement | null;
  trailBuffer: HTMLCanvasElement | null;
} {
  const {
    video,
    canvas,
    isMirrored,
    filterPreset,
    effectId,
    effectIntensity,
  } = options;

  const vw = video.videoWidth;
  const vh = video.videoHeight;
  if (vw <= 0 || vh <= 0 || video.readyState < 2) {
    return {
      mirrorBuffer: options.mirrorBuffer ?? null,
      trailBuffer: options.trailBuffer ?? null,
    };
  }

  const rect = canvas.getBoundingClientRect();
  const targetW = Math.max(240, Math.round(rect.width || vw));
  const targetH = Math.max(180, Math.round(rect.height || vh));

  if (canvas.width !== targetW) canvas.width = targetW;
  if (canvas.height !== targetH) canvas.height = targetH;

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return {
      mirrorBuffer: options.mirrorBuffer ?? null,
      trailBuffer: options.trailBuffer ?? null,
    };
  }

  // Pre-mirror raw video frame if mirrored so lens warps & light leaks orient naturally
  let sourceImage: CanvasImageSource = video;
  let mirrorBuf = options.mirrorBuffer ?? null;
  if (isMirrored && typeof document !== "undefined") {
    if (!mirrorBuf) {
      mirrorBuf = document.createElement("canvas");
    }
    if (mirrorBuf.width !== vw) mirrorBuf.width = vw;
    if (mirrorBuf.height !== vh) mirrorBuf.height = vh;
    const mctx = mirrorBuf.getContext("2d");
    if (mctx) {
      mctx.save();
      mctx.setTransform(1, 0, 0, 1, 0, 0);
      mctx.clearRect(0, 0, vw, vh);
      mctx.translate(vw, 0);
      mctx.scale(-1, 1);
      mctx.drawImage(video, 0, 0, vw, vh);
      mctx.restore();
      sourceImage = mirrorBuf;
    }
  }

  const presetDef = getFilterPresetDefinition(filterPreset);
  const intensity = sanitizeEffectIntensity(effectIntensity);
  const editState: PhotoEditState = {
    preset: filterPreset,
    adjustments: { ...presetDef.defaultAdjustments },
    crop: { ...DEFAULT_CROP_SETTINGS },
    effectId: effectId === "motion-trails" ? "none" : effectId,
    effectIntensity: intensity,
  };

  let trailBuf = options.trailBuffer ?? null;
  if (effectId === "motion-trails" && typeof document !== "undefined") {
    if (!trailBuf) {
      trailBuf = document.createElement("canvas");
    }
    if (trailBuf.width !== targetW || trailBuf.height !== targetH) {
      trailBuf.width = targetW;
      trailBuf.height = targetH;
      const tctxInit = trailBuf.getContext("2d");
      if (tctxInit) {
        drawEditedPhotoToContext(
          tctxInit,
          sourceImage,
          vw,
          vh,
          0,
          0,
          targetW,
          targetH,
          editState,
          { maxEffectEdge: 460 }
        );
      }
    }

    const tctx = trailBuf.getContext("2d");
    if (tctx) {
      const persistence = 0.42 + (intensity / 100) * 0.44;
      const freshAlpha = Math.max(0.14, 1 - persistence);
      ctx.save();
      ctx.clearRect(0, 0, targetW, targetH);
      // Draw previous accumulated trail frame first
      ctx.drawImage(trailBuf, 0, 0, targetW, targetH);
      // Blend new live frame on top
      ctx.globalAlpha = freshAlpha;
      const crop = computeCoverCrop(vw, vh, targetW, targetH);
      if (filterPreset === "natural") {
        ctx.drawImage(
          sourceImage,
          crop.sx,
          crop.sy,
          crop.sWidth,
          crop.sHeight,
          0,
          0,
          targetW,
          targetH
        );
      } else {
        drawEditedPhotoToContext(
          ctx,
          sourceImage,
          vw,
          vh,
          0,
          0,
          targetW,
          targetH,
          editState,
          { maxEffectEdge: 460 }
        );
      }
      ctx.restore();

      // Store blended result back into trail buffer for next frame
      tctx.save();
      tctx.clearRect(0, 0, targetW, targetH);
      tctx.drawImage(canvas, 0, 0, targetW, targetH);
      tctx.restore();

      return { mirrorBuffer: mirrorBuf, trailBuffer: trailBuf };
    }
  }

  ctx.clearRect(0, 0, targetW, targetH);
  drawEditedPhotoToContext(
    ctx,
    sourceImage,
    vw,
    vh,
    0,
    0,
    targetW,
    targetH,
    editState,
    { maxEffectEdge: 460 }
  );

  return { mirrorBuffer: mirrorBuf, trailBuffer: null };
}
