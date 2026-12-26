import * as T from 'three'
import { footprint } from '../game/catalog'
import type { Site } from '../game/types'
import { installed, siteKey } from '../game/sites'
import { plans, segment, siteGuides } from '../models/buildings/stages'
import { footprintCenter } from '../models/raft/starter'
import { buildingIds } from '../models/library/catalog'
import { modelSource } from '../models/library'
import { entityScale } from '../render/scale'
import type { Viewport } from '../render/viewport'

export type ProjectSite = (key: number, x: number, y: number) => void
type Placement = { site: Site; start: number; piece: T.Group }
type SiteView = {
  group: T.Group
  count: number
  kind: number
  source: string
  stocked: boolean
  placement?: Placement
}

export const settleTime = 0.22
export function workSites(deck: T.Group) {
  const root = new T.Group()
  deck.add(root)
  const live = new Map<number, SiteView>()
  const vector = new T.Vector3()

  function sync(sites: Site[], time?: number) {
    const keys = new Set<number>()
    let changed = false
    for (const s of sites) {
      const { x, z, kind } = s
      const id = siteKey(s)
      keys.add(id)
      const asset = buildingIds[kind],
        plan = plans[asset]
      const source = modelSource(asset)
      const count = installed(s, plan.parts)
      const stocked = asset === 'buildings/workbench' && s.spent[0] > 0 && count < 2
      const old = live.get(id)
      if (old?.kind === kind && old.count === count && old.source === source && old.stocked === stocked)
        continue
      old?.group.removeFromParent()
      const group = new T.Group()
      const [fw, fd] = footprint(kind)
      const [cx, cz] = footprintCenter(x, z, fw, fd)
      group.position.set(cx, 0, cz)
      group.userData = { id, height: kind === 0 ? plan.height : plan.height * entityScale }
      group.add(siteGuides(kind, stocked))
      const view: SiteView = { group, count, kind, source, stocked }
      // Only newly committed work animates. Loading or re-binding a model
      // reconstructs a resting prefix without replaying the previous strikes.
      if (time !== undefined && old?.kind === kind && old.count < count) {
        if (old.count) group.add(segment(kind, 0, old.count, x, z))
        const piece = segment(kind, old.count, count, x, z)
        group.add(piece)
        view.placement = { site: s, start: time, piece }
      } else if (count) group.add(segment(kind, 0, count, x, z))
      root.add(group)
      live.set(id, view)
      changed = true
    }
    for (const [id, node] of live)
      if (!keys.has(id)) {
        node.group.removeFromParent()
        live.delete(id)
        changed = true
      }
    return changed
  }

  function animate(time: number, impact: (site: Site, count: number, resource: number) => void) {
    for (const view of live.values()) {
      const event = view.placement
      if (!event) continue
      const t = (time - event.start) / settleTime
      const { site, piece } = event
      if (t < 1) {
        piece.position.y = 0.13 * (1 - t * t)
        piece.rotation.z = 0.055 * (1 - t)
        continue
      }
      piece.position.y = piece.rotation.z = 0
      if (view.group.children.length > 2) {
        view.group.remove(...view.group.children.slice(1))
        view.group.add(segment(site.kind, 0, view.count, site.x, site.z))
      }
      view.placement = undefined
      impact(site, view.count, plans[buildingIds[site.kind]].parts[view.count - 1].needs[0])
    }
  }
  function project(view: Viewport, send: ProjectSite) {
    for (const [id, { group }] of live) {
      vector.set(0, group.userData.height, 0).applyMatrix4(group.matrixWorld).project(view.camera)
      send(id, ((1 + vector.x) * view.w) / 2, ((1 - vector.y) * view.h) / 2)
    }
  }
  return { root, sync, project, animate }
}
