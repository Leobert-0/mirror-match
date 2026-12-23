import type { Movement, Seat } from '../core/arena.ts'
import { keys } from '../input/keyboard.ts'

export function KeyboardHints(swap: () => void, requestFire: () => void) {
  const controls = document.querySelector<HTMLElement>('#controls')!
  const swapButton = document.querySelector<HTMLButtonElement>('#swap')!
  const identity = document.querySelector<HTMLElement>('#identity')!
  const left = document.querySelector<HTMLElement>('#left')!
  const right = document.querySelector<HTMLElement>('#right')!
  const fire = document.querySelector<HTMLElement>('#fire')!
  const action = document.querySelector<HTMLElement>('#action')!
  const skill = document.querySelector<HTMLButtonElement>('.skill')!
  function clickFire(event: MouseEvent) {
    if (event.detail > 0) skill.blur()
    requestFire()
  }
  function clickSwap(event: MouseEvent) {
    if (event.detail > 0) swapButton.blur()
    swap()
  }
  let shown: Movement = 0
  swapButton.querySelector('kbd')!.textContent = keys.swap.toUpperCase()
  swapButton.setAttribute('aria-keyshortcuts', keys.swap)
  swapButton.addEventListener('click', clickSwap)
  skill.addEventListener('click', clickFire)

  return {
    show() {
      controls.hidden = false
    },
    place(canvasHeight: number) {
      controls.style.setProperty('--control-offset', `${canvasHeight * 0.49}px`)
    },
    showSeat(viewer: Seat) {
      const hero = viewer === 'A' ? 'knight' : 'mage'
      identity.textContent = `Seat ${viewer}. You control the ${hero} below. The AI controls the upper hero.`
    },
    showFire(pressed: boolean, available: boolean, finished: boolean) {
      fire.classList.toggle('pressed', pressed && available)
      const label = available ? 'Fire · Ready' : finished ? 'Finished' : 'Locked'
      if (action.textContent !== label) {
        action.textContent = label
        skill.disabled = !available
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
      skill.removeEventListener('click', clickFire)
      this.showMovement(0)
      controls.hidden = true
    },
  }
}
