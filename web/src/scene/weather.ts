// Keep the front in sync with heavy_rain in wellbeing.rs. Only visuals ease between ticks.
export function weather() {
  let cloud = 0,
    rain = 0,
    gust = 0,
    target = 0,
    last = -1
  const state = { cloud, rain, gain: 1, windX: 0, windZ: 0 }
  function sync(ticks: number, zone: number, reset: boolean) {
    // Uneven fronts cross the sea at different times.
    const phase = ticks * 0.031 + zone * 1.77
    target = 0.5 - 0.39 * Math.cos(phase) - 0.16 * Math.cos(phase * 0.43 + 0.8) + 0.055 * Math.min(zone, 2)
    if (reset) cloud = target
  }
  function advance(t: number) {
    const dt = last < 0 ? 0 : t - last
    last = t
    cloud += (target - cloud) * (1 - Math.exp(-dt * 0.64))
    const front = Math.max(0, Math.min(1, (cloud - 0.68) / 0.28))
    rain = front * front * (3 - 2 * front)
    gust = 0.5 + 0.3 * Math.sin(0.37 * t) + 0.2 * Math.sin(0.89 * t)
    const speed = 0.63 + 0.48 * gust + 0.57 * rain
    const angle = -0.34 + 0.13 * Math.sin(0.16 * t) + 0.08 * Math.sin(0.41 * t)
    state.windX = Math.cos(angle) * speed
    state.windZ = Math.sin(angle) * speed
    state.cloud = Math.max(0, Math.min(1, cloud))
    state.rain = rain
    state.gain = 0.84 + 0.18 * gust + 0.19 * rain
    return state
  }
  return { sync, advance }
}
export type Weather = ReturnType<ReturnType<typeof weather>['advance']>
