/**
 * Modificatore nulla (cerchio con croce) in un angolo remoto della griglia 3×3
 * quando il glifo non occupa tutta la griglia (Motherboard — disambiguazione).
 */

const KEY_GRID: Record<number, { gx: number; gy: number }> = {
  1: { gx: -1, gy: -1 },
  2: { gx: -1, gy: 0 },
  3: { gx: -1, gy: 1 },
  4: { gx: 0, gy: -1 },
  5: { gx: 0, gy: 0 },
  6: { gx: 0, gy: 1 },
  7: { gx: 1, gy: -1 },
  8: { gx: 1, gy: 0 },
  9: { gx: 1, gy: 1 },
};

/** True se il sottoinsieme di tasti non “copre” l’estensione completa 3×3 logica. */
export function needsNullModifier(usedKeys: Iterable<number>): boolean {
  const used = new Set(usedKeys);
  if (used.size === 0) return false;
  let minX = 2;
  let maxX = -2;
  let minY = 2;
  let maxY = -2;
  for (const k of used) {
    const g = KEY_GRID[k];
    if (!g) continue;
    minX = Math.min(minX, g.gx);
    maxX = Math.max(maxX, g.gx);
    minY = Math.min(minY, g.gy);
    maxY = Math.max(maxY, g.gy);
  }
  const coversFullExtents = minX <= -1 && maxX >= 1 && minY <= -1 && maxY >= 1;
  return !coversFullExtents;
}

/** Sceglie un tasto d’angolo libero il più lontano dal baricentro dei tasti usati. */
export function pickNullModifierKey(usedKeys: Iterable<number>): number | null {
  const used = new Set(usedKeys);
  if (!needsNullModifier(used)) return null;

  const corners = [1, 3, 7, 9].filter((k) => !used.has(k));
  const candidates = corners.length > 0 ? corners : [...Array.from({ length: 9 }, (_, i) => i + 1)].filter((k) => !used.has(k));
  if (candidates.length === 0) return null;

  const list = [...used];
  let cx = 0;
  let cy = 0;
  for (const k of list) {
    const g = KEY_GRID[k]!;
    cx += g.gx;
    cy += g.gy;
  }
  cx /= list.length;
  cy /= list.length;

  let best = candidates[0]!;
  let bestD = -1;
  for (const k of candidates) {
    const g = KEY_GRID[k]!;
    const d = (g.gx - cx) ** 2 + (g.gy - cy) ** 2;
    if (d > bestD) {
      bestD = d;
      best = k;
    }
  }
  return best;
}

function escapeAria(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
}

export function nullModifierGlyphSvg(cx: number, cy: number, r: number, ariaLabel: string): string {
  const ink = "#0a0a0a";
  const h = r * 0.65;
  const esc = escapeAria(ariaLabel);
  return `<g class="kohd-null-modifier" stroke="${ink}" fill="none" stroke-width="2" stroke-linecap="square" aria-label="${esc}">
    <circle cx="${cx}" cy="${cy}" r="${r}"/>
    <line x1="${cx - h}" y1="${cy - h}" x2="${cx + h}" y2="${cy + h}"/>
    <line x1="${cx - h}" y1="${cy + h}" x2="${cx + h}" y2="${cy - h}"/>
  </g>`;
}
