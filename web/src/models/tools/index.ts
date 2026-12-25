import { hammer } from './hammer'
import { hook } from './hook'
import { pole } from './pole'
import { flask } from './flask'
import { book } from './book'
// Props share the local origin of the crew member's right hand.
export function workTools() {
  return [hook(), pole(), flask(), book(), hammer()]
}
