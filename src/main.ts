import { CANVAS, Core, Game, Scale } from 'phaser'
import { createCombatAudio } from './client/combat-audio.ts'
import { ArenaView } from './client/ArenaView.ts'
import { trainingArenas } from './content/training.ts'
import { readPreferences, savePreferences } from './client/preferences.ts'
import { SettingsPanel } from './ui/SettingsPanel.ts'
import { ClassicPanel, type ClassicSession } from './ui/ClassicPanel.ts'
import { colors } from './ui/tokens.ts'
import './ui/arena.css'
import './ui/settings.css'
import './ui/classic.css'

for (const [name, color] of Object.entries(colors)) {
  document.documentElement.style.setProperty(`--${name}`, color)
}

const preferences = readPreferences()
const warning = document.querySelector<HTMLElement>('#storage-warning')!
let dismiss: number | undefined
function persist() {
  if (savePreferences(preferences)) return
  warning.textContent = 'Settings apply for this visit only.'
  window.clearTimeout(dismiss)
  dismiss = window.setTimeout(() => { warning.textContent = '' }, 3500)
}
const audio = createCombatAudio(preferences, persist)
const settings = SettingsPanel(preferences, () => {
  audio.update()
  document.body.classList.toggle('reduced', preferences.reduced)
  persist()
})
document.body.classList.toggle('reduced', preferences.reduced)

function startGame(classic?: ClassicSession) {
  audio.unlock()
  audio.play('play')
  document.querySelector('#controls')!.append(settings.button, document.querySelector('#sound')!)
  const fast = document.querySelector<HTMLInputElement>('#fast-route')!.checked
  const arena = fast && !classic ? trainingArenas.fast : trainingArenas.full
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
    scene: new ArenaView(arena, audio, settings, classic),
  })
  game.events.once(Core.Events.DESTROY, audio.destroy)
}

document.querySelector('#play')!.addEventListener('click', () => startGame(), { once: true })
ClassicPanel(startGame)
