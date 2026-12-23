import type { Hero } from './abilities.ts'
import type { Point, Seat } from './arena.ts'
import type { Duel, DuelRules } from './duel.ts'

export interface Bolt {
  readonly speedUnitsPerSec: number
  readonly radius: number
  readonly damage: number
  readonly range: number
  readonly lifetimeSec: number
}

export interface Shot extends Bolt {
  readonly id: number
  readonly owner: Seat
  readonly skillId: string
  readonly origin: Point
  readonly direction: Point
  position: Point
  ageSec: number
}

export type ShotEvent = Readonly<{
  id: number
  owner: Seat
  point: Point
} & (
  | { kind: 'launch' | 'block' | 'miss' }
  | { kind: 'hit'; damage: number }
)>

// Read-only inputs shared by the collision step and short AI forecasts.
type Flight = Readonly<Pick<Shot, 'origin' | 'direction' | 'speedUnitsPerSec' | 'radius' | 'ageSec'>>

function positionAt(shot: Flight, elapsed: number): Point {
  const distance = (shot.ageSec + elapsed) * shot.speedUnitsPerSec
  return {
    x: shot.origin.x + shot.direction.x * distance,
    y: shot.origin.y + shot.direction.y * distance,
  }
}

// Solve |offset + relativeVelocity * t|² = radius² on one constant-speed leg.
// Times are seconds relative to the start of this step. Infinity means no contact.
function contact(
  shot: Flight, start: number, end: number, x: number, y: number, speedX: number, radius: number,
): number {
  const p = positionAt(shot, start)
  const dx = p.x - x
  const dy = p.y - y
  const vx = shot.direction.x * shot.speedUnitsPerSec - speedX
  const vy = shot.direction.y * shot.speedUnitsPerSec
  const combined = shot.radius + radius
  const gap = dx * dx + dy * dy - combined * combined
  if (gap <= 0) return start
  const approach = -(dx * vx + dy * vy)
  if (approach <= 0) return Infinity
  // Compute the discriminant from perpendicular distance to preserve grazes.
  const cross = dx * vy - dy * vx
  const limit = (vx * vx + vy * vy) * combined * combined
  const discriminant = limit - cross * cross
  if (discriminant < -Number.EPSILON * 8 * limit) return Infinity
  const time = start + gap / (approach + Math.sqrt(Math.max(0, discriminant)))
  // Accumulated age and leg duration can differ by a few ulps at exact expiry.
  const tolerance = 8 * Number.EPSILON * Math.max(1, shot.ageSec, end)
  return time <= end + tolerance ? Math.min(time, end) : Infinity
}

export function blockerContact(shot: Flight, body: DuelRules['blocker'], before: Duel['blocker'], end: number) {
  let { value: x, direction } = before
  let start = 0
  while (start <= end) {
    const limit = direction === 1 ? body.maxX : body.minX
    const velocity = direction * body.speedUnitsPerSec
    const turn = start + (limit - x) / velocity
    const time = contact(shot, start, Math.min(end, turn), x, body.y, velocity, body.radius)
    if (time !== Infinity || turn >= end) return time
    start = turn
    x = limit
    direction = direction === 1 ? -1 : 1
  }
  return Infinity
}

export function heroContact(shot: Flight, hero: Hero, from: Point, to: Point, end: number) {
  const velocity = Math.sign(to.x - from.x) * hero.speedUnitsPerSec
  if (!velocity) return contact(shot, 0, end, from.x, from.y, 0, hero.radius)
  const stop = (to.x - from.x) / velocity
  const time = contact(shot, 0, Math.min(stop, end), from.x, from.y, velocity, hero.radius)
  if (time !== Infinity || stop >= end) return time
  return contact(shot, stop, end, to.x, to.y, 0, hero.radius)
}

function exitDistance(start: number, direction: number, size: number) {
  if (direction === 0) return Infinity
  return ((direction > 0 ? size : 0) - start) / direction
}

export function remainingFlight(rules: DuelRules, shot: Readonly<Shot>) {
  const { origin, direction } = shot
  const distance = Math.min(shot.range,
    exitDistance(origin.x, direction.x, rules.width),
    exitDistance(origin.y, direction.y, rules.height))
  return Math.min(shot.lifetimeSec, distance / shot.speedUnitsPerSec) - shot.ageSec
}

export function advanceShots(
  rules: DuelRules, duel: Duel, previous: Pick<Duel, 'positions' | 'blocker'>, stepSec: number,
): ShotEvent[] {
  const events: ShotEvent[] = []
  if (!duel.shots.length) return events
  const remaining: Shot[] = []
  for (const shot of duel.shots) {
    const { owner, id } = shot
    const target = owner === 'A' ? 'B' : 'A'
    const left = remainingFlight(rules, shot)
    const end = Math.min(stepSec, left)
    const block = blockerContact(shot, rules.blocker, previous.blocker, end)
    const hit = heroContact(shot, rules.heroes[target], previous.positions[target], duel.positions[target], end)
    const first = Math.min(block, hit)
    if (first !== Infinity) {
      const point = positionAt(shot, first)
      if (block <= hit) {
        events.push({ kind: 'block', id, owner, point })
      } else {
        const damage = Math.min(duel.hp[target], shot.damage)
        duel.hp[target] -= damage
        events.push({ kind: 'hit', id, owner, point, damage })
      }
    } else if (left > stepSec) {
      shot.position = positionAt(shot, stepSec)
      shot.ageSec += stepSec
      remaining.push(shot)
    } else {
      events.push({ kind: 'miss', id, owner, point: positionAt(shot, end) })
    }
  }
  duel.shots = remaining
  return events
}
