import type { Setup, Action, Game } from '../../game/types'
import { units, structures, places, techs } from '../../game/catalog'
import { availableCells } from '../../game/placement'
import { siteKey } from '../../game/sites'
import { hudMotion } from './motion'
import { deck } from './deck'
import { page } from './panels'
import { workIntent } from './worksite'
import { bindHudInput } from './input'
import type { HudState, Frame } from './types'

interface Sound {
  readonly enabled: boolean
  readonly volume: number
  toggle(): void
  setVolume(n: number): void
  play(cue: 'open' | 'close' | 'page' | 'click'): void
}
interface Hooks {
  send(a: Action): void
  preview(n: number): void
  camera(k: string): void
  pause(p: boolean): void
  invalidate(): void
  sound: Sound
}
const pages = ['build', 'bag', 'team', 'science', 'map', 'log', 'goals', 'settings', 'restart', 'end']
const credits = [
  'https://opengameart.org/content/water-splashes',
  'https://creativecommons.org/licenses/by/3.0/',
]
export function gameHud(canvas: HTMLCanvasElement, setup: Setup, h: Hooks) {
  const s: HudState = {
    setup,
    g: setup.game,
    panel: '',
    person: 0,
    selection: 0,
    speed: 1,
    rain: false,
    angle: 0,
    placing: -1,
    site: null,
    confirmSite: false,
    notice: '',
    sound: h.sound.enabled,
    volume: h.sound.volume,
    focus: '',
    hover: '',
    pressed: '',
    sheet: 0,
  }
  const tags = new Map<number, { x: number; y: number }>()
  let lastSpeed = 1
  let dirty = true,
    width = 0,
    height = 0,
    expiry = 0,
    pending = false,
    savedFocus = ''
  const animate = hudMotion(h.invalidate)
  let cache: Frame = { regions: [], hits: [], sheetCount: 1 }
  // Drawing resources increment their own cache epoch when local images/fonts resolve.
  const redraw = () => changed()
  const live = document.getElementById('hud-status')
  const announce = (message: string) => {
    if (live && live.textContent !== message) live.textContent = message
  }
  function changed() {
    dirty = true
    h.invalidate()
  }
  function frame(w = canvas.clientWidth, he = canvas.clientHeight): Frame {
    if (dirty || w !== width || he !== height) {
      width = w
      height = he
      dirty = false
      cache = deck(s, w, he, tags, redraw)
      s.sheet = Math.min(s.sheet, cache.sheetCount - 1)
    }
    return animate(cache, s, w, he)
  }
  function toast(text: string, persist = false) {
    window.clearTimeout(expiry)
    s.notice = text
    announce(text)
    changed()
    if (!persist)
      expiry = window.setTimeout(() => {
        s.notice = ''
        changed()
      }, 3100)
  }
  function cancelPlacement() {
    if (s.placing !== -1) h.preview(-1)
    s.placing = -1
    s.site = null
    s.confirmSite = false
  }
  function show(next: string, opener = '') {
    if (next && !s.panel) savedFocus = s.focus ? opener || s.focus : ''
    const switched = s.panel !== next
    s.panel = next
    if (switched) {
      s.sheet = 0
      s.hover = ''
      s.pressed = ''
      if (s.focus) s.focus = next ? (next === 'end' ? 'confirm' : 'close') : savedFocus
      announce(next ? page(s).title : 'Trở lại bè')
    }
    changed()
  }
  function speed(n: number) {
    if (n) lastSpeed = n
    s.speed = n
    h.pause(!n)
    changed()
  }
  function focus(k: string) {
    if (!k) {
      s.hover = ''
      s.focus = ''
      changed()
      return
    }
    s.hover = ''
    s.focus = k
    changed()
    const hit = frame().hits.find((h) => h.key === k)
    if (hit) announce(hit.label)
  }
  function turnSheet(index: number) {
    const count = frame().sheetCount
    if (index < 0 || index >= count || index === s.sheet) return
    s.sheet = index
    s.pressed = s.hover = ''
    h.sound.play('page')
    changed()
    if (s.focus && !frame().tabKeys?.includes(s.focus)) {
      s.focus = index === count - 1 ? 'prev-page' : 'next-page'
      changed()
    }
    announce('Trang ' + (index + 1) + ' trên ' + count)
  }
  function action(key: string) {
    if (!key) return
    if (key === 'next-page' || key === 'prev-page') {
      turnSheet(s.sheet + (key === 'next-page' ? 1 : -1))
      return
    }
    if (s.panel === 'end' && key !== 'confirm' && key !== 'retry') return
    if (key === 'close' || key === 'resume') {
      h.sound.play('close')
      if (s.panel) show('')
      cancelPlacement()
      changed()
      return
    }
    if (/^site\d+$/.test(key)) {
      const id = Number(key.slice(4))
      if (!s.g.sites.some((site) => siteKey(site) === id)) return
      if (s.panel) show('')
      cancelPlacement()
      s.site = id
      if (s.focus) s.focus = 'hide-work'
      changed()
      return
    }
    if (workIntent(s, key, h.send)) {
      changed()
      return
    }
    const i = Number(key.match(/\d+$/)?.[0])
    if (key === 'sound') {
      h.sound.toggle()
      s.sound = h.sound.enabled
      changed()
      return
    }
    if (key.startsWith('license:')) {
      const url = key.slice(8)
      if (credits.includes(url)) window.open(url, '_blank', 'noopener,noreferrer')
      return
    }
    if (key === 'retry') {
      window.location.reload()
      return
    }
    if (key === 'log' || key === 'map') h.sound.play('page')
    else if (pages.includes(key) || /^item\d+$/.test(key) || (!s.panel && /^person\d+$/.test(key)))
      h.sound.play('open')
    else if (!/^(job|tech|zone|confirm)/.test(key)) h.sound.play('click')
    if (pages.includes(key)) {
      cancelPlacement()
      s.selection =
        key === 'science'
          ? s.panel === 'map' && !s.g.tech[2]
            ? 2
            : Math.max(0, s.g.tech.indexOf(false))
          : 0
      if (key === 'map') s.selection = s.g.zone
      show(key, key)
      return
    }
    if (/^person\d+$/.test(key) && s.g.people[i]) {
      s.person = i
      show('team', key)
      changed()
      return
    }
    if (/^item\d+$/.test(key) && i < units.length) {
      s.selection = i
      show('bag', key)
      changed()
      return
    }
    if (/^(inspect|spot)\d+$/.test(key)) {
      s.selection = i
      changed()
      const detail = frame().detailSheet
      if (detail !== undefined) turnSheet(detail)
      return
    }
    if (/^speed[0-3]$/.test(key)) {
      speed(!i && !s.speed ? lastSpeed : i)
      return
    }
    if (/^place[0-3]$/.test(key)) {
      if (!availableCells(s.g.buildings, i, s.g.sites).length)
        return toast(i ? 'Hãy xây thêm sàn bè trước' : 'Đã đạt giới hạn 11 × 11 ô')
      show('')
      s.site = null
      s.placing = i
      if (s.focus) s.focus = 'close'
      h.preview(i)
      changed()
      return
    }
    if (/^job[0-4]$/.test(key)) {
      h.send({ type: 'assign', person: s.person, job: i })
      return
    }
    if (/^tech[0-2]$/.test(key)) {
      h.send({ type: 'research', tech: i })
      return
    }
    if (/^zone[0-2]$/.test(key)) {
      if (!s.g.tech[2]) {
        s.selection = 2
        show('science')
        return
      }
      h.send({ type: 'travel', zone: i })
      return
    }
    if (key === 'confirm' && (s.panel === 'restart' || s.panel === 'end')) {
      if (!pending) {
        pending = true
        h.send({ type: 'restart' })
      }
      return
    }
    if (['rotate', 'reset', 'plus', 'minus'].includes(key)) h.camera(key)
  }
  bindHudInput(canvas, {
    frame,
    activate: action,
    modal: () => !!s.panel,
    focus,
    readFocus: () => s.focus,
    readVolume: () => h.sound.volume,
    feedback: (kind, k) => {
      if (s[kind] !== k) {
        s[kind] = k
        changed()
      }
    },
    volume: (value, done) => {
      if (!h.sound.enabled) return
      h.sound.setVolume(Math.max(0, Math.min(100, Math.round(value / 5) * 5)))
      s.volume = h.sound.volume
      if (done) h.sound.play('open')
      changed()
    },
    key: (e) => {
      if (e.key === 'Escape') {
        action('close')
        return true
      }
      if (
        s.panel &&
        ['PageUp', 'PageDown', 'ArrowLeft', 'ArrowRight'].includes(e.key) &&
        frame().sheetCount > 1
      ) {
        if (!e.repeat) turnSheet(s.sheet + (e.key === 'PageUp' || e.key === 'ArrowLeft' ? -1 : 1))
        return true
      }
      if (s.panel === 'end' || e.altKey || e.ctrlKey || e.metaKey) return false
      if (e.code === 'Space' && !e.repeat) {
        speed(s.speed ? 0 : lastSpeed)
        return true
      }
      if (/^[123]$/.test(e.key)) {
        speed(Number(e.key))
        return true
      }
      return false
    },
  })
  function sync(next: Game, a?: Action) {
    const prior = s.g
    s.g = next
    if (a?.type === 'restart') pending = false
    if (s.site !== null && !next.sites.some((t) => siteKey(t) === s.site)) {
      s.site = null
      s.confirmSite = false
    }
    const keys = new Set(next.sites.map(siteKey))
    for (const k of tags.keys()) if (!keys.has(k)) tags.delete(k)
    if (a?.type === 'collect') {
      const gains = next.stock
        .map((n, i) =>
          n > prior.stock[i] ? '+' + (n - prior.stock[i]) + ' ' + units[i].toLowerCase() : '',
        )
        .filter(Boolean)
      if (gains.length) toast(gains.join(' · '))
    }
    if (a?.type === 'build') {
      cancelPlacement()
      s.site = siteKey(a)
      toast('Đã đặt ' + structures[a.kind].toLowerCase() + ' · Chọn người xây')
    }
    if (a?.type === 'research') toast('Đã học ' + techs[a.tech])
    if (a?.type === 'travel') {
      show('')
      toast('Đã đến ' + places[next.zone])
    }
    if (a?.type === 'restart') {
      cancelPlacement()
      show('')
      speed(1)
      h.camera('reset')
      s.person = s.selection = 0
      toast('Bắt đầu hải trình mới')
    }
    if (a?.type === 'tick' && next.buildings.length > prior.buildings.length)
      toast(
        'Hoàn thành ' +
          next.buildings
            .slice(prior.buildings.length)
            .map(([k]) => structures[k])
            .join(', '),
      )
    if (
      a?.type === 'tick' &&
      Math.floor(next.ticks / 20) !== Math.floor(prior.ticks / 20) &&
      next.people.some((p) => p.health && (p.thirst < 30 || p.hunger < 30))
    )
      toast('Cạn khẩu phần! Phân công câu cá và lọc nước.')
    if (!next.people.some((p) => p.health)) {
      speed(0)
      show('end')
    }
    changed()
  }
  // Explicit test opt-in: read-only descriptions of the same painted geometry, never a command bypass.
  const probe = window as Window & { __VUS_HUD_PROBE__?: boolean; __vusHud?: () => unknown }
  if (probe.__VUS_HUD_PROBE__ === true)
    probe.__vusHud = () => {
      const f = frame()
      return structuredClone({
        person: s.person,
        selection: s.selection,
        angle: s.angle,
        hover: s.hover,
        pressed: s.pressed,
        sound: s.sound,
        volume: s.volume,
        panel: s.panel,
        placing: s.placing,
        site: s.site,
        confirmSite: s.confirmSite,
        speed: s.speed,
        focus: s.focus,
        sheet: s.sheet,
        sheetCount: f.sheetCount,
        sheetBody: f.sheetBody,
        hits: f.hits,
        tabKeys: f.tabKeys,
        regions: f.regions.map(({ id, x, y, w, h, stamp, opacity = 1 }) => ({
          id,
          x,
          y,
          w,
          h,
          stamp,
          opacity,
        })),
        page: f.page ?? null,
        g: s.g,
        notice: s.notice,
      })
    }
  return {
    frame,
    sync,
    handle: action,
    stop: () => speed(0),
    toast: (str: string) => {
      pending = false
      toast(str, !s.speed && /(Mất kết nối|gián đoạn)/.test(str))
    },
    get speed() {
      return s.panel === 'end' ? 0 : s.speed
    },
    rain: (v: boolean) => {
      if (v !== s.rain) {
        s.rain = v
        changed()
      }
    },
    turn: (v: number) => {
      if (v !== s.angle) {
        s.angle = v
        changed()
      }
    },
    projectSite: (k: number, x: number, y: number) => {
      x = Math.round(x)
      y = Math.round(y)
      const was = tags.get(k)
      if (was?.x !== x || was?.y !== y) {
        tags.set(k, { x, y })
        if (!s.panel) dirty = true
      }
    },
  }
}
