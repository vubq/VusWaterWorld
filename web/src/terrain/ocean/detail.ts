import * as T from 'three'

// Tileable, deterministic detail map. RG holds ripple slopes, B the height field,
// A the distance between the two nearest cell borders for broken foam.
export function waterDetail() {
  const size = 256
  const heights = new Float32Array(size * size)
  const pixels = new Uint8ClampedArray(size * size * 4)
  let seed = 9271
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
  const smooth = (x: number) => x * x * (3 - 2 * x)
  const mix = (a: number, b: number, t: number) => a + (b - a) * t
  for (let cells = 4; cells <= 64; cells *= 2) {
    const noise = Float32Array.from({ length: cells * cells }, random)
    const weight = Math.pow(4 / cells, 0.78)
    const at = (x: number, y: number) => noise[(y % cells) * cells + (x % cells)]
    for (let y = 0; y < size; y++) {
      const v = (y * cells) / size,
        j = Math.floor(v),
        fy = smooth(v - j)
      for (let x = 0; x < size; x++) {
        const u = (x * cells) / size,
          i = Math.floor(u),
          fx = smooth(u - i)
        const a = mix(at(i, j), at(i + 1, j), fx)
        const b = mix(at(i, j + 1), at(i + 1, j + 1), fx)
        heights[y * size + x] += (mix(a, b, fy) - 0.5) * weight
      }
    }
  }
  const cells = 20
  const points = Float32Array.from({ length: cells * cells * 2 }, random)
  const h = (x: number, y: number) => heights[((y + size) % size) * size + ((x + size) % size)]
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const u = (x * cells) / size,
        v = (y * cells) / size
      let first = 10,
        second = 10
      for (let j = Math.floor(v) - 1; j <= Math.floor(v) + 1; j++)
        for (let i = Math.floor(u) - 1; i <= Math.floor(u) + 1; i++) {
          const index = 2 * (((j + cells) % cells) * cells + ((i + cells) % cells))
          const d = (i + points[index] - u) ** 2 + (j + points[index + 1] - v) ** 2
          if (d < first) {
            second = first
            first = d
          } else if (d < second) second = d
        }
      const p = (y * size + x) * 4
      pixels[p] = 128 + 1080 * (h(x + 1, y) - h(x - 1, y))
      pixels[p + 1] = 128 + 1080 * (h(x, y + 1) - h(x, y - 1))
      pixels[p + 2] = 128 + 185 * h(x, y)
      pixels[p + 3] = 255 * (1 - Math.min(1, (Math.sqrt(second) - Math.sqrt(first)) * 2.6))
    }
  const texture = new T.DataTexture(new Uint8Array(pixels.buffer), size, size)
  texture.wrapS = texture.wrapT = T.RepeatWrapping
  texture.generateMipmaps = true
  texture.minFilter = T.LinearMipmapLinearFilter
  texture.magFilter = T.LinearFilter
  texture.needsUpdate = true
  return texture
}
