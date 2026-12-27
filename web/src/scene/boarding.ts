import { MathUtils, type Vector3 } from 'three'
import { floatReach } from '../models/raft/floats'

const ease = MathUtils.smoothstep
// Traverse the top of the log with feet clear. Change vertical level only on
// the seaward side. A lateral drift or a shared tile must not cut this corner.
export const clearance = 0.5 + floatReach + 0.19
export function board(
  out: Vector3,
  land: Vector3,
  sea: Vector3,
  u: number,
  entering: boolean,
  end = false,
) {
  const x = Math.round(land.x) + (end ? Math.sign(sea.x) * clearance : 0)
  const z = Math.round(land.z) + (end ? 0 : Math.sign(sea.z) * clearance)
  const along = entering ? ease(u, 0.1, 0.62) : 1 - ease(u, 0.46, 0.98)
  const away = entering ? ease(u, 0.62, 1) : 1 - ease(u, 0, 0.46)
  const immersion = entering ? ease(u, 0.62, 0.96) : 1 - ease(u, 0.1, 0.49)
  const lift = entering
    ? 0.108 * Math.sin(Math.PI * ease(u, 0.18, 0.72))
    : 0.075 * Math.sin(Math.PI * ease(u, 0.34, 0.91))
  out.set(
    land.x + (x - land.x) * along + (sea.x - x) * away,
    lift,
    land.z + (z - land.z) * along + (sea.z - z) * away,
  )
  return immersion
}
