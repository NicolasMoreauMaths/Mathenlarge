/* ═══════════════════════════════════════════════════════════════
   Mission Oral — la présentation plein écran
   passage(), apparition() et lecteur() ne dépendent de rien d'autre : elles sont recopiées telles quelles
   dans le fichier que l'élève emporte sur sa clé.
   ═══════════════════════════════════════════════════════════════ */
(function () {
'use strict';
const MO = window.MO;
MO.TRANSITIONS = [['aucune', 'Aucune'], ['fondu', 'Fondu'], ['glisse', 'Glissement'], ['balaye', 'Balayage'], ['zoom', 'Zoom'], ['rond', 'Ouverture ronde']];
MO.EFFETS = [['', 'Aucun'], ['fondu', 'Fondu'], ['glisse', 'Glissé'], ['monte', 'Montée'], ['zoom', 'Zoom'], ['rebond', 'Rebond'], ['balaye', 'Balayage']];
/* Joue une transition entre deux diapos déjà affichées. sens : 1 pour avancer, -1 pour revenir.
   fini est toujours appelé, même si l'élève passe déjà à la suivante. */
MO.passage = function passage(avant, apres, type, sens, fini) {
  var doux = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!avant || !apres || avant === apres || !apres.animate || doux || ['fondu', 'glisse', 'balaye', 'zoom', 'rond'].indexOf(type) < 0) { fini(); return null; }
  var o = { duration: type === 'fondu' ? 350 : type === 'rond' ? 560 : 440, easing: 'cubic-bezier(.3,0,.15,1)', fill: 'both' }, x = (sens < 0 ? -1 : 1) * avant.parentElement.clientWidth, L = [], pos = function (d) { return { translate: d + 'px 0' }; };
  apres.style.zIndex = 2; avant.style.zIndex = 1;
  if (type === 'fondu') L.push(apres.animate([{ opacity: 0 }, { opacity: 1 }], o));
  if (type === 'glisse') { L.push(apres.animate([pos(x), pos(0)], o)); L.push(avant.animate([pos(0), pos(-x)], o)); }
  if (type === 'balaye') L.push(apres.animate([{ clipPath: sens < 0 ? 'inset(0 100% 0 0)' : 'inset(0 0 0 100%)' }, { clipPath: 'inset(0 0 0 0)' }], o));
  if (type === 'zoom') { L.push(apres.animate([{ opacity: 0, scale: sens < 0 ? '1.08' : '.9' }, { opacity: 1, scale: '1' }], o)); L.push(avant.animate([{ scale: '1' }, { scale: sens < 0 ? '.94' : '1.06' }], o)); }
  if (type === 'rond') L.push(apres.animate([{ clipPath: 'circle(0% at 50% 50%)' }, { clipPath: 'circle(75% at 50% 50%)' }], o));
  var clos = false, fin = function () { if (clos) return; clos = true; L.forEach(function (a) { a.cancel(); }); apres.style.zIndex = avant.style.zIndex = ''; fini(); };
  L[0].onfinish = fin; return fin; // appelé par la suite si l'on appuie vite : la transition s'arrête net
};
/* Fait apparaître un élément */
MO.apparition = function apparition(e, effet, attente) {
  if (!e.animate || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) return null;
  var d = { fondu: 500, glisse: 560, monte: 520, zoom: 440, rebond: 720, balaye: 560 }[effet] || 450, K = {
    fondu: [{ opacity: 0 }, { opacity: 1 }], glisse: [{ opacity: 0, translate: '-150px 0' }, { opacity: 1, translate: '0 0' }], monte: [{ opacity: 0, translate: '0 70px' }, { opacity: 1, translate: '0 0' }],
    zoom: [{ opacity: 0, scale: '.55' }, { opacity: 1, scale: '1' }], rebond: [{ opacity: 0, scale: '.4' }, { opacity: 1, scale: '1.1', offset: .55 }, { scale: '.96', offset: .78 }, { opacity: 1, scale: '1' }],
    balaye: [{ clipPath: 'inset(-10% 100% -10% -10%)' }, { clipPath: 'inset(-10% -10% -10% -10%)' }] }[effet];
  return K ? e.animate(K, { duration: d, delay: attente || 0, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' }) : null;
};
MO.lecteur = function lecteur(R, o, passage, apparition) {
  o = o || {};
  var q = function (s) { return R.querySelector(s); };
  var sc = q('.lect-scene'), D = [].slice.call(R.querySelectorAll('.lect-scene > .dp'));
  var i = 0, t0 = 0, horloge = null, tActif = null, ferme = false, x0 = null, fin = null, lance = false, attente = [], enCours = [];
  function taille() { var k = Math.min(sc.clientWidth / 1280, sc.clientHeight / 720); D.forEach(function (d) { d.style.transform = 'translate(-50%,-50%) scale(' + k + ')'; }); }
  /* Les apparitions d'une diapo, rangées par clic : la première liste joue toute seule en arrivant */
  function pas(d) { var L = [].slice.call(d.querySelectorAll('.el[data-an]')), P = [[]]; L.sort(function (a, b) { return a.getAttribute('data-o') - b.getAttribute('data-o'); }); L.forEach(function (e) { if (e.getAttribute('data-q') === 'clic') P.push([]); P[P.length - 1].push(e); }); return P; }
  function jouer(L) { L.forEach(function (e, j) { e.style.visibility = ''; var a = apparition && apparition(e, e.getAttribute('data-an'), j * 260); if (a) enCours.push(a); }); }
  function finir() { enCours.forEach(function (a) { try { a.finish(); } catch (x) {} }); enCours = []; }
  function montrer(n) {
    if (fin) { fin(); fin = null; } finir(); // un appui rapide termine la transition en cours
    var de0 = i; i = Math.max(0, Math.min(D.length - 1, n)); var avance = i >= de0, P = pas(D[i]);
    attente = avance ? P.slice(1) : []; P.forEach(function (L) { L.forEach(function (e) { e.style.visibility = avance ? 'hidden' : ''; }); });
    var pose = function () { D.forEach(function (d, j) { d.classList.toggle('vu', j === i); }); if (avance) jouer(P[0]); };
    if (!lance || !passage || de0 === i) pose(); else { D[i].classList.add('vu'); fin = passage(D[de0], D[i], o.transition, i - de0, pose); }
    q('.lect-n').textContent = (i + 1) + ' / ' + D.length;
    q('.lect-prog i').style.width = (100 * (i + 1) / D.length) + '%';
    var zn = q('.lect-notes'); zn.textContent = (o.notes && o.notes[i]) || 'Pas de notes pour cette diapo.'; zn.scrollTop = 0;
    fermerZoom();
  }
  function ecoule() { return t0 ? (Date.now() - t0) / 1000 : 0; }
  function fmt(s) { s = Math.floor(s); return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); }
  function tic() { q('.lect-chrono').textContent = fmt(ecoule()); }
  function demarrer() { q('.lect-depart').hidden = true; t0 = Date.now(); clearInterval(horloge); horloge = setInterval(tic, 500); tic(); i = o.debut || 0; montrer(i); lance = true; taille(); R.focus(); }
  function suivant() { if (!q('.lect-depart').hidden) return; if (attente.length) { if (fin) { fin(); fin = null; } finir(); jouer(attente.shift()); return; } if (i < D.length - 1) montrer(i + 1); }
  function precedent() { if (i > 0) montrer(i - 1); }
  function basculer(c) { R.classList.toggle(c); taille(); }
  function plein() { var d = document; if (d.fullscreenElement) d.exitFullscreen(); else if (R.requestFullscreen) R.requestFullscreen().catch(function () {}); }
  function fermerZoom() { var z = q('.lect-zoom'); if (z) z.remove(); }
  function zoom(page) {
    var src = page.querySelector('.pg > *'); if (!src) return;
    var k = Math.min((R.clientHeight - 24) / 1123, (R.clientWidth - 24) / 794), z = document.createElement('div'); z.className = 'lect-zoom';
    var bo = document.createElement('div'); bo.style.width = (794 * k) + 'px'; bo.style.height = (1123 * k) + 'px';
    var c = src.cloneNode(true); c.style.transform = 'scale(' + k + ')'; bo.appendChild(c); z.appendChild(bo);
    z.addEventListener('click', function (e) { e.stopPropagation(); fermerZoom(); }); R.appendChild(z);
  }
  function fermer() {
    if (ferme) return; ferme = true; clearInterval(horloge);
    document.removeEventListener('keydown', touche); window.removeEventListener('resize', taille); document.removeEventListener('fullscreenchange', taille);
    if (document.fullscreenElement) document.exitFullscreen();
    R.remove(); if (o.surFermer) o.surFermer(i);
  }
  function touche(e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return; var k = e.key;
    if (q('.lect-zoom')) { fermerZoom(); e.preventDefault(); return; }
    if (!q('.lect-depart').hidden) { if (k === 'Enter' || k === ' ' || k === 'ArrowRight') { e.preventDefault(); demarrer(); } return; }
    if (k === 'ArrowRight' || k === 'ArrowDown' || k === 'PageDown' || k === ' ' || k === 'Enter') { e.preventDefault(); suivant(); }
    else if (k === 'ArrowLeft' || k === 'ArrowUp' || k === 'PageUp' || k === 'Backspace') { e.preventDefault(); precedent(); }
    else if (k === 'Home') montrer(0); else if (k === 'End') montrer(D.length - 1);
    else if (k === 'n' || k === 'N') basculer('avec-notes'); else if (k === 'c' || k === 'C') basculer('avec-chrono');
    else if (k === 'f' || k === 'F') plein(); else if (k === 'Escape' && !o.autonome) fermer();
  }
  sc.addEventListener('click', function (e) { var p = e.target.closest ? e.target.closest('.dp-page') : null; if (p) { zoom(p); return; } suivant(); });
  sc.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
  sc.addEventListener('touchend', function (e) { if (x0 == null) return; var dx = e.changedTouches[0].clientX - x0; x0 = null; if (dx > 60) { if (e.cancelable) e.preventDefault(); precedent(); } else if (dx < -60) { if (e.cancelable) e.preventDefault(); suivant(); } });
  R.addEventListener('mousemove', function () { R.classList.add('actif'); clearTimeout(tActif); tActif = setTimeout(function () { R.classList.remove('actif'); }, 2600); });
  R.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('[data-l]') : null; if (!b) return; var a = b.getAttribute('data-l');
    if (a === 'prec') precedent(); else if (a === 'suiv') suivant(); else if (a === 'notes') basculer('avec-notes'); else if (a === 'chrono') basculer('avec-chrono');
    else if (a === 'plein') plein(); else if (a === 'fermer') fermer(); else if (a === 'demarrer') demarrer();
  });
  document.addEventListener('keydown', touche); window.addEventListener('resize', taille); document.addEventListener('fullscreenchange', taille);
  montrer(0); taille(); if (!o.autonome) demarrer();
  return { fermer: fermer };
};
})();
