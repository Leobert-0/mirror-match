import type { GameObjects, Scene } from 'phaser'
import type { Seat } from '../core/arena.ts'
import type { Shot } from '../core/projectiles.ts'
import { colors, tint } from '../ui/tokens.ts'
import { project, projectDirection } from './projection.ts'

export function ProjectileView(scene: Scene, height: number) {
  const bodies = new Map<number, GameObjects.Graphics>()
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
  return (shots: readonly Shot[], viewer: Seat) => {
    for (const [id, body] of bodies) {
      if (!shots.some(shot => shot.id === id)) {
        body.destroy()
        bodies.delete(id)
      }
    }
    for (const shot of shots) {
      const body = bodies.get(shot.id) ?? scene.add.graphics()
      bodies.set(shot.id, body)
      const point = project(shot.position, viewer, height)
      const direction = projectDirection(shot.direction, viewer)
      body.setPosition(point.x, point.y).setRotation(Math.atan2(direction.x, -direction.y))
      body.setScale(shot.radius / 11)
      const core = tint(shot.owner === viewer ? colors.local : colors.rival)
      const ink = tint(colors.backing)
      body.clear()
      if (!reduced.matches) {
        body.fillStyle(ink).fillRoundedRect(-5, 11, 10, 15, 4).fillCircle(0, 32, 4)
        body.fillStyle(core).fillRoundedRect(-3, 13, 6, 11, 3).fillCircle(0, 32, 2)
      }
      body.fillStyle(ink).fillTriangle(0, -18, -12, 2, 12, 2).fillCircle(0, 2, 12)
      body.fillStyle(core).fillTriangle(0, -12, -8, 2, 8, 2).fillCircle(0, 2, 8)
      body.fillStyle(tint(colors.text)).fillCircle(0, 1, 4)
    }
  }
}
