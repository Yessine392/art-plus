/* Art+ — logique de l'application (accueil, scanner, lecteur d'histoires). */
{
const C = window.CATALOG, META = window.META || {};
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const norm = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const byId = id => C.find(w => w.id === id);
const FULL = [0, 0, 100, 100];
const isFull = r => !r || (r[0] === 0 && r[1] === 0 && r[2] === 100 && r[3] === 100);
const chapters = w => w.slides.filter(s => s.r).length;

/* ---------- Collection ---------- */
const grid = $('#grid'), q = $('#q'), chips = $('#chips');
const ERAS = ['Renaissance', 'XVIIe siècle', 'XVIIIe siècle', 'Néoclassicisme et romantisme', 'Réalisme et impressionnisme', 'Vers l’art moderne', 'Estampes japonaises'];
const startYear = w => +(String(w.year).match(/\d{4}/) || [9999])[0];
const SORTED = [...C].sort((a, b) => startYear(a) - startYear(b));
let era = '', museum = '';
/* Favoris et historique : stockés sur l'appareil (localStorage), rien n'est envoyé. */
const store = {
  get(k) { try { return JSON.parse(localStorage.getItem('artplus:' + k)) || []; } catch (e) { return []; } },
  set(k, v) { try { localStorage.setItem('artplus:' + k, JSON.stringify(v)); } catch (e) {} }
};
let favs = store.get('favs').filter(byId), recent = store.get('recent').filter(byId);
const HEART = '<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>';
function renderChips() {
  chips.innerHTML = [['', 'Toutes', C.length], ['♥', '♥ Mes favoris', favs.length], ...ERAS.map(e => [e, e, C.filter(w => w.era === e).length])]
    .map(([v, l, n]) => `<button data-era="${esc(v)}" aria-pressed="${v === era}">${esc(l)}<small>${n}</small></button>`).join('');
}
renderChips();
chips.addEventListener('click', e => { const b = e.target.closest('[data-era]'); if (!b) return; era = b.dataset.era; chips.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); renderGrid(); });
// Filtre « Je visite… » : musées classés par nombre d'œuvres
const museums = Object.entries(C.reduce((m, w) => { const k = w.museum + ', ' + w.city; m[k] = (m[k] || 0) + 1; return m; }, {})).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'fr'));
const msel = $('#museum');
msel.innerHTML = `<option value="">Tous les musées (${museums.length})</option>` + museums.map(([m, n]) => `<option value="${esc(m)}">${esc(m)} · ${n}</option>`).join('');
msel.addEventListener('change', () => { museum = msel.value; renderGrid(); });
$('#rand').addEventListener('click', () => { const l = visible(); const w = (l.length ? l : C)[Math.floor(Math.random() * (l.length || C.length))]; location.hash = 'oeuvre-' + w.id; });
function visible() {
  const t = norm(q.value.trim());
  return SORTED.filter(w => (!era || (era === '♥' ? favs.includes(w.id) : w.era === era)) && (!museum || w.museum + ', ' + w.city === museum) && (!t || norm([w.title, w.artist, w.year, w.museum, w.city, w.era].join(' ')).includes(t)));
}
function renderGrid() {
  const list = visible();
  grid.innerHTML = list.map(w => `<button class="work" data-id="${esc(w.id)}"><div class="ph"><img src="img/thumb/${esc(w.id)}.jpg" alt="${esc(w.title)}" loading="lazy"><span class="chip">${chapters(w)} détails</span>${favs.includes(w.id) ? `<span class="heart" aria-label="Favori">${HEART}</span>` : ''}</div><h3>${esc(w.title)}</h3><p>${esc(w.artist)} · ${esc(w.year)}</p><p>${esc(w.museum)}, ${esc(w.city)}</p></button>`).join('');
  $('#empty').textContent = era === '♥' && !favs.length ? 'Pas encore de favori. Touche le cœur en haut d’une histoire pour la garder ici.' : 'Aucune œuvre ne correspond. Essaie « Louvre », « Van Gogh » ou « 1830 ».';
  $('#empty').style.display = list.length ? 'none' : 'block';
}
function renderRecent() {
  $('#recent').hidden = !recent.length;
  $('#rrow').innerHTML = recent.map(id => { const w = byId(id); return `<button data-id="${esc(id)}"><img src="img/thumb/${esc(id)}.jpg" alt=""><span>${esc(w.title)}</span></button>`; }).join('');
}
$('#rrow').addEventListener('click', e => { const b = e.target.closest('[data-id]'); if (b) location.hash = 'oeuvre-' + b.dataset.id; });
q.addEventListener('input', renderGrid);
grid.addEventListener('click', e => { const b = e.target.closest('.work'); if (b) location.hash = 'oeuvre-' + b.dataset.id; });
renderGrid(); renderRecent();
function toast(msg) { let t = $('.toast'); if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); } t.textContent = msg; t.classList.add('on'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('on'), 2200); }

