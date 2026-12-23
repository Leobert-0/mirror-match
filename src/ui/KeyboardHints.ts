import type { Movement, Seat } from '../core/arena.ts'
import { keys } from '../input/keyboard.ts'
import type { DuelRules } from '../core/duel.ts'
import type { Match } from '../core/match.ts'
import { SkillTile } from './SkillTile.ts'

export function KeyboardHints(
  rules: DuelRules, stepsPerSec: number, swap: () => void, requestSkill: (slot: number) => void,
) {
  const controls = document.querySelector<HTMLElement>('#controls')!
  const swapButton = document.querySelector<HTMLButtonElement>('#swap')!
  const identity = document.querySelector<HTMLElement>('#identity')!
  const left = document.querySelector<HTMLElement>('#left')!
  const right = document.querySelector<HTMLElement>('#right')!
  const skills = document.querySelector<HTMLElement>('#skills')!
  const tiles = keys.skills.map((key, slot) => SkillTile(skills, key, () => requestSkill(slot)))
  function clickSwap(event: MouseEvent) {
    if (event.detail > 0) swapButton.blur()
    swap()
  }
  let shown: Movement = 0
  swapButton.querySelector('kbd')!.textContent = keys.swap.toUpperCase()
  swapButton.setAttribute('aria-keyshortcuts', keys.swap)
  swapButton.addEventListener('click', clickSwap)

  return {
    show() {
      controls.hidden = false
    },
    place(canvasHeight: number) {
      controls.style.setProperty('--control-offset', `${canvasHeight * 0.49}px`)
    },
    showSeat(viewer: Seat) {
      const hero = rules.heroes[viewer]
      identity.textContent = `Seat ${viewer}. You control the ${hero.id} below. The AI controls the upper hero.`
      tiles.forEach((tile, slot) => {
        const id = hero.skillIds[slot]
        tile.setAbility(id, id ? rules.abilities[id] : undefined)
      })
    },
    showSkills(match: Match, viewer: Seat, pressed: (slot: number) => boolean, finished: boolean) {
      tiles.forEach((tile, slot) => {
        tile.show(match.skillState(viewer, slot), stepsPerSec, finished, pressed(slot))
      })
    },
    cancelPress() {
      tiles.forEach(tile => tile.cancelPress())
    },
    showMovement(direction: Movement) {
      if (shown === direction) return
      shown = direction
      left.classList.toggle('pressed', direction === -1)
      right.classList.toggle('pressed', direction === 1)
    },
    destroy() {
      swapButton.removeEventListener('click', clickSwap)
      tiles.forEach(tile => tile.destroy())
      this.showMovement(0)
      controls.hidden = true
    },
  }
}
