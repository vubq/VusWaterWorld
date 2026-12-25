import * as T from 'three'
import type { Game, Site } from '../game/types'
import { settleTime } from './sites'
import { shortage } from '../game/sites'

// Follow the server's route over finished tiles. Interpolation is visual only.
export function builder(id: number, home: readonly [number, number, number], root: T.Object3D) {
  const base = new T.Vector3(...home)
  let site: Site | undefined,
    path: T.Vector3[] = [base],
    distance = 0,
    duration = 1,
    blocked = false,
    returning = false
  let workStart = -1
  let last = 0,
    elapsed = 0,
    previousTick = -1
  function sync(game: Game, reset: boolean) {
    const next = game.sites.find((s) => s.worker === id)
    const changed =
      reset || next?.x !== site?.x || next?.z !== site?.z || next?.arrival !== site?.arrival
    if (changed) workStart = -1
    else if (next && site && next.work > site.work) workStart = last
    if (next) {
      if (changed) {
        path = [base, ...next.route.map(([x, z]) => new T.Vector3(x, 0, z))]
        const end = path[path.length - 1]
        end.lerp(new T.Vector3(next.x, 0, next.z), 0.24)
        duration = Math.ceil(next.route.length / 2)
        returning = false
      }
      if (changed || game.ticks !== previousTick) elapsed = duration - (next.arrival - game.ticks)
      blocked = shortage(next, game.stock) >= 0
    } else if (reset || !game.people[id].health) {
      returning = false
      root.position.copy(base)
    } else if (site) {
      returning = true
    }
    previousTick = game.ticks
    site = next
    return changed
  }
  function animate(t: number, speed: number) {
    const dt = (t - last) * speed
    last = t
    if (!site && !returning) return undefined
    if (site) {
      elapsed += dt
      distance = Math.min(1, elapsed / duration) * (path.length - 1)
    } else distance = Math.max(0, distance - 3 * dt)
    const i = Math.min(path.length - 2, Math.floor(distance))
    const a = path[i],
      b = path[i + 1]
    root.position.lerpVectors(a, b, distance - i)
    if (!site && distance === 0) {
      returning = false
      return undefined
    }
    const arrived = distance >= path.length - 1 ? site : undefined
    const dx = arrived ? arrived.x - b.x : (b.x - a.x) * (returning ? -1 : 1)
    const dz = arrived ? arrived.z - b.z : (b.z - a.z) * (returning ? -1 : 1)
    // The hammer lands as the new geometry settles, even at 3× speed.
    const phase = (t - workStart) / settleTime
    const strike =
      arrived && phase <= 1.5
        ? Math.sin((Math.PI * Math.min(1, phase)) / 2) ** 2 * Math.min(1, (1.5 - phase) * 2)
        : arrived && !blocked && arrived.arrival <= previousTick
          ? 0.1 * (1 - Math.cos(t * 8 + id))
          : 0
    if (!arrived) root.position.y = 0.043 * Math.abs(Math.sin(distance * Math.PI * 2))
    return { yaw: Math.atan2(dx, dz), strike }
  }
  return { sync, animate }
}
