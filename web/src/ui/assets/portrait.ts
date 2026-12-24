import { minh } from './portraits/minh'
import { an } from './portraits/an'
import { hai } from './portraits/hai'

const members = [minh, an, hai]

function expression(asleep: boolean, tired: boolean, hair: string) {
  const brows = tired ? 'M24 41l8-4m16 0 8 4' : 'M24 39q4-3 8-1m16 0 8 1'
  const eyes = asleep
    ? '<path d="M24 45q4 5 9 0m14 0q4 5 9 0" fill="none"/>'
    : `<g fill="#35252a" stroke="none">
         <ellipse cx="29" cy="45" rx="3" ry="${tired ? 2 : 4}"/>
         <ellipse cx="51" cy="45" rx="3" ry="${tired ? 2 : 4}"/>
       </g>`
  const mouth = tired ? 'M35 57q5-5 10 0' : asleep ? 'M37 56h6' : 'M33 55q7 7 14 0'
  return `<path d="${brows}" stroke="${hair}" fill="none"/>${eyes}
    <path d="M40 46l-2 4 3 1" stroke="#ad593a" stroke-width="2" fill="none"/>
    <path d="${mouth}" fill="none"/>`
}

export function portrait(i: number, mood = 'Khỏe mạnh') {
  const { name, skin, hair, sea, shirt, back, front, collar } = members[i]
  const asleep = mood === 'Nghỉ ngơi' || mood === 'Đã mất'
  const tired = !asleep && mood !== 'Khỏe mạnh'
  return `<svg aria-hidden="true" class="portrait portrait-${name}" viewBox="0 0 80 80"
      stroke="#432c27" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round">
    <path fill="${sea}" stroke="none" d="M0 0h80v80H0z"/>
    <path d="M0 55q4 4 8 0t8 0m48 0q4 4 8 0t8 0" stroke="#fff4ce" fill="none"/>
    ${back}
    <path fill="${shirt}" d="M6 83q3-20 31-21 30-1 37 21Z"/>
    <path fill="${skin}" d="M31 59v9l9 6 9-6v-9Z"/>
    ${collar}
    <path fill="${skin}" d="M18 42C7 35 6 54 19 53q5 12 21 12t21-12c13 1 12-18 1-11V25H18Z"/>
    <path fill="none" stroke="#eb8059" stroke-width="5" opacity=".72" d="M23 51h5m24 0h5"/>
    ${front}
    ${expression(asleep, tired, hair)}
    ${tired ? '<path d="M63 33q-9 12 0 13t0-13Z" fill="#7bd9ea" stroke-width="2"/>' : ''}
  </svg>`
}
