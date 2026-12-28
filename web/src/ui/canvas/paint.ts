import { hudFont } from './boot'
import { iconNames, iconUrl } from '../assets/art'
import { compass } from '../assets/compass'
import { portrait, proceduralPortrait } from '../assets/portrait'
import { lookKey, rankInfo } from '../../game/crew'
import type { Look, Person } from '../../game/types'
import type { Chip } from './types'

type C = CanvasRenderingContext2D
export const ink = '#3d271d',
  deep = '#1c474e',
  sea = '#1d6d66',
  jade = '#4da88e',
  paper = '#fff3d4',
  pale = '#fff9e8',
  brass = '#deb565',
  oxide = '#b34130',
  red = '#c84b37',
  woodShadow = '#8c4b23',
  wood = '#c5753a',
  woodHighlight = '#f6c065',
  parchmentShade = '#f4e0b4',
  cardStroke = '#cfa96e'

const imgs = new Map<string, HTMLImageElement | null>()
let revision = 0,
  queued = false

export function version() {
  return revision
}

// Decode HUD icons while waiting for the save and models. Portraits are
// generated lazily because their appearance depends on the current crew.
export async function prepareIcons() {
  const pending: Promise<void>[] = []
  for (const name of [...iconNames, 'compass-dial']) {
    art(name, () => {}, pending)
  }
  await Promise.allSettled(pending)
}

export function art(name: string, redraw: () => void, pending?: Promise<void>[]) {
  if (imgs.has(name)) return imgs.get(name) ?? null
  let url: string | undefined
  if (name === 'compass-dial') {
    const dial = compass
      .replace(/<g id="needle">[\s\S]*?<\/g>/, '')
      .replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" ')
    url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(dial)
  } else {
    const match = /^portrait([0-2]):(.*)$/.exec(name)
    const proc = !match && /^portraitL:([\d-]+):(.*)$/.exec(name)
    if (match) {
      const svg = portrait(Number(match[1]), match[2]).replace(
        '<svg ',
        '<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" ',
      )
      url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)
    } else if (proc) {
      const [sex, skin, hair, style, face, beard, build, shirt] = proc[1].split('-').map(Number)
      const look: Look = { sex, skin, hair, style, face, beard, build, shirt }
      const svg = proceduralPortrait(look, proc[2]).replace(
        '<svg ',
        '<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" ',
      )
      url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)
    } else url = iconUrl(name)
  }
  imgs.set(name, null)
  if (url) {
    const image = new Image()
    const loaded = () => {
      imgs.set(name, image)
      if (!queued) {
        queued = true
        queueMicrotask(() => {
          queued = false
          revision++
          redraw()
        })
      }
    }
    if (!pending) image.onload = loaded
    image.src = url
    if (pending) pending.push(image.decode().then(loaded))
  }
  return null
}

export function roundBox(
  c: C,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  fill: string | CanvasGradient,
  stroke?: string,
  lineWidth = 1.5,
) {
  const rad = Math.max(0, Math.min(r, w / 2, h / 2))
  c.beginPath()
  c.roundRect(x, y, w, h, rad)
  c.fillStyle = fill
  c.fill()
  if (stroke) {
    c.strokeStyle = stroke
    c.lineWidth = lineWidth
    c.stroke()
  }
}

// Keep shape() as a rounded bevelled plank helper so callers stay tactile and warm.
export function shape(
  c: C,
  x: number,
  y: number,
  w: number,
  h: number,
  cut: number,
  fill: string | CanvasGradient,
  stroke?: string,
  lineWidth = 1.4,
) {
  roundBox(c, x, y, w, h, cut, fill, stroke, lineWidth)
}

