import * as T from 'three'
import { lookKey } from '../game/crew'
import type { Look } from '../game/types'
import { survivor } from '../models/characters/survivor'
import { entityScale } from '../render/scale'

// An independent idle pose in the same WebGL context. Never move the simulation's actor.
export function characterStage(renderer: T.WebGLRenderer) {
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.01, 10)
  const actors = new Map<string, ReturnType<typeof survivor>>()
  const key = new T.DirectionalLight(0xffeed3, 2.12)
  key.position.set(2, 3, 4)
  const rim = new T.DirectionalLight(0xffdfa6, 2.5)
  rim.position.set(-2, 2, -3)
  scene.add(new T.HemisphereLight(0xfffaf2, 0xffdbbf, 1.65), key, rim)
  camera.position.set(0, 0.9, 3)
  camera.lookAt(0, 0.59, 0)
  const prior = new T.Vector4()
  let previous = '',
    turn = 0,
    last = 0
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  function draw(
    id: number,
    angle: number,
    r: { x: number; y: number; w: number; h: number },
    height: number,
    t: number,
    look?: Look | null,
    waving = false,
  ) {
    const cacheKey = look ? 'look:' + lookKey(look) : 'founder:' + id
    let actor = actors.get(cacheKey)
    if (!actor) {
      // Bound cache size cleanly across many gacha rolls.
      if (actors.size >= 16) {
        for (const [k, old] of actors) {
          if (k !== previous && !k.startsWith('founder:')) {
            old.root.removeFromParent()
            actors.delete(k)
            break
          }
        }
      }
      actor = survivor(id, look)
      actor.root.scale.divideScalar(entityScale)
      actor.assign(0)
      actors.set(cacheKey, actor)
      scene.add(actor.root)
    }
    if (cacheKey !== previous) {
      const old = actors.get(previous)
      if (old) old.root.visible = false
      actor.root.visible = true
      turn = angle
      previous = cacheKey
    }
    const delta = angle - turn
    turn +=
      Math.atan2(Math.sin(delta), Math.cos(delta)) *
      (reduce.matches || t === last ? 1 : 1 - Math.exp(-15 * (t - last)))
    last = t
    actor.animate(reduce.matches ? 0 : t, { yaw: turn, strike: 0, waving })
    actor.root.rotation.y = turn
    const half = Math.max(0.693, (0.35 * r.h) / r.w)
    camera.top = half
    camera.bottom = -half
    camera.right = (half * r.w) / r.h
    camera.left = -camera.right
    camera.updateProjectionMatrix()
    renderer.getViewport(prior)
    const auto = renderer.autoClear
    renderer.autoClear = false
    renderer.setViewport(r.x, height - r.y - r.h, r.w, r.h)
    renderer.clearDepth()
    renderer.render(scene, camera)
    renderer.setViewport(prior)
    renderer.autoClear = auto
  }
  return draw
}
