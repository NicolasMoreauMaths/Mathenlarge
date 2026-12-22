/* Canvas, constantes d'affichage et petits utilitaires */
const cv=document.getElementById('scr');const ctx=cv.getContext('2d');
const W=320,H=240;
ctx.setTransform(2,0,0,2,0,0);ctx.imageSmoothingEnabled=false;
/* Polices : Aube Pixel (Ark Pixel Font de TakWolf, licence OFL, tools/build_police.py) à sa taille native de 10 px pour
   tous les textes (majuscules de 7 pixels, comme sur une console de poche), le double pour les grands chiffres ;
   Aube Pixel Titre (la même en 12 px, élargie deux fois) pour les titres. Les caractères qui lui manquent sont
   dessinés à la main (PIX, src/interface.js). */
const FONT='10px "Aube Pixel"',BIG='20px "Aube Pixel"',TITRE='12px "Aube Pixel Titre"';
const INK='#283048',OUT='#1c1c2c';
let frame=0;
/* ---------- utilitaires ---------- */
function mk(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.imageSmoothingEnabled=false;return [c,x]}
function hash(a,b,s){let h=(a*374761393+b*668265263+(s||0)*982451653)|0;h=Math.imul(h^(h>>>13),1274126177);return (h^(h>>>16))>>>0}
function fmt(n){return String(Math.round(n*100)/100).replace('.',',')}
function fmtP(c){return (c/100).toFixed(2).replace('.',',')}
function fmtE(c){return fmtP(c)+(c>=200?' écus':' écu')}
function newGrid(n){return Array.from({length:n},()=>Array(n).fill(0))}
function painter(g){const n=g.length;const set=(x,y,c)=>{x|=0;y|=0;if(x>=0&&y>=0&&x<n&&y<n)g[y][x]=c};
  return{set,rect:(x,y,w,h,c)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++)set(x+i,y+j,c)},
    disc:(cx,cy,rx,ry,c)=>{for(let y=0;y<n;y++)for(let x=0;x<n;x++){const dx=(x+.5-cx)/rx,dy=(y+.5-cy)/ry;if(dx*dx+dy*dy<=1)set(x,y,c)}}}}
function gridSprite(g,outline){const n=g.length;const [c,x]=mk(n,n);
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){let col=g[j][i];
    if(!col&&outline&&((i>0&&g[j][i-1])||(i<n-1&&g[j][i+1])||(j>0&&g[j-1][i])||(j<n-1&&g[j+1][i])))col=outline;
    if(col){x.fillStyle=col;x.fillRect(i,j,1,1)}}
  return c}
/* Écran agrandi d'un nombre entier de fois (× 2, × 3...) quand la fenêtre le permet : chaque pixel du jeu fait
   alors exactement k × k pixels à l'écran (sinon, avec un agrandissement de 2,7 par exemple, certains pixels font
   2 de large et d'autres 3, et le pixel art « bave »). Sur un petit écran (téléphone), l'écran garde toute la largeur. */
// Écran tactile (téléphone, tablette) : les textes parlent alors de la croix et des boutons, pas des touches.
function TACTILE(){return !!(window.matchMedia&&matchMedia('(pointer:coarse)').matches)}
// Noms des boutons dans les textes : ceux du pavé sur écran tactile, les touches du clavier sinon (la touche A du
// clavier fait marcher à gauche en QWERTY : ne jamais écrire « appuie sur A » à un joueur au clavier).
const BTN={get a(){return TACTILE()?'A':'Espace'},get b(){return TACTILE()?'B':'X'},get menu(){return TACTILE()?'MENU':'Échap'}};
const DANS_CADRE=(()=>{try{return window.self!==window.top}catch(e){return true}})();   // jeu dans le cadre (iframe) d'une autre page
if(DANS_CADRE)document.body.classList.add('cadre');
/* Téléphone tenu en hauteur : l'écran de jeu, même sur toute la largeur, n'est agrandi qu'environ 1,2 fois (2 à 4 fois sur
   ordinateur). Le monde y est donc vu de plus près (× 1,5 : 13 cases sur 10 au lieu de 20 sur 15, chaque pixel du décor
   fait encore un nombre entier de pixels du canvas) ; les fenêtres (dialogues, menus, combats) occupent déjà toute la
   largeur et gardent leur taille. Réglage : OPTIONS, Vue du monde (OPT.vue = 0 : vue large). */
