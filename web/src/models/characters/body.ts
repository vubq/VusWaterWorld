import type { Point } from '../../render/geometry'
import type { Appearance, Shape, Outfit } from './appearance'
import { sides, type Rig, type Side } from './rig'
import { Sculpt, tone, type Ring } from './sculpt'

export const core = [
  ['Hips', 0.462],
  ['Spine', 0.541],
  ['Chest', 0.644],
] as const
export function arm(s: Side, drop: number) {
  return [
    [`${s}Hand`, 0.402],
    [`${s}Forearm`, 0.454],
    [`${s}Forearm`, 0.512],
    [`${s}UpperArm`, 0.577],
    [`${s}UpperArm`, 0.661 - drop],
    [`${s}Clavicle`, 0.714 - drop * 0.45],
  ] as const
}
// Skin and sleeve follow the same sloping profile. The last ring sits inside
// the torso so there is no separate, flat-topped ball above the joint.
export function shoulderCap(b: Shape, d: number, ease = 0): Ring[] {
  const { arm: x, shoulder: q, upper: l, drop } = b
  return [
    [0.656 - drop * 0.65, 0.046 * l + ease, 0.054 * l + ease, x * d],
    [0.682 - drop * 0.78, 0.049 * l + ease, 0.053 * l + ease, (x - 0.012 * l) * d],
    [0.702 - drop * 0.68, 0.044 * l + ease, 0.046 * l + ease, (q - 0.009 * l) * d],
    [0.715 - drop * 0.48, 0.023 * l, 0.033 * l, q * 0.64 * d],
  ]
}

export function leg(s: Side) {
  return [
    [`${s}Foot`, 0.044],
    [`${s}Shin`, 0.09],
    [`${s}Shin`, 0.205],
    [`${s}Thigh`, 0.265],
    [`${s}Thigh`, 0.385],
    ['Hips', 0.454],
  ] as const
}

