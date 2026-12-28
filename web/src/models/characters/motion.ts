import { digits, sides, type Rig } from './rig'
import { buildPose, buildSeconds } from './animation/build'
import { idle } from './animation/idle'
import { standing } from './animation/standing'
import { plant } from './animation/walk'

export type ConstructionMotion = {
  yaw: number
  strike: number
  stride?: number
  working?: boolean
  workCycle?: number
  low?: number
  waving?: boolean
}
export type Blend = { walk: number; rest: number; build: number; work?: number; low?: number }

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
  const active = blend?.work ?? (work?.working === false ? 0 : build)
  const waiting = Math.max(0, build - active)
  const low = blend?.low ?? work?.low ?? 0.35
  const cycle = work?.stride ?? 0
  const phase = 2 * Math.PI * cycle
  const contact = Math.cos(phase)
  const transfer = Math.sin(phase)
  const workCycle = work?.workCycle ?? ((t + id * 0.71) / buildSeconds) % 1
  const craft = active > 1e-4 ? buildPose(workCycle, low, work?.strike ?? 0) : undefined
  const calm = idle(t, id)
  const still = 1 - walk
  // Change only the standing layer. The finite exported loop and the original
  // walk/build/rest endpoints use their original poses without any idle offsets.
  const free = source === 'runtime' ? Math.max(0, 1 - walk - rest - build) : 0
  const relaxed = free > 0 ? standing(t, id) : undefined
  const workBreath = Math.sin(workCycle * 4 * Math.PI) * 0.55
  const breath =
    (calm.breath * still + free * ((relaxed?.breath ?? 0) - calm.breath)) * (1 - active) +
    workBreath * active
  const shift = calm.shift * still * (1 - build) + free * ((relaxed?.shift ?? 0) - calm.shift)
  const glance =
    calm.gaze * still * (1 - build) * (1 - rest) +
    free * ((relaxed?.gaze ?? 0) - calm.gaze) +
    waiting * 0.32 * Math.sin(t * 1.15 + id * 1.7)
  const blink =
    source === 'clip' && active > 0.5
      ? 0
      : calm.blink * still + free * ((relaxed?.blink ?? 0) - calm.blink)
  const lean = (relaxed?.shift ?? 0) * free
  const hand = (relaxed?.wrist ?? 0) * free
  const shrug = (relaxed?.shoulder ?? 0) * free
  const bias = (relaxed?.side ?? 0) * free
  const hips = rig.rest.Hips[1]
  b.Hips.position.set(
    0.009 * shift + 0.01 * lean + 0.018 * transfer * walk + (craft?.hipX ?? 0) * active,
    hips -
      (0.004 - 0.002 * breath) * still * (1 - active) -
      (0.014 + 0.032 * contact * contact) * walk -
      0.102 * rest -
      0.004 * free -
      0.014 * waiting -
      (craft?.hipDrop ?? 0) * active,
    -0.055 * rest + (craft?.hipZ ?? 0) * active - 0.008 * waiting,
  )
  b.Spine.rotation.set(
    0.014 * (1 - active) +
      0.034 * free +
      0.055 * walk +
      0.17 * rest +
      0.09 * waiting +
      (craft?.spineX ?? 0) * active,
    0.045 * contact * walk + 0.04 * lean + (craft?.spineY ?? 0) * active,
    -0.032 * shift - 0.02 * lean - 0.049 * transfer * walk + (craft?.spineZ ?? 0) * active,
  )
  b.Chest.position.y = rig.rest.Chest[1] - rig.rest.Spine[1] + 0.004 * breath
  b.Chest.rotation.set(
    -0.028 * breath * (1 - active * 0.5) -
      0.023 * free +
      0.05 * waiting +
      (craft?.chestX ?? 0) * active,
    0.098 * walk * contact + 0.045 * glance - 0.065 * lean + (craft?.chestY ?? 0) * active,
    0.023 * shift + 0.024 * lean + 0.036 * walk * transfer + (craft?.chestZ ?? 0) * active,
  )
  b.Neck.rotation.y = 0.085 * glance
  b.Head.rotation.set(
    -0.13 * (1 - active * 0.7) +
      0.25 * rest +
      0.17 * waiting +
      (craft?.headX ?? 0) * active +
      0.025 * breath +
      0.024 * free -
      0.045 * walk +
      0.033 * walk * Math.sin(2 * phase - 0.4),
    0.21 * glance - 0.104 * contact * walk + (craft?.headY ?? 0) * active,
    0.039 * shift + 0.026 * glance + 0.024 * walk * transfer + (craft?.headZ ?? 0) * active,
  )
  b.Jaw.rotation.x = 0.013 * (1 + breath)
  const stanceZ = (craft?.stanceZ ?? 0) * active + 0.032 * waiting + 0.018 * bias
  for (const [side, d] of sides) {
    b[`${side}Eye`].scale.y = 1 - 0.94 * Math.max(rest, blink)
    // Left foot braces slightly forward (+Z), right foot slightly back (-Z) during build.
    plant(rig, side, cycle + (d === 1 ? 0 : 0.5), walk, rest, d * stanceZ)
    // Opposite arm leads the swinging leg. Wrists follow slightly later.
    const armSwing = d * walk * Math.cos(phase - 0.16)
    const craftArm = side === 'Left' ? craft?.left : craft?.right
    const nonActive = 1 - active
    const arm =
      (0.44 * armSwing + d * 0.061 * breath - 0.51 * rest - 0.16 * waiting) * nonActive +
      (craftArm?.upperX ?? 0) * active
    const elbow =
      (-0.12 - 0.036 * breath - 0.23 * walk + 0.14 * armSwing - 0.34 * waiting) * nonActive +
      (craftArm?.forearmX ?? 0) * active
    // One arm settles slightly forward; a loose wrist or shoulder roll is
    // unilateral. A positive local clavicle z raises the left shoulder.
    const looseHand = Math.max(0, hand * d)
    const looseShoulder = Math.max(0, shrug * d)
    b[`${side}Clavicle`].rotation.z =
      (d * (0.045 * breath - 0.071 * free + 0.12 * looseShoulder) - 0.03 * lean) * nonActive +
      (craftArm?.clavicleZ ?? 0) * active
    b[`${side}UpperArm`].rotation.set(
      arm - 0.045 * free - 0.065 * d * bias,
      d * (0.095 * free + 0.11 * looseShoulder) + (craftArm?.upperY ?? 0) * active,
      (d * (0.018 + 0.16 * free + 0.055 * looseShoulder + 0.01 * breath + 0.048 * walk + 0.09 * waiting)) *
        nonActive +
        (craftArm?.upperZ ?? 0) * active,
    )
    b[`${side}Forearm`].rotation.set(
      elbow - 0.17 * free - 0.075 * d * bias - 0.24 * looseHand,
      d * 0.12 * looseHand + (craftArm?.forearmY ?? 0) * active,
      -d * 0.09 * waiting + (craftArm?.forearmZ ?? 0) * active,
    )
    b[`${side}Hand`].rotation.set(
      (0.082 * d * walk * Math.cos(phase - 0.52) + 0.022 * breath - 0.054 * free + 0.19 * looseHand) *
        nonActive +
        (craftArm?.handX ?? 0) * active,
      (craftArm?.handY ?? 0) * active,
      (craftArm?.handZ ?? 0) * active,
    )
    for (const digit of digits) {
      b[`${side}${digit}1`].rotation.z = -d * (0.08 + 0.07 * walk + 0.017 * breath + 0.14 * active)
      b[`${side}${digit}2`].rotation.z = -d * (0.07 + 0.052 * walk + 0.12 * active)
    }
  }
  if (work?.waving) {
    const wave = Math.sin(t * 5.2 + id)
    b.Chest.rotation.z -= 0.06 + 0.03 * wave
    b.Head.rotation.x -= 0.06
    b.RightClavicle.rotation.z = -0.34
    b.RightUpperArm.rotation.set(-2.55, -0.18, -0.38 - 0.16 * wave)
    b.RightForearm.rotation.set(-0.32 + 0.14 * wave, 0.12, -0.22 - 0.28 * wave)
    b.RightHand.rotation.set(0.08, 0, -0.2 * wave)
  }
}
