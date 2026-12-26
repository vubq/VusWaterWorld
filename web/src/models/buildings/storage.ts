import type { Model, Point } from '../../render/geometry'
import { part, type Assembly } from '../construction/parts'
import { crate } from '../props/crate'

const sides = [-1, 1]
const post = 0.736,
  end = 0.623,
  eave = 1.225,
  peak = 1.61
const teak = '#a75a30',
  cut = '#ffc57b',
  shade = '#683b2b',
  flax = '#ffcf80'
const pitch = (peak - eave) / end

// Individual thick split planks rest on the two sloping timber frames.
// Each plank has its own bevel, slightly uneven cut and exposed end grain.
function roof(m: Model, x: number, z: number) {
  const timber = ['#b97443', '#d39959', '#b66e3b', '#ca8248', '#e2a262', '#bc743f', '#cc864b']
  const lengths = [0.817, 0.864, 0.831, 0.838, 0.874, 0.822, 0.852]
  for (const side of sides) {
    for (let i = 0; i < 7; i++) {
      const j = side === 1 ? i : 6 - i
      const center = x + (i - 3) * 0.273
      const length = lengths[j]
      const point = (dx: number, d: number, lift: number): Point => [
        center + dx,
        peak + 0.073 - pitch * d + lift,
        z + side * d,
      ]
      const tone = timber[j]
      const lip = j % 2 ? 0.014 : -0.009
      // Profile across the board. The darker edges stay visible at low zoom.
      const profile = [
        [-0.132, 0],
        [-0.132, 0.067],
        [-0.112, 0.088],
        [0.112, 0.088],
        [0.132, 0.067],
        [0.132, 0],
      ]
      const start = profile.map(([u, h]) => point(u, 0, h))
      const finish = profile.map(([u, h]) => point(u, length + (u * lip) / 0.132, h))
      const edges = [shade, '#edaf6a', tone, '#95532f', shade, '#7e4429']
      for (let k = 0; k < profile.length; k++) {
        const n = (k + 1) % profile.length
        m.tri(edges[k], start[k], start[n], finish[k])
        m.tri(edges[k], start[n], finish[n], finish[k])
      }
      for (let k = 1; k < profile.length - 1; k++) {
        m.tri('#9b572e', finish[0], finish[k], finish[k + 1])
      }
      const u = j % 2 ? 0.047 : -0.043
      const v = length - 0.032
      m.tri(
        '#844425',
        point(u - 0.007, v, 0.089),
        point(u + 0.01, v, 0.089),
        point(u - 0.018, v - 0.14 - 0.063 * (j % 3), 0.089),
      )
      m.tri(
        '#efb872',
        point(-u, 0.09, 0.089),
        point(-u + 0.013, 0.18, 0.089),
        point(-u + 0.018, 0.36, 0.089),
      )
    }
  }
  // The center batten closes the joint where the two banks meet.
  m.box('#86472a', [x, peak + 0.166, z], [1.956, 0.081, 0.146])
  m.box('#d89751', [x, peak + 0.209, z], [1.957, 0.018, 0.122])
}

function tieDowns(m: Model, x: number, z: number) {
  for (const a of sides) {
    const u = x + a * post
    for (const side of sides) {
      const p: Point = [u, peak + 0.235, z + side * 0.069]
      const slope = (d: number, h: number): Point => [u, peak + h - pitch * d, z + side * d]
      const contact = slope(0.114, 0.183)
      // Follow each outside plank around the cut end and back to the post.
      const edge = a === side ? 0.875 : 0.84
      const lip = slope(edge, 0.183)
      const under = slope(edge, 0.067)
      m.rod(flax, p, contact, 0.022, 7)
      m.rod(flax, contact, lip, 0.022, 7)
      m.rod('#e9ad5a', lip, under, 0.022, 7)
      m.rod('#cf8734', under, [u, eave - 0.124, z + side * end], 0.022, 7)
    }
    m.rod(flax, [u, peak + 0.235, z - 0.069], [u, peak + 0.235, z + 0.069], 0.022, 7)
    m.rod('#e9ad5a', [u - 0.024, peak + 0.236, z - 0.04], [u + 0.027, peak + 0.236, z + 0.055], 0.029, 6)
  }
}

function cargo(m: Model, x: number, z: number) {
  // Stored goods, separate from the structure. An open front and side
  // keep the raised floor, shelf and supplies legible at gameplay zoom.
  for (const s of sides) m.box(shade, [x + s * 0.52, 0.39, z - 0.395], [0.08, 0.5, 0.32])
  m.box('#d98a42', [x, 0.65, z - 0.39], [1.38, 0.066, 0.37])
  crate(m, x - 0.342, 0.683, z - 0.38, 0.355)
  crate(m, x - 0.37, 0.15, z + 0.277, 0.545)
  for (let i = 0; i < 3; i++)
    m.box(
      i === 1 ? '#be733b' : cut,
      [x + 0.323, 0.73 + 0.088 * i, z - 0.385],
      [0.53, 0.081, 0.28],
      [0, 0.05 * (i - 1), 0],
    )
  m.box(flax, [x + 0.238, 0.81, z - 0.385], [0.052, 0.271, 0.31])
  // A small stave barrel with rope hoops.
  const px = x + 0.323,
    pz = z + 0.248
  for (const s of sides) {
    m.cyl(
      s < 0 ? '#a15832' : '#c67a45',
      [px, 0.472 + s * 0.157, pz],
      s < 0 ? 0.208 : 0.247,
      0.316,
      12,
      s < 0 ? 0.247 : 0.208,
    )
    for (let i = 0; i < 12; i++) {
      const angle = (i * Math.PI) / 6
      const point = (r: number, y: number): Point => [
        px + r * Math.sin(angle),
        y,
        pz + r * Math.cos(angle),
      ]
      m.rod('#82432a', point(0.247, 0.471), point(0.209, 0.471 + s * 0.313), 0.007, 4)
    }
    for (const dy of [0.176, 0.214])
      m.cyl(dy === 0.176 ? '#d78e37' : flax, [px, 0.472 + s * dy, pz], 0.239, 0.036, 12)
  }
  m.cyl('#edb469', [px, 0.792, pz], 0.179, 0.02, 12)
  m.cyl(teak, [px + 0.073, 0.808, pz + 0.035], 0.03, 0.015, 7)
  // A spare coil hangs from the supported side rail.
  m.rod(teak, [x + 0.7, 0.84, z - 0.122], [x + 0.83, 0.84, z - 0.122], 0.038, 7)
  for (const a of [0.742, 0.79]) {
    const point = (i: number): Point => [
      x + a,
      0.684 + 0.166 * Math.cos((i * Math.PI) / 6),
      z - 0.122 + 0.137 * Math.sin((i * Math.PI) / 6),
    ]
    for (let i = 0; i < 12; i++) m.rod(a > 0.76 ? flax : '#da8637', point(i), point(i + 1), 0.027, 5)
  }
  m.box('#ab4e2c', [x + 0.77, 0.515, z - 0.122], [0.115, 0.068, 0.077])
}

