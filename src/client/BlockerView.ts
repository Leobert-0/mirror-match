import type { Scene } from 'phaser'
import type { Point } from '../core/arena.ts'
import { colors, tint } from '../ui/tokens.ts'

export function BlockerView(scene: Scene, radius: number) {
  const wake = scene.add.graphics()
  wake.fillStyle(tint(colors.text), 0.9)
  wake.fillRect(-radius - 16, -5, 20, 3)
  wake.fillRect(-radius - 28, 3, 22, 3)
  wake.fillRect(-radius - 16, 10, 24, 3)
  wake.fillRect(-radius - 36, 3, 4, 3)
  const body = scene.add.image(0, 0, 'blocker').setDisplaySize(2 * radius, 2 * radius)
  const group = scene.add.container(0, 0, [wake, body])

  return (position: Point, direction: -1 | 1) => {
    group.setPosition(position.x, position.y)
    wake.setScale(direction, 1)
  }
}
