// Ícones de traço, formas, carinhas de humor e o disco da tela inicial.
const INK = '#21132e';
const IC = {
  home: 'M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1Z', planner: 'M5 6h14a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1ZM4 11h16M8 3v5M16 3v5M9 15.5l2 2 4-4',
  goals: 'M12 21a9 9 0 1 0-9-9 9 9 0 0 0 9 9ZM12 16.5a4.5 4.5 0 1 0-4.5-4.5 4.5 4.5 0 0 0 4.5 4.5ZM12 12h.01', movies: 'M4 5h16a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1ZM10 9v6l5-3Z',
  books: 'M12 6.5C10 5 7 4.5 3 4.5V18c4 0 7 .5 9 2 2-1.5 5-2 9-2V4.5c-4 0-7 .5-9 2ZM12 6.5V20', gym: 'M7 7v10M17 7v10M4 9.5v5M20 9.5v5M7 12h10', important: 'M12 4 2.5 20h19ZM12 10v4.5M12 17.300v.01',
  recap: 'M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2ZM19 16.5v4M17 18.5h4', plus: 'M12 5v14M5 12h14', menu: 'M4 7h16M4 12h16M4 17h16', find: 'M11 18a7 7 0 1 0-7-7 7 7 0 0 0 7 7ZM16 16l4.5 4.5',
  on: 'M4 9.5v5h4l5 4v-13l-5 4ZM16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11', off: 'M4 9.5v5h4l5 4v-13l-5 4ZM17 10l4 4M21 10l-4 4', gear: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 9.200a2.2 2.2 0 1 0 0-4.4 2.2 2.2 0 0 0 0 4.400ZM9 19.200a2.2 2.2 0 1 0 0-4.4 2.2 2.2 0 0 0 0 4.400Z',
  edit: 'M4 20l1-4L16 5l3 3L8 19ZM14 7l3 3', trash: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5', mem: 'M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1Z', left: 'M15 5l-7 7 7 7', right: 'M9 5l7 7-7 7', x: 'M6 6l12 12M18 6L6 18',
  save: 'M12 4v11M7.5 11l4.5 4.5 4.5-4.5M5 20h14', next: 'M5 12h14M13 6l6 6-6 6', music: 'M9 18V6l10-2v12M9 18a2.5 2.5 0 1 1-2.5-2.5A2.5 2.5 0 0 1 9 18ZM19 16a2.5 2.5 0 1 1-2.5-2.5A2.5 2.5 0 0 1 19 16Z', redo: 'M20 11a8 8 0 1 0-2 6M20 5v6h-6', bell: 'M6 16V11a6 6 0 0 1 12 0v5l2 2H4ZM10 21h4',
};
const icon = (n, s = 22) => `<svg class="ic" viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${IC[n] || IC.plus}"/></svg>`;
const SHAPES = {
  star: 'M50 8 62 38 94 40 69 60 78 92 50 74 22 92 31 60 6 40 38 38Z',
  heart: 'M50 88C10 58 6 36 14 24 24 8 44 12 50 28 56 12 76 8 86 24 94 36 90 58 50 88Z',
  spark: 'M50 2C54 36 64 46 98 50 64 54 54 64 50 98 46 64 36 54 2 50 36 46 46 36 50 2Z',
};
const MOODS = [
  ['feliz', 'Feliz', '#ffd84d', '<path d="M31 58q19 20 38 0"/><path d="M36 38v5M64 38v5"/>'],
  ['empolgada', 'Empolgação', '#ff8fc0', '<path d="M30 54h40q-4 22-20 22T30 54Z" fill="#21132e"/><path d="M30 42l6-7 6 7M58 42l6-7 6 7"/>'],
  ['calma', 'Calma', '#9bd3ff', '<path d="M37 61q13 8 26 0"/><path d="M28 41q7 6 14 0M58 41q7 6 14 0"/>'],
  ['cansaco', 'Cansaço', '#c9b5ff', '<path d="M42 66h16"/><path d="M28 42h14M58 42h14"/>'],
  ['triste', 'Tristeza', '#a9bbe0', '<path d="M34 68q16-14 32 0"/><path d="M36 40v5M64 40v5"/>'],
  ['estresse', 'Estresse', '#ff8f86', '<path d="M31 65l7.5-6 7.5 6 7.5-6 7.5 6 7-6"/><path d="M29 35l13 6M71 35l-13 6"/>'],
];
const face = (m, s = 44) => { const f = MOODS.find(x => x[0] === m) || MOODS[0]; return `<svg viewBox="0 0 100 100" width="${s}" height="${s}" aria-hidden="true"><circle cx="50" cy="50" r="46" fill="${f[2]}"/><g fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round">${f[3]}</g></svg>`; };
function disc() {
  const c = ['#ffd84d', '#ffb0d3', '#c9b5ff', '#9bd3ff', '#fff', '#ffb0d3', '#c9b5ff', '#9bd3ff'];
  return `<svg class="disc" viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="98" fill="${INK}"/>${[88, 78, 68].map(r => `<circle cx="100" cy="100" r="${r}" fill="none" stroke="#fff" stroke-opacity=".14" stroke-width="1.5"/>`).join('')}<path d="M100 100 48 17A98 98 0 0 1 84 3ZM100 100 152 183A98 98 0 0 1 116 197Z" fill="#fff" opacity=".13"/><clipPath id="lb"><circle cx="100" cy="100" r="46"/></clipPath><g clip-path="url(#lb)">${c.map((k, i) => `<path d="M100 100 ${100 + 80 * Math.cos(i * Math.PI / 4)} ${100 + 80 * Math.sin(i * Math.PI / 4)} ${100 + 80 * Math.cos((i + 1) * Math.PI / 4)} ${100 + 80 * Math.sin((i + 1) * Math.PI / 4)}Z" fill="${k}"/>`).join('')}</g><circle cx="100" cy="100" r="7" fill="${INK}"/></svg>`;
}
// Versos curtos, em tradução livre: [verso, música].
const LYRICS = [
  ['Oi. Sou eu. O problema sou eu.', 'Anti-Hero'], ['Faça as pulseiras da amizade.', "You're On Your Own, Kid"], ['Vida longa aos muros que derrubamos.', 'Long Live'], ['De cabeça, sem medo.', 'Fearless'],
  ['Foi um encanto te conhecer.', 'Enchanted'], ['Quem odeia vai odiar mesmo.', 'Shake It Off'], ['A gente nunca sai de moda.', 'Style'], ['É um verão cruel.', 'Cruel Summer'],
  ['Ainda faço o lugar inteiro brilhar.', 'Bejeweled'], ['O karma é um gato.', 'Karma'], ['Sou um globo de espelhos.', 'mirrorball'], ['Agora eu só vejo a luz do dia.', 'Daylight'],
  ['É uma história de amor, só diga sim.', 'Love Story'], ['Que comecem os jogos.', '...Ready For It?'], ['Já saímos da floresta?', 'Out of the Woods'], ['Eu me lembro de tudo, bem demais.', 'All Too Well'],
  ['Olha o que você me fez fazer.', 'Look What You Made Me Do'], ['Tudo vai ficar bem se a gente seguir dançando.', '22'], ['Como neve na praia.', 'Snow on the Beach'], ['Tenho um espaço em branco, meu bem.', 'Blank Space'],
];
