import * as T from 'three'
import type { ActionMotion } from './actions'
import { driftModel } from '../../props/drift'
import type { Rig } from '../rig'

const ease = T.MathUtils.smoothstep
const mix = T.MathUtils.lerp

// The same resource model moves from the waves to the palms or net.
export function animateCargo({ root, slots }: Rig) {
  const right = new T.Vector3(),
    left = new T.Vector3()
  const basket = new T.Group()
  basket.name = 'AnimatedCargo'
  root.add(basket)
  const origin = new T.Vector3()
  const orientation = new T.Quaternion(),
    wrist = new T.Quaternion()
  const items: T.Object3D[] = []
  const kinds: number[] = []
  function hide() {
    basket.visible = false
  }
  function show(n: ActionMotion, mode: 'pickup' | 'haul' | 'salvage', extent = 1) {
    const a = n.progress
    const pickup = mode === 'pickup'
    const carrying = mode === 'haul'
    if (pickup || carrying) {
      root.worldToLocal(slots.RightGrip.getWorldPosition(right))
      root.worldToLocal(slots.LeftGrip.getWorldPosition(left))
      basket.position.lerpVectors(left, right, 0.5)
    }
    basket.visible = n.items.length > 0
    for (let j = 0; j < Math.max(n.items.length, items.length); j++) {
      const k = n.items[j]
      if (k === undefined || (pickup && j !== n.items.length - 1)) {
        if (items[j]) items[j].visible = false
        continue
      }
      if (kinds[j] !== k) {
        items[j]?.removeFromParent()
        items[j] = driftModel(k)
        basket.add(items[j])
        kinds[j] = k
      }
      const item = items[j]
      const scale = pickup ? 1 - ease(a, 0.59, 0.78) : extent
      const take = n.catchAt && n.contact && j === n.items.length - 1 ? ease(a, 0.37, 0.68) : 1
      item.visible = scale > 0
      item.position.set(
        j === 0 || k === 0 ? 0 : j === 1 ? -0.04 : 0.04,
        (carrying ? 0.028 : -0.053) + j * 0.059,
        0,
      )
      if (take < 1 && n.contact) {
        basket.worldToLocal(origin.copy(n.contact))
        item.position.lerp(origin, 1 - take)
      }
      item.scale.setScalar(
        mix(1 / root.scale.x, carrying ? 0.75 : k === 0 || k === 6 ? 0.46 : 0.53, take) * scale,
      )
      item.rotation.set(
        -0.2 * j,
        !carrying && (k === 0 || k === 6) ? Math.PI / 2 : 0.98 + j * 0.74,
        0.04 * j,
      )
      if (take < 1) {
        basket.getWorldQuaternion(wrist)
        orientation.setFromAxisAngle(T.Object3D.DEFAULT_UP, n.catchYaw ?? 0)
        item.quaternion.slerp(wrist.invert().multiply(orientation), 1 - take)
      }
    }
  }
  return { position: basket.position, show, hide }
}
