import { getBuiltinStickerById } from "@/lib/stickers/library";
import {
  STICKER_POSITION_LIMITS,
  STICKER_ROTATION_LIMITS,
  STICKER_SCALE_LIMITS,
  type CatalogStickerItem,
  type ComputedStickerBox,
  type PlacedSticker,
  type UploadedStickerAsset,
} from "@/types/stickers";

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function normalizeRotationDegrees(deg: number): number {
  let normalized = ((deg + 180) % 360 + 360) % 360 - 180;
  if (Object.is(normalized, -0)) {
    normalized = 0;
  }
  return clamp(
    Math.round(normalized * 10) / 10,
    STICKER_ROTATION_LIMITS.min,
    STICKER_ROTATION_LIMITS.max
  );
}

export function sanitizePlacedSticker(sticker: PlacedSticker): PlacedSticker {
  return {
    ...sticker,
    x: Number(
      clamp(
        sticker.x,
        STICKER_POSITION_LIMITS.min,
        STICKER_POSITION_LIMITS.max
      ).toFixed(4)
    ),
    y: Number(
      clamp(
        sticker.y,
        STICKER_POSITION_LIMITS.min,
        STICKER_POSITION_LIMITS.max
      ).toFixed(4)
    ),
    scale: Number(
      clamp(
        sticker.scale,
        STICKER_SCALE_LIMITS.min,
        STICKER_SCALE_LIMITS.max
      ).toFixed(3)
    ),
    rotation: normalizeRotationDegrees(sticker.rotation),
    flipX: Boolean(sticker.flipX),
  };
}

export function resolveCatalogStickerItem(
  stickerId: string,
  uploadedAssets: readonly UploadedStickerAsset[]
): CatalogStickerItem | null {
  const builtin = getBuiltinStickerById(stickerId);
  if (builtin) {
    return builtin;
  }
  const uploaded = uploadedAssets.find((asset) => asset.id === stickerId);
  if (!uploaded) {
    return null;
  }
  return {
    id: uploaded.id,
    name: uploaded.name,
    category: "custom",
    kind: "uploaded-png",
    imageSrc: uploaded.objectUrl,
    aspectRatio:
      uploaded.width > 0 && uploaded.height > 0
        ? uploaded.width / uploaded.height
        : 1,
    tags: ["custom", "upload", "png", uploaded.name.toLowerCase()],
  };
}

/**
 * Computes pixel center, width, height, and rotation in radians for a placed
 * sticker on any target surface (`[surfaceX, surfaceY, surfaceWidth, surfaceHeight]`).
 *
 * Uses `Math.min(surfaceWidth, surfaceHeight)` as the reference scale unit so
 * sticker proportions remain identical across vertical and horizontal layouts.
 */
export function computeStickerBox(
  sticker: PlacedSticker,
  catalogItem: CatalogStickerItem,
  surfaceX: number,
  surfaceY: number,
  surfaceWidth: number,
  surfaceHeight: number,
  baseFraction = 0.2
): ComputedStickerBox {
  const refUnit = Math.max(1, Math.min(surfaceWidth, surfaceHeight));
  const baseBox = refUnit * baseFraction * sticker.scale;
  const aspect =
    catalogItem.aspectRatio > 0 && Number.isFinite(catalogItem.aspectRatio)
      ? catalogItem.aspectRatio
      : 1;

  let width = baseBox;
  let height = baseBox;
  if (aspect >= 1) {
    width = baseBox;
    height = baseBox / aspect;
  } else {
    height = baseBox;
    width = baseBox * aspect;
  }

  const cx = surfaceX + sticker.x * surfaceWidth;
  const cy = surfaceY + sticker.y * surfaceHeight;
  const rotationRad = (sticker.rotation * Math.PI) / 180;

  return {
    cx,
    cy,
    width,
    height,
    rotationRad,
  };
}

/**
 * Hit-tests a point `(pointX, pointY)` in surface pixel space against a
 * topmost-last ordered list of `PlacedSticker`s, accounting for rotation.
 * Returns the topmost hit sticker or `null`.
 */
export function hitTestPlacedStickers(
  pointX: number,
  pointY: number,
  stickers: readonly PlacedSticker[],
  uploadedAssets: readonly UploadedStickerAsset[],
  surfaceWidth: number,
  surfaceHeight: number,
  baseFraction = 0.2
): PlacedSticker | null {
  for (let i = stickers.length - 1; i >= 0; i -= 1) {
    const candidate = stickers[i];
    const item = resolveCatalogStickerItem(candidate.stickerId, uploadedAssets);
    if (!item) {
      continue;
    }

    const box = computeStickerBox(
      candidate,
      item,
      0,
      0,
      surfaceWidth,
      surfaceHeight,
      baseFraction
    );

    const dx = pointX - box.cx;
    const dy = pointY - box.cy;
    const cos = Math.cos(-box.rotationRad);
    const sin = Math.sin(-box.rotationRad);

    const localX = dx * cos - dy * sin;
    const localY = dx * sin + dy * cos;

    // Slight touch-friendly padding around sticker bounds
    const pad = Math.max(6, Math.min(box.width, box.height) * 0.08);
    if (
      Math.abs(localX) <= box.width / 2 + pad &&
      Math.abs(localY) <= box.height / 2 + pad
    ) {
      return candidate;
    }
  }
  return null;
}

/**
 * Renders a stack of placed stickers (native emojis, built-in SVGs, and custom
 * uploaded PNGs) onto a 2D Canvas context in exact bottom-to-top stacking order.
 */
export function drawStickersToContext(
  ctx: CanvasRenderingContext2D,
  stickers: readonly PlacedSticker[],
  uploadedAssets: readonly UploadedStickerAsset[],
  decodedStickerImages: ReadonlyMap<string, CanvasImageSource>,
  surfaceX: number,
  surfaceY: number,
  surfaceWidth: number,
  surfaceHeight: number,
  baseFraction = 0.2
): void {
  if (!stickers || stickers.length === 0) {
    return;
  }

  for (const sticker of stickers) {
    const item = resolveCatalogStickerItem(sticker.stickerId, uploadedAssets);
    if (!item) {
      continue;
    }

    const box = computeStickerBox(
      sticker,
      item,
      surfaceX,
      surfaceY,
      surfaceWidth,
      surfaceHeight,
      baseFraction
    );

    ctx.save();
    ctx.translate(box.cx, box.cy);
    if (box.rotationRad !== 0) {
      ctx.rotate(box.rotationRad);
    }
    if (sticker.flipX) {
      ctx.scale(-1, 1);
    }

    if (item.kind === "emoji" && item.emoji) {
      const fontSize = Math.max(12, Math.round(box.height * 0.88));
      ctx.font = `${fontSize}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#000000";
      ctx.fillText(item.emoji, 0, box.height * 0.04);
    } else {
      const imgSource = decodedStickerImages.get(item.id);
      if (imgSource) {
        ctx.drawImage(
          imgSource,
          -box.width / 2,
          -box.height / 2,
          box.width,
          box.height
        );
      }
    }

    ctx.restore();
  }
}
