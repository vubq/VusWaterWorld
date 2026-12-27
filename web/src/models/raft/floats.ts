import * as T from 'three'
import { Model, type Point } from '../../render/geometry'
import { driftwood, hemp, endGrain } from '../construction/timber'
import type { Cell } from './floor'
import type { Tile } from '../../game/types'

const radius = 0.126
const inset = 0.061
const y = -0.157
const capLen = 0.032
export const floatReach = inset + radius

// Seamless straight 18-sided smooth-shaded driftwood log shaft along local X [-0.5, +0.5].
// Continuous radial normals and waterline colour gradient eliminate faceted prism bands.
function logTemplate() {
  const m = new Model()
  const sides = 18
  const x0 = -0.5,
    x1 = 0.5
  const topCol = new T.Color('#8e6a4e'),
    midCol = new T.Color('#5e4638'),
    wetCol = new T.Color('#343d3e'),
    tmp = new T.Color()

  function ringColor(sinA: number) {
    if (sinA >= 0) tmp.copy(midCol).lerp(topCol, Math.pow(sinA, 0.78))
    else tmp.copy(midCol).lerp(wetCol, Math.pow(-sinA, 0.72))
    return '#' + tmp.getHexString()
  }

  function smoothQuad(
    color: string,
    a: Point,
    b: Point,
    c: Point,
    d: Point,
    na: Point,
    nb: Point,
    nc: Point,
    nd: Point,
  ) {
    m.tri(color, a, b, c, na, nb, nc)
    m.tri(color, a, c, d, na, nc, nd)
  }

  for (let k = 0; k < sides; k++) {
    const a0 = (k / sides) * Math.PI * 2
    const a1 = ((k + 1) / sides) * Math.PI * 2
    const s0 = Math.sin(a0),
      c0 = Math.cos(a0)
    const s1 = Math.sin(a1),
      c1 = Math.cos(a1)
    const n0: Point = [0, s0, c0]
    const n1: Point = [0, s1, c1]
    const color = ringColor(Math.sin((a0 + a1) / 2))
    const p0a: Point = [x0, s0 * radius, c0 * radius]
    const p0b: Point = [x0, s1 * radius, c1 * radius]
    const p1a: Point = [x1, s0 * radius, c0 * radius]
    const p1b: Point = [x1, s1 * radius, c1 * radius]
    const start = m.vertexCount
    // The grain turns under the center binding so adjacent instances meet at identical UVs.
    const a: Point = [0, p0a[1], p0a[2]],
      b: Point = [0, p0b[1], p0b[2]]
    smoothQuad(color, p0b, p0a, a, b, n1, n0, n0, n1)
    smoothQuad(color, b, a, p1a, p1b, n1, n0, n0, n1)
    driftwood(m, start, (x, py, z) => [
      0.08 + 1.65 * Math.abs(x),
      0.5 + (0.46 * Math.atan2(py, z)) / Math.PI,
    ])
  }
  return m.mesh()
}

// Un-scaled axe-beveled cap with furrowed bark shoulder and organic split end-grain rings.
function capTemplate() {
  const m = new Model()
  const sides = 18
  const bevel = m.vertexCount
  const cyl = new T.CylinderGeometry(0.106, radius, capLen, sides, 1, true)
  m.add(cyl, '#5c4438', [capLen / 2, 0, 0], [1, 1, 1], [0, 0, -Math.PI / 2])
  cyl.dispose()
  driftwood(m, bevel, (x, py, pz) => [x / capLen, 0.5 + Math.atan2(py, pz) / (Math.PI * 2)])
  m.shade(bevel, (_x, py) => (py < -0.02 ? 0.72 : 1))

  const first = m.vertexCount
  const disc = new T.CircleGeometry(0.106, sides)
  m.add(disc, '#be966a', [capLen, 0, 0], [1, 1, 1], [0, Math.PI / 2, 0])
  disc.dispose()
  endGrain(m, first, (_x, py, pz) => [py / 0.106, pz / 0.106])
  m.shade(first, (_x, py) => 0.76 + 0.24 * ((py + 0.106) / 0.212))
  return m.mesh()
}

// Single centered 3-strand rope wrap with upper & lower diagonal anchor cords tying the float to the deck.
// Entire geometry remains strictly below y = 0 (max.y <= -0.012) and fits every concave-trimmed edge.
function edgeLashingTemplate() {
  const m = new Model()
  const sides = 18
  const cz = 0.5 + inset
  function band(a: number, b: number, r0: number, r1: number, color: string) {
    const g = new T.CylinderGeometry(r1, r0, b - a, sides, 1, true)
    m.add(g, color, [(a + b) / 2, y, cz], [1, 1, 1], [0, 0, -Math.PI / 2])
    g.dispose()
  }
  for (const [x, color] of [
    [-0.026, '#d2b68a'],
    [0, '#bba074'],
    [0.026, '#a98d63'],
  ] as const) {
    const first = m.vertexCount
    band(x - 0.011, x - 0.006, radius, 0.136, color)
    band(x - 0.006, x + 0.006, 0.136, 0.136, color)
    band(x + 0.006, x + 0.011, 0.136, radius, color)
    hemp(m, first, (px, py, pz) => [
      0.5 + (0.92 * Math.atan2(py - y, pz - cz)) / (Math.PI * 2),
      0.5 + (px - x) / 0.022,
    ])
    m.shade(first, (_px, py) => (py < y - 0.02 ? 0.68 : 1))
  }
  for (const s of [-1, 1]) {
    const diag = m.vertexCount
    // Upper diagonal anchor cords tucking from the float wrap beneath the deck rim.
    m.rod(
      s < 0 ? '#a6875f' : '#b4976d',
      [s * 0.024, -0.046, cz - 0.045],
      [s * 0.06, -0.028, 0.415],
      0.0155,
      8,
    )
    // Lower diagonal brace cords pulling inward to the runner underside.
    m.rod(
      s < 0 ? '#937552' : '#7b5842',
      [s * 0.024, -0.165, cz - 0.105],
      [s * 0.06, -0.135, 0.41],
      0.0155,
      8,
    )
    hemp(m, diag, (_px, py, pz) => [(py + pz) * 5.5, 0.5])
  }
  return m.mesh()
}

