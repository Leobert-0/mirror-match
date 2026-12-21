import { deepEqual, equal, throws } from 'node:assert/strict'
import { test } from 'node:test'
import { createClock } from '../src/client/fixed-clock.ts'
import { createPositions, moveHero } from '../src/core/arena.ts'
import { timing, trainingArena as arena } from '../src/content/training.ts'

test('Identical step inputs at 15, 30, 60, 144 Hz and irregular pacing give identical movement', () => {
  const schedules = [15, 30, 60, 144].map(hz => Array<number>(hz).fill(1000 / hz))
  schedules.push(Array<number[]>(10).fill([7, 42, 16, 35]).flat())
  for (const schedule of schedules) {
    const clock = createClock(timing.stepsPerSec, timing.maxStepsPerFrame)
    const world = createPositions(arena)
    let steps = 0
    for (const delta of schedule) {
      clock.advance(delta, dt => {
        moveHero(arena, world, 'A', steps < 90 ? 1 : -1, dt)
        steps++
      })
    }
    equal(steps, 120)
    equal(clock.droppedSteps, 0)
    deepEqual(world.A, { x: 820, y: arena.spawn.A.y })
  }
})

test('A long stall is bounded and never replays the dropped steps', () => {
  const clock = createClock(120, 12)
  let steps = 0
  const tick = () => steps++
  clock.advance(1000, tick)
  equal(steps, 12)
  equal(clock.droppedSteps, 108)
  clock.advance(0, tick)
  equal(steps, 12)
  clock.advance(10, tick)
  equal(steps, 13)
  throws(() => clock.advance(-1, tick), RangeError)
  throws(() => createClock(0, 10), RangeError)
})
