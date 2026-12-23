import type { GameObjects, Scene } from 'phaser'
import type { Seat } from '../core/arena.ts'
import type { ShotEvent } from '../core/projectiles.ts'
import { colors, tint } from '../ui/tokens.ts'
import { project } from './projection.ts'

export function ImpactView(scene: Scene, width: number, height: number) {
  const active = new Map<number, {
    event: ShotEvent
    mark: GameObjects.Container
    text: GameObjects.Text
    leftMs: number
  }>()
  function show(event: ShotEvent) {
    if (event.kind === 'launch' || active.has(event.id)) return
    const blocked = event.kind === 'block'
    const color = blocked ? colors.text : colors.rival
    const rays = scene.add.graphics()
    for (const [size, stroke] of [[10, colors.backing], [5, color]] as const) {
      rays.lineStyle(size, tint(stroke))
      for (const side of [-1, 1]) {
        rays.lineBetween(6 * side, -6, 20 * side, -20)
        if (blocked) rays.lineBetween(12 * side, 0, 35 * side, -6)
        else rays.lineBetween(6 * side, 6, 20 * side, 20)
      }
      if (blocked) rays.lineBetween(0, -12, 0, -30)
    }
    const text = scene.add.text(0, 0, blocked ? 'Blocked' : 'Hit', {
      fontFamily: 'system-ui, sans-serif', fontSize: '21px', fontStyle: 'bold', color,
      stroke: colors.backing, strokeThickness: 6,
    }).setOrigin(0.5)
    const mark = scene.add.container(0, 0, [rays, text]).setDepth(1)
    active.set(event.id, { event, mark, text, leftMs: blocked ? 520 : 400 })
  }

  return {
    show,
    clear() {
      for (const effect of active.values()) effect.mark.destroy()
      active.clear()
    },
    update(viewer: Seat, elapsedMs: number) {
      for (const [id, effect] of active) {
        if (effect.leftMs <= 0) {
          effect.mark.destroy()
          active.delete(id)
          continue
        }
        const { x, y } = project(effect.event.point, viewer, height)
        effect.mark.setPosition(x, y)
        if (effect.event.kind === 'hit' && effect.event.owner !== viewer) {
          // Keep the incoming hit label below the local arrow's sweep.
          effect.text.setPosition(x < 80 ? 52 : -52, 8)
        } else {
          const offset = Math.max(50, Math.min(width - 50, x)) - x
          effect.text.setPosition(offset, effect.event.kind === 'block' ? -46 : 38)
        }
        effect.leftMs -= elapsedMs
      }
    },
  }
}
