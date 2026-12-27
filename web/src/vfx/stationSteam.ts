import * as T from 'three'

// One instanced pass, even when several stills are running. No simulation clock here.
export function stationSteam(deck: T.Group) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 64
  const c = canvas.getContext('2d')!
  const g = c.createRadialGradient(32, 32, 1, 32, 32, 32)
  g.addColorStop(0, '#fffce6b0')
  g.addColorStop(0.48, '#fffef680')
  g.addColorStop(1, '#fffdf500')
  c.fillStyle = g
  c.fillRect(0, 0, 64, 64)
  const texture = new T.CanvasTexture(canvas)
  const material = new T.MeshBasicMaterial({
    map: texture,
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
  })
  material.forceSinglePass = true
  const puff = new T.InstancedMesh(new T.PlaneGeometry(1, 1), material, 9)
  puff.frustumCulled = false
  puff.visible = false
  deck.add(puff)
  const matrix = new T.Matrix4()
  let last = 0,
    clock = 0
  return (t: number, speed: number, centres: readonly T.Vector3[]) => {
    clock += Math.min(0.12, t - last) * speed
    last = t
    let n = 0
    for (const p of centres)
      for (let j = 0; j < 3 && n < 9; j++) {
        const phase = (clock * 0.73 + j / 3 + 10 + p.x * 0.23) % 1
        const r = (0.13 + 0.32 * phase) * Math.sin(Math.PI * phase)
        matrix
          .makeRotationX(-0.9)
          .scale(scale.setScalar(r))
          .setPosition(
            p.x - 0.289 + phase * 0.19,
            p.y + 0.78 + phase * 0.53,
            p.z + 0.07 + Math.sin(phase * 5) * 0.032,
          )
        puff.setMatrixAt(n++, matrix)
      }
    puff.visible = n > 0
    puff.count = n
    if (n) puff.instanceMatrix.needsUpdate = true
  }
}
const scale = new T.Vector3()
