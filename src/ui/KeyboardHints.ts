import type { Movement, Seat } from '../core/arena.ts'
import type { DuelRules } from '../core/duel.ts'
import type { MatchView } from '../core/match.ts'
import { keyLabel, type Bindings } from '../input/bindings.ts'
import { MovePad } from './MovePad.ts'
import { SkillTile } from './SkillTile.ts'

export function KeyboardHints(
  rules: DuelRules, stepsPerSec: number, swap: () => void, requestSkill: (slot: number) => void,
  classic = false,
) {
  const controls = document.querySelector<HTMLElement>('#controls')!
  const swapButton = document.querySelector<HTMLButtonElement>('#swap')!
  swapButton.hidden = classic
  const identity = document.querySelector<HTMLElement>('#identity')!
  const left = document.querySelector<HTMLButtonElement>('#left')!
  const right = document.querySelector<HTMLButtonElement>('#right')!
  const skills = document.querySelector<HTMLElement>('#skills')!
  const tiles = [SkillTile(skills, () => requestSkill(0)), SkillTile(skills, () => requestSkill(1))] as const
  const padLeft = MovePad(left)
  const padRight = MovePad(right)
  function clickSwap(event: MouseEvent) {
    if (event.detail > 0) swapButton.blur()
    swap()
  }
  let shown: Movement = 0

  swapButton.addEventListener('click', clickSwap)

  return {
    padLeft, padRight,
    setKeys(keys: Bindings) {
      for (const [button, key] of [[left, keys.left], [right, keys.right], [swapButton, keys.swap]] as const) {
        button.querySelector('kbd')!.textContent = keyLabel(key)
        button.setAttribute('aria-keyshortcuts', key === ' ' ? 'Space' : key)
      }
      tiles[0].setKey(keys.primary)
      tiles[1].setKey(keys.secondary)
    },
    show() {
      controls.hidden = false
    },
    place(canvasHeight: number) {
      controls.style.setProperty('--control-offset', `${canvasHeight * 0.49}px`)
    },
    showSeat(viewer: Seat) {
      const hero = rules.heroes[viewer]
      identity.textContent = `Seat ${viewer}. You control the ${hero.id} below. ${classic ? 'Your rival' : 'The AI'} controls the upper hero.`
      tiles.forEach((tile, slot) => {
        const id = hero.skillIds[slot]
        tile.setAbility(id, id ? rules.abilities[id] : undefined)
      })
    },
    showSkills(match: MatchView, viewer: Seat, pressed: (slot: number) => boolean, finished: boolean) {
      tiles.forEach((tile, slot) => {
        tile.show(match.skillState(viewer, slot), stepsPerSec, finished, pressed(slot))
      })
    },
    cancelPress() {
      padLeft.clear()
      padRight.clear()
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
      padLeft.destroy()
      padRight.destroy()
      tiles.forEach(tile => tile.destroy())
      this.showMovement(0)
      controls.hidden = true
    },
  }
}
