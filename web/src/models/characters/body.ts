import { BufferGeometry, Float32BufferAttribute } from 'three'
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
      [0.404, 0.028 * hand, 0.03 * hand, wrist, 0.016],
      [0.439, 0.03 * forearm, 0.033 * forearm, wrist, 0.009],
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
    // One tapered palm with a soft common fingertip. Its front/inside edge
    // widens slightly toward the grip; no detached thumb or individual digits.
    m.use(arm(s, drop)).loft(
      skin,
      [
        [0.345, 0.008 * hand, 0.015 * hand, wrist - 0.008 * d * hand, 0.017],
        [0.351, 0.017 * hand, 0.028 * hand, wrist - 0.007 * d * hand, 0.017],
        [0.364, 0.024 * hand, 0.038 * hand, wrist - 0.005 * d * hand, 0.017],
        [0.383, 0.028 * hand, 0.043 * hand, wrist - 0.003 * d * hand, 0.018],
        [0.399, 0.03 * hand, 0.042 * hand, wrist - 0.002 * d * hand, 0.019],
        [0.412, 0.029 * hand, 0.036 * hand, wrist, 0.016],
        [0.432, 0.026 * hand, 0.028 * hand, wrist, 0.012],
      ],
      14,
      0.98,
    )

    if (outfit.bottom !== 'trousers') {
      const legRings: Ring[] = [
        [0.048, 0.035 * l, 0.034 * l, u],
        [0.1, 0.036 * l, 0.036 * l, u],
        [0.155, 0.05 * l, 0.052 * l, u, -0.009],
        [0.205, 0.045 * l, 0.045 * l, u, 0.004],
        [0.234, 0.049 * l, 0.05 * l, u, 0.012],
        [0.268, 0.053 * l, 0.054 * l, u, 0.007],
        [0.333, 0.065 * l, 0.066 * l, u],
        [0.394, 0.064 * l, 0.067 * l, u],
      ]
      const cropped = outfit.bottom === 'cargo' || outfit.bottom === 'breeches'
      const hem = cropped ? 0.205 : outfit.bottom === 'shorts' ? 0.333 : 1
      m.use(leg(s)).loft(
        skin,
        legRings.filter(([y]) => y <= hem),
        14,
      )
    }
    if (!outfit.boots || outfit.boots === 'sandals') {
      const pivot = rig.rest[`${s}Toes`][2]
      m.use(
        [
          [`${s}Foot`, pivot - 0.019 * b.foot],
          [`${s}Toes`, pivot + 0.018 * b.foot],
        ],
        'z',
      )
      bareFoot(m, skin, b, u, d)
    }
  }
}

// Longitudinal sections join heel, instep and forefoot in one skin. The three
// bottom points give the sole a real contact patch rather than a rolling ball.
function bareFoot(m: Sculpt, skin: string, b: Shape, x: number, side: number) {
  const f = b.foot
  // [forward, half-width, sole, crown, inward shift]; bind-space units.
  const sections = [
    [-0.048, 0.009, 0.014, 0.036, 0],
    [-0.043, 0.024, 0.007, 0.053, 0],
    [-0.029, 0.034, 0.004, 0.071, 0],
    [-0.006, 0.037, 0.004, 0.081, 0],
    [0.018, 0.035, 0.005, 0.073, 0],
    [0.048, 0.039, 0.005, 0.052, 0.001],
    [0.071, 0.044, 0.004, 0.042, 0.002],
    [0.092, 0.04, 0.004, 0.038, 0.003],
    [0.109, 0.029, 0.006, 0.033, 0.004],
    [0.117, 0.013, 0.01, 0.026, 0.005],
    [0.119, 0.005, 0.014, 0.022, 0.005],
  ]
  // Clockwise from the rear, counter-clockwise when viewed from +Z.
  const section = [
    [-0.62, 0],
    [0, 0],
    [0.62, 0],
    [0.88, 0.09],
    [1, 0.33],
    [0.92, 0.62],
    [0.65, 0.87],
    [0, 1],
    [-0.65, 0.87],
    [-0.92, 0.62],
    [-1, 0.33],
    [-0.88, 0.09],
  ]
  const rings = sections.map(([z, w, lo, hi, inward]) =>
    section.map(([rx, ry]) => [x + (rx * w - side * inward) * f, lo + (hi - lo) * ry, z * f]),
  )
  const out: number[] = []
  const n = section.length
  for (let j = 1; j < rings.length; j++) {
    const a = rings[j - 1],
      b = rings[j]
    for (let i = 0; i < n; i++) {
      const k = (i + 1) % n
      out.push(...a[i], ...a[k], ...b[k], ...a[i], ...b[k], ...b[i])
    }
  }
  for (const j of [0, rings.length - 1]) {
    const ring = rings[j]
    const [z, , lo, hi, inward] = sections[j]
    const mid = [x - side * inward * f, (lo + hi) / 2, z * f]
    for (let i = 0; i < n; i++) {
      const k = (i + 1) % n
      out.push(...mid, ...ring[j === 0 ? k : i], ...ring[j === 0 ? i : k])
    }
  }
  m.add(new BufferGeometry().setAttribute('position', new Float32BufferAttribute(out, 3)), skin)
}
