import { timing, trainingArena } from '../src/content/training.ts'
import type { Movement, Seat } from '../src/core/arena.ts'
import { createMatch } from '../src/core/match.ts'
import { validIntent, type Frame } from '../src/network/classic.ts'

// Trial limits. Use the observed step only to reject late requests, never to rewind.
const maxAge = timing.stepsPerSec / 2
const startStep = timing.stepsPerSec * timing.countdownSec

function controls() {
  return { movement: 0 as Movement, slot: undefined as number | undefined, sequence: 0, seenStep: 0 }
}

export function classicRound(round: number) {
  const match = createMatch(trainingArena, timing)
  const actions = { A: controls(), B: controls() }
  function input(seat: Seat, data: unknown) {
    const player = actions[seat]
    const { step, phase } = match
    if (phase.kind === 'ending' || phase.kind === 'results' ||
        !validIntent(data) || data.round !== round || data.sequence <= player.sequence ||
        data.seenStep < player.seenStep || data.seenStep > step || step - data.seenStep > maxAge) return

    player.sequence = data.sequence
    player.seenStep = data.seenStep
    player.movement = data.movement
    const { slot, seenStep } = data
    if (slot !== undefined && player.slot === undefined && seenStep >= startStep &&
        seenStep >= match.duel.readySteps[seat][slot]! && match.skillState(seat, slot).kind === 'ready') {
      player.slot = slot
    }
  }

  function stop(seat: Seat) {
    actions[seat].movement = 0
    actions[seat].slot = undefined
  }

  // Borrow the duel only until the synchronous broadcast has serialized it.
  function frame(events: Frame['events'] = []): Frame {
    const { duel, phase, step, countdown, starting } = match
    const processed = { A: actions.A.sequence, B: actions.B.sequence }
    return { round, processed, duel, phase, step, countdown, starting, events }
  }

  function advance() {
    const events = match.advance(actions)
    actions.A.slot = actions.B.slot = undefined
    if (match.step % 2 === 0 || events.length || match.phase.kind === 'results') return frame(events)
  }

  return { round, match, input, stop, frame, advance }
}
