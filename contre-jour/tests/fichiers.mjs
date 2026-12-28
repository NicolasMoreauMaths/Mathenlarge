// Vérifie que chaque ressource citée existe. Usage : node tests/fichiers.mjs
import fs from 'fs'; import { ANIMS, COMBATTANTS } from '../js/donnees.js'; const R = new URL('..', import.meta.url).pathname, lire = f => fs.readFileSync(R + f, 'utf8'); let L = ANIMS.map(a => `assets/anim/${a}.glb`);
for (const c of Object.values(COMBATTANTS)) L.push(`assets/perso/${c.fichier}.glb`, `assets/ui/tete_${c.fichier}.webp`);
L.push(...lire('js/effets.js').match(/NOMS = '([^']+)/)[1].split(' ').map(n => `assets/fx/${n}.webp`), ...lire('js/sons.js').match(/COURTS = '([^']+)/)[1].split(' ').map(n => `assets/son/${n}.mp3`), ...[...lire('js/scene.js').matchAll(/fichier: '(\w+)'.*?musique: '(\w+)'/g)].flatMap(m => [`assets/decor/${m[1]}.webp`, `assets/son/${m[2]}.mp3`]), 'assets/son/m_menu.mp3');
L.push(...[...lire('js/main.js').matchAll(/'([tm]_(?!menu)\w+)'/g)].map(m => `assets/ui/${m[1]}.webp`), ...[...(lire('style.css') + lire('index.html')).matchAll(/assets\/[\w./-]+/g)].map(m => m[0]));
const abs = [...new Set(L)].filter(f => !fs.existsSync(R + f)); const vus = new Set(L), trop = ['anim', 'fx', 'son', 'ui'].flatMap(d => fs.readdirSync(R + 'assets/' + d).map(f => `assets/${d}/${f}`)).filter(f => !vus.has(f));
console.log(`${new Set(L).size} fichiers attendus, manquants : ${abs.join(' ') || 'aucun'}\ninutilisés : ${trop.join(' ') || 'aucun'}`); process.exitCode = abs.length ? 1 : 0;
