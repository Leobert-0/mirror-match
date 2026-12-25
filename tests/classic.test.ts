import { deepEqual, equal, ok, rejects } from 'node:assert/strict'
import { test } from 'node:test'
import { setTimeout as delay } from 'node:timers/promises'
import { Client, type Room } from '@colyseus/sdk'
import { listenClassic } from '../server/host.ts'
import { classicVersion, validIntent, type Frame, type Lobby, type RoundStatus } from '../src/network/classic.ts'

test('Classic accepts only sequenced directions and known skill slots', () => {
  const input = { round: 1, seenStep: 0, sequence: 1, movement: -1 }
  ok(validIntent(input))
  ok(validIntent({ ...input, slot: 1 }))
  for (const bad of [null, [], {}, { ...input, slot: 2 }, { ...input, sequence: 0 },
    { ...input, seenStep: -1 }, { ...input, round: 0 }, { ...input, seenStep: Infinity },
    { ...input, sequence: 1.5 }, { ...input, movement: 2 }, { ...input, seat: 'B' },
    { ...input, damage: 100 }]) equal(validIntent(bad), false)
})

function observe(room: Room) {
  const lobbies: Lobby[] = []
  const frames: Frame[] = []
  const statuses: RoundStatus[] = []
  const restores: Frame[] = []
  room.onMessage<Lobby>('lobby', lobby => lobbies.push(lobby))
  room.onMessage<Frame>('frame', frame => frames.push(frame))
  room.onMessage<RoundStatus>('status', status => statuses.push(status))
  room.onMessage<Frame>('restore', frame => restores.push(frame))
  return { room, lobbies, frames, statuses, restores }
}

async function waitFor(condition: () => boolean) {
  for (let i = 0; i < 500; i++) {
    if (condition()) return
    await delay(10)
  }
  throw new Error('Timed out waiting for Classic room update')
}

test('Classic private room requires two compatible, ready seats and starts once', { timeout: 15000 }, async t => {
  const server = await listenClassic(0)
  server.simulateLatency(100)
  t.after(() => server.gracefullyShutdown(false))
  const address = server.transport.server?.address()
  ok(address && typeof address === 'object')
  const client = () => new Client(`ws://127.0.0.1:${address.port}`)
  const options = { version: classicVersion }
  const a = observe(await client().create('classic', options))
  const code = a.room.roomId
  await waitFor(() => a.lobbies.length > 0)
  deepEqual(a.lobbies[0], { viewer: 'A', seats: { A: 'joined', B: 'open' } })
  await rejects(client().join('classic', options))
  await rejects(client().joinById(code, { version: 'old' }))
  const guest = observe(await client().joinById(code, options))
  await waitFor(() => guest.lobbies.length > 0)
  equal(guest.lobbies[0]?.viewer, 'B')
  a.room.send('ready')
  a.room.send('ready')
  await waitFor(() => guest.lobbies.at(-1)?.seats.A === 'ready')
  equal(a.frames.length, 0)
  await guest.room.leave()
  await waitFor(() => a.lobbies.at(-1)?.seats.B === 'open')
  equal(a.lobbies.at(-1)?.seats.A, 'joined')
  const b = observe(await client().joinById(code, options))
  await waitFor(() => b.lobbies.length > 0)
  await rejects(client().joinById(code, options))
  b.room.send('ready')
  await waitFor(() => a.lobbies.at(-1)?.seats.B === 'ready')
  equal(b.frames.length, 0)
  a.room.send('ready')
  await waitFor(() => a.frames.length > 0 && b.frames.length > 0)
  deepEqual(a.frames[0], b.frames[0])
  equal(a.frames[0]?.step, 0)
  equal(a.frames[0]?.countdown, 3)
  b.room.send('ready')
  const first = { round: 1, seenStep: 0, sequence: 1 }
  a.room.send('input', { ...first, movement: -1, slot: 0 })
  a.room.send('input', { ...first, movement: 1 })
  b.room.send('input', { ...first, movement: 1, slot: 1 })
  await waitFor(() => a.frames.some(f => f.step >= 98))
  a.room.send('input', { round: 1, seenStep: 98, sequence: 2, movement: -1 })
  b.room.send('input', { round: 1, seenStep: 98, sequence: 2, movement: 1 })
  await waitFor(() => a.frames.some(f => f.step >= 364) && b.frames.some(f => f.step >= 364))
  for (const { frames } of [a, b]) {
    equal(frames.filter(f => f.step === 0).length, 1)
    ok(frames.every(f => !f.events.length && !f.duel.shots.length))
    const active = frames.find(f => f.step === 360)
    equal(active?.phase.kind, 'active')
    equal(active?.duel.positions.A.x, 68)
    equal(active?.duel.positions.B.x, 1212)
  }
  const seen = a.frames.at(-1)!
  const press = { round: 1, seenStep: seen.step, sequence: 3, movement: 0, slot: 0 }
  a.room.send('input', { ...press, damage: 100, winner: 'A' })
  a.room.send('input', { ...press, sequence: 4, seenStep: 0 })
  a.room.send('input', press)
  a.room.send('input', { ...press, slot: 1 })
  await waitFor(() => b.frames.some(f => f.events.length > 0) && a.frames.some(f => f.events.length > 0))
  const launch = a.frames.find(f => f.events.length)
  ok(launch)
  deepEqual(launch.processed, { A: 3, B: 2 })
  equal(launch.events.length, 1)
  equal(launch.duel.shots[0]?.skillId, 'bolt')
  const degrees = Math.abs(launch.duel.sweeps.A.value - seen.duel.sweeps.A.value) * 180 / Math.PI
  t.diagnostic(`100 ms injected RTT, observed step ${seen.step}, release ${launch.step}, error ${degrees.toFixed(2)} degrees`)
  ok(launch.step > seen.step)
  equal(launch?.events[0]?.kind, 'launch')
  equal(launch?.events[0]?.owner, 'A')
  deepEqual(b.frames.find(f => f.events.length), launch)
  await t.test('T25: a dropped seat stays reserved and recovers from a fresh server snapshot', async () => {
    const previousToken = b.room.reconnectionToken
    b.room.reconnection.minUptime = 0
    b.room.reconnection.minDelay = 650
    b.room.connection.close()
    await waitFor(() => a.statuses.at(-1)?.seats.B === 'away')
    await rejects(client().joinById(code, options))
    await waitFor(() => b.restores.length === 1 && a.statuses.at(-1)?.seats.B === 'here')
    const restored = b.restores[0]!
    ok(restored.step > launch.step)
    equal(restored.round, 1)
    equal(restored.processed.B, 2)
    deepEqual(restored.events, [])
    ok(previousToken !== b.room.reconnectionToken)
    b.room.send('input', { round: 1, seenStep: restored.step, sequence: 3, movement: -1 })
    await waitFor(() => a.frames.at(-1)?.processed.B === 3)
    ok(a.frames.at(-1)!.duel.positions.B.x < 1212)
  })
  const closed = new Promise<void>(resolve => b.room.onLeave.once(() => resolve()))
  await a.room.leave()
  await closed
  await rejects(client().joinById(code, options))
})
