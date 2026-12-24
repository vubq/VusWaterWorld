import * as T from 'three'
import { fishModel } from '../models/wildlife/shoal'
import { customModel } from '../models/library'

// A manually bound GLB replaces a whole school. Built-in fish share one draw.
export function createWildlife(scene: T.Scene) {
  const schools = Array.from({ length: 3 }, () => customModel('wildlife/shoal'))
  const body = fishModel()
  const fish = new T.InstancedMesh(body.geometry, body.material, 21)
  const pose = new T.Object3D()
  if (schools[0]) {
    for (const school of schools) if (school) scene.add(school)
  } else {
    fish.frustumCulled = false
    scene.add(fish)
  }
  return (t: number) => {
    schools.forEach((school, i) => {
      const heading = i * 2.09 + t * (0.097 + 0.009 * i)
      const depth = 0.69 + 0.24 * Math.sin(heading * 3.4 + i)
      const radius = 5.1 + 0.63 * Math.sin(heading * 2.3 + i)
      if (school) {
        school.position.set(radius * Math.sin(heading), -depth, radius * Math.cos(heading))
        school.rotation.y = heading
        return
      }
      for (let j = 0; j < 7; j++) {
        const id = 7 * i + j
        const a = heading + (j - 3) * 0.061 + 0.018 * Math.sin(2 * t + id)
        const r = radius + 0.39 * Math.sin(7.85 * j) + 0.095 * Math.cos(1.3 * t + id)
        pose.position.set(r * Math.sin(a), -depth + 0.09 * Math.cos(1.8 * t + id), r * Math.cos(a))
        pose.rotation.set(
          0.12 * Math.sin(1.7 * t + id),
          a + 0.14 * Math.sin(t * 8 + id * 3),
          0.08 * Math.cos(2 * t + id),
        )
        pose.scale.setScalar(0.81 + 0.27 * Math.cos(551 * id))
        pose.updateMatrix()
        fish.setMatrixAt(id, pose.matrix)
      }
    })
    fish.instanceMatrix.needsUpdate = true
  }
}
