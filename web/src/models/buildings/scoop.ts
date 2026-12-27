import { part, type Assembly, type Draw } from '../construction/parts'
import { binding } from './joinery'
import type { Point } from '../../render/geometry'

const cane = '#e3b75c',
  joint = '#8d7031',
  hemp = '#edc085'
const side = (z: number) => (z < 0 ? -1 : 1)

function anchor(s: number): Draw {
  return (m, x, z) => {
    const a = x + s * 0.95
    for (const t of [-1, 1]) {
      m.rope(
        '#97603b',
        [
          [a + t * 0.07, 0.01, z - 0.23],
          [a + t * 0.07, 0.13, z],
          [a + t * 0.07, 0.01, z + 0.29],
        ],
        0.035,
      )
    }
    binding(m, a, 0.084, z, 0.06, 0.152)
  }
}
function boom(s: number): Draw {
  return (m, x, z) => {
    const a = x + s * 0.95
    const pos = (t: number): Point => [
      a + s * 0.18 * t,
      0.135 - 0.28 * t,
      z + side(z) * (2.22 * t - 0.22),
    ]
    m.rod(cane, pos(0), pos(1), 0.067, 10, 0.053)
    for (const t of [0.03, 0.24, 0.49, 0.73, 0.94]) {
      m.rod(joint, pos(t), pos(t + 0.022), 0.072, 10)
      m.rod('#ffe297', pos(t + 0.018), pos(t + 0.024), 0.073, 10)
    }
    m.rod('#a78036', [a, 0.065, z], [a, 0.59, z], 0.059, 10)
    m.rod('#ffda75', [a, 0.56, z], [a, 0.605, z], 0.064, 10)
    m.rope(hemp, [[a, 0.53, z], pos(0.63), pos(0.97)], 0.017)
  }
}
function float(s: number): Draw {
  return (m, x, z) => {
    const pos = (d: number): Point => [x + s * 1.04 + d, -0.131, z + side(z) * 1.91]
    m.rod('#c44b2f', pos(-0.215), pos(0.215), 0.12, 12)
    for (const t of [-1, 1]) {
      m.rod('#fff3cc', pos(t * 0.087), pos(t * 0.134), 0.124, 12)
      m.rod('#ec8948', pos(t * 0.21), pos(t * 0.256), 0.119, 12, 0.061)
    }
    m.rod('#664334', pos(-0.27), pos(0.27), 0.036, 8)
    if (s > 0) {
      m.rope(
        '#fae2aa',
        [
          [x - 0.95, 0.51, z],
          [x, 0.442, z],
          [x + 0.95, 0.51, z],
        ],
        0.027,
      )
      m.rope(
        '#e6af68',
        [pos(-0.21), [x, -0.2, z + side(z) * 1.94], [x - 0.83, -0.131, z + side(z) * 1.91]],
        0.022,
      )
    }
  }
}
// Bent diamond lattice draped between the rail and floating spar.
function weave(start: number, end: number): Draw {
  return (m, x, z) => {
    const point = (i: number, j: number): Point => {
      const u = (i - 6) / 6,
        t = j / 10
      return [
        x + u * (0.95 + 0.14 * t),
        0.47 - 0.61 * t - (0.095 + 0.31 * Math.sin(t * Math.PI)) * (1 - u * u),
        z + side(z) * 1.91 * t,
      ]
    }
    for (let j = start; j < end; j++)
      for (let i = 0; i < 12; i++) {
        const d = (i + j) % 2
        m.rod(j < 4 ? '#54847c' : '#276669', point(i, j + d), point(i + 1, j + 1 - d), 0.017, 5)
        if (!d && j % 2 === 0) m.gem('#d0b575', point(i, j), [0.056, 0.05, 0.056])
      }
    if (!start)
      for (let i = 0; i <= 12; i += 2) {
        const p = point(i, 0)
        m.rod(hemp, p, [p[0], p[1] + 0.08, p[2]], 0.021, 6)
      }
  }
}
export const scoop: Assembly = {
  height: 0.61,
  parts: [
    part('PortLashing', 8, [1, 1], anchor(-1)),
    part('StarboardLashing', 18, [1, 2], anchor(1)),
    part('FirstBoom', 30, [6, 1], boom(-1)),
    part('SecondBoom', 41, [6, 2], boom(1)),
    part('NearFloat', 52, [8, 1], float(-1)),
    part('FarFloat', 64, [8, 2], float(1)),
    part('RailMesh', 74, [18, 1], weave(0, 3)),
    part('MeshBelly', 85, [18, 2], weave(3, 7)),
    part('MouthMesh', 96, [18, 3], weave(7, 10)),
  ],
}
