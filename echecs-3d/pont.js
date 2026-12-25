/* Le pont entre l'atelier Échecs (jeu_echecs.html) et la vue 3D (echecs-3d/vue3d.js).
   – Il ajoute le bouton « À plat / 3D » et ne télécharge la 3D que si l'élève la choisit.
   – Il montre à la vue 3D la partie de la page après chaque render(), et rend les gestes 3D aux mêmes
     fonctions que l'échiquier à plat (startDrag, endDrag, onSqClick) : une seule règle du jeu.
   Script classique, chargé après celui de la page : il lit ses variables (board, turn, coupsJoues…). */
(function () {
  'use strict';
  const BASE = (document.currentScript.src || '').replace(/pont\.js.*$/, '');
  const $ = id => document.getElementById(id), lis = (k, d) => { try { return localStorage.getItem(k) || d; } catch (e) { return d; } }, garde = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
  const calme = matchMedia('(prefers-reduced-motion: reduce)'), large = matchMedia('(min-width:901px)');
  let vue = null, en3d = false, charge = null, mat = -1, src = null, style = lis('echecs-pieces', 'marbre');
  if (style !== 'marbre' && style !== 'bois') style = 'marbre';

  /* ── Les trois écrans qui ont un échiquier. Chacun dit ce qu'il montre, et à quelle fonction de la page va chaque geste. ── */
  const rois = b => ['w', 'b'].map(c => { const k = kingPos(b, c); return k >= 0 && inCheck(b, c) ? k : -1; }).filter(k => k >= 0);
  const PARTIE = {
    nom: 'partie', ecran: $('screen-game'), cle: 'echecs-vue',
    etat(sansAnim) {
      const d = coupsJoues.length ? coupsJoues[coupsJoues.length - 1] : null, r = gameOn && inCheck(board, turn) ? kingPos(board, turn) : mat;
      return { id: 'partie' + PARTIE_ID, n: coupsJoues.length, b: board.slice(), wc: capW.slice(), bc: capB.slice(), dernier: d && { from: d.from, to: d.to, promo: d.promo }, sel: selSq, dests: legalDests.slice(), echec: r, indice: HINT && { from: HINT.from, to: HINT.to },
        noirs: (playerColor === 'b') !== $('board').classList.contains('flip'), sansAnim: !!sansAnim };
    },
    peut: i => inputAllowed() && col(board[i]) === playerColor,
    refuse: i => { if (!gameOn || HINT_BUSY) ditBlocage(i); },
    prend: i => startDrag(i, -999, -999),
    lache: i => { if (drag.active) { cible = i; endDrag(0, 0); cible = null; } else if (i < 0) PARTIE.oublie(); },
    touche: i => { if (i >= 0) onSqClick({ currentTarget: { dataset: { i } } }); else PARTIE.oublie(); },
    oublie: () => { if (selSq !== null) { selSq = null; legalDests = []; render(); } },
    plat: () => { render._sansAnim = true; render(); }
  };
  /* Leçons et puzzles ne gardent pas la liste des coups : on la suit ici, pour animer le bon coup et ranger les prises. */
  function suivre(o, cle, b, last) {
    if (o.cle !== cle) Object.assign(o, { cle, k: (o.k || 0) + 1, n: 0, base: b, b, last: null });
    else if (b.some((x, i) => x !== o.b[i])) { const suit = last && last !== o.last && o.b[last.from] && !b[last.from] && b[last.to] && col(b[last.to]) === col(o.b[last.from]); o.n += suit ? 1 : -1; o.b = b; o.last = last; o.suit = suit; }
    const manque = c => { const L = []; let promus = 0; for (const t of ['Q', 'R', 'B', 'N', 'P']) { let d = o.base.filter(p => p === c + t).length - b.filter(p => p === c + t).length; if (d < 0) { promus -= d; d = 0; } if (t === 'P') d -= promus; for (let k = 0; k < d; k++) L.push(c + t); } return L; };
    const range = (k, L) => { const v = (o[k] || []).filter(p => { const i = L.indexOf(p); if (i < 0) return false; L.splice(i, 1); return true; }); return (o[k] = v.concat(L)); };   // la dernière prise se range au bout
    return { n: o.n, b: b.slice(), wc: range('wc', manque('b')).slice(), bc: range('bc', manque('w')).slice() };
  }
  const ECOLE3D = {
    nom: 'ecole', ecran: $('screen-lecon'), cle: 'echecs-vue-ecole', o: {},
    etat() {
      const o = this.o, last = EC.last; if (o.ec !== EC || o.i !== EC.i) { o.ec = EC; o.i = EC.i; o.cle = null; }
      const s = suivre(o, 1, EC.P.b, last), e = rois(EC.P.b);
      return { ...s, id: 'ecole' + o.k, dernier: last && { from: last.from, to: last.to, promo: last.promo }, sel: EC.sel == null ? null : EC.sel, dests: EC.dests.slice(), passant: EC.sel != null && typ(EC.P.b[EC.sel]) === 'P' ? EC.P.ep : null, echec: e.length ? e[0] : -1, echecs: e, indice: EC.indice, etoiles: EC.etoiles.slice(), noirs: false, sansAnim: !!(vue && vue.tenue) };
    },
    peut: i => !!EC && !EC.lock && !EC.fini && col(EC.P.b[i]) === 'w' && !EC.fixes.has(i),
    prend: i => ecChoisir(i),
    lache: i => { if (EC.sel == null || i === EC.sel) return; if (i >= 0 && EC.dests.includes(i)) ecTente(EC.sel, i, true); else if (i < 0) ECOLE3D.oublie(); else ecDessine(); },
    touche: i => { if (!EC || EC.lock || EC.fini) return; if (EC.sel != null && EC.dests.includes(i)) ecTente(EC.sel, i, false); else if (i >= 0 && ECOLE3D.peut(i)) ecChoisir(i); else ECOLE3D.oublie(); },
    oublie: () => { if (EC && EC.sel != null) { EC.sel = null; EC.dests = []; ecDessine(); } },
    plat: () => { if (EC) ecDessine(); }
  };
  const PUZZLE = {
    nom: 'puzzle', ecran: $('screen-puzzle'), cle: 'echecs-vue-puzzle', o: {},
    etat() {
      const o = this.o, last = PZ.last; if (o.pz !== PZ) { o.pz = PZ; o.cle = null; }
      const s = suivre(o, 1, PZ.P.b, last), e = rois(PZ.P.b); if (PZ.bad != null && !e.includes(PZ.bad)) e.push(PZ.bad);
      return { ...s, id: 'puzzle' + o.k, dernier: last && { from: last.from, to: last.to, promo: last.promo }, sel: PZ.sel == null ? null : PZ.sel, dests: PZ.dests.slice(), passant: PZ.sel != null && typ(PZ.P.b[PZ.sel]) === 'P' ? PZ.P.ep : null, echec: rois(PZ.P.b)[0] ?? -1, echecs: e, indice: PZ.hint && { from: PZ.hint[0], to: PZ.hint[1] }, noirs: PZ.col === 'b', sansAnim: !!(vue && vue.tenue) };
    },
    peut: i => !!PZ && !PZ.fini && !PZ.attente && !PZ.noClick && col(PZ.P.b[i]) === PZ.col,
    prend: i => pzClic(i),
    lache: i => { if (PZ.sel == null || i === PZ.sel) return; if (i >= 0 && PZ.dests.includes(i)) pzClic(i); else PUZZLE.oublie(); },
    touche: i => { if (i >= 0) pzClic(i); else PUZZLE.oublie(); },
    oublie: () => { if (PZ && PZ.sel != null) { PZ.sel = null; PZ.dests = []; pzDessine(); } },
    plat: () => { if (PZ) pzDessine(); }
  };
  const SOURCES = [PARTIE, ECOLE3D, PUZZLE];

  /* ── Boutons ── */
  const ICO = {
    plat: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h16v16H4zM4 12h16M12 4v16" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M4 4h8v8H4zM12 12h8v8h-8z" fill="currentColor" opacity=".45"/></svg>',
    cube: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8 21 7.6v8.8l-9 4.8-9-4.8V7.6z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M3 7.6l9 4.8 9-4.8M12 12.4v8.8" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
    centre: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9a8.5 8.5 0 1 1-.4 5M4 4v5h5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>' };
  const annonce = document.createElement('p'); annonce.className = 'e3d-dit'; annonce.setAttribute('aria-live', 'polite'); document.body.appendChild(annonce);
  const boite = document.createElement('div'); boite.id = 'vue3d';
  for (const s of SOURCES) {
    s.cadre = s.ecran.querySelector('.board-wrap'); s.choix = lis(s.cle, 'plat');
    s.barre = document.createElement('div'); s.barre.className = 'vue-barre';
    s.barre.innerHTML = '<div class="vue-choix" role="group" aria-label="Vue de l\'échiquier"><button type="button" data-vue="plat">' + ICO.plat + 'À plat</button><button type="button" data-vue="3d">' + ICO.cube + '<span class="vue-3d">3D</span></button></div>';
    s.outils = document.createElement('div'); s.outils.className = 'vue-outils';
    s.outils.innerHTML = '<div class="vue-choix" role="group" aria-label="Pièces en 3D"><button type="button" data-style="marbre">Marbre</button><button type="button" data-style="bois">Bois</button></div><button type="button" class="vue-centre" title="Remettre la vue en place">' + ICO.centre + '<span>Recentrer</span></button>';
    s.barre.querySelectorAll('button').forEach(b => b.onclick = () => choisir(b.dataset.vue));
    s.outils.querySelectorAll('[data-style]').forEach(b => b.onclick = () => changeStyle(b.dataset.style));
    s.outils.querySelector('.vue-centre').onclick = () => vue && vue.recentre();
    if (s !== PARTIE) { s.ecran.querySelector('.lecon-tete').appendChild(s.barre); }
  }
  const tous = (q, f) => SOURCES.forEach(s => [s.barre, s.outils].forEach(x => x.querySelectorAll(q).forEach(b => f(b, s))));
  function boutons() {
    tous('[data-vue]', (b, s) => b.setAttribute('aria-pressed', String((b.dataset.vue === '3d') === (s.choix === '3d'))));
    tous('[data-style]', b => b.setAttribute('aria-pressed', String(b.dataset.style === style)));
  }
  const ditBouton = t => tous('.vue-3d', b => { b.textContent = t; });

  /* Ordinateur : colonne de droite (état, vue, actions) et feuille de partie à gauche. Sur téléphone, l'ordre d'avant est gardé. */
  const jeu = PARTIE.ecran.querySelector('.app'), cote = PARTIE.ecran.querySelector('.side'), droite = document.createElement('div'), feuille = $('movelist').closest('.card'), statut = $('status'), partie = $('card-partie'), revanche = $('rematch-banner');
  droite.className = 'e-droite'; feuille.classList.add('e-feuille');
  function range() {
    if (large.matches) { droite.append(statut, PARTIE.barre, PARTIE.outils, revanche, partie); cote.append(droite, feuille); }
    else { cote.append(partie, statut, revanche, feuille); droite.remove(); jeu.append(PARTIE.barre, PARTIE.outils); }
    for (const s of [ECOLE3D, PUZZLE]) if (large.matches) s.ecran.querySelector('.lecon-cote').append(s.outils); else s.cadre.after(s.outils);
  }
  large.addEventListener('change', range); range();

  /* ── Passer d'une vue à l'autre ── */
  function choisir(v) { if (!src) return; src.choix = v; garde(src.cle, v); boutons(); if (v === '3d') ouvre(); else ferme(true); }
  function pasDe3d() { charge = null; ferme(true); if (vue) { try { vue.r.dispose(); } catch (e) {} vue.toile.remove(); vue = null; } SOURCES.forEach(s => { s.choix = 'plat'; }); boutons(); ditBouton('3D'); toast('La vue 3D n\'est pas disponible ici pour le moment : on continue à plat.'); }
  const couleurs = () => { const s = getComputedStyle(document.documentElement); return { claire: s.getPropertyValue('--light-sq').trim(), sombre: s.getPropertyValue('--dark-sq').trim(), soir: document.documentElement.dataset.theme === 'dark' }; };
  function charger() {
    if (charge) return charge;
    ditBouton('3D…'); const suivi = !!(navigator.serviceWorker && navigator.serviceWorker.controller);
    charge = (async () => {
      const t = document.createElement('canvas'); const gl = t.getContext('webgl2'); if (!gl) throw new Error('webgl2'); const perte = gl.getExtension('WEBGL_lose_context'); if (perte) perte.loseContext();
      if (!window.Echecs3D) await new Promise((ok, non) => { const s = document.createElement('script'); s.src = BASE + 'vue3d.js'; s.onload = ok; s.onerror = non; document.head.appendChild(s); });
      const petit = matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 900, q = lis('echecs-3d-qualite', '');
      const v = new window.Echecs3D.Vue3D({ conteneur: boite, base: BASE, petit, calme: calme.matches, qualite: q === '' ? null : +q, jeu: {
        peut: i => !!src && src.peut(i), prend: i => src && src.prend(i), lache: i => src && src.lache(i), touche: i => src && src.touche(i), refuse: i => src && src.refuse && src.refuse(i),
        promo: () => $('modal-promo').classList.contains('show'),
        bruit: () => _snd('move'), calme: finScene, panne: pasDe3d, pente: () => src === PARTIE || !src ? 1.05 : 1.12, zone: () => boite.parentNode.getBoundingClientRect(),
        camera: () => tous('.vue-centre', b => b.classList.toggle('utile', !v.estRecentree())),
        dit: i => { const e = v.recent, p = e.b[i]; annonce.textContent = 'abcdefgh'[i % 8] + (8 - (i >> 3)) + (p ? ', ' + EC_NOM[p[1]] + (p[0] === 'w' ? (ecFem(p) ? ' blanche' : ' blanc') : (ecFem(p) ? ' noire' : ' noir')) : ', case vide') + (e.etoiles && e.etoiles.includes(i) ? ', étoile' : '') + (e.dests.includes(i) ? ', coup possible' : ''); } } });
      try { await v.charge(style, couleurs(), a => ditBouton('3D ' + Math.round(a * 100) + ' %')); } catch (e) { v.toile.remove(); v.r.dispose(); throw e; }
      vue = v; ditBouton('3D'); if (!suivi) horsConnexion(); return v;
    })();
    charge.catch(e => { console.warn('Vue 3D :', e); pasDe3d(); });
    return charge;
  }
  /* Toute première visite : le gardien hors connexion (sw.js) n'était pas encore là pendant le téléchargement. On lui montre les fichiers, déjà dans le navigateur. */
  function horsConnexion() {
    if (!navigator.serviceWorker) return;
    const f = () => performance.getEntriesByType('resource').map(r => r.name).filter(n => n.startsWith(BASE)).forEach(n => fetch(n).catch(() => {}));
    if (navigator.serviceWorker.controller) f(); else navigator.serviceWorker.addEventListener('controllerchange', f, { once: true });
  }
  async function ouvre() {
    const s = src; if (en3d || !s) return;
    if (boite.parentNode !== s.cadre) s.cadre.appendChild(boite);
    try { await charger(); } catch (e) { return; }
    if (src !== s || s.choix !== '3d' || en3d || !vue) return;
    en3d = true; document.body.classList.add('e3d', 'e3d-' + s.nom); vue.passe(); vue.maj(s.etat(true)); vue.passe(); vue.recentre(true); vue.taille(); await vue.prepare(); if (!en3d) return; vue.montre(true); requestAnimationFrame(() => boite.classList.add('pret'));
  }
  function ferme(redessine) {
    if (!en3d) return; en3d = false; finScene(); if (vue) vue.montre(false); boite.classList.remove('pret'); document.body.classList.remove('e3d', 'e3d-partie', 'e3d-ecole', 'e3d-puzzle'); if (redessine && src) src.plat();
  }
  async function changeStyle(s) {
    if (s === style && vue) return; style = s; garde('echecs-pieces', s); boutons(); if (!vue) return;
    ditStyle(s, '…'); try { await vue.change(s); } catch (e) { style = vue.style; garde('echecs-pieces', style); boutons(); toast('Ces pièces ne sont pas encore téléchargées : réessaie avec Internet.'); }
    ditStyle(s, '');
  }
  const ditStyle = (s, fin) => tous('[data-style="' + s + '"]', b => { b.textContent = (s === 'marbre' ? 'Marbre' : 'Bois') + fin; });

  /* Quel écran est affiché ? La vue 3D suit l'élève d'un écran à l'autre, selon ce qu'il a choisi pour chacun. */
  const visible = s => s.ecran.style.display !== 'none';
  function accorde() { const s = SOURCES.find(visible) || null; if (s === src) return; ferme(false); src = s; if (s && s.choix === '3d') ouvre(); }
  const oeil = new MutationObserver(accorde); SOURCES.forEach(s => oeil.observe(s.ecran, { attributes: true, attributeFilter: ['style'] }));

  /* ── La page redessine son échiquier → la vue 3D suit ── */
  const suit = (s, sansAnim) => { if (en3d && src === s && visible(s)) vue.maj(s.etat(sansAnim)); };
  const _r = render; render = function () { const s = render._sansAnim; _r.apply(this, arguments); suit(PARTIE, s); };
  const _rbs = resetBoardState; resetBoardState = function () { mat = -1; return _rbs.apply(this, arguments); };
  const _ed = ecDessine; ecDessine = function () { _ed.apply(this, arguments); suit(ECOLE3D); };
  const _pd = pzDessine; pzDessine = function () { _pd.apply(this, arguments); suit(PUZZLE); };
  const _fb = ecFb; ecFb = function (t, c) { _fb.apply(this, arguments); if (en3d && src === ECOLE3D && EC.last && (c === 'err' || EC.fini && c === 'ok')) { const i = EC.last.to; queueMicrotask(() => vue.aLaPose(() => vue.eclat(i, c === 'ok'))); } };
  let cible = null; const _sq = sqFromPoint; sqFromPoint = function (x, y) { return cible !== null ? cible : _sq(x, y); };
  /* Le bruit d'un coup tombe quand la pièce touche le plateau. */
  const _snd = snd; snd = function (t) { if (en3d && !calme.matches && (t === 'move' || t === 'cap' || t === 'check')) queueMicrotask(() => { if (vue && vue.occupe()) vue.aLaPose(() => _snd(t)); else _snd(t); }); else _snd(t); };
  /* Fin de partie : la fenêtre attend que le coup soit posé, et que le roi se couche si c'est mat. */
  const _eg = endGame; endGame = function (w, r) {
    const enJeu = gameOn; _eg.apply(this, arguments); if (!en3d || src !== PARTIE || !enJeu) return;
    if (r === 'checkmate') { mat = kingPos(board, turn); vue.recent = PARTIE.etat(); document.body.classList.add('e3d-scene'); vue.mat(mat); }
    else if (vue.occupe()) document.body.classList.add('e3d-scene');
  };
  function finScene() { document.body.classList.remove('e3d-scene'); }
  document.addEventListener('keydown', e => { if (document.body.classList.contains('e3d-scene') && !e.metaKey && !e.ctrlKey) { e.preventDefault(); vue.passe(); } }, true);

  /* ── Thème, couleurs, retournement ── */
  const recolore = () => { if (vue) { const c = couleurs(); if (c.soir !== vue.soir) vue.theme(c.soir); vue.plateau(c.claire, c.sombre); } };
  new MutationObserver(recolore).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'style', 'class'] });
  $('theme-sel').addEventListener('change', recolore);
  $('btn-flip').addEventListener('click', () => suit(PARTIE));
  document.addEventListener('visibilitychange', () => { if (en3d && !document.hidden) { vue.ombres(); vue.demande(); } });
  boutons(); accorde();
  window.__e3d = { get vue() { return vue; }, get en3d() { return en3d; }, get src() { return src && src.nom; }, choisir, changeStyle };
})();
