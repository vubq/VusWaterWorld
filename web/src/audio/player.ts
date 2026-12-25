import type { Cue } from './cues'

const files = import.meta.glob<string>('./sounds/*.mp3', {
  eager: true,
  query: '?url',
  import: 'default',
})

// File, relative gain, playback speed. UI taps stay quieter than world actions.
const sounds = {
  click: ['click', 0.14, 0.86],
  open: ['open', 0.16, 0.92],
  close: ['close', 0.19, 1.06],
  page: ['page', 0.54, 0.9],
  salvage: ['water', 0.74, 1.08],
  construction: ['hammer', 0.42, 0.98],
  assignment: ['assign', 0.2, 1.12],
  departure: ['sail', 0.62, 0.96],
  discovery: ['discover', 0.18, 1],
  newJourney: ['sail', 0.5, 1.1],
} as const satisfies Record<Cue | 'click' | 'open' | 'close' | 'page', readonly [string, number, number]>

export function createSound() {
  const key = 'ocean.muted'
  const saved = Number(localStorage.getItem('ocean.volume') ?? 60)
  let volume = saved >= 0 && saved <= 100 ? saved : 60
  let enabled = localStorage.getItem(key) !== 'yes'
  let master: GainNode | undefined
  let lastTap = -Infinity
  const buffers = new Map<string, Promise<AudioBuffer>>()
  function unlock() {
    if (!enabled || !window.AudioContext) return
    try {
      if (!master) {
        const ctx = new AudioContext()
        master = ctx.createGain()
        master.gain.value = volume / 100
        master.connect(ctx.destination)
      }
      const ctx = master.context as AudioContext
      if (ctx.state === 'suspended') void ctx.resume().catch(() => {})
    } catch {
      return
    }
  }
  for (const event of ['pointerdown', 'keydown'])
    window.addEventListener(event, unlock, { passive: true, capture: true })

  async function play(cue: keyof typeof sounds) {
    const output = master
    if (!enabled || !volume || !output || document.hidden) return
    const ctx = output.context
    const [name, gain, rate] = sounds[cue]
    const requested = performance.now()
    if (cue === 'click') {
      if (requested - lastTap < 75) return
      lastTap = requested
    }
    try {
      let buffer = buffers.get(name)
      if (!buffer) {
        buffer = fetch(files['./sounds/' + name + '.mp3'])
          .then((r) => r.arrayBuffer())
          .then((data) => ctx.decodeAudioData(data))
        buffers.set(name, buffer)
      }
      const decoded = await buffer
      if (master !== output || !volume || document.hidden || performance.now() - requested > 500) return
      const source = ctx.createBufferSource()
      const level = ctx.createGain()
      source.buffer = decoded
      source.playbackRate.value = rate
      level.gain.value = gain
      source.connect(level).connect(output)
      source.start()
    } catch {
      buffers.delete(name)
    }
  }
  return {
    get enabled() {
      return enabled
    },
    get volume() {
      return volume
    },
    setVolume(value: number) {
      volume = Math.max(0, Math.min(100, value))
      localStorage.setItem('ocean.volume', String(volume))
      if (master) master.gain.setTargetAtTime(volume / 100, master.context.currentTime, 0.012)
    },
    toggle() {
      enabled = !enabled
      localStorage.setItem(key, enabled ? 'no' : 'yes')
      if (enabled) {
        unlock()
        void play('open')
      } else if (master) {
        const ctx = master.context as AudioContext
        master = undefined
        void ctx.close().catch(() => {})
      }
    },
    play,
  }
}
