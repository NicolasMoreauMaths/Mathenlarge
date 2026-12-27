// Fait partir d'un coup les fichiers dont un jeu a besoin pour s'ouvrir.
// Sans cela, le navigateur les découvre les uns après les autres (un module en appelle un autre, qui lit un fichier…).
// Écrit, dans la page de chaque jeu, la liste de ses programmes et de ses textes entre <!--prechargement--> et <!--/prechargement-->.
// À relancer après avoir ajouté ou retiré un module :   node scripts/prechargement.mjs        (--verifier : contrôle seulement)
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const R=path.join(path.dirname(fileURLToPath(import.meta.url)),'..'),AUBE='https://nicolasmoreaumaths.github.io/mathenlarge-aube/';
const json=(d,L)=>L.map(n=>`contenu/${n}.json`),chapitres=[1,2,3,4,5,6,7,8].map(k=>`moteur/chapitre${k}.js`);
const JEUX={
  'terres-d-aube':{entree:['moteur/jeu.js'],lit:[...json(0,['appareils','partie','familiers','sons','duels','gestes','maisons','tactiques','tenues','histoire']),AUBE+'6e/persos/public.json',AUBE+'6e/persos/persos.json']},
  'terres-d-aube-5e':{entree:['moteur/jeu.js',...chapitres],lit:[...json(0,['partie','textes','repartie','infiltration','sons',...chapitres.map(c=>path.basename(c,'.js')),'repartie_malo','repartie_gontran','repartie_prosper','repartie_zephirin','repartie_vesper']),AUBE+'5e/persos/persos.json']},
  'face-b':{entree:['jeu.js'],nus:{three:'lib/three.module.min.js'},lit:[]}};
const verifier=process.argv.includes('--verifier');let faux=0;
for(const[jeu,{entree,lit,nus={}}]of Object.entries(JEUX)){const D=path.join(R,jeu),vus=[];
  const voir=f=>{if(vus.includes(f))return;vus.push(f);const s=fs.readFileSync(path.join(D,f),'utf8');
    for(const m of s.matchAll(/(?:^|[;\n}])\s*(?:import|export)\s*(?:[\w$*{][^;'"()]*?from\s*)?['"]([^'"]+)['"]/g)){const v=nus[m[1]]||(m[1][0]=='.'?path.posix.normalize(path.posix.join(path.posix.dirname(f),m[1])):null);if(v)voir(v)}};
  entree.forEach(voir);
  for(const f of lit)if(!f.startsWith('http')&&!fs.existsSync(path.join(D,f)))throw Error(`${jeu} : ${f} n'existe pas`);
  const L=[...(lit.some(f=>f.startsWith(AUBE))?[`<link rel="preconnect" href="${new URL(AUBE).origin}" crossorigin>`]:[]),...vus.map(f=>`<link rel="modulepreload" href="${f}">`),...lit.map(f=>`<link rel="preload" as="fetch" href="${f}" crossorigin>`)];
  const p=path.join(D,'index.html'),h=fs.readFileSync(p,'utf8'),bloc=`<!--prechargement-->\n${L.join('\n')}\n<!--/prechargement-->`,re=/<!--prechargement-->[\s\S]*?<!--\/prechargement-->/;
  const n=re.test(h)?h.replace(re,()=>bloc):h.replace('</head>',()=>`\n${bloc}</head>`);
  console.log(`${jeu} : ${vus.length} programmes, ${lit.length} textes${n==h?'':verifier?' : LISTE PAS À JOUR':' (page mise à jour)'}`);
  if(n!=h){if(verifier)faux=1;else fs.writeFileSync(p,n)}}
process.exit(faux);
