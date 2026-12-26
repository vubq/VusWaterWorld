import * as T from 'three'
import { Model, type Point } from '../../render/geometry'
import { wood, hemp, endGrain } from '../construction/timber'
import type { Cell } from './floor'
import type { Tile } from '../../game/types'

const radius = 0.126
const inset = 0.061
const y = -0.157
const capLen = 0.032
export const floatReach = inset + radius

// Seamless straight 16-sided floating log shaft along local X [-0.5, +0.5].
// Axe-cut caps live in their own un-scaled mesh so straight runs have zero sausage seams.
function logTemplate() {
  const m = new Model()
  const sides = 16
  const x0 = -0.5,
    x1 = 0.5

  function quad(color: string, a: Point, b: Point, c: Point, d: Point) {
    m.tri(color, a, b, c)
    m.tri(color, a, c, d)
  }

  for (let k = 0; k < sides; k++) {
    const a0 = (k / sides) * Math.PI * 2
    const a1 = ((k + 1) / sides) * Math.PI * 2
    const midY = Math.sin((a0 + a1) / 2)
    const color = midY > 0.35 ? '#a7613d' : midY > -0.3 ? '#804636' : '#46404a'
    const p0a: Point = [x0, Math.sin(a0) * radius, Math.cos(a0) * radius]
    const p0b: Point = [x0, Math.sin(a1) * radius, Math.cos(a1) * radius]
    const p1a: Point = [x1, Math.sin(a0) * radius, Math.cos(a0) * radius]
    const p1b: Point = [x1, Math.sin(a1) * radius, Math.cos(a1) * radius]
    // Outward winding along +X with angle sweeping +Z -> +Y -> -Z -> -Y.
    const start = m.vertexCount
    // The grain turns under the binding, so adjacent instances meet at identical UVs.
    const a: Point = [0, p0a[1], p0a[2]],
      b: Point = [0, p0b[1], p0b[2]]
    quad(color, p0b, p0a, a, b)
    quad(color, b, a, p1a, p1b)
    wood(m, start, 3, (x, _y, z) => [0.12 + 1.48 * Math.abs(x), 0.5 + (0.44 * z) / radius])
  }
  return m.mesh()
}

// Un-scaled axe-beveled cap with split end grain extending from x = 0 toward +X.
function capTemplate() {
  const m = new Model()
  const sides = 16
  m.add(
    new T.CylinderGeometry(0.109, radius, capLen, sides, 1, true),
    '#693b34',
    [capLen / 2, 0, 0],
    [1, 1, 1],
    [0, 0, -Math.PI / 2],
  )
  const first = m.vertexCount
  m.add(new T.CircleGeometry(0.109, sides), '#efb875', [capLen, 0, 0], [1, 1, 1], [0, Math.PI / 2, 0])
  endGrain(m, first, (_x, y, z) => [y / 0.109, z / 0.109])
  return m.mesh()
}

// Single centered 3-strand rope wrap with upper & lower diagonal anchor cords tying the float to the deck.
// Entire geometry remains strictly below y = 0 (max.y <= -0.012) and fits every concave-trimmed edge.
function edgeLashingTemplate() {
  const m = new Model()
  const sides = 16
  const cz = 0.5 + inset
  function band(a: number, b: number, r0: number, r1: number, color: string) {
    m.add(
      new T.CylinderGeometry(r1, r0, b - a, sides, 1, true),
      color,
      [(a + b) / 2, y, cz],
      [1, 1, 1],
      [0, 0, -Math.PI / 2],
    )
  }
  for (const [x, color] of [
    [-0.027, '#fff3cd'],
    [0, '#ffe9bc'],
    [0.027, '#f4ddb0'],
  ] as const) {
    const first = m.vertexCount
    band(x - 0.011, x - 0.006, radius, 0.136, color)
    band(x - 0.006, x + 0.006, 0.136, 0.136, color)
    band(x + 0.006, x + 0.011, 0.136, radius, color)
    hemp(m, first, (px, py, pz) => [
      0.5 + (0.92 * Math.atan2(py - y, pz - cz)) / (Math.PI * 2),
      0.5 + (px - x) / 0.022,
    ])
  }
  for (const s of [-1, 1]) {
    // Upper diagonal anchor cords tucking from the float wrap beneath the deck rim.
    m.rod(
      s < 0 ? '#d6ba8f' : '#f4ddb0',
      [s * 0.024, -0.046, cz - 0.045],
      [s * 0.06, -0.028, 0.415],
      0.0155,
      6,
    )
    // Lower diagonal brace cords pulling inward to the runner underside.
    m.rod(
      s < 0 ? '#f4ddb0' : '#865d46',
      [s * 0.024, -0.165, cz - 0.105],
      [s * 0.06, -0.135, 0.41],
      0.0155,
      6,
    )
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
        // Straight runs meet seamlessly at 0.5. Exposed X ends stop at floatReach - capLen for the cap.
        // Perpendicular Z logs tuck cleanly into the center axis of X caps or trim back at inside corners.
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
