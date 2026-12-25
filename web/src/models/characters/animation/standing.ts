import { MathUtils } from 'three'

// Pure visual sampler. Same actor + visual time = same pose, even after a pause
// or a dropped frame; nothing is written into the world, save or simulation RNG.
const sample = (id: number, n: number, salt: number) => {
  let x = Math.imul(id + 1, 0x9e3779b1) ^ Math.imul(n + 1, 0x85ebca77) ^ salt
  x = Math.imul(x ^ (x >>> 16), 0x21f0aaad)
  x = Math.imul(x ^ (x >>> 15), 0x735a2d97)
  return ((x ^ (x >>> 15)) >>> 0) / 4294967296
}

// Four actions per bag, in an actor-specific order. Stride ±1 visits each
// exactly once; if two bags meet on the same action, swap the first two
// entries in the new bag. Its final entry stays unchanged for the next bag.
function card(id: number, bag: number, index: number) {
  const start = Math.floor(sample(id, bag, 11) * 4)
  const step = sample(id, bag, 13) < 0.5 ? 1 : 3
  return (start + index * step) % 4
}
function gesture(id: number, n: number) {
  const bag = Math.floor(n / 4)
  let index = n - bag * 4
  if (index < 2 && card(id, bag, 0) === card(id, bag - 1, 3)) index = 1 - index
  return card(id, bag, index)
}
const ease = MathUtils.smoothstep
const tau = 2 * Math.PI

export function standing(t: number, id: number) {
  const side = sample(id, 0, 47) < 0.5 ? -1 : 1
  const clock = t + sample(id, 0, 7) * 41
  const window = 11.5 + 2.5 * sample(id, 0, 89)
  const n = Math.floor(clock / window)
  const at = 1 + sample(id, n, 17) * 4.5
  const span = 3.1 + sample(id, n, 19) * 1.7
  const u = (clock - n * window - at) / span
  const level = ease(u, 0, 0.34) * (1 - ease(u, 0.62, 1))
  const kind = gesture(id, n)
  const dir = sample(id, n, 29) < 0.5 ? -1 : 1
  const amplitude = level * (0.78 + 0.22 * sample(id, n, 31))
  const a = tau * (t / (3.7 + 0.9 * sample(id, 0, 53)) + sample(id, 0, 59))
  const blinkSlot = Math.floor(clock / 4.6)
  const blinkTime = clock - blinkSlot * 4.6 - (0.35 + 3.55 * sample(id, blinkSlot, 67))
  return {
    side,
    breath: 0.88 * Math.sin(a) + 0.12 * Math.sin(2 * a - 0.45),
    blink: ease(blinkTime, 0, 0.077) * (1 - ease(blinkTime, 0.093, 0.228)),
    // A quiet, already weighted stance, not a continuous left-right metronome.
    shift: side * (0.72 - (kind === 0 ? 1.75 * amplitude : 0)),
    gaze: kind === 1 ? dir * amplitude : 0,
    wrist: kind === 2 ? dir * amplitude : 0,
    shoulder: kind === 3 ? dir * amplitude : 0,
  }
}