let PETIT_ECRAN=false;
function majPetitEcran(){const w=cv.getBoundingClientRect().width;PETIT_ECRAN=TACTILE()&&w>0&&w<W*1.4}
function zoomMonde(){return PETIT_ECRAN&&!(typeof OPT!=='undefined'&&OPT.vue===0)?1.5:1}
function ajusteEcran(){const con=document.querySelector('.console'),wrap=document.querySelector('.wrap');if(!con)return;
  const taille=(w,h)=>{cv.style.width=w;cv.style.height=h;const t=!!w;con.style.width=t?'fit-content':'';con.style.marginInline=t?'auto':''};
  // écran tactile : la feuille de style place l'écran et le pavé (en hauteur : toute la largeur ; à l'horizontale : côte à côte)
  if(TACTILE()){taille('','');if(wrap)wrap.style.maxWidth='';majPetitEcran();return}
  PETIT_ECRAN=false;
  const fs=document.body.classList.contains('plein');
  // deux passes : la largeur de l'écran peut faire changer l'en-tête de hauteur (boutons sur une seconde ligne)
  for(let n=0;n<2;n++){const r=cv.getBoundingClientRect(),c=con.getBoundingClientRect(),haut=r.top+window.scrollY,dessous=Math.max(0,c.bottom-r.bottom);
    const lw=window.innerWidth-(fs?44:70),lh=window.innerHeight-haut-dessous-(fs?6:14),k=Math.floor(Math.min(lw/W,lh/H));
    if(k>=2){taille(W*k+'px',H*k+'px');if(wrap)wrap.style.maxWidth=Math.max(1000,W*k+90)+'px'}
    // petite fenêtre (cadre d'une page, portable peu haut) : le plus grand écran qui tienne en entier
    else{const w=Math.max(160,Math.floor(Math.min(lw,lh*W/H)));taille(w+'px',Math.round(w*H/W)+'px');if(wrap)wrap.style.maxWidth=''}}}
addEventListener('resize',ajusteEcran);ajusteEcran();
/* Plein écran (bouton de l'en-tête), caché quand le navigateur ne le permet pas (iPhone ; page dans une iframe
   sans allowfullscreen). Échap le quitte aussi. Sur téléphone, le plein écran passe à l'horizontale (comme une vidéo) :
   c'est là que l'écran de jeu est le plus grand, la croix à gauche, A et B à droite. Sans effet si le navigateur
   refuse de verrouiller l'orientation : le jeu reste alors en plein écran, dans le sens du téléphone. */
function orienter(plein){const o=screen.orientation;if(!o||!TACTILE()||Math.min(screen.width,screen.height)>=600)return;
  try{if(plein){const r=o.lock&&o.lock('landscape');if(r&&r.catch)r.catch(()=>{})}else if(o.unlock)o.unlock()}catch(e){}}
const pleinBtn=document.getElementById('plein');
function enPlein(){return !!(document.fullscreenElement||document.webkitFullscreenElement)}
if(pleinBtn&&(document.fullscreenEnabled||document.webkitFullscreenEnabled)){pleinBtn.hidden=false;const el=document.documentElement;
  pleinBtn.addEventListener('click',()=>{try{const r=enPlein()?(document.exitFullscreen||document.webkitExitFullscreen).call(document):(el.requestFullscreen||el.webkitRequestFullscreen).call(el);if(r&&r.catch)r.catch(()=>{})}catch(e){}cv.focus()});
  const maj=()=>{pleinBtn.textContent=enPlein()?'Quitter le plein écran':'Plein écran';document.body.classList.toggle('plein',enPlein());orienter(enPlein());ajusteEcran()};
  document.addEventListener('fullscreenchange',maj);document.addEventListener('webkitfullscreenchange',maj)}
/* Crédits : une fenêtre ouverte par le bouton sous la console (la liste des packs ne s'étale plus sous l'écran de jeu). */
const credits=document.getElementById('credits'),credBtn=document.getElementById('credBtn');
if(credits&&credBtn){const fermer=()=>{if(credits.close)credits.close();else credits.removeAttribute('open');cv.focus()};
  credBtn.addEventListener('click',()=>{if(credits.showModal)credits.showModal();else credits.setAttribute('open','')});
  document.getElementById('credNo').addEventListener('click',fermer);
  credits.addEventListener('click',e=>{if(e.target===credits)fermer()});   // clic à côté de la fenêtre
  credits.addEventListener('close',()=>cv.focus())}
