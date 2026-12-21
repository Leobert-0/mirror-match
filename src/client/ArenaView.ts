import { Scale, Scene, Scenes } from 'phaser'
import riverUrl from '../assets/river.png'
import heroesUrl from '../assets/heroes.png'
import { trainingArena as arena, timing } from '../content/training.ts'
import { createPositions, moveHero, type Seat } from '../core/arena.ts'
import { bindKeyboard } from '../input/keyboard.ts'
import { KeyboardHints } from '../ui/KeyboardHints.ts'
import { createClock } from './fixed-clock.ts'
import { HeroView } from './HeroView.ts'
import { project } from './projection.ts'

export class ArenaView extends Scene {
  preload() {
    this.load.image('river', riverUrl)
    this.load.spritesheet('heroes', heroesUrl, { frameWidth: 887, frameHeight: 887 })
  }

  create() {
    if (!this.textures.exists('river') || !this.textures.exists('heroes')) {
      document.querySelector<HTMLElement>('#error')!.hidden = false
      return
    }
    const positions = createPositions(arena)
    const clock = createClock(timing.stepsPerSec, timing.maxStepsPerFrame)
    let viewer: Seat = 'A'
    this.add.image(0, 0, 'river').setOrigin(0).setDisplaySize(arena.width, arena.height)
    const heroes = { A: HeroView(this, 'A'), B: HeroView(this, 'B') }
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
      clock.advance(deltaMs, stepSec => moveHero(arena, positions, viewer, direction, stepSec))
      heroes.A(project(positions.A, viewer, arena.height), viewer)
      heroes.B(project(positions.B, viewer, arena.height), viewer)
      hints.showMovement(direction)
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
