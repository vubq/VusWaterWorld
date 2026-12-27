import * as T from 'three'

// One shared 512x512 procedural atlas for all 21 salvage items and 4 sealed parcels.
// Tiles are high-key linear luminance multipliers so per-part vertex colours
// control hue while the atlas supplies wood grain, braided cord, brushed alloy,
// foil crinkles, matte polymer scuffs, botanical veins, woven sailcloth & pumice pores,
// paired with view-dependent physical specular sheen per material zone.
export type SurfaceTile =
  | 'wood'
  | 'hemp'
  | 'metal'
  | 'foil'
  | 'polymer'
  | 'botanical'
  | 'canvas'
  | 'pumice'
  | 'endGrain'
  | 'plain'

const tileBounds: Record<SurfaceTile, readonly [number, number, number, number]> = {
  wood: [2 / 512, 2 / 512, 252 / 512, 124 / 512],
  hemp: [258 / 512, 2 / 512, 252 / 512, 124 / 512],
  metal: [2 / 512, 130 / 512, 252 / 512, 124 / 512],
  foil: [258 / 512, 130 / 512, 252 / 512, 124 / 512],
  polymer: [2 / 512, 258 / 512, 252 / 512, 124 / 512],
  botanical: [258 / 512, 258 / 512, 252 / 512, 124 / 512],
  canvas: [2 / 512, 386 / 512, 252 / 512, 124 / 512],
  pumice: [258 / 512, 386 / 512, 188 / 512, 124 / 512],
  endGrain: [450 / 512, 386 / 512, 60 / 512, 60 / 512],
  plain: [452 / 512, 452 / 512, 56 / 512, 56 / 512],
}

export function mapTileUv(tile: SurfaceTile, u: number, v: number): [number, number] {
  const [x, y, w, h] = tileBounds[tile]
  const cu = tile === 'hemp' || tile === 'canvas' ? ((u % 1) + 1) % 1 : T.MathUtils.clamp(u, 0, 1)
  const cv = tile === 'hemp' || tile === 'canvas' ? ((v % 1) + 1) % 1 : T.MathUtils.clamp(v, 0, 1)
  return [x + w * cu, y + h * cv]
}

