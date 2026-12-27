import { type Rig, sides } from '../rig'
import { grasp } from './grasp'

// The left palm steadies the work. Right arm cranks the roller or turns the spout.
export function operate(rig: Rig, station: number, t: number) {
  const b = rig.bones
  const angle = t * (station === 5 ? 4.6 : 2.7)
  const turn = Math.sin(angle)
  b.Spine.rotation.x += 0.14 + 0.035 * turn
  b.Head.rotation.x += 0.09
  for (const [side, d] of sides) {
    const drive = side === 'Right'
    const reach = drive ? turn * (station === 5 ? 0.22 : 0.11) : 0.03 * turn
    const arm = b[`${side}UpperArm`]
    arm.rotation.x = -1.08 + reach
    arm.rotation.z = -d * (drive ? 0.2 : 0.11)
    b[`${side}Forearm`].rotation.x = -0.69 - 0.5 * reach
    b[`${side}Hand`].rotation.y = drive ? 0.36 * Math.cos(angle) : 0.12
    grasp(rig, side, drive ? 0.72 : 0.38)
  }
}
