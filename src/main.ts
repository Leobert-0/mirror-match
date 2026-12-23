import { CANVAS, Core, Game, Scale } from 'phaser'
import { createCombatAudio } from './client/combat-audio.ts'
import { ArenaView } from './client/ArenaView.ts'
import { trainingArenas } from './content/training.ts'
import { colors } from './ui/tokens.ts'
import './ui/arena.css'

for (const [name, color] of Object.entries(colors)) {
  document.documentElement.style.setProperty(`--${name}`, color)
}

const audio = createCombatAudio()

function startGame() {
  audio.unlock()
  audio.play('play')
  document.querySelector('#controls')!.append(document.querySelector('#sound')!)
  const fast = document.querySelector<HTMLInputElement>('#fast-route')!.checked
  const arena = fast ? trainingArenas.fast : trainingArenas.full
  document.querySelector<HTMLElement>('#start')!.hidden = true
  document.querySelector<HTMLElement>('#loading')!.hidden = false
  const game = new Game({
    type: CANVAS,
    parent: 'arena',
    width: arena.width,
    height: arena.height,
    backgroundColor: colors.backing,
    scale: { mode: Scale.FIT, autoCenter: Scale.CENTER_BOTH },
    fps: { smoothStep: false },
    audio: { noAudio: true },
    input: { keyboard: false, mouse: false, touch: false },
    scene: new ArenaView(arena, audio),
  })
  game.events.once(Core.Events.DESTROY, audio.destroy)
}

document.querySelector('#play')!.addEventListener('click', startGame, { once: true })
