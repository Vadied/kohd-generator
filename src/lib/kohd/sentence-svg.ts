/**
 * Costruzione frase Motherboard: coupler (barre orizzontali) + bus tra parole + marcatori particelle.
 */

import type { SvgAriaLabels } from "@/locales/svgAria";

const SLOT_W = 560;
const SLOT_H = 620;
const COUPLER_PAD = 10;
/** Larghezza area coupler (barre orizzontali impilate). */
const COUPLER_W = 84;
const WORD_START_X = COUPLER_PAD + COUPLER_W + 16;
const INK = "#0a0a0a";
/** Bus orizzontale tra glifi (schema “circuito”). */
const BUS_Y = 558;

export interface SentenceWordInput {
  svg: string;
  sourceWord: string;
  isParticle: boolean;
}

function stripAccents(s: string): string {
  return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

/** Congiunzioni e particelle comuni (IT/EN), sul testo già normalizzato a–z. */
const PARTICLE_KEYS = new Set([
  "e",
  "ed",
  "o",
  "oppure",
  "ma",
  "pero",
  "ne",
  "che",
  "se",
  "anche",
  "quindi",
  "dunque",
  "and",
  "or",
  "but",
  "nor",
  "yet",
  "so",
]);

export function isParticleToken(sourceWord: string): boolean {
  return PARTICLE_KEYS.has(stripAccents(sourceWord.toLowerCase()));
}

/** Estrae il contenuto interno di un documento `<svg>...</svg>`. */
export function stripSvgInner(svg: string): string {
  const trimmed = svg.replace(/^\s*<\?xml[^>]*>\s*/i, "").trim();
  const m = trimmed.match(/^<svg\b[^>]*>([\s\S]*)<\/svg>\s*$/i);
  return m?.[1]?.trim() ?? trimmed;
}

/**
 * Coupler: barre orizzontali di lunghezza variabile, impilate in verticale
 * (come codice a barre “sdraiato”).
 */
export function motherboardCouplerSvg(
  originX: number,
  originY: number,
  stackHeight: number,
  barMaxWidth: number,
  ariaLabel: string
): string {
  const n = 11;
  const stepY = stackHeight / (n + 0.5);
  let y = originY + stepY * 0.35;
  let out = `<g aria-label="${escapeXmlAttr(ariaLabel)}" stroke="${INK}" stroke-linecap="square" fill="none">`;
  for (let i = 0; i < n; i++) {
    const sw = 1.4 + (i % 4) * 0.55;
    const len = barMaxWidth * (0.42 + ((i * 5) % 4) * 0.13);
    const x0 = originX + (barMaxWidth - len) / 2;
    out += `<line x1="${x0.toFixed(1)}" y1="${y.toFixed(1)}" x2="${(x0 + len).toFixed(1)}" y2="${y.toFixed(1)}" stroke-width="${sw.toFixed(2)}"/>`;
    y += stepY;
  }
  out += `</g>`;
  return out;
}

function escapeXmlAttr(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
}

function busSegment(x1: number, x2: number, y: number): string {
  const lo = Math.min(x1, x2);
  const hi = Math.max(x1, x2);
  return `<line x1="${lo.toFixed(1)}" y1="${y}" x2="${hi.toFixed(1)}" y2="${y}" stroke="${INK}" stroke-width="2.2" stroke-linecap="square"/>`;
}

/** Rombo piccolo sul bus per evidenziare ingresso su particella (es. congiunzione). */
function particleMarker(cx: number, cy: number, ariaLabel: string): string {
  const s = 6;
  return `<polygon points="${cx},${cy - s} ${cx + s},${cy} ${cx},${cy + s} ${cx - s},${cy}" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linejoin="miter" aria-label="${escapeXmlAttr(ariaLabel)}"/>`;
}

export function composeMotherboardSentence(words: SentenceWordInput[], svgAria: SvgAriaLabels): string {
  if (words.length === 0) return "";

  const bodies = words.map((w) => stripSvgInner(w.svg));
  const stackH = 400;
  const couplerInnerX = COUPLER_PAD + 6;
  const couplerInnerY = (SLOT_H - stackH) / 2;
  const couplerBarW = COUPLER_W - 12;

  const coupler = motherboardCouplerSvg(couplerInnerX, couplerInnerY, stackH, couplerBarW, svgAria.coupler);

  const busLines: string[] = [];
  const markers: string[] = [];

  const couplerExitX = COUPLER_PAD + COUPLER_W - 2;
  const firstGlyphEntryX = WORD_START_X + 58;
  busLines.push(busSegment(couplerExitX, firstGlyphEntryX, BUS_Y));

  let cursor = WORD_START_X;
  for (let i = 0; i < words.length; i++) {
    if (i < words.length - 1) {
      const x1 = cursor + SLOT_W - 52;
      const x2 = cursor + SLOT_W + 52;
      busLines.push(busSegment(x1, x2, BUS_Y));
      if (words[i + 1]!.isParticle) {
        const mx = (x1 + x2) / 2;
        markers.push(particleMarker(mx, BUS_Y, svgAria.particle));
      }
    }
    cursor += SLOT_W;
  }

  const wordGroups = bodies.map((body, i) => {
    const x = WORD_START_X + i * SLOT_W;
    return `<g transform="translate(${x},0)">${body}</g>`;
  });

  const totalW = WORD_START_X + words.length * SLOT_W + COUPLER_PAD;

  const layers = [
    `<g id="kohd-coupler">${coupler}</g>`,
    `<g id="kohd-bus">${busLines.join("\n")}</g>`,
    `<g id="kohd-words">${wordGroups.join("\n")}</g>`,
    `<g id="kohd-particles">${markers.join("\n")}</g>`,
  ];

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${totalW}" height="${SLOT_H}" viewBox="0 0 ${totalW} ${SLOT_H}">${layers.join("\n")}</svg>`;
}
