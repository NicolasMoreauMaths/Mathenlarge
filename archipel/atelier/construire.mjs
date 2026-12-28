// npm run build : assemble src/ en un seul fichier (jeu.js), et copie la page et le style.
import { build } from 'esbuild'; import { copyFileSync } from 'node:fs'; import { fileURLToPath } from 'node:url';
const ici = p => fileURLToPath(new URL('../' + p, import.meta.url));
await build({ entryPoints: [ici('src/main.js')], bundle: true, minify: true, format: 'esm', target: ['es2020'], outfile: ici('jeu.js'), legalComments: 'none', banner: { js: "/* L'Archipel effacé — fichier fabriqué par « npm run build » depuis src/. three.js : licence MIT, voir licences.txt */" } });
copyFileSync(ici('src/page.html'), ici('index.html')); copyFileSync(ici('src/style.css'), ici('style.css')); console.log('Archipel prêt.');
