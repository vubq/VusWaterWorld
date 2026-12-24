import { createElement, Anchor, Fish, Droplet, BookOpen, Moon, type IconNode } from 'lucide'
export const icon = (node: IconNode) =>
  createElement(node, { 'stroke-width': 2.75, 'aria-hidden': 'true' }).outerHTML
export const badges = [Anchor, Fish, Droplet, BookOpen, Moon]
