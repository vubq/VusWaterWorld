import { buildGroups, inGroup, plans } from '../web/src/game/buildCatalog.ts'
import { hudMotion } from '../web/src/ui/canvas/motion.ts'
import { paginate } from '../web/src/ui/canvas/pagination.ts'
import { test } from 'node:test'
import { buildPose } from '../web/src/models/characters/animation/build.ts'
import { standing } from '../web/src/models/characters/animation/standing.ts'
import assert from 'node:assert/strict'
import { availableCells } from '../web/src/game/placement.ts'
import { minuteOfDay, day } from '../web/src/game/time.ts'
import { actionAudio } from '../web/src/audio/cues.ts'
import { startClock } from '../web/src/app/clock.ts'
import { session } from '../web/src/app/session.ts'
import { modelIds, buildingIds, characterIds } from '../web/src/models/library/catalog.ts'
import { structures, crew } from '../web/src/game/catalog.ts'

test('preview allows adjacent floor cells and vacant multi-tile building plots', () => {
  const start = availableCells([], 0)
  assert.equal(start.length, 20)
  assert.ok(start.some(([x, z]) => x === 3 && z === 2))
  assert.ok(!start.some(([x, z]) => x === 3 && z === 3))
  // 2x2 storage depot fits 16 anchors on an empty 5x5 starter deck, 7 around starter depot at (-1,-1).
  assert.equal(availableCells([], 4).length, 16)
  const starterDepot = [[4, -1, -1]]
  const aroundDepot = availableCells(starterDepot, 4)
  assert.equal(aroundDepot.length, 7)
  assert.ok(!aroundDepot.some(([x, z]) => x === -1 && z === -1))
  assert.ok(!aroundDepot.some(([x, z]) => x === 0 && z === 0))
  assert.ok(aroundDepot.some(([x, z]) => x === 1 && z === 1))
  assert.equal(availableCells(starterDepot, 4, [{ kind: 4, x: 1, z: 1 }]).length, 4)
  const layout = [[0, 3, -2]]
  assert.ok(availableCells(layout, 2).some(([x, z]) => x === 3 && z === -2))
  assert.ok(!availableCells([...layout, [1, 3, -2]], 2).some(([x, z]) => x === 3 && z === -2))
  let placed = []
  while (placed.length < 1656) {
    const options = availableCells(placed, 0)
    assert.ok(options.length)
    placed = placed.concat(options.slice(0, 1656 - placed.length).map(([x, z]) => [0, x, z]))
  }
  assert.deepEqual(availableCells(placed, 0), [])
  assert.ok(placed.some(([, x]) => x === 17))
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
      if (action.type === 'preference') return { rejected: 'no' }
      return { snapshot: { revision: revision + 1 } }
    },
  }
  const send = session(
    api,
    { revision: 8 },
    { sync: (_, action) => audio(action), toast: () => {}, stop: assert.fail },
  )
  await Promise.all(['target', 'preference', 'tick', 'research'].map((type) => send({ type })))
  assert.deepEqual(seen, [8, 9, 9, 10])
  assert.deepEqual(cues, ['salvage', 'discovery'])
})

test('swells stay non-folding and buoyancy remains bounded during long sessions', async () => {
  const { waves, wavePhases, floatOnWaves } = await import('../web/src/terrain/ocean/waves.ts')
  assert.equal(waves.length, 4) // The shader packs one spectrum in each vec4.
  const steepness = waves.reduce((sum, w) => sum + w.offset * (w.x * w.x + w.z * w.z), 0)
  assert.ok(steepness <= 0.85)
  const phase = new Float32Array(4)
  const position = {},
    tilt = {}
  for (let i = 0; i < 1000; i++) {
    wavePhases(i * 3600, phase, i * 17.5)
    assert.ok(phase.every((v) => Math.abs(v) < Math.PI * 2))
    const x = 8 * Math.sin(i),
      z = 8 * Math.cos(i)
    floatOnWaves(x, z, phase, position, tilt)
    assert.ok(Math.abs(position.y) < 0.15)
    assert.ok(Math.hypot(position.x - x, position.z - z) < 0.3)
    assert.ok(Math.hypot(tilt.x, tilt.z) < 0.3)
  }
})

test('the hull foam field follows extensions and clears removed floors', async () => {
  const { hullField } = await import('../web/src/terrain/ocean/hull.ts')
  const field = hullField()
  const { width, data } = field.texture.image
  const pixel = (x) => Math.floor((x / field.span + 0.5) * width)
  const distance = (x, z) => data[pixel(z) * width + pixel(x)] / 127.5 - 0.5
  field.update([])
  assert.ok(distance(2, 0) < 0 && distance(3, 0) > 0)
  assert.ok(Math.abs(distance(2.5, 0)) < 0.04)
  field.update([
    [0, 3, 0],
    [0, 4, 0],
  ])
  assert.ok(distance(3, 0) < 0 && distance(4, 0) < 0)
  assert.ok(distance(4, 1) > 0 && distance(4.6, 0) > 0)
  field.update([])
  assert.ok(distance(4, 0) > 1)
})

