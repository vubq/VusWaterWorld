import type { OrthographicCamera } from 'three'

// Orthographic view space in deck tiles. Leave the whole object, including
// the horizontal wave displacement, outside the frame on the first sample.
const margin = 1
function edge(p: number, v: number, half: number) {
  if (Math.abs(v) < 1e-6) return Infinity
  return (Math.sign(v) * (half + margin) - p) / v
}

export function outside(camera: OrthographicCamera, x: number, z: number) {
  const m = camera.matrixWorldInverse.elements
  return (
    Math.abs(m[0] * x + m[8] * z + m[12]) > camera.right + margin ||
    Math.abs(m[1] * x + m[9] * z + m[13]) > camera.top + margin
  )
}

export function approach(
  camera: OrthographicCamera,
  x: number,
  z: number,
  dx: number,
  dz: number,
  at: number,
) {
  // Intersect the reverse course with the padded sides of the view. Only
  // compute this once: turning or zooming cannot tow a visible supply.
  const m = camera.matrixWorldInverse.elements
  const u = edge(m[0] * x + m[8] * z + m[12], -m[0] * dx - m[8] * dz, camera.right)
  const v = edge(m[1] * x + m[9] * z + m[13], -m[1] * dx - m[9] * dz, camera.top)
  return { at, span: 0, distance: Math.min(u, v) }
}

// Cover any extra distance in the far field. The derivative at hand-off
// equals the actual speed of the incoming item, including at minimum zoom.
export function leadIn(path: ReturnType<typeof approach>, tick: number) {
  const left = path.at - tick
  if (left <= 0) return Math.min(-left, 0.5)
  if (!path.span) path.span = Math.max(0.1, left)
  const u = Math.min(1, left / path.span)
  return -(left + Math.max(0, path.distance - path.span) * u * u * (2 - u))
}
