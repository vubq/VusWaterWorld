import { digits, sides, type Rig } from './rig'

export type ConstructionMotion = { yaw: number; strike: number; stride?: number }

export function pose(rig: Rig, t: number, id: number, job: number, work?: ConstructionMotion) {
  const { bones: b } = rig
  const phase = t * 2.4 + id
  const breath = Math.sin(phase)
  const swing = work?.strike ?? 0
  const gait = (work?.stride ?? 0) * 2 * Math.PI
  const walk = Math.sin(gait)
  const rest = job === 4
  const building = job === 5 && work?.stride === undefined
  const blink = Math.min(1, Math.abs(((t + id * 1.37) % 4.7) - 3.9) * 11)
  // Keep the planted foot near the deck as the other leg swings through.
  b.Hips.position.y = rig.rest.Hips[1] - (rest ? 0.105 : 0.35 * (1 - Math.cos(walk * 0.51)))
  b.Hips.position.z = rest ? -0.055 : 0
  b.Spine.rotation.x = (rest ? 0.17 : 0.008) + swing * 0.29
  b.Chest.rotation.x = breath * 0.022 + swing * 0.23
  b.Head.rotation.set(
    rest ? 0.12 : -0.13 + swing * 0.24,
    0.14 * Math.sin(phase * 0.41),
    0.035 * Math.sin(phase * 0.67),
  )
  b.Jaw.rotation.x = 0.016 * (1 + breath)
  for (const [side, d] of sides) {
    b[`${side}Eye`].scale.y = rest ? 0.08 : Math.max(0.1, blink)
    const step = walk * d
    const swingLeg = work?.stride === undefined ? 0 : Math.max(0, -d * Math.cos(gait))
    const bend = rest ? 1.58 : swingLeg * 0.92
    const thigh = rest ? -0.92 : step * 0.51 - bend * 0.46
    b[`${side}Thigh`].rotation.x = thigh
    b[`${side}Shin`].rotation.x = bend
    b[`${side}Foot`].rotation.x = -thigh - bend
    // Empty hands follow the stride. Both arms reach towards the site when working.
    const arm = building ? -0.63 - 0.13 * swing : rest ? -0.51 : -step * 0.42 + d * 0.04 * breath
    const elbow = building ? -1.05 + 0.77 * swing : -0.12 - 0.035 * breath
    b[`${side}UpperArm`].rotation.set(arm, 0, d * (building ? -0.06 : 0.016 + 0.009 * breath))
    b[`${side}Forearm`].rotation.set(elbow, 0, building ? -d * 0.17 : 0)
    b[`${side}Hand`].rotation.x = building ? 0.27 * swing : 0
    for (const digit of digits) {
      b[`${side}${digit}1`].rotation.z = -0.08 * d
      b[`${side}${digit}2`].rotation.z = -0.07 * d
    }
  }
}
