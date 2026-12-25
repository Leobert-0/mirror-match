import { Room, type Client } from '@colyseus/core'
import { timing } from '../src/content/training.ts'
import type { Seat } from '../src/core/arena.ts'
import { classicVersion, reconnectSeconds, type Lobby, type RoundStatus } from '../src/network/classic.ts'
import { classicRound } from './classic-round.ts'

type Player = {
  seat: Seat
  ready: boolean
  away: boolean
  rematch: boolean
}

export class ClassicRoom extends Room {
  private readonly players = new Map<Client, Player>()
  private game?: ReturnType<typeof classicRound>

  override async onCreate() {
    this.maxClients = 2
    this.maxMessagesPerSecond = 120
    await this.setPrivate()
    this.onMessage('ready', client => this.ready(client))
    this.onMessage('rematch', (client, round: unknown) => {
      const player = this.players.get(client)
      if (!player || !this.game || round !== this.game.round ||
          this.game.match.phase.kind !== 'results' || !this.bothPresent()) return
      player.rematch = true
      if (Array.from(this.players.values()).every(p => p.rematch)) this.startRound(round + 1)
      else this.showStatus()
    })
    this.onMessage('input', (client, data: unknown) => {
      const player = this.players.get(client)
      if (player && !player.away) this.game?.input(player.seat, data)
    })
  }

  override onAuth(_client: Client, options: unknown) {
    return !this.game && !!options && typeof options === 'object' &&
      'version' in options && options.version === classicVersion
  }

  override onJoin(client: Client) {
    const seat = Array.from(this.players.values()).some(p => p.seat === 'A') ? 'B' : 'A'
    this.players.set(client, { seat, ready: false, away: false, rematch: false })
    this.showLobby()
  }

  override onDrop(client: Client) {
    const player = this.players.get(client)
    if (!player || !this.game) return
    player.away = true
    this.game.stop(player.seat)
    for (const p of this.players.values()) p.rematch = false
    this.showStatus()
    // Colyseus calls onLeave if the reserved seat expires.
    this.allowReconnection(client, reconnectSeconds)
  }

  override onReconnect(client: Client) {
    // The SDK has already proved possession of the rotating reconnection token.
    const previous = Array.from(this.players.keys()).find(c => c.sessionId === client.sessionId)
    const player = previous && this.players.get(previous)
    if (!previous || !player?.away || !this.game) throw new Error('Seat unavailable')
    this.players.delete(previous)
    player.away = false
    this.players.set(client, player)
    client.send('restore', this.game.frame())
    this.showStatus()
  }

  override onLeave(client: Client) {
    if (!this.players.delete(client)) return
    if (this.game) {
      const { phase } = this.game.match
      if (phase.kind === 'countdown' || phase.kind === 'active') {
        this.setTimestep()
        void this.disconnect()
      } else this.showStatus()
      return
    }
    for (const player of this.players.values()) player.ready = false
    this.showLobby()
  }

  private bothPresent() {
    return this.players.size === 2 && Array.from(this.players.values()).every(p => !p.away)
  }

  private showStatus() {
    if (!this.game) return
    const seats: RoundStatus['seats'] = { A: 'left', B: 'left' }
    for (const p of this.players.values()) {
      seats[p.seat] = p.away ? 'away' : p.rematch ? 'requested' : 'here'
    }
    this.broadcast('status', { round: this.game.round, seats } satisfies RoundStatus)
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
    this.startRound(1)
  }

  private startRound(round: number) {
    for (const p of this.players.values()) p.rematch = false
    const game = this.game = classicRound(round)
    this.broadcast('frame', game.frame())
    this.setFixedTimestep(() => {
      if (game.match.phase.kind === 'results') return
      const frame = game.advance()
      if (frame) this.broadcast('frame', frame)
      if (frame?.phase.kind === 'results') this.setTimestep()
    }, timing.stepsPerSec)
  }
}
