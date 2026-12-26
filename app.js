// Telas, formulários e interações.
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const nl = s => esc(s).replace(/\n/g, '<br>');
const norm = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const hit = (q, ...f) => !q || norm(f.join(' ')).includes(norm(q.trim()));
const calm = matchMedia('(prefers-reduced-motion: reduce)');

const SECT = [['home', 'Início'], ['planner', 'Agenda'], ['goals', 'Metas'], ['movies', 'Filmes e séries'], ['books', 'Livros'], ['gym', 'Treinos'], ['important', 'Importante'], ['recap', 'Retrospectiva']];
const CATS = { Faculdade: '#7cc0ff', Trabalho: '#c9b5ff', Pessoal: '#ff9cc8', Saúde: '#8fdccf', Projetos: '#ffd84d', Compromissos: '#ffab9f', Outros: '#d3cbdc' };
const GCATS = ['Faculdade', 'Trabalho', 'Pessoal', 'Saúde', 'Projetos', 'Finanças', 'Cultura', 'Outros'];
const ITYPES = ['Prazo de trabalho', 'Prova', 'Pagamento', 'Inscrição', 'Reunião', 'Evento', 'Compromisso', 'Outro'];
const PRIO = { 1: 'Baixa', 2: 'Média', 3: 'Alta' };
const SCOPE = { ano: 'Anual', mes: 'Mensal', semana: 'Semanal' };
const GST = { nao: 'Não comecei', and: 'Em andamento', feita: 'Alcançada', pausada: 'Em pausa' };
const MST = { quero: 'Quero assistir', assistindo: 'Assistindo', fim: 'Finalizado' };
const BST = { quero: 'Quero ler', lendo: 'Lendo', fim: 'Concluído' };
const REP = { '': 'Não repetir', dia: 'Todo dia', util: 'Dias úteis', sem: 'Toda semana', mes: 'Todo mês' };
const REM = { '': 'Sem lembrete', 0: 'Na hora', 10: '10 min antes', 30: '30 min antes', 60: '1 hora antes', 1440: '1 dia antes' };
const IREM = { '': 'Sem lembrete', 0: 'No dia', 1: '1 dia antes', 3: '3 dias antes', 7: '1 semana antes' };
const MGEN = ['Ação', 'Animação', 'Aventura', 'Comédia', 'Documentário', 'Drama', 'Fantasia', 'Ficção científica', 'Musical', 'Romance', 'Suspense', 'Terror'];
const BGEN = ['Autoajuda', 'Biografia', 'Clássico', 'Conto', 'Fantasia', 'Ficção científica', 'HQ e mangá', 'Não ficção', 'Poesia', 'Romance', 'Suspense', 'Terror', 'Jovem adulto'];
const GROUPS = ['Peito', 'Costas', 'Ombros', 'Bíceps', 'Tríceps', 'Abdômen', 'Quadríceps', 'Posterior', 'Glúteos', 'Panturrilha', 'Cardio', 'Corpo todo'];
const YAY = ['Feito!', 'Menos uma!', 'Mandou bem.', 'Uma a menos na lista.', 'Pronto, próxima!'];
const GYAY = ['Meta alcançada! Pode comemorar.', 'Você conseguiu!', 'Essa vai direto para a retrospectiva.'];
const pick = a => a[Math.floor(Math.random() * a.length)];

const U = Object.assign({ v: 'home', day: today(), pv: 'dia', cat: '', cal: today().slice(0, 7), gcal: today().slice(0, 7), rec: '', scope: '', gst: '', gsort: 'prazo', mf: 'todos', mg: '', ms: 'novo', bf: 'todos', bg: '', bs: 'novo', bmode: 'estante', gg: '', ex: '', rtab: 'resumo', imf: 'abertas', q: {}, lyric: LYRICS[0] }, LS.get('my2027-ui', {}));
const keepUI = () => LS.set('my2027-ui', { pv: U.pv, bmode: U.bmode, ms: U.ms, bs: U.bs, gsort: U.gsort });
{ const last = LS.get('journal-verso', -1); let n; do n = Math.floor(Math.random() * LYRICS.length); while (n === last); LS.set('journal-verso', n); U.lyric = LYRICS[n]; }

/* ---------- sons e brilhos ---------- */
let ac;
const soundOn = () => LS.get('my2027-sound', true);
function beep(kind) {
  if (!soundOn()) return;
  try {
    ac ||= new (window.AudioContext || webkitAudioContext)(); if (ac.state === 'suspended') ac.resume();
    const seq = { click: [[880, .04]], open: [[520, .05], [780, .06]], done: [[660, .08], [880, .08], [1320, .14]], goal: [[523, .1], [659, .1], [784, .1], [1047, .25]], del: [[400, .07], [260, .1]], bell: [[1046, .12], [1318, .12], [1046, .18]] }[kind];
    let t = ac.currentTime;
    for (const [f, d] of seq) { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(.06, t); g.gain.exponentialRampToValueAtTime(.001, t + d + .06); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d + .07); t += d; }
  } catch { /* sem áudio */ }
}
function burst(x, y, n = 12) {
  if (calm.matches) return;
  const b = document.createElement('div'); b.className = 'burst'; b.style.cssText = `left:${x}px;top:${y}px`;
  b.innerHTML = Array.from({ length: n }, (_, i) => { const a = i / n * 6.28, r = 50 + Math.random() * 70; return `<svg viewBox="0 0 100 100" style="--x:${Math.cos(a) * r}px;--y:${Math.sin(a) * r}px"><path d="${SHAPES[['star', 'heart', 'spark'][i % 3]]}" fill="${['#ff5fa2', '#ffd84d', '#7cc0ff', '#b79bff'][i % 4]}" /></svg>`; }).join('');
  ($('#dlg').open ? $('#dlg') : document.body).append(b); setTimeout(() => b.remove(), 900);
}
// Chuva de confete ao alcançar uma meta.
function confetti() {
  if (calm.matches) return; const c = document.createElement('canvas'), k = Math.min(2, devicePixelRatio || 1); c.className = 'conf'; c.width = innerWidth * k; c.height = innerHeight * k; document.body.append(c);
  const x = c.getContext('2d'), P = Array.from({ length: 110 }, (_, i) => ({ x: innerWidth * (i % 2 ? .05 : .95), y: innerHeight * .75, vx: (i % 2 ? 1 : -1) * (3 + Math.random() * 11), vy: -9 - Math.random() * 13, r: Math.random() * 6, s: 6 + Math.random() * 8, c: ['#ff5fa2', '#ffd84d', '#7cc0ff', '#b79bff', '#ff8f86'][i % 5] })); let t0 = 0, n = 0;
  const f = t => { const d = t0 ? Math.min(3, (t - t0) / 16.7) : 1; t0 = t; n += d; x.setTransform(k, 0, 0, k, 0, 0); x.clearRect(0, 0, innerWidth, innerHeight); x.globalAlpha = Math.max(0, Math.min(1, (150 - n) / 40)); for (const p of P) { p.vy += .38 * d; p.vx *= .985; p.x += p.vx * d; p.y += p.vy * d; p.r += .12 * d; x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.scale(1, Math.cos(p.r * 1.7)); x.fillStyle = p.c; x.beginPath(); x.roundRect(-p.s / 2, -p.s / 2, p.s, p.s * .7, 2); x.fill(); x.restore(); } n < 150 ? requestAnimationFrame(f) : c.remove(); };
  requestAnimationFrame(f);
}
function toast(msg, act, fn, ms = 4000) {
  const h = $('#toasts'), t = document.createElement('div'); t.className = 'toast';
  const s = document.createElement('span'); s.textContent = msg; t.append(s);
  const end = () => { t.remove(); if (!h.children.length) try { h.hidePopover(); } catch { /* */ } };
  if (act) { const b = document.createElement('button'); b.className = 'btn sm'; b.textContent = act; b.onclick = () => { fn(); end(); }; t.append(b); ms = Math.max(ms, 7000); }
  if (!act) h.querySelectorAll('.toast:not(:has(button))').forEach(x => x.remove());
  h.append(t); while (h.children.length > 2) h.firstChild.remove();
  try { h.hidePopover(); } catch { /* */ } try { h.showPopover(); } catch { /* navegador antigo */ }
  setTimeout(end, ms);
}

