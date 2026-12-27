import { footprint, hasCell } from '../game/catalog'
import * as T from 'three'
import type { Game } from '../game/types'
import { siteKey } from '../game/sites'
import { driftModel } from '../models/props/drift'
import { catchPose, flex } from '../models/buildings/scoop'
import { stationSteam } from '../vfx/stationSteam'

// Display real goods already unloaded at the station. Never consume or mint items here.
export function stationWork(deck: T.Group) {
  const steam = stationSteam(deck)
  const hot: T.Vector3[] = []
  const hearths: [number, number][] = []
  const active = new Map<number, { stamp: string; group: T.Group }>()
  function sync(g: Game) {
    hot.length = 0
    hearths.length = 0
    const live = new Set<number>()
    for (const net of g.scoops ?? []) {
      if (!net.items.length) continue
      const k = siteKey(net)
      live.add(k)
      const turned = hasCell(g.turned ?? [], net.x, net.z)
      const stamp = 'net:' + Number(turned) + ':' + net.items.map((c) => c.item).join('.')
      const prior = active.get(k)
      if (prior?.stamp === stamp) continue
      prior?.group.removeFromParent()
      const group = new T.Group()
      group.position.set(net.x + (turned ? 0 : 0.5), 0, net.z + (turned ? 0.5 : 0))
      if (turned) group.rotation.y = -Math.PI / 2
      net.items.forEach(({ item }, i) => {
        const piece = driftModel(item)
        const pose = catchPose(i, turned ? -net.x : net.z)
        piece.scale.setScalar(0.36)
        piece.position.set(pose.x, pose.y, pose.z)
        piece.userData = { rest: pose.y, left: flex(pose.x, pose.z, -1), right: flex(pose.x, pose.z, 1) }
        piece.rotation.set(pose.tilt, 0.45 + i * 1.45, 0)
        group.add(piece)
      })
      deck.add(group)
      active.set(k, { group, stamp })
    }
    for (const o of g.production) {
      if (!o.loaded || o.recipe.station === 7) continue
      const k = siteKey(o)
      live.add(k)
      const r = o.recipe
      const stamp = [r.item, o.tray, ...o.supplied].join('.')
      let view = active.get(k)
      if (view?.stamp !== stamp) {
        view?.group.removeFromParent()
        const group = new T.Group()
        const turned = hasCell(g.turned, o.x, o.z)
        const [w, d] = footprint(r.station, turned)
        group.position.set(o.x + (w - 1) / 2, 0, o.z + (d - 1) / 2)
        if (turned) group.rotation.y = -Math.PI / 2
        if (r.station === 6) {
          for (let j = 0; j < o.tray + o.supplied[7]; j++) {
            const bottle = driftModel(j < o.tray ? 4 : 7)
            bottle.scale.setScalar(0.27)
            bottle.rotation.x = -Math.PI / 2
            bottle.position.set(0.105 + 0.152 * j, 0.215, 0.233)
            group.add(bottle)
          }
        } else {
          const item = driftModel(r.unit ?? (r.input != null && o.supplied[r.input] ? r.input : r.item))
          item.position.set(0.01, r.station === 8 ? 0.45 : 0.501, 0.03)
          item.scale.setScalar(0.48)
          item.rotation.y = 0.28
          group.add(item)
        }
        deck.add(group)
        view = { stamp, group }
        active.set(k, view)
      }
      if (
        (r.station === 6 || r.station === 8) &&
        o.work >= 4 &&
        o.worker !== null &&
        g.people[o.worker].working &&
        !o.paused
      ) {
        hot.push(view.group.position)
        const turned = hasCell(g.turned, o.x, o.z)
        const boilerShift = r.station === 6 ? -0.29 : 0
        hearths.push([
          view.group.position.x + (turned ? 0 : boilerShift),
          view.group.position.z + (turned ? -boilerShift : 0),
        ])
      }
    }
    for (const [k, v] of active)
      if (!live.has(k)) {
        v.group.removeFromParent()
        active.delete(k)
      }
  }
  return {
    sync,
    cargo: (x: number, z: number) => active.get(siteKey({ x, z }))?.group,
    animate: (t: number, speed: number) => steam(t, speed, hot),
    hearthGlow(patch: import('../render/contactShadows').Patch, day: number, t: number) {
      const night = Math.max(0, 1 - day * 1.12)
      if (night <= 0.01 || !hearths.length) return
      const flicker = 0.88 + 0.12 * Math.sin(t * 7.3) * Math.cos(t * 11.7)
      for (const [hx, hz] of hearths) patch(hx, 0.007, hz, 2.35, 2.35, 0, Math.min(1, night * flicker))
    },
  }
}
