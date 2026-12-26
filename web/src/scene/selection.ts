import * as T from 'three'
import { previewModel } from '../models/buildings/stages'
import { entityScale } from '../render/scale'
import type { Pick } from '../input/picking'

// One small mesh in deck space. The outline stays aligned when the raft tilts.
export function selection(deck: T.Group, people: T.Object3D[], refresh: () => void) {
  const ring = new T.RingGeometry(0.345 * entityScale, 0.395 * entityScale, 36).rotateX(-Math.PI / 2)
  const tile = new T.RingGeometry(0.55, 0.62, 4, 1, Math.PI / 4).rotateX(-Math.PI / 2)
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
        target.x !== preview.position.x ||
        target.z !== preview.position.z)
    ) {
      preview.removeFromParent()
      preview = undefined
    }
    if (target?.type === 'build' && !preview) {
      preview = previewModel(target.kind, target.x, target.z)
      preview.userData.kind = target.kind
      preview.position.set(target.x, 0.09, target.z)
      deck.add(preview)
      refresh()
    }
    const visible = target && (target.type === 'person' || target.type === 'build')
    if (!visible) {
      if (mesh.visible) {
        mesh.visible = false
        refresh()
      }
      return
    }
    const p = target.type === 'person' ? people[target.person].position : target
    const geo = target.type === 'person' ? ring : tile
    if (mesh.visible && mesh.geometry === geo && p.x === mesh.position.x && p.z === mesh.position.z)
      return
    mesh.geometry = geo
    mesh.position.set(p.x, target.type === 'person' ? 0.018 : 0.075, p.z)
    mesh.visible = true
    refresh()
  }
}
