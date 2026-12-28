import * as T from 'three'

// Signed distance in deck tiles. Rebuilt only after a change to the deck outline.
export function hullField(span = 16) {
  const size = Math.min(1024, span * 16)
  const data = new Uint8Array(size * size)
  const texture = new T.DataTexture(data, size, size, T.RedFormat)
  texture.magFilter = texture.minFilter = T.LinearFilter
  const scale = size / span
  function stamp(x: number, z: number, half: number) {
    const r = (half + 1.51) * scale
    const cx = size / 2 + x * scale - 0.5,
      cz = size / 2 + z * scale - 0.5
    for (let j = Math.max(0, Math.floor(cz - r)); j <= Math.min(size - 1, cz + r); j++) {
      const dz = Math.abs(j - cz) / scale - half
      for (let i = Math.max(0, Math.floor(cx - r)); i <= Math.min(size - 1, cx + r); i++) {
        const dx = Math.abs(i - cx) / scale - half
        const d = Math.sqrt(Math.max(dx, 0) ** 2 + Math.max(dz, 0) ** 2) + Math.min(Math.max(dx, dz), 0)
        const index = j * size + i
        data[index] = Math.min(data[index], Math.max(0, Math.round((d + 0.5) * 127.5)))
      }
    }
  }
  function update(floors: ReadonlyArray<readonly [number, number, number]>) {
    data.fill(255)
    stamp(0, 0, 2.5)
    for (const [, x, z] of floors) stamp(x, z, 0.5)
    texture.needsUpdate = true
  }
  return { texture, span, data, update }
}
