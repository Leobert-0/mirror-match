import type { Seat } from '../core/arena.ts'
import { localOutcome, type MatchView } from '../core/match.ts'
import type { ShotEvent } from '../core/projectiles.ts'

export type Cue = 'play' | 'count' | 'fight' | 'launch' | 'block' | 'hit' | 'VICTORY' | 'DEFEAT' | 'DRAW'

// Consume each completed step once, even when several steps share a frame.
// A new match gets a new consumer because projectile IDs restart at one.
export function createFeedback(show: (event: ShotEvent) => void, play: (cue: Cue) => void, restored?: MatchView) {
  let lastStep = restored?.step ?? -1
  let previousPhase = restored?.phase.kind === 'countdown' ? String(restored.countdown) : restored?.phase.kind ?? ''
  // An in-flight shot in a restored snapshot can still land. Its launch already happened.
  const flying = new Set(restored?.duel.shots.map(shot => shot.id))
  return (match: Pick<MatchView, 'step' | 'phase' | 'countdown'>, viewer: Seat, events: readonly ShotEvent[]) => {
    if (match.step <= lastStep) return
    lastStep = match.step
    for (const event of events) {
      if (event.kind === 'launch') {
        if (flying.has(event.id)) continue
        flying.add(event.id)
      } else if (!flying.delete(event.id)) continue
      show(event)
      if (event.kind !== 'miss') play(event.kind)
    }
    const { phase, countdown } = match
    const key = phase.kind === 'countdown' ? String(countdown) : phase.kind
    if (key === previousPhase) return
    previousPhase = key
    if (phase.kind === 'countdown') play('count')
    if (phase.kind === 'active') play('fight')
    if (phase.kind === 'results') play(localOutcome(phase.result, viewer))
    if (phase.kind === 'ending') flying.clear()
  }
}
