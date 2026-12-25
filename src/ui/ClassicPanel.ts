import type { Seat } from '../core/arena.ts'
import { reconnectSeconds, type Lobby } from '../network/classic.ts'
import type { Connection } from '../network/classic-client.ts'

export type ClassicSession = {
  connection: Connection
  viewer: Seat
  loaded: () => void
  started: () => void
  exit: () => void
  failed: () => void
}

export function ClassicPanel(start: (session: ClassicSession) => void) {
  const dialog = document.querySelector<HTMLDialogElement>('#room')!
  const form = dialog.querySelector<HTMLFormElement>('#room-entry')!
  const input = dialog.querySelector<HTMLInputElement>('#join-code')!
  const create = dialog.querySelector<HTMLButtonElement>('#create-room')!
  const join = dialog.querySelector<HTMLButtonElement>('#join-room')!
  const seats = dialog.querySelector<HTMLElement>('#room-seats')!
  const players = seats.querySelectorAll('p')
  const status = dialog.querySelector<HTMLElement>('#room-status')!
  const ready = dialog.querySelector<HTMLButtonElement>('#ready')!
  const leave = dialog.querySelector<HTMLButtonElement>('#leave-room')!
  dialog.querySelector('#grace')!.textContent = String(reconnectSeconds)
  let connection: Connection | undefined
  let lobby: Lobby | undefined
  let loaded = false
  let finished = false
  let pending = false

  function render() {
    if (!lobby || finished) return
    const { seats, viewer } = lobby
    for (const [i, seat] of (['A', 'B'] as const).entries()) {
      const row = players[i]!
      const name = seat === 'A' ? 'Knight' : 'Mage'
      row.querySelector('span')!.textContent = viewer === seat ? `${name} · You` : name
      row.querySelector('strong')!.textContent = seats[seat] === 'open' ? 'Open' :
        seats[seat] === 'ready' ? 'Ready' : 'Joined'
    }
    const waiting = seats.A === 'open' || seats.B === 'open'
    const confirmed = seats[viewer] === 'ready'
    ready.disabled = !loaded || waiting || confirmed
    status.textContent = !loaded ? 'Loading arena…' : waiting ? 'Share the code with your rival.' :
      confirmed ? 'Waiting for your rival…' : 'Both players must be ready to start.'
  }

  function end(reason: string) {
    if (finished) return
    finished = true
    seats.hidden = true
    status.textContent = reason
    if (!dialog.open) dialog.showModal()
    leave.focus()
  }

  async function enter(code: string) {
    if (pending || connection) return
    pending = create.disabled = join.disabled = input.disabled = true
    status.textContent = 'Connecting…'
    try {
      const { connectClassic } = await import('../network/classic-client.ts')
      connection = await connectClassic(code, state => {
        if (!connection || finished) return
        const first = !lobby
        lobby = state
        if (first) {
          form.hidden = true
          seats.hidden = leave.hidden = false
          dialog.querySelector('#room-code')!.textContent = connection.code
          start({
            connection, viewer: state.viewer,
            exit: close,
            loaded() { loaded = true; render() },
            started() { dialog.close() },
            failed() { end('Arena unavailable. Return to the menu to retry.'); void connection?.leave() },
          })
        }
        render()
      }, () => end('Room closed. Return to the menu to play again.'))
    } catch {
      status.textContent = code ? 'Could not join. Check the code, room capacity and server.' :
        'Could not create a room. Check that the Classic server is running.'
    } finally {
      pending = create.disabled = join.disabled = input.disabled = false
      if (!connection && code) input.focus()
    }
  }

  function close() {
    if (connection) void connection.leave().then(() => location.reload())
    else if (pending) location.reload()
    else dialog.close()
  }

  document.querySelector<HTMLButtonElement>('#classic')!.onclick = () => {
    status.textContent = ''
    dialog.showModal()
  }
  dialog.oncancel = event => { event.preventDefault(); close() }
  dialog.querySelector<HTMLButtonElement>('#room-close')!.onclick = close
  leave.onclick = close
  create.onclick = () => void enter('')
  form.onsubmit = event => {
    event.preventDefault()
    const code = input.value.trim()
    if (/^[A-Za-z0-9_-]+$/.test(code)) void enter(code)
    else status.textContent = 'Enter a valid room code.'
  }
  ready.onclick = () => {
    ready.disabled = true
    connection?.ready()
  }
}
