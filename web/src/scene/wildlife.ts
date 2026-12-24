import * as T from 'three'

import { shoal } from '../models/wildlife/shoal'
import { customModel } from '../models/library'
export function createWildlife(scene: T.Scene) {
  const school = shoal()
  const fish = Array.from({ length: 3 }, () => customModel('wildlife/shoal') ?? school.clone())
  scene.add(...fish)
  return (t: number) => {
    fish.forEach((p, i) => {
      const a = i * 2.09 + t * 0.097
      p.position.set(5 * Math.sin(a), 0.109, 5 * Math.cos(a))
      p.rotation.y = a
    })
  }
}
