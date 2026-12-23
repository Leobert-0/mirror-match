import { projectHeroX, type Movement, type Point, type Seat } from '../core/arena.ts'
import type { Action, Duel, DuelRules } from '../core/duel.ts'
import { blockerContact, heroContact, remainingFlight, type Shot } from '../core/projectiles.ts'

export interface OpponentSettings {
  readonly reactionSteps: number
  readonly restSteps: number
  readonly aimErrorUnits: number
  readonly dodgeHorizonSec: number
}

interface Observation {
  readonly step: number
  readonly active: boolean
  readonly ready: (slot: number) => boolean
  readonly origin: Point
  readonly direction: Point
  readonly rival: Point
  readonly blocker: Duel['blocker']
  readonly shots: readonly Readonly<Shot>[]
}

// Compare time to first hit along legal paths. Keep patrolling on ties and
// ignore shots that expire or meet the shield before reaching this bank.
function dodge(
  rules: DuelRules, seat: Seat, observation: Observation, patrol: Movement, horizon: number,
): Movement {
  if (!observation.shots.length || horizon === 0) return patrol
  const threats: Array<{ shot: Readonly<Shot>; end: number; block: number }> = []
  for (const shot of observation.shots) {
    if (shot.owner === seat) continue
    const end = Math.min(horizon, remainingFlight(rules, shot))
    if (end <= 0) continue
    const block = blockerContact(shot, rules.blocker, observation.blocker, end)
    threats.push({ shot, end, block })
  }

  if (!threats.length) return patrol
  const from = { x: observation.origin.x, y: rules.spawn[seat].y }
  function firstHit(endX: number) {
    const to = { x: endX, y: from.y }
    let first = Infinity
    for (const { shot, end, block } of threats) {
      const hit = heroContact(shot, rules.heroes[seat], from, to, end)
      if (hit < block) first = Math.min(first, hit)
    }
    return first
  }

  const endX = (move: Movement) => projectHeroX(rules, seat, from.x, move, horizon)
  let best = patrol
  let safest = firstHit(endX(patrol))
  for (const move of [-1, 1, 0] as const) {
    if (safest === Infinity) break
    if (move === patrol) continue
    const x = endX(move)
    if (move !== 0 && x === from.x) continue
    const hit = firstHit(x)
    if (hit > safest) {
      best = move
      safest = hit
    }
  }
  return best
}

export function createOpponent(rules: DuelRules, settings: OpponentSettings, seat: Seat) {
  const { reactionSteps, restSteps, aimErrorUnits, dodgeHorizonSec } = settings
  if (!Number.isSafeInteger(reactionSteps) || reactionSteps < 1 ||
      !Number.isSafeInteger(restSteps) || restSteps < 0 ||
      !Number.isFinite(aimErrorUnits) || aimErrorUnits < 0 ||
      !Number.isFinite(dodgeHorizonSec) || dodgeHorizonSec < 0) {
    throw new RangeError('Invalid opponent timing, dodge horizon or aim error')
  }

  const hero = rules.heroes[seat]
  const target = rules.heroes[seat === 'A' ? 'B' : 'A']
  const limit = rules.trackInset + hero.radius
  let heading: -1 | 1 = 1
  let movement: Movement = 1
  let nextDecision = 0
  let resumeStep = 0
  let firedOnPass = false

  return function decide(observation: Observation): Action {
    const { step, active, origin, direction, rival, blocker } = observation
    if (step < nextDecision) return { movement }
    nextDecision = step + reactionSteps

    if ((heading === 1 && origin.x >= rules.width - limit) ||
        (heading === -1 && origin.x <= limit)) {
      heading = heading === 1 ? -1 : 1
      resumeStep = step + restSteps
    }
    movement = step < resumeStep ? 0 : heading
    if (!active) return { movement }

    movement = dodge(rules, seat, observation, movement, dodgeHorizonSec)

    // Estimate flight along the observed guide. The next movement and sweep
    // step still determine actual release, so a shot can miss or be blocked.
    const dx = rival.x - origin.x
    const dy = rival.y - origin.y
    const error = Math.abs(dx * direction.y - dy * direction.x)
    const distance = dx * direction.x + dy * direction.y
    let aligned = false
    for (const [slot, id] of hero.skillIds.entries()) {
      const bolt = rules.abilities[id]!.projectile
      if (distance <= 0 || error > target.radius + bolt.radius + aimErrorUnits) continue
      aligned = true
      if (firedOnPass || !observation.ready(slot)) continue
      const arrival = distance / bolt.speedUnitsPerSec
      if (distance > bolt.range || arrival > bolt.lifetimeSec) continue
      const flight = { ...bolt, origin, direction, ageSec: 0 }
      if (blockerContact(flight, rules.blocker, blocker, arrival) !== Infinity) continue
      firedOnPass = true
      return { movement, slot }
    }
    if (!aligned) firedOnPass = false
    return { movement }
  }
}