/* ---------- Moteur de vision (worker, repli sur le fil principal) ---------- */
const engine = {
  ready: null, w: null, seq: 0, pend: new Map(), main: null,
  init() {
    if (this.ready) return this.ready;
    this.ready = this.initWorker().catch(() => this.initMain());
    return this.ready;
  },
  initWorker() {
    return new Promise((res, rej) => {
      let w;
      try { w = new Worker('worker.js'); } catch (e) { return rej(e); }
      this.w = w;
      const to = setTimeout(() => rej(new Error('timeout')), 60000);
      w.onerror = e => { clearTimeout(to); this.w = null; rej(e); };
      w.onmessage = e => { const p = this.pend.get(e.data.id); if (!p) return; this.pend.delete(e.data.id); e.data.ok ? p.res(e.data) : p.rej(new Error(e.data.error)); };
      this.post('warmup').then(r => { clearTimeout(to); res(r); }, err => { clearTimeout(to); this.w = null; rej(err); });
    });
  },
  post(type, image) {
    const id = ++this.seq;
    return new Promise((res, rej) => { this.pend.set(id, { res, rej }); this.w.postMessage({ id, type, image }, image ? [image.data.buffer] : []); });
  },
  async initMain() {
    const load = src => new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s); });
    await load('vendor/opencv.js'); await load('recognizer.js');
    const c = await new Promise(res => { const iv = setInterval(() => { const c = window.cv; if (c && c.Mat && c.ORB && c.BFMatcher) { clearInterval(iv); if (typeof c.then === 'function') delete c.then; res(c); } }, 40); });
    const refs = await (await fetch('refs.json')).json();
    this.main = ArtRecognizer.create(c); refs.forEach(r => this.main.addPrecomputed(r));
    return { size: this.main.size };
  },
  async identify(image) {
    await this.init();
    if (this.w) return (await this.post('identify', image)).res;
    return this.main.identify(image);
  }
};
// Préchargement discret du moteur pendant que l'utilisateur lit l'accueil
const idle = window.requestIdleCallback || (f => setTimeout(f, 1500));
idle(() => engine.init().catch(() => {}));

/* ---------- Scanner ---------- */
const sheet = $('#scan'), view = $('#view'), video = $('#video'), shot = $('#shot'), fx = $('#fx'), pick = $('#pick');
const statusEl = $('#status'), result = $('#result'), shutter = $('#shutter'), finder = $('#finder');
let stream = null, busy = false, live = false, liveTimer = 0;
const DEMOS = ['delacroix-liberty', 'holbein-ambassadors', 'vermeer-girl-pearl', 'hokusai-great-wave', 'manet-olympia'];
$('#demos').insertAdjacentHTML('beforeend', DEMOS.map(id => `<button data-demo="${id}" style="background-image:url(demo/${id}.jpg)" aria-label="Photo de démo : ${esc(byId(id).title)}"></button>`).join(''));
function setStatus(kind, html) { statusEl.innerHTML = `<span class="dot ${kind}"></span>${html}`; }

