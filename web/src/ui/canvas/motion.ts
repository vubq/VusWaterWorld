import type { Frame, Region, HudState } from './types'

const chart = (r: Region) => r.id.startsWith('chart-')
const pager = (key: string) => key === 'prev-page' || key === 'next-page'

// Move cached quads only. The simulation clock may be paused while the HUD is still moving.
export function hudMotion(invalidate: () => void) {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)')
  let previous: Frame | undefined,
    lastPanel = '',
    width = 0,
    height = 0
  let displayed: Region[] = [],
    outgoing: Region[] = [],
    start = 0
  let resize: { from: number; to: number; at: number } | undefined
  const arrivals = new Map<string, number>()
  let openedAt: number | undefined
  let hover = ''

  function bodyHeight(now: number, target: number) {
    if (!resize) return target
    const t = Math.min(1, (now - resize.at) / 175)
    const progress = t * t * (3 - 2 * t)
    const h = resize.from + (resize.to - resize.from) * progress
    if (t === 1) resize = undefined
    return Math.round(h)
  }

  return (frame: Frame, state: HudState, w: number, h: number): Frame => {
    const panel = state.panel
    if (openedAt === undefined && frame === previous && !outgoing.length && !arrivals.size && !resize)
      return frame
    const now = performance.now()
    if (!frame.overlay || reduce.matches) openedAt = undefined
    else if (!previous?.overlay) openedAt = now
    if (frame.overlay || !previous || width !== w || height !== h || reduce.matches) {
      outgoing = []
      resize = undefined
      arrivals.clear()
    } else if (previous !== frame) {
      const before = previous.sheetBody,
        after = frame.sheetBody
      if (panel !== lastPanel) {
        start = now
        outgoing = panel ? [] : displayed
        resize = undefined
        if (panel) arrivals.set('chart-sheet', now)
      } else if (
        before &&
        after &&
        (frame.bottomAnchored ? after.y + after.h === before.y + before.h : after.y === before.y) &&
        frame.sheetCount > 1 &&
        previous.sheetCount > 1
      ) {
        // A page change replaces only the contents. Start a reversal at the
        // current edge, including when the user flips back before it settles.
        if (before.h !== after.h) {
          const from = bodyHeight(now, before.h)
          resize = from === after.h ? undefined : { from, to: after.h, at: now }
        }
      } else resize = undefined
      const target = state.pressed || state.focus || state.hover
      if (target !== hover) {
        hover = target
        if (frame.regions.some((r) => r.id === 'tool-' + target)) arrivals.set('lift', now)
      }
      for (const id of arrivals.keys())
        if (id !== 'lift' && !frame.regions.some((r) => r.id === id)) arrivals.delete(id)
      for (const r of frame.regions) {
        if (
          !['notice', 'hint', 'work-detail', 'placement', 'belt', 'delivery', 'npc-info'].includes(r.id)
        )
          continue
        if (
          !previous.regions.some((old) => old.id === r.id && (r.id !== 'hint' || r.stamp === old.stamp))
        )
          arrivals.set(r.id, now)
      }
    }
    previous = frame
    lastPanel = panel
    width = w
    height = h
    if (!outgoing.length && !arrivals.size && !resize) {
      displayed = panel ? frame.regions.filter(chart) : []
      if (frame.overlay && openedAt !== undefined) {
        const t = Math.min(1, (now - openedAt) / 135)
        if (t < 1) {
          invalidate()
          const opacity = 1 - (1 - t) ** 3
          return { ...frame, overlay: frame.overlay.map((r) => ({ ...r, opacity })) }
        }
        openedAt = undefined
      }
      return frame
    }

    const slide = (id: string, duration: number) => {
      const since = arrivals.get(id)
      if (since === undefined) return 0
      const t = Math.min(1, (now - since) / duration)
      if (t >= 1) arrivals.delete(id)
      return (1 - t) ** 3
    }
    const belt = slide('belt', 170)
    const lifted = slide('lift', 220)
    const opening = slide('chart-sheet', 205)
    const body = frame.sheetBody
    const side = body && body.x > w * 0.25
    const target = body?.h ?? 0
    const delta = bodyHeight(now, target) - target
    const rawDy = (side ? 0 : 16 * opening) - (frame.bottomAnchored ? delta : 0)
    const dx = side ? 12 * opening : 0,
      dy = body ? Math.min(rawDy, Math.max(0, h - (body.y + body.h))) : rawDy
    const regions = frame.regions.map((r) => {
      if (chart(r)) {
        if (!opening && (!delta || (!frame.bottomAnchored && r.id === 'chart-sheet'))) return r
        return {
          ...r,
          x: r.x + dx,
          y: r.y + dy + (r.id === 'chart-footer' ? delta : 0),
          h: r.id === 'chart-body' ? Math.min(r.textureHeight ?? r.h, r.h + delta) : r.h,
          opacity: 1 - 0.76 * opening,
        }
      }
      const tool = r.id.startsWith('tool-')
      const shift = tool || r.id === 'belt' ? belt : slide(r.id, 145)
      const bounce = tool && r.id === 'tool-' + hover ? 16 * lifted * (1 - lifted) : 0
      if (!shift && !bounce) return r
      return { ...r, y: r.y + 8 * shift - bounce, opacity: 1 - 0.76 * shift }
    })
    if (panel) displayed = regions.filter(chart)
    if (outgoing.length) {
      const t = (now - start) / 125
      if (t >= 1) outgoing = []
      else
        for (const r of outgoing) {
          const side = r.x > w * 0.25
          regions.push({
            ...r,
            x: r.x + (side ? 12 * t : 0),
            y: r.y + (side ? 0 : 12 * t),
            opacity: (r.opacity ?? 1) * (1 - t) ** 2,
          })
        }
    }
    if (!arrivals.size && !outgoing.length && !resize) return frame
    invalidate()
    if ((!dx && !dy && !delta) || !body) return { ...frame, regions }
    const bottom = body.y + body.h + delta
    const hits = frame.hits
      .map((hit) => {
        if (hit.key.startsWith('speed') || hit.key === 'retry' || hit.w === w) return hit
        const nav = pager(hit.key)
        const shield = hit.kind === 'shield'
        if (shield && hit.w !== body.w) return hit
        const height = shield ? hit.h + delta : nav ? hit.h : Math.min(hit.h, bottom - hit.y)
        return { ...hit, x: hit.x + dx, y: hit.y + dy + (nav ? delta : 0), h: height }
      })
      .filter((hit) => hit.h > 0)
    return {
      ...frame,
      regions,
      hits,
      sheetBody: { ...body, x: body.x + dx, y: body.y + dy, h: body.h + delta },
    }
  }
}
