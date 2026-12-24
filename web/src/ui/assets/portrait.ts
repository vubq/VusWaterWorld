export function portrait(i: number) {
  const hair = ['#512825', '#9b361c', '#342733'][i],
    skin = ['#ffbb7a', '#ffba82', '#ca7848'][i]
  return `<svg aria-hidden="true" viewBox="0 0 64 64" stroke="#37212b" stroke-width="2.5" stroke-linejoin="round">
<circle cx="32" cy="32" r="33" fill="${['#98dada', '#ffbf71', '#92d9c1'][i]}" stroke="none"/>
<path d="M7 68q0-20 25-20t25 20" fill="${['#188692', '#ef512b', '#fcc034'][i]}"/>
<path d="M22 50Q32 69 45 50" fill="#fff8d9"/>
<path fill="${hair}" d="M13 40Q0 9 32 8q26-2 21 34l-7 7H18Z"/>
<path fill="${skin}" d="M15 32q-8-5-5 5 1 5 7 5 2 12 16 12t17-13q6 1 5-9l-5-1-4-11-25-3Z"/>
<path fill="${hair}" d="M13 33Q6 10 31 9q24-2 21 24l-9-11-9 5 2-6q-5 6-16 6l-4 9Z"/>
${i === 0 ? `<path fill="#e43e2a" d="M13 23 1 15l3 13 9 1Q32 16 53 26l-1-8Q33 7 13 20Z"/><path fill="${hair}" d="M14 18 9 8l12 2-1-9 13 5 7-5 10 14-12-4-3 5Z"/>` : i === 1 ? `<circle fill="${hair}" cx="19" cy="10" r="10"/><path stroke="#ffb334" stroke-width="4" d="M11 17q3-6 13-6"/><path fill="${hair}" d="M12 35Q6 9 35 9q17 0 18 22L39 19q-6 9-20 9l-3 7Z"/>` : `<path fill="${hair}" d="M16 38q4 8 11 5l7-2 8 3 8-6q-1 18-17 18T16 38Z"/><path d="M13 18Q15 0 33 2q15 0 18 16" fill="#ffba2e"/><path d="M14 14h36v9H14Z" fill="#c73920"/><ellipse fill="#ffd867" cx="32" cy="22" rx="29" ry="5"/>`}
<path stroke-linecap="round" stroke-width="4.3" d="M26 33v3m17-3v3"/>
<path stroke-linecap="round" stroke="${i === 2 ? '#ffcb95' : '#632930'}" fill="none" d="M31 44q4 3 7-1"/>
<path stroke="#ef8555" stroke-width="3" d="M19 40h5m20 0h4"/></svg>`
}
