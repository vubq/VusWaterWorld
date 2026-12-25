import { MathUtils } from 'three'

export const idleSeconds = 6
const pulse = (t: number, at: number, inTime: number, hold: number, outTime: number) =>
  MathUtils.smoothstep(t, at, at + inTime) -
  MathUtils.smoothstep(t, at + inTime + hold, at + inTime + hold + outTime)

// One seamless loop. The eyes close slightly faster than they reopen.
export function idle(t: number, id: number) {
  const time = (t + id * 1.83) % idleSeconds
  const cycle = (time * Math.PI * 2) / idleSeconds
  return {
    breath: Math.sin(cycle * 2 - 0.42) * 0.85 + Math.sin(cycle * 4 - 0.95) * 0.15,
    shift: Math.sin(cycle - 0.18),
    gaze: pulse(time, 0.71, 0.6, 0.53, 0.89) - 0.81 * pulse(time, 3.46, 0.74, 0.48, 0.85),
    blink: pulse(time, 0.78, 0.072, 0.018, 0.115) + pulse(time, 4.49, 0.07, 0.028, 0.135),
  }
}
