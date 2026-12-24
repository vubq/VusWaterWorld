import * as T from 'three'

import { driftModel } from '../models/props/drift'
import { customModel } from '../models/library'
import { driftIds } from '../models/library/catalog'
import { floatOnWaves } from '../terrain/ocean/waves'
import type { Tile } from '../game/types'
export function createDrifts(scene: T.Scene) {
  const shapes = driftIds.map((_, kind) => driftModel(kind))

  const radii = [5.42, 7.12, 4.36, 5.82, 4.5, 5.59, 5.99, 5.36, 5.98, 5.1, 4.6, 5.94]
  const drifts = radii.map((_, i) => {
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
  function animate(
    t: number,
    portrait: boolean,
    { floors, extent }: { floors: Tile[]; extent: number },
    phases: Float32Array,
    gain: number,
  ) {
    drifts.forEach(({ obj, piece }, i) => {
      const a = (i * Math.PI) / 6 + 0.12 + 0.042 * Math.sin(0.28 * t + i)

      const sin = Math.sin(a),
        cos = Math.cos(a)
      let r = radii[i]
      if (portrait && i === 1) r = 5.16
      if (portrait && i === 7) r = 6.22
      if (portrait && i === 6) r = 6.66
      for (const [, x, z] of floors)
        if (Math.hypot(r * sin - x, r * cos - z) < 1.27) r = Math.max(r, extent + 0.62)
      floatOnWaves(r * sin, r * cos, phases, obj.position, obj.rotation, gain)
      obj.position.y += i % 2 === 0 ? 0.008 : 0.025
      obj.rotation.y = i * 1.422 + 0.12 * Math.sin(t + i)
      piece.rotation.z = 0.035 * Math.sin(t * 1.55 + i)
    })
  }
  return { targets, animate }
}
