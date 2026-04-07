import { Globals } from "./globals";
import { kohdStyles } from "./kohd-styles";
import { BLOCKED_SQUARE, KohdMap, KohdPathNode } from "./kohd-map";
import { Direction, Point2D } from "./point2d";

function calculateIntersection(
  sourceX: number,
  sourceY: number,
  sourceRadius: number,
  target: { X: number; Y: number }
): { X: number; Y: number } {
  const cx = sourceX;
  const cy = sourceY;
  const radius = sourceRadius;
  const tx = target.X;
  const ty = target.Y;
  const dx = tx - cx;
  const dy = ty - cy;
  const length = Math.sqrt(dx * dx + dy * dy);
  const dxNorm = dx / length;
  const dyNorm = dy / length;
  return {
    X: Math.trunc(cx + dxNorm * radius),
    Y: Math.trunc(cy + dyNorm * radius),
  };
}

export class Node implements KohdPathNode {
  edgePoints: Point2D[] = [];
  nextNode: Node | null = null;
  gridXY: Point2D;
  gridPath: Point2D[] = [];
  pos: number;
  radius: number;
  subNodes: number[] = [];
  traceLine: { X: number; Y: number }[] = [];
  worldX: number;
  worldY: number;

  private readonly globalData: Globals;
  private chargeLinkTrace = "";

  constructor(worldXY: { x: number; y: number }, position: number, radius: number, globals: Globals) {
    this.worldX = worldXY.x;
    this.worldY = worldXY.y;
    this.pos = position;
    this.radius = radius;
    this.globalData = globals;
    this.gridXY = globals.worldToGrid(worldXY);
  }

  get isGround(): boolean {
    return this.nextNode === null;
  }

  addChargeLinkTrace(kohdMap: KohdMap): void {
    const offset = Math.trunc(this.globalData.gridSize / 2);
    const quarterOffset = Math.trunc(this.globalData.gridSize / 4);

    const step = Math.min(
      ...this.edgePoints.map((x) => Point2D.taxiDistance2D(this.gridXY, x))
    );

    const dir = Direction.Left;
    const startChargePos = this.gridXY.orthogonalNeighbor(dir, step + 3);
    const endChargePos = this.gridXY.orthogonalNeighbor(dir, step);

    const pointList: { x: number; y: number }[] = [];

    if (dir === Direction.Left) {
      let cursorChargeNode = this.globalData.gridToWorld(startChargePos, offset);
      pointList.push({ ...cursorChargeNode });
      cursorChargeNode = { x: cursorChargeNode.x + offset, y: cursorChargeNode.y };
      pointList.push(cursorChargeNode);
      cursorChargeNode = {
        x: cursorChargeNode.x + quarterOffset,
        y: cursorChargeNode.y - this.globalData.gridSize,
      };
      pointList.push(cursorChargeNode);

      for (let i = 0; i < 3; i++) {
        cursorChargeNode = {
          x: cursorChargeNode.x + quarterOffset,
          y: cursorChargeNode.y + this.globalData.gridSize * 2,
        };
        pointList.push(cursorChargeNode);
        cursorChargeNode = {
          x: cursorChargeNode.x + quarterOffset,
          y: cursorChargeNode.y - this.globalData.gridSize * 2,
        };
        pointList.push(cursorChargeNode);
      }
      cursorChargeNode = {
        x: cursorChargeNode.x + quarterOffset,
        y: cursorChargeNode.y + this.globalData.gridSize,
      };
      pointList.push(cursorChargeNode);
      cursorChargeNode = {
        x: cursorChargeNode.x + offset,
        y: cursorChargeNode.y,
      };
      pointList.push(cursorChargeNode);

      kohdMap.markMap(startChargePos, BLOCKED_SQUARE);
      kohdMap.markMap(endChargePos, BLOCKED_SQUARE);
      for (let y = -1; y <= 1; y++) {
        for (let x = 1; x <= 2; x++) {
          kohdMap.markMap(startChargePos.add(new Point2D(x, y)), BLOCKED_SQUARE);
        }
      }
    }

    if (pointList.length > 0) {
      const last = pointList[pointList.length - 1]!;
      const hit = calculateIntersection(this.worldX, this.worldY, this.radius, {
        X: last.x,
        Y: last.y,
      });
      pointList.push({ x: hit.X, y: hit.Y });
      const chargeNode = pointList.map((s) => `${s.x},${s.y}`).join(" ");
      this.chargeLinkTrace = `<polyline points="${chargeNode}" ${kohdStyles.traceAttrs}/>\n`;
    }
  }

