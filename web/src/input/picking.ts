import * as T from 'three'
import { driftScale, entityScale } from '../render/scale'
import type { Viewport } from '../render/viewport'
export type Pick =
  | { type: 'site'; key: number }
  | { type: 'collect'; slot: number }
  | { type: 'person'; person: number }
  | { type: 'build'; kind: number; x: number; z: number }

interface Targets {
  markers: T.Group
  sites: { root: T.Group }
  mode: number
}
export function createPicker(
  view: Viewport,
  construction: Targets,
  people: T.Object3D[],
  drifts: T.Object3D[],
) {
  const vec = new T.Vector3(),
    ray = new T.Raycaster()
  function pick(x: number, y: number): Pick | undefined {
    const { mode, markers } = construction
    const { w, h, camera } = view
    if (mode >= 0) {
      ray.setFromCamera(new T.Vector2((x / w) * 2 - 1, 1 - (y / h) * 2), camera)
      const obj = ray.intersectObjects(markers.children, false)[0]?.object
      if (obj) return { type: 'build', kind: mode, x: obj.position.x, z: obj.position.z }
      return
    }
    let result: Pick | undefined,
      best = Infinity
    function check(obj: T.Object3D, height: number, hit: Pick) {
      if (!obj.visible) return
      obj.getWorldPosition(vec)
      vec.y += height
      vec.project(camera)
      const distance = Math.hypot(((vec.x + 1) * w) / 2 - x, ((1 - vec.y) * h) / 2 - y)
      if (distance < Math.max(25, (w * 0.477) / (camera.right * 2)) && distance < best) {
        best = distance
        result = hit
      }
    }
    construction.sites.root.children.forEach((o) =>
      check(o, o.userData.height * 0.4, { type: 'site', key: o.userData.id }),
    )
    people.forEach((p, i) => check(p, 0.5 * entityScale, { type: 'person', person: i }))
    drifts.forEach((p, i) => check(p, 0.119 * driftScale, { type: 'collect', slot: i }))
    return result
  }

  return pick
}