export function woodFrame(c: C, x: number, y: number, w: number, h: number, r = 11, innerFill = paper) {
  const bevel = Math.min(4, Math.max(2.5, h * 0.08))
  // Soft warm drop shadow on water
  roundBox(c, x, y + 2.5, w, h - 1, r, 'rgba(28, 20, 12, 0.28)')
  // Outer espresso ink outline + lower wood shadow thickness
  roundBox(c, x, y, w, h - 1.5, r, woodShadow, ink, 1.8)
  // Main honey driftwood rim
  const grad = c.createLinearGradient(x, y, x, y + h - 3)
  grad.addColorStop(0, woodHighlight)
  grad.addColorStop(0.24, '#e59a4c')
  grad.addColorStop(1, wood)
  roundBox(c, x + 1.2, y + 1, w - 2.4, h - 4, Math.max(2, r - 1), grad)
  // Subtle sunlit top ridge
  if (w > 22) {
    c.save()
    c.strokeStyle = '#fff0b8'
    c.lineWidth = 1.3
    c.lineCap = 'round'
    c.beginPath()
    c.moveTo(x + r, y + 2.2)
    c.lineTo(x + w - r, y + 2.2)
    c.stroke()
    c.restore()
  }
  // Inner recessed panel
  const pad = Math.min(bevel, 3.6)
  const ix = x + pad,
    iy = y + pad - 0.5,
    iw = Math.max(4, w - pad * 2),
    ih = Math.max(4, h - pad * 2 - 2.2)
  let fill: string | CanvasGradient = innerFill
  if (innerFill === paper) {
    const pGrad = c.createLinearGradient(ix, iy, ix, iy + ih)
    pGrad.addColorStop(0, pale)
    pGrad.addColorStop(1, parchmentShade)
    fill = pGrad
  }
  roundBox(c, ix, iy, iw, ih, Math.max(2, r - pad), fill, '#9c5b2e', 1.2)
  if (innerFill === paper && iw > 18) {
    c.save()
    c.strokeStyle = 'rgba(255, 253, 240, 0.72)'
    c.lineWidth = 1
    c.beginPath()
    c.moveTo(ix + 6, iy + 1.3)
    c.lineTo(ix + iw - 6, iy + 1.3)
    c.stroke()
    c.restore()
  }
}

export function tileFace(
  c: C,
  x: number,
  y: number,
  w: number,
  h: number,
  opts: { active?: boolean; disabled?: boolean; danger?: boolean; warm?: boolean } = {},
  r = 9,
) {
  const { active, disabled, danger, warm } = opts
  const lip = active ? '#408b77' : disabled ? '#d4bf9a' : danger ? '#c36a50' : '#cc9e5a'
  const face = c.createLinearGradient(x, y, x, y + h)
  face.addColorStop(
    0,
    active ? '#e3f6db' : disabled ? '#f1e4c8' : danger ? '#fff0d9' : warm ? '#fff3bb' : '#fffdf0',
  )
  face.addColorStop(
    1,
    active ? '#abdcc9' : disabled ? '#e7d7b5' : danger ? '#f9c6ab' : warm ? '#f7ca73' : '#fae7bd',
  )
  roundBox(c, x, y + 2, w, h - 2, r, lip)
  roundBox(
    c,
    x,
    y,
    w,
    h - 2.5,
    r,
    face,
    active ? sea : disabled ? '#c7ac7c' : danger ? oxide : '#b17a40',
    active ? 1.6 : 1,
  )
  if (!disabled) rule(c, x + r, y + 1.5, w - r * 2, '#fffdf1')
  if (active && w > 48) {
    // A short brass marker set into the lower lip of the selected slot.
    roundBox(c, x + w / 2 - 11, y + h - 4, 22, 3.5, 1.75, '#ffcd65', '#9e632c', 0.9)
  }
}

export function dot(c: C, x: number, y: number, r: number, color: string) {
  c.beginPath()
  c.arc(x, y, r, 0, Math.PI * 2)
  c.fillStyle = color
  c.fill()
}

export function rule(c: C, x: number, y: number, w: number, color = cardStroke) {
  c.fillStyle = color
  c.fillRect(x, y, w, 1)
}

