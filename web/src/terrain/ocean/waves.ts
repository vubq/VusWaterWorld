// Each wave is evaluated from the same coefficients in JS and the water vertex shader.
// Direction in radians, wavelength (deck tiles), amplitude, horizontal steepness, phase.
const spectrum = [
  [0.81, 8.8, 0.071, 0.105, 0.6],
  [1.43, 3.25, 0.039, 0.14, 2.2],
  [-0.46, 2.43, 0.024, 0.106, 4.8],
  [0.72, 1.49, 0.014, 0.084, 1.2],
]
const tau = 2 * Math.PI
export const waves = spectrum.map(([direction, length, amplitude, steepness, phase]) => {
  const k = tau / length
  return {
    x: k * Math.cos(direction),
    z: k * Math.sin(direction),
    amplitude,
    offset: steepness / (k * k),
    phase,
    speed: Math.sqrt(9.81 * k) * 0.56,
  }
})

export function wavePhases(t: number, output: Float32Array, travel = 0) {
  for (let i = 0; i < waves.length; i++) {
    const w = waves[i]
    output[i] = (w.phase - w.speed * t - w.x * travel) % tau
  }
}

export function floatOnWaves(
  x: number,
  z: number,
  phases: Float32Array,
  position: { x: number; y: number; z: number },
  tilt: { x: number; z: number },
  gain = 1,
) {
  position.x = x
  position.z = z
  position.y = 0
  tilt.x = tilt.z = 0
  for (let i = 0; i < waves.length; i++) {
    const w = waves[i]
    const a = w.x * x + w.z * z + phases[i]
    const cos = Math.cos(a)
    const offset = gain * w.offset * cos
    position.x += w.x * offset
    position.z += w.z * offset
    position.y += gain * w.amplitude * Math.sin(a)
    // Partial alignment lets heavy debris lean with the swell without snapping.
    tilt.x -= 0.78 * gain * w.amplitude * w.z * cos
    tilt.z += 0.78 * gain * w.amplitude * w.x * cos
  }
}

export const freeboard = 0.222
const maxCrest = waves.reduce((sum, wave) => sum + wave.amplitude, 0)

// Fit the deck to the water under its footprint. Heave uses the mean height,
// pitch and roll use the first moments, damped for a rigid, loaded raft.
export function buoyancy() {
  const samples: number[] = []
  let radius = 0
  function layout(floors: ReadonlyArray<readonly [number, number, number]>) {
    samples.length = 0
    radius = Math.sqrt(12.5)
    for (let x = -2; x <= 2; x++) for (let z = -2; z <= 2; z++) samples.push(x, z)
    for (const [, x, z] of floors) {
      samples.push(x, z)
      radius = Math.max(radius, Math.hypot(Math.abs(x) + 0.5, Math.abs(z) + 0.5))
    }
  }
  layout([])
  const pos = { x: 0, y: 0, z: 0 },
    tilt = { x: 0, z: 0 }
  const pose = { y: 0, xSlope: 0, zSlope: 0 }
  function sample(phases: Float32Array, gain: number) {
    let height = 0,
      mx = 0,
      mz = 0,
      xx = 0,
      zz = 0,
      xz = 0,
      xh = 0,
      zh = 0
    const count = samples.length / 2
    for (let i = 0; i < samples.length; i += 2) {
      const x = samples[i],
        z = samples[i + 1]
      floatOnWaves(x, z, phases, pos, tilt, gain)
      mx += x
      mz += z
      height += pos.y
      xx += x * x
      zz += z * z
      xz += x * z
      xh += x * pos.y
      zh += z * pos.y
    }
    const mean = height / count
    xh -= mx * mean
    zh -= mz * mean
    xx -= (mx * mx) / count
    zz -= (mz * mz) / count
    xz -= (mx * mz) / count
    const det = xx * zz - xz * xz
    const dx = (xh * zz - zh * xz) / det,
      dz = (zh * xx - xh * xz) / det
    const damping = Math.min(0.66, 0.084 / (radius * Math.hypot(dx, dz)))
    pose.xSlope = dx * damping
    pose.zSlope = dz * damping
    const heave = 0.94 * mean - (pose.xSlope * mx + pose.zSlope * mz) / count
    // Even the low corner of a long asymmetric deck must clear the crests.
    const drop = radius * Math.hypot(pose.xSlope, pose.zSlope)
    pose.y = Math.max(heave, gain * maxCrest + drop + 0.009 - freeboard)
    return pose
  }
  return { layout, sample }
}
