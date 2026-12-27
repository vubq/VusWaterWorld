import type { OrthographicCamera } from 'three'

// Orthographic view space in deck tiles. Leave the whole object, including
// the horizontal wave displacement, outside the frame on the first sample.
const margin = 1

export function outside(camera: OrthographicCamera, x: number, z: number) {
  const m = camera.matrixWorldInverse.elements
  return (
    Math.abs(m[0] * x + m[8] * z + m[12]) > camera.right + margin ||
    Math.abs(m[1] * x + m[9] * z + m[13]) > camera.top + margin
  )
}
