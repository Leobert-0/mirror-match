export const actions = ['left', 'right', 'primary', 'secondary', 'swap'] as const
export type Action = typeof actions[number]
export type Bindings = Record<Action, string>
export const defaults: Bindings = {
  left: 'ArrowLeft', right: 'ArrowRight', primary: ' ', secondary: 'f', swap: 'v',
}

export const choices = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' ', ...'abcdefghijklmnopqrstuvwxyz0123456789']

export function keyLabel(key: string) {
  const labels: Record<string, string> = {
    ArrowLeft: '←', ArrowRight: '→', ArrowUp: '↑', ArrowDown: '↓', ' ': 'Space',
  }
  return labels[key] ?? key.toUpperCase()
}

export function validBindings(value: unknown): value is Bindings {
  if (!value || typeof value !== 'object') return false
  const keys = actions.map(action => Reflect.get(value, action))
  return keys.every(key => choices.includes(key)) && new Set(keys).size === actions.length
}
