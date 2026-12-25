import type { Movement, Seat } from '../core/arena.ts'
import type { MatchView } from '../core/match.ts'
import type { ShotEvent } from '../core/projectiles.ts'

// Bump when the wire format, Full river rules or training kits change.
export const classicVersion = 'river-1'
export const classicPort = 2567
export type Lobby = {
  viewer: Seat
  seats: Record<Seat, 'open' | 'joined' | 'ready'>
}
export type Frame = Omit<MatchView, 'skillState'> & { events: ShotEvent[] }
export type Intent = { sequence: number; movement: Movement; slot?: number }

export function validIntent(data: unknown): data is Intent {
  if (!data || typeof data !== 'object' || !('sequence' in data) || !('movement' in data)) return false
  return Object.keys(data).every(key => key === 'sequence' || key === 'movement' || key === 'slot') &&
    typeof data.sequence === 'number' && Number.isSafeInteger(data.sequence) && data.sequence > 0 &&
    (data.movement === -1 || data.movement === 0 || data.movement === 1) &&
    (!('slot' in data) || data.slot === 0 || data.slot === 1)
}
