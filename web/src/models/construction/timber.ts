import * as T from 'three'
import type { Model } from '../../render/geometry'

// Eight cuts of salvaged timber, each 512×112. The remaining strip holds hemp
// and a white corner for untextured details in the same draw. Linear multipliers.
function atlas() {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 1024
  const c = canvas.getContext('2d')!
  c.fillStyle = 'white'
  c.fillRect(0, 0, 512, 1024)
  let seed = 923
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const { sin, cos, exp, abs } = Math
  const noise = Float32Array.from({ length: 65536 }, () => random() - 0.5)
  function field(x: number, y: number) {
    const a = Math.floor(x),
      b = Math.floor(y)
    const i = a + b * 251
    const u = x - a,
      v = y - b
    const line = (k: number) => noise[k & 65535] * (1 - u) + noise[(k + 1) & 65535] * u
    return line(i) * (1 - v) + line(i + 251) * v
  }
  for (let j = 0; j < 8; j++) {
    const top = 128 + 112 * j
    const kx = 80 + random() * 352,
      ky = 24 + random() * 63
    const knot = j % 3 !== 0
    const cut = c.createImageData(512, 112)
    for (let y = 0; y < 112; y++) {
      for (let x = 0; x < 512; x++) {
        const dx = (x - kx) * 0.48,
          dy = y - ky
        const r2 = dx * dx + dy * dy
        // Fibre bundles split and reconnect around a branch. Fine pores
        // follow the same warped coordinates as the broad growth bands.
        const bow = knot ? ((11 * dy) / (abs(dy) + 4)) * exp(-r2 / 550) : 0
        const t = y - bow + 2.5 * sin(x * 0.014 + j + y * 0.026) + 2 * field(x / 80, j * 40 + y / 24)
        const rings = t * 0.48 + j + 2.8 * field(x / 170, t / 23)
        const vein = Math.max(0, cos(rings))
        let v =
          202 +
          58 * field(x / 170, t / 11) +
          72 * field(x / 97 + j * 17, t / 39) +
          31 * field(x / 53, t / 17 + j * 7) +
          50 * field(x / 65, t / 3) +
          52 * field(x / 24, t) +
          37 * field(x / 5, t * 1.8) +
          random() * 22 -
          11 -
          56 * vein ** 8 +
          10 * sin(rings)
        if (knot && r2 < 500) {
          const r = Math.sqrt(r2) + field(x / 10, y / 6) * 1.7
          v += 39 * cos(r * 1.5) * exp(-r2 / 210) - 98 * exp(-r2 / 37)
        }
        // Worn arrises catch sun, then fall away into the darker join.
        const edge = Math.min(x, 511 - x, y, 111 - y)
        v +=
          30 * exp(-((edge - 7) ** 2) / 12) -
          110 * exp(-edge / 4.6) -
          38 * exp(-Math.min(x, 511 - x) / 26)
        const i = (x + y * 512) * 4
        cut.data[i] = v
        cut.data[i + 1] = v + (v - 194) * 0.18
        cut.data[i + 2] = v + (v - 180) * 0.49
        cut.data[i + 3] = 255
      }
    }
    c.putImageData(cut, 0, top)
    for (let i = 0; i < 7; i++) {
      const x = i % 2 ? 512 : 0,
        y = top + 12 + random() * 88
      const w = (i % 2 ? -1 : 1) * (33 + random() ** 2 * 152)
      const d = random() * 8 - 4
      c.fillStyle = 'rgba(62,39,28,.7)'
      c.beginPath()
      c.moveTo(x, y - 2.9)
      c.lineTo(x + w * 0.41, y + d - 1.25)
      c.lineTo(x + w, y + d * 0.6)
      c.lineTo(x + w * 0.38, y + d + 1.15)
      c.lineTo(x, y + 1.6)
      c.fill()
    }
  }
  c.fillStyle = '#a18261'
  c.fillRect(0, 32, 512, 80)
  const g = c.createLinearGradient(0, 32, 0, 112)
  g.addColorStop(0, '#776446')
  g.addColorStop(0.37, '#fffde8')
  g.addColorStop(0.75, '#c2ae85')
  g.addColorStop(1, '#715435')
  c.strokeStyle = g
  c.lineWidth = 12
  for (let i = -2; i < 26; i++) {
    c.beginPath()
    c.moveTo(i * 16, 32)
    c.lineTo(i * 16 + 26, 112)
    c.stroke()
  }
  // Off-centre end grain with radial checks, also used on the ridge pole.
  c.fillStyle = '#68472f'
  c.fillRect(401, 4, 111, 121)
  for (let i = 20; i > 0; i--) {
    c.fillStyle = i % 2 ? '#c7a983' : '#ffefd0'
    c.beginPath()
    c.ellipse(461, 69, i * 3.48, i * 3.19, 0.35, 0, Math.PI * 2)
    c.fill()
  }
  for (const a of [0.6, 3.5, 5]) {
    c.fillStyle = '#564029'
    c.beginPath()
    c.moveTo(461 + 8 * cos(a), 69 + 8 * sin(a))
    for (const da of [-0.055, 0.055]) c.lineTo(461 + 64 * cos(a + da), 69 + 64 * sin(a + da))
    c.fill()
  }
  const map = new T.CanvasTexture(canvas)
  map.flipY = false
  map.anisotropy = 2
  return map
}

let shared: T.MeshLambertMaterial | undefined
function material() {
  if (shared) return shared
  shared = new T.MeshLambertMaterial({
    map: atlas(),
    vertexColors: true,
    flatShading: true,
    side: T.DoubleSide,
  })
  // Only the instanced deck has per-instance colour. Pick the strip by cell
  // and lane, as in deckCut(), without allocating a per-cell UV buffer.
  shared.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader.replace(
      '#include <uv_vertex>',
      `
      #include <uv_vertex>
      #ifdef USE_INSTANCING_COLOR
        vec2 lane = floor(instanceMatrix[3].xz * vec2(1.,4.) + vec2(.5,2.));
        if (uv.y > .125) {
          float cut = dot(lane,vec2(3.,5.)) + floor(lane.y/3.);
          vMapUv.y += mod(cut,8.) * (112./1024.);
        }
      #endif
    `,
    )
  }
  return shared
}

export function deckCut(x: number, z: number, row: number) {
  const lane = z * 4 + row
  return (3 * x + 5 * lane + Math.floor(lane / 3)) & 7
}

type Project = (x: number, y: number, z: number) => [number, number]
export function wood(m: Model, start: number, cut: number, project: Project) {
  m.texture(start, material(), (x, y, z) => {
    const [u, v] = project(x, y, z)
    return [
      (3 + 506 * T.MathUtils.clamp(u, 0, 1)) / 512,
      (131 + (cut & 7) * 112 + 106 * T.MathUtils.clamp(v, 0, 1)) / 1024,
    ]
  })
}

export function hemp(m: Model, start: number, project: Project) {
  m.texture(start, material(), (x, y, z) => {
    const [u, v] = project(x, y, z)
    return [u * 0.75, (34 + 76 * T.MathUtils.clamp(v, 0, 1)) / 1024]
  })
}

export function endGrain(m: Model, start: number, project: Project) {
  m.texture(start, material(), (x, y, z) => {
    const [u, v] = project(x, y, z)
    return [(456 + 50 * u) / 512, (64 + 50 * v) / 1024]
  })
}
