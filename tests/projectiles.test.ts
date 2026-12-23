import { deepEqual, equal, ok, throws } from 'node:assert/strict'
import { test } from 'node:test'
import type { Bolt } from '../src/core/projectiles.ts'
import { createClock } from '../src/client/fixed-clock.ts'
import { project, projectDirection } from '../src/client/projection.ts'
import { timing, trainingArena as rules } from '../src/content/training.ts'
import { createDuel, launchPose, stepDuel, type DuelRules } from '../src/core/duel.ts'

const dt = 1 / timing.stepsPerSec
const { abilities, sweep, blocker } = rules
const bolt = abilities.bolt.projectile
const straight: DuelRules = {
  ...rules, sweep: { ...sweep, startRad: -sweep.speedRadPerSec * dt },
}

function withBolt(patch: Partial<Bolt>) {
  const primary = { ...abilities.bolt, projectile: { ...bolt, ...patch } }
  return { ...straight, abilities: { ...abilities, bolt: primary } }
}

function launch(config: DuelRules = straight) {
  const duel = createDuel(config)
  const events = stepDuel(config, duel, 'A', 0, dt, 0)
  deepEqual(events, [{ kind: 'launch', id: 1, owner: 'A', point: { x: 640, y: 470 } }])
  return duel
}

test('T03/T05: movement and turn precede release, both views project the same straight flight', () => {
  for (const seat of ['A', 'B'] as const) {
    for (const step of [37, 119, 120, 121]) {
      const duel = createDuel(rules)
      stepDuel(rules, duel, seat, 1, step * dt, 0)
      const pose = launchPose(rules, duel, seat)
      const shot = duel.shots[0]!
      equal(shot.origin.x, 640 + 3 * step)
      deepEqual(shot.position, pose.origin)
      deepEqual(shot.direction, pose.direction)
      stepDuel(rules, duel, seat, -1, 0.1, 1)
      equal(duel.shots[1]!.id, 2)
      for (const viewer of ['A', 'B'] as const) {
        const from = project(pose.origin, viewer, rules.height)
        const to = project(shot.position, viewer, rules.height)
        const aim = projectDirection(pose.direction, viewer)
        ok(to.x > from.x && (viewer === seat ? to.y < from.y : to.y > from.y))
        ok(Math.abs(to.x - from.x - aim.x * 60) < 1e-9)
        ok(Math.abs(to.y - from.y - aim.y * 60) < 1e-9)
      }
    }
  }
})

test('T06: identical inputs preserve flight, event order and HP across frame schedules', () => {
  function run(frames: number[]) {
    const clock = createClock(timing.stepsPerSec, timing.maxStepsPerFrame)
    const config = {
      ...straight, abilities: { ...abilities, bolt: { ...abilities.bolt, cooldownSteps: 20 } },
    }
    const duel = createDuel(config)
    const log: unknown[] = []
    let step = 0
    for (const ms of frames) {
      clock.advance(ms, sec => {
        step++
        const events = stepDuel(config, duel, 'A', 0, sec, [1, 21, 115].includes(step) ? 0 : undefined)
        if (events.length) log.push([step, events])
      })
    }
    equal(step, 120)
    equal(duel.hp.B, 75)
    equal(duel.shots.length, 1)
    equal(duel.shots[0]!.id, 3)
    return { duel, log }
  }
  const expected = run(Array<number>(60).fill(1000 / 60))
  for (const hz of [15, 30, 144]) deepEqual(run(Array<number>(hz).fill(1000 / hz)), expected)
  deepEqual(run(Array<number[]>(10).fill([7, 42, 16, 35]).flat()), expected)
})

test('T07: one hit, clamped HP, no repeated contact or release after lethal damage', () => {
  for (const hp of [100, 10]) {
    const duel = launch()
    duel.hp.B = hp
    const events = stepDuel(straight, duel, 'A', 0, 0.45, hp === 10 ? 1 : undefined)
    deepEqual(events, [{ kind: 'hit', id: 1, owner: 'A', damage: Math.min(hp, bolt.damage), point: { x: 640, y: 229 } }])
    equal(duel.shots.length, 0)
    deepEqual(stepDuel(straight, duel, 'B', 0, 1, hp === 10 ? 0 : undefined), [])
    deepEqual(duel.hp, { A: 100, B: Math.max(0, hp - bolt.damage) })
  }
})