export const storage: Assembly = {
  height: 1.89,
  parts: [
    part('Skids', 10, [0, 2], (m, x, z) => {
      for (const a of [-0.672, 0, 0.672]) m.box(shade, [x + a, 0.042, z], [0.127, 0.084, 1.446])
      for (const s of sides) m.box(teak, [x, 0.085, z + s * 0.588], [1.66, 0.064, 0.117])
    }),
    part('Pallet', 22, [0, 4], (m, x, z) => {
      const tones = ['#d88c50', '#edac65', '#dc9153', '#f2be7f', '#e79f57', '#e9b272', '#d88648']
      tones.forEach((c, i) =>
        m.box(c, [x, 0.123, z + (i - 3) * 0.21], [1.69 + (i % 2) * 0.025, 0.066, 0.199]),
      )
      for (const s of sides) {
        m.box('#8d4b2c', [x, 0.137, z + s * 0.724], [1.72, 0.112, 0.052])
        m.box(cut, [x, 0.193, z + s * 0.724], [1.72, 0.016, 0.055])
      }
    }),
    part('Posts', 36, [0, 6], (m, x, z) => {
      for (const a of sides)
        for (const b of sides) {
          const px = x + a * post,
            pz = z + b * end
          m.cyl(a === b ? '#b16332' : '#98512e', [px, 0.695, pz], 0.072, 1.1, 8, 0.062)
          m.cyl(shade, [px, 0.235, pz], 0.089, 0.16, 8, 0.08)
          m.cyl(cut, [px, 1.247, pz], 0.064, 0.022, 8)
        }
    }),
    part('Braces', 50, [0, 8], (m, x, z) => {
      for (const [i, c] of ['#93502e', '#aa5c32', '#b76d38', '#975332'].entries()) {
        m.box(c, [x, 0.3 + i * 0.211, z - 0.664], [1.472, 0.188, 0.056])
        if (i < 3) m.box(c, [x - 0.77, 0.3 + i * 0.211, z], [0.053, 0.188, 1.235])
      }
      for (const s of sides) {
        m.box('#dd9956', [x + s * 0.348, 0.615, z - 0.704], [0.076, 0.999, 0.054], [0, 0, -s * 0.71])
        m.rod(teak, [x + s * post, 0.917, z + end], [x + s * 0.45, eave, z + end], 0.041, 7)
        m.rod(teak, [x + post, 0.929, z + s * end], [x + post, eave, z + s * 0.33], 0.04, 7)
      }
      m.box('#d18b45', [x + 0.723, 0.255, z], [0.06, 0.129, 1.22])
      m.box(teak, [x + 0.697, 0.84, z], [0.072, 0.094, 2 * end])
    }),
    part('Rafters', 64, [0, 10], (m, x, z) => {
      for (const s of sides) {
        m.rod(teak, [x - 0.907, eave, z + s * end], [x + 0.907, eave, z + s * end], 0.068, 8)
        m.rod(teak, [x + s * post, eave, z - 0.677], [x + s * post, eave, z + 0.677], 0.061, 8)
        m.rod('#c57437', [x + s * post, eave, z], [x + s * post, peak, z], 0.045, 7)
        for (const a of [-post, 0, post]) {
          m.rod('#b06b3b', [x + a, peak, z], [x + a, peak - pitch * 0.765, z + s * 0.765], 0.054, 7)
        }
      }
      m.rod(shade, [x - 1, peak, z], [x + 1, peak, z], 0.074, 9)
      for (const s of sides) m.rod(cut, [x + s, peak, z], [x + s * 1.012, peak, z], 0.052, 9)
    }),
    part('Lashings', 74, [1, 2], (m, x, z) => {
      for (const a of sides)
        for (const b of sides) {
          const px = x + a * post,
            pz = z + b * end
          for (const y of [0.31, 0.344, 1.105, 1.143, 1.181])
            m.cyl(y === 1.143 ? '#d68739' : flax, [px, y, pz], 0.087, 0.032, 9)
          for (const y of [0.123, 0.166]) m.box(flax, [px, y, z + b * 0.723], [0.077, 0.034, 0.073])
        }
    }),
    part('Roof', 86, [1, 3], (m, x, z) => {
      roof(m, x, z)
      tieDowns(m, x, z)
    }),
    part('Racks', 96, [1, 4], cargo),
  ],
}
