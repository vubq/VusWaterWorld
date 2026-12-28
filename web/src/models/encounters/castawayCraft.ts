import * as T from 'three'
import { Model, type Point } from '../../render/geometry'
import { SalvageMesh, rust, steel } from '../props/salvage/shapes'

const brass = '#cca250'
function addTorus(
  m: SalvageMesh,
  color: string,
  tile: 'hemp' | 'canvas',
  pos: Point,
  r: number,
  tube: number,
  radial: number,
  tubular: number,
  rot: Point = [0, 0, 0],
) {
  m.add(new T.TorusGeometry(r, tube, radial, tubular), color, tile, pos, [1, 1, 1], rot)
}

// Three distinct drifting sea-encounter crafts carrying a stranded survivor:
// 0 · Mảnh bè trôi (lashed makeshift log raft + distress sailcloth pennant)
// 1 · Đảo nổi nhỏ (Stylized Semi-Realistic Session 71 rocky sandbar islet + coastal mangrove tuft)
// 2 · Xuồng cứu sinh (weathered double-ended salvage lifeboat + lantern & coiled rope)

let isletTextures: { rock: T.CanvasTexture; frond: T.CanvasTexture } | undefined

function ensureIsletTextures() {
  if (isletTextures) return isletTextures
  // 1) Organic coastal rock & damp sandbar surface grain (256×256)
  const rc = document.createElement('canvas')
  rc.width = 256
  rc.height = 256
  const rx = rc.getContext('2d')!
  let seed = 4127
  const rnd = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const img = rx.createImageData(256, 256)
  const noise = Float32Array.from({ length: 16384 }, () => rnd() - 0.5)
  const sample = (x: number, y: number) => {
    const a = Math.floor(x) & 127,
      b = Math.floor(y) & 127
    const u = x - Math.floor(x),
      v = y - Math.floor(y)
    const i0 = a + b * 128,
      i1 = ((a + 1) & 127) + b * 128
    const j0 = a + ((b + 1) & 127) * 128,
      j1 = ((a + 1) & 127) + ((b + 1) & 127) * 128
    return (noise[i0] * (1 - u) + noise[i1] * u) * (1 - v) + (noise[j0] * (1 - u) + noise[j1] * u) * v
  }
  for (let y = 0; y < 256; y++) {
    for (let x = 0; x < 256; x++) {
      const strata = Math.sin(y * 0.17 + sample(x * 0.06, y * 0.04) * 5.2) * 12
      const fbm =
        sample(x * 0.08, y * 0.08) * 34 +
        sample(x * 0.21 + 17, y * 0.21 + 31) * 19 +
        sample(x * 0.48 + 5, y * 0.48 + 11) * 10
      const v = Math.max(150, Math.min(255, Math.round(224 + strata + fbm)))
      const idx = (x + y * 256) * 4
      img.data[idx] = v
      img.data[idx + 1] = Math.max(145, Math.min(255, v - 2))
      img.data[idx + 2] = Math.max(140, Math.min(255, v - 6))
      img.data[idx + 3] = 255
    }
  }
  rx.putImageData(img, 0, 0)
  const rock = new T.CanvasTexture(rc)
  rock.wrapS = rock.wrapT = T.RepeatWrapping
  rock.colorSpace = T.SRGBColorSpace

  // 2) Feathered coastal mangrove-palm leaf cluster alpha card (256×256)
  const fc = document.createElement('canvas')
  fc.width = 256
  fc.height = 256
  const fx = fc.getContext('2d')!
  fx.clearRect(0, 0, 256, 256)
  // Central stem
  fx.strokeStyle = '#5f7337'
  fx.lineWidth = 6
  fx.lineCap = 'round'
  fx.beginPath()
  fx.moveTo(128, 246)
  fx.quadraticCurveTo(132, 130, 128, 18)
  fx.stroke()
  // Paired botanical leaflets with natural overlap & midrib highlights (no solid blobs)
  const leafPalette = ['#688d42', '#7a9e49', '#537c3f', '#89a74c', '#477041']
  for (let i = 0; i < 15; i++) {
    const t = i / 14
    const y = 228 - t * 198
    const len = 54 + Math.sin(t * Math.PI) * 58
    const w = 13 + Math.sin(t * Math.PI) * 7
    for (const side of [-1, 1]) {
      fx.save()
      fx.translate(128, y)
      fx.rotate(side * (0.48 + (1 - t) * 0.36 + (rnd() - 0.5) * 0.14))
      fx.fillStyle = leafPalette[(i + (side > 0 ? 1 : 0)) % leafPalette.length]
      fx.beginPath()
      fx.moveTo(0, 0)
      fx.quadraticCurveTo(side * len * 0.45, -w, side * len, -w * 0.25)
      fx.quadraticCurveTo(side * len * 0.52, w * 0.9, 0, 2)
      fx.closePath()
      fx.fill()
      fx.strokeStyle = '#9db559'
      fx.lineWidth = 1.6
      fx.beginPath()
      fx.moveTo(0, 0)
      fx.lineTo(side * len * 0.82, -w * 0.18)
      fx.stroke()
      fx.restore()
    }
  }
  const frond = new T.CanvasTexture(fc)
  frond.colorSpace = T.SRGBColorSpace
  isletTextures = { rock, frond }
  return isletTextures
}

