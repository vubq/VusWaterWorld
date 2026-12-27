import * as T from 'three'
import { part, type Assembly, type Draw } from '../construction/parts'
import { entityScale } from '../../render/scale'
import { binding } from './joinery'
import type { Point } from '../../render/geometry'
import { bambooSkin, endGrain, hemp, twine } from '../construction/timber'

const cane = '#9d975a',
  joint = '#656237',
  cordCol = '#bfa379'
const side = (z: number) => (z < 0 ? -1 : 1)

// Authored in model units. The timber float and rope wraps reach 0.697 deck tiles.
const rail = 0.46
const mouth = 2.73
const floatY = -0.33
export const netTip = mouth * entityScale
export const netFloatX = 1.04 * entityScale
export const netFloatY = floatY * entityScale

// Weights for the two foam floats. The part above the deck stays rigid.
export function flex(x: number, z: number, side: number) {
  const reach = T.MathUtils.clamp((Math.abs(z) - 0.71) / (netTip - 0.71), 0, 1)
  return reach * T.MathUtils.clamp(0.5 + (side * x) / (2 * netFloatX), 0, 1)
}

// Two relative vertical displacements, shared across all completed nets.
export function netTargets(geometry: T.BufferGeometry) {
  const p = geometry.getAttribute('position')
  geometry.morphTargetsRelative = true
  geometry.morphAttributes.position = [-1, 1].map((side) => {
    const offsets = new T.BufferAttribute(new Float32Array(p.count * 3), 3)
    for (let i = 0; i < p.count; i++) offsets.setY(i, flex(p.getX(i), p.getZ(i), side))
    return offsets
  })
}
const depth = (t: number) => rail + (mouth - rail) * t
function meshHeight(u: number, t: number) {
  const sag = Math.sin(Math.PI * t)
  return (
    0.51 +
    (floatY - 0.51) * t -
    0.14 * sag -
    (0.066 * (1 - t) + 0.205 * t * t + 0.045 * sag) * (1 - u * u)
  )
}

// Seat the four catches on the same sloping surface, beyond the hull lashings.
export function catchPose(slot: number, z: number) {
  const u = slot % 2 ? 0.39 : -0.39
  const t = slot < 2 ? 0.36 : 0.55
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
    const start = m.vertexCount
    for (const t of [-1, 1]) {
      m.rope(
        '#8b6748',
        [
          [a + t * 0.07, 0.042, post - side(z) * 0.27],
          [a + t * 0.07, 0.31, post],
          [a + t * 0.07, 0.042, post + side(z) * 0.22],
        ],
        0.032,
        false,
        8,
      )
    }
    hemp(m, start, (px, py, pz) => [(px - a + py + pz - post) * 4.5, 0.5])
    binding(m, a, 0.237, post, 0.06, 0.152)
  }
}

function boom(s: number): Draw {
  return (m, x, z) => {
    const a = x + s * 0.95
    const post = z + side(z) * rail
    const pos = (t: number): Point => [
      a + s * 0.18 * t,
      0.305 + (floatY - 0.305) * t,
      z + side(z) * (0.19 + (mouth - 0.19) * t),
    ]
    // Split the shaft at the rim so a trough cannot pull the inboard end
    // through the log. The floating section bends with the net beyond it.
    const bambooStart = m.vertexCount
    m.rod(cane, pos(0), pos(0.32), 0.065, 12, 0.061)
    m.rod(cane, pos(0.32), pos(1), 0.061, 12, 0.051)
    for (const t of [0.04, 0.24, 0.49, 0.73, 0.94]) {
      m.rod(joint, pos(t), pos(t + 0.022), 0.071, 12)
      m.rod('#b8b06d', pos(t + 0.017), pos(t + 0.025), 0.072, 12)
    }
    m.rod('#8a834c', [a, 0.012, post], [a, 0.59, post], 0.058, 12)
    m.rod(joint, [a, 0.34, post], [a, 0.365, post], 0.064, 12)
    bambooSkin(m, bambooStart, (px, py, pz) => [
      0.5 + ((pz - z) * side(z) + py) * 0.36,
      0.5 + (px - a) * 2.4,
    ])

    const cap = m.vertexCount
    m.rod('#cbb482', [a, 0.588, post], [a, 0.604, post], 0.058, 12)
    endGrain(m, cap, (px, _py, pz) => [(px - a) / 0.058, (pz - post) / 0.058])

    const guy = m.vertexCount
    m.rope(cordCol, [[a, 0.53, post], pos(0.63), pos(0.97)], 0.0165, false, 8)
    hemp(m, guy, (_px, py, pz) => [(py + pz - z) * 3.8, 0.5])
  }
}

