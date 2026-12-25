import { Color } from 'three'
import { core, arm, shoulderCap } from '../body'
import { sides } from '../rig'
import { tone, type Ring } from '../sculpt'
import type { Garment } from '../clothes'
import { cloth as c } from './catalog'

export const top: Garment = (m, b, o, a) => {
  const { shoulder: q, waist: w, drop, depth: z, upper: l } = b
  const vest = o.top === 'vest',
    jacket = o.top === 'jacket',
    stripe = o.top === 'striped'
  const wrap = o.top === 'wrapshirt'
  const salvaged = wrap || o.top === 'workshirt'
  // Most of the weave has bleached in the sun; a trace of the old dye
  // distinguishes two people wearing the exact same pattern.
  const dye = salvaged
    ? '#' +
      new Color(wrap ? '#bfd0c8' : '#aaa891').lerp(new Color(a.shirt), wrap ? 0.06 : 0.26).getHexString()
    : stripe
      ? c.linen
      : a.shirt
  const edge = tone(dye, 0.59)
  const tucked = !!(o.bottom || o.waist)
  m.use(core).loft(
    dye,
    [
      [0.451, w * (tucked ? 1.14 : 1.31), (tucked ? 0.089 : 0.108) * z],
      [0.51, w * 1.15, 0.09 * z],
      [0.56, w * 1.18, 0.096 * z],
      [0.654, q * 1.055, 0.114 * z],
      [0.688 - drop * 0.4, q * 1.025, 0.092 * z],
      [0.707 - drop * 0.36, q * 0.87, 0.074 * z],
      [0.734, 0.065, 0.06],
    ],
    16,
    0.8,
  )
  if (stripe) {
    for (const y of [0.517, 0.557, 0.597, 0.637]) {
      const band = (h: number): [number, number, number] => {
        const t = (h - 0.56) / 0.094
        return [
          h,
          (t < 0 ? w * (1.18 + t * 0.056) : w * 1.18 * (1 - t) + q * 1.055 * t) + 0.002,
          (0.096 + t * (t < 0 ? 0.011 : 0.018)) * z + 0.002,
        ]
      }
      m.loft(c.blue, [band(y), band(y + 0.018)], 16, 0.8)
    }
  }
  if (!salvaged && (!o.neck || o.neck === 'compass')) {
    m.loft(
      stripe ? c.blue : vest ? c.linen : edge,
      [
        [0.709 - drop * 0.3, q * 0.84, 0.081 * z],
        [jacket ? 0.748 : 0.738, jacket ? 0.083 : 0.065, jacket ? 0.078 : 0.062],
      ],
      16,
    )
  }
  if (salvaged) {
    // Flat raglan/placket on the pullover. The other cut overlaps diagonally
    // in one broad panel, tied off at the hip; never a low neckline.
    if (wrap) {
      const rows = [
        [0.484, -0.85, -0.4, w * 1.16, 0.091 * z],
        [0.557, -0.51, -0.06, w * 1.18, 0.096 * z],
        [0.648, 0.01, 0.46, q * 1.055, 0.115 * z],
        [0.685 - drop * 0.4, 0.32, 0.71, q * 1.03, 0.097 * z],
        [0.709 - drop * 0.36, 0.39, 0.67, q * 0.87, 0.076 * z],
        [0.731, 0.28, 0.59, 0.067, 0.064],
      ]
      const fabric = tone(dye, 0.62)
      const strip = rows.map(([y, left, right, width, depth]) =>
        [left, (left + right) / 2, right].map((x): [number, number, number] => [
          x * width,
          y,
          depth * (1 - Math.abs(x) ** 2.5) ** 0.4 + 0.0053,
        ]),
      )
      for (let i = 1; i < strip.length; i++)
        for (let j = 0; j < 2; j++) {
          const a = strip[i - 1],
            b = strip[i]
          m.tri(fabric, a[j], a[j + 1], b[j + 1])
          m.tri(fabric, a[j], b[j + 1], b[j])
        }
      m.lock(
        tone(dye, 0.56),
        strip.map((row) => [...row[0], 0.004]),
        0.48,
        6,
      )
      m.gem('#7a705b', [-w * 0.79, 0.485, 0.084 * z], [0.026, 0.018, 0.015])
    } else {
      m.lock(
        tone(dye, 0.66),
        [
          [0.02, 0.727, 0.064, 0.011],
          [0.004, 0.708 - drop * 0.36, 0.075 * z, 0.012],
          [0, 0.688 - drop * 0.4, 0.093 * z, 0.007],
          [0, 0.665, 0.11 * z, 0.004],
        ],
        0.42,
        6,
      )
    }
  } else if (vest || jacket) {
    const width = vest ? 0.036 : 0.009
    m.lock(
      vest ? c.linen : edge,
      [
        [0, 0.49, 0.088 * z, width * 0.73],
        [0, 0.55, 0.094 * z, width * 0.76],
        [0, 0.652, 0.113 * z, width],
        [0, 0.687 - drop * 0.4, 0.091 * z, width * 1.18],
        [0, 0.728, 0.067, width],
      ],
      vest ? 0.32 : 0.92,
    )
    for (const d of [-1, 1]) {
      if (vest)
        m.lock(
          edge,
          [
            [d * 0.025, 0.492, 0.086 * z, 0.006],
            [d * 0.032, 0.648, 0.112 * z, 0.007],
            [d * q * 0.57, 0.702, 0.078 * z, 0.014],
            [d * 0.047, 0.725, 0.058, 0.009],
          ],
          0.84,
        )
      else {
        const x = d * w * 0.61
        m.box(tone(dye, 0.8), [x, 0.564, 0.094 * z], [w * 0.53, 0.051, 0.017], [0, 0.29 * d, 0])
        m.box(edge, [x, 0.582, 0.097 * z], [w * 0.56, 0.016, 0.021], [0, 0.29 * d, 0])
      }
    }
    if (jacket)
      for (let i = 0; i < 4; i++)
        m.gem(c.brass, [0, 0.516 + i * 0.049, (0.095 + i * 0.008) * z], [0.017, 0.017, 0.013])
  } else if (!stripe) {
    // Folded sailor collar in two tones.
    for (const d of [-1, 1]) {
      const x = q * 0.71 * d
      m.lock(
        c.linen,
        [
          [x, 0.711, 0.064 * z, 0.026],
          [d * q * 0.38, 0.675, 0.104 * z, 0.024],
          [d * q * 0.19, 0.649, 0.114 * z, 0.019],
          [0, 0.619, 0.112 * z, 0.009],
        ],
        0.38,
      )
      m.lock(
        c.blue,
        [
          [x, 0.71, 0.073 * z, 0.012],
          [d * q * 0.38, 0.675, 0.114 * z, 0.013],
          [d * q * 0.19, 0.649, 0.123 * z, 0.011],
          [0, 0.623, 0.12 * z, 0.005],
        ],
        0.45,
      )
    }
    m.lock(
      c.red,
      [
        [0, 0.635, 0.12 * z, 0.014],
        [0.004, 0.6, 0.111 * z, 0.013],
        [-0.009, 0.564, 0.103 * z, 0.006],
      ],
      0.62,
    )
    m.gem(c.red, [0, 0.63, 0.119 * z], [0.039, 0.035, 0.024])
  }
  for (const [s, d] of sides) {
    const x = b.arm * d,
      span = (b.elbow - b.arm) * d
    const y = salvaged ? (wrap ? 0.599 : 0.566) : jacket ? 0.489 : vest ? 0.605 : 0.585
    const offset = jacket ? b.elbow * d : x + span * (vest ? 0.48 : 0.68)
    const cloth = vest ? c.linen : stripe ? c.blue : dye
    const ease = jacket ? 0.008 : 0.005
    const sleeve: Ring[] = jacket
      ? [
          [y, 0.048 * b.forearm, 0.054 * b.forearm, offset],
          [0.542, 0.049 * b.forearm, 0.053 * b.forearm, offset, -0.009],
          [0.585, 0.044 * l + ease, 0.05 * l + ease, x + span * 0.68],
        ]
      : [[y, 0.045 * l + ease, 0.051 * l + ease, offset]]
    m.use(arm(s, drop)).loft(
      cloth,
      [
        ...sleeve,
        [0.623, 0.045 * l + ease, 0.052 * l + ease, x + span * 0.33],
        ...shoulderCap(b, d, ease),
      ],
      14,
    )
    const cuff = jacket ? 0.052 * b.forearm : 0.045 * l + ease + 0.002
    m.loft(
      salvaged ? tone(dye, d > 0 ? 0.79 : 0.91) : vest ? c.light : jacket ? edge : c.linen,
      [
        [y - 0.003, cuff, cuff + 0.005, offset],
        [y + 0.015, cuff + 0.001, cuff + 0.006, offset - 0.001 * d],
      ],
      14,
    )
  }
}
