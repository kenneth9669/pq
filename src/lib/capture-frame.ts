import type { CapturedPhoto } from "@/types/photo-booth";

function createPhotoId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `photo-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

/**
 * Captures the current full-resolution frame from a live HTMLVideoElement
 * as a lossless PNG Blob and creates an in-memory object URL.
 */
export async function captureFrameFromVideo(
  video: HTMLVideoElement,
  mirrored: boolean
): Promise<CapturedPhoto> {
  if (
    video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA ||
    video.videoWidth <= 0 ||
    video.videoHeight <= 0
  ) {
    throw new Error("Camera video frame is not ready yet.");
  }

  const width = video.videoWidth;
  const height = video.videoHeight;

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Unable to initialize 2D canvas context for capture.");
  }

  ctx.save();
  if (mirrored) {
    ctx.translate(width, 0);
    ctx.scale(-1, 1);
  }
  ctx.drawImage(video, 0, 0, width, height);
  ctx.restore();

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (result) => {
        if (result) {
          resolve(result);
        } else {
          reject(new Error("Failed to encode captured frame as PNG."));
        }
      },
      "image/png"
    );
  });

  // Release backing canvas allocation promptly
  canvas.width = 0;
  canvas.height = 0;

  const objectUrl = URL.createObjectURL(blob);

  return {
    id: createPhotoId(),
    blob,
    objectUrl,
    width,
    height,
    capturedAt: Date.now(),
    mirrored,
  };
}
