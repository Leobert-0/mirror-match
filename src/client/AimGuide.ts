import type { Scene } from 'phaser'
import type { Point } from '../core/arena.ts'
import { colors, tint } from '../ui/tokens.ts'

export function AimGuide(scene: Scene) {
  const guide = scene.add.graphics()
  const ink = tint(colors.backing)
  const cyan = tint(colors.local)

  // The outer tip includes the stroke join. Leave room at both track ends.
  for (const [width, color] of [[10, ink], [5, cyan]] as const) {
    guide.lineStyle(width, color)
    guide.lineBetween(0, -5, 0, -29)
    guide.beginPath()
    guide.moveTo(0, -53)
    guide.lineTo(13, -23)
    guide.lineTo(0, -29)
    guide.lineTo(-13, -23)
    guide.closePath()
    guide.strokePath()
  }
  guide.fillStyle(ink).fillCircle(0, 0, 9)
  guide.lineStyle(3, cyan).strokeCircle(0, 0, 5)

  return (origin: Point, direction: Point, visible: boolean) => {
    guide.setVisible(visible)
    guide.setPosition(origin.x, origin.y)
    guide.setRotation(Math.atan2(direction.x, -direction.y))
  }
}
