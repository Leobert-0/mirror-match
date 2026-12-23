import type { Seat } from '../core/arena.ts'
import { localOutcome, type Match } from '../core/match.ts'

export function MatchPanels(replay: () => void) {
  const banner = document.querySelector<HTMLElement>('#phase')!
  const result = document.querySelector<HTMLElement>('#result')!
  const heading = document.querySelector<HTMLElement>('#outcome')!
  const again = document.querySelector<HTMLButtonElement>('#replay')!
  again.addEventListener('click', replay)

  return {
    place(height: number) {
      banner.style.setProperty('--field-height', `${height}px`)
    },
    show(match: Match, viewer: Seat) {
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
        result.hidden = true
        heading.textContent = ''
      }
    },
    destroy() {
      again.removeEventListener('click', replay)
      result.hidden = true
      banner.textContent = ''
    },
  }
}
