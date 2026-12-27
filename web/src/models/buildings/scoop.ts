import { part, type Assembly, type Draw } from '../construction/parts'
import { entityScale } from '../../render/scale'
import { binding } from './joinery'
import type { Point } from '../../render/geometry'

const cane = '#e3b75c',
  joint = '#8d7031',
  hemp = '#edc085'
const side = (z: number) => (z < 0 ? -1 : 1)

// Authored in model units. The timber float and rope wraps reach 0.697 deck tiles.
const rail = 0.46
const mouth = 1.91
const depth = (t: number) => rail + (mouth - rail) * t
function meshHeight(u: number, t: number) {
  const sag = Math.sin(Math.PI * t)
  return 0.51 - 0.65 * t - 0.125 * sag - (0.066 * (1 - t) + 0.06 * sag) * (1 - u * u)
}

// Seat the four catches on the same sloping surface, beyond the hull lashings.
export function catchPose(slot: number, z: number) {
  const u = slot % 2 ? 0.39 : -0.39
  const t = slot < 2 ? 0.55 : 0.84
  const slope = (meshHeight(u, t - 0.05) - meshHeight(u, t + 0.05)) / (depth(t + 0.05) - depth(t - 0.05))
  return {
    x: entityScale * u * (0.95 + 0.14 * t),
    y: entityScale * meshHeight(u, t) + 0.039,
    z: entityScale * side(z) * depth(t),
    tilt: side(z) * Math.atan(slope),
  }
}

function anchor(s: number): Draw {
  return (m, x, z) => {
    const a = x + s * 0.95
    const post = z + side(z) * rail
    for (const t of [-1, 1]) {
      m.rope(
        '#97603b',
        [
          [a + t * 0.07, 0.039, post - side(z) * 0.27],
          [a + t * 0.07, 0.31, post],
          [a + t * 0.07, 0.039, post + side(z) * 0.22],
        ],
        0.035,
      )
    }
    binding(m, a, 0.237, post, 0.06, 0.152)
  }
}
function boom(s: number): Draw {
  return (m, x, z) => {
    const a = x + s * 0.95
    const post = z + side(z) * rail
    const pos = (t: number): Point => [
      a + s * 0.18 * t,
      0.305 - 0.45 * t,
      z + side(z) * (0.19 + 1.81 * t),
    ]
    m.rod(cane, pos(0), pos(1), 0.067, 10, 0.053)
    for (const t of [0.03, 0.24, 0.49, 0.73, 0.94]) {
      m.rod(joint, pos(t), pos(t + 0.022), 0.072, 10)
      m.rod('#ffe297', pos(t + 0.018), pos(t + 0.024), 0.073, 10)
    }
    m.rod('#a78036', [a, 0.008, post], [a, 0.59, post], 0.059, 10)
    m.rod('#ffda75', [a, 0.56, post], [a, 0.605, post], 0.064, 10)
    m.rope(hemp, [[a, 0.53, post], pos(0.63), pos(0.97)], 0.017)
  }
}
function float(s: number): Draw {
  return (m, x, z) => {
    const pos = (d: number): Point => [x + s * 1.04 + d, -0.131, z + side(z) * mouth]
    m.rod('#c44b2f', pos(-0.215), pos(0.215), 0.12, 12)
    for (const t of [-1, 1]) {
      m.rod('#fff3cc', pos(t * 0.087), pos(t * 0.134), 0.124, 12)
      m.rod('#ec8948', pos(t * 0.21), pos(t * 0.256), 0.119, 12, 0.061)
    }
    m.rod('#664334', pos(-0.27), pos(0.27), 0.036, 8)
    if (s > 0) {
      const post = z + side(z) * rail
      m.rope(
        '#fae2aa',
        [
          [x - 0.95, 0.51, post],
          [x, 0.442, post],
          [x + 0.95, 0.51, post],
        ],
        0.027,
      )
      m.rope(
        '#e6af68',
        [pos(-0.21), [x, -0.15, z + side(z) * mouth], [x - 0.83, -0.131, z + side(z) * mouth]],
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
      return [x + u * (0.95 + 0.14 * t), meshHeight(u, t), z + side(z) * depth(t)]
    }
    for (let j = start; j < end; j++)
      for (let i = 0; i < 12; i++) {
        const d = (i + j) % 2
        m.rod(j < 4 ? '#54847c' : '#276669', point(i, j + d), point(i + 1, j + 1 - d), 0.017, 5)
        if (!d && j % 2 === 0) m.gem('#d0b575', point(i, j), [0.056, 0.05, 0.056])
      }
    for (const i of [0, 12]) {
      m.rope(
        hemp,
        Array.from({ length: end - start + 1 }, (_, j) => point(i, start + j)),
        0.021,
      )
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
