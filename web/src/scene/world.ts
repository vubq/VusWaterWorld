import { stationWork } from './stationWork'
import { characterStage } from './characterStage'
import * as T from 'three'

import { floatReach } from '../models/raft/floats'
import { ocean } from '../terrain/ocean/surface'
import { reflection } from '../terrain/ocean/reflection'
import { createRenderer, renderLoop } from '../render/loop'
import { createViewport } from '../render/viewport'
import { createCanvasUi, type HudFrame } from '../render/canvasUi'
import { lighting } from '../render/lighting'
import { contactShadows } from '../render/contactShadows'
import { entityScale } from '../render/scale'
import { createPicker, type Pick } from '../input/picking'
import { bindGestures } from '../input/gestures'
import { footprint } from '../game/catalog'
import { minuteOfDay } from '../game/time'
import type { Game, Action, Approach, Site } from '../game/types'
import { footprintCenter } from '../models/raft/starter'
import { createRaft } from './raft'
import { createWildlife } from './wildlife'
import { createDrifts } from './drift'
import { createCastaway, type CastawayProjection } from './castaway'
import type { ProjectSite } from './sites'
import { construction } from './construction'
import { refraction } from '../terrain/ocean/refraction'
import { rain } from '../terrain/ocean/rain'
import { woodChips } from '../vfx/woodChips'
import { spray } from '../vfx/spray'
import { selection } from './selection'
import { createVoyage } from './voyage'
import { weather } from './weather'
export function createWorld(
  canvas: HTMLCanvasElement,
  onPick: (hit: Pick | undefined, x: number, y: number) => void,
  onTurn: (angle: number) => void,
  onRain: (wet: boolean) => void,
  project: ProjectSite,
  trackNpc: (locate: (id: number) => { x: number; y: number }) => void,
  speed: () => number,
  hudFrame?: HudFrame,
  projectCastaway?: (p: CastawayProjection | null) => void,
) {
  const renderer = createRenderer(canvas)
  const uiPass = hudFrame ? createCanvasUi(renderer) : undefined
  const scene = new T.Scene()
  const light = lighting(scene)
  const climate = weather()
  let minute = 480
  const raft = createRaft(scene)
  let invalidate = () => {}
  const view = createViewport(renderer, onTurn, () => invalidate())
  const drift = createDrifts(scene, view.camera)
  const building = construction(
    raft.deck,
    () => {
      renderer.shadowMap.needsUpdate = true
      invalidate()
    },
    view.fit,
  )
  const underwater = refraction(renderer, view.camera)
  const castawayTarget = new T.Group()
  const castawayWakeFootprint = new T.Object3D()
  castawayTarget.add(castawayWakeFootprint)
  const sea = ocean(drift.targets, floatReach, [...building.floatWakes, castawayTarget])
  scene.add(sea.mesh)
  const castaway = createCastaway(scene, underwater.scene, sea.uniforms.time, sea.uniforms.detail)
  castawayTarget.visible = false
  const syncCastawayWake = () => {
    castawayTarget.visible = castaway.target.visible
    if (!castawayTarget.visible) return
    castawayTarget.position.copy(castaway.target.position)
    castawayTarget.rotation.copy(castaway.target.rotation)
    const child = castaway.target.children[0]
    if (child) {
      castawayWakeFootprint.userData.washX = child.userData.washX
      castawayWakeFootprint.userData.washZ = child.userData.washZ
    }
  }
  const shower = rain(scene, sea)
  const splashes = spray(scene)
  const stations = stationWork(raft.deck)
  const chips = woodChips(raft.deck)
  function onSplash(x: number, z: number) {
    sea.splash(x, z, 0.64)
    splashes.burst(x, 0, z, sea.uniforms.time.value, 0.51)
  }
  let time = 0
  function impact(site: Site, count: number, resource: number) {
    const { x, z, kind, worker } = site
    if (worker === null) return
    if (kind === 0 && count <= 2) {
      sea.splash(x, z, 0.55)
      splashes.burst(x, -0.13, z, time, 0.54)
    } else if (resource === 0 || kind === 0) {
      const p = raft.people[worker].position
      const [fw, fd] = footprint(kind, site.turned)
      const [cx, cz] = footprintCenter(x, z, fw, fd)
      const y = kind === 0 ? 0.025 : Math.min(0.55, (site.work / site.total) * 0.65) * entityScale
      chips.hit(worker, time, cx + (p.x - cx) * 0.49, y, cz + (p.z - cz) * 0.49)
    }
  }
  const voyage = createVoyage(scene, underwater.scene, sea, view.camera)
  const wildlife = createWildlife(underwater.scene)
  sea.uniforms.submerged.value = underwater.texture
  sea.uniforms.submergedDepth.value = underwater.depth
  const mirror = reflection(renderer, scene, view.camera)
  sea.uniforms.mirror.value = mirror.texture
  const shadows = contactShadows(raft.deck)
  const pick = createPicker(view, building, raft.people, drift.targets, castaway.target)
  const stage = characterStage(renderer)
  let overlay: ReturnType<typeof createCanvasUi> | undefined
  const screen = new T.Vector3()
  function locate(id: number) {
    raft.people[id].getWorldPosition(screen)
    screen.y += entityScale * 1.05
    screen.project(view.camera)
    return { x: Math.round(((1 + screen.x) * view.w) / 2), y: Math.round(((1 - screen.y) * view.h) / 2) }
  }
  const hover = selection(raft.deck, raft.people, () => loop.invalidate())
  bindGestures(canvas, view, pick, hover, (hit, x, y) => {
    view.followPerson(hit?.type === 'person' ? raft.people[hit.person] : undefined)
    onPick(hit, x, y)
  })
  let wet = false
  const loop = renderLoop(renderer, view, (t) => {
    time = t
    const sky = climate.advance(t)
    sea.uniforms.day.value = light.daylight(minute, sky.cloud)
    sea.uniforms.waterCenter.value.copy(view.center)
    voyage.advance(t, speed())
    sea.advance(t, sky.gain, sky.cloud, sky.windX, sky.windZ, voyage.waterTravel)
    const pose = raft.animate(
      t,
      sea.uniforms.day.value,
      shadows.patch,
      sea.phases,
      sky,
      speed(),
      onSplash,
    )
    if (raft.shadowChanged) renderer.shadowMap.needsUpdate = true
    wildlife(t, voyage.distance)
    drift.animate(t, sea.phases, sky.gain, voyage.visualTick)
    castaway.animate(t, sea.phases, sky.gain, voyage.visualTick)
    syncCastawayWake()
    sea.updateWakes(pose)
    if (wet !== sky.rain > 0.08) {
      wet = !wet
      onRain(wet)
    }
    shower(sky.rain, 2 * view.camera.right, view.w)
    building.sites.animate(t, impact)
    building.detail(view.w / (2 * view.camera.right))
    building.animateNets(sea.phases, sky.gain, stations.cargo)
    chips.animate(t)
    stations.animate(t, speed())
    splashes.animate(t, sea.uniforms.day.value)
    raft.deck.updateMatrixWorld()
    building.sites.project(view, project)
    if (projectCastaway) castaway.project(view, projectCastaway)
    const bake = renderer.shadowMap.needsUpdate
    if (!bake) light.trackDeck(raft.deck, false)
    underwater.draw()
    mirror.draw(t)
    building.contact(shadows.patch)
    stations.hearthGlow(shadows.patch, sea.uniforms.day.value, t)
    shadows.flush()
    renderer.render(scene, view.camera)
    if (bake) light.trackDeck(raft.deck, true)
    // Never reflect/refract UI, and leave the world depth/color buffers intact.
    if (uiPass && hudFrame) {
      trackNpc(locate)
      const frame = hudFrame(view.w, view.h)
      uiPass.draw(view.w, view.h, frame.regions)
      const preview = frame.preview
      const rect = preview && frame.regions.find((r) => r.id === 'chart-stage')
      if (preview && rect) {
        const inset = preview.inset
        stage(
          preview.person,
          preview.angle,
          { x: rect.x + inset, y: rect.y + 3, w: rect.w - 2 * inset, h: rect.h * 0.94 },
          view.h,
          t,
          preview.look,
          preview.waving,
        )
      }
      if (frame.overlay) {
        overlay ??= createCanvasUi(renderer)
        overlay.draw(view.w, view.h, frame.overlay)
      }
    }
  })
  invalidate = () => {
    loop.invalidate()
    mirror.invalidate()
  }
  function sync(next: Game, action?: Action, approaches?: Approach[]) {
    const reset = !action || action.type === 'restart'
    if (reset) {
      sea.reset()
      splashes.clear()
      chips.clear()
    }
    if (reset || action?.type === 'tick') drift.sync(next, reset, approaches)
    castaway.sync(next, reset)
    climate.sync(next.ticks, next.zone, reset)
    const oldFloors = building.floors
    building.sync(
      next.buildings,
      next.sites,
      next.turned,
      next.racks,
      action?.type === 'tick' ? time : undefined,
    )
    stations.sync(next)
    if (oldFloors !== building.floors) {
      if (action?.type === 'tick')
        for (const [, x, z] of building.floors.slice(oldFloors.length)) {
          sea.splash(x, z, 1.34)
          splashes.burst(x, 0, z, sea.uniforms.time.value, 1.44)
        }
      light.fit(building.floors.reduce((r, [, x, z]) => Math.max(r, Math.hypot(x, z) + 2), 6))
      sea.updateHull(building.floors)
      raft.layout(building.floors)
    }
    if (raft.sync(next, reset)) renderer.shadowMap.needsUpdate = true
    minute = minuteOfDay(next)
    voyage.sync(next, reset)
    mirror.invalidate()
    loop.start()
  }
  return {
    firstFrame: loop.firstFrame,
    sync,
    locate,
    rotate: view.rotate,
    preview: (kind: number, turned = false, skip?: import('../game/types').Tile) => {
      hover()
      building.preview(kind, turned, skip)
    },
    changeZoom: view.zoomStep,
    reset: view.reset,
    pause: loop.pause,
    invalidateUi: loop.invalidate,
    refreshUiAssets() {
      uiPass?.invalidatePaint()
      overlay?.invalidatePaint()
      loop.invalidate()
    },
  }
}
