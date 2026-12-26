// Dados. Na página publicada: banco privado de cada pessoa (data/users/<id>).
// Fora dela (arquivo aberto no navegador): localStorage.
const KINDS = ['task', 'goal', 'movie', 'book', 'gym', 'imp', 'mem', 'day', 'cfg'];
const S = Object.fromEntries(KINDS.map(k => [k, new Map()]));
const LS = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } },
  del(k) { try { localStorage.removeItem(k); } catch { /* sem armazenamento */ } },
};
const store = { mode: 'load', base: '', db: null, assets: Promise.resolve(null), downloads: Promise.resolve(null), queue: new Map(), onchange() { }, onstatus() { } };
const LKEY = 'my2027-data';
const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

function saveLocal() {
  const o = {};
  for (const k of KINDS) o[k] = Object.fromEntries(S[k]);
  return LS.set(LKEY, o);
}
function loadLocal() {
  const o = LS.get(LKEY, {});
  for (const k of KINDS) S[k] = new Map(Object.entries(o[k] || {}));
}
async function initStore() {
  const cap = n => window.claude?.use ? Promise.resolve(claude.use(n)).catch(() => null) : Promise.resolve(null);
  store.assets = cap('assets'); store.downloads = cap('downloads');
  const [db, user] = await Promise.all([cap('db'), cap('user')]);
  // Só usa o banco quem pode gravar nele; os demais visitantes ganham um diário no próprio navegador.
  const may = db && user && ((await user.isOwner()) || (await user.can('data.write')) || (await user.canEdit()));
  const uid = may ? await user.id() : null;
  if (!uid) {
    loadLocal(); store.mode = 'local';
    addEventListener('storage', e => { if (e.key === LKEY) { loadLocal(); store.onchange(); } });
    return;
  }
  store.db = db; store.base = `data/users/${uid}/lists/`;
  await new Promise(done => {
    const seen = new Set(), slow = setTimeout(() => store.onstatus('slow'), 10000);
    for (const k of KINDS) {
      db.collection(store.base + k).onSnapshot(q => {
        S[k] = new Map(q.docs.map(d => [d.id, d.data()]));
        if (!q.metadata.fromCache) seen.add(k);
        if (seen.size === KINDS.length && store.mode === 'load') { clearTimeout(slow); store.mode = 'db'; store.onstatus('ok'); done(); }
        else if (store.mode === 'db') store.onchange();
      }, e => { clearTimeout(slow); store.onstatus('dead', e); });
    }
  });
}
// Grava só os campos do patch; uma escrita por vez em cada registro.
function put(kind, id, patch) {
  const had = S[kind].has(id);
  S[kind].set(id, { ...S[kind].get(id), ...patch });
  return write(kind, id, ref => had ? ref.update(patch) : ref.set(patch));
}
function drop(kind, id) {
  S[kind].delete(id);
  return write(kind, id, ref => ref.delete());
}
function write(kind, id, op) {
  store.onchange();
  if (store.mode === 'local') {
    const ok = saveLocal(); store.onstatus(ok ? 'saved' : 'full');
    return Promise.resolve(ok);
  }
  const path = store.base + kind + '/' + id;
  store.onstatus('saving');
  const p = (store.queue.get(path) || Promise.resolve()).then(async () => {
    const ref = store.db.doc(path);
    try { await op(ref); } catch (e) {
      if (e?.code !== 'unavailable') throw e;
      await new Promise(r => setTimeout(r, 700 + Math.random() * 800)); await op(ref);
    }
  }).then(() => true, e => { store.onstatus('error', e); return false; });
  store.queue.set(path, p);
  p.then(ok => { if (store.queue.get(path) === p) store.queue.delete(path); if (ok && !store.queue.size) store.onstatus('saved'); });
  return p;
}
const cfg = k => S.cfg.get(k)?.v;
const setCfg = (k, v) => put('cfg', k, { v });

// Imagens
const imgSrc = c => !c ? '' : c.startsWith('data:image/') ? c : /^[\w-]+$/.test(c) ? '/_blob/' + c : '';
async function shrink(file, max, q = .82) {
  const url = URL.createObjectURL(file);
  try {
    const im = new Image(); im.src = url; await im.decode();
    const s = Math.min(1, max / Math.max(im.width, im.height)), c = document.createElement('canvas');
    c.width = Math.max(1, im.width * s); c.height = Math.max(1, im.height * s);
    const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', q);
  } finally { URL.revokeObjectURL(url); }
}
function dataBlob(u) {
  const b = atob(u.split(',')[1]), a = new Uint8Array(b.length);
  for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i);
  return new Blob([a], { type: u.slice(5, u.indexOf(';')) });
}
async function keepImage(u) {
  if (!u || !u.startsWith('data:') || store.mode !== 'db') return u;
  const as = await Promise.race([store.assets, new Promise(r => setTimeout(r, 8000, null))]);
  if (!as) return shrink(dataBlob(u), 320, .7);
  return (await as.upload(dataBlob(u))).id;
}
// Traz para dentro da cópia uma imagem guardada na conta.
async function packImage(c) {
  if (!c || c.startsWith('data:')) return c;
  const im = new Image(); im.src = imgSrc(c); await im.decode();
  const k = document.createElement('canvas'); k.width = im.width; k.height = im.height; k.getContext('2d').drawImage(im, 0, 0); return k.toDataURL('image/jpeg', .88);
}
async function dropImage(c) {
  if (!c || c.startsWith('data:') || store.mode !== 'db') return;
  try { await (await store.assets)?.delete(c); } catch { /* a imagem órfã não atrapalha */ }
}
// Baixar arquivo: 'ok' | 'no' (recusado) | 'off' (indisponível)
async function saveFile(filename, data) {
  if (!window.claude?.use) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(data instanceof Blob ? data : new Blob([data])); a.download = filename; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000); return 'ok';
  }
  const d = await store.downloads; if (!d) return 'off';
  try { await d.save({ filename, data }); return 'ok'; } catch (e) { return ['declined', 'rate_limited'].includes(e?.code) ? 'no' : 'off'; }
}
