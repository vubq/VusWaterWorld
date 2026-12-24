export const resources = ['wood', 'rope', 'metal', 'food', 'water', 'science']

const icons = import.meta.glob<string>('./icons/*.svg', {
  eager: true,
  import: 'default',
  query: '?url',
})

export function iconUrl(name: string) {
  return icons[`./icons/${name}.svg`]
}

export const art = (name: string) =>
  `<img class="art art-${name}" alt="" draggable="false" src="${iconUrl(name)}">`
