import type { Scene } from 'phaser'
import type { Point } from '../core/arena.ts'
import { colors, tint } from './tokens.ts'

export function HeroStatus(scene: Scene, maxHp: number) {
  const plate = scene.add.graphics()
  plate.fillStyle(tint(colors.backing)).fillRoundedRect(-66, -18, 132, 36, 7)
  plate.fillStyle(tint(colors.track)).fillRoundedRect(-58, 6, 116, 7, 3)
  const fill = scene.add.rectangle(-58, 6, 116, 7, tint(colors.health)).setOrigin(0)
  const style = { fontFamily: 'system-ui, sans-serif', fontSize: '17px', fontStyle: 'bold' }
  const label = scene.add.text(-58, -7, '', style).setOrigin(0, 0.5)
  const value = scene.add.text(58, -7, '', { ...style, color: colors.text }).setOrigin(1, 0.5)
  const group = scene.add.container(0, 0, [plate, fill, label, value]).setDepth(2)

  return (position: Point, local: boolean, hp: number) => {
    group.setPosition(position.x, position.y + (local ? 82 : -86))
    label.setText(local ? 'YOU' : 'RIVAL')
    const color = local ? colors.local : colors.rival
    if (label.style.color !== color) label.setColor(color)
    value.setText(`${hp} HP`)
    fill.setScale(Math.max(0, Math.min(1, hp / maxHp)), 1)
  }
}
