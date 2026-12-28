import * as T from 'three'

// Public HUD contract uses CSS pixels; paint coordinates start at (0,0) for each region.
interface Region {
  opacity?: number
  textureHeight?: number
  id: string
  stamp: string
  x: number
  y: number
  w: number
  h: number
  paint(ctx: CanvasRenderingContext2D): void
}
export type HudFrame = (
  width: number,
  height: number,
) => {
  regions: readonly Region[]
  overlay?: readonly Region[]
  preview?: {
    person: number
    angle: number
    inset: number
    look?: {
      sex: number
      skin: number
      hair: number
      style: number
      face: number
      beard: number
      build: number
      shirt: number
    } | null
    waving?: boolean
  }
}

interface Tile {
  source: T.CanvasTexture
  ctx: CanvasRenderingContext2D
  stamp?: string
  w: number
  h: number
  x: number
  y: number
  left: number
  top: number
  drawnHeight: number
  epoch: number
}
function tile(): Tile {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 1
  const ctx = canvas.getContext('2d')
  if (!ctx) throw Error('Không thể tạo bề mặt vẽ giao diện')
  // This source stays on the CPU. copyTextureToTexture uploads only changed rectangles,
  // so the rest of the atlas and world framebuffer are not uploaded or read back.
  return {
    source: new T.CanvasTexture(canvas),
    ctx,
    w: 0,
    h: 0,
    x: NaN,
    y: NaN,
    left: 0,
    top: 0,
    drawnHeight: NaN,
    epoch: -1,
  }
}
// Try a few shelf widths. Pack in height order, one transparent texel per edge;
// typically the opening HUD occupies ~70k CSS texels, not a screen-sized bitmap.
function pack(items: Tile[], max: number) {
  const sorted = items.slice().sort((a, b) => b.ctx.canvas.height - a.ctx.canvas.height)
  const widest = Math.max(...sorted.map((t) => t.ctx.canvas.width + 2))
  const area = sorted.reduce((sum, t) => sum + (t.ctx.canvas.width + 2) * (t.ctx.canvas.height + 2), 0)
  let bestArea = Infinity,
    rw = 0,
    rh = 0,
    result: number[] = []
  const root = Math.sqrt(area)
  for (const width of new Set(
    [widest, root, 1.35 * root, 1.7 * root, max].map((v) =>
      Math.min(max, Math.max(widest, Math.ceil(v))),
    ),
  )) {
    let x = 0,
      y = 0,
      h = 0,
      used = 0
    const slots: number[] = []
    for (const t of sorted) {
      const w = t.ctx.canvas.width + 2,
        th = t.ctx.canvas.height + 2
      if (x > 0 && x + w > width) {
        y += h
        x = 0
        h = 0
      }
      slots.push(x + 1, y + 1)
      x += w
      h = Math.max(h, th)
      used = Math.max(used, x)
    }
    const height = y + h
    if (height <= max && used * height < bestArea) {
      bestArea = used * height
      rw = used
      rh = height
      result = slots
    }
  }
  if (!rw || !rh) throw Error('Bộ nhớ giao diện vượt giới hạn GPU')
  sorted.forEach((t, i) => {
    t.left = result[i * 2]
    t.top = result[i * 2 + 1]
  })
  return [rw, rh]
}
export function createCanvasUi(renderer: T.WebGLRenderer) {
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(0, 1, 1, 0, 0.1, 2)
  camera.position.z = 1
  const newMaterial = () =>
    new T.MeshBasicMaterial({
      transparent: true,
      vertexColors: true,
      depthTest: false,
      depthWrite: false,
      toneMapped: false,
      fog: false,
    })
  let material = newMaterial()
  let geometry = new T.BufferGeometry(),
    capacity = 0
  let position: T.BufferAttribute, tint: T.BufferAttribute, uv: T.BufferAttribute
  const mesh = new T.Mesh(geometry, material)
  mesh.frustumCulled = false
  scene.add(mesh)
  let atlas: T.DataTexture | undefined,
    aw = 0,
    ah = 0,
    epoch = 0,
    contextDirty = false
  const tiles = new Map<string, Tile>(),
    dst = new T.Vector2(),
    ordered: Tile[] = []
  let lastFrame: readonly Region[] | undefined,
    lastRatio = NaN,
    w0 = 0,
    h0 = 0,
    lastEpoch = -1
  const contextRestored = () => {
    // The lost context already reclaimed every GPU allocation. Do not dispatch
    // a disposal against stale resource handles on the restored context.
    atlas = undefined
    aw = ah = capacity = 0
    mesh.material = material = newMaterial()
    mesh.geometry = geometry = new T.BufferGeometry()
    contextDirty = true
    lastFrame = undefined
  }
  renderer.domElement.addEventListener('webglcontextrestored', contextRestored)
  function grow(n: number) {
    if (n <= capacity) return
    capacity = Math.max(16, 2 ** Math.ceil(Math.log2(n)))
    const next = new T.BufferGeometry()
    position = new T.BufferAttribute(new Float32Array(capacity * 12), 3).setUsage(T.DynamicDrawUsage)
    uv = new T.BufferAttribute(new Float32Array(capacity * 8), 2).setUsage(T.DynamicDrawUsage)
    const index = []
    for (let i = 0; i < capacity; i++) {
      const k = i * 4
      index.push(k, k + 1, k + 2, k, k + 2, k + 3)
    }
    tint = new T.BufferAttribute(new Float32Array(capacity * 16).fill(1), 4).setUsage(T.DynamicDrawUsage)
    next.setAttribute('color', tint)
    next.setAttribute('position', position)
    next.setAttribute('uv', uv)
    next.setIndex(index)
    mesh.geometry = next
    geometry.dispose()
    geometry = next
  }
  function clearAtlas() {
    atlas?.dispose()
    atlas = undefined
    material.map = null
    aw = ah = 0
  }
  function render() {
    if (!atlas) return
    const clear = renderer.autoClear
    renderer.autoClear = false
    try {
      renderer.render(scene, camera)
    } finally {
      renderer.autoClear = clear
    }
  }
  function draw(w: number, h: number, regions: readonly Region[]) {
    if (w < 1 || h < 1) return
    const ratio = Math.min(2, Math.max(0.25, Math.round(renderer.getPixelRatio() * 4) / 4))
    if (lastFrame === regions && ratio === lastRatio && lastEpoch === epoch && w === w0 && h === h0) {
      render()
      return
    }
    const resized = w !== w0 || h !== h0
    if (resized) {
      camera.right = w
      camera.top = h
      camera.updateProjectionMatrix()
    }
    lastFrame = regions
    lastRatio = ratio
    lastEpoch = epoch
    w0 = w
    h0 = h
    const live = regions.filter(
      (r) => r.w > 0 && r.h > 0 && r.x + r.w > 0 && r.y + r.h > 0 && r.x < w && r.y < h,
    )
    if (!live.length) {
      for (const t of tiles.values()) t.source.dispose()
      tiles.clear()
      ordered.length = 0
      clearAtlas()
      return
    }
    // Cap a heavily populated or unusually large viewport to the device texture limit.
    const max = renderer.capabilities.maxTextureSize
    const area = live.reduce((v, r) => v + (r.w + 2) * ((r.textureHeight ?? r.h) + 2), 0)
    const scale = Math.min(
      ratio,
      max / Math.sqrt(4 * area),
      ...live.map((r) => (max - 2) / Math.max(r.w, r.textureHeight ?? r.h)),
    )
    let repack = contextDirty || !atlas || tiles.size !== live.length
    contextDirty = false
    const next: Tile[] = [],
      seen = new Set<string>(),
      changed = new Set<Tile>()
    for (const r of live) {
      seen.add(r.id)
      let t = tiles.get(r.id)
      if (!t) {
        t = tile()
        tiles.set(r.id, t)
        repack = true
      }
      next.push(t)
      const textureHeight = r.textureHeight ?? r.h
      const width = Math.max(1, Math.ceil(r.w * scale)),
        height = Math.max(1, Math.ceil(textureHeight * scale)),
        ctx = t.ctx
      const changedSize = ctx.canvas.width !== width || ctx.canvas.height !== height
      if (changedSize) {
        ctx.canvas.width = width
        ctx.canvas.height = height
        repack = true
      }
      if (
        changedSize ||
        t.stamp !== r.stamp ||
        t.w !== r.w ||
        t.h !== textureHeight ||
        t.epoch !== epoch
      ) {
        ctx.setTransform(1, 0, 0, 1, 0, 0)
        ctx.clearRect(0, 0, width, height)
        ctx.save()
        try {
          ctx.setTransform(width / r.w, 0, 0, height / textureHeight, 0, 0)
          r.paint(ctx)
        } finally {
          ctx.restore()
        }
        t.stamp = r.stamp
        if (t.w !== r.w || t.h !== textureHeight) t.x = NaN // fractional CSS resize may keep the same texel count
        t.w = r.w
        t.h = textureHeight
        t.epoch = epoch
        changed.add(t)
      }
    }
    for (const [id, t] of tiles)
      if (!seen.has(id)) {
        t.source.dispose()
        tiles.delete(id)
        repack = true
      }
    if (repack) {
      const [width, height] = pack(next, max)
      // Reallocation clears gutters; path applies only on a topology/DPR change.
      clearAtlas()
      aw = width
      ah = height
      atlas = new T.DataTexture(null, aw, ah, T.RGBAFormat, T.UnsignedByteType)
      // Allocate immutable storage only, then fill from region canvases below.
      atlas.source.dataReady = false
      atlas.colorSpace = T.SRGBColorSpace
      atlas.minFilter = atlas.magFilter = T.LinearFilter
      atlas.generateMipmaps = false
      atlas.flipY = true
      atlas.needsUpdate = true
      material.map = atlas
      for (const t of next) changed.add(t)
    }
    for (const t of changed) {
      dst.set(t.left, ah - t.top - t.ctx.canvas.height)
      renderer.copyTextureToTexture(t.source, atlas!, null, dst)
    }
    const grew = next.length > capacity
    if (grew) grow(next.length)
    let tintChanged = grew,
      posChanged = resized || grew,
      uvChanged = grew || repack
    for (let i = 0; i < next.length; i++) {
      const t = next[i],
        r = live[i],
        i4 = i * 4,
        order = ordered[i] !== t
      const opacity = Math.fround(r.opacity ?? 1)
      if (tint.getW(i4) !== opacity) {
        for (let j = 0; j < 4; j++) tint.setW(i4 + j, opacity)
        tintChanged = true
      }
      // Crop from the bottom without resizing, repainting or repacking the atlas.
      const cropChanged = t.drawnHeight !== r.h
      t.drawnHeight = r.h
      if (order || grew || resized || repack || cropChanged || t.x !== r.x || t.y !== r.y) {
        t.x = r.x
        t.y = r.y
        const l = r.x,
          b = h - r.y - r.h,
          rx = r.x + r.w,
          top = h - r.y
        position.setXYZ(i4, l, b, 0)
        position.setXYZ(i4 + 1, rx, b, 0)
        position.setXYZ(i4 + 2, rx, top, 0)
        position.setXYZ(i4 + 3, l, top, 0)
        posChanged = true
      }
      if (order || grew || repack || cropChanged) {
        const l = t.left / aw,
          rx = (t.left + t.ctx.canvas.width) / aw,
          top = 1 - t.top / ah,
          b = top - (t.ctx.canvas.height * (r.h / t.h)) / ah
        uv.setXY(i4, l, b)
        uv.setXY(i4 + 1, rx, b)
        uv.setXY(i4 + 2, rx, top)
        uv.setXY(i4 + 3, l, top)
        uvChanged = true
      }
      ordered[i] = t
    }
    ordered.length = next.length
    if (tintChanged) tint.needsUpdate = true
    if (posChanged) position.needsUpdate = true
    if (uvChanged) uv.needsUpdate = true
    geometry.setDrawRange(0, next.length * 6)
    render()
  }
  return {
    draw,
    invalidatePaint() {
      epoch++
    },
    dispose() {
      renderer.domElement.removeEventListener('webglcontextrestored', contextRestored)
      clearAtlas()
      geometry.dispose()
      material.dispose()
      for (const t of tiles.values()) t.source.dispose()
      tiles.clear()
    },
  }
}
