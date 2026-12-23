import type { Hero } from './abilities.ts'

export type Seat = 'A' | 'B'
export type Movement = -1 | 0 | 1
export type Point = Readonly<{ x: number; y: number }>

export interface ArenaMap {
  readonly mapId: string
  readonly width: number
  readonly height: number
  readonly trackInset: number
  readonly channelHeight: number
  readonly spawn: Readonly<Record<Seat, Point>>
  readonly blocker: {
    readonly minX: number
    readonly maxX: number
    readonly startX: number
    readonly direction: -1 | 1
    readonly speedUnitsPerSec: number
    readonly y: number
    readonly radius: number
  }
}

export interface Arena extends ArenaMap {
  readonly heroes: Readonly<Record<Seat, Hero>>
}

export type Positions = Record<Seat, Point>

export function createPositions(arena: Arena): Positions {
  const { mapId, width, height, trackInset, channelHeight, spawn, heroes } = arena
  if (typeof mapId !== 'string' || !mapId.trim() ||
      ![width, height, trackInset, channelHeight].every(Number.isFinite) ||
      trackInset < 0 || channelHeight <= 0 || channelHeight >= height) {
    throw new RangeError('Invalid arena dimensions or map ID')
  }
  const bank = (height - channelHeight) / 2
  for (const seat of ['A', 'B'] as const) {
    const { radius, speedUnitsPerSec } = heroes[seat]
    const { x, y } = spawn[seat]
    const margin = trackInset + radius
    const fromEdge = seat === 'A' ? height - y : y
    if (![radius, speedUnitsPerSec, x, y].every(Number.isFinite) ||
        radius <= 0 || speedUnitsPerSec <= 0 || width <= 2 * margin ||
        x < margin || x > width - margin || fromEdge < radius || fromEdge > bank - radius) {
      throw new RangeError(`Invalid body, speed or spawn for seat ${seat}`)
    }
  }
  return { A: { ...spawn.A }, B: { ...spawn.B } }
}

export function projectHeroX(
  arena: Arena, seat: Seat, x: number, direction: Movement, seconds: number,
) {
  const { radius, speedUnitsPerSec } = arena.heroes[seat]
  const limit = arena.trackInset + radius
  const next = x + direction * speedUnitsPerSec * seconds
  return Math.max(limit, Math.min(next, arena.width - limit))
}

// Each hero stays on its spawn line.
export function moveHero(
  arena: Arena, positions: Positions, seat: Seat, direction: Movement, stepSec: number,
): void {
  if (direction === 0) return
  if ((direction !== -1 && direction !== 1) || !Number.isFinite(stepSec) || stepSec <= 0) {
    throw new RangeError('Invalid movement step')
  }
  const { x, y } = positions[seat]
  positions[seat] = { x: projectHeroX(arena, seat, x, direction, stepSec), y }
}
