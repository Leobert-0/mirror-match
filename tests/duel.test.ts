import { deepEqual, equal, ok, throws } from 'node:assert/strict'
import { test } from 'node:test'
import { createClock } from '../src/client/fixed-clock.ts'
import { project, projectDirection } from '../src/client/projection.ts'
import { timing, trainingArena as rules } from '../src/content/training.ts'
import { createDuel, launchPose, stepDuel, type DuelRules } from '../src/core/duel.ts'

const dt = 1 / timing.stepsPerSec
const { sweep, blocker } = rules

function near(actual: number, expected: number) {
  ok(Math.abs(actual - expected) < 1e-9, `expected ${expected}, got ${actual}`)
}

test('T04: both heroes sweep at constant speed through exact turns while moving and switching', () => {
  const duel = createDuel(rules)
  const idle = createDuel(rules)
  for (let step = 1; step <= 480; step++) {
    const before = duel.sweeps.A.value
    stepDuel(rules, duel, step <= 180 ? 'A' : 'B', step < 240 ? 1 : -1, dt)
    stepDuel(rules, idle, 'A', 0, dt)
    deepEqual(duel.sweeps, idle.sweeps)
    deepEqual(duel.blocker, idle.blocker)
    near(Math.abs(duel.sweeps.A.value - before), sweep.speedRadPerSec * dt)
    for (const aim of Object.values(duel.sweeps)) {
      if (step === 120) deepEqual(aim, { value: sweep.maxRad, direction: -1 })
      if (step === 360) deepEqual(aim, { value: sweep.minRad, direction: 1 })
      if (step === 480) near(aim.value, 0)
    }
  }
})

test('T04: the launch anchor follows the hero and both local views point across the river', () => {
  for (const seat of ['A', 'B'] as const) {
    const duel = createDuel(rules)
    const initial = launchPose(rules, duel, seat)
    near(initial.direction.x, 0)
    near(initial.direction.y, seat === 'A' ? -1 : 1)
    stepDuel(rules, duel, seat, 1, 0.5)
    const { origin, direction } = launchPose(rules, duel, seat)
    equal(origin.x, initial.origin.x + rules.heroes[seat].speedUnitsPerSec * 0.5)
    equal(origin.y, initial.origin.y)
    const local = project(origin, seat, rules.height)
    const aim = projectDirection(direction, seat)
    equal(local.y, rules.spawn.A.y - sweep.launchOffset)
    near(aim.x, Math.sin(sweep.speedRadPerSec * 0.5))
    near(aim.y, -Math.cos(sweep.speedRadPerSec * 0.5))
    near(Math.hypot(direction.x, direction.y), 1)
    const other = projectDirection(direction, seat === 'A' ? 'B' : 'A')
    near(other.x, aim.x)
    near(other.y, -aim.y)
  }
})

test('T04: the sweep can reach the diagonally opposite track endpoint', () => {
  const horizontal = rules.width - 2 * (rules.trackInset + rules.heroes.A.radius)
  const vertical = rules.spawn.A.y - rules.spawn.B.y - sweep.launchOffset
  const angle = Math.atan2(horizontal, vertical)
  ok(sweep.minRad <= -angle && angle <= sweep.maxRad)
})

test('T04/T18: preserve overshoot, including multiple turns and non-centered bounds', () => {
  const fixture: DuelRules = {
    ...rules,
    sweep: { ...sweep, minRad: -0.5, maxRad: 1, startRad: 0.875, speedRadPerSec: 0.375 },
    blocker: { ...blocker, minX: 100, maxX: 110, startX: 101, direction: -1, speedUnitsPerSec: 3 },
  }
  const duel = createDuel(fixture)
  stepDuel(fixture, duel, 'A', 0, 1)
  deepEqual(duel.sweeps.A, { value: 0.75, direction: -1 })
  deepEqual(duel.blocker, { value: 102, direction: 1 })
  const longStep = createDuel(fixture)
  // 40 extra seconds span five full sweep cycles and six full blocker cycles.
  stepDuel(fixture, longStep, 'B', 0, 41)
  deepEqual(longStep, duel)
})

test('T18: the blocker reverses immediately at each limit without jumping or drifting', () => {
  const duel = createDuel(rules)
  for (let i = 1; i <= 12000; i++) {
    const previous = duel.blocker
    stepDuel(rules, duel, 'A', 0, dt)
    const { value, direction } = duel.blocker
    ok(value >= blocker.minX && value <= blocker.maxX)
    const distance = Math.abs(value - previous.value)
    ok(distance <= blocker.speedUnitsPerSec * dt)
    if (direction === previous.direction) near(distance, blocker.speedUnitsPerSec * dt)
    if (i === 480) deepEqual(duel.blocker, { value: blocker.maxX, direction: -1 })
    if (i === 1120) deepEqual(duel.blocker, { value: blocker.minX, direction: 1 })
  }
})

test('T04/T18: equal simulation steps give identical motion across render schedules', () => {
  function run(frames: number[]) {
    const clock = createClock(timing.stepsPerSec, timing.maxStepsPerFrame)
    const duel = createDuel(rules)
    let steps = 0
    for (let second = 0; second < 10; second++) {
      for (const elapsed of frames) {
        clock.advance(elapsed, step => {
          stepDuel(rules, duel, steps < 600 ? 'A' : 'B', steps % 150 < 75 ? -1 : 1, step)
          steps++
        })
      }
    }
    equal(steps, 1200)
    equal(clock.droppedSteps, 0)
    return duel
  }
  const reference = run(Array<number>(60).fill(1000 / 60))
  for (const rate of [15, 30, 144]) deepEqual(run(Array<number>(rate).fill(1000 / rate)), reference)
  deepEqual(run(Array<number[]>(10).fill([7, 42, 16, 35]).flat()), reference)
})

test('Invalid tuning and steps fail before mutating positions or motion', () => {
  for (const patch of [
    { speedRadPerSec: 0 }, { minRad: NaN }, { maxRad: Math.PI / 2 },
    { startRad: 2 }, { launchOffset: 150 }, { minRad: 1, maxRad: 0 },
  ]) {
    throws(() => createDuel({ ...rules, sweep: { ...sweep, ...patch } }), RangeError)
  }
  for (const patch of [
    { minX: 0 }, { startX: 1300 }, { maxX: 1280 }, { speedUnitsPerSec: Infinity },
    { y: 420 }, { radius: -1 },
  ]) {
    throws(() => createDuel({ ...rules, blocker: { ...blocker, ...patch } }), RangeError)
  }
  const duel = createDuel(rules)
  throws(() => stepDuel(rules, duel, 'A', 1, NaN), RangeError)
  deepEqual(duel, createDuel(rules))
})
