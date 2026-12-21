import type { Scene } from 'phaser'
import type { Point, Seat } from '../core/arena.ts'
import { HeroStatus } from '../ui/HeroStatus.ts'
import { colors, tint } from '../ui/tokens.ts'

export function HeroView(scene: Scene, seat: Seat) {
  const shadow = scene.add.ellipse(0, 48, 86, 20, tint(colors.backing), 0.36)
  const ring = scene.add.ellipse(0, 48, 96, 25)
    .setStrokeStyle(3, tint(colors.local))
  // Align the torso with the body center despite the trailing plume and bent hat.
  const actor = scene.add.image(0, 0, 'heroes', seat === 'A' ? 0 : 1)
    .setOrigin(seat === 'A' ? 0.57 : 0.45, 0.54)
    .setDisplaySize(108, 108)
  const you = HeroStatus(scene, true)
  const rival = HeroStatus(scene, false)
  const group = scene.add.container(0, 0, [shadow, ring, actor, you, rival])

  return (position: Point, viewer: Seat) => {
    group.setPosition(position.x, position.y)
    ring.setVisible(viewer === seat)
    you.setVisible(viewer === seat)
    rival.setVisible(viewer !== seat)
  }
}
