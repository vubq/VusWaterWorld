import { crewColours } from '../../../game/appearance.ts'
export const minh = {
  name: 'minh',
  sea: '#74cdbb',
  ...crewColours.minh,
  back: `
    <path fill="#473032" d="M14 48 9 35l4 1-4-17 9 1-1-10 10 2Q39-2 57 10l9-2-2 9q11 7 3 29Z"/>
    <path fill="#dd4626" d="M17 32Q4 30 1 44l10-3-7 14q16-4 16-19Z"/>`,
  front: `
    <path fill="#473032" d="M15 43q0-9-2-19l18-12 29 3 7 13-4 16-4-9-10-7q-4 8-16 9l4-7-13 6 1-5-6 5-1 8Z"/>
    <path fill="#e94b2e" d="M12 33l-1-13Q33 7 65 18l2 12Q45 20 12 33Z"/>
    <path d="M16 23q13-6 28-6m6 1 6 1" fill="none" stroke="#ff9355"/>
    <path d="m23 15-2-4 7 2Q38-1 52 7l8 8-9-1 2 5-13-6-5 5 1-5Z" fill="#473032"/>
    <path d="m33 10 6-3 6 1" stroke="#8c5642" fill="none"/>
    <path d="m19 45 3-6" stroke="#473032"/>`,
  collar: '<path fill="#fff5cc" d="m24 65 15 10 16-11-7 16H30Z"/>',
}
