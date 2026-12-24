import * as T from 'three'

import { ocean } from '../terrain/ocean/surface'
import { reflection } from '../terrain/ocean/reflection'
import { createRenderer, renderLoop } from '../render/loop'
import { createViewport } from '../render/viewport'
import { lighting } from '../render/lighting'
import { contactShadows } from '../render/contactShadows'
import { createPicker, type Pick } from '../input/picking'
import { bindGestures } from '../input/gestures'
import { minuteOfDay } from '../game/time'
import type { Game, Action } from '../game/types'
import { createRaft } from './raft'
import { createWildlife } from './wildlife'
import { createDrifts } from './drift'
import { construction } from './construction'
import { refraction } from '../terrain/ocean/refraction'
import { rain } from '../terrain/ocean/rain'
import { spray } from '../vfx/spray'
import { selection } from './selection'
import { weather } from './weather'
export function createWorld(
  canvas: HTMLCanvasElement,
  onPick: (hit: Pick, x: number, y: number) => void,
  onTurn: (angle: number) => void,
  onRain: (wet: boolean) => void,
) {
  const renderer = createRenderer(canvas)
  const scene = new T.Scene()
  const light = lighting(scene)
  const climate = weather()
  let minute = 480
  const raft = createRaft(scene)
  const drift = createDrifts(scene)
  const sea = ocean(drift.targets)
  scene.add(sea.mesh)
  const shower = rain(scene, sea)
  const splashes = spray(scene)
  let invalidate = () => {}
  const view = createViewport(renderer, onTurn, () => invalidate())
  const underwater = refraction(renderer, view.camera)
  const wildlife = createWildlife(underwater.scene)
  sea.uniforms.submerged.value = underwater.texture
  sea.uniforms.submergedDepth.value = underwater.depth
  const mirror = reflection(renderer, scene, view.camera)
  sea.uniforms.mirror.value = mirror.texture
  const building = construction(
    raft.deck,
    () => {
      renderer.shadowMap.needsUpdate = true
      invalidate()
    },
    view.fit,
  )
  const shadows = contactShadows(raft.deck)
  const pick = createPicker(view, building, raft.people, drift.targets)
  const hover = selection(raft.deck, raft.people, () => loop.invalidate())
  bindGestures(canvas, view, pick, hover, onPick)
  let wet = false
  const loop = renderLoop(renderer, view, (t) => {
    const sky = climate.advance(t)
    sea.uniforms.day.value = light.daylight(minute, sky.cloud)
    sea.advance(t, sky.gain, sky.cloud, sky.windX, sky.windZ)
    const pose = raft.animate(t, sea.uniforms.day.value, shadows.patch, sea.phases, sky)
    sea.uniforms.bobber.value.set(raft.bobber.x, raft.bobber.z)
    wildlife(t)
    drift.animate(t, view.h > view.w, building, sea.phases, sky.gain)
    sea.updateWakes(pose)
    if (wet !== sky.rain > 0.08) {
      wet = !wet
      onRain(wet)
    }
    shower(sky.rain, 2 * view.camera.right, view.w)
    splashes.animate(t, sea.uniforms.day.value)
    raft.deck.updateMatrixWorld()
    const bake = renderer.shadowMap.needsUpdate
    if (!bake) light.trackDeck(raft.deck, false)
    underwater.draw()
    mirror.draw(t)
    shadows.flush()
    renderer.render(scene, view.camera)
    if (bake) light.trackDeck(raft.deck, true)
  })
  invalidate = () => {
    loop.invalidate()
    mirror.invalidate()
  }
  function sync(next: Game, action?: Action) {
    const reset = !action || action.type === 'restart' || action.type === 'travel'
    if (reset) {
      sea.reset()
      splashes.clear()
    }
    if (action?.type === 'collect') {
      const { x, y, z } = drift.targets[action.slot].position
      sea.splash(x, z, 1)
      splashes.burst(x, y, z, sea.uniforms.time.value, 1)
    }
    if (action?.type === 'build' && action.kind === 0) {
      sea.splash(action.x, action.z, 1.34)
      splashes.burst(action.x, 0, action.z, sea.uniforms.time.value, 1.44)
    }
    climate.sync(next.ticks, next.zone, reset)
    const oldFloors = building.floors
    building.sync(next.buildings)
    if (oldFloors !== building.floors) {
      sea.updateHull(building.floors)
      raft.layout(building.floors)
    }
    if (raft.sync(next.people)) renderer.shadowMap.needsUpdate = true
    minute = minuteOfDay(next)
    sea.uniforms.zone.value = next.zone
    drift.targets.forEach((obj, i) => (obj.visible = next.drift[i] <= next.ticks))
    mirror.invalidate()
    loop.start()
  }
  return {
    sync,
    rotate: view.rotate,
    preview: (kind: number) => {
      hover()
      building.preview(kind)
    },
    changeZoom: view.changeZoom,
    reset: view.reset,
    pause: loop.pause,
  }
}
