import { test } from 'node:test'
import assert from 'node:assert/strict'
import { availableCells } from '../web/src/game/placement.ts'
import { minuteOfDay, day } from '../web/src/game/time.ts'
import { actionAudio } from '../web/src/audio/cues.ts'
import { session } from '../web/src/app/session.ts'
import { modelIds, buildingIds, characterIds } from '../web/src/models/library/catalog.ts'
import { structures, crew } from '../web/src/game/catalog.ts'

test('preview allows adjacent floor cells and only vacant extension plots', () => {
  const start = availableCells([], 0)
  assert.equal(start.length, 20)
  assert.ok(start.some(([x, z]) => x === 3 && z === 2))
  assert.ok(!start.some(([x, z]) => x === 3 && z === 3))
  assert.deepEqual(availableCells([], 1), [])
  const layout = [[0, 3, -2]]
  assert.deepEqual(availableCells(layout, 2), [[3, -2]])
  assert.deepEqual(availableCells([...layout, [1, 3, -2]], 2), [])
  let placed = []
  while (true) {
    const options = availableCells(placed, 0)
    if (!options.length) break
    placed = placed.concat(options.map(([x, z]) => [0, x, z]))
    assert.ok(placed.length <= 96)
  }
  assert.equal(placed.length, 96)
})
test('clock starts at 08:00 and crosses midnight at tick 320', () => {
  assert.equal(minuteOfDay({ ticks: 0 }), 480)
  assert.equal(minuteOfDay({ ticks: 320 }), 0)
  assert.equal(day({ ticks: 319 }), 1)
  assert.equal(day({ ticks: 320 }), 2)
})
test('visual slots are unique and match the game catalogs', () => {
  assert.equal(new Set(modelIds).size, modelIds.length)
  assert.equal(buildingIds.length, structures.length)
  assert.equal(characterIds.length, crew.length)
})
test('queued actions advance revisions and only successful actions trigger cues', async () => {
  const seen = [],
    cues = [],
    audio = actionAudio((cue) => cues.push(cue))
  const api = {
    submit: async (revision, action) => {
      seen.push(revision)
      if (action.type === 'assign') return { rejected: 'no' }
      return { snapshot: { revision: revision + 1 } }
    },
  }
  const send = session(
    api,
    { revision: 8 },
    { sync: (_, action) => audio(action), toast: () => {}, stop: assert.fail },
  )
  await Promise.all(['collect', 'assign', 'tick', 'travel'].map((type) => send({ type })))
  assert.deepEqual(seen, [8, 9, 9, 10])
  assert.deepEqual(cues, ['salvage', 'departure'])
})
