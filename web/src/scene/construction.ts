import * as T from 'three'

import type { Tile } from '../game/types'
import { availableCells } from '../game/placement'
import { extensions } from '../models/buildings/registry'
import { buildingIds } from '../models/library/catalog'
import { needsModel, prepareModels } from '../models/library'

export function construction(deck: T.Group, refresh: () => void, fit: (extent: number) => void) {
  const additions = new T.Group(),
    markers = new T.Group()
  deck.add(additions, markers)
  const grid = new T.BoxGeometry(0.88, 0.046, 0.88)
  const highlight = new T.MeshBasicMaterial({ color: 0x8affbe, transparent: true, opacity: 0.66 })

  let tiles: Tile[] = [],
    floors: Tile[] = []
  let layout = '',
    mode = -1,
    extent = 0
  let batch: ReturnType<typeof extensions> | undefined
  function preview(kind: number) {
    mode = kind
    markers.clear()
    refresh()
    if (kind < 0) return
    for (const [x, z] of availableCells(tiles, kind)) {
      const mesh = new T.Mesh(grid, highlight)
      mesh.position.set(x, 0.045, z)
      markers.add(mesh)
    }
  }
  function rebuild() {
    batch?.dispose()
    batch = tiles.length ? extensions(tiles) : undefined
    if (batch) additions.add(batch.root)
    refresh()
  }
  function sync(next: Tile[]) {
    const key = JSON.stringify(next)
    if (layout === key) return
    layout = key
    tiles = next
    floors = next.filter(([kind]) => kind === 0)
    extent = next.reduce((r, [, x, z]) => Math.max(r, Math.hypot(x, z) + 0.76), 0)
    rebuild()
    preview(mode)
    fit(extent)
    const ids = next.map(([k]) => buildingIds[k]).filter(needsModel)
    if (ids.length)
      void prepareModels(ids).then(() => {
        if (layout === key) rebuild()
      })
  }
  return {
    preview,
    sync,
    markers,
    get mode() {
      return mode
    },
    get floors() {
      return floors
    },
    get extent() {
      return extent
    },
  }
}