/* ---------- peças ---------- */
const panel = (title, body, o = {}) => `<section class="panel ${o.c || ''}" ${o.id ? `id="w-${o.id}"` : ''}>${title ? `<header><h2>${title}</h2>${o.x || ''}${o.go ? `<button class="more" data-act="go" data-to="${o.go}">Ver tudo${icon('right', 16)}</button>` : ''}</header>` : ''}${body}</section>`;
const bar = (p, l = '') => `<div class="pbar" role="progressbar" aria-valuenow="${p}" aria-valuemin="0" aria-valuemax="100" aria-label="${esc(l || 'Progresso')}"><i data-bar="${esc(l)}" style="width:${p}%"></i></div>`;
const btn = (t, act, d = '', c = '') => `<button class="btn ${c}" data-act="${act}" ${d}>${t}</button>`;
const seg = (key, opts, cur) => `<div class="seg" role="group">${opts.map(([v, l]) => `<button data-act="set" data-k="${key}" data-val="${v}" aria-pressed="${v === cur}">${l}</button>`).join('')}</div>`;
const sel = (key, opts, cur, label) => `<label class="pick ${cur && opts[0][0] === '' ? 'on' : ''}"><span>${label}</span><select id="s-${key}" data-ch="set" data-k="${key}">${opts.map(([v, l]) => `<option value="${esc(v)}" ${v === cur ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select></label>`;
const search = (k, ph) => `<label class="find">${icon('find', 20)}<input type="search" id="q-${k}" data-q="${k}" value="${esc(U.q[k])}" placeholder="${ph}" aria-label="${ph}"></label>`;
const empty = (ic, t, p, b = '') => `<div class="empty"><span>${icon(ic, 30)}</span><h3>${t}</h3><p>${p}</p>${b}</div>`;
const quick = (d, ph) => `<form class="quick" data-quick="${d}">${icon('plus', 22)}<input id="qa" type="text" maxlength="200" autocomplete="off" enterkeyhint="done" placeholder="${ph}" aria-label="${ph}"><button class="btn hot">Adicionar</button></form>`;
const heartBtn = (k, x) => `<button class="hrt" data-act="fav" data-kind="${k}" data-id="${x.id}" aria-pressed="${!!x.fav}" aria-label="${x.fav ? 'Tirar dos favoritos' : 'Favoritar'}: ${esc(x.title)}"><svg viewBox="-6 -6 112 108"><path d="${SHAPES.heart}"/></svg></button>`;
const starBtns = (n, d) => `<div class="stars" role="group" aria-label="Nota: ${n || 0} de 5">${[1, 2, 3, 4, 5].map(i => `<button type="button" ${d} data-n="${i}" class="${i <= n ? 'on' : ''}" aria-label="${pl(i, 'estrela', 'estrelas')}" aria-pressed="${i === n}"><svg viewBox="0 0 100 100"><path d="${SHAPES.star}"/></svg></button>`).join('')}</div>`;
const CV = ['#ff8fc0', '#9bd3ff', '#c9b5ff', '#ffd84d', '#ffab9f', '#8fb8ff'];
const coverColor = t => CV[[...(t || '')].reduce((s, l) => s + l.charCodeAt(0), 0) % CV.length];
function cover(x) {
  const src = imgSrc(x.cover);
  return `<div class="cov" style="--c:${coverColor(x.title)}"><svg viewBox="0 0 100 100" aria-hidden="true"><path d="${SHAPES.spark}" fill="#fff" opacity=".4"/></svg><b>${esc(x.title)}</b>${x.author || x.year ? `<small>${esc(x.author || x.year)}</small>` : ''}${src ? `<img src="${esc(src)}" alt="" loading="lazy">` : ''}</div>`;
}
const chip = (c, t) => `<span class="chip" style="--c:${c}">${esc(t)}</span>`;
const prioChip = p => `<span class="prio p${p}">${PRIO[p] || ''}</span>`;
let just = '';
const ck = (on, d, l) => `<button type="button" class="ck" role="checkbox" aria-checked="${!!on}" ${d} aria-label="${esc(l)}"><svg viewBox="0 0 24 24"><path d="M6 12.5l4 4 8-9"/></svg></button>`;
function itemRow(x, o = {}) {
  const late = !x.isDone && x.on < today();
  return `<li class="item ${x.isDone ? 'ok' : ''} ${late ? 'late' : ''} ${just === x.id + x.on ? 'just' : ''}" data-fk="${x.id}${x.on}" style="--c:${CATS[x.cat] || '#ff8f86'}">${ck(x.isDone, `data-act="check" data-kind="${x.k}" data-id="${x.id}" data-on="${x.on}"`, 'Concluir ' + x.title)}<button class="it" data-act="edit" data-kind="${x.k}" data-id="${x.id}" data-on="${x.on}"><b>${esc(x.title)}</b>${x.desc && !o.mini ? `<span class="ds">${nl(x.desc)}</span>` : ''}<span class="mt">${o.date ? `<em>${dayName(x.on)}</em>` : ''}${x.time ? `<em>${x.time}</em>` : ''}${chip(CATS[x.cat] || '#ff8f86', x.cat || 'Outros')}${x.prio == 3 ? prioChip(3) : ''}${x.rep ? `<em>${REP[x.rep].toLowerCase()}</em>` : ''}${x.remind !== '' && x.remind != null ? `<em class="rem">${icon('bell', 14)}lembrete</em>` : ''}</span></button>${late && x.k === 'task' && !x.rep ? btn('Trazer pra hoje', 'totoday', `data-id="${x.id}"`, 'sm') : ''}</li>`;
}
const dayName = d => { const n = diffD(today(), d); return n === 0 ? 'hoje' : n === 1 ? 'amanhã' : n === -1 ? 'ontem' : n > 1 && n < 7 ? WD[wd(d)] : br(d); };
const arrow = (d, act, n, l) => `<button class="ib" data-act="${act}" ${n} aria-label="${l}">${icon(d, 20)}</button>`;
function calendar(ym, cell, act, sel, nav) {
  const n = dim(ym), off = wd(ym + '-01'), t = today(); let h = '';
  for (let i = 0; i < off; i++) h += '<i></i>';
  for (let i = 1; i <= n; i++) { const d = ym + '-' + p2(i), c = cell(d); h += `<button data-act="${act}" data-d="${d}" class="${d === t ? 'now' : ''} ${d === sel ? 'sel' : ''} ${c.c || ''}" aria-label="${i} de ${monthName(ym)}${c.l ? ', ' + c.l : ''}"><b>${i}</b>${c.h || ''}</button>`; }
  return `<div class="calh">${arrow('left', 'mon', `data-k="${nav}" data-n="-1"`, 'Mês anterior')}<h3>${monthLabel(ym)}</h3>${arrow('right', 'mon', `data-k="${nav}" data-n="1"`, 'Próximo mês')}</div><div class="cal"><span>dom</span><span>seg</span><span>ter</span><span>qua</span><span>qui</span><span>sex</span><span>sáb</span>${h}</div>`;
}
const head = (t, sub, acts = '') => `<header class="head"><div><h1>${t}</h1><p>${sub}</p></div><div class="row">${acts}</div></header>`;
const moodRow = d => { const c = S.day.get(d)?.mood; return `<div class="moods" role="group" aria-label="Humor">${MOODS.map(m => `<button data-act="mood" data-d="${d}" data-m="${m[0]}" aria-pressed="${c === m[0]}">${face(m[0], 42)}<span>${m[1]}</span></button>`).join('')}</div>`; };
const memCard = m => `<button class="mem" data-fk="${m.id}" data-act="edit" data-kind="mem" data-id="${m.id}">${imgSrc(m.cover) ? `<img src="${esc(imgSrc(m.cover))}" alt="">` : ''}<span><small>${br(m.date)}${m.star ? ' · especial' : ''}</small><b>${esc(m.title)}</b>${m.text ? `<em>${nl(m.text)}</em>` : ''}</span></button>`;
const dotsOf = d => { const i = dayItems(d); return { h: `<span class="dots">${i.slice(0, 3).map(x => `<u style="background:${CATS[x.cat] || '#ff5d5d'}"></u>`).join('')}</span>`, l: i.length ? pl(i.length, 'item', 'itens') : '' }; };

/* ---------- telas ---------- */
const V = {};
V.home = () => {
  const t = today(), h = new Date().getHours(), name = cfg('name'), its = dayItems(t), done = its.filter(x => x.isDone).length;
  const hi = h < 5 ? 'Boa madrugada' : h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite';
  const late = [...all('task').filter(x => !x.rep && !x.done && x.date < t).map(x => ({ ...x, k: 'task', on: x.date })), ...all('imp').filter(x => !x.done && x.date < t).map(x => ({ ...x, k: 'imp', on: x.date, cat: x.type }))].sort((a, b) => a.on.localeCompare(b.on));
  const next = []; for (let i = 1; i <= 14 && next.length < 5; i++) next.push(...dayItems(addD(t, i)).filter(x => !x.isDone && !(x.rep && i > 1)));
  const mv = all('movie'), bk = all('book'), gm = new Set(all('gym').filter(g => inM(g.date, t.slice(0, 7))).map(g => g.date)), goals = all('goal'), gd = goals.filter(g => g.status === 'feita').length;
  const reading = bk.filter(b => b.status === 'lendo').sort((a, b) => (b.start || '').localeCompare(a.start || ''))[0], watching = mv.filter(m => m.status === 'assistindo').sort((a, b) => (b.date || '').localeCompare(a.date || ''))[0], song = cfg('song') || {};
  const cur = (k, ic, label, x, sub, pre) => `<button class="cur" data-act="${x ? 'edit' : 'new'}" data-kind="${k}" ${x ? `data-id="${x.id}"` : `data-pre='${pre}'`}>${x ? cover(x) : `<span class="tile">${icon(ic, 24)}</span>`}<span><small>${label}</small><b>${x ? esc(x.title) : 'Adicionar'}</b>${sub ? `<em>${esc(sub)}</em>` : ''}</span></button>`;
  const log = [mv.filter(m => m.date === t && m.status !== 'quero').map(m => ['movies', m.title]), bk.filter(b => b.end === t).map(b => ['books', b.title]), all('gym').filter(g => g.date === t).map(g => ['gym', (g.groups || []).join(', ') || 'Treino']), all('mem').filter(m => m.date === t).map(m => ['mem', m.title])].flat();
  const left = Math.max(0, diffD(t, '2027-12-31')), m0 = t < '2027' ? -1 : t > '2027-12-31' ? 12 : +t.slice(5, 7) - 1;
  return `<section class="hero"><div><p class="hi">${hi}${name ? ', ' + esc(name) : ''}</p><p class="date">${WD[wd(t)]}, ${+t.slice(8)} de ${monthName(t)} <span id="ck"></span></p><blockquote><p>${esc(U.lyric[0])}</p><footer>Taylor Swift, “${esc(U.lyric[1])}” <button data-act="quote">${icon('redo', 18)}Outro verso</button></footer></blockquote></div>${disc()}</section>
${quick(t, 'O que você precisa fazer? Ex.: Dentista amanhã às 14h')}
<div class="grid"><div class="col">${panel('Hoje', its.length ? `<div class="prog"><b>${done} de ${its.length} ${its.length === 1 ? 'concluída' : 'concluídas'}</b><span>${Math.round(done / its.length * 100)}%</span></div>${bar(Math.round(done / its.length * 100), 'Dia concluído')}<ul class="items">${its.slice(0, 8).map(x => itemRow(x, { mini: 1 })).join('')}</ul>` : '<p class="soft">Nada marcado para hoje. Escreva na barra acima e aperte Adicionar.</p>', { id: 'hoje', go: 'planner' })}
${late.length ? panel(`Atrasadas <mark>${late.length}</mark>`, `<ul class="items">${late.slice(0, 5).map(x => itemRow(x, { date: 1, mini: 1 })).join('')}</ul>`, { id: 'atras', c: 'warn' }) : ''}
${panel('Próximos dias', next.length ? `<ul class="items">${next.slice(0, 5).map(x => itemRow(x, { date: 1, mini: 1 })).join('')}</ul>` : '<p class="soft">Nada marcado nas próximas duas semanas.</p>', { id: 'prox', go: 'important' })}
${log.length ? panel('Já rolou hoje', `<ul class="log">${log.map(([i, x]) => `<li>${icon(i, 20)}<span>${esc(x)}</span></li>`).join('')}</ul>`) : ''}</div>
<div class="col">${panel('No momento', `<div class="curs">${cur('book', 'books', 'Lendo', reading, reading?.author, '{"status":"lendo"}')}${cur('movie', 'movies', 'Assistindo', watching, watching?.at, '{"status":"assistindo"}')}<button class="cur" data-act="song"><span class="tile">${icon('music', 24)}</span><span><small>Ouvindo</small><b>${esc(song.title || 'Adicionar')}</b>${song.artist ? `<em>${esc(song.artist)}</em>` : ''}</span></button></div>`, { id: 'cur' })}
${panel('Humor de hoje', moodRow(t))}
${panel('Metas do ano', goals.length ? `<div class="prog"><b>${gd} de ${goals.length} ${goals.length === 1 ? 'alcançada' : 'alcançadas'}</b><span>${Math.round(gd / goals.length * 100)}%</span></div>${bar(Math.round(gd / goals.length * 100), 'Metas alcançadas')}<ul class="gl">${goals.filter(g => g.status !== 'feita').sort((a, b) => b.prio - a.prio).slice(0, 3).map(g => `<li><button data-act="edit" data-kind="goal" data-id="${g.id}"><span>${esc(g.title)}</span><b>${goalPct(g)}%</b></button>${bar(goalPct(g), g.title)}</li>`).join('')}</ul>` : `<p class="soft">O que 2027 vai ter de seu?</p>${btn('Criar meta', 'new', 'data-kind="goal"')}`, { id: 'metas', go: 'goals' })}</div>
<div class="col">${panel('', calendar(U.cal, dotsOf, 'day', '', 'cal'), { id: 'cal' })}
${panel('Seu ano em números', `<div class="nums"><button data-act="go" data-to="movies"><b>${mv.length}</b><span>${mv.length === 1 ? 'filme ou série' : 'filmes e séries'}</span></button><button data-act="go" data-to="books"><b>${bk.length}</b><span>${bk.length === 1 ? 'livro' : 'livros'}</span></button><button data-act="go" data-to="gym"><b>${gm.size}</b><span>${gm.size === 1 ? 'dia de treino' : 'dias de treino'} em ${monthName(t)}</span></button></div>`, { id: 'nums' })}
${panel('', `<div class="count"><b id="hn">${left}</b><span>${left === 1 ? 'dia' : 'dias'} para o fim de 2027${m0 < 0 ? `<br>O ano começa em ${pl(diffD(t, '2027-01-01'), 'dia', 'dias')}.` : ''}</span></div><div class="yr" aria-hidden="true">${MONTHS.map((m, i) => `<i class="${i < m0 ? 'on' : i === m0 ? 'now' : ''}">${m[0]}</i>`).join('')}</div>`, { id: 'ano', c: 'tint' })}</div></div>`;
};

V.planner = () => {
  const d = U.day, w0 = addD(d, -wd(d));
  const strip = U.pv === 'dia' ? `<div class="strip">${Array.from({ length: 7 }, (_, i) => { const x = addD(w0, i), l = dayItems(x), n = l.filter(z => z.isDone).length; return `<button data-act="pickday" data-d="${x}" aria-pressed="${x === d}" class="${x === today() ? 'now' : ''}" aria-label="${WD[i]}, ${br(x)}, ${pl(l.length, 'item', 'itens')}"><span>${WD[i].slice(0, 3)}</span><b>${+x.slice(8)}</b><i style="--p:${l.length ? n / l.length * 100 : 0}%" class="${l.length ? '' : 'no'}"></i></button>`; }).join('')}</div>` : '';
  return head('Agenda', U.pv === 'mes' ? monthLabel(d) : U.pv === 'semana' ? monthLabel(d) : `${WD[wd(d)]}, ${+d.slice(8)} de ${monthLabel(d)}`, seg('pv', [['dia', 'Dia'], ['semana', 'Semana'], ['mes', 'Mês']], U.pv) + btn(icon('plus', 20) + 'Nova tarefa', 'new', `data-kind="task" data-pre='{"date":"${d}"}'`, 'hot'))
    + (U.pv !== 'mes' ? `<div class="daynav">${arrow('left', 'step', 'data-n="-7"', 'Semana anterior')}${strip || `<h2>${br(w0)} a ${br(addD(w0, 6))}</h2>`}${arrow('right', 'step', 'data-n="7"', 'Próxima semana')}</div>` : '')
    + (U.pv === 'dia' ? quick(d, `Adicionar em ${dayName(d)}. Ex.: Estudar às 19h`) : '')
    + `<div class="tools">${search('planner', 'Buscar tarefas')}${sel('cat', [['', 'Todas'], ...Object.keys(CATS).map(c => [c, c])], U.cat, 'Categoria')}${U.pv !== 'mes' ? `<label class="pick"><span>Ir para</span><input type="date" id="goday" data-ch="goday" value="${d}"></label>` : ''}${d !== today() ? btn('Voltar para hoje', 'now') : ''}</div><div id="list"></div>`;
};
V.planner.list = () => {
  const q = U.q.planner, d = U.day, f = l => l.filter(x => !U.cat || x.cat === U.cat);
  if (q) {
    const r = f([...all('task').map(t => ({ ...t, k: 'task', on: t.date, isDone: isDone(t, t.date) })), ...all('imp').map(t => ({ ...t, k: 'imp', on: t.date, isDone: !!t.done, cat: t.type }))]).filter(t => hit(q, t.title, t.desc, t.cat)).sort((a, b) => b.on.localeCompare(a.on));
    return panel(pl(r.length, 'resultado', 'resultados'), r.length ? `<ul class="items">${r.map(x => itemRow(x, { date: 1 })).join('')}</ul>` : '<p class="soft">Nenhuma tarefa com essas palavras.</p>');
  }
  if (U.pv === 'dia') {
    const its = f(dayItems(d)), dn = its.filter(x => x.isDone).length, mem = all('mem').filter(m => m.date === d);
    return `<div class="two"><div>${panel('Tarefas', its.length ? `<div class="prog"><b>${dn} de ${its.length} ${its.length === 1 ? 'concluída' : 'concluídas'}</b><span>${Math.round(dn / its.length * 100)}%</span></div>${bar(Math.round(dn / its.length * 100), 'Dia concluído')}<ul class="items">${its.map(x => itemRow(x)).join('')}</ul>` : empty('planner', U.cat ? 'Nada nessa categoria' : 'Dia livre', U.cat ? 'Troque o filtro ou crie uma tarefa.' : 'Escreva na barra acima o que não pode faltar neste dia.'))}</div>
<div>${panel('Como foi o dia?', moodRow(d))}${panel('Diário', (mem.length ? `<div class="mems">${mem.map(memCard).join('')}</div>` : '<p class="soft">Aconteceu algo bom, estranho ou engraçado? Guarde aqui antes que passe.</p>') + btn(icon('plus', 18) + 'Guardar memória', 'new', `data-kind="mem" data-pre='{"date":"${d}"}'`))}</div></div>`;
  }
  if (U.pv === 'semana') {
    const w0 = addD(d, -wd(d));
    return `<div class="week">${Array.from({ length: 7 }, (_, i) => { const x = addD(w0, i), its = f(dayItems(x)), dn = its.filter(z => z.isDone).length; return `<section class="${x === today() ? 'now' : ''}"><header><button data-act="day" data-d="${x}"><span>${WD[i].slice(0, 3)}</span><b>${+x.slice(8)}</b></button>${its.length ? `<small>${dn}/${its.length}</small>` : ''}<button class="ib" data-act="new" data-kind="task" data-pre='{"date":"${x}"}' aria-label="Nova tarefa em ${br(x)}">${icon('plus', 18)}</button></header><ul>${its.map(z => `<li data-fk="${z.id}${z.on}" class="${z.isDone ? 'ok' : ''} ${just === z.id + z.on ? 'just' : ''}" style="--c:${CATS[z.cat] || '#ff8f86'}">${ck(z.isDone, `data-act="check" data-kind="${z.k}" data-id="${z.id}" data-on="${z.on}"`, 'Concluir ' + z.title)}<button class="it" data-act="edit" data-kind="${z.k}" data-id="${z.id}" data-on="${z.on}">${z.time ? `<em>${z.time}</em> ` : ''}${esc(z.title)}</button></li>`).join('')}</ul></section>`; }).join('')}</div>`;
  }
  return panel('', `<div class="bigcal">${calendar(U.day.slice(0, 7), x => { const its = f(dayItems(x)); return { l: its.length ? pl(its.length, 'item', 'itens') : '', h: its.slice(0, 3).map(z => `<span class="ev ${z.isDone ? 'ok' : ''}" style="--c:${CATS[z.cat] || '#ff8f86'}">${esc(z.title)}</span>`).join('') + (its.length > 3 ? `<small>+${its.length - 3}</small>` : '') }; }, 'day', '', 'pday')}</div>`);
};

V.goals = () => {
  const g = all('goal'), dn = g.filter(x => x.status === 'feita').length, p = g.length ? Math.round(dn / g.length * 100) : 0;
  return head('Metas', g.length ? `${dn} de ${g.length} ${g.length === 1 ? 'alcançada' : 'alcançadas'}` : 'Do ano, do mês e da semana', btn(icon('plus', 20) + 'Nova meta', 'new', 'data-kind="goal"', 'hot'))
    + (g.length ? `<section class="score"><b class="huge">${p}%</b><div class="scopes">${Object.entries(SCOPE).map(([k, l]) => { const a = g.filter(x => x.scope === k), z = a.filter(x => x.status === 'feita').length; return `<div><span>${l}<b>${z}/${a.length}</b></span>${bar(a.length ? Math.round(z / a.length * 100) : 0, l)}</div>`; }).join('')}</div></section>` : '')
    + `<div class="tools">${seg('scope', [['', 'Todas'], ['ano', 'Anuais'], ['mes', 'Mensais'], ['semana', 'Semanais']], U.scope)}${search('goals', 'Buscar metas')}${sel('gst', [['', 'Todas'], ...Object.entries(GST)], U.gst, 'Situação')}${sel('gsort', [['prazo', 'Prazo'], ['prio', 'Prioridade'], ['prog', 'Progresso']], U.gsort, 'Ordem')}</div><div id="list"></div>`;
};
V.goals.list = () => {
  const r = all('goal').filter(g => (!U.scope || g.scope === U.scope) && (!U.gst || g.status === U.gst) && hit(U.q.goals, g.title, g.desc, g.cat, ...(g.steps || []).map(s => s.t)))
    .sort((a, b) => (a.status === 'feita') - (b.status === 'feita') || (U.gsort === 'prio' ? b.prio - a.prio : U.gsort === 'prog' ? goalPct(b) - goalPct(a) : (a.due || '9').localeCompare(b.due || '9')));
  if (!r.length) return S.goal.size ? empty('find', 'Nada por aqui', 'Nenhuma meta combina com esses filtros.', btn('Limpar filtros', 'clear', 'data-s="goals"')) : empty('goals', 'Comece por uma meta só', 'Pode ser ler mais, juntar dinheiro ou aprender a cozinhar. Divida em etapas e veja a barra encher.', btn('Criar a primeira meta', 'new', 'data-kind="goal"', 'hot'));
  return `<div class="cards">${r.map(g => { const p = goalPct(g), late = g.due && g.due < today() && g.status !== 'feita'; return `<article class="card goal ${g.status === 'feita' ? 'ok' : ''}" data-fk="${g.id}"><header><span class="tag">${SCOPE[g.scope]}</span>${g.prio == 3 ? prioChip(3) : ''}<button class="ib" data-act="edit" data-kind="goal" data-id="${g.id}" aria-label="Editar ${esc(g.title)}">${icon('edit', 19)}</button></header><h3>${esc(g.title)}</h3>${g.desc ? `<p>${nl(g.desc)}</p>` : ''}<p class="mt">${chip('#c9b5ff', g.cat)}<em>${GST[g.status]}</em>${g.due ? `<em class="${late ? 'bad' : ''}">${late ? 'venceu em' : 'até'} ${br(g.due)}</em>` : ''}</p><div class="pl">${bar(p, g.title)}<b>${p}%</b></div>${g.steps?.length ? `<ul class="steps">${g.steps.map((s, i) => `<li class="${s.d ? 'ok' : ''} ${just === g.id + i ? 'just' : ''}">${ck(s.d, `data-act="stepck" data-id="${g.id}" data-i="${i}"`, s.t)}<span>${esc(s.t)}</span></li>`).join('')}</ul>` : g.status !== 'feita' ? `<input type="range" id="r-${g.id}" min="0" max="100" step="5" value="${p}" data-ch="prog" data-id="${g.id}" aria-label="Progresso de ${esc(g.title)}">` : ''}${g.status !== 'feita' ? btn('Alcancei!', 'goaldone', `data-id="${g.id}"`, 'sm') : `<p class="won">${icon('recap', 18)}Alcançada em ${br(g.doneAt)}</p>`}</article>`; }).join('')}</div>`;
};

const genres = (k, cur) => { const g = [...new Set(all(k).map(x => x.genre?.trim()).filter(Boolean))].sort((a, b) => a.localeCompare(b)); return [['', 'Todos'], ...g.map(x => [x, x]), ...(cur && !g.includes(cur) ? [[cur, cur]] : [])]; };
const SORTS = [['novo', 'Recentes'], ['velho', 'Antigos'], ['nota', 'Melhor nota'], ['az', 'A a Z']];
const sorter = (s, f) => (a, b) => s === 'nota' ? (b.stars || 0) - (a.stars || 0) || !!b.fav - !!a.fav : s === 'az' ? a.title.localeCompare(b.title) : s === 'velho' ? (f(a) || '9').localeCompare(f(b) || '9') : (f(b) || '').localeCompare(f(a) || '');
V.movies = () => {
  const m = all('movie'), y = m.filter(x => x.status === 'fim' && x.date?.startsWith(YEAR)), st = m.filter(x => x.stars);
  return head('Filmes e séries', m.length ? `${pl(y.filter(x => x.type === 'filme').length, 'filme', 'filmes')} e ${pl(y.filter(x => x.type === 'serie').length, 'série', 'séries')} em 2027${st.length ? `, nota média ${one(st.reduce((s, x) => s + x.stars, 0) / st.length)}` : ''}` : 'Tudo o que você assistiu, com nota e resenha', btn(icon('plus', 20) + 'Registrar', 'new', 'data-kind="movie"', 'hot'))
    + `<div class="tools">${seg('mf', [['todos', 'Todos'], ['fav', 'Favoritos'], ['filme', 'Filmes assistidos'], ['serie', 'Séries assistidas'], ['assistindo', 'Assistindo'], ['quero', 'Quero assistir']], U.mf)}${search('movies', 'Buscar filmes e séries')}${sel('mg', genres('movie', U.mg), U.mg, 'Gênero')}${sel('ms', SORTS, U.ms, 'Ordem')}</div><div id="list"></div>`;
};
const mediaCard = (k, x, sub) => `<article class="media" data-fk="${x.id}"><button class="open" data-act="view" data-kind="${k}" data-id="${x.id}" aria-label="Abrir ${esc(x.title)}">${cover(x)}</button>${heartBtn(k, x)}${x.status !== 'fim' ? `<span class="tag st-${x.status}">${(k === 'book' ? BST : MST)[x.status]}</span>` : ''}<h3>${esc(x.title)}</h3><p>${esc(sub)}</p>${starBtns(x.stars || 0, `data-act="rate" data-kind="${k}" data-id="${x.id}"`)}</article>`;
V.movies.list = () => {
  const f = U.mf, r = all('movie').filter(m => (f === 'todos' || (f === 'fav' && m.fav) || ((f === 'filme' || f === 'serie') && m.type === f && m.status === 'fim') || m.status === f) && (!U.mg || m.genre?.trim() === U.mg) && hit(U.q.movies, m.title, m.genre, m.year, m.review, m.notes)).sort(sorter(U.ms, x => x.date));
  if (!r.length) return S.movie.size ? empty('find', 'Nada por aqui', 'Nenhum título combina com esses filtros.', btn('Limpar filtros', 'clear', 'data-s="movies"')) : empty('movies', 'Qual foi o último filme que você viu?', 'Registre com nota, favorito e resenha. Ele entra sozinho na retrospectiva do mês.', btn('Registrar o primeiro título', 'new', 'data-kind="movie"', 'hot'));
  return `<div class="gallery">${r.map(m => mediaCard('movie', m, [m.type === 'serie' ? 'Série' : 'Filme', m.year, m.genre, br(m.date), m.at].filter(Boolean).join(' · '))).join('')}</div>`;
};
V.books = () => {
  const b = all('book'), y = b.filter(x => x.status === 'fim' && x.end?.startsWith(YEAR)), g = +cfg('bookGoal') || 0, pg = y.reduce((s, x) => s + (+x.pages || 0), 0);
  return head('Livros', 'Sua estante e seu diário de leitura', btn(icon('plus', 20) + 'Adicionar livro', 'new', 'data-kind="book"', 'hot'))
    + `<section class="score"><b class="huge">${y.length}${g ? `<small>/${g}</small>` : ''}</b><div class="scopes"><div><span>${y.length === 1 ? 'livro lido' : 'livros lidos'} em 2027${pg ? `, ${pg.toLocaleString('pt-BR')} páginas` : ''}</span>${g ? bar(Math.min(100, Math.round(y.length / g * 100)), 'Meta de leitura') + `<span>${y.length >= g ? 'Meta de leitura batida!' : `Faltam ${g - y.length} para a meta do ano`}</span>` : ''}</div></div>${btn(g ? 'Mudar meta' : 'Definir meta anual', 'bookgoal', '', 'sm')}</section>`
    + `<div class="tools">${seg('bmode', [['estante', 'Estante'], ['cards', 'Grade']], U.bmode)}${seg('bf', [['todos', 'Todos'], ['fav', 'Favoritos'], ['quero', 'Quero ler'], ['lendo', 'Lendo'], ['fim', 'Concluídos']], U.bf)}${search('books', 'Buscar livros e autores')}${sel('bg', genres('book', U.bg), U.bg, 'Gênero')}${sel('bs', SORTS, U.bs, 'Ordem')}</div><div id="list"></div>`;
};
V.books.list = () => {
  const f = U.bf, r = all('book').filter(b => (f === 'todos' || (f === 'fav' && b.fav) || b.status === f) && (!U.bg || b.genre?.trim() === U.bg) && hit(U.q.books, b.title, b.author, b.genre, b.review, b.notes)).sort(sorter(U.bs, x => x.end || x.start));
  if (!r.length) return S.book.size ? empty('find', 'Nada por aqui', 'Nenhum livro combina com esses filtros.', btn('Limpar filtros', 'clear', 'data-s="books"')) : empty('books', 'O que você está lendo?', 'Coloque aqui o livro da cabeceira e acompanhe sua meta do ano.', btn('Adicionar o primeiro livro', 'new', 'data-kind="book"', 'hot'));
  if (U.bmode === 'cards') return `<div class="gallery">${r.map(b => mediaCard('book', b, [b.author, b.genre, b.pages ? b.pages + ' p.' : '', br(b.end || b.start)].filter(Boolean).join(' · '))).join('')}</div>`;
  return `<div class="shelf">${r.map(b => `<button data-fk="${b.id}" data-act="view" data-kind="book" data-id="${b.id}" aria-label="${esc(b.title)}, ${BST[b.status]}">${cover(b)}${b.status !== 'fim' ? `<span class="tag st-${b.status}">${BST[b.status]}</span>` : ''}</button>`).join('')}</div>`;
};

V.gym = () => {
  const g = all('gym'), ym = U.gcal, days = new Set(g.filter(x => inM(x.date, ym)).map(x => x.date)), goal = +cfg('gymGoal') || 0, w0 = addD(today(), -wd(today())), wk = new Set(g.filter(x => x.date >= w0 && x.date <= addD(w0, 6)).map(x => x.date)).size;
  const per = MONTHS.map((n, i) => ({ n: n.slice(0, 3), c: new Set(g.filter(x => inM(x.date, YEAR + '-' + p2(i + 1))).map(x => x.date)).size })), mx = Math.max(1, ...per.map(x => x.c)), yr = per.reduce((s, x) => s + x.c, 0);
  const exs = {}; for (const x of g) for (const e of x.ex || []) if (e.n && +e.kg > 0) { const k = norm(e.n.trim()); const o = exs[k] ||= { n: e.n.trim(), d: {} }; o.d[x.date] = Math.max(o.d[x.date] || 0, +e.kg); }
  const el = Object.entries(exs).sort((a, b) => a[1].n.localeCompare(b[1].n)), cur = exs[U.ex] ? U.ex : [...el].sort((a, b) => Object.keys(b[1].d).length - Object.keys(a[1].d).length)[0]?.[0];
  let evo = '<p class="soft">Preencha a carga dos exercícios e a evolução aparece aqui.</p>';
  if (cur) { const p = Object.entries(exs[cur].d).sort().slice(-10), top = Math.max(...p.map(x => x[1])), df = p.at(-1)[1] - p[0][1]; evo = sel('ex', el.map(([k, v]) => [k, v.n]), cur, 'Exercício') + `<div class="evo">${p.map(([d, v]) => `<div><b>${String(v).replace('.', ',')}</b><i style="height:${v / top * 110}px"></i><span>${br(d)}</span></div>`).join('')}</div><p class="soft">${p.length > 1 ? `${df > 0 ? '+' : ''}${String(+df.toFixed(2)).replace('.', ',')} kg entre ${br(p[0][0])} e ${br(p.at(-1)[0])}` : 'Maior carga do dia, em kg. Registre outro treino para comparar.'}</p>`; }
  return head('Treinos', `${pl(days.size, 'dia treinado', 'dias treinados')} em ${monthName(ym)}${goal ? `, ${wk} de ${goal} nesta semana` : ''}`, btn(goal ? 'Mudar meta semanal' : 'Definir meta semanal', 'gymgoal') + btn(icon('plus', 20) + 'Registrar treino', 'new', 'data-kind="gym"', 'hot'))
    + `<div class="three">${panel('', calendar(ym, d => ({ c: days.has(d) ? 'gymd' : '', l: days.has(d) ? 'treinou' : '' }), 'gymday', '', 'gcal'))}${panel('Frequência em 2027', `<div class="year">${per.map(x => `<div><b>${x.c || ''}</b><i style="height:${x.c / mx * 110}px"></i><span>${x.n}</span></div>`).join('')}</div><p class="soft">${pl(yr, 'dia', 'dias')} no ano</p>${goal ? `<div class="prog"><b>Esta semana</b><span>${wk} de ${goal}</span></div>${bar(Math.min(100, Math.round(wk / goal * 100)), 'Meta semanal')}` : ''}`)}${panel('Evolução de carga', evo)}</div>
<div class="tools"><h2>Histórico</h2>${search('gym', 'Buscar treinos')}${sel('gg', [['', 'Todos'], ...GROUPS.map(x => [x, x])], U.gg, 'Grupo')}</div><div id="list"></div>`;
};
V.gym.list = () => {
  const r = all('gym').filter(g => (!U.gg || g.groups?.includes(U.gg)) && hit(U.q.gym, ...(g.groups || []), ...(g.ex || []).map(e => e.n), g.notes)).sort((a, b) => b.date.localeCompare(a.date));
  if (!r.length) return S.gym.size ? empty('find', 'Nada por aqui', 'Nenhum treino combina com essa busca.', btn('Limpar filtros', 'clear', 'data-s="gym"')) : empty('gym', 'Anote o treino de hoje', 'Depois é só tocar em Repetir treino e ajustar a carga.', btn('Registrar o primeiro treino', 'new', 'data-kind="gym"', 'hot'));
  return `<div class="cards">${r.map(g => `<article class="card" data-fk="${g.id}"><header><span class="tag">${WD[wd(g.date)].slice(0, 3)} ${br(g.date)}</span>${g.dur ? `<em>${g.dur} min</em>` : ''}<button class="ib" data-act="edit" data-kind="gym" data-id="${g.id}" aria-label="Editar treino de ${br(g.date)}">${icon('edit', 19)}</button></header><h3>${esc((g.groups || []).join(' + ') || 'Treino')}</h3>${g.ex?.length ? `<ul class="exs">${g.ex.map(e => `<li><b>${esc(e.n)}</b><span>${[e.s && e.r ? `${e.s}×${e.r}` : e.s ? e.s + ' séries' : e.r ? e.r + ' repetições' : '', e.kg ? String(e.kg).replace('.', ',') + ' kg' : ''].filter(Boolean).map(esc).join(' · ')}</span></li>`).join('')}</ul>` : ''}${g.notes ? `<p>${nl(g.notes)}</p>` : ''}${btn(icon('redo', 17) + 'Repetir treino', 'again', `data-id="${g.id}"`, 'sm')}</article>`).join('')}</div>`;
};

V.important = () => {
  const o = all('imp').filter(x => !x.done), t = today(), l = o.filter(x => x.date < t).length, s = o.filter(x => x.date >= t && x.date <= addD(t, 7)).length;
  return head('Importante', o.length ? `${l ? pl(l, 'atrasada', 'atrasadas') + ', ' : ''}${pl(s, 'vence', 'vencem')} nos próximos 7 dias` : 'Provas, boletos, inscrições e reuniões', btn(icon('plus', 20) + 'Novo prazo', 'new', 'data-kind="imp"', 'hot'))
    + `<div class="tools">${seg('imf', [['abertas', 'Em aberto'], ['feitas', 'Resolvidas'], ['todas', 'Todas']], U.imf)}${search('important', 'Buscar prazos')}${sel('imt', [['', 'Todos'], ...ITYPES.map(x => [x, x])], U.imt || '', 'Tipo')}</div><div id="list"></div>`;
};
V.important.list = () => {
  const t = today(), r = all('imp').filter(x => (U.imf === 'todas' || !!x.done === (U.imf === 'feitas')) && (!U.imt || x.type === U.imt) && hit(U.q.important, x.title, x.desc, x.type)).sort((a, b) => a.date.localeCompare(b.date) || b.prio - a.prio);
  if (!r.length) return S.imp.size ? empty('important', 'Tudo em dia', 'Nenhum prazo aparece com esses filtros.', btn('Limpar filtros', 'clear', 'data-s="important"')) : empty('important', 'Nenhum prazo por perto', 'Anote o que não pode ser esquecido e receba o aviso antes da hora.', btn('Anotar o primeiro prazo', 'new', 'data-kind="imp"', 'hot'));
  const G = [['Atrasadas', 'late', x => !x.done && x.date < t], ['Hoje e amanhã', 'soon', x => !x.done && x.date >= t && x.date <= addD(t, 1)], ['Próximos 7 dias', 'near', x => !x.done && x.date > addD(t, 1) && x.date <= addD(t, 7)], ['Mais pra frente', 'far', x => !x.done && x.date > addD(t, 7)], ['Resolvidas', 'done', x => x.done]];
  return G.map(([l, c, f]) => { const a = r.filter(f); return a.length ? `<section class="dl ${c}"><h2>${l} <mark>${a.length}</mark></h2><ul>${a.map(x => { const n = diffD(t, x.date); return `<li data-fk="${x.id}${x.date}" class="${x.done ? 'ok' : ''} ${just === x.id + x.date ? 'just' : ''}">${ck(x.done, `data-act="check" data-kind="imp" data-id="${x.id}" data-on="${x.date}"`, 'Resolver ' + x.title)}<button class="it" data-act="edit" data-kind="imp" data-id="${x.id}"><b>${esc(x.title)}</b>${x.desc ? `<span class="ds">${nl(x.desc)}</span>` : ''}<span class="mt"><em>${br(x.date)}${x.time ? ' às ' + x.time : ''}</em>${chip('#ffb0a8', x.type)}${prioChip(x.prio)}</span></button><strong>${x.done ? 'Resolvida' : n < 0 ? `Atrasada há ${pl(-n, 'dia', 'dias')}` : n === 0 ? 'Vence hoje' : n === 1 ? 'Vence amanhã' : `Faltam ${n} dias`}</strong></li>`; }).join('')}</ul></section>` : ''; }).join('');
};

const recMonths = () => ['2026-12', ...MONTHS.map((_, i) => YEAR + '-' + p2(i + 1))];
const recNow = () => { const m = recMonths(), c = today().slice(0, 7), last = addM(c, -1); if (U.rec) return U.rec; return !recapData(c).empty || !m.includes(last) ? (m.includes(c) ? c : m.at(-1)) : last; };
const S5 = n => `<span class="s5" role="img" aria-label="${n} de 5 estrelas">${'★'.repeat(n)}<i>${'★'.repeat(5 - n)}</i></span>`;
V.recap = () => {
  const ym = recNow(), r = recapData(ym), t = today(), open = ym === t.slice(0, 7) && +t.slice(8) < dim(ym);
  const h = head('Retrospectiva', monthLabel(ym) + (open ? ', mês em andamento' : ''), r.empty ? '' : seg('rtab', [['resumo', 'Resumo'], ['criar', 'Criar imagem']], U.rtab)) + `<div class="seg mons" role="group" aria-label="Mês">${recMonths().map(m => `<button data-act="set" data-k="rec" data-val="${m}" aria-pressed="${m === ym}">${monthName(m).slice(0, 3)}${m[3] === '6' ? ' 26' : ''}</button>`).join('')}</div>`;
  if (r.empty) return h + empty('recap', `Ainda não há registros em ${monthName(ym)}`, 'A retrospectiva usa só o que você registra: tarefas, metas, filmes, livros, treinos e memórias.', btn('Guardar uma memória', 'new', 'data-kind="mem"', 'hot'));
  if (U.rtab === 'criar') return h + studioView(ym, r);
  const n = (v, l, c) => `<div style="--c:${c}"><b>${v}</b><span>${l}</span></div>`, mx = Math.max(1, ...r.weeks.map(w => w.total)), none = s => `<p class="soft">${s}</p>`, miss = (t, k, b) => `<div class="miss">${none(t)}${btn(icon('plus', 18) + b, 'new', `data-kind="${k}"`, 'sm')}</div>`;
  const rows = (k, l, no) => l.length ? `<ul class="rl">${l.map(x => `<li><button data-act="view" data-kind="${k}" data-id="${x.id}">${cover(x)}<span><b>${esc(x.title)}${x.fav ? ` <svg class="fv" viewBox="-6 -6 112 108" role="img" aria-label="Favorito"><path d="${SHAPES.heart}"/></svg>` : ''}</b><em>${[x.author, x.genre, x.pages ? x.pages + ' páginas' : '', x.status !== 'fim' && k === 'movie' ? MST[x.status] : '', x.at, k === 'book' && x.status !== 'fim' ? 'desde ' + br(x.start) : br(k === 'book' ? x.end : x.date).slice(0, 5)].filter(Boolean).map(esc).join(' · ')}</em>${x.stars ? S5(x.stars) : ''}${x.review?.trim() ? `<q>${esc(x.review.trim())}</q>` : ''}</span></button></li>`).join('')}</ul>` : none(no);
  return h + `<section class="mnums">${n(r.films.length, r.films.length === 1 ? 'filme' : 'filmes', '#c9b5ff')}${n(r.series.length, r.series.length === 1 ? 'série' : 'séries', '#ffb0d3')}${n(r.books.length, r.books.length === 1 ? 'livro' : 'livros', '#9bd3ff')}${n(r.gymDays.size, r.gymDays.size === 1 ? 'dia de treino' : 'dias de treino', '#ffd84d')}${n(r.goals.length, r.goals.length === 1 ? 'meta alcançada' : 'metas alcançadas', '#ffab9f')}${n(r.pct === null ? '0' : r.pct + '%', 'do planejado feito', '#ff8fc0')}</section>
<section class="call"><div><h2>Leve seu mês para as redes</h2><p>Escolha o que mostrar e salve no tamanho de story ou de post.</p></div>${btn('Criar imagem' + icon('next', 20), 'set', 'data-k="rtab" data-val="criar"', 'ink')}</section>
<h2 class="sec">Filmes e séries</h2>${r.films.length + r.series.length + r.watching.length ? `<div class="two eq">${panel(`Filmes${r.films.length ? ` <mark>${r.films.length}</mark>` : ''}`, rows('movie', [...r.films, ...r.watching], 'Nenhum filme neste mês.') + (avg(r.films) ? `<p class="soft">Nota média: ${avg(r.films)} de 5</p>` : ''))}${panel(`Séries${r.series.length ? ` <mark>${r.series.length}</mark>` : ''}`, rows('movie', r.series, 'Nenhuma série neste mês.') + (avg(r.series) ? `<p class="soft">Nota média: ${avg(r.series)} de 5</p>` : ''))}</div>` : miss('Nenhum filme ou série registrado neste mês.', 'movie', 'Registrar título')}
<h2 class="sec">Livros</h2>${r.books.length + r.reading.length ? `<div class="two eq">${panel(`Concluídos${r.books.length ? ` <mark>${r.books.length}</mark>` : ''}`, rows('book', r.books, 'Nenhum livro concluído neste mês.') + (r.pages ? `<p class="soft">${r.pages.toLocaleString('pt-BR')} páginas lidas${avg(r.books) ? `, nota média ${avg(r.books)} de 5` : ''}</p>` : ''))}${panel(`Em leitura${r.reading.length ? ` <mark>${r.reading.length}</mark>` : ''}`, rows('book', r.reading, 'Nenhum livro em leitura.'))}</div>` : miss('Nenhum livro registrado neste mês.', 'book', 'Adicionar livro')}
<h2 class="sec">Treinos</h2>${r.gym.length ? `<div class="two eq">${panel('Consistência', `<dl><dt>Dias treinados</dt><dd>${r.gymDays.size}</dd><dt>Média por semana</dt><dd>${pl(one(r.perWeek), 'dia', 'dias')}</dd><dt>Maior sequência</dt><dd>${pl(r.streak, 'dia', 'dias')}</dd>${r.mins ? `<dt>Tempo total</dt><dd>${hrs(r.mins)}</dd>` : ''}${r.sets ? `<dt>Séries feitas</dt><dd>${r.sets}</dd>` : ''}${r.vol ? `<dt>Carga somada</dt><dd>${Math.round(r.vol).toLocaleString('pt-BR')} kg</dd>` : ''}</dl><div class="mini">${'<i class="v"></i>'.repeat(wd(ym + '-01'))}${r.days.map((d, i) => `<i class="${r.gymDays.has(d) ? 'on' : ''}">${i + 1}</i>`).join('')}</div>`)}<div>${r.groups.length ? panel('Grupos treinados', r.groups.map(([g, c]) => `<div class="wk gr"><span>${esc(g)}</span><div><i style="width:${c / r.groups[0][1] * 100}%"><u style="width:100%"></u></i></div><b>${c}x</b></div>`).join('')) : ''}${r.exs.length ? panel('Exercícios', `<ul class="exs">${r.exs.map(e => `<li><b>${esc(e.n)}</b><span>${[pl(e.c, 'dia', 'dias'), e.max ? 'até ' + kg(e.max) : '', e.diff ? `${e.diff > 0 ? '+' : ''}${kg(e.diff)}` : ''].filter(Boolean).join(' · ')}</span></li>`).join('')}</ul>`) : ''}</div></div>${panel('Todos os treinos do mês', `<ul class="rl">${r.gym.map(g => `<li><button data-act="edit" data-kind="gym" data-id="${g.id}"><strong>${br(g.date).slice(0, 5)}</strong><span><b>${esc((g.groups || []).join(' + ') || 'Treino')}</b><em>${[g.dur ? g.dur + ' min' : '', ...(g.ex || []).map(e => esc(e.n) + (+e.kg > 0 ? ' ' + kg(e.kg) : ''))].filter(Boolean).join(' · ')}</em></span></button></li>`).join('')}</ul>`)}` : miss('Nenhum treino registrado neste mês.', 'gym', 'Registrar treino')}
<h2 class="sec">Produtividade</h2><div class="two">${panel(r.level || 'Sem itens planejados', r.weeks.map(w => `<div class="wk"><span>${w.from} a ${w.to}</span><div><i style="width:${w.total / mx * 100}%"><u style="width:${w.total ? w.done / w.total * 100 : 0}%"></u></i></div><b>${w.done}/${w.total}</b></div>`).join('') + `<p class="soft">Concluídos e planejados por semana, somando agenda e prazos. ${pl(r.done, 'item concluído', 'itens concluídos')} no mês${r.topCat ? `, a maioria em ${esc(r.topCat[0])}` : ''}.</p>`)}${panel('Principais realizações', r.wins.length ? `<ul class="log">${r.wins.map(w => `<li>${icon(w.goal ? 'goals' : 'recap', 20)}<span>${esc(w.t)}</span></li>`).join('')}</ul>` : none('Metas alcançadas e tarefas de prioridade alta aparecem aqui.'))}</div>
<h2 class="sec">Humor</h2>${panel('Humor do mês', r.moods.length ? `<div class="mf">${r.moods.map(([m, c]) => `<span>${face(m, 52)}<b>${pl(c, 'dia', 'dias')}</b>${MOODS.find(z => z[0] === m)?.[1] || ''}</span>`).join('')}</div>` : none('Marque seu humor na tela inicial e ele aparece aqui.'))}
<h2 class="sec">Memórias</h2>${r.mem.length ? `<div class="mems">${[...r.stars, ...r.notes].map(memCard).join('')}</div>` : none('Nenhuma memória guardada neste mês.')}<div class="row end">${btn(icon('plus', 18) + 'Guardar memória', 'new', 'data-kind="mem"')}</div>`;
};
function studioView(ym, r) {
  const { list, tit, pref } = studioItems(r), G = {}; for (const i of list) (G[i.g] ||= []).push([i.id, i.label, isOn(i.id, i.def)]);
  if (tit.length && list.some(i => i.id === 'capas' && isOn(i.id, i.def))) G['Capas (até 4)'] = tit.map(v => ['c-' + v.id, v.title, isOn('c-' + v.id, pref.has(v.id))]);
  const order = ['Números', 'Filmes e séries', 'Livros', 'Treinos', 'Destaques', 'Capas (até 4)', 'Resenhas', 'Memórias'];
  return `<div class="studio"><div class="opts">${panel('Tamanho', `<div class="fmts">${Object.entries(FMT).map(([k, f]) => `<button data-act="fmt" data-val="${k}" aria-pressed="${ST.fmt === k}"><i style="aspect-ratio:${f.w}/${f.h}"></i><span><b>${f.n}</b>${f.d}</span></button>`).join('')}</div>`)}${panel('Cor', `<div class="thm">${Object.entries(THEME).map(([k, c]) => `<button data-act="theme" data-val="${k}" aria-pressed="${ST.theme === k}" style="--c:${c.bg}"><i></i>${c.n}</button>`).join('')}</div>`)}
${panel('O que aparece', order.filter(g => G[g]).map(g => `<div class="grp"><h3>${g}<span><button data-act="grp" data-val="1" data-g="${g}">Tudo</button><button data-act="grp" data-val="0" data-g="${g}">Nada</button></span></h3><div class="chs">${G[g].map(([id, l, on]) => `<button data-act="tog" data-id="${id}" data-on="${on ? 1 : 0}" data-g="${g}" aria-pressed="${on}">${esc(l)}</button>`).join('')}</div></div>`).join('') + (cfg('name') ? `<div class="grp"><h3>Assinatura</h3><div class="chs"><button data-act="sname" aria-pressed="${ST.name}">Mostrar meu nome</button></div></div>` : ''))}</div>
<div class="view"><div id="stage" aria-live="polite"></div><div class="row" id="stbtn"></div><p class="soft">Se não couber tudo em uma imagem, eu divido em várias para você postar em sequência.</p></div></div>`;
}
let stTok = 0;
async function drawStage() {
  const st = $('#stage'); if (!st) return; const k = ++stTok, x0 = st.scrollLeft;
  try {
    const p = await studioRender(recNow()); if (k !== stTok || !$('#stage')) return; studioPages = p;
    const s = $('#stage'); s.replaceChildren(...p.map((c, i) => { const f = document.createElement('figure'); c.setAttribute('role', 'img'); c.setAttribute('aria-label', `Imagem ${i + 1} de ${p.length}`); f.append(c); if (p.length > 1) f.insertAdjacentHTML('beforeend', btn(icon('save', 18) + `Salvar imagem ${i + 1}`, 'savepg', `data-i="${i}"`, 'sm')); return f; })); s.scrollLeft = x0;
    if (!p.length) s.innerHTML = '<p class="soft">Escolha pelo menos um item para montar a imagem.</p>';
    $('#stbtn').innerHTML = p.length ? btn(icon('save', 20) + (p.length > 1 ? `Salvar as ${p.length} imagens` : 'Salvar imagem'), 'savepg', 'data-i="all"', 'hot') + btn('Salvar em PDF', 'pdf') : '';
  } catch (e) { console.error(e); $('#stage').innerHTML = '<p class="soft">Não consegui montar a imagem. Troque uma opção para tentar de novo.</p>'; }
}

/* ---------- desenhar ---------- */
let ready = false;
// Anima só o que mudou: itens deslizam até o novo lugar e barras crescem do valor anterior.
function flip(fn) {
  const app = $('#app'), pos = new Map(), bars = new Map(), still = calm.matches || document.hidden;
  if (!still) { app.querySelectorAll('[data-fk]').forEach(e => pos.set(e.dataset.fk, e.getBoundingClientRect())); app.querySelectorAll('[data-bar]').forEach(e => bars.set(e.dataset.bar, e.style.width)); }
  fn(); if (still) return;
  const seen = new Set();
  app.querySelectorAll('[data-fk]').forEach(e => {
    const k = e.dataset.fk; if (seen.has(k)) return; seen.add(k); const a = pos.get(k), b = e.getBoundingClientRect(); if (b.top > innerHeight + 300) return;
    if (!a) { if (pos.size) e.animate([{ opacity: 0, transform: 'scale(.94)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.2,.9,.3,1.2)' }); }
    else if (Math.abs(a.top - b.top) + Math.abs(a.left - b.left) > 2) e.animate([{ transform: `translate(${a.left - b.left}px,${a.top - b.top}px)` }, { transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.2,.9,.25,1.05)' });
  });
  app.querySelectorAll('[data-bar]').forEach(e => { const w = bars.get(e.dataset.bar); if (w && w !== e.style.width) e.animate([{ width: w }, { width: e.style.width }], { duration: 600, easing: 'cubic-bezier(.2,.9,.25,1)' }); });
}
function render(anim) {
  if (!ready) return;
  const a = document.activeElement, inApp = $('#app').contains(a), m = $('#app');
  if (!anim && inApp && a.matches('input[type=search]')) return paint();
  const key = inApp && (a.id ? '#' + CSS.escape(a.id) : a.dataset.act ? '[data-act]' : ''), ds = key === '[data-act]' && JSON.stringify(a.dataset), qa = $('#qa'), qv = qa && !anim ? [qa.value, qa.selectionStart] : null, sc = [...m.querySelectorAll('.seg')].map(e => e.scrollLeft);
  document.body.dataset.v = U.v; if (!anim) m.classList.remove('in');
  const go = () => { m.innerHTML = V[U.v](); const l = $('#list'); if (l) l.innerHTML = V[U.v].list(); };
  anim ? go() : flip(go);
  if (!anim) m.querySelectorAll('.seg').forEach((e, i) => { e.scrollLeft = sc[i] || 0; });
  if (qv && $('#qa')) $('#qa').value = qv[0];
  if (ds) [...m.querySelectorAll('[data-act]')].find(e => JSON.stringify(e.dataset) === ds)?.focus({ preventScroll: true }); else if (key) { const e = $(key); e?.focus({ preventScroll: true }); if (key === '#qa' && e && qv) e.setSelectionRange(qv[1], qv[1]); }
  if (anim) { void m.offsetWidth; m.classList.remove('in'); void m.offsetWidth; m.classList.add('in'); m.querySelectorAll('.mons [aria-pressed=true]').forEach(e => { e.parentNode.scrollLeft = e.offsetLeft - 80; }); }
  clock(); drawStage(); nav();
}
const paint = () => { if ($('#list')) flip(() => { $('#list').innerHTML = V[U.v].list(); }); };
function nav() {
  document.querySelectorAll('[data-nav]').forEach(e => e.dataset.nav === U.v ? e.setAttribute('aria-current', 'page') : e.removeAttribute('aria-current'));
  const c = $('#nav [aria-current]'), p = $('#pill'); if (c && p) p.style.transform = `translateY(${c.offsetTop}px)`;
}
function route() {
  const v = location.hash.slice(1), n = V[v] ? v : 'home', ch = n !== U.v || !ready; U.v = n;
  if (ready) { just = ''; render(ch); if (ch) scrollTo(0, 0); }
}
const go = v => { if (location.hash === '#' + v) { U.v = v; render(); } else location.hash = v; };
function clock() {
  const n = new Date(), t = today();
  if (U._t && U._t !== t) { if (U.day === U._t) U.day = t; U._t = t; render(); return; } U._t = t;
  const e = $('#ck'), s = p2(n.getHours()) + ':' + p2(n.getMinutes()); if (e && e.textContent !== s) e.textContent = s;
}
// Entende "Dentista amanhã às 14h", "Prova 12/03 9:30".
function parseQuick(s, base) {
  let date = base, time = ''; const cut = (re, f) => { s = s.replace(re, (...m) => { f(m); return ' '; }); };
  cut(/(^|\s)depois de amanh[ãa](?=\s|$)/i, () => { date = addD(today(), 2); }); cut(/(^|\s)amanh[ãa](?=\s|$)/i, () => { date = addD(today(), 1); }); cut(/(^|\s)hoje(?=\s|$)/i, () => { date = today(); });
  cut(/(?:^|\s)(?:dia\s+)?(\d{1,2})\/(\d{1,2})(?=\s|$)/i, m => { let y = +today().slice(0, 4), d = `${y}-${p2(m[2])}-${p2(m[1])}`; if (+m[2] < 1 || +m[2] > 12 || +m[1] < 1 || +m[1] > dim(d.slice(0, 7))) return; if (d < today()) d = y + 1 + d.slice(4); date = d; });
  cut(/(?:^|\s)(?:[àa]s?\s+)?([01]?\d|2[0-3])(?:h([0-5]\d)?|:([0-5]\d))(?=\s|$)/i, m => { time = p2(m[1]) + ':' + (m[2] || m[3] || '00'); });
  return { title: s.replace(/\s+/g, ' ').trim(), date, time };
}
function quickAdd(f) {
  const i = $('#qa'), p = parseQuick(i.value, f.dataset.quick); if (!p.title) { i.focus(); return; }
  i.value = ''; just = ''; put('task', newId(), { ...F.task.d(), ...p, ...(U.v === 'planner' && U.cat ? { cat: U.cat } : {}), at0: Date.now() }); beep('done'); $('#qa')?.focus();
  toast(`Marcado para ${dayName(p.date)}${p.time ? ' às ' + p.time : ''}.`);
}

/* ---------- formulários ---------- */
const o2 = o => Object.entries(o), oa = a => a.map(x => [x, x]);
const F = {
  task: { n: 'tarefa', i: 'planner', d: () => ({ date: today(), prio: 2, cat: 'Pessoal', remind: '', rep: '' }), f: [['title', 'text', 'O que você precisa fazer?', { req: 1 }], ['desc', 'area', 'Descrição'], ['date', 'date', 'Data', { h: 1, req: 1 }], ['time', 'time', 'Horário', { h: 1 }], ['cat', 'sel', 'Categoria', { h: 1, o: oa(Object.keys(CATS)) }], ['prio', 'sel', 'Prioridade', { h: 1, o: o2(PRIO), num: 1 }], ['remind', 'sel', 'Lembrete', { h: 1, o: [['', REM['']], ...o2(REM).filter(x => x[0] !== '')] }], ['rep', 'sel', 'Repetir', { h: 1, o: o2(REP) }], ['until', 'date', 'Repetir até', { h: 1, if: v => v.rep }]] },
  goal: { n: 'meta', i: 'goals', fem: 1, d: () => ({ scope: 'ano', cat: 'Pessoal', prio: 2, status: 'and', progress: 0, steps: [] }), f: [['title', 'text', 'Qual é a meta?', { req: 1 }], ['desc', 'area', 'Descrição'], ['scope', 'sel', 'Período', { h: 1, o: o2(SCOPE) }], ['due', 'date', 'Prazo', { h: 1 }], ['cat', 'sel', 'Categoria', { h: 1, o: oa(GCATS) }], ['prio', 'sel', 'Prioridade', { h: 1, o: o2(PRIO), num: 1 }], ['status', 'sel', 'Situação', { h: 1, o: o2(GST) }], ['progress', 'range', 'Progresso', { h: 1, if: v => !v.steps?.length }], ['steps', 'steps', 'Etapas']] },
  movie: { n: 'título', i: 'movies', d: () => ({ type: 'filme', status: 'fim', date: today(), stars: 0, fav: false }), f: [['cover', 'cover', 'Pôster'], ['title', 'text', 'Nome', { req: 1 }], ['type', 'sel', 'Tipo', { h: 1, o: [['filme', 'Filme'], ['serie', 'Série']] }], ['status', 'sel', 'Situação', { h: 1, o: o2(MST) }], ['year', 'num', 'Ano de lançamento', { h: 1, min: 1888, max: 2100 }], ['genre', 'text', 'Gênero', { h: 1, l: MGEN }], ['date', 'date', 'Data em que assisti', { h: 1 }], ['at', 'text', 'Onde parei', { h: 1, ph: 'Ex.: T1 E4', if: v => v.type === 'serie' }], ['stars', 'stars', 'Minha nota', { h: 1 }], ['fav', 'fav', 'Favorito', { h: 1 }], ['review', 'area', 'Resenha', { rows: 5 }], ['notes', 'area', 'Comentários e impressões']] },
  book: { n: 'livro', i: 'books', d: () => ({ status: 'lendo', start: today(), stars: 0, fav: false }), f: [['cover', 'cover', 'Capa'], ['title', 'text', 'Título', { req: 1 }], ['author', 'text', 'Autoria'], ['status', 'sel', 'Situação', { h: 1, o: o2(BST) }], ['genre', 'text', 'Gênero literário', { h: 1, l: BGEN }], ['start', 'date', 'Início da leitura', { h: 1 }], ['end', 'date', 'Conclusão', { h: 1 }], ['pages', 'num', 'Páginas', { h: 1, min: 1, max: 99999 }], ['stars', 'stars', 'Minha nota', { h: 1 }], ['fav', 'fav', 'Favorito', { h: 1 }], ['review', 'area', 'Resenha', { rows: 5 }], ['notes', 'area', 'Anotações e frases favoritas']] },
  gym: { n: 'treino', i: 'gym', d: () => ({ date: today(), groups: [], ex: [{ n: '', s: '', r: '', kg: '' }] }), f: [['date', 'date', 'Data', { h: 1, req: 1 }], ['dur', 'num', 'Duração (min)', { h: 1, min: 1, max: 1440 }], ['groups', 'chips', 'Grupo muscular', { o: GROUPS }], ['ex', 'ex', 'Exercícios'], ['notes', 'area', 'Observações']] },
  imp: { n: 'prazo', i: 'important', d: () => ({ date: today(), type: ITYPES[0], prio: 3, remind: '1' }), f: [['title', 'text', 'O que não pode ser esquecido?', { req: 1 }], ['desc', 'area', 'Detalhes'], ['type', 'sel', 'Tipo', { h: 1, o: oa(ITYPES) }], ['prio', 'sel', 'Prioridade', { h: 1, o: o2(PRIO), num: 1 }], ['date', 'date', 'Prazo', { h: 1, req: 1 }], ['time', 'time', 'Horário', { h: 1 }], ['remind', 'sel', 'Lembrete', { h: 1, o: [['', IREM['']], ...o2(IREM).filter(x => x[0] !== '')] }]] },
  mem: { n: 'memória', i: 'mem', fem: 1, d: () => ({ date: today(), star: false }), f: [['title', 'text', 'O que aconteceu?', { req: 1 }], ['text', 'area', 'Conte do seu jeito', { rows: 6 }], ['date', 'date', 'Data', { h: 1, req: 1 }], ['star', 'fav', 'Merece ser lembrado', { h: 1 }], ['cover', 'cover', 'Foto']] },
  song: { t: 'Ouvindo no momento', i: 'music', f: [['title', 'text', 'Música ou álbum'], ['artist', 'text', 'Artista']], save: v => setCfg('song', { title: v.title || '', artist: v.artist || '' }) },
  bookGoal: { t: 'Meta anual de leitura', i: 'books', f: [['v', 'num', 'Livros em 2027', { min: 1, max: 999 }]], save: v => setCfg('bookGoal', v.v || '') },
  gymGoal: { t: 'Meta semanal de treinos', i: 'gym', f: [['v', 'num', 'Dias por semana', { min: 1, max: 7 }]], save: v => setCfg('gymGoal', v.v || '') },
  name: { t: 'Oi! Este é o seu Journal', i: 'mem', f: [['v', 'text', 'Como você quer que eu te chame?']], save: v => setCfg('name', (v.v || '').trim()) },
};
F.task.fem = 1;
const HUE = { home: '#ffb0d3', planner: '#9bd3ff', goals: '#ffd84d', movies: '#c9b5ff', books: '#ffb0d3', gym: '#9bd3ff', important: '#ffab9f', recap: '#ff9cc8' };
let C = null; // formulário aberto: {kind, id, on, v, base}
const dkey = () => `my2027-draft-${C.kind}-${C.id || 'new'}`;
const draft = () => { if (C && F[C.kind].d) LS.set(dkey(), C.v); };
function show(title, body, i) {
  const d = $('#dlg'); d.innerHTML = `<header class="tb"><h2 id="dlgt">${title}</h2><button class="ib" data-act="close" aria-label="Fechar">${icon('x', 20)}</button></header><div class="wb">${body}</div>`;
  if (!d.open) d.showModal(); d.scrollTop = 0; beep('open');
}
function openForm(kind, id, pre, on) {
  const f = F[kind], fresh = !!f.d, base = id ? structuredClone(S[kind].get(id)) : { ...(fresh ? f.d() : {}), ...pre }; if (id && !base) return;
  C = { kind, id, on, v: structuredClone(base), base: structuredClone(base) };
  const dr = fresh && !pre?._new && LS.get(dkey()); if (dr) C.v = { ...C.v, ...dr, ...pre };
  delete C.v._new;
  if (kind === 'movie' && pre?.status === 'quero') C.v.date = '';
  show(f.t || (id ? `Editar ${f.n}` : `${f.fem ? 'Nova' : 'Novo'} ${f.n}`), `${dr ? `<p class="dr">Recuperei seu rascunho. ${btn('Descartar', 'undraft', '', 'sm')}</p>` : ''}<form id="form" novalidate><div id="ff"></div><p id="ferr" role="alert"></p><footer class="row"><button class="btn hot">Salvar</button>${id ? btn(icon('trash', 18) + 'Excluir', 'del', '', '') : ''}${id && (kind === 'task' || kind === 'imp') ? btn('Levar pro calendário (.ics)', 'ics', '', '') : ''}</footer></form>`, f.i);
  fields(); if (matchMedia('(pointer:fine)').matches && !id) $('#ff input[type=text]')?.focus();
}
function fields() {
  $('#ff').innerHTML = F[C.kind].f.map(([n, t, l, o = {}]) => {
    if (o.if && !o.if(C.v)) return ''; const v = C.v[n], id = 'f-' + n, c = `class="fd ${o.h ? 'h' : ''}"`;
    const at = `id="${id}" data-f="${n}" ${o.req ? 'required' : ''} ${o.ph ? `placeholder="${o.ph}"` : ''}`, w = i => `<div ${c}><label for="${id}">${l}</label>${i}</div>`, g = i => `<div ${c}><span class="lb">${l}</span>${i}</div>`;
    switch (t) {
      case 'text': return w(`<input type="text" ${at} maxlength="200" value="${esc(v)}" autocomplete="off" ${o.l ? `list="dl-${n}"` : ''}>${o.l ? `<datalist id="dl-${n}">${o.l.map(x => `<option value="${x}">`).join('')}</datalist>` : ''}`);
      case 'area': return w(`<textarea ${at} rows="${o.rows || 3}" maxlength="20000">${esc(v)}</textarea>`);
      case 'date': case 'time': return w(`<input type="${t}" ${at} value="${esc(v)}">`);
      case 'num': return w(`<input type="number" inputmode="numeric" ${at} min="${o.min}" max="${o.max}" value="${esc(v)}">`);
      case 'range': return w(`<input type="range" ${at} data-num="1" min="0" max="100" step="5" value="${+v || 0}"><output>${+v || 0}%</output>`);
      case 'sel': return w(`<select ${at} ${o.num ? 'data-num="1"' : ''}>${o.o.map(([a, b]) => `<option value="${esc(a)}" ${String(a) === String(v ?? '') ? 'selected' : ''}>${esc(b)}</option>`).join('')}</select>`);
      case 'stars': return g(starBtns(v || 0, 'data-act="fstar"'));
      case 'fav': return g(`<button type="button" class="hrt in" data-act="ffav" data-n="${n}" aria-pressed="${!!v}" aria-label="${l}"><svg viewBox="-6 -6 112 108"><path d="${SHAPES.heart}"/></svg></button>`);
      case 'chips': return g(`<div class="seg wrap">${o.o.map(x => `<button type="button" data-act="fchip" data-val="${x}" aria-pressed="${!!v?.includes(x)}">${x}</button>`).join('')}</div>`);
      case 'cover': return g(`<div class="cvf">${imgSrc(v) ? `<img src="${esc(imgSrc(v))}" alt="Imagem escolhida">` : '<p class="soft sm">Escolha uma imagem do aparelho ou cole com Ctrl+V. Sem imagem, eu desenho uma capa com o título.</p>'}<label class="btn sm">${imgSrc(v) ? 'Trocar imagem' : 'Escolher imagem'}<input type="file" id="f-file" accept="image/*" hidden></label>${v ? btn('Remover', 'fnocov', 'type="button"', 'sm') : ''}</div>`);
      case 'steps': return g(`<div class="rows">${(v || []).map((s, i) => `<div class="sr">${ck(s.d, `data-act="fsd" data-i="${i}"`, 'Etapa concluída')}<input type="text" id="st-${i}" data-row="steps" data-i="${i}" data-p="t" value="${esc(s.t)}" placeholder="Etapa ${i + 1}" aria-label="Etapa ${i + 1}"><button type="button" class="ib" data-act="frm" data-n="steps" data-i="${i}" aria-label="Remover etapa">${icon('x', 18)}</button></div>`).join('')}</div>${btn('Adicionar etapa', 'fadd', 'data-n="steps" type="button"', 'sm')}`);
      case 'ex': return g(`<div class="rows">${(v || []).map((e, i) => `<div class="er"><input type="text" id="ex-${i}" list="dlx" data-row="ex" data-i="${i}" data-p="n" value="${esc(e.n)}" placeholder="Exercício" aria-label="Exercício ${i + 1}"><button type="button" class="ib" data-act="frm" data-n="ex" data-i="${i}" aria-label="Remover exercício">${icon('x', 18)}</button>${[['s', 'Séries'], ['r', 'Repetições'], ['kg', 'Carga (kg)']].map(([p, l]) => `<label><span>${l}</span><input type="number" inputmode="decimal" min="0" step="${p === 'kg' ? 'any' : 1}" data-row="ex" data-i="${i}" data-p="${p}" id="e${p}-${i}" value="${esc(e[p])}"></label>`).join('')}</div>`).join('')}</div><datalist id="dlx">${[...new Set(all('gym').flatMap(g => (g.ex || []).map(e => e.n)))].map(x => `<option value="${esc(x)}">`).join('')}</datalist>${btn('Adicionar exercício', 'fadd', 'data-n="ex" type="button"', 'sm')}`);
    }
  }).join('');
}
async function submit() {
  const { kind, id, v, base } = C, f = F[kind], err = (m, n) => { $('#ferr').textContent = m; $('#f-' + n)?.focus(); };
  for (const [n, t, l, o = {}] of f.f) {
    if (typeof v[n] === 'string' && t !== 'area') v[n] = v[n].trim();
    if (o.req && !v[n]) return err(t === 'date' ? 'Escolha uma data.' : 'Preencha este campo para salvar.', n);
    if (t === 'date' && $('#f-' + n)?.validity.badInput) return err('Essa data não existe.', n);
    if (t === 'num' && ($('#f-' + n)?.validity.badInput || (v[n] !== '' && v[n] != null && (+v[n] < o.min || +v[n] > o.max || +v[n] % 1)))) return err(`${l}: use um número inteiro entre ${o.min} e ${o.max}.`, n);
  }
  if (kind === 'book' && v.start && v.end && v.end < v.start) return err('A conclusão vem antes do início. Confira as datas.', 'end');
  if (kind === 'book' && v.status === 'fim' && !v.end) return err('Diga quando você terminou, para o livro entrar na contagem.', 'end');
  if (kind === 'movie' && v.status === 'fim' && !v.date) return err('Diga quando você assistiu, para o título entrar na retrospectiva.', 'date');
  if (kind === 'task' && v.rep && v.until && v.until < v.date) return err('A repetição termina antes de começar.', 'until');
  if (kind === 'goal') { v.steps = (v.steps || []).filter(s => s.t.trim()); if (v.steps.length && v.steps.every(s => s.d) && !(base.steps?.length && base.steps.every(s => s.d))) v.status = 'feita'; v.doneAt = v.status === 'feita' ? v.doneAt || today() : ''; }
  if (kind === 'gym') { v.ex = (v.ex || []).filter(e => e.n.trim()); if (!v.groups?.length && !v.ex.length) return err('Escolha um grupo muscular ou anote um exercício.', 'date'); if (v.ex.some(e => +e.s < 0 || +e.r < 0 || +e.kg < 0)) return err('Séries, repetições e carga não podem ser negativas.', 'date'); }
  if (kind === 'task') { if (v.rep && !base.rep && v.done) { v.doneOn = [v.date]; v.done = false; } if (!v.rep && base.rep) v.done = !!v.doneOn?.includes(v.date); }
  if (f.save) { C = null; $('#dlg').close(); f.save(v); beep('done'); return; }
  const b = $('#form .hot'); b.disabled = true; b.textContent = 'Salvando…';
  if (v.cover !== base.cover) { try { v.cover = await keepImage(v.cover || ''); } catch (e) { b.disabled = false; b.textContent = 'Salvar'; return err('A imagem não subiu. Tente outra vez ou salve sem ela.', 'title'); } }
  if (C?.v !== v) { if (C) return; }
  LS.del(dkey0(kind, id)); C = null; $('#dlg').close();
  const patch = {}; for (const k in v) if (!id || JSON.stringify(v[k]) !== JSON.stringify(base[k])) patch[k] = v[k];
  const nid = id || newId(); if (!id) patch.at0 = Date.now();
  if (id && !Object.keys(patch).length) return;
  put(kind, nid, patch);
  if (id && base.cover && base.cover !== v.cover) dropImage(base.cover);
  if (kind === 'goal' && v.status === 'feita' && base.status !== 'feita') cheer(); else { beep('done'); toast(id ? 'Alterações salvas.' : `${f.n[0].toUpperCase() + f.n.slice(1)} ${f.fem ? 'guardada' : 'guardado'}!`); }
}
const dkey0 = (k, id) => `my2027-draft-${k}-${id || 'new'}`;
function cheer() { beep('goal'); confetti(); const p = popup('Conquista', pick(GYAY), [], 'goals'); setTimeout(() => p.remove(), 8000); }
function remove(kind, id) {
  const old = S[kind].get(id); LS.del(dkey0(kind, id)); drop(kind, id); beep('del'); let un = false;
  toast(`"${(old.title || 'Treino').slice(0, 40)}" foi para a lixeira.`, 'Desfazer', () => { un = true; put(kind, id, old); });
  setTimeout(() => { if (!un) dropImage(old.cover); }, 9000);
}
function view(kind, id) {
  const x = S[kind].get(id); if (!x) return; const b = kind === 'book'; C = null;
  const info = b ? [['Autoria', x.author], ['Gênero', x.genre], ['Páginas', x.pages], ['Início', br(x.start)], ['Conclusão', br(x.end)]] : [['Tipo', x.type === 'serie' ? 'Série' : 'Filme'], ['Ano', x.year], ['Gênero', x.genre], ['Assistido em', br(x.date)], ['Onde parei', x.at]];
  show(esc(x.title), `<div class="vw">${cover(x)}<div><span class="tag st-${x.status}">${(b ? BST : MST)[x.status]}</span><div class="row">${starBtns(x.stars || 0, `data-act="rate" data-kind="${kind}" data-id="${id}"`)}${heartBtn(kind, { ...x, id }).replace('hrt', 'hrt in')}</div><dl>${info.filter(i => i[1]).map(i => `<dt>${i[0]}</dt><dd>${esc(i[1])}</dd>`).join('')}</dl></div></div>${x.review ? `<h3>Resenha</h3><p class="txt">${nl(x.review)}</p>` : ''}${x.notes ? `<h3>${b ? 'Anotações e frases favoritas' : 'Comentários e impressões'}</h3><p class="txt">${nl(x.notes)}</p>` : ''}${!x.review && !x.notes ? '<p class="soft">Ainda sem resenha. O que você achou?</p>' : ''}<footer class="row">${btn(icon('edit', 18) + 'Editar', 'edit', `data-kind="${kind}" data-id="${id}"`, 'hot')}${btn(icon('trash', 18) + 'Excluir', 'delv', `data-kind="${kind}" data-id="${id}"`)}</footer>`, b ? 'books' : 'movies');
  $('#dlg').dataset.view = kind + '|' + id;
}
function popup(title, text, acts, i = 'important') {
  const p = document.createElement('section'); p.className = 'pop'; p.innerHTML = `<header class="tb">${icon(i, 20)}<h2></h2><button class="ib" aria-label="Fechar">${icon('x', 18)}</button></header><div class="wb"><p></p><div class="row"></div></div>`;
  $('h2', p).textContent = title; $('p', p).textContent = text; const end = () => p.remove(); $('.tb button', p).onclick = end;
  for (const [l, fn] of [...acts, ['Ok', () => { }]]) { const b = document.createElement('button'); b.className = 'btn sm'; b.textContent = l; b.onclick = () => { fn(); end(); }; $('.row', p).append(b); }
  const h = $('#pops'); h.append(p); while (h.children.length > 3) h.firstChild.remove(); return p;
}

/* ---------- lembretes ---------- */
function toggle(kind, id, on, el) {
  const x = S[kind].get(id); if (!x) return; let now; just = id + on;
  if (kind === 'task' && x.rep) { now = !x.doneOn?.includes(on); put(kind, id, { doneOn: now ? [...(x.doneOn || []), on] : x.doneOn.filter(d => d !== on) }); }
  else { now = !x.done; put(kind, id, { done: now, doneAt: now ? today() : '' }); }
  if (now) { beep('done'); if (el) burst(el.x, el.y); const its = dayItems(on); toast(its.length > 1 && its.every(i => i.isDone) && on === today() ? 'Dia 100% concluído. Você arrasou!' : pick(YAY)); } else beep('click');
}
function remind() {
  if (!ready) return; const fired = LS.get('my2027-fired', {}), now = Date.now(), t = today(); let ch = false;
  const check = (x, k, on, at) => { const key = k + x.id + on, st = fired[key]; if (st === 1 || now < Math.max(at, st || 0)) return; fired[key] = 1; ch = true; beep('bell'); const n = diffD(t, on); popup('Lembrete', `${x.title}${x.time ? ', às ' + x.time : ''}${n ? n === 1 ? ' (amanhã)' : ` (${br(on)})` : ''}`, [['Concluir', () => toggle(k, x.id, on)], ['Adiar 10 min', () => { const f = LS.get('my2027-fired', {}); f[key] = Date.now() + 6e5; LS.set('my2027-fired', f); }]]); };
  for (const x of all('task')) if (x.remind !== '' && x.remind != null) for (const on of [t, addD(t, 1)]) if (occurs(x, on) && !isDone(x, on)) { const d = dt(on), [h, m] = (x.time || '09:00').split(':'); d.setHours(h, m); check(x, 'task', on, d - x.remind * 6e4); }
  for (const x of all('imp')) if (x.remind !== '' && x.remind != null && !x.done && x.date >= t) { const d = dt(addD(x.date, -x.remind)); d.setHours(...(x.remind == 0 && x.time ? x.time.split(':') : [8, 0])); check(x, 'imp', x.date, +d); }
  if (ch) LS.set('my2027-fired', fired);
}
function ics(kind, id) {
  const x = S[kind].get(id), e = s => String(s || '').replace(/[\\;,]/g, '\\$&').replace(/\n/g, '\\n'), D = d => d.replace(/-/g, ''), st = new Date().toISOString().replace(/[-:]|\.\d+/g, '');
  const rr = { dia: 'FREQ=DAILY', util: 'FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR', sem: 'FREQ=WEEKLY', mes: 'FREQ=MONTHLY' }[x.rep], tm = x.time && x.time.replace(':', '') + '00'; let d = x.date; if (x.rep === 'util') while ([0, 6].includes(wd(d))) d = addD(d, 1);
  const tr = x.remind === '' || x.remind == null ? null : kind === 'imp' ? (tm ? `-P${x.remind}D` : `-P${x.remind}D`) : `-PT${x.remind}M`;
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Journal//PT-BR', 'BEGIN:VEVENT', 'UID:' + id + '@my2027', 'DTSTAMP:' + st, tm ? `DTSTART:${D(d)}T${tm}` : `DTSTART;VALUE=DATE:${D(d)}`, ...(tm ? ['DURATION:PT30M'] : []), 'SUMMARY:' + e(x.title), ...(x.desc ? ['DESCRIPTION:' + e(x.desc)] : []), ...(rr ? [`RRULE:${rr}${x.until ? `;UNTIL=${D(x.until)}${tm ? 'T235959' : ''}` : ''}`] : []), ...(tr ? ['BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + e(x.title), 'TRIGGER:' + tr, 'END:VALARM'] : []), 'END:VEVENT', 'END:VCALENDAR', ''].join('\r\n');
}
const fileMsg = r => r === 'wait' || toast(r === 'ok' ? 'Arquivo pronto!' : r === 'no' ? 'Tudo bem, nada foi baixado.' : 'Este aplicativo não deixa baixar arquivos. Abra o site no navegador e tente de novo.');

/* ---------- ações ---------- */
function settings() {
  C = null; show('Ajustes', `<div class="fd"><label for="set-name">Como eu te chamo</label><div class="inl"><input id="set-name" type="text" maxlength="40" value="${esc(cfg('name'))}">${btn('Salvar', 'savename')}</div></div><h3>Sons</h3>${btn(soundOn() ? 'Desativar todos os sons' : 'Ativar os sons', 'sound')}<h3>Cópia de segurança</h3><p class="soft">${store.mode === 'db' ? 'Seus registros ficam guardados na sua conta e aparecem em qualquer aparelho em que você abrir este site.' : 'Neste modo, os registros ficam só ' + (store.place || 'neste navegador') + '. Baixe uma cópia de vez em quando.'}</p><div class="row">${btn('Baixar cópia', 'backup')}<label class="btn">Restaurar cópia<input type="file" id="restore" accept=".json,application/json" hidden></label></div>`, 'gear');
}
const A = {
  go: d => { beep('click'); $('#dlg').close(); go(d.to); },
  menu: () => { C = null; show('Todas as seções', `<div class="menu">${SECT.map(([v, l]) => `<button data-act="go" data-to="${v}"><i style="--c:${HUE[v]}">${icon(v, 26)}</i><span>${l}</span></button>`).join('')}</div>`, 'menu'); },
  add: () => { C = null; show('O que vamos registrar?', `<div class="menu">${[['task', 'Tarefa', 'planner'], ['imp', 'Prazo', 'important'], ['mem', 'Memória', 'mem'], ['movie', 'Filme ou série', 'movies'], ['book', 'Livro', 'books'], ['gym', 'Treino', 'gym'], ['goal', 'Meta', 'goals']].map(([k, l, i]) => `<button data-act="new" data-kind="${k}"><i style="--c:${HUE[i] || '#ffb0d3'}">${icon(i, 26)}</i><span>${l}</span></button>`).join('')}</div>`, 'plus'); },
  new: d => openForm(d.kind, null, d.pre ? JSON.parse(d.pre) : undefined), edit: d => openForm(d.kind, d.id, null, d.on), view: d => view(d.kind, d.id),
  close: () => $('#dlg').close(), find: () => { C = null; show('Buscar em tudo', `<label class="find">${icon('find', 20)}<input type="search" id="q-all" placeholder="Tarefa, filme, livro, meta, memória…" aria-label="Buscar em tudo"></label><div id="found"><p class="soft">Digite pelo menos 2 letras.</p></div>`, 'find'); $('#q-all').focus(); },
  set: d => { U[d.k] = d.val; keepUI(); just = ''; beep('click'); render(); }, quote: () => { let q; do q = pick(LYRICS); while (q === U.lyric); U.lyric = q; beep('click'); render(); },
  clear: d => { Object.assign(U, { goals: { scope: '', gst: '' }, movies: { mf: 'todos', mg: '' }, books: { bf: 'todos', bg: '' }, gym: { gg: '' }, important: { imf: 'todas', imt: '' } }[d.s]); U.q[d.s] = ''; render(); },
  mon: d => { if (d.k === 'pday') U.day = addM(U.day.slice(0, 7), +d.n) + '-01'; else U[d.k] = addM(U[d.k], +d.n); beep('click'); render(); },
  day: d => { U.day = d.d; U.pv = 'dia'; U.q.planner = ''; beep('click'); go('planner'); }, pickday: d => { U.day = d.d; beep('click'); render(); }, step: d => { U.day = addD(U.day, +d.n); beep('click'); render(); }, now: () => { U.day = today(); render(); },
  check: (d, e) => toggle(d.kind, d.id, d.on, e), totoday: d => { put('task', d.id, { date: today() }); beep('click'); toast('Veio pra hoje.'); },
  mood: d => { const c = S.day.get(d.d)?.mood; put('day', d.d, { mood: c === d.m ? '' : d.m }); beep('click'); },
  fav: (d, e) => { const v = !S[d.kind].get(d.id).fav; put(d.kind, d.id, { fav: v }); if (v) { beep('done'); burst(e.x, e.y, 9); } else beep('click'); again(); },
  rate: d => { const n = +d.n; put(d.kind, d.id, { stars: S[d.kind].get(d.id).stars === n ? 0 : n }); beep('click'); again(); },
  stepck: (d, e) => { const g = S.goal.get(d.id), steps = g.steps.map((s, i) => i == d.i ? { ...s, d: !s.d } : s), fim = steps.every(s => s.d), _ = just = d.id + d.i, was = g.status === 'feita'; put('goal', d.id, { steps, ...(fim ? { status: 'feita', doneAt: g.doneAt || today() } : was ? { status: 'and', doneAt: '' } : g.status === 'nao' ? { status: 'and' } : {}) }); if (fim && !was) cheer(); else if (steps[d.i].d) { beep('done'); burst(e.x, e.y); } else beep('click'); },
  goaldone: d => { const g = S.goal.get(d.id); put('goal', d.id, { status: 'feita', doneAt: today(), progress: 100, steps: (g.steps || []).map(s => ({ ...s, d: true })) }); cheer(); },
  gymday: d => { const g = all('gym').find(x => x.date === d.d); g ? openForm('gym', g.id) : openForm('gym', null, { date: d.d }); },
  again: d => { const g = S.gym.get(d.id); openForm('gym', null, { _new: 1, date: today(), groups: [...(g.groups || [])], ex: structuredClone(g.ex?.length ? g.ex : [{ n: '', s: '', r: '', kg: '' }]), dur: g.dur || '' }); },
  song: () => openForm('song', null, { ...cfg('song') }), bookgoal: () => openForm('bookGoal', null, { v: cfg('bookGoal') }), gymgoal: () => openForm('gymGoal', null, { v: cfg('gymGoal') }),
  settings, savename: () => { setCfg('name', $('#set-name').value.trim()); beep('done'); $('#dlg').close(); toast('Nome salvo.'); },
  sound: () => { LS.set('my2027-sound', !soundOn()); chrome(); beep('done'); toast(soundOn() ? 'Sons ligados.' : 'Sons desligados.'); if ($('#set-name')) settings(); },
  undraft: () => { LS.del(dkey()); const { kind, id, on } = C; openForm(kind, id, null, on); },
  del: () => { const { kind, id, on, base } = C; if (kind === 'task' && base.rep && on) { C = null; show('Excluir tarefa repetida', `<p>"${esc(base.title)}" se repete. O que você quer apagar?</p><div class="row">${btn('Só o dia ' + br(on), 'delday', `data-id="${id}" data-on="${on}"`, 'hot')}${btn('Todas as repetições', 'delv', `data-kind="task" data-id="${id}"`)}</div>`, 'trash'); } else { C = null; $('#dlg').close(); remove(kind, id); } },
  delday: d => { const x = S.task.get(d.id); put('task', d.id, { skip: [...(x.skip || []), d.on] }); $('#dlg').close(); beep('del'); toast('Dia removido.', 'Desfazer', () => put('task', d.id, { skip: x.skip || [] })); },
  delv: d => { $('#dlg').close(); remove(d.kind, d.id); },
  fstar: d => { C.v.stars = C.v.stars === +d.n ? 0 : +d.n; keepF(); }, ffav: d => { C.v[d.n] = !C.v[d.n]; keepF(); }, fchip: d => { const g = C.v.groups || []; C.v.groups = g.includes(d.val) ? g.filter(x => x !== d.val) : [...g, d.val]; keepF(); },
  fnocov: () => { C.v.cover = ''; keepF(); }, fsd: d => { C.v.steps[d.i].d = !C.v.steps[d.i].d; keepF(); }, frm: d => { C.v[d.n].splice(d.i, 1); keepF(); },
  fadd: d => { (C.v[d.n] ||= []).push(d.n === 'steps' ? { t: '', d: false } : { n: '', s: '', r: '', kg: '' }); keepF(); $(`#${d.n === 'steps' ? 'st' : 'ex'}-${C.v[d.n].length - 1}`)?.focus(); },
  ics: async () => fileMsg(await saveFile('lembrete.ics', ics(C.kind, C.id))),
  backup: () => saving(async () => {
    const o = {}; let miss = 0; for (const k of KINDS) o[k] = Object.fromEntries(S[k]);
    for (const k of ['movie', 'book', 'mem']) for (const id in o[k]) if (o[k][id].cover) { try { o[k][id] = { ...o[k][id], cover: await packImage(o[k][id].cover) }; } catch { miss++; } }
    fileMsg(await saveFile(`journal-${today()}.json`, JSON.stringify({ app: 'my2027', data: o }))); if (miss) toast(`${pl(miss, 'imagem não entrou', 'imagens não entraram')} na cópia.`, null, null, 8000);
  }),
  fmt: d => { ST.fmt = d.val; keepST(); beep('click'); render(); }, theme: d => { ST.theme = d.val; keepST(); beep('click'); render(); }, sname: () => { ST.name = !ST.name; keepST(); beep('click'); render(); },
  tog: d => { if (d.id.startsWith('c-') && d.on === '0' && document.querySelectorAll('[data-g^="Capas"][data-on="1"]').length >= 4) return toast('Cabem 4 capas. Tire uma para colocar outra.'); if (d.id.startsWith('c-')) document.querySelectorAll('[data-g^="Capas"][data-id]').forEach(e => { ST.on[e.dataset.id] = e.dataset.on === '1'; }); ST.on[d.id] = d.on === '0'; keepST(); beep('click'); render(); },
  grp: d => { [...document.querySelectorAll('.chs [data-id]')].filter(e => e.dataset.g === d.g).forEach((e, i) => { ST.on[e.dataset.id] = d.val === '1' && !(d.g.startsWith('Capas') && i > 3); }); keepST(); beep('click'); render(); },
  savepg: d => saving(async () => { const l = d.i === 'all' ? studioPages.map((c, i) => [c, i]) : [[studioPages[+d.i], +d.i]], many = studioPages.length > 1, ym = recNow(), nm = i => `journal-${ym}-${ST.fmt}${many ? '-' + (i + 1) : ''}.png`; if (window.saveMany) return fileMsg(await saveMany(await Promise.all(l.map(async ([c, i]) => [nm(i), await blobOf(c, 'image/png')])))); for (const [c, i] of l) { const b = await blobOf(c, 'image/png'), s = await saveFile(nm(i), b); if (s === 'off') return holdImg(l.map(z => z[0])); if (s !== 'ok') return fileMsg(s); } fileMsg('ok'); }),
  pdf: () => saving(async () => fileMsg(await saveFile(`journal-${recNow()}.pdf`, await pagesPdf(studioPages)))),
};
const keepF = () => { beep('click'); fields(); draft(); };
const again = () => { const v = $('#dlg').open && $('#dlg').dataset.view; if (v && !C) { const [k, i] = v.split('|'), s = soundOn(); const d = $('#dlg'), a = document.activeElement?.dataset.n; view(k, i); (a ? $(`.stars [data-n="${a}"]`, d) : $('.hrt', d))?.focus(); void s; } };
// Avisa na hora e ignora toques repetidos enquanto o arquivo é montado.
let isSaving = false;
async function saving(f) {
  if (isSaving) return; isSaving = true; toast('Preparando o arquivo…'); await new Promise(r => setTimeout(r, 40));
  try { await f(); } catch (e) { console.error(e); toast('Não consegui montar o arquivo. Tente de novo.'); } finally { isSaving = false; }
}
// Sem download disponível: mostra a imagem para salvar com toque longo ou botão direito.
function holdImg(cs) { C = null; show('Salvar imagem', `<p>Segure o dedo na imagem (ou clique com o botão direito) e escolha salvar.</p><div class="hold">${cs.map((c, i) => `<img alt="Imagem ${i + 1}" src="${c.toDataURL('image/png')}">`).join('')}</div>`, 'save'); }
function findAll(q) {
  if (q.trim().length < 2) return '<p class="soft">Digite pelo menos 2 letras.</p>';
  const L = [['task', 'Tarefa', 'planner', x => x.date], ['imp', 'Prazo', 'important', x => x.date], ['goal', 'Meta', 'goals', x => x.due], ['movie', 'Filme ou série', 'movies', x => x.date], ['book', 'Livro', 'books', x => x.end || x.start], ['gym', 'Treino', 'gym', x => x.date], ['mem', 'Memória', 'mem', x => x.date]];
  const r = L.flatMap(([k, n, i, f]) => all(k).filter(x => hit(q, x.title, x.desc, x.author, x.genre, x.review, x.notes, x.text, x.cat, x.type, ...(x.groups || []), ...(x.ex || []).map(e => e.n))).map(x => ({ k, n, i, x, d: f(x) }))).sort((a, b) => (b.d || '').localeCompare(a.d || '')).slice(0, 40);
  return r.length ? `<ul class="found">${r.map(z => `<li><button data-act="${z.k === 'movie' || z.k === 'book' ? 'view' : 'edit'}" data-kind="${z.k}" data-id="${z.x.id}">${icon(z.i, 20)}<span><b>${esc(z.x.title || (z.x.groups || []).join(' + ') || 'Treino')}</b><small>${z.n}${z.d ? ' · ' + br(z.d) : ''}</small></span></button></li>`).join('')}</ul>` : '<p class="soft">Não encontrei nada com essas palavras.</p>';
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b || b.disabled) return; e.preventDefault();
  const r = b.getBoundingClientRect(); A[b.dataset.act]({ ...b.dataset }, { x: r.x + r.width / 2, y: r.y + r.height / 2 });
});
document.addEventListener('submit', e => { e.preventDefault(); if (e.target.dataset.quick) quickAdd(e.target); else if (C) submit(); });
document.addEventListener('input', e => {
  const t = e.target;
  if (t.id === 'q-all') $('#found').innerHTML = findAll(t.value);
  else if (t.dataset.q) { U.q[t.dataset.q] = t.value; paint(); }
  else if (C && t.dataset.f) { C.v[t.dataset.f] = t.dataset.num ? +t.value : t.value; if (t.type === 'range') t.nextElementSibling.textContent = t.value + '%'; $('#ferr').textContent = ''; draft(); }
  else if (C && t.dataset.row) { C.v[t.dataset.row][t.dataset.i][t.dataset.p] = t.value; draft(); }
});
document.addEventListener('change', async e => {
  const t = e.target, c = t.dataset.ch;
  if (c === 'set') { U[t.dataset.k] = t.value; keepUI(); render(); }
  else if (c === 'goday' && t.value) { U.day = t.value; render(); }
  else if (c === 'prog') { const n = +t.value; if (n === 100) { put('goal', t.dataset.id, { progress: 100, status: 'feita', doneAt: today() }); cheer(); } else put('goal', t.dataset.id, { progress: n, ...(S.goal.get(t.dataset.id).status === 'nao' ? { status: 'and' } : {}) }); }
  else if (t.id === 'f-file' && t.files[0]) takeImage(t.files[0]);
  else if (t.id === 'restore' && t.files[0]) restore(t.files[0]);
  else if (C && ['status', 'type', 'rep'].includes(t.dataset.f)) {
    const v = C.v, s = v.status;
    if (t.dataset.f === 'status' && C.kind === 'movie') { if (s === 'quero' && v.date === today()) v.date = ''; else if (s !== 'quero' && !v.date) v.date = today(); }
    if (t.dataset.f === 'status' && C.kind === 'book') { if (s === 'quero' && v.start === today()) v.start = ''; if (s === 'lendo' && !v.start) v.start = today(); if (s === 'fim' && !v.end) v.end = today(); if (s !== 'fim' && v.end === today()) v.end = ''; }
    const id = t.id; fields(); $('#' + id)?.focus(); draft();
  }
});
async function takeImage(f) { const c = C; try { const u = await shrink(f, 640); if (C === c && c) { C.v.cover = u; fields(); draft(); } } catch { $('#ferr').textContent = 'Não consegui abrir essa imagem. Tente em JPG ou PNG.'; } }
document.addEventListener('paste', e => { const f = [...(e.clipboardData?.files || [])].find(x => x.type.startsWith('image/')); if (f && C && F[C.kind].f.some(x => x[1] === 'cover')) { e.preventDefault(); takeImage(f); } });
async function restore(f) {
  try {
    const o = JSON.parse(await f.text()); if (o.app !== 'my2027' || !o.data) throw 0; let n = 0; const ps = [];
    for (const k of KINDS) for (const [id, v] of Object.entries(o.data[k] || {})) if (/^[\w-]+$/.test(id) && v && typeof v === 'object') { n++; const had = S[k].get(id)?.cover; if (v.cover?.startsWith?.('data:') && had && !had.startsWith('data:')) v.cover = had; else if (v.cover) v.cover = await keepImage(v.cover); if (JSON.stringify(S[k].get(id)) !== JSON.stringify(v)) { ps.push(put(k, id, v)); if (ps.length % 20 === 0) await Promise.all(ps); } }
    $('#dlg').close(); toast((await Promise.all(ps)).every(Boolean) ? `Cópia restaurada: ${pl(n, 'registro', 'registros')}.` : 'Parte da cópia não foi salva. Tente restaurar de novo.');
  } catch { toast('Esse arquivo não parece uma cópia do Journal.'); }
}
document.addEventListener('error', e => { if (e.target.tagName === 'IMG') e.target.remove(); }, true);
const dlg = $('#dlg');
dlg.addEventListener('close', () => { if (C && F[C.kind].d && JSON.stringify(C.v) !== JSON.stringify(C.base)) toast('Rascunho guardado. Ele volta quando você abrir de novo.'); else if (C && F[C.kind].d) LS.del(dkey()); C = null; delete dlg.dataset.view; });
addEventListener('hashchange', route);