  addGroundLinkTrace(kohdMap: KohdMap): void {
    const step = Math.min(
      ...this.edgePoints.map((x) => Point2D.taxiDistance2D(this.gridXY, x))
    );

    const dir = Direction.Right;
    let cursor = this.gridXY.orthogonalNeighbor(dir, step);

    this.gridPath.push(cursor);
    cursor = cursor.orthogonalNeighbor(Direction.Right);
    this.gridPath.push(cursor);
    cursor = cursor.orthogonalNeighbor(Direction.Right);
    cursor = cursor.orthogonalNeighbor(Direction.Up);
    this.gridPath.push(cursor);

    for (let i = 0; i < this.minTraceDistance() - 1; i++) {
      cursor = cursor.orthogonalNeighbor(Direction.Up);
      this.gridPath.push(cursor);
    }

    cursor = cursor.orthogonalNeighbor(Direction.Left);
    this.gridPath.push(cursor);
    cursor = cursor.orthogonalNeighbor(Direction.Right, 2);
    this.gridPath.push(cursor);

    for (const p of this.gridPath) {
      kohdMap.markMap(p, BLOCKED_SQUARE);
    }
  }

  generateStartPoints(maxRadius: number): void {
    this.edgePoints = [...this.gridXY.getNeighborsAtRadius(maxRadius)];
  }

  minTraceDistance(): number {
    return this.subNodes.reduce((a, b) => a + b, 0) + this.subNodes.length;
  }

  nodeSvg(): string {
    return this.drawNode() + this.drawTraceLine() + this.drawSubNodes();
  }

  private drawNode(): string {
    return `<circle cx="${this.worldX}" cy="${this.worldY}" r="${this.radius}" ${kohdStyles.nodeAttrs}/>`;
  }

  private drawSubNodes(): string {
    let returnValue = "";
    const sumSub = this.subNodes.reduce((a, b) => a + b, 0);
    if (sumSub + this.subNodes.length - 1 > this.traceLine.length - 1) {
      return returnValue;
    }

    let traceLinePos = 2;
    for (let i = 0; i < this.subNodes.length; i++) {
      for (let j = 0; j < this.subNodes[i]!; j++) {
        const pt = this.traceLine[traceLinePos]!;
        returnValue += `<circle cx="${pt.X}" cy="${pt.Y}" r="${this.globalData.subNodeRadius}" ${kohdStyles.subNodeAttrs}/>\n`;
        traceLinePos++;
      }
      if (i < this.subNodes.length - 1) traceLinePos++;
    }

    return returnValue;
  }

  private drawTraceLine(): string {
    if (this.gridPath.length === 0) {
      return "";
    }

    const offset = Math.trunc(this.globalData.gridSize / 2);
    const firstWorld = this.globalData.gridToWorld(this.gridPath[0]!, offset);
    this.traceLine.push(
      calculateIntersection(this.worldX, this.worldY, this.radius, {
        X: firstWorld.x,
        Y: firstWorld.y,
      })
    );

    for (const p of this.gridPath) {
      const w = this.globalData.gridToWorld(p, offset);
      this.traceLine.push({ X: w.x, Y: w.y });
    }

    if (!this.isGround && this.nextNode) {
      const lastWorld = this.globalData.gridToWorld(
        this.gridPath[this.gridPath.length - 1]!,
        offset
      );
      this.traceLine.push(
        calculateIntersection(
          this.nextNode.worldX,
          this.nextNode.worldY,
          this.nextNode.radius,
          { X: lastWorld.x, Y: lastWorld.y }
        )
      );
    }

    const pointList = this.traceLine.map((x) => `${x.X},${x.Y}`).join(" ");
    let out =
      this.chargeLinkTrace + `<polyline points="${pointList}" ${kohdStyles.traceAttrs}/>\n`;
    if (this.isGround && this.traceLine.length > 0) {
      const last = this.traceLine[this.traceLine.length - 1]!;
      out += groundSymbolSvg(last.X, last.Y, this.globalData.svgAria.ground);
    }
    return out;
  }
}

/** Simbolo di terra (linea verticale + tre segmenti orizzontali decrescenti). */
function groundSymbolSvg(anchorX: number, anchorY: number, ariaLabel: string): string {
  const ink = kohdStyles.ink;
  const w = kohdStyles.traceWidth;
  const down = 16;
  const y0 = anchorY;
  const y1 = anchorY + down;
  const y2 = y1 + 5;
  const y3 = y2 + 5;
  const esc = ariaLabel.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
  return `<g class="kohd-ground" stroke="${ink}" fill="none" stroke-width="${w}" stroke-linecap="square" stroke-linejoin="miter" aria-label="${esc}">
    <line x1="${anchorX}" y1="${y0}" x2="${anchorX}" y2="${y1}"/>
    <line x1="${anchorX - 14}" y1="${y1}" x2="${anchorX + 14}" y2="${y1}"/>
    <line x1="${anchorX - 9}" y1="${y2}" x2="${anchorX + 9}" y2="${y2}"/>
    <line x1="${anchorX - 5}" y1="${y3}" x2="${anchorX + 5}" y2="${y3}"/>
  </g>`;
}
