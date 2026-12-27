import { type Rig, sides } from '../rig'
import { grasp } from './grasp'

// The left palm steadies the work. Right arm cranks the roller or turns the spout.
export function operate(rig: Rig, station: number, t: number) {
  const b = rig.bones
  if (station === 10) {
    // Pull hand over hand. The fixed rail net stays on the raft.
    const pull = Math.sin(t * 3.7)
    b.Spine.rotation.x += 0.28 + 0.06 * Math.cos(t * 3.7)
    b.Head.rotation.x += 0.12
    for (const [side, d] of sides) {
      b[`${side}UpperArm`].rotation.x = -0.88 + d * pull * 0.33
      b[`${side}UpperArm`].rotation.z = -d * 0.16
      b[`${side}Forearm`].rotation.x = -0.73 - d * pull * 0.42
      grasp(rig, side, 0.65 + 0.25 * d * pull)
    }
    return
  }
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
