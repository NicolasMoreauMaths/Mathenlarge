/* Fiche n°2, les aires : chaque aire trouvée donne exactement la peinture pour la recouvrir.
   Le mur mesure 27 cm sur 15 cm = 405 cm² ; toutes les aires de la fiche font 405,49 cm² : de quoi tout peindre.
   Question : data-aire = cm² de peinture gagnés (0 pour un total déjà gagné en deux parties), data-mot = phrase à la place.
   Le dessin est mémorisé trait par trait (garde.traits) : [couleur, jet, x1, y1, x2, y2…], en dixièmes de cm. */
(() => {
'use strict';
const $ = s => document.querySelector(s), T = $('#toile'), g = T.getContext('2d'), mini = $('#mini').getContext('2d');
const PX = 40, G = 10, NX = 270, NY = 150;
const COUL = [['#ff6a45', 'corail'], ['#ffc83d', 'jaune'], ['#1f9d63', 'vert'], ['#3f8cff', 'bleu'], ['#8a5cf0', 'violet'], ['#231d4f', 'bleu nuit']], JETS = [[.28, 10, 'jet fin'], [.55, 18, 'jet moyen'], [1.1, 30, 'jet large']];
let couvert = new Uint8Array(NX*NY), pose = 0, stock = 0, coul = 0, jet = 1, trait = null, garde = {traits:[]};
const P = Panneau();

$('#couleurs').innerHTML = COUL.map(([c, n], i) => `<button type="button" aria-label="${n}" aria-pressed="${!i}" data-c="${i}"><i style="--c:${c}"></i></button>`).join('');
$('#jets').innerHTML = JETS.map(([, t, n], i) => `<button type="button" aria-label="${n}" aria-pressed="${i===1}" data-j="${i}"><i style="--t:${t}px"></i></button>`).join('');
document.querySelectorAll('.outils div button').forEach(b => b.addEventListener('click', () => {
  b.parentNode.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x===b)); b.dataset.c ? coul = +b.dataset.c : jet = +b.dataset.j; }));

