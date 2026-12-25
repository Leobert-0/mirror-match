import { Server } from '@colyseus/core'
import { WebSocketTransport } from '@colyseus/ws-transport'
import { ClassicRoom } from './ClassicRoom.ts'

export async function listenClassic(port: number) {
  const server = new Server({ transport: new WebSocketTransport(), greet: false })
  server.define('classic', ClassicRoom)
  await server.listen(port, '127.0.0.1')
  return server
}
