/* =====================================================================
   MOTEUR PIXEL ART MATHENLARGE v1.1 — JS commun (début)
   v1.1 = v1 + taille de case paramétrable : PIXEL.k (défaut 3 → image 15×15 ; k = 2 → image 10×10,
   cases 2×2). Avec k ≠ 3, ajouter dans l'habillage : .pxt,.loupe,.mot{grid-template-columns:repeat(k,1fr)}
   et .big-img{grid-template-columns:repeat(5k,1fr)}. Identique à v1 pour k = 3.
   Bloc identique dans tous les pixel arts « couleur » : à recopier tel quel
   (avec le bloc CSS « MOTEUR PIXEL ART … CSS commun »). Seul l'objet PIXEL change.

   Principe (règle du professeur conservée) : image 15×15 découpée en 25 cases 3×3.
   Pour chaque case : un calcul, 3 résultats possibles (le bon + 2 erreurs typiques),
   chacun associé à un motif coloré. L'élève calcule, repère le motif de son résultat
   et COLORIE LUI-MÊME la case (pinceau, glisser du doigt, seau, gomme).
   Une case est juste si ses 9 pixels sont exactement ceux de l'image.
   « Vérifier » compte les cases justes sur 25 (comme l'ancien fichier).
   Ajouts : correction au fil de l'eau (choix d'un résultat faux ou motif d'un résultat
   faux colorié → explication + correction rédigée), bilan, révélation finale animée.

   Données attendues, déclarées AVANT ce bloc :
   const PIXEL = {
     nom:     'un sapin de Noël',        // révélé à la fin seulement
     palette: [{nom:'fond',hex:'#f0ede4'}, {nom:'vert',hex:'#3aa655'}, …], // index = code couleur
     GRID:    [[0,0,…15 valeurs],…15 lignes],   // image finale (codes couleur)
     remap:   [[…],[…]],   // facultatif : 2 permutations des couleurs pour les motifs des
                           // mauvaises réponses (défaut : décalage de +1 et +2 dans la palette)
     tuiles:  [            // 25 cases, lues de gauche à droite puis de haut en bas
       { q:'html de la question',
         ok:'html du bon résultat',
         faux:[{v:'html', pourquoi:'html : erreur typique'}, {v:'html', pourquoi:'html'}],
         corr:'html de la correction rédigée (méthode du prof)' }, …],
     rappel:  'html du rappel de cours',
     mots:    {case:'case', verbe:'Colorie'}   // facultatif : vocabulaire de l'habillage
   };
   Le HTML doit contenir : <div id="pxApp"></div>, un bouton #themeBtn (facultatif).
   Classes de styles de pixels sur <body> : voir le CSS commun.
   ===================================================================== */
(function(){
'use strict';
const D = PIXEL, N = D.palette.length, GRID = D.GRID;
const K = D.k || 3, NP = K * K, NG = 5 * K;
const W = Object.assign({case:'case', verbe:'Colorie'}, D.mots || {});
const T = Array.from({length:25}, (_, t) => Array.from({length:NP}, (_, i) => GRID[K*(t/5|0) + (i/K|0)][K*(t%5) + i%K]));
const REMAP = D.remap || [Array.from({length:N}, (_, c) => (c+1)%N), Array.from({length:N}, (_, c) => (c+2)%N)];
const HEX = c => D.palette[c].hex;
const $ = s => document.querySelector(s);
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const same = (a, b) => a.every((v, i) => v === b[i]);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* choix de chaque case : 0 = bon résultat, 1 et 2 = erreurs ; ordre mélangé une fois */
const CH = D.tuiles.map((tu, t) => {
  const arr = [{k:0, v:tu.ok, pat:T[t].slice()},
               {k:1, v:tu.faux[0].v, pat:T[t].map(c => REMAP[0][c]), why:tu.faux[0].pourquoi},
               {k:2, v:tu.faux[1].v, pat:T[t].map(c => REMAP[1][c]), why:tu.faux[1].pourquoi}];
  for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i+1)); [arr[i], arr[j]] = [arr[j], arr[i]]; }
  return arr;
});

/* ---------- état ---------- */
let G, picked, first, touched, sel = -1, color = 1, tool = 'pinceau', painting = false, revealed = false;
function fresh(){
  G = Array.from({length:25}, () => Array(NP).fill(0));
  picked = Array(25).fill(-1); first = Array(25).fill(null); touched = Array(25).fill(false);
}
fresh();