test('wake starts at real sterns, fans out at corners and follows rebuilt piers', async () => {
  const { hullField } = await import('../web/src/terrain/ocean/hull.ts')
  const { wakeField } = await import('../web/src/terrain/ocean/wake.ts')
  const field = hullField()
  const wake = wakeField(field.texture.image.width, field.span)
  const { width, height, data } = wake.texture.image
  const pixel = (x, z, c = 0) => {
    const ix = Math.floor(((x + field.span / 2) * width) / wake.extent.x)
    const iz = Math.floor(((z + field.span / 2) * height) / wake.extent.y)
    return data[2 * (iz * width + ix) + c]
  }
  const rebuild = (tiles) => {
    field.update(tiles)
    wake.update(field.data, 0.187)
  }
  rebuild([])
  assert.equal(pixel(-3, 0), 0)
  assert.equal(pixel(2.63, 0), 0)
  assert.ok(pixel(3, 0) > pixel(5, 0) && pixel(5, 0) > 0)
  assert.equal(pixel(9, 0), 0)
  for (const sign of [-1, 1]) {
    assert.ok(pixel(4, sign * 2.86, 1) > 85)
    assert.equal(pixel(4, sign * 4, 1), 0)
  }
  rebuild([
    [0, 3, 0],
    [0, 4, 0],
    [0, 5, 0],
    [0, 0, 3],
    [0, 0, 4],
  ])
  assert.equal(pixel(4, 0), 0)
  assert.ok(pixel(6, 0) > pixel(6, 1))
  assert.ok(pixel(9, 0) > 0)
  assert.ok(pixel(1, 4) > 0)
  assert.equal(pixel(-1, 4), 0)
  assert.equal(pixel(3, 5), 0)
  rebuild([])
  assert.equal(pixel(1, 4), 0)
  assert.equal(pixel(9, 0), 0)
  assert.equal(wake.texture.image.data, data)
})

test('rough seas keep the rigid deck clear of crests even on one-sided layouts', async () => {
  const { buoyancy, wavePhases, waves, freeboard } = await import('../web/src/terrain/ocean/waves.ts')
  const motion = buoyancy()
  const phases = new Float32Array(4)
  const full = []
  for (let x = -5; x <= 5; x++)
    for (let z = -5; z <= 5; z++) if (Math.max(Math.abs(x), Math.abs(z)) > 2) full.push([0, x, z])
  const gain = 1.21
  const highest = waves.reduce((total, w) => total + w.amplitude * gain, 0)
  assert.ok(waves.reduce((sum, w) => sum + gain * w.offset * (w.x * w.x + w.z * w.z), 0) < 0.85)
  for (const layout of [[], full.filter(([, x]) => x > 2), full]) {
    motion.layout(layout)
    const radius = layout.length ? 5.5 : 2.5
    let maxHeave = 0
    for (let i = 0; i < 600; i++) {
      wavePhases(i * 0.15, phases, i * 0.15 * 0.39)
      const { y, xSlope, zSlope } = motion.sample(phases, gain)
      maxHeave = Math.max(maxHeave, Math.abs(y))
      assert.ok(Math.hypot(xSlope, zSlope) < 0.025)
      assert.ok(freeboard + y - radius * (Math.abs(xSlope) + Math.abs(zSlope)) > highest)
    }
    assert.ok(maxHeave > 0.002)
  }
})

test('local weather varies with region and time and stays still while paused', async () => {
  const { weather } = await import('../web/src/scene/weather.ts')
  const climate = weather()
  climate.sync(0, 0, true)
  const clear = { ...climate.advance(0) }
  assert.equal(clear.rain, 0)
  climate.sync(106, 0, false)
  assert.deepEqual(climate.advance(0), clear)
  const wet = { ...climate.advance(12) }
  assert.ok(wet.rain > 0.8)
  climate.sync(106, 1, true)
  assert.ok(climate.advance(12).rain < wet.rain)
  for (let t = 0; t < 1200; t++) {
    climate.sync(t, t % 3, true)
    const { gain, cloud, rain, windX, windZ } = climate.advance(12 + t)
    assert.ok(gain >= 0.84 && gain <= 1.21 && cloud >= 0 && cloud <= 1 && rain >= 0 && rain <= 1)
    assert.ok(windX > 0 && windZ < 0)
  }
})

