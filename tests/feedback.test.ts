import { deepEqual, equal, ok } from 'node:assert/strict'
import { test } from 'node:test'
import { createFeedback, type Cue } from '../src/client/combat-feedback.ts'
import { createTrainingMatch } from '../src/client/training-match.ts'
import type { Seat } from '../src/core/arena.ts'
import type { ShotEvent } from '../src/core/projectiles.ts'

const presses = [449, 577, 789]

function play(seat: Seat, mode: 'normal' | 'muted' | 'off') {
  const game = createTrainingMatch(seat)
  const { match } = game
  const sounds: Cue[] = []
  const shown: ShotEvent[] = []
  const present = createFeedback(event => shown.push(event), cue => {
    if (mode === 'normal') sounds.push(cue)
  })
  const log: ShotEvent[] = []
  while (match.phase.kind !== 'results' && match.step < 3000) {
    const slot = presses.includes(match.step + 1) ? 0 : undefined
    const events = game.advance({ movement: 0, slot })
    log.push(...events)
    if (mode === 'off') continue
    present(match, seat, [...events, ...events])
    present(match, seat, events)
  }
  ok(match.phase.kind === 'results')
  if (mode !== 'off') {
    present(match, game.swapSeat(), [])
    deepEqual(shown, log)
  }
  return { sounds, shown, state: { log, step: match.step, duel: match.duel, result: match.phase.result } }
}

test('T22: one launch and one distinct outcome per shot in both views, with silent misses', () => {
  for (const seat of ['A', 'B'] as const) {
    const { sounds, shown, state } = play(seat, 'normal')
    deepEqual(shown.filter(e => e.owner === seat).map(e => e.kind),
      ['launch', 'hit', 'launch', 'block', 'launch', 'miss'])
    const damage = shown.filter(e => e.kind === 'hit' && e.owner !== seat)
      .reduce((total, event) => total + (event.kind === 'hit' ? event.damage : 0), 0)
    equal(damage, 100)
    equal(state.duel.hp[seat], 0)
    deepEqual(sounds, ['count', 'count', 'count', 'fight',
      ...shown.filter(e => e.kind !== 'miss').map(e => e.kind), 'DEFEAT'])
  }
})

test('T06/T20/T22: muting, duplicate notifications and replay preserve exact combat and status', () => {
  const normal = play('A', 'normal')
  const muted = play('A', 'muted')
  deepEqual(muted.sounds, [])
  deepEqual(muted.shown, normal.shown)
  deepEqual(muted.state, normal.state)
  deepEqual(play('A', 'off').state, normal.state)
  deepEqual(play('A', 'normal'), normal)
  const last = normal.shown.at(-1)
  ok(last?.kind === 'hit')
  equal(last.damage, 5)
})

test('T22: choosing the other seat before results plays its outcome once', () => {
  const game = createTrainingMatch('A')
  const sounds: Cue[] = []
  const present = createFeedback(() => {}, cue => sounds.push(cue))
  while (game.match.phase.kind !== 'results' && game.match.step < 3200) {
    const events = game.advance({ movement: 0 })
    if (game.match.phase.kind === 'ending' && game.viewer === 'A') game.swapSeat()
    present(game.match, game.viewer, events)
  }
  present(game.match, game.swapSeat(), [])
  deepEqual(sounds.filter(s => s === 'VICTORY' || s === 'DEFEAT'), ['VICTORY'])
})
