import type { GameObjects, Scene } from 'phaser'
import type { Positions, Seat } from '../core/arena.ts'
import type { ShotEvent } from '../core/projectiles.ts'
import { platePosition } from '../ui/HeroStatus.ts'
import { colors, tint } from '../ui/tokens.ts'
import { project } from './projection.ts'

const durationMs = { launch: 160, hit: 480, block: 540, miss: 620 }

export function ImpactView(scene: Scene, width: number, height: number, shieldY: number) {
  const active = new Set<{
    event: ShotEvent
    mark: GameObjects.Graphics
    text?: GameObjects.Text
    ageMs?: number
    row: number
  }>()

  function show(event: ShotEvent) {
    const { kind } = event
    if (kind === 'miss') {
      for (const effect of active) {
        if (effect.event.kind === kind && effect.event.owner === event.owner) {
          effect.ageMs = 0
          return
        }
      }
    }
    const mark = scene.add.graphics().setDepth(1)
    if (kind === 'launch') {
      mark.lineStyle(6, tint(colors.backing)).strokeCircle(0, 0, 16)
      mark.lineStyle(3, tint(colors.primary)).strokeCircle(0, 0, 16)
      active.add({ event, mark, row: 0 })
      return
    }
    const color = kind === 'hit' ? colors.rival : colors.text
    if (kind !== 'miss') {
      for (const [size, stroke] of [[10, colors.backing], [5, color]] as const) {
        mark.lineStyle(size, tint(stroke))
        for (const side of [-1, 1]) {
          mark.lineBetween(6 * side, -6, 20 * side, -20)
          if (kind === 'block') mark.lineBetween(12 * side, 0, 35 * side, -6)
          else mark.lineBetween(6 * side, 6, 20 * side, 20)
        }
        if (kind === 'block') mark.lineBetween(0, -12, 0, -30)
      }
    }
    const label = kind === 'hit' ? (event.damage ? `Hit −${event.damage}` : 'Hit')
      : kind === 'block' ? 'Blocked' : 'Miss'
    const text = scene.add.text(0, 0, label, {
      fontFamily: 'system-ui, sans-serif', fontSize: '23px', fontStyle: 'bold', color,
      stroke: colors.backing, strokeThickness: 6,
    }).setOrigin(0.5).setDepth(2)
    // Keep each label in its own row until it expires, even for simultaneous hits.
    let row = 0
    const used = new Set<number>()
    for (const other of active) {
      if (other.event.kind === kind && (kind === 'block' || other.event.owner === event.owner)) {
        used.add(other.row)
      }
    }
    while (used.has(row)) row++
    active.add({ event, mark, text, row })
  }

  function remove(effect: { mark: GameObjects.Graphics; text?: GameObjects.Text }) {
    effect.mark.destroy()
    effect.text?.destroy()
  }

  return {
    show,
    clear() {
      active.forEach(remove)
      active.clear()
    },
    update(viewer: Seat, positions: Positions, elapsedMs: number, reduced: boolean, plateScale: number) {
      for (const effect of active) {
        const { event, mark, text, row } = effect
        const { kind, owner } = event
        effect.ageMs = effect.ageMs === undefined ? 0 : effect.ageMs + elapsedMs
        const progress = effect.ageMs / durationMs[kind]
        if (progress >= 1 || (reduced && kind === 'launch')) {
          remove(effect)
          active.delete(effect)
          continue
        }

        const { x, y } = project(event.point, viewer, height)
        const spread = kind === 'launch' ? progress : Math.min(1, progress * 3)
        mark.setPosition(x, y).setScale(reduced ? 1 : 0.65 + spread * (kind === 'launch' ? 1 : 0.55))
        mark.setAlpha(reduced ? 1 : 1 - progress * progress)
        if (!text) continue
        if (kind === 'miss') {
          // A miss belongs to the shooter. Never put a false impact on the arena edge.
          const hero = project(positions[owner], viewer, height)
          const plate = platePosition(hero, owner === viewer, width, plateScale)
          const side = plate.x < 150 * plateScale ? 1 : -1
          text.setScale(plateScale).setPosition(plate.x + side * 108 * plateScale, plate.y)
        } else if (kind === 'block') {
          const center = project({ x, y: shieldY }, viewer, height)
          text.setPosition(Math.max(58, Math.min(width - 58, x)), center.y - 64 - row * 30)
        } else {
          // Keep the number on the arena side of the plate, clear of the sweep.
          const target = owner === 'A' ? 'B' : 'A'
          const hero = project(positions[target], viewer, height)
          const side = hero.x < 180 ? 1 : -1
          const offset = (target === viewer ? 1 : -1) * (12 - 30 * row)
          text.setPosition(hero.x + side * 120, hero.y + offset)
        }
      }
    },
  }
}
