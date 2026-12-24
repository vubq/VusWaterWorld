import { art, resources } from '../assets/art'
import type { Game, Action } from '../../game/types'
import { query } from '../dom'

export interface Point {
  x: number
  y: number
}
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches
function effect(
  x: number,
  y: number,
  name: string,
  content: string,
  frames: Keyframe[],
  duration: number,
) {
  const el = document.createElement('div')
  el.className = 'feedback ' + name
  el.setAttribute('aria-hidden', 'true')
  el.style.left = x + 'px'
  el.style.top = y + 'px'
  el.innerHTML = content
  document.body.append(el)
  el.animate(frames, { duration, easing: 'ease-out' }).onfinish = () => el.remove()
}
export function feedback(before: Game, g: Game, action: Action, from?: Point) {
  if (reduced()) return
  if (action.type === 'build' && from) {
    effect(
      from.x,
      from.y,
      'built',
      art('star'),
      [
        { transform: 'scale(.35)', opacity: 0 },
        { transform: 'scale(1)', opacity: 1, offset: 0.35 },
        { transform: 'translateY(-52px) scale(1.25)', opacity: 0 },
      ],
      720,
    )
  }
  if (action.type === 'research') {
    query('article')
      .querySelector('.branch:nth-child(' + (action.tech + 1) + ')')
      ?.animate(
        [
          { backgroundColor: '#ffe472', transform: 'translateX(3px)' },
          { backgroundColor: 'transparent', transform: 'none' },
        ],
        800,
      )
  }
  document.querySelectorAll<HTMLElement>('.resources button').forEach((button, i) => {
    const change = g.stock[i] - before.stock[i]
    if (!change || action.type === 'restart') return
    const fly = action.type === 'collect' && change > 0 && from
    if (fly) {
      const box = button.getBoundingClientRect()
      const dx = box.x + box.width / 2 - fly.x,
        dy = box.y + box.height / 2 - fly.y
      effect(
        fly.x,
        fly.y,
        'loot',
        art(resources[i]),
        [
          { transform: 'scale(.4)', opacity: 0 },
          {
            transform: 'translate(' + dx * 0.25 + 'px,' + (dy * 0.33 - 28) + 'px) scale(1.18)',
            opacity: 1,
            offset: 0.36,
          },
          { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.6)', opacity: 0.35 },
        ],
        520,
      )
    }
    button
      .querySelector('b')!
      .animate(
        [
          { transform: 'scale(1.25)', color: change > 0 ? '#09806b' : '#b02f19' },
          { transform: 'scale(1)' },
        ],
        { duration: 390, delay: fly ? 395 : 0 },
      )
  })
}