test('foam moves downwind, decays at a fixed rate and clears on reset', async () => {
  const { foamTrails } = await import('../web/src/terrain/ocean/trails.ts')
  function simulate(fps) {
    const field = foamTrails()
    const advance = (t) => field.advance(t, 1, -0.48, [], new Float32Array(0), () => 0)
    advance(0)
    field.splash(0, 0)
    const { data, width } = field.texture.image
    const total = () => data.reduce((a, b) => a + b, 0)
    const start = total()
    for (let i = 1; i <= fps; i++) advance(i / fps)
    const remaining = total()
    assert.ok(remaining > 0 && remaining < start / 2)
    assert.ok(data.reduce((a, b, i) => a + b * ((i % width) - width / 2 + 0.5), 0) > 0)
    assert.ok(data.reduce((a, b, i) => a + b * (Math.floor(i / width) - width / 2 + 0.5), 0) < 0)
    field.reset()
    assert.equal(total(), 0)
    return remaining
  }
  assert.equal(simulate(30), simulate(120))
})

test('camera keeps all four sea corners visible across zoom, rotation and raft size', async () => {
  const { createViewport } = await import('../web/src/render/viewport.ts')
  const { Vector3 } = await import('three')
  const canvas = { clientWidth: 390, clientHeight: 844 }
  const renderer = { domElement: canvas, setPixelRatio() {}, setSize() {} }
  const noop = () => {}
  const old = globalThis.window,
    oldRatio = globalThis.devicePixelRatio
  try {
    globalThis.window = { addEventListener: noop }
    globalThis.devicePixelRatio = 2
    for (const [w, h] of [
      [390, 844],
      [320, 960],
      [844, 390],
      [1440, 900],
    ]) {
      canvas.clientWidth = w
      canvas.clientHeight = h
      const view = createViewport(renderer, noop, noop)
      view.fit(29.1)
      view.pan(w * 0.28, 0)
      assert.ok(view.center.length() > 2)
      view.changeZoom(0.01)
      assert.equal(view.center.length(), 0)
      view.changeZoom(10)
      const target = { visible: true, position: { x: 17, z: -12 } }
      view.followPerson(target)
      for (let j = 1; j < 20; j++) view.advance(j * 100)
      assert.ok(Math.hypot(view.center.x - 17, view.center.y + 12) < 0.01)
      view.reset()
      assert.equal(view.center.length(), 0)
      for (const extent of [0, 7.84, 29.1, 57.33])
        for (const zoom of [0.01, 0.56, 1, 1.85]) {
          view.fit(extent)
          view.reset()
          view.changeZoom(zoom)
          for (let i = 0; i < 16; i++) {
            view.turn(Math.PI / 8)
            const camera = view.camera
            const direction = camera.getWorldDirection(new Vector3())
            for (const x of [-1, 1])
              for (const y of [-1, 1]) {
                const point = new Vector3(x, y, -1).unproject(camera)
                point.addScaledVector(direction, -point.y / direction.y)
                assert.ok(Math.abs(point.project(camera).z) < 1)
              }
          }
        }
    }
  } finally {
    if (old === undefined) delete globalThis.window
    else globalThis.window = old
    if (oldRatio === undefined) delete globalThis.devicePixelRatio
    else globalThis.devicePixelRatio = oldRatio
  }
})

test('crew portraits use live needs, rest and stamina', async () => {
  const { condition, progress, urgent } = await import('../web/src/game/condition.ts')
  const p = { health: 100, hunger: 100, thirst: 95, job: 0, stamina: 50 }
  assert.equal(progress(p), 50)
  assert.equal(condition(p), 'Khỏe mạnh')
  assert.equal(urgent(p), false)
  assert.equal(condition({ ...p, thirst: 20 }), 'Khát nước')
  assert.equal(condition({ ...p, hunger: 15 }), 'Đói')
  assert.equal(condition({ ...p, resting: true, stamina: 0 }), 'Nghỉ ngơi')
  assert.equal(progress({ ...p, resting: true, stamina: 0 }), 0)
  assert.ok(urgent({ ...p, health: 20 }))
  assert.equal(urgent({ ...p, health: 0 }), false)
  assert.equal(progress({ ...p, health: 0 }), 0)
})

