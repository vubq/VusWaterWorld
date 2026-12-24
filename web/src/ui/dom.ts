export const query = <E extends HTMLElement = HTMLElement>(s: string) => document.querySelector<E>(s)!
