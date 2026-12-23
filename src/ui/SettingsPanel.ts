import { initial, type Preferences } from '../client/preferences.ts'
import { actions, choices, keyLabel, validBindings, type Action } from '../input/bindings.ts'

const names: Record<Action, string> = {
  left: 'Move left', right: 'Move right', primary: 'Bolt', secondary: 'Hammer / Dart', swap: 'Switch seat',
}

export function SettingsPanel(value: Preferences, apply: () => void) {
  const button = document.querySelector<HTMLButtonElement>('#settings')!
  const dialog = document.querySelector<HTMLDialogElement>('#preferences')!
  const form = dialog.querySelector('form')!
  const volume = form.querySelector<HTMLInputElement>('#volume')!
  const percent = form.querySelector('output')!
  const reduced = form.querySelector<HTMLInputElement>('#reduced')!
  const contrast = form.querySelector<HTMLInputElement>('#contrast')!
  const save = form.querySelector<HTMLButtonElement>('#save')!
  const conflict = form.querySelector<HTMLElement>('#conflict')!
  const bindings = form.querySelector<HTMLElement>('#bindings')!
  const controls = actions.map(action => {
    const label = document.createElement('label')
    const select = document.createElement('select')
    for (const key of choices) select.add(new Option(keyLabel(key), key))
    label.append(names[action], select)
    bindings.append(label)
    return { action, select }
  })

  function validate() {
    const keys = Object.fromEntries(controls.map(({ action, select }) => [action, select.value]))
    save.disabled = !validBindings(keys)
    for (const { select } of controls) {
      const duplicate = controls.some(other => other.select !== select && other.select.value === select.value)
      select.setAttribute('aria-invalid', String(duplicate))
    }
    conflict.textContent = save.disabled ? 'Choose a different key for each action.' : ''
    percent.value = volume.value + '%'
    return keys
  }

  function fill(source: Preferences) {
    for (const { action, select } of controls) select.value = source.keys[action]
    volume.value = String(source.volume)
    reduced.checked = source.reduced
    contrast.checked = source.contrast
    validate()
  }

  button.onclick = () => {
    fill(value)
    dialog.showModal()
    form.querySelector('.options')!.scrollTop = 0
  }
  form.oninput = validate
  form.querySelector<HTMLButtonElement>('#reset')!.onclick = () => fill(initial)
  form.querySelector<HTMLButtonElement>('#cancel')!.onclick = () => dialog.close()
  form.onsubmit = event => {
    event.preventDefault()
    const keys = validate()
    if (!validBindings(keys)) return
    Object.assign(value.keys, keys)
    value.volume = volume.valueAsNumber
    value.reduced = reduced.checked
    value.contrast = contrast.checked
    dialog.close()
    apply()
  }
  return { button, dialog, value }
}

export type Settings = ReturnType<typeof SettingsPanel>
