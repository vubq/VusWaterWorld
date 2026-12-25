// A band is an indivisible visual row, e.g. the whole chart including its pins.
// A heading or a group of related rows can stay together if they fit on a fresh page.
export interface Band {
  y: number
  h: number
  keepNext?: boolean
  breakBefore?: boolean
}

export function paginate(bands: Band[], room: number, footer: number) {
  const sheets: { start: number; end: number }[] = []
  if (!bands.length) return [{ start: 0, end: 0 }]
  const bottom = (i: number) => bands[i].y + bands[i].h
  if (bottom(bands.length - 1) <= room && !bands.some((b) => b.breakBefore))
    return [{ start: 0, end: bottom(bands.length - 1) }]
  const limit = room - footer
  let start = bands[0].y
  for (let i = 1; i < bands.length; i++) {
    let last = i
    while (
      bands[last].keepNext &&
      bands[last + 1] &&
      !bands[last + 1].breakBefore &&
      bottom(last + 1) - bands[i].y <= limit
    )
      last++
    if (bands[i].breakBefore || bottom(last) - start > limit) {
      sheets.push({ start, end: bottom(i - 1) })
      start = bands[i].y
    }
  }
  sheets.push({ start, end: bottom(bands.length - 1) })
  return sheets
}
