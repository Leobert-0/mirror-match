import { skillState } from './abilities.ts'
import type { Seat } from './arena.ts'
import { advanceDuel, canFire, createDuel, type Actions, type DuelRules } from './duel.ts'
import type { ShotEvent } from './projectiles.ts'

type Timing = Readonly<{ stepsPerSec: number; countdownSec: number; endingSec: number }>
type Result = Readonly<{ winner: Seat | null; step: number }>
type Phase =
  | { kind: 'countdown' | 'active' }
  | { kind: 'ending' | 'results'; result: Result }

// Preparation and asset loading take no game time. Start a fresh match only
// when the controller has verified that the arena is ready.
export function createMatch(rules: DuelRules, timing: Timing) {
  const { stepsPerSec, countdownSec, endingSec } = timing
  const startStep = countdownSec * stepsPerSec
  const endingSteps = endingSec * stepsPerSec
  if (![stepsPerSec, startStep, endingSteps].every(n => Number.isSafeInteger(n) && n > 0)) {
    throw new RangeError('Match timing requires positive whole steps')
  }
  const duel = createDuel(rules)
  let elapsedEnding = 0
  let phase: Phase = { kind: 'countdown' }

  function advance(actions: Actions): ShotEvent[] {
    if (phase.kind === 'results') return []
    if (phase.kind === 'ending') {
      if (++elapsedEnding >= endingSteps) phase = { kind: 'results', result: phase.result }
      return []
    }

    // An edge captured during the final countdown interval is still locked.
    const events = advanceDuel(rules, duel, actions, 1 / stepsPerSec, phase.kind === 'active')
    if (duel.step === startStep) phase = { kind: 'active' }
    if (!canFire(duel)) {
      // Batch the entire exchange before deciding whether either seat survived.
      const winner = duel.hp.A > 0 ? 'A' : duel.hp.B > 0 ? 'B' : null
      phase = { kind: 'ending', result: Object.freeze({ winner, step: duel.step }) }
    }
    return events
  }

  return {
    duel, advance,
    skillState(seat: Seat, slot: number) {
      return skillState(duel.readySteps[seat], slot, duel.step, phase.kind === 'active')
    },
    get step() { return duel.step + elapsedEnding },
    get phase(): Readonly<Phase> { return phase },
    get countdown() { return Math.max(0, Math.ceil((startStep - duel.step) / stepsPerSec)) },
    get starting() { return phase.kind === 'active' && duel.step < startStep + stepsPerSec },
  }
}

export type Match = ReturnType<typeof createMatch>
export type MatchView = Omit<Match, 'advance'>

export function localOutcome(result: Result, viewer: Seat) {
  if (result.winner === null) return 'DRAW'
  return result.winner === viewer ? 'VICTORY' : 'DEFEAT'
}
