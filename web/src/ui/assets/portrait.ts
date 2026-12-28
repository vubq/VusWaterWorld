import { hairToneList, nauticalShirts, skinToneList } from '../../game/crew.ts'
import type { Look } from '../../game/types.ts'
import { minh } from './portraits/minh.ts'
import { an } from './portraits/an.ts'
import { hai } from './portraits/hai.ts'

const members = [minh, an, hai]
const backdrops = ['#74cdbb', '#88bdd3', '#f3c677', '#86c5a3', '#a6bed4', '#e8b683']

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

function hairPaths(sex: number, style: number, hair: string): { back: string; front: string } {
  if (sex === 1) {
    // Female styles: bun, bob, pony, braid, waves, pixie
    switch (style % 6) {
      case 0: // bun
        return {
          back: `<circle cx="40" cy="11" r="11" fill="${hair}"/><path fill="${hair}" d="M14 44q-3-26 26-26t26 26l-5 10H19Z"/>`,
          front: `<path fill="${hair}" d="M16 40q-2-20 24-21t24 21l-4-8q-12-3-20-11-9 9-20 11Z"/>`,
        }
      case 1: // bob
        return {
          back: `<path fill="${hair}" d="M11 58q-4-38 29-39t29 39l-9 6H20Z"/>`,
          front: `<path fill="${hair}" d="M15 44q0-23 25-24t25 24l-5-10q-10-4-20-9-10 6-20 10Z"/>`,
        }
      case 2: // pony
        return {
          back: `<path fill="${hair}" d="M54 20q17 4 15 31l-9 4q-2-18-10-24Z"/><path fill="${hair}" d="M14 42q-2-26 26-26t26 26Z"/>`,
          front: `<path fill="${hair}" d="M16 40q-1-20 24-21t24 21l-5-9q-12-2-19-10-8 9-19 10Z"/>`,
        }
      case 3: // braid
        return {
          back: `<path fill="${hair}" d="M13 54q-2-36 27-36t27 36l-8 14h-8l-3-11H32l-3 11h-8Z"/>`,
          front: `<path fill="${hair}" d="M16 42q-1-22 24-22t24 22l-5-9q-11-3-19-11-9 8-19 11Z"/>`,
        }
      case 4: // waves
        return {
          back: `<path fill="${hair}" d="M10 63q-6-15 2-25Q8 14 40 14t28 24q8 10 2 25l-12 5H22Z"/>`,
          front: `<path fill="${hair}" d="M16 41q1-21 24-21t24 21l-5-9q-13-1-19-10-7 10-19 10Z"/>`,
        }
      default: // pixie
        return {
          back: `<path fill="${hair}" d="M15 39q-2-23 25-23t25 23Z"/>`,
          front: `<path fill="${hair}" d="M16 39q-1-21 24-22 22 0 24 21l-6-8-9-5-9 6-9-4-10 6Z"/>`,
        }
    }
  }
  // Male styles: sweep, crop, quiff, curls, knot, part
  switch (style % 6) {
    case 0: // sweep
      return {
        back: `<path fill="${hair}" d="M14 42q-3-26 26-26t26 26Z"/>`,
        front: `<path fill="${hair}" d="M16 39q-1-20 24-21t24 21l-5-8q-14-6-34 2Z"/>`,
      }
    case 1: // crop
      return {
        back: `<path fill="${hair}" d="M15 38q-1-21 25-21t25 21Z"/>`,
        front: `<path fill="${hair}" d="M17 36q1-17 23-18t23 18l-4-6q-19-5-38 0Z"/>`,
      }
    case 2: // quiff
      return {
        back: `<path fill="${hair}" d="M14 40q-2-27 27-29 24-1 25 29Z"/>`,
        front: `<path fill="${hair}" d="M16 39q-2-24 25-26 21-1 23 25l-6-9q-15-9-36 3Z"/>`,
      }
    case 3: // curls
      return {
        back: `<path fill="${hair}" d="M13 42q-5-16 7-24 10-10 25-8 16 1 22 14 4 9 0 18Z"/>`,
        front: `<path fill="${hair}" d="M16 38q0-14 11-18 13-5 27 1 9 5 10 17l-6-7q-8-5-16-2-9-6-20 2Z"/>`,
      }
    case 4: // knot
      return {
        back: `<circle cx="40" cy="11" r="8" fill="${hair}"/><path fill="${hair}" d="M15 39q-1-22 25-22t25 22Z"/>`,
        front: `<path fill="${hair}" d="M17 37q1-18 23-19t23 19l-5-7q-18-6-36 0Z"/>`,
      }
    default: // part
      return {
        back: `<path fill="${hair}" d="M14 41q-2-24 26-24t26 24Z"/>`,
        front: `<path fill="${hair}" d="M16 39q0-20 24-21t24 21l-5-8q-10-4-16-9-8 7-22 9Z"/>`,
      }
  }
}

