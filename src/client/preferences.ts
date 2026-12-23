import { defaults, validBindings, type Bindings } from '../input/bindings.ts'

export type Preferences = {
  keys: Bindings
  volume: number
  reduced: boolean
  contrast: boolean
}

export const initial: Preferences = { keys: defaults, volume: 100, reduced: false, contrast: false }
const storageKey = 'mirror-match.settings.v1'

type StorageAccess = () => Pick<Storage, 'getItem' | 'setItem'>

export function readPreferences(storage: StorageAccess = () => window.localStorage): Preferences {
  try {
    const value: unknown = JSON.parse(storage().getItem(storageKey) ?? 'null')
    if (value && typeof value === 'object' &&
        'keys' in value && validBindings(value.keys) &&
        'volume' in value && typeof value.volume === 'number' &&
        Number.isInteger(value.volume) && value.volume >= 0 && value.volume <= 100 &&
        'reduced' in value && typeof value.reduced === 'boolean' &&
        'contrast' in value && typeof value.contrast === 'boolean') {
      return { keys: value.keys, volume: value.volume, reduced: value.reduced, contrast: value.contrast }
    }
  } catch {
    // Storage may be blocked or the saved data unreadable.
  }
  return { ...initial, keys: { ...defaults } }
}

export function savePreferences(value: Preferences, storage: StorageAccess = () => window.localStorage) {
  try {
    storage().setItem(storageKey, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}
