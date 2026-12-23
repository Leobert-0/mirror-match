import type { Movement, Point } from '../core/arena.ts'
import type { Action, DuelRules } from '../core/duel.ts'

export interface OpponentSettings {
  readonly reactionSteps: number
  readonly restSteps: number
  readonly aimErrorUnits: number
}

interface Observation {
  readonly step: number
  readonly active: boolean
  readonly origin: Point
  readonly direction: Point
  readonly rival: Point
  readonly blockerX: number
}

export function createOpponent(rules: DuelRules, settings: OpponentSettings) {
  const { reactionSteps, restSteps, aimErrorUnits } = settings
  if (!Number.isSafeInteger(reactionSteps) || reactionSteps < 1 ||
      !Number.isSafeInteger(restSteps) || restSteps < 0 ||
      !Number.isFinite(aimErrorUnits) || aimErrorUnits < 0) {
    throw new RangeError('Invalid opponent timing or aim error')
  }

  const limit = rules.trackInset + rules.radius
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
    const aligned = missBy(rival.x, rival.y) <= rules.radius + rules.bolt.radius + aimErrorUnits
    const covered = missBy(blockerX, rules.blocker.y) <= rules.blocker.radius + rules.bolt.radius
    if (!aligned) firedOnPass = false
    if (!aligned || covered || firedOnPass) return { movement }
    firedOnPass = true
    return { movement, fire: true }
  }
}
