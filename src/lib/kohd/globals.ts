import type { Locale } from "@/locales/types";
import { getSvgAria, type SvgAriaLabels } from "@/locales/svgAria";
import { Point2D } from "./point2d";

export interface GlobalsOptions {
  verbose?: boolean;
  debugGrid?: boolean;
  pathfindLoops?: number;
  notSilent?: boolean;
  spacing?: number;
  marginX?: number;
  marginY?: number;
  mapXy?: number;
  gridSize?: number;
  defaultRadius?: number;
  radiiIncrease?: number;
  subNodeRadius?: number;
  /** Lingua per etichette accessibilità negli SVG. */
  locale?: Locale;
}

export class Globals {
  readonly locale: Locale;
  readonly svgAria: SvgAriaLabels;
  verbose: boolean;
  debugGrid: boolean;
  pathfindLoops: number;
  notSilent: boolean;
  spacing: number;
  marginX: number;
  marginY: number;
  mapXy: number;
  gridSize: number;
  defaultRadius: number;
  radiiIncrease: number;
  subNodeRadius: number;

  constructor(opts: GlobalsOptions = {}) {
    this.locale = opts.locale ?? "it";
    this.svgAria = getSvgAria(this.locale);
    this.verbose = opts.verbose ?? false;
    this.debugGrid = opts.debugGrid ?? false;
    this.pathfindLoops = opts.pathfindLoops ?? 200;
    this.notSilent = opts.notSilent ?? false;
    this.spacing = opts.spacing ?? 153;
    this.marginX = opts.marginX ?? 130;
    this.marginY = opts.marginY ?? 130;
    this.mapXy = opts.mapXy ?? 62;
    this.gridSize = opts.gridSize ?? 9;
    this.defaultRadius = opts.defaultRadius ?? 20;
    this.radiiIncrease = opts.radiiIncrease ?? 7;
    this.subNodeRadius = opts.subNodeRadius ?? 3;
  }

  gridToWorld(p: Point2D, offset = 0): { x: number; y: number } {
    return {
      x: p.x * this.gridSize + offset,
      y: p.y * this.gridSize + offset,
    };
  }

  worldToGrid(world: { x: number; y: number }): Point2D {
    const newX = Math.trunc((world.x - this.gridSize / 2) / this.gridSize);
    const newY = Math.trunc((world.y - this.gridSize / 2) / this.gridSize);
    return new Point2D(newX, newY);
  }
}
