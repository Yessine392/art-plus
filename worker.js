/* Art+ — worker de reconnaissance : la vision tourne hors du fil principal. */
importScripts('vendor/opencv.js', 'recognizer.js');
// opencv.js expose un objet « thenable » : on attend l'init par sondage puis on retire .then
function waitCv(g) {
  return new Promise(res => {
    const iv = setInterval(() => {
      const c = g.cv;
      if (c && c.Mat && c.ORB && c.BFMatcher) { clearInterval(iv); if (typeof c.then === 'function') delete c.then; res(c); }
    }, 40);
  });
}
let rec = null, booting = null;
function ready() {
  if (rec) return Promise.resolve(rec);
  return booting || (booting = (async () => {
    const c = await waitCv(self);
    const refs = await (await fetch('refs.json')).json();
    const r = ArtRecognizer.create(c);
    refs.forEach(x => r.addPrecomputed(x));
    rec = r; return r;
  })());
}
self.onmessage = async (e) => {
  const { id, type, image } = e.data;
  try {
    const r = await ready();
    if (type === 'warmup') return self.postMessage({ id, ok: true, size: r.size });
    self.postMessage({ id, ok: true, res: r.identify(image) });
  } catch (err) { self.postMessage({ id, ok: false, error: String(err && err.message || err) }); }
};
