import { digits, sides, type Rig } from './rig'
import { idle } from './animation/idle'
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
  const breath = calm.breath * still
  const shift = calm.shift * still * (1 - build)
  const glance = calm.gaze * still * (1 - build) * (1 - rest)
  const hips = rig.rest.Hips[1]
  b.Hips.position.set(
    0.009 * shift + 0.018 * transfer * walk,
    hips - (0.003 - 0.002 * breath) * still - (0.014 + 0.032 * contact * contact) * walk - 0.102 * rest,
    -0.055 * rest,
  )
  b.Spine.rotation.set(
    0.014 + 0.055 * walk + 0.17 * rest + swing * 0.29,
    0.045 * contact * walk,
    -0.032 * shift - 0.049 * transfer * walk,
  )
  b.Chest.position.y = rig.rest.Chest[1] - rig.rest.Spine[1] + 0.004 * breath
  b.Chest.rotation.set(
    -0.028 * breath + swing * 0.23,
    0.098 * walk * contact + 0.045 * glance,
    0.023 * shift + 0.036 * walk * transfer,
  )
  b.Neck.rotation.y = 0.085 * glance
  b.Head.rotation.set(
    -0.13 +
      0.25 * rest +
      0.24 * swing +
      0.025 * breath -
      0.045 * walk +
      0.033 * walk * Math.sin(2 * phase - 0.4),
    0.21 * glance - 0.104 * contact * walk,
    0.039 * shift + 0.026 * glance + 0.024 * walk * transfer,
  )
  b.Jaw.rotation.x = 0.013 * (1 + breath)
  for (const [side, d] of sides) {
    b[`${side}Eye`].scale.y = 1 - 0.94 * Math.max(rest, calm.blink * still)
    plant(rig, side, cycle + (d === 1 ? 0 : 0.5), walk, rest)
    // Opposite arm leads the swinging leg. Wrists follow slightly later.
    const armSwing = d * walk * Math.cos(phase - 0.16)
    const arm = 0.44 * armSwing + d * 0.061 * breath - 0.51 * rest - 0.63 * build - 0.13 * swing
    const elbow = -0.12 - 0.036 * breath - 0.23 * walk + 0.14 * armSwing - 0.93 * build + 0.77 * swing
    b[`${side}Clavicle`].rotation.z = d * 0.045 * breath
    b[`${side}UpperArm`].rotation.set(arm, 0, d * (0.018 + 0.01 * breath + 0.048 * walk - 0.078 * build))
    b[`${side}Forearm`].rotation.set(elbow, 0, -d * 0.17 * build)
    b[`${side}Hand`].rotation.x =
      0.27 * swing + 0.082 * d * walk * Math.cos(phase - 0.52) + 0.022 * breath
    for (const digit of digits) {
      b[`${side}${digit}1`].rotation.z = -d * (0.08 + 0.07 * walk + 0.017 * breath)
      b[`${side}${digit}2`].rotation.z = -d * (0.07 + 0.052 * walk)
    }
  }
}
