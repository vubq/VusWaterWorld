import * as T from 'three'

import { driftModel } from '../models/props/drift'
import { floatOnWaves } from '../terrain/ocean/waves'
import type { Game } from '../game/types'
export function createDrifts(scene: T.Scene) {
  const drifts = Array.from({ length: 12 }, () => {
    const obj = new T.Group()
    obj.rotation.order = 'XZY'
    scene.add(obj)
    return { obj, item: -1 }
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
      const item = f.goods.findIndex((n) => n > 0)
      const entry = drifts[i]
      if (item >= 0 && entry.item !== item) {
        const piece = driftModel(item)
        piece.traverse((node) => {
          node.castShadow = false
          node.layers.enable(1)
        })
        obj.clear().add(piece)
        entry.item = item
      }
      const nx = f.x / 100,
        nz = f.z / 100
      if (reset || !obj.visible || Math.hypot(dest[i].x - nx, dest[i].y - nz) > 2.5) last[i].set(nx, nz)
      else last[i].copy(dest[i])
      dest[i].set(nx, nz)
      obj.visible = g.drift[i] <= g.ticks
    })
  }
  function animate(t: number, phases: Float32Array, gain: number) {
    const u = Math.min(1, Math.max(0, (t - start) / duration))
    drifts.forEach(({ obj }, i) => {
      if (!obj.visible || !obj.children.length) return
      const piece = obj.children[0]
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