const reste = () => Math.max(0, stock-pose), dixieme = v => nombre(v, Math.abs(v-Math.round(v))<.05 ? 0 : 1);
function affiche(){
  const r = reste(), vide = r<.05;
  $('#reste').textContent = !stock ? 'Trouve une aire pour gagner de la peinture' : vide ? 'Plus de peinture : trouve une autre aire' : `Il reste ${dixieme(r)}\u00a0cm² de peinture`;
  $('#pot').textContent = stock ? dixieme(vide ? 0 : r)+'\u00a0cm²' : 'Peindre';
  $('#ouvre').setAttribute('aria-label', 'Ouvrir le mur à peindre'+(stock ? `, il reste ${dixieme(r)} cm² de peinture` : ''));
  $('#annule').disabled = $('#laver').disabled = !garde.traits.length;
  mini.fillStyle = '#fffdf6'; mini.fillRect(0, 0, 108, 60); mini.drawImage(T, 0, 0, 108, 60);
}
/* une goutte : seule la surface encore blanche consomme de la peinture */
function goutte(x, y, c, r, libre){
  const N = [];
  for(let j = Math.max(0, Math.floor((y-r)*G)); j<Math.min(NY, (y+r)*G); j++) for(let i = Math.max(0, Math.floor((x-r)*G)); i<Math.min(NX, (x+r)*G); i++)
    if(!couvert[j*NX+i] && ((i+.5)/G-x)**2+((j+.5)/G-y)**2<=r*r) N.push(j*NX+i);
  if(!libre && N.length/G/G>stock-pose+1e-9) return false;
  N.forEach(n => couvert[n] = 1); pose += N.length/G/G;
  g.fillStyle = COUL[c][0]; g.beginPath(); g.arc(x*PX, y*PX, r*PX, 0, 7); g.fill(); return true;
}
/* rend le dernier point atteint (la peinture peut manquer en route) */
function ligne(a, b, c, r, libre){
  const n = Math.max(1, Math.ceil(Math.hypot(b[0]-a[0], b[1]-a[1])/(r*.25))); let d = null;
  for(let k = 1; k<=n; k++){ const p = [a[0]+(b[0]-a[0])*k/n, a[1]+(b[1]-a[1])*k/n]; if(!goutte(p[0], p[1], c, r, libre)) return [d, false]; d = p; }
  return [d, true];
}
function repeint(){
  g.clearRect(0, 0, T.width, T.height); couvert.fill(0); pose = 0;
  garde.traits.forEach(([c, j, ...p]) => { let a = [p[0]/10, p[1]/10]; for(let i = 0; i<p.length; i += 2){ const b = [p[i]/10, p[i+1]/10]; ligne(a, b, c, JETS[j][0], true); a = b; } });
  affiche();
}
const point = e => { const r = T.getBoundingClientRect(); return [(e.clientX-r.left)/r.width*27, (e.clientY-r.top)/r.height*15].map(v => Math.round(v*10)/10); };
function avance(b){
  const a = trait.der || b, [d, suite] = ligne(a, b, coul, JETS[jet][0]);
  if(d) trait.push(...d.map(v => Math.round(v*10)));
  trait.der = b; if(!suite) finit(); affiche();
}
function finit(){ if(!trait) return; if(trait.length>2) garde.traits.push([...trait]); trait = null; affiche(); Fiche.retient(); }
T.addEventListener('pointerdown', e => { if(e.button || trait) return; T.setPointerCapture(e.pointerId); trait = [coul, jet]; trait.id = e.pointerId; avance(point(e)); });
T.addEventListener('pointermove', e => { if(!trait || trait.id!==e.pointerId) return; const b = point(e); if(Math.hypot(b[0]-trait.der[0], b[1]-trait.der[1])>=.15) avance(b); });
['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => T.addEventListener(n, finit));
$('#annule').addEventListener('click', () => { garde.traits.pop(); repeint(); Fiche.retient(); });
/* laver le mur rend toute la peinture ; deux appuis, pour ne pas perdre son dessin par erreur */
let sur = 0; const laver = $('#laver'), relache = () => { clearTimeout(sur); sur = 0; laver.textContent = 'Tout laver'; };
laver.addEventListener('click', () => { if(!sur){ laver.textContent = 'Sûr ?'; sur = setTimeout(relache, 3000); return; } relache(); garde.traits.length = 0; repeint(); Fiche.retient(); });
$('#enregistre').addEventListener('click', async () => {
  const im = new Image; im.src = 'skatepark/mur.webp'; await im.decode();
  const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = im.width; c.height = im.height; x.drawImage(im, 0, 0);
  x.globalCompositeOperation = 'multiply'; x.drawImage(T, .2065*im.width, .171*im.height, .587*im.width, .627*im.height);
  c.toBlob(b => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'mon-mur.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); });
});
const compte = () => { stock = [...document.querySelectorAll('.question.ok')].reduce((t, q) => t+ +q.dataset.aire, 0); affiche(); };
Fiche({
  cle: 'skatepark-2',
  mot: q => q.dataset.mot || `${q.dataset.aire.replace('.', ',')} cm² de peinture en plus. Peins maintenant ou plus tard, comme tu veux.`,
  gagne: q => { compte(); if(+q.dataset.aire){ const b = $('#ouvre'); b.classList.remove('plein-pot'); void b.offsetWidth; b.classList.add('plein-pot'); } },
  perd: compte,
  depart: (ok, m) => { garde = m; garde.traits = garde.traits || []; repeint(); compte(); },
  fin: {titre: 'Tu peux couvrir tout le mur !', texte: 'Toutes tes aires réunies font 405,49 cm². Ton mur mesure 27 × 15 = 405 cm² : tu as juste assez de peinture. Termine-le, puis enregistre-le.'},
  reste: n => `Il reste ${n} question${n>1 ? 's' : ''} à réussir, et de la peinture à gagner.`
});
})();
