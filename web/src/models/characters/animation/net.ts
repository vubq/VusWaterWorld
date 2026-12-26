import * as T from 'three'
import type { ActionMotion } from './actions'
import { gatheringNet } from './gatheringNet'
import { grasp } from './grasp'
import { sides, type Rig } from '../rig'

const ease = T.MathUtils.smoothstep
const mix = T.MathUtils.lerp

export function netAnimation(rig: Rig) {
  const { root, bones: b, slots } = rig
  let net: ReturnType<typeof gatheringNet> | undefined
  const right = new T.Vector3(),
    left = new T.Vector3()
  const origin = new T.Vector3()
  function hide() {
    if (net) net.mesh.visible = false
  }
  function stroke(n: ActionMotion, water: number, extent: number, cargo: T.Vector3) {
    const a = n.progress
    const reach = n.catchAt ? ease(a, 0.05, 0.46) * (1 - ease(a, 0.48, 0.89)) : 0
    // The free hand comes to the gathered cords, spreads the second corner,
    // then returns it to the carrying hand before the next swimming stroke.
    const open = n.catchAt ? ease(a, 0.11, 0.34) * (1 - ease(a, 0.59, 0.86)) : 0
    const assist = n.catchAt ? ease(a, 0, 0.17) * (1 - ease(a, 0.81, 1)) : 0
    const paddle = Math.sin(n.time * 5.4)
    const crossing = n.crossing ? Math.sin(Math.PI * a) : 0
    for (const [side, d] of sides) {
      const arm = b[`${side}UpperArm`],
        elbow = b[`${side}Forearm`]
      const active = d < 0 ? extent : assist
      if (!active) continue
      const lift = mix(-0.86 + 0.41 * reach, -1.79 + 0.08 * paddle - 0.41 * reach, water)
      const bend = mix(-1.26 + 0.83 * reach, -1.13 + 0.75 * reach, water)
      const width = mix(d < 0 ? 0.53 + 0.31 * crossing : -0.96, 0.84, open)
      arm.rotation.x = mix(arm.rotation.x, lift, active)
      arm.rotation.z = mix(arm.rotation.z, d * width, active)
      elbow.rotation.x = mix(elbow.rotation.x, bend, active)
      grasp(rig, side, active)
    }
    root.worldToLocal(slots.RightGrip.getWorldPosition(right))
    root.worldToLocal(slots.LeftGrip.getWorldPosition(left))
    if (!net) {
      net = gatheringNet()
      root.add(net.mesh)
    }
    net.mesh.visible = true
    const contact = n.catchAt && n.contact ? root.worldToLocal(origin.copy(n.contact)) : null
    const count = n.items.length - (contact ? 1 - ease(a, 0.37, 0.68) : 0)
    net.deform(right, left, contact, open, water, Math.min(1, count * 0.76), n.time, extent, cargo)
  }
  return { stroke, hide }
}
