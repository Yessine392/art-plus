// Génère offline.json : la liste des fichiers à mettre en cache pour le mode hors connexion.
// Usage : node scripts/offline-manifest.mjs   (à relancer après chaque ajout d’œuvres)
import { readdirSync, statSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('..', import.meta.url)).replace(/\\/g, '/');
const size = f => statSync(root + f).size;
const list = d => readdirSync(root + d).filter(f => /\.(jpe?g|png|webp)$/i.test(f)).sort().map(f => d + '/' + f);
const core = ['index.html', 'app.js', 'offline.js', 'catalog.js', 'catalog2.js', 'catalog3.js', 'catalog4.js', 'catalog5.js', 'catalog6.js', 'meta.js', 'recognizer.js',
  'worker.js', 'refs.json', 'vendor/opencv.js', 'manifest.webmanifest', 'icon-512.png', ...list('img/hero'), ...list('demo'), ...list('img/thumb')];
// Voix off (si présentes) : audio/manifest.json dans le cœur, les MP3 dans le pack téléchargeable
const hasAudio = existsSync(root + 'audio/manifest.json');
if (hasAudio) core.push('audio/manifest.json');
const audio = hasAudio ? readdirSync(root + 'audio', { withFileTypes: true }).filter(d => d.isDirectory()).map(d => d.name).sort()
  .flatMap(id => readdirSync(root + 'audio/' + id).filter(f => f.endsWith('.mp3')).sort((a, b) => parseInt(a) - parseInt(b)).map(f => `audio/${id}/${f}`)) : [];
const media = [...list('img'), ...audio];
const h = createHash('sha1');
for (const f of [...core, ...media]) h.update(f + ':' + size(f) + ':' + (f.endsWith('.js') || f.endsWith('.html') || f.endsWith('.json') ? readFileSync(root + f) : ''));
const out = {
  version: h.digest('hex').slice(0, 10), audio: audio.length,
  core, coreBytes: core.reduce((a, f) => a + size(f), 0),
  media: media.map(f => [f, size(f)]), mediaBytes: media.reduce((a, f) => a + size(f), 0)
};
writeFileSync(root + 'offline.json', JSON.stringify(out));
const sw = readFileSync(root + 'sw.js', 'utf8').replace(/const VERSION = '[^']*';/, `const VERSION = '${out.version}';`);
writeFileSync(root + 'sw.js', sw);
console.log('offline.json', out.version, 'core', core.length, (out.coreBytes / 1e6).toFixed(1) + ' Mo', 'media', media.length, '(dont audio ' + audio.length + ')', (out.mediaBytes / 1e6).toFixed(1) + ' Mo');
