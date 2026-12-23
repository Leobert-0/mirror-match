import type { Movement, Seat } from '../core/arena.ts'
import { keys } from '../input/keyboard.ts'

export function KeyboardHints(swap: () => void) {
  const controls = document.querySelector<HTMLElement>('#controls')!
  const swapButton = document.querySelector<HTMLButtonElement>('#swap')!
  const identity = document.querySelector<HTMLElement>('#identity')!
  const left = document.querySelector<HTMLElement>('#left')!
  const right = document.querySelector<HTMLElement>('#right')!
  const fire = document.querySelector<HTMLElement>('#fire')!
  const action = document.querySelector<HTMLElement>('#action')!
  function clickSwap(event: MouseEvent) {
    if (event.detail > 0) swapButton.blur()
    swap()
  }
  let shown: Movement = 0
  swapButton.querySelector('kbd')!.textContent = keys.swap.toUpperCase()
  swapButton.setAttribute('aria-keyshortcuts', keys.swap)
  swapButton.addEventListener('click', clickSwap)
  controls.hidden = false

  return {
    place(canvasHeight: number) {
      controls.style.setProperty('--control-offset', `${canvasHeight * 0.49}px`)
    },
    showSeat(viewer: Seat) {
      const hero = viewer === 'A' ? 'knight' : 'mage'
      identity.textContent = `Seat ${viewer}. You control the ${hero} on the lower bank.`
    },
    showFire(pressed: boolean, available: boolean) {
      fire.classList.toggle('pressed', pressed && available)
      const label = available ? 'Fire' : 'Reload page to retry'
      if (action.textContent !== label) {
        action.textContent = label
        fire.hidden = !available
      }
    },
    showMovement(direction: Movement) {
      if (shown === direction) return
      shown = direction
      left.classList.toggle('pressed', direction === -1)
      right.classList.toggle('pressed', direction === 1)
    },
    destroy() {
      swapButton.removeEventListener('click', clickSwap)
      this.showMovement(0)
      controls.hidden = true
    },
  }
}
