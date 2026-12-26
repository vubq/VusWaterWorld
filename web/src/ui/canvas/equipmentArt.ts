import { ink, glyph } from './paint'
type C = CanvasRenderingContext2D
export const slots = ['Mũ', 'Áo', 'Giày', 'Dụng cụ', 'Túi']
export const gearSlot = [3, 3, 4, 4, 4, 0, 1, 2]
const outlines = [
  [
    '#f7b748',
    'M4 19 Q5 5 17 6 Q28 6 29 21 L24 24 L5 23Z',
    '#d97432',
    'M5 18 Q15 22 21 17 L30 19 Q37 25 21 25 Q14 25 5 22 Z',
    '#fff1a6',
    'M16 7 Q24 7 25 16 L20 17 Q20 11 16 7',
  ],
  [
    '#4caea1',
    'M3 10 L11 5 Q16 11 21 5 L29 10 L26 18 L23 16 L24 28 L8 28 L9 16 L6 18Z',
    '#fff3cd',
    'M11 5 L16 16 L21 5 Q16 9 11 5 M9 22 L23 22 L23 25 L9 25Z',
    '#cf6741',
    'M8 24 H24 V27 H8Z',
  ],
  [
    '#ba6939',
    'M5 5 L19 6 L17 18 Q28 18 28 25 L26 28 H6 L6 19 L8 17 Z',
    '#f7c568',
    'M4 4 L20 5 L20 10 L4 9Z M7 16 H18 V19 H7Z',
    '#694231',
    'M5 24 H28 V28 H5Z',
  ],
  [
    '#c97c3f',
    'M19 10 L23 13 L10 29 Q7 31 5 27Z',
    '#91b5bf',
    'M7 9 Q14 1 22 7 L30 14 L25 21 L13 11Z',
    '#fff0cf',
    'M25 10 L30 14 L25 21 L21 17Z',
  ],
  [
    '#ac5a35',
    'M11 7 V5 Q16 0 21 5 L21 8 Q27 9 27 16 L28 25 Q25 30 16 29 Q7 30 4 26 L5 14 Q5 8 11 7Z',
    '#efaa48',
    'M6 10 Q16 6 26 10 L27 16 Q15 20 5 16Z M10 20 H22 V26 H10Z',
    '#fae699',
    'M14 14 H18 V20 H14Z',
  ],
].map((a) => [0, 2, 4].map((i) => ({ color: a[i], path: new Path2D(a[i + 1]) })))
export function gearArt(
  c: C,
  slot: number,
  kind: number | null,
  x: number,
  y: number,
  size: number,
  redraw: () => void,
) {
  if (kind === 0) {
    glyph(c, 'hook', x, y, size, redraw)
    return
  }
  c.save()
  c.translate(x, y)
  c.scale(size / 32, size / 32)
  c.lineJoin = 'round'
  c.lineWidth = 1.65
  for (const { color, path } of outlines[slot]) {
    c.fillStyle = kind === null ? '#f3dca9' : color
    c.strokeStyle = kind === null ? '#997347' : ink
    c.fill(path)
    c.stroke(path)
  }
  c.restore()
}
