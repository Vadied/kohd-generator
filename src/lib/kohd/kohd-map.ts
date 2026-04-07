import { Globals } from "./globals";
import { MinPriorityQueue } from "./min-priority-queue";
import { Point2D, pointKey } from "./point2d";

export const OPEN_SQUARE = 0;
export const BLOCKED_SQUARE = -100;
export const SLOW_SQUARE = -200;

export interface KohdPathNode {
  edgePoints: Point2D[];
  gridXY: Point2D;
  minTraceDistance(): number;
}

export class KohdMap {
  aggressivePathing = false;
  endPosition!: Point2D;
  endRing: Point2D[] = [];
  finalPath: Point2D[] = [];
  minSteps = 0;
  startPosition!: Point2D;

  private readonly globalData: Globals;
  private readonly stepCounter = new Map<
    string,
    { gScore: number; fScore: number; parent: Point2D | null }
  >();
  private readonly theMap = new Map<string, number>();

  constructor(config: Globals) {
    this.globalData = config;
    for (let x = 0; x < config.mapXy; x++) {
      for (let y = 0; y < config.mapXy; y++) {
        this.markMap(new Point2D(x, y), OPEN_SQUARE);
      }
    }
  }

  private nextSteps(cursor: Point2D): Point2D[] {
    return [...cursor.getAllNeighbors(1)];
  }

  private testStep(cursor: Point2D, nextStep: Point2D): number {
    const nextValue = this.theMap.get(pointKey(nextStep));
    if (nextValue === undefined) return -1;
    if (nextValue === BLOCKED_SQUARE) return -1;

    if (!cursor.isOnGridLine(nextStep)) {
      const diag1 = new Point2D(nextStep.x, cursor.y);
      const diag2 = new Point2D(cursor.x, nextStep.y);
      const v1 = this.theMap.get(pointKey(diag1));
      const v2 = this.theMap.get(pointKey(diag2));
      if (
        v1 !== undefined &&
        v2 !== undefined &&
        (v1 !== OPEN_SQUARE || v2 !== OPEN_SQUARE)
      ) {
        return -1;
      }
    }

    const cur = this.stepCounter.get(pointKey(cursor));
    let isMovingInALine = false;
    if (cur?.parent) {
      const parent = cur.parent;
      const dir = cursor.sub(parent);
      isMovingInALine = nextStep.equals(cursor.add(dir));
    }

    let baseStep = nextValue === OPEN_SQUARE ? 1 : nextValue + 50;
    if (isMovingInALine) baseStep -= 0.2;
    baseStep += cursor.isOnGridLine(nextStep) ? 0 : 0.2;

    if (this.endRing.some((x) => x.equals(nextStep))) {
      return baseStep;
    }

    for (const orth of nextStep.getOrthogonalNeighbors(1)) {
      const v = this.theMap.get(pointKey(orth));
      if (v !== undefined && v !== OPEN_SQUARE) {
        baseStep += this.aggressivePathing ? -0.2 : 50.0;
        break;
      }
    }

    return baseStep;
  }

  layPath(path: Point2D[]): void {
    for (const p of path) {
      const mva = this.mapValueAt(p);
      if (mva > -1) this.markMap(p, mva + 1);
    }
  }

  stripPath(path: Point2D[]): void {
    for (const p of path) {
      const mva = this.mapValueAt(p);
      if (mva > -1) this.markMap(p, mva - 1);
    }
  }

  markMap(point: Point2D, value: number): void {
    const k = pointKey(point);
    this.theMap.set(k, value);
  }

  mapValueAt(point: Point2D): number {
    const v = this.theMap.get(pointKey(point));
    if (v !== undefined) return v;
    return -1;
  }

  debugGrid(): string {
    let returnValue = "";
    for (const [k, value] of this.theMap) {
      if (value === 0) continue;
      const [xs, ys] = k.split(",").map(Number);
      const p = new Point2D(xs, ys);
      const { x, y } = this.globalData.gridToWorld(p);
      const color =
        value === BLOCKED_SQUARE
          ? "red"
          : value === SLOW_SQUARE
            ? "yellow"
            : value === 1
              ? "green"
              : value === 2
                ? "orange"
                : value === 3
                  ? "blue"
                  : "purple";
      returnValue += `<rect x="${x}" y="${y}" width="${this.globalData.gridSize}" height="${this.globalData.gridSize}" style="fill:${color};fill-opacity:0.3"/>\n`;
    }
    return returnValue;
  }

  private static heuristic(a: Point2D, b: Point2D): number {
    return Point2D.taxiDistance2D(a, b);
  }

  aStar(fromNode: KohdPathNode, toNode: KohdPathNode): boolean {
    this.endPosition = toNode.gridXY;
    this.endRing = [...toNode.edgePoints];
    this.minSteps = fromNode.minTraceDistance();
    return this.aStarFromStarts(fromNode.edgePoints, this.endPosition);
  }

  aStarFromStarts(start: Point2D[], end: Point2D): boolean {
    this.finalPath = [];
    this.stepCounter.clear();

    const searchQueue = new MinPriorityQueue<Point2D>();
    const inSearchQueue = new Set<string>();

    const gScore0 = 0;
    for (const startPos of start) {
      if (this.mapValueAt(startPos) === OPEN_SQUARE) {
        const h = KohdMap.heuristic(startPos, end);
        this.stepCounter.set(pointKey(startPos), {
          gScore: gScore0,
          fScore: h,
          parent: null,
        });
        searchQueue.enqueue(startPos, h);
        inSearchQueue.add(pointKey(startPos));
      }
    }

    while (searchQueue.size > 0) {
      const dequeued = searchQueue.tryDequeue();
      if (!dequeued) break;
      const cursor = dequeued.item;
      inSearchQueue.delete(pointKey(cursor));

      if (this.endRing.some((x) => x.equals(cursor))) {
        this.finalPath.push(cursor);
        let p: Point2D | null | undefined =
          this.stepCounter.get(pointKey(cursor))?.parent ?? null;
        while (p != null) {
          this.finalPath.push(p);
          p = this.stepCounter.get(pointKey(p))?.parent ?? null;
        }

        if (this.finalPath.length >= this.minSteps) {
          this.finalPath.reverse();
          return true;
        }
        this.finalPath = [];
        continue;
      }

      for (const nextStep of this.nextSteps(cursor)) {
        const dist = this.testStep(cursor, nextStep);
        if (dist === -1) continue;

        const nk = pointKey(nextStep);
        if (!this.stepCounter.has(nk)) {
          this.stepCounter.set(nk, {
            gScore: Number.POSITIVE_INFINITY,
            fScore: Number.POSITIVE_INFINITY,
            parent: null,
          });
        }

        const curSc = this.stepCounter.get(pointKey(cursor))!;
        const tGScore = curSc.gScore + dist;
        const nextSc = this.stepCounter.get(nk)!;

        if (tGScore < nextSc.gScore) {
          const fScore = tGScore + KohdMap.heuristic(cursor, end);
          this.stepCounter.set(nk, {
            gScore: tGScore,
            fScore,
            parent: cursor,
          });
          if (!inSearchQueue.has(nk)) {
            searchQueue.enqueue(nextStep, fScore);
            inSearchQueue.add(nk);
          }
        }
      }
    }
    return false;
  }
}