test('construction sites reserve a cell without extending the playable deck', async () => {
  const { installed, shortage, percent } = await import('../web/src/game/sites.ts')
  const site = {
    kind: 0,
    x: 3,
    z: 0,
    work: 0,
    total: 20,
    cost: [4, 1, 0, 0, 0, 0],
    spent: [0, 0, 0, 0, 0, 0],
  }
  assert.equal(availableCells([], 0, [site]).length, 19)
  assert.ok(!availableCells([], 0, [site]).some(([x, z]) => x === 4 && z === 0))
  assert.ok(!availableCells([[0, 3, 0]], 1, [{ ...site, kind: 2 }]).some(([x, z]) => x === 3 && z === 0))
  const { floorPlan } = await import('../web/src/models/raft/construction.ts')
  const { parts } = floorPlan
  const steps = [2, 4, 6, 8, 10, 13, 16, 18]
  for (let work = 0; work < 20; work++) {
    const paid = Math.round(work / 4)
    const spent = [Math.min(4, paid), Math.max(0, paid - 4), 0, 0, 0, 0]
    assert.equal(installed({ ...site, work, spent }, parts), steps.filter((n) => n <= work).length)
    assert.equal(percent({ ...site, work }), work * 5)
  }
  assert.equal(installed({ ...site, work: 19, spent: [4, 0, 0, 0, 0, 0] }, parts), 7)
  assert.equal(installed({ ...site, work: 19, spent: [1, 0, 0, 0, 0, 0] }, parts), 2)
  assert.equal(installed({ ...site, work: 19, cost: [0, 0, 0, 0, 0, 0] }, parts), 8)
  const empty = [0, 0, 0, 0, 0, 0]
  assert.equal(shortage(site, empty), -1)
  assert.equal(shortage({ ...site, work: 1 }, empty), 0)
  assert.equal(shortage({ ...site, work: 17, spent: [4, 0, 0, 0, 0, 0] }, empty), 1)
})

test('standing has quiet gaps, all four singles, no repeats, and independent actor clocks', () => {
  const sequences = []
  for (let id = 0; id < 3; id++) {
    const sequence = []
    let previous = '',
      quiet = 0
    for (let frame = 0; frame < 480 * 30; frame++) {
      const t = frame / 30
      const a = standing(t, id)
      const acts = [
        Math.abs(a.shift - 0.72 * a.side) > 0.001 && 'weight',
        Math.abs(a.gaze) > 0.001 && 'look',
        Math.abs(a.wrist) > 0.001 && 'wrist',
        Math.abs(a.shoulder) > 0.001 && 'shoulder',
      ].filter(Boolean)
      assert.ok(acts.length <= 1, 'overlapping gestures')
      const active = acts[0] || ''
      if (active && !previous) {
        assert.notEqual(active, sequence.at(-1)?.[0], 'immediate repeat')
        sequence.push([active, frame])
      }
      if (!active) quiet++
      previous = active
      if (frame % 15 === 0) {
        // No call history: sampling the intervening 144 Hz timeline or another
        // actor does not mutate either the motion or its random sequence.
        standing(t - 1 / 144, (id + 1) % 3)
        assert.deepEqual(standing(t, id), a)
      }
    }
    assert.equal(new Set(sequence.map(([name]) => name)).size, 4)
    assert.ok(quiet / (480 * 30) > 0.6)
    sequences.push(JSON.stringify(sequence))
  }
  assert.equal(new Set(sequences).size, 3)
})

test('HUD pages keep complete rows, headers and related actions together', () => {
  const bands = [
    { y: 0, h: 75 },
    { y: 80, h: 24, keepNext: true },
    { y: 108, h: 50 },
    { y: 164, h: 58 },
  ]
  assert.deepEqual(paginate(bands, 222, 50), [{ start: 0, end: 222 }])
  assert.deepEqual(paginate(bands, 198, 50), [
    { start: 0, end: 75 },
    { start: 80, end: 222 },
  ])
  assert.deepEqual(
    paginate(
      [
        { y: 0, h: 45 },
        { y: 50, h: 50, breakBefore: true },
      ],
      300,
      50,
    ),
    [
      { start: 0, end: 45 },
      { start: 50, end: 100 },
    ],
  )
  const sites = Array.from({ length: 121 }, (_, i) => ({ y: i * 58, h: 54 }))
  const sheets = paginate(sites, 270, 50)
  assert.ok(sheets.every((p) => p.end - p.start <= 220))
  assert.ok(sites.every((b) => sheets.filter((p) => p.start <= b.y && p.end >= b.y + b.h).length === 1))
})

