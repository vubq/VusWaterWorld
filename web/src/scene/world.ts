import * as T from 'three'

import { ocean } from '../terrain/ocean/surface'
import { shimmer } from '../vfx/shimmer'
import { createRenderer, renderLoop } from '../render/loop'
import { createViewport } from '../render/viewport'
import { lighting } from '../render/lighting'
import { contactShadows } from '../render/contactShadows'
import { createPicker, type Pick } from '../input/picking'
import { bindGestures } from '../input/gestures'
import { minuteOfDay } from '../game/time'
import type { Game } from '../game/types'
import { createRaft } from './raft'
import { createWildlife } from './wildlife'
import { createDrifts } from './drift'
import { construction } from './construction'
export function createWorld(
  canvas: HTMLCanvasElement,
  onPick: (hit: Pick) => void,
  onTurn: (angle: number) => void,
) {
  const renderer = createRenderer(canvas)
  const scene = new T.Scene()
  const daylight = lighting(scene)
  const sea = ocean(),
    glints = shimmer()
  const raft = createRaft(scene)
  scene.add(sea, glints)
  const wildlife = createWildlife(scene)
  const drift = createDrifts(scene)
  let invalidate = () => {}
  const view = createViewport(renderer, onTurn, () => invalidate())
  const building = construction(
    raft.deck,
    () => {
      renderer.shadowMap.needsUpdate = true
      invalidate()
    },
    view.fit,
  )
  const shadows = contactShadows(scene)
  const pick = createPicker(view, building, raft.people, drift.targets)
  bindGestures(canvas, view, pick, onPick)
  const loop = renderLoop(renderer, view, (t) => {
    sea.material.uniforms.time.value = glints.material.uniforms.time.value = t
    sea.position.y = Math.sin(t * 1.43) * 0.021

    raft.animate(t, sea.material.uniforms.day.value, shadows.patch)
    wildlife(t)
    drift.animate(t, view.h > view.w, building, shadows.patch)
    shadows.flush()
    renderer.render(scene, view.camera)
  })
  invalidate = loop.invalidate
  function sync(next: Game) {
    building.sync(next.buildings)
    if (raft.sync(next.people)) renderer.shadowMap.needsUpdate = true
    sea.material.uniforms.day.value = glints.material.uniforms.day.value = daylight(minuteOfDay(next))
    sea.material.uniforms.zone.value = next.zone
    drift.targets.forEach((obj, i) => (obj.visible = next.drift[i] <= next.ticks))
    loop.start()
  }
  return {
    sync,
    rotate: view.rotate,
    preview: building.preview,
    changeZoom: view.changeZoom,
    reset: view.reset,
    pause: loop.pause,
  }
}