export function anatomy(m: Sculpt, a: Appearance, b: Shape, rig: Rig, outfit: Outfit) {
  const { skin } = a
  const { female, waist: w, shoulder: q, upper, forearm, calf: l, hand, drop, depth } = b
  if (!outfit.top) {
    m.use(core).loft(
      skin,
      [
        [0.446, w * 1.11, 0.084 * depth],
        [0.506, w, 0.073 * depth],
        [0.554, w * 1.03, 0.075 * depth],
        [0.606, (q + w) * 0.48, 0.088 * depth],
        [0.645, q * 0.97, 0.098 * depth],
        [0.679 - drop * 0.36, q, 0.08 * depth],
        [0.705 - drop * 0.42, q * 0.86, 0.068 * depth],
        [0.73, 0.062, 0.054],
      ],
      16,
      0.88,
    )
    if (!female && (a.build === 'athletic' || a.build === 'broad')) {
      for (const [, d] of sides) {
        m.lock(tone(skin, 0.94), [
          [d * 0.016, 0.675 - drop * 0.36, 0.081 * depth, 0.003],
          [d * 0.052, 0.677 - drop * 0.36, 0.079 * depth, 0.005],
          [d * q * 0.56, 0.69 - drop * 0.42, 0.06 * depth, 0.002],
        ])
      }
    }
  }
  m.use([
    ['Chest', 0.705],
    ['Neck', 0.745],
    ['Head', 0.794],
  ]).loft(tone(skin, 0.9), [
    [0.703, 0.063, 0.054],
    [0.75, 0.05 * depth, 0.05 * depth],
    [0.807, 0.063, 0.057],
  ])
  for (const [s, d] of sides) {
    const x = b.arm * d,
      u = b.leg * d
    const wrist = b.wrist * d,
      elbow = b.elbow * d
    // Stop covered skin one ring inside the cuff to avoid piercing the garment.
    const armRings: Ring[] = [
      [0.347, 0.006 * hand, 0.012 * hand, wrist - 0.014 * d * hand, 0.016],
      [0.35, 0.013 * hand, 0.023 * hand, wrist - 0.013 * d * hand, 0.016],
      [0.356, 0.019 * hand, 0.031 * hand, wrist - 0.011 * d * hand, 0.016],
      [0.369, 0.025 * hand, 0.036 * hand, wrist - 0.006 * d * hand, 0.015],
      [0.384, 0.027 * hand, 0.039 * hand, wrist - 0.002 * d * hand, 0.016],
      [0.397, 0.028 * hand, 0.04 * hand, wrist - 0.001 * d * hand, 0.017],
      [0.405, 0.026 * hand, 0.037 * hand, wrist, 0.016],
      [0.416, 0.024 * hand, 0.029 * hand, wrist, 0.014],
      [0.429, 0.024 * hand, 0.027 * hand, wrist, 0.012],
      [0.447, 0.029 * hand, 0.031 * hand, wrist, 0.008],
      [0.5, 0.041 * forearm, 0.043 * forearm, (wrist + elbow) * 0.5, -0.004],
      [0.545, 0.039 * forearm, 0.04 * forearm, elbow, -0.009],
      [0.574, 0.043 * upper, 0.046 * upper, x + (elbow - x) * 0.79, -0.004],
      [0.618, 0.045 * upper, 0.052 * upper, x + (elbow - x) * 0.37],
      ...shoulderCap(b, d),
    ]
    const sleeve = outfit.top === 'jacket' ? 0.5 : outfit.top ? 0.62 : 1
    m.use(arm(s, drop)).loft(
      skin,
      armRings.filter(([y]) => y <= sleeve),
      14,
    )

    const bare = !outfit.boots || outfit.boots === 'sandals'
    const long = outfit.bottom === 'trousers'
    if (long && !bare) continue
    const calf: Ring[] = [
      [0.1, 0.036 * l, 0.036 * l, u],
      [0.155, 0.05 * l, 0.052 * l, u, -0.009],
      [0.205, 0.045 * l, 0.045 * l, u, 0.004],
      [0.234, 0.049 * l, 0.05 * l, u, 0.012],
      [0.268, 0.053 * l, 0.054 * l, u, 0.007],
      [0.333, 0.065 * l, 0.066 * l, u],
      [0.394, 0.064 * l, 0.067 * l, u],
    ]
    const cropped = outfit.bottom === 'cargo' || outfit.bottom === 'breeches'
    const hem = long ? 0.076 : cropped ? 0.205 : outfit.bottom === 'shorts' ? 0.333 : 1
    const visible = calf.filter(([y]) => y <= hem)
    if (!bare) {
      // End the shin inside closed shoes, leaving the shoe to cover the foot.
      m.use(leg(s)).loft(skin, [[0.048, 0.035 * l, 0.034 * l, u], ...visible])
      continue
    }
    const f = b.foot
    const rings: Ring[] = [
      [0.004, 0.029 * f, 0.064 * f, u, 0.032 * f],
      [0.006, 0.035 * f, 0.072 * f, u, 0.033 * f],
      [0.012, 0.039 * f, 0.077 * f, u, 0.034 * f],
      [0.019, 0.04 * f, 0.0775 * f, u, 0.034 * f],
      [0.025, 0.039 * f, 0.075 * f, u, 0.033 * f],
      [0.032, 0.037 * f, 0.069 * f, u, 0.029 * f],
      [0.037, 0.035 * f, 0.06 * f, u, 0.021 * f],
      [0.044, 0.033 * f, 0.048 * f, u, 0.012 * f],
      [0.052, 0.032 * f, 0.04 * f, u, 0.005 * f],
      [0.061, 0.031 * f, 0.036 * f, u, 0.001 * f],
      [0.076, 0.031 * f, 0.032 * f, u, -0.001 * f],
      ...visible,
    ]
    // Follow the chain from toes back to heel (-Z), then up the shin (+Y).
    const pivot = rig.rest[`${s}Toes`][2]
    m.use(
      [
        [`${s}Toes`, -pivot - 0.018 * f],
        [`${s}Foot`, -pivot + 0.019 * f],
        ...leg(s),
      ],
      (y, z) => y <= 0.044 ? -z : y,
    ).loft(skin, rings, 16, footProfile(f, d))
  }
}

// Round forefoot, narrower heel and a shallow arch biased to the inside.
// Fade back to an ordinary ellipse at the ankle so there is no seam.
function footProfile(scale: number, side: number) {
  const round = (v: number) => Math.sign(v) * Math.abs(v) ** 0.8
  return ([y, w, h, x = 0, z = 0]: Ring, sin: number, cos: number): Point => {
    const t = Math.max(0, Math.min(1, (0.055 - y) / 0.024))
    if (!t) return [x + w * sin, y, z + h * cos]
    const forward = z + h * (cos + t * (round(cos) - cos))
    const depth = forward / scale
    const front = Math.max(0, (depth - 0.04) / 0.08)
    const arch = Math.max(0, 1 - ((depth - 0.026) / 0.034) ** 2) ** 2
    const width = 1 + t * (0.12 * (front - arch) - 0.115 * Math.max(0, -cos))
    const lift = Math.max(0, 1 - (y - 0.004) / 0.015) * arch * (0.003 - 0.002 * sin * side)
    return [
      x + (sin + t * (round(sin) - sin)) * w * width - side * 0.003 * t * front,
      y + lift,
      forward - side * sin * 0.005 * t * front * scale,
    ]
  }
}
