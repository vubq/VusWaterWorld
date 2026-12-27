import * as T from 'three'

import { workSites } from './sites'
import { footprint } from '../game/catalog'
import type { Tile, Site } from '../game/types'
import { availableCells } from '../game/placement'
import { deckModels } from '../models/buildings/registry'
import { depotHalf, footprintCenter } from '../models/raft/starter'
import { bindings } from '../models/library/bindings'
import { buildingIds } from '../models/library/catalog'
import { needsModel, prepareModels } from '../models/library'

export function construction(deck: T.Group, refresh: () => void, fit: (extent: number) => void) {
  const additions = new T.Group(),
    markers = new T.Group(),
    pickables = new T.Group()
  deck.add(additions, markers, pickables)
  const grid = new T.BoxGeometry(0.86, 0.046, 0.86)
  const highlight = new T.MeshBasicMaterial({ color: 0x8affbe, transparent: true, opacity: 0.66 })
  const depotPickGeo = new T.BoxGeometry(depotHalf[0] * 2, 1.18, depotHalf[1] * 2)
  const stationPickGeo = new T.BoxGeometry(1.47, 1, 0.62)
  const pickMat = new T.MeshBasicMaterial({ visible: false })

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
    const [fw, fd] = footprint(kind)
    for (const [x, z] of availableCells(tiles, kind, pending)) {
      const [cx, cz] = footprintCenter(x, z, fw, fd)
      const mesh = new T.Mesh(grid, highlight)
      mesh.position.set(cx, 0.045, cz)
      mesh.userData = { x, z }
      markers.add(mesh)
    }
    deck.updateMatrixWorld(true)
  }
  function rebuild() {
    batch?.dispose()
    batch = deckModels(tiles)
    additions.add(batch.root)
    pickables.clear()
    for (const [kind, x, z] of tiles) {
      if (kind < 4) continue
      const [fw, fd] = footprint(kind)
      const [cx, cz] = footprintCenter(x, z, fw, fd)
      const hit = new T.Mesh(kind === 4 ? depotPickGeo : stationPickGeo, pickMat)
      hit.position.set(cx, kind === 4 ? 0.59 : kind === 5 || kind === 9 ? 0.26 : 0.41, cz)
      if (kind !== 4) hit.scale.set(fw / 2, hit.position.y * 2, 1)
      if (kind === 10) {
        hit.position.z += Math.sign(z) * 0.43
        hit.position.y = 0.12
        hit.scale.set(1.1, 0.55, 2.55)
      }
      hit.userData = { kind, x, z }
      pickables.add(hit)
    }
    deck.updateMatrixWorld(true)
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
    pickables,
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
