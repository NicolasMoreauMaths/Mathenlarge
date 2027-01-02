/* ══════════════════════════════════════════════════════════════════
   GeoGebra au collège — le meneur des activités, commun à tous les niveaux
   (missions : missions-6e.js, missions-5e.js…, calculs communs : commun.js).
   Le vrai GeoGebra est chargé depuis geogebra.org et posé, transparent,
   sur une carte ou une photo. Pour corriger, on secoue la figure : on déplace
   les points de départ et on regarde si la construction tient. Un point
   posé à l'œil ne tient pas.
   Progression : localStorage NIVEAU.cle = { 1: [0,1…], … }, ou sous le code
   personnel de l'élève quand il l'a donné (bonus.js, 4e et 3e).
   Essai automatique : tests/essai.mjs
   ══════════════════════════════════════════════════════════════════ */
(function () {
'use strict';
const N = +document.documentElement.dataset.activite, ACT = ACTIVITES[N], M = ACT.missions;
const LARG = 16, HAUT = 12, NIV = NIVEAU, CLE = NIV.cle, BASE = `geogebra-college/images/${NIV.images}/`, BONUS = window.BONUS || null;
const NOIR = NIV.sombre ? [232, 238, 252] : [70, 48, 28], ENCRE = NIV.encre || [190, 40, 30], BLEU = NIV.sombre ? [95, 175, 255] : [21, 101, 192], UNITE = m => m.unite || 'km';
const RETOUR = 'index.html?chapitre=' + encodeURIComponent(NIV.chapitre), TACTILE = matchMedia('(pointer:coarse)').matches;
const PETIT = Math.min(innerWidth, screen.width) < 520; // téléphone : la barre garde toute sa place pour les outils
const $ = s => document.querySelector(s);
const OUTILS = {
  0: ['Déplacer', 'attrape un point bleu et fais-le glisser.'],
  1: ['Point', 'clique à l\'endroit où tu veux placer un point.'],
  5: ['Intersection', 'clique sur les deux lignes qui se coupent.'],
  19: ['Milieu ou centre', 'clique sur deux points, ou sur un segment.'],
  15: ['Segment', 'clique sur les deux extrémités.'],
  2: ['Droite', 'clique sur deux points : la droite passe par les deux.'],
  7: ['Vecteur', 'clique sur le point de départ de la flèche, puis sur son point d\'arrivée.'],
  16: ['Polygone', 'clique sur chaque sommet, puis de nouveau sur le premier pour fermer.'],
  4: ['Perpendiculaire', 'clique sur le point, puis sur la droite : une droite perpendiculaire se trace.'],
  3: ['Parallèle', 'clique sur le point, puis sur la droite : une droite parallèle se trace.'],
  8: ['Médiatrice', 'clique sur deux points, ou sur un segment.'],
  10: ['Cercle (centre-point)', 'clique sur le centre, puis sur un point du cercle.'],
  34: ['Cercle (centre-rayon)', 'clique sur le centre, puis écris le rayon et valide.'],
  30: ['Symétrie axiale', 'clique sur la figure, puis sur l\'axe.'],
  29: ['Symétrie centrale', 'clique sur la figure, puis sur le centre.'],
  31: ['Translation', 'clique sur la figure, puis sur la flèche.'],
  32: ['Rotation', 'clique sur la figure, puis sur le centre. Écris l\'angle et choisis le sens.'],
  33: ['Homothétie', 'clique sur la figure, puis sur le centre. Écris le rapport.'],
  36: ['Angle', 'clique à l\'intérieur d\'une figure : tous ses angles s\'affichent.'],
  38: ['Distance', 'clique sur deux points : la distance s\'affiche.'],
  6: ['Effacer', 'clique sur ce que tu veux enlever.']
};

let api = null, i = 0, mission = null, base = [], ancres = [], occupe = false, reussi = false, mode = 0, tour = 0, margot = null, minuteurTaille = 0, icones = {}, mesureVue = '', enPose = false;

/* ───────── Progression ───────── */
function lire() { if (BONUS && BONUS.ouvert()) return BONUS.lire(); try { return JSON.parse(localStorage.getItem(CLE)) || {}; } catch (e) { return {}; } }
const faites = () => lire()[N] || [];
function noter(k) { const s = lire(), f = s[N] || []; if (!f.includes(k)) f.push(k); s[N] = f; if (BONUS && BONUS.ouvert()) return BONUS.ecrire(s); try { localStorage.setItem(CLE, JSON.stringify(s)); } catch (e) {} }
const ouverte = k => k === 0 || faites().includes(k) || faites().includes(k - 1);

/* ───────── Ce que GeoGebra a sur sa feuille ───────── */
const dd = (P, Q) => Math.hypot(P[0] - Q[0], P[1] - Q[1]);
const PRES = 0.02, POLYS = ['triangle', 'quadrilateral', 'pentagon', 'hexagon', 'polygon'];
const G = {
  p: n => [api.getXcoord(n), api.getYcoord(n)],
  v: (a, b) => { const A = G.p(a), B = G.p(b); return [B[0] - A[0], B[1] - A[1]]; },
  noms: t => api.getAllObjectNames(t).filter(n => api.isDefined(n)),
  neufs: t => G.noms(t).filter(n => !base.includes(n)),
  libres: () => G.neufs('point').map(G.p),
  point: P => G.neufs('point').some(n => dd(G.p(n), P) < PRES),
  presque: P => G.neufs('point').some(n => dd(G.p(n), P) < 0.6),
  ancres: () => ancres.length,
  coef(n) { const m = /<coords x="([^"]+)" y="([^"]+)" z="([^"]+)"/.exec(api.getXML(n)); if (!m) return null; const a = +m[1], b = +m[2], l = Math.hypot(a, b); return l ? [a / l, b / l, m[3] / l] : null; },
  /* extrémités d'un segment : « Segment[A, B] », les sommets anonymes sont écrits « (x, y) » */
  sommets(n) {
    const m = /^\w+\[(.*)\]$/.exec(api.getCommandString(n, false)); if (!m) return [];
    return (m[1].match(/\([^()]*\)|[^,\s][^,]*/g) || []).map(t => { t = t.trim(); if (t[0] === '(') return t.slice(1, -1).split(',').map(Number); return api.exists(t) && api.getObjectType(t) === 'point' ? G.p(t) : null; });
  },
  bouts: n => { const L = G.sommets(n).slice(0, 2); return L.length === 2 && L[0] && L[1] ? L : null; },
  segments: () => G.neufs('segment').map(G.bouts).filter(Boolean),
  segmentXY: (P, Q) => G.noms('segment').map(G.bouts).some(s => s && (dd(s[0], P) < PRES && dd(s[1], Q) < PRES || dd(s[0], Q) < PRES && dd(s[1], P) < PRES)),
  segment: (a, b) => G.segmentXY(G.p(a), G.p(b)),
  nouvelles: () => G.neufs('line').map(G.coef).filter(Boolean),
  passe: (c, P) => Math.abs(c[0] * P[0] + c[1] * P[1] + c[2]) < PRES,
  droite: (a, b) => G.nouvelles().some(c => G.passe(c, G.p(a)) && G.passe(c, G.p(b))),
  droiteVers(n, v, perp) { const l = Math.hypot(...v); return G.nouvelles().some(c => G.passe(c, G.p(n)) && Math.abs(perp ? (c[0] * v[1] - c[1] * v[0]) / l : (c[0] * v[0] + c[1] * v[1]) / l) < 0.002); },
  cercles: () => G.neufs('circle').map(n => { const m = /<matrix A0="([^"]+)" A1="[^"]+" A2="([^"]+)" A3="[^"]+" A4="([^"]+)" A5="([^"]+)"/.exec(api.getXML(n)); if (!m) return null; const k = +m[1], x = -m[3] / k, y = -m[4] / k; return { c: [x, y], r: Math.sqrt(Math.max(0, x * x + y * y - m[2] / k)) }; }).filter(Boolean),
  cercle: (n, r) => G.cercles().some(c => dd(c.c, G.p(n)) < PRES && Math.abs(c.r - r) < PRES),
  polys: () => POLYS.flatMap(t => G.neufs(t)).map(n => G.sommets(n).filter(Boolean)),
  /* un polygone dont les sommets sont exactement ces points, dans cet ordre (peu importe le départ et le sens) */
  poly: L => G.polys().some(p => { const n = p.length; return n === L.length && p.some((_, s) => [1, -1].some(k => L.every((P, i) => dd(P, p[(s + k * i + 2 * n) % n]) < PRES))); }),
  carres: () => G.polys().filter(p => { if (p.length !== 4) return false; const c = p.map((P, k) => dd(P, p[(k + 1) % 4])); return c[0] > 0.3 && Math.max(...c) - Math.min(...c) < PRES && Math.abs(dd(p[0], p[2]) - dd(p[1], p[3])) < PRES; }),
  vecteurs: () => G.neufs('vector').map(G.p),
  angles: () => G.neufs('angle'),
  valeur: n => api.getValue(n),
  mesures: () => G.neufs('numeric').map(n => api.getValue(n)),
  quadri(a, b, carre) {
    const A = G.p(a), B = G.p(b);
    return G.polys().some(p => {
      if (p.length !== 4 || !p.some(P => dd(P, A) < PRES) || !p.some(P => dd(P, B) < PRES)) return false;
      const c = p.map((P, k) => { const Q = p[(k + 1) % 4]; return [Q[0] - P[0], Q[1] - P[1]]; }), L = c.map(v => Math.hypot(...v));
      if (Math.min(...L) < 0.3) return false;
      const coteAB = p.some((P, k) => { const Q = p[(k + 1) % 4]; return dd(P, A) < PRES && dd(Q, B) < PRES || dd(P, B) < PRES && dd(Q, A) < PRES; });
      return coteAB && c.every((v, k) => Math.abs(v[0] * c[(k + 1) % 4][0] + v[1] * c[(k + 1) % 4][1]) / (L[k] * L[(k + 1) % 4]) < 0.002) && (!carre || Math.max(...L) - Math.min(...L) < PRES);
    });
  }
};