export function text(
  c: C,
  s: string,
  x: number,
  y: number,
  sz = 14,
  color = ink,
  bold = false,
  align: CanvasTextAlign = 'left',
  maxWidth?: number,
) {
  c.save()
  c.font = hudFont(sz, bold)
  c.textBaseline = 'middle'
  c.textAlign = align
  c.fillStyle = color
  if (maxWidth !== undefined && maxWidth > 0) c.fillText(s, x, y, maxWidth)
  else c.fillText(s, x, y)
  c.restore()
}

export function measureText(s: string, sz: number, bold = false) {
  const ctx = measureCanvas()
  if (!ctx) return s.length * sz * 0.56
  ctx.font = hudFont(sz, bold)
  return ctx.measureText(s).width
}

let measureCtx: CanvasRenderingContext2D | null | undefined
function measureCanvas() {
  if (measureCtx === undefined)
    measureCtx =
      typeof document !== 'undefined' ? document.createElement('canvas').getContext('2d') : null
  return measureCtx
}

export function chipWidth(chip: Chip, h = 21, sz = 11.5) {
  const iconSize = Math.max(12, h - 6)
  return Math.ceil(6 + iconSize + 3 + measureText(chip.text, sz, true) + 6)
}

export function drawChip(
  c: C,
  x: number,
  y: number,
  h: number,
  chip: Chip,
  redraw: () => void,
  sz = 11.5,
) {
  const w = chipWidth(chip, h, sz)
  const bg = chip.danger ? '#fbd8c5' : chip.accent ? '#e2eed9' : '#f5e4be'
  const bd = chip.danger ? '#b84535' : chip.accent ? '#69a28d' : '#d2b37c'
  const fg = chip.danger ? oxide : chip.accent ? sea : ink
  roundBox(c, x, y, w, h, h / 2, bg, bd, 1)
  const iconSize = Math.max(12, h - 6)
  glyph(c, chip.icon, x + 5, y + (h - iconSize) / 2, iconSize, redraw, fg)
  text(c, chip.text, x + 5 + iconSize + 3, y + h / 2 + 0.5, sz, fg, true, 'left')
  return w
}

export function focus(c: C, x: number, y: number, w: number, h: number, st: string) {
  if (!st) return
  c.save()
  if (st === 'focus') {
    // Only Tab navigation gets a marker. Brass pointers read on both light and dark artwork.
    for (const dir of [-1, 1]) {
      const at = x + w / 2 + dir * (w / 2 - 3.5)
      c.beginPath()
      c.moveTo(at, y + h / 2 - 5.5)
      c.lineTo(at - dir * 6, y + h / 2)
      c.lineTo(at, y + h / 2 + 5.5)
      c.closePath()
      c.lineJoin = 'round'
      c.lineWidth = 1.6
      c.strokeStyle = ink
      c.stroke()
      c.fillStyle = '#ffce56'
      c.fill()
    }
  } else {
    // A soft change of light on the artwork instead of a second outline.
    const light = c.createRadialGradient(
      x + w / 2,
      y + h / 2,
      0,
      x + w / 2,
      y + h / 2,
      Math.max(w, h) * 0.55,
    )
    light.addColorStop(0, st === 'pressed' ? 'rgba(96,46,16,.32)' : 'rgba(255,222,110,.38)')
    light.addColorStop(1, st === 'pressed' ? 'rgba(96,46,16,0)' : 'rgba(255,231,145,0)')
    roundBox(c, x + 1, y + 1, w - 2, h - 2, Math.min(10, h / 3), light)
  }
  c.restore()
}

// Lacquered teal panel and brass fittings shared by the bridge, tool belt and chart.
export function enamel(c: C, x: number, y: number, w: number, h: number, r: number) {
  const g = c.createLinearGradient(x, y, x, y + h)
  g.addColorStop(0, '#306268')
  g.addColorStop(0.5, deep)
  g.addColorStop(1, '#10363f')
  roundBox(c, x, y, w, h, r, g, '#52321f', 1.4)
  rule(c, x + r, y + 1, w - 2 * r, '#609393')
}

