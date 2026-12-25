import { Room, type Client } from '@colyseus/core'
import { timing, trainingArena } from '../src/content/training.ts'
import type { Movement, Seat } from '../src/core/arena.ts'
import { createMatch, type Match } from '../src/core/match.ts'
import { classicVersion, validIntent, type Frame, type Lobby } from '../src/network/classic.ts'

type Player = {
  seat: Seat
  ready: boolean
  sequence: number
  movement: Movement
  slot?: number
}

export class ClassicRoom extends Room {
  private readonly players = new Map<Client, Player>()
  private match?: Match

  override async onCreate() {
    this.maxClients = 2
    this.maxMessagesPerSecond = 120
    await this.setPrivate()
    this.onMessage('ready', client => this.ready(client))
    this.onMessage('input', (client, data: unknown) => {
      const player = this.players.get(client)
      if (!this.match || !player || !validIntent(data) || data.sequence <= player.sequence) return
      player.sequence = data.sequence
      player.movement = data.movement
      if (data.slot !== undefined && player.slot === undefined &&
          this.match.skillState(player.seat, data.slot).kind === 'ready') {
        player.slot = data.slot
      }
    })
  }

  override onAuth(_client: Client, options: unknown) {
    return !this.match && !!options && typeof options === 'object' &&
      'version' in options && options.version === classicVersion
  }

  override onJoin(client: Client) {
    const seat = Array.from(this.players.values()).some(p => p.seat === 'A') ? 'B' : 'A'
    this.players.set(client, { seat, ready: false, sequence: 0, movement: 0 })
    this.showLobby()
  }

  override onLeave(client: Client) {
    if (!this.players.delete(client)) return
    if (this.match) {
      // No replacement or forfeit in this trial. Never overwrite a sealed result.
      if (this.match.phase.kind === 'countdown' || this.match.phase.kind === 'active') {
        this.setTimestep()
        void this.disconnect()
      }
      return
    }
    for (const player of this.players.values()) player.ready = false
    this.showLobby()
  }

  private showLobby() {
    const seats: Lobby['seats'] = { A: 'open', B: 'open' }
    for (const player of this.players.values()) seats[player.seat] = player.ready ? 'ready' : 'joined'
    for (const [client, player] of this.players) {
      client.send('lobby', { viewer: player.seat, seats } satisfies Lobby)
    }
  }

  private ready(client: Client) {
    const player = this.players.get(client)
    if (!player || player.ready || this.match || this.players.size !== 2) return
    player.ready = true
    this.showLobby()
    const [first, second] = this.players.values()
    if (!first?.ready || !second?.ready) return

    void this.lock()
    const match = this.match = createMatch(trainingArena, timing)
    const actions = { [first.seat]: first, [second.seat]: second }
    const publish = (events: Frame['events']) => {
      const { duel, phase, step, countdown, starting } = match
      this.broadcast('frame', { duel, phase, step, countdown, starting, events } satisfies Frame)
    }
    publish([])
    this.setFixedTimestep(() => {
      const events = match.advance(actions)
      first.slot = second.slot = undefined
      if (match.step % 2 === 0 || events.length || match.phase.kind === 'results') publish(events)
      if (match.phase.kind === 'results') this.setTimestep()
    }, timing.stepsPerSec)
  }
}
