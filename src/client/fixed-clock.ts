export function createClock(stepsPerSec: number, maxStepsPerFrame: number) {
  if (!Number.isSafeInteger(stepsPerSec) || stepsPerSec < 1 ||
      !Number.isSafeInteger(maxStepsPerFrame) || maxStepsPerFrame < 1) {
    throw new RangeError('Clock rates and catch-up limits must be positive integers')
  }

  // Accumulate fractions of a step. Convert Phaser milliseconds here only.
  let pending = 0
  let droppedSteps = 0
  let paused = false
  let rebase = false
  return {
    get paused() { return paused },
    pause() {
      paused = true
    },
    resume() {
      if (!paused) return
      paused = false
      rebase = true
    },
    // Return foreground milliseconds for the presentation layer as well.
    advance(deltaMs: number, step: (stepSec: number) => void) {
      if (!Number.isFinite(deltaMs) || deltaMs < 0) throw new RangeError('Invalid frame time')
      if (paused) return 0
      if (rebase) {
        // The first frame can include the whole interruption.
        rebase = false
        return 0
      }
      pending += deltaMs * stepsPerSec / 1000
      // Allow for rounding when a frame ends exactly on a step boundary.
      const due = Math.floor(pending + 1e-9)
      pending -= due
      const count = Math.min(due, maxStepsPerFrame)
      droppedSteps += due - count
      for (let i = 0; i < count; i++) step(1 / stepsPerSec)
      return deltaMs
    },
    get droppedSteps() { return droppedSteps },
  }
}
