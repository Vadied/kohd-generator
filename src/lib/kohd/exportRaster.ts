/**
 * Rasterizza SVG frase Khod per download (solo browser).
 */

export type ExportErrorCode = "browser_only" | "no_canvas" | "svg_load" | "blob";

export class KohdExportError extends Error {
  readonly code: ExportErrorCode;

  constructor(code: ExportErrorCode) {
    super(code);
    this.name = "KohdExportError";
    this.code = code;
  }
}

function parseSvgSize(svgMarkup: string): { width: number; height: number } {
  const wMatch = svgMarkup.match(/\bwidth="([0-9.]+)"/);
  const hMatch = svgMarkup.match(/\bheight="([0-9.]+)"/);
  const width = wMatch ? parseFloat(wMatch[1]!) : 1200;
  const height = hMatch ? parseFloat(hMatch[1]!) : 620;
  return { width, height };
}

export type RasterFormat = "png" | "jpeg";

export async function svgToRasterBlob(
  svgMarkup: string,
  options: {
    format: RasterFormat;
    /** Moltiplicatore risoluzione (es. 2 = export più nitido). */
    scale?: number;
    /** Sfondo JPEG (PNG trasparente ignora). */
    jpegBackground?: string;
    /** Qualità JPEG 0–1. */
    jpegQuality?: number;
  }
): Promise<Blob> {
  if (typeof document === "undefined") {
    throw new KohdExportError("browser_only");
  }

  const { width: w, height: h } = parseSvgSize(svgMarkup);
  const scale = options.scale ?? 2;
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.ceil(w * scale));
  canvas.height = Math.max(1, Math.ceil(h * scale));
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new KohdExportError("no_canvas");

  if (options.format === "jpeg") {
    ctx.fillStyle = options.jpegBackground ?? "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  } else {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }

  const blob = new Blob([svgMarkup], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const img = new Image();
  try {
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new KohdExportError("svg_load"));
      img.src = url;
    });
    ctx.save();
    ctx.scale(scale, scale);
    ctx.drawImage(img, 0, 0, w, h);
    ctx.restore();
  } finally {
    URL.revokeObjectURL(url);
  }

  const mime = options.format === "png" ? "image/png" : "image/jpeg";
  const quality = options.format === "jpeg" ? options.jpegQuality ?? 0.92 : undefined;

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new KohdExportError("blob"))),
      mime,
      quality
    );
  });
}

export function triggerDownload(blob: Blob, filename: string): void {
  const a = document.createElement("a");
  const u = URL.createObjectURL(blob);
  a.href = u;
  a.download = filename;
  a.rel = "noopener";
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(u);
}
