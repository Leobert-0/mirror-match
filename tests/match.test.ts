import { deepEqual, equal, ok, throws } from 'node:assert/strict'
import { test } from 'node:test'
import { timing, trainingArena as rules } from '../src/content/training.ts'
import { createClock } from '../src/client/fixed-clock.ts'
import { createDuel, stepDuel } from '../src/core/duel.ts'
import { createMatch, localOutcome, type Match } from '../src/core/match.ts'

const count = timing.countdownSec * timing.stepsPerSec
const end = timing.endingSec * timing.stepsPerSec

test('T09–T11: move both heroes and keep sweep and shield continuous through the last locked step', () => {
  const match = createMatch(rules, timing)
  const reference = createDuel(rules)
  for (let i = 0; i < count; i++) {
    equal(match.phase.kind, 'countdown')
    equal(match.countdown, Math.ceil((count - i) / timing.stepsPerSec))
    const movement = i < count / 2 ? 1 : -1
    deepEqual(match.advance({
      A: { movement, slot: 0 }, B: { movement: movement === 1 ? -1 : 1, slot: 0 },
    }), [])
    stepDuel(rules, reference, 'A', movement, 1 / timing.stepsPerSec)
    deepEqual(match.duel.positions.A, reference.positions.A)
    equal(match.duel.positions.B.x, 1280 - reference.positions.A.x)
    deepEqual(match.duel.sweeps, reference.sweeps)
    deepEqual(match.duel.blocker, reference.blocker)
  }
  equal(match.phase.kind, 'active')
  equal(match.countdown, 0)
  equal(match.duel.nextShotId, 1)
  deepEqual(match.duel.hp, { A: 100, B: 100 })
  const events = match.advance({ B: { movement: 1, slot: 0 } })
  deepEqual(events.map(e => [e.kind, e.owner]), [['launch', 'B']])
  equal(match.duel.positions.B.x, 643)
  equal(match.duel.blocker.value, reference.blocker.value + rules.blocker.speedUnitsPerSec / timing.stepsPerSec)
})

test('T10: no pending launch crosses activation under different frame schedules', () => {
  for (const hz of [15, 60, 144]) {
    const match = createMatch(rules, timing)
    const clock = createClock(timing.stepsPerSec, timing.maxStepsPerFrame)
    for (let i = 0; i < hz * 4; i++) {
      clock.advance(1000 / hz, () => {
        match.advance({ A: { movement: 1, slot: match.step < count ? 0 : undefined } })
      })
    }
    equal(match.step, 480)
    equal(match.phase.kind, 'active')
    equal(match.duel.nextShotId, 1)
    equal(match.duel.positions.A.x, 1212)
    equal(match.duel.blocker.value, rules.blocker.maxX)
  }
})

// Align both seats on the first unlocked release and keep the shield clear.
const exchange = {
  ...rules,
  heroes: {
    A: { ...rules.heroes.A, maxHp: rules.abilities.bolt.projectile.damage },
    B: { ...rules.heroes.B, maxHp: rules.abilities.bolt.projectile.damage },
  },
  sweep: { ...rules.sweep, speedRadPerSec: 0.25, startRad: -0.25 * (count + 1) / timing.stepsPerSec },
  blocker: { ...rules.blocker, speedUnitsPerSec: 10 },
}

function ready() {
  const match = createMatch(exchange, timing)
  for (let i = 0; i < count; i++) match.advance({})
  return match
}

function finish(match: Match) {
  for (let i = 0; i < 60 && match.phase.kind === 'active'; i++) match.advance({})
  const phase = match.phase
  ok(phase.kind === 'ending')
  const frozen = structuredClone(match.duel)
  const late = { movement: 1, slot: 0 } as const
  for (let i = 0; i < end; i++) {
    equal(match.phase.kind, 'ending')
    deepEqual(match.advance({ A: late, B: late }), [])
  }
  const final = match.phase
  ok(final.kind === 'results')
  equal(final.result, phase.result)
  deepEqual(match.advance({ A: late, B: late }), [])
  equal(match.step, phase.result.step + end)
  deepEqual(match.duel, frozen)
  equal(match.duel.shots.length, 0)
  return final.result
}

test('T12/T13: a lethal hit cancels the later bolt and seals one result for both seats', () => {
  for (const winner of ['A', 'B'] as const) {
    const loser = winner === 'A' ? 'B' : 'A'
    const match = ready()
    match.advance({ [winner]: { movement: 0, slot: 0 } })
    match.advance({ [loser]: { movement: 0, slot: 0 } })
    equal(match.duel.shots.length, 2)
    const result = finish(match)
    equal(result.winner, winner)
    equal(match.duel.hp[loser], 0)
    equal(match.duel.hp[winner], exchange.heroes[winner].maxHp)
    equal(localOutcome(result, winner), 'VICTORY')
    equal(localOutcome(result, loser), 'DEFEAT')
  }
})

test('T20: simultaneous lethal hits draw in either order and replay starts clean', () => {
  for (const reverse of [false, true]) {
    const match = ready()
    const press = { movement: 0, slot: 0 } as const
    match.advance({ A: press, B: press })
    if (reverse) match.duel.shots.reverse()
    const result = finish(match)
    equal(result.winner, null)
    deepEqual(match.duel.hp, { A: 0, B: 0 })
    equal(localOutcome(result, 'A'), 'DRAW')
    equal(localOutcome(result, 'B'), 'DRAW')
    const replay = createMatch(exchange, timing)
    deepEqual(replay.duel, createDuel(exchange))
    equal(replay.step, 0)
    deepEqual(replay.phase, { kind: 'countdown' })
    deepEqual(replay.advance({}), [])
  }
})

test('Invalid match durations cannot start a countdown', () => {
  for (const patch of [{ countdownSec: 0 }, { endingSec: NaN }, { stepsPerSec: 1.1 }]) {
    throws(() => createMatch(rules, { ...timing, ...patch }), RangeError)
  }
})