/* ---------- construction ---------- */
const app = $('#pxApp');
app.innerHTML =
  '<section><div class="pxb-wrap"><div class="pxb" id="pxb" aria-label="Grille à colorier"></div></div>' +
  '<div class="pxprog" id="pxprog"></div><div class="pxbar"><i id="pxbar"></i></div>' +
  '<div class="pxb-actions"><button class="pxbtn main" id="bCheck">Vérifier</button>' +
  '<button class="pxbtn" id="bRappel">📘 Rappel de cours</button>' +
  '<button class="pxbtn" id="bCorr">Correction</button>' +
  '<button class="pxbtn warn" id="bRaz">Tout effacer</button></div></section>' +
  '<aside class="pxa" id="pxa"><div class="pxa-empty"><span class="big">👆</span>Touche une ' + W.case +
  ' de la grille pour voir son calcul.<br>Trouve le résultat, repère son motif dans le code, puis ' +
  W.verbe.toLowerCase() + ' la ' + W.case + ' toi-même.</div></aside>' +
  '<div class="pxov" id="pxov" role="dialog" aria-modal="true"><div class="pxdlg" id="pxdlg"></div></div>';

const board = $('#pxb');
for (let t = 0; t < 25; t++) {
  const tile = el('div', 'pxt'); tile.dataset.t = t; tile.id = 'pxt' + t;
  tile.appendChild(el('span', 'num', String(t+1)));
  for (let p = 0; p < NP; p++) { const c = el('div', 'pxc'); c.dataset.t = t; c.dataset.p = p; tile.appendChild(c); }
  board.appendChild(tile);
}
function drawTile(t){
  const cells = document.querySelectorAll('#pxt' + t + ' .pxc');
  cells.forEach((c, p) => { c.style.setProperty('--c', HEX(G[t][p])); c.dataset.c = G[t][p]; });
  if (t === sel) document.querySelectorAll('#loupe .pxc').forEach((c, p) => { c.style.setProperty('--c', HEX(G[t][p])); c.dataset.c = G[t][p]; });
}
for (let t = 0; t < 25; t++) drawTile(t);
const motif = pat => '<span class="mot" aria-hidden="true">' + pat.map(c => '<i style="--c:' + HEX(c) + '"></i>').join('') + '</span>';

