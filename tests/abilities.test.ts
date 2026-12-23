import { deepEqual, equal, ok, throws } from 'node:assert/strict'
import { test } from 'node:test'
import { createOpponent } from '../src/ai/opponent.ts'
import { createTrainingMatch } from '../src/client/training-match.ts'
import { abilities, knight, mage, opponent, timing, trainingArena } from '../src/content/training.ts'
import type { Hero } from '../src/core/abilities.ts'
import { createDuel, launchPose, stepDuel, type DuelRules } from '../src/core/duel.ts'
import { createMatch } from '../src/core/match.ts'

const start = timing.countdownSec * timing.stepsPerSec
const press = (slot: number) => ({ movement: 0, slot } as const)

function active(rules: DuelRules = trainingArena) {
  const match = createMatch(rules, timing)
  for (let i = 0; i < start; i++) match.advance({ A: press(0), B: press(1) })
  equal(match.phase.kind, 'active')
  return match
}

test('T15: invalid slots and countdown presses cost nothing, each seat and slot recovers independently', () => {
  const match = active()
  const { duel } = match
  for (const slot of [-1, 0.5, NaN, Infinity, 2]) {
    equal(match.skillState('A', slot).kind, 'invalid')
    deepEqual(match.advance({ A: press(slot), B: press(slot) }), [])
  }
  deepEqual(duel.readySteps, { A: [0, 0], B: [0, 0] })
  equal(duel.nextShotId, 1)
  const first = match.step
  equal(match.advance({ A: press(0), B: press(1) }).length, 2)
  equal(match.advance({ A: press(1), B: press(0) }).length, 2)
  deepEqual(duel.shots.map(s => s.skillId), ['bolt', 'dart', 'hammer', 'bolt'])
  deepEqual(duel.readySteps, { A: [first + 120, first + 361], B: [first + 121, first + 240] })
  const deadlines = structuredClone(duel.readySteps)
  const duplicate = { A: press(0), B: press(0) }
  while (match.step < first + 120) {
    deepEqual(match.skillState('A', 0), { kind: 'cooldown', remainingSteps: first + 120 - match.step })
    ok(!match.advance(duplicate).some(e => e.kind === 'launch'))
  }
  deepEqual(duel.readySteps, deadlines)
  equal(match.skillState('A', 0).kind, 'ready')
  deepEqual(match.skillState('B', 0), { kind: 'cooldown', remainingSteps: 1 })
  equal(match.advance(duplicate)[0]?.owner, 'A')
  equal(match.advance(duplicate)[0]?.owner, 'B')
  equal(duel.nextShotId, 7)
  equal(match.skillState('A', 1).kind, 'cooldown')
  equal(match.skillState('B', 1).kind, 'cooldown')
})

test('T15: AI uses a ready fallback once and waits through the last unavailable observation', () => {
  const match = active()
  const decide = createOpponent(trainingArena, { ...opponent, reactionSteps: 1 }, 'B')
  const aim = {
    active: true, origin: { x: 640, y: 250 }, rival: trainingArena.spawn.A, blocker: { value: 200, direction: 1 as const }, shots: [],
    ready: (slot: number) => match.skillState('B', slot).kind === 'ready',
  }
  function observe(aligned: boolean) {
    const direction = aligned ? { x: 0, y: 1 } : { x: 0.8, y: 0.6 }
    const action = decide({ ...aim, step: match.step, direction })
    const events = match.advance({ B: action })
    equal(events.filter(e => e.kind === 'launch').length, action.slot === undefined ? 0 : 1)
    return action.slot
  }
  equal(observe(true), 0)
  equal(observe(true), undefined)
  equal(observe(false), undefined)
  equal(observe(true), 1)
  equal(observe(false), undefined)
  while (match.step < start + 120) equal(observe(true), undefined)
  equal(observe(true), 0)
  equal(observe(true), undefined)
  equal(match.duel.nextShotId, 4)
})

