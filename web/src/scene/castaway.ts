import * as T from 'three'
import { lookKey } from '../game/crew'
import type { Castaway, Game } from '../game/types'
import { survivor } from '../models/characters/survivor'
import { castawayCraftModel } from '../models/encounters/castawayCraft'
import { entityScale } from '../render/scale'
import type { Viewport } from '../render/viewport'
import { floatOnWaves } from '../terrain/ocean/waves'

export interface CastawayProjection {
  id: number
  x: number
  y: number
  inView: boolean
}

export function createCastaway(
  scene: T.Scene,
  underwater: T.Scene,
  clock: T.IUniform<number>,
  grain: T.IUniform<T.Texture>,
) {
  const target = new T.Group()
  target.rotation.order = 'XZY'
  target.visible = false
  scene.add(target)

  const underwaterTarget = new T.Group()
  underwaterTarget.rotation.order = 'XZY'
  underwaterTarget.visible = false
  underwater.add(underwaterTarget)

  let activeId = -1
  let activeKey = ''
  let dismissed = false
  let craft: T.Group | undefined
  let actor: ReturnType<typeof survivor> | undefined
  let swayTarget: T.Object3D | undefined
  let ticks = 0
  let previousFrame = -Infinity
  const motion = { x: 0, z: 0, dx: 0, dz: 0, at: 0, px: 0, pz: 0 }
  const tilt = { x: 0, z: 0 }
  const screen = new T.Vector3()

  function clear() {
    target.clear()
    target.visible = false
    target.userData.castawayId = undefined
    target.userData.dismissed = false
    underwaterTarget.clear()
    underwaterTarget.visible = false
    activeId = -1
    activeKey = ''
    dismissed = false
    craft = undefined
    actor = undefined
    swayTarget = undefined
  }

  function build(c: Castaway) {
    clear()
    const built = castawayCraftModel(c.kind, clock, grain)
    craft = built.above
    target.add(craft)
    if (built.below) {
      underwaterTarget.add(built.below)
      underwaterTarget.visible = true
    }
    actor = survivor(99, c.look)
    actor.root.position.set(
      craft.userData.standX ?? 0,
      craft.userData.standY ?? 0.12,
      craft.userData.standZ ?? 0,
    )
    actor.root.traverse((node) => {
      node.castShadow = false
      node.layers.enable(1)
    })
    actor.assign(0)
    craft.add(actor.root)
    swayTarget = craft.getObjectByName('sway-flag') ?? undefined
    activeId = c.id
    activeKey = c.kind + ':' + lookKey(c.look)
    target.visible = true
    target.userData.castawayId = c.id
    target.userData.dismissed = c.dismissed
  }

  function sync(g: Game, reset: boolean) {
    const steps = Math.max(1, g.ticks - ticks)
    ticks = g.ticks
    if (reset) previousFrame = -Infinity
    const c = g.castaway
    if (!c) {
      if (activeId !== -1) clear()
      return
    }
    const key = c.kind + ':' + lookKey(c.look)
    const same = !reset && activeId === c.id && activeKey === key
    if (!same) build(c)
    dismissed = c.dismissed
    target.userData.dismissed = dismissed

    const x = c.x / 100
    const z = c.z / 100
    if (same && motion.at === ticks + 1 && motion.x === x && motion.z === z) return
    const follow = Number.isFinite(previousFrame) && same
    motion.at = ticks + 1
    if (!follow) {
      motion.px = x
      motion.pz = z
    }
    motion.dx = follow ? (x - motion.x) / steps : (c.dismissed ? c.speed * 2 : c.speed) / 100
    motion.dz = follow ? (z - motion.z) / steps : 0
    motion.x = x
    motion.z = z
  }

  function animate(t: number, phases: Float32Array, gain: number, visualTick: number) {
    if (!target.visible || !craft) {
      previousFrame = visualTick
      return
    }
    const dt = visualTick - previousFrame
    if (dt > 0 && Number.isFinite(dt)) {
      const remain = motion.at - previousFrame
      const cx = motion.x - motion.px - motion.dx * remain
      const cz = motion.z - motion.pz - motion.dz * remain
      const blend = Math.min(1, dt / Math.max(0.6, remain, Math.hypot(cx, cz) / 0.24))
      motion.px += motion.dx * dt + cx * blend
      motion.pz += motion.dz * dt + cz * blend
    }
    previousFrame = visualTick

    floatOnWaves(motion.px, motion.pz, phases, target.position, tilt, gain)
    // Heavy islet / mini-raft tilts gently so it feels weighty on swells.
    target.rotation.x = tilt.x * 0.48
    target.rotation.z = tilt.z * 0.48
    target.rotation.y = ((activeId * 0.87) % 1.2) - 0.6 + 0.045 * Math.sin(t * 0.72 + activeId)

    if (underwaterTarget.visible) {
      underwaterTarget.position.copy(target.position)
      underwaterTarget.rotation.copy(target.rotation)
    }

    if (swayTarget) {
      swayTarget.rotation.y = 0.22 + 0.2 * Math.sin(t * 3.6 + activeId)
    }

    if (actor) {
      // Turn slightly 3/4 toward both the raft and viewer so the wave and face read clearly.
      const toRaftYaw = Math.atan2(-motion.px, -motion.pz) - target.rotation.y
      const glance = motion.pz > 0 ? 0.52 : -0.22
      actor.animate(t, { yaw: toRaftYaw + glance, strike: 0, waving: !dismissed })
    }
  }

  function project(view: Viewport, report: (p: CastawayProjection | null) => void) {
    if (!target.visible || dismissed || activeId < 0 || !craft) {
      report(null)
      return
    }
    target.updateMatrixWorld()
    target.getWorldPosition(screen)
    screen.y += (craft.userData.standY ?? 0.15) + 1.18 * entityScale
    screen.project(view.camera)
    const x = Math.round(((1 + screen.x) * view.w) / 2)
    const y = Math.round(((1 - screen.y) * view.h) / 2)
    const inView =
      screen.z >= -1 && screen.z <= 1 && x >= 24 && x <= view.w - 24 && y >= 24 && y <= view.h - 24
    report({ id: activeId, x, y, inView })
  }

  return { target, sync, animate, project }
}
