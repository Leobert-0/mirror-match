import type { Abilities, Hero } from '../core/abilities.ts'
import type { ArenaMap } from '../core/arena.ts'
import type { DuelRules } from '../core/duel.ts'

export const timing = {
  stepsPerSec: 120, maxStepsPerFrame: 12, countdownSec: 3, endingSec: 0.6,
} as const

// Trial settings (Q01–Q04, Q09–10, Q12–13). Dimensions are world units.
export const river = {
  mapId: 'river',
  width: 1280,
  height: 720,
  trackInset: 26,
  channelHeight: 160,
  spawn: { A: { x: 640, y: 544 }, B: { x: 640, y: 176 } },
  blocker: {
    minX: 80,
    maxX: 1200,
    startX: 360,
    direction: 1,
    speedUnitsPerSec: 210,
    y: 360,
    radius: 36,
  },
} as const satisfies ArenaMap

const instant = { targeting: 'sweep', release: 'instant' } as const
export const abilities = {
  bolt: {
    ...instant, name: 'Bolt', cooldownSteps: timing.stepsPerSec,
    projectile: { speedUnitsPerSec: 600, radius: 11, damage: 25, range: 1250, lifetimeSec: 2.2 },
  },
  hammer: {
    ...instant, name: 'Hammer', cooldownSteps: 3 * timing.stepsPerSec,
    projectile: { speedUnitsPerSec: 440, radius: 18, damage: 40, range: 1250, lifetimeSec: 3 },
  },
  dart: {
    ...instant, name: 'Dart', cooldownSteps: 2 * timing.stepsPerSec,
    projectile: { speedUnitsPerSec: 900, radius: 8, damage: 20, range: 1250, lifetimeSec: 1.5 },
  },
} as const satisfies Abilities

const stats = { radius: 42, speedUnitsPerSec: 360, maxHp: 100 } as const
export const knight = { ...stats, id: 'knight', skillIds: ['bolt', 'hammer'] } as const satisfies Hero
export const mage = { ...stats, id: 'mage', skillIds: ['bolt', 'dart'] } as const satisfies Hero

const radPerDegree = Math.PI / 180
export const trainingArena = {
  ...river,
  heroes: { A: knight, B: mage },
  abilities,
  sweep: {
    minRad: -76 * radPerDegree,
    maxRad: 76 * radPerDegree,
    speedRadPerSec: 76 * radPerDegree,
    startRad: 0,
    direction: 1,
    launchOffset: 74,
  },
} as const satisfies DuelRules

// Q03 trial. Keep the same visible body and collision rules on both routes.
export const trainingArenas = {
  full: trainingArena,
  fast: {
    ...trainingArena,
    blocker: {
      ...river.blocker, minX: 280, maxX: 1000, startX: 880, direction: -1, speedUnitsPerSec: 300,
    },
  },
} as const satisfies Record<string, DuelRules>

// Q14 trial. Observe every 22 steps and react only to imminent contact.
export const opponent = {
  reactionSteps: 22, restSteps: 88, aimErrorUnits: 10, dodgeHorizonSec: 0.125,
} as const
