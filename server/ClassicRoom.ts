import { Room, type Client } from '@colyseus/core'
import { timing } from '../src/content/training.ts'
import type { Seat } from '../src/core/arena.ts'
import { classicVersion, type Lobby } from '../src/network/classic.ts'
import { classicRound } from './classic-round.ts'

type Player = {
  seat: Seat
  ready: boolean
}

export class ClassicRoom extends Room {
  private readonly players = new Map<Client, Player>()
  private game?: ReturnType<typeof classicRound>

  override async onCreate() {
    this.maxClients = 2
    this.maxMessagesPerSecond = 120
    await this.setPrivate()
    this.onMessage('ready', client => this.ready(client))
    this.onMessage('input', (client, data: unknown) => {
      const player = this.players.get(client)
      if (player) this.game?.input(player.seat, data)
    })
  }

  override onAuth(_client: Client, options: unknown) {
    return !this.game && !!options && typeof options === 'object' &&
      'version' in options && options.version === classicVersion
  }

  override onJoin(client: Client) {
    const seat = Array.from(this.players.values()).some(p => p.seat === 'A') ? 'B' : 'A'
    this.players.set(client, { seat, ready: false })
    this.showLobby()
  }

  override onLeave(client: Client) {
    if (!this.players.delete(client)) return
    if (this.game) {
      // No replacement or forfeit in this trial. Never overwrite a sealed result.
      const { phase } = this.game.match
      if (phase.kind === 'countdown' || phase.kind === 'active') {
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
    if (!player || player.ready || this.game || this.players.size !== 2) return
    player.ready = true
    this.showLobby()
    const [first, second] = this.players.values()
    if (!first?.ready || !second?.ready) return

    void this.lock()
    const game = this.game = classicRound(1)
    this.broadcast('frame', game.frame())
    this.setFixedTimestep(() => {
      if (game.match.phase.kind === 'results') return
      const frame = game.advance()
      if (frame) this.broadcast('frame', frame)
      if (frame?.phase.kind === 'results') this.setTimestep()
    }, timing.stepsPerSec)
  }
}
