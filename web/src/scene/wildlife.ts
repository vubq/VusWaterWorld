import * as T from 'three'
import { fishModel } from '../models/wildlife/shoal'
import { customModel } from '../models/library'

// Fish schools cruise across world-anchored habitat corridors so the raft glides
// past living ocean wildlife instead of acting as the center of a circling pond.
const span = 28
const lanes = [
  { offset: 4.5, zBase: -4.2, zAmp: 1.9, swimX: -0.18, zFreq: 0.22, phase: 0.4 },
  { offset: 14.2, zBase: 4.1, zAmp: 2.1, swimX: 0.16, zFreq: 0.18, phase: 2.3 },
  { offset: 22.8, zBase: -0.4, zAmp: 3.0, swimX: -0.09, zFreq: 0.15, phase: 4.1 },
] as const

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
  return (t: number, passage = 0) => {
    schools.forEach((school, i) => {
      const lane = lanes[i]
      // Combine stationary world passage with each school's own gentle swimming velocity.
      const rawX = passage + lane.offset + lane.swimX * t
      const cx = (((rawX % span) + span) % span) - span / 2
      const cz = lane.zBase + lane.zAmp * Math.sin(t * lane.zFreq + lane.phase)
      const vx = lane.swimX
      const vz = lane.zAmp * lane.zFreq * Math.cos(t * lane.zFreq + lane.phase)
      // Fish model nose points along +X; local +X rotates to (cos(yaw), 0, -sin(yaw)).
      const yaw = Math.atan2(-vz, vx)
      const depth = 0.66 + 0.22 * Math.sin(t * 0.34 + i * 2.1)
      if (school) {
        school.position.set(cx, -depth, cz)
        school.rotation.y = yaw
        return
      }
      const cosH = Math.cos(yaw),
        sinH = Math.sin(yaw)
      for (let j = 0; j < 7; j++) {
        const id = 7 * i + j
        // Natural staggered pod swimming along the school's heading.
        const along = (j - 3) * 0.34 + 0.08 * Math.sin(2.1 * t + id)
        const across = ((j % 3) - 1) * 0.36 + 0.14 * Math.sin(1.4 * t + id * 1.9)
        const fx = cx + cosH * along + sinH * across
        const fz = cz - sinH * along + cosH * across
        pose.position.set(fx, -depth + 0.08 * Math.cos(1.8 * t + id), fz)
        pose.rotation.set(
          0.1 * Math.sin(1.7 * t + id),
          yaw + 0.14 * Math.sin(t * 7.5 + id * 3),
          0.07 * Math.cos(2 * t + id),
        )
        pose.scale.setScalar(0.81 + 0.27 * Math.cos(551 * id))
        pose.updateMatrix()
        fish.setMatrixAt(id, pose.matrix)
      }
    })
    fish.instanceMatrix.needsUpdate = true
  }
}
