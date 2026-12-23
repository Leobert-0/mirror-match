import type { Movement } from '../core/arena.ts'

export const keys = { left: 'ArrowLeft', right: 'ArrowRight', fire: ' ', swap: 'v' } as const

export function movement(left: boolean, right: boolean): Movement {
  if (left === right) return 0
  return left ? -1 : 1
}

export function bindKeyboard(onSwap: () => void) {
  const held = new Set<string>()
  let pendingFire = false
  const clear = () => {
    held.clear()
    pendingFire = false
  }

  function keyDown(event: KeyboardEvent) {
    if (event.ctrlKey || event.metaKey || event.altKey || event.defaultPrevented) return
    const key = event.key.toLowerCase() === keys.swap ? keys.swap : event.key
    if (key === keys.fire && event.target instanceof HTMLButtonElement) return
    if (key !== keys.left && key !== keys.right && key !== keys.swap && key !== keys.fire) return
    event.preventDefault()
    if (event.repeat || held.has(key)) return
    if (key === keys.swap) onSwap()
    else {
      held.add(key)
      if (key === keys.fire) pendingFire = true
    }
  }

  const keyUp = (event: KeyboardEvent) => held.delete(event.key)
  window.addEventListener('keydown', keyDown)
  window.addEventListener('keyup', keyUp)
  window.addEventListener('blur', clear)
  document.addEventListener('visibilitychange', clear)
  return {
    direction: () => movement(held.has(keys.left), held.has(keys.right)),
    firing: () => held.has(keys.fire),
    takeFire() {
      const fire = pendingFire
      pendingFire = false
      return fire
    },
    clear,
    destroy() {
      clear()
      window.removeEventListener('keydown', keyDown)
      window.removeEventListener('keyup', keyUp)
      window.removeEventListener('blur', clear)
      document.removeEventListener('visibilitychange', clear)
    },
  }
}
