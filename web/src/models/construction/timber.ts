import * as T from 'three'
import type { Model } from '../../render/geometry'

// 1024×1024 multi-material survival craft atlas in a single shared draw:
// - Left half (x = 0..512): 8 cuts of salvaged ship timber (y = 128..1024, 112 px each),
//   3-ply twisted fibrous hemp cordage (x = 0..384, y = 32..112), organic wood end-grain
//   with medullary rays (x = 401..512, y = 4..125), and pure neutral corner (0, 0).
// - Right half (x = 512..1024): brushed/pitted salvaged alloy ('metal'), forged heat-patina
//   firebox iron ('iron'), mottled coastal bamboo culm ('bambooSkin'), deeply furrowed
//   waterlogged bilge driftwood ('driftwood'), tarred braided net twine ('twine'), and
//   sea-weathered stitched maritime duck canvas ('sailcloth').
function atlas() {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 1024
  const c = canvas.getContext('2d')!
  c.fillStyle = 'white'
  c.fillRect(0, 0, 1024, 1024)
  let seed = 923
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const { sin, cos, exp, abs, sqrt, atan2, hypot } = Math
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
  const fbm = (x: number, y: number) =>
    field(x, y) * 0.54 +
    field(x * 2.13 + 19, y * 2.13 + 37) * 0.31 +
    field(x * 4.61 + 59, y * 4.61 + 11) * 0.15
  const clamp = (v: number) => (v < 0 ? 0 : v > 255 ? 255 : v)
  function paint(
    ox: number,
    oy: number,
    w: number,
    h: number,
    fn: (x: number, y: number) => [number, number, number],
  ) {
    const img = c.createImageData(w, h)
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const [r, g, b] = fn(x, y)
        const i = (x + y * w) * 4
        img.data[i] = clamp(r)
        img.data[i + 1] = clamp(g)
        img.data[i + 2] = clamp(b)
        img.data[i + 3] = 255
      }
    }
    c.putImageData(img, ox, oy)
  }

  // 1) Eight salvaged deck & building timber cuts (x = 0..512, y = 128..1024).
  for (let j = 0; j < 8; j++) {
    const top = 128 + 112 * j
    const kx = 80 + random() * 352,
      ky = 24 + random() * 63
    const knot = j % 3 !== 0
    paint(0, top, 512, 112, (x, y) => {
      const dx = (x - kx) * 0.48,
        dy = y - ky
      const r2 = dx * dx + dy * dy
      const bow = knot ? ((11 * dy) / (abs(dy) + 4)) * exp(-r2 / 550) : 0
      const t = y - bow + 2.5 * sin(x * 0.014 + j + y * 0.026) + 2.2 * field(x / 80, j * 40 + y / 24)
      const rings = t * 0.48 + j + 2.8 * field(x / 170, t / 23)
      const vein = Math.max(0, cos(rings))
      const pore = field(x / 4.2, t * 2.1) * 34 + field(x / 1.8, t * 3.6) * 14
      const silver = Math.max(0, fbm(x / 95 + j * 9, t / 22) - 0.06) * 95
      let v =
        198 +
        56 * field(x / 170, t / 11) +
        68 * field(x / 97 + j * 17, t / 39) +
        32 * field(x / 53, t / 17 + j * 7) +
        48 * field(x / 65, t / 3) +
        46 * field(x / 22, t) +
        pore +
        silver * 0.38 -
        60 * vein ** 8 +
        11 * sin(rings)
      if (knot && r2 < 520) {
        const r = sqrt(r2) + field(x / 10, y / 6) * 1.7
        v += 40 * cos(r * 1.5) * exp(-r2 / 215) - 104 * exp(-r2 / 39)
      }
      const edge = Math.min(x, 511 - x, y, 111 - y)
      v +=
        32 * exp(-((edge - 7) ** 2) / 13) - 114 * exp(-edge / 4.6) - 40 * exp(-Math.min(x, 511 - x) / 27)
      return [v, v + (v - 194) * 0.17 + silver * 0.05, v + (v - 182) * 0.46 + silver * 0.14]
    })
    for (let i = 0; i < 8; i++) {
      const x = i % 2 ? 512 : 0,
        y = top + 10 + random() * 92
      const w = (i % 2 ? -1 : 1) * (36 + random() ** 2 * 158)
      const d = random() * 8 - 4
      c.fillStyle = 'rgba(54,34,24,.72)'
      c.beginPath()
      c.moveTo(x, y - 2.7)
      c.lineTo(x + w * 0.41, y + d - 1.2)
      c.lineTo(x + w, y + d * 0.6)
      c.lineTo(x + w * 0.38, y + d + 1.1)
      c.lineTo(x, y + 1.5)
      c.fill()
    }
  }

  // 2) Pixel-shaded 3-ply twisted fibrous hemp cordage (x = 0..388, y = 32..112).
  paint(0, 32, 388, 80, (x, y) => {
    const u = x / 384,
      v = y / 80
    const ply = sin((u * 15 + v * 2.5) * Math.PI * 2)
    const valley = Math.pow(0.5 + 0.5 * ply, 0.64)
    const microStrand = sin((u * 54 - v * 11) * Math.PI * 2) * 14
    const fray = field(x * 0.52 + y * 0.22, y * 0.58) * 34 + fbm(x / 18, y / 12) * 26
    const profile = sin(v * Math.PI) ** 0.45
    const lit = (132 + 96 * valley + microStrand + fray) * (0.76 + 0.28 * profile)
    return [lit + 6, lit - 1, lit - 16 * (1 - valley * 0.5)]
  })

  // 3) Organic wood end-grain with eccentric rings, heartwood & drying checks (x = 401..512, y = 4..125).
  paint(401, 4, 111, 121, (x, y) => {
    const dx = (x - 59) * 0.94,
      dy = (y - 64) * 1.04
    const r = hypot(dx, dy) + fbm(x / 9, y / 9) * 3.4
    const a = atan2(dy, dx)
    const ring = 0.5 + 0.5 * cos(r * 0.92 + sin(a * 3) * 0.6)
    const ray = sin(a * 26 + field(x * 0.3, y * 0.3) * 2) * 8
    const heart = 1 - 0.24 * exp(-(r * r) / 420)
    let check = 1
    for (const ca of [0.58, 2.65, 4.88]) {
      const da = abs(((a - ca + Math.PI * 3) % (Math.PI * 2)) - Math.PI)
      if (r > 5 && r < 52 && da < 0.065) check *= 0.48 + 0.52 * (da / 0.065)
    }
    const v = (152 + 78 * ring ** 0.8 + ray + fbm(x / 6, y / 6) * 24) * heart * check
    return [v + 10, v - 4, v - 24]
  })

  // 4) Brushed & salt-pitted salvaged aluminum / steel ('metal': x = 516..764, y = 8..252).
  paint(516, 8, 248, 244, (x, y) => {
    const brush = field(x / 22, y * 0.92) * 28 + field(x / 5.5, y * 1.9) * 15
    const dent = fbm(x / 28 + 5, y / 28 + 13) * 54
    const pit = fbm(x / 7.5 + 21, y / 7.5 + 43)
    const oxide = Math.max(0, pit - 0.16) * 165
    const edge = Math.min(x, 247 - x, y, 243 - y)
    const seam = 26 * exp(-((edge - 5.5) ** 2) / 9) - 46 * exp(-edge / 3.2)
    const v = 208 + brush + dent + seam
    return [v + oxide * 0.16, v - oxide * 0.36, v - oxide * 0.64]
  })

  // 5) Forged / soot-patina firebox iron & oxidized boiler metal ('iron': x = 772..1020, y = 8..252).
  paint(772, 8, 248, 244, (x, y) => {
    const hammer = fbm(x / 11 + 31, y / 11 + 7) * 52 + field(x * 0.65, y * 0.65) * 22
    const rustField = fbm(x / 19 + 73, y / 19 + 17)
    const rust = Math.max(0, rustField - 0.08) * 175
    const soot = 0.72 + 0.28 * (y / 244)
    const edge = Math.min(x, 247 - x, y, 243 - y)
    const rim = 20 * exp(-((edge - 5) ** 2) / 8) - 42 * exp(-edge / 3)
    const v = (182 + hammer + rim) * soot
    return [v + rust * 0.48, v - rust * 0.14, v - rust * 0.46]
  })

  // 6) Natural sun-cured coastal bamboo culm skin & node scar ('bambooSkin': x = 516..764, y = 264..508).
  paint(516, 264, 248, 244, (x, y) => {
    const vascular = field(x / 19, y * 1.15) * 26 + sin(y * 0.85 + field(x / 14, y / 9) * 3.2) * 9
    const mottle = fbm(x / 24 + 11, y / 18 + 29) * 44
    const nodeDist = Math.min(abs(x - 62), abs(x - 186))
    const ring = 34 * exp(-((nodeDist - 3.5) ** 2) / 5) - 62 * exp(-(nodeDist * nodeDist) / 4.5)
    const v = 198 + vascular + mottle + ring
    return [v + 6, v + 3, v - 22]
  })

  // 7) Deeply furrowed waterlogged bilge & perimeter driftwood ('driftwood': x = 772..1020, y = 264..508).
  paint(772, 264, 248, 244, (x, y) => {
    const warp = y + 3.2 * sin(x * 0.025 + y * 0.04) + 3.5 * fbm(x / 34, y / 18)
    const furrow = sin(warp * 0.42 + fbm(x / 42, warp / 11) * 4.5)
    const ridge = Math.pow(0.5 + 0.5 * furrow, 0.62)
    const bark = field(x / 6.5, warp * 1.4) * 34 + fbm(x / 16, y / 16) * 44
    const moss = Math.max(0, fbm(x / 21 + 47, y / 21 + 83) - 0.14) * 110
    const v = 154 + 68 * ridge + bark
    return [v - moss * 0.24, v - moss * 0.04, v - 14 - moss * 0.28]
  })

  // 8) Sea-weathered tarred braided net twine ('twine': x = 516..764, y = 520..764).
  paint(516, 520, 248, 244, (x, y) => {
    const u = x / 248,
      v = y / 244
    const twist = sin((u * 18 + v * 6) * Math.PI * 2)
    const grit = field(x * 0.6, y * 0.6) * 32 + fbm(x / 14, y / 14) * 36
    const salt = Math.max(0, fbm(x / 9 + 61, y / 9 + 23) - 0.2) * 120
    const lit = 156 + 64 * (0.5 + 0.5 * twist) + grit + salt * 0.5
    return [lit - 8, lit + 2, lit + 4]
  })

  // 9) Sea-weathered woven maritime duck canvas with felled seams ('sailcloth': x = 772..1020, y = 520..764).
  paint(772, 520, 248, 244, (x, y) => {
    const warp = sin((x / 248) * 56 * Math.PI * 2)
    const weft = sin((y / 244) * 56 * Math.PI * 2)
    const weave = 22 * warp * weft + 9 * (warp + weft) * 0.5
    const slub = field(x / 2.8, y * 0.95) * 24 + field(x * 0.95, y / 2.8) * 21
    const mottle = fbm(x / 24 + 19, y / 20 + 43) * 48 + fbm(x / 8 + 71, y / 8 + 13) * 22
    const salt = Math.max(0, fbm(x / 14 + 37, y / 14 + 91) - 0.14) * 92
    const seamDist = Math.min(abs(x - 62), abs(x - 124), abs(x - 186))
    const lap = 18 * exp(-((seamDist - 3.4) ** 2) / 5.5) - 44 * exp(-(seamDist * seamDist) / 3.4)
    const stitch =
      seamDist > 1.3 && seamDist < 3.8 && sin((y / 244) * 44 * Math.PI * 2) > 0.28 ? -34 : 0
    const tideline = Math.max(0, (y - 178) / 66)
    const damp = -22 * tideline * (0.65 + 0.5 * fbm(x / 18 + 5, y / 12 + 9))
    const fold = sin((x / 248) * Math.PI * 8 + fbm(x / 32, y / 32) * 2) * 11
    const v = 208 + weave + slub + mottle + salt * 0.45 + lap + stitch + damp + fold
    return [v + 6, v + 1, v - 11]
  })

  const map = new T.CanvasTexture(canvas)
  map.flipY = false
  return map
}

