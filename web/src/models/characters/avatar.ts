import { proportions, type Appearance, type Outfit } from './appearance'
import { anatomy } from './body'
import { clothes } from './clothes'
import { face, beard } from './face'
import { hair } from './hair'
import { makeRig } from './rig'
import { Sculpt } from './sculpt'
import { underlayer } from './underwear'

export function createAvatar(look: Appearance, outfit: Outfit = {}, split = false) {
  const shape = proportions(look)
  const rig = makeRig(shape)
  const { root } = rig
  const meshes: ReturnType<Sculpt['skin']>[] = []
  function setOutfit(o: Outfit) {
    for (const mesh of meshes) {
      mesh.removeFromParent()
      mesh.geometry.dispose()
    }
    meshes.length = 0
    // One draw in the game. Keep editable pieces separate for offline export.
    const merged = new Sculpt()
    function part(name: string, draw: (m: Sculpt) => void) {
      const m = split ? new Sculpt() : merged
      draw(m)
      if (split && !m.empty) meshes.push(m.skin(rig, name))
    }
    part('Body', (m) => anatomy(m, look, shape, rig, o))
    part('Underwear', (m) => underlayer(m, look, shape, o))
    part('Face', (m) => face(m, look))
    part('Hair', (m) => hair(m, look, o))
    part('Beard', (m) => beard(m, look))
    clothes(part, look, shape, o)
    if (!split) meshes.push(merged.skin(rig, 'Survivor'))
  }
  setOutfit(outfit)
  root.scale.setScalar(shape.height)
  return { ...rig, setOutfit, meshes }
}
