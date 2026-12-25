/** Last-resort recovery when the game, WebGL or save connection cannot initialize.
 * This is not an in-game menu. A real, keyboard-accessible retry remains available
 * even if the renderer cannot draw a single pixel. */
export function bootFailure() {
  if (document.querySelector('.boot-message')) return
  const section = document.createElement('section')
  section.className = 'boot-message'
  section.setAttribute('role', 'alert')
  const title = document.createElement('strong')
  title.textContent = 'Chưa thể mở hải trình'
  const description = document.createElement('span')
  description.textContent =
    'Kiểm tra kết nối máy chủ, WebGL2 và quyền lưu trữ. Không cần xóa dữ liệu ván.'
  const retry = document.createElement('button')
  retry.textContent = 'Thử lại'
  retry.onclick = () => location.reload()
  section.append(title, description, retry)
  document.body.append(section)
  retry.focus()
}
