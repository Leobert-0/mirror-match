import type { Movement, Point, Seat } from '../core/arena.ts'
import type { Action, DuelRules } from '../core/duel.ts'

export interface OpponentSettings {
  readonly reactionSteps: number
  readonly restSteps: number
  readonly aimErrorUnits: number
}

interface Observation {
  readonly step: number
  readonly active: boolean
  readonly ready: (slot: number) => boolean
  readonly origin: Point
  readonly direction: Point
  readonly rival: Point
  readonly blockerX: number
}

export function createOpponent(rules: DuelRules, settings: OpponentSettings, seat: Seat) {
  const { reactionSteps, restSteps, aimErrorUnits } = settings
  if (!Number.isSafeInteger(reactionSteps) || reactionSteps < 1 ||
      !Number.isSafeInteger(restSteps) || restSteps < 0 ||
      !Number.isFinite(aimErrorUnits) || aimErrorUnits < 0) {
    throw new RangeError('Invalid opponent timing or aim error')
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
    const { step, active, origin, direction, rival, blockerX } = observation
    if (step < nextDecision) return { movement }
    nextDecision = step + reactionSteps

    if ((heading === 1 && origin.x >= rules.width - limit) ||
        (heading === -1 && origin.x <= limit)) {
      heading = heading === 1 ? -1 : 1
      resumeStep = step + restSteps
    }
    movement = step < resumeStep ? 0 : heading
    if (!active) return { movement }

    // Both targets lie ahead on opposite tracks. Judge the current ray only.
    // The shield can still enter the crossing while the bolt is in flight.
    const missBy = (x: number, y: number) =>
      Math.abs((x - origin.x) * direction.y - (y - origin.y) * direction.x)
    const error = missBy(rival.x, rival.y)
    const cover = missBy(blockerX, rules.blocker.y)
    let aligned = false
    for (const [slot, id] of hero.skillIds.entries()) {
      const { radius } = rules.abilities[id]!.projectile
      if (error > target.radius + radius + aimErrorUnits) continue
      aligned = true
      if (firedOnPass || cover <= rules.blocker.radius + radius || !observation.ready(slot)) continue
      firedOnPass = true
      return { movement, slot }
    }
    if (!aligned) firedOnPass = false
    return { movement }
  }
}
