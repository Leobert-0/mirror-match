import { deepEqual, equal, ok } from 'node:assert/strict'
import { test } from 'node:test'
import { classicRound } from '../server/classic-round.ts'
import { createFeedback } from '../src/client/combat-feedback.ts'
import { project, projectDirection, smoothRival } from '../src/client/projection.ts'
import { trainingArena } from '../src/content/training.ts'
import { launchPose } from '../src/core/duel.ts'
import { localOutcome } from '../src/core/match.ts'
import type { Frame } from '../src/network/classic.ts'

test('T24: stale, duplicate and premature input cannot spend a skill or change another seat', () => {
  const game = classicRound(2)
  const { match } = game
  while (match.step < 370) game.advance()
  const press = { round: 2, seenStep: 370, sequence: 1, movement: 1, slot: 0 }
  for (const change of [{ round: 1 }, { seenStep: 309 }, { seenStep: 371 }, { seat: 'B' },
    { angle: 0 }, { hp: 0 }, { result: { winner: 'A' } }, { movement: -2 }, { slot: 2 }]) {
    game.input('A', { ...press, ...change })
  }
  equal(game.frame().processed.A, 0)
  game.input('A', { ...press, seenStep: 359 })
  game.advance()
  equal(match.duel.positions.A.x, 643)
  equal(match.duel.positions.B.x, 640)
  equal(match.duel.shots.length, 0)
  game.input('A', press)
  game.input('A', { ...press, sequence: 2, movement: 0 })
  game.input('A', { ...press, sequence: 3, slot: 1, movement: 0 })
  const launch = game.advance()!
  equal(launch.events.length, 1)
  equal(launch.duel.shots[0]?.skillId, 'bolt')
  equal(launch.processed.A, 3)
  while (match.step < 492) game.advance()
  game.input('A', { ...press, sequence: 4, seenStep: 490 })
  game.advance()
  equal(match.duel.nextShotId, 2)
  game.input('A', { ...press, sequence: 5, seenStep: 491 })
  equal(game.advance()?.events[0]?.kind, 'launch')
})

test('T17/T24: two delayed views agree through a moving block, four hits and one result', () => {
  const game = classicRound(1)
  const { match } = game
  const frames: Frame[] = [structuredClone(game.frame())]
  const releases = [466, 720, 960, 1200, 1440]
  for (const seat of ['A', 'B'] as const) {
    game.input(seat, { round: 1, sequence: 1, seenStep: 0, movement: 1 })
  }
  while (match.phase.kind !== 'results' && match.step < 1700) {
    if (match.step === 100) {
      for (const seat of ['A', 'B'] as const) {
        game.input(seat, { round: 1, sequence: 2, seenStep: 100, movement: 1 })
      }
    }
    const index = releases.indexOf(match.step + 1)
    if (index >= 0) {
      const press = { round: 1, sequence: index + 3, seenStep: match.step - 11, movement: 0, slot: 0 }
      game.input('A', press)
      game.input('A', press)
    }
    const frame = game.advance()
    if (frame) frames.push(structuredClone(frame))
  }
  const history = frames.flatMap(f => f.events.map(e => e.kind))
  deepEqual(history, ['launch', 'block', ...Array(4).fill(['launch', 'hit']).flat()])
  for (const seat of ['A', 'B'] as const) {
    const heard: string[] = []
    const feedback = createFeedback(e => heard.push(e.kind), () => {})
    for (const frame of frames) {
      const { duel } = frame
      const pose = launchPose(trainingArena, duel, seat)
      ok(project(duel.positions[seat], seat, 720).y > 360)
      ok(projectDirection(pose.direction, seat).y < 0)
      for (const event of frame.events) {
        if (event.kind === 'block') equal(duel.hp.B, 100)
        if (event.kind === 'launch') {
          const shot = duel.shots.find(s => s.id === event.id)!
          deepEqual(shot.direction, launchPose(trainingArena, duel, 'A').direction)
          equal(projectDirection(shot.direction, seat).x, shot.direction.x)
        }
      }
      feedback(frame, seat, frame.events)
      feedback(frame, seat, frame.events)
    }
    deepEqual(heard, history)
    const final = frames.at(-1)!
    ok(final.phase.kind === 'results')
    equal(localOutcome(final.phase.result, seat), seat === 'A' ? 'VICTORY' : 'DEFEAT')
    deepEqual(final.duel.hp, { A: 100, B: 0 })
  }
})

test('T17: interpolation moves only the rival and stops at the received pose', () => {
  const positions = { A: { x: 320, y: 544 }, B: { x: 800, y: 176 } }
  for (const seat of ['A', 'B'] as const) {
    const rival = seat === 'A' ? 'B' : 'A'
    const to = positions[rival].x
    const view = smoothRival(positions, seat, to - 6, 0.5)
    equal(view[rival].x, to - 3)
    equal(view[seat], positions[seat])
    equal(smoothRival(positions, seat, to - 6, 2), positions)
    equal(positions[rival].x, to)
  }
})

test('T25: unattended movement expires, a dropped seat loses its queued cast, and rematch starts clean', () => {
  const game = classicRound(1)
  const { duel } = game.match
  game.input('B', { round: 1, seenStep: 0, sequence: 1, movement: 1 })
  while (game.match.step < 120) game.advance()
  equal(duel.positions.B.x, 1000)
  while (game.match.step < 360) game.advance()
  equal(duel.positions.B.x, 1000)
  const cast = { round: 1, seenStep: 360, sequence: 2, movement: -1, slot: 1 }
  game.input('B', cast)
  game.stop('B')
  game.advance()
  equal(duel.shots.length, 0)
  equal(duel.positions.B.x, 1000)
  game.input('B', { ...cast, sequence: 3 })
  game.advance()
  equal(duel.shots.length, 1)
  const next = classicRound(2)
  next.input('B', { ...cast, seenStep: 0 })
  next.advance()
  deepEqual(next.frame().processed, { A: 0, B: 0 })
  equal(next.match.duel.positions.B.x, 640)
  equal(next.match.duel.nextShotId, 1)
  deepEqual(next.match.duel.readySteps.B, [0, 0])
})

test('T25: recovery can show the impact of a restored live shot without repeating its launch', () => {
  const game = classicRound(1)
  while (game.match.step < 479) game.advance()
  game.input('A', { round: 1, seenStep: 478, sequence: 1, movement: 0, slot: 0 })
  const launch = game.advance()!
  const cues: string[] = []
  const feedback = createFeedback(e => cues.push(e.kind), () => {}, game.match)
  feedback(launch, 'B', launch.events)
  while (game.match.step < 560) {
    const frame = game.advance()
    if (frame) feedback(frame, 'B', frame.events)
  }
  deepEqual(cues, ['hit'])
})
