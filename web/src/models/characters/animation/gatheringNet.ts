import * as T from 'three'

const around = 12
const depth = 7
const mix = T.MathUtils.lerp

// Stagger successive rows by half a diamond. All cords share one draw call,
// including the doubled drawstring and the corks threaded onto it.
export function gatheringNet() {
  const knots = Array.from({ length: around * depth }, () => new T.Vector3())
  const tip = new T.Vector3()
  const cords: { a: T.Vector3; b: T.Vector3; radius: number; color: string; cork?: boolean }[] = []
  for (let i = 0; i < around; i++)
    cords.push({ a: knots[i], b: knots[(i + 1) % around], radius: 0.016, color: '#ebac55' })
  for (let i = 1; i < around; i += 3)
    cords.push({ ...cords[i], radius: 0.032, color: '#ff782c', cork: true })
  for (let row = 0; row < depth; row++) {
    for (let i = 0; i < around; i++) {
      const a = knots[row * around + i]
      const next = (row + 1) * around
      const j = (i + (row % 2 ? 1 : -1) + around) % around
      cords.push({ a, b: knots[next + i] ?? tip, radius: 0.009, color: '#ffefba' })
      if (row < depth - 1) cords.push({ a, b: knots[next + j], radius: 0.01, color: '#377c78' })
    }
  }
  const mesh = new T.InstancedMesh(
    new T.CylinderGeometry(1, 1, 1, 5, 1, true),
    new T.MeshLambertMaterial(),
    cords.length,
  )
  mesh.name = 'GatheringNet'
  mesh.frustumCulled = false
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  cords.forEach(({ color }, i) => mesh.setColorAt(i, new T.Color(color)))
  const size = new T.Vector3(),
    direction = new T.Vector3(),
    midpoint = new T.Vector3()
  const q = new T.Quaternion(),
    matrix = new T.Matrix4()
  const held = new T.Vector3(),
    other = new T.Vector3(),
    lip = new T.Vector3()
  const center = new T.Vector3(),
    pocket = new T.Vector3()
  function deform(
    right: T.Vector3,
    left: T.Vector3,
    contact: T.Vector3 | null,
    open: number,
    water: number,
    load: number,
    time: number,
    extent: number,
    cargo: T.Vector3,
  ) {
    const sway = Math.sin(time * 4.8)
    other.copy(right).lerp(left, open)
    held.lerpVectors(right, other, 0.5)
    // Slack trails beside the swimmer until the next stroke.
    pocket.set(
      right.x - 0.075 - water * 0.14,
      mix(Math.max(0.18, right.y - 0.34), 0.837 + 0.025 * sway, water),
      right.z + 0.057 * sway - water * 0.34,
    )
    if (contact && open) pocket.lerp(contact, open)
    cargo.lerpVectors(right, pocket, extent)
    tip.copy(pocket)
    tip.y -= mix(0.17, 0.09, water) + 0.09 * open
    tip.z -= 0.23 * water * (1 - open)
    const width = mix(0.116 + load * 0.139, 0.265, open)
    // As the bag trails behind the hand its cross-section turns upright.
    const drag = water * (1 - open)
    const acrossY = -0.16 * drag
    const acrossZ = width * (1 - 0.59 * drag)
    for (let row = 0; row < depth; row++) {
      const t = row / depth
      center.lerpVectors(pocket, tip, T.MathUtils.smoothstep(t, 0.59, 1))
      const fullness = Math.sin(Math.PI * Math.pow(t, 1.5))
      const gather = 1 - T.MathUtils.smoothstep(t, 0, 0.76)
      for (let i = 0; i < around; i++) {
        const angle = ((i + (row % 2) * 0.5) * 2 * Math.PI) / around
        const c = Math.cos(angle),
          s = Math.sin(angle)
        lip.lerpVectors(right, other, (1 - c) / 2)
        // A loose leading edge follows the wave, the near edge sags between
        // the hands. Both grip knots stay exactly on the palm sockets.
        if (s > 0 && contact && open) {
          lip.x += (contact.x - held.x) * open * s
          lip.y += (contact.y - held.y + 0.075) * open * s
          lip.z += (contact.z - held.z + 0.37) * open * s
        }
        lip.y -= Math.abs(s) * (0.035 + (s < 0 ? 0.17 * open : 0))
        lip.z += s * 0.034
        const p = knots[row * around + i]
        p.lerpVectors(center, lip, gather)
        p.x -= c * width * fullness
        p.z += s * fullness * acrossZ
        p.y += s * fullness * acrossY
        p.lerp(right, 1 - extent)
      }
    }
    tip.lerp(right, 1 - extent)
    for (let i = 0; i < cords.length; i++) {
      const { a, b, radius, cork } = cords[i]
      direction.subVectors(b, a)
      const length = direction.length()
      q.setFromUnitVectors(T.Object3D.DEFAULT_UP, direction.normalize())
      midpoint.lerpVectors(a, b, 0.5)
      const r = radius * extent * (cork ? open : 1)
      size.set(r, cork ? Math.min(0.07, length * 0.65) : length + 0.003, r)
      mesh.setMatrixAt(i, matrix.compose(midpoint, q, size))
    }
    mesh.instanceMatrix.needsUpdate = true
  }
  return { mesh, deform }
}