function buildMakeshiftRaft() {
  const root = new T.Group()
  const m = new SalvageMesh()
  // 6 weathered driftwood logs of organic lengths & radii, dark wet lower hull underwater.
  const xs = [-0.52, -0.31, -0.1, 0.11, 0.32, 0.52]
  const lens = [1.34, 1.56, 1.62, 1.54, 1.48, 1.28]
  const rads = [0.098, 0.108, 0.112, 0.106, 0.102, 0.095]
  const tones = ['#966b47', '#ac8158', '#8b6241', '#b48a61', '#9f754f', '#89603f']
  for (let i = 0; i < 6; i++) {
    const first = m.vertexCount
    const zShift = (i % 2 === 0 ? -0.04 : 0.03) + (i === 2 ? 0.05 : 0)
    m.cyl(tones[i], 'wood', [xs[i], -0.015, zShift], rads[i], lens[i], 10, rads[i] * 0.94, [
      Math.PI / 2,
      0,
      (i - 2.5) * 0.018,
    ])
    // Darken wet underwater belly so the waterline reads seamlessly.
    m.shade(first, (_x, y) => (y < 0.01 ? 0.52 + Math.max(0, y + 0.12) * 2.2 : 0.96 + y * 0.35))
  }
  // Two transverse cross-stringers + uneven lashed deck slats.
  for (const sz of [-0.46, 0.44]) {
    m.roundedBox('#7f583a', 'wood', [0, 0.082, sz], [1.22, 0.052, 0.105], 0.014, 1)
    for (const sx of [-0.44, -0.1, 0.24, 0.46]) {
      addTorus(m, '#c7a776', 'hemp', [sx, 0.045, sz], 0.072, 0.018, 7, 12, [0, Math.PI / 2, 0])
    }
  }
  // Extra center platform planks where the survivor stands stably.
  for (let j = -2; j <= 2; j++) {
    const col = j % 2 ? '#b88e64' : '#a47952'
    m.roundedBox(col, 'wood', [0.04, 0.102, j * 0.155], [0.92, 0.028, 0.132], 0.008, 1, [
      0,
      (j - 0.5) * 0.014,
      0,
    ])
  }
  // Broken driftwood stub mast + hemp lashing collar on aft-left corner.
  m.cyl('#7a5438', 'wood', [-0.36, 0.54, -0.44], 0.044, 1.04, 9, 0.029, [0.06, 0, -0.09])
  addTorus(m, '#cfb080', 'hemp', [-0.36, 0.16, -0.44], 0.062, 0.018, 6, 12, [Math.PI / 2, 0, 0])
  m.cyl('#876042', 'wood', [-0.14, 0.9, -0.44], 0.022, 0.54, 7, 0.016, [0, 0, Math.PI / 2 - 0.12])
  // Small battered crate + water canteen + angled rescue oar.
  m.roundedBox('#8f6644', 'wood', [0.36, 0.185, -0.34], [0.27, 0.2, 0.23], 0.014, 1, [0, 0.22, 0])
  m.roundedBox(rust, 'metal', [0.36, 0.188, -0.34], [0.285, 0.032, 0.245], 0.006, 1, [0, 0.22, 0])
  m.cyl('#3684b5', 'metal', [0.24, 0.16, -0.14], 0.055, 0.14, 10)
  m.cyl('#d67c32', 'metal', [0.24, 0.24, -0.14], 0.024, 0.03, 8)
  // Rescue oar tucked across starboard logs.
  m.cyl('#b58b60', 'wood', [0.43, 0.13, 0.14], 0.019, 1.12, 8, 0.018, [Math.PI / 2 - 0.06, 0.15, 0.08])
  m.roundedBox('#c79c6d', 'wood', [0.51, 0.11, 0.66], [0.11, 0.018, 0.34], 0.006, 1, [0.06, 0.15, 0])

  const raftMesh = m.mesh()
  raftMesh.castShadow = false
  raftMesh.receiveShadow = true
  root.add(raftMesh)

  // Fluttering coral-cream stitched cloth distress pennant (animated gently in castaway.ts).
  const flagGeo = new T.PlaneGeometry(0.48, 0.28, 6, 2)
  flagGeo.translate(0.24, 0, 0)
  const flagMat = new T.MeshLambertMaterial({ color: '#e66e46', side: T.DoubleSide })
  const flag = new T.Mesh(flagGeo, flagMat)
  flag.position.set(-0.37, 0.87, -0.44)
  flag.rotation.y = 0.25
  flag.name = 'sway-flag'
  root.add(flag)

  root.userData = { washX: 0.86, washZ: 0.72, standY: 0.115, standX: 0.04, standZ: 0.08 }
  return root
}