function engineStatus() {
  setStatus('wait', 'Préparation du moteur de vision…');
  engine.init().then(r => { if (!busy) setStatus('ok', `Prêt · <b>${r.size || C.length} œuvres</b> dans le catalogue`); })
    .catch(() => setStatus('', 'Le moteur de vision n’a pas pu démarrer sur cet appareil. Parcours la collection.'));
}
async function openScan() {
  sheet.classList.add('on'); document.body.style.overflow = 'hidden';
  resetScan(); engineStatus();
  const ok = await startCam();
  if (!ok) $('#pickMsg').textContent = 'Prends une photo du tableau, de face ou de biais, de près ou de loin : la perspective est corrigée automatiquement.';
}
function closeScan() { stopCam(); sheet.classList.remove('on'); if (!$('#story').classList.contains('on')) document.body.style.overflow = ''; }
function resetScan() {
  busy = false; result.className = 'result'; result.innerHTML = ''; view.classList.remove('busy');
  shot.hidden = true; clearFx(); pick.hidden = !!stream; if (stream) { video.hidden = false; finder.hidden = false; shutter.hidden = false; live = true; }
}
async function startCam() {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return false;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 } }, audio: false });
  } catch (e) { stream = null; return false; }
  if (!sheet.classList.contains('on')) { stopCam(); return false; }
  video.srcObject = stream; await video.play().catch(() => {});
  video.hidden = false; finder.hidden = false; shutter.hidden = false; pick.hidden = true; live = true;
  liveLoop(); return true;
}
function stopCam() { live = false; clearTimeout(liveTimer); if (stream) stream.getTracks().forEach(t => t.stop()); stream = null; video.hidden = true; finder.hidden = true; shutter.hidden = true; }
async function liveLoop() {
  clearTimeout(liveTimer);
  if (!live || !stream) return;
  if (!busy && video.videoWidth) {
    const img = grab(video, video.videoWidth, video.videoHeight, 960);
    try {
      const r = await engine.identify(img.data);
      if (live && r.match) { live = false; showShot(img.canvas); await reveal(r, img.canvas); }
    } catch (e) { /* on réessaie au tour suivant */ }
  }
  liveTimer = setTimeout(liveLoop, 700);
}
function grab(src, w, h, max) {
  const s = Math.min(1, max / Math.max(w, h)), c = document.createElement('canvas');
  c.width = Math.round(w * s); c.height = Math.round(h * s);
  const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(src, 0, 0, c.width, c.height);
  const d = x.getImageData(0, 0, c.width, c.height);
  return { canvas: c, data: { data: d.data, width: d.width, height: d.height } };
}
function showShot(c) {
  shot.width = c.width; shot.height = c.height; shot.getContext('2d').drawImage(c, 0, 0);
  shot.hidden = false; video.hidden = true; finder.hidden = true; pick.hidden = true; shutter.hidden = true;
}
async function analyze(src, w, h) {
  if (busy) return; busy = true; live = false;
  const img = grab(src, w, h, 1280);
  showShot(img.canvas); clearFx(); result.className = 'result';
  view.classList.add('busy'); setStatus('wait', 'Analyse des points remarquables…');
  try {
    const r = await engine.identify(img.data);
    await reveal(r, img.canvas);
  } catch (e) {
    view.classList.remove('busy'); busy = false;
    setStatus('', 'Le moteur de vision est indisponible ici. Tu peux parcourir la collection.');
  }
}
function fit(cw, ch) { // position de l'image (object-fit: contain) dans la vue
  const W = view.clientWidth, H = view.clientHeight, s = Math.min(W / cw, H / ch);
  return { s, ox: (W - cw * s) / 2, oy: (H - ch * s) / 2, W, H };
}
function clearFx() { const x = fx.getContext('2d'); x.clearRect(0, 0, fx.width, fx.height); }
function reveal(r, canvas) {
  busy = true; view.classList.remove('busy');
  const dpr = window.devicePixelRatio || 1, f = fit(canvas.width, canvas.height);
  fx.width = f.W * dpr; fx.height = f.H * dpr;
  const x = fx.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0);
  const P = ([a, b]) => [f.ox + a * f.s, f.oy + b * f.s];
  const acc = getComputedStyle(document.documentElement).getPropertyValue('--acc').trim() || '#ff5a47';
  const kp = r.kp || [], t0 = performance.now(), dur = 900;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  return new Promise(done => {
    const frame = now => {
      const k = reduce ? 1 : Math.min(1, (now - t0) / dur);
      x.clearRect(0, 0, f.W, f.H);
      x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(0, 0, f.W, f.H);
      const n = Math.floor(kp.length * k);
      for (let i = 0; i < n; i++) { const [a, b] = P(kp[i]); x.beginPath(); x.arc(a, b, 2.2, 0, 7); x.fillStyle = r.match ? acc : '#9a9aa2'; x.fill(); }
      if (k >= 1 && r.match && r.best.corners) {
        x.beginPath(); r.best.corners.forEach((c, i) => { const [a, b] = P(c); i ? x.lineTo(a, b) : x.moveTo(a, b); }); x.closePath();
        x.lineWidth = 3; x.strokeStyle = '#fff'; x.shadowColor = acc; x.shadowBlur = 16; x.stroke(); x.shadowBlur = 0;
        x.fillStyle = 'rgba(255,255,255,.08)'; x.fill();
      }
      if (k < 1) requestAnimationFrame(frame); else { showResult(r); done(); }
    };
    requestAnimationFrame(frame);
  });
}
function showResult(r) {
  const w = r.match && byId(r.match);
  if (w) {
    setStatus('ok', `Reconnu en <b>${(r.ms / 1000).toFixed(1).replace('.', ',')} s</b> · ${r.best.inliers} points concordants sur ${r.keypoints}`);
    result.innerHTML = `<img src="img/thumb/${esc(w.id)}.jpg" alt=""><div class="t"><h4>${esc(w.title)}</h4><p>${esc(w.artist)} · ${esc(w.year)} · ${esc(w.museum)}</p></div><a class="btn pri" href="#oeuvre-${esc(w.id)}">Lire l’histoire</a><button class="btn ghost" data-retry style="color:#fff;border-color:rgb(255 255 255/.25)">Rescanner</button>`;
  } else {
    setStatus('', `${r.keypoints} points analysés, aucune œuvre du catalogue ne correspond.`);
    result.innerHTML = `<div class="t"><h4>Œuvre non reconnue</h4><p>Elle n’est peut-être pas encore dans la collection, ou la photo est floue ou trop sombre. Cadre le tableau en entier et réessaie.</p></div><button class="btn pri" data-retry>Réessayer</button>`;
  }
  result.classList.add('on');
}
result.addEventListener('click', e => { if (e.target.closest('[data-retry]')) { resetScan(); engineStatus(); if (stream) liveLoop(); } });
function fromFile(file) {
  if (!file) return;
  const url = URL.createObjectURL(file), im = new Image();
  im.onload = () => { analyze(im, im.naturalWidth, im.naturalHeight); URL.revokeObjectURL(url); };
  im.onerror = () => setStatus('', 'Ce fichier n’est pas une image lisible.');
  im.src = url;
}
$('#cam').addEventListener('change', e => { fromFile(e.target.files[0]); e.target.value = ''; });
$('#file').addEventListener('change', e => { fromFile(e.target.files[0]); e.target.value = ''; });
$('#demos').addEventListener('click', e => {
  const b = e.target.closest('[data-demo]'); if (!b) return;
  const im = new Image(); im.onload = () => analyze(im, im.naturalWidth, im.naturalHeight); im.src = `demo/${b.dataset.demo}.jpg`;
});
shutter.addEventListener('click', () => { if (video.videoWidth) analyze(video, video.videoWidth, video.videoHeight); });
view.addEventListener('dragover', e => e.preventDefault());
view.addEventListener('drop', e => { e.preventDefault(); fromFile(e.dataTransfer.files[0]); });
$('#scanClose').addEventListener('click', () => { location.hash = 'accueil'; });

