import { codeField } from './codeField'

interface Player {
  account: number
  binding: string
}
interface AccountActions {
  login(code: string): Promise<Player | null>
  logout(binding: string): Promise<Player | null>
}

// A native password input supports paste, mobile keyboards and password managers.
// The entire form is removed before HUD input takes over.
export function board(current: Player | null, actions: AccountActions): Promise<string> {
  const cover = document.getElementById('embark')!
  const form = document.querySelector<HTMLFormElement>('#boarding')!
  const input = form.querySelector('input')!
  const play = form.querySelector<HTMLButtonElement>('#play')!
  const show = form.querySelector<HTMLButtonElement>('#show-code')!
  const leave = form.querySelector<HTMLButtonElement>('#leave')!
  const response = form.querySelector<HTMLElement>('#response')!
  const passage = cover.querySelector<HTMLElement>('.passage')!
  const legacy = localStorage.getItem('ocean.save')
  let busy = false
  function render() {
    form.querySelector<HTMLElement>('.keyhole')!.hidden = !!current
    leave.hidden = !current
    play.textContent = current ? 'Vào game' : 'Đăng nhập'
    leave.textContent = current ? 'Đăng xuất  ·  #' + current.account : ''
    if (!current && legacy) {
      input.value = legacy
    }
  }
  render()
  passage.hidden = true
  form.hidden = false
  cover.classList.add('boarding')
  const disposeField = codeField(input, show)
  // Select before native insertion so paste, mobile keyboards, undo and the
  // masked field all see a single edit. Never submit a prefix of a longer code.
  input.onpaste = (event) => {
    const value = event.clipboardData?.getData('text/plain').replace(/[-\s]/g, '')
    if (value && /^(?:[0-9a-f]{7}|[0-9a-f]{32})$/i.test(value)) input.select()
  }
  input.onbeforeinput = (event) => {
    if (
      legacy &&
      input.value === legacy &&
      input.selectionStart === input.selectionEnd &&
      event.inputType === 'insertText'
    )
      input.select()
  }
  input.oninput = () => (response.textContent = '')
  // Keep the code field and submit button above the mobile keyboard.
  const viewport = window.visualViewport
  function fitKeyboard() {
    if (!viewport) return
    const gap = innerHeight - viewport.height - viewport.offsetTop
    form.style.bottom = gap > 110 ? gap + 16 + 'px' : ''
    cover.classList.toggle('typing', gap > 110)
  }
  viewport?.addEventListener('resize', fitKeyboard)
  viewport?.addEventListener('scroll', fitKeyboard)
  function message(error: unknown) {
    busy = false
    play.disabled = leave.disabled = false
    response.textContent =
      error instanceof Error && error.name === 'Error' ? error.message : 'Mất kết nối. Hãy thử lại.'
  }
  leave.onclick = async () => {
    if (!current || busy) return
    busy = play.disabled = leave.disabled = true
    try {
      await actions.logout(current.binding)
      location.reload()
    } catch (error) {
      message(error)
    }
  }
  return new Promise((resolve) => {
    form.onsubmit = async (event) => {
      event.preventDefault()
      if (busy) return
      const code = input.value.trim()
      if (!current && !code) {
        response.textContent = 'Nhập mã do chủ game cấp'
        input.focus()
        return
      }
      busy = play.disabled = leave.disabled = true
      try {
        const player = current ?? (await actions.login(code))
        if (!player) throw Error('Hãy kiểm tra mã đăng nhập')
        if (!current && legacy && legacy.toLowerCase() === code.replace(/[-\s]/g, '').toLowerCase()) {
          localStorage.removeItem('ocean.save')
        }
        input.value = ''
        viewport?.removeEventListener('resize', fitKeyboard)
        viewport?.removeEventListener('scroll', fitKeyboard)
        cover.classList.remove('typing')
        disposeField()
        form.remove()
        cover.classList.remove('boarding')
        passage.hidden = false
        resolve(player.binding)
      } catch (error) {
        message(error)
      }
    }
  })
}
