import * as T from 'three'
import { deckTemplates, finish, markMatrix, plankMatrix, rows, tieMatrix } from './plankTile'

export type Cell = [number, number]
let shared: ReturnType<typeof deckTemplates> | undefined

// Four instanced draws for any layout: frames, salvaged planks, grain marks, and staggered hemp lashings.
export function floor(cells: Cell[]) {
  const { frame, board, mark, tie } = (shared ??= deckTemplates())
  const group = new T.Group()
  group.name = 'raft/floor'
  const totalBoards = cells.length * rows.length
  const frames = new T.InstancedMesh(frame.geometry, frame.material, cells.length)
  const boards = new T.InstancedMesh(board.geometry, board.material, totalBoards)
  const marks = new T.InstancedMesh(mark.geometry, mark.material, totalBoards)
  const ties = new T.InstancedMesh(tie.geometry, tie.material, totalBoards * 2)
  const matrix = new T.Matrix4()
  const tint = new T.Color()
  cells.forEach(([x, z], i) => {
    frames.setMatrixAt(i, matrix.makeTranslation(x, 0, z))
    for (const row of rows) {
      const index = i * rows.length + row
      const f = finish(x, z, row)
      boards.setMatrixAt(index, plankMatrix(x, z, row, f))
      boards.setColorAt(index, tint.set(f.color))
      marks.setMatrixAt(index, markMatrix(x, z, row, f))
      ties.setMatrixAt(index * 2, tieMatrix(x, z, row, 0, f))
      ties.setMatrixAt(index * 2 + 1, tieMatrix(x, z, row, 1, f))
    }
  })
  frames.castShadow = boards.castShadow = ties.castShadow = true
  frames.receiveShadow = boards.receiveShadow = marks.receiveShadow = ties.receiveShadow = true
  group.add(frames, boards, marks, ties)
  return group
}
