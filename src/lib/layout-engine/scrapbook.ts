import {
  drawBackgroundDecorations,
  isDarkBackground,
  traceRoundedRect,
} from "@/lib/layout-engine/decorations";
import type {
  ComputedCompositionGeometry,
  ComputedSlotRect,
  LayoutCustomization,
  ScrapbookPaperStyle,
  SlotFrameStyle,
} from "@/types/layout";

export const SCRAPBOOK_PAPER_META: ReadonlyArray<{
  id: ScrapbookPaperStyle;
  label: string;
  description: string;
}> = [
  { id: "solid", label: "Solid", description: "Clean flat studio backdrop" },
  {
    id: "craft-paper",
    label: "Craft Paper",
    description: "Warm fibrous paper grain",
  },
  {
    id: "grid-notebook",
    label: "Notebook Grid",
    description: "Stationery graph lines",
  },
  {
    id: "polka-pastel",
    label: "Polka Dots",
    description: "Playful confetti dots",
  },
  {
    id: "gingham-soft",
    label: "Soft Gingham",
    description: "Picnic woven check",
  },
  {
    id: "retro-halftone",
    label: "Halftone",
    description: "Print comic dot matrix",
  },
  {
    id: "starlight-grain",
    label: "Starlight",
    description: "Dreamy dust & sparkles",
  },
] as const;

export const SLOT_FRAME_META: ReadonlyArray<{
  id: SlotFrameStyle;
  label: string;
}> = [
  { id: "standard", label: "Clean Frame" },
  { id: "polaroid", label: "Polaroid" },
  { id: "tape-top", label: "Washi Tape" },
  { id: "torn-paper", label: "Torn Paper" },
  { id: "layered-card", label: "Layered Card" },
] as const;

/**
 * Draws procedural paper textures onto the composition background.
 */
