/* Sauvegarde (localStorage) */
/* ---------- sauvegarde ---------- */
const SKEY='terres-aube-proto-v1';
/* Version des sauvegardes. v absente = avant le 28/11/2026, quand les niveaux allaient de 1 à 20 : chaque niveau
   au-delà du N5 en vaut 4 aujourd'hui (5 + 4 × (ancien − 5), voir vieuxNiv), et l'expérience déjà gagnée vers le
   niveau suivant donne les paliers intermédiaires. Les tests écrivent encore des sauvegardes à l'ancienne échelle. */
const SAVE_V=2;
function niveauV2(l,xp){l=l||5;xp=xp||0;if(l<5)return{lvl:l,xp};const p=Math.min(.999,xp/(8*l)),k=Math.floor(4*p),n=5+4*(l-5)+k;return{lvl:n,xp:Math.round((4*p-k)*xpNext(n))}}
function donneesSauvegarde(){return {v:SAVE_V,pname,P:{map:P.map,x:P.x,y:P.y,dir:P.dir},F,items,team:team.map(f=>({id:f.id,pv:f.pv,lvl:f.lvl,xp:f.xp,...(f.surnom?{surnom:f.surnom}:{})}))}}
/* XP sur Mathenlarge (../xp-ateliers.js ; sans ce script, rien) : emblèmes, médailles, défis des habitants et retour de
   l'aube. Chaque réussite compte une seule fois, même en recommençant la partie. Vérifié à chaque sauvegarde. */
const XP_SITE={embleme:50,bronze:10,argent:25,or:50,defi:10,aube:100};
function xpSite(){if(!window.mlXpAteliers||!F)return;const o={};
  for(const b of F.badges||[])o['embleme-'+b]=XP_SITE.embleme;
  for(const j in MEDAILLES)for(const m of ['bronze','argent','or'])if(aMedaille(j,m))o['medaille-'+j+'-'+m]=XP_SITE[m];
  for(const d of F.defis||[])o['defi-'+d]=XP_SITE.defi;
  if(F.aube)o.aube=XP_SITE.aube;
  const n=mlXpAteliers.crediter('terres-d-aube',o);if(n)showBanner({title:'MATHENLARGE',text:'+'+n+' XP pour ton grade sur le site !',t:0})}
function save(){try{localStorage.setItem(SKEY,JSON.stringify(donneesSauvegarde()));if(window.majFond)majFond();xpSite();return true}catch(e){return false}}   // majFond : le décor de la page suit la partie (src/fond.js)
// Une sauvegarde illisible (carte ou Familier inconnus après une mise à jour...) laissait l'écran noir à chaque
// chargement : elle est ignorée.
function loadSave(){try{const s=JSON.parse(localStorage.getItem(SKEY));return sauvegardeValide(s)?s:null}catch(e){return null}}
// Le navigateur garde-t-il les parties ? (non : navigation privée de certains navigateurs, iframe isolée...)
const STOCKAGE_OK=(()=>{try{localStorage.setItem('ta-essai','1');localStorage.removeItem('ta-essai');return true}catch(e){return false}})();
function applySave(s){newState();pname=s.pname||'Alex';Object.assign(F,s.F);Object.assign(items,s.items);items.potion=items.potion||0;const v1=!s.v;if(v1&&F.box)F.box=F.box.map(b=>({...b,...niveauV2(b.lvl,b.xp)}));
  team=(s.team||[]).map(t0=>{const t=v1?{...t0,...niveauV2(t0.lvl,t0.xp)}:t0;const f=makeFam(t.id,t.lvl||5);f.pv=Math.min(t.pv,f.pvMax);f.xp=t.xp||0;if(t.surnom){f.surnom=t.surnom;f.name=t.surnom}return f});   // surnom : Familier reçu par échange
  Object.assign(P,s.P);resetMover(P)}

