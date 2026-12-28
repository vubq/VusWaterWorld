import * as T from 'three'
import { footprint } from '../game/catalog'
import { previewModel } from '../models/buildings/stages'
import { footprintCenter } from '../models/raft/starter'
import { entityScale } from '../render/scale'
import type { Pick } from '../input/picking'

// One small mesh in deck space. The outline stays aligned when the raft tilts.
export function selection(deck: T.Group, people: T.Object3D[], refresh: () => void) {
  const ring = new T.RingGeometry(0.345 * entityScale, 0.395 * entityScale, 36).rotateX(-Math.PI / 2)
  const tile = new T.RingGeometry(0.55, 0.62, 4, 1, Math.PI / 4).rotateX(-Math.PI / 2)
  const tile2 = new T.RingGeometry(1.22, 1.32, 4, 1, Math.PI / 4).rotateX(-Math.PI / 2)
  const mesh = new T.Mesh(
    ring,
    new T.MeshBasicMaterial({ color: 0xfff193, transparent: true, depthWrite: false }),
  )
  mesh.visible = false
  mesh.renderOrder = 1
  deck.add(mesh)
  let preview: T.Group | undefined
  return (target?: Pick) => {
    if (
      preview &&
      (target?.type !== 'build' ||
        target.kind !== preview.userData.kind ||
        target.x !== preview.userData.x ||
        target.z !== preview.userData.z ||
        target.turned !== preview.userData.turned)
    ) {
      preview.removeFromParent()
      preview = undefined
    }
    if (target?.type === 'build' && !preview) {
      const [fw, fd] = footprint(target.kind, target.turned)
      const [cx, cz] = footprintCenter(target.x, target.z, fw, fd)
      preview = previewModel(target.kind, target.x, target.z, target.turned)
      preview.userData = { kind: target.kind, x: target.x, z: target.z, turned: target.turned }
      if (target.turned) preview.rotation.y = -Math.PI / 2
      preview.position.set(cx, 0.09, cz)
      deck.add(preview)
      refresh()
    }
    const visible =
      target &&
      ((target.type === 'person' && people[target.person].visible) ||
        target.type === 'build' ||
        target.type === 'building')
    if (!visible) {
      if (mesh.visible) {
        mesh.visible = false
        refresh()
      }
      return
    }
    let px = 0,
      pz = 0,
      py = 0.075,
      geo = tile
    if (target.type === 'person') {
      const p = people[target.person].position
      px = p.x
      pz = p.z
      py = 0.018
      geo = ring
    } else {
      const [fw, fd] = footprint(target.kind, target.turned)
      const [cx, cz] = footprintCenter(target.x, target.z, fw, fd)
      px = cx
      pz = cz
      py = target.type === 'building' ? 0.025 : 0.075
      geo = fw > 1 || fd > 1 ? tile2 : tile
    }
    if (mesh.visible && mesh.geometry === geo && px === mesh.position.x && pz === mesh.position.z) return
    mesh.geometry = geo
    mesh.position.set(px, py, pz)
    mesh.visible = true
    refresh()
  }
}
