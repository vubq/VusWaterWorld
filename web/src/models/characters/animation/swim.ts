import type { Rig } from '../rig'
import { sides } from '../rig'

// Head-up breaststroke. Tilt at the hips so the head stays above the wave crest.
export function swim({ bones: b }: Rig, t: number, mix: number, carry: boolean) {
  const a = t * 5.4,
    reach = (Math.cos(a) + 1) * 0.5
  const bend = (Math.sin(a) + 1) * 0.5
  const blend = (v: number, w: number) => v + (w - v) * mix
  b.Hips.rotation.x = 1.1 * mix
  b.Hips.position.y += 0.36 * mix
  b.Spine.rotation.x = blend(b.Spine.rotation.x, -0.18)
  b.Head.rotation.x = blend(b.Head.rotation.x, -0.85 + 0.1 * Math.sin(a))
  for (const [side, d] of sides) {
    const arm = b[`${side}UpperArm`],
      elbow = b[`${side}Forearm`]
    const held = carry && d === -1
    arm.rotation.x = blend(arm.rotation.x, held ? -2.35 : -1.18 - 1.64 * reach)
    arm.rotation.z = blend(arm.rotation.z, d * (held ? 0.31 : 0.35 + 1.18 * bend))
    elbow.rotation.x = blend(elbow.rotation.x, -0.68 * (1 - reach))
    const leg = b[`${side}Thigh`],
      shin = b[`${side}Shin`]
    leg.rotation.x = blend(leg.rotation.x, -0.32 * bend)
    leg.rotation.z = blend(leg.rotation.z, d * (0.16 + 0.22 * bend))
    shin.rotation.x = blend(shin.rotation.x, 0.25 + 1.08 * bend)
  }
}
