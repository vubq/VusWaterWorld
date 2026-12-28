import { weatheredTimber } from './weathering'
import type { Tile } from '../../game/types'
import * as T from 'three'
import { deckTemplates, overviewTemplates, finish, plankMatrix, rows, tieMatrix } from './plankTile'

export type Cell = [number, number]
let shared: ReturnType<typeof deckTemplates> | undefined

let distant: ReturnType<typeof overviewTemplates> | undefined
// Keep small rafts in three draws. Large decks use batches with independent
// frustum bounds, but share the same hull mask, texture and material.

export function floor(cells: Cell[], tiles: Tile[]) {
  const { frame, board, tie } = (shared ??= deckTemplates())
  const group = new T.Group()
  group.name = 'raft/floor'
  const first = cells[0]
  const surface = weatheredTimber(board.material, tiles)
  if (cells.length <= 144) {
    group.add(...batch(cells))
    return group
  }
  const parts = new Map<string, Cell[]>()
  for (const tile of cells) {
    const id = tile.map((a) => Math.floor((a + 4) / 8)).join(',')
    let cellsInPart = parts.get(id)
    if (!cellsInPart) parts.set(id, (cellsInPart = []))
    cellsInPart.push(tile)
  }
  const low = (distant ??= overviewTemplates())
  const chunks = Array.from(parts.values(), batch)
  for (const chunk of chunks) {
    group.add(...chunk)
    // The deck receives shadows. Ropes under one pixel need no shadow pass.
    for (const piece of chunk) piece.castShadow = false
  }
  let close = true
  group.userData.detail = (pixels: number) => {
    const next = close ? pixels >= 90 : pixels > 98
    if (next === close) return
    close = next
    for (const [frames, boards, ties] of chunks) {
      frames.geometry = close ? frame.geometry : low.frame
      boards.geometry = close ? board.geometry : low.board
      ties.geometry = close ? tie.geometry : low.tie
    }
  }
  return group

  function batch(cells: Cell[]) {
    const totalBoards = cells.length * rows.length
    const frames = new T.InstancedMesh(frame.geometry, frame.material, cells.length)
    const boards = new T.InstancedMesh(board.geometry, surface, totalBoards)
    if (cells[0] === first) boards.addEventListener('dispose', () => surface.dispose())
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
    return [frames, boards, ties] as const
  }
}
