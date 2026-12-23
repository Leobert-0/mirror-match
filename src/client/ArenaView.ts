import { Scale, Scene, Scenes } from 'phaser'
import riverUrl from '../assets/river.png'
import heroesUrl from '../assets/heroes.png'
import blockerUrl from '../assets/shield.svg?no-inline'
import { trainingArena as arena, timing } from '../content/training.ts'
import type { Seat } from '../core/arena.ts'
import { canFire, createDuel, launchPose, stepDuel, type Duel } from '../core/duel.ts'
import { bindKeyboard } from '../input/keyboard.ts'
import { KeyboardHints } from '../ui/KeyboardHints.ts'
import { createClock } from './fixed-clock.ts'
import { HeroView } from './HeroView.ts'
import { AimGuide } from './AimGuide.ts'
import { BlockerView } from './BlockerView.ts'
import { ProjectileView } from './ProjectileView.ts'
import { ImpactView } from './ImpactView.ts'
import { project, projectDirection } from './projection.ts'

export class ArenaView extends Scene {
  preload() {
    this.load.image('river', riverUrl)
    this.load.svg('blocker', blockerUrl)
    this.load.spritesheet('heroes', heroesUrl, { frameWidth: 887, frameHeight: 887 })
  }

  create() {
    let duel: Duel
    try {
      if (!['river', 'heroes', 'blocker'].every(key => this.textures.exists(key))) {
        throw new Error('Required arena texture failed to load')
      }
      duel = createDuel(arena)
    } catch (error) {
      console.error('Arena initialization failed', error)
      document.querySelector<HTMLElement>('#error')!.hidden = false
      return
    }
    const clock = createClock(timing.stepsPerSec, timing.maxStepsPerFrame)
    let viewer: Seat = 'A'
    this.add.image(0, 0, 'river').setOrigin(0).setDisplaySize(arena.width, arena.height)
    const blocker = BlockerView(this, arena.blocker.radius)
    const heroes = { A: HeroView(this, 'A', arena.maxHp), B: HeroView(this, 'B', arena.maxHp) }
    const guide = AimGuide(this)
    const projectiles = ProjectileView(this, arena.height)
    const impacts = ImpactView(this, arena.width, arena.height)
    const keyboard = bindKeyboard(swapSeat)
    const hints = KeyboardHints(swapSeat)

    function swapSeat() {
      keyboard.clear()
      viewer = viewer === 'A' ? 'B' : 'A'
      hints.showSeat(viewer)
    }

    const resize = () => hints.place(this.scale.displaySize.height)
    resize()
    hints.showSeat(viewer)
    this.scale.on(Scale.Events.RESIZE, resize)

    const update = (_time: number, deltaMs: number) => {
      const direction = keyboard.direction()
      clock.advance(deltaMs, stepSec => {
        const events = stepDuel(arena, duel, viewer, direction, stepSec, keyboard.takeFire())
        events.forEach(impacts.show)
      })
      const active = canFire(duel)
      const body = { x: duel.blocker.value, y: arena.blocker.y }
      blocker(project(body, viewer, arena.height), duel.blocker.direction)
      heroes.A(project(duel.positions.A, viewer, arena.height), viewer, duel.hp.A)
      heroes.B(project(duel.positions.B, viewer, arena.height), viewer, duel.hp.B)
      const pose = launchPose(arena, duel, viewer)
      guide(project(pose.origin, viewer, arena.height), projectDirection(pose.direction, viewer), active)
      projectiles(duel.shots, viewer)
      impacts.update(viewer, deltaMs)
      hints.showMovement(direction)
      hints.showFire(keyboard.firing(), active)
    }
    this.events.on(Scenes.Events.UPDATE, update)
    this.events.once(Scenes.Events.SHUTDOWN, () => {
      this.events.off(Scenes.Events.UPDATE, update)
      this.scale.off(Scale.Events.RESIZE, resize)
      keyboard.destroy()
      hints.destroy()
    })
  }
}