/* ---------- Lecteur d'histoires ---------- */
const story = $('#story'), frame = $('#frame'), pic = $('#pic'), spot = $('#spot'), track = $('#track'), prog = $('#prog'), hots = $('#hots');
let W = null, cur = -1, meta = null;
function capHTML(w, s, i) {
  if (s.t === 'cover') return `<div class="cap"><p class="big">${esc(w.title)}</p><p class="by">${esc(w.artist)}, ${esc(w.year)}</p><p class="hook">${esc(w.hook)}</p><p class="go">Glisse ou touche à droite pour commencer <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14M13 6l6 6-6 6"/></svg></p></div>`;
  if (s.t === 'end') return `<div class="cap"><p class="k">À retenir</p><ul>${s.points.map(p => `<li>${esc(p)}</li>`).join('')}</ul><dl><dt>Technique</dt><dd>${esc(w.medium)}</dd><dt>Dimensions</dt><dd>${esc(w.size)}</dd><dt>Où la voir</dt><dd>${esc(w.museum)}, ${esc(w.city)}</dd></dl><div class="row"><button class="btn" data-go="0">Revoir</button><a class="btn pri" href="#scan">Scanner une autre œuvre</a><a class="btn" href="${esc(w.source)}" target="_blank" rel="noopener">Source de l’image</a></div></div>`;
  return `<div class="cap"><p class="k">${esc(s.k)} · ${i}/${w.slides.length - 2}</p><h3>${esc(s.h)}</h3><p>${esc(s.p)}</p></div>`;
}
function openStory(id) {
  const w = byId(id); if (!w) return;
  closeScan();
  W = w; meta = META[id] || { w: 2400, h: 2400, deep: '#111' }; cur = -1;
  story.classList.add('on'); document.body.style.overflow = 'hidden';
  frame.style.setProperty('--deep', meta.deep);
  $('#amb').style.backgroundImage = `url(img/thumb/${id}.jpg)`;
  pic.style.width = meta.w + 'px'; pic.style.height = meta.h + 'px';
  pic.src = `img/thumb/${id}.jpg`;
  const full = new Image(); full.onload = () => { if (W === w) pic.src = full.src; }; full.src = `img/${id}.jpg`;
  $('#av').src = `img/thumb/${id}.jpg`; $('#miniImg').src = `img/thumb/${id}.jpg`;
  recent = [id, ...recent.filter(x => x !== id)].slice(0, 8); store.set('recent', recent); renderRecent();
  $('#favBtn').setAttribute('aria-pressed', favs.includes(id));
  $('#stitle').textContent = w.title; $('#sby').textContent = `${w.artist} · ${w.year}`;
  prog.innerHTML = w.slides.map(() => '<i></i>').join('');
  let n = 0; track.innerHTML = w.slides.map(s => capHTML(w, s, s.r ? ++n : n)).join('');
  track.scrollLeft = 0;
  $('#snd').hidden = !hasVoice(w.id);
  apply(0, true);
}
function closeStory() { stopVoice(); story.classList.remove('on'); W = null; if (!sheet.classList.contains('on')) document.body.style.overflow = ''; }
function focal(i) { // zone visible entre l'en-tête et la légende de la slide i
  const Fw = frame.clientWidth, Fh = frame.clientHeight, top = 92;
  const cap = track.children[i];
  let capH = Fh * 0.4;
  if (cap && cap.firstElementChild) {
    const a = cap.firstElementChild.getBoundingClientRect(), b = cap.lastElementChild.getBoundingClientRect();
    capH = Math.max(Fh * 0.3, b.bottom - a.top + 56);
  }
  return { x: 0, y: top, w: Fw, h: Math.max(140, Fh - capH - top), Fw, Fh };
}
function apply(i, instant) {
  if (!W) return;
  i = Math.max(0, Math.min(W.slides.length - 1, i));
  const s = W.slides[i], r = s.r || FULL, full = isFull(r), f = focal(i);
  const rx = r[0] / 100 * meta.w, ry = r[1] / 100 * meta.h, rw = r[2] / 100 * meta.w, rh = r[3] / 100 * meta.h;
  const pad = full ? 0.98 : 0.84;
  const k = Math.min(1.6, f.w * pad / rw, f.h * pad / rh);
  const tx = f.x + f.w / 2 - k * (rx + rw / 2), ty = f.y + f.h / 2 - k * (ry + rh / 2);
  if (instant) { pic.style.transition = 'none'; spot.style.transition = 'none'; }
  pic.style.transform = `translate(${tx}px,${ty}px) scale(${k})`;
  Object.assign(spot.style, { left: tx + k * rx - 6 + 'px', top: ty + k * ry - 6 + 'px', width: k * rw + 12 + 'px', height: k * rh + 12 + 'px' });
  spot.classList.toggle('on', !full);
  if (instant) { void pic.offsetWidth; pic.style.transition = ''; spot.style.transition = ''; }
  $('#mini').style.opacity = full ? 0 : 1;
  Object.assign($('#miniBox').style, { left: r[0] + '%', top: r[1] + '%', width: r[2] + '%', height: r[3] + '%' });
  [...prog.children].forEach((b, j) => { b.className = j < i ? 'done' : j === i ? 'cur' : ''; });
  // Points cliquables sur la couverture et la fin : chaque détail de l'histoire
  hots.innerHTML = s.t === 'cover' ? W.slides.map((d, j) => {
    if (!d.r || isFull(d.r)) return '';
    const cx = tx + k * (d.r[0] + d.r[2] / 2) / 100 * meta.w, cy = ty + k * (d.r[1] + d.r[3] / 2) / 100 * meta.h;
    return `<button data-go="${j}" style="left:${cx}px;top:${cy}px;animation-delay:${0.9 + j * 0.05}s" aria-label="${esc(d.h)}">${j}</button>`;
  }).join('') : '';
  const changed = i !== cur;
  cur = i;
  if (changed) playVoice(i);
}
function go(i) { if (!W) return; i = Math.max(0, Math.min(W.slides.length - 1, i)); track.scrollTo({ left: i * track.clientWidth, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); if (Math.abs(track.scrollLeft - i * track.clientWidth) < 2) apply(i); }
track.addEventListener('scroll', () => { const i = Math.round(track.scrollLeft / Math.max(1, track.clientWidth)); if (i !== cur) apply(i); }, { passive: true });
$('#tp').addEventListener('click', () => go(cur - 1));
$('#tn').addEventListener('click', () => go(cur + 1));
$('#prev').addEventListener('click', () => go(cur - 1));
$('#next').addEventListener('click', () => go(cur + 1));
story.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) go(+b.dataset.go); });
$('#storyClose').addEventListener('click', () => { location.hash = 'collection'; });
$('#favBtn').addEventListener('click', () => {
  if (!W) return; const on = !favs.includes(W.id);
  favs = on ? [W.id, ...favs] : favs.filter(x => x !== W.id); store.set('favs', favs);
  $('#favBtn').setAttribute('aria-pressed', on); renderChips(); renderGrid();
  toast(on ? 'Ajoutée à tes favoris' : 'Retirée de tes favoris');
});
$('#shareBtn').addEventListener('click', async () => {
  if (!W) return;
  const url = location.origin + location.pathname + '#oeuvre-' + W.id, text = `${W.title}, ${W.artist} : ${W.hook}`;
  try {
    if (navigator.share) await navigator.share({ title: W.title + ' · Art+', text, url });
    else { await navigator.clipboard.writeText(text + ' ' + url); toast('Lien copié'); }
  } catch (e) { if (e && e.name !== 'AbortError') toast('Partage impossible'); }
});
const frameRO = new ResizeObserver(() => { if (W) { track.scrollLeft = cur * track.clientWidth; apply(cur, true); } });
frameRO.observe(frame);
document.addEventListener('keydown', e => {
  if (story.classList.contains('on')) {
    if (e.key === 'ArrowRight') { e.preventDefault(); go(cur + 1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); go(cur - 1); }
    else if (e.key === 'Escape') location.hash = 'collection';
  } else if (sheet.classList.contains('on') && e.key === 'Escape') location.hash = 'accueil';
});

