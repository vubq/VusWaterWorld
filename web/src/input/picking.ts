import * as T from 'three'
import { driftScale, entityScale } from '../render/scale'
import type { Viewport } from '../render/viewport'
export type Pick =
  | { type: 'site'; key: number }
  | { type: 'float'; slot: number }
  | { type: 'castaway'; id: number }
  | { type: 'person'; person: number }
  | { type: 'building'; turned?: boolean; kind: number; x: number; z: number }
  | { type: 'build'; turned?: boolean; kind: number; x: number; z: number }

interface Targets {
  markers: T.Group
  pickables: T.Group
  sites: { root: T.Group }
  mode: number
}
export function createPicker(
  view: Viewport,
  construction: Targets,
  people: T.Object3D[],
  drifts: T.Object3D[],
  castaway?: T.Object3D,
) {
  const vec = new T.Vector3(),
    ray = new T.Raycaster()
  function pick(x: number, y: number): Pick | undefined {
    const { mode, markers, pickables } = construction
    const { w, h, camera } = view
    const ndc = new T.Vector2((x / w) * 2 - 1, 1 - (y / h) * 2)
    if (mode >= 0) {
      ray.setFromCamera(ndc, camera)
      const hit = ray.intersectObjects(markers.children, false)[0]
      if (!hit) return
      const data = hit.object.userData
      const cell = hit.instanceId === undefined ? data : data.cells[hit.instanceId]
      return {
        type: cell.edit ? 'building' : 'build',
        turned: cell.turned,
        kind: cell.kind ?? mode,
        x: cell.x,
        z: cell.z,
      }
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
    if (pickables.children.length) {
      ray.setFromCamera(ndc, camera)
      const hit = ray.intersectObjects(pickables.children, false)[0]?.object
      if (hit) {
        const { kind, x, z } = hit.userData
        const building: Pick = { type: 'building', kind, x, z, turned: hit.userData.turned }
        if (!result) return building
        // A worker's enlarged tap radius may cover the whole station on a phone.
        // Compare actual projected centres within their overlapping touch targets.
        if (kind >= 5) check(hit, 0, building)
      }
    }
    if (result) return result
    if (castaway?.visible && castaway.userData.castawayId && !castaway.userData.dismissed) {
      castaway.getWorldPosition(vec)
      vec.y += 0.42
      vec.project(camera)
      const distance = Math.hypot(((vec.x + 1) * w) / 2 - x, ((1 - vec.y) * h) / 2 - y)
      const radius = Math.max(42, (w * 0.95) / (camera.right * 2))
      if (distance < radius) return { type: 'castaway', id: castaway.userData.castawayId }
    }
    drifts.forEach((p, i) => {
      if (!p.userData.outOfReach) check(p, 0.119 * driftScale, { type: 'float', slot: i })
    })
    return result
  }

  return pick
}