export function socket(c: C, x: number, y: number, r: number, pressed = false) {
  dot(c, x, y + 1.8, r + 0.7, '#342219')
  dot(c, x, y, r, ink)
  dot(c, x, y, r - 1.5, '#bc7434')
  dot(c, x, y - 1, r - 2, '#ffdc86')
  dot(c, x, y, r - 3.8, '#945127')
  const g = c.createLinearGradient(x, y - r, x, y + r)
  g.addColorStop(0, pressed ? '#edbd73' : '#fffdf1')
  g.addColorStop(1, pressed ? '#ffda8a' : '#f8dc9d')
  c.beginPath()
  c.arc(x, y, r - 5, 0, Math.PI * 2)
  c.fillStyle = g
  c.fill()
  c.beginPath()
  c.arc(x, y, r - 2.4, Math.PI * 1.12, Math.PI * 1.65)
  c.strokeStyle = '#fff4bf'
  c.lineWidth = 1.4
  c.stroke()
}

export function heading(
  c: C,
  w: number,
  h: number,
  icon: string,
  title: string,
  max: number,
  redraw: () => void,
) {
  enamel(c, 5, 5, w - 10, h - 5, 10)
  rule(c, 15, h - 2, w - 30, '#b58348')
  socket(c, 32, h / 2 + 2, 21)
  glyph(c, icon, 19, h / 2 - 11, 26, redraw, ink)
  text(c, title, 61, h / 2 + 4, 21, pale, true, 'left', max)
}

export function plate(c: C, w: number, h: number, light = false) {
  woodFrame(c, 1, 1, w - 2, h - 2, 11, light ? paper : deep)
}

function strokePath(c: C, pts: number[][], col: string, line: number) {
  c.beginPath()
  pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)))
  c.strokeStyle = col
  c.lineWidth = line
  c.lineJoin = 'round'
  c.lineCap = 'round'
  c.stroke()
}

export function glyph(
  c: C,
  name: string,
  x: number,
  y: number,
  size: number,
  redraw: () => void,
  color = paper,
) {
  if (!name) return
  let img = art(name, redraw)
  if (!img && /^person[0-2]$/.test(name)) img = art('portrait' + name.slice(6) + ':Khỏe mạnh', redraw)
  if (img) {
    c.drawImage(img, x, y, size, size)
    return
  }
  c.save()
  c.translate(x, y)
  c.scale(size / 24, size / 24)
  const p = (pts: number[][]) => strokePath(c, pts, color, 2.2)
  switch (name) {
    case 'minus':
      p([
        [5, 12],
        [19, 12],
      ])
      break
    case 'plus':
      p([
        [5, 12],
        [19, 12],
      ])
      p([
        [12, 5],
        [12, 19],
      ])
      break
    case 'play':
      c.fillStyle = color
      c.beginPath()
      c.moveTo(6, 4)
      c.lineTo(20, 12)
      c.lineTo(6, 20)
      c.closePath()
      c.fill()
      break
    case 'pause':
      c.fillStyle = color
      c.beginPath()
      c.roundRect(6, 5, 4.2, 14, 1.5)
      c.roundRect(13.8, 5, 4.2, 14, 1.5)
      c.fill()
      break
    case 'rotate':
      c.beginPath()
      c.strokeStyle = color
      c.lineWidth = 2.2
      c.lineCap = 'round'
      c.arc(12, 12, 6.8, 0.15, Math.PI * 1.62)
      c.stroke()
      p([
        [12.5, 2.8],
        [17.2, 4.2],
        [15.8, 8.8],
      ])
      break
    case 'close':
    case 'x':
      p([
        [6.5, 6.5],
        [17.5, 17.5],
      ])
      p([
        [17.5, 6.5],
        [6.5, 17.5],
      ])
      break
    case 'back':
      p([
        [16, 5],
        [8, 12],
        [16, 19],
      ])
      p([
        [8, 12],
        [21, 12],
      ])
      break
    case 'arrow':
      p([
        [9, 5.5],
        [15.5, 12],
        [9, 18.5],
      ])
      break
    case 'check':
      p([
        [4.5, 12.5],
        [9.5, 17.5],
        [19.5, 6.5],
      ])
      break
    case 'trash':
      p([
        [5, 7],
        [19, 7],
      ])
      p([
        [8, 7.5],
        [9, 19.5],
        [15, 19.5],
        [16, 7.5],
      ])
      p([
        [10, 4.5],
        [14, 4.5],
      ])
      break
    case 'lock':
      c.strokeStyle = color
      c.lineWidth = 2.2
      c.lineCap = 'round'
      c.beginPath()
      c.arc(12, 9.5, 4.2, Math.PI, 0, false)
      c.lineTo(16.2, 11.5)
      c.moveTo(7.8, 9.5)
      c.lineTo(7.8, 11.5)
      c.stroke()
      c.fillStyle = color
      c.beginPath()
      c.roundRect(5.5, 11, 13, 9.5, 2.4)
      c.fill()
      dot(c, 12, 15.6, 1.4, paper)
      break
    case 'warning':
      p([
        [12, 3.5],
        [21.5, 19.5],
        [2.5, 19.5],
        [12, 3.5],
      ])
      p([
        [12, 9],
        [12, 13],
      ])
      dot(c, 12, 16.2, 1.1, color)
      break
    case 'settings':
      for (let i = 0; i < 8; i++) {
        c.save()
        c.translate(12, 12)
        c.rotate((i * Math.PI) / 4)
        c.fillStyle = color
        c.fillRect(-1.7, -9, 3.4, 4.2)
        c.restore()
      }
      c.beginPath()
      c.strokeStyle = color
      c.lineWidth = 3
      c.arc(12, 12, 5.8, 0, 2 * Math.PI)
      c.stroke()
      break
    case 'compass':
    case 'reset':
      dot(c, 12, 12, 10, brass)
      dot(c, 12, 12, 8.2, paper)
      break
    default:
      if (!iconUrl(name) && !name.startsWith('portrait')) {
        c.beginPath()
        c.strokeStyle = color
        c.lineWidth = 2
        c.arc(12, 12, 5, 0, 2 * Math.PI)
        c.stroke()
      }
  }
  c.restore()
}

