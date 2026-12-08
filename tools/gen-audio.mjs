#!/usr/bin/env node
/* Art+ — génère hors ligne les voix off des histoires avec ElevenLabs.
 * L'app ne fait aucun appel IA : elle lit seulement les MP3 produits ici.
 *
 *   ELEVENLABS_API_KEY=... node tools/gen-audio.mjs [--voice ID] [--only id1,id2] [--dry]
 *
 * Incrémental : audio/manifest.json garde un hash du texte de chaque slide ;
 * seules les slides nouvelles ou modifiées sont régénérées (nouvelles œuvres comprises).
 */
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto'; import vm from 'node:vm';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const args = process.argv.slice(2), opt = k => { const i = args.indexOf(k); return i < 0 ? null : args[i + 1]; };
const DRY = args.includes('--dry');
const MANIFEST = path.join(ROOT, 'audio', 'manifest.json');
const man = fs.existsSync(MANIFEST) ? JSON.parse(fs.readFileSync(MANIFEST, 'utf8')) : { voice: null, model: 'eleven_multilingual_v2', works: {} };
const VOICE = opt('--voice') || man.voice;
const MODEL = opt('--model') || man.model || 'eleven_multilingual_v2';
const FORMAT = 'mp3_44100_64';
const KEY = process.env.ELEVENLABS_API_KEY;
if (!DRY && (!KEY || !VOICE)) { console.error('Il faut ELEVENLABS_API_KEY et --voice <voice_id>'); process.exit(1); }

// Charge le catalogue comme le fait le navigateur (tous les catalog*.js référencés par index.html)
const ctx = { window: {} }; vm.createContext(ctx);
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
for (const [, f] of html.matchAll(/<script src="(catalog[^"]*\.js)"><\/script>/g)) vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), ctx);
const CATALOG = ctx.window.CATALOG;

const clean = s => String(s || '').replace(/\s+/g, ' ').replace(/(\d)-(\d)/g, '$1 à $2').trim();
const end = s => /[.!?…»]$/.test(s) ? s : s + '.';
export function narration(w, s) {
  if (s.t === 'cover') return clean(`${end(w.title)} ${w.artist}, ${end(w.year)} ${w.hook}`);
  if (s.t === 'end') return clean(`À retenir. ${(s.points || []).map(end).join(' ')} À voir : ${w.museum}, ${end(w.city)}`);
  return clean(`${end(s.h)} ${s.p}`);
}
const hash = t => crypto.createHash('sha1').update(`${VOICE}|${MODEL}|${t}`).digest('hex').slice(0, 10);

async function tts(text, prev, next) {
  for (let attempt = 1; ; attempt++) {
    const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${VOICE}?output_format=${FORMAT}`, {
      method: 'POST', headers: { 'xi-api-key': KEY, 'content-type': 'application/json', accept: 'audio/mpeg' },
      body: JSON.stringify({ text, model_id: MODEL, previous_text: prev || undefined, next_text: next || undefined, language_code: MODEL.includes('multilingual_v2') ? undefined : 'fr',
        voice_settings: { stability: 0.5, similarity_boost: 0.75, style: 0.15, use_speaker_boost: true, speed: 1.0 } })
    });
    if (r.ok) return Buffer.from(await r.arrayBuffer());
    const body = await r.text();
    if ((r.status === 429 || r.status >= 500) && attempt < 6) { await new Promise(z => setTimeout(z, 2000 * attempt)); continue; }
    throw new Error(`ElevenLabs ${r.status}: ${body.slice(0, 300)}`);
  }
}

const only = opt('--only') ? new Set(opt('--only').split(',')) : null;
let chars = 0, done = 0;
man.voice = VOICE; man.model = MODEL;
for (const w of CATALOG) {
  if (only && !only.has(w.id)) continue;
  const texts = w.slides.map(s => narration(w, s));
  const hs = texts.map(hash);
  const prevW = man.works[w.id] || [];
  fs.mkdirSync(path.join(ROOT, 'audio', w.id), { recursive: true });
  for (let i = 0; i < texts.length; i++) {
    const file = path.join(ROOT, 'audio', w.id, `${i}.mp3`);
    if (prevW[i] === hs[i] && fs.existsSync(file)) continue;
    chars += texts[i].length;
    if (DRY) continue;
    fs.writeFileSync(file, await tts(texts[i], texts[i - 1], texts[i + 1]));
    prevW[i] = hs[i]; done++;
    man.works[w.id] = hs.map((h, j) => prevW[j] === h ? h : null);
    fs.writeFileSync(MANIFEST, JSON.stringify(man, null, 1));
    process.stdout.write(`\r${w.id} ${i + 1}/${texts.length} · ${done} fichiers · ${chars} car.   `);
  }
  if (!DRY) { // supprime les slides en trop si une histoire a raccourci
    for (const f of fs.readdirSync(path.join(ROOT, 'audio', w.id))) if (+f.split('.')[0] >= texts.length) fs.unlinkSync(path.join(ROOT, 'audio', w.id, f));
    man.works[w.id] = hs; fs.writeFileSync(MANIFEST, JSON.stringify(man, null, 1));
  }
}
console.log(`\n${DRY ? 'À générer' : 'Généré'} : ${chars} caractères.`);
