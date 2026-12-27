// Isometric ink drawing for the Tier-1 Storage Depot (Kho đồ) in a 140 × 112 sketch,
// matching the weathered salvaged-plank & uneven double-course shingle roof 3D model.
export function storagePlan(c: CanvasRenderingContext2D, x: number, y: number, width: number) {
  c.save()
  c.translate(x, y)
  c.scale(width / 140, width / 140)
  c.lineCap = 'round'
  c.lineJoin = 'round'
  const ink = '#4a2b1f'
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
  // Soft deck contact shadow wash framing the 2x2 shelter on chart paper.
  path(
    'M12 72Q4 65 20 58L66 36Q76 31 88 37L125 57Q138 66 126 77L82 100Q68 106 54 99L16 80Q6 76 12 72Z',
    '#dcc396',
  )
  // Raised weathered timber pallet base (2x2 footprint).
  path('M18 71L68 46 122 72 72 97Z', '#c99c6e', ink, 2)
  path('M18 71L72 97V103L18 77Z', '#885c3d', ink, 1.8)
  path('M72 97L122 72V78L72 103Z', '#6a4730', ink, 1.8)
  path('M31 64L85 90M44 58L98 84M57 52L111 78', '', '#966b47', 1.3)

  // Rear slatted windbreak & back wooden posts.
  path('M24 68V39L68 19V47Z', '#9f734d', ink, 1.8)
  path('M25 58L68 38M25 49L68 29', '', '#704c33', 1.3)
  path('M21 71V36L28 35V70Z', '#7c5539', ink, 1.7)
  path('M65 48V18L71 17V47Z', '#6b4831', ink, 1.6)

  // Stored cargo tucked under the open front canopy: slatted crate & rope-hooped barrel.
  path('M36 69L54 60 70 68 52 77Z', '#cfa578', ink, 1.7)
  path('M36 69L52 77V91L36 83Z', '#ab7f56', ink, 1.7)
  path('M52 77L70 68V82L52 91Z', '#8a603e', ink, 1.7)
  path('M38 72L50 88M54 88L68 71', '', '#66432b', 1.3)

  path('M79 65C79 61 95 61 95 65V81C95 85 79 85 79 81Z', '#8e6243', ink, 1.7)
  path('M79 65C79 69 95 69 95 65C95 61 79 61 79 65Z', '#c49b70', ink, 1.5)
  path('M79 71C83 74 91 74 95 71M79 78C83 81 91 81 95 78', '', '#d0b487', 2)

  // Front support posts & muted flax hemp lashings.
  path('M68 95V50L75 49V94Z', '#926544', ink, 1.8)
  path('M113 73V32L119 31V72Z', '#7a5237', ink, 1.8)
  path('M67 52H76V57H67ZM67 86H76V91H67ZM112 34H120V39H112ZM20 38H29V43H20Z', '#d2b689', ink, 1.4)

  // Staggered two-course salvaged plank roof with uneven eave tips & double hemp ties.
  path('M69 55L103 26 130 35 130 41 103 33 69 62Z', '#6f4b34', ink, 2)
  path('M101 27L44 8 72 15 130 35Z', '#8e6041', ink, 2)
  const lower = ['#9b6847', '#bf8e61', '#a67450', '#b38056', '#c49669', '#8f5d40', '#ad835e']
  lower.forEach((color, i) => {
    const u = 44 + i * 8.45,
      v = 8 + i * 2.88
    const len = [33, 35, 31, 34, 32, 35, 33][i]
    path(`M${u} ${v}l8.5 2.9 -${len} ${len - 5} -8.5 -2.9Z`, color, ink, 1.25)
  })
  const upper = ['#b48259', '#ca9b6d', '#9c6a49', '#bf8f63', '#a87752', '#c5986b']
  upper.forEach((color, i) => {
    const u = 46 + i * 9.8,
      v = 8.6 + i * 3.32
    const len = [18, 21, 17, 20, 18, 19][i]
    path(`M${u} ${v}l9.6 3.2 -${len} ${len - 3} -9.6 -3.2Z`, color, ink, 1.2)
  })
  path('M42 7L104 27V31L42 11Z', '#78533a', ink, 1.6)
  path('M50 11L17 40M95 26L62 56', '', '#6e4d33', 4.2)
  path('M50 11L17 40M95 26L62 56', '', '#d5b98c', 2.2)
  c.restore()
}
