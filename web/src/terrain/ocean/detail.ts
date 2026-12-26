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

// A sparse layer of foam fragments travelling with the surface. Bake the
// curved strands once and let mipmaps filter them at oblique angles and zoom.
export function spindrift() {
  const size = 512
  const pixels = new Uint8Array(size * size)
  let seed = 1741
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  for (let i = 0; i < 145; i++) {
    const x = random() * size,
      z = random() * size
    const length = 4 + random() ** 2 * 26
    const bend = (random() - 0.5) * 6,
      slope = (random() - 0.5) * 0.46
    const strength = 105 + 150 * random()
    for (let n = 0; n < length * 1.7; n++) {
      const u = random(),
        d = u - 0.5
      const px = x + d * length
      const pz = z + slope * d * length + bend * d * d + (random() - 0.5) * (random() < 0.76 ? 1 : 6)
      const radius = (0.6 + random() * 1.16) * (1 - 1.9 * d * d)
      for (let row = Math.floor(pz - radius); row <= pz + radius; row++) {
        for (let col = Math.floor(px - radius); col <= px + radius; col++) {
          const j = ((row + size) % size) * size + ((col + size) % size)
          const w = 1 - ((px - col) ** 2 + (pz - row) ** 2) / (radius * radius)
          pixels[j] = Math.max(pixels[j], w * strength)
        }
      }
    }
  }
  const texture = new T.DataTexture(pixels, size, size, T.RedFormat)
  texture.wrapS = texture.wrapT = T.RepeatWrapping
  texture.generateMipmaps = true
  texture.minFilter = T.LinearMipmapLinearFilter
  texture.magFilter = T.LinearFilter
  texture.needsUpdate = true
  return texture
}
