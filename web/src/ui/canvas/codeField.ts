// Keep selection, paste and mobile editing native. Only the mask and the
// underline are decorative. Never put the credential in the mirrored layer.
export function codeField(input: HTMLInputElement, show: HTMLButtonElement) {
  const field = input.closest<HTMLElement>('.code-field')!
  const line = field.querySelector<HTMLElement>('.code-line')!
  const ink = line.querySelector<HTMLElement>('.code-ink')!
  const caret = line.querySelector<HTMLElement>('.code-caret')!

  function selection() {
    const start = input.selectionStart ?? 0
    caret.hidden = start !== input.selectionEnd
    caret.style.left = 'calc(50% + ' + (start - input.value.length / 2) + 'ch)'
  }
  function fit() {
    // Fit even the full four groups without shifting the cursor on narrow screens.
    const width = line.offsetWidth
    line.style.transform = width ? 'scaleX(' + Math.min(1, field.clientWidth / width) + ')' : ''
  }
  function refresh() {
    line.style.minWidth = input.value.length + 2 + 'ch'
    const mask = document.createDocumentFragment()
    if (input.type === 'password') {
      for (let i = 0; i < input.value.length; i++) {
        const mark = document.createElement('i')
        if (/[-\s]/.test(input.value[i])) mark.className = 'separator'
        mask.append(mark)
      }
    }
    ink.replaceChildren(mask)
    fit()
    selection()
  }
  show.onpointerdown = (event) => event.preventDefault()
  show.onclick = () => {
    const reveal = input.type === 'password'
    const start = input.selectionStart ?? 0
    const end = input.selectionEnd ?? start
    input.type = reveal ? 'text' : 'password'
    input.setSelectionRange(start, end, input.selectionDirection ?? 'none')
    show.setAttribute('aria-pressed', String(reveal))
    show.setAttribute('aria-label', reveal ? 'Ẩn mã' : 'Hiện mã')
    refresh()
  }
  const observer = new ResizeObserver(fit)
  observer.observe(field)
  input.addEventListener('input', refresh)
  input.addEventListener('focus', refresh)
  document.addEventListener('selectionchange', selection)
  refresh()
  return () => {
    observer.disconnect()
    document.removeEventListener('selectionchange', selection)
  }
}
