import { crewColours } from '../../../game/appearance.ts'
export const an = {
  name: 'an',
  sea: '#ffcf75',
  ...crewColours.an,
  back: `
    <path fill="#923d23" d="M12 56Q2 53 12 39 5 12 36 10q30-4 33 27-1 9 5 13l-7 1q7 15-18 18l-32-4-11-8Z"/>
    <circle cx="27" cy="13" r="13" fill="#b8542d"/>
    <path d="M18 12q0-6 7-8m0 8 6-5" stroke="#f18b45"/>
    <path d="M17 20q11-9 23-5" stroke="#219d92" stroke-width="5"/>`,
  front: `
    <path fill="#aa4925" d="M15 43q-5-5-3-13Q17 13 40 14t26 19l-2 11-5-8q-8-2-14-12-6 11-22 12l4-5-7 5-3 8Z"/>
    <path d="M18 29q6-10 20-11m-11 9 6-4m19-3 6 7" stroke="#f39a50" fill="none"/>
    <g transform="translate(60 26)" fill="#fff8d4" stroke-width="2">
      <path d="M-5-3C-13-15 0-14 0-7 6-19 14-6 6-4 17-3 11 9 5 5 7 17-7 13-5 6-16 10-15-5-5-3Z"/>
      <circle r="4.2" fill="#ffbf25"/>
    </g>
    <path d="M24 51h.3m5 1h.3m22 0h.3m5-1h.3" stroke="#bb5c35" stroke-width="2.2"/>`,
  collar: '<path d="m24 65 14 7-8 6Zm30 0-14 7 9 6Z" fill="#fff4c8"/>',
}
