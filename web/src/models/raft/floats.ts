import * as T from 'three'
import { Model, type Point } from '../../render/geometry'
import type { Cell } from './floor'
import type { Tile } from '../../game/types'

const radius = 0.126
const inset = 0.061
const y = -0.157
export const floatReach = inset + radius

// Clean smooth 10-sided faceted floating log along local X matching the 87dcdc3 silhouette,
// with elevated warm amber-terracotta facet shading and crisp concentric tree-ring end-caps.
// Binding bands live in their own un-scaled mesh so log scaling never distorts them.
function logTemplate() {
  const m = new Model()
  const sides = 10
  const x0 = -0.476,
    x1 = 0.476

  function quad(color: string, a: Point, b: Point, c: Point, d: Point) {
    m.tri(color, a, b, c)
    m.tri(color, a, c, d)
  }

  for (let k = 0; k < sides; k++) {
    const a0 = (k / sides) * Math.PI * 2
    const a1 = ((k + 1) / sides) * Math.PI * 2
    const midY = Math.sin((a0 + a1) / 2)
    const color = midY > 0.35 ? '#cb7a40' : midY > -0.3 ? '#bc6c35' : '#9c5527'
    const p0a: Point = [x0, Math.sin(a0) * radius, Math.cos(a0) * radius]
    const p0b: Point = [x0, Math.sin(a1) * radius, Math.cos(a1) * radius]
    const p1a: Point = [x1, Math.sin(a0) * radius, Math.cos(a0) * radius]
    const p1b: Point = [x1, Math.sin(a1) * radius, Math.cos(a1) * radius]
    // Outward winding along +X with angle sweeping +Z -> +Y -> -Z -> -Y.
    quad(color, p0b, p0a, p1a, p1b)
  }

  function sleeve(a: number, b: number, r0: number, r1: number, color: string) {
    m.add(
      new T.CylinderGeometry(r1, r0, b - a, sides, 1, true),
      color,
      [(a + b) / 2, 0, 0],
      [1, 1, 1],
      [0, 0, -Math.PI / 2],
    )
  }

  for (const s of [-1, 1]) {
    if (s < 0) sleeve(-0.5, x0, 0.11, radius, '#9c5328')
    else sleeve(x1, 0.5, radius, 0.11, '#9c5328')
    // Five-ring concentric tree-ring end-cap.
    for (const [r, offset, color] of [
      [0.11, 0, '#f2b365'],
      [0.082, 0.001, '#c47238'],
      [0.066, 0.002, '#e8a356'],
      [0.044, 0.003, '#bc6c35'],
      [0.022, 0.004, '#8a4a24'],
    ] as const) {
      m.add(
        new T.CircleGeometry(r, sides),
        color,
        [s * (0.5 + offset), 0, 0],
        [1, 1, 1],
        [0, (s * Math.PI) / 2, 0],
      )
    }
  }
  return m.mesh()
}

// Sleek un-scaled double-cord binding bands wrapping only the floating log shaft (max.y < 0).
// Positioned at x = ±0.275 so both sit cleanly on even the shortest concave-trimmed edge (0.327).
function edgeLashingTemplate() {
  const m = new Model()
  const sides = 10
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
  for (const x of [-0.275, 0.275]) {
    // Tapered warm-brown seat sleeve hugging the log cleanly.
    band(x - 0.041, x - 0.037, radius, 0.131, '#8c4b25')
    band(x - 0.037, x + 0.037, 0.131, 0.131, '#8c4b25')
    band(x + 0.037, x + 0.041, 0.131, radius, '#8c4b25')
    // Double beveled golden-hemp cords spaced neatly at ±0.017.
    for (const [dx, color] of [
      [-0.017, '#f4c778'],
      [0.017, '#e0a856'],
    ] as const) {
      const c = x + dx
      band(c - 0.011, c - 0.007, 0.131, 0.1365, color)
      band(c - 0.007, c + 0.007, 0.1365, 0.1365, color)
      band(c + 0.007, c + 0.011, 0.1365, 0.131, color)
    }
  }
  return m.mesh()
}

let logShared: ReturnType<typeof logTemplate> | undefined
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
        // X logs cap exposed corners. The perpendicular log stops against
        // the cap, or is trimmed back at an inside corner. Straight runs join flush (0.5).
        function end(sign: number) {
          const tx = x + (alongX ? sign : 0),
            tz = z + (alongX ? 0 : sign)
          const diagonal = solid(tx + nx, tz + nz)
          if (!alongX && diagonal) return 0.5 - floatReach + 0.014
          if (solid(tx, tz) || diagonal) return 0.5
          return alongX ? 0.5 + floatReach : 0.5 + inset - radius + 0.018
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

const edgeDirs: [number, number, number][] = [
  [0, 1, 0], // +Z
  [1, 0, Math.PI / 2], // +X
  [0, -1, Math.PI], // -Z
  [-1, 0, -Math.PI / 2], // -X
]

// Single un-scaled InstancedMesh of double-cord binding bands for every exposed built-in edge.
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
