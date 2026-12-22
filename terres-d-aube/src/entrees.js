/* Clavier et commandes tactiles */
/* ---------- entrées ---------- */
const pressed=new Set(),held=[];const DIRS=['up','down','left','right'];
const KD={ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down',ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right'};
function keyOf(e){if(KD[e.code])return KD[e.code];if(e.code==='Space'||e.code==='Enter'||e.code==='NumpadEnter')return 'a';
  if(e.code==='KeyX'||e.code==='Backspace'||e.code==='ShiftLeft'||e.code==='ShiftRight')return 'b';if(e.code==='Escape'||e.key==='m'||e.key==='M')return 'menu';if(e.code==='KeyE')return 'team';if(e.code==='KeyR')return 'skate';return null}
let bHeld=false;
function press(k){pressed.add(k);if(k==='b')bHeld=true;if(DIRS.includes(k)&&!held.includes(k))held.push(k)}
function release(k){if(k==='b')bHeld=false;const i=held.indexOf(k);if(i>=0)held.splice(i,1)}
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT'||(e.target.closest&&e.target.closest('dialog')))return;   // fenêtre des crédits ouverte : les touches sont pour elle
  const k=keyOf(e);if(!k)return;e.preventDefault();if(!e.repeat)press(k)});
addEventListener('keyup',e=>{const k=keyOf(e);if(k)release(k)});
addEventListener('blur',()=>{held.length=0;bHeld=false});
cv.addEventListener('pointerdown',()=>cv.focus());
for(const b of document.querySelectorAll('.pad button')){if(b.closest('.dpad'))continue;const k=b.dataset.k;
  b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture&&b.setPointerCapture(e.pointerId);b.classList.add('on');press(k)});
  for(const ev of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(ev,()=>{b.classList.remove('on');release(k)});
  b.addEventListener('contextmenu',e=>e.preventDefault())}
// La croix : le pouce peut glisser d'une flèche à l'autre sans se lever (la direction suit le doigt).
const dpadEl=document.querySelector('.dpad');
if(dpadEl){const sous=new Map();   // doigt -> flèche sous ce doigt
  const fleche=(x,y)=>{const e=document.elementFromPoint(x,y);return e&&e.closest?e.closest('.dpad button'):null};
  const poser=(id,b)=>{const a=sous.get(id)||null;if(a===b)return;if(a){a.classList.remove('on');release(a.dataset.k)}if(b){b.classList.add('on');press(b.dataset.k)}sous.set(id,b)};
  dpadEl.addEventListener('pointerdown',e=>{e.preventDefault();dpadEl.setPointerCapture&&dpadEl.setPointerCapture(e.pointerId);poser(e.pointerId,fleche(e.clientX,e.clientY))});
  dpadEl.addEventListener('pointermove',e=>{if(sous.has(e.pointerId))poser(e.pointerId,fleche(e.clientX,e.clientY))});
  for(const ev of ['pointerup','pointercancel','lostpointercapture'])dpadEl.addEventListener(ev,e=>{if(sous.has(e.pointerId)){poser(e.pointerId,null);sous.delete(e.pointerId)}});
  dpadEl.addEventListener('contextmenu',e=>e.preventDefault())}
// Touches « / h min s » sous le champ de réponse (écran tactile) : le pavé numérique des téléphones n'a ni
// barre de fraction ni lettres. Le champ garde le clavier ouvert.
for(const b of document.querySelectorAll('.sym button')){const ins=()=>{const i=document.getElementById('ans'),d=i.selectionStart??i.value.length,f=i.selectionEnd??d;
    i.setRangeText(b.dataset.t,d,f,'end');i.value=i.value.replace(/\s+/g,' ').replace(/^ /,'');i.focus()};
  b.addEventListener('mousedown',e=>e.preventDefault());b.addEventListener('touchstart',e=>{e.preventDefault();ins()},{passive:false});b.addEventListener('click',ins)}
// Pendant une saisie (prénom, réponse, fichier), le pavé tactile s'efface : il cachait le bouton Valider.
{const fs=[...document.querySelectorAll('.naming')],maj=()=>{document.body.classList.toggle('saisie',fs.some(f=>!f.hidden));if(typeof ajusteEcran==='function')ajusteEcran()};
  const mo=new MutationObserver(maj);for(const f of fs)mo.observe(f,{attributes:true,attributeFilter:['hidden']});
  // Jeu dans un cadre « sandbox » sans allow-forms : le navigateur bloque l'envoi des formulaires (le jeu restait bloqué
  // au prénom). Entrée et le bouton Valider envoient donc eux-mêmes l'évènement, sans vraie soumission.
  const envoie=f=>f.dispatchEvent(new Event('submit',{cancelable:true}));
  for(const f of fs){f.addEventListener('click',e=>{const b=e.target.closest('button');if(b&&b.type==='submit'){e.preventDefault();envoie(f)}});
    f.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing&&e.target.tagName==='INPUT'&&e.target.type!=='file'){e.preventDefault();envoie(f)}})}}
function take(k){if(pressed.has(k)){pressed.delete(k);return true}return false}
function heldDir(){return held[held.length-1]}
const DV={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]},OPP={up:'down',down:'up',left:'right',right:'left'};
