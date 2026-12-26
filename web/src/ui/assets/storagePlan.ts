// Isometric ink drawing for the Tier-1 Storage Depot (Kho đồ) in a 140 × 112 sketch,
// matching floorPlan.ts style: warm driftwood, hemp lashings, patched canvas awning & cargo.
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
  path('M79 71C83 74 91 74 95 71M79 78C83 81 91 81 95 78', '', '#555b62', 1.7)

  // Front support posts & chunky hemp lashings.
  path('M68 95V50L75 49V94Z', '#b96933', ink, 1.8)
  path('M113 73V32L119 31V72Z', '#9a5229', ink, 1.8)
  // Hemp lashing rings.
  path('M67 52H76V57H67ZM67 86H76V91H67ZM112 34H120V39H112ZM20 38H29V43H20Z', '#ffda82', ink, 1.4)

  // Sloped patched sailcloth lean-to roof (sloping higher toward front-right camera).
  path('M13 38L72 11 129 33 70 59Z', '#f7e4b6', ink, 2.2)
  path('M13 38L70 59V64L13 43Z', '#c98849', ink, 1.8)
  path('M70 59L129 33V38L70 64Z', '#a46434', ink, 1.8)
  // Patched canvas overlays & terracotta mend square.
  path('M37 32L66 19 85 27 56 40Z', '#e4b36d', '#8c5328', 1.2)
  path('M77 35L103 24 117 30 91 41Z', '#ce7340', '#7c3d22', 1.2)
  // Driftwood roof battens & sunlit canvas edge.
  path('M28 43L87 17M50 51L109 25', '', '#8c4b23', 2.2)
  path('M18 38L71 14 123 33', '', '#fff8df', 1.7)

  // Subtle nautical glint stars matching floorPlan.ts.
  path(
    'M20 18l2 5 5 2-5 2-2 5-2-5-5-2 5-2ZM116 11l1.8 4.5 4.5 1.8-4.5 1.8-1.8 4.5-1.8-4.5-4.5-1.8 4.5-1.8Z',
    '#ffcf57',
    '#8e512f',
    1.2,
  )
  c.restore()
}
