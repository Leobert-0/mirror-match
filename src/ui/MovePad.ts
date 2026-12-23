import { bindPress } from '../input/pointer.ts'

export function MovePad(button: HTMLButtonElement) {
  const pointer = bindPress(button)
  let focusedPress = false
  button.onkeydown = event => {
    if (event.key !== ' ' && event.key !== 'Enter') return
    event.preventDefault()
    if (!event.repeat) focusedPress = true
  }
  button.onkeyup = event => {
    if (event.key === ' ' || event.key === 'Enter') focusedPress = false
  }
  button.onblur = () => { focusedPress = false }

  function clear() {
    pointer.clear()
    focusedPress = false
  }
  return {
    get held() { return pointer.held || focusedPress },
    clear,
    destroy() {
      pointer.destroy()
      button.onkeydown = button.onkeyup = button.onblur = null
    },
  }
}
