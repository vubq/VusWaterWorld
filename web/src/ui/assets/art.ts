export const resources = ['wood', 'rope', 'metal', 'food', 'water', 'science']

const icons = import.meta.glob<string>('./icons/*.svg', {
  query: '?raw',
  import: 'default',
  eager: true,
})
export const art = (name: string) => icons['./icons/' + name + '.svg']?.trim() ?? ''
