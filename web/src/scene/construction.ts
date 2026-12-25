import * as T from 'three'

import { workSites } from './sites'
import type { Tile, Site } from '../game/types'
import { availableCells } from '../game/placement'
import { deckModels } from '../models/buildings/registry'
import { bindings } from '../models/library/bindings'
import { buildingIds } from '../models/library/catalog'
import { needsModel, prepareModels } from '../models/library'

export function construction(deck: T.Group, refresh: () => void, fit: (extent: number) => void) {
  const additions = new T.Group(),
    markers = new T.Group()
  deck.add(additions, markers)
  const grid = new T.BoxGeometry(0.88, 0.046, 0.88)
  const highlight = new T.MeshBasicMaterial({ color: 0x8affbe, transparent: true, opacity: 0.66 })

  const sites = workSites(deck)
  let pending: Site[] = []
  let tiles: Tile[] = [],
    floors: Tile[] = []
  let layout = '',
    mode = -1,
    extent = 0
  let batch: ReturnType<typeof deckModels> | undefined
  function prepareParts(kind: number) {
    const id = buildingIds[kind]
    if (bindings[id]?.parts && needsModel(id))
      void prepareModels([id]).then(() => {
        if (sites.sync(pending)) refresh()
      })
  }
  function preview(kind: number) {
    mode = kind
    markers.clear()
    refresh()
    if (kind < 0) return
    prepareParts(kind)
    for (const [x, z] of availableCells(tiles, kind, pending)) {
      const mesh = new T.Mesh(grid, highlight)
      mesh.position.set(x, 0.045, z)
      markers.add(mesh)
    }
    deck.updateMatrixWorld(true)
  }
  function rebuild() {
    batch?.dispose()
    batch = deckModels(tiles)
    additions.add(batch.root)
    refresh()
  }
  function sync(next: Tile[], planned: Site[], time?: number) {
    pending = planned
    if (sites.sync(planned, time)) {
      for (const { kind } of planned) prepareParts(kind)
      if (mode >= 0) preview(mode)
    }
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
    sites,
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
