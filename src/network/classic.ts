import type { Movement, Seat } from '../core/arena.ts'
import type { MatchView } from '../core/match.ts'
import type { ShotEvent } from '../core/projectiles.ts'

// Bump when the wire format, Full river rules or training kits change.
export const classicVersion = 'river-3'
export const classicPort = 2567
export const reconnectSeconds = 10
export type RoundStatus = {
  round: number
  seats: Record<Seat, 'here' | 'away' | 'left' | 'requested'>
}
export type Lobby = {
  viewer: Seat
  seats: Record<Seat, 'open' | 'joined' | 'ready'>
}
export type Frame = Omit<MatchView, 'skillState'> & {
  round: number
  processed: Record<Seat, number>
  events: ShotEvent[]
}
export type Intent = {
  round: number
  seenStep: number
  sequence: number
  movement: Movement
  slot?: number
}

function integer(value: unknown, min: number): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= min
}

export function validIntent(data: unknown): data is Intent {
  if (!data || typeof data !== 'object' || !('sequence' in data) || !('movement' in data)) return false
  return Object.keys(data).every(key => ['round', 'seenStep', 'sequence', 'movement', 'slot'].includes(key)) &&
    'round' in data && integer(data.round, 1) && 'seenStep' in data && integer(data.seenStep, 0) &&
    integer(data.sequence, 1) &&
    (data.movement === -1 || data.movement === 0 || data.movement === 1) &&
    (!('slot' in data) || data.slot === 0 || data.slot === 1)
}
