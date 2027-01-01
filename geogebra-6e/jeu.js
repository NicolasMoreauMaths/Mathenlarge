/* ══════════════════════════════════════════════════════════════════
   GeoGebra en 6e — le meneur des activités (missions : activites.js).
   Le vrai GeoGebra est chargé depuis geogebra.org et posé, transparent,
   sur une carte au trésor. Pour corriger, on secoue la figure : on déplace
   les points de départ et on regarde si la construction tient. Un point
   posé à l'œil ne tient pas.
   Progression : localStorage « mathenlarge_geogebra6 » = { 1: [0,1…], … }.
   Essai automatique : tests/essai.mjs
   ══════════════════════════════════════════════════════════════════ */
(function () {
'use strict';
const N = +document.documentElement.dataset.activite, ACT = ACTIVITES[N], M = ACT.missions;
const LARG = 16, HAUT = 12, CLE = 'mathenlarge_geogebra6', BASE = 'geogebra-6e/images/';
const PETIT = Math.min(innerWidth, screen.width) < 520; // téléphone : la barre garde toute sa place pour les outils
const $ = s => document.querySelector(s);
const OUTILS = {
  0: ['Déplacer', 'attrape un point bleu et fais-le glisser.'],
  1: ['Point', 'clique à l\'endroit où tu veux placer un point.'],
  2: ['Droite', 'clique sur deux points : la droite passe par les deux.'],
  15: ['Segment', 'clique sur les deux extrémités.'],
  5: ['Intersection', 'clique sur les deux lignes qui se coupent.'],
  19: ['Milieu ou centre', 'clique sur deux points, ou sur un segment.'],
  4: ['Perpendiculaire', 'clique sur le point, puis sur la droite.'],
  3: ['Parallèle', 'clique sur le point, puis sur la droite.'],
  10: ['Cercle (centre-point)', 'clique sur le centre, puis sur un point du cercle.'],
  34: ['Cercle (centre-rayon)', 'clique sur le centre, puis écris le rayon.'],
  16: ['Polygone', 'clique sur chaque sommet, puis reclique sur le premier pour fermer.'],
  6: ['Effacer', 'clique sur ce que tu veux enlever.']
};

let api = null, i = 0, mission = null, base = [], ancres = [], occupe = false, reussi = false, mode = 0, tour = 0, margot = null, minuteurTaille = 0;

/* ───────── Progression ───────── */
function lire() { try { return JSON.parse(localStorage.getItem(CLE)) || {}; } catch (e) { return {}; } }
const faites = () => lire()[N] || [];
function noter(k) { const s = lire(), f = s[N] || []; if (!f.includes(k)) f.push(k); s[N] = f; try { localStorage.setItem(CLE, JSON.stringify(s)); } catch (e) {} }
const ouverte = k => k === 0 || faites().includes(k) || faites().includes(k - 1);

/* ───────── Ce que GeoGebra a sur sa feuille ───────── */
const dd = (P, Q) => Math.hypot(P[0] - Q[0], P[1] - Q[1]);
const PRES = 0.02;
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
  polys: () => ['triangle', 'quadrilateral', 'pentagon', 'hexagon', 'polygon'].flatMap(t => G.neufs(t)).map(n => G.sommets(n).filter(Boolean)),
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
  <a id="retour" href="index.html?chapitre=6eme:Programmation" aria-label="Retour au chapitre Programmation"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></a>
  <div><h1>${ACT.titre}</h1><p>${ACT.sous}</p></div>
  <nav id="etapes" aria-label="Les missions"></nav>
</header>
<main>
  <section id="mission"><h2 id="titre"></h2><p id="texte"></p><p id="nouveau" hidden></p><div id="mots"></div></section>
  <section id="plateau">
    <div id="carte"><div id="decor" aria-hidden="true"></div><div id="ggb"></div><output id="mesure" hidden></output><p id="attente">GeoGebra se prépare…</p></div>
    <p id="aide" aria-live="polite"></p>
  </section>
  <section id="actions">
    <div id="parole"><img id="margot" src="margot.webp" alt="" width="72" height="72"><p id="dit" aria-live="polite"></p></div>
    <div id="choix"></div>
    <div id="boutons"><button id="verifier" class="fort">Vérifier</button><button id="suite" class="fort" hidden>Mission suivante</button><button id="indice" hidden>Indice</button><button id="annuler">Annuler</button><button id="recommencer">Recommencer</button></div>
  </section>
</main>
<div id="bilan" role="dialog" aria-modal="true" aria-labelledby="bilanTitre" hidden></div>`);
if (window.Margot) { try { margot = Margot.anime($('#margot'), {}); } catch (e) {} }
function dire(t, humeur) { $('#dit').innerHTML = t; $('#parole').dataset.humeur = humeur || ''; if (margot && margot.humeur) try { margot.humeur(humeur === 'oui' ? 'contente' : humeur === 'non' ? 'pensive' : 'calme', 4000); } catch (e) {} }

function etapes() {
  $('#etapes').innerHTML = M.map((m, k) => `<button data-k="${k}" class="${faites().includes(k) ? 'faite' : ''}${m.defi ? ' defi' : ''}" ${k === i ? 'aria-current="step"' : ''} ${ouverte(k) ? '' : 'disabled'} aria-label="Mission ${k + 1} : ${m.titre}${faites().includes(k) ? ' (réussie)' : ''}">${k + 1}</button>`).join('');
}
$('#etapes').onclick = e => { const b = e.target.closest('button'); if (b && !b.disabled && !occupe) charger(+b.dataset.k); };

function aide() { const o = OUTILS[mode]; $('#aide').innerHTML = o ? `<b>${o[0]}</b> : ${o[1]}` : ''; }

/* ───────── Dessins de la carte ───────── */
const pct = (x, y) => `left:${x / LARG * 100}%;top:${(1 - y / HAUT) * 100}%`;
const dessin = (nom, x, y, l, c) => `<img src="${BASE}${nom}.webp" alt="" class="${c || ''}" style="${pct(x, y)};width:${l / LARG * 100}%">`;
function suivre() {
  if (api && mission) {
    for (const im of document.querySelectorAll('#decor [data-point]')) { const P = G.p(im.dataset.point); im.style.left = P[0] / LARG * 100 + '%'; im.style.top = (1 - P[1] / HAUT) * 100 + '%'; }
    if (mission.mesure) $('#mesure').textContent = mission.mesure.join('') + ' = ' + dd(G.p(mission.mesure[0]), G.p(mission.mesure[1])).toFixed(mission.ancres ? 1 : 2).replace('.', ',') + ' km';
  }
  requestAnimationFrame(suivre);
}

/* ───────── Une mission ───────── */
function charger(k) {
  i = k; mission = M[k]; ancres = []; reussi = false; occupe = false; tour++;
  const m = mission;
  $('#titre').textContent = m.titre; $('#texte').innerHTML = m.texte;
  const n = m.nouveau;
  $('#nouveau').hidden = n == null; if (n != null) $('#nouveau').innerHTML = `<span>Nouvel outil</span> <b>${OUTILS[n][0]}</b> : ${OUTILS[n][1]}`;
  $('#mots').innerHTML = (m.mots || []).map(c => `<details name="mot"><summary>${MOTS[c][0]}</summary><p>${MOTS[c][1]}</p></details>`).join('');
  $('#decor').innerHTML = m.decor.map(a => dessin(...a)).join('') + Object.entries(m.pions || {}).filter(([, v]) => v[1]).map(([p, v]) => dessin(v[0], 0, 0, v[1], 'pion').replace('<img', `<img data-point="${p}"`) + `<b data-point="${p}">${p}</b>`).join('');
  $('#mesure').hidden = !m.mesure; $('#choix').innerHTML = '';
  $('#verifier').hidden = false; $('#annuler').hidden = !PETIT; $('#suite').hidden = true; $('#indice').hidden = !m.indice;
  dire(/\d \d/.test(barreOutils(m)) ? 'Certains boutons cachent plusieurs outils : clique dessus pour les voir tous.' : k ? 'À toi de jouer. Appuie sur Vérifier quand tu penses avoir fini.' : 'Bienvenue ! La barre au-dessus de la carte contient les outils de GeoGebra. Sous la carte, tu peux lire à quoi sert l\'outil choisi.');
  etapes(); feuille();
}
/* Un outil nouveau a son bouton à lui ; ensuite, il rejoint son groupe, comme dans GeoGebra */
function barreOutils(m) {
  return m.outils.split('|').map(g => { const t = g.trim().split(' '), n = String(m.nouveau); return t.length > 1 && t.includes(n) ? t.filter(x => x !== n).join(' ') + ' | ' + n : t.join(' '); }).join(' | ');
}
function feuille() {
  const m = mission;
  api.newConstruction();
  api.setAxesVisible(false, false); api.setGridVisible(false); api.setPointCapture(1, 0);
  api.setCustomToolBar(barreOutils(m));
  m.depart.forEach(c => api.evalCommand(c));
  base = api.getAllObjectNames();
  base.forEach(n => {
    const t = api.getObjectType(n);
    if (t === 'point') { api.setPointSize(n, 6); if (api.isIndependent(n)) api.setColor(n, 21, 101, 192); api.setLabelVisible(n, !(m.pions || {})[n]); }
    else { api.setColor(n, 70, 48, 28); api.setLineThickness(n, 5); api.setLabelVisible(n, false); if (t !== 'quadrilateral') api.setFixed(n, true, true); else api.setFilling(n, 0.12); }
  });
  (m.fixes || []).forEach(n => { api.setFixed(n, true, true); if (api.getObjectType(n) === 'point') api.setColor(n, 70, 48, 28); });
  (m.caches || []).forEach(n => api.setVisible(n, false));
  Object.entries(m.noms || {}).forEach(([n, c]) => { api.setCaption(n, c); api.setLabelStyle(n, 3); api.setLabelVisible(n, true); });
  cadrer(); api.setMode(0); mode = 0; aide(); api.setUndoPoint();
}
/* Ce que l'élève trace est à l'encre rouge */
function encre(n) { if (occupe || base.includes(n) || !api.exists(n)) return; const t = api.getObjectType(n); if (t === 'point') { api.setPointSize(n, 6); api.setLabelVisible(n, true); } else { api.setColor(n, 190, 40, 30); api.setLineThickness(n, 5); } }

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
  const m = mission, mien = tour;
  if (!m.test(G)) return dire(m.pourquoi(G), 'non');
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
    if (!tient) return dire(m.rate || 'Quand je déplace les points de départ, ta figure ne suit pas. Quelque chose a été posé à l\'œil, sans être accroché aux bons points.', 'non');
  }
  if (m.question) { poser(m.question); return; }
  gagner(m.bravo);
}
function poser(q) {
  $('#verifier').hidden = true; $('#indice').hidden = true; dire(q.q);
  $('#choix').innerHTML = q.r.map((r, k) => `<button data-r="${k}">${r}</button>`).join('');
}
$('#choix').onclick = e => {
  const b = e.target.closest('button'); if (!b || reussi) return; const q = mission.question;
  if (+b.dataset.r === q.bon) { b.className = 'bon'; $('#choix').querySelectorAll('button').forEach(x => x.disabled = true); gagner(q.oui); }
  else { b.className = 'faux'; b.disabled = true; dire(q.non, 'non'); }
};
function gagner(texte) {
  reussi = true; noter(i);
  if (mission.tresor) $('#decor').insertAdjacentHTML('beforeend', dessin('chest', ...mission.tresor(G), 1.7, 'tresor'));
  $('#verifier').hidden = true; $('#indice').hidden = true; $('#suite').hidden = false; $('#suite').textContent = i < M.length - 1 ? 'Mission suivante' : 'Voir le bilan';
  dire(texte, 'oui'); etapes(); $('#annuler').hidden = true; $('#suite').focus({ preventScroll: true }); $('#actions').scrollIntoView({ block: 'nearest', behavior: calme() ? 'auto' : 'smooth' });
}
$('#verifier').onclick = verifier;
$('#indice').onclick = () => dire(mission.indice);
$('#annuler').onclick = () => { if (!occupe && !reussi && G.noms().length + ancres.length) api.undo(); };
$('#recommencer').onclick = () => charger(i);
$('#suite').onclick = () => i < M.length - 1 ? (charger(i + 1), scrollTo(0, 0)) : bilan();

function bilan() {
  const suivante = N < 3 ? `<a class="fort" href="6eme_ch20_exerciseur${N + 1}.html">Activité suivante : ${ACTIVITES[N + 1].titre}</a>` : '';
  $('#bilan').innerHTML = `<div><h2 id="bilanTitre">${ACT.titre} : terminé</h2><p>Avec GeoGebra, tu sais maintenant :</p><ul>${ACT.bilan.map(b => `<li>${b}</li>`).join('')}</ul>
  <p class="retenir">À retenir : une figure bien construite garde ses propriétés quand on déplace ses points. Une figure dessinée à l'œil se déforme.</p>
  ${suivante}<a href="index.html?chapitre=6eme:Programmation">Retour au chapitre</a><button>Revoir la carte</button>
  <small>Réalisé avec GeoGebra, <a href="https://www.geogebra.org" target="_blank" rel="noopener">www.geogebra.org</a>. Dessins : Kenney.</small></div>`;
  $('#bilan').hidden = false; $('#bilan button').onclick = () => { $('#bilan').hidden = true; }; $('#bilan a').focus();
}

/* ───────── GeoGebra : taille et chargement ───────── */
let barre = 53;
function place() {
  const c = $('#plateau'), large = innerWidth >= 900, l = c.clientWidth;
  const h = large ? innerHeight - $('header').offsetHeight - 76 : Infinity;
  const W = Math.floor(Math.max(280, Math.min(l, (h - barre) * LARG / HAUT)));
  return [W, Math.round(W * HAUT / LARG) + barre];
}
function cadrer() {
  const [W, H] = place(); api.setSize(W, H); $('#carte').style.width = W + 'px'; $('#carte').style.height = H + 'px';
  const toile = $('#ggb canvas[data-test="euclidianView"]') || [...document.querySelectorAll('#ggb canvas')].sort((a, b) => b.clientHeight * b.clientWidth - a.clientHeight * a.clientWidth)[0];
  if (toile) { const r = toile.getBoundingClientRect(), R = $('#carte').getBoundingClientRect(); const b = Math.round(r.top - R.top); if (b > 20 && b < 120 && Math.abs(b - barre) > 1) { barre = b; return cadrer(); } }
  $('#decor').style.top = barre + 'px'; $('#aide').style.width = W + 'px'; api.setCoordSystem(0, LARG, 0, HAUT);
}
addEventListener('resize', () => { clearTimeout(minuteurTaille); minuteurTaille = setTimeout(() => api && mission && cadrer(), 150); });

function panne() {
  $('#attente').innerHTML = 'GeoGebra ne répond pas. Il faut une connexion à Internet pour cette activité. <button>Réessayer</button>';
  $('#attente button').onclick = () => location.reload();
}
function lancer() {
  const [W, H] = place(); $('#carte').style.width = W + 'px'; $('#carte').style.height = H + 'px';
  const garde = setTimeout(panne, 45000);
  new GGBApplet({ id: 'ggbApplet', appName: 'classic', perspective: 'G', width: W, height: H, language: 'fr', showToolBar: true, customToolBar: '0', showToolBarHelp: false,
    showMenuBar: false, showAlgebraInput: false, showResetIcon: false, showZoomButtons: false, showFullscreenButton: false, enableRightClick: false, enableShiftDragZoom: false, enableLabelDrags: false,
    enableUndoRedo: !PETIT, errorDialogsActive: false, useBrowserForJS: true, transparentGraphics: true, allowStyleBar: false, preventFocus: true, borderColor: 'transparent', labelingStyle: 3, disableAutoScale: true,
    appletOnLoad(a) {
      clearTimeout(garde); api = a; $('#attente').hidden = true;
      a.registerAddListener(encre);
      a.registerClientListener(e => {
        const t = e.type || e[0];
        if (t === 'setMode') { mode = +(e.argument ?? e.target ?? e[2] ?? e[1]); aide(); }
        if (t === 'undo' && mission && base.some(n => !api.exists(n))) setTimeout(feuille, 0); // ne jamais annuler la figure donnée
        if (t === 'dragEnd') setTimeout(ancrer, 0);
      });
      const f = faites(); let k = M.findIndex((_, j) => !f.includes(j)); charger(k < 0 ? 0 : k); requestAnimationFrame(suivre);
    } }, true).inject('ggb');
}
const s = document.createElement('script'); s.src = 'https://www.geogebra.org/apps/deployggb.js'; s.onload = lancer; s.onerror = panne; document.head.append(s);
window.__geo6 = { G, charger, verifier, get api() { return api; }, get occupe() { return occupe; }, get reussi() { return reussi; } };
})();
