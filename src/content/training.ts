import type { DuelRules } from '../core/duel.ts'

// Trial settings (Q01–Q04, Q12–13). Dimensions are world units.
const radPerDegree = Math.PI / 180

export const trainingArena = {
  width: 1280,
  height: 720,
  trackInset: 26,
  channelHeight: 160,
  spawn: { A: { x: 640, y: 544 }, B: { x: 640, y: 176 } },
  radius: 42,
  speedUnitsPerSec: 360,
  maxHp: 100,
  bolt: { speedUnitsPerSec: 600, radius: 11, damage: 25, range: 1250, lifetimeSec: 2.2 },
  sweep: {
    minRad: -76 * radPerDegree,
    maxRad: 76 * radPerDegree,
    speedRadPerSec: 76 * radPerDegree,
    startRad: 0,
    direction: 1,
    launchOffset: 74,
  },
  blocker: {
    minX: 80,
    maxX: 1200,
    startX: 360,
    direction: 1,
    speedUnitsPerSec: 210,
    y: 360,
    radius: 36,
  },
} as const satisfies DuelRules

export const timing = {
  stepsPerSec: 120, maxStepsPerFrame: 12, countdownSec: 3, endingSec: 0.6,
} as const

// Q14 trial. One observation every 22 steps, then four intervals at each end.
export const opponent = { reactionSteps: 22, restSteps: 88, aimErrorUnits: 10 } as const