let logShared: ReturnType<typeof logTemplate> | undefined
let capShared: ReturnType<typeof capTemplate> | undefined
let edgeLashShared: ReturnType<typeof edgeLashingTemplate> | undefined

function occupiedCheck(tiles: Tile[]) {
  const extensions = new Set(tiles.filter(([kind]) => kind === 0).map(([, x, z]) => x + ',' + z))
  return (x: number, z: number) => Math.max(Math.abs(x), Math.abs(z)) <= 2 || extensions.has(x + ',' + z)
}

// A GLB may own the adjacent floor. Count it as occupied even when it
// doesn't belong to the built-in instanced deck.
export function floats(cells: Cell[], tiles: Tile[]) {
  const solid = occupiedCheck(tiles)
  const logs: T.Matrix4[] = []
  for (const [x, z] of cells) {
    for (const side of [-1, 1]) {
      for (const alongX of [true, false]) {
        const nx = alongX ? 0 : side,
          nz = alongX ? side : 0
        if (solid(x + nx, z + nz)) continue
        function end(sign: number) {
          const tx = x + (alongX ? sign : 0),
            tz = z + (alongX ? 0 : sign)
          const diagonal = solid(tx + nx, tz + nz)
          if (!alongX && diagonal) return 0.5 - inset
          if (solid(tx, tz) || diagonal) return 0.5
          return alongX ? 0.5 + floatReach - capLen : 0.5 + inset
        }
        const left = end(-1),
          right = end(1)
        const center = (right - left) / 2
        const matrix = new T.Matrix4().makeScale(left + right, 1, 1)
        if (!alongX) matrix.premultiply(new T.Matrix4().makeRotationY(-Math.PI / 2))
        logs.push(
          matrix.setPosition(
            x + nx * (0.5 + inset) + (alongX ? center : 0),
            y,
            z + nz * (0.5 + inset) + (alongX ? 0 : center),
          ),
        )
      }
    }
  }
  logShared ??= logTemplate()
  const mesh = new T.InstancedMesh(logShared.geometry, logShared.material, logs.length)
  mesh.name = 'raft/floats'
  mesh.castShadow = mesh.receiveShadow = true
  logs.forEach((matrix, index) => mesh.setMatrixAt(index, matrix))
  return mesh
}

// Un-scaled axe-cut tree-ring caps placed only at true exposed ends of X-axis float runs.
export function floatCaps(cells: Cell[], tiles: Tile[]) {
  const solid = occupiedCheck(tiles)
  const caps: T.Matrix4[] = []
  for (const [x, z] of cells) {
    for (const side of [-1, 1]) {
      if (solid(x, z + side)) continue
      for (const sign of [-1, 1]) {
        const tx = x + sign
        if (solid(tx, z) || solid(tx, z + side)) continue
        const matrix = new T.Matrix4()
          .makeRotationY(sign > 0 ? 0 : Math.PI)
          .setPosition(x + sign * (0.5 + floatReach - capLen), y, z + side * (0.5 + inset))
        caps.push(matrix)
      }
    }
  }
  capShared ??= capTemplate()
  const mesh = new T.InstancedMesh(capShared.geometry, capShared.material, caps.length)
  mesh.name = 'raft/floatCaps'
  mesh.castShadow = mesh.receiveShadow = true
  caps.forEach((matrix, index) => mesh.setMatrixAt(index, matrix))
  return mesh
}

const edgeDirs: [number, number, number][] = [
  [0, 1, 0], // +Z
  [1, 0, Math.PI / 2], // +X
  [0, -1, Math.PI], // -Z
  [-1, 0, -Math.PI / 2], // -X
]

// Single un-scaled InstancedMesh of centered rope wraps + diagonal anchors for every exposed edge.
export function lashings(cells: Cell[], tiles: Tile[]) {
  const solid = occupiedCheck(tiles)
  const edges: [number, number, number][] = []
  for (const [x, z] of cells) {
    for (const [dx, dz, yaw] of edgeDirs) {
      if (!solid(x + dx, z + dz)) edges.push([x, z, yaw])
    }
  }
  edgeLashShared ??= edgeLashingTemplate()
  const mesh = new T.InstancedMesh(edgeLashShared.geometry, edgeLashShared.material, edges.length)
  mesh.name = 'raft/lashings'
  const matrix = new T.Matrix4()
  edges.forEach(([x, z, yaw], i) => {
    mesh.setMatrixAt(i, matrix.makeRotationY(yaw).setPosition(x, 0, z))
  })
  mesh.castShadow = mesh.receiveShadow = true
  return mesh
}
