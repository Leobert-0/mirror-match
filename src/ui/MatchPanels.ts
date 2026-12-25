import type { Seat } from '../core/arena.ts'
import { localOutcome, type MatchView } from '../core/match.ts'

export function MatchPanels(replay: () => void, resume: () => void, classic = false) {
  const banner = document.querySelector<HTMLElement>('#phase')!
  const result = document.querySelector<HTMLElement>('#result')!
  const heading = document.querySelector<HTMLElement>('#outcome')!
  const again = document.querySelector<HTMLButtonElement>('#replay')!
  again.textContent = classic ? 'Main menu' : 'Play Again'
  const pause = document.querySelector<HTMLElement>('#pause')!
  const paused = document.querySelector<HTMLElement>('#paused')!
  const resumeButton = document.querySelector<HTMLButtonElement>('#resume')!
  again.addEventListener('click', replay)
  resumeButton.addEventListener('click', resume)

  return {
    setPaused(value: boolean) {
      banner.hidden = value
      if (!value) resumeButton.blur()
      pause.hidden = !value
      if (value) paused.focus({ preventScroll: true })
    },
    place(height: number) {
      banner.style.setProperty('--field-height', `${height}px`)
    },
    show(match: MatchView, viewer: Seat) {
      const { phase, countdown, starting } = match
      const message = countdown ? `Get ready · ${countdown}` : starting ? 'FIGHT!' : ''
      if (banner.textContent !== message) banner.textContent = message
      if (phase.kind === 'results') {
        const outcome = localOutcome(phase.result, viewer)
        if (heading.textContent !== outcome) {
          heading.textContent = outcome
          heading.dataset.outcome = outcome
        }
        if (result.hidden) {
          result.hidden = false
          heading.focus({ preventScroll: true })
        }
      } else if (!result.hidden) {
        // Release focus before hiding so the next Space reaches the arena.
        again.blur()
        result.hidden = true
        heading.textContent = ''
      }
    },
    destroy() {
      again.removeEventListener('click', replay)
      resumeButton.removeEventListener('click', resume)
      pause.hidden = true
      banner.hidden = false
      result.hidden = true
      banner.textContent = ''
    },
  }
}
