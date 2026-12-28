import type { Frame, Hit, Rect } from './types'

interface HudInput {
  frame(): Frame
  modal(): boolean
  activate(key: string): void
  feedback(kind: 'hover' | 'pressed', key: string): void
  focus(key: string): void
  volume(value: number, done: boolean): void
  readFocus(): string
  readVolume(): number
  key(event: KeyboardEvent): boolean
}
type Contact = {
  owner: 'world' | 'ui' | 'blocked'
  hit?: Hit
  x: number
  y: number
  time: number
  dragged: boolean
  canSwipe: boolean
  timer?: number
  peek?: boolean
}
const inside = (r: Rect | undefined, x: number, y: number) =>
  !!r && x >= r.x && y >= r.y && x < r.x + r.w && y < r.y + r.h
const pick = (f: Frame, x: number, y: number) => {
  for (let i = f.hits.length - 1; i >= 0; i--) if (inside(f.hits[i], x, y)) return f.hits[i]
}
const enabled = (hit?: Hit) => !!hit && !!hit.key && !hit.disabled
const limit = (n: number) => Math.min(100, Math.max(0, Math.round(n / 5) * 5))

// Capture on the world canvas, BEFORE its pointer gesture handlers. Once a contact is
// claimed it cannot change owner, even when a finger crosses the HUD or a panel closes.
export function bindHudInput(canvas: HTMLCanvasElement, api: HudInput) {
  const touches = new Map<number, Contact>()
  const internal = new WeakSet<Event>()
  const events = new AbortController()
  const capture = { capture: true, passive: false, signal: events.signal }
  let hover = '',
    pressed = ''
  let onUi = false
  const local = (e: MouseEvent) => {
    const r = canvas.getBoundingClientRect()
    return [e.clientX - r.left, e.clientY - r.top] as const
  }
  const take = (e: Event) => {
    e.preventDefault()
    e.stopImmediatePropagation()
  }
  const over = (f: Frame, hit: Hit | undefined, x: number, y: number) =>
    !!hit ||
    api.modal() ||
    // Blank clock/toolbar/card art still belongs to the HUD, not to the raft underneath it.
    f.regions.some(
      (r) => r.id !== 'notice' && r.id !== 'hint' && !r.id.startsWith('chart-') && inside(r, x, y),
    )
  const info = (kind: 'hover' | 'pressed', id = '') => {
    if (kind === 'hover' ? id === hover : id === pressed) return
    if (kind === 'hover') hover = id
    else pressed = id
    api.feedback(kind, id)
  }
  const focusOn = (id: string) => {
    hover = ''
    api.focus(id)
  }
  const activate = (id: string) => {
    info('hover')
    api.activate(id)
  }
  const setSlider = (hit: Hit, x: number, done: boolean) =>
    api.volume(limit((100 * (x - hit.x)) / Math.max(1, hit.w)), done)
  const keys = (f: Frame) =>
    Array.from(
      new Set(f.tabKeys ?? f.hits.filter((h) => enabled(h) && h.kind !== 'shield').map((h) => h.key)),
    )
  const cancelWorld = (id: number) => {
    // Clear the world's captured drag/pinch state without translating release into a pick.
    const ev = new PointerEvent('pointercancel', { pointerId: id })
    internal.add(ev)
    canvas.dispatchEvent(ev)
  }
  const moveTo = (ui: boolean) => {
    if (ui && !onUi) canvas.dispatchEvent(new PointerEvent('pointerleave'))
    onUi = ui
    if (!ui) info('hover')
  }
  function stopHint(c: Contact) {
    clearTimeout(c.timer)
    c.timer = undefined
    if (c.peek) info('hover')
  }
  function blockAll() {
    for (const [id, c] of touches) {
      stopHint(c)
      if (c.owner === 'world') cancelWorld(id)
      c.owner = 'blocked'
    }
    info('pressed')
  }
  canvas.addEventListener(
    'pointerdown',
    (e) => {
      const [x, y] = local(e),
        f = api.frame(),
        hit = pick(f, x, y)
      const ui = over(f, hit, x, y)
      const multi = touches.size > 0 && (ui || [...touches.values()].some((c) => c.owner !== 'world'))
      if (multi) blockAll()
      const owner = multi || (e.button !== 0 && ui) ? 'blocked' : ui ? 'ui' : 'world'
      const c: Contact = {
        owner,
        hit,
        x,
        y,
        time: performance.now(),
        dragged: false,
        canSwipe: !f.overlay && f.sheetCount > 1 && inside(f.sheetBody, x, y) && hit?.kind !== 'slider',
      }
      touches.set(e.pointerId, c)
      canvas.focus({ preventScroll: true })
      if (api.readFocus()) focusOn('')
      if (owner === 'world') {
        moveTo(false)
        return
      }
      take(e)
      moveTo(true)
      if (canvas.hasPointerCapture(e.pointerId) === false) {
        try {
          canvas.setPointerCapture(e.pointerId)
        } catch {
          /* disjoint synthetic input */
        }
      }
      if (owner === 'ui' && hit?.key) {
        if (enabled(hit)) info('pressed', hit.key)
        if (hit.kind === 'slider' && enabled(hit)) setSlider(hit!, x, false)
        else if (e.pointerType !== 'mouse' && hit.kind !== 'shield')
          c.timer = window.setTimeout(() => {
            if (c.owner === 'ui' && !c.dragged) {
              c.peek = true
              info('hover', hit.key)
            }
          }, 420)
      }
    },
    capture,
  )
  canvas.addEventListener(
    'pointermove',
    (e) => {
      const c = touches.get(e.pointerId)
      if (c?.owner === 'world' && !api.modal()) return
      const [x, y] = local(e),
        f = api.frame(),
        h = pick(f, x, y)
      if (!c) {
        if (e.pointerType === 'touch') return
        const ui = over(f, h, x, y)
        moveTo(ui)
        if (ui) {
          take(e)
          canvas.style.cursor = enabled(h) && h?.kind !== 'shield' ? 'pointer' : 'default'
          info('hover', h && h.kind !== 'shield' ? h.key : '')
        }
        return
      }
      if (c.owner === 'world') {
        cancelWorld(e.pointerId)
        c.owner = 'blocked'
      }
      take(e)
      if (c.owner === 'blocked') return
      if (!c.dragged && Math.hypot(x - c.x, y - c.y) > 6) {
        c.dragged = true
        stopHint(c)
        info('pressed')
      }
      if (c.hit?.kind === 'slider' && enabled(c.hit)) {
        if (h?.key === c.hit.key || f.hits.some((a) => a.key === c.hit?.key && !a.disabled))
          setSlider(c.hit, x, false)
      }
    },
    capture,
  )
  canvas.addEventListener(
    'pointerup',
    (e) => {
      const c = touches.get(e.pointerId)
      const [x, y] = local(e),
        f = api.frame(),
        hit = pick(f, x, y)
      touches.delete(e.pointerId)
      // Ignoring ALL unmatched endings prevents an abandoned pointer from placing a build.
      if (!c) {
        take(e)
        return
      }
      stopHint(c)
      if (c.owner === 'world' && !over(f, hit, x, y)) return
      take(e)
      if (c.owner === 'world') {
        cancelWorld(e.pointerId)
        return
      }
      info('pressed')
      if (c.owner !== 'ui') return
      if (c.canSwipe && !c.peek && Math.abs(x - c.x) > Math.max(44, 1.5 * Math.abs(y - c.y))) {
        activate(x < c.x ? 'next-page' : 'prev-page')
        return
      }
      if (!enabled(c.hit)) return
      if (c.hit!.kind === 'slider') {
        const current = f.hits.find((a) => a.key === c.hit!.key && !a.disabled)
        if (current) setSlider(current, x, true)
      } else if (
        !c.dragged &&
        !c.peek &&
        Math.hypot(x - c.x, y - c.y) <= 6 &&
        performance.now() - c.time < (e.pointerType === 'mouse' ? 650 : 420) &&
        enabled(hit) &&
        hit!.key === c.hit!.key &&
        hit!.kind === c.hit!.kind
      )
        activate(hit!.key)
    },
    capture,
  )
  function lost(e: PointerEvent) {
    if (internal.has(e)) return
    const c = touches.get(e.pointerId)
    if (!c) return
    touches.delete(e.pointerId)
    stopHint(c)
    if (c.owner !== 'world') take(e)
    else if (e.type === 'lostpointercapture') cancelWorld(e.pointerId)
    info('pressed')
  }
  canvas.addEventListener('pointercancel', lost, capture)
  canvas.addEventListener('lostpointercapture', lost, capture)
  canvas.addEventListener('pointerleave', () => info('hover'), capture)
  canvas.addEventListener(
    'wheel',
    (e) => {
      const [x, y] = local(e),
        f = api.frame()
      if (!over(f, pick(f, x, y), x, y)) return
      take(e)
    },
    capture,
  )
  canvas.addEventListener(
    'contextmenu',
    (e) => {
      const [x, y] = local(e),
        f = api.frame()
      if (over(f, pick(f, x, y), x, y) || [...touches.values()].some((c) => c.owner !== 'world')) {
        // Native press-and-hold menu must not erase the visible hint or activate the button.
        if (![...touches.values()].some((c) => c.peek)) blockAll()
        take(e)
      }
    },
    capture,
  )
  canvas.tabIndex = 0
  window.addEventListener(
    'keydown',
    (e) => {
      if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return
      if (e.target !== canvas && e.target !== document.body && e.target !== document.documentElement)
        return
      const focus = api.readFocus()
      if (e.key === 'Tab') {
        const list = keys(api.frame())
        if (!list.length) return
        const pos = list.indexOf(focus)
        if (!api.modal() && pos >= 0 && (e.shiftKey ? pos === 0 : pos === list.length - 1)) {
          focusOn('')
          return // let the browser leave the game
        }
        take(e)
        canvas.focus({ preventScroll: true })
        focusOn(
          list[
            pos < 0
              ? e.shiftKey
                ? list.length - 1
                : 0
              : (pos + (e.shiftKey ? -1 : 1) + list.length) % list.length
          ],
        )
        return
      }
      if (focus && keys(api.frame()).includes(focus)) {
        const hit = api.frame().hits.find((h) => h.key === focus && !h.disabled && h.kind !== 'shield')
        if (hit?.kind === 'slider') {
          const delta: Record<string, number> = {
            ArrowLeft: -5,
            ArrowDown: -5,
            ArrowRight: 5,
            ArrowUp: 5,
            PageUp: 10,
            PageDown: -10,
          }
          if (e.key in delta || e.key === 'Home' || e.key === 'End') {
            take(e)
            api.volume(
              limit(e.key === 'Home' ? 0 : e.key === 'End' ? 100 : api.readVolume() + delta[e.key]),
              true,
            )
            return
          }
        }
        if ((e.key === 'Enter' || e.code === 'Space') && hit) {
          take(e)
          if (!e.repeat && hit.kind !== 'slider') activate(focus)
          return
        }
      }
      if (api.key(e)) take(e)
    },
    capture,
  )
  const reset = () => {
    blockAll()
    touches.clear()
    info('hover')
    onUi = false
  }
  window.addEventListener('blur', reset, { signal: events.signal })
  document.addEventListener(
    'visibilitychange',
    () => {
      if (document.hidden) reset()
    },
    { signal: events.signal },
  )
  return () => {
    reset()
    events.abort()
  }
}