test('turning a sheet keeps the window opaque and resizes only the body, including rapid reversals', (t) => {
  const original = globalThis.window
  const reduce = { matches: false }
  globalThis.window = { matchMedia: () => reduce }
  t.after(() => {
    if (original === undefined) delete globalThis.window
    else globalThis.window = original
  })
  let now = 0
  t.mock.method(performance, 'now', () => now)
  const animate = hudMotion(() => {})
  const sheet = (h) => ({
    sheetCount: 2,
    sheetBody: { x: 50, y: 120, h, w: 300 },
    regions: [
      { id: 'chart-sheet', x: 50, y: 60, w: 300, h: 60 },
      { id: 'chart-body', x: 50, y: 120, w: 300, h, textureHeight: 270 },
      { id: 'chart-footer', x: 50, y: 120 + h, w: 300, h: 60 },
    ],
    hits: [
      { key: 'next-page', x: 230, y: 124 + h, w: 48, h: 46 },
      { key: 'close', x: 300, y: 65, w: 44, h: 44 },
    ],
  })
  const draw = (frame, time) => {
    now = time
    const f = animate(frame, { panel: 'settings', sheet: frame.sheetBody.h === 270 ? 0 : 1 }, 400, 700)
    const [header, body, footer] = f.regions
    assert.deepEqual(header, frame.regions[0])
    assert.ok(f.regions.every((r) => (r.opacity ?? 1) === 1 && r.x === 50))
    assert.equal(footer.y, body.y + body.h)
    assert.equal(f.hits[0].y, footer.y + 4)
    assert.equal(f.hits[1].y, 65)
    return body.h
  }
  const a = sheet(270),
    b = sheet(130)
  assert.equal(draw(a, 0), 270)
  assert.equal(draw(b, 10), 270)
  const middle = draw(b, 90)
  assert.ok(middle > 130 && middle < 270)
  assert.equal(draw(a, 90), middle)
  assert.equal(draw(a, 300), 270)
  assert.equal(draw(b, 310), 270)
  assert.equal(draw(b, 510), 130)
  reduce.matches = true
  assert.equal(draw(a, 520), 270)
  const anchored = (height) => {
    const f = sheet(height)
    f.bottomAnchored = true
    for (const rect of [f.sheetBody, ...f.regions, ...f.hits]) rect.y += 270 - height
    return f
  }
  const tall = anchored(270),
    short = anchored(130)
  const mobile = (frame, time) => {
    now = time
    const f = animate(frame, { panel: 'settings' }, 400, 700)
    const [header, body, footer] = f.regions
    assert.equal(footer.y, 390)
    assert.equal(body.y + body.h, footer.y)
    assert.equal(header.y + header.h, body.y)
    assert.equal(f.sheetBody.y, body.y)
    assert.equal(f.hits[0].y, footer.y + 4)
    assert.equal(f.hits[1].y, header.y + 5)
    return body.h
  }
  assert.equal(mobile(tall, 530), 270)
  reduce.matches = false
  assert.equal(mobile(short, 540), 270)
  const mid = mobile(short, 620)
  assert.ok(mid > 130 && mid < 270)
  assert.equal(mobile(tall, 620), mid)
  assert.equal(mobile(tall, 820), 270)
  reduce.matches = true
  assert.equal(mobile(short, 830), 130)
})

test('bare-handed build pose loops seamlessly, stays asymmetric, crouches lower for floors, and keeps elbows bent', () => {
  const start = buildPose(0, 0.35, 0)
  const end = buildPose(1, 0.35, 0)
  for (const key of ['hipX', 'hipDrop', 'hipZ', 'spineX', 'spineY', 'chestX', 'chestY', 'headX']) {
    assert.ok(Math.abs(start[key] - end[key]) < 1e-12, 'loop seam ' + key)
  }
  assert.ok(Math.abs(start.left.upperX - end.left.upperX) < 1e-12)
  assert.ok(Math.abs(start.right.forearmX - end.right.forearmX) < 1e-12)
  let maxAsym = 0
  for (let i = 0; i <= 48; i++) {
    const u = i / 48
    const stand = buildPose(u, 0, 0)
    const crouch = buildPose(u, 1, 0)
    const hit = buildPose(u, 1, 1)
    assert.ok(crouch.hipDrop > stand.hipDrop + 0.04)
    assert.ok(crouch.spineX > stand.spineX + 0.1)
    for (const p of [stand, crouch, hit]) {
      assert.ok(p.left.forearmX <= -0.18 && p.right.forearmX <= -0.18)
      assert.ok(p.left.upperZ > 0 && p.right.upperZ < 0)
    }
    maxAsym = Math.max(maxAsym, Math.abs(stand.left.upperX - stand.right.upperX))
  }
  assert.ok(maxAsym > 0.35)
})

