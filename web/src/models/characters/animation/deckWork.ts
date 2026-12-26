import { MathUtils } from 'three'
import { type Rig, sides } from '../rig'
import { plant } from './walk'
import { grasp } from './grasp'

const ease = MathUtils.smoothstep
const mix = MathUtils.lerp

function reachWithBothHands(rig: Rig, lean: number, upper: number, bend: number, weight: number) {
  const b = rig.bones
  if (lean > 0) {
    b.Hips.position.y -= 0.155 * lean
    b.Hips.position.z -= 0.045 * lean
    b.Spine.rotation.x += lean
    b.Head.rotation.x -= 0.45 * lean
    for (const [side, d] of sides) plant(rig, side, 0, 0, 0, d * 0.065 * lean)
  }
  for (const [side, d] of sides) {
    const arm = b[`${side}UpperArm`],
      elbow = b[`${side}Forearm`]
    arm.rotation.x = mix(arm.rotation.x, upper, weight)
    arm.rotation.z = mix(arm.rotation.z, -d * 0.1, weight)
    elbow.rotation.x = mix(elbow.rotation.x, bend, weight)
    grasp(rig, side, weight)
  }
}

export function collectOnDeck(rig: Rig, progress: number) {
  const reach = ease(progress, 0.05, 0.46) * (1 - ease(progress, 0.48, 0.89))
  const weight = ease(progress, 0, 0.17) * (1 - ease(progress, 0.81, 1))
  reachWithBothHands(rig, 0.76 * reach, -0.86 + 0.41 * reach, -1.26 + 0.83 * reach, weight)
}

export function haul(rig: Rig) {
  reachWithBothHands(rig, 0, -0.72, -1.14, 1)
}

export function deliver(rig: Rig, progress: number) {
  const weight = ease(progress, 0.08, 0.52) * (1 - ease(progress, 0.68, 1))
  reachWithBothHands(rig, 0.43 * weight, -0.86 - 0.24 * weight, -1.26 + 0.49 * weight, weight)
}