/* ---------- início ---------- */
function chrome() {
  $('#nav').innerHTML = '<span id="pill"></span>' + SECT.map(([v, l]) => `<a href="#${v}" data-nav="${v}">${icon(v, 22)}<span>${l}</span></a>`).join('');
  const D = (v, l) => `<a href="#${v}" data-nav="${v}">${icon(v, 24)}<span>${l}</span></a>`;
  $('#dock').innerHTML = D('home', 'Início') + D('planner', 'Agenda') + `<button class="plus" data-act="add" aria-label="Registrar algo novo">${icon('plus', 28)}</button>` + D('recap', 'Resumo') + `<button data-act="menu">${icon('menu', 24)}<span>Menu</span></button>`;
  $('#find').innerHTML = icon('find', 20) + 'Buscar'; $('#find2').innerHTML = icon('find', 22);
  $('#snd').innerHTML = icon(soundOn() ? 'on' : 'off', 22); $('#snd').setAttribute('aria-label', soundOn() ? 'Desativar sons' : 'Ativar sons'); $('#gear').innerHTML = icon('gear', 22);
  nav();
}
const note = m => { const n = $('#notice'); n.hidden = !m; n.textContent = m || ''; };
store.onchange = () => render();
store.onstatus = (s, e) => {
  const sv = $('#saved');
  if (s === 'saving') sv.textContent = 'salvando…'; else if (s === 'saved') { sv.textContent = 'salvo'; }
  else if (s === 'slow') note('Ainda estou tentando alcançar seus dados. Confira a internet; o diário abre assim que ela voltar.');
  else if (s === 'ok') note('');
  else if (s === 'full') { sv.textContent = 'não salvo'; note('O armazenamento deste navegador está cheio e a última mudança não foi salva. Remova algumas imagens ou baixe uma cópia nos Ajustes.'); }
  else if (s === 'dead') note('Perdi a conexão com seus dados. Recarregue a página para continuar.');
  else if (s === 'error') { sv.textContent = 'não salvo'; toast(e?.code === 'quota_exceeded' ? 'O espaço do diário acabou. Apague registros antigos com imagem para continuar.' : 'Essa mudança não foi salva. Confira a internet e tente de novo.', null, null, 8000); }
};
// Abertura: um verso, palavra por palavra. Toque para pular.
const splash = $('#splash'), bye = () => { splash.classList.add('bye'); setTimeout(() => splash.remove(), calm.matches ? 0 : 550); };
splash.innerHTML = `<p>${U.lyric[0].split(' ').map((w, i) => `<span style="--i:${i}">${esc(w)}</span>`).join(' ')}</p><small>Taylor Swift, “${esc(U.lyric[1])}”</small>`;
splash.onclick = splash.onkeydown = bye; const wait = new Promise(r => setTimeout(r, calm.matches ? 900 : 2300));
document.addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key === 'k') { e.preventDefault(); if (ready) A.find(); } });
window.claude?.hot?.snapshot?.(() => ({ f: C && F[C.kind].d ? [C.kind, C.id, C.on] : null }));
chrome(); route();
initStore().then(async () => {
  ready = true; render(true); await Promise.race([wait, new Promise(r => splash.addEventListener('click', r))]); if (splash.isConnected) bye(); remind(); setInterval(clock, 1000); setInterval(remind, 15000);
  if (store.mode === 'local' && window.claude?.use) note('Este é o seu diário particular. Os registros ficam só neste navegador; baixe uma cópia nos Ajustes de vez em quando.');
  window.claude?.hot?.ready?.(d => { if (d?.f && !dlg.open) openForm(...[d.f[0], d.f[1], null, d.f[2]]); });
  if (!cfg('name') && !LS.get('my2027-asked')) { LS.set('my2027-asked', 1); if (!dlg.open) openForm('name', null, {}); }
  // Virou o mês (ou é o último dia): avisa que a revista saiu.
  const t = today(), ym = +t.slice(8) === dim(t.slice(0, 7)) ? t.slice(0, 7) : addM(t.slice(0, 7), -1);
  if (recMonths().includes(ym) && !(cfg('seen') || []).includes(ym) && !recapData(ym).empty) { setCfg('seen', [...(cfg('seen') || []), ym]); popup('Sua retrospectiva chegou', `O resumo de ${monthName(ym)} está pronto, feito com os seus registros.`, [['Ver agora', () => { U.rec = ym; go('recap'); }]], 'recap'); }
}).catch(e => { console.error(e); note('Algo deu errado ao abrir seus dados. Recarregue a página.'); });
