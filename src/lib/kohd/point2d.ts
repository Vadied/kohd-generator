export const pointKey = (p: Point2D): string => `${p.x},${p.y}`;

export enum Direction {
  Up,
  Right,
  Down,
  Left,
}

export enum Quadrant {
  UpperRight,
  UpperLeft,
  LowerRight,
  LowerLeft,
  OnGridLine,
}

export class Point2D {
  x: number;
  y: number;

  constructor(x: number, y: number) {
    this.x = x;
    this.y = y;
  }

  static taxiDistance2D(a: Point2D, b: Point2D): number {
    return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
  }

  add(other: Point2D | { x: number; y: number }): Point2D {
    return new Point2D(this.x + other.x, this.y + other.y);
  }

  sub(other: Point2D | { x: number; y: number }): Point2D {
    return new Point2D(this.x - other.x, this.y - other.y);
  }

  mul(scalar: number): Point2D {
    return new Point2D(this.x * scalar, this.y * scalar);
  }

  equals(other: Point2D): boolean {
    return this.x === other.x && this.y === other.y;
  }

  relativeQuadrant(other: Point2D): Quadrant {
    if (this.x < other.x && this.y < other.y) return Quadrant.UpperRight;
    if (this.x > other.x && this.y < other.y) return Quadrant.UpperLeft;
    if (this.x > other.x && this.y > other.y) return Quadrant.LowerLeft;
    if (this.x < other.x && this.y > other.y) return Quadrant.LowerRight;
    return Quadrant.OnGridLine;
  }

  isOnGridLine(other: Point2D): boolean {
    return this.relativeQuadrant(other) === Quadrant.OnGridLine;
  }

  orthogonalNeighbor(dir: Direction, step = 1): Point2D {
    switch (dir) {
      case Direction.Up:
        return this.add({ x: 0, y: step });
      case Direction.Down:
        return this.add({ x: 0, y: -step });
      case Direction.Left:
        return this.add({ x: -step, y: 0 });
      case Direction.Right:
        return this.add({ x: step, y: 0 });
      default:
        throw new Error(`Unknown direction ${dir}`);
    }
  }

  *getAllNeighbors(radius = 1): Generator<Point2D> {
    const lBound = -radius;
    const range = radius * 2 + 1;
    for (let dy = lBound; dy < lBound + range; dy++) {
      for (let dx = lBound; dx < lBound + range; dx++) {
        if (dx === 0 && dy === 0) continue;
        yield new Point2D(this.x + dx, this.y + dy);
      }
    }
  }

  *getNeighborsAtRadius(radius: number): Generator<Point2D> {
    const lBound = -radius;
    const range = radius * 2 + 1;
    for (let dy = lBound; dy < lBound + range; dy++) {
      for (let dx = lBound; dx < lBound + range; dx++) {
        if (dx === radius || dx === lBound || dy === radius || dy === lBound) {
          yield new Point2D(this.x + dx, this.y + dy);
        }
      }
    }
  }

  getOrthogonalNeighbors(step = 1): Point2D[] {
    return [
      this.orthogonalNeighbor(Direction.Up, step),
      this.orthogonalNeighbor(Direction.Right, step),
      this.orthogonalNeighbor(Direction.Down, step),
      this.orthogonalNeighbor(Direction.Left, step),
    ];
  }
}
