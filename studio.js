// Estúdio: monta imagens da retrospectiva em tamanhos de rede social.
const FMT = { story: { n: 'Story', d: '1080 × 1920', w: 1080, h: 1920, t: 240, b: 230 }, feed: { n: 'Post retrato', d: '1080 × 1350', w: 1080, h: 1350, t: 70, b: 56 }, quad: { n: 'Quadrado', d: '1080 × 1080', w: 1080, h: 1080, t: 60, b: 48 } };
const THEME = { rosa: { n: 'Rosa', bg: '#ff6fab', card: '#fff', ink: INK, hi: '#d61f72', soft: '#ffe3ef' }, lilas: { n: 'Lilás', bg: '#c3adff', card: '#fff', ink: INK, hi: '#6a3be0', soft: '#ece4ff' }, azul: { n: 'Azul', bg: '#8ccbff', card: '#fff', ink: INK, hi: '#0f62b5', soft: '#e0f1ff' }, amarelo: { n: 'Amarelo', bg: '#ffd84d', card: '#fff', ink: INK, hi: '#a85a00', soft: '#fff3c4' }, noite: { n: 'Noite', bg: '#21132e', card: '#362445', ink: '#fff', hi: '#ff8fc0', soft: '#4c365e' } };
const UF = 'Unbounded,"Arial Black",sans-serif', GF = 'Figtree,Arial,sans-serif';
const ST = Object.assign({ fmt: 'story', theme: 'rosa', on: {}, name: true }, LS.get('journal-studio', {}));
const keepST = () => LS.set('journal-studio', { fmt: ST.fmt, theme: ST.theme, on: ST.on, name: ST.name });
let studioPages = [];

