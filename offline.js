// Versão independente: dados no próprio aparelho (IndexedDB), funciona sem internet.
store.place = 'neste aparelho';
let idb = null;
const initLocal = initStore, writeLocal = write;
const chan = 'BroadcastChannel' in window ? new BroadcastChannel('journal') : null;
const openDB = () => new Promise((ok, no) => { const r = indexedDB.open('journal', 1); r.onupgradeneeded = () => r.result.createObjectStore('r'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
const readAll = () => new Promise((ok, no) => {
  const n = Object.fromEntries(KINDS.map(k => [k, new Map()])), r = idb.transaction('r').objectStore('r').openCursor();
  r.onsuccess = () => { const c = r.result; if (!c) { Object.assign(S, n); return ok(); } const i = c.key.indexOf('/'); n[c.key.slice(0, i)]?.set(c.key.slice(i + 1), c.value); c.continue(); }; r.onerror = () => no(r.error);
});
initStore = async function () {
  try { idb = await openDB(); await readAll(); } catch (e) { console.error(e); idb = null; return initLocal(); }
  store.mode = 'local'; navigator.storage?.persist?.().catch(() => { });
  if (chan) chan.onmessage = () => readAll().then(() => store.onchange());
};
write = function (kind, id, op) {
  if (!idb) return writeLocal(kind, id, op);
  store.onchange(); store.onstatus('saving');
  return new Promise(ok => {
    const v = S[kind].get(id), fail = () => { store.onstatus('full'); ok(false); };
    try {
      const t = idb.transaction('r', 'readwrite'), o = t.objectStore('r'); v ? o.put(v, kind + '/' + id) : o.delete(kind + '/' + id);
      t.oncomplete = () => { store.onstatus('saved'); chan?.postMessage(1); ok(true); }; t.onabort = fail;
    } catch (e) { console.error(e); fail(); }
  });
};

// Salvar: no iPad e no iPhone abre o menu Compartilhar; no computador, baixa.
const MIME = { png: 'image/png', pdf: 'application/pdf', json: 'application/json', ics: 'text/calendar' };
function download(files) { files.forEach((f, i) => setTimeout(() => { const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 20000); }, i * 300)); return 'ok'; }
async function share(files) {
  try { await navigator.share({ files }); return 'ok'; } catch (e) {
    if (e.name === 'AbortError') return 'no';
    if (e.name !== 'NotAllowedError') return download(files);
    return 'ask'; // o toque expirou enquanto o arquivo era montado
  }
}
async function saveMany(list) {
  const files = list.map(([n, d]) => new File([d], n, { type: MIME[n.split('.').pop()] || '' })), copy = files[0].name.endsWith('.json');
  const done = r => { if (r === 'ok' && copy) LS.set('journal-copia', today()); return r; };
  if (!(navigator.maxTouchPoints > 0 && matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files }))) return done(download(files));
  const r = await share(files); if (r !== 'ask') return done(r);
  C = null; show('Arquivo pronto', `<p>${copy ? 'Toque abaixo e escolha onde guardar a cópia.' : 'Toque abaixo e escolha para onde enviar.'}</p><button type="button" class="btn hot" id="shr">${icon('save', 20)}Salvar ou compartilhar</button>`, 'save');
  $('#shr').onclick = async () => { const s = await share(files); $('#dlg').close(); fileMsg(done(s === 'ask' ? download(files) : s)); };
  return 'wait';
}
saveFile = (n, d) => saveMany([[n, d]]);

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(e => console.error(e));
addEventListener('load', () => {
  const app = matchMedia('(display-mode: standalone)').matches || navigator.standalone, ios = /iPad|iPhone/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  // Os dados do Safari não passam para o app instalado: avisa antes de a pessoa começar a escrever.
  if (ios && !app) note('Antes de começar a escrever, instale: toque em Compartilhar e depois em Adicionar à Tela de Início. O que você anotar aqui no Safari não aparece no app instalado.');
  const last = LS.get('journal-copia'); if (!last) return LS.set('journal-copia', today());
  setTimeout(() => { if (KINDS.reduce((s, k) => s + S[k].size, 0) > 5 && diffD(last, today()) >= 30) popup('Hora de guardar uma cópia', 'Seus registros ficam só neste aparelho. Uma cópia por mês protege tudo.', [['Baixar cópia', () => A.backup()]], 'save'); }, 6000);
});
