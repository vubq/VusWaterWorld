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
  const ink = '#32202a'
  const blush = '#' + new Color(skin).lerp(new Color('#c9543f'), 0.39).getHexString()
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
    m.gem(blush, [d * 0.197, 0.912, 0.016], [0.024, 0.039, 0.014])
    const x = d * 0.077
    const rot: [number, number, number] = [0, 0.18 * d, 0]
    m.use(`${s}Eye`)
    m.gem(ink, [x, 0.931, 0.166], [0.047, eye, 0.026], rot)
    m.gem('#754030', [x, 0.922, 0.176], [0.027, eye * 0.42, 0.008], rot)
    m.gem('#fffdf0', [x - 0.005, 0.941, 0.179], [0.014, 0.015, 0.007], rot)
    if (a.sex === 'female')
      m.rod(ink, [x + d * 0.009, 0.947, 0.169], [x + d * 0.03, 0.955, 0.16], 0.005, 5, 0.002)
    m.use('Head')
    const thick = a.face === 'bold' ? 0.012 : 0.008
    m.lock(
      tone(hair, 0.6),
      [
        [d * 0.047, 0.976 - brow * 0.45, 0.175, thick * 0.7],
        [d * 0.083, 0.983 + brow * 0.48, 0.169, thick],
        [d * 0.119, 0.981 + brow * 0.67, 0.149, 0.003],
      ],
      0.85,
    )
    m.gem(blush, [d * 0.113, 0.897, 0.154], [0.062, 0.023, 0.012], [0, d * 0.36, 0])
    if (a.face === 'gentle' || a.face === 'merry') {
      for (let i = 0; i < 3; i++)
        m.gem(
          tone(skin, 0.47),
          [d * (0.096 + 0.012 * i), 0.892 + 0.009 * (i % 2), 0.163 - 0.004 * i],
          [0.006, 0.006, 0.006],
        )
    }
  }
  m.gem(tone(skin, 0.97), [0, 0.903, 0.174], [0.032, 0.034, 0.029])
  m.use('Jaw')
  const mouth = '#' + new Color(skin).lerp(new Color('#833e3c'), 0.72).getHexString()
  m.lock(
    mouth,
    [
      [-0.032, 0.865 + smile * 0.78, 0.169, 0.002],
      [-0.013, 0.866, 0.17, 0.0042],
      [0.013, 0.866, 0.17, 0.0042],
      [0.032, 0.865 + smile * 0.78, 0.169, 0.002],
    ],
    0.72,
  )
}

export function beard(m: Sculpt, a: Appearance) {
  if (a.sex !== 'male' || a.beard === 'none') return
  const c = tone(a.hair, 0.91)
  m.use('Jaw')
  for (const d of [-1, 1]) {
    m.lock(
      c,
      [
        [0.002 * d, 0.884, 0.178, 0.007],
        [0.019 * d, 0.887, 0.178, 0.011],
        [0.047 * d, 0.882, 0.171, 0.013],
        [0.071 * d, 0.871, 0.164, 0.004],
      ],
      0.7,
    )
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
  const full = a.beard === 'full'
  const chin = full ? 0.796 : 0.808
  m.lock(
    c,
    [
      [-0.156, 0.834, 0.106, 0.015],
      [-0.108, 0.814, 0.132, 0.033],
      [-0.058, chin, 0.143, 0.038],
      [0, chin - 0.006, 0.144, full ? 0.047 : 0.036],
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
    if (full)
      m.lock(
        tone(c, 1.21),
        [
          [d * 0.044, 0.833, 0.168, 0.015],
          [d * 0.028, 0.797, 0.166, 0.019],
          [d * 0.019, 0.755, 0.141, 0.006],
        ],
        0.6,
      )
  }
}