/* ───────── Page ───────── */
document.body.insertAdjacentHTML('afterbegin', `
<header>
  <a id="retour" href="${RETOUR}" aria-label="Retour au chapitre Programmation"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></a>
  <div><h1>${ACT.titre}</h1><p>${ACT.sous}</p></div>
  ${BONUS ? BONUS.bouton() : ''}
  <nav id="etapes" aria-label="Les missions"></nav>
</header>
<main>
  <section id="mission"><h2 id="titre"></h2><p id="texte"></p><ol id="pas" hidden></ol>
        <h3 id="outilsTitre">Les outils de cette mission</h3><div id="outils" role="group" aria-labelledby="outilsTitre"></div><p id="aide" aria-live="polite"></p><button id="revoir">Voir le tuto de cet outil</button><div id="mots"></div></section>
  <section id="plateau">
    <div id="carte"><div id="decor" aria-hidden="true"></div><div id="ggb"></div><output id="mesure" hidden></output><p id="attente">GeoGebra se prépare…</p></div>
  </section>
  <section id="actions">
    <div id="parole"><img id="margot" src="margot.webp" alt="" width="72" height="72"><p id="dit" aria-live="polite"></p></div>
    <div id="choix"></div>
    <div id="boutons"><button id="verifier" class="fort">Vérifier</button><button id="suite" class="fort" hidden>Mission suivante</button><button id="indice" hidden>Indice</button><button id="etapesB" hidden>Voir les étapes</button><button id="annuler">Annuler</button><button id="recommencer">Recommencer</button></div>
  </section>
</main>
<div id="bilan" role="dialog" aria-modal="true" aria-labelledby="bilanTitre" hidden></div>`);
if (window.Margot) { try { margot = Margot.anime($('#margot'), {}); } catch (e) {} }
function dire(t, humeur) { $('#dit').innerHTML = toucher(t); $('#parole').dataset.humeur = humeur || ''; if (margot && margot.humeur) try { margot.humeur(humeur === 'oui' ? 'contente' : humeur === 'non' ? 'pensive' : 'calme', 4000); } catch (e) {} }