test('HUD camera buttons ease, accept direct input and respect reduced motion', async () => {
  const { createViewport } = await import('../web/src/render/viewport.ts')
  const old = globalThis.window,
    ratio = globalThis.devicePixelRatio
  const media = { matches: false }
  try {
    globalThis.window = {
      addEventListener() {},
      matchMedia() {
        return media
      },
    }
    globalThis.devicePixelRatio = 1
    const renderer = {
      domElement: { clientWidth: 800, clientHeight: 600 },
      setPixelRatio() {},
      setSize() {},
    }
    let angle = 0
    const view = createViewport(
      renderer,
      (a) => (angle = a),
      () => {},
    )
    const start = view.camera.right
    view.rotate()
    view.zoomStep(1.16)
    view.advance(performance.now() + 80)
    assert.ok(angle > 0 && angle < Math.PI / 2)
    assert.ok(view.camera.right < start && view.camera.right > start / 1.16)
    view.turn(0.1)
    const stopped = angle
    view.advance(performance.now() + 400)
    assert.equal(angle, stopped)
    view.reset()
    view.advance(performance.now() + 300)
    assert.ok(Math.abs(angle) < 1e-9)
    assert.equal(view.camera.right, start)
    media.matches = true
    view.rotate()
    assert.ok(Math.abs(angle - Math.PI / 2) < 1e-9)
    view.reset()
    assert.ok(Math.abs(angle) < 1e-9)
  } finally {
    if (old === undefined) delete globalThis.window
    else globalThis.window = old
    if (ratio === undefined) delete globalThis.devicePixelRatio
    else globalThis.devicePixelRatio = ratio
  }
})

test('crew status distinguishes cooling, wounds, a short break and sleep', async () => {
  const { condition, urgent } = await import('../web/src/game/condition.ts')
  const p = { health: 90, hunger: 90, thirst: 90, cold: 0, injury: 0, fatigue: 0 }
  assert.equal(condition({ ...p, cold: 55 }), 'Nhiễm lạnh')
  assert.equal(condition({ ...p, injury: 50 }), 'Bị thương')
  assert.equal(condition({ ...p, recovering: true }), 'Hồi sức')
  assert.equal(condition({ ...p, fatigue: 80 }), 'Buồn ngủ')
  assert.equal(urgent({ ...p, cold: 75 }), true)
  assert.equal(urgent({ ...p, injury: 50 }), true)
})

test('bench and still occupy two cells and the last inlet stays open during construction', () => {
  const has = (cells, x, z) => cells.some(([a, b]) => a === x && b === z)
  assert.equal(availableCells([], 5).length, 20)
  assert.equal(availableCells([], 6).length, 14)
  assert.ok(has(availableCells([], 5), 0, 0))
  assert.ok(!has(availableCells([], 6), 0, 0))
  const station = [6, 0, -2]
  const open = [0, 0, -3]
  const blocked = [0, 1, -3]
  assert.ok(has(availableCells([station], 0), 0, -3))
  assert.ok(!has(availableCells([station, open], 0), 1, -3))
  assert.ok(!has(availableCells([open], 0, [{ kind: 6, x: 0, z: -2 }]), 1, -3))
  assert.ok(!has(availableCells([open, blocked], 6), 0, -2))
  assert.ok(!has(availableCells([station], 5), 1, -2))
})

test('each active plan has a single build group and a catalogue icon', () => {
  const kinds = structures.flatMap((name, kind) => (name ? [kind] : []))
  const select = (group) => kinds.filter((kind) => inGroup(kind, group))
  assert.deepEqual(select('all'), kinds)
  assert.deepEqual(select('structure'), [0, 4, 11])
  assert.deepEqual(select('device'), [5, 6, 7, 8, 9, 10])
  assert.deepEqual(select('decor'), [])
  for (const kind of kinds) {
    assert.ok(plans[kind].icon)
    assert.equal(buildGroups.filter(({ id }) => id !== 'all' && inGroup(kind, id)).length, 1)
  }
})

test('One-tile fishing station needs a free side even before it is complete', () => {
  const has = (cells, x, z) => cells.some(([a, b]) => a === x && b === z)
  assert.equal(has(availableCells([], 7), 0, 1), false)
  assert.ok(has(availableCells([], 7), 0, 2))
  assert.equal(has(availableCells([], 0, [{ kind: 7, x: 0, z: 2 }]), 0, 3), false)
  assert.equal(has(availableCells([[7, 0, 2]], 0), 0, 3), false)
  assert.ok(has(availableCells([[8, 0, 2]], 0), 0, 3))
})

