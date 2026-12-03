import {
  MAX_CUSTOM_STICKER_BYTES,
  MAX_CUSTOM_STICKER_DIMENSION,
  type UploadedStickerAsset,
} from "@/types/stickers";

const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a] as const;

export type StickerUploadValidationResult =
  | { valid: true }
  | { valid: false; error: string };

/**
 * Pure validation of file type, byte size, and 8-byte PNG magic header.
 */
export function validatePngFileMetadataAndHeader(
  fileName: string,
  mimeType: string,
  sizeBytes: number,
  headerBytes: Uint8Array
): StickerUploadValidationResult {
  if (sizeBytes <= 0) {
    return { valid: false, error: "The selected file is empty." };
  }

  if (sizeBytes > MAX_CUSTOM_STICKER_BYTES) {
    const maxMb = Math.round(MAX_CUSTOM_STICKER_BYTES / (1024 * 1024));
    return {
      valid: false,
      error: `Sticker file is too large. Please upload a PNG under ${maxMb} MB.`,
    };
  }

  const lowerName = fileName.trim().toLowerCase();
  const hasPngMime = mimeType === "image/png" || mimeType === "image/x-png";
  const hasPngExtension = lowerName.endsWith(".png");

  if (!hasPngMime && !hasPngExtension) {
    return {
      valid: false,
      error: "Only transparent PNG files (.png) are supported for custom stickers.",
    };
  }

  if (headerBytes.length < PNG_SIGNATURE.length) {
    return {
      valid: false,
      error: "Invalid PNG file header.",
    };
  }

  for (let i = 0; i < PNG_SIGNATURE.length; i += 1) {
    if (headerBytes[i] !== PNG_SIGNATURE[i]) {
      return {
        valid: false,
        error: "File is not a valid PNG image.",
      };
    }
  }

  return { valid: true };
}

function createUploadAssetId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `custom-${crypto.randomUUID()}`;
  }
  return `custom-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function sanitizeDisplayName(fileName: string): string {
  const withoutExt = fileName.replace(/\.png$/i, "").trim();
  if (!withoutExt) {
    return "Custom Sticker";
  }
  return withoutExt.slice(0, 36);
}

/**
 * Validates and decodes a user-selected File into an in-memory transparent PNG
 * `UploadedStickerAsset` without uploading anything to an external server.
 */
export async function processCustomPngStickerUpload(
  file: File
): Promise<
  | { ok: true; asset: UploadedStickerAsset }
  | { ok: false; error: string }
> {
  try {
    const headerSlice = file.slice(0, 8);
    const headerBuffer = await headerSlice.arrayBuffer();
    const headerBytes = new Uint8Array(headerBuffer);

    const check = validatePngFileMetadataAndHeader(
      file.name,
      file.type,
      file.size,
      headerBytes
    );
    if (!check.valid) {
      return { ok: false, error: check.error };
    }

    const objectUrl = URL.createObjectURL(file);

    try {
      const dimensions = await new Promise<{ width: number; height: number }>(
        (resolve, reject) => {
          const img = new Image();
          img.decoding = "async";
          img.onload = () => {
            if (img.naturalWidth > 0 && img.naturalHeight > 0) {
              resolve({ width: img.naturalWidth, height: img.naturalHeight });
            } else {
              reject(new Error("Zero PNG dimensions"));
            }
          };
          img.onerror = () => {
            reject(new Error("Corrupt PNG image"));
          };
          img.src = objectUrl;
        }
      );

      if (
        dimensions.width > MAX_CUSTOM_STICKER_DIMENSION ||
        dimensions.height > MAX_CUSTOM_STICKER_DIMENSION
      ) {
        URL.revokeObjectURL(objectUrl);
        return {
          ok: false,
          error: `PNG dimensions are too large (max ${MAX_CUSTOM_STICKER_DIMENSION}×${MAX_CUSTOM_STICKER_DIMENSION}px).`,
        };
      }

      return {
        ok: true,
        asset: {
          id: createUploadAssetId(),
          name: sanitizeDisplayName(file.name),
          blob: file,
          objectUrl,
          width: dimensions.width,
          height: dimensions.height,
          sizeBytes: file.size,
          createdAt: Date.now(),
        },
      };
    } catch {
      URL.revokeObjectURL(objectUrl);
      return {
        ok: false,
        error: "Could not decode this PNG image. Please try another file.",
      };
    }
  } catch {
    return {
      ok: false,
      error: "Unable to read the selected PNG file.",
    };
  }
}
