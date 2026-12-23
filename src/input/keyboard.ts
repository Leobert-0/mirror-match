import type { Movement } from '../core/arena.ts'
import type { Bindings } from './bindings.ts'

export function movement(left: boolean, right: boolean): Movement {
  if (left === right) return 0
  return left ? -1 : 1
}

export function bindKeyboard(
  keys: Bindings, onSwap: () => void, ready: (slot: number) => boolean, paused: () => boolean,
) {
  const held = new Set<string>()
  let pending: number | undefined
  const clear = () => {
    held.clear()
    pending = undefined
  }

  function requestSkill(slot: number) {
    // One action per step. Discard duplicate edges and never queue a locked skill.
    if (pending === undefined && !paused() && ready(slot)) pending = slot
  }

  function normalize(key: string) {
    return key.length === 1 ? key.toLowerCase() : key
  }

  function keyDown(event: KeyboardEvent) {
    if (event.target instanceof Element && event.target.closest('dialog, input, select, textarea, [contenteditable]')) return
    if (event.ctrlKey || event.metaKey || event.altKey || event.defaultPrevented) return
    const key = normalize(event.key)
    if (event.target instanceof HTMLButtonElement && (key === ' ' || key === 'Enter')) {
      if (event.repeat) event.preventDefault()
      return
    }
    const slot = [keys.primary, keys.secondary].findIndex(binding => binding === key)
    if (key !== keys.left && key !== keys.right && key !== keys.swap && slot < 0) return
    event.preventDefault()
    if (paused() || event.repeat || held.has(key)) return
    if (key === keys.swap) onSwap()
    else {
      held.add(key)
      if (slot >= 0) requestSkill(slot)
    }
  }

  const keyUp = (event: KeyboardEvent) => held.delete(normalize(event.key))
  window.addEventListener('keydown', keyDown)
  window.addEventListener('keyup', keyUp)
  return {
    direction: (left: boolean, right: boolean) =>
      movement(left || held.has(keys.left), right || held.has(keys.right)),
    firing: (slot: number) => pending === slot,
    requestSkill,
    takeSkill() {
      const slot = pending
      pending = undefined
      return slot
    },
    clear,
    destroy() {
      clear()
      window.removeEventListener('keydown', keyDown)
      window.removeEventListener('keyup', keyUp)
    },
  }
}