test('rail nets span two parallel rim cells and reserve both inlets through construction', () => {
  const options = availableCells([], 10)
  assert.equal(options.length, 8)
  assert.ok(availableCells([[0, -2, 3]], 10).every(([, z]) => z < 0))
  assert.ok(availableCells([], 10, [{ kind: 0, x: -2, z: -3 }]).every(([, z]) => z > 0))
  assert.ok(options.every(([, z]) => Math.abs(z) === 2))
  for (const z of [-2, 2]) {
    const water = 3 * Math.sign(z)
    for (const x of [0, 1]) {
      const hasFloor = (list) => list.some(([a, b]) => a === x && b === water)
      const around = [
        [0, -1, water],
        [0, -1, water + Math.sign(z)],
      ]
      const front = (list) => list.some(([a, b]) => a === 0 && b === water + Math.sign(z))
      assert.ok(front(availableCells(around, 0)))
      assert.ok(!front(availableCells([...around, [10, 0, z]], 0)))
      assert.ok(!front(availableCells(around, 0, [{ kind: 10, x: 0, z }])))
      assert.ok(!hasFloor(availableCells([[10, 0, z]], 0)))
      assert.ok(!hasFloor(availableCells([], 0, [{ kind: 10, x: 0, z }])))
      assert.ok(!availableCells([[0, x, water]], 10).some(([a, b]) => a === 0 && b === z))
    }
  }
})

test('a pivot reserves both vertical cells, keeps water access and cannot seal the corner', () => {
  const bench = [5, 0, 1]
  const depot = [4, -1, -1]
  const has = (cells, x, z) => cells.some(([a, b]) => a === x && b === z)
  const turn = (extra) => availableCells([depot, bench, ...extra], 5, [], [], true, bench)
  assert.ok(has(turn([]), 0, 1))
  assert.ok(!has(turn([[8, 2, 1]]), 1, 1))
  assert.ok(!has(availableCells([bench], 8, [], [[0, 1]]), 0, 2))
  const still = { kind: 6, x: 2, z: 0, turned: true }
  assert.ok(!has(availableCells([[0, 3, 0]], 0, [still]), 3, 1))
  assert.ok(has(availableCells([], 6, [], [], true), 2, 0))
})

test('bow and stern anchors keep both water rows clear, including during construction', () => {
  const ends = availableCells([], 10, [], [], true)
  assert.equal(ends.length, 8)
  assert.ok(ends.every(([x]) => Math.abs(x) === 2))
  for (const x of [-2, 2]) {
    const outward = x + Math.sign(x)
    const around = [
      [0, outward, 1],
      [0, outward + Math.sign(x), 1],
    ]
    for (const choices of [
      availableCells([...around, [10, x, -1]], 0, [], [[x, -1]]),
      availableCells(around, 0, [{ kind: 10, x, z: -1, turned: true }]),
    ])
      assert.ok(!choices.some(([a, b]) => b === 0 && Math.sign(x) * a > 2))
  }
})

test('a delayed poll drains the whole backlog without skipping the approach', async (t) => {
  let poll,
    now = 0
  const batches = []
  t.mock.method(performance, 'now', () => now)
  globalThis.window = {
    setInterval: (fn) => {
      poll = fn
    },
  }
  globalThis.document = { hidden: false }
  try {
    startClock(
      () => 3,
      async (steps) => {
        batches.push(steps)
      },
    )
    now = 2000
    poll()
    await Promise.resolve()
    poll()
    await Promise.resolve()
    assert.deepEqual(batches, [3, 3])
  } finally {
    delete globalThis.window
    delete globalThis.document
  }
})

test('water stain follows floor edges, gaps and both build limits', async () => {
  const { deckRows, maskWidth } = await import('../web/src/models/raft/weathering.ts')
  const cells = [
    [4, -1, -1],
    [0, 3, 0],
    [0, 3, 2],
    [0, 4, 0],
    [0, 5, 0],
    [0, -5, -5],
    [0, 5, 5],
    [0, -40, 40],
    [0, 32, 0],
    [4, 3, 1],
  ]
  for (const tiles of [[], cells, []]) {
    const rows = deckRows(tiles)
    for (let z = -41; z <= 41; z++) {
      for (let x = -41; x <= 41; x++) {
        const occupied =
          Math.max(Math.abs(x), Math.abs(z)) <= 2 ||
          tiles.some(([kind, tx, tz]) => kind === 0 && tx === x && tz === z)
        assert.equal(Boolean(rows[(41 + z) * maskWidth + 41 + x]), occupied)
      }
    }
  }
})

test('a broad cargo wake outlasts the smaller wash of a floating scrap', async () => {
  const { foamTrails } = await import('../web/src/terrain/ocean/trails.ts')
  const residue = (radius) => {
    const field = foamTrails()
    const drift = { visible: true, position: { x: 0, z: 0 } }
    const radii = new Float32Array([radius])
    field.advance(0, 0, 0, [drift], radii, () => 0)
    drift.visible = false
    field.advance(0.2, 0, 0, [drift], radii, () => 0)
    return field.texture.image.data.reduce((a, b) => a + b, 0)
  }
  assert.ok(residue(0.39) > residue(0.18) && residue(0.18) > 0)
})

