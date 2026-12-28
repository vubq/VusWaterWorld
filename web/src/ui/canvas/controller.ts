import { buildGroups, inGroup } from '../../game/buildCatalog'
import { doorway, sleepingAt, tentKind } from '../../game/housing'
import { stationInput } from './production'
import { orderInput } from './orderWindow'
import { personName } from '../../game/crew'
import { items } from '../../game/inventory'
import { shortcut } from './commandBar'
import type { Setup, Action, Game, Tile } from '../../game/types'
import { structures, techs } from '../../game/catalog'
import { EDIT, orientation } from '../../game/placement'
import { siteKey } from '../../game/sites'
import { hudMotion } from './motion'
import { colonyIntent } from './colony'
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
  preview(n: number, turned?: boolean, skip?: Tile): void
  camera(k: string): void
  pause(p: boolean): void
  invalidate(): void
  sound: Sound
}
const pages = ['build', 'bag', 'depot', 'team', 'science', 'region', 'settings', 'restart', 'end']
const credits = [
  'https://opengameart.org/content/water-splashes',
  'https://creativecommons.org/licenses/by/3.0/',
]
export function gameHud(canvas: HTMLCanvasElement, setup: Setup, h: Hooks) {
  const s: HudState = {
    setup,
    g: setup.game,
    panel: '',
    buildGroup: 'all',
    selectedNpc: null,
    characterBack: '',
    characterTab: 'stats',
    layers: [],
    facing: 0,
    chosenSkill: 0,
    floatId: 0,
    person: 0,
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
    mentorPage: 0,
    workCrewPage: 0,
    opPage: 0,
  }
  let npcPoint: { x: number; y: number } | undefined
  let castawayTag: { id: number; x: number; y: number; inView: boolean } | null = null
  const tags = new Map<number, { x: number; y: number }>()
  let lastSpeed = 1
  let dirty = true,
    width = 0,
    height = 0,
    expiry = 0,
    deliveryExpiry = 0,
    settingsPage = 0,
    pending = false,
    savedFocus = ''
  const animate = hudMotion(h.invalidate)
  let cache: Frame = { regions: [], hits: [], sheetCount: 1 }
  // Drawing resources increment their own cache epoch when local images resolve.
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
      cache = deck(s, w, he, tags, redraw, npcPoint, castawayTag)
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
    s.turned = false
    s.moving = undefined
    s.site = null
    s.confirmSite = false
  }
  function show(next: string, opener = '') {
    if (next) s.gains = undefined
    if (next === 'restart') settingsPage = s.sheet
    if (next && !s.panel && s.speed) {
      window.clearTimeout(expiry)
      s.notice = ''
    }
    if (next && !s.panel) savedFocus = s.focus ? opener || s.focus : ''
    s.selectedNpc = null
    const switched = s.panel !== next
    s.layers.length = 0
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
  function beginPlacement(kind: number, moving?: Tile) {
    const turned = kind === EDIT ? false : orientation(s.g, kind, moving)
    if (turned === null) return
    show('')
    cancelPlacement()
    s.placing = kind
    s.turned = turned
    s.moving = moving
    if (s.focus) s.focus = 'close'
    h.preview(kind, turned, moving)
    changed()
  }
  function leftTent(id: number) {
    return (
      s.panel === 'station' &&
      s.station?.kind === tentKind &&
      !sleepingAt(s.g, s.g.people[id], s.station.x, s.station.z)
    )
  }

  function action(key: string) {
    if (key === 'castaway-open' && s.g.castaway && !s.g.castaway.dismissed) {
      cancelPlacement()
      s.facing = 0
      h.sound.play('open')
      show('castaway', 'castaway-open')
      return
    }
    if (key === 'recruit-castaway' && s.g.castaway && !s.g.castaway.dismissed) {
      h.send({ type: 'recruit_castaway', id: s.g.castaway.id })
      return
    }
    if (key === 'dismiss-castaway' && s.g.castaway && !s.g.castaway.dismissed) {
      h.send({ type: 'dismiss_castaway', id: s.g.castaway.id })
      show('')
      return
    }
    if (key === 'mentor-prev' || key === 'mentor-next') {
      const others = Math.max(1, s.g.people.length - 1)
      const pages = Math.max(1, Math.ceil(others / 2))
      s.mentorPage = Math.max(0, Math.min(pages - 1, s.mentorPage + (key === 'mentor-next' ? 1 : -1)))
      h.sound.play('page')
      changed()
      return
    }
    if (key === 'work-crew-next') {
      s.workCrewPage += 1
      h.sound.play('page')
      changed()
      return
    }
    if (key === 'rotate-build') {
      s.turned = !s.turned
      h.preview(s.placing, s.turned, s.moving)
      changed()
      return
    }
    if (key === 'filter-edit') {
      beginPlacement(EDIT)
      return
    }
    if (key === 'upgrade-depot' && s.depot) {
      s.layers.push({
        kind: 'refit',
        mode: s.g.racks.some(([x, z]) => x === s.depot![1] && z === s.depot![2]) ? 'move' : 'upgrade',
        tile: s.depot,
        returnFocus: key,
      })
      changed()
      return
    }
    if (!key) return
    if (s.panel === 'station' && stationInput(s, key, h.send)) {
      s.hover = s.pressed = ''
      h.sound.play('click')
      changed()
      return
    }
    const order = orderInput(s, key, h.send)
    if (order) {
      if (order === 'open') {
        s.hover = s.pressed = ''
        if (s.focus) s.focus = 'dismiss'
      }
      if (order !== 'sent') h.sound.play(order)
      changed()
      return
    }
    const active = s.layers.at(-1)
    if (active && !key.startsWith('speed')) {
      if (active.kind === 'refit' && key.startsWith('edit-')) {
        const [kind, x, z] = active.tile
        if (key === 'edit-confirm') {
          if (active.mode === 'move') beginPlacement(kind, active.tile)
          else {
            show('')
            h.send({ type: 'refit', kind, x, z, mode: active.mode })
          }
        } else if (key === 'edit-move' || key === 'edit-upgrade' || key === 'edit-dismantle') {
          active.mode = key === 'edit-move' ? 'move' : key === 'edit-upgrade' ? 'upgrade' : 'dismantle'
          changed()
        }
        return
      }
      if (active.kind === 'build' && key === 'place' + active.building && s.panel === 'build') {
        const kind = active.building
        if (s.setup.buildable.includes(kind)) beginPlacement(kind)
        return
      }
      if (key === 'back' || key === 'close' || key === 'dismiss') {
        const layer = s.layers.pop()!
        s.hover = s.pressed = ''
        const keyboard = !!s.focus
        s.focus = ''
        h.sound.play('close')
        changed()
        if (keyboard)
          focus(
            frame().tabKeys?.includes(layer.returnFocus)
              ? layer.returnFocus
              : s.panel === 'character'
                ? 'pocket'
                : 'close',
          )
      }
      return
    }
    if (key === 'back') {
      h.sound.play('page')
      if (s.panel === 'restart') {
        show('settings')
        s.sheet = settingsPage
        if (s.focus) s.focus = 'restart'
      } else {
        show(s.characterBack)
        if (s.characterBack && s.focus && !leftTent(s.person)) s.focus = 'person' + s.person
      }
      return
    }
    if (key === 'info' && s.selectedNpc !== null) key = 'person' + s.selectedNpc
    if (!key.startsWith('speed')) s.selectedNpc = null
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
    if (/^station\d+$/.test(key)) {
      const tile = s.g.buildings.find(
        ([k, x, z]) =>
          (k === 10 || k === 11 || s.setup.recipes.some((r) => r.station === k)) &&
          siteKey({ x, z }) === Number(key.slice(7)),
      )
      if (!tile) return
      const [kind, x, z] = tile
      s.station = { kind, x, z }
      cancelPlacement()
      h.sound.play('open')
      show('station')
      return
    }
    if (/^depot\d+$/.test(key)) {
      const id = Number(key.slice(5))
      s.depot = s.g.buildings.find(([k, x, z]) => k === 4 && siteKey({ x, z }) === id)
      if (!s.depot) return
      cancelPlacement()
      h.sound.play('open')
      show('depot')
      return
    }
    if (key === 'open-depot') {
      h.sound.play('open')
      show('bag')
      return
    }
    if (
      colonyIntent(
        s,
        key,
        (next) => {
          cancelPlacement()
          show(next)
        },
        h.send,
      )
    ) {
      if (['skills', 'stats', 'social', 'pocket'].includes(key)) h.sound.play('page')
      else if (/^(spin|skill|float)/.test(key)) h.sound.play('click')
      changed()
      return
    }
    if (workIntent(s, key, h.send)) {
      if (key === 'trash-work' && s.focus) s.focus = 'keep-work'
      if (key === 'keep-work' && s.focus) s.focus = 'trash-work'
      if (key === 'hide-work' && s.focus) s.focus = 'build'
      h.sound.play(key === 'hide-work' ? 'close' : 'click')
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
    if (key === 'review' && s.panel === 'settings' && s.setup.review) {
      window.open('/test/info/', '_blank', 'noopener,noreferrer')
      return
    }
    if (key.startsWith('license:')) {
      const url = key.slice(8)
      if (credits.includes(url)) window.open(url, '_blank', 'noopener,noreferrer')
      return
    }
    if (key === 'retry' || key === 'home') {
      window.location.reload()
      return
    }
    if (s.panel === 'build' && key.startsWith('filter-')) {
      const group = buildGroups.find((b) => key === 'filter-' + b.id)
      if (!group || group.id === s.buildGroup) return
      s.buildGroup = group.id
      s.sheet = 0
      s.pressed = s.hover = ''
      if (s.focus) s.focus = key
      h.sound.play('page')
      announce(group.title)
      changed()
      return
    }
    if (
      s.panel === 'build' &&
      /^plan\d+$/.test(key) &&
      s.setup.buildable.includes(i) &&
      inGroup(i, s.buildGroup)
    ) {
      s.layers.push({ kind: 'build', building: i, returnFocus: key })
      s.pressed = s.hover = ''
      if (s.focus) s.focus = 'dismiss'
      h.sound.play('open')
      announce(structures[i])
      changed()
      return
    }
    const inspect = /^(item|inspect|cargo|driftItem|netItem|regionItem)(\d+)(?:-(\d+))?$/.exec(key)
    if (inspect) {
      const [, prefix, id, ordinal] = inspect
      const item = Number(id)
      if (!items[item]) return
      if (prefix === 'item') show('bag', key)
      const source =
        prefix === 'netItem'
          ? 'net'
          : prefix === 'regionItem'
            ? 'region'
            : prefix === 'cargo'
              ? 'pocket'
              : prefix === 'driftItem'
                ? 'float'
                : 'stock'
      s.layers.push({
        kind: 'item',
        source,
        item,
        index: Number(ordinal ?? 0),
        returnFocus: prefix === 'item' ? 'inspect' + id : key,
      })
      s.pressed = s.hover = ''
      if (s.focus) s.focus = 'dismiss'
      h.sound.play('open')
      announce(items[item])
      changed()
      return
    }
    if (key === 'population') {
      h.sound.play('open')
      cancelPlacement()
      show('team', 'population')
      return
    }
    if (pages.includes(key) || (!s.panel && /^person\d+$/.test(key))) h.sound.play('open')
    else if (!/^(job|tech|confirm)/.test(key)) h.sound.play('click')
    if (pages.includes(key)) {
      cancelPlacement()
      show(key, key)
      return
    }
    if (/^person\d+$/.test(key) && s.g.people[i]) {
      s.person = i
      s.characterBack =
        s.panel === 'team' ? 'team' : s.panel === 'station' && s.station?.kind === 11 ? 'station' : ''
      s.characterTab = 'stats'
      s.mentorPage = 0
      s.facing = 0
      s.chosenSkill = s.g.people[i].job
      cancelPlacement()
      show('character', key)
      changed()
      return
    }
    if (/^speed[0-3]$/.test(key)) {
      speed(!i && !s.speed ? lastSpeed : i)
      return
    }
    if (/^tech[0-2]$/.test(key)) {
      h.send({ type: 'research', tech: i })
      return
    }
    if (key === 'confirm' && (s.panel === 'restart' || s.panel === 'end')) {
      if (!pending) {
        pending = true
        h.send({ type: 'restart' })
      }
      return
    }
    if (key === 'reset') h.camera(key)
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
        if (e.repeat) return true
        if (s.confirmSite) {
          action('keep-work')
          return true
        }
        if (!s.panel && s.placing < 0 && s.site === null && s.selectedNpc === null) {
          action('settings')
          return true
        }
        action((s.panel === 'character' && s.characterBack) || s.panel === 'restart' ? 'back' : 'close')
        return true
      }
      if (
        s.panel &&
        !s.layers.length &&
        ['PageUp', 'PageDown', 'ArrowLeft', 'ArrowRight'].includes(e.key) &&
        frame().sheetCount > 1
      ) {
        if (!e.repeat) turnSheet(s.sheet + (e.key === 'PageUp' || e.key === 'ArrowLeft' ? -1 : 1))
        return true
      }
      if (s.panel === 'end' || e.altKey || e.ctrlKey || e.metaKey) return false
      if (!s.panel && s.placing < 0 && s.site === null) {
        const tool = shortcut(e.code)
        if (tool) {
          if (!e.repeat) action(tool)
          return true
        }
      }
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
    if (s.panel === 'character' && s.characterBack === 'station' && s.station) {
      const { kind, x, z } = s.station
      if (!next.buildings.some(([k, a, b]) => k === kind && a === x && b === z)) s.characterBack = ''
    }
    if (s.panel === 'station' && s.station) {
      const station = s.station
      if (/^person\d+$/.test(s.focus) && leftTent(Number(s.focus.slice(6)))) s.focus = 'close'
      const here = (o: { x: number; z: number }) => o.x === station.x && o.z === station.z
      if (!next.buildings.some(([k, x, z]) => station.kind === k && here({ x, z }))) show('')
      else if (prior.production.some(here) && !next.production.some(here)) {
        s.layers.length = 0
        if (s.focus) s.focus = 'close'
        announce(a?.type === 'cancel_production' ? 'Đã hủy lệnh' : 'Đã giao hàng')
      }
    }
    if (
      s.selectedNpc !== null &&
      (!next.people[s.selectedNpc]?.health || doorway(next, next.people[s.selectedNpc]))
    )
      s.selectedNpc = null
    if (a?.type === 'restart') pending = false
    if (s.site !== null && !next.sites.some((t) => siteKey(t) === s.site)) {
      s.site = null
      s.confirmSite = false
    }
    const keys = new Set(next.sites.map(siteKey))
    for (const k of tags.keys()) if (!keys.has(k)) tags.delete(k)
    if (!s.panel && a?.type === 'tick' && next.collected > prior.collected) {
      // Only show net additions to storage, never projected loot or goods still at sea.
      const before = [...prior.stock, ...prior.extra]
      const gains: [number, number][] = []
      ;[...next.stock, ...next.extra].forEach((n, i) => {
        if (n > before[i]) gains.push([i, n - before[i]])
      })
      if (!gains.length) gains.push([-1, next.collected - prior.collected])
      s.gains = gains
      announce('Đã nhập kho · ' + (next.collected - prior.collected) + ' món')
      clearTimeout(deliveryExpiry)
      deliveryExpiry = window.setTimeout(() => {
        s.gains = undefined
        changed()
      }, 1550)
    }
    if (a?.type === 'target') {
      if (s.panel === 'float' && s.floatId === a.id) show('')
      toast(a.mode > 0 ? 'Đã ưu tiên món đồ' : a.mode < 0 ? 'Đã bỏ qua' : 'Thủy thủ tự chọn')
    }
    if (a?.type === 'refit') {
      cancelPlacement()
      s.site = siteKey(a.to ? { x: a.to[0], z: a.to[1] } : a)
      announce('Đã giao cải tạo')
    }
    if (a?.type === 'build' || a?.type === 'build_turned') {
      cancelPlacement()
      s.site = siteKey(a)
      announce('Đã đặt ' + structures[a.kind].toLowerCase() + ' · Tự phân công')
    }
    if (a?.type === 'research') toast('Đã học ' + techs[a.tech])
    if (a?.type === 'recruit_castaway') {
      const newcomer = next.people.at(-1)
      show('')
      toast('Đã thu nhận ' + personName(newcomer) + ' lên bè')
    }
    if (a?.type === 'dismiss_castaway') {
      if (s.panel === 'castaway') show('')
      toast('Đã bỏ qua người trôi dạt')
    }
    if (a?.type === 'tick' && !prior.castaway && next.castaway && !next.castaway.dismissed) {
      toast('Phát hiện người trôi dạt gần bè · ' + next.castaway.name)
    }
    if (a?.type === 'restart') {
      cancelPlacement()
      show('')
      speed(1)
      h.camera('reset')
      s.gains = undefined
      s.person = 0
      s.mentorPage = 0
      s.workCrewPage = 0
      s.opPage = 0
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
      toast('Thiếu dự trữ · Ưu tiên khẩu phần và bình nước')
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
        selectedNpc: s.selectedNpc,
        characterTab: s.characterTab,
        layers: s.layers,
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
        regions: [...f.regions, ...(f.overlay ?? [])].map(({ id, x, y, w, h, stamp, opacity = 1 }) => ({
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
    place(x: number, z: number, turned = s.turned) {
      if (s.placing < 0 || s.placing === EDIT) return
      if (s.moving) {
        const [kind, a, b] = s.moving
        h.send({ type: 'refit', kind, x: a, z: b, mode: 'move', turned, to: [x, z] })
      } else h.send({ type: turned ? 'build_turned' : 'build', x, z, kind: s.placing })
    },
    building(kind: number, x: number, z: number) {
      const locked = s.g.sites.find((site) => site.change?.from[0] === x && site.change.from[1] === z)
      if (locked) return action('site' + siteKey(locked))
      if (s.placing !== EDIT) return action((kind === 4 ? 'depot' : 'station') + siteKey({ x, z }))
      cancelPlacement()
      show('build')
      s.layers.push({
        kind: 'refit',
        tile: [kind, x, z],
        mode: kind === 0 ? 'dismantle' : 'move',
        returnFocus: 'filter-edit',
      })
      changed()
    },
    selectNpc(id: number | null, point?: { x: number; y: number }) {
      if (id !== null) {
        cancelPlacement()
        h.sound.play('click')
      }
      npcPoint = point
      s.selectedNpc = s.selectedNpc === id ? null : id
      changed()
    },
    trackNpc(locate: (id: number) => { x: number; y: number }) {
      if (s.selectedNpc === null || s.panel || s.pressed === 'info') return
      const p = locate(s.selectedNpc),
        old = npcPoint
      if (old?.x !== p.x || old.y !== p.y) {
        npcPoint = p
        dirty = true
      }
    },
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
      if (!was || Math.abs(was.x - x) >= 2 || Math.abs(was.y - y) >= 2) {
        tags.set(k, { x, y })
        if (!s.panel) dirty = true
      }
    },
    projectCastaway: (p: { id: number; x: number; y: number; inView: boolean } | null) => {
      const same =
        (!p && !castawayTag) ||
        (!!p &&
          !!castawayTag &&
          p.id === castawayTag.id &&
          p.inView === castawayTag.inView &&
          Math.abs(p.x - castawayTag.x) < 2 &&
          Math.abs(p.y - castawayTag.y) < 2)
      if (!same) {
        castawayTag = p
        if (!s.panel) dirty = true
      }
    },
  }
}