function float(s: number): Draw {
  return (m, x, z) => {
    const pos = (d: number): Point => [x + s * 1.04 + d, floatY, z + side(z) * mouth]
    // Contoured spindle marine buoy keeping exact outer Z (mouth + 0.124 -> 200 cm) & X (±0.27 -> 92 cm).
    const buoy = m.vertexCount
    m.rod('#b64c31', pos(-0.185), pos(0.185), 0.12, 16)
    for (const t of [-1, 1]) {
      m.rod('#ddd0ae', pos(t * 0.078), pos(t * 0.126), 0.124, 16)
      m.rod('#943c27', pos(t * 0.185), pos(t * 0.238), 0.116, 16, 0.068)
      m.rod('#2d363d', pos(t * 0.238), pos(t * 0.262), 0.066, 12, 0.044)
    }
    m.rod('#4d382c', pos(-0.27), pos(0.27), 0.034, 10)
    bambooSkin(m, buoy, (px, py, pz) => [
      0.5 + (px - x - s * 1.04) * 1.6,
      0.5 + Math.atan2(py - floatY, pz - z - side(z) * mouth) / (Math.PI * 2),
    ])

    if (s > 0) {
      const post = z + side(z) * rail
      const lines = m.vertexCount
      m.rope(
        '#ccb288',
        [
          [x - 0.95, 0.51, post],
          [x, 0.442, post],
          [x + 0.95, 0.51, post],
        ],
        0.025,
        false,
        8,
      )
      m.rope(
        '#b5956a',
        [pos(-0.21), [x, floatY - 0.018, z + side(z) * mouth], [x - 0.83, floatY, z + side(z) * mouth]],
        0.021,
        false,
        8,
      )
      hemp(m, lines, (px, py) => [(px - x + py) * 3.5, 0.5])
    }
  }
}

// Sea-weathered tarred diamond cordage lattice draped between the rail and floating spar.
function weave(start: number, end: number): Draw {
  return (m, x, z) => {
    const point = (i: number, j: number): Point => {
      const u = (i - 6) / 6,
        t = Math.min(1, j / 12),
        skirt = Math.max(0, j - 12)
      return [
        x + u * (0.95 + 0.14 * t),
        meshHeight(u, t) - skirt * 0.13,
        z + side(z) * (depth(t) - skirt * 0.04),
      ]
    }
    const netStart = m.vertexCount
    for (let j = start; j < end; j++)
      for (let i = 0; i < 12; i++) {
        const d = (i + j) % 2
        const a = point(i, j + d),
          b = point(i + 1, j + 1 - d)
        m.rod(j < 4 ? '#4c6e69' : '#2c5556', a, b, 0.0145, 7)
        if (!d && j % 2 === 0 && i > 0) {
          const p = point(i, j)
          m.cyl('#8b7454', p, 0.022, 0.024, 8)
        }
      }
    twine(m, netStart, (px, py, pz) => [(px - x + pz - z) * 3.2, (py + pz - z) * 3.2])

    const ropeStart = m.vertexCount
    if (end === 14) {
      // Weighted lead-and-hemp footrope hanging below the surface, tied to the floating line.
      m.rope(
        '#5d4736',
        Array.from({ length: 7 }, (_, i) => point(i * 2, end)),
        0.025,
        false,
        8,
      )
      for (let i = 2; i < 12; i += 2) {
        const p = point(i, 12)
        m.rod(cordCol, p, [p[0], floatY - 0.017, p[2]], 0.015, 7)
        const foot = point(i, end)
        m.cyl('#3c464f', foot, 0.032, 0.048, 10, 0.032, [0, 0, Math.PI / 2])
      }
    }
    for (const i of [0, 12]) {
      m.rope(
        cordCol,
        Array.from({ length: end - start + 1 }, (_, j) => point(i, start + j)),
        0.02,
        false,
        8,
      )
    }
    hemp(m, ropeStart, (px, py, pz) => [(px - x + py + pz - z) * 4.2, 0.5])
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
    part('RailMesh', 74, [18, 1], weave(0, 4)),
    part('MeshBelly', 85, [18, 2], weave(4, 9)),
    part('MouthMesh', 96, [18, 3], weave(9, 14)),
  ],
}