function wrap(x, s, w) {
  const out = [];
  for (const par of String(s).split('\n')) {
    let l = '';
    for (let word of par.split(' ')) {
      while (x.measureText(word).width > w && word.length > 1) { let n = word.length; while (n > 1 && x.measureText(word.slice(0, n)).width > w) n--; if (l) { out.push(l); l = ''; } out.push(word.slice(0, n)); word = word.slice(n); }
      const t = l ? l + ' ' + word : word; if (l && x.measureText(t).width > w) { out.push(l); l = word; } else l = t;
    }
    out.push(l);
  }
  return out;
}
const cutLines = (L, max) => L.length <= max ? L : [...L.slice(0, max - 1), L[max - 1].replace(/\s*\S{0,3}$/, '') + '…'];
// Texto com quebra; devolve o y seguinte.
function tx(x, s, X, Y, w, size, o = {}) {
  x.font = `${o.b || 600} ${size}px ${o.f || GF}`; x.textBaseline = 'top'; x.textAlign = o.a || 'left'; x.fillStyle = o.c;
  for (const l of cutLines(wrap(x, s, w), o.m || 1)) { x.fillText(l, X, Y); Y += size * (o.lh || 1.25); }
  return Y;
}
const rr = (x, X, Y, w, h, r, c) => { x.beginPath(); x.roundRect(X, Y, w, h, r); x.fillStyle = c; x.fill(); };
const shp = (x, n, X, Y, s, c) => { x.save(); x.translate(X, Y); x.scale(s / 100, s / 100); x.fillStyle = c; x.fill(new Path2D(SHAPES[n])); x.restore(); };
const starRow = (x, n, X, Y, s, on, off) => { for (let i = 0; i < 5; i++) shp(x, 'star', X + i * s * 1.12, Y, s, i < n ? on : off); };
async function loadPic(c) { if (!imgSrc(c)) return null; try { const i = new Image(); i.src = imgSrc(c); await i.decode(); return i; } catch { return null; } }
function coverOn(x, v, im, X, Y, w, h) {
  x.save(); x.beginPath(); x.roundRect(X, Y, w, h, 18); x.clip();
  if (im) { const s = Math.max(w / im.width, h / im.height); x.drawImage(im, X + (w - im.width * s) / 2, Y + (h - im.height * s) / 2, im.width * s, im.height * s); }
  else { const c = coverColor(v.title); x.fillStyle = c; x.fillRect(X, Y, w, h); shp(x, 'spark', X + w * .35, Y - h * .08, w * .9, 'rgba(255,255,255,.35)'); x.font = `600 ${w * .12}px ${UF}`; const L = cutLines(wrap(x, v.title, w * .82), 5); tx(x, v.title, X + w * .09, Y + h * .93 - L.length * w * .15, w * .82, w * .12, { f: UF, c: INK, m: 5 }); }
  x.restore();
}
const isOn = (id, def) => ST.on[id] ?? def;
// Lista de tudo que pode entrar na imagem, só com o que existe no mês.
function studioItems(r) {
  const L = [], add = (g, id, label, def, o) => L.push({ g, id, label, def, ...o }), n = (id, v, l) => add('Números', id, l, true, { half: 1, h: 224, draw: (x, X, Y, w, h, T) => { const s = 100, y = Y + (h - 158) / 2; tx(x, String(v), X + 34, y, w - 60, s, { f: UF, b: 700, c: T.hi }); tx(x, l, X + 36, y + 118, w - 60, 33, { b: 700, c: T.ink }); } });
  if (r.films.length) n('n-f', r.films.length, r.films.length === 1 ? 'filme' : 'filmes');
  if (r.series.length) n('n-s', r.series.length, r.series.length === 1 ? 'série' : 'séries');
  if (r.books.length) n('n-b', r.books.length, r.books.length === 1 ? 'livro lido' : 'livros lidos');
  if (r.pages) n('n-p', r.pages.toLocaleString('pt-BR'), 'páginas lidas');
  if (r.gymDays.size) n('n-g', r.gymDays.size, r.gymDays.size === 1 ? 'dia de treino' : 'dias de treino');
  if (r.done) n('n-t', r.done, r.done === 1 ? 'tarefa concluída' : 'tarefas concluídas');
  if (r.goals.length) n('n-m', r.goals.length, r.goals.length === 1 ? 'meta alcançada' : 'metas alcançadas');
  if (r.pct !== null) n('n-x', r.pct + '%', 'do planejado feito');
  const D = (id, label, def, h, draw, grp = 'Destaques') => add(grp, id, label, def, { h, draw: (x, X, Y, w, H2, T, P) => { tx(x, label, X + 36, Y + 30, w - 72, 34, { b: 700, c: T.hi }); draw(x, X + 36, Y + 88, w - 72, H2 - 124, T, P); } });
  const tit = [...r.films, ...r.series, ...r.watching, ...r.books, ...r.reading].filter((v, i, a) => a.findIndex(z => z.id === v.id) === i);
  const pref = new Set([...tit].sort((a, b) => !!b.fav - !!a.fav || !!b.cover - !!a.cover || (b.stars || 0) - (a.stars || 0)).slice(0, 4).map(v => v.id));
  const chosen = tit.filter(v => isOn('c-' + v.id, pref.has(v.id))).slice(0, 4);
  // Lista: nome à esquerda, nota ou número à direita. Até 8 linhas.
  const Lst = (grp, id, label, l) => { if (!l.length) return; const v = l.length > 8 ? l.slice(0, 7) : l; D(id, label, true, 122 + (v.length + (l.length > 8 ? 1 : 0)) * 58, (x, X, Y, w, h, T) => { v.forEach((z, i) => { const y = Y + i * 58; let rw = 0; if (z.stars) { rw = 210; starRow(x, z.stars, X + w - 196, y + 2, 35, '#ffbf1f', T.soft); } else if (z.v) { x.font = `700 32px ${GF}`; rw = x.measureText(z.v).width + 24; tx(x, z.v, X + w, y + 2, rw + 9, 32, { b: 700, c: T.hi, a: 'right' }); } tx(x, z.t, X, y, w - rw, 36, { b: 600, c: T.ink }); }); if (l.length > 8) tx(x, `e mais ${l.length - 7}`, X, Y + 7 * 58, w, 32, { b: 700, c: T.hi }); }, grp); };
  const mt = m => ({ t: m.title, stars: m.stars, v: m.status !== 'fim' ? MST[m.status].toLowerCase() : '' });
  Lst('Filmes e séries', 'l-f', 'Filmes do mês', [...r.films, ...r.watching].map(mt)); Lst('Filmes e séries', 'l-s', 'Séries do mês', r.series.map(mt));
  Lst('Livros', 'l-b', 'Livros que li', r.books.map(b => ({ t: b.title + (b.author ? ', ' + b.author : ''), stars: b.stars, v: b.pages ? b.pages + ' p.' : '' }))); Lst('Livros', 'l-r', 'Estou lendo', r.reading.map(b => ({ t: b.title + (b.author ? ', ' + b.author : '') })));
  if (r.gym.length) Lst('Treinos', 't-r', 'Meus treinos', [{ t: 'Dias treinados', v: String(r.gymDays.size) }, { t: 'Maior sequência', v: pl(r.streak, 'dia', 'dias') }, r.mins && { t: 'Tempo total', v: hrs(r.mins) }, r.sets && { t: 'Séries feitas', v: String(r.sets) }, r.vol && { t: 'Carga somada', v: Math.round(r.vol).toLocaleString('pt-BR') + ' kg' }].filter(Boolean));
  Lst('Treinos', 't-g', 'Grupos treinados', r.groups.map(([g, c]) => ({ t: g, v: c + 'x' })));
  Lst('Treinos', 't-e', 'Exercícios e cargas', r.exs.map(e => ({ t: e.n, v: e.max ? kg(e.max) + (e.diff > 0 ? ` (+${kg(e.diff)})` : '') : pl(e.c, 'dia', 'dias') })));
  if (tit.length) D('capas', 'O que marcou o mês', true, 436, (x, X, Y, w, h, T, P) => { const c = chosen, g = 22, cw = Math.min((w - g * 3) / 4 * (c.length < 4 ? 1.12 : 1), h / 1.5); c.forEach((v, i) => coverOn(x, v, P[v.id], X + i * (cw + g), Y, cw, cw * 1.5)); });
  if (r.max) { const s = r.best.map(b => b.title).join(', '); D('nota', 'Minha nota mais alta', false, 236, (x, X, Y, w, h, T) => { starRow(x, r.max, X, Y, 46, '#ffbf1f', T.soft); tx(x, s, X, Y + 66, w, 40, { b: 700, c: T.ink }); }); }
  if (r.bookTop) D('livro', 'Livro do mês', false, 330, (x, X, Y, w, h, T, P) => { coverOn(x, r.bookTop, P[r.bookTop.id], X, Y, h / 1.5, h); const L = X + h / 1.5 + 32, W2 = w - h / 1.5 - 32; let y = tx(x, r.bookTop.title, L, Y + 4, W2, 42, { b: 700, c: T.ink, m: 2 }); if (r.bookTop.author) y = tx(x, r.bookTop.author, L, y + 4, W2, 32, { b: 500, c: T.ink }); if (r.bookTop.stars) starRow(x, r.bookTop.stars, L, y + 12, 38, '#ffbf1f', T.soft); });
  if (r.wins.length) D('wins', 'Principais realizações', true, 130 + Math.min(5, r.wins.length) * 56, (x, X, Y, w, h, T) => r.wins.slice(0, 5).forEach((v, i) => { shp(x, v.goal ? 'star' : 'spark', X, Y + i * 56 + 2, 34, T.hi); tx(x, v.t, X + 52, Y + i * 56, w - 52, 35, { c: T.ink }); }));
  if (r.total) D('semanas', 'Tarefas por semana', false, 124 + r.weeks.length * 52, (x, X, Y, w, h, T) => { const mx = Math.max(...r.weeks.map(k => k.total)); r.weeks.forEach((k, i) => { const y = Y + i * 52; tx(x, `${k.from} a ${k.to}`, X, y + 2, 140, 29, { c: T.ink }); rr(x, X + 150, y, w - 260, 36, 18, T.soft); if (k.done) rr(x, X + 150, y, Math.max(36, (w - 260) * k.done / mx), 36, 18, T.hi); tx(x, `${k.done}/${k.total}`, X + w, y + 2, 100, 29, { b: 700, c: T.ink, a: 'right' }); }); });
  if (r.gymDays.size) { const off = wd(r.ym + '-01'), rows = Math.ceil((off + r.days.length) / 7); D('cal', 'Calendário de treinos', true, 130 + rows * 66, (x, X, Y, w, h, T) => { const cw = w / 7; r.days.forEach((d, i) => { const c = (i + off) % 7, k = Math.floor((i + off) / 7), on = r.gymDays.has(d); rr(x, X + c * cw + 4, Y + k * 66, cw - 8, 56, 20, on ? T.hi : T.soft); tx(x, String(i + 1), X + c * cw + cw / 2, Y + k * 66 + 13, cw, 28, { b: 700, a: 'center', c: on ? T.card : T.ink }); }); }, 'Treinos'); }
  if (r.moods.length) D('humor', 'Humor do mês', true, 218, (x, X, Y, w, h, T) => { const t = r.moods.reduce((s, m) => s + m[1], 0); let p = X; x.save(); x.beginPath(); x.roundRect(X, Y, w, 60, 30); x.clip(); for (const [m, k] of r.moods) { x.fillStyle = MOODS.find(z => z[0] === m)[2]; x.fillRect(p, Y, w * k / t + 1, 60); p += w * k / t; } x.restore(); tx(x, r.moods.map(([m, k]) => `${MOODS.find(z => z[0] === m)[1]} ${k}`).join('   '), X, Y + 78, w, 30, { c: T.ink }); });
  const M = document.createElement('canvas').getContext('2d'), lh = (s, w, z, max, b = 600) => { M.font = `${b} ${z}px ${GF}`; return Math.min(max, wrap(M, s, w).length) * z * 1.35; };
  for (const v of [...r.films, ...r.series, ...r.books].filter(z => z.review?.trim())) { const h = lh(v.review, 880, 36, 7, 500); add('Resenhas', 'r-' + v.id, v.title, v.id === r.reviews[0]?.id, { h: h + 150, draw: (x, X, Y, w, H2, T) => { const y = tx(x, v.review, X + 36, Y + 34, w - 72, 36, { b: 500, c: T.ink, m: 7, lh: 1.35 }); tx(x, v.title, X + 36, y + 18, v.stars ? w - 330 : w - 72, 34, { b: 700, c: T.hi }); if (v.stars) starRow(x, v.stars, X + w - 36 - 5 * 42, y + 18, 36, '#ffbf1f', T.soft); } }); }
  for (const v of [...r.stars, ...r.notes]) { const pic = !!imgSrc(v.cover), w0 = pic ? 540 : 880, h = lh(v.title, w0, 40, 2, 700) + (v.text ? lh(v.text, w0, 34, pic ? 7 : 6, 500) : 0); add('Memórias', 'm-' + v.id, v.title, false, { h: Math.max(pic ? 390 : 0, h + 130), draw: (x, X, Y, w, H2, T, P) => { const im = P[v.id], s = 320, L = im ? X + s + 66 : X + 36, W2 = im ? w - s - 100 : w - 72; if (im) coverOn(x, v, im, X + 34, Y + (H2 - s) / 2, s, s); let y = tx(x, br(v.date), L, Y + 32, W2, 28, { b: 700, c: T.hi }); y = tx(x, v.title, L, y + 6, W2, 40, { b: 700, c: T.ink, m: 2, lh: 1.2 }); if (v.text) tx(x, v.text, L, y + 8, W2, 34, { b: 500, c: T.ink, m: im ? 7 : 6, lh: 1.35 }); } }); }
  return { list: L, tit, chosen, pref };
}
async function studioRender(ym) {
  const r = recapData(ym), F = FMT[ST.fmt], T = THEME[ST.theme]; await Promise.all(['700 60px ' + UF, '600 40px ' + UF, '700 30px ' + GF, '600 30px ' + GF, '500 30px ' + GF].map(f => document.fonts.load(f, 'Aação')));
  const { list, chosen } = studioItems(r), on = list.filter(i => isOn(i.id, i.def) && !(i.id === 'capas' && !chosen.length)); if (!on.length) return [];
  const P = {}; await Promise.all([...chosen, r.bookTop, ...r.mem].filter(Boolean).map(async v => { P[v.id] = await loadPic(v.cover); }));
  const pad = 64, g = 22, W0 = F.w - pad * 2, half = on.filter(i => i.half), rows = [];
  for (let i = 0; i < half.length; i += 2) rows.push({ h: half[i].h, c: half.slice(i, i + 2) });
  on.filter(i => !i.half).forEach(i => rows.push({ h: i.h, c: [i] }));
  const HD = 200, room = F.h - F.t - F.b - HD - 50, pages = [[]]; let used = 0;
  for (const k of rows) { k.h = Math.min(k.h, room); if (used && used + g + k.h > room) { pages.push([]); used = 0; } used += (used ? g : 0) + k.h; pages.at(-1).push(k); }
  return pages.map((rs, pi) => {
    const c = document.createElement('canvas'); c.width = F.w; c.height = F.h; const x = c.getContext('2d'); x.fillStyle = T.bg; x.fillRect(0, 0, F.w, F.h);
    x.globalAlpha = .28; shp(x, 'spark', F.w - 330, F.t - 210, 460, T.card); x.globalAlpha = 1;
    tx(x, ST.name && cfg('name') ? `O mês de ${cfg('name')}` : 'Retrospectiva do mês', pad, F.t, W0, 36, { b: 700, c: T.ink });
    let z = 100; x.font = `700 ${z}px ${UF}`; while (x.measureText(monthName(ym)).width > W0) x.font = `700 ${--z}px ${UF}`; tx(x, monthName(ym), pad - 4, F.t + 52, W0 + 20, z, { f: UF, b: 700, c: T.ink });
    const sum = rs.reduce((s, k) => s + k.h, 0) + g * (rs.length - 1), grow = Math.min(1.16, (room - g * (rs.length - 1)) / (sum - g * (rs.length - 1))); const total = rs.reduce((s, k) => s + k.h * (k.c[0].half ? grow : 1), 0) + g * (rs.length - 1); let y = F.t + HD + (room - total) * (F === FMT.story ? .35 : .5);
    for (const k of rs) { const h = k.h * (k.c[0].half ? grow : 1), w = (W0 - g * (k.c.length - 1)) / k.c.length; k.c.forEach((b, i) => { const X = pad + i * (w + g); rr(x, X, y, w, h, 40, T.card); x.save(); x.beginPath(); x.roundRect(X, y, w, h, 40); x.clip(); b.draw(x, X, y, w, h, T, P); x.restore(); }); y += h + g; }
    tx(x, 'Journal ' + ym.slice(0, 4), pad, F.h - F.b - 32, 500, 28, { b: 700, c: T.ink }); if (pages.length > 1) tx(x, `${pi + 1} de ${pages.length}`, F.w - pad, F.h - F.b - 32, 300, 28, { b: 700, c: T.ink, a: 'right' });
    return c;
  });
}
const blobOf = (c, t, q) => new Promise(r => c.toBlob(r, t, q));
// PDF mínimo: uma imagem JPEG por página, no formato escolhido.
async function pagesPdf(cs) {
  const enc = new TextEncoder(), parts = [], off = []; let len = 0;
  const add = b => { b = typeof b === 'string' ? enc.encode(b) : b; parts.push(b); len += b.length; }, obj = (n, s) => { off[n] = len; add(`${n} 0 obj\n${s}\nendobj\n`); };
  add('%PDF-1.4\n'); obj(1, '<</Type/Catalog/Pages 2 0 R>>'); obj(2, `<</Type/Pages/Count ${cs.length}/Kids[${cs.map((_, i) => 3 + i * 3 + ' 0 R').join(' ')}]>>`);
  for (let i = 0; i < cs.length; i++) {
    const { width: w, height: h } = cs[i], H2 = Math.round(595 * h / w), n = 3 + i * 3, j = new Uint8Array(await (await blobOf(cs[i], 'image/jpeg', .92)).arrayBuffer()), s = `q 595 0 0 ${H2} 0 0 cm /I Do Q`;
    obj(n, `<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 ${H2}]/Resources<</XObject<</I ${n + 1} 0 R>>>>/Contents ${n + 2} 0 R>>`);
    off[n + 1] = len; add(`${n + 1} 0 obj\n<</Type/XObject/Subtype/Image/Width ${w}/Height ${h}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${j.length}>>\nstream\n`); add(j); add('\nendstream\nendobj\n');
    obj(n + 2, `<</Length ${s.length}>>\nstream\n${s}\nendstream`);
  }
  const x = len, N = 3 + cs.length * 3;
  add(`xref\n0 ${N}\n0000000000 65535 f \n${Array.from({ length: N - 1 }, (_, i) => String(off[i + 1]).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<</Size ${N}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`);
  return new Blob(parts, { type: 'application/pdf' });
}
