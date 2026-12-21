export type Seat = 'A' | 'B'
export type Movement = -1 | 0 | 1
export type Point = Readonly<{ x: number; y: number }>

export interface Arena {
  readonly width: number
  readonly height: number
  readonly trackInset: number
  readonly channelHeight: number
  readonly spawn: Readonly<Record<Seat, Point>>
  readonly radius: number
  readonly speedUnitsPerSec: number
}

export type Positions = Record<Seat, Point>

export function createPositions(arena: Arena): Positions {
  const { width, height, trackInset, channelHeight, spawn, radius, speedUnitsPerSec } = arena
  const margin = trackInset + radius
  const bank = (height - channelHeight) / 2
  if (
    ![width, height, trackInset, channelHeight, radius, speedUnitsPerSec,
      spawn.A.x, spawn.A.y, spawn.B.x, spawn.B.y].every(Number.isFinite) ||
    trackInset < 0 || radius <= 0 || speedUnitsPerSec <= 0 || width <= 2 * margin ||
    channelHeight <= 0 || bank < 2 * radius ||
    spawn.B.y < radius || spawn.B.y > bank - radius ||
    spawn.A.y < height - bank + radius || spawn.A.y > height - radius ||
    [spawn.A, spawn.B].some(p => p.x < margin || p.x > width - margin)
  ) {
    throw new RangeError('Invalid arena dimensions, movement speed or hero spawn')
  }
  return { A: { ...spawn.A }, B: { ...spawn.B } }
}

// Movement is the only step in item 01. Each hero stays on its spawn line.
export function moveHero(
  arena: Arena, positions: Positions, seat: Seat, direction: Movement, stepSec: number,
): void {
  if (direction === 0) return
  if ((direction !== -1 && direction !== 1) || !Number.isFinite(stepSec) || stepSec <= 0) {
    throw new RangeError('Invalid movement step')
  }
  const { x, y } = positions[seat]
  const limit = arena.trackInset + arena.radius
  const next = x + direction * arena.speedUnitsPerSec * stepSec
  positions[seat] = { x: Math.max(limit, Math.min(next, arena.width - limit)), y }
}
