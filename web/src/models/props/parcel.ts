import type { Mesh } from 'three'
import { SalvageMesh } from './salvage/shapes'
import { driftScale } from '../../render/scale'

// A parcel has its own silhouette, independent of the item an NPC will pick up.
const cache = new Map<number, Mesh>()
export function parcelModel(kind: number) {
  const template = cache.get(kind)
  if (template) return template.clone()
  const model = new SalvageMesh()
  const w = [0, 0.53, 0.692, 0.77, 0.611][kind],
    d = w * 0.67,
    h = w * 0.61
  const band = ['', '#db6133', '#238b8d', '#335275', '#167a66'][kind]
  model.roundedBox('#70391f', 'wood', [0, 0, 0], [w, h, d], 0.035, 2, [0, 0, 0])
  for (let j = -2; j <= 2; j++) {
    const x = w * 0.189 * j
    const tone = ['#af6936', '#efb466', '#d3934d', '#c4813b', '#da9248'][j + 2]
    model.box(tone, 'wood', [x, h * 0.502, 0], [w * 0.18, 0.035, d * 0.98])
    for (const s of [-1, 1]) model.box(tone, 'wood', [x, 0, s * 0.5 * d], [0.18 * w, 0.95 * h, 0.022])
  }
  for (const s of [-1, 1]) {
    const x = s * 0.298 * w
    model.box(band, 'metal', [x, h * 0.516, 0], [0.104 * w, 0.04, d + 0.035])
    for (const t of [-1, 1]) {
      model.box(band, 'metal', [x, 0, t * (d * 0.5 + 0.018)], [0.104 * w, h, 0.028])
      model.box('#efc278', 'wood', [s * 0.49 * w, t * h * 0.398, 0], [0.042, 0.061, d + 0.026])
      model.cyl('#f6d897', 'metal', [x, h * 0.52 + 0.021, t * d * 0.39], 0.014, 0.012, 8)
    }
  }
  model.box('#ffe3a6', 'plain', [0, h * 0.53, 0], [w * 0.24, 0.021, d * 0.33], [0, 0.16, 0])
  if (kind === 4)
    for (const x of [-0.12, 0, 0.12]) {
      model.ellipsoid('#ff8736', 'polymer', [x, h * 0.54, 0.05], [0.048, 0.052, 0.112])
      model.rod('#fff1c4', 'hemp', [x - 0.041, h * 0.575, 0.045], [x + 0.041, h * 0.575, 0.045], 0.02, 7)
    }
  model.waterline(0.32)
  model.scale(driftScale)
  const mesh = model.mesh()
  mesh.name = 'parcel-' + kind
  cache.set(kind, mesh)
  return mesh.clone()
}
