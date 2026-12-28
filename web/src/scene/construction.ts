import * as T from 'three'
import type { Patch } from '../render/contactShadows'

import { rackStage } from '../models/buildings/rack'
import { netFloatX, netTip } from '../models/buildings/scoop'
import { followWaves } from './netMotion'
import { workSites } from './sites'
import { footprint, hasCell } from '../game/catalog'
import type { Tile, Site, Cell } from '../game/types'
import { availableCells, EDIT } from '../game/placement'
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
  const moveHint = highlight.clone()
  moveHint.depthTest = false
  moveHint.depthWrite = false
  moveHint.opacity = 0.45
  const depotPickGeo = new T.BoxGeometry(depotHalf[0] * 2, 1.18, depotHalf[1] * 2)
  const stationPickGeo = new T.BoxGeometry(1.47, 1, 0.62)
  const pickMat = new T.MeshBasicMaterial({ visible: false })

  // Up to 8 floating buoy wake markers (4 completed perimeter nets × 2 buoys) for ocean foam.
  const floatWakes = Array.from({ length: 8 }, () => {
    const g = new T.Group()
    g.visible = false
    const child = new T.Object3D()
    child.userData = { washX: 0.26, washZ: 0.19 }
    g.add(child)
    return g
  })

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
        if (sites.sync(pending, undefined, orient)) refresh()
      })
  }
  let orient: Cell[] = [],
    racks: Cell[] = [],
    upright = false,
    moving: Tile | undefined
  // Keep the same raycast targets per cell, but submit all green markers
  // as one draw call. instanceId addresses the original command coordinates.
  function finishMarkers() {
    if (markers.children.length > 20) {
      const targets = markers.children.slice()
      const batch = new T.InstancedMesh(grid, (targets[0] as T.Mesh).material, targets.length)
      targets.forEach((m, i) => {
        m.updateMatrix()
        batch.setMatrixAt(i, m.matrix)
      })
      batch.renderOrder = targets[0].renderOrder
      batch.userData.cells = targets.map((m) => m.userData)
      markers.clear()
      markers.add(batch)
    }
    deck.updateMatrixWorld(true)
  }
  function preview(kind: number, turned = false, skip?: Tile) {
    upright = turned
    moving = skip
    mode = kind
    for (const old of markers.children) if (old instanceof T.InstancedMesh) old.dispose()
    markers.clear()
    refresh()
    if (kind < 0) return
    if (kind === EDIT) {
      for (const [k, x, z] of tiles) {
        const turned = hasCell(orient, x, z)
        const [cx, cz] = footprintCenter(x, z, ...footprint(k, turned))
        const mesh = new T.Mesh(grid, highlight)
        mesh.position.set(cx, k === 11 ? 1.08 : k === 4 ? 1.18 : k === 0 ? 0.045 : 0.54, cz)
        mesh.userData = { kind: k, x, z, edit: true, turned }
        markers.add(mesh)
      }
      finishMarkers()
      return
    }
    prepareParts(kind)
    // A net is picked by the middle of the two anchors. Even at a corner
    // the adjoining pair has a distinct centre and carries its own heading.
    for (const direction of kind === 10 ? [false, true] : [turned]) {
      const [fw, fd] = footprint(kind, direction)
      for (const [x, z] of availableCells(tiles, kind, pending, orient, direction, skip)) {
        const [cx, cz] = footprintCenter(x, z, fw, fd)
        const mesh = new T.Mesh(grid, skip ? moveHint : highlight)
        if (skip) mesh.renderOrder = 4
        if (kind === 10) mesh.scale.set(direction ? 0.64 : 0.93, 1, direction ? 0.93 : 0.64)
        mesh.position.set(cx, 0.045, cz)
        mesh.userData = { x, z, turned: direction }
        markers.add(mesh)
      }
    }
    finishMarkers()
  }

  // Cache anisotropic deck contact shadow footprints for all completed deck facilities.
  const contacts: [x: number, z: number, sx: number, sz: number, yaw: number][] = []
  function contact(patch: Patch) {
    for (const [x, z, sx, sz, yaw] of contacts) patch(x, 0.005, z, sx, sz, yaw)
  }

  let detail: ((pixels: number) => void) | undefined
  function rebuild() {
    contacts.length = 0
    for (const w of floatWakes) w.visible = false
    let wakeIdx = 0
    batch?.dispose()
    batch = deckModels(tiles, orient, racks, pending)
    detail = batch.root.getObjectByName('raft/floor')?.userData.detail
    additions.add(batch.root)
    pickables.clear()
    for (const [kind, x, z] of tiles) {
      if (kind < 4) continue
      const turned = hasCell(orient, x, z)
      const [fw, fd] = footprint(kind, turned)
      const [cx, cz] = footprintCenter(x, z, fw, fd)
      const activeOnDeck = !pending.some(
        ({ change }) =>
          change && change.mode !== 'upgrade' && change.from[0] === x && change.from[1] === z,
      )
      if (activeOnDeck) {
        if (kind === 11) {
          contacts.push([cx, cz, 1.78, 1.68, turned ? -Math.PI / 2 : 0])
        } else if (kind === 4) {
          contacts.push([cx, cz, 1.82, 1.68, 0])
        } else if (kind === 5 || kind === 6 || kind === 9) {
          contacts.push([cx, cz, 1.56, 0.84, turned ? -Math.PI / 2 : 0])
        } else if (kind === 7 || kind === 8) {
          contacts.push([cx, cz, 0.78, 0.8, 0])
        } else if (kind === 10) {
          const out = (turned ? Math.sign(x) : Math.sign(z)) || 1
          for (const s of [-1, 1]) {
            if (wakeIdx >= floatWakes.length) break
            const marker = floatWakes[wakeIdx++]
            marker.visible = true
            if (turned) {
              marker.position.set(cx + out * netTip, 0, cz + s * netFloatX)
              marker.rotation.y = -Math.PI / 2
            } else {
              marker.position.set(cx + s * netFloatX, 0, cz + out * netTip)
              marker.rotation.y = 0
            }
          }
        }
      }
      const hit = new T.Mesh(kind === 4 ? depotPickGeo : stationPickGeo, pickMat)
      hit.position.set(cx, kind === 4 ? 0.59 : kind === 5 || kind === 9 ? 0.26 : 0.41, cz)
      if (kind !== 4) hit.scale.set(Math.max(fw, fd) / 2, hit.position.y * 2, 1)
      if (kind === 11) {
        hit.scale.set(0.87, 1, 1.91)
        hit.position.y = 0.5
      }
      if (turned) hit.rotation.y = -Math.PI / 2
      if (kind === 10) {
        if (turned) hit.position.x += Math.sign(x) * 1.03
        else hit.position.z += Math.sign(z) * 1.03
        hit.position.y = 0.03
        hit.scale.set(1.25, 0.82, 3.12)
      }
      hit.userData = { kind, x, z, turned }
      pickables.add(hit)
    }
    deck.updateMatrixWorld(true)
    refresh()
  }
  function sync(
    next: Tile[],
    planned: Site[],
    angles: Cell[] = [],
    upgrades: Cell[] = [],
    time?: number,
  ) {
    orient = angles
    racks = upgrades
    pending = planned
    if (sites.sync(planned, time, orient)) {
      for (const { kind } of planned) prepareParts(kind)
      if (mode >= 0) preview(mode, upright, moving)
    }
    const key = JSON.stringify([
      next,
      orient,
      racks,
      planned.filter((s) => s.change).map((s) => [s.change?.from, s.change?.mode, rackStage(s)]),
    ])
    if (layout === key) return
    layout = key
    tiles = next
    floors = next.filter(([kind]) => kind === 0)
    extent = next.reduce((r, [, x, z]) => Math.max(r, Math.hypot(x, z) + 0.76), 0)
    rebuild()
    preview(mode, upright, moving)
    fit(extent)
    const ids = next.map(([k]) => buildingIds[k]).filter(needsModel)
    if (ids.length)
      void prepareModels(ids).then(() => {
        if (layout === key) rebuild()
      })
  }
  function animateNets(
    phases: Float32Array,
    gain: number,
    cargo: (x: number, z: number) => T.Group | undefined,
  ) {
    if (!batch) return
    deck.updateMatrix()
    for (const net of batch.root.children) {
      if (net.name !== 'buildings/scoop') continue
      const { x, z } = net.position
      followWaves(deck, net, x, z, phases, gain, net.rotation.y ? cargo(x, z - 0.5) : cargo(x - 0.5, z))
    }
    for (const site of sites.root.children) {
      for (const part of site.children) {
        if (part.name !== 'buildings/scoop') continue
        followWaves(
          deck,
          part,
          site.position.x + (site.rotation.y ? -part.position.z : part.position.x),
          site.position.z + (site.rotation.y ? part.position.x : part.position.z),
          phases,
          gain,
        )
      }
    }
  }
  return {
    contact,
    floatWakes,
    animateNets,
    detail: (pixels: number) => detail?.(pixels),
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
