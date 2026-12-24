import { Settings, X } from 'lucide'
import { icon } from './icons'
import { btn } from './button'
import { art } from '../assets/art'

export function dialog([key, name]: [string, string], body: string, closable: boolean) {
  return `<header>${key ? art(key) : icon(Settings)}<h2 id="title">${name}</h2>${!closable ? '' : btn('close', 'Đóng', icon(X))}</header><section class="body">${body}</section>`
}
