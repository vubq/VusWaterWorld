export const btn = (key: string, label: string, content: string, cls = '') =>
  `<button class="${cls}" data-key="${key}" title="${label}" aria-label="${label}">${content}</button>`
