import { deep, ink, roundBox, text } from '../canvas/paint'

// The sky, sea and foreground are drawn only when the panel cache changes.
const colors = [
  ['#6ed6ec', '#ffe598', '#229ebe', '#155886'],
  ['#93cdc0', '#ffe599', '#279886', '#184c50'],
  ['#7898bd', '#ffd599', '#347b96', '#233c5e'],
  ['#8fcfa4', '#ffeb9f', '#259987', '#174d48'],
  ['#ffa197', '#ffefad', '#35c2c8', '#146083'],
]

export function regionBanner(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  zone: number,
  name: string,
  description: string,
) {
  const [sky, horizon, wave, ocean] = colors[zone]
  c.save()
  c.translate(x, y)
  c.beginPath()
  c.roundRect(0, 0, w, h, 11)
  c.clip()
  const grad = c.createLinearGradient(0, 0, 0, h)
  grad.addColorStop(0, sky)
  grad.addColorStop(0.49, horizon)
  grad.addColorStop(0.5, wave)
  grad.addColorStop(1, ocean)
  c.fillStyle = grad
  c.fillRect(0, 0, w, h)
  c.save()
  c.translate(w - 1.42 * h, 0)
  c.scale(h / 90, h / 90)
  c.lineJoin = 'round'
  c.lineCap = 'round'
  function path(d: string, fill: string, stroke = '', width = 2) {
    const p = new Path2D(d)
    if (fill) {
      c.fillStyle = fill
      c.fill(p)
    }
    if (stroke) {
      c.strokeStyle = stroke
      c.lineWidth = width
      c.stroke(p)
    }
  }
  c.fillStyle = '#fff5ba'
  c.beginPath()
  c.arc(58, 35, 21, 0, Math.PI * 2)
  c.fill()
  path('M-22 36H24Q23 30 17 31Q10 20 3 30Q-5 28-8 34ZM86 26h48v-9q-12-8-18 1q-14-6-18 5Z', '#fffae2bb')
  path('M18 17q6-1 9 4q1-6 7-7M7 24q4 0 6 3q1-4 5-5', '', deep, 1.8)
  path('M-600 50H-42Q-5 41 29 48T92 47T150 45V95H-600Z', wave, '#fffae7')
  path('M43 51h29m-33 4h21m-9 4h30m-38 5h14', '', '#ffed98', 2.3)
  if (zone === 0) {
    path('M62 67Q48 37 79 25Q62 40 89 45L74 50Q94 59 109 51Q94 78 62 67', '#3292ae', deep)
    path('M79 25Q61 31 63 49L74 50L89 45Q67 40 79 25', '#c9f6ee', deep)
  } else if (zone === 1) {
    for (const [px, py, k] of [
      [44, 55, 0.73],
      [95, 55, 0.87],
      [69, 69, 1.12],
    ]) {
      c.save()
      c.translate(px, py)
      c.scale(k, k)
      path('M-13 0L-4-8L-3-38H3L5-9L12 0L1-5L0 2L-4-5Z', '#af7443', ink)
      path('M-23-29L-18-41L-10-42L-5-51L7-52L17-42L24-39L20-27L4-23L-9-27Z', '#50975b', deep)
      path('M-18-39L-9-41L-4-49L7-50L14-43L6-40L-6-36Z', '#b9cf62')
      c.restore()
    }
  } else if (zone === 2) {
    path('M25 48L103 39L95 62L43 65Z', '#925347', ink)
    path('M41 45L43 33L79 29L82 41Z', '#e59d62', ink)
    path('M63 31L58 12L70 10L74 30Z', '#ad4b3e', ink)
    path('M59 18L70 16M50 39l6-1m9 0l5-1', '', ink, 4)
    path('M30 53L98 45', '', '#f4b97b')
  } else if (zone === 3) {
    for (let i = 0; i < 7; i++) {
      c.save()
      c.translate(69, 71)
      c.rotate((i - 3) * 0.41)
      c.scale(0.9, 1 - 0.19 * (i % 3))
      path('M0 0Q-12-18-7-35T-5-56Q8-45 6-32T0 0', i % 2 ? '#87c75b' : '#ddcd48', deep)
      path('M0-3L-2-34', '', '#447d54', 1.6)
      c.restore()
    }
  } else {
    for (const [stroke, width] of [
      [ink, 11],
      ['#f37364', 7],
      ['#ffbe89', 2],
    ] as const)
      path(
        'M68 71L66 22M66 49L49 40L48 29M66 40L78 33L80 18M65 63L36 57L31 44M68 57L93 50L99 33M88 51L87 42',
        '',
        stroke,
        width,
      )
  }
  path('M-600 66H-42Q-12 55 24 66T88 65T144 62V96H-600Z', ocean, '#bcfff1')
  path('M3 72l18 2m19 3h11m30-5 16-2m7 9 15-1', '', '#89dcda')
  c.restore()
  const shade = c.createLinearGradient(0, 0, w, 0)
  shade.addColorStop(0, '#12373e')
  shade.addColorStop(0.48, '#12373ef5')
  shade.addColorStop(0.76, '#12373e00')
  c.fillStyle = shade
  c.fillRect(0, 0, w, h)
  text(c, name, 14, h * 0.38, h < 70 ? 20 : 23, '#fff4ca', true, 'left', w * 0.57)
  text(c, description, 14, h * 0.72, 13, '#d5fff1', false, 'left', w * 0.6)
  c.restore()
  roundBox(c, x, y, w, h, 11, 'transparent', ink, 1.8)
}