/* ---------- Voix off (MP3 pré-générés hors ligne, aucun appel IA dans l'app) ---------- */
const voice = new Audio(); voice.preload = 'auto';
let VOICES = {}, voiceOn = localStorage.getItem('artplus-voice') !== '0', voiceTimer = 0;
fetch('audio/manifest.json').then(r => r.ok ? r.json() : null).then(m => { VOICES = (m && m.works) || {}; if (W) { $('#snd').hidden = !hasVoice(W.id); playVoice(cur); } }).catch(() => {});
function hasVoice(id) { const v = VOICES[id]; const w = byId(id); return !!(v && w && v.length === w.slides.length && v.every(Boolean)); }
function setProg(p) { const b = prog.children[cur]; if (b) b.style.setProperty('--p', p); }
function stopVoice() { clearTimeout(voiceTimer); voice.pause(); story.classList.remove('voice'); }
function playVoice(i) {
  stopVoice(); const snd = $('#snd'); snd.setAttribute('aria-pressed', voiceOn);
  if (!W || !voiceOn || !hasVoice(W.id) || !story.classList.contains('on')) return;
  story.classList.add('voice'); setProg(0);
  voice.src = `audio/${W.id}/${i}.mp3?v=${VOICES[W.id][i]}`;
  voice.play().catch(() => { story.classList.remove('voice'); });
  const nx = W.slides.length > i + 1 ? `audio/${W.id}/${i + 1}.mp3?v=${VOICES[W.id][i + 1]}` : null;
  if (nx) fetch(nx).catch(() => {}); // précharge la slide suivante
}
voice.addEventListener('timeupdate', () => { if (voice.duration) setProg(voice.currentTime / voice.duration); });
voice.addEventListener('ended', () => { setProg(1); const at = cur; if (W && cur < W.slides.length - 1) voiceTimer = setTimeout(() => { if (W && cur === at && voiceOn) go(cur + 1); }, 900); });
$('#snd').addEventListener('click', () => { voiceOn = !voiceOn; localStorage.setItem('artplus-voice', voiceOn ? '1' : '0'); playVoice(cur); });
document.addEventListener('visibilitychange', () => { if (document.hidden) stopVoice(); });

/* ---------- Navigation par ancre ---------- */
function route() {
  const h = location.hash.slice(1);
  if (h === 'scan') { closeStory(); if (!sheet.classList.contains('on')) openScan(); return; }
  if (sheet.classList.contains('on')) closeScan();
  if (h.startsWith('oeuvre-') && byId(h.slice(7))) { if (!W || W.id !== h.slice(7)) openStory(h.slice(7)); return; }
  closeStory();
}
window.addEventListener('hashchange', route);
route();
}
