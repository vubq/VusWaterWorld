import { MathUtils } from 'three'

// Seamless bare-handed survival construction cycle (no tools held):
// 1) Align & steady timber (left holds, right positions)
// 2) Pull hemp lashing tight with right hand
// 3) Cross-tuck & cinch with left hand
// 4) Press & seat the assembly firmly with both palms
export const buildSeconds = 2.4

const tau = 2 * Math.PI

// Periodic raised-cosine bell wrapped cleanly on [0, 1) with zero slope at edges.
function bump(u: number, at: number, span: number) {
  const d = ((u - at + 1.5) % 1) - 0.5
  const x = Math.min(1, Math.abs(d) / span)
  return 0.5 * (1 + Math.cos(Math.PI * x))
}

export type ArmBuildPose = {
  clavicleZ: number
  upperX: number
  upperY: number
  upperZ: number
  forearmX: number
  forearmY: number
  forearmZ: number
  handX: number
  handY: number
  handZ: number
}

export type BuildPose = {
  hipX: number
  hipDrop: number
  hipZ: number
  stanceZ: number
  spineX: number
  spineY: number
  spineZ: number
  chestX: number
  chestY: number
  chestZ: number
  headX: number
  headY: number
  headZ: number
  left: ArmBuildPose
  right: ArmBuildPose
}

export function buildPose(cycle: number, low = 0, strike = 0): BuildPose {
  const u = ((cycle % 1) + 1) % 1
  const crouch = MathUtils.clamp(low, 0, 1)
  const hit = MathUtils.clamp(strike, 0, 1)

  // Four distinct, overlapping bare-handed beats across the 2.4s loop.
  const place = bump(u, 0.14, 0.18) // right hand sets plank/joint while left steadies
  const pullR = bump(u, 0.4, 0.17) // right hand cinches lashing back-outward
  const pullL = bump(u, 0.63, 0.17) // left hand tucks & pulls opposite side
  const press = bump(u, 0.86, 0.19) // both palms press forward-down to seat piece
  const pulse = Math.sin(u * tau * 2 - 0.3)

  // Saturating press accent so cyclic press and Rust commit strike never over-bend.
  const push = Math.min(1, press * 0.72 + hit)

  // Lower body: braced staggered stance; deeper crouch-stoop when laying floor planks.
  const hipDrop = 0.036 + 0.056 * crouch + 0.022 * push + 0.005 * pulse
  const hipX = 0.018 * (pullL - pullR) + 0.006 * place
  const hipZ = -0.018 - 0.028 * crouch - 0.012 * push
  const stanceZ = 0.054 + 0.016 * crouch

  // Torso leads each pull and press while keeping posture graceful from isometric view.
  const spineX = 0.12 + 0.14 * crouch + 0.04 * place + 0.1 * push
  const spineY = 0.09 * place - 0.13 * pullR + 0.12 * pullL
  const spineZ = 0.048 * (pullR - pullL)

  const chestX = 0.08 + 0.08 * crouch + 0.04 * place + 0.08 * push
  const chestY = 0.14 * place - 0.2 * pullR + 0.18 * pullL
  const chestZ = 0.052 * (pullR - pullL)

  // Head looks attentively at the hands without bowing past isometric face readability.
  const headX = 0.15 + 0.03 * crouch + 0.06 * push - 0.03 * (pullR + pullL)
  const headY = -0.07 * place + 0.1 * pullR - 0.09 * pullL
  const headZ = -0.03 * (pullR - pullL)

  // Counteract torso pitch so both arms reach clearly forward onto the work site
  // (never hanging back toward the knees), while keeping upper arms slightly wide
  // so broad builds never clip sleeves into the torso.
  const torsoPitch = spineX + chestX
  const baseUpperX = -torsoPitch - 0.62 + 0.16 * crouch
  const baseForearmX = -1.04 + 0.24 * crouch

  // Left arm (d = +1): steadies during place & pullR, cinches on pullL, presses forward-down on push.
  const left: ArmBuildPose = {
    clavicleZ: 0.03 + 0.09 * pullL - 0.05 * push,
    upperX:
      baseUpperX -
      0.14 * place -
      0.18 * pullR +
      0.44 * pullL -
      0.06 * push,
    upperY: 0.18 + 0.12 * place - 0.18 * pullL + 0.12 * push,
    upperZ: 0.14 - 0.02 * place + 0.26 * pullL + 0.03 * push,
    forearmX: Math.min(
      -0.2,
      baseForearmX - 0.1 * place - 0.06 * pullR - 0.3 * pullL + 0.62 * push,
    ),
    forearmY: -0.24 - 0.16 * place + 0.3 * pullL - 0.16 * push,
    forearmZ: -0.34 - 0.1 * place + 0.2 * pullL - 0.05 * push,
    handX: 0.14 + 0.14 * place - 0.22 * pullL + 0.44 * push,
    handY: 0.08 * place - 0.16 * pullL,
    handZ: -0.1 + 0.16 * pullL,
  }

  // Right arm (d = -1): positions timber on place, cinches rope on pullR, steadies on pullL, presses forward-down on push.
  const right: ArmBuildPose = {
    clavicleZ: -(0.03 + 0.1 * pullR + 0.06 * place - 0.05 * push),
    upperX:
      baseUpperX -
      0.32 * place +
      0.48 * pullR -
      0.16 * pullL -
      0.06 * push,
    upperY: -(0.18 + 0.16 * place - 0.2 * pullR + 0.12 * push),
    upperZ: -(0.14 + 0.04 * place + 0.28 * pullR + 0.03 * push),
    forearmX: Math.min(
      -0.2,
      baseForearmX + 0.12 * place - 0.34 * pullR - 0.08 * pullL + 0.62 * push,
    ),
    forearmY: 0.24 + 0.14 * place - 0.32 * pullR + 0.16 * push,
    forearmZ: 0.34 + 0.12 * place - 0.22 * pullR + 0.05 * push,
    handX: 0.14 + 0.22 * place - 0.24 * pullR + 0.44 * push,
    handY: -0.1 * place + 0.18 * pullR,
    handZ: 0.1 - 0.16 * pullR,
  }

  return {
    hipX,
    hipDrop,
    hipZ,
    stanceZ,
    spineX,
    spineY,
    spineZ,
    chestX,
    chestY,
    chestZ,
    headX,
    headY,
    headZ,
    left,
    right,
  }
}
