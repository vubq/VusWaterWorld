import * as T from 'three'

import { driftModel } from '../models/props/drift'
import { customModel } from '../models/library'
import { driftIds } from '../models/library/catalog'
import { ripple } from '../vfx/ripple'
import type { Tile } from '../game/types'
import type { Patch } from '../render/contactShadows'
export function createDrifts(scene: T.Scene) {
  const shapes = driftIds.map((_, kind) => driftModel(kind))

  const ring = ripple(0.465)
  const radii = [5.42, 7.12, 4.36, 5.82, 4.5, 5.59, 5.99, 5.36, 5.98, 5.1, 4.6, 5.94]
  const drifts = radii.map((_, i) => {
    const obj = new T.Group()
    const kind = i % driftIds.length
    const piece = customModel(driftIds[kind]) ?? shapes[kind].clone()
    piece.traverse((node) => (node.castShadow = false))
    const rim = ring.clone()
    obj.add(piece, rim)
    scene.add(obj)
    return { obj, piece, rim }
  })
  const targets = drifts.map((d) => d.obj)
  function animate(
    t: number,
    portrait: boolean,
    { floors, extent }: { floors: Tile[]; extent: number },
    patch: Patch,
  ) {
    drifts.forEach(({ obj, piece, rim }, i) => {
      const a = (i * Math.PI) / 6 + 0.12 + 0.042 * Math.sin(0.28 * t + i)

      let r = radii[i]
      if (portrait && i === 1) r = 5.16
      if (portrait && i === 7) r = 6.22
      if (portrait && i === 6) r = 6.66
      for (const [, x, z] of floors)
        if (Math.hypot(r * Math.sin(a) - x, r * Math.cos(a) - z) < 1.27) r = Math.max(r, extent + 0.62)
      obj.position.set(r * Math.sin(a), 0.086 + 0.026 * Math.sin(t * 1.7 + i), r * Math.cos(a))
      if (obj.visible) patch(obj.position.x + 0.044, 0.115, obj.position.z + 0.061, 1.13)
      obj.rotation.y = i * 1.422 + 0.12 * Math.sin(t + i)
      piece.rotation.z = 0.156 * Math.sin(t * 1.55 + i)
      rim.scale.setScalar(1 + 0.09 * Math.cos(t * 2 + i))
    })
  }
  return { targets, animate }
}