function buildRockyIslet() {
  const root = new T.Group()
  const { rock, frond } = ensureIsletTextures()

  // 1) Continuous submerged-to-emergent sandbar & coastal rock base (no abrupt seam at waterline!).
  const rings = 11
  const segs = 28
  const positions: number[] = []
  const colors: number[] = []
  const uvs: number[] = []
  const indices: number[] = []
  const colWet = new T.Color('#47524f')
  const colShore = new T.Color('#8a7e68')
  const colSand = new T.Color('#e2c896')
  const colSunSand = new T.Color('#eed8aa')
  const col = new T.Color()

  // Profile [radiusFactor, y] from underwater skirt up to gentle sandbar crown.
  const profile: readonly [number, number][] = [
    [1.36, -0.68],
    [1.22, -0.44],
    [1.08, -0.22],
    [0.98, -0.05],
    [0.91, 0.06],
    [0.82, 0.14],
    [0.7, 0.19],
    [0.54, 0.22],
    [0.36, 0.235],
    [0.18, 0.24],
    [0.0, 0.245],
  ]
  const shapeR = (a: number) =>
    1 +
    0.14 * Math.sin(a * 2 + 0.5) +
    0.09 * Math.cos(a * 3 - 0.9) +
    0.05 * Math.sin(a * 5 + 1.4)

  for (let i = 0; i < rings; i++) {
    const [rf, baseY] = profile[i]
    for (let j = 0; j < segs; j++) {
      const a = (j / segs) * Math.PI * 2
      const lobe = shapeR(a)
      const rx = 0.98 * rf * lobe
      const rz = 0.84 * rf * lobe
      const x = Math.cos(a) * rx
      const z = Math.sin(a) * rz
      // Gentle natural rise toward back (-Z) rock bank, flat warm sand terrace toward front (+Z).
      const terrace = rf < 0.78 ? Math.max(0, -z) * 0.08 : 0
      const ripple = 0.015 * Math.sin(a * 4 + i * 0.9) * Math.min(1, rf * 1.4)
      const y = baseY + terrace + ripple
      positions.push(x, y, z)
      uvs.push(x * 0.9 + 0.5, z * 0.9 + 0.5)
      if (y < -0.04) col.copy(colWet).lerp(colShore, Math.max(0, (y + 0.52) / 0.48))
      else if (y < 0.11) col.copy(colShore).lerp(colSand, (y + 0.04) / 0.15)
      else col.copy(colSand).lerp(colSunSand, Math.min(1, (y - 0.11) / 0.14))
      colors.push(col.r, col.g, col.b)
    }
  }
  for (let i = 0; i < rings - 1; i++) {
    for (let j = 0; j < segs; j++) {
      const k = (j + 1) % segs
      const a = i * segs + j
      const b = i * segs + k
      const c = (i + 1) * segs + k
      const d = (i + 1) * segs + j
      indices.push(a, c, b, a, d, c)
    }
  }
  const baseGeo = new T.BufferGeometry()
  baseGeo.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  baseGeo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  baseGeo.setAttribute('uv', new T.Float32BufferAttribute(uvs, 2))
  baseGeo.setIndex(indices)
  baseGeo.computeVertexNormals()
  const rockMat = new T.MeshLambertMaterial({ map: rock, vertexColors: true })
  const isletMesh = new T.Mesh(baseGeo, rockMat)
  isletMesh.receiveShadow = true
  root.add(isletMesh)

  // 2) Stratified weathered coastal rock outcrop on aft-left ridge (curved organic displaced spheres).
  function addBoulder(
    cx: number,
    cy: number,
    cz: number,
    sx: number,
    sy: number,
    sz: number,
    seed: number,
  ) {
    const geo = new T.IcosahedronGeometry(1, 2)
    const pos = geo.getAttribute('position')
    const cols: number[] = []
    const uvAttr: number[] = []
    const v = new T.Vector3()
    const dark = new T.Color('#5a5a52')
    const mid = new T.Color('#8a8372')
    const moss = new T.Color('#6f854d')
    const warm = new T.Color('#b0a186')
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i)
      const n =
        1 +
        0.16 * Math.sin(v.x * 3.1 + seed) * Math.cos(v.z * 2.7 - seed) +
        0.09 * Math.sin(v.y * 5.2 + seed * 1.7)
      // Flatten underside & create stepped coastal weathering ridge.
      const vy = v.y < 0 ? v.y * 0.58 : v.y * (1 + 0.08 * Math.sin(v.x * 4))
      v.set(v.x * sx * n, vy * sy * n, v.z * sz * n)
      pos.setXYZ(i, v.x, v.y, v.z)
      uvAttr.push(v.x * 1.4 + 0.5, v.y * 1.8 + v.z * 0.9)
      const h = (v.y / sy + 0.6) / 1.6
      col.copy(dark).lerp(mid, Math.max(0, Math.min(1, h)))
      if (h > 0.62) col.lerp(v.x < 0 ? moss : warm, Math.min(0.65, (h - 0.62) * 1.8))
      cols.push(col.r, col.g, col.b)
    }
    geo.setAttribute('color', new T.Float32BufferAttribute(cols, 3))
    geo.setAttribute('uv', new T.Float32BufferAttribute(uvAttr, 2))
    geo.computeVertexNormals()
    const mesh = new T.Mesh(geo, rockMat)
    mesh.position.set(cx, cy, cz)
    root.add(mesh)
  }
  addBoulder(-0.34, 0.34, -0.34, 0.38, 0.31, 0.32, 1.3)
  addBoulder(-0.02, 0.27, -0.44, 0.27, 0.22, 0.25, 3.7)
  addBoulder(-0.56, 0.16, -0.1, 0.24, 0.17, 0.22, 5.1)
  addBoulder(0.45, 0.14, -0.34, 0.19, 0.13, 0.18, 7.2)

  // 3) Gnarled leaning coastal mangrove-palm shrub + feathered botanical leaf fronds (Session 71 look!).
  const tree = new Model()
  const trunkPts: Point[] = [
    [-0.24, 0.16, -0.32],
    [-0.29, 0.48, -0.36],
    [-0.24, 0.78, -0.28],
    [-0.14, 1.02, -0.18],
  ]
  for (let i = 0; i < trunkPts.length - 1; i++) {
    const r0 = 0.064 - i * 0.015
    const r1 = 0.049 - i * 0.014
    tree.rod(i === 0 ? '#5b4837' : '#735c46', trunkPts[i], trunkPts[i + 1], r0, 8, r1)
  }
  // Curved arching roots gripping the rock & damp sand.
  for (const [rx, rz] of [
    [-0.44, -0.24],
    [-0.1, -0.46],
    [-0.14, -0.16],
  ]) {
    tree.rope('#5e4b3a', [[-0.26, 0.32, -0.33], [(rx - 0.26) * 0.55, 0.28, (rz - 0.33) * 0.55], [rx, 0.12, rz]], 0.021, false, 6)
  }
  // Secondary branch fork
  tree.rod('#78614a', [-0.26, 0.68, -0.32], [-0.46, 0.9, -0.28], 0.028, 7, 0.012)
  // Washed-up driftwood limb on shore
  tree.rod('#8a7054', [0.32, 0.19, 0.28], [0.64, 0.12, 0.06], 0.032, 7, 0.02)
  const treeMesh = tree.mesh()
  treeMesh.castShadow = false
  root.add(treeMesh)

  const canopy = new T.Group()
  canopy.position.set(-0.14, 1.0, -0.18)
  canopy.name = 'sway-canopy'
  const frondMat = new T.MeshLambertMaterial({
    map: frond,
    alphaTest: 0.38,
    side: T.DoubleSide,
  })
  const frondGeo = new T.PlaneGeometry(0.56, 0.66, 3, 4)
  // Give each frond a gentle natural botanical arch along its length.
  const fPos = frondGeo.getAttribute('position')
  for (let i = 0; i < fPos.count; i++) {
    const x = fPos.getX(i)
    const y = fPos.getY(i) + 0.33
    const t = y / 0.66
    const bend = -0.14 * t * t
    const cup = -0.04 * (x * x) * 4
    fPos.setXYZ(i, x, y, bend + cup)
  }
  frondGeo.computeVertexNormals()
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2 + (i % 2) * 0.18
    const leaf = new T.Mesh(frondGeo, frondMat)
    leaf.rotation.order = 'YXZ'
    leaf.rotation.y = a
    leaf.rotation.x = 0.72 + (i % 3) * 0.16
    const sc = 0.85 + (i % 3) * 0.15
    leaf.scale.set(sc, sc, sc)
    canopy.add(leaf)
  }
  // Smaller side tuft on the fork branch
  const sideTuft = new T.Group()
  sideTuft.position.set(-0.32, -0.12, -0.1)
  for (let i = 0; i < 5; i++) {
    const leaf = new T.Mesh(frondGeo, frondMat)
    leaf.rotation.order = 'YXZ'
    leaf.rotation.y = (i / 5) * Math.PI * 2 + 0.4
    leaf.rotation.x = 0.8 + (i % 2) * 0.18
    leaf.scale.setScalar(0.62)
    sideTuft.add(leaf)
  }
  canopy.add(sideTuft)
  root.add(canopy)

  root.userData = { washX: 1.04, washZ: 0.9, standY: 0.215, standX: 0.18, standZ: 0.12 }
  return root
}