test('T07/T19: exit, range and lifetime report a single miss, exact last contact counts', () => {
  for (const patch of [{ range: 240.99 }, { lifetimeSec: 241 / 600 - 1e-6 }, { range: 241 }]) {
    const config = withBolt(patch)
    const duel = launch(config)
    const events = stepDuel(config, duel, 'A', 0, 1)
    const hit = patch.range === 241
    deepEqual(events.map(e => e.kind), [hit ? 'hit' : 'miss'])
    deepEqual(stepDuel(config, duel, 'A', 0, dt), [])
    equal(duel.hp.B, hit ? 75 : 100)
    equal(duel.shots.length, 0)
  }
  const duel = createDuel(rules)
  stepDuel(rules, duel, 'B', 1, 1, 0)
  deepEqual(stepDuel(rules, duel, 'A', 0, 0.6).map(e => e.kind), ['miss'])
  equal(duel.shots.length, 0)
  equal(duel.hp.A, 100)
})

test('T08: shield entering the path intercepts, shield leaving before arrival does not', () => {
  for (const startX of [525, 640]) {
    const config = { ...straight, blocker: { ...blocker, startX, speedUnitsPerSec: 600 } }
    const duel = launch(config)
    const events = stepDuel(config, duel, 'B', 0, 1)
    deepEqual(events.map(e => e.kind), [startX === 525 ? 'block' : 'hit'])
    equal(duel.hp.B, startX === 525 ? 100 : 75)
    equal(duel.shots.length, 0)
    deepEqual(stepDuel(config, duel, 'B', 0, 1), [])
  }
})

test('T19: full crossing, tangent and narrow miss against a hero', () => {
  for (const offset of [0, 53, 53.001]) {
    const duel = launch()
    duel.positions.B = { x: 640 + offset, y: 176 }
    const events = stepDuel(straight, duel, 'B', 0, 1)
    deepEqual(events.map(e => e.kind), offset <= 53 ? ['hit'] : ['miss'])
  }
  const moving = launch()
  moving.positions.B = { x: 464, y: 176 }
  equal(stepDuel(straight, moving, 'B', 1, 1)[0]?.kind, 'hit')
})

test('T19: a clamped hero stops at the edge before the bolt crosses', () => {
  const duel = createDuel(straight)
  duel.positions.A = { x: 1212, y: 544 }
  duel.positions.B = { x: 1100, y: 176 }
  stepDuel(straight, duel, 'A', 0, dt, 0)
  equal(stepDuel(straight, duel, 'B', 1, 1)[0]?.kind, 'hit')
})

test('T19: shield reverses into and out of contact between clear endpoints', () => {
  const config = { ...straight, blocker: { ...blocker, startX: 525, maxX: 640, speedUnitsPerSec: 600 } }
  const duel = launch(config)
  equal(stepDuel(config, duel, 'A', 0, 0.5)[0]?.kind, 'block')
  equal(duel.hp.B, 100)
})

test('T19: tangent on the last valid unit counts across multiple fixed steps', () => {
  for (const range of [293.999, 294]) {
    const config = withBolt({ range })
    const duel = launch(config)
    duel.positions.B = { x: 693, y: 176 }
    for (let i = 0; i < 60; i++) stepDuel(config, duel, 'B', 0, dt)
    equal(duel.hp.B, range === 294 ? 75 : 100)
    equal(duel.shots.length, 0)
  }
})

test('Opposing bolts pass through each other and damage only the opposite seat', () => {
  const duel = launch()
  stepDuel(straight, duel, 'B', 0, dt, 0)
  const events = stepDuel(straight, duel, 'B', 0, 0.5)
  deepEqual(events.map(e => [e.id, e.owner, e.kind]), [[1, 'A', 'hit'], [2, 'B', 'hit']])
  deepEqual(duel.hp, { A: 75, B: 75 })
  equal(duel.shots.length, 0)
})

test('T19: initial overlap ties favor cover, an earlier hero hit wins', () => {
  const config = { ...withBolt({ radius: 125 }), blocker: { ...blocker, startX: 640 } }
  const duel = launch(config)
  // Construct coincident bodies for a tie impossible on the normal tracks.
  duel.positions.B = { x: 640, y: 360 }
  equal(stepDuel(config, duel, 'A', 0, dt)[0]?.kind, 'block')
  const aligned = { ...straight, blocker: config.blocker }
  const earlier = launch(aligned)
  earlier.positions.B = { x: 640, y: 420 }
  equal(stepDuel(aligned, earlier, 'A', 0, 0.5)[0]?.kind, 'hit')
})

test('Invalid HP and bolt tuning fail on creation', () => {
  throws(() => createDuel({ ...rules, heroes: { ...rules.heroes, A: { ...rules.heroes.A, maxHp: 0 } } }), RangeError)
  for (const patch of [{ damage: -1 }, { radius: NaN }, { lifetimeSec: 0 },
    { speedUnitsPerSec: Infinity }, { range: 0 }]) {
    throws(() => createDuel(withBolt(patch)), RangeError)
  }
})
