/* Fiche n°3, les volumes : chaque solide calculé devient un module du skatepark, à sa taille réelle, et le skateur l'essaie.
   L'élève range les modules dans l'ordre qu'il veut (garde.ordre), puis lance le parcours.
   Question : data-module = clé de MODULES, data-etat = ce que la question fait apparaître, data-mot = phrase affichée.
   MODULES[clé].etats[état] : tout est en cm.
     im    images posées côte à côte : [image, x du bord gauche du solide, largeur du solide, largeur et hauteur de l'image]
     moule tracé posé sur la table quand on n'a encore que l'aire de la base
     sur   où roule le skateur : [x, hauteur, x, hauteur]
     v     étiquettes : [texte, x] */
(() => {
'use strict';
const $ = s => document.querySelector(s);
const MODULES = {
  cube: {nom:'Cube', etats:{plein:{L:3, h:3, im:[['s-cube', 0, 3, 5, 5]], sur:[[0, 3, 3, 3]], v:[['27 cm³', 1.5]]}}},
  pave: {nom:'Pavé', etats:{plein:{L:6, h:4, im:[['s-pave', 0, 6, 8, 6]], sur:[[0, 4, 6, 4]], v:[['72 cm³', 3]]}}},
  prisme: {nom:'Prisme', etats:{
    moule:{L:8, h:6, moule:'triangle', v:[['base : 24 cm²', 4]]},
    plein:{L:8, h:6, im:[['s-prisme', 0, 8, 11, 8.5]], sur:[[0, 0, 8, 6]], v:[['168 cm³', 4]]}}},
  cylindre: {nom:'Cylindre', etats:{
    moule:{L:6, h:3, moule:'disque', v:[['base : 28,26 cm²', 3]]},
    plein:{L:6, h:8, im:[['s-cylindre', 0, 6, 9, 10.5]], sur:[[0, 8, 6, 8]], v:[['226,08 cm³', 3]]}}},
  compose: {nom:'Solide composé', etats:{
    parties:{L:17, h:4, im:[['s-partie1', 0, 8, 11, 5.5], ['s-partie2', 13, 4, 7, 6.5]], sur:[[0, 3, 8, 3], [13, 4, 17, 4]], v:[['96 cm³', 4], ['64 cm³', 15]]},
    plein:{L:8, h:7, im:[['s-compose', 0, 8, 11, 9.5]], sur:[[0, 7, 3.6, 7], [5.2, 3, 8, 3]], v:[['160 cm³', 4]]}}},
  aquarium: {nom:'Aquarium', etats:{
    vide:{L:40, h:25, im:[['s-aqua', 0, 40, 46, 31]], sur:[[0, 25, 40, 25]], v:[['20 000 cm³', 20]]},
    eau:{L:40, h:25, im:[['s-aquaplein', 0, 40, 46, 31]], sur:[[0, 25, 40, 25]], v:[['10 000 cm³ d\'eau', 20]]}}},
  boites: {nom:'Boîtes', etats:{
    une:{L:10, h:12, im:[['s-boite', 0, 10, 13, 15]], sur:[[0, 12, 10, 12]], v:[['942 cm³', 5]]},
    trois:{L:10, h:36, im:[['s-boites', 0, 10, 13, 39]], sur:[[0, 36, 10, 36]], v:[['2 826 cm³', 5]]}}}
};
const IM = {};
for(const n of ['fond', 'c-roule', 'c-pousse', 'c-saut', ...Object.values(MODULES).flatMap(m => Object.values(m.etats).flatMap(e => (e.im || []).map(i => i[0])))]){ const i = IM[n] = new Image; i.onload = () => dessine(); i.src = `skatepark/${n}.webp`; }
const C = $('#piste'), c = C.getContext('2d'), P = Panneau();
let W = 900, H = 420, garde = {ordre:[]}, etats = {}, monte = {}, sk = {x:0, y:0, a:0, p:'c-roule'}, cam = {x:4, s:13}, anim = 0, touche = 0;
const vue = k => MODULES[k].etats[etats[k]], dit = t => { $('#dit').textContent = fr(t); };
function taille(){ const r = Math.min(2, devicePixelRatio), w = C.clientWidth, h = C.clientHeight; if(!w || !h) return; W = w; H = h; C.width = W*r; C.height = H*r; c.setTransform(r, 0, 0, r, 0, 0); dessine(); }
new ResizeObserver(taille).observe(C);
function places(){ let x = 22; return garde.ordre.map(k => { const m = vue(k), o = {k, m, x}; x += m.L+18+m.h*.9; return o; }); }
/* zoom pour voir un module en entier ; cadre : centre du module aux deux tiers de l'image, le skateur devant */
const vise = m => Math.min(24, H/(m.h*1.12+(W<600 ? 21 : 19)), W/(W<600 ? Math.max(28, m.L*1.35) : 44));
const cadre = (o, s) => o.x+o.m.L/2-(W<600 ? .22 : .16)*W/s, rien = {h:3, L:3};

function dessine(){
  const s = cam.s, sol = H-Math.max(5.2*s, 48), X = x => W*.42+(x-cam.x)*s, Y = y => sol-y*s;
  const h = c.createLinearGradient(0, 0, 0, sol); h.addColorStop(0, '#8a77de'); h.addColorStop(1, '#5b47b8'); c.fillStyle = h; c.fillRect(0, 0, W, H);
  const f = IM.fond; if(f.width){ const l = 128; for(let k = Math.floor((cam.x-W*.42/s)/l); X(k*l)<W; k++){ c.save(); c.translate(X(k*l), 0); if(k%2){ c.translate(l*s, 0); c.scale(-1, 1); } c.drawImage(f, -.5, Y(47.86), l*s+1, 56.32*s); c.restore(); } }
  c.fillStyle = 'rgba(112,94,208,.5)'; c.fillRect(0, 0, W, Y(1.1)); c.fillStyle = '#332a7c'; c.fillRect(0, Y(-5.1), W, H);
  for(const o of places()){
    const q = monte[o.k] ?? 1;
    if(o.m.moule){
      c.save(); c.globalAlpha = q; c.setLineDash([.55*s, .4*s]); c.lineWidth = Math.max(2, .16*s); c.strokeStyle = '#fff'; c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath();
      if(o.m.moule==='triangle'){ c.moveTo(X(o.x), Y(-.3)); c.lineTo(X(o.x+8), Y(-.3)); c.lineTo(X(o.x+8), Y(5.7)); c.closePath(); } else c.ellipse(X(o.x+3), Y(-.6), 3*s, .75*s, 0, 0, 7);
      c.fill(); c.stroke(); c.restore();
    }
    for(const [n, dx, l, w, b] of o.m.im || []){
      const i = IM[n]; if(!i.width) continue;
      const h = b*s*q, mil = o.x+dx+l/2, bas = Y(-1-.0075*b);
      c.fillStyle = 'rgba(60,20,30,.22)'; c.beginPath(); c.ellipse(X(mil), Y(-.5), l*.62*s, 1.1*s, 0, 0, 7); c.fill();
      c.drawImage(i, 0, i.height*(1-q), i.width, i.height*q, X(mil-w/2), bas-h, w*s, h);
    }
    if(q>=1) for(const [t, dx] of o.m.v){ c.font = '700 15px Rubik,sans-serif'; const l = c.measureText(t).width+18, x = X(o.x+dx); c.fillStyle = '#231d4f'; c.beginPath(); c.roundRect(x-l/2, Y(-1.6), l, 26, 8); c.fill(); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, x, Y(-1.6)+14); }
  }
  const i = IM[sk.p]; if(i.width){ c.save(); c.translate(X(sk.x), Y(sk.y)); c.rotate(-sk.a); const z = 11*s; c.drawImage(i, -z/2, -z*.82, z, z); c.restore(); }
}
/* le trajet : rouler, sauter sur le module, rouler dessus, redescendre */
function trajet(l){
  let x = l[0].x-(W<600 ? Math.max(10, 6+l[0].m.h*.55) : 20), y = 0; const T = [];
  const va = (x1, y1, v, pose) => { T.push({x0:x, y0:y, x1, y1, d:Math.hypot(x1-x, y1-y)/v, pose}); x = x1; y = y1; };
  const saut = (x1, y1, tour) => { const a = Math.max(y, y1)-(y+y1)/2+2.5+Math.abs(y1-y)*.12; T.push({x0:x, y0:y, x1, y1, d:.55+a*.022+Math.abs(x1-x)*.008, a, tour, pose:'c-saut'}); x = x1; y = y1; };
  for(const {x:o, m} of l){
    const e = 4+m.h*.55; if(!m.sur){ va(o+m.L+3, 0, 24, 'c-roule'); continue; }
    m.sur.forEach(([a, h, b, k], i) => { if(!i) va(h ? o-e : o, 0, 30, 'c-pousse'); if(h) saut(o+a+.8, h); va(o+b-.4, k, m.L>20 ? 26 : 16, 'c-roule'); });
    saut(o+m.L+e+2, 0, m.h>5);
  }
  va(x+9, 0, 26, 'c-roule'); return T;
}
function joue(l, mot, fin){
  const T = trajet(l), n = ++anim, D = places(); let i = 0, t0 = null, av = null; dit(mot);
  const haut = x => D.reduce((h, o) => x>o.x-24 && x<o.x+o.m.L+22 ? {h:Math.max(h.h, o.m.h), L:Math.max(h.L, o.m.L)} : h, rien);
  sk = {x:T[0].x0, y:0, a:0, p:'c-pousse'}; if(Math.abs(cam.x-sk.x)>60) cam.x = sk.x;
  if(calme){ const o = l.at(-1); sk = {x:T.at(-1).x1, y:0, a:0, p:'c-roule'}; cam = {x:o.x+o.m.L/2, s:vise(o.m)}; dessine(); return fin?.(); }
  const pas = t => {
    if(n!==anim) return; t0 ??= t; const dt = Math.min(.05, (t-(av ?? t))/1000); av = t;
    const s = T[i], k = Math.min(1, (t-t0)/1000/s.d);
    sk = {x:s.x0+(s.x1-s.x0)*k, y:s.y0+(s.y1-s.y0)*k+(s.a ? 4*s.a*k*(1-k) : 0), a:s.a ? (s.tour ? -2*Math.PI*k*k*(3-2*k) : .25*(1-2*k)) : Math.atan2(s.y1-s.y0, s.x1-s.x0), p:s.pose};
    cam.x += (sk.x+(W<600 ? .17*W/cam.s : 4)-cam.x)*(1-Math.exp(-dt*7)); cam.s += (vise(haut(sk.x))-cam.s)*(1-Math.exp(-dt*4)); dessine();
    if(k>=1){ t0 = t; if(++i>=T.length){ sk.p = 'c-roule'; sk.a = 0; dessine(); return fin?.(); } }
    requestAnimationFrame(pas);
  };
  requestAnimationFrame(pas);
}
function coule(k, mot, fin){
  const o = places().find(o => o.k===k), n = ++anim, neuf = etats[k]!=='eau'; let t0 = null; monte = {}; if(neuf) monte[k] = 0;
  sk = {x:o.x-(W<600 ? 10 : 17), y:0, a:0, p:'c-roule'}; dit(mot);
  const pas = t => {
    if(n!==anim) return; t0 ??= t; const q = calme ? 1 : Math.min(1, (t-t0)/(neuf ? 1500 : 500)), r = calme ? 1 : .12;
    if(neuf) monte[k] = q; cam.s += (vise(o.m)-cam.s)*r; cam.x += (cadre(o, cam.s)-cam.x)*r; dessine();
    if(q<1) return requestAnimationFrame(pas); joue([o], mot, fin);
  };
  requestAnimationFrame(pas);
}
function puces(){
  const O = garde.ordre;
  $('#puces').innerHTML = O.map((k, i) => `<span class="puce"><button type="button" data-i="${i}" data-d="-1" aria-label="Placer plus tôt : ${MODULES[k].nom}" ${i ? '' : 'disabled'}>‹</button>${MODULES[k].nom}<button type="button" data-i="${i}" data-d="1" aria-label="Placer plus tard : ${MODULES[k].nom}" ${i<O.length-1 ? '' : 'disabled'}>›</button></span>`).join('');
  $('#lance').disabled = !O.length;
  document.querySelectorAll('#puces button').forEach(b => b.addEventListener('click', () => {
    const i = +b.dataset.i, d = +b.dataset.d, j = i+d; [O[i], O[j]] = [O[j], O[i]]; anim++; monte = {}; puces(); Fiche.retient();
    const l = places(), o = l[j]; sk = {x:l[0].x-14, y:0, a:0, p:'c-roule'}; cam = {x:o.x+o.m.L/2, s:vise(o.m)}; dessine();
    ($(`#puces button[data-i="${j}"][data-d="${d}"]:not(:disabled)`) || $(`#puces button[data-i="${j}"]:not(:disabled)`))?.focus();
  }));
}
/* l'état de chaque module suit les questions réussies : la dernière du module l'emporte */
function range(){
  etats = {}; document.querySelectorAll('.question.ok').forEach(q => etats[q.dataset.module] = q.dataset.etat);
  garde.ordre = garde.ordre.filter(k => etats[k]); Object.keys(etats).forEach(k => { if(!garde.ordre.includes(k)) garde.ordre.push(k); });
  puces();
}
function repos(){
  anim++; monte = {}; const l = places(); sk = {x:l.length ? l[0].x-14 : 0, y:0, a:0, p:'c-roule'}; cam = {x:sk.x+7, s:vise(l.length ? l[0].m : rien)}; dessine();
  dit(l.length ? 'Ton parcours est prêt. Change l\'ordre si tu veux, puis lance le skateur.' : 'La table est vide. Le premier module attend ton calcul.');
}
$('.decor').addEventListener('pointerdown', () => touche++);
$('#lance').addEventListener('click', () => { monte = {}; joue(places(), 'C\'est parti !', () => dit('Parcours réussi ! Change l\'ordre et recommence.')); });
Fiche({
  cle: 'skatepark-3',
  mot: q => q.dataset.mot,
  gagne: q => {
    range(); const k = q.dataset.module, dejaOuvert = P.ouvert(), t = ++touche;
    P.ouvre();                                                     // petit écran : le parcours s'ouvre par-dessus la fiche…
    coule(k, q.dataset.mot, () => setTimeout(() => { if(!dejaOuvert && t===touche) P.ferme(); }, calme ? 2500 : 900));   // …et se referme seul, sauf si l'élève y touche
  },
  perd: () => { range(); repos(); },
  depart: (ok, m) => { garde = m; garde.ordre = (garde.ordre || []).filter(k => MODULES[k]); range(); taille(); repos(); },
  fin: {titre: 'Le skatepark est complet !', texte: 'Tous tes solides sont en place, chacun à sa taille réelle. Choisis l\'ordre qui te plaît et lance le skateur.'},
  reste: n => `Il reste ${n} question${n>1 ? 's' : ''} à réussir pour finir le skatepark.`
});
})();
