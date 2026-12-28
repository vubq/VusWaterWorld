// Isometric Sea-Chart ink drawing for the Double Tent (Lều đôi, 2x2) in a 140 × 112 sketch,
// matching the weathered timber skids, crossed lashed A-frame spars, stitched cream & terracotta
// salvaged sailcloth canopy, parted doorway flaps, sleeping bunks, and taut hemp guy-lines.
export function tentPlan(c: CanvasRenderingContext2D, x: number, y: number, width: number) {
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
  // Soft deck contact shadow wash framing the 2x2 tent on chart paper.
  path(
    'M11 73Q4 66 19 59L66 36Q76 31 89 37L126 57Q138 65 126 77L82 100Q68 106 54 99L15 80Q6 76 11 73Z',
    '#dcc396',
  )
  // Driftwood transverse skids & raised ship-plank sill platform (2x2 footprint).
  path('M18 71L68 46 121 72 71 97Z', '#c79a6c', ink, 1.9)
  path('M18 71L71 97V102L18 76Z', '#855a3b', ink, 1.7)
  path('M71 97L121 72V77L71 102Z', '#69452e', ink, 1.7)
  path('M31 65L84 91M55 53L108 79', '', '#946845', 1.25)

  // Interior shaded doorway & visible slatted bunk with folded canvas pad & bolster roll.
  path('M25 69L47 22 68 89Z', '#4d3226', ink, 1.6)
  path('M35 72L59 60 72 67 48 79Z', '#9e563b', ink, 1.4)
  path('M42 75C42 72 52 72 52 75C52 78 42 78 42 75Z', '#ead6b3', ink, 1.3)

  // Rear A-frame horn & projecting ridgepole end.
  path('M87 10L95 4M97 11L88 5', '', '#6f4b34', 3.4)
  path('M87 10L95 4M97 11L88 5', '', ink, 1.2)
  path('M45 21L94 7', '', '#6e4a33', 4.2)

  // Main starboard draped salvaged sailcloth slope with sewn vertical panels, reef band & reef-points.
  path('M46 21Q71 15 93 8Q103 33 118 67L72 91Q57 58 46 21Z', '#ecd8b4', ink, 2)
  path('M62 17Q74 44 88 82M78 12Q90 39 104 74', '', '#bfa177', 1.35)
  path('M66 76L113 53 118 66 72 90Z', '#a75339', ink, 1.7)
  path('M72 90L118 66 119 71 73 94Z', '#88412b', ink, 1.5)
  path('M76 72l2 6M91 65l2 6M105 58l2 6', '', '#dcc094', 1.6)

  // Parted & tied-back front gable entrance curtains + hemp tie-backs.
  path('M46 21Q33 45 21 70L32 75Q38 56 46 21Z', '#e2c99e', ink, 1.8)
  path('M46 21Q54 57 60 85L72 91Q59 58 46 21Z', '#f1deb9', ink, 1.8)
  path('M58 78L70 84 72 91 60 85Z', '#a75339', ink, 1.5)
  path('M28 53Q33 56 37 54M54 59Q59 61 64 58', '', '#d3b689', 2.6)
  path('M28 53Q33 56 37 54M54 59Q59 61 64 58', '', ink, 1.1)

  // Front crossed wooden A-frame spars, bark-dyed ridge cap & 3-ply hemp peak lashing.
  path('M21 72L51 12M71 93L41 14', '', '#7c5438', 4.2)
  path('M21 72L51 12M71 93L41 14', '', ink, 1.35)
  path('M44 19Q69 13 95 6L97 10Q71 17 46 23Z', '#9e5136', ink, 1.6)
  path('M42 18H50V24H42ZM90 5H97V10H90Z', '#d4b88b', ink, 1.4)

  // Angled corner wooden pegs & taut hemp guy-lines.
  path('M67 89L76 99M115 65L125 73M19 69L11 76', '', '#cbb082', 1.8)
  path('M76 95V102M125 69V76M11 72V79', '', '#6e4a33', 3)
  c.restore()
}
