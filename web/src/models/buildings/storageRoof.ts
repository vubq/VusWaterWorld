import type { Model, Point } from '../../render/geometry'
import { wood, hemp, endGrain } from '../construction/timber'

export const post = 0.736,
  end = 0.623,
  eave = 1.225,
  peak = 1.61
export const pitch = (peak - eave) / end
const sides = [-1, 1]
const cedar = ['#996040', '#c69162', '#aa7551', '#b47f52', '#ca9969', '#8e593c', '#9c6549', '#ba926e']

// Two overlapping courses. The lower course rests on the rafters and the upper
// bridges its joints. Keep the lip and the tie path on the same cut line.
const edge = [0.823, 0.856, 0.8, 0.869, 0.847, 0.79, 0.868, 0.847]
const upperEdge = [0.443, 0.497, 0.429, 0.473, 0.407, 0.461, 0.443]
function course(m: Model, x: number, z: number, side: number, upper: boolean) {
  const lengths = upper ? upperEdge : edge
  // Stagger the joints so the upper course sheds rain onto solid wood.
  const joints = upper
    ? [-0.958, -0.64, -0.439, -0.127, 0.105, 0.387, 0.665, 0.958]
    : [-0.958, -0.702, -0.53, -0.292, -0.013, 0.247, 0.482, 0.697, 0.958]
  const low = upper ? 0.125 : 0.068
  const begin = upper ? 0 : 0.352
  for (let i = 0; i < lengths.length; i++) {
    const j = side > 0 ? i : lengths.length - i - 1
    const w = (joints[i + 1] - joints[i]) / 2 - 0.003
    const center = x + (joints[i + 1] + joints[i]) / 2
    const lip = lengths[j]
    const cut = (j * 3 + (upper ? 3 : 0) + (side > 0 ? 0 : 1)) & 7
    const tone = cedar[cut]
    const first = m.vertexCount
    // Bevel the top shoulders and vary the rake at the sawn edge.
    const profile = [
      [-w, 0],
      [-w, 0.046],
      [-w + 0.013, 0.058],
      [w - 0.014, 0.058],
      [w, 0.043],
      [w, 0],
    ]
    const section = (d: number, tilt: number): Point[] =>
      profile.map(([u, h]) => {
        const v = d + (tilt * u) / w
        return [center + u, peak + low + h - pitch * v, z + side * v]
      })
    const head = section(begin, 0)
    if (upper) for (const p of head) p[1] -= 0.043
    const foot = section(lip, j === 0 || j === lengths.length - 1 ? 0.006 : 0.023 * Math.sin(4.9 * j))
    const shoulder = section(upper ? 0.17 : 0.56, 0)
    if (upper) for (const p of shoulder) p[1] -= 0.017
    const colors = ['#493127', '#d9b384', tone, '#96694a', '#4b362d', '#584032']
    for (let k = 0; k < profile.length; k++) {
      const n = (k + 1) % profile.length
      m.tri(colors[k], head[k], head[n], shoulder[k])
      m.tri(colors[k], head[n], shoulder[n], shoulder[k])
      m.tri(colors[k], shoulder[k], shoulder[n], foot[k])
      m.tri(colors[k], shoulder[n], foot[n], foot[k])
    }
    m.shade(first, (_x, _y, pz) => {
      const d = Math.abs(pz - z)
      return upper ? Math.min(1, 0.32 + 3.5 * d) : Math.min(1, 0.09 + 3.85 * (d - begin))
    })
    wood(m, first, cut, (px, _y, pz) => [
      (side * (pz - z) - begin) / (lip - begin),
      0.5 + (px - center) / (2 * w),
    ])
    const start = m.vertexCount
    for (let k = 1; k < profile.length - 1; k++) {
      m.tri('#8a6344', foot[0], foot[k], foot[k + 1])
      m.tri('#4f392e', head[0], head[k + 1], head[k])
    }
    endGrain(m, start, (px, y, pz) => [
      (px - center) / w,
      (y - peak - low + pitch * side * (pz - z) - 0.029) * 7,
    ])
  }
}

function ties(m: Model, x: number, z: number) {
  for (const a of sides) {
    const cx = x + a * post
    for (const side of sides) {
      const far = a === side
      const lip = far ? edge[7] : edge[0]
      const seam = far ? upperEdge[6] : upperEdge[0]
      for (const off of [-0.019, 0.019]) {
        const u = cx + a * 0.038 + off
        const slope = (d: number, h: number): Point => [u, peak + h - pitch * d, z + side * d]
        const path: Point[] = [
          [u, peak + 0.235, z],
          [u, peak + 0.213, z + side * 0.065],
          slope(0.136, 0.182),
          slope(seam + 0.006, 0.202),
          slope(seam + 0.033, 0.144),
          slope(lip + 0.026, 0.144),
          slope(lip + 0.026, 0.064),
          [cx, eave - 0.103, z + side * end],
        ]
        for (let i = 1; i < path.length; i++) {
          const first = m.vertexCount
          const p = path[i - 1],
            q = path[i]
          m.rod(i === 7 ? '#a68255' : '#e0c696', p, q, 0.018, 7)
          hemp(m, first, (px, y, pz) => [
            0.04 + 0.84 * Math.hypot(y - p[1], pz - p[2]) * 2,
            0.5 + (px - u) / 0.036,
          ])
        }
      }
    }
    // A short crossed frapping turn locks the two strands over the spine.
    m.rod(
      '#c7a577',
      [cx + a * 0.038 - 0.049, peak + 0.231, z - 0.026],
      [cx + a * 0.038 + 0.049, peak + 0.231, z + 0.026],
      0.018,
    )
  }
}

export function roof(m: Model, x: number, z: number) {
  for (const side of sides) {
    course(m, x, z, side, false)
    course(m, x, z, side, true)
  }
  const ridge = peak + 0.131
  const first = m.vertexCount
  m.rod('#725039', [x - 0.981, ridge, z], [x + 0.981, ridge, z], 0.087, 12, 0.082)
  wood(m, first, 6, (px, y, pz) => [0.5 + (px - x) / 1.962, 0.5 + (pz - z - y + ridge) / 0.25])
  for (const s of sides) {
    const cap = m.vertexCount
    m.rod('#deb785', [x + s * 0.98, ridge, z], [x + s * 0.988, ridge, z], 0.071, 12)
    endGrain(m, cap, (_x, y, pz) => [(y - ridge) / 0.071, (pz - z) / 0.071])
  }
  ties(m, x, z)
}
