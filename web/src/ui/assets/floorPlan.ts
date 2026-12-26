// Isometric ink drawing for the build catalogue only. Coordinates are in a 140 × 112 sketch.
export function floorPlan(c: CanvasRenderingContext2D, x: number, y: number, width: number) {
  c.save()
  c.translate(x, y)
  c.scale(width / 140, width / 140)
  c.lineCap = 'round'
  c.lineJoin = 'round'
  const ink = '#502d20'
  function path(d: string, fill: string, stroke = '', weight = 1.6) {
    const p = new Path2D(d)
    if (fill) {
      c.fillStyle = fill
      c.fill(p)
    }
    if (stroke) {
      c.strokeStyle = stroke
      c.lineWidth = weight
      c.stroke(p)
    }
  }
  // The broken edge of the wash fades into the chart paper.
  path(
    'M8 61Q1 55 19 50L36 34Q44 21 58 26L85 17Q104 17 110 30L129 47Q141 59 131 70L115 77Q112 90 95 89L72 103Q49 109 36 92L13 84Q-1 80 8 61Z',
    '#a4dfd2',
  )
  path('M13 60L69 24 132 56 125 72 64 101 9 73Z', '#54b7b4')
  path('M14 61L76 37 127 65 64 96Z', '#207b82')
  path(
    'M6 69q6 4 11 2m-5 7 17 7m7 3 9 5m57-8 15-8 6 1 11-8M52 99l11 4 13-7m49-56 7 6M10 49l9-6',
    '',
    '#fffbe8',
    2.4,
  )
  // Two log runners below the planks.
  for (const dx of [0, 45]) {
    c.save()
    c.translate(dx, dx * 0.52)
    path('M19 56l58-34 8 13-57 34Z', '#914b27', ink, 2)
    path('M18 56c9-6 19 11 9 14-8 3-15-10-9-14Z', '#d49253', ink, 2)
    path('M19 59q5-3 8 5', '', '#ffcc81', 1.8)
    c.restore()
  }
  // Unequal plank ends, chamfers, sunlit grain and two lashings.
  for (let i = 0; i < 4; i++) {
    c.save()
    c.translate(10 + 15 * i, 45 + i * 8 + [0, -1, 1, 0][i])
    path('M0 0l59-34 15 8v10L15 18 0 10Z', '#9c502b', ink, 2.5)
    path('M0 0l15 8v10L0 10Z', '#c4753e', ink, 1.6)
    path('M0 0l58-34 16 8L15 8Z', ['#eda051', '#ffc475', '#ec9947', '#f6b35a'][i], ink, 2)
    path('M3 0l55-32 11 6M15 6l53-30', '', '#ffe2a0', 1.7)
    path('M24-9l13-8m2 2 11-6M5 7l6 3', '', '#b26837', 1.4)
    for (const offset of [8, 49]) {
      c.save()
      c.translate(offset, -offset * 0.57)
      path('M0-1l5-2 15 8-5 3Z', '#ffda82', ink, 1.5)
      path('M5-1l3 3m3-1 3 4', '', '#ae6431', 1.2)
      if (i === 3) path('M15 8l5-3v10l-5 3Z', '#d99642', ink, 1.4)
      c.restore()
    }
    c.restore()
  }
  path(
    'M19 23l2 6 5 2-5 2-2 6-2-6-5-2 5-2ZM111 9l2 6 5 2-5 2-2 6-2-6-5-2 5-2Z',
    '#ffcf57',
    '#8e512f',
    1.3,
  )
  c.restore()
}