function buildAtlas() {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 512
  const c = canvas.getContext('2d')!
  c.fillStyle = '#ffffff'
  c.fillRect(0, 0, 512, 512)

  let seed = 1771
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const { sin, cos, exp, abs, sqrt, atan2, hypot } = Math
  const noise = Float32Array.from({ length: 16384 }, () => rand() - 0.5)
  const field = (x: number, y: number) => {
    const a = Math.floor(x),
      b = Math.floor(y)
    const i = a + b * 127
    const u = x - a,
      v = y - b
    const row = (k: number) => noise[k & 16383] * (1 - u) + noise[(k + 1) & 16383] * u
    return row(i) * (1 - v) + row(i + 127) * v
  }
  const fbm = (x: number, y: number) =>
    field(x, y) * 0.55 +
    field(x * 2.1 + 17, y * 2.1 + 31) * 0.3 +
    field(x * 4.7 + 53, y * 4.7 + 7) * 0.15
  const clamp255 = (v: number) => (v < 0 ? 0 : v > 255 ? 255 : v)

  const paintRect = (
    ox: number,
    oy: number,
    w: number,
    h: number,
    fn: (x: number, y: number) => [number, number, number],
  ) => {
    const img = c.createImageData(w, h)
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const [r, g, b] = fn(x, y)
        const i = (x + y * w) * 4
        img.data[i] = clamp255(r)
        img.data[i + 1] = clamp255(g)
        img.data[i + 2] = clamp255(b)
        img.data[i + 3] = 255
      }
    }
    c.putImageData(img, ox, oy)
  }

  // 1) Salvaged ship timber grain (256x128) matching construction/timber.ts craft.
  paintRect(0, 0, 256, 128, (x, y) => {
    const dx = (x - 140) * 0.42,
      dy = y - 67
    const r2 = dx * dx + dy * dy
    const bow = ((9 * dy) / (abs(dy) + 3)) * exp(-r2 / 360)
    const t = y - bow + 1.9 * sin(x * 0.03 + y * 0.036) + 1.7 * field(x / 36, y / 14)
    const rings = t * 0.56 + 2.6 * field(x / 75, t / 13)
    const vein = Math.max(0, cos(rings))
    const silver = Math.max(0, fbm(x / 46, t / 16) - 0.05) * 85
    let v =
      206 +
      44 * field(x / 70, t / 7) +
      38 * field(x / 26, t / 2.25) +
      38 * field(x / 9, t * 1.8) +
      24 * field(x / 2.3, t * 4.2) +
      silver * 0.35 -
      54 * vein ** 7 +
      10 * sin(rings)
    if (r2 < 300) {
      const r = sqrt(r2) + field(x / 4.5, y / 3.5)
      v += 36 * cos(r * 2.2) * exp(-r2 / 115) - 102 * exp(-r2 / 22)
    }
    const edge = Math.min(x, 255 - x, y, 127 - y)
    v += 26 * exp(-((edge - 4.5) ** 2) / 5) - 78 * exp(-edge / 2.6)
    return [v, v + (v - 200) * 0.14 + silver * 0.04, v + (v - 200) * 0.28 + silver * 0.12]
  })
  for (let i = 0; i < 8; i++) {
    const x = i % 2 ? 256 : 0,
      y = 10 + rand() * 108
    const w = (i % 2 ? -1 : 1) * (14 + rand() ** 2 * 64)
    const d = rand() * 5 - 2.5
    c.fillStyle = 'rgba(54,34,23,.66)'
    c.beginPath()
    c.moveTo(x, y - 1.1)
    c.lineTo(x + w * 0.45, y + d - 0.4)
    c.lineTo(x + w, y + d * 0.6)
    c.lineTo(x + w * 0.42, y + d + 0.5)
    c.lineTo(x, y + 1)
    c.fill()
  }

  // 2) Twisted 3-ply braided hemp / parachute cord (256x128, seamless diagonal strands).
  paintRect(256, 0, 256, 128, (x, y) => {
    const u = x / 256,
      v = y / 128
    const strand = sin((u * 16 + v * 4) * Math.PI * 2)
    const micro = sin((u * 52 - v * 13) * Math.PI * 2) * 0.16
    const fiber = field(x * 0.42 + y * 0.18, y * 0.48) * 36 + fbm(x / 16, y / 16) * 24
    const groove = Math.pow(0.5 + 0.5 * strand, 0.68)
    const lit = 138 + 104 * groove + 18 * micro + fiber
    const warm = 13 * (1 - groove)
    return [lit + warm * 0.35, lit - 1, lit - warm]
  })

  // 3) Brushed weathered aluminum & coastal salt-pitted alloy (256x128).
  paintRect(0, 128, 256, 128, (x, y) => {
    const brush = field(x / 18, y * 0.88) * 28 + field(x / 4.8, y * 1.8) * 16
    const mottling = fbm(x / 22, y / 22) * 62
    const pit = fbm(x / 7 + 9, y / 7 + 19)
    const rustPatch = Math.max(0, pit - 0.16) * 190
    const edge = Math.min(x, 255 - x, y, 127 - y)
    const bevelLight = 25 * exp(-((edge - 5) ** 2) / 9) - 42 * exp(-edge / 3.1)
    const base = 214 + brush + mottling + bevelLight
    return [base + rustPatch * 0.15, base - rustPatch * 0.42, base - rustPatch * 0.75]
  })

  // 4) Crinkled vacuum-sealed foil wrapper (256x128).
  paintRect(256, 128, 256, 128, (x, y) => {
    const n1 = fbm(x / 18, y / 18)
    const n2 = fbm(x / 8.5 + 7, y / 11 + 11)
    const crease = abs(sin(x * 0.046 + y * 0.036 + n1 * 4.8))
    const ridge = Math.pow(crease, 0.52)
    const micro = field(x / 2.8, y / 2.8) * 16
    const v = 172 + 74 * ridge + 28 * n2 + micro
    return [v, v - (240 - v) * 0.08, v - (240 - v) * 0.14]
  })

  // 5) Matte salt-scuffed marine polymer & closed-cell foam (256x128).
  paintRect(0, 256, 256, 128, (x, y) => {
    const macro = fbm(x / 24, y / 24) * 38
    const pebble = field(x * 0.86, y * 0.86) * 26 + field(x * 1.82, y * 1.82) * 14
    const salt = Math.max(0, fbm(x / 9.5 + 41, y / 9.5 + 13) - 0.14) * 125
    const v = 214 + macro + pebble + salt * 0.52
    return [v, v, v + salt * 0.09]
  })

  // 6) Bamboo vascular fibres & botanical kelp/leaf veins (256x128).
  paintRect(256, 256, 256, 128, (x, y) => {
    const u = x / 256,
      v = y / 128
    const rib = exp(-((u - 0.5) ** 2) / 0.0022) * 34
    const stria = field(x * 1.06, y / 13) * 36 + sin(x * 0.78 + field(x / 12, y / 15) * 3.2) * 11
    const speckle = fbm(x / 8.5, y / 8.5) * 34
    const cross = sin((abs(u - 0.5) * 28 - v * 14) * Math.PI) * 8
    const base = 212 + rib + stria + speckle + cross
    return [base - 4, base + 4, base - 11]
  })

  // 7) Woven maritime sailcloth linen canvas (256x128, seamless weave).
  paintRect(0, 384, 256, 128, (x, y) => {
    const warp = sin((x / 256) * 64 * Math.PI * 2)
    const weft = sin((y / 128) * 32 * Math.PI * 2)
    const checker = warp * weft
    const weave = 208 + 22 * checker + 10 * (warp + weft) * 0.5
    const stain = fbm(x / 20, y / 20) * 48 + field(x / 5.5, y / 5.5) * 16
    const v = weave + stain
    return [v + 3, v, v - 9]
  })

  // 8) Porous volcanic pumice rock (192x128).
  paintRect(256, 384, 192, 128, (x, y) => {
    const m = fbm(x / 15, y / 15) * 50
    const grit = field(x * 0.72, y * 0.72) * 38 + field(x * 1.6, y * 1.6) * 24
    const poreField = fbm(x / 4 + 13, y / 4 + 29)
    const microPore = poreField < -0.16 ? (poreField + 0.16) * 540 : 0
    const v = 220 + m + grit + microPore
    return [v + 3, v, v - 6]
  })
  for (let i = 0; i < 88; i++) {
    const px = 260 + rand() * 184,
      py = 388 + rand() * 120
    const r = 0.8 + rand() * 2.2
    c.fillStyle = `rgba(62,49,42,${0.3 + rand() * 0.44})`
    c.beginPath()
    c.ellipse(px, py, r, r * (0.7 + rand() * 0.5), rand() * Math.PI, 0, Math.PI * 2)
    c.fill()
  }

  // 9) Organic wood end-grain concentric growth rings & drying checks (64x64 at x=448, y=384).
  paintRect(448, 384, 64, 64, (x, y) => {
    const dx = x - 33,
      dy = y - 33
    const r = hypot(dx, dy) + fbm(x / 6, y / 6) * 2.2
    const a = atan2(dy, dx)
    const ring = 0.5 + 0.5 * cos(r * 1.35 + sin(a * 3) * 0.5)
    const heart = 1 - 0.24 * exp(-(r * r) / 140)
    let check = 1
    for (const ca of [0.5, 2.7, 4.9]) {
      const da = abs(((a - ca + Math.PI * 3) % (Math.PI * 2)) - Math.PI)
      if (r > 3 && r < 29 && da < 0.075) check *= 0.46 + 0.54 * (da / 0.075)
    }
    const v = (150 + 82 * ring ** 0.82 + field(x * 0.7, y * 0.7) * 20) * heart * check
    return [v + 10, v - 3, v - 22]
  })

  // 10) Pure neutral corner (64x64 at x=448, y=448) already #ffffff.
  const map = new T.CanvasTexture(canvas)
  map.flipY = false
  return map
}

