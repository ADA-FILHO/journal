// Datas, recorrência, e estatísticas do mês.
const YEAR = 2027;
const MONTHS = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const WD = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
const p2 = n => String(n).padStart(2, '0');
const ymd = d => d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate());
const dt = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d || 1); };
const today = () => ymd(new Date());
const addD = (s, n) => { const d = dt(s); d.setDate(d.getDate() + n); return ymd(d); };
const addM = (ym, n) => { const d = dt(ym + '-01'); d.setMonth(d.getMonth() + n); return ymd(d).slice(0, 7); };
const dim = ym => { const [y, m] = ym.split('-').map(Number); return new Date(y, m, 0).getDate(); };
const wd = s => dt(s).getDay();
const diffD = (a, b) => Math.round((dt(b) - dt(a)) / 864e5);
const br = s => s ? s.slice(8) + '/' + s.slice(5, 7) + (s.slice(0, 4) !== String(YEAR) ? '/' + s.slice(2, 4) : '') : '';
const monthName = ym => MONTHS[+ym.slice(5, 7) - 1];
const monthLabel = ym => monthName(ym) + ' de ' + ym.slice(0, 4);
const all = k => [...S[k]].map(([id, v]) => ({ id, ...v }));
const pl = (n, a, b) => n + ' ' + (n === 1 ? a : b);

function occurs(t, d) {
  if (!t.rep) return t.date === d;
  if (d < t.date || (t.until && d > t.until) || t.skip?.includes(d)) return false;
  const w = wd(d);
  return t.rep === 'dia' || (t.rep === 'util' && w > 0 && w < 6) || (t.rep === 'sem' && w === wd(t.date))
    || (t.rep === 'mes' && +d.slice(8) === Math.min(+t.date.slice(8), dim(d.slice(0, 7))));
}
const isDone = (t, d) => t.rep ? !!t.doneOn?.includes(d) : !!t.done;
// Tudo que está marcado para um dia: tarefas do planner + prazos do Important.
function dayItems(d) {
  const r = [];
  for (const [id, t] of S.task) if (occurs(t, d)) r.push({ ...t, k: 'task', id, on: d, isDone: isDone(t, d) });
  for (const [id, t] of S.imp) if (t.date === d) r.push({ ...t, k: 'imp', id, on: d, isDone: !!t.done, cat: t.type });
  return r.sort((a, b) => a.isDone - b.isDone || (a.time || '99').localeCompare(b.time || '99') || b.prio - a.prio);
}
const goalPct = g => g.status === 'feita' ? 100 : g.steps?.length ? Math.round(g.steps.filter(s => s.d).length / g.steps.length * 100) : +g.progress || 0;
const inM = (d, ym) => !!d && d.slice(0, 7) === ym;
const topBy = l => l.filter(x => x.stars).sort((a, b) => b.stars - a.stars || !!b.fav - !!a.fav);

