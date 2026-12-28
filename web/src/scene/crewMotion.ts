import * as T from 'three'
import { avoidObstacles, clearLanding, route } from './builder'
import { doorway } from '../game/housing'
import { board } from './boarding'
import { footprint, hasCell } from '../game/catalog'
import type { Game, Person } from '../game/types'
import type { ConstructionMotion } from '../models/characters/motion'
import { buildSeconds } from '../models/characters/animation/build'
import { strideLength } from '../models/characters/animation/walk'
import { floatOnWaves } from '../terrain/ocean/waves'
import type { ActionMotion } from '../models/characters/animation/actions'

// A preferred profession or generic cargo alone never implies a salvage trip.
function salvageTrip(p: Person, g: Game) {
  return (p.target != null && !!g.objects[p.target]) || (p.returning && !p.net_haul && p.packages > 0)
}

export function crewMotion(id: number, root: T.Object3D) {
  let person: Person,
    tick = -1,
    last = 0,
    elapsed = 0,
    duration = 1,
    path: T.CurvePath<T.Vector3> | undefined,
    distance = 0,
    yaw = 0.7,
    water = 0,
    clock = 0
  let entry: ReturnType<typeof doorway>
  let site = false,
    low = false,
    working = false
  const from = new T.Vector3(),
    to = new T.Vector3(),
    previous = new T.Vector3(),
    surface = new T.Vector3(),
    tilt = { x: 0, z: 0 }
  const action: ActionMotion = {
    time: 0,
    progress: 1,
    crossing: 0,
    salvaging: false,
    hauling: false,
    unload: false,
    items: [],
    catchAt: null,
  }

  function sync(g: Game, reset: boolean) {
    const next = g.people[id]
    const priorDoor = reset ? undefined : entry
    entry = doorway(g, next)
    const transition = !!priorDoor !== !!entry
    if (!next.health || reset || transition) root.visible = !!next.health && !(reset && entry)
    const order = g.production?.find((o) => o.worker === id)
    const net = g.scoops?.find((n) => n.worker === id)
    const siteJob = g.sites.find((s) => s.worker === id)
    const origin = siteJob?.change && !siteJob.change.delivered ? siteJob.change.from : null
    const work =
      (siteJob && origin ? { kind: siteJob.kind, x: origin[0], z: origin[1] } : siteJob) ??
      (net ? { ...net, kind: 10 } : undefined) ??
      (order ? { kind: order.recipe.station, x: order.x, z: order.z } : undefined)
    const prevStation = action.station
    action.station = next.working ? (net ? 10 : order?.recipe.station) : undefined
    const hauling =
      !!siteJob?.change?.carrying ||
      next.haul != null ||
      !!g.production?.some((o) => o.delivery === id) ||
      (next.returning && (next.net_haul || !next.packages) && next.cargo.some(Boolean))
    site = !!work
    working = site && next.working
    low = work?.kind === 0
    // Orders can cancel a task without advancing the simulation (also on pause).
    // Update intent without restarting an in-flight crossing or replaying a catch.
    if (!reset && !transition && g.ticks === tick) {
      const changed =
        prevStation !== action.station ||
        hauling !== action.hauling ||
        next.target !== person.target ||
        next.returning !== person.returning ||
        next.haul !== person.haul ||
        next.packages !== person.packages
      if (changed) {
        action.salvaging = salvageTrip(next, g)
        action.hauling = hauling
        action.catchAt = null
        action.unload = false
        person = next
      }
      return changed
    }
    const old = reset ? undefined : person
    person = next
    action.crossing = old ? Number(person.swimming) - Number(old.swimming) : 0
    action.unload =
      (!!old?.packages || (!!old?.cargo.some(Boolean) && old.returning)) &&
      !next.packages &&
      !next.cargo.some(Boolean)
    action.catchAt = null
    action.splashed = false
    const added =
      old && next.packages > old.packages ? next.cargo.findIndex((n, k) => n > old.cargo[k]) : -1
    const caughtSlot = added >= 0 ? (old?.target ?? null) : null
    action.salvaging = salvageTrip(next, g) || caughtSlot != null
    action.hauling = hauling
    const load = next.cargo
    if (!old || (added < 0 && next.packages !== old.packages) || !next.packages) action.items = []
    // Retain the stacking order across strokes. A restored trip only has counts.
    if (added >= 0 && action.items.length < 3) action.items.push(added)
    if (action.items.length === 0)
      for (let k = 0; k < load.length; k++) {
        for (let j = 0; j < load[k] && action.items.length < 3; j++) action.items.push(k)
      }
    // Temporary hand prop for a packed frame. Never touch the person's cargo.
    if (siteJob?.change?.carrying) {
      const goods =
        siteJob.change.mode === 'move'
          ? siteJob.kind === 10
            ? [1, 18]
            : [0, 1]
          : siteJob.change.refund.flatMap((v, i) => (v ? [i] : []))
      action.items = goods.slice(0, 3)
    }
    const [x, z] = person.swimming ? person.water.map((v) => v / 100) : person.pos
    const dest = new T.Vector3(x, 0, z)
    let wx = x,
      wz = z
    if (!person.swimming && !entry) {
      const other = g.people.filter(
        (p) => p.health > 0 && !p.swimming && p.pos[0] === x && p.pos[1] === z,
      )
      if (other.length > 1) {
        const j = other.indexOf(person)
        dest.x += (j - (other.length - 1) / 2) * 0.28
        dest.z += j % 2 ? 0.125 : -0.125
      }
      if (work) {
        const [fw, fd] = footprint(
          work.kind,
          siteJob && !origin ? siteJob.turned : hasCell(g.turned, work.x, work.z),
        )
        wx = T.MathUtils.clamp(x, work.x, work.x + fw - 1)
        wz = T.MathUtils.clamp(z, work.z, work.z + fd - 1)
        if (working) dest.lerp(new T.Vector3(wx, 0, wz), low ? 0.22 : order || net ? 0.38 : 0.28)
      }
    }
    from.copy(root.position).setY(0)
    // Only cross the obstacle boundary through the open end of the tent.
    if (priorDoor && !entry && old) {
      from.set(priorDoor.x, 0, priorDoor.z).lerp(new T.Vector3(old.pos[0], 0, old.pos[1]), 0.42)
      root.position.copy(from)
    }
    const points =
      person.swimming || action.crossing
        ? [from, dest]
        : avoidObstacles([from, dest], g, { x: wx, z: wz })
    if (entry) {
      const threshold = new T.Vector3(entry.x, 0, entry.z)
      if (priorDoor) {
        points.splice(0, points.length, from, threshold)
      } else {
        points.push(threshold)
      }
    }
    to.copy(points[points.length - 1])
    if (action.crossing) {
      if (action.crossing > 0 && Math.hypot(from.x - next.pos[0], from.z - next.pos[1]) > 0.45)
        from.set(next.pos[0], 0, next.pos[1])
      clearLanding(action.crossing > 0 ? from : to, g)
      const sea = action.crossing > 0 ? to : from
      const land = action.crossing > 0 ? from : to
      action.endCrossing = Math.abs(sea.x - Math.round(land.x)) > Math.abs(sea.z - Math.round(land.z))
      const side = Math.sign(action.endCrossing ? sea.x : sea.z) * action.crossing
      yaw = action.endCrossing ? (side * Math.PI) / 2 : side > 0 ? 0 : Math.PI
    } else if (caughtSlot != null) {
      const f = g.objects[caughtSlot]
      action.catchAt = new T.Vector3(f.x / 100, 0, f.z / 100)
      action.catchYaw = caughtSlot * 1.422
      yaw = Math.atan2(action.catchAt.x - x, action.catchAt.z - z)
    } else if (action.unload) {
      let best = Infinity
      for (const [kind, x0, z0] of g.buildings)
        if (kind === 4) {
          const dx = x0 + 0.5 - x,
            dz = z0 + 0.5 - z
          if (dx * dx + dz * dz < best) {
            best = dx * dx + dz * dz
            yaw = Math.atan2(dx, dz)
          }
        }
    } else if (work && working) yaw = Math.atan2(wx - to.x, wz - to.z)
    else if (next.target != null && from.distanceTo(to) < 0.05) {
      const f = g.objects[next.target]
      yaw = Math.atan2(f.x / 100 - x, f.z / 100 - z)
    }
    duration = Math.max(1, Math.min(3, g.ticks - tick))
    tick = g.ticks
    elapsed = 0
    path = undefined
    if (
      reset ||
      (entry && priorDoor && !root.visible) ||
      (!action.crossing && from.distanceTo(to) > 3.5)
    ) {
      root.position.copy(to)
      water = Number(person.swimming)
      elapsed = duration
    } else if (!action.crossing && from.distanceTo(to) > 0.005) {
      if (points.length > 1) path = route(points)
      else root.position.copy(to)
    }
    return !!path || reset || action.salvaging || action.unload || !!action.crossing
  }
  function animate(t: number, speed: number, phases: Float32Array, gain: number) {
    const dt = Math.min(0.12, Math.max(0, t - last)) * speed
    last = t
    clock += dt
    action.time = clock
    // Leave room for the clock's 200 ms poll. Integrate the rate so pressing
    // pause or changing speed never rewinds an ongoing jump or net stroke.
    elapsed += dt / (speed === 3 ? 0.6 : speed === 2 ? 0.8 : 0.96)
    const a = Math.min(1, elapsed / duration)
    action.progress = a
    let walking = false
    root.position.y = 0
    if (action.crossing) {
      water =
        action.crossing > 0
          ? board(root.position, from, to, a, true, action.endCrossing)
          : board(root.position, to, from, a, false, action.endCrossing)
    } else {
      water = Number(person.swimming)
      if (path) {
        previous.copy(root.position).setY(0)
        path.getPoint(a, root.position)
        const d = root.position.distanceTo(previous)
        if (d > 0.00001) {
          if (!action.catchAt && !action.unload)
            yaw = Math.atan2(root.position.x - previous.x, root.position.z - previous.z)
          distance += d
          walking = true
        }
        if (a >= 1) path = undefined
      }
      if (action.catchAt && !water) {
        const lean = 0.26 * Math.sin(Math.PI * a)
        root.position.x = to.x + Math.sin(yaw) * lean
        root.position.z = to.z + Math.cos(yaw) * lean
      }
    }
    if (entry && !path) root.visible = false
    const splash =
      !!root.userData.wet !== water > 0.55 || (action.catchAt && a >= 0.5 && !action.splashed)
    if (action.catchAt && a >= 0.5) action.splashed = true
    root.userData.wet = water > 0.55
    if (water > 0) {
      floatOnWaves(root.position.x, root.position.z, phases, surface, tilt, gain)
      const deck = root.parent!
      root.position.y +=
        water *
        (surface.y -
          deck.position.y +
          deck.rotation.x * root.position.z -
          deck.rotation.z * root.position.x -
          0.74 * root.scale.y)
    }
    if (action.catchAt) {
      const f = action.catchAt
      floatOnWaves(f.x, f.z, phases, surface, tilt, gain)
      action.contact ??= new T.Vector3()
      action.contact.copy(surface)
    }
    const motion: ConstructionMotion = {
      yaw,
      strike: 0,
      stride: walking && water < 0.3 ? distance / (strideLength * root.scale.y) : undefined,
      working: working && !action.station,
      workCycle: (clock / buildSeconds + id * 0.2) % 1,
      low: low ? 1 : 0,
    }
    return {
      motion,
      water,
      action,
      splash: splash ? (action.contact && action.catchAt ? action.contact : root.position) : null,
      moving: walking || water > 0 || working || action.salvaging || action.unload || !!action.crossing,
      job: site || working ? 5 : person.resting ? 4 : 0,
    }
  }
  return { sync, animate }
}
