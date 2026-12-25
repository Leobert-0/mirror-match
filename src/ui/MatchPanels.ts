import type { Seat } from '../core/arena.ts'
import { localOutcome, type MatchView } from '../core/match.ts'
import type { ClassicSession } from './ClassicPanel.ts'

export function MatchPanels(replay: () => void, resume: () => void, classic?: ClassicSession) {
  const banner = document.querySelector<HTMLElement>('#phase')!
  const result = document.querySelector<HTMLElement>('#result')!
  const heading = document.querySelector<HTMLElement>('#outcome')!
  const again = document.querySelector<HTMLButtonElement>('#replay')!
  again.textContent = classic ? 'Main menu' : 'Play Again'
  const vote = document.querySelector<HTMLButtonElement>('#rematch')!
  const status = document.querySelector<HTMLElement>('#rematch-status')!
  const exit = document.querySelector<HTMLButtonElement>('#exit-duel')!
  const connection = classic?.connection
  vote.hidden = status.hidden = !classic
  if (classic) {
    vote.onclick = classic.connection.rematch
    exit.onclick = classic.exit
  }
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
      const seats = connection?.status?.seats
      const rival = seats?.[viewer === 'A' ? 'B' : 'A']
      const offline = connection?.connected === false
      // A terminal frame already carries the sealed result even if the room
      // disappears during the short ending pose.
      const finished = phase.kind === 'results' || (phase.kind === 'ending' && connection?.roomClosed === true)
      exit.hidden = !classic || finished
      const notice = connection?.roomClosed ? 'Room closed' : offline ? 'Reconnecting…' :
        rival === 'away' ? 'Rival reconnecting' : ''
      const message = finished ? '' : offline ? notice :
        countdown ? `${notice || 'Get ready'} · ${countdown}` : notice || (starting ? 'FIGHT!' : '')
      if (banner.textContent !== message) banner.textContent = message
      if (finished) {
        if (connection) {
          const waiting = seats?.[viewer] === 'requested'
          vote.disabled = !!notice || rival === 'left' || waiting
          const label = notice || (rival === 'left' ? 'Rival left' : waiting ? 'Waiting for rival' :
            rival === 'requested' ? 'Rival wants a rematch' : 'Both players must agree')
          if (status.textContent !== label) status.textContent = label
        }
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
        vote.blur()
        result.hidden = true
        heading.textContent = ''
      }
    },
    destroy() {
      again.removeEventListener('click', replay)
      resumeButton.removeEventListener('click', resume)
      vote.onclick = exit.onclick = null
      exit.hidden = vote.hidden = status.hidden = true
      pause.hidden = true
      banner.hidden = false
      result.hidden = true
      banner.textContent = ''
    },
  }
}