export function meter(
  c: C,
  x: number,
  y: number,
  w: number,
  p: number,
  track = '#d9c59d',
  fill = jade,
  h = 4,
) {
  const n = Math.min(1, Math.max(0, p / 100))
  const r = h / 2
  roundBox(c, x, y, w, h, r, track)
  if (n > 0) roundBox(c, x, y, Math.max(h, w * n), h, r, fill)
}

export function medallion(
  c: C,
  who: number | Pick<Person, 'id' | 'look'>,
  mood: string,
  cx: number,
  cy: number,
  r: number,
  redraw: () => void,
) {
  dot(c, cx, cy, r + 0.6, ink)
  dot(c, cx, cy, r - 1, '#e5b963')
  dot(c, cx, cy, r - 2.6, paper)
  c.save()
  c.beginPath()
  c.arc(cx, cy, r - 3, 0, Math.PI * 2)
  c.clip()
  const key =
    typeof who === 'number'
      ? 'portrait' + who + ':' + mood
      : who.look
        ? 'portraitL:' + lookKey(who.look) + ':' + mood
        : 'portrait' + who.id + ':' + mood
  glyph(c, key, cx - r + 2, cy - r + 2, 2 * r - 4, redraw)
  c.restore()
}

export function rankBadge(c: C, rank: number, cx: number, cy: number, r = 12) {
  const meta = rankInfo(rank)
  if (!meta.code) return
  dot(c, cx, cy + 0.8, r + 0.6, 'rgba(28,20,12,0.28)')
  dot(c, cx, cy, r, ink)
  dot(c, cx, cy, r - 1.5, meta.rim)
  dot(c, cx, cy, r - 3, meta.badge)
  text(c, meta.code, cx, cy + 0.8, Math.round(r * 1.12), meta.text, true, 'center')
}

export function pin(c: C, x: number, y: number) {
  dot(c, x, y, 2.5, ink)
  dot(c, x, y, 1.7, '#e8be66')
  dot(c, x - 0.35, y - 0.45, 0.7, '#fff6c7')
}
