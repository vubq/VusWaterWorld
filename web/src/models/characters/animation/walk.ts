import { MathUtils } from 'three'
import type { Rig, Side } from '../rig'

// A cycle contains two steps. Length is in unscaled avatar space.
export const strideLength = 0.64
export const walkSeconds = 0.8
const upper = Math.hypot(0.179, 0.012),
  lower = Math.hypot(0.171, 0.012)
const upperRest = Math.atan2(0.012, 0.179),
  lowerRest = Math.atan2(-0.012, 0.171)
const angle = (x: number) => Math.acos(MathUtils.clamp(x, -1, 1))

// Solve both segments in the forward plane of the leg, then compensate the
// ankle for the knee and the lateral shift of the pelvis.
export function plant(
  rig: Rig,
  side: Side,
  cycle: number,
  walk: number,
  rest: number,
  stanceZ = 0,
) {
  const { bones: b } = rig
  const phase = cycle % 1
  const swing = Math.max(0, phase * 2 - 1)
  const rise = Math.sin(Math.PI * swing) ** 2
  // During stance the ankle travels backwards at exactly the deck speed.
  // During swing the cubic rejoins that same velocity at both contacts.
  const z =
    0.055 * rest +
    stanceZ * (1 - walk) +
    walk * strideLength * (0.25 - phase + MathUtils.smoothstep(swing, 0, 1))
  const lift = 0.072 * walk * rise
  const drop = b.Hips.position.y - 0.003 - 0.064 - lift
  // Open the stance from the hip, while keeping each sole fixed during weight shifts.
  // Narrow back to the original tracks for walking and seated rest.
  const stance = (side === 'Left' ? 1 : -1) * (1 - walk) * (1 - rest)
  const lateral = 0.035 * stance - b.Hips.position.x
  const roll = Math.atan2(lateral, drop)
  const down = Math.hypot(drop, lateral)
  const reach = Math.hypot(down, z - b.Hips.position.z * (1 - walk) * (1 - rest))
  const a = angle((upper * upper + reach * reach - lower * lower) / (2 * upper * reach))
  const c = angle((lower * lower + reach * reach - upper * upper) / (2 * lower * reach))
  const footZ = z - b.Hips.position.z * (1 - walk) * (1 - rest)
  const thigh = upperRest - Math.atan2(footZ, down) - a
  const knee = a + c - upperRest + lowerRest
  const pitch = 0.29 * walk * rise * Math.sin(swing * Math.PI * 2)
  b[`${side}Thigh`].rotation.set(thigh, 0, roll, 'ZXY')
  b[`${side}Shin`].rotation.x = knee
  b[`${side}Foot`].rotation.set(pitch - thigh - knee, 0.12 * stance, -roll, 'XZY')
  b[`${side}Toes`].rotation.x = -pitch * 0.4
}
