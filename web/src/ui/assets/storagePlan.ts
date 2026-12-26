// Isometric ink drawing for the Tier-1 Storage Depot (Kho đồ) in a 140 × 112 sketch,
// matching floorPlan.ts style: warm driftwood, hemp lashings, split timber roof & cargo.
export function storagePlan(c: CanvasRenderingContext2D, x: number, y: number, width: number) {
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
  // Soft deck shadow wash framing the 2x2 shelter on chart paper.
  path(
    'M12 72Q4 65 20 58L66 36Q76 31 88 37L125 57Q138 66 126 77L82 100Q68 106 54 99L16 80Q6 76 12 72Z',
    '#e4c994',
  )
  // Raised wooden pallet base (2x2 footprint).
  path('M18 71L68 46 122 72 72 97Z', '#e7a95e', ink, 2)
  path('M18 71L72 97V103L18 77Z', '#a4572c', ink, 1.8)
  path('M72 97L122 72V78L72 103Z', '#834221', ink, 1.8)
  // Pallet plank seams.
  path('M31 64L85 90M44 58L98 84M57 52L111 78', '', '#b76c37', 1.3)

  // Rear slatted windbreak & back-left wooden post.
  path('M24 68V39L68 19V47Z', '#c98142', ink, 1.8)
  path('M25 58L68 38M25 49L68 29', '', '#8c4b23', 1.3)
  path('M21 71V36L28 35V70Z', '#9a5229', ink, 1.7)
  path('M65 48V18L71 17V47Z', '#834221', ink, 1.6)

  // Stored cargo tucked under the open front canopy: crate on left, banded barrel on right.
  // Supply crate.
  path('M36 69L54 60 70 68 52 77Z', '#f4bd6c', ink, 1.7)
  path('M36 69L52 77V91L36 83Z', '#d68941', ink, 1.7)
  path('M52 77L70 68V82L52 91Z', '#ae612d', ink, 1.7)
  path('M38 72L50 88M54 88L68 71', '', '#7e401e', 1.3)
  // Banded wooden supply barrel.
  path('M79 65C79 61 95 61 95 65V81C95 85 79 85 79 81Z', '#b56734', ink, 1.7)
  path('M79 65C79 69 95 69 95 65C95 61 79 61 79 65Z', '#eab269', ink, 1.5)
  path('M79 71C83 74 91 74 95 71M79 78C83 81 91 81 95 78', '', '#ffd37a', 2.1)

  // Front support posts & chunky hemp lashings.
  path('M68 95V50L75 49V94Z', '#b96933', ink, 1.8)
  path('M113 73V32L119 31V72Z', '#9a5229', ink, 1.8)
  // Hemp lashing rings.
  path('M67 52H76V57H67ZM67 86H76V91H67ZM112 34H120V39H112ZM20 38H29V43H20Z', '#ffda82', ink, 1.4)

  // Timber gable, visible end grain and two cord ties over the ridge.
  path('M69 55L103 26 130 35 130 41 103 33 69 62Z', '#8b4b2d', ink, 2)
  path('M101 27L44 8 72 15 130 35Z', '#ae6737', ink, 2)
  path('M11 36L70 57 70 62 11 41Z', '#94502b', ink, 2)
  const colors = ['#c88445', '#f3b96a', '#d68f4a', '#ebb265', '#d68b46', '#e8a251', '#ce803f']
  colors.forEach((color, i) => {
    const u = 44 + i * 8.45,
      v = 8 + i * 2.88
    const d = i % 3 === 1 ? 1 : 0
    path(`M${u} ${v}l8.5 2.9 -${33 + d} ${28 + d} -8.5 -2.9Z`, color, ink, 1.25)
  })
  path('M42 7L104 27V31L42 11Z', '#ffcf79', ink, 1.6)
  path('M50 11L17 40M95 26L62 56', '', '#87451d', 4.5)
  path('M50 11L17 40M95 26L62 56', '', '#ffdd89', 2.5)
  c.restore()
}
