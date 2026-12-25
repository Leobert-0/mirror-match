import type { Scene } from 'phaser'
import type { Point } from '../core/arena.ts'
import { colors, tint } from './tokens.ts'

// Scale only the plate in compact arenas. Keep both ends inside the field.
export function platePosition(position: Point, local: boolean, width: number, scale: number) {
  const half = 66 * scale
  const offset = local ? 82 + 18 * (scale - 1) : -86 + 7 * (scale - 1)
  return { x: Math.max(half, Math.min(width - half, position.x)), y: position.y + offset }
}

export function HeroStatus(scene: Scene, maxHp: number, rival: string) {
  const plate = scene.add.graphics()
  plate.fillStyle(tint(colors.backing)).fillRoundedRect(-66, -18, 132, 36, 7)
  plate.fillStyle(tint(colors.track)).fillRoundedRect(-58, 6, 116, 7, 3)
  const loss = scene.add.rectangle(-58, 6, 116, 7, tint(colors.text)).setOrigin(0)
  const fill = scene.add.rectangle(-58, 6, 116, 7, tint(colors.health)).setOrigin(0)
  const style = { fontFamily: 'system-ui, sans-serif', fontSize: '17px', fontStyle: 'bold' }
  const label = scene.add.text(-58, -7, '', style).setOrigin(0, 0.5)
  const value = scene.add.text(58, -7, '', { ...style, color: colors.text }).setOrigin(1, 0.5)
  const warning = scene.add.text(-10, -7, '!', { ...style, color: colors.primary }).setOrigin(0.5)
  const group = scene.add.container(0, 0, [plate, loss, fill, label, value, warning]).setDepth(2)
  let previousHp = maxHp
  let trailingHp = maxHp

  return (position: Point, local: boolean, hp: number, elapsedMs: number, reduced: boolean, scale: number) => {
    const center = platePosition(position, local, scene.scale.width, scale)
    group.setScale(scale).setPosition(center.x, center.y)
    label.setText(local ? 'YOU' : rival)
    const color = local ? colors.local : colors.rival
    if (label.style.color !== color) label.setColor(color)
    value.setText(`${hp} HP`)
    const low = hp > 0 && hp <= maxHp / 4
    warning.setVisible(low)
    fill.setFillStyle(tint(low ? colors.primary : colors.health))
    fill.setScale(hp / maxHp, 1)
    // Only the white segment lingers. The number and fill change on contact.
    if (reduced || hp >= maxHp || hp > previousHp) trailingHp = hp
    else if (hp === previousHp) trailingHp = Math.max(hp, trailingHp - maxHp * elapsedMs / 1200)
    loss.setScale(trailingHp / maxHp, 1)
    previousHp = hp
  }
}
