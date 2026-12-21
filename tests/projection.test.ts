import { deepEqual, equal, ok } from 'node:assert/strict'
import { test } from 'node:test'
import { project } from '../src/client/projection.ts'
import { createPositions, moveHero } from '../src/core/arena.ts'
import { trainingArena as arena } from '../src/content/training.ts'

test('T03: alternate views of asymmetric positions keep rightward input screen-right', () => {
  const world = createPositions(arena)
  moveHero(arena, world, 'A', -1, 0.5)
  moveHero(arena, world, 'B', 1, 0.25)
  const original = structuredClone(world)
  for (const seat of ['A', 'B', 'A'] as const) {
    const local = project(world[seat], seat, arena.height)
    const rival = project(world[seat === 'A' ? 'B' : 'A'], seat, arena.height)
    ok(local.y > rival.y)
    equal(local.x, original[seat].x)
    const copy = structuredClone(world)
    moveHero(arena, copy, seat, 1, 0.1)
    ok(project(copy[seat], seat, arena.height).x > local.x)
    deepEqual(world, original)
  }
})

test('T03: off-center diagonal test marker reflects only vertical travel', () => {
  const start = Object.freeze({ x: 256, y: 390 })
  const end = Object.freeze({ x: 289, y: 346 })
  for (const seat of ['A', 'B'] as const) {
    const from = project(start, seat, arena.height)
    const to = project(end, seat, arena.height)
    equal(from.x, 256)
    equal(to.x - from.x, 33)
    equal(to.y - from.y, seat === 'A' ? -44 : 44)
    deepEqual(project(to, seat, arena.height), end)
  }
})
