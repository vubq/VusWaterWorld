import * as T from 'three'

// Build the trail once per hull change. One texel = one hull SDF sample.
// The extra space on the right lets the wake run past the edge of the SDF.
export function wakeField(size: number, span: number) {
  const scale = size / span
  const width = size + Math.ceil(6 * scale)
  const bytes = new Uint8Array(width * size * 2)
  const texture = new T.DataTexture(bytes, width, size, T.RGFormat)
  texture.magFilter = texture.minFilter = T.LinearFilter
  const extent = new T.Vector2(width / scale, span)

  function update(sdf: Uint8Array, overhang: number) {
    bytes.fill(0)
    const waterline = (overhang + 0.5) * 127.5
    const solid = (x: number, z: number) => x >= 0 && x < size && sdf[z * size + x] <= waterline
    // Red marks the churned lane behind each immersed row, even on a single
    // tile jetty. Green fans out from real trailing corners on either side.
    for (let z = 1; z < size - 1; z++) {
      let stern = -width
      for (let x = 0; x < width - 1; x++) {
        if (solid(x, z)) {
          stern = x
          continue
        }
        const d = (x - stern) / scale
        if (d >= 5.5) continue
        const fade = (1 - d / 5.5) ** 2
        bytes[2 * (z * width + x)] = Math.round(255 * fade)
        for (const side of [-1, 1]) {
          // Look inward past the rounded float cap and test for an exposed flank.
          if (solid(stern - 2, z + side) || solid(stern, z + side)) continue
          const centre = z + side * (0.03 + d * 0.115) * scale
          const radius = (0.33 + d * 0.125) * scale
          for (
            let j = Math.max(1, Math.ceil(centre - radius));
            j <= Math.min(size - 2, centre + radius);
            j++
          ) {
            if (solid(x, j)) continue
            const k = 2 * (j * width + x) + 1
            const w = 1 - ((j - centre) / radius) ** 2
            bytes[k] = Math.max(bytes[k], Math.round(255 * w * w * fade))
          }
        }
      }
    }
    texture.needsUpdate = true
  }
  return { texture, extent, update }
}
