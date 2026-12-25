import { Client } from '@colyseus/sdk'
import { skillState } from '../core/abilities.ts'
import type { Movement } from '../core/arena.ts'
import type { MatchView } from '../core/match.ts'
import { timing } from '../content/training.ts'
import { classicPort, classicVersion, type Frame, type Intent, type Lobby, type RoundStatus } from './classic.ts'

export async function connectClassic(code: string, update: (lobby: Lobby) => void, closed: () => void) {
  const client = new Client(`ws://127.0.0.1:${classicPort}`)
  const options = { version: classicVersion }
  const room = code ? await client.joinById(code, options) : await client.create('classic', options)
  room.reconnection.enabled = false
  room.reconnection.minUptime = 0
  room.reconnection.maxDelay = 1000
  room.reconnection.maxEnqueuedMessages = 0
  room.onMessage<Lobby>('lobby', update)
  let connected = true
  let leaving = false
  let roomClosed = false
  room.onLeave.once(() => {
    connected = false
    roomClosed = true
    if (!leaving && latest?.phase.kind !== 'ending' && latest?.phase.kind !== 'results') closed()
  })
  let movement: Movement = 0
  let sequence = 0
  let latest: Frame | undefined
  let displayed: Frame | undefined
  let sentStep = 0
  let status: RoundStatus | undefined
  return {
    code: room.roomId,
    ready: () => room.send('ready'),
    get connected() { return connected },
    get roomClosed() { return roomClosed },
    get status() { return status },
    rematch() {
      if (connected && latest?.phase.kind === 'results') room.send('rematch', latest.round)
    },
    leave() {
      leaving = true
      connected = false
      return room.leave()
    },
    presented() { displayed = latest },
    input(direction: Movement, slot?: number) {
      if (!connected || !displayed || displayed.round !== latest?.round ||
          latest.phase.kind === 'ending' || latest.phase.kind === 'results') return
      const refresh = direction !== 0 && displayed.step - sentStep >= timing.stepsPerSec / 4
      if (slot === undefined && direction === movement && !refresh) return
      sentStep = displayed.step
      movement = direction
      const intent: Intent = { round: displayed.round, seenStep: displayed.step, sequence: ++sequence, movement }
      if (slot !== undefined) intent.slot = slot
      room.send('input', intent)
    },
    receive(show: (view: MatchView, events: Frame['events'], reset: 'round' | 'restore' | undefined) => void,
      interrupt: () => void) {
      const drop = () => {
        connected = false
        displayed = undefined
        interrupt()
      }
      room.onDrop(drop)
      room.onLeave(drop)
      function receive(frame: Frame, restore = false) {
        if (leaving || (!connected && !restore)) return
        if (latest && (frame.round < latest.round || (frame.round === latest.round &&
            (frame.step < latest.step || (!restore && frame.step === latest.step))))) return
        const newRound = latest?.round !== frame.round
        if (newRound || restore) {
          movement = sentStep = 0
          displayed = status = undefined
          if (newRound) sequence = 0
          room.reconnection.enabled = true
          connected = true
        }
        latest = frame
        show({
          ...frame,
          skillState: (seat, slot) => skillState(frame.duel.readySteps[seat], slot,
            frame.duel.step, frame.phase.kind === 'active'),
        }, frame.events, restore ? 'restore' : newRound ? 'round' : undefined)
      }
      const frames = room.onMessage<Frame>('frame', frame => receive(frame))
      const restore = room.onMessage<Frame>('restore', frame => receive(frame, true))
      const presence = room.onMessage<RoundStatus>('status', data => {
        if (data.round === latest?.round) status = data
      })
      return () => {
        frames()
        restore()
        presence()
        room.onDrop.remove(drop)
        room.onLeave.remove(drop)
      }
    },
  }
}

export type Connection = Awaited<ReturnType<typeof connectClassic>>