function buildLifeboat() {
  const root = new T.Group()

  // 1) Smooth double-ended lofted fiberglass-and-timber salvage skiff hull.
  const slices = 16
  const girth = 11
  const positions: number[] = []
  const colors: number[] = []
  const indices: number[] = []
  const colKeel = new T.Color('#344e52')
  const colHull = new T.Color('#e6d9ba')
  const colBand = new T.Color('#d95938')
  const colGunwale = new T.Color('#785134')
  const col = new T.Color()

  for (let i = 0; i <= slices; i++) {
    const u = (i / slices) * 2 - 1 // -1 (stern) .. +1 (bow)
    const x = u * 0.94
    const beam = 0.46 * Math.pow(Math.max(0, 1 - u * u), 0.56)
    const sheer = 0.27 + 0.1 * u * u
    const keel = -0.2 + 0.14 * u * u
    for (let j = 0; j < girth; j++) {
      const v = (j / (girth - 1)) * 2 - 1 // -1 port .. +1 starboard
      const absV = Math.abs(v)
      const flare = absV < 0.72 ? Math.pow(absV / 0.72, 0.75) * 0.92 : 0.92 + (absV - 0.72) * 0.29
      const z = Math.sign(v) * beam * flare
      const y = keel + (sheer - keel) * Math.pow(absV, 1.55)
      positions.push(x, y, z)
      if (absV > 0.92) col.copy(colGunwale)
      else if (absV > 0.76) col.copy(colBand)
      else if (absV > 0.46) col.copy(colHull)
      else col.copy(colKeel).lerp(colHull, absV / 0.46)
      // Subtle weathered darkening near bow/stern waterline.
      const wear = 0.88 + 0.12 * (1 - u * u)
      colors.push(col.r * wear, col.g * wear, col.b * wear)
    }
  }
  for (let i = 0; i < slices; i++) {
    for (let j = 0; j < girth - 1; j++) {
      const a = i * girth + j
      const b = (i + 1) * girth + j
      const c = (i + 1) * girth + j + 1
      const d = i * girth + j + 1
      indices.push(a, b, c, a, c, d)
    }
  }
  const hullGeo = new T.BufferGeometry()
  hullGeo.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  hullGeo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  hullGeo.setIndex(indices)
  hullGeo.computeVertexNormals()
  const hullMat = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide })
  const hullMesh = new T.Mesh(hullGeo, hullMat)
  hullMesh.receiveShadow = true
  root.add(hullMesh)

  // 2) Interior wooden floorboards, thwarts (benches), coiled rescue rope, oar & brass storm lantern.
  const m = new SalvageMesh()
  for (let s = -2; s <= 2; s++) {
    m.roundedBox(s % 2 ? '#a47952' : '#946a45', 'wood', [0, 0.03, s * 0.088], [1.14, 0.024, 0.072], 0.006, 1)
  }
  // Bow & stern thwarts
  m.roundedBox('#b2865b', 'wood', [-0.42, 0.21, 0], [0.19, 0.032, 0.66], 0.008, 1)
  m.roundedBox('#b2865b', 'wood', [0.42, 0.21, 0], [0.19, 0.032, 0.66], 0.008, 1)
  // Coiled hemp rescue line resting on bow seat
  for (let r = 0; r < 2; r++) {
    addTorus(m, '#cbb080', 'hemp', [0.44, 0.245 + r * 0.022, 0.14], 0.075 - r * 0.015, 0.018, 6, 12, [
      Math.PI / 2,
      0,
      0,
    ])
  }
  // Short stern lantern post + brass storm lantern & glowing amber glass
  m.cyl('#785236', 'wood', [-0.74, 0.48, 0], 0.026, 0.44, 8, 0.022)
  m.cyl(brass, 'metal', [-0.74, 0.66, 0], 0.055, 0.03, 10)
  m.cyl('#ffcf63', 'canvas', [-0.74, 0.72, 0], 0.044, 0.095, 10)
  m.cyl(brass, 'metal', [-0.74, 0.78, 0], 0.06, 0.025, 10, 0.025)
  // Orange distress buoy tied at the starboard gunwale
  addTorus(m, '#e66033', 'canvas', [-0.28, 0.24, 0.41], 0.095, 0.034, 8, 14, [0.4, 0, 0.2])
  // Weathered paddle lying along port side
  m.cyl('#ba9064', 'wood', [0.05, 0.26, -0.34], 0.018, 1.06, 8, 0.016, [0, 0, Math.PI / 2 + 0.04])
  m.roundedBox('#cca171', 'wood', [0.58, 0.28, -0.34], [0.3, 0.018, 0.1], 0.006, 1, [0.1, 0, 0.04])
  // Metal oarlocks
  for (const sz of [-1, 1]) {
    m.cyl(steel, 'metal', [0.02, 0.295, sz * 0.44], 0.014, 0.06, 8)
  }

  const fitMesh = m.mesh()
  fitMesh.castShadow = false
  fitMesh.receiveShadow = true
  root.add(fitMesh)

  root.userData = { washX: 0.96, washZ: 0.56, standY: 0.05, standX: -0.02, standZ: 0.0 }
  return root
}

const builders = [buildMakeshiftRaft, buildRockyIslet, buildLifeboat] as const

export function castawayCraftModel(kind: number) {
  const build = builders[kind] ?? builders[0]
  const craft = build()
  craft.traverse((node) => {
    node.layers.enable(1)
  })
  return craft
}