function tuneAnisotropy(renderer: T.WebGLRenderer, map: T.Texture | null) {
  if (!map) return
  const gl = renderer.getContext()
  const dbg = gl.getExtension('WEBGL_debug_renderer_info')
  const info = dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL)) : ''
  if (!/SwiftShader|llvmpipe|Software/i.test(info)) {
    const next = Math.min(4, renderer.capabilities.getMaxAnisotropy())
    if (next > 1 && map.anisotropy !== next) {
      map.anisotropy = next
      map.needsUpdate = true
    }
  }
}

let shared: T.MeshLambertMaterial | undefined
function material() {
  if (shared) return shared
  shared = new T.MeshLambertMaterial({
    map: atlas(),
    vertexColors: true,
    flatShading: false,
    side: T.DoubleSide,
  })
  shared.onBeforeRender = (renderer) => {
    tuneAnisotropy(renderer, shared!.map)
    shared!.onBeforeRender = () => {}
  }
  // Only the instanced deck has per-instance colour. Pick the strip by cell
  // and lane, as in deckCut(), without allocating a per-cell UV buffer.
  // Also add subtle physical sun specular & micro-relief by atlas material zone.
  shared.onBeforeCompile = (shader) => {
    shader.vertexShader =
      'varying vec3 vCraftView;\nvarying vec3 vCraftNormal;\n' +
      shader.vertexShader
        .replace(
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
        .replace(
          '#include <project_vertex>',
          `
      #include <project_vertex>
      vCraftView = -mvPosition.xyz;
      vCraftNormal = normalize(transformedNormal);
    `,
        )
    shader.fragmentShader =
      'varying vec3 vCraftView;\nvarying vec3 vCraftNormal;\n' +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
      vec3 cN = normalize(vCraftNormal);
      vec3 cV = normalize(vCraftView);
      #if NUM_DIR_LIGHTS > 0
        vec3 cL = directionalLights[0].direction;
        vec3 cH = normalize(cL + cV);
        float cNdotH = max(dot(cN, cH), 0.0);
        float cNdotL = max(dot(cN, cL), 0.0);
        float fres = pow(1.0 - max(dot(cN, cV), 0.0), 4.0);
        bool rightHalf = vMapUv.x > 0.5;
        float spec = 0.0;
        if (rightHalf && vMapUv.y < 0.25) {
          // Brushed salvaged alloy (left) vs forged oxidized firebox iron (right).
          spec = vMapUv.x < 0.75
            ? (pow(cNdotH, 26.0) * 0.34 + fres * 0.09)
            : (pow(cNdotH, 13.0) * 0.16 + fres * 0.04);
        } else if (rightHalf && vMapUv.y < 0.5) {
          // Waxy bamboo culm vs wet bilge driftwood.
          spec = vMapUv.x < 0.75 ? pow(cNdotH, 18.0) * 0.13 : pow(cNdotH, 10.0) * 0.06;
        } else if (rightHalf && vMapUv.x > 0.75 && vMapUv.y < 0.75) {
          // Matte woven sailcloth micro-fiber grazing rim without plastic mirror glare.
          spec = fres * 0.05;
        } else if (!rightHalf && vMapUv.y > 0.125) {
          // Sun-warmed weathered deck & shed timber subtle grain sheen.
          spec = pow(cNdotH, 11.0) * 0.055 * smoothstep(0.45, 0.88, diffuseColor.g);
        }
        outgoingLight += directionalLights[0].color * (spec * cNdotL);
      #endif
      #include <opaque_fragment>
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
const clamp01 = (v: number) => T.MathUtils.clamp(v, 0, 1)
const wrap01 = (v: number) => ((v % 1) + 1) % 1

export function wood(m: Model, start: number, cut: number, project: Project) {
  m.texture(start, material(), (x, y, z) => {
    const [u, v] = project(x, y, z)
    return [(3 + 506 * clamp01(u)) / 1024, (131 + (cut & 7) * 112 + 106 * clamp01(v)) / 1024]
  })
}

export function hemp(m: Model, start: number, project: Project) {
  m.texture(start, material(), (x, y, z) => {
    const [u, v] = project(x, y, z)
    return [(4 + 378 * wrap01(u)) / 1024, (35 + 74 * clamp01(v)) / 1024]
  })
}

export function endGrain(m: Model, start: number, project: Project) {
  m.texture(start, material(), (x, y, z) => {
    const [u, v] = project(x, y, z)
    return [(456 + 50 * clamp01(0.5 + u * 0.5)) / 1024, (64 + 50 * clamp01(0.5 + v * 0.5)) / 1024]
  })
}

export function metal(m: Model, start: number, project: Project) {
  m.texture(start, material(), (x, y, z) => {
    const [u, v] = project(x, y, z)
    return [(520 + 240 * clamp01(u)) / 1024, (12 + 236 * clamp01(v)) / 1024]
  })
}

export function iron(m: Model, start: number, project: Project) {
  m.texture(start, material(), (x, y, z) => {
    const [u, v] = project(x, y, z)
    return [(776 + 240 * clamp01(u)) / 1024, (12 + 236 * clamp01(v)) / 1024]
  })
}

export function bambooSkin(m: Model, start: number, project: Project) {
  m.texture(start, material(), (x, y, z) => {
    const [u, v] = project(x, y, z)
    return [(520 + 240 * clamp01(u)) / 1024, (268 + 236 * clamp01(v)) / 1024]
  })
}

export function driftwood(m: Model, start: number, project: Project) {
  m.texture(start, material(), (x, y, z) => {
    const [u, v] = project(x, y, z)
    return [(776 + 240 * clamp01(u)) / 1024, (268 + 236 * clamp01(v)) / 1024]
  })
}

export function twine(m: Model, start: number, project: Project) {
  m.texture(start, material(), (x, y, z) => {
    const [u, v] = project(x, y, z)
    return [(520 + 240 * wrap01(u)) / 1024, (524 + 236 * wrap01(v)) / 1024]
  })
}

export function sailcloth(m: Model, start: number, project: Project) {
  m.texture(start, material(), (x, y, z) => {
    const [u, v] = project(x, y, z)
    return [(776 + 240 * wrap01(u)) / 1024, (524 + 236 * clamp01(v)) / 1024]
  })
}
