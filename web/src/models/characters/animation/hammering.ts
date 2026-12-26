import { MathUtils, Quaternion } from 'three'
import { hammer } from '../../tools/hammer'
import type { Rig } from '../rig'
import { grasp } from './grasp'

const ease = MathUtils.smoothstep

// Only the seating beat of Build uses a hammer. Leave the hands free for
// positioning the plank and tightening the two lashings.
export function hammering(rig: Rig) {
  let prop: ReturnType<typeof hammer> | undefined
  const grip = rig.slots.RightGrip
  const rootQ = new Quaternion()
  function strike(cycle: number) {
    const weight = ease(cycle, 0.66, 0.74) * (1 - ease(cycle, 0.92, 0.995))
    if (!weight) return
    if (!prop) {
      prop = hammer()
      prop.name = 'BuildHammer'
      prop.castShadow = false
      grip.add(prop)
    }
    const windup = ease(cycle, 0.66, 0.77) * (1 - ease(cycle, 0.77, 0.86))
    const rebound = Math.sin(Math.PI * ease(cycle, 0.86, 0.97))
    const lift = windup + 0.21 * rebound
    rig.bones.RightForearm.rotation.x -= lift * 0.68
    grasp(rig, 'Right', weight)
    // Align the face with the plank independently of the wrist's roll.
    grip.getWorldQuaternion(prop.quaternion)
    rig.root.getWorldQuaternion(rootQ)
    prop.quaternion.invert().multiply(rootQ)
    prop.rotateX(1.9 - lift * 1.07)
    prop.scale.setScalar(weight * 0.78)
    prop.visible = true
  }
  function hide() {
    if (prop) prop.visible = false
  }
  return { strike, hide }
}
