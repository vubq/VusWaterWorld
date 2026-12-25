import * as T from 'three'
import { deckTemplates, finish, rows, spacing } from './plankTile'

export type Cell = [number, number]
let shared: ReturnType<typeof deckTemplates> | undefined

// Three draws for any layout. Only instance transforms and colours change.
export function floor(cells: Cell[]) {
  const { frame, board, mark } = (shared ??= deckTemplates())
  const group = new T.Group()
  group.name = 'raft/floor'
  const frames = new T.InstancedMesh(frame.geometry, frame.material, cells.length)
  const boards = new T.InstancedMesh(board.geometry, board.material, cells.length * rows.length)
  const marks = new T.InstancedMesh(mark.geometry, mark.material, boards.count)
  const matrix = new T.Matrix4()
  const tint = new T.Color()
  cells.forEach(([x, z], i) => {
    frames.setMatrixAt(i, matrix.makeTranslation(x, 0, z))
    for (const row of rows) {
      const index = i * rows.length + row + 1
      const a = z + row * spacing
      const f = finish(x, z, row)
      boards.setMatrixAt(index, matrix.makeTranslation(x, 0, a))
      boards.setColorAt(index, tint.set(f.color))
      marks.setMatrixAt(index, matrix.makeScale(f.length, 1, 1).setPosition(x + f.offset, 0, a))
    }
  })
  boards.castShadow = frames.castShadow = true
  frames.receiveShadow = boards.receiveShadow = marks.receiveShadow = true
  group.add(frames, boards, marks)
  return group
}
