import { sceneArt } from '../assets/scenes'
import { X } from 'lucide'
import { icon } from './icons'
import { btn } from './button'

export function dialog(panel: string, name: string, body: string, closable: boolean) {
  const scene = panel === 'end' ? 'log' : panel === 'restart' ? 'map' : panel
  return `<header>
    ${sceneArt(scene)}
    <h2 id="title">${name}</h2>
    ${closable ? btn('close', 'Đóng', icon(X)) : ''}
  </header><section class="body">${body}</section>`
}
