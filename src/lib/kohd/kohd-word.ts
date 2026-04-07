import { Globals } from "./globals";
import { BLOCKED_SQUARE, KohdMap } from "./kohd-map";
import { nullModifierGlyphSvg, pickNullModifierKey } from "./motherboard-null";
import { Node } from "./node";
import { Point2D } from "./point2d";
import { getSvgAria } from "@/locales/svgAria";
import type { Locale } from "@/locales/types";
import { composeMotherboardSentence, isParticleToken } from "./sentence-svg";

const POS_TO_CHAR: Record<number, string[]> = {
  1: ["a", "b", "c"],
  2: ["d", "e", "f"],
  3: ["g", "h", "i"],
  4: ["j", "k", "l"],
  5: ["m", "n", "o"],
  6: ["p", "q", "r"],
  7: ["s", "t", "u"],
  8: ["v", "w", "x"],
  9: ["y", "z"],
};

const CHAR_TO_POS: Record<string, number> = {
  a: 1,
  b: 1,
  c: 1,
  d: 2,
  e: 2,
  f: 2,
  g: 3,
  h: 3,
  i: 3,
  j: 4,
  k: 4,
  l: 4,
  m: 5,
  n: 5,
  o: 5,
  p: 6,
  q: 6,
  r: 6,
  s: 7,
  t: 7,
  u: 7,
  v: 8,
  w: 8,
  x: 8,
  y: 9,
  z: 9,
};

const POINT_BY_POS = new Map<number, Point2D>([
  [1, new Point2D(-1, -1)],
  [2, new Point2D(-1, 0)],
  [3, new Point2D(-1, 1)],
  [4, new Point2D(0, -1)],
  [5, new Point2D(0, 0)],
  [6, new Point2D(0, 1)],
  [7, new Point2D(1, -1)],
  [8, new Point2D(1, 0)],
  [9, new Point2D(1, 1)],
]);

function buildDistanceMap(): Map<number, Map<number, number>> {
  const distance = new Map<number, Map<number, number>>();
  for (const sourcePos of POINT_BY_POS.keys()) {
    const row = new Map<number, number>();
    const src = POINT_BY_POS.get(sourcePos)!;
    for (const destPos of POINT_BY_POS.keys()) {
      if (sourcePos === destPos) continue;
      const dst = POINT_BY_POS.get(destPos)!;
      row.set(destPos, Point2D.taxiDistance2D(src, dst));
    }
    distance.set(sourcePos, row);
  }
  return distance;
}

const DISTANCE = buildDistanceMap();

export interface KohdGlyphSegment {
  key: number;
  letters: string;
  subPresses: number[];
}

export type KohdWordErrorKey = "word_no_letters" | "word_generation_failed";

export interface KohdEncodeResult {
  sourceWord: string;
  svg: string;
  segments: KohdGlyphSegment[];
  skippedChars: string[];
  errorKey?: KohdWordErrorKey;
}

/** Un glifo per parola: token originale + risultato `encodeKohdWord`. */
export type KohdWordGlyph = KohdEncodeResult & { rawToken: string };

export type KohdPhraseErrorKey = "phrase_no_tokens" | "phrase_no_letters";

export interface KohdPhraseResult {
  words: KohdWordGlyph[];
  /** Caratteri non a–z nell’intero input (spazi esclusi). */
  skippedChars: string[];
  /** Coupler + glifi affiancati (regole frase Motherboard). Vuota se nessun glifo valido. */
  sentenceSvg: string;
  /** Solo se non c’è nulla da disegnare (nessun token o nessuna lettera in nessuna parola). */
  errorKey?: KohdPhraseErrorKey;
}

/** Raccoglie simboli ignorati senza unire le parole (utile per frasi). */
export function collectSkippedChars(raw: string): string[] {
  const lower = raw.toLowerCase();
  const skipped: string[] = [];
  for (const ch of lower) {
    if (CHAR_TO_POS[ch] === undefined && ch.trim() !== "") skipped.push(ch);
  }
  return skipped;
}

export function normalizeKohdInput(raw: string): { letters: string; skipped: string[] } {
  const lower = raw.toLowerCase();
  const skipped: string[] = [];
  let letters = "";
  for (const ch of lower) {
    if (CHAR_TO_POS[ch] !== undefined) letters += ch;
    else if (ch.trim() !== "") skipped.push(ch);
  }
  return { letters, skipped };
}

