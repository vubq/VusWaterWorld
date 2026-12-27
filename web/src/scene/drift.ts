import { parcelModel } from '../models/props/parcel'
import * as T from 'three'

import { driftModel } from '../models/props/drift'
import { floatOnWaves } from '../terrain/ocean/waves'
import { outside } from './driftEdge'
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

function piece(item: number) {
  const mesh = item < 0 ? parcelModel(-item - 1) : driftModel(item)
  mesh.traverse((node) => {
    node.castShadow = false
    node.layers.enable(1)
  })
  return mesh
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

type Departure = { obj: T.Group; id: number; at: number; x: number; z: number; dx: number; dz: number }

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
    }
  })
  const targets = drifts.map((d) => d.obj)
  // Departures are independent of the 12 slots. On a wide screen the old
  // mesh may still be visible when its replacement arrives on another edge.
  const departures: Departure[] = []
  // Future serials can share a slot. They have no pick target or wake until
  // the server admits them, and never borrow time from the approach path.
  const offshore = new Map<number, { hint: Approach; obj: T.Group; dx: number; dz: number }>()
  const visible: T.Group[] = []
  let ticks = 0,
    previousFrame = -Infinity
  function sync(g: Game, reset: boolean, approaches: Approach[] = []) {
    const steps = Math.max(1, g.ticks - ticks)
    ticks = g.ticks
    if (reset) {
      for (const d of departures) d.obj.removeFromParent()
      departures.length = 0
      for (const { obj } of offshore.values()) obj.removeFromParent()
      offshore.clear()
      previousFrame = -Infinity
    }
    drifts.forEach((entry, i) => {
      const { obj } = entry
      const f = g.objects[i]
      const active = g.drift[i] <= ticks
      const incoming = active ? offshore.get(f.id) : undefined
      if (!active && !reset && entry.id === f.id && obj.visible && f.speed > 0) {
        const x = f.x / 100,
          z = f.z / 100
        let dx = (x - entry.x) / steps,
          dz = (z - entry.z) / steps
        if (!dx && !dz) {
          dx = entry.dx
          dz = entry.dz
        }
        // Coast downstream even on a stale/zero final sample. Never
        // replace a real glancing velocity with a radial kick.
        if (dx <= 0) dx = f.speed / 100
        const tail = group()
        tail.userData.outOfReach = true
        tail.add(obj.children[0])
        scene.add(tail)
        departures.push({ obj: tail, id: entry.id, at: ticks, x, z, dx, dz })
        entry.item = -1
      }
      obj.visible = active
      if (!active) {
        entry.id = -1
        return
      }
      const same = !reset && entry.id === f.id
      const item = f.parcel ? -1 - f.parcel : f.goods.findIndex((n) => n > 0)
      if (incoming) {
        const a = incoming.hint
        entry.x = a.x / 100
        entry.z = a.z / 100
        if (incoming.obj.children.length) {
          obj.clear().add(incoming.obj.children[0])
          entry.item = item
        }
      }
      if (item !== -1 && item !== entry.item) {
        obj.clear().add(piece(item))
        entry.item = item
      }
      entry.id = f.id
      const x = f.x / 100,
        z = f.z / 100
      const follow = incoming || (same && Math.hypot(x - entry.x, z - entry.z) <= 2.5)
      const elapsed = incoming ? Math.max(1, ticks - incoming.hint.at + 1) : steps
      entry.dx = follow ? (x - entry.x) / elapsed : 0
      entry.dz = follow ? (z - entry.z) / elapsed : 0
      entry.x = x
      entry.z = z
    })
    const next = new Set(approaches.map((a) => a.id))
    for (const [id, entry] of offshore) {
      if (!next.has(id)) {
        entry.obj.removeFromParent()
        offshore.delete(id)
      }
    }
    for (const hint of approaches) {
      const entry = offshore.get(hint.id)
      if (entry) {
        if (entry.hint.item !== hint.item || entry.hint.parcel !== hint.parcel) entry.obj.clear()
        // A crowded deck can delay admission. Preserve the wave-free
        // position at the last rendered instant when a forecast changes.
        if (hint.at !== entry.hint.at && Number.isFinite(previousFrame)) {
          const remaining = Math.max(0, entry.hint.at - previousFrame)
          const until = Math.max(1, hint.at - previousFrame)
          entry.dx = (hint.x - entry.hint.x + entry.dx * remaining) / until
          entry.dz = (hint.z - entry.hint.z + entry.dz * remaining) / until
        }
        entry.hint = hint
      } else {
        const obj = group()
        obj.visible = false
        obj.userData.outOfReach = true
        offshore.set(hint.id, { hint, obj, dx: hint.dx, dz: hint.dz })
      }
    }
  }
  function animate(t: number, phases: Float32Array, gain: number, visualTick: number) {
    const offset = T.MathUtils.clamp(visualTick - ticks - 1, -1, 0.5)
    visible.length = 0
    drifts.forEach(({ obj, id, x, z, dx, dz }) => {
      if (!obj.visible || !obj.children.length) return
      float(obj, id, x + dx * offset, z + dz * offset, t, phases, gain)
      visible.push(obj)
    })
    for (const { obj, hint: a, dx, dz } of offshore.values()) {
      const travel = Math.min(visualTick - a.at, 0.5)
      const x = (a.x + dx * travel) / 100,
        z = (a.z + dz * travel) / 100
      obj.visible = !outside(camera, x, z)
      if (!obj.visible) continue
      if (!obj.children.length) {
        obj.add(piece(a.item ?? -1 - a.parcel))
        scene.add(obj)
      }
      float(obj, a.id, x, z, t, phases, gain)
      visible.push(obj)
    }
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
      float(d.obj, d.id, x, z, t, phases, gain)
      visible.push(d.obj)
    }
    previousFrame = visualTick
    separateOnWaves(visible)
  }
  return { animate, sync, targets }
}
