import * as T from 'three'
import { plankTile } from './plankTile'

export type Cell = [number, number]
let template: ReturnType<typeof plankTile> | undefined

export function tileTemplate() {
  return (template ??= plankTile())
}
export function grain(x: number, z: number) {
  const seed = Math.sin(17.31 * x + 53.71 * z) * 43758.5453
  return seed - Math.floor(seed)
}

// Two draws for 25–121 cells. Reuse geometry, materials and the grain atlas
// across rebuilds. Only the per-instance buffers belong to the current deck.
export function floor(cells: Cell[]) {
  const template = tileTemplate()
  const group = new T.Group()
  group.name = 'raft/floor'
  const boards = new T.InstancedMesh(template.boards.geometry, template.boards.material, cells.length)
  const nails = new T.InstancedMesh(template.nails.geometry, template.nails.material, cells.length)
  const matrix = new T.Matrix4()
  const tint = new T.Color()
  cells.forEach(([x, z], i) => {
    // Stable across reloads and placement order. Turn end-for-end only so
    // neighbouring boards always run parallel without a strong checkerboard.
    const value = grain(x, z)
    matrix.makeRotationY(value < 0.5 ? 0 : Math.PI).setPosition(x, 0, z)
    boards.setMatrixAt(i, matrix)
    nails.setMatrixAt(i, matrix)
    // Subtle whole-tile drift (±2%); per-plank variation is shifted in timberMaterial().
    const shade = 0.98 + 0.04 * value
    boards.setColorAt(i, tint.setScalar(shade))
  })
  boards.castShadow = boards.receiveShadow = nails.receiveShadow = true
  nails.castShadow = false
  group.add(boards, nails)
  return group
}
