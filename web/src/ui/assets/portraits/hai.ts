import { crewColours } from '../../../game/appearance.ts'
export const hai = {
  name: 'hai',
  sea: '#82b9cd',
  ...crewColours.hai,
  back: `
    <path fill="#4b332e" d="M12 42q-6-28 25-28t31 27l-1 13-8 8-36 2Z"/>`,
  front: `
    <path fill="#53342b" d="M17 37l8 14 8-1 7-2 7 2 9 1 7-14 1 18-4 8-1-4-7 8-11 5-14-6-8-9-1 4-3-12Z"/>
    <path fill="#f0a96b" stroke="none" d="M29 55q11-5 22 0-10 14-22 0"/>
    <path d="m24 57 3 3m4 1 3 3m19-5-3 3" stroke="#a56a45"/>
    <path fill="#ffc454" d="M14 26 19 8Q39-2 60 9l6 17Z"/>
    <path fill="#e3542e" d="M16 17q25-9 47 0l3 10H13Z"/>
    <path fill="#ffda70" d="M3 30Q22 14 74 24l4 8q-34-7-73 7Z"/>
    <path d="M15 29q17-6 34-5m-24-12 4-3m8 2 3-4" stroke="#ffefaa" fill="none"/>`,
  collar: '<path d="M22 66q18 10 37-1l-6 11-12 4-14-5Z" fill="#197672"/>',
}
