# Art+ · Scanner un tableau

Application web statique (PWA) : on photographie un tableau, il est reconnu **sans IA** (OpenCV.js, empreintes ORB + homographie, tout se passe dans le navigateur), puis son histoire s'affiche en slides façon stories, avec des zooms sur les détails.

- 100 œuvres, 881 slides (`catalog.js`, `catalog2.js`, `catalog3.js`)
- Empreintes précalculées : `refs.json`
- Aucune étape de build : déployer le dossier tel quel (Vercel : Framework « Other », pas de build command).

## Voix off

Chaque slide a une piste MP3 dans `audio/<id>/<n>.mp3`, générée **hors ligne** avec ElevenLabs (l'app ne fait que lire des fichiers). `audio/manifest.json` liste les pistes disponibles ; une œuvre sans pistes complètes n'affiche pas le bouton son.

```
ELEVENLABS_API_KEY=... node tools/gen-audio.mjs --voice <voice_id>   # incrémental, puis node scripts/offline-manifest.mjs
node tools/gen-audio.mjs --dry                                      # compte les caractères à générer
```

Le script ne régénère que les slides nouvelles ou dont le texte a changé : après ajout d'œuvres, il suffit de le relancer.

## Mode hors connexion

- `sw.js` (service worker) met en cache l’application, le moteur OpenCV, les empreintes et les vignettes dès la première visite (~19 Mo).
- La section « Hors connexion » permet de télécharger les images HD (~63 Mo) et, quand elles existent, les voix off (`audio/`).
- Après tout ajout d’œuvres, d’images ou d’audio : `node scripts/offline-manifest.mjs` (régénère `offline.json` et la version du service worker), puis recalculer `refs.json`.
- Le même code servira dans l’application native (Capacitor ou équivalent) : tout fonctionne déjà sans serveur.
