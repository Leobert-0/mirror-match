import { CANVAS, Game, Scale } from 'phaser'
import { ArenaView } from './client/ArenaView.ts'
import { trainingArena } from './content/training.ts'
import { colors } from './ui/tokens.ts'
import './ui/arena.css'

for (const [name, color] of Object.entries(colors)) {
  document.documentElement.style.setProperty(`--${name}`, color)
}

function startGame() {
  document.querySelector<HTMLElement>('#start')!.hidden = true
  document.querySelector<HTMLElement>('#loading')!.hidden = false
  new Game({
    type: CANVAS,
    parent: 'arena',
    width: trainingArena.width,
    height: trainingArena.height,
    backgroundColor: colors.backing,
    scale: { mode: Scale.FIT, autoCenter: Scale.CENTER_BOTH },
    fps: { smoothStep: false },
    audio: { noAudio: true },
    input: { keyboard: false, mouse: false, touch: false },
    scene: ArenaView,
  })
}

document.querySelector('#play')!.addEventListener('click', startGame, { once: true })
