import * as T from 'three'
import { Model } from '../render/geometry'
import { entityScale } from '../render/scale'
export function campfire(deck: T.Group) {
  const flames = new Model()
  flames.scoped([0, 0, 0], entityScale, () => {
    for (let i = -1; i <= 1; i++)
      flames.gem(
        '#ff580c',
        [i * 0.108, 0.32, 0.022],
        [0.229, 0.55 - 0.12 * Math.abs(i), 0.254],
        [0, 0, -i * 0.243],
      )
    flames.gem('#ffdd23', [0.066, 0.282, 0.126], [0.248, 0.341, 0.211])
  })
  const fire: T.Mesh = flames.mesh()
  fire.material = new T.MeshBasicMaterial({ vertexColors: true })
  const glow = new T.PointLight(0xff8222, 1.74, 2.6)
  glow.position.y = 0.608 * entityScale
  deck.add(fire, glow)
  const smoke = new T.InstancedMesh(
    new T.DodecahedronGeometry(0.063 * entityScale),
    new T.MeshBasicMaterial({ color: 0xffebd0, transparent: true, opacity: 0.39, depthWrite: false }),
    6,
  )
  deck.add(smoke)

  const mat = new T.Matrix4()
  return (t: number, day: number, windX: number, windZ: number) => {
    fire.scale.y = 1 + 0.12 * Math.sin(t * 11) + 0.09 * Math.cos(t * 21)
    glow.intensity = (1.67 - day) * fire.scale.y
    for (let i = 0; i < 6; i++) {
      const u = (i / 6 + t * 0.38) % 1,
        s = 1.48 * Math.sin(Math.PI * u)
      mat
        .makeScale(s, s, s)
        .setPosition(
          (0.38 * u * u * windX + Math.sin(t * 2 + i) * 0.053) * entityScale,
          (0.45 + u * 1.13) * entityScale,
          0.38 * u * u * windZ * entityScale,
        )
      smoke.setMatrixAt(i, mat)
    }
    smoke.instanceMatrix.needsUpdate = true
  }
}
