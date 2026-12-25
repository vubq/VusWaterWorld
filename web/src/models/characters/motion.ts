import { digits, sides, type Rig } from './rig'
import { idle } from './animation/idle'
import { standing } from './animation/standing'
import { plant } from './animation/walk'

export type ConstructionMotion = { yaw: number; strike: number; stride?: number }
export type Blend = { walk: number; rest: number; build: number }

export function pose(
  rig: Rig,
  t: number,
  id: number,
  job: number,
  work?: ConstructionMotion,
  blend?: Blend,
  source: 'runtime' | 'clip' = 'runtime',
) {
  const { bones: b } = rig
  const walk = blend?.walk ?? (work?.stride !== undefined ? 1 : 0)
  const rest = blend?.rest ?? (job === 4 ? 1 : 0)
  const build = blend?.build ?? (job === 5 ? 1 - walk : 0)
  const cycle = work?.stride ?? 0
  const phase = 2 * Math.PI * cycle
  const contact = Math.cos(phase)
  const transfer = Math.sin(phase)
  const swing = (work?.strike ?? 0) * build
  const calm = idle(t, id)
  const still = 1 - walk
  // Change only the standing layer. The finite exported loop and the original
  // walk/build/rest endpoints use their original poses without any idle offsets.
  const free = source === 'runtime' ? Math.max(0, 1 - walk - rest - build) : 0
  const relaxed = free > 0 ? standing(t, id) : undefined
  const breath = calm.breath * still + free * ((relaxed?.breath ?? 0) - calm.breath)
  const shift = calm.shift * still * (1 - build) + free * ((relaxed?.shift ?? 0) - calm.shift)
  const glance = calm.gaze * still * (1 - build) * (1 - rest) + free * ((relaxed?.gaze ?? 0) - calm.gaze)
  const blink = calm.blink * still + free * ((relaxed?.blink ?? 0) - calm.blink)
  const lean = (relaxed?.shift ?? 0) * free
  const hand = (relaxed?.wrist ?? 0) * free
  const shrug = (relaxed?.shoulder ?? 0) * free
  const bias = (relaxed?.side ?? 0) * free
  const hips = rig.rest.Hips[1]
  b.Hips.position.set(
    0.009 * shift + 0.01 * lean + 0.018 * transfer * walk,
    hips -
      (0.003 - 0.002 * breath) * still -
      (0.014 + 0.032 * contact * contact) * walk -
      0.102 * rest -
      0.006 * free,
    -0.055 * rest,
  )
  b.Spine.rotation.set(
    0.014 + 0.034 * free + 0.055 * walk + 0.17 * rest + swing * 0.29,
    0.045 * contact * walk + 0.04 * lean,
    -0.032 * shift - 0.02 * lean - 0.049 * transfer * walk,
  )
  b.Chest.position.y = rig.rest.Chest[1] - rig.rest.Spine[1] + 0.004 * breath
  b.Chest.rotation.set(
    -0.028 * breath - 0.023 * free + swing * 0.23,
    0.098 * walk * contact + 0.045 * glance - 0.065 * lean,
    0.023 * shift + 0.024 * lean + 0.036 * walk * transfer,
  )
  b.Neck.rotation.y = 0.085 * glance
  b.Head.rotation.set(
    -0.13 +
      0.25 * rest +
      0.24 * swing +
      0.025 * breath +
      0.024 * free -
      0.045 * walk +
      0.033 * walk * Math.sin(2 * phase - 0.4),
    0.21 * glance - 0.104 * contact * walk,
    0.039 * shift + 0.026 * glance + 0.024 * walk * transfer,
  )
  b.Jaw.rotation.x = 0.013 * (1 + breath)
  for (const [side, d] of sides) {
    b[`${side}Eye`].scale.y = 1 - 0.94 * Math.max(rest, blink)
    plant(rig, side, cycle + (d === 1 ? 0 : 0.5), walk, rest)
    // Opposite arm leads the swinging leg. Wrists follow slightly later.
    const armSwing = d * walk * Math.cos(phase - 0.16)
    const arm = 0.44 * armSwing + d * 0.061 * breath - 0.51 * rest - 0.63 * build - 0.13 * swing
    const elbow = -0.12 - 0.036 * breath - 0.23 * walk + 0.14 * armSwing - 0.93 * build + 0.77 * swing
    // One arm settles slightly forward; a loose wrist or shoulder roll is
    // unilateral. A positive local clavicle z raises the left shoulder.
    const looseHand = Math.max(0, hand * d)
    const looseShoulder = Math.max(0, shrug * d)
    b[`${side}Clavicle`].rotation.z =
      d * (0.045 * breath - 0.071 * free + 0.12 * looseShoulder) - 0.03 * lean
    b[`${side}UpperArm`].rotation.set(
      arm - 0.045 * free - 0.065 * d * bias,
      d * (0.095 * free + 0.11 * looseShoulder),
      d * (0.018 + 0.16 * free + 0.055 * looseShoulder + 0.01 * breath + 0.048 * walk - 0.078 * build),
    )
    b[`${side}Forearm`].rotation.set(
      elbow - 0.17 * free - 0.075 * d * bias - 0.24 * looseHand,
      d * 0.12 * looseHand,
      -d * 0.17 * build,
    )
    b[`${side}Hand`].rotation.x =
      0.27 * swing +
      0.082 * d * walk * Math.cos(phase - 0.52) +
      0.022 * breath -
      0.054 * free +
      0.19 * looseHand
    for (const digit of digits) {
      b[`${side}${digit}1`].rotation.z = -d * (0.08 + 0.07 * walk + 0.017 * breath)
      b[`${side}${digit}2`].rotation.z = -d * (0.07 + 0.052 * walk)
    }
  }
}
