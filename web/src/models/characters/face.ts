import { Color } from 'three'
import type { Appearance } from './appearance'
import { sides } from './rig'
import { Sculpt, tone } from './sculpt'

// Jaw width, eye height, brow angle and smile lift vary independently.
const features = {
  bright: [0.139, 0.057, 0.002, 0.009],
  gentle: [0.126, 0.063, 0.006, 0.012],
  bold: [0.153, 0.048, 0.014, 0.004],
  calm: [0.132, 0.04, -0.007, 0.003],
  merry: [0.143, 0.051, -0.004, 0.018],
  keen: [0.128, 0.047, 0.011, 0.001],
}

export function face(m: Sculpt, a: Appearance) {
  const { skin, hair } = a
  const [jaw, eye, brow, smile] = features[a.face]
  const ear = '#' + new Color(skin).lerp(new Color('#c9543f'), 0.39).getHexString()
  m.use('Head').loft(
    skin,
    [
      [0.781, 0.055, 0.089, 0, 0.022],
      [0.79, 0.091, 0.119, 0, 0.02],
      [0.807, jaw * 0.98, 0.139, 0, 0.016],
      [0.828, jaw * 0.52 + 0.084, 0.151, 0, 0.013],
      [0.855, 0.175, 0.157, 0, 0.01],
      [0.879, 0.183, 0.165, 0, 0.007],
      [0.902, 0.188, 0.17, 0, 0.005],
      [0.967, 0.188, 0.171, 0, 0.003],
      [1.027, 0.18, 0.165],
      [1.084, 0.145, 0.139],
      [1.113, 0.094, 0.092],
    ],
    22,
    0.69,
  )
  for (const [s, d] of sides) {
    m.use('Head')
    m.gem(skin, [d * 0.181, 0.911, -0.003], [0.061, 0.09, 0.057], [0, 0, d * -0.1])
    m.gem(ear, [d * 0.197, 0.912, 0.016], [0.024, 0.039, 0.014])
    const x = d * 0.077
    const rot: [number, number, number] = [0, 0.18 * d, 0]
    // Keep the highlight on the eye joint so it closes with the blink.
    m.use(`${s}Eye`)
    m.gem('#35262a', [x, 0.93, 0.166], [0.032, eye * 0.72, 0.015], rot)
    m.gem('#ffe8bf', [x - 0.003, 0.937, 0.1735], [0.006, 0.006, 0.0025], rot)
    m.use('Head')
    const thick = a.face === 'bold' ? 0.006 : 0.0045
    m.lock(
      tone(hair, 0.83),
      [
        [d * 0.051, 0.974 - brow * 0.17, 0.174, thick * 0.7],
        [d * 0.078, 0.978, 0.17, thick],
        [d * 0.106, 0.975 + brow * 0.14, 0.158, 0.0018],
      ],
      0.75,
    )
  }
  m.use('Jaw')
  // Preserve the fine smile on skin tones close to the base lip colour.
  const complexion = new Color(skin)
  const ink = new Color('#632f28').multiplyScalar(Math.min(1, complexion.r * 2))
  const mouth = '#' + complexion.lerp(ink, 0.8).getHexString()
  m.lock(
    mouth,
    [
      [-0.022, 0.869 + smile * 0.4, 0.1705, 0.0018],
      [-0.009, 0.869, 0.171, 0.003],
      [0.009, 0.869, 0.171, 0.003],
      [0.022, 0.869 + smile * 0.4, 0.1705, 0.0018],
    ],
    0.8,
  )
}

export function beard(m: Sculpt, a: Appearance) {
  if (a.sex !== 'male' || a.beard === 'none') return
  const c = tone(a.hair, 0.91)
  m.use('Jaw')
  const full = a.beard === 'full'
  if (!full) {
    for (const d of [-1, 1]) {
      m.lock(
        c,
        [
          [0.002 * d, 0.889, 0.178, 0.005],
          [0.016 * d, 0.891, 0.178, 0.008],
          [0.039 * d, 0.887, 0.174, 0.009],
          [0.058 * d, 0.881, 0.168, 0.002],
        ],
        0.7,
      )
    }
  }
  if (a.beard === 'stache') return
  if (a.beard === 'goatee') {
    m.lock(
      c,
      [
        [0, 0.844, 0.161, 0.024],
        [0, 0.815, 0.16, 0.044],
        [0, 0.774, 0.143, 0.012],
      ],
      0.45,
    )
    return
  }
  const chin = full ? 0.804 : 0.808
  m.lock(
    c,
    [
      [-0.156, 0.834, 0.106, 0.015],
      [-0.108, 0.814, 0.132, 0.033],
      [-0.058, chin, 0.143, 0.038],
      [0, chin - 0.006, 0.144, 0.036],
      [0.058, chin, 0.143, 0.038],
      [0.108, 0.814, 0.132, 0.033],
      [0.156, 0.834, 0.106, 0.015],
    ],
    1.13,
  )
  for (const d of [-1, 1]) {
    m.lock(
      c,
      [
        [d * 0.177, 0.936, 0.052, 0.012],
        [d * 0.164, 0.881, 0.104, 0.024],
        [d * 0.125, 0.841, 0.134, 0.032],
        [d * 0.062, 0.82, 0.156, 0.031],
        [d * 0.018, 0.813, 0.154, 0.022],
      ],
      1,
    )
  }
}