/* ---------- atelier (panneau de la case) ---------- */
function selectTile(t, scroll){
  sel = t;
  document.querySelectorAll('.pxt').forEach(e => e.classList.toggle('sel', +e.dataset.t === t));
  const tu = D.tuiles[t], a = $('#pxa');
  a.innerHTML =
    '<div class="pxa-top"><button class="pxnav" id="pPrev" aria-label="Case précédente">‹</button>' +
    '<span class="tag">' + W.case.charAt(0).toUpperCase() + W.case.slice(1) + ' n° ' + (t+1) + '</span>' +
    '<button class="pxnav" id="pNext" aria-label="Case suivante">›</button></div>' +
    '<div class="pxq">' + tu.q + '</div>' +
    '<div class="pxlab">Code : résultat → motif</div><div class="pxcards" id="pcards"></div>' +
    '<div class="pxfb" id="pfb" aria-live="polite"></div>' +
    '<div class="paint" id="ppaint"><div class="loupe" id="loupe" aria-label="Case agrandie à colorier"></div>' +
    '<div class="model" id="pmodel"></div>' +
    '<div class="pctl"><div class="pal" id="ppal"></div>' +
    '<div class="tools"><button class="tool" data-tool="pinceau">🖌️ Pinceau</button>' +
    '<button class="tool" data-tool="seau">🪣 Seau</button>' +
    '<button class="tool" data-tool="gomme">🧽 Gomme</button></div></div></div>';
  const cards = $('#pcards');
  CH[t].forEach((ch, i) => {
    const b = el('button', 'pxcard', '<span class="val">' + ch.v + '</span>' + motif(ch.pat));
    b.dataset.i = i;
    if (picked[t] === i) b.classList.add(ch.k === 0 ? 'good' : 'bad');
    b.addEventListener('click', () => pick(t, i));
    cards.appendChild(b);
  });
  const lp = $('#loupe');
  for (let p = 0; p < NP; p++) { const c = el('div', 'pxc'); c.dataset.t = t; c.dataset.p = p; c.dataset.loupe = '1'; lp.appendChild(c); }
  const pal = $('#ppal');
  D.palette.forEach((pc, c) => {
    const b = el('button', 'sw' + (c === color ? ' on' : ''), '<i style="--c:' + pc.hex + '"></i>' + pc.nom);
    b.dataset.c = c; b.setAttribute('aria-label', 'Couleur ' + pc.nom);
    b.addEventListener('click', () => { color = c; if (tool === 'gomme') setTool('pinceau'); pal.querySelectorAll('.sw').forEach(s => s.classList.toggle('on', +s.dataset.c === c)); });
    pal.appendChild(b);
  });
  document.querySelectorAll('.tool').forEach(b => b.addEventListener('click', () => setTool(b.dataset.tool)));
  setTool(tool);
  $('#pPrev').addEventListener('click', () => selectTile((t + 24) % 25, false));
  $('#pNext').addEventListener('click', () => selectTile((t + 1) % 25, false));
  drawTile(t); showModel(t);
  if (picked[t] >= 0) feedback(t, CH[t][picked[t]], false);
  else if (same(G[t], T[t]) && touched[t]) say('ok', '✓ ' + cap(W.case) + ' réussie !', '');
  if (scroll && innerWidth <= 860) {
    const r = a.getBoundingClientRect();
    if (r.top > innerHeight * .55 || r.top < 0) a.scrollIntoView({behavior: reduce ? 'auto' : 'smooth', block: 'start'});
  }
}
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
function setTool(x){ tool = x; document.querySelectorAll('.tool').forEach(b => b.classList.toggle('on', b.dataset.tool === x)); }
function showModel(t){
  const m = $('#pmodel'); if (!m) return;
  const i = picked[t];
  if (i >= 0 && CH[t][i].k === 0) {
    const n = G[t].filter((v, p) => v === T[t][p]).length;
    m.innerHTML = motif(T[t]) + '<span>Motif de <b>' + CH[t][i].v + '</b> à reproduire<br><b>' + n + '/' + NP + '</b> pixels comme le modèle</span>';
  } else m.innerHTML = '<span>Choisis d\'abord le bon résultat, puis ' + W.verbe.toLowerCase() + ' avec son motif.</span>';
}
function say(cls, title, body){
  const f = $('#pfb'); if (!f) return;
  f.className = 'pxfb show ' + cls;
  f.innerHTML = '<div class="t">' + title + '</div>' + (body || '');
}
function feedback(t, ch, fresh){
  const tu = D.tuiles[t];
  if (ch.k === 0) {
    say('ok', '✓ Bon calcul : ' + ch.v,
      (same(G[t], T[t]) ? '<div>' + cap(W.case) + ' coloriée correctement. Bravo !</div>' : '<div>' + W.verbe + ' maintenant la ' + W.case + ' avec ce motif.</div>') +
      '<details><summary>Voir la correction rédigée</summary><div class="corr">' + tu.corr + '</div></details>');
  } else {
    say('ko', '✗ ' + ch.v + ' n\'est pas le bon résultat.',
      '<div>' + ch.why + '</div><div class="corr">' + tu.corr + '</div>');
    if (fresh) { const f = $('#pfb'); f.classList.remove('shake'); void f.offsetWidth; f.classList.add('shake'); }
  }
}
function pick(t, i){
  picked[t] = i; touched[t] = true;
  const ch = CH[t][i];
  if (first[t] === null) first[t] = ch.k === 0;
  document.querySelectorAll('#pcards .pxcard').forEach(b => { b.classList.remove('good', 'bad'); });
  document.querySelector('#pcards .pxcard[data-i="' + i + '"]').classList.add(ch.k === 0 ? 'good' : 'bad');
  feedback(t, ch, true); showModel(t); evalTile(t, false);
  if (ch.k === 0 && innerWidth <= 860) {
    const pz = $('#ppaint'), r = pz && pz.getBoundingClientRect();
    if (r && (r.bottom > innerHeight || r.top < 0)) scrollTo({top: scrollY + r.top - 8, behavior: reduce ? 'auto' : 'smooth'});
  }
}

