export const colors = {
  backing: '#101B2D',
  panel: '#192D43',
  text: '#F5FBFF',
  muted: '#C0D1E2',
  focus: '#FFFFFF',
  primary: '#FFD172',
  local: '#61F2F7',
  rival: '#FF8D7A',
  health: '#8AE69B',
  track: '#25394B',
} as const

export function tint(hex: string) {
  return Number.parseInt(hex.slice(1), 16)
}
