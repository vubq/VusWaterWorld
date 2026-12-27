import { parcelModel } from '../models/props/parcel'
import * as T from 'three'

import { driftModel } from '../models/props/drift'
import { floatOnWaves } from '../terrain/ocean/waves'
import type { Game } from '../game/types'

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
        a.x += x
        a.z += z
        b.x -= x
        b.z -= z
        changed = true
      }
    }
    if (!changed) break
  }
}

export function createDrifts(scene: T.Scene) {
  const drifts = Array.from({ length: 12 }, () => {
    const obj = new T.Group()
    // Once past the stern the same mesh coasts briefly, outside picking and
    // active water contacts. Never duplicate its geometry or material.
    const wash = new T.Group()
    obj.rotation.order = wash.rotation.order = 'XZY'
    obj.visible = wash.visible = false
    scene.add(obj, wash)
    return { obj, wash, item: -1, id: -1, x: 0, z: 0, dx: 0, dz: 0, arrived: -Infinity, missed: 0 }
  })
  const targets = drifts.map((d) => d.obj)
  let ticks = 0
  function sync(g: Game, reset: boolean) {
    const steps = Math.max(1, g.ticks - ticks)
    ticks = g.ticks
    drifts.forEach((entry, i) => {
      const { obj, wash } = entry
      const f = g.objects[i]
      const active = g.drift[i] <= ticks
      const same = !reset && entry.id === f.id
      if (!active && same && obj.visible && f.speed > 0) {
        entry.missed = ticks
        const dx = f.x / 100 - entry.x,
          dz = f.z / 100 - entry.z
        if (dx || dz) {
          entry.dx = dx / steps
          entry.dz = dz / steps
        } else if (!entry.dx && !entry.dz) entry.dx = f.speed / 100
        entry.x = f.x / 100
        entry.z = f.z / 100
        wash.add(obj.children[0])
        wash.visible = true
      }
      obj.visible = active
      if (reset || active || !same) {
        if (wash.children.length) obj.add(wash.children[0])
        wash.visible = false
      }
      entry.id = f.id
      if (!active) return
      const item = f.parcel ? -1 - f.parcel : f.goods.findIndex((n) => n > 0)
      if (item !== -1 && entry.item !== item) {
        const piece = f.parcel ? parcelModel(f.parcel) : driftModel(item)
        piece.traverse((node) => {
          node.castShadow = false
          node.layers.enable(1)
        })
        obj.clear().add(piece)
        entry.item = item
      }
      const x = f.x / 100,
        z = f.z / 100
      const follow = same && Math.hypot(x - entry.x, z - entry.z) <= 2.5
      entry.dx = follow ? (x - entry.x) / steps : 0
      entry.dz = follow ? (z - entry.z) / steps : 0
      if (!same) entry.arrived = reset ? -Infinity : ticks
      entry.x = x
      entry.z = z
    })
  }
  function animate(t: number, phases: Float32Array, gain: number, visualTick: number) {
    // Use the same fractional clock as terrain and wake, even at 3× or paused.
    const offset = T.MathUtils.clamp(visualTick - ticks - 1, -1, 0.5)
    drifts.forEach((entry, i) => {
      const { wash, x, z, dx, dz } = entry
      const obj = entry.obj.visible ? entry.obj : wash
      if (!obj.visible || !obj.children.length) return
      const age = visualTick - entry.missed
      const travel = obj === wash ? age - 1 : offset
      floatOnWaves(x + dx * travel, z + dz * travel, phases, obj.position, obj.rotation, gain)
      if (obj === wash) {
        obj.position.y -= 0.65 * T.MathUtils.smoothstep(age, 1, 4)
        if (age >= 4) obj.visible = false
      } else {
        obj.position.y -= 0.4 * (1 - T.MathUtils.smoothstep(visualTick - entry.arrived, 0, 1))
      }
      obj.rotation.y = i * 1.422 + 0.12 * Math.sin(t + i)
      obj.children[0].rotation.z = 0.035 * Math.sin(t * 1.55 + i)
    })
    separateOnWaves(targets)
  }
  return { animate, sync, targets }
}
