/* Art+ — reconnaissance d'œuvres SANS IA.
 * Vision par ordinateur classique : points d'intérêt ORB (FAST + BRIEF orienté),
 * appariement par distance de Hamming avec test du ratio de Lowe,
 * puis vérification géométrique par homographie RANSAC.
 * Aucun réseau de neurones, aucun modèle entraîné, aucune API : tout tourne sur l'appareil.
 */
(function (root) {
  const Q_MAX = 900;     // taille max de la photo analysée (px)
  const REF_MAX = 700;   // taille max des images de référence (px)
  const MIN_INLIERS = 15;
  const REF_N = 300;     // points par œuvre de référence
  const Q_N = 800;      // points extraits de la photo
  const S1_N = 260;     // étape 1 : points de la photo comparés à tout le catalogue
  const S1_K = 10;      // étape 1 : nombre d'œuvres candidates retenues

  function toGray(cv, imageData, maxSide) {
    const rgba = cv.matFromImageData(imageData);
    const gray = new cv.Mat();
    cv.cvtColor(rgba, gray, cv.COLOR_RGBA2GRAY);
    rgba.delete();
    const s = Math.min(1, maxSide / Math.max(gray.cols, gray.rows));
    if (s < 1) {
      const r = new cv.Mat();
      cv.resize(gray, r, new cv.Size(Math.round(gray.cols * s), Math.round(gray.rows * s)), 0, 0, cv.INTER_AREA);
      gray.delete();
      return { mat: r, scale: s };
    }
    return { mat: gray, scale: 1 };
  }

  function features(cv, gray, n) {
    const orb = new cv.ORB(n);
    const kp = new cv.KeyPointVector(), des = new cv.Mat(), mask = new cv.Mat();
    orb.detectAndCompute(gray, mask, kp, des);
    const pts = [];
    for (let i = 0; i < kp.size(); i++) { const p = kp.get(i).pt; pts.push(p.x, p.y); }
    kp.delete(); mask.delete(); orb.delete();
    return { pts, des, w: gray.cols, h: gray.rows };
  }

  function create(cv) {
    const refs = [];
    const bf = new cv.BFMatcher(cv.NORM_HAMMING, false);

    function addReference(id, imageData) {
      const g = toGray(cv, imageData, REF_MAX);
      const f = features(cv, g.mat, REF_N);
      g.mat.delete();
      refs.push({ id, ...f });
    }

    // Index global : tous les descripteurs du catalogue dans une seule matrice.
    // Un seul appariement par photo, puis vote par œuvre et vérification géométrique des meilleures.
    let big = null, owner = null, local = null;
    function buildIndex() {
      if (big) big.delete();
      const all = new cv.MatVector(); owner = []; local = [];
      refs.forEach((r, k) => { all.push_back(r.des); for (let i = 0; i < r.des.rows; i++) { owner.push(k); local.push(i); } });
      big = new cv.Mat(); cv.vconcat(all, big); all.delete();
    }

    function verify(q, ref, pairs) {
      const good = pairs.length / 4;
      if (good < 8) return { inliers: 0, good, corners: null };
      const s = cv.matFromArray(good, 1, cv.CV_32FC2, pairs.filter((_, i) => i % 4 < 2));
      const d = cv.matFromArray(good, 1, cv.CV_32FC2, pairs.filter((_, i) => i % 4 >= 2));
      const mask = new cv.Mat();
      const H = cv.findHomography(s, d, cv.RANSAC, 6, mask);
      let inliers = 0, corners = null;
      if (!H.empty()) for (let i = 0; i < mask.rows; i++) inliers += mask.data[i];
      if (!H.empty() && inliers >= MIN_INLIERS) {
        const Hi = new cv.Mat(); cv.invert(H, Hi, cv.DECOMP_SVD);
        const h = Hi.data64F; corners = [];
        for (const [x, y] of [[0, 0], [ref.w, 0], [ref.w, ref.h], [0, ref.h]]) {
          const z = h[6] * x + h[7] * y + h[8];
          corners.push([(h[0] * x + h[1] * y + h[2]) / z, (h[3] * x + h[4] * y + h[5]) / z]);
        }
        Hi.delete();
      }
      s.delete(); d.delete(); mask.delete(); H.delete();
      return { inliers, good, corners };
    }

    function identify(imageData) {
      const t0 = Date.now();
      if (!big || owner.length !== refs.reduce((a, r) => a + r.des.rows, 0)) buildIndex();
      const g = toGray(cv, imageData, Q_MAX);
      const q = features(cv, g.mat, Q_N);
      g.mat.delete();
      const pairs = refs.map(() => []);
      if (q.des.rows >= 8) {
        // Étape 1 (tri rapide) : un échantillon des points de la photo contre tout le catalogue,
        // pour ne garder que les quelques œuvres candidates.
        const n1 = Math.min(q.des.rows, S1_N), step = q.des.rows / n1;
        const q1 = new cv.Mat(n1, 32, cv.CV_8U), qi = [];
        for (let i = 0; i < n1; i++) { const r = Math.floor(i * step); qi.push(r); q1.data.set(q.des.data.subarray(r * 32, r * 32 + 32), i * 32); }
        const votes = new Float32Array(refs.length);
        const mm1 = new cv.DMatchVectorVector();
        bf.knnMatch(q1, big, mm1, 2);
        for (let i = 0; i < mm1.size(); i++) {
          const m = mm1.get(i);
          if (m.size() < 2) continue;
          const a = m.get(0), b = m.get(1);
          if (a.distance < 0.85 * b.distance) votes[owner[a.trainIdx]] += 1;
        }
        mm1.delete(); q1.delete();
        const cand = Array.from(votes.keys()).sort((a, b) => votes[b] - votes[a]).slice(0, Math.min(S1_K, refs.length));
        // Étape 2 (précise) : tous les points de la photo, mais seulement contre les candidates.
        const sub = new cv.MatVector(), own2 = [], loc2 = [];
        cand.forEach(k => { sub.push_back(refs[k].des); for (let i = 0; i < refs[k].des.rows; i++) { own2.push(k); loc2.push(i); } });
        const small = new cv.Mat(); cv.vconcat(sub, small); sub.delete();
        const mm = new cv.DMatchVectorVector();
        bf.knnMatch(q.des, small, mm, 2);
        for (let i = 0; i < mm.size(); i++) {
          const m = mm.get(i);
          if (m.size() < 2) continue;
          const a = m.get(0), b = m.get(1);
          if (a.distance < 0.8 * b.distance) {
            const k = own2[a.trainIdx], j = loc2[a.trainIdx], ref = refs[k];
            pairs[k].push(q.pts[a.queryIdx * 2], q.pts[a.queryIdx * 2 + 1], ref.pts[j * 2], ref.pts[j * 2 + 1]);
          }
        }
        mm.delete(); small.delete();
      }
      q.des.delete();
      // Vote : on ne vérifie géométriquement que les 4 œuvres les plus citées
      const order = refs.map((r, k) => k).sort((a, b) => pairs[b].length - pairs[a].length);
      const ranking = order.map((k, rank) => ({ id: refs[k].id, ...(rank < 4 ? verify(q, refs[k], pairs[k]) : { inliers: 0, good: pairs[k].length / 4, corners: null }) }))
        .sort((a, b) => b.inliers - a.inliers);
      const best = ranking[0], second = ranking[1] || { inliers: 0 };
      const ok = best && best.inliers >= MIN_INLIERS && best.inliers >= 1.8 * second.inliers;
      const confidence = best ? Math.max(0, Math.min(1, (best.inliers - MIN_INLIERS / 2) / 60)) : 0;
      if (best && best.corners) best.corners = best.corners.map(([x, y]) => [x / g.scale, y / g.scale]);
      const kp = []; const step = Math.max(1, Math.floor(q.pts.length / 2 / 260));
      for (let i = 0; i < q.pts.length / 2; i += step) kp.push([q.pts[i * 2] / g.scale, q.pts[i * 2 + 1] / g.scale]);
      return { match: ok ? best.id : null, best, ranking: ranking.slice(0, 5), confidence, ms: Date.now() - t0, keypoints: q.pts.length / 2, kp };
    }

    // Empreintes pré-calculées hors ligne (build) : démarrage instantané, catalogue extensible
    function addPrecomputed(r) {
      const bin = typeof atob === 'function' ? Uint8Array.from(atob(r.des), c => c.charCodeAt(0)) : Uint8Array.from(Buffer.from(r.des, 'base64'));
      const des = cv.matFromArray(bin.length / 32, 32, cv.CV_8U, Array.from(bin));
      refs.push({ id: r.id, w: r.w, h: r.h, pts: r.pts, des });
    }

    function exportReference(id, imageData) {
      const g = toGray(cv, imageData, REF_MAX);
      const f = features(cv, g.mat, REF_N);
      g.mat.delete();
      let bin = ''; for (let i = 0; i < f.des.data.length; i++) bin += String.fromCharCode(f.des.data[i]);
      const out = { id, w: f.w, h: f.h, pts: f.pts.map(v => Math.round(v * 10) / 10),
        des: typeof btoa === 'function' ? btoa(bin) : Buffer.from(f.des.data).toString('base64') };
      f.des.delete();
      return out;
    }

    return { addReference, addPrecomputed, exportReference, identify, get size() { return refs.length; } };
  }

  const api = { create, MIN_INLIERS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.ArtRecognizer = api;
})(typeof self !== 'undefined' ? self : this);
