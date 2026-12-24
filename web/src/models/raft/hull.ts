import { Model } from '../../render/geometry'
import { floor } from './floor'
import { floats } from './floats'
import { railing } from './railing'
import { ladder } from './ladder'
import { lifeRings } from '../props/lifeRings'
export function hull(m: Model) {
  for (let x = -2; x <= 2; x++) for (let z = -2; z <= 2; z++) floor(m, x, z)

  floats(m)
  railing(m)
  ladder(m)
  lifeRings(m)
}
