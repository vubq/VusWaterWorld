import * as T from 'three'

// Persistent foam in raft-local coordinates. Move the field at a fixed rate,
// independently of camera motion, zoom, and display refresh.
export function foamTrails(span = 21) {
  const size = Math.min(448, Math.round((span * 224) / 21)),
    scale = size / span
  const pixels = new Uint8Array(size * size)
  const texture = new T.DataTexture(pixels, size, size, T.RedFormat)
  texture.magFilter = texture.minFilter = T.LinearFilter
  let last = -1
  // Rim samples store [x, z, bowFace] triples computed from the true hull SDF gradient
  // so arbitrarily shaped / expanded rafts shed wake strictly off real timber edges.
  const rim: number[] = []
  function layout(hull: T.DataTexture, width: number, overhang = 0) {
    rim.length = 0
    const { data, width: n } = hull.image
    if (!data) return
    for (let z = 0; z < n; z += 4)
      for (let x = 0; x < n; x += 4) {
        const d = data[z * n + x] / 127.5 - 0.5 - overhang
        if (d >= 0 && d < 0.24) {
          const gx = data[z * n + Math.min(n - 1, x + 1)] - data[z * n + Math.max(0, x - 1)]
          const gz = data[Math.min(n - 1, z + 1) * n + x] - data[Math.max(0, z - 1) * n + x]
          const len = Math.hypot(gx, gz) || 1
          const bowFace = Math.max(0, -gx / len)
          rim.push(((x + 0.5) / n - 0.5) * width, ((z + 0.5) / n - 0.5) * width, bowFace)
        }
      }
  }
  function stamp(x: number, z: number, radius: number, amount: number) {
    const cx = x * scale + size / 2 - 0.5,
      cz = z * scale + size / 2 - 0.5,
      r = radius * scale
    for (let j = Math.max(1, Math.ceil(cz - r)); j <= Math.min(size - 2, cz + r); j++) {
      for (let i = Math.max(1, Math.ceil(cx - r)); i <= Math.min(size - 2, cx + r); i++) {
        const f = 1 - ((i - cx) ** 2 + (j - cz) ** 2) / (r * r)
        if (f > 0) pixels[j * size + i] = Math.min(255, pixels[j * size + i] + amount * f * f)
      }
    }
  }
  function splash(x: number, z: number) {
    stamp(x, z, 0.57, 255)
    texture.needsUpdate = true
  }
  function reset() {
    pixels.fill(0)
    last = -1
    texture.needsUpdate = true
  }
  function advance(
    t: number,
    windX: number,
    windZ: number,
    drifts: T.Object3D[],
    washRadii: Float32Array,
    waterline: (x: number, z: number) => number,
    headway = 0,
  ) {
    const step = 1 / 15
    if (last < 0) last = t - step
    while (t - last >= step - 1e-8) {
      last += step
      // Upwind interpolation, traversed backwards so all samples are from
      // the previous step. Headway streams persistent wake foam gently aft (+X).
      const move = Math.max(0, headway)
      const dx = Math.min(0.95, Math.max(0, 0.29 * windX + 0.16 * move)),
        dz = Math.min(0.95, Math.max(0, -0.19 * windZ * (1 - 0.4 * Math.min(1, move))))
      const decay = 0.94
      for (let j = 1; j < size - 1; j++)
        for (let i = size - 2; i > 0; i--) {
          const k = j * size + i
          const a = pixels[k] * (1 - dx) + pixels[k - 1] * dx
          const b = pixels[k + size] * (1 - dx) + pixels[k + size - 1] * dx
          pixels[k] = decay * (a * (1 - dz) + b * dz)
        }
      for (let i = 0; i < drifts.length; i++) {
        const obj = drifts[i]
        if (obj.visible) stamp(obj.position.x, obj.position.z, washRadii[i] * 0.85, 7)
      }
      for (let k = 0; k < rim.length; k += 3) {
        const x = rim[k],
          z = rim[k + 1],
          bowFace = rim[k + 2]
        const contact = waterline(x, z)
        if (move > 0.05 && bowFace > 0.35) {
          stamp(x, z, 0.32, Math.max(contact, 0.04) * (105 + 60 * bowFace * Math.min(1.6, move)))
        } else if (contact > 0) {
          stamp(x, z, 0.3, contact * (move > 0.05 ? 105 : 140))
        }
      }
      texture.needsUpdate = true
    }
  }
  return { texture, span, advance, layout, splash, reset }
}
