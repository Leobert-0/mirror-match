import { Scale, Scene, Scenes } from 'phaser'
import riverUrl from '../assets/river.png'
import heroesUrl from '../assets/heroes.png'
import blockerUrl from '../assets/shield.svg?no-inline'
import { timing } from '../content/training.ts'
import { launchPose, type DuelRules } from '../core/duel.ts'
import type { CombatAudio } from './combat-audio.ts'
import { createFeedback } from './combat-feedback.ts'
import { createTrainingMatch } from './training-match.ts'
import { bindKeyboard } from '../input/keyboard.ts'
import { KeyboardHints } from '../ui/KeyboardHints.ts'
import { MatchPanels } from '../ui/MatchPanels.ts'
import { createClock } from './fixed-clock.ts'
import { HeroView } from './HeroView.ts'
import { AimGuide } from './AimGuide.ts'
import { BlockerView } from './BlockerView.ts'
import { ProjectileView } from './ProjectileView.ts'
import { ImpactView } from './ImpactView.ts'
import { project, projectDirection } from './projection.ts'

export class ArenaView extends Scene {
  private readonly arena: DuelRules

  private readonly audio: CombatAudio

  constructor(arena: DuelRules, audio: CombatAudio) {
    super('arena')
    this.arena = arena
    this.audio = audio
  }

  preload() {
    this.load.image('river', riverUrl)
    this.load.svg('blocker', blockerUrl)
    this.load.spritesheet('heroes', heroesUrl, { frameWidth: 887, frameHeight: 887 })
  }

  create() {
    const { arena, audio } = this
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    const loading = document.querySelector<HTMLElement>('#loading')!
    let training: ReturnType<typeof createTrainingMatch>
    try {
      if (!['river', 'heroes', 'blocker'].every(key => this.textures.exists(key))) {
        throw new Error('Required arena texture failed to load')
      }
      training = createTrainingMatch('A', arena)
    } catch (error) {
      console.error('Arena initialization failed', error)
      loading.hidden = true
      document.querySelector<HTMLElement>('#error')!.hidden = false
      return
    }
    let clock = createClock(timing.stepsPerSec, timing.maxStepsPerFrame)
    this.add.image(0, 0, 'river').setOrigin(0).setDisplaySize(arena.width, arena.height)
    const blocker = BlockerView(this, arena.blocker.radius)
    const heroes = {
      A: HeroView(this, 'A', arena.heroes.A),
      B: HeroView(this, 'B', arena.heroes.B),
    }
    const guide = AimGuide(this)
    const projectiles = ProjectileView(this, arena.height)
    const impacts = ImpactView(this, arena.width, arena.height, arena.blocker.y)
    let feedback = createFeedback(impacts.show, audio.play)
    const ready = (slot: number) => training.match.skillState(training.viewer, slot).kind === 'ready'
    const keyboard = bindKeyboard(swapSeat, ready, () => clock.paused)
    const hints = KeyboardHints(arena, timing.stepsPerSec, swapSeat, keyboard.requestSkill)
    const panels = MatchPanels(replay, resume)

    function interrupt() {
      audio.stop()
      keyboard.clear()
      const phase = training.match.phase.kind
      if (clock.paused || phase === 'ending' || phase === 'results') return
      hints.cancelPress()
      clock.pause()
      panels.setPaused(true)
    }

    function visibilityChanged() {
      if (document.hidden) interrupt()
    }

    function resume() {
      if (!clock.paused || document.hidden) return
      keyboard.clear()
      audio.unlock()
      clock.resume()
      panels.setPaused(false)
    }

    function replay() {
      if (training.match.phase.kind !== 'results') return
      keyboard.clear()
      impacts.clear()
      audio.stop()
      audio.unlock()
      feedback = createFeedback(impacts.show, audio.play)
      training = createTrainingMatch(training.viewer, arena)
      clock = createClock(timing.stepsPerSec, timing.maxStepsPerFrame)
    }

    function swapSeat() {
      if (clock.paused) return
      keyboard.clear()
      hints.showSeat(training.swapSeat())
    }

    const resize = () => {
      hints.place(this.scale.displaySize.height)
      panels.place(this.scale.displaySize.height)
    }
    resize()
    hints.showSeat(training.viewer)
    this.scale.on(Scale.Events.RESIZE, resize)
    window.addEventListener('blur', interrupt)
    document.addEventListener('visibilitychange', visibilityChanged)
    if (document.hidden || !document.hasFocus()) interrupt()

    const update = (_time: number, deltaMs: number) => {
      const direction = keyboard.direction()
      const elapsedMs = clock.advance(deltaMs, () => {
        const events = training.advance({ movement: direction, slot: keyboard.takeSkill() })
        feedback(training.match, training.viewer, events)
      })
      const { match, viewer } = training
      const { duel, phase } = match
      const finished = phase.kind === 'ending' || phase.kind === 'results'
      const body = { x: duel.blocker.value, y: arena.blocker.y }
      blocker(project(body, viewer, arena.height), duel.blocker.direction)
      heroes.A(project(duel.positions.A, viewer, arena.height), viewer, duel.hp.A, elapsedMs, reduced.matches)
      heroes.B(project(duel.positions.B, viewer, arena.height), viewer, duel.hp.B, elapsedMs, reduced.matches)
      const pose = launchPose(arena, duel, viewer)
      guide(project(pose.origin, viewer, arena.height), projectDirection(pose.direction, viewer), !finished)
      projectiles(duel.shots, viewer)
      impacts.update(viewer, duel.positions, elapsedMs, reduced.matches)
      hints.showMovement(finished ? 0 : direction)
      hints.showSkills(match, viewer, keyboard.firing, finished)
      panels.show(match, viewer)
    }
    const showArena = () => {
      loading.hidden = true
      hints.show()
    }
    const cleanup = () => {
      this.events.off(Scenes.Events.SHUTDOWN, cleanup)
      this.events.off(Scenes.Events.DESTROY, cleanup)
      this.events.off(Scenes.Events.UPDATE, showArena)
      this.events.off(Scenes.Events.UPDATE, update)
      this.scale.off(Scale.Events.RESIZE, resize)
      window.removeEventListener('blur', interrupt)
      document.removeEventListener('visibilitychange', visibilityChanged)
      audio.stop()
      keyboard.destroy()
      hints.destroy()
      panels.destroy()
    }
    this.events.once(Scenes.Events.UPDATE, showArena)
    this.events.on(Scenes.Events.UPDATE, update)
    this.events.once(Scenes.Events.SHUTDOWN, cleanup)
    this.events.once(Scenes.Events.DESTROY, cleanup)
  }
}