export function describeSegments(text: string): KohdGlyphSegment[] {
  const segments: KohdGlyphSegment[] = [];
  for (let i = 0; i < text.length; i++) {
    const c = text[i]!;
    const currNodePos = CHAR_TO_POS[c];
    if (currNodePos === undefined) continue;

    const subPresses: number[] = [];
    let letters = "";
    for (let j = i; j < text.length; j++) {
      const ch = text[j]!;
      if (CHAR_TO_POS[ch] !== currNodePos) {
        i = j - 1;
        break;
      }
      const chars = POS_TO_CHAR[currNodePos]!;
      subPresses.push(chars.indexOf(ch) + 1);
      letters += ch;
      if (j === text.length - 1) {
        i = j;
        break;
      }
    }
    segments.push({ key: currNodePos, letters, subPresses });
  }
  return segments;
}

export function encodeKohdWord(
  rawInput: string,
  globalsOptions?: ConstructorParameters<typeof Globals>[0]
): KohdEncodeResult {
  const { letters, skipped } = normalizeKohdInput(rawInput);
  if (letters.length === 0) {
    return {
      sourceWord: letters,
      svg: "",
      segments: [],
      skippedChars: skipped,
      errorKey: "word_no_letters",
    };
  }

  const globals = new Globals({ ...globalsOptions, notSilent: false, verbose: false });
  try {
    const word = new KohdWord(letters, globals);
    return {
      sourceWord: letters,
      svg: word.toSvgString(),
      segments: describeSegments(letters),
      skippedChars: skipped,
    };
  } catch (e) {
    return {
      sourceWord: letters,
      svg: "",
      segments: describeSegments(letters),
      skippedChars: skipped,
      errorKey: "word_generation_failed",
    };
  }
}

/**
 * Ogni parola (token separato da spazi) produce un glifo SVG distinto.
 */
export function encodeKohdPhrase(
  raw: string,
  globalsOptions?: ConstructorParameters<typeof Globals>[0] & { locale?: Locale }
): KohdPhraseResult {
  const { locale: localeOpt, ...restGlobals } = globalsOptions ?? {};
  const locale: Locale = localeOpt ?? "it";
  const skippedChars = collectSkippedChars(raw);
  const tokens = raw.split(/\s+/).filter((t) => t.length > 0);
  const words: KohdWordGlyph[] = tokens.map((rawToken) => ({
    rawToken,
    ...encodeKohdWord(rawToken, { ...restGlobals, locale }),
  }));

  const encodable = words.filter((w) => w.sourceWord.length > 0 && !w.errorKey);
  let errorKey: KohdPhraseErrorKey | undefined;
  if (tokens.length === 0) {
    errorKey = "phrase_no_tokens";
  } else if (encodable.length === 0) {
    errorKey = "phrase_no_letters";
  }

  const svgAria = getSvgAria(locale);
  const sentenceSvg =
    encodable.length > 0
      ? composeMotherboardSentence(
          encodable.map((w) => ({
            svg: w.svg,
            sourceWord: w.sourceWord,
            isParticle: isParticleToken(w.sourceWord),
          })),
          svgAria
        )
      : "";

  return { words, skippedChars, sentenceSvg, errorKey };
}

class KohdWord {
  readonly sourceWord: string;
  private readonly nodes: Node[] = [];
  private readonly baseKohdMap: KohdMap;
  private readonly globalData: Globals;

  constructor(text: string, globals: Globals) {
    this.globalData = globals;
    this.sourceWord = text;
    this.baseKohdMap = new KohdMap(globals);
    this.setupNodes(text);
    this.calcLinkTrace();
  }

  toSvgString(): string {
    const grid = this.globalData.debugGrid ? this.baseKohdMap.debugGrid() : "";
    const body = this.nodes.map((x) => x.nodeSvg()).join("\n");
    const usedKeys = new Set(this.nodes.map((n) => n.pos));
    const nullKey = pickNullModifierKey(usedKeys);
    const nullSvg =
      nullKey != null
        ? `${nullModifierGlyphSvg(
            this.nodePosition(nullKey).x,
            this.nodePosition(nullKey).y,
            11,
            this.globalData.svgAria.nullModifier
          )}\n`
        : "";
    const header = `<svg height="600" width="600" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600">\n`;
    const footer = `</svg>\n`;
    return header + grid + body + nullSvg + footer;
  }

  private nodePosition(nodeNum: number): { x: number; y: number } {
    const x = ((nodeNum - 1) % 3) * this.globalData.spacing + this.globalData.marginX;
    const y = Math.trunc((nodeNum - 1) / 3) * this.globalData.spacing + this.globalData.marginY;
    return { x, y };
  }

