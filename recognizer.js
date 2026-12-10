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
  const TABLES = 16;    // étape 1 : tables de hachage (morceaux de 16 bits)
  const S1_MAXD = 64;   // étape 1 : distance de Hamming maximale pour voter
  const S1_RATIO = 0.85; // étape 1 : test du ratio (meilleure œuvre contre la suivante)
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

    // Étape 1 : index par hachage (multi-index hashing) en JavaScript pur.
    // Chaque descripteur ORB (256 bits) est découpé en 16 morceaux de 16 bits ; deux descripteurs proches
    // partagent presque toujours au moins un morceau identique. On ne compare donc en distance de Hamming
    // que les descripteurs qui tombent dans les mêmes cases : rapide et léger, même avec des milliers d'œuvres.
    let idx = null;
    function buildIndex() {
      let n = 0; for (const r of refs) n += r.des.rows;
      const D = new Uint32Array(n * 8), owner = new Uint16Array(n);
      let o = 0;
      refs.forEach((r, k) => {
        const u8 = r.des.data; const v = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
        for (let i = 0; i < r.des.rows; i++, o++) { owner[o] = k; for (let w = 0; w < 8; w++) D[o * 8 + w] = v.getUint32(i * 32 + w * 4, true); }
      });
      const off = [], ent = [];
      for (let t = 0; t < TABLES; t++) {
        const w = t >> 1, sh = (t & 1) * 16;
        const cnt = new Uint32Array(65537);
        for (let i = 0; i < n; i++) cnt[((D[i * 8 + w] >>> sh) & 0xffff) + 1]++;
        for (let c = 1; c <= 65536; c++) cnt[c] += cnt[c - 1];
        const e = new Uint32Array(n), pos = cnt.slice(0, 65536);
        for (let i = 0; i < n; i++) e[pos[(D[i * 8 + w] >>> sh) & 0xffff]++] = i;
        off.push(cnt); ent.push(e);
      }
      idx = { n, D, owner, off, ent, stamp: new Uint32Array(n), tick: 0 };
    }
    function pop(x) { x -= (x >>> 1) & 0x55555555; x = (x & 0x33333333) + ((x >>> 2) & 0x33333333); return (((x + (x >>> 4)) & 0x0f0f0f0f) * 0x01010101) >>> 24; }
    function stage1(qd, nq) {
      const { D, owner, off, ent, stamp } = idx;
      const votes = new Float32Array(refs.length), q = new Uint32Array(8);
      const v = new DataView(qd.buffer, qd.byteOffset, qd.byteLength);
      for (let i = 0; i < nq; i++) {
        for (let w = 0; w < 8; w++) q[w] = v.getUint32(i * 32 + w * 4, true);
        const tk = ++idx.tick; let b1 = 999, b2 = 999, k1 = -1;
        for (let t = 0; t < TABLES; t++) {
          const key = (q[t >> 1] >>> ((t & 1) * 16)) & 0xffff, e = ent[t], end = off[t][key + 1];
          for (let p = off[t][key]; p < end; p++) {
            const j = e[p]; if (stamp[j] === tk) continue; stamp[j] = tk;
            const b = j * 8;
            const d = pop(q[0] ^ D[b]) + pop(q[1] ^ D[b + 1]) + pop(q[2] ^ D[b + 2]) + pop(q[3] ^ D[b + 3]) +
              pop(q[4] ^ D[b + 4]) + pop(q[5] ^ D[b + 5]) + pop(q[6] ^ D[b + 6]) + pop(q[7] ^ D[b + 7]);
            if (d < b1) { if (owner[j] !== k1) b2 = b1; b1 = d; k1 = owner[j]; } else if (d < b2 && owner[j] !== k1) b2 = d;
          }
        }
        if (k1 >= 0 && b1 <= S1_MAXD && b1 < S1_RATIO * b2) votes[k1] += 1;
      }
      return votes;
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
      if (!idx || idx.n !== refs.reduce((a, r) => a + r.des.rows, 0)) buildIndex();
      const g = toGray(cv, imageData, Q_MAX);
      const q = features(cv, g.mat, Q_N);
      g.mat.delete();
      const pairs = refs.map(() => []);
      if (q.des.rows >= 8) {
        // Étape 1 (tri rapide) : tous les points de la photo contre l'index par hachage du catalogue,
        // pour ne garder que les quelques œuvres candidates.
        const votes = stage1(q.des.data, q.des.rows);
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