let cachedMaterial: T.MeshLambertMaterial | undefined
export function salvageMaterial() {
  if (cachedMaterial) return cachedMaterial
  cachedMaterial = new T.MeshLambertMaterial({
    map: buildAtlas(),
    vertexColors: true,
    flatShading: false,
    side: T.DoubleSide,
  })
  cachedMaterial.onBeforeRender = (renderer) => {
    const gl = renderer.getContext()
    const dbg = gl.getExtension('WEBGL_debug_renderer_info')
    const info = dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL)) : ''
    if (!/SwiftShader|llvmpipe|Software/i.test(info) && cachedMaterial!.map) {
      const next = Math.min(4, renderer.capabilities.getMaxAnisotropy())
      if (next > 1 && cachedMaterial!.map.anisotropy !== next) {
        cachedMaterial!.map.anisotropy = next
        cachedMaterial!.map.needsUpdate = true
      }
    }
    cachedMaterial!.onBeforeRender = () => {}
  }
  // Physically grounded specular glints & wet waterline sheen per material region in 1 draw call.
  cachedMaterial.onBeforeCompile = (shader) => {
    shader.vertexShader =
      'varying vec3 vSalvageView;\nvarying vec3 vSalvageNormal;\nvarying float vSalvageY;\n' +
      shader.vertexShader.replace(
        '#include <project_vertex>',
        `
      #include <project_vertex>
      vSalvageView = -mvPosition.xyz;
      vSalvageNormal = normalize(transformedNormal);
      vSalvageY = position.y;
    `,
      )
    shader.fragmentShader =
      'varying vec3 vSalvageView;\nvarying vec3 vSalvageNormal;\nvarying float vSalvageY;\n' +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
      vec3 sN = normalize(vSalvageNormal);
      vec3 sV = normalize(vSalvageView);
      #if NUM_DIR_LIGHTS > 0
        vec3 sL = directionalLights[0].direction;
        vec3 sH = normalize(sL + sV);
        float sNdotH = max(dot(sN, sH), 0.0);
        float sNdotL = max(dot(sN, sL), 0.0);
        float sFres = pow(1.0 - max(dot(sN, sV), 0.0), 4.0);
        float sWet = 1.0 - smoothstep(-0.01, 0.045, vSalvageY);
        float sSpec = 0.0;
        if (vMapUv.y >= 0.25 && vMapUv.y < 0.5) {
          // Brushed alloy ('metal') vs crinkled wrapper ('foil').
          sSpec = vMapUv.x < 0.5
            ? (pow(sNdotH, 28.0) * 0.36 + sFres * 0.10)
            : (pow(sNdotH, 20.0) * 0.27 + sFres * 0.07);
        } else if (vMapUv.y >= 0.5 && vMapUv.y < 0.75) {
          // Marine polymer / buoys vs waxy kelp & bamboo.
          sSpec = vMapUv.x < 0.5
            ? (pow(sNdotH, 20.0) * 0.18 + sFres * 0.06)
            : (pow(sNdotH, 16.0) * 0.15 + sFres * 0.05);
        } else if (vMapUv.x > 0.87 && vMapUv.y > 0.87) {
          // Wet fish scales & glazed details ('plain').
          sSpec = pow(sNdotH, 24.0) * 0.28 + sFres * 0.09;
        } else {
          // Wood, hemp, canvas, pumice: matte dry top, subtle wet sheen at waterline.
          sSpec = pow(sNdotH, 12.0) * 0.04;
        }
        sSpec += sWet * (pow(sNdotH, 24.0) * 0.16 + sFres * 0.06);
        outgoingLight += directionalLights[0].color * (sSpec * sNdotL);
      #endif
      #include <opaque_fragment>
    `,
      )
  }
  return cachedMaterial
}
