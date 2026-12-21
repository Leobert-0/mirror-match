import type { Point, Seat } from '../core/arena.ts'

// Only anchors change banks. Sprites, labels and the screen-right axis stay upright.
export function project(point: Point, viewer: Seat, height: number): Point {
  return { x: point.x, y: viewer === 'A' ? point.y : height - point.y }
}

export function projectDirection(direction: Point, viewer: Seat): Point {
  return { x: direction.x, y: viewer === 'A' ? direction.y : -direction.y }
}
