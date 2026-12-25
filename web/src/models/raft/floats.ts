import * as T from 'three'
import { Model } from '../../render/geometry'
import type { Cell } from './floor'
import type { Tile } from '../../game/types'

const radius = 0.126
const inset = 0.061
const y = -0.157
export const floatReach = inset + radius

// One faceted log along local X. Warm cut ends, a narrow bevel and two
// low binding bands stay below the walking surface.
function logTemplate() {
  const m = new Model()
  const sides = 10
  function sleeve(a: number, b: number, r0: number, r1: number, color: string) {
    m.add(
      new T.CylinderGeometry(r1, r0, b - a, sides, 1, true),
      color,
      [(a + b) / 2, 0, 0],
      [1, 1, 1],
      [0, 0, -Math.PI / 2],
    )
  }
  sleeve(-0.476, 0.476, radius, radius, '#b96b35')
  for (const s of [-1, 1]) {
    if (s < 0) sleeve(-0.5, -0.476, 0.11, radius, '#904923')
    else sleeve(0.476, 0.5, radius, 0.11, '#904923')
    const at = s * 0.334
    sleeve(at - 0.039, at + 0.039, 0.132, 0.132, '#7c411f')
    for (const d of [-0.017, 0.017]) {
      const c = at + d
      sleeve(c - 0.014, c + 0.014, 0.136, 0.136, '#f1bf70')
    }
    // End grain shares the orientation of the bevel.
    for (const [r, offset, color] of [
      [0.11, 0, '#edaa5e'],
      [0.078, 0.001, '#bb6c35'],
      [0.065, 0.002, '#e49a50'],
      [0.027, 0.003, '#be6e35'],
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
let template: ReturnType<typeof logTemplate> | undefined

// A GLB may own the adjacent floor. Count it as occupied even when it
// doesn't belong to the built-in instanced deck.
export function floats(cells: Cell[], tiles: Tile[]) {
  const extensions = new Set(tiles.filter(([kind]) => kind === 0).map(([, x, z]) => x + ',' + z))
  const solid = (x: number, z: number) =>
    Math.max(Math.abs(x), Math.abs(z)) <= 2 || extensions.has(x + ',' + z)
  const logs: T.Matrix4[] = []
  for (const [x, z] of cells) {
    for (const side of [-1, 1]) {
      for (const alongX of [true, false]) {
        const nx = alongX ? 0 : side,
          nz = alongX ? side : 0
        if (solid(x + nx, z + nz)) continue
        // X logs cap exposed corners. The perpendicular log stops against
        // the cap, or is trimmed back at an inside corner.
        function end(sign: number) {
          const tx = x + (alongX ? sign : 0),
            tz = z + (alongX ? 0 : sign)
          const diagonal = solid(tx + nx, tz + nz)
          if (!alongX && diagonal) return 0.5 - floatReach + 0.014
          if (solid(tx, tz) || diagonal) return 0.493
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
  template ??= logTemplate()
  const mesh = new T.InstancedMesh(template.geometry, template.material, logs.length)
  mesh.name = 'raft/floats'
  mesh.castShadow = mesh.receiveShadow = true
  logs.forEach((matrix, index) => mesh.setMatrixAt(index, matrix))
  return mesh
}
