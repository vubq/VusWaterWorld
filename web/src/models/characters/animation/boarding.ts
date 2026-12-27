import * as T from 'three'
import type { ActionMotion } from './actions'
import { sides, type Rig } from '../rig'

const ease = T.MathUtils.smoothstep
const mix = T.MathUtils.lerp

// Solve the two arm segments in clavicle space, bending the elbow outwards.
// Use the palm socket as the end effector, so the hand can stay on the rim
// as the boat rolls. Clamp reach instead of stretching the skeleton.
function braceHand(rig: Rig, weight: number, end = false) {
  if (weight <= 0) return
  const { root, bones: b, slots } = rig
  const normal = end ? root.position.x : root.position.z
  const side = Math.sign(normal)
  const rim = side * (Math.floor(Math.abs(normal) - 0.5) + 0.61)
  const shoulder = b.LeftUpperArm,
    forearm = b.LeftForearm
  const target = new T.Vector3(
    end ? rim : root.position.x - 0.12 * side,
    -0.025,
    end ? root.position.z + 0.12 * side : rim,
  )
  root.parent!.localToWorld(target)
  shoulder.parent!.worldToLocal(target)
  target.sub(shoulder.position)
  const upper = forearm.position,
    lower = b.LeftHand.position.clone().add(slots.LeftGrip.position)
  const l1 = upper.length(),
    l2 = lower.length()
  const d = T.MathUtils.clamp(target.length(), Math.abs(l1 - l2) + 0.001, l1 + l2 - 0.001)
  const forward = target.normalize()
  const pole = new T.Vector3(1, -0.42, -0.38)
  pole.addScaledVector(forward, -pole.dot(forward)).normalize()
  const along = (l1 * l1 - l2 * l2 + d * d) / (2 * d)
  const elbow = forward
    .clone()
    .multiplyScalar(along)
    .addScaledVector(pole, Math.sqrt(Math.max(0, l1 * l1 - along * along)))
  const armQ = new T.Quaternion().setFromUnitVectors(
    upper.clone().normalize(),
    elbow.clone().normalize(),
  )
  const hand = forward.multiplyScalar(d).sub(elbow).applyQuaternion(armQ.clone().invert())
  shoulder.quaternion.slerp(armQ, weight)
  forearm.quaternion.slerp(
    new T.Quaternion().setFromUnitVectors(lower.normalize(), hand.normalize()),
    weight,
  )
  b.LeftHand.quaternion.slerp(new T.Quaternion(), weight)
}

// The left hand paddles, then reaches up to the lashed log.
export function transfer(rig: Rig, n: ActionMotion, water: number) {
  const b = rig.bones,
    a = n.progress
  const down = n.crossing > 0
  const tuck = down ? Math.sin(Math.PI * ease(a, 0.04, 0.81)) : Math.sin(Math.PI * ease(a, 0.12, 0.94))
  const brace = down ? 0 : ease(a, 0, 0.24) * (1 - ease(a, 0.45, 0.77))
  const bend = down ? 0.32 * tuck : 0.58 * tuck
  b.Spine.rotation.x += bend
  b.Head.rotation.x -= bend * 0.72
  b.Hips.position.y -= 0.07 * tuck * (1 - water)
  for (const [side, d] of sides) {
    const thigh = b[`${side}Thigh`],
      shin = b[`${side}Shin`]
    const knee = (d === 1 ? 1 : 0.68) * tuck
    thigh.rotation.x -= knee * 1.2
    shin.rotation.x += knee * 1.33
    b[`${side}Foot`].rotation.x -= knee * 0.26
  }
  const arm = b.LeftUpperArm,
    elbow = b.LeftForearm
  if (down) {
    arm.rotation.x = mix(arm.rotation.x, -1.36, tuck)
    arm.rotation.z = mix(arm.rotation.z, 0.92, tuck)
  } else {
    arm.rotation.set(
      mix(arm.rotation.x, -3.27 + 2.35 * ease(a, 0.18, 0.55), brace),
      0,
      mix(arm.rotation.z, 0.13, brace),
    )
    elbow.rotation.x = mix(elbow.rotation.x, -0.28 - 0.85 * tuck, brace)
    braceHand(rig, ease(a, 0.04, 0.19) * (1 - ease(a, 0.37, 0.53)), n.endCrossing)
  }
}
