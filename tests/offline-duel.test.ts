import { deepEqual, equal, ok } from 'node:assert/strict'
import { test } from 'node:test'
import { createClock } from '../src/client/fixed-clock.ts'
import { createTrainingMatch } from '../src/client/training-match.ts'
import { timing } from '../src/content/training.ts'
import type { ShotEvent } from '../src/core/projectiles.ts'

test('T21: pause retains the partial step and ignores hidden and first resumed frame time', () => {
  const clock = createClock(100, 12)
  let steps = 0
  const frame = (ms: number) => clock.advance(ms, () => steps++)
  equal(frame(6), 6)
  clock.pause()
  clock.pause()
  equal(frame(30_000), 0)
  equal(clock.paused, true)
  clock.resume()
  equal(frame(10_000), 0)
  equal(clock.droppedSteps, 0)
  equal(steps, 0)
  clock.resume()
  equal(frame(4), 4)
  equal(steps, 1)
})

test('T21: suspend countdown and live flight without advancing either controller or damage', () => {
  const game = createTrainingMatch('A')
  const clock = createClock(timing.stepsPerSec, timing.maxStepsPerFrame)
  const frame = (ms: number) => clock.advance(ms, () => game.advance({ movement: 0 }))
  for (const step of [120, 450]) {
    while (game.match.step < step) frame(1000 / 60)
    const { match } = game
    if (step === 120) equal(match.countdown, 2)
    else equal(match.duel.shots.length, 1)
    const before = structuredClone(match.duel)
    clock.pause()
    for (let i = 0; i < 50; i++) frame(1000)
    clock.resume()
    frame(60_000)
    equal(match.step, step)
    deepEqual(match.duel, before)
    frame(1000 / 60)
    equal(match.step, step + 2)
    equal(match.duel.hp.A, 100)
  }
})

test('T06/T20: both terminal outcomes and event order survive frame changes and interruptions', () => {
  function run(frames: number[], presses: number[], interrupt: boolean) {
    const clock = createClock(timing.stepsPerSec, timing.maxStepsPerFrame)
    const game = createTrainingMatch('A')
    const { match } = game
    const log: (ShotEvent & { step: number })[] = []
    const tick = () => {
      const slot = presses.includes(match.step + 1) ? 0 : undefined
      for (const event of game.advance({ movement: 0, slot })) log.push({ ...event, step: match.step })
    }
    for (let i = 0; match.phase.kind !== 'results' && i < 5000; i++) {
      if (interrupt && i % 100 === 40) {
        clock.pause()
        clock.advance(2000, tick)
        clock.resume()
        clock.advance(1500, tick)
      }
      clock.advance(frames[i % frames.length]!, tick)
    }
    equal(clock.droppedSteps, 0)
    ok(match.phase.kind === 'results')
    equal(match.phase.result.winner, presses.length ? 'A' : 'B')
    return { log, step: match.step, duel: match.duel, result: match.phase.result }
  }
  for (const presses of [[], [449, 1061, 1753, 1885]]) {
    const reference = run([1000 / 60], presses, false)
    for (const frames of [[1000 / 15], [1000 / 30], [1000 / 144], [7, 42, 16, 35]]) {
      deepEqual(run(frames, presses, true), reference)
    }
  }
})