test('T15/T20: swapping control preserves both cooldowns and replay clears them', () => {
  const game = createTrainingMatch('A')
  while (game.match.step < start) game.advance({ movement: 0 })
  game.advance(press(1))
  game.swapSeat()
  game.advance(press(1))
  game.swapSeat()
  deepEqual(game.match.duel.readySteps, { A: [0, start + 360], B: [0, start + 241] })
  equal(game.advance(press(1)).length, 0)
  deepEqual(createTrainingMatch('A').match.duel.readySteps, { A: [0, 0], B: [0, 0] })
})

test('Custom stats, map spawn and reordered skills drive movement, launch, contact and HP', () => {
  const custom: DuelRules = {
    ...trainingArena,
    mapId: 'practice', spawn: { A: { x: 550, y: 544 }, B: { x: 600, y: 176 } },
    heroes: {
      A: { ...mage, speedUnitsPerSec: 240, skillIds: ['dart', 'bolt'] },
      B: { ...knight, radius: 48, maxHp: 80 },
    },
    sweep: { ...trainingArena.sweep, startRad: -trainingArena.sweep.speedRadPerSec / 120 },
    abilities: { ...abilities, dart: {
      ...abilities.dart, projectile: { ...abilities.dart.projectile, damage: 33 },
    } },
  }
  const duel = createDuel(custom)
  stepDuel(custom, duel, 'A', 1, 1 / 120, 0)
  const shot = duel.shots[0]!
  equal(shot.origin.x, 552)
  deepEqual(shot.direction, launchPose(custom, duel, 'A').direction)
  equal(shot.skillId, 'dart')
  equal(shot.damage, 33)
  equal(stepDuel(custom, duel, 'A', 0, 0.4)[0]?.kind, 'hit')
  equal(duel.hp.B, 47)
  stepDuel(custom, duel, 'B', -1, 2)
  equal(duel.positions.B.x, 74)
})

test('T07/T08: each special uses its own damage and radius and can be intercepted', () => {
  for (const seat of ['A', 'B'] as const) {
    for (const covered of [false, true]) {
      const rules = {
        ...trainingArena,
        sweep: { ...trainingArena.sweep, startRad: -trainingArena.sweep.speedRadPerSec / 120 },
        blocker: { ...trainingArena.blocker, startX: covered ? 640 : 200, speedUnitsPerSec: 5 },
      }
      const duel = createDuel(rules)
      stepDuel(rules, duel, seat, 0, 1 / 120, 1)
      const ability = seat === 'A' ? abilities.hammer : abilities.dart
      equal(duel.shots[0]?.radius, ability.projectile.radius)
      equal(stepDuel(rules, duel, seat, 0, 1)[0]?.kind, covered ? 'block' : 'hit')
      equal(duel.hp[seat === 'A' ? 'B' : 'A'], covered ? 100 : 100 - ability.projectile.damage)
      equal(duel.shots.length, 0)
    }
  }
})

test('Reject invalid map, hero, missing or duplicate skill IDs and unusable ability data before countdown', () => {
  const rules = trainingArena
  throws(() => createMatch({ ...rules, mapId: '' }, timing), RangeError)
  const invalidHeroes: Partial<Hero>[] = [
    { id: '' }, { skillIds: [] }, { skillIds: ['bolt', 'bolt'] }, { skillIds: ['unknown'] },
    { skillIds: ['constructor'] }, { radius: 120 }, { speedUnitsPerSec: 0 }, { maxHp: 1.5 },
  ]
  for (const patch of invalidHeroes) {
    const heroes = { A: knight, B: { ...mage, ...patch } }
    throws(() => createMatch({ ...rules, heroes }, timing), RangeError)
  }
  for (const cooldownSteps of [0, -1, NaN, Infinity, 1.2]) {
    const dart = { ...abilities.dart, cooldownSteps }
    throws(() => createMatch({ ...rules, abilities: { ...abilities, dart } }, timing), RangeError)
  }
  throws(() => createMatch({ ...rules, abilities: { ...abilities, '': abilities.bolt } }, timing), RangeError)
})
