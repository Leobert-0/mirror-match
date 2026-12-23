import type { Preferences } from './preferences.ts'
import type { Cue } from './combat-feedback.ts'

// Original one-shot tones. Each note gives start/end Hz, duration and delay in seconds.
type Note = readonly [number, number, number, number]
const tones: Record<Cue, readonly Note[]> = {
  play: [[330, 660, 0.12, 0]],
  count: [[392, 392, 0.09, 0]],
  fight: [[523, 523, 0.1, 0], [784, 784, 0.24, 0.08]],
  launch: [[740, 230, 0.13, 0]],
  hit: [[155, 45, 0.18, 0], [290, 75, 0.07, 0]],
  block: [[1050, 900, 0.16, 0], [1580, 1470, 0.24, 0.012]],
  VICTORY: [[523, 523, 0.2, 0], [659, 659, 0.2, 0.12], [784, 784, 0.38, 0.24]],
  DEFEAT: [[330, 294, 0.24, 0], [247, 165, 0.45, 0.18]],
  DRAW: [[392, 392, 0.18, 0], [392, 392, 0.22, 0.2]],
}

export function createCombatAudio(settings: Preferences, persist: () => void) {
  const button = document.querySelector<HTMLButtonElement>('#sound')!
  const voices = new Set<OscillatorNode>()
  let lastVolume = settings.volume || 100
  let context: AudioContext | undefined

  function stop() {
    for (const voice of voices) voice.stop()
    voices.clear()
  }

  function update() {
    const enabled = settings.volume > 0 && !button.disabled
    if (!enabled) stop()
    button.setAttribute('aria-pressed', String(enabled))
    button.title = button.disabled ? 'Sound unavailable' : enabled ? 'Mute sound' : 'Enable sound'
    button.setAttribute('aria-label', button.disabled ? 'Sound unavailable' : 'Sound effects')
  }

  function unavailable() {
    button.disabled = true
    update()
  }

  // Called directly from a user gesture. Never wait for audio to start the duel.
  function unlock() {
    if (button.disabled || !settings.volume) return
    try {
      context ??= new AudioContext()
      if (context.state !== 'running') void context.resume().catch(unavailable)
    } catch {
      unavailable()
    }
  }

  function play(cue: Cue) {
    if (!settings.volume || button.disabled || context?.state !== 'running') return
    try {
      const now = context.currentTime
      for (const [from, to, duration, delay] of tones[cue]) {
        const at = now + delay
        const voice = context.createOscillator()
        const gain = context.createGain()
        voice.type = cue === 'block' ? 'sine' : 'triangle'
        voice.frequency.setValueAtTime(from, at)
        voice.frequency.exponentialRampToValueAtTime(to, at + duration)
        gain.gain.setValueAtTime(0, at)
        gain.gain.linearRampToValueAtTime(0.07 * settings.volume / 100, at + 0.006)
        gain.gain.exponentialRampToValueAtTime(0.0001, at + duration)
        voice.connect(gain).connect(context.destination)
        voice.onended = () => voices.delete(voice)
        voice.start(at)
        voice.stop(at + duration)
        voices.add(voice)
      }
    } catch {
      unavailable()
    }
  }

  button.onclick = event => {
    if (event.detail > 0) button.blur()
    if (settings.volume) {
      lastVolume = settings.volume
      settings.volume = 0
    } else settings.volume = lastVolume
    update()
    persist()
    if (settings.volume) {
      unlock()
      play('play')
    }
  }
  update()
  return {
    play, stop, unlock, update,
    destroy() {
      button.onclick = null
      stop()
      void context?.close().catch(() => {})
    },
  }
}

export type CombatAudio = ReturnType<typeof createCombatAudio>
