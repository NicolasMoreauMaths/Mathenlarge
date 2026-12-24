/* Le pont entre l'atelier Échecs (jeu_echecs.html) et la vue 3D (echecs-3d/vue3d.js).
   – Il ajoute le bouton « À plat / 3D » et ne télécharge la 3D que si l'élève la choisit.
   – Il montre à la vue 3D la partie de la page après chaque render(), et rend les gestes 3D aux mêmes
     fonctions que l'échiquier à plat (startDrag, endDrag, onSqClick) : une seule règle du jeu.
   Script classique, chargé après celui de la page : il lit ses variables (board, turn, history…). */
(function () {
  'use strict';
  const BASE = (document.currentScript.src || '').replace(/pont\.js.*$/, '');
  const $ = id => document.getElementById(id), lis = (k, d) => { try { return localStorage.getItem(k) || d; } catch (e) { return d; } }, garde = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
  const ecran = $('screen-game'), cadre = ecran.querySelector('.board-wrap'), jeu = ecran.querySelector('.app');
  let vue = null, choix = lis('echecs-vue', 'plat'), style = lis('echecs-pieces', 'marbre'), en3d = false, charge = null, mat = -1;
  const calme = matchMedia('(prefers-reduced-motion: reduce)');
  if (style !== 'marbre' && style !== 'bois') style = 'marbre';

  /* ── Boutons ── */
  const ICO = {
    plat: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h16v16H4zM4 12h16M12 4v16" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M4 4h8v8H4zM12 12h8v8h-8z" fill="currentColor" opacity=".45"/></svg>',
    cube: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8 21 7.6v8.8l-9 4.8-9-4.8V7.6z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M3 7.6l9 4.8 9-4.8M12 12.4v8.8" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
    centre: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9a8.5 8.5 0 1 1-.4 5M4 4v5h5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>' };
  const barre = document.createElement('div'); barre.id = 'vue-barre';
  barre.innerHTML = '<div class="vue-choix" role="group" aria-label="Vue de l\'échiquier"><button type="button" data-vue="plat">' + ICO.plat + 'À plat</button><button type="button" data-vue="3d">' + ICO.cube + '<span class="vue-3d">3D</span></button></div>';
  const outils = document.createElement('div'); outils.id = 'vue-outils';
  outils.innerHTML = '<div class="vue-choix" role="group" aria-label="Style des pièces"><button type="button" data-style="marbre">Marbre</button><button type="button" data-style="bois">Bois</button></div><button type="button" id="vue-centre">' + ICO.centre + 'Recentrer</button>';
  const annonce = document.createElement('p'); annonce.className = 'e3d-dit'; annonce.setAttribute('aria-live', 'polite');
  const credit = document.createElement('p'); credit.id = 'vue-credit';
  credit.innerHTML = 'Pièces de marbre et cavaliers : « A Beautiful Game », ASWF / MaterialX et Ed Mackey, d’après Moeen et Mujtaba Sayed, <a href="https://creativecommons.org/licenses/by/4.0/deed.fr" target="_blank" rel="noopener">CC BY 4.0</a>, allégées et retouchées. Pièces de bois : « Chess Set 1 », rehcub (CC0). Plateau : KillGorack (CC0). 3D : three.js. <a href="' + BASE + 'licences.txt" target="_blank" rel="noopener">Détails</a>';
  jeu.append(barre, outils, annonce, credit);
  const boite = document.createElement('div'); boite.id = 'vue3d'; cadre.appendChild(boite);
  barre.querySelectorAll('button').forEach(b => b.onclick = () => choisir(b.dataset.vue));
  outils.querySelectorAll('[data-style]').forEach(b => b.onclick = () => changeStyle(b.dataset.style));
  $('vue-centre').onclick = () => vue && vue.recentre();
  function boutons() {
    barre.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String((b.dataset.vue === '3d') === (choix === '3d'))));
    outils.querySelectorAll('[data-style]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.style === style)));
  }
  const ditBouton = t => { barre.querySelector('.vue-3d').textContent = t; };

  /* Ordinateur : colonne de droite (état, vue, actions) et feuille de partie à gauche. Sur téléphone, l'ordre d'avant est gardé. */
  const cote = ecran.querySelector('.side'), droite = document.createElement('div'), feuille = $('movelist').closest('.card'), statut = $('status'), partie = $('card-partie'), revanche = $('rematch-banner');
  droite.className = 'e-droite'; feuille.classList.add('e-feuille');
  const large = matchMedia('(min-width:901px)');
  function range() {
    if (large.matches) { droite.append(statut, barre, outils, revanche, partie, credit); cote.append(droite, feuille); }
    else { cote.append(partie, statut, revanche, feuille, credit); droite.remove(); jeu.append(barre, outils, annonce); }
  }
  large.addEventListener('change', range); range();

  /* ── Passer d'une vue à l'autre ── */
  function choisir(v) { choix = v; garde('echecs-vue', v); boutons(); if (v === '3d') ouvre(); else ferme(); }
  function pasDe3d() { charge = null; if (vue) { try { vue.r.dispose(); } catch (e) {} vue.toile.remove(); vue = null; } ferme(); choix = 'plat'; boutons(); ditBouton('3D'); toast('La vue 3D n\'est pas disponible ici pour le moment : on continue à plat.'); }
  const couleurs = () => { const s = getComputedStyle(document.documentElement); return { claire: s.getPropertyValue('--light-sq').trim(), sombre: s.getPropertyValue('--dark-sq').trim(), soir: document.documentElement.dataset.theme === 'dark' }; };
  function charger() {
    if (charge) return charge;
    ditBouton('3D…');
    charge = (async () => {
      const t = document.createElement('canvas'); const gl = t.getContext('webgl2'); if (!gl) throw new Error('webgl2'); const perte = gl.getExtension('WEBGL_lose_context'); if (perte) perte.loseContext();
      if (!window.Echecs3D) await new Promise((ok, non) => { const s = document.createElement('script'); s.src = BASE + 'vue3d.js'; s.onload = ok; s.onerror = non; document.head.appendChild(s); });
      const petit = matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 900, q = lis('echecs-3d-qualite', '');
      const v = new window.Echecs3D.Vue3D({ conteneur: boite, base: BASE, petit, calme: calme.matches, qualite: q === '' ? null : +q, jeu: {
        peut: i => inputAllowed() && col(board[i]) === playerColor,
        prend: i => startDrag(i, -999, -999),
        lache: i => { if (drag.active) { cible = i; endDrag(0, 0); cible = null; } else if (i < 0 && selSq !== null) { selSq = null; legalDests = []; render(); } },
        touche: i => { if (i >= 0) onSqClick({ currentTarget: { dataset: { i } } }); else if (selSq !== null) { selSq = null; legalDests = []; render(); } },
        bruit: () => _snd('move'), calme: finScene, panne: pasDe3d, zone: () => cadre.getBoundingClientRect(),
        camera: () => $('vue-centre').classList.toggle('utile', !v.estRecentree()),
        dit: i => { const p = board[i]; annonce.textContent = 'abcdefgh'[i % 8] + (8 - (i >> 3)) + (p ? ', ' + EC_NOM[p[1]] + (p[0] === 'w' ? ' blanc' : ' noir') + (ecFem(p) ? (p[0] === 'w' ? 'he' : 'e') : '') : ', case vide') + (legalDests.includes(i) ? ', coup possible' : ''); } } });
      try { await v.charge(style, couleurs(), a => ditBouton('3D ' + Math.round(a * 100) + ' %')); } catch (e) { v.toile.remove(); v.r.dispose(); throw e; }
      vue = v; ditBouton('3D'); return v;
    })();
    charge.catch(e => { console.warn('Vue 3D :', e); pasDe3d(); });
    return charge;
  }
  async function ouvre() {
    if (en3d || !screenIsGame()) return;
    try { await charger(); } catch (e) { return; }
    if (choix !== '3d' || !screenIsGame() || en3d || !vue) return;
    en3d = true; document.body.classList.add('e3d'); vue.vu && vue.passe(); vue.maj(etat(true)); vue.passe(); vue.taille(); await vue.prepare(); if (!en3d) return; vue.montre(true); requestAnimationFrame(() => boite.classList.add('pret'));
  }
  function ferme() { if (!en3d) return; en3d = false; finScene(); vue && vue.montre(false); boite.classList.remove('pret'); document.body.classList.remove('e3d'); render._sansAnim = true; render(); }
  async function changeStyle(s) {
    if (s === style && vue) return; style = s; garde('echecs-pieces', s); boutons(); if (!vue) return;
    const b = outils.querySelector('[data-style="' + s + '"]'), t = b.textContent; b.textContent = t + '…';
    try { await vue.change(s); } catch (e) { style = vue.style; garde('echecs-pieces', style); boutons(); toast('Ces pièces ne sont pas encore téléchargées : réessaie avec Internet.'); }
    b.textContent = t;
  }

  /* ── La partie de la page → la vue 3D ── */
  let tourne = false;
  function etat(sansAnim) {
    const d = history.length ? history[history.length - 1] : null, r = gameOn && inCheck(board, turn) ? kingPos(board, turn) : mat;
    return { id: PARTIE_ID, n: history.length, b: board.slice(), wc: capW.slice(), bc: capB.slice(), dernier: d && { from: d.from, to: d.to, promo: d.promo }, sel: selSq, dests: legalDests.slice(), echec: r, indice: HINT && { from: HINT.from, to: HINT.to }, noirs: (playerColor === 'b') !== tourne, sansAnim: !!sansAnim };
  }
  const _r = render; render = function () { const s = render._sansAnim; _r.apply(this, arguments); if (en3d) vue.maj(etat(s)); };
  const _rbs = resetBoardState; resetBoardState = function () { mat = -1; return _rbs.apply(this, arguments); };
  let cible = null; const _sq = sqFromPoint; sqFromPoint = function (x, y) { return cible !== null ? cible : _sq(x, y); };
  /* Le bruit d'un coup tombe quand la pièce touche le plateau. */
  const _snd = snd; snd = function (t) { if (en3d && !calme.matches && (t === 'move' || t === 'cap' || t === 'check') && vue.occupe()) vue.aLaPose(() => _snd(t)); else _snd(t); };
  /* Fin de partie : la fenêtre attend que le coup soit posé, et que le roi se couche si c'est mat. */
  const _eg = endGame; endGame = function (w, r) {
    const enJeu = gameOn; _eg.apply(this, arguments); if (!en3d || !enJeu) return;
    if (r === 'checkmate') { mat = kingPos(board, turn); vue.recent = etat(); document.body.classList.add('e3d-scene'); vue.mat(mat); }
    else if (vue.occupe()) document.body.classList.add('e3d-scene');
  };
  function finScene() { document.body.classList.remove('e3d-scene'); }
  document.addEventListener('keydown', e => { if (document.body.classList.contains('e3d-scene') && !e.metaKey && !e.ctrlKey) { e.preventDefault(); vue.passe(); } }, true);

  /* ── Écrans, thème, couleurs, retournement ── */
  const _sgs = showGameScreen; showGameScreen = function () { tourne = false; _sgs.apply(this, arguments); if (choix === '3d') { if (en3d) vue.montre(true); else ouvre(); } };
  const _gm = goMenu; goMenu = function () { if (en3d) { en3d = false; finScene(); vue.montre(false); boite.classList.remove('pret'); document.body.classList.remove('e3d'); } return _gm.apply(this, arguments); };
  window.addEventListener('popstate', () => { if (en3d && !screenIsGame()) { en3d = false; finScene(); vue.montre(false); boite.classList.remove('pret'); document.body.classList.remove('e3d'); } });
  new MutationObserver(() => { if (vue) vue.theme(couleurs().soir), vue.plateau(couleurs().claire, couleurs().sombre); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  $('theme-sel').addEventListener('change', () => { if (vue) { const c = couleurs(); vue.plateau(c.claire, c.sombre); } });
  $('btn-flip').addEventListener('click', () => { tourne = $('board').classList.contains('flip'); if (en3d) vue.maj(etat()); });
  document.addEventListener('visibilitychange', () => { if (en3d && !document.hidden) { vue.ombres(); vue.demande(); } });
  boutons();
  window.__e3d = { get vue() { return vue; }, get en3d() { return en3d; }, choisir, changeStyle };
  if (choix === '3d' && screenIsGame()) ouvre();
})();
