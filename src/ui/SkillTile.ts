import type { Ability } from '../core/abilities.ts'
import type { Match } from '../core/match.ts'

const glyphs: Record<string, string> = {
  bolt: 'M14 1 3 14h8L9 23l12-14h-8z',
  hammer: 'M11 1 23 13l-6 6L5 7zm-1 12 3 3-8 8-3-3z',
  dart: 'M23 1 13 22l-2-9-9-2zm-15 13 2 2-7 6z',
}

export function SkillTile(parent: HTMLElement, key: string, request: () => void) {
  const template = document.querySelector<HTMLTemplateElement>('#skill-template')!
  const button = template.content.querySelector('button')!.cloneNode(true) as HTMLButtonElement
  const binding = button.querySelector('kbd')!
  const glyph = button.querySelector('.glyph')!
  const name = button.querySelector('.name')!
  const state = button.querySelector('.state')!
  let cooldownSteps = 0
  const shortcut = key === ' ' ? 'Space' : key.toUpperCase()
  binding.textContent = shortcut
  button.setAttribute('aria-keyshortcuts', shortcut)
  // Browsers can deliver a click after a press that began on a disabled tile.
  let pointerArmed = false
  function cancelPress() {
    pointerArmed = false
    button.blur()
  }
  button.onpointerdown = event => {
    pointerArmed = event.button === 0 && !button.disabled
  }
  button.onpointercancel = cancelPress
  button.onclick = event => {
    if (event.detail > 0) {
      if (!pointerArmed) return
      cancelPress()
    }
    request()
  }
  parent.append(button)

  return {
    cancelPress,
    setAbility(id: string | undefined, ability: Ability | undefined) {
      cancelPress()
      button.hidden = !ability
      if (!id || !ability) return
      cooldownSteps = ability.cooldownSteps
      name.textContent = ability.name
      glyph.setAttribute('d', glyphs[id] ?? glyphs.bolt!)
      button.title = `${ability.name} · ${ability.projectile.damage} damage · ${ability.projectile.speedUnitsPerSec} units/s`
    },
    show(status: ReturnType<Match['skillState']>, stepsPerSec: number, finished: boolean, pressed: boolean) {
      const ready = status.kind === 'ready'
      if (status.kind === 'cooldown') {
        button.style.setProperty('--recovery', String(1 - status.remainingSteps / cooldownSteps))
      }
      const label = status.kind === 'cooldown'
        ? `${(Math.ceil(status.remainingSteps * 10 / stepsPerSec) / 10).toFixed(1)}s`
        : ready ? 'Ready' : finished ? 'Finished' : 'Locked'
      binding.classList.toggle('pressed', pressed && ready)
      if (state.textContent !== label) {
        if (!ready) pointerArmed = false
        state.textContent = label
        button.disabled = !ready
        button.dataset.state = status.kind
      }
    },
    destroy() {
      button.onpointerdown = null
      button.onpointercancel = null
      button.onclick = null
      button.remove()
    },
  }
}