function recapData(ym) {
  const now = today(), n = dim(ym), days = Array.from({ length: n }, (_, i) => ym + '-' + p2(i + 1));
  const mv = all('movie').filter(m => inM(m.date, ym) && m.status !== 'quero');
  const films = mv.filter(m => m.type === 'filme' && m.status === 'fim'), series = mv.filter(m => m.type === 'serie');
  const books = all('book').filter(b => b.status === 'fim' && inM(b.end, ym));
  const watching = mv.filter(m => m.type === 'filme' && m.status !== 'fim'), byD = (a, b) => (a.date || a.end || a.start || '').localeCompare(b.date || b.end || b.start || '');
  const reading = ym <= now.slice(0, 7) ? all('book').filter(b => b.status === 'lendo' && b.start && b.start.slice(0, 7) <= ym).sort(byD) : [];
  films.sort(byD); series.sort(byD); books.sort(byD);
  const seen = [...films, ...series], rated = topBy(seen), max = rated[0]?.stars || 0;
  const favs = seen.filter(m => m.fav).sort((a, b) => (b.stars || 0) - (a.stars || 0));
  const bookTop = [...books].sort((a, b) => !!b.fav - !!a.fav || (b.stars || 0) - (a.stars || 0))[0];
  const reviews = [...seen, ...books].filter(x => x.review?.trim()).sort((a, b) => (b.stars || 0) - (a.stars || 0) || !!b.fav - !!a.fav).slice(0, 3);
  // Produtividade: só conta dias que já chegaram (ou itens já concluídos).
  let total = 0, done = 0; const weeks = [], high = [], cats = {};
  days.forEach((d, i) => {
    const w = weeks[Math.floor(i / 7)] ||= { from: i + 1, to: i + 1, total: 0, done: 0 }; w.to = i + 1;
    for (const x of dayItems(d)) {
      if (d > now && !x.isDone) continue;
      total++; w.total++;
      if (x.isDone) {
        done++; w.done++; cats[x.cat] = (cats[x.cat] || 0) + 1;
        if (x.prio == 3 && !x.rep) high.push({ t: x.title, d });
      }
    }
  });
  const goals = all('goal').filter(g => g.status === 'feita' && inM(g.doneAt, ym));
  const wins = [...goals.map(g => ({ t: g.title, d: g.doneAt, goal: 1 })), ...high].slice(0, 8);
  const gym = all('gym').filter(g => inM(g.date, ym)).sort((a, b) => a.date.localeCompare(b.date));
  const gymDays = new Set(gym.map(g => g.date)), mins = gym.reduce((s, g) => s + (+g.dur || 0), 0);
  const groups = {}; gym.forEach(g => (g.groups || []).forEach(x => groups[x] = (groups[x] || 0) + 1));
  // Exercícios do mês: vezes, maior carga e quanto a carga mudou do primeiro ao último treino.
  const em = {}; let vol = 0, sets = 0;
  for (const g of gym) for (const e of g.ex || []) { if (!e.n?.trim()) continue; const o = em[norm(e.n.trim())] ||= { n: e.n.trim(), days: new Set(), kg: {} }; o.days.add(g.date); sets += +e.s || 0; if (+e.kg > 0) { o.kg[g.date] = Math.max(o.kg[g.date] || 0, +e.kg); vol += (+e.s || 0) * (+e.r || 0) * +e.kg; } }
  const exs = Object.values(em).map(o => { const k = Object.entries(o.kg).sort().map(x => x[1]); return { n: o.n, c: o.days.size, max: k.length ? Math.max(...k) : 0, diff: k.length > 1 ? +(k.at(-1) - k[0]).toFixed(2) : null }; }).sort((a, b) => b.c - a.c || b.max - a.max);
  const past = ym === now.slice(0, 7) ? +now.slice(8) : ym < now ? n : 0;
  let streak = 0, run = 0; days.forEach(d => { run = gymDays.has(d) ? run + 1 : 0; streak = Math.max(streak, run); });
  const mem = all('mem').filter(m => inM(m.date, ym)).sort((a, b) => a.date.localeCompare(b.date));
  const moods = {}; days.forEach(d => { const m = S.day.get(d)?.mood; if (m) moods[m] = (moods[m] || 0) + 1; });
  const pct = total ? Math.round(done / total * 100) : null;
  return {
    ym, days, watching, reading, exs, vol, sets, films, series, books, favs, max, best: rated.filter(x => x.stars === max), bookTop, reviews, pages: books.reduce((s, b) => s + (+b.pages || 0), 0),
    total, done, pct, weeks, goals, wins, topCat: Object.entries(cats).sort((a, b) => b[1] - a[1])[0],
    level: pct === null ? '' : pct >= 90 ? 'Mês impecável' : pct >= 70 ? 'Ritmo muito bom' : pct >= 40 ? 'No caminho' : 'Mês mais leve',
    gym, gymDays, mins, streak, perWeek: past ? gymDays.size / (past / 7) : 0, groups: Object.entries(groups).sort((a, b) => b[1] - a[1]),
    mem, stars: mem.filter(m => m.star), notes: mem.filter(m => !m.star), moods: Object.entries(moods).sort((a, b) => b[1] - a[1]),
    empty: !(seen.length + watching.length + reading.length + books.length + total + goals.length + gym.length + mem.length + Object.keys(moods).length),
  };
}
const kg = n => String(n).replace('.', ',') + ' kg';
const hrs = m => m < 60 ? m + ' min' : Math.floor(m / 60) + 'h' + (m % 60 ? p2(m % 60) : '');
const avg = l => { const s = l.filter(x => x.stars); return s.length ? one(s.reduce((t, x) => t + x.stars, 0) / s.length) : ''; };
const one = n => n.toFixed(1).replace('.', ',');
