import vertexShader from './water.vert.glsl?raw'
import waterShader from './water.frag.glsl?raw'
import foamShader from './foam.glsl?raw'
import optics from './optics.glsl?raw'
import * as T from 'three'
import { spindrift, waterDetail } from './detail'
import { wakeField } from './wake'
import { hullField } from './hull'
import { foamTrails } from './trails'
import { floatOnWaves, waves, wavePhases } from './waves'

// Two inner banks with one contact field per scenery patch.
export const bankSlots = 10
export function ocean(drifts: T.Object3D[], overhang: number, extraFloats: T.Object3D[] = []) {
  const sources = [...drifts, ...extraFloats]
  const phases = new Float32Array(waves.length)
  let hull = hullField()
  let wake = wakeField(hull.texture.image.width, hull.span)
  let trails = foamTrails()
  const wakes = sources.map(() => new T.Vector2())
  const washAxes = sources.map(() => new T.Vector4())
  const washRadii = new Float32Array(sources.length)
  const impacts = Array.from({ length: 4 }, () => new T.Vector4(0, 0, -10, 0))
  let nextImpact = 0
  const uniforms = {
    waterCenter: { value: new T.Vector2() },
    time: { value: 0 },
    day: { value: 1 },
    front: { value: 0 },
    passage: { value: 0 },
    waterPassage: { value: 0 },
    headway: { value: 0 },
    banks: { value: Array.from({ length: bankSlots * 2 }, () => new T.Vector3()) },
    fromOptics: { value: new T.Vector3() },
    toOptics: { value: new T.Vector3() },
    fromShallow: { value: new T.Vector3() },
    fromDeep: { value: new T.Vector3() },
    toShallow: { value: new T.Vector3() },
    toDeep: { value: new T.Vector3() },
    gain: { value: 1 },
    cloud: { value: 0 },
    wind: { value: new T.Vector2() },
    deckPlane: { value: new T.Vector3() },
    waveX: { value: waves.map((w) => w.x) },
    waveZ: { value: waves.map((w) => w.z) },
    amplitude: { value: waves.map((w) => w.amplitude) },
    offset: { value: waves.map((w) => w.offset) },
    phases: { value: phases },
    wakes: { value: wakes },
    washAxes: { value: washAxes },
    impacts: { value: impacts },
    detail: { value: waterDetail() },
    spindrift: { value: spindrift() },
    wakeMap: { value: wake.texture },
    wakeSpan: { value: wake.extent },
    hull: { value: hull.texture },
    hullSpan: { value: hull.span },
    overhang: { value: overhang },
    trails: { value: trails.texture },
    trailSpan: { value: trails.span },
    mirror: { value: null as T.Texture | null },
    submerged: { value: null as T.Texture | null },
    submergedDepth: { value: null as T.Texture | null },
  }
  // Stretch the skirt gradually so the transition stays outside the play area.
  const surface = new T.PlaneGeometry(24, 24, 160, 160).rotateX(-Math.PI / 2)
  const pos = surface.getAttribute('position')
  const spread = (x: number) => {
    const edge = Math.abs(x)
    return x + Math.sign(x) * (Math.max(0, edge - 9) ** 3 * 2 + Math.max(0, edge - 11.5) ** 2 * 4000)
  }
  for (let i = 0; i < pos.count; i++) pos.setXYZ(i, spread(pos.getX(i)), 0, spread(pos.getZ(i)))
  const mesh = new T.Mesh(
    surface,
    new T.ShaderMaterial({
      uniforms,
      vertexShader,
      fragmentShader: waterShader
        .replace('#include <ocean_foam>', foamShader)
        .replace('#include <ocean_optics>', optics),
      defines: {
        BANK_COUNT: uniforms.banks.value.length,
        WAKE_COUNT: sources.length,
        IMPACT_COUNT: impacts.length,
      },
    }),
  )
  function advance(t: number, gain: number, cloud: number, x: number, z: number, travel = 0) {
    wavePhases(t, phases, travel)
    uniforms.time.value = t
    uniforms.gain.value = gain
    uniforms.cloud.value = cloud
    uniforms.wind.value.set(x, z)
  }
  function splash(x: number, z: number, radius: number) {
    impacts[nextImpact].set(x, z, uniforms.time.value, radius)
    nextImpact = (nextImpact + 1) % impacts.length
    trails.splash(x, z)
  }
  function reset() {
    for (const event of impacts) event.z = -10
    trails.reset()
  }
  const posSample = new T.Vector3(),
    tilt = new T.Vector3()
  const plane = uniforms.deckPlane.value
  function waterline(x: number, z: number) {
    floatOnWaves(x, z, phases, posSample, tilt, uniforms.gain.value)
    return posSample.y - plane.x * x - plane.y * z - plane.z
  }
  function updateWakes(pose: { xSlope: number; zSlope: number; y: number }) {
    plane.set(pose.xSlope, pose.zSlope, pose.y)
    sources.forEach((obj, i) => {
      if (!obj.visible) {
        wakes[i].set(100, 100)
        return
      }
      wakes[i].set(obj.position.x, obj.position.z)
      // Rotate the water footprint with the cargo. Imported props without
      // authored extents use a compact round footprint.
      const data = obj.children[0]?.userData
      const x = (data?.washX ?? 0.22) + 0.085
      const z = (data?.washZ ?? 0.22) + 0.085
      const c = Math.cos(obj.rotation.y),
        s = Math.sin(obj.rotation.y)
      washAxes[i].set(c / x, -s / x, s / z, c / z)
      washRadii[i] = Math.sqrt(x * z)
    })
    const wind = uniforms.wind.value
    trails.advance(
      uniforms.time.value,
      wind.x,
      wind.y,
      sources,
      washRadii,
      waterline,
      uniforms.headway.value,
    )
  }
  function updateHull(floors: Parameters<typeof hull.update>[0]) {
    const reach = floors.reduce((m, [, x, z]) => Math.max(m, Math.abs(x), Math.abs(z)), 2)
    const span = 16 * Math.ceil((reach + 3) / 8)
    if (span !== hull.span) {
      for (const field of [hull, wake, trails]) field.texture.dispose()
      hull = hullField(span)
      wake = wakeField(hull.texture.image.width, span)
      trails = foamTrails(span + 5)
      uniforms.hull.value = hull.texture
      uniforms.hullSpan.value = span
      uniforms.wakeMap.value = wake.texture
      uniforms.wakeSpan.value = wake.extent
      uniforms.trails.value = trails.texture
      uniforms.trailSpan.value = trails.span
    }
    hull.update(floors)
    wake.update(hull.data, overhang)
    trails.layout(hull.texture, hull.span, overhang)
  }
  return { mesh, uniforms, advance, phases, updateWakes, updateHull, splash, reset }
}
