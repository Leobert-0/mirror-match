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
import type { Settings } from '../ui/SettingsPanel.ts'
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

  private readonly settings: Settings

  constructor(arena: DuelRules, audio: CombatAudio, settings: Settings) {
    super('arena')
    this.arena = arena
    this.audio = audio
    this.settings = settings
  }

  preload() {
    this.load.image('river', riverUrl)
    this.load.svg('blocker', blockerUrl)
    this.load.spritesheet('heroes', heroesUrl, { frameWidth: 887, frameHeight: 887 })
  }

  create() {
    const { arena, audio, settings } = this
    const { value, button, dialog } = settings
    const portrait = window.matchMedia('(orientation: portrait)')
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
    const scenery = this.add.image(0, 0, 'river').setOrigin(0).setDisplaySize(arena.width, arena.height)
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
    const keyboard = bindKeyboard(value.keys, swapSeat, ready, () => clock.paused || dialog.open || portrait.matches)
    const hints = KeyboardHints(arena, timing.stepsPerSec, swapSeat, keyboard.requestSkill)
    const panels = MatchPanels(replay, resume)

    function clearInput() {
      keyboard.clear()
      hints.cancelPress()
    }

    function applySettings() {
      hints.setKeys(value.keys)
      scenery.setAlpha(value.contrast ? 0.48 : 1)
    }

    function interrupt() {
      audio.stop()
      clearInput()
      const phase = training.match.phase.kind
      if (clock.paused || phase === 'ending' || phase === 'results') return
      clock.pause()
      panels.setPaused(true)
    }

    function visibilityChanged() {
      if (document.hidden) interrupt()
    }

    function resume() {
      if (!clock.paused || document.hidden || portrait.matches || dialog.open) return
      clearInput()
      audio.unlock()
      clock.resume()
      panels.setPaused(false)
    }

    function replay() {
      if (training.match.phase.kind !== 'results' || portrait.matches || dialog.open) return
      clearInput()
      impacts.clear()
      audio.stop()
      audio.unlock()
      feedback = createFeedback(impacts.show, audio.play)
      training = createTrainingMatch(training.viewer, arena)
      clock = createClock(timing.stepsPerSec, timing.maxStepsPerFrame)
    }

    function swapSeat() {
      if (clock.paused || dialog.open || portrait.matches) return
      clearInput()
      hints.showSeat(training.swapSeat())
    }

    function viewportChanged() {
      if (portrait.matches) interrupt()
      else clearInput()
    }
    let plateScale = 1
    const resize = () => {
      const height = this.scale.displaySize.height
      plateScale = height < 480 ? Math.min(1.7, 560 / height) : 1
      hints.place(height)
      panels.place(height)
    }
    resize()
    applySettings()
    button.addEventListener('click', interrupt, true)
    dialog.addEventListener('close', applySettings)
    window.addEventListener('resize', viewportChanged)
    hints.showSeat(training.viewer)
    this.scale.on(Scale.Events.RESIZE, resize)
    window.addEventListener('blur', interrupt)
    document.addEventListener('visibilitychange', visibilityChanged)
    if (document.hidden || !document.hasFocus() || portrait.matches) interrupt()

    const update = (_time: number, deltaMs: number) => {
      const direction = keyboard.direction(hints.padLeft.held, hints.padRight.held)
      const minimal = reduced.matches || value.reduced
      const elapsedMs = clock.advance(deltaMs, () => {
        const events = training.advance({ movement: direction, slot: keyboard.takeSkill() })
        feedback(training.match, training.viewer, events)
      })
      const { match, viewer } = training
      const { duel, phase } = match
      const finished = phase.kind === 'ending' || phase.kind === 'results'
      const body = { x: duel.blocker.value, y: arena.blocker.y }
      blocker(project(body, viewer, arena.height), duel.blocker.direction)
      heroes.A(project(duel.positions.A, viewer, arena.height), viewer, duel.hp.A, elapsedMs, minimal, plateScale)
      heroes.B(project(duel.positions.B, viewer, arena.height), viewer, duel.hp.B, elapsedMs, minimal, plateScale)
      const pose = launchPose(arena, duel, viewer)
      guide(project(pose.origin, viewer, arena.height), projectDirection(pose.direction, viewer), !finished)
      projectiles(duel.shots, viewer, minimal)
      impacts.update(viewer, duel.positions, elapsedMs, minimal, plateScale)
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
      button.removeEventListener('click', interrupt, true)
      dialog.removeEventListener('close', applySettings)
      window.removeEventListener('resize', viewportChanged)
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
