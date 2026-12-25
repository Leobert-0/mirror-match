import type { Scene } from 'phaser'
import type { Hero } from '../core/abilities.ts'
import type { Point, Seat } from '../core/arena.ts'
import { HeroStatus } from '../ui/HeroStatus.ts'
import { colors, tint } from '../ui/tokens.ts'

export function HeroView(scene: Scene, seat: Seat, hero: Hero, classic = false) {
  const knight = hero.id === 'knight'
  const shadow = scene.add.ellipse(0, 48, 86, 20, tint(colors.backing), 0.36)
  const ring = scene.add.ellipse(0, 48, 96, 25)
    .setStrokeStyle(3, tint(colors.local))
  // Align the torso with the body center despite the trailing plume and bent hat.
  const actor = scene.add.image(0, 0, 'heroes', knight ? 0 : 1)
    .setOrigin(knight ? 0.57 : 0.45, 0.54)
    .setDisplaySize(108, 108)
  const status = HeroStatus(scene, hero.maxHp, classic ? (seat === 'A' ? 'P1' : 'P2') : 'AI')
  const group = scene.add.container(0, 0, [shadow, ring, actor])

  return (position: Point, viewer: Seat, hp: number, elapsedMs: number, reduced: boolean, plateScale: number) => {
    group.setPosition(position.x, position.y)
    ring.setVisible(viewer === seat)
    status(position, viewer === seat, hp, elapsedMs, reduced, plateScale)
  }
}
