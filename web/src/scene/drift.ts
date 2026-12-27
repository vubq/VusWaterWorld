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
// Keep the last contact offset on the mesh. It survives transfers from
// offshore to selectable to trailing, but not slot reuse by another ID.
function separateOnWaves(targets: T.Group[], dt: number) {
  const decay = Math.exp(-dt * 2.4)
  for (const obj of targets) {
    const data = obj.children[0].userData
    const { x, z } = obj.position
    obj.position.x += (data.pushX ?? 0) * decay
    obj.position.z += (data.pushZ ?? 0) * decay
    data.rawX = x
    data.rawZ = z
  }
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
  for (const obj of targets) {
    const data = obj.children[0].userData
    data.pushX = obj.position.x - data.rawX
    data.pushZ = obj.position.z - data.rawZ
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
  id: number,
  x: number,
  z: number,
  t: number,
  phases: Float32Array,
  gain: number,
) {
  floatOnWaves(x, z, phases, obj.position, obj.rotation, gain)
  const data = obj.children[0].userData
  if (data.driftId !== id) {
    data.driftId = id
    data.pushX = data.pushZ = 0
  }
  obj.rotation.y = id * 1.422 + 0.12 * Math.sin(t + id)
  obj.children[0].rotation.z = 0.035 * Math.sin(t * 1.55 + id)
}

// Authoritative positions are one presentation step apart in ordinary play.
// Preserve the last wave-free sample across irregular replies. The forecast
// carries the velocity, only the positional error needs blending.
function motion() {
  return { x: 0, z: 0, dx: 0, dz: 0, at: 0, px: 0, pz: 0 }
}
type Motion = ReturnType<typeof motion>
function advance(m: Motion, previous: number, now: number) {
  const dt = now - previous
  if (dt <= 0 || !Number.isFinite(dt)) return
  const remain = m.at - previous
  const correctionX = m.x - m.px - m.dx * remain
  const correctionZ = m.z - m.pz - m.dz * remain
  // Finish on the next known sample when possible. If already late, bound
  // the correction so a delayed turn does not dump its error into one frame.
  const blend = Math.min(1, dt / Math.max(0.6, remain, Math.hypot(correctionX, correctionZ) / 0.24))
  m.px += m.dx * dt + correctionX * blend
  m.pz += m.dz * dt + correctionZ * blend
}
type Departure = Motion & { obj: T.Group; id: number }

export function createDrifts(scene: T.Scene, camera: T.OrthographicCamera) {
  const drifts = Array.from({ length: 12 }, () => {
    const obj = group()
    obj.visible = false
    scene.add(obj)
    return {
      obj,
      id: -1,
      item: -1,
      ...motion(),
    }
  })
  const targets = drifts.map((d) => d.obj)
  // Departures are independent of the 12 slots. On a wide screen the old
  // mesh may still be visible when its replacement arrives on another edge.
  const departures: Departure[] = []
  // Future serials can share a slot. They have no pick target or wake until
  // the server admits them, and never borrow time from the approach path.
  const offshore = new Map<number, Motion & { hint: Approach; obj: T.Group }>()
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
        departures.push({
          obj: tail,
          id: entry.id,
          at: ticks + 1,
          x,
          z,
          dx,
          dz,
          px: entry.px,
          pz: entry.pz,
        })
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
        entry.px = incoming.px
        entry.pz = incoming.pz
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
      if (same && entry.at === ticks + 1 && entry.x === x && entry.z === z) return
      const follow = Number.isFinite(previousFrame) && (incoming || same)
      entry.at = ticks + 1
      if (!follow) {
        entry.px = x
        entry.pz = z
      }
      const elapsed = incoming ? Math.max(1, ticks - incoming.hint.at + 1) : steps
      entry.dx = follow ? (x - entry.x) / elapsed : 0
      entry.dz = follow ? (z - entry.z) / elapsed : 0
      // A crowded arrival can be placed further upstream by Rust. The
      // difference is a position correction, not a new drift velocity.
      if (incoming && (entry.dx < 0 || Math.hypot(entry.dx, entry.dz) > 0.5)) {
        entry.dx = incoming.hint.dx / 100
        entry.dz = incoming.hint.dz / 100
      }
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
      let entry = offshore.get(hint.id)
      if (!entry) {
        const obj = group()
        obj.visible = false
        obj.userData.outOfReach = true
        entry = { hint, obj, ...motion() }
        offshore.set(hint.id, entry)
      } else if (entry.hint.item !== hint.item || entry.hint.parcel !== hint.parcel) {
        entry.obj.clear()
      }
      entry.hint = hint
      entry.x = hint.x / 100
      entry.z = hint.z / 100
      entry.dx = hint.dx / 100
      entry.dz = hint.dz / 100
      if (!entry.at && Number.isFinite(previousFrame)) {
        entry.px = entry.x + entry.dx * (previousFrame - hint.at)
        entry.pz = entry.z + entry.dz * (previousFrame - hint.at)
      }
      entry.at = hint.at
    }
  }
  function animate(t: number, phases: Float32Array, gain: number, visualTick: number) {
    visible.length = 0
    for (const entry of drifts) {
      const { obj, id } = entry
      if (!obj.visible || !obj.children.length) continue
      advance(entry, previousFrame, visualTick)
      float(obj, id, entry.px, entry.pz, t, phases, gain)
      visible.push(obj)
    }
    for (const entry of offshore.values()) {
      if (!Number.isFinite(previousFrame)) {
        entry.px = entry.x + entry.dx * (visualTick - entry.at)
        entry.pz = entry.z + entry.dz * (visualTick - entry.at)
      } else advance(entry, previousFrame, visualTick)
      const { obj, hint: a, px: x, pz: z } = entry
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
      advance(d, previousFrame, visualTick)
      const { px: x, pz: z } = d
      if (visualTick >= d.at && visualTick > previousFrame && outside(camera, x, z)) {
        d.obj.visible = false
        d.obj.removeFromParent()
        departures.splice(i, 1)
        continue
      }
      float(d.obj, d.id, x, z, t, phases, gain)
      visible.push(d.obj)
    }
    separateOnWaves(visible, Math.max(0, visualTick - previousFrame))
    previousFrame = visualTick
  }
  return { animate, sync, targets }
}
