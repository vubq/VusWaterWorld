import * as T from 'three'

import { driftModel } from '../models/props/drift'
import { customModel } from '../models/library'
import { driftIds } from '../models/library/catalog'
import { floatOnWaves } from '../terrain/ocean/waves'
import type { Game } from '../game/types'
export function createDrifts(scene: T.Scene) {
  const shapes = driftIds.map((_, kind) => driftModel(kind))

  const drifts = Array.from({ length: 12 }, (_, i) => {
    const obj = new T.Group()
    const kind = i % driftIds.length
    const piece = customModel(driftIds[kind]) ?? shapes[kind].clone()
    piece.traverse((node) => {
      node.castShadow = false
      node.layers.enable(1)
    })
    obj.rotation.order = 'XZY'
    obj.add(piece)
    scene.add(obj)
    return { obj, piece }
  })
  const targets = drifts.map((d) => d.obj)
  const last = targets.map(() => new T.Vector2())
  const dest = targets.map(() => new T.Vector2())
  let start = 0,
    duration = 1
  function sync(g: Game, t: number, reset: boolean, speed: number) {
    duration = 1 / Math.max(1, speed)
    start = t
    targets.forEach((obj, i) => {
      const f = g.objects[i]
      const nx = f.x / 100,
        nz = f.z / 100
      if (reset || !obj.visible || Math.hypot(dest[i].x - nx, dest[i].y - nz) > 2.5)
        last[i].set(nx, nz)
      else last[i].copy(dest[i])
      dest[i].set(nx, nz)
      obj.visible = g.drift[i] <= g.ticks
    })
  }
  function animate(t: number, phases: Float32Array, gain: number) {
    const u = Math.min(1, Math.max(0, (t - start) / duration))
    drifts.forEach(({ obj, piece }, i) => {
      const a = last[i],
        b = dest[i]
      floatOnWaves(
        a.x + (b.x - a.x) * u,
        a.y + (b.y - a.y) * u,
        phases,
        obj.position,
        obj.rotation,
        gain,
      )
      obj.rotation.y = i * 1.422 + 0.12 * Math.sin(t + i)
      piece.rotation.z = 0.035 * Math.sin(t * 1.55 + i)
    })
  }
  return { animate, sync, targets }
}