/* ---------- coloriage (Pointer Events : souris, doigt, stylet) ---------- */
function paintCell(c){
  if (!c || !c.classList || !c.classList.contains('pxc') || c.dataset.t == null) return;
  const t = +c.dataset.t, p = +c.dataset.p;
  if (t !== sel) return;
  touched[t] = true;
  if (tool === 'seau') G[t] = Array(NP).fill(color);
  else G[t][p] = tool === 'gomme' ? 0 : color;
  drawTile(t);
}
function onDown(e){
  const c = e.target.closest('.pxc'), tile = e.target.closest('.pxt');
  if (tile && +tile.dataset.t !== sel) { selectTile(+tile.dataset.t, true); return; }
  if (!c) return;
  e.preventDefault();
  painting = true; paintCell(c);
  try { e.target.releasePointerCapture && e.target.releasePointerCapture(e.pointerId); } catch(_) {}
}
function onMove(e){
  if (!painting || tool === 'seau') return;
  const c = document.elementFromPoint(e.clientX, e.clientY);
  if (c && c.closest && c.closest('.pxc')) paintCell(c.closest('.pxc'));
}
function onUp(){ if (!painting) return; painting = false; if (sel >= 0) { evalTile(sel, true); showModel(sel); } }
board.addEventListener('pointerdown', onDown);
document.addEventListener('pointerdown', e => { if (e.target.closest('#loupe')) onDown(e); });
document.addEventListener('pointermove', onMove);
document.addEventListener('pointerup', onUp);
document.addEventListener('pointercancel', onUp);

/* ---------- correction au fil de l'eau ---------- */
function evalTile(t, fromPaint){
  const tile = $('#pxt' + t);
  tile.classList.remove('ko');
  const ok = same(G[t], T[t]);
  tile.classList.toggle('ok', ok && touched[t]);
  if (fromPaint && t === sel) {
    if (ok) {
      if (picked[t] >= 0 && CH[t][picked[t]].k === 0) feedback(t, CH[t][picked[t]], false);
      else say('ok', '✓ ' + cap(W.case) + ' réussie !', '<details><summary>Voir la correction rédigée</summary><div class="corr">' + D.tuiles[t].corr + '</div></details>');
    } else {
      const w = CH[t].find(ch => ch.k > 0 && same(G[t], ch.pat));
      if (w) {
        if (first[t] === null) first[t] = false;
        say('ko', '✗ Tu as colorié le motif du résultat ' + w.v + '.', '<div>' + w.why + '</div><div class="corr">' + D.tuiles[t].corr + '</div>');
      }
    }
  }
  progress();
  if (!revealed && G.every((g, i) => same(g, T[i])) && touched.every(Boolean)) setTimeout(() => reveal(true), 450);
}
function progress(){
  const n = G.filter((g, i) => same(g, T[i]) && touched[i]).length;
  $('#pxprog').innerHTML = '<b>' + n + '</b> / 25 ' + W.case + 's réussies';
  $('#pxbar').style.width = (n * 4) + '%';
}
progress();

