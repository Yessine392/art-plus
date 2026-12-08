/* Art+ — mode hors connexion : enregistrement du service worker et téléchargement du catalogue HD. */
(() => {
  const $ = s => document.querySelector(s);
  const box = $('#offline'), btn = $('#offBtn'), bar = $('#offBar'), txt = $('#offTxt'), del = $('#offDel'), pill = $('#netPill');
  const MEDIA = 'artplus-media';
  const mo = b => (b / 1e6).toLocaleString('fr-FR', { maximumFractionDigits: b < 1e7 ? 1 : 0 }) + ' Mo';
  let man = null, running = false;
  const abs = f => new URL(f, location.href).href;

  // Pastille réseau dans l’en-tête
  const net = () => { pill.hidden = navigator.onLine; };
  addEventListener('online', net); addEventListener('offline', net); net();

  const supported = 'serviceWorker' in navigator && 'caches' in window && location.protocol !== 'file:';
  if (!supported) { box.dataset.state = 'unsupported'; txt.textContent = 'Le mode hors connexion n’est pas disponible dans ce navigateur ou dans cet aperçu. Il fonctionne sur la version en ligne et dans l’application installée.'; btn.hidden = true; return; }

  navigator.serviceWorker.ready.then(() => refresh());
  navigator.serviceWorker.register('sw.js').then(() => refresh()).catch(() => {
    box.dataset.state = 'unsupported'; btn.hidden = true;
    txt.textContent = 'Le mode hors connexion n’est pas disponible dans cet aperçu. Il fonctionne sur la version en ligne et dans l’application installée.';
  });

  async function getManifest() {
    if (man) return man;
    try { man = await (await fetch('offline.json', { cache: 'no-store' })).json(); }
    catch { man = null; }
    return man;
  }

  async function status() {
    const m = await getManifest(); if (!m) return null;
    const c = await caches.open(MEDIA), have = new Set((await c.keys()).map(r => r.url));
    const isImg = f => f.startsWith('img/');
    let n = 0, files = 0, bytes = 0;
    for (const [f, b] of m.media) if (have.has(abs(f))) { files++; bytes += b; if (isImg(f)) n++; }
    return { m, n, total: m.media.filter(([f]) => isImg(f)).length, complete: files >= m.media.length, bytes };
  }

  async function refresh() {
    if (running) return;
    const s = await status();
    if (!s) { txt.textContent = 'Connecte-toi une première fois pour préparer le mode hors connexion.'; return; }
    const pct = Math.round(s.n / s.total * 100);
    bar.style.setProperty('--p', pct + '%');
    const app = 'L’application, le moteur de reconnaissance et les vignettes sont déjà enregistrés (' + mo(s.m.coreBytes) + ').';
    if (s.complete) {
      box.dataset.state = 'done'; btn.hidden = true; del.hidden = false;
      txt.innerHTML = `<b>Tout est prêt, même sans réseau.</b> ${s.total} œuvres en haute définition${s.m.audio ? ' et leurs voix off' : ''} enregistrées sur cet appareil (${mo(s.bytes)}).`;
    } else {
      box.dataset.state = s.n ? 'partial' : 'idle'; btn.hidden = false; del.hidden = !s.n;
      btn.textContent = s.n ? `Compléter le téléchargement` : `Télécharger les ${s.total} œuvres en HD${s.m.audio ? ' + voix off' : ''} (${mo(s.m.mediaBytes)})`;
      txt.innerHTML = `${app} ${s.n ? `${s.n} œuvres sur ${s.total} sont aussi disponibles en HD.` : 'Sans téléchargement, les histoires s’affichent hors connexion avec des images moins nettes.'}`;
    }
  }

  async function download() {
    if (running) return;
    const m = await getManifest(); if (!m) return;
    running = true; btn.disabled = true; del.hidden = true; box.dataset.state = 'busy';
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
    const c = await caches.open(MEDIA);
    const have = new Set((await c.keys()).map(r => r.url));
    const todo = m.media.filter(([f]) => !have.has(abs(f)));
    const total = todo.reduce((a, [, b]) => a + b, 0);
    let done = 0, ok = 0, failed = 0;
    const show = () => {
      const pct = total ? Math.round(done / total * 100) : 100;
      bar.style.setProperty('--p', pct + '%');
      btn.textContent = `Téléchargement… ${pct} %`;
      txt.textContent = `${ok} / ${todo.length} fichiers · ${mo(done)} sur ${mo(total)}`;
    };
    show();
    const queue = [...todo];
    const worker = async () => {
      while (queue.length) {
        const [f, b] = queue.shift();
        try { const r = await fetch(f, { cache: 'no-cache' }); if (!r.ok) throw 0; await c.put(f, r); ok++; }
        catch { failed++; }
        done += b; show();
      }
    };
    await Promise.all([worker(), worker(), worker(), worker()]);
    running = false; btn.disabled = false;
    await refresh();
    if (failed) txt.innerHTML += ` <b>${failed} image${failed > 1 ? 's n’ont' : ' n’a'} pas pu être téléchargée${failed > 1 ? 's' : ''}.</b> Vérifie ta connexion et relance.`;
  }

  async function clear() {
    await caches.delete(MEDIA);
    await refresh();
  }

  btn.addEventListener('click', download);
  del.addEventListener('click', clear);
})();
