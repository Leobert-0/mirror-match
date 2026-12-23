import { deepEqual, equal, throws } from 'node:assert/strict'
import { test } from 'node:test'
import { createPositions, moveHero } from '../src/core/arena.ts'
import { trainingArena as arena, timing } from '../src/content/training.ts'
import { movement } from '../src/input/keyboard.ts'

const stepSec = 1 / timing.stepsPerSec

for (const seat of ['A', 'B'] as const) {
  test(`T01: ${seat} moves both ways, stops and clamps its full body`, () => {
    const world = createPositions(arena)
    const rival = seat === 'A' ? 'B' : 'A'
    const { x, y } = arena.spawn[seat]
    const distance = arena.heroes[seat].speedUnitsPerSec * stepSec
    moveHero(arena, world, seat, -1, stepSec)
    deepEqual(world[seat], { x: x - distance, y })
    moveHero(arena, world, seat, 0, stepSec)
    deepEqual(world[seat], { x: x - distance, y })

    const margin = arena.trackInset + arena.heroes[seat].radius
    for (const direction of [-1, 1] as const) {
      const endX = direction < 0 ? margin : arena.width - margin
      for (let i = 0; i < timing.stepsPerSec * 5; i++) {
        moveHero(arena, world, seat, direction, stepSec)
        equal(world[seat].y, y)
        deepEqual(world[rival], arena.spawn[rival])
      }
      deepEqual(world[seat], { x: endX, y })
      moveHero(arena, world, seat, 0, stepSec)
      deepEqual(world[seat], { x: endX, y })
      moveHero(arena, world, seat, direction === -1 ? 1 : -1, stepSec)
      equal(world[seat].x, endX - direction * distance)
    }
    deepEqual(createPositions(arena), arena.spawn)
  })
}

test('T01: release and opposing keys are neutral', () => {
  equal(movement(false, false), 0)
  equal(movement(true, false), -1)
  equal(movement(true, true), 0)
  equal(movement(false, true), 1)
})

test('Bad geometry, unsafe spawns and invalid time cannot advance the world', () => {
  const world = createPositions(arena)
  for (const invalid of [
    { heroes: { ...arena.heroes, A: { ...arena.heroes.A, radius: 0 } } },
    { heroes: { ...arena.heroes, B: { ...arena.heroes.B, speedUnitsPerSec: Infinity } } },
    { trackInset: -1 }, { width: 100 },
    { channelHeight: arena.height }, { height: NaN },
    { spawn: { ...world, A: { x: 1, y: world.A.y } } },
    { spawn: { ...world, B: { x: 500, y: arena.height / 2 } } },
  ]) {
    throws(() => createPositions({ ...arena, ...invalid }), RangeError)
  }
  throws(() => moveHero(arena, world, 'B', 1, NaN), RangeError)
  deepEqual(world, arena.spawn)
})
