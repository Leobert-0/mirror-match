import { deepEqual, equal, ok } from 'node:assert/strict'
import { test } from 'node:test'
import { createOpponent } from '../src/ai/opponent.ts'
import { createTrainingMatch } from '../src/client/training-match.ts'
import { opponent, timing, trainingArena as arena, trainingArenas } from '../src/content/training.ts'
import type { Seat } from '../src/core/arena.ts'
import { advanceDuel } from '../src/core/duel.ts'
import type { Shot } from '../src/core/projectiles.ts'

const dt = 1 / timing.stepsPerSec
const idle = { movement: 0 } as const
const clear = {
  active: true, step: 0, ready: () => true, shots: [],
  origin: { x: 640, y: 250 }, direction: { x: 0, y: 1 }, rival: arena.spawn.A,
  blocker: { value: 300, direction: 1 as const },
}

test('T14: wait for incoming cover, then fire through the opening as the shield leaves', () => {
  const decide = createOpponent(arena, opponent, 'B')
  const incoming = { value: 580, direction: 1 as const }
  const leaving = { value: 670, direction: 1 as const }
  // Both projectiles would meet cover despite a clear line at this instant.
  equal(decide({ ...clear, blocker: incoming }).slot, undefined)
  equal(decide({ ...clear, blocker: leaving, step: opponent.reactionSteps - 1 }).slot, undefined)
  equal(decide({ ...clear, blocker: leaving, step: opponent.reactionSteps }).slot, 0)
  equal(decide({ ...clear, step: 2 * opponent.reactionSteps }).slot, undefined)
})

test('T14/T18: forecast accounts for projectile speed and an intervening shield reversal', () => {
  // A fast dart crosses before the shield arrives. A bolt would be blocked.
  const approaching = { value: 560, direction: 1 as const }
  equal(createOpponent(arena, opponent, 'B')({ ...clear, blocker: approaching }).slot, 1)
  const departing = { value: 695, direction: 1 as const }
  const aim = { ...clear, blocker: departing, ready: (slot: number) => slot === 0 }
  equal(createOpponent(arena, opponent, 'B')(aim).slot, 0)
  const short = { ...arena, blocker: { ...arena.blocker, maxX: 701 } }
  equal(createOpponent(short, opponent, 'B')(aim).slot, undefined)
})

test('T14: a visible bolt breaks patrol for one decision on either seat and avoids a real hit', () => {
  for (const viewer of ['A', 'B'] as const) {
    const game = createTrainingMatch(viewer)
    const { duel } = game.match
    const bot = viewer === 'A' ? 'B' : 'A'
    for (let i = 1; i <= 858; i++) game.advance(i === 789 ? { movement: 0, slot: 0 } : idle)
    equal(duel.positions[bot].x, 332)
    equal(duel.shots[0]?.owner, viewer)
    const patrol = structuredClone(duel)
    for (let i = 0; i < opponent.reactionSteps; i++) {
      advanceDuel(arena, patrol, { [bot]: { movement: 1 } }, dt, true)
      game.advance(idle)
    }
    equal(patrol.hp[bot], 75)
    equal(duel.positions[bot].x, 266)
    game.advance(idle)
    equal(duel.positions[bot].x, 269)
    while (duel.step < 950) game.advance(idle)
    equal(duel.hp[bot], 100)
    equal(duel.shots.length, 0)
  }
})

function incoming(x: number, y: number, owner: Seat = 'A'): Shot {
  const origin = { x, y }
  return {
    ...arena.abilities.bolt.projectile, origin, position: origin, ageSec: 0,
    direction: { x: 0, y: owner === 'A' ? -1 : 1 }, id: 1, owner, skillId: 'bolt',
  }
}

test('T14: dodge inward at both limits even during a planned rest', () => {
  const decide = createOpponent(arena, opponent, 'B')
  for (const [step, x, direction] of [[0, 1212, -1], [22, 68, 1]] as const) {
    const atEdge = { ...clear, step, origin: { x, y: clear.origin.y }, shots: [incoming(x, 286)] }
    equal(decide(atEdge).movement, direction)
    equal(decide({ ...atEdge, shots: [], step: step + 1 }).movement, direction)
  }
})

test('T14: ignore friendly, expiring, distant and shielded shots and respect the observation interval', () => {
  const shot = incoming(680, 286)
  const decide = createOpponent(arena, opponent, 'B')
  const safe = [incoming(680, 410), { ...shot, owner: 'B' as const },
    { ...shot, lifetimeSec: 0.01 }, { ...shot, range: 20 }]
  equal(decide({ ...clear, shots: safe }).movement, 1)
  const danger = { ...clear, shots: [shot] }
  equal(decide({ ...danger, step: 1 }).movement, 1)
  equal(decide({ ...danger, step: opponent.reactionSteps }).movement, -1)
  equal(createOpponent(arena, { ...opponent, dodgeHorizonSec: 0 }, 'B')(danger).movement, 1)
  const long = { ...opponent, dodgeHorizonSec: 0.5 }
  const crossing = { ...clear, shots: [incoming(780, 410)] }
  equal(createOpponent(arena, long, 'B')(crossing).movement, -1)
  equal(createOpponent(arena, long, 'B')({
    ...crossing, blocker: { value: 760, direction: 1 },
  }).movement, 1)
})

test('T14: stop between two threats regardless of shot order', () => {
  const shots = [incoming(576, 286), { ...incoming(704, 286), id: 2 }]
  for (const order of [shots, [...shots].reverse()]) {
    const decide = createOpponent(arena, opponent, 'B')
    equal(decide({ ...clear, shots: order }).movement, 0)
  }
})

test('T09/T18: fast center reverses on both limits, survives activation and resets on replay', () => {
  const rules = trainingArenas.fast
  const game = createTrainingMatch('A', rules)
  const { match } = game
  const start = match.duel.blocker
  deepEqual(start, { value: 880, direction: -1 })
  for (let i = 1; i <= 528; i++) {
    game.advance(idle)
    const body = match.duel.blocker
    ok(body.value >= 280 && body.value <= 1000)
    if (i === 240) deepEqual(body, { value: 280, direction: 1 })
    if (i === 360) {
      equal(match.phase.kind, 'active')
      deepEqual(body, { value: 580, direction: 1 })
      game.swapSeat()
    }
    if (i === 528) deepEqual(body, { value: 1000, direction: -1 })
  }
  deepEqual(createTrainingMatch('B', rules).match.duel.blocker, start)
})
