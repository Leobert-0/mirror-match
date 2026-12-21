import type { Scene } from 'phaser'
import { colors, tint } from './tokens.ts'

// Identity only until health exists.
export function HeroStatus(scene: Scene, local: boolean) {
  const color = local ? colors.local : colors.rival
  const width = local ? 64 : 82
  const plate = scene.add.graphics()
  plate.fillStyle(tint(colors.backing))
  const height = local ? 26 : 30
  plate.fillRoundedRect(-width / 2, -height / 2, width, height, 6)
  if (!local) {
    plate.fillTriangle(-11, 13, 11, 13, 0, 25)
    plate.fillStyle(tint(color))
    plate.fillTriangle(-6, 15, 6, 15, 0, 21)
  }
  const text = scene.add.text(0, -1, local ? 'YOU' : 'RIVAL', {
    fontFamily: 'system-ui, sans-serif', fontSize: '17px', fontStyle: 'bold', color,
  }).setOrigin(0.5)
  return scene.add.container(0, local ? 77 : -87, [plate, text])
}
