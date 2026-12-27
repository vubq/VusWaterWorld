import { weatheredTimber } from './weathering'
import type { Tile } from '../../game/types'
import * as T from 'three'
import { deckTemplates, finish, plankMatrix, rows, tieMatrix } from './plankTile'

export type Cell = [number, number]
let shared: ReturnType<typeof deckTemplates> | undefined

// Three instanced draws for any layout: frames, textured planks, and staggered hemp lashings.
export function floor(cells: Cell[], tiles: Tile[]) {
  const { frame, board, tie } = (shared ??= deckTemplates())
  const group = new T.Group()
  group.name = 'raft/floor'
  const totalBoards = cells.length * rows.length
  const frames = new T.InstancedMesh(frame.geometry, frame.material, cells.length)
  const surface = weatheredTimber(board.material, tiles)
  const boards = new T.InstancedMesh(board.geometry, surface, totalBoards)
  boards.addEventListener('dispose', () => surface.dispose())
  const ties = new T.InstancedMesh(tie.geometry, surface, totalBoards * 2)
  const matrix = new T.Matrix4()
  const tint = new T.Color()
  cells.forEach(([x, z], i) => {
    frames.setMatrixAt(i, matrix.makeTranslation(x, 0, z))
    for (const row of rows) {
      const index = i * rows.length + row
      const f = finish(x, z, row)
      boards.setMatrixAt(index, plankMatrix(x, z, row, f))
      boards.setColorAt(index, tint.set(f.color))
      ties.setMatrixAt(index * 2, tieMatrix(x, z, row, 0, f))
      ties.setMatrixAt(index * 2 + 1, tieMatrix(x, z, row, 1, f))
    }
  })
  frames.castShadow = boards.castShadow = ties.castShadow = true
  frames.receiveShadow = boards.receiveShadow = ties.receiveShadow = true
  group.add(frames, boards, ties)
  return group
}
