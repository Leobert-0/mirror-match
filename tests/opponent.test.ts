import { deepEqual, equal, ok, throws } from 'node:assert/strict'
import { test } from 'node:test'
import { createOpponent } from '../src/ai/opponent.ts'
import { createTrainingMatch } from '../src/client/training-match.ts'
import { opponent, timing, trainingArena as arena, trainingArenas } from '../src/content/training.ts'
import type { Seat } from '../src/core/arena.ts'
import { advanceDuel, createDuel, launchPose, type DuelRules } from '../src/core/duel.ts'
import { localOutcome } from '../src/core/match.ts'
import type { ShotEvent } from '../src/core/projectiles.ts'

const start = timing.countdownSec * timing.stepsPerSec
const idle = { movement: 0 } as const

test('T14: sample the guide at decision intervals, wait for cover and press once per pass', () => {
  const decide = createOpponent(arena, opponent, 'B')
  const clear = {
    origin: { x: 640, y: 250 }, direction: { x: 0, y: 1 },
    rival: arena.spawn.A, blocker: { value: 360, direction: 1 as const },
    shots: [], active: true, ready: () => true,
  }
  const interval = opponent.reactionSteps
  const patrol = { movement: 1 }
  deepEqual(decide({ ...clear, step: 0, active: false }), patrol)
  deepEqual(decide({ ...clear, step: interval, blocker: { value: 640, direction: 1 } }), patrol)
  deepEqual(decide({ ...clear, step: 2 * interval - 1 }), patrol)
  deepEqual(decide({ ...clear, step: 2 * interval }), { ...patrol, slot: 0 })
  deepEqual(decide({ ...clear, step: 3 * interval }), patrol)
  deepEqual(decide({ ...clear, step: 4 * interval, direction: { x: 0.8, y: 0.6 } }), patrol)
  deepEqual(decide({ ...clear, step: 5 * interval }), { ...patrol, slot: 0 })
})

test('T14: adjustable timing error permits an imperfect shot without changing the guide', () => {
  const observation = {
    step: 0, active: true, ready: () => true, blocker: { value: 300, direction: 1 as const }, shots: [],
    origin: { x: 640, y: 250 }, direction: { x: 0, y: 1 }, rival: { x: 700, y: 544 },
  }
  const precise = createOpponent(arena, { ...opponent, aimErrorUnits: 0 }, 'B')
  const before = { ...structuredClone({ ...observation, ready: undefined }), ready: observation.ready }
  equal(precise(observation).slot, undefined)
  equal(createOpponent(arena, opponent, 'B')(observation).slot, 0)
  deepEqual(observation, before)
  for (const patch of [{ reactionSteps: 0 }, { restSteps: -1 }, { aimErrorUnits: NaN },
    { dodgeHorizonSec: -1 }, { dodgeHorizonSec: Infinity }]) {
    throws(() => createOpponent(arena, { ...opponent, ...patch }, 'B'), RangeError)
  }
})

test('T09–T11: both controllers move while locked, a fresh player press works at activation', () => {
  const game = createTrainingMatch('A')
  const { match } = game
  for (let i = 0; i < start; i++) {
    deepEqual(game.advance({ movement: -1, slot: 0 }), [])
    if (i === 0) {
      equal(match.duel.positions.A.x, 637)
      equal(match.duel.positions.B.x, 643)
    }
  }
  equal(match.phase.kind, 'active')
  equal(match.duel.nextShotId, 1)
  equal(match.duel.blocker.value, 990)
  deepEqual(match.duel.hp, { A: 100, B: 100 })
  deepEqual(game.advance({ ...idle, slot: 0 }).map(e => e.owner), ['A'])
  equal(match.duel.blocker.value, 991.75)
})

test('T14: the release step can still move an AI shot into cover after a clear forecast', () => {
  const rules = { ...arena, blocker: { ...arena.blocker, startX: 730, direction: -1 as const } }
  const duel = createDuel(rules)
  const decide = createOpponent(rules, opponent, 'B')
  const action = decide({
    step: 0, active: true, ready: () => true, ...launchPose(rules, duel, 'B'),
    rival: duel.positions.A, blocker: duel.blocker, shots: duel.shots,
  })
  deepEqual(action, { movement: 1, slot: 0 })
  equal(advanceDuel(rules, duel, { B: action }, 1 / timing.stepsPerSec, true)[0]?.kind, 'launch')
  equal(advanceDuel(rules, duel, {}, 1, true)[0]?.kind, 'block')
  equal(duel.hp.A, 100)
  equal(duel.shots.length, 0)
})

function play(viewer: Seat, presses: number[], rules: DuelRules) {
  const game = createTrainingMatch(viewer, rules)
  const { match } = game
  const bot = viewer === 'A' ? 'B' : 'A'
  const events: Array<ShotEvent & { step: number }> = []
  const limit = rules.heroes[bot].radius + rules.trackInset
  const botSkills = new Set<string>()
  const lastLaunch = new Map<string, number>()
  const endpoints = new Set<number>()
  while (match.phase.kind !== 'results' && match.step < 40 * timing.stepsPerSec) {
    const fired = presses.includes(match.step + 1)
    const shots = game.advance({ ...idle, slot: fired ? 0 : undefined })
    const x = match.duel.positions[bot].x
    ok(x >= limit && x <= rules.width - limit)
    if (x === limit || x === rules.width - limit) endpoints.add(x)
    for (const event of shots) {
      events.push({ ...event, step: match.step })
      if (event.kind !== 'launch') continue
      const shot = match.duel.shots.find(s => s.id === event.id)!
      const pose = launchPose(rules, match.duel, event.owner)
      deepEqual(shot.origin, pose.origin)
      deepEqual(shot.direction, pose.direction)
      const ability = rules.abilities[shot.skillId]!
      const bolt = ability.projectile
      if (shot.owner === bot) {
        botSkills.add(shot.skillId)
        const previous = lastLaunch.get(shot.skillId)
        if (previous !== undefined) ok(match.step - previous >= ability.cooldownSteps)
        lastLaunch.set(shot.skillId, match.step)
      }
      equal(shot.damage, bolt.damage)
      equal(shot.speedUnitsPerSec, bolt.speedUnitsPerSec)
    }
  }
  equal(endpoints.size, 2)
  deepEqual(botSkills, new Set(rules.heroes[bot].skillIds))
  const phase = match.phase
  ok(phase.kind === 'results')
  const winner = presses.length ? viewer : bot
  equal(phase.result.winner, winner)
  equal(events.filter(e => e.owner === winner && e.kind === 'hit').length, 4)
  const frozen = structuredClone(match.duel)
  deepEqual(game.advance({ movement: -1, slot: 0 }), [])
  equal(match.phase, phase)
  equal(localOutcome(phase.result, viewer), presses.length ? 'VICTORY' : 'DEFEAT')
  equal(localOutcome(phase.result, game.swapSeat()), presses.length ? 'DEFEAT' : 'VICTORY')
  deepEqual(match.duel, frozen)
  return events
}

test('T12–T14/T20: both seats lose idle, win with four legal presses and replay identically', () => {
  for (const route of ['full', 'fast'] as const) {
    const rules = trainingArenas[route]
    const presses = route === 'full' ? [449, 1061, 1753, 1885] : [449, 1057, 1421, 1753]
    for (const viewer of ['A', 'B'] as const) {
      const first = play(viewer, [], rules)
      play(viewer, presses, rules)
      deepEqual(play(viewer, [], rules), first)
    }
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
