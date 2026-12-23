import { deepEqual, equal, ok, throws } from 'node:assert/strict'
import { test } from 'node:test'
import { createOpponent } from '../src/ai/opponent.ts'
import { createTrainingMatch } from '../src/client/training-match.ts'
import { opponent, timing, trainingArena as arena } from '../src/content/training.ts'
import type { Seat } from '../src/core/arena.ts'
import { launchPose } from '../src/core/duel.ts'
import { localOutcome } from '../src/core/match.ts'
import type { ShotEvent } from '../src/core/projectiles.ts'

const start = timing.countdownSec * timing.stepsPerSec
const idle = { movement: 0 } as const

test('T14: sample the guide at decision intervals, wait for cover and press once per pass', () => {
  const decide = createOpponent(arena, opponent)
  const clear = {
    origin: { x: 640, y: 250 }, direction: { x: 0, y: 1 },
    rival: arena.spawn.A, blockerX: 360, active: true,
  }
  const interval = opponent.reactionSteps
  const patrol = { movement: 1 }
  deepEqual(decide({ ...clear, step: 0, active: false }), patrol)
  deepEqual(decide({ ...clear, step: interval, blockerX: 640 }), patrol)
  deepEqual(decide({ ...clear, step: 2 * interval - 1 }), patrol)
  deepEqual(decide({ ...clear, step: 2 * interval }), { ...patrol, fire: true })
  deepEqual(decide({ ...clear, step: 3 * interval }), patrol)
  deepEqual(decide({ ...clear, step: 4 * interval, direction: { x: 0.8, y: 0.6 } }), patrol)
  deepEqual(decide({ ...clear, step: 5 * interval }), { ...patrol, fire: true })
})

test('T14: adjustable timing error permits an imperfect shot without changing the guide', () => {
  const observation = {
    step: 0, active: true, blockerX: 300,
    origin: { x: 640, y: 250 }, direction: { x: 0, y: 1 }, rival: { x: 700, y: 544 },
  }
  const precise = createOpponent(arena, { ...opponent, aimErrorUnits: 0 })
  const before = structuredClone(observation)
  ok(!precise(observation).fire)
  ok(createOpponent(arena, opponent)(observation).fire)
  deepEqual(observation, before)
  for (const patch of [{ reactionSteps: 0 }, { restSteps: -1 }, { aimErrorUnits: NaN }]) {
    throws(() => createOpponent(arena, { ...opponent, ...patch }), RangeError)
  }
})

test('T09–T11: both controllers move while locked, a fresh player press works at activation', () => {
  const game = createTrainingMatch('A')
  const { match } = game
  for (let i = 0; i < start; i++) {
    deepEqual(game.advance({ movement: -1, fire: true }), [])
    if (i === 0) {
      equal(match.duel.positions.A.x, 637)
      equal(match.duel.positions.B.x, 643)
    }
  }
  equal(match.phase.kind, 'active')
  equal(match.duel.nextShotId, 1)
  equal(match.duel.blocker.value, 990)
  deepEqual(match.duel.hp, { A: 100, B: 100 })
  deepEqual(game.advance({ ...idle, fire: true }).map(e => e.owner), ['A'])
  equal(match.duel.blocker.value, 991.75)
})

test('T14: a shield entering the path consumes an AI bolt without damage', () => {
  const game = createTrainingMatch('A')
  const { duel } = game.match
  for (let i = 0; i < 15 * timing.stepsPerSec; i++) {
    const hp = duel.hp.A
    const events = game.advance({ movement: i < 23 ? 1 : 0 })
    const blocked = events.find(e => e.kind === 'block')
    if (!blocked) continue
    equal(blocked.owner, 'B')
    equal(duel.hp.A, hp)
    ok(!duel.shots.some(shot => shot.id === blocked.id))
    return
  }
  throw new Error('Expected an intercepted AI shot')
})

// Step-indexed Space presses for the current Q14 patrol, with no movement.
const winningPresses = [449, 789, 1059, 1751]

function play(viewer: Seat, presses: number[]) {
  const game = createTrainingMatch(viewer)
  const { match } = game
  const bot = viewer === 'A' ? 'B' : 'A'
  const events: Array<ShotEvent & { step: number }> = []
  const limit = arena.radius + arena.trackInset
  const endpoints = new Set<number>()
  while (match.phase.kind !== 'results' && match.step < 40 * timing.stepsPerSec) {
    const fired = presses.includes(match.step + 1)
    const shots = game.advance({ ...idle, fire: fired })
    const x = match.duel.positions[bot].x
    ok(x >= limit && x <= arena.width - limit)
    if (x === limit || x === arena.width - limit) endpoints.add(x)
    for (const event of shots) {
      events.push({ ...event, step: match.step })
      if (event.kind !== 'launch') continue
      const shot = match.duel.shots.find(s => s.id === event.id)!
      const pose = launchPose(arena, match.duel, event.owner)
      deepEqual(shot.origin, pose.origin)
      deepEqual(shot.direction, pose.direction)
      equal(shot.damage, arena.bolt.damage)
      equal(shot.speedUnitsPerSec, arena.bolt.speedUnitsPerSec)
    }
  }
  equal(endpoints.size, 2)
  const phase = match.phase
  ok(phase.kind === 'results')
  const winner = presses.length ? viewer : bot
  equal(phase.result.winner, winner)
  equal(events.filter(e => e.owner === winner && e.kind === 'hit').length, 4)
  const frozen = structuredClone(match.duel)
  deepEqual(game.advance({ movement: -1, fire: true }), [])
  equal(match.phase, phase)
  equal(localOutcome(phase.result, viewer), presses.length ? 'VICTORY' : 'DEFEAT')
  equal(localOutcome(phase.result, game.swapSeat()), presses.length ? 'DEFEAT' : 'VICTORY')
  deepEqual(match.duel, frozen)
  return events
}

test('T12–T14/T20: both seats lose idle, win with four legal presses and replay identically', () => {
  for (const viewer of ['A', 'B'] as const) {
    const first = play(viewer, [])
    play(viewer, winningPresses)
    deepEqual(play(viewer, []), first)
  }
})

test('Switching seats transfers the bot to the upper bank without moving either body', () => {
  const game = createTrainingMatch('A')
  game.advance(idle)
  const before = structuredClone(game.match.duel)
  equal(game.swapSeat(), 'B')
  deepEqual(game.match.duel, before)
  game.advance(idle)
  equal(game.match.duel.positions.A.x, 643)
  deepEqual(game.match.duel.positions.B, before.positions.B)
})
