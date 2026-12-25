import * as T from 'three'

// Four tiny splinters per worker, pooled in deck space.
export function woodChips(deck: T.Group) {
  const events = Array.from({ length: 3 }, () => ({ start: -1, x: 0, y: 0, z: 0 }))
  const chips = new T.InstancedMesh(
    new T.BoxGeometry(0.059, 0.017, 0.025),
    new T.MeshLambertMaterial({ color: 0xf4bb70 }),
    events.length * 4,
  )
  chips.frustumCulled = false
  deck.add(chips)
  const matrix = new T.Matrix4()
  function animate(t: number) {
    let count = 0
    for (const e of events) {
      const age = t - e.start
      if (age < 0 || age > 0.34) continue
      for (let i = 0; i < 4; i++) {
        const angle = i * 2.4 + e.z
        const h = age * (1.46 + i * 0.12 - 5.6 * age)
        if (h < 0) continue
        matrix.makeRotationZ(angle + age * 19)
        matrix.setPosition(
          e.x + Math.cos(angle) * age * 0.76,
          e.y + h,
          e.z + Math.sin(angle) * age * 0.76,
        )
        chips.setMatrixAt(count++, matrix)
      }
    }
    chips.visible = count > 0
    chips.count = count
    if (count) chips.instanceMatrix.needsUpdate = true
  }
  return {
    animate,
    hit(worker: number, start: number, x: number, y: number, z: number) {
      events[worker] = { start, x, y, z }
    },
    clear() {
      for (const e of events) e.start = -1
    },
  }
}
