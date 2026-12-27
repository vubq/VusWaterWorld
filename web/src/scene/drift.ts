import { parcelModel } from '../models/props/parcel'
import * as T from 'three'

import { driftModel } from '../models/props/drift'
import { floatOnWaves } from '../terrain/ocean/waves'
import { approach, leadIn, outside } from './driftEdge'
import type { Game, Approach } from '../game/types'

// Rust keeps centres 1.10 tiles apart. The horizontal wave displacement
// can still compress that gap between ticks. Project only close pairs apart,
// sharing the correction so the pair keeps flowing with the swell.
const clearance = 1.04
function separateOnWaves(targets: T.Group[]) {
  for (let pass = 0; pass < 5; pass++) {
    let changed = false
    for (let i = 1; i < targets.length; i++) {
      if (!targets[i].visible) continue
      const a = targets[i].position
      for (let j = 0; j < i; j++) {
        if (!targets[j].visible) continue
        const b = targets[j].position
        const dx = a.x - b.x,
          dz = a.z - b.z
        const squared = dx * dx + dz * dz
        if (squared >= clearance * clearance) continue
        const distance = Math.sqrt(squared)
        const shift = (clearance - distance) * 0.5
        const x = distance ? (dx * shift) / distance : shift
        const z = distance ? (dz * shift) / distance : 0
        // Cosmetic traffic yields to the selectable item, never the reverse.
        const aFar = !!targets[i].userData.outOfReach
        const bFar = !!targets[j].userData.outOfReach
        const share = aFar === bFar ? 1 : aFar ? 2 : 0
        a.x += x * share
        a.z += z * share
        b.x -= x * (2 - share)
        b.z -= z * (2 - share)
        changed = true
      }
    }
    if (!changed) break
  }
}

function group() {
  const obj = new T.Group()
  obj.rotation.order = 'XZY'
  return obj
}

function float(
  obj: T.Group,
  i: number,
  x: number,
  z: number,
  t: number,
  phases: Float32Array,
  gain: number,
) {
  floatOnWaves(x, z, phases, obj.position, obj.rotation, gain)
  obj.rotation.y = i * 1.422 + 0.12 * Math.sin(t + i)
  obj.children[0].rotation.z = 0.035 * Math.sin(t * 1.55 + i)
}

type Departure = { obj: T.Group; slot: number; at: number; x: number; z: number; dx: number; dz: number }

export function createDrifts(scene: T.Scene, camera: T.OrthographicCamera) {
  const drifts = Array.from({ length: 12 }, () => {
    const obj = group()
    obj.visible = false
    scene.add(obj)
    return {
      obj,
      id: -1,
      item: -1,
      x: 0,
      z: 0,
      dx: 0,
      dz: 0,
      path: undefined as ReturnType<typeof approach> | undefined,
    }
  })
  const targets = drifts.map((d) => d.obj)
  // Departures are independent of the 12 slots. On a wide screen the old
  // mesh may still be visible when its replacement arrives on another edge.
  const departures: Departure[] = []
  const visible: T.Group[] = []
  let ticks = 0,
    previousFrame = -Infinity
  function sync(g: Game, reset: boolean, approaches: Approach[] = []) {
    const steps = Math.max(1, g.ticks - ticks)
    ticks = g.ticks
    if (reset) {
      for (const d of departures) d.obj.removeFromParent()
      departures.length = 0
      previousFrame = -Infinity
    }
    drifts.forEach((entry, i) => {
      const { obj } = entry
      const f = g.objects[i]
      const active = g.drift[i] <= ticks
      const incoming = active ? undefined : approaches.find((a) => a.slot === i)
      if (!active && !reset && entry.id === f.id && obj.visible && f.speed > 0) {
        const x = f.x / 100,
          z = f.z / 100
        let dx = (x - entry.x) / steps,
          dz = (z - entry.z) / steps
        if (!dx && !dz) {
          dx = entry.dx
          dz = entry.dz
        }
        // A deflection on the last step must not send a missed object back
        // through the raft or leave it motionless in view.
        if (Math.hypot(dx, dz) < 0.1 || x * dx + z * dz <= 0) {
          const k = f.speed / 100 / Math.max(1, Math.hypot(x, z))
          dx = x * k
          dz = z * k
        }
        const tail = group()
        tail.userData.outOfReach = true
        tail.add(obj.children[0])
        scene.add(tail)
        departures.push({ obj: tail, slot: i, at: ticks, x, z, dx, dz })
        entry.item = -1
      }
      obj.visible = active || !!incoming
      obj.userData.outOfReach = !!incoming
      if (!obj.visible) {
        entry.id = -1
        entry.path = undefined
        return
      }
      const id = incoming?.id ?? f.id
      const same = !reset && entry.id === id
      const parcel = incoming?.parcel ?? f.parcel
      const item = parcel ? -1 - parcel : (incoming?.item ?? f.goods.findIndex((n) => n > 0))
      if (item !== -1 && entry.item !== item) {
        const piece = parcel ? parcelModel(parcel) : driftModel(item)
        piece.traverse((node) => {
          node.castShadow = false
          node.layers.enable(1)
        })
        obj.clear().add(piece)
        entry.item = item
      }
      entry.id = id
      if (incoming) {
        if (!same) {
          entry.x = incoming.x / 100
          entry.z = incoming.z / 100
          entry.dx = incoming.dx / 100
          entry.dz = incoming.dz / 100
          entry.path = approach(camera, entry.x, entry.z, entry.dx, entry.dz, g.drift[i])
        }
        return
      }
      const x = f.x / 100,
        z = f.z / 100
      const follow = same && (entry.path || Math.hypot(x - entry.x, z - entry.z) <= 2.5)
      const elapsed = entry.path ? Math.max(1, ticks - entry.path.at + 1) : steps
      entry.dx = follow ? (x - entry.x) / elapsed : 0
      entry.dz = follow ? (z - entry.z) / elapsed : 0
      entry.x = x
      entry.z = z
      entry.path = undefined
    })
  }
  function animate(t: number, phases: Float32Array, gain: number, visualTick: number) {
    const offset = T.MathUtils.clamp(visualTick - ticks - 1, -1, 0.5)
    visible.length = 0
    drifts.forEach(({ obj, x, z, dx, dz, path }, i) => {
      if (!obj.visible || !obj.children.length) return
      const travel = path ? leadIn(path, visualTick) : offset
      float(obj, i, x + dx * travel, z + dz * travel, t, phases, gain)
      visible.push(obj)
    })
    for (let i = departures.length - 1; i >= 0; i--) {
      const d = departures[i]
      const travel = visualTick - d.at - 1
      const x = d.x + d.dx * travel,
        z = d.z + d.dz * travel
      if (travel >= 0 && visualTick > previousFrame && outside(camera, x, z)) {
        d.obj.visible = false
        d.obj.removeFromParent()
        departures.splice(i, 1)
        continue
      }
      float(d.obj, d.slot, x, z, t, phases, gain)
      visible.push(d.obj)
    }
    previousFrame = visualTick
    separateOnWaves(visible)
  }
  return { animate, sync, targets }
}
