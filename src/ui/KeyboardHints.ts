import type { Movement, Seat } from '../core/arena.ts'
import { keys } from '../input/keyboard.ts'

export function KeyboardHints(swap: () => void) {
  const controls = document.querySelector<HTMLElement>('#controls')!
  const swapButton = document.querySelector<HTMLButtonElement>('#swap')!
  const identity = document.querySelector<HTMLElement>('#identity')!
  const left = document.querySelector<HTMLElement>('#left')!
  const right = document.querySelector<HTMLElement>('#right')!
  let shown: Movement = 0
  swapButton.querySelector('kbd')!.textContent = keys.swap.toUpperCase()
  swapButton.setAttribute('aria-keyshortcuts', keys.swap)
  swapButton.addEventListener('click', swap)
  controls.hidden = false

  return {
    place(canvasHeight: number) {
      controls.style.setProperty('--control-offset', `${canvasHeight * 0.47}px`)
    },
    showSeat(viewer: Seat) {
      const hero = viewer === 'A' ? 'knight' : 'mage'
      identity.textContent = `Seat ${viewer}. You control the ${hero} on the lower bank.`
    },
    showMovement(direction: Movement) {
      if (shown === direction) return
      shown = direction
      left.classList.toggle('pressed', direction === -1)
      right.classList.toggle('pressed', direction === 1)
    },
    destroy() {
      swapButton.removeEventListener('click', swap)
      this.showMovement(0)
      controls.hidden = true
    },
  }
}
