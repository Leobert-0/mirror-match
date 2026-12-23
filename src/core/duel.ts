import { createPositions, moveHero, type Arena, type Movement, type Seat } from './arena.ts'
import { advanceShots, type Bolt, type Shot, type ShotEvent } from './projectiles.ts'

type Sign = -1 | 1
type Motion = Readonly<{ value: number; direction: Sign }>

export interface DuelRules extends Arena {
  readonly maxHp: number
  readonly bolt: Bolt
  readonly sweep: {
    readonly minRad: number
    readonly maxRad: number
    readonly speedRadPerSec: number
    readonly startRad: number
    readonly direction: Sign
    readonly launchOffset: number
  }
  readonly blocker: {
    readonly minX: number
    readonly maxX: number
    readonly startX: number
    readonly direction: Sign
    readonly speedUnitsPerSec: number
    readonly y: number
    readonly radius: number
  }
}

function validateMotion(min: number, max: number, start: number, speed: number, sign: Sign) {
  if (![min, max, start, speed].every(Number.isFinite) ||
      min >= max || start < min || start > max || speed <= 0 ||
      (sign !== 1 && sign !== -1)) {
    throw new RangeError('Invalid motion limits, start, speed or direction')
  }
}

// Fold a full out-and-back trip onto the interval. Even a step spanning several
// turns preserves its remaining distance. Exact endpoints face back inward.
function reflect(value: number, direction: Sign, travel: number, min: number, max: number): Motion {
  const width = max - min
  const phase = direction === 1 ? value - min : width + (max - value)
  const offset = (phase + travel) % (2 * width)
  // Round-off can leave an otherwise exact turn just short of its endpoint.
  const tolerance = width * 1e-12
  if (offset < tolerance || 2 * width - offset < tolerance) {
    return { value: min, direction: 1 }
  }
  if (Math.abs(offset - width) < tolerance) return { value: max, direction: -1 }
  return offset < width
    ? { value: min + offset, direction: 1 }
    : { value: max - (offset - width), direction: -1 }
}

export function createDuel(rules: DuelRules) {
  const positions = createPositions(rules)
  const { maxHp, bolt } = rules
  if (![maxHp, bolt.damage].every(Number.isSafeInteger) ||
      ![maxHp, bolt.damage, bolt.speedUnitsPerSec, bolt.radius, bolt.range, bolt.lifetimeSec]
        .every(n => Number.isFinite(n) && n > 0)) {
    throw new RangeError('Invalid health or bolt settings')
  }
  const { sweep, blocker } = rules
  validateMotion(sweep.minRad, sweep.maxRad, sweep.startRad, sweep.speedRadPerSec, sweep.direction)
  validateMotion(blocker.minX, blocker.maxX, blocker.startX, blocker.speedUnitsPerSec, blocker.direction)
  const bankEdge = (rules.height + rules.channelHeight) / 2
  if (sweep.minRad <= -Math.PI / 2 || sweep.maxRad >= Math.PI / 2 ||
      !Number.isFinite(sweep.launchOffset) || sweep.launchOffset < 0 ||
      sweep.launchOffset > Math.min(positions.A.y, rules.height - positions.B.y) - bankEdge) {
    throw new RangeError('Aim must start on the hero side and face the opposite bank')
  }
  if (!Number.isFinite(blocker.radius) || blocker.radius <= 0 || !Number.isFinite(blocker.y) ||
      blocker.minX < blocker.radius || blocker.maxX + blocker.radius > rules.width ||
      Math.abs(blocker.y - rules.height / 2) + blocker.radius > rules.channelHeight / 2) {
    throw new RangeError('Blocker must fit inside the channel')
  }

  const startSweep = () => reflect(sweep.startRad, sweep.direction, 0, sweep.minRad, sweep.maxRad)
  const shots: Shot[] = []
  return {
    positions, shots, nextShotId: 1,
    hp: { A: maxHp, B: maxHp },
    sweeps: { A: startSweep(), B: startSweep() },
    blocker: reflect(blocker.startX, blocker.direction, 0, blocker.minX, blocker.maxX),
  }
}

export type Duel = ReturnType<typeof createDuel>

export function canFire(duel: Duel) {
  return duel.hp.A > 0 && duel.hp.B > 0
}

export type Action = Readonly<{ movement: Movement; fire?: boolean }>
export type Actions = Partial<Record<Seat, Action>>

// Single-controller shortcut for isolated motion and projectile fixtures.
export function stepDuel(
  rules: DuelRules, duel: Duel, seat: Seat, movement: Movement, stepSec: number, fire = false,
): ShotEvent[] {
  return advanceDuel(rules, duel, { [seat]: { movement, fire } }, stepSec, true)
}

export function advanceDuel(
  rules: DuelRules, duel: Duel, actions: Actions, stepSec: number, active: boolean,
): ShotEvent[] {
  if (!Number.isFinite(stepSec) || stepSec <= 0) throw new RangeError('Invalid duel step')
  const previous = { positions: { ...duel.positions }, blocker: duel.blocker }
  const { sweep, blocker } = rules
  for (const id of ['A', 'B'] as const) {
    moveHero(rules, duel.positions, id, actions[id]?.movement ?? 0, stepSec)
    const aim = duel.sweeps[id]
    duel.sweeps[id] = reflect(aim.value, aim.direction,
      sweep.speedRadPerSec * stepSec, sweep.minRad, sweep.maxRad)
  }
  duel.blocker = reflect(duel.blocker.value, duel.blocker.direction,
    blocker.speedUnitsPerSec * stepSec, blocker.minX, blocker.maxX)

  if (!active) return []
  const events = advanceShots(rules, duel, previous, stepSec)
  if (!canFire(duel)) {
    duel.shots.length = 0
    return events
  }
  for (const seat of ['A', 'B'] as const) {
    if (!actions[seat]?.fire) continue
    const pose = launchPose(rules, duel, seat)
    const id = duel.nextShotId++
    duel.shots.push({ ...rules.bolt, ...pose, id, owner: seat, position: pose.origin, ageSec: 0 })
    events.push({ kind: 'launch', id, owner: seat, point: pose.origin })
  }
  return events
}

// One world-space sample for the guide and projectile release.
export function launchPose(rules: DuelRules, duel: Duel, seat: Seat) {
  const { x, y } = duel.positions[seat]
  const forward = seat === 'A' ? -1 : 1
  const angleRad = duel.sweeps[seat].value
  return {
    origin: { x, y: y + forward * rules.sweep.launchOffset },
    direction: { x: Math.sin(angleRad), y: forward * Math.cos(angleRad) },
  }
}
