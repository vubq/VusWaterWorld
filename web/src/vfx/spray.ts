import * as T from 'three'

// Four independent splashes, each with a brief ballistic arc for every drop.
export function spray(scene: T.Scene) {
  const events = Array.from({ length: 4 }, () => ({ x: 0, y: 0, z: 0, start: -10, radius: 0 }))
  let cursor = 0
  const drops = new T.InstancedMesh(
    new T.IcosahedronGeometry(1),
    new T.MeshBasicMaterial({ color: 0xd6faff, transparent: true, opacity: 0.82, depthWrite: false }),
    events.length * 18,
  )
  drops.frustumCulled = false
  scene.add(drops)
  const mat = new T.Matrix4()
  function burst(x: number, y: number, z: number, start: number, radius: number) {
    events[cursor] = { x, y, z, start, radius }
    cursor = (cursor + 1) % events.length
  }
  function animate(t: number, day: number) {
    let n = 0
    for (const e of events) {
      const dt = t - e.start
      if (dt > 0.72) continue
      for (let i = 0; i < 18; i++) {
        const a = i * 2.4,
          v = 2.35 + 0.9 * Math.sin(i * 37)
        const y = e.y + dt * (v - 5.1 * dt)
        if (y < -0.13) continue
        const r = e.radius * (0.18 + dt * (1.12 + 0.42 * Math.cos(i * 13)))
        const size = (0.019 + 0.009 * Math.cos(i * 19)) * (1 - dt)
        mat.makeScale(size, size * (1 + Math.abs(v - 10.2 * dt) * 0.57), size)
        mat.setPosition(e.x + r * Math.sin(a), y, e.z + r * Math.cos(a))
        drops.setMatrixAt(n++, mat)
      }
    }
    drops.visible = n > 0
    drops.count = n
    if (n) {
      drops.material.opacity = 0.39 + 0.43 * day
      drops.instanceMatrix.needsUpdate = true
    }
  }
  function clear() {
    for (const e of events) e.start = -10
  }
  return { burst, animate, clear }
}