function beardPath(sex: number, beard: number, hair: string) {
  if (sex !== 0 || beard <= 0) return ''
  switch (beard % 5) {
    case 1: // stache
      return `<path d="M31 53q4-3 9-1 5-2 9 1" stroke="${hair}" stroke-width="3.2" fill="none"/>`
    case 2: // goatee
      return `<path fill="${hair}" d="M33 58q7 8 14 0l-2 7q-5 3-10 0Z"/>`
    case 3: // trim
      return `<path fill="${hair}" d="M21 48q5 15 19 16t19-16l-3 10q-6 10-16 10t-16-10Z"/>`
    default: // full
      return `<path fill="${hair}" d="M19 46q4 18 21 20t21-20l-2 13q-7 12-19 12t-19-12Z"/>`
  }
}

export function proceduralPortrait(look: Look, mood = 'Khỏe mạnh') {
  const skin = skinToneList[look.skin % skinToneList.length]
  const hair = hairToneList[look.hair % hairToneList.length]
  const shirt = nauticalShirts[look.shirt % nauticalShirts.length]
  const sea = backdrops[(look.shirt + look.skin + look.sex * 2) % backdrops.length]
  const { back, front } = hairPaths(look.sex, look.style, hair)
  const facial = beardPath(look.sex, look.beard, hair)
  const collar =
    look.sex === 1
      ? '<path d="m26 65 14 8 14-8-5 11H31Z" fill="#fff4c8"/>'
      : '<path fill="#fff5cc" d="m25 65 15 9 15-9-6 14H31Z"/>'
  const asleep = mood === 'Nghỉ ngơi' || mood === 'Đã mất'
  const tired = !asleep && mood !== 'Khỏe mạnh'
  return `<svg aria-hidden="true" class="portrait portrait-proc" viewBox="0 0 80 80"
      stroke="#432c27" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round">
    <path fill="${sea}" stroke="none" d="M0 0h80v80H0z"/>
    <path d="M0 55q4 4 8 0t8 0m48 0q4 4 8 0t8 0" stroke="#fff4ce" fill="none"/>
    ${back}
    <path fill="${shirt}" d="M6 83q3-20 31-21 30-1 37 21Z"/>
    <path fill="${skin}" d="M31 59v9l9 6 9-6v-9Z"/>
    ${collar}
    <path fill="${skin}" d="M18 42C7 35 6 54 19 53q5 12 21 12t21-12c13 1 12-18 1-11V25H18Z"/>
    <path fill="none" stroke="#eb8059" stroke-width="4.2" opacity=".55" d="M23 51h5m24 0h5"/>
    ${facial}
    ${front}
    ${expression(asleep, tired, hair)}
    ${tired ? '<path d="M63 33q-9 12 0 13t0-13Z" fill="#7bd9ea" stroke-width="2"/>' : ''}
  </svg>`
}

export function portrait(i: number, mood = 'Khỏe mạnh') {
  const { name, skin, hair, sea, shirt, back, front, collar } = members[i] ?? members[0]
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