export function drawScrapbookPaperTexture(
  ctx: CanvasRenderingContext2D,
  config: LayoutCustomization,
  geometry: ComputedCompositionGeometry
): void {
  const { canvasWidth: w, canvasHeight: h } = geometry;
  const style = config.paperTexture ?? "solid";
  const darkBg = isDarkBackground(config.backgroundColor);

  if (style === "craft-paper") {
    ctx.save();
    ctx.strokeStyle = darkBg
      ? "rgba(255, 245, 235, 0.08)"
      : "rgba(120, 88, 70, 0.09)";
    ctx.lineWidth = 1.5;
    // Deterministic pseudo-random paper fibers
    for (let i = 0; i < 240; i += 1) {
      const px = ((i * 197 + 43) % 1000) / 1000 * w;
      const py = ((i * 313 + 71) % 1000) / 1000 * h;
      const len = 10 + (i % 18);
      const angle = ((i * 53) % 360) * (Math.PI / 180);
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px + Math.cos(angle) * len, py + Math.sin(angle) * len);
      ctx.stroke();
    }
    ctx.restore();
  } else if (style === "grid-notebook") {
    ctx.save();
    ctx.strokeStyle = darkBg
      ? "rgba(255, 255, 255, 0.1)"
      : "rgba(155, 115, 132, 0.14)";
    ctx.lineWidth = 1.5;
    const step = 48;
    for (let x = step; x < w; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = step; y < h; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
    ctx.restore();
  } else if (style === "polka-pastel") {
    ctx.save();
    ctx.fillStyle = darkBg
      ? "rgba(255, 255, 255, 0.11)"
      : "rgba(255, 255, 255, 0.62)";
    const step = 72;
    for (let y = 36; y < h; y += step) {
      const offset = Math.floor(y / step) % 2 === 0 ? 0 : step / 2;
      for (let x = 36 + offset; x < w; x += step) {
        ctx.beginPath();
        ctx.arc(x, y, 8, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  } else if (style === "gingham-soft") {
    ctx.save();
    const stripe = 64;
    ctx.fillStyle = darkBg
      ? "rgba(255, 255, 255, 0.05)"
      : "rgba(255, 255, 255, 0.35)";
    for (let x = 0; x < w; x += stripe * 2) {
      ctx.fillRect(x, 0, stripe, h);
    }
    for (let y = 0; y < h; y += stripe * 2) {
      ctx.fillRect(0, y, w, stripe);
    }
    ctx.restore();
  } else if (style === "retro-halftone") {
    ctx.save();
    ctx.fillStyle = darkBg
      ? "rgba(255, 235, 240, 0.1)"
      : "rgba(110, 74, 88, 0.09)";
    const step = 32;
    for (let y = 16; y < h; y += step) {
      for (let x = 16; x < w; x += step) {
        const edgeRatio = Math.min(1, Math.hypot(x - w / 2, y - h / 2) / (Math.max(w, h) * 0.6));
        ctx.beginPath();
        ctx.arc(x, y, 2 + edgeRatio * 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  } else if (style === "starlight-grain") {
    ctx.save();
    ctx.fillStyle = darkBg
      ? "rgba(255, 248, 220, 0.25)"
      : "rgba(255, 255, 255, 0.8)";
    for (let i = 0; i < 85; i += 1) {
      const sx = ((i * 223 + 19) % 1000) / 1000 * w;
      const sy = ((i * 389 + 57) % 1000) / 1000 * h;
      const r = 3 + (i % 6);
      ctx.beginPath();
      ctx.moveTo(sx, sy - r);
      ctx.quadraticCurveTo(sx, sy, sx + r, sy);
      ctx.quadraticCurveTo(sx, sy, sx, sy + r);
      ctx.quadraticCurveTo(sx, sy, sx - r, sy);
      ctx.quadraticCurveTo(sx, sy, sx, sy - r);
      ctx.fill();
    }
    ctx.restore();
  }

  // Keep template background accents layered cleanly on top of paper texture
  drawBackgroundDecorations(ctx, config, geometry);
}

/**
 * Draws scrapbook paper backing (torn paper, layered card, polaroid plinth, or drop shadow)
 * behind a slot before its clipped photo is drawn.
 */
export function drawScrapbookSlotBackdrop(
  ctx: CanvasRenderingContext2D,
  slot: ComputedSlotRect,
  config: LayoutCustomization
): void {
  const frameStyle = slot.frameStyle ?? "standard";
  const darkBg = isDarkBackground(config.backgroundColor);
  const hasShadow =
    slot.shadowEnabled ??
    (config.globalShadow ||
      config.decoration === "polaroid" ||
      config.decoration === "coquette" ||
      config.decoration === "hearts");

  if (frameStyle === "layered-card") {
    ctx.save();
    ctx.translate(slot.x + slot.width / 2, slot.y + slot.height / 2);
    ctx.rotate(0.055);
    ctx.fillStyle = darkBg ? "rgba(255, 240, 246, 0.18)" : "#f4d3df";
    traceRoundedRect(
      ctx,
      -slot.width / 2 - 12,
      -slot.height / 2 - 10,
      slot.width + 24,
      slot.height + 24,
      Math.max(6, slot.cornerRadius)
    );
    ctx.fill();
    ctx.restore();
  }

  if (frameStyle === "torn-paper") {
    ctx.save();
    if (hasShadow) {
      ctx.shadowColor = "rgba(95, 62, 74, 0.22)";
      ctx.shadowBlur = 16;
      ctx.shadowOffsetY = 6;
    }
    ctx.fillStyle = "#fffdf9";
    const pad = 16;
    const x0 = slot.x - pad;
    const y0 = slot.y - pad;
    const w0 = slot.width + pad * 2;
    const h0 = slot.height + pad * 2;
    const step = 14;

    ctx.beginPath();
    ctx.moveTo(x0, y0);
    for (let x = x0; x < x0 + w0; x += step) {
      ctx.lineTo(x, y0 + ((Math.round(x) % 28) === 0 ? -3 : 3));
    }
    for (let y = y0; y < y0 + h0; y += step) {
      ctx.lineTo(x0 + w0 + ((Math.round(y) % 28) === 0 ? 3 : -3), y);
    }
    for (let x = x0 + w0; x > x0; x -= step) {
      ctx.lineTo(x, y0 + h0 + ((Math.round(x) % 28) === 0 ? 3 : -3));
    }
    for (let y = y0 + h0; y > y0; y -= step) {
      ctx.lineTo(x0 + ((Math.round(y) % 28) === 0 ? -3 : 3), y);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    return;
  }

  if (frameStyle === "polaroid") {
    const sidePad = Math.max(14, slot.width * 0.045);
    const topPad = Math.max(14, slot.width * 0.045);
    const bottomPad = Math.max(46, slot.height * 0.16);

    ctx.save();
    if (hasShadow) {
      ctx.shadowColor = "rgba(85, 55, 68, 0.24)";
      ctx.shadowBlur = 20;
      ctx.shadowOffsetY = 8;
    }
    ctx.fillStyle = "#fffefb";
    traceRoundedRect(
      ctx,
      slot.x - sidePad,
      slot.y - topPad,
      slot.width + sidePad * 2,
      slot.height + topPad + bottomPad,
      6
    );
    ctx.fill();
    ctx.restore();
    return;
  }

  if (hasShadow) {
    ctx.save();
    ctx.shadowColor = darkBg
      ? "rgba(0, 0, 0, 0.32)"
      : "rgba(155, 98, 120, 0.22)";
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 6;
    ctx.fillStyle = darkBg ? "#3a2830" : "#ffffff";
    traceRoundedRect(
      ctx,
      slot.x,
      slot.y,
      slot.width,
      slot.height,
      slot.cornerRadius
    );
    ctx.fill();
    ctx.restore();
  }
}

/**
 * Draws scrapbook foreground accents (such as translucent washi tape strips)
 * over the edges of a slot after the photo & border are rendered.
 */
export function drawScrapbookSlotForeground(
  ctx: CanvasRenderingContext2D,
  slot: ComputedSlotRect
): void {
  if (slot.frameStyle !== "tape-top") {
    return;
  }

  const tapeW = Math.max(64, slot.width * 0.34);
  const tapeH = Math.max(20, slot.height * 0.08);
  const cx = slot.x + slot.width / 2;
  const cy = slot.y;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.07);
  ctx.fillStyle = "rgba(247, 198, 218, 0.78)";
  ctx.strokeStyle = "rgba(224, 158, 184, 0.55)";
  ctx.lineWidth = 1.5;

  // Torn tape strip ends
  ctx.beginPath();
  ctx.moveTo(-tapeW / 2, -tapeH / 2);
  ctx.lineTo(tapeW / 2, -tapeH / 2);
  ctx.lineTo(tapeW / 2 - 5, 0);
  ctx.lineTo(tapeW / 2, tapeH / 2);
  ctx.lineTo(-tapeW / 2, tapeH / 2);
  ctx.lineTo(-tapeW / 2 + 5, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}
