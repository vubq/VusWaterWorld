// Loading a Latin-only probe would miss the Vietnamese subset. Never let a
// late font replace metrics in a HUD whose hit areas have already been drawn.
let fallback = false
export function hudFont(size: number, bold: boolean) {
  const face = bold ? '"Baloo 2 Variable"' : '"Signika Variable"'
  return (bold ? '750 ' : '600 ') + size + 'px ' + (fallback ? '' : face + ', ') + 'sans-serif'
}

export async function loadLettering() {
  let timer: number | undefined
  try {
    const faces = ['800 32px "Baloo 2 Variable"', '600 16px "Signika Variable"']
    const ready = Promise.all(
      faces.map((font) => document.fonts.load(font, 'Thế giới nước vô tận của Vũ')),
    )
    const loaded = await Promise.race([
      ready,
      new Promise<null>((resolve) => {
        timer = window.setTimeout(() => resolve(null), 6500)
      }),
    ])
    fallback = !loaded || loaded.some((subset) => !subset.length)
  } catch {
    fallback = true
  } finally {
    window.clearTimeout(timer)
    if (fallback) document.documentElement.classList.add('system-type')
    document.getElementById('embark')?.classList.add('lettered')
  }
}

export function embark(canvas: HTMLCanvasElement) {
  const cover = document.getElementById('embark')!
  let completed = 0
  const advance = () => cover.style.setProperty('--loaded', String(++completed / 5))
  return {
    advance,
    reveal() {
      advance()
      canvas.inert = false
      cover.classList.add('departing')
      cover.setAttribute('aria-hidden', 'true')
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) cover.remove()
      else {
        cover.addEventListener('transitionend', (event) => {
          if (event.target === cover) cover.remove()
        })
        window.setTimeout(() => cover.remove(), 350)
      }
    },
  }
}

/** Last-resort recovery when the game, WebGL or save connection cannot initialize.
 * This is not an in-game menu. A real, keyboard-accessible retry remains available
 * even if the renderer cannot draw a single pixel. */
export function bootFailure() {
  document.getElementById('embark')?.remove()
  if (document.querySelector('.boot-message')) return
  const section = document.createElement('section')
  section.className = 'boot-message'
  section.setAttribute('role', 'alert')
  const title = document.createElement('strong')
  title.textContent = 'Chưa thể mở hải trình'
  const description = document.createElement('span')
  description.textContent = 'Kiểm tra kết nối và thử mở lại chuyến đi.'
  const retry = document.createElement('button')
  retry.textContent = 'Thử lại'
  retry.onclick = () => location.reload()
  section.append(title, description, retry)
  document.body.append(section)
  retry.focus()
}
