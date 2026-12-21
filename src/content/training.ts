import type { Arena } from '../core/arena.ts'

// Item 01 tuning experiment (Q01, Q13). Dimensions are world units.
export const trainingArena = {
  width: 1280,
  height: 720,
  trackInset: 26,
  channelHeight: 160,
  spawn: { A: { x: 640, y: 544 }, B: { x: 640, y: 176 } },
  radius: 42,
  speedUnitsPerSec: 360,
} as const satisfies Arena

export const timing = { stepsPerSec: 120, maxStepsPerFrame: 12 } as const
