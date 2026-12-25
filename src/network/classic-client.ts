import { Client } from '@colyseus/sdk'
import { skillState } from '../core/abilities.ts'
import type { Movement } from '../core/arena.ts'
import type { MatchView } from '../core/match.ts'
import { classicPort, classicVersion, type Frame, type Intent, type Lobby } from './classic.ts'

export async function connectClassic(code: string, update: (lobby: Lobby) => void, closed: () => void) {
  const client = new Client(`ws://127.0.0.1:${classicPort}`)
  const options = { version: classicVersion }
  const room = code ? await client.joinById(code, options) : await client.create('classic', options)
  room.reconnection.enabled = false
  room.onMessage<Lobby>('lobby', update)
  let connected = true
  room.onLeave.once(() => {
    connected = false
    closed()
  })
  let movement: Movement = 0
  let sequence = 0
  let latest: Frame | undefined
  let displayed: Frame | undefined
  return {
    code: room.roomId,
    ready: () => room.send('ready'),
    leave: () => room.leave(),
    presented() { displayed = latest },
    input(direction: Movement, slot?: number) {
      if (!connected || !displayed || displayed.round !== latest?.round ||
          (slot === undefined && direction === movement)) return
      movement = direction
      const intent: Intent = { round: displayed.round, seenStep: displayed.step, sequence: ++sequence, movement }
      if (slot !== undefined) intent.slot = slot
      room.send('input', intent)
    },
    receive(show: (view: MatchView, events: Frame['events']) => void) {
      return room.onMessage<Frame>('frame', frame => {
        if (latest && (frame.round < latest.round ||
            (frame.round === latest.round && frame.step <= latest.step))) return
        latest = frame
        show({
          ...frame,
          skillState: (seat, slot) => skillState(frame.duel.readySteps[seat], slot,
            frame.duel.step, frame.phase.kind === 'active'),
        }, frame.events)
      })
    },
  }
}

export type Connection = Awaited<ReturnType<typeof connectClassic>>