test('extended coordinates preserve cargo ids and protect an inlet from being enclosed', async () => {
  const { siteKey } = await import('../web/src/game/sites.ts')
  assert.deepEqual(
    [
      { x: 1, z: -5 },
      { x: 0, z: 6 },
    ].map(siteKey),
    [66, 3407],
  )
  assert.notEqual(siteKey({ x: 0, z: 6, level: 1 }), 3407)
  const channel = []
  for (let x = 3; x <= 10; x++) channel.push([0, x, -1], [0, x, 1])
  const has = (options, a, b) => options.some(([x, z]) => x === a && z === b)
  assert.ok(has(availableCells(channel, 7), 2, 0))
  assert.ok(!has(availableCells([...channel, [7, 2, 0]], 0), 10, 0))
  assert.ok(!has(availableCells(channel, 7, [{ kind: 0, x: 10, z: 0 }]), 2, 0))
  const { hullField } = await import('../web/src/terrain/ocean/hull.ts')
  const field = hullField(48)
  field.update([[0, -20, 20]])
  const n = field.texture.image.width
  assert.equal(field.data[Math.floor((n * 44) / 48) * n + Math.floor((n * 4) / 48)], 4)
})

import { doorway, housing, sleepingAt } from '../web/src/game/housing.ts'
test('tent keeps a door open and counts population separately from sleep', () => {
  const b = [[4, -1, -1]]
  const offered = (cells) => cells.some(([x, z]) => x === 1 && z === -2)
  assert.ok(offered(availableCells(b, 11)))
  assert.ok(!offered(availableCells([...b, [5, 1, 0]], 11)))
  const g = {
    buildings: b,
    people: [
      { health: 100, sleeping_in: [1, -2], pos: [1, 0], resting: true },
      { health: 90 },
      { health: 80 },
    ],
    sites: [],
    turned: [],
  }
  assert.equal(housing(g).capacity, 0)
  assert.equal(doorway(g, g.people[0]), undefined)
  b.push([11, 1, -2])
  assert.deepEqual(housing(g), { capacity: 2, residents: 3, free: 0 })
  assert.deepEqual(doorway(g, g.people[0]), { x: 1.5, z: -1 })
  b.push([11, -2, 1])
  assert.equal(housing(g).free, 1)
  assert.ok(sleepingAt(g, g.people[0], 1, -2))
  assert.ok(!sleepingAt(g, g.people[0], -2, 1))
  g.people[0].resting = false
  assert.ok(!sleepingAt(g, g.people[0], 1, -2))
  assert.equal(doorway(g, g.people[0]), undefined)
  assert.deepEqual(housing(g), { capacity: 4, residents: 3, free: 1 })
  g.people[0].resting = true
  g.sites.push({ kind: 11, change: { from: [1, -2] } })
  assert.equal(housing(g).capacity, 2)
  assert.equal(doorway(g, g.people[0]), undefined)
})

import {
  castawayCapacity,
  craftInfo,
  lookKey,
  personCapacity,
  personName,
  personTrait,
  personXpBonus,
  rankInfo,
} from '../web/src/game/crew.ts'
import { proceduralPortrait } from '../web/src/ui/assets/portrait.ts'
test('castaway ranks, traits, capacities and procedural portraits stay consistent', () => {
  assert.deepEqual(
    [1, 2, 3, 4].map((r) => [rankInfo(r).code, rankInfo(r).xpBonus]),
    [
      ['C', 0],
      ['B', 15],
      ['A', 35],
      ['S', 60],
    ],
  )
  assert.equal(craftInfo(0).title, 'Mảnh bè trôi')
  assert.equal(craftInfo(1).title, 'Đảo nổi nhỏ')
  assert.equal(craftInfo(2).title, 'Xuồng cứu sinh')
  const recruited = {
    id: 3,
    name: 'Linh',
    rank: 4,
    trait_id: 5,
    traits: [8, 7, 9, 7, 7, 7, 7, 7, 7],
    look: { sex: 1, skin: 2, hair: 3, style: 4, face: 1, beard: 0, build: 1, shirt: 2 },
  }
  assert.equal(personName(recruited), 'Linh')
  assert.equal(personXpBonus(recruited), 60)
  assert.equal(personXpBonus({ id: 2, rank: 0 }), 10)
  assert.deepEqual(personTrait(recruited), ['Khỏe vai', 'Sức mang +4'])
  assert.equal(personCapacity(recruited), 8 * 2 + 14 + 4)
  assert.equal(castawayCapacity(recruited), 34)
  assert.equal(lookKey(recruited.look), '1-2-3-4-1-0-1-2')
  const svg = proceduralPortrait(recruited.look, 'Khỏe mạnh')
  assert.ok(svg.startsWith('<svg') && svg.includes('viewBox="0 0 80 80"'))
})