  private setupNodes(text: string): void {
    for (let i = 0; i < text.length; i++) {
      const c = text[i]!;
      const currNodePos = CHAR_TO_POS[c];
      if (currNodePos === undefined) continue;

      let nodeRadius = this.globalData.defaultRadius;
      const samePos = this.nodes.filter((x) => x.pos === currNodePos);
      if (samePos.length > 0) {
        nodeRadius = Math.max(...samePos.map((x) => x.radius)) + this.globalData.radiiIncrease;
      }

      const newNode = new Node(this.nodePosition(currNodePos), currNodePos, nodeRadius, this.globalData);
      for (let j = i; j < text.length; j++) {
        const ch = text[j]!;
        if (CHAR_TO_POS[ch] === currNodePos) {
          const chars = POS_TO_CHAR[currNodePos]!;
          newNode.subNodes.push(chars.indexOf(ch) + 1);
          if (j === text.length - 1) {
            i = j;
            break;
          }
        } else {
          i = j - 1;
          break;
        }
      }
      this.nodes.push(newNode);
    }

    const distinctPos = [...new Set(this.nodes.map((x) => x.pos))];
    for (const pos of distinctPos) {
      const gridNode = this.globalData.worldToGrid(this.nodePosition(pos));
      this.baseKohdMap.markMap(gridNode, BLOCKED_SQUARE);

      const maxRadius = Math.max(...this.nodes.filter((x) => x.pos === pos).map((r) => r.radius));
      const gs = this.globalData.gridSize;
      const inner = Math.trunc((maxRadius * 2 + gs - 1) / gs);
      const n_r = Math.trunc((inner - 1) / 2);
      for (const n of gridNode.getAllNeighbors(n_r)) {
        this.baseKohdMap.markMap(n, BLOCKED_SQUARE);
      }

      for (const n of this.nodes.filter((x) => x.pos === pos)) {
        n.generateStartPoints(n_r + 1);
      }
    }
  }

  private calcLinkTrace(): void {
    for (let toNode = 1; toNode < this.nodes.length; toNode++) {
      const fromNode = toNode - 1;
      this.nodes[fromNode]!.nextNode = this.nodes[toNode]!;
    }

    const firstLink = this.nodes[0]!;
    firstLink.addChargeLinkTrace(this.baseKohdMap);

    const lastLink = this.nodes[this.nodes.length - 1]!;
    lastLink.addGroundLinkTrace(this.baseKohdMap);

    const nonGround = this.nodes
      .filter((x) => !x.isGround)
      .sort((a, b) => {
        const da = DISTANCE.get(a.pos)?.get(a.nextNode!.pos) ?? 0;
        const db = DISTANCE.get(b.pos)?.get(b.nextNode!.pos) ?? 0;
        return da - db;
      });

    for (const currentNode of nonGround) {
      if (this.baseKohdMap.aStar(currentNode, currentNode.nextNode!)) {
        currentNode.gridPath = [...this.baseKohdMap.finalPath];
      }
    }

    for (const node of this.nodes.slice(0, -1)) {
      this.baseKohdMap.layPath(node.gridPath);
    }

    let isDone: boolean;
    let safety = 0;
    do {
      safety++;
      isDone = true;

      for (const node of this.nodes.filter((x) => !x.isGround)) {
        if (node.gridPath.some((x) => this.baseKohdMap.mapValueAt(x) !== 1)) {
          if (this.baseKohdMap.aStar(node, node.nextNode!)) {
            this.baseKohdMap.stripPath(node.gridPath);
            node.gridPath = [...this.baseKohdMap.finalPath];
            this.baseKohdMap.layPath(node.gridPath);
            isDone = false;
          }
        }
      }

      if (safety > this.globalData.pathfindLoops) {
        isDone = true;
      }
    } while (!isDone);

    this.baseKohdMap.aggressivePathing = true;
    for (let i = 0; i < 5; i++) {
      const reorder = this.nodes
        .filter((x) => !x.isGround)
        .sort((a, b) => a.gridPath.length - b.gridPath.length);
      for (const node of reorder) {
        this.baseKohdMap.stripPath(node.gridPath);
        if (this.baseKohdMap.aStar(node, node.nextNode!)) {
          node.gridPath = [...this.baseKohdMap.finalPath];
          this.baseKohdMap.layPath(node.gridPath);
        }
      }
    }
  }
}
