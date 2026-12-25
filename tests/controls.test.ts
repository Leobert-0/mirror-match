import { deepEqual, equal, ok } from 'node:assert/strict'
import { test } from 'node:test'
import { initial, readPreferences, savePreferences } from '../src/client/preferences.ts'
import { defaults, keyLabel, validBindings } from '../src/input/bindings.ts'
import { contact } from '../src/input/pointer.ts'
import { heldKeys, movement } from '../src/input/keyboard.ts'
import { platePosition } from '../src/ui/HeroStatus.ts'

test('T23: releasing a skill cannot release movement or submit the same cast twice', () => {
  const left = contact()
  const skill = contact()
  ok(left.begin(0))
  ok(skill.begin(1))
  equal(left.begin(2), false)
  equal(left.end(1), false)
  equal(skill.end(0), false)
  ok(skill.end(1))
  equal(skill.end(1), false)
  equal(movement(left.held, false), -1)
  ok(left.end(0))
  equal(movement(left.held, false), 0)
})

test('T23: clearing contacts rejects stale releases and permits fresh presses', () => {
  const left = contact()
  const right = contact()
  left.begin(2)
  right.begin(3)
  equal(movement(left.held, right.held), 0)
  left.clear()
  equal(movement(left.held, right.held), 1)
  right.clear()
  equal(right.end(3), false)
  ok(right.begin(4))
  equal(right.end(3), false)
  ok(right.end(4))
})

test('T16: compact health plates fit at both limits and clear the phase and control areas', () => {
  for (const x of [68, 640, 1212]) {
    for (const scale of [1, 1.2, 1.7]) {
      const local = platePosition({ x, y: 544 }, true, 1280, scale)
      const rival = platePosition({ x, y: 176 }, false, 1280, scale)
      for (const plate of [local, rival]) {
        ok(plate.x >= 66 * scale && plate.x <= 1280 - 66 * scale)
      }
      ok(rival.y - 18 * scale >= 62)
      ok(local.y + 18 * scale <= 670)
    }
  }
})

test('T23: a shifted release clears only the binding pressed on that physical key', () => {
  const keys = heldKeys()
  ok(keys.press('Digit1', '1'))
  ok(keys.press('KeyQ', 'a'))
  equal(keys.press('Digit1', '!'), false)
  keys.release('Digit1', '!')
  equal(keys.has('1'), false)
  ok(keys.has('a'))
  ok(keys.press('Digit1', '1'))
  keys.clear()
  equal(keys.has('a'), false)
  equal(keys.has('1'), false)
})

test('T23: duplicate digit keys share one press and code-less events match by character', () => {
  const keys = heldKeys()
  ok(keys.press('Digit1', '1'))
  equal(keys.press('Numpad1', '1'), false)
  keys.release('Digit1', '1')
  ok(keys.has('1'))
  keys.release('Numpad1', 'End')
  equal(keys.has('1'), false)
  ok(keys.press('', 'F'))
  ok(keys.has('f'))
  keys.release('', 'f')
  equal(keys.has('f'), false)
})

test('Keyboard bindings require five distinct supported keys', () => {
  ok(validBindings(defaults))
  ok(validBindings({ ...defaults, left: 'a', right: 'd', primary: '1' }))
  for (const bad of [null, {}, { ...defaults, swap: 'f' }, { ...defaults, left: 'Escape' },
    { ...defaults, primary: [' '] }]) equal(validBindings(bad), false)
  equal(keyLabel('ArrowLeft'), '←')
  equal(keyLabel(' '), 'Space')
  equal(keyLabel('f'), 'F')
})

test('Preferences round-trip and malformed or blocked storage leaves the defaults usable', () => {
  let saved = ''
  const storage = () => ({
    getItem: () => saved,
    setItem: (_key: string, raw: string) => { saved = raw },
  })
  const value = { keys: { ...defaults, left: 'a' }, volume: 0, reduced: true, contrast: true }
  ok(savePreferences(value, storage))
  deepEqual(readPreferences(storage), value)
  for (const invalid of [{ volume: -1 }, { volume: 101 }, { volume: '0' }, { reduced: 1 },
    { contrast: null }, { keys: { ...defaults, left: 'v' } }]) {
    saved = JSON.stringify({ ...value, ...invalid })
    deepEqual(readPreferences(storage), initial)
  }
  saved = 'invalid'
  deepEqual(readPreferences(storage), initial)
  const denied = () => { throw new Error('Storage disabled') }
  equal(savePreferences(value, denied), false)
  const fallback = readPreferences(denied)
  deepEqual(fallback, initial)
  fallback.keys.left = 'a'
  equal(readPreferences(denied).keys.left, 'ArrowLeft')
})
