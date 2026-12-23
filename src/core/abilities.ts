import type { Seat } from './arena.ts'
import type { Bolt } from './projectiles.ts'

export interface Hero {
  readonly id: string
  readonly maxHp: number
  readonly radius: number
  readonly speedUnitsPerSec: number
  readonly skillIds: readonly string[]
}

export interface Ability {
  readonly name: string
  readonly targeting: 'sweep'
  readonly release: 'instant'
  readonly cooldownSteps: number
  readonly projectile: Bolt
}

export type Abilities = Readonly<Record<string, Ability>>

function validId(id: string) {
  return typeof id === 'string' && /^[a-z][a-z0-9-]*$/.test(id)
}

export function createCooldowns(heroes: Readonly<Record<Seat, Hero>>, abilities: Abilities) {
  for (const [id, ability] of Object.entries(abilities)) {
    const { name, targeting, release, cooldownSteps, projectile: bolt } = ability
    if (!validId(id) || typeof name !== 'string' || !name.trim() ||
        targeting !== 'sweep' || release !== 'instant' ||
        !Number.isSafeInteger(cooldownSteps) || cooldownSteps <= 0 ||
        !Number.isSafeInteger(bolt.damage) ||
        ![bolt.damage, bolt.speedUnitsPerSec, bolt.radius, bolt.range, bolt.lifetimeSec]
          .every(n => Number.isFinite(n) && n > 0)) {
      throw new RangeError(`Invalid ability: ${id}`)
    }
  }
  function readySteps({ id, maxHp, skillIds }: Hero) {
    if (!validId(id) || !Number.isSafeInteger(maxHp) || maxHp <= 0 ||
        !Array.isArray(skillIds) || !skillIds.length || new Set(skillIds).size !== skillIds.length ||
        !Array.from(skillIds).every(key => validId(key) && Object.hasOwn(abilities, key))) {
      throw new RangeError(`Invalid hero or skill list: ${id}`)
    }
    return Array<number>(skillIds.length).fill(0)
  }
  return { A: readySteps(heroes.A), B: readySteps(heroes.B) }
}

export function skillState(readySteps: readonly number[], slot: number, step: number, active: boolean) {
  const readyStep = readySteps[slot]
  if (!Number.isSafeInteger(slot) || readyStep === undefined) return { kind: 'invalid' } as const
  if (!active) return { kind: 'locked' } as const
  if (readyStep > step) return { kind: 'cooldown', remainingSteps: readyStep - step } as const
  return { kind: 'ready' } as const
}