function etapes() {
  $('#etapes').innerHTML = M.map((m, k) => `<button data-k="${k}" class="${faites().includes(k) ? 'faite' : ''}${m.defi ? ' defi' : ''}" ${k === i ? 'aria-current="step"' : ''} ${ouverte(k) ? '' : 'disabled'} aria-label="Mission ${k + 1} : ${m.titre}${faites().includes(k) ? ' (réussie)' : ''}">${k + 1}</button>`).join('');
}
$('#etapes').onclick = e => { const b = e.target.closest('button'); if (b && !b.disabled && (!occupe || tuto)) charger(+b.dataset.k); };

/* Les outils de la mission, avec leur nom : sur téléphone, rien ne dit sinon à quoi sert une icône */
const usage = n => `<b>${OUTILS[n][0]}</b> : ${toucher(OUTILS[n][1])}`;
/* Au doigt, on « touche » ; à la souris, on « clique sur » */
const toucher = t => !TACTILE ? t : t.replace(/clique (exactement )?(?:sur|à) /g, 'touche $1').replace(/Clique (exactement )?(?:sur|à) /g, 'Touche $1').replace(/, (puis|ou) (de nouveau )?sur /g, ', $1 $2');
const geste = t => TACTILE ? t : t.replace(/Touche (encore |d'abord )?/g, 'Clique $1sur ').replace('touché', 'cliqué');
const nouveaux = m => m.nouveau == null ? [] : [].concat(m.nouveau);
function outils(m) {
  $('#outils').innerHTML = m.outils.split(/[ |]+/).filter(Boolean).map(n => `<button data-m="${n}" class="${nouveaux(m).includes(+n) ? 'nouvel' : ''}">${icones[n] ? `<img src="${icones[n]}" alt="">` : ''}${OUTILS[n][0]}</button>`).join('');
  /* la place de la plus longue explication est réservée : sinon la carte saute sous le doigt quand on change d'outil */
  const a = $('#aide'); a.style.minHeight = ''; let h = 0; m.outils.split(/[ |]+/).filter(Boolean).forEach(n => { a.innerHTML = usage(n); h = Math.max(h, a.offsetHeight); }); a.style.minHeight = h + 'px';
}
function aide() {
  document.querySelectorAll('#outils button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.m === mode));
  $('#aide').innerHTML = OUTILS[mode] ? usage(mode) : ''; $('#revoir').hidden = !TUTOS[mode] || !!tuto;
}
$('#outils').onclick = e => { const b = e.target.closest('button'); if (!b || !api || occupe) return; if (tuto && +b.dataset.m !== tuto.n) return; mode = +b.dataset.m; api.setMode(mode); aide(); if (!tuto && innerWidth < 900) $('#carte').scrollIntoView({ block: 'nearest', behavior: calme() ? 'auto' : 'smooth' }); };

/* ───────── Dessins de la carte ───────── */
const or = () => (mission && mission.origine) || [0, 0];
const pct = (x, y) => `left:${(x + or()[0]) / LARG * 100}%;top:${(1 - (y + or()[1]) / HAUT) * 100}%`;
const dessin = (nom, x, y, l, c) => `<img src="${BASE}${nom}.${NIV.svg ? 'svg' : 'webp'}" alt="" class="${c || ''}" style="${pct(x, y)};width:${l / LARG * 100}%">`;
function suivre() {
  if (api && mission) {
    if (tuto) suivreTuto(); else cocher();
    for (const im of document.querySelectorAll('#decor [data-point]')) { const P = G.p(im.dataset.point); im.style.left = (P[0] + or()[0]) / LARG * 100 + '%'; im.style.top = (1 - (P[1] + or()[1]) / HAUT) * 100 + '%'; }
    const me = mission.mesure;
    if (me) { const t = typeof me === 'function' ? me(G) : me.join('') + ' = ' + dd(G.p(me[0]), G.p(me[1])).toFixed(mission.ancres ? 1 : 2).replace('.', ',') + ' ' + UNITE(mission); if (t !== mesureVue) $('#mesure').innerHTML = mesureVue = t; }
  }
  requestAnimationFrame(suivre);
}

/* ───────── Une mission ─────────
   Un outil jamais vu commence par son tuto (tutos.js) ; la mission vient ensuite. */
let tuto = null, file = [], figure = null; // figure : ce que l'élève avait tracé, repris après un tuto revu
function charger(k, sansTuto) {
  if (!api) return; // GeoGebra n'est pas encore là
  i = k; file = sansTuto || faites().includes(k) ? [] : nouveaux(M[k]).slice();
  figure = null;
  avancer();
}
function avancer() {
  ancres = []; reussi = false; occupe = false; tour++; finTuto();
  if (file.length) return lancerTuto(file.shift());
  mission = M[i]; const m = mission, k = i;
  $('#titre').textContent = m.titre; $('#texte').innerHTML = toucher(m.texte);
  outils(m); mesureVue = '';
  $('#mots').innerHTML = (m.mots || []).map(c => `<details name="mot"><summary>${MOTS[c][0]}</summary><p>${MOTS[c][1]}</p></details>`).join('');
  $('#decor').innerHTML = m.decor.map(a => dessin(...a)).join('') + Object.entries(m.pions || {}).filter(([, v]) => v[1]).map(([p, v]) => dessin(v[0], 0, 0, v[1], 'pion').replace('<img', `<img data-point="${p}"`) + `<b data-point="${p}">${p}</b>`).join('');
  $('#mesure').hidden = !m.mesure; $('#choix').innerHTML = '';
  $('#actions').hidden = false; $('#verifier').hidden = false; $('#annuler').hidden = !PETIT; etapesVues = ''; essais = 0; plan = false; $('#etapesB').hidden = true; $('#suite').hidden = true; $('#indice').hidden = !m.indice;
  dire(k ? 'À toi de jouer. Appuie sur Vérifier quand tu penses avoir fini.' : `Bienvenue ! Choisis un outil par son nom, ${innerWidth < 900 ? 'au-dessus de la carte' : 'à gauche de la carte'} : tu verras comment il marche. Les mêmes icônes sont dans la barre de GeoGebra.`);
  etapes(); feuille();
  if (figure) { enPose = true; api.setXML(figure.xml); enPose = false; ancres = figure.ancres; cadrer(); mode = figure.mode; api.setMode(mode); aide(); figure = null; }
}
/* Consigne découpée : chaque étape se coche toute seule (premières missions) */
let etapesVues = '', essais = 0, plan = false; // plan : les étapes d'une mission, montrées à la demande après deux essais ratés
function cocher() {
  const L = mission.etapes, z = $('#pas'); z.hidden = (!L && !plan) || mission.tuto; if (plan && !z.hidden) { z.className = 'plan'; if (!etapesVues) z.innerHTML = mission.plan.map(e => `<li>${toucher(e)}</li>`).join(''); etapesVues = 'plan'; return; } z.className = ''; if (z.hidden || occupe) return;
  const v = L.map(e => { try { return !!e[1](G); } catch (x) { return false; } }), t = v.join(); if (t === etapesVues) return; etapesVues = t;
  const ici = v.indexOf(false); z.innerHTML = L.map((e, j) => `<li class="${v[j] ? 'fait' : j === ici ? 'ici' : ''}">${e[0]}</li>`).join('');
}

/* Sur téléphone, on touche facilement un sommet au lieu de la figure */
const pointSeul = () => !G.polys().length && base.some(n => POLYS.includes(api.getObjectType(n))) && G.neufs('point').some(n => /^(Reflect|Rotate|Translate|Dilate)/.test(api.getCommandString(n, false)));

/* ───────── Les tutos : une bulle et une flèche, comme dans un jeu ───────── */
function lancerTuto(n) {
  const T = TUTOS[n], titre = T.titre || OUTILS[n][0]; n = T.outil ?? n; let connu = false; try { connu = (localStorage.getItem(CLE + '_tutos') || '').split(',').includes(titre); } catch (e) {}
  tuto = { n, T, titre, connu: connu || NIV.passer, pas: [{ outil: n, dit: `Touche l'outil <b>${OUTILS[n][0]}</b>.` }, ...T.pas], vus: [], fini: false, rate: '' };
  mission = { tuto: true, titre: 'Tuto : ' + titre, depart: T.depart, noms: T.noms, caches: T.caches, outils: n ? `0 | ${n}` : '0', secousses: true };
  $('#titre').textContent = mission.titre; $('#texte').innerHTML = 'Suis la flèche. Ensuite, ce sera à toi de jouer.'; $('#mots').innerHTML = ''; $('#pas').hidden = true; $('#mesure').hidden = true;
  $('#decor').innerHTML = T.cible ? `<i class="cible" style="${pct(...T.cible)}"></i>` : ''; $('#choix').innerHTML = ''; $('#actions').hidden = true; $('#revoir').hidden = true;
  outils(mission); etapes(); feuille(); document.body.insertAdjacentHTML('beforeend', '<div id="halo" aria-hidden="true"></div><div id="bulle" role="status"></div>'); tuto.ici = -1;
}
function finTuto() { tuto = null; document.querySelectorAll('#halo,#bulle').forEach(e => e.remove()); }
/* Le pas en cours : choisir l'outil, puis toucher chaque objet dans l'ordre */
function pasTuto() {
  const t = tuto; if (mode !== t.n) return 0;
  const k = t.T.pas.findIndex((p, j) => p.boite ? true : p.sur ? !t.vus.includes(p.sur) : true); return k < 0 ? t.pas.length - 1 : k + 1;
}
function rejouer(pourquoi) { const t = tuto; t.vus = []; t.rate = pourquoi; t.ici = -1; feuille(); mode = t.n; api.setMode(t.n); aide(); }
const boite = () => [...document.querySelectorAll('.dialogComponent')].find(e => e.offsetWidth) || null;
function suivreTuto() {
  const t = tuto, B = $('#bulle'), H = $('#halo'); if (!t || !B) return;
  if (!t.fini && t.T.ok(G)) {
    t.fini = true; t.ici = -2; try { const c = CLE + '_tutos'; localStorage.setItem(c, (localStorage.getItem(c) || '') + ',' + t.titre); } catch (e) {} occupe = true; if (t.T.montre) t.T.montre(G).forEach(c => api.evalCommand(c)); api.setMode(0);
    B.className = 'fin'; B.innerHTML = `<p>${t.T.fin}</p><button class="fort">${file.length ? 'Tuto suivant' : 'À moi de jouer'}</button>`; H.hidden = true;
    B.querySelector('button').onclick = () => { avancer(); scrollTo(0, 0); }; B.querySelector('button').focus({ preventScroll: true });
  }
  if (!t.fini) {
    const k = pasTuto(), p = t.pas[k];
    if (p.boite && !boite() && t.boite) { t.boite = false; if (!t.vus.length) return; return rejouer(t.T.loin || 'On recommence.'); }
    if (p.boite && boite()) t.boite = true;
    if (k !== t.ici) { t.ici = k; B.className = ''; B.innerHTML = `<p>${t.rate ? `<em>${geste(t.rate)}</em> ` : ''}${geste(p.dit)}</p>${t.connu && !t.vus.length ? '<button>Je connais déjà</button>' : ''}`; if (k) t.rate = ''; const b = B.querySelector('button'); if (b) b.onclick = avancer; t.voir = true; }
  }
  const R = $('#decor').getBoundingClientRect(), p = t.fini ? null : t.pas[t.ici]; let c;
  if (!p) c = { left: R.left + R.width / 2, right: R.left + R.width / 2, top: R.bottom - 8, bottom: R.bottom - 8 };
  else if (p.outil != null) c = $(`#outils [data-m="${p.outil}"]`).getBoundingClientRect();
  else if (p.boite) { const b = boite(); c = b ? b.getBoundingClientRect() : R; }
  else { const x = R.left + (p.ecran ? p.ecran[0] : p.xy[0] / LARG * R.width), y = R.top + (p.ecran ? p.ecran[1] : (1 - p.xy[1] / HAUT) * R.height); c = { left: x - 20, right: x + 20, top: y - 20, bottom: y + 20 }; }
  if (t.voir || t.fini && !t.vu) { t.voir = false; if (t.fini) t.vu = true; const K = $('#carte').getBoundingClientRect(); if (c.top < 90 || c.bottom > innerHeight - (t.fini ? B.offsetHeight + 16 : 120) || (!p || p.outil == null) && (K.top < 0 || K.bottom > innerHeight)) (p && p.outil != null ? $('#outils') : $('#carte')).scrollIntoView({ block: 'center', behavior: 'instant' }); return; }
  H.hidden = !p || p.boite; if (p && !p.boite) H.style.cssText = `left:${c.left - 4}px;top:${c.top - 4}px;width:${c.right - c.left + 8}px;height:${c.bottom - c.top + 8}px;border-radius:${p.outil != null ? 14 : 50}px`;
  /* La place de la bulle ne change qu'avec le pas, l'écran ou la page : elle ne saute pas pendant que l'élève fait glisser un point */
  const w = B.offsetWidth, h = B.offsetHeight, cle = [t.ici, w, h, innerWidth, innerHeight, ...[c.left, c.top, c.bottom, R.left, R.top, R.width].map(Math.round)].join(); if (cle === t.cle) return; t.cle = cle;
  const q = placer(c, w, h, R, p); B.style.left = q.x + 'px'; B.style.top = q.y + 'px'; B.dataset.sens = q.sens; H.className = q.sens ? '' : 'seul'; B.style.setProperty('--f', Math.max(18, Math.min(w - 18, (c.left + c.right) / 2 - q.x)) + 'px');
}
/* Ce que la bulle ne doit pas cacher, avec son importance : la cible, le trajet, les points, puis les lignes de la figure */
function aVoir(R, p) {
  const L = [], ecran = P => [R.left + P[0] / LARG * R.width, R.top + (1 - P[1] / HAUT) * R.height];
  const met = (P, r, poids) => { const [x, y] = ecran(P); if (x > R.left && x < R.right && y > R.top && y < R.bottom) L.push([x - r, y - r, x + r, y + r, poids]); };
  const entre = (P, Q, poids) => { for (let k = 0; k <= 12; k++) met([P[0] + (Q[0] - P[0]) * k / 12, P[1] + (Q[1] - P[1]) * k / 12], 6, poids); };
  const T = tuto.T; if (T.cible) { met(T.cible, R.width * 0.04, 1000); if (p && p.xy) entre(p.xy, T.cible, 60); }
  T.pas.forEach(e => e.xy && met(e.xy, 18, 300));
  for (const n of api.getAllObjectNames()) {
    const type = api.getObjectType(n);
    if (type === 'point') { if (api.getVisible(n)) met(G.p(n), 20, 300); }
    else if (type === 'circle') { const m = /\((-?[\d.]+), (-?[\d.]+)\)/.exec(api.getCommandString(n, false)), O = m ? [+m[1], +m[2]] : null; if (O) for (let a = 0; a < 8; a++) met([O[0] + 2 * Math.cos(a * Math.PI / 4), O[1] + 2 * Math.sin(a * Math.PI / 4)], 6, 20); }
    else { const a = (/\((.*)\)/.exec(api.getCommandString(n, false)) || [])[1], N = (a || '').split(', ').filter(x => api.exists(x) && api.getObjectType(x) === 'point'); N.forEach((x, k) => k && entre(G.p(N[k - 1]), G.p(x), 20)); }
  }
  const D = boite(); if (D) { const b = D.getBoundingClientRect(); L.push([b.left, b.top, b.right, b.bottom, 5000]); }
  if (p && p.outil != null) document.querySelectorAll('#outils button').forEach(b => { const r = b.getBoundingClientRect(); L.push([r.left, r.top, r.right, r.bottom, 300]); });
  return L;
}
/* Essaie toutes les places autour de l'endroit à toucher, puis hors de la carte, et garde celle qui cache le moins */
function placer(c, w, h, R, p) {
  const L = aVoir(R, p), mx = (c.left + c.right) / 2, P = $('#mission').getBoundingClientRect(), E = []; let bon = null;
  const essai = (x, y, sens, cout) => E.push({ x: Math.max(8, Math.min(innerWidth - w - 8, x)), y, sens, cout });
  if (p) [0.5, 0.25, 0.75, 0.08, 0.92].forEach((f, k) => { essai(mx - w * f, c.top - h - 20, 'haut', k); essai(mx - w * f, c.bottom + 20, 'bas', k + 1); });
  const loin = p ? 40 : 0, cx = R.left + R.width / 2 - w / 2;
  if (P.right < R.left) essai(P.left, P.bottom + 14, '', loin);
  essai(cx, R.bottom + 10, '', loin); essai(cx, R.top - h - 62, '', loin + 2);
  for (const x of [R.right + 8, R.left - w - 8]) if (x >= 8 && x + w <= innerWidth - 8) essai(x, Math.max(8, Math.min(innerHeight - h - 8, (p ? (c.top + c.bottom) / 2 : R.top + R.height / 2) - h / 2)), '', loin + 1);
  for (const x of [R.left + 8, R.right - w - 8]) for (const y of [R.top + 8, R.bottom - h - 8]) essai(x, y, '', loin + 5);
  for (const e of E) {
    const y = Math.max(8, Math.min(innerHeight - h - 8, e.y)); if (e.sens && y !== e.y) continue; e.cout += Math.abs(y - e.y) * 2; e.y = y;
    if (p && e.x < c.right + 4 && e.x + w > c.left - 4 && y < c.bottom + 4 && y + h > c.top - 4) e.cout += 5000;
    for (const [a, b, d, f, poids] of L) if (e.x < d && e.x + w > a && y < f && y + h > b) e.cout += poids;
    if (!bon || e.cout < bon.cout) bon = e;
  }
  return bon;
}
function touche(type, n) {
  const t = tuto; if (!t || t.fini) return;
  if (type === 'select' && mode === t.n && n) { if (!t.vus.includes(n)) t.vus.push(n); if (t.T.pas.every(p => p.sur !== null) && !t.T.pas.some(p => p.sur === n)) setTimeout(() => tuto === t && !t.fini && rejouer('Ce n\'est pas le bon endroit.'), 0); }
}
/* Un objet en trop pendant un tuto : l'élève a touché à côté */
let minuteurTrop = 0;
function enTrop() { const t = tuto; if (!t || t.fini) return; clearTimeout(minuteurTrop); minuteurTrop = setTimeout(() => { if (tuto === t && !t.fini && !t.T.ok(G) && !boite()) rejouer(t.T.loin || 'Tu as touché à côté. Vise bien l\'endroit entouré.'); }, 400); } // GeoGebra pose l'image d'une figure point par point
/* Un outil nouveau a son bouton à lui ; ensuite, il rejoint son groupe, comme dans GeoGebra */
function barreOutils(m) {
  return m.outils.split('|').map(g => { const t = g.trim().split(' '), N = t.filter(x => nouveaux(m).includes(+x)), V = t.filter(x => !N.includes(x)); return [V.join(' '), ...N].filter(Boolean).join(' | '); }).join(' | ');
}
function feuille() {
  const m = mission; enPose = true;
  api.newConstruction();
  api.setAxesVisible(!!m.origine, !!m.origine); if (m.origine && NIV.sombre) api.setGraphicsOptions(1, { axesColor: '#DDE6FA' }); api.setGridVisible(false); api.setPointCapture(1, 0);
  api.setCustomToolBar(barreOutils(m));
  m.depart.forEach(c => api.evalCommand(c));
  base = api.getAllObjectNames();
  base.forEach(n => {
    const t = api.getObjectType(n);
    if (t === 'point') { api.setPointSize(n, 6); api.setColor(n, ...(bouge(n) ? BLEU : NOIR)); api.setLabelVisible(n, !(m.pions || {})[n] && (!m.sansNom || bouge(n))); }
    else if (t === 'numeric') { api.setColor(n, ...BLEU); api.setLineThickness(n, 8); }
    else { api.setColor(n, ...NOIR); api.setLineThickness(n, 5); api.setLabelVisible(n, false); if (POLYS.includes(t)) api.setFilling(n, 0.16); if (t !== 'quadrilateral' || m.secousses) api.setFixed(n, true, true); }
  });
  (m.fixes || []).forEach(n => { api.setFixed(n, true, true); if (api.getObjectType(n) === 'point') api.setColor(n, ...NOIR); });
  for (const n in m.couleurs || {}) { api.setColor(n, ...m.couleurs[n]); api.setFilling(n, 0.3); base.filter(x => api.getObjectType(x) === 'segment' && api.getCommandString(x, false).replace(/\]$/, '').split(', ').pop() === n).forEach(x => api.setColor(x, ...m.couleurs[n])); }
  (m.garde || []).forEach(n => api.setLabelVisible(n, true));
  (m.caches || []).forEach(n => api.setVisible(n, false));
  Object.entries(m.noms || {}).forEach(([n, c]) => { api.setCaption(n, c); api.setLabelStyle(n, 3); api.setLabelVisible(n, true); });
  cadrer(); api.setMode(0); mode = 0; aide(); api.setUndoPoint(); enPose = false;
}
const bouge = n => api.isIndependent(n) || (api.isMoveable && api.isMoveable(n));
/* Ce que l'élève trace a sa couleur à lui */
function encre(n) { if (enPose) return; if (tuto) enTrop(); if (occupe || base.includes(n) || !api.exists(n)) return; const t = api.getObjectType(n); if (t === 'point') { api.setPointSize(n, 6); api.setLabelVisible(n, true); if (NIV.sombre) api.setColor(n, ...(bouge(n) ? BLEU : NOIR)); } else { api.setColor(n, ...ENCRE); api.setLineThickness(n, 5); if (NIV.sombre && POLYS.includes(t)) api.setFilling(n, 0.25); } }

/* ───────── Ancres de la première mission des cercles ───────── */
function ancrer() {
  const a = mission && mission.ancres; if (!a || reussi) return;
  const O = G.p(a.centre), B = G.p(a.bateau), r = dd(O, B);
  if (Math.abs(r - a.rayon) > 0.12) return;
  const P = [O[0] + (B[0] - O[0]) * a.rayon / r, O[1] + (B[1] - O[1]) * a.rayon / r];
  if (ancres.some(Q => dd(P, Q) < 1.3)) { dire('Tu as déjà jeté l\'ancre tout près d\'ici. Cherche un endroit plus éloigné.'); return; }
  if (ancres.length >= a.nombre) return;
  ancres.push(P); $('#decor').insertAdjacentHTML('beforeend', `<i class="ancre" style="${pct(...P)}"></i>`);
  dire(ancres.length < a.nombre ? `${ancres.length} sur ${a.nombre}. Cherche encore.` : 'Les 6 endroits sont trouvés. Appuie sur Vérifier.', 'oui');
}

/* ───────── Vérifier : la figure est-elle juste, et tient-elle ? ───────── */
const calme = () => matchMedia('(prefers-reduced-motion: reduce)').matches || !!(window.MelConfort && document.documentElement.classList.contains('mel-sans-anim'));
function glisser(de, vers, duree) {
  const t0 = performance.now(), mien = tour;
  return new Promise(fin => (function pas(t) {
    if (mien !== tour) return fin();
    let k = duree ? Math.min(1, Math.max(0, (t - t0) / duree)) : 1; const e = k * k * (3 - 2 * k);
    for (const n in vers) api.setCoords(n, de[n][0] + (vers[n][0] - de[n][0]) * e, de[n][1] + (vers[n][1] - de[n][1]) * e);
    k < 1 ? requestAnimationFrame(pas) : fin();
  })(t0));
}
async function verifier() {
  if (occupe || !api) return;
  const m = mission, mien = tour, rater = t => { if (++essais > 1 && m.plan && !plan) { $('#etapesB').hidden = false; t += ' <b>Si tu es bloqué, le bouton « Voir les étapes » est là pour t\'aider.</b>'; } dire(t, 'non'); };
  if (!m.test(G)) return rater(pointSeul() ? `Tu as transformé un seul point, pas toute la figure. ${TACTILE ? 'Touche' : 'Clique à'} l'intérieur de la figure, loin des sommets.` : m.pourquoi(G));
  if (m.secousses) {
    occupe = true; document.body.classList.add('secoue'); dire('Ça a l\'air juste. Je déplace les points pour voir si ta figure tient…');
    const noms = [...new Set(m.secousses.flatMap(Object.keys))], avant = Object.fromEntries(noms.map(n => [n, G.p(n)]));
    let tient = true, ici = avant; const t = calme() ? 0 : 800;
    for (const s of m.secousses) {
      const la = { ...avant, ...s }; await glisser(ici, la, t); ici = la;
      if (mien !== tour) { document.body.classList.remove('secoue'); return; }
      if (!m.test(G)) { tient = false; if (t) await new Promise(r => setTimeout(r, 900)); break; }
    }
    await glisser(ici, avant, t); document.body.classList.remove('secoue');
    if (mien !== tour) return; occupe = false;
    if (!tient) return rater(m.rate || 'Quand je déplace les points de départ, ta figure ne suit pas. Quelque chose a été posé à l\'œil, sans être accroché aux bons points.');
  }
  if (m.question) { poser(m.question); return; }
  gagner(m.bravo);
}
function poser(q) {
  $('#verifier').hidden = true; $('#indice').hidden = $('#etapesB').hidden = true; dire(q.q);
  $('#choix').innerHTML = q.r.map((r, k) => `<button data-r="${k}">${r}</button>`).join('');
}
$('#choix').onclick = e => {
  const b = e.target.closest('button'); if (!b || reussi) return; const q = mission.question;
  if (+b.dataset.r === q.bon) { b.className = 'bon'; $('#choix').querySelectorAll('button').forEach(x => x.disabled = true); gagner(q.oui); }
  else { b.className = 'faux'; b.disabled = true; dire(q.non, 'non'); }
};
function gagner(texte) {
  reussi = true; noter(i); etapesVues = ''; cocher();
  if (mission.tresor) $('#decor').insertAdjacentHTML('beforeend', dessin('chest', ...mission.tresor(G), 1.7, 'tresor'));
  $('#verifier').hidden = true; $('#indice').hidden = $('#etapesB').hidden = true; $('#suite').hidden = false; $('#suite').textContent = i < M.length - 1 ? 'Mission suivante' : 'Voir le bilan';
  dire(texte, 'oui'); etapes(); $('#annuler').hidden = true; $('#suite').focus({ preventScroll: true }); $('#actions').scrollIntoView({ block: 'nearest', behavior: calme() ? 'auto' : 'smooth' });
}
$('#verifier').onclick = verifier;
$('#etapesB').onclick = () => { plan = true; etapesVues = ''; $('#etapesB').hidden = true; cocher(); dire('Les étapes sont affichées sous la consigne. Suis-les une par une.'); $('#pas').scrollIntoView({ block: 'center', behavior: calme() ? 'auto' : 'smooth' }); };
$('#indice').onclick = () => dire(mission.indice);
$('#annuler').onclick = () => { if (api && !occupe && !reussi && G.noms().length + ancres.length) api.undo(); };
$('#recommencer').onclick = () => charger(i, true);
$('#revoir').onclick = () => { if (!api || occupe || !TUTOS[mode]) return; figure = { xml: api.getXML(), ancres, mode }; file = [mode]; avancer(); };
$('#suite').onclick = () => i < M.length - 1 ? (charger(i + 1), scrollTo(0, 0)) : bilan();

function bilan() {
  const suivante = N < 3 ? `<a class="fort" href="${NIV.page(N + 1)}">Activité suivante : ${ACTIVITES[N + 1].titre}</a>` : '';
  $('#bilan').innerHTML = `<div><h2 id="bilanTitre">${ACT.titre} : terminé</h2><p>Avec GeoGebra, tu sais maintenant :</p><ul>${ACT.bilan.map(b => `<li>${b}</li>`).join('')}</ul>
  <p class="retenir">À retenir : une figure bien construite garde ses propriétés quand on déplace ses points. Une figure dessinée à l'œil se déforme.</p>
  ${BONUS ? BONUS.bilan() : ''}${suivante}<a href="${RETOUR}">Retour au chapitre</a><button>Revoir la carte</button>
  <small>Réalisé avec GeoGebra, <a href="https://www.geogebra.org" target="_blank" rel="noopener">www.geogebra.org</a>. ${NIV.credit}</small></div>`;
  $('#bilan').hidden = false; $('#bilan div>button:not([data-bonus])').onclick = () => { $('#bilan').hidden = true; }; $('#bilan a').focus();
}

/* ───────── GeoGebra : taille et chargement ───────── */
let barre = 53;
function place() {
  const c = $('#plateau'), large = innerWidth >= 900, l = c.clientWidth;
  const h = large ? innerHeight - $('header').offsetHeight - 76 : innerWidth > innerHeight ? innerHeight - 12 : Infinity; // téléphone couché : la carte tient en entier
  const W = Math.floor(Math.max(280, Math.min(l, (h - barre) * LARG / HAUT)));
  return [W, Math.round(W * HAUT / LARG) + barre];
}
function cadrer() {
  const [W, H] = place(); api.setSize(W, H); $('#carte').style.width = W + 'px'; $('#carte').style.height = H + 'px';
  const toile = $('#ggb canvas[data-test="euclidianView"]') || [...document.querySelectorAll('#ggb canvas')].sort((a, b) => b.clientHeight * b.clientWidth - a.clientHeight * a.clientWidth)[0];
  if (toile) { const r = toile.getBoundingClientRect(), R = $('#carte').getBoundingClientRect(); const b = Math.round(r.top - R.top); if (b > 20 && b < 120 && Math.abs(b - barre) > 1) { barre = b; return cadrer(); } }
  $('#decor').style.top = barre + 'px'; const [ox, oy] = or(); api.setCoordSystem(-ox, LARG - ox, -oy, HAUT - oy);
}
let largeur = innerWidth;
addEventListener('resize', () => { if (innerWidth === largeur && /^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName)) return; largeur = innerWidth; clearTimeout(minuteurTaille); /* le clavier du téléphone ne doit pas rétrécir la carte */ minuteurTaille = setTimeout(() => api && mission && cadrer(), 150); });

/* Ouvre la première mission pas encore réussie (au départ, et quand un code ramène sa progression) */
function reprendre() { const f = faites(), k = M.findIndex((_, j) => !f.includes(j)); charger(k < 0 ? 0 : k); }
if (BONUS) BONUS.relier({ reprendre: () => api && !occupe && reprendre(), total: Object.values(ACTIVITES).map(a => a.missions.length) });

function panne() {
  $('#attente').innerHTML = 'GeoGebra ne répond pas. Il faut une connexion à Internet pour cette activité. <button>Réessayer</button>';
  $('#attente button').onclick = () => location.reload();
}
/* Les icônes des outils sont lues dans la barre de GeoGebra, qui les dessine un peu après son arrivée */
function prendreIcones(suite, essais = 0) {
  const L = [...document.querySelectorAll('#ggb .toolbar_button[mode] img')], pret = L.length && L.every(im => im.src.length > 200);
  if (!pret && essais < 40) return setTimeout(() => prendreIcones(suite, essais + 1), 100);
  L.forEach(im => { icones[im.parentElement.getAttribute('mode')] = im.src; }); suite();
}
function lancer() {
  const [W, H] = place(); $('#carte').style.width = W + 'px'; $('#carte').style.height = H + 'px';
  const garde = setTimeout(panne, 45000);
  new GGBApplet({ id: 'ggbApplet', appName: 'classic', perspective: 'G', width: W, height: H, language: 'fr', showToolBar: true, customToolBar: Object.keys(OUTILS).join(' | '), showToolBarHelp: false,
    showMenuBar: false, showAlgebraInput: false, showResetIcon: false, showZoomButtons: false, showFullscreenButton: false, enableRightClick: false, enableShiftDragZoom: false, enableLabelDrags: false,
    enableUndoRedo: !PETIT, errorDialogsActive: false, useBrowserForJS: true, transparentGraphics: true, allowStyleBar: false, preventFocus: true, borderColor: 'transparent', labelingStyle: 3, disableAutoScale: true,
    appletOnLoad(a) {
      clearTimeout(garde); api = a;
      a.registerAddListener(encre);
      a.registerClientListener(e => {
        const t = e.type || e[0];
        if (t === 'select') touche(t, e.target ?? e[1]);
        if (t === 'setMode') { mode = +(e.argument ?? e.target ?? e[2] ?? e[1]); aide(); }
        if (t === 'undo' && mission && base.some(n => !api.exists(n))) setTimeout(feuille, 0); // ne jamais annuler la figure donnée
        if (t === 'dragEnd') setTimeout(ancrer, 0);
      });
      prendreIcones(() => { $('#attente').hidden = true; reprendre(); requestAnimationFrame(suivre); });
    } }, true).inject('ggb');
}
const s = document.createElement('script'); s.src = 'https://www.geogebra.org/apps/deployggb.js'; s.onload = lancer; s.onerror = panne; document.head.append(s);
window.__geo6 = { G, charger, verifier, get api() { return api; }, get occupe() { return occupe; }, get reussi() { return reussi; }, get pret() { return !!mission; }, get icones() { return icones; }, get tuto() { return tuto && { T: { pas: tuto.T.pas, cible: tuto.T.cible }, fini: tuto.fini, pas: tuto.fini ? null : tuto.pas[pasTuto()] }; }, sauter() { file = []; if (tuto) avancer(); } };
})();
