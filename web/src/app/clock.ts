export function startClock(readSpeed: () => number, advance: (steps: number) => Promise<void>) {
  let waiting = false
  let last = performance.now(),
    acc = 0
  return window.setInterval(() => {
    const now = performance.now(),
      delta = Math.min(2000, now - last)
    last = now

    const speed = readSpeed()
    if (document.hidden || !speed) return
    acc = Math.min(12000, acc + delta * speed)
    if (!waiting && acc >= 1000) {
      // Leave at least one snapshot inside the six-tick approach even
      // after a slow response. Drain the remainder on later polls.
      const steps = Math.min(3, Math.floor(acc / 1000))
      acc -= steps * 1000
      waiting = true

      void advance(steps).finally(() => {
        waiting = false
      })
    }
  }, 200)
}
