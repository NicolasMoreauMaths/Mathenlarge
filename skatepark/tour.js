/* Fiche n°1, les périmètres : le skateur roule sur le contour de la figure, et son compteur s'arrête sur le résultat.
   Figures : dessinées dans la page (4eme_ch21_exercice1.html), par-dessus une image de l'atelier.
     <g class="trace"> un tracé <path data-l="longueur affichée"> par côté, dans l'ordre du passage.
   Question : data-fig = figure de l'exercice (1, 2), data-passe = côtés parcourus (0, 1, 2…),
     data-tours = nombre de tours, data-pause = arrêt entre les côtés, data-muet = sans compteur, data-mot = phrase affichée. */
(() => {
'use strict';
const COS = Math.cos(38*Math.PI/180);                             // inclinaison de la caméra dans les images
let encours = 0, retour = 0;
const figure = q => q.closest('section').querySelectorAll('.figure')[(q.dataset.fig || 1)-1];
function roule(q, fin){
  const z = figure(q), P = [...z.querySelectorAll('.trace path')], sk = z.querySelector('.sk'), c = z.querySelector('.cm');
  const u = z.dataset.u || 'cm', muet = 'muet' in q.dataset, pause = 'pause' in q.dataset, tours = +q.dataset.tours || 1;
  const suite = Array(tours).fill(q.dataset.passe.split(' ').map(Number)).flat(), n = ++encours, dec = P.some(p => p.dataset.l%1) ? 2 : 0, total = suite.reduce((t, k) => t+ +P[k].dataset.l, 0);
  const d2 = total%1 ? (Math.abs(total*10-Math.round(total*10))<1e-6 ? 1 : 2) : 0, ecrit = (v, d) => c.textContent = nombre(v, d)+'\u00a0'+u;
  document.querySelectorAll('.sk').forEach(s => s.style.opacity = 0); P.forEach(p => p.setAttribute('visibility', 'hidden'));
  sk.style.opacity = 1; c.classList.toggle('la', !muet);
  const mets = (p, l) => {
    const L = p.getTotalLength(), a = p.getPointAtLength(l), v = p.getPointAtLength(Math.max(0, l-.05)), w = p.getPointAtLength(Math.min(L, l+.05));
    const k = (Math.round(Math.atan2(-(w.y-v.y)/COS, w.x-v.x)/(Math.PI/12))+24)%24;
    sk.style.left = (a.x+11)/.22+'%'; sk.style.top = (a.y+6.5)/.132+'%'; sk.style.backgroundPositionX = k/23*100+'%';
    p.style.strokeDasharray = l+' 99'; p.setAttribute('visibility', 'visible');
  };
  if(calme){ suite.forEach(k => mets(P[k], P[k].getTotalLength())); ecrit(total, d2); return fin?.(); }
  let i = 0, fait = 0, t0 = null; ecrit(0, dec); mets(P[suite[0]], 0);
  const pas = t => {
    if(n!==encours) return; t0 ??= t;
    const p = P[suite[i]], L = p.getTotalLength(), k = Math.min(1, (t-t0)/(L*(tours>1 ? 50 : 110)));
    mets(p, L*k); if(tours>1 && i>=P.length) P.forEach(x => x.style.strokeDasharray = '99 0');
    ecrit(fait+p.dataset.l*k, dec);
    if(k<1) return requestAnimationFrame(pas);
    fait += +p.dataset.l; t0 = null;
    if(++i<suite.length) return pause ? setTimeout(() => requestAnimationFrame(pas), 450) : requestAnimationFrame(pas);
    ecrit(total, d2); fin?.();
  };
  setTimeout(() => requestAnimationFrame(pas), 450);
}
/* Si la figure n'est pas visible en entier, la page monte la montrer, puis redescend toute seule à la question.
   Dès que l'élève fait défiler lui-même, on ne touche plus à rien. */
function montre(q){
  const z = figure(q), r = z.getBoundingClientRect(), haut = document.querySelector('.barre').offsetHeight, n = ++retour;
  if((r.top>=haut-4 && r.bottom<=innerHeight+4) || (!etroit() && r.top>haut-r.height*.08 && r.bottom<innerHeight+r.height*.12)) return roule(q);
  const y = scrollY, stop = () => { if(retour===n) retour++; ['wheel', 'touchstart', 'keydown', 'mousedown'].forEach(e => removeEventListener(e, stop)); };
  ['wheel', 'touchstart', 'keydown', 'mousedown'].forEach(e => addEventListener(e, stop, {passive:true}));
  const va = y => scrollTo({top:y, behavior:calme ? 'auto' : 'smooth'});
  va(r.top+scrollY-haut);
  setTimeout(() => roule(q, () => setTimeout(() => { if(retour===n){ va(y); stop(); } }, 1300)), calme ? 0 : 500);
}
function revoir(q){
  const m = q.querySelector('.piece'); if(!m) return;
  const b = document.createElement('button'); b.type = 'button'; b.className = 'lien'; b.textContent = 'Revoir le passage';
  b.addEventListener('click', () => montre(q)); m.append(' ', b);
}
const range = () => { encours++; document.querySelectorAll('.sk').forEach(s => s.style.opacity = 0); document.querySelectorAll('.trace path').forEach(p => p.setAttribute('visibility', 'hidden')); document.querySelectorAll('.cm').forEach(c => c.classList.remove('la')); };
Fiche({
  cle: 'skatepark-1',
  mot: q => q.dataset.mot,
  gagne: q => { revoir(q); setTimeout(() => montre(q), 60); },   // la page vient d'être calée sur la question (fiche-theme.js)
  perd: range,
  depart: range,
  fin: {titre: 'Tous les contours sont faits !', texte: 'Quinze questions réussies : le skateur a roulé sur chaque figure sans oublier un seul côté.'},
  reste: n => `Il reste ${n} question${n>1 ? 's' : ''} à réussir. Reprends-${n>1 ? 'les' : 'la'} dans ton cahier.`
});
})();
