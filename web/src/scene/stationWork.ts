import { footprint } from '../game/catalog'
import * as T from 'three'
import type { Game } from '../game/types'
import { siteKey } from '../game/sites'
import { driftModel } from '../models/props/drift'
import { stationSteam } from '../vfx/stationSteam'

// Display real goods already unloaded at the station. Never consume or mint items here.
export function stationWork(deck: T.Group) {
  const steam = stationSteam(deck)
  const hot: T.Vector3[] = []
  const active = new Map<number, { stamp: string; group: T.Group }>()
  function sync(g: Game) {
    hot.length = 0
    const live = new Set<number>()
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
        group.position.set(o.x + (footprint(r.station)[0] - 1) / 2, 0, o.z)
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
      )
        hot.push(view.group.position)
    }
    for (const [k, v] of active)
      if (!live.has(k)) {
        v.group.removeFromParent()
        active.delete(k)
      }
  }
  return { sync, animate: (t: number, speed: number) => steam(t, speed, hot) }
}
