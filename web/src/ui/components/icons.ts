import { createElement, type IconNode } from 'lucide'
export const icon = (node: IconNode) =>
  createElement(node, { 'stroke-width': 2.65, 'aria-hidden': 'true' }).outerHTML
export const badges = ['hook', 'fish', 'water', 'log', 'moon']
export const projects = ['floor', 'filter', 'net', 'bench']
