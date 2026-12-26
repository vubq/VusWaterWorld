import { icons as materials } from '../../game/materials'
export const resources = materials.slice(0, 6)

const icons = import.meta.glob<string>('./icons/*.svg', {
  eager: true,
  import: 'default',
  query: '?url',
})

export const iconNames = Object.keys(icons).map((path) => path.slice(8, -4))

export function iconUrl(name: string) {
  return icons[`./icons/${name}.svg`]
}

export const art = (name: string) =>
  `<img class="art art-${name}" alt="" draggable="false" src="${iconUrl(name)}">`