/* ---------- fenêtres ---------- */
const ov = $('#pxov'), dlg = $('#pxdlg');
function open(html){ dlg.innerHTML = html; ov.classList.add('show'); const b = dlg.querySelector('button'); if (b) b.focus({preventScroll:true}); }
function close(){ ov.classList.remove('show'); }
ov.addEventListener('click', e => { if (e.target === ov || e.target.closest('[data-close]')) close(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
function bigImage(anim){
  let h = '<div class="big-img' + (anim && !reduce ? ' anim' : '') + '">';
  for (let r = 0; r < NG; r++) for (let c = 0; c < NG; c++)
    h += '<div class="pxc" data-c="' + GRID[r][c] + '" style="--c:' + HEX(GRID[r][c]) + ';animation-delay:' + ((r + c) * 45) + 'ms"></div>';
  return h + '</div>';
}
function bilan(score){
  const tried = first.filter(v => v !== null).length, good = first.filter(v => v === true).length;
  const errs = [];
  for (let t = 0; t < 25; t++) {
    const okT = same(G[t], T[t]);
    if (!okT) errs.push([t, 'à corriger']);
    else if (first[t] === false) errs.push([t, 'calcul faux au premier essai, puis corrigé']);
  }
  let h = '<p style="text-align:center"><b>' + score + '/25</b> ' + W.case + 's correctes';
  if (tried) h += ' · calculs justes du premier coup : <b>' + good + '/' + tried + '</b>';
  h += '</p>';
  if (errs.length) h += '<details' + (score < 25 ? ' open' : '') + '><summary class="pxlab" style="cursor:pointer">À revoir (' + errs.length + ') — touche une ligne pour y aller</summary><ul class="errl">' +
    errs.map(([t, why]) => '<li data-go="' + t + '"><b>' + cap(W.case) + ' ' + (t+1) + '</b> — ' + why + '</li>').join('') + '</ul></details>';
  return h;
}
function stars(score){ const s = score === 25 ? 3 : score >= 20 ? 2 : score >= 12 ? 1 : 0; return '<div class="stars" aria-label="' + s + ' étoiles sur 3">' + '★'.repeat(s) + '<span style="opacity:.25">' + '★'.repeat(3 - s) + '</span></div>'; }
function bindGo(){ dlg.querySelectorAll('[data-go]').forEach(li => li.addEventListener('click', () => { close(); selectTile(+li.dataset.go, true); })); }
function reveal(win){
  revealed = true;
  open('<h2>' + (win ? 'Image révélée !' : 'Le dessin final') + '</h2>' + (win ? stars(25) : '') + bigImage(true) +
       '<p class="reveal-name">C\'était ' + D.nom + ' !</p>' + (win ? bilan(25) : '') +
       '<div class="row"><button class="pxbtn main" data-close>Fermer</button>' + (win ? '<button class="pxbtn" id="bAgain">Recommencer</button>' : '') + '</div>');
  const a = $('#bAgain'); if (a) a.addEventListener('click', () => { close(); raz(); });
  bindGo();
}
function check(){
  let score = 0;
  for (let t = 0; t < 25; t++) {
    const ok = same(G[t], T[t]), tile = $('#pxt' + t);
    if (ok) score++;
    tile.classList.toggle('ok', ok);
    tile.classList.toggle('ko', !ok && (touched[t] || G[t].some(v => v)));
  }
  if (score === 25) { touched = touched.map(() => true); progress(); reveal(true); return; }
  open('<h2>Vérification</h2>' + stars(score) + bilan(score) +
       '<p style="font-size:.88rem;color:var(--ink2);text-align:center;margin-top:8px">Les ' + W.case + 's entourées en rouge sont à reprendre.</p>' +
       '<div class="row"><button class="pxbtn main" data-close>Continuer</button></div>');
  bindGo();
}
function raz(){
  fresh(); revealed = false;
  for (let t = 0; t < 25; t++) { drawTile(t); $('#pxt' + t).classList.remove('ok', 'ko'); }
  progress();
  if (sel >= 0) selectTile(sel, false);
}
$('#bCheck').addEventListener('click', check);
$('#bRappel').addEventListener('click', () => open('<h2>Rappel de cours</h2><div class="rappel">' + D.rappel + '</div><div class="row"><button class="pxbtn main" data-close>Fermer</button></div>'));
$('#bCorr').addEventListener('click', () => open('<h2>Correction</h2><p style="text-align:center">Afficher l\'image finale ? La surprise sera dévoilée.</p><div class="row"><button class="pxbtn" data-close>Annuler</button><button class="pxbtn main" id="bShow">Afficher</button></div>'));
dlg.addEventListener('click', e => { if (e.target.id === 'bShow') reveal(false); });
let razArmed = null;
$('#bRaz').addEventListener('click', e => {
  const b = e.currentTarget;
  if (razArmed) { clearTimeout(razArmed); razArmed = null; b.textContent = 'Tout effacer'; raz(); return; }
  b.textContent = 'Sûr ? Touche encore'; razArmed = setTimeout(() => { razArmed = null; b.textContent = 'Tout effacer'; }, 3000);
});

/* ---------- thème clair / sombre (clé partagée mathenlarge-theme) ---------- */
const tb = $('#themeBtn');
if (tb) {
  const paint = () => { tb.textContent = document.documentElement.dataset.theme === 'dark' ? '☀️' : '🌙'; };
  tb.addEventListener('click', () => {
    const v = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = v;
    try { localStorage.setItem('mathenlarge-theme', v); } catch(_) {}
    paint();
  });
  paint();
}
/* accès pour les tests automatiques */
window.__pixel = {T, CH, get G(){ return G; }, selectTile, pick, check};
})();
/* ===== MOTEUR PIXEL ART MATHENLARGE v1.1 — JS commun (fin) ===== */
