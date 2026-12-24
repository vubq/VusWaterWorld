import vertexShader from './shimmer.vert.glsl?raw'
import fragmentShader from './shimmer.frag.glsl?raw'
import * as T from 'three'
export function shimmer() {
  const geo = new T.BufferGeometry(),
    p: number[] = [],
    uv: number[] = []
  for (let i = 0; i < 980; i++) {
    const x = 14 * Math.sin(i * 173.37) * Math.cos(i * 63),
      z = 14 * Math.cos(i * 5.98)
    for (const [a, b] of [
      [-1, 0],
      [0, -1],
      [1, 0],
      [-1, 0],
      [1, 0],
      [0, 1],
      [0, -1],
      [-1, 0],
      [0, 1],
      [0, -1],
      [0, 1],
      [1, 0],
    ]) {
      p.push(x, 0.112, z)
      uv.push(a, b)
    }
  }
  geo.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  return new T.Mesh(
    geo,
    new T.ShaderMaterial({
      uniforms: { time: { value: 0 }, day: { value: 1 } },
      transparent: true,
      depthWrite: false,
      vertexShader,
      fragmentShader,
    }),
  )
}
