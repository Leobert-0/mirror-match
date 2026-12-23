// Each control owns one press. A second finger can use another control
// without taking ownership of this one or triggering a compatibility click.
export function contact() {
  let owner: number | undefined
  return {
    get held() { return owner !== undefined },
    begin(id: number) {
      if (owner !== undefined) return false
      owner = id
      return true
    },
    end(id: number) {
      if (owner !== id) return false
      owner = undefined
      return true
    },
    clear() { owner = undefined },
  }
}

export function bindPress(button: HTMLButtonElement, activate?: () => void) {
  const pointer = contact()
  const inside = (event: PointerEvent) => {
    const box = button.getBoundingClientRect()
    return event.clientX >= box.left && event.clientX < box.right &&
      event.clientY >= box.top && event.clientY < box.bottom
  }
  button.onpointerdown = event => {
    if (button.disabled || event.button !== 0 || !pointer.begin(event.pointerId)) return
    button.setPointerCapture(event.pointerId)
    event.preventDefault()
    button.blur()
  }
  button.onpointermove = event => {
    if (pointer.held && !inside(event)) pointer.end(event.pointerId)
  }
  button.onpointerup = event => {
    if (pointer.end(event.pointerId) && inside(event) && !button.disabled) activate?.()
  }
  button.onpointercancel = button.onlostpointercapture = event => { pointer.end(event.pointerId) }
  button.onclick = event => {
    // Native keyboard and assistive activation have no pointer click count.
    if (event.detail === 0) activate?.()
    else button.blur()
  }
  return {
    get held() { return pointer.held },
    clear: pointer.clear,
    destroy() {
      pointer.clear()
      button.onpointerdown = button.onpointermove = button.onpointerup = null
      button.onpointercancel = button.onlostpointercapture = button.onclick = null
    },
  }
}