/* Sauvegarde dans un fichier (OPTIONS, « Sauvegarde ») : pour reprendre sa partie sur un autre appareil, ou si le
   navigateur efface ses données (Safari le fait après 7 jours sans visite du site). Le lien de téléchargement et le
   choix du fichier sont de vrais éléments HTML (#fileForm) que le joueur touche lui-même : les navigateurs n'ouvrent
   ces fenêtres qu'après un geste du joueur. */
function fenetreFichier(texte,dl){return new Promise(res=>{const f=document.getElementById('fileForm'),a=document.getElementById('fileDl'),
    lab=document.getElementById('fileLab'),inp=document.getElementById('fileIn'),no=document.getElementById('fileNo');
  document.getElementById('fileTxt').textContent=texte;a.hidden=!dl;lab.hidden=!!dl;inp.value='';
  if(dl){a.href=dl.url;a.download=dl.nom}
  const keep=ui;ui={update(){},draw(){}};f.hidden=false;setTimeout(()=>(dl?a:inp).focus(),50);
  const fin=v=>{f.hidden=true;ui=keep;a.onclick=null;inp.onchange=null;no.onclick=null;f.onkeydown=null;cv.focus();held.length=0;pressed.clear();res(v)};
  a.onclick=()=>setTimeout(()=>fin(true),300);no.onclick=()=>fin(null);f.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();fin(null)}};
  inp.onchange=()=>{const fi=inp.files&&inp.files[0];if(!fi)return fin(null);const r=new FileReader();r.onload=()=>fin(String(r.result));r.onerror=()=>fin('');r.readAsText(fi)}})}
function nomFichier(n){return 'terres-d-aube-'+((n||'partie').normalize('NFD').replace(/[^A-Za-z0-9]+/g,'').toLowerCase()||'partie')+'.json'}
function sauvegardeValide(s){const ok=l=>!l||Array.isArray(l);return !!(s&&typeof s==='object'&&s.P&&MAPS[s.P.map]&&s.F&&typeof s.F==='object'&&Array.isArray(s.team)&&s.team.every(t=>t&&FAM[t.id])
  &&ok(s.F.caught)&&ok(s.F.seen)&&ok(s.F.badges)&&ok(s.F.box)&&(s.F.box||[]).every(t=>t&&FAM[t.id]))}
async function sauvegardeFichier(){
  const c=await choose(['Exporter','Importer','Retour'],{prompt:'Ta partie dans un fichier : pour la reprendre sur un autre appareil, ou si le navigateur l\'efface.',cancel:true});
  if(c===0){let s=null;if(scene!=='title'){save();s=JSON.stringify(donneesSauvegarde())}else try{s=localStorage.getItem(SKEY)}catch(e){}
    if(!s){await say('Il n\'y a pas encore de partie sauvegardée.');return}
    const url=URL.createObjectURL(new Blob([s],{type:'application/json'}));
    const ok=await fenetreFichier('Ta partie est prête. Garde bien ce fichier.',{url,nom:nomFichier((()=>{try{return JSON.parse(s).pname}catch(e){return ''}})())});setTimeout(()=>URL.revokeObjectURL(url),5000);
    if(ok)await say('Fichier enregistré. Pour reprendre ta partie ailleurs : OPTIONS, Sauvegarde, Importer.');return}
  if(c!==1)return;
  const texte=await fenetreFichier('Choisis le fichier de ta sauvegarde (terres-d-aube-....json).');if(texte==null)return;
  let s=null;try{s=JSON.parse(texte)}catch(e){}
  if(!sauvegardeValide(s)){await say('Ce fichier n\'est pas une sauvegarde de Terres d\'Aube.');return}
  if(await choose(['Non','Oui, remplacer'],{prompt:'Remplacer ta partie par celle de '+(s.pname||'ce fichier')+' ?',cancel:true})!==1)return;
  try{localStorage.setItem(SKEY,JSON.stringify(s))}catch(e){await say('Ce navigateur ne garde pas les parties : impossible d\'importer ici. Ouvre le jeu dans une page à lui.');return}
  await say('Partie importée ! Le jeu redémarre.');location.reload()}
