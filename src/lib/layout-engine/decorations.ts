import type {
  ComputedCompositionGeometry,
  LayoutCustomization,
} from "@/types/layout";

export function parseHexRgb(hex: string): { r: number; g: number; b: number } {
  const cleaned = hex.trim().replace(/^#/, "");
  if (cleaned.length === 3) {
    const r = parseInt(cleaned[0] + cleaned[0], 16);
    const g = parseInt(cleaned[1] + cleaned[1], 16);
    const b = parseInt(cleaned[2] + cleaned[2], 16);
    if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) {
      return { r, g, b };
    }
  }
  if (cleaned.length === 6) {
    const r = parseInt(cleaned.slice(0, 2), 16);
    const g = parseInt(cleaned.slice(2, 4), 16);
    const b = parseInt(cleaned.slice(4, 6), 16);
    if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) {
      return { r, g, b };
    }
  }
  return { r: 255, g: 248, b: 248 };
}

export function isDarkBackground(hex: string): boolean {
  const { r, g, b } = parseHexRgb(hex);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance < 0.54;
}

export function traceRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number
): void {
  const r = Math.max(0, Math.min(radius, width / 2, height / 2));
  ctx.beginPath();
  if (r === 0) {
    ctx.rect(x, y, width, height);
    return;
  }
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + width - r, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + r);
  ctx.lineTo(x + width, y + height - r);
  ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  ctx.lineTo(x + r, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawHeart(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  color: string,
  alpha = 1
): void {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.translate(cx, cy);
  ctx.beginPath();
  const s = size;
  ctx.moveTo(0, s * 0.35);
  ctx.bezierCurveTo(-s * 0.55, -s * 0.15, -s * 0.55, -s * 0.65, 0, -s * 0.28);
  ctx.bezierCurveTo(s * 0.55, -s * 0.65, s * 0.55, -s * 0.15, 0, s * 0.35);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawSparkle(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  color: string,
  alpha = 1
): void {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.translate(cx, cy);
  ctx.beginPath();
  const inner = radius * 0.24;
  ctx.moveTo(0, -radius);
  ctx.quadraticCurveTo(inner, -inner, radius, 0);
  ctx.quadraticCurveTo(inner, inner, 0, radius);
  ctx.quadraticCurveTo(-inner, inner, -radius, 0);
  ctx.quadraticCurveTo(-inner, -inner, 0, -radius);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawRibbonBow(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scaleSize: number,
  fill: string,
  stroke: string
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = fill;
  ctx.strokeStyle = stroke;
  ctx.lineWidth = Math.max(2, scaleSize * 0.08);
  ctx.lineJoin = "round";
  ctx.lineCap = "round";

  const s = scaleSize;

  // Ribbon tails
  ctx.beginPath();
  ctx.moveTo(-s * 0.12, s * 0.06);
  ctx.quadraticCurveTo(-s * 0.32, s * 0.5, -s * 0.48, s * 0.68);
  ctx.lineTo(-s * 0.22, s * 0.58);
  ctx.quadraticCurveTo(-s * 0.12, s * 0.34, -s * 0.02, s * 0.1);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(s * 0.12, s * 0.06);
  ctx.quadraticCurveTo(s * 0.32, s * 0.5, s * 0.48, s * 0.68);
  ctx.lineTo(s * 0.22, s * 0.58);
  ctx.quadraticCurveTo(s * 0.12, s * 0.34, s * 0.02, s * 0.1);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Left loop
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(-s * 0.72, -s * 0.52, -s * 0.82, s * 0.42, 0, s * 0.12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Right loop
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(s * 0.72, -s * 0.52, s * 0.82, s * 0.42, 0, s * 0.12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Center knot
  ctx.beginPath();
  ctx.ellipse(0, s * 0.04, s * 0.14, s * 0.16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

function drawFlower(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  petalColor: string,
  centerColor: string,
  leafColor: string
): void {
  ctx.save();
  ctx.translate(cx, cy);

  // Leaves
  ctx.fillStyle = leafColor;
  for (const angle of [-0.6, 2.5]) {
    ctx.save();
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.ellipse(radius * 0.95, 0, radius * 0.48, radius * 0.22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 5 petals
  ctx.fillStyle = petalColor;
  for (let i = 0; i < 5; i += 1) {
    const angle = (i * Math.PI * 2) / 5 - Math.PI / 2;
    const px = Math.cos(angle) * radius * 0.52;
    const py = Math.sin(angle) * radius * 0.52;
    ctx.beginPath();
    ctx.arc(px, py, radius * 0.44, 0, Math.PI * 2);
    ctx.fill();
  }

  // Center
  ctx.fillStyle = centerColor;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.28, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

export function drawBackgroundDecorations(
  ctx: CanvasRenderingContext2D,
  config: LayoutCustomization,
  geometry: ComputedCompositionGeometry
): void {
  const { canvasWidth: w, canvasHeight: h } = geometry;
  const darkBg = isDarkBackground(config.backgroundColor);

  switch (config.decoration) {
    case "coquette": {
      // Delicate dashed lace inner frame
      ctx.save();
      ctx.strokeStyle = darkBg
        ? "rgba(255, 235, 242, 0.35)"
        : "rgba(213, 139, 165, 0.45)";
      ctx.lineWidth = 3;
      ctx.setLineDash([10, 10]);
      traceRoundedRect(ctx, 24, 24, w - 48, h - 48, 28);
      ctx.stroke();
      ctx.restore();
      break;
    }

    case "minimalist": {
      // Fine gallery inset hairline
      ctx.save();
      ctx.strokeStyle = darkBg
        ? "rgba(255, 255, 255, 0.22)"
        : "rgba(101, 76, 85, 0.16)";
      ctx.lineWidth = 2;
      ctx.strokeRect(28, 28, w - 56, h - 56);
      ctx.restore();
      break;
    }

    case "kawaii": {
      // Soft pastel polka dots across background
      ctx.save();
      ctx.fillStyle = darkBg
        ? "rgba(255, 255, 255, 0.1)"
        : "rgba(255, 255, 255, 0.55)";
      const step = 76;
      for (let y = 38; y < h; y += step) {
        const offset = Math.floor(y / step) % 2 === 0 ? 0 : step / 2;
        for (let x = 38 + offset; x < w; x += step) {
          ctx.beginPath();
          ctx.arc(x, y, 7, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
      break;
    }

    case "retro": {
      // Vintage filmstrip sprockets along the outer edges
      ctx.save();
      ctx.fillStyle = darkBg
        ? "rgba(255, 244, 234, 0.25)"
        : "rgba(99, 72, 80, 0.22)";
      const holeSize = 20;
      const stride = 52;
      if (config.orientation === "vertical") {
        for (let y = 36; y < h - 36; y += stride) {
          traceRoundedRect(ctx, 20, y, holeSize, holeSize * 1.3, 5);
          ctx.fill();
          traceRoundedRect(ctx, w - 20 - holeSize, y, holeSize, holeSize * 1.3, 5);
          ctx.fill();
        }
      } else {
        for (let x = 36; x < w - 36; x += stride) {
          traceRoundedRect(ctx, x, 20, holeSize * 1.3, holeSize, 5);
          ctx.fill();
          traceRoundedRect(ctx, x, h - 20 - holeSize, holeSize * 1.3, holeSize, 5);
          ctx.fill();
        }
      }
      ctx.restore();
      break;
    }

    case "floral": {
      // Subtle botanical frame border
      ctx.save();
      ctx.strokeStyle = darkBg
        ? "rgba(255, 224, 235, 0.28)"
        : "rgba(217, 148, 173, 0.32)";
      ctx.lineWidth = 2.5;
      traceRoundedRect(ctx, 28, 28, w - 56, h - 56, 24);
      ctx.stroke();
      ctx.restore();
      break;
    }

    case "hearts": {
      // Soft ambient background hearts around outer border
      const heartColor = darkBg ? "#ffdbe9" : "#d98ca8";
      const marginPoints: Array<[number, number, number, number]> = [
        [44, 52, 26, 0.28],
        [w - 46, 58, 22, 0.24],
        [42, h * 0.5, 20, 0.2],
        [w - 42, h * 0.52, 24, 0.22],
        [52, h - 62, 24, 0.26],
        [w - 52, h - 58, 28, 0.28],
      ];
      for (const [hx, hy, sz, alpha] of marginPoints) {
        drawHeart(ctx, hx, hy, sz, heartColor, alpha);
      }
      break;
    }

    case "contact-sheet":
    case "vintage-film-strip": {
      const sprocketFill = darkBg ? "#f2e8dc" : "#5a434a";
      const count = Math.max(8, Math.floor(h / 42));
      const stepY = h / count;
      ctx.save();
      ctx.fillStyle = sprocketFill;
      ctx.globalAlpha = 0.28;
      for (let i = 0; i < count; i += 1) {
        const y = i * stepY + stepY * 0.28;
        ctx.fillRect(10, y, 14, stepY * 0.44);
        ctx.fillRect(w - 24, y, 14, stepY * 0.44);
      }
      ctx.restore();
      break;
    }

    case "diary-page": {
      ctx.save();
      ctx.strokeStyle = "rgba(219, 112, 147, 0.24)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(46, 24);
      ctx.lineTo(46, h - 24);
      ctx.stroke();
      ctx.restore();
      break;
    }

    default:
      break;
  }
}

export function drawForegroundDecorations(
  ctx: CanvasRenderingContext2D,
  config: LayoutCustomization,
  geometry: ComputedCompositionGeometry
): void {
  const { canvasWidth: w, canvasHeight: h, footerY, footerHeight } = geometry;
  const darkBg = isDarkBackground(config.backgroundColor);

  const brandColor = darkBg ? "#fff5f8" : "#8b5c6e";
  const subtleColor = darkBg
    ? "rgba(255, 240, 246, 0.72)"
    : "rgba(139, 92, 110, 0.72)";

  // Decorative foreground motifs per template
  switch (config.decoration) {
    case "coquette": {
      const bowFill = darkBg ? "#ffdce9" : "#f4b8ce";
      const bowStroke = darkBg ? "#d98ca8" : "#bf6f8d";
      drawRibbonBow(ctx, w / 2, Math.max(36, geometry.paddingTop * 0.48), 38, bowFill, bowStroke);
      break;
    }

    case "kawaii": {
      const starPrimary = darkBg ? "#fff6fa" : "#e081a4";
      const starSecondary = darkBg ? "#ffd6e7" : "#f0a6c2";
      drawSparkle(ctx, 48, 48, 20, starPrimary, 0.9);
      drawSparkle(ctx, w - 48, 52, 16, starSecondary, 0.85);
      drawSparkle(ctx, 52, h - 54, 16, starSecondary, 0.85);
      drawSparkle(ctx, w - 50, h - 52, 20, starPrimary, 0.9);
      break;
    }

    case "floral": {
      const petal = darkBg ? "#ffd9e6" : "#f3b6cb";
      const center = "#f7dc94";
      const leaf = darkBg ? "#b9dec5" : "#a8cfb5";
      drawFlower(ctx, 48, 48, 24, petal, center, leaf);
      drawFlower(ctx, w - 48, 48, 22, petal, center, leaf);
      drawFlower(ctx, 48, h - 52, 22, petal, center, leaf);
      drawFlower(ctx, w - 48, h - 52, 24, petal, center, leaf);
      break;
    }

    case "hearts": {
      const accentHeart = darkBg ? "#ffe0ec" : "#d4799a";
      if (geometry.slots.length > 0) {
        const first = geometry.slots[0];
        drawHeart(ctx, first.x + 14, first.y + 10, 30, accentHeart, 0.85);
        const last = geometry.slots[geometry.slots.length - 1];
        drawHeart(
          ctx,
          last.x + last.width - 14,
          last.y + last.height - 8,
          30,
          accentHeart,
          0.85
        );
      }
      break;
    }

    case "magazine-cover": {
      ctx.save();
      ctx.strokeStyle = darkBg ? "rgba(244,239,230,0.55)" : "rgba(24,24,27,0.45)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(32, 30);
      ctx.lineTo(w - 32, 30);
      ctx.moveTo(32, h - 84);
      ctx.lineTo(w - 32, h - 84);
      ctx.stroke();
      ctx.restore();
      break;
    }

    case "digicam-gallery": {
      const bracketColor = darkBg ? "#93c5fd" : "#4b6b9b";
      const len = 26;
      ctx.save();
      ctx.strokeStyle = bracketColor;
      ctx.lineWidth = 3;
      ctx.globalAlpha = 0.72;
      // Top-left, top-right, bottom-left, bottom-right viewfinder brackets
      ctx.beginPath();
      ctx.moveTo(26, 26 + len); ctx.lineTo(26, 26); ctx.lineTo(26 + len, 26);
      ctx.moveTo(w - 26 - len, 26); ctx.lineTo(w - 26, 26); ctx.lineTo(w - 26, 26 + len);
      ctx.moveTo(26, h - 68 - len); ctx.lineTo(26, h - 68); ctx.lineTo(26 + len, h - 68);
      ctx.moveTo(w - 26 - len, h - 68); ctx.lineTo(w - 26, h - 68); ctx.lineTo(w - 26, h - 68 - len);
      ctx.stroke();
      ctx.restore();
      break;
    }

    case "y2k-collage": {
      const cyberAccent = "#ff4fb8";
      const cyberCyan = "#22d3ee";
      drawSparkle(ctx, 42, 42, 20, cyberAccent, 0.9);
      drawSparkle(ctx, w - 42, 44, 18, cyberCyan, 0.9);
      drawSparkle(ctx, 44, h - 50, 16, cyberCyan, 0.85);
      drawSparkle(ctx, w - 42, h - 50, 20, cyberAccent, 0.9);
      break;
    }

    case "memory-board": {
      const pinColor = "#e11d48";
      ctx.save();
      for (const slot of geometry.slots) {
        const px = slot.x + slot.width / 2;
        const py = Math.max(18, slot.y - 4);
        ctx.fillStyle = pinColor;
        ctx.beginPath();
        ctx.arc(px, py, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "rgba(255,255,255,0.65)";
        ctx.beginPath();
        ctx.arc(px - 2, py - 2, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      break;
    }

    default:
      break;
  }

  // Footer signature — always displays PRETTY consistently
  const centerFooterY = footerY + footerHeight * 0.54;
  ctx.save();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  if (
    config.decoration === "minimalist" ||
    config.decoration === "minimal-grid" ||
    config.decoration === "magazine-cover" ||
    config.decoration === "editorial-collage"
  ) {
    ctx.fillStyle = subtleColor;
    ctx.font = '600 22px Georgia, Cambria, "Times New Roman", serif';
    ctx.fillText("P R E T T Y", w / 2, centerFooterY);
  } else if (
    config.decoration === "polaroid" ||
    config.decoration === "polaroid-wall"
  ) {
    ctx.fillStyle = brandColor;
    ctx.font = 'italic 34px Georgia, Cambria, "Times New Roman", serif';
    ctx.fillText("PRETTY  ♡", w / 2, centerFooterY);
  } else if (
    config.decoration === "retro" ||
    config.decoration === "contact-sheet" ||
    config.decoration === "vintage-film-strip" ||
    config.decoration === "digicam-gallery"
  ) {
    ctx.fillStyle = subtleColor;
    ctx.font = '600 23px "Courier New", monospace';
    ctx.fillText("✦  PRETTY  ✦", w / 2, centerFooterY);
  } else {
    ctx.fillStyle = brandColor;
    ctx.font = 'italic 28px Georgia, Cambria, "Times New Roman", serif';
    ctx.fillText("PRETTY ♡", w / 2, centerFooterY);
  }

  ctx.restore();
}
