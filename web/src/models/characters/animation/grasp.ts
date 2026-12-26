import { MathUtils } from 'three'
import { digits, type Rig, type Side } from '../rig'

// Apply once after the base pose resets the fingers.
export function grasp({ bones: b }: Rig, side: Side, weight: number) {
  const hand = b[`${side}Hand`]
  hand.rotation.x = MathUtils.lerp(hand.rotation.x, -0.08, weight)
  const curl = side === 'Left' ? -weight : weight
  for (const digit of digits) {
    b[`${side}${digit}1`].rotation.z += 0.6 * curl
    b[`${side}${digit}2`].rotation.z += 0.72 * curl
  }
}
