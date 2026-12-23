import { createOpponent } from '../ai/opponent.ts'
import { opponent, timing, trainingArena as arena } from '../content/training.ts'
import type { Seat } from '../core/arena.ts'
import { launchPose, type Action } from '../core/duel.ts'
import { createMatch } from '../core/match.ts'

export function createTrainingMatch(viewer: Seat) {
  const match = createMatch(arena, timing)
  let decide = createOpponent(arena, opponent)

  function swapSeat() {
    viewer = viewer === 'A' ? 'B' : 'A'
    decide = createOpponent(arena, opponent)
    return viewer
  }

  function advance(player: Action) {
    const phase = match.phase.kind
    if (phase === 'ending' || phase === 'results') return match.advance({})
    const rival = viewer === 'A' ? 'B' : 'A'
    const action = decide({
      step: match.step,
      active: phase === 'active',
      ...launchPose(arena, match.duel, rival),
      rival: match.duel.positions[viewer],
      blockerX: match.duel.blocker.value,
    })
    return match.advance({ [viewer]: player, [rival]: action })
  }

  return { match, advance, swapSeat, get viewer() { return viewer } }
}
