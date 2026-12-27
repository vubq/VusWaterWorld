import * as T from 'three'

// One shared 512x512 procedural atlas for salvage and sealed parcels.
// Tiles are high-key linear luminance multipliers so per-part vertex colours
// control hue while the atlas supplies wood grain, braided cord, brushed alloy,
// foil crinkles, matte polymer scuffs, botanical veins, woven sailcloth & pumice pores.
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
  const { sin, cos, exp, abs, sqrt } = Math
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
    const t = y - bow + 1.9 * sin(x * 0.03 + y * 0.036) + 1.6 * field(x / 36, y / 14)
    const rings = t * 0.56 + 2.6 * field(x / 75, t / 13)
    const vein = Math.max(0, cos(rings))
    let v =
      214 +
      42 * field(x / 70, t / 7) +
      36 * field(x / 26, t / 2.25) +
      38 * field(x / 9, t * 1.8) +
      20 * field(x / 2.5, t * 4) -
      48 * vein ** 7 +
      10 * sin(rings)
    if (r2 < 300) {
      const r = sqrt(r2) + field(x / 4.5, y / 3.5)
      v += 34 * cos(r * 2.2) * exp(-r2 / 115) - 96 * exp(-r2 / 21)
    }
    const edge = Math.min(x, 255 - x, y, 127 - y)
    v += 24 * exp(-((edge - 4.5) ** 2) / 4.5) - 72 * exp(-edge / 2.5)
    return [v, v + (v - 200) * 0.14, v + (v - 200) * 0.28]
  })
  for (let i = 0; i < 8; i++) {
    const x = i % 2 ? 256 : 0,
      y = 10 + rand() * 108
    const w = (i % 2 ? -1 : 1) * (12 + rand() ** 2 * 60)
    const d = rand() * 5 - 2.5
    c.fillStyle = 'rgba(58,36,24,.62)'
    c.beginPath()
    c.moveTo(x, y - 1)
    c.lineTo(x + w * 0.45, y + d - 0.4)
    c.lineTo(x + w, y + d * 0.6)
    c.lineTo(x + w * 0.42, y + d + 0.5)
    c.lineTo(x, y + 0.9)
    c.fill()
  }

  // 2) Twisted braided hemp / parachute cord (256x128, seamless diagonal strands).
  paintRect(256, 0, 256, 128, (x, y) => {
    const u = x / 256,
      v = y / 128
    const strand = sin((u * 16 + v * 4) * Math.PI * 2)
    const micro = sin((u * 48 - v * 12) * Math.PI * 2) * 0.14
    const fiber = field(x * 0.36 + y * 0.16, y * 0.44) * 32
    const groove = Math.pow(0.5 + 0.5 * strand, 0.72)
    const lit = 148 + 98 * groove + 18 * micro + fiber
    const warm = 12 * (1 - groove)
    return [lit + warm * 0.4, lit, lit - warm]
  })

  // 3) Brushed weathered aluminum & coastal salt-pitted alloy (256x128).
  paintRect(0, 128, 256, 128, (x, y) => {
    const brush = field(x / 18, y * 0.84) * 26 + field(x / 5, y * 1.7) * 14
    const mottling = fbm(x / 23, y / 23) * 58
    const pit = fbm(x / 7 + 9, y / 7 + 19)
    const rustPatch = Math.max(0, pit - 0.18) * 180
    const edge = Math.min(x, 255 - x, y, 127 - y)
    const bevelLight = 22 * exp(-((edge - 5) ** 2) / 9) - 34 * exp(-edge / 3)
    const base = 222 + brush + mottling + bevelLight
    return [base + rustPatch * 0.12, base - rustPatch * 0.45, base - rustPatch * 0.78]
  })

  // 4) Crinkled vacuum-sealed foil wrapper (256x128).
  paintRect(256, 128, 256, 128, (x, y) => {
    const n1 = fbm(x / 19, y / 19)
    const n2 = fbm(x / 9 + 7, y / 12 + 11)
    const crease = abs(sin(x * 0.044 + y * 0.034 + n1 * 4.5))
    const ridge = Math.pow(crease, 0.55)
    const micro = field(x / 3, y / 3) * 14
    const v = 178 + 68 * ridge + 26 * n2 + micro
    return [v, v - (240 - v) * 0.08, v - (240 - v) * 0.14]
  })

  // 5) Matte salt-scuffed marine polymer & closed-cell foam (256x128).
  paintRect(0, 256, 256, 128, (x, y) => {
    const macro = fbm(x / 26, y / 26) * 34
    const pebble = field(x * 0.84, y * 0.84) * 24 + field(x * 1.76, y * 1.76) * 12
    const salt = Math.max(0, fbm(x / 10 + 41, y / 10 + 13) - 0.16) * 115
    const v = 220 + macro + pebble + salt * 0.55
    return [v, v, v + salt * 0.08]
  })

  // 6) Bamboo vascular fibres & botanical kelp/leaf veins (256x128).
  paintRect(256, 256, 256, 128, (x, y) => {
    const u = x / 256,
      v = y / 128
    const rib = exp(-((u - 0.5) ** 2) / 0.0022) * 32
    const stria = field(x * 1.04, y / 14) * 34 + sin(x * 0.76 + field(x / 12, y / 15) * 3) * 10
    const speckle = fbm(x / 9, y / 9) * 30
    const cross = sin((abs(u - 0.5) * 28 - v * 14) * Math.PI) * 7
    const base = 216 + rib + stria + speckle + cross
    return [base - 4, base + 4, base - 10]
  })

  // 7) Woven maritime sailcloth linen canvas (256x128, seamless weave).
  paintRect(0, 384, 256, 128, (x, y) => {
    const warp = sin((x / 256) * 64 * Math.PI * 2)
    const weft = sin((y / 128) * 32 * Math.PI * 2)
    const checker = warp * weft
    const weave = 214 + 20 * checker + 9 * (warp + weft) * 0.5
    const stain = fbm(x / 22, y / 22) * 42 + field(x / 6, y / 6) * 14
    const v = weave + stain
    return [v + 2, v, v - 8]
  })

  // 8) Porous volcanic pumice rock (192x128).
  paintRect(256, 384, 192, 128, (x, y) => {
    const m = fbm(x / 15, y / 15) * 48
    const grit = field(x * 0.7, y * 0.7) * 36 + field(x * 1.56, y * 1.56) * 22
    const poreField = fbm(x / 4 + 13, y / 4 + 29)
    const microPore = poreField < -0.17 ? (poreField + 0.17) * 520 : 0
    const v = 224 + m + grit + microPore
    return [v + 3, v, v - 5]
  })
  for (let i = 0; i < 85; i++) {
    const px = 260 + rand() * 184,
      py = 388 + rand() * 120
    const r = 0.8 + rand() * 2.2
    c.fillStyle = `rgba(68,54,46,${0.28 + rand() * 0.42})`
    c.beginPath()
    c.ellipse(px, py, r, r * (0.7 + rand() * 0.5), rand() * Math.PI, 0, Math.PI * 2)
    c.fill()
  }

  // 9) Wood end-grain concentric rings (64x64 at x=448, y=384).
  c.fillStyle = '#8b6f54'
  c.fillRect(448, 384, 64, 64)
  for (let i = 14; i > 0; i--) {
    c.fillStyle = i % 2 ? '#caa982' : '#f4e3c4'
    c.beginPath()
    c.ellipse(481, 417, i * 2.1, i * 1.9, 0.32, 0, Math.PI * 2)
    c.fill()
  }
  for (const a of [0.5, 2.7, 4.9]) {
    c.fillStyle = '#5a4430'
    c.beginPath()
    c.moveTo(481 + 3 * cos(a), 417 + 3 * sin(a))
    for (const da of [-0.06, 0.06]) c.lineTo(481 + 28 * cos(a + da), 417 + 28 * sin(a + da))
    c.fill()
  }

  // 10) Pure neutral corner (64x64 at x=448, y=448) already #ffffff.
  const map = new T.CanvasTexture(canvas)
  map.flipY = false
  map.anisotropy = 2
  return map
}

let cachedMaterial: T.MeshLambertMaterial | undefined
export function salvageMaterial() {
  return (cachedMaterial ??= new T.MeshLambertMaterial({
    map: buildAtlas(),
    vertexColors: true,
    flatShading: false,
    side: T.DoubleSide,
  }))
}
