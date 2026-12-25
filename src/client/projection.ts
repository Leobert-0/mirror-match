import type { Point, Positions, Seat } from '../core/arena.ts'

// Only anchors change banks. Sprites, labels and the screen-right axis stay upright.
export function project(point: Point, viewer: Seat, height: number): Point {
  return { x: point.x, y: viewer === 'A' ? point.y : height - point.y }
}

export function projectDirection(direction: Point, viewer: Seat): Point {
  return { x: direction.x, y: viewer === 'A' ? direction.y : -direction.y }
}

// Blend only remote travel between adjacent snapshots. Never extrapolate aim or shots.
export function smoothRival(positions: Positions, viewer: Seat, fromX: number, fraction: number): Positions {
  if (fraction >= 1) return positions
  const rival = viewer === 'A' ? 'B' : 'A'
  const { x, y } = positions[rival]
  return { ...positions, [rival]: { x: fromX + (x - fromX) * Math.max(0, fraction), y } }
}
