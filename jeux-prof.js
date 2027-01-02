/* Jeux à imprimer : la page du professeur. Calculs dans jeux-prof/ (calcul, contenus, jeux), dessin des cartes et des feuilles dans jeux-prof/feuilles.js.
   Rien ne part en ligne : les réglages et les derniers jeux imprimés sont gardés sur cet appareil (« mel-jeux-prof »). */
(function () {
'use strict';
const T = JeuxTirage, F = JeuxFeuilles, C = JeuxCalcul, ic = JeuxIcones, esc = F.esc;
const $ = (s, d = document) => d.querySelector(s), $$ = (s, d = document) => [...d.querySelectorAll(s)];
const CLE = 'mel-jeux-prof', lire = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, garder = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const CHOIX = { dominos: [12, 18, 24], bataille: [18, 24, 36] }, CLASSES = [6, 5, 4, 3];
const S = Object.assign({ jeu: 'jai', classe: 5, contenu: 'relatifs-somme', niveau: 1, groupes: { 1: 1, 2: 1, 3: 1 }, n: { jai: 28, dominos: 24, bataille: 24 }, theme: 'vague', verso: true, eco: false, dx: 0, dy: 0, codes: {}, retouches: {} }, lire(CLE) || {});
let vue = 'cartes', jeux = [], pages = [], soucis = [];
const pl = n => n > 1 ? 's' : '';

/* ── Les jeux à faire : un seul pour la classe, un par groupe pour les dominos et la bataille ── */
function paquets() { if (S.jeu === 'jai') return [{ niveau: S.niveau, k: 'c' + S.niveau }]; const L = []; for (const v of [1, 2, 3]) for (let i = 0; i < S.groupes[v]; i++) L.push({ niveau: v, k: 'g' + v + i }); return L; }
function code(k) { if (!S.codes[k]) { let c; do c = T.nouveauCode(); while (Object.values(S.codes).includes(c)); S.codes[k] = c; } return S.codes[k]; }
const cleR = J => [J.code, J.jeu, J.contenu, J.cran, J.couples.length].join('|');
function tirer() {
  const D = T.pour(S.jeu, S.classe); if (!D.some(c => c.id === S.contenu)) S.contenu = (S.jeu === 'bataille' && D.find(c => c.seulementBataille) || D[0]).id;
  jeux = paquets().map(p => {
    const J = T.fabriquer({ jeu: S.jeu, contenu: S.contenu, classe: S.classe, niveau: p.niveau, n: S.n[S.jeu], code: code(p.k) }), R = S.retouches[cleR(J)];
    if (R) for (const i in R) J.couples[i] = Object.assign({}, J.couples[i], R[i]);
    return J;
  });
  soucis = jeux.flatMap(J => T.verifier(J).map(p => 'Jeu ' + J.code + ' : ' + p.t));
}

/* ── Réglages ── */
function reglages() {
  const D = T.pour(S.jeu, S.classe), c = T.contenu(S.contenu), G = F.JEUX[S.jeu], jai = S.jeu === 'jai', total = S.groupes[1] + S.groupes[2] + S.groupes[3], f = document.activeElement, cible = f && f.dataset && f.dataset.a ? `[data-a="${f.dataset.a}"][data-v="${f.dataset.v}"]` : '';
  $('#reglages').innerHTML = `
  <div><h2>Le jeu</h2><div class="jeux">${Object.entries(F.JEUX).map(([k, g]) => `<button type="button" data-a="jeu" data-v="${k}" aria-pressed="${k === S.jeu}"><img src="jeux-prof/vignettes/${k}.webp" alt=""><b>${g.nom}</b><span>${g.pour}</span></button>`).join('')}</div></div>
  <div><h2>Ce qu’on travaille</h2><div class="seg" role="group" aria-label="Classe">${CLASSES.map(n => `<button type="button" data-a="classe" data-v="${n}" aria-pressed="${n === S.classe}">${n}e</button>`).join('')}</div>
  <div class="contenus">${D.map(x => `<button type="button" data-a="contenu" data-v="${x.id}" aria-pressed="${x.id === S.contenu}">${x.nom}</button>`).join('')}</div></div>
  <div><h2>${jai ? 'Le niveau' : 'Un jeu par groupe'} <span>${jai ? '' : total + ' jeu' + (total > 1 ? 'x' : '') + ', le même aspect'}</span></h2><div class="niv">${[1, 2, 3].map(v => { const t = `${ic(F.REPERES[v][1])}<span class="t">${c.dit[T.cranDe(c, S.classe, v)]}<small>Repère ${F.REPERES[v][0]}</small></span>`, n = S.groupes[v]; return jai ? `<button type="button" data-a="niveau" data-v="${v}" aria-pressed="${v === S.niveau}" class="${v === S.niveau ? 'oui' : ''}">${t}</button>` : `<div class="${n ? 'oui' : ''}">${t}<span class="pas"><button type="button" data-a="moins" data-v="${v}" aria-label="Un groupe de moins" ${n && total > 1 ? '' : 'disabled'}>${ic('moins')}</button><output>${n}</output><button type="button" data-a="plus" data-v="${v}" aria-label="Un groupe de plus" ${n < 6 && total < 10 ? '' : 'disabled'}>${ic('plus')}</button></span></div>`; }).join('')}</div></div>
  <div><h2>Nombre de ${G.cartes}</h2>${jai ? `<div class="curseur"><input type="range" min="15" max="32" value="${S.n.jai}" id="nb" data-a="nb" data-v="" aria-label="Nombre de cartes"><output>${S.n.jai}</output></div>` : `<div class="seg" role="group" aria-label="Nombre de ${G.cartes}">${CHOIX[S.jeu].map(n => `<button type="button" data-a="n" data-v="${n}" aria-pressed="${n === S.n[S.jeu]}">${n}</button>`).join('')}</div>`}</div>
  <div><h2>Le décor <span>${F.THEMES.find(t => t.id === S.theme).t}</span></h2><div class="themes">${F.THEMES.map(t => `<button type="button" data-a="theme" data-v="${t.id}" aria-pressed="${t.id === S.theme}"><img src="jeux-prof/themes/${t.id}-portrait.webp" alt="">${t.nom}</button>`).join('')}</div></div>
  <div class="papier"><h2>L’impression</h2><div class="seg" role="group" aria-label="Faces imprimées"><button type="button" data-a="verso" data-v="1" aria-pressed="${S.verso}">Recto verso</button><button type="button" data-a="verso" data-v="0" aria-pressed="${!S.verso}">Recto seul</button></div>
  <label class="coche"><input type="checkbox" data-a="eco" data-v="" ${S.eco ? 'checked' : ''}> Noir et blanc, peu d’encre</label>
  ${S.verso ? `<details class="cale" ${S.dx || S.dy || $('.cale[open]') ? 'open' : ''}><summary>Le dos n’est pas bien en face ?</summary><p>Mesurez le décalage sur une feuille d’essai, puis déplacez le dos.</p><div><label>Vers la droite (mm)<input type="number" step="0.5" min="-8" max="8" value="${S.dx}" data-a="dx" data-v=""></label><label>Vers le bas (mm)<input type="number" step="0.5" min="-8" max="8" value="${S.dy}" data-a="dy" data-v=""></label></div></details>` : ''}</div>`;
  if (cible) { const b = $(cible); if (b) b.focus({ preventScroll: true }); }
}

/* ── Aperçu ── */
function apercu() {
  const o = { theme: S.theme, eco: S.eco, verso: S.verso, dx: S.dx, dy: S.dy }, G = F.JEUX[S.jeu];
  pages = F.tout(jeux, o); $('#planche').innerHTML = F.html(pages);
  $('#table').innerHTML = jeux.map((J, p) => { const L = J.couples.map((_, i) => i); if (J.jeu === 'bataille') { const R = T.rangs(J); if (!soucis.length) L.sort((a, b) => R[a] - R[b]); } return `<div class="lot" data-p="${p}"><h3>${ic(F.REPERES[J.niveau][1])}${esc(T.contenu(J.contenu).dit[J.cran])} · jeu ${J.code}</h3><div class="tas ${J.jeu}">${S.verso ? F.dos(J, o) : ''}${L.map(i => F.face(J, i, o)).join('')}</div></div>`; }).join('');
  $$('#table .zone').forEach(b => { b.tabIndex = 0; b.setAttribute('aria-label', 'Retoucher'); });
  const nf = F.nbFeuilles(pages, S.verso), nc = S.n[S.jeu];
  $('#resume').textContent = (jeux.length > 1 ? jeux.length + ' jeux de ' : '') + nc + ' ' + G.cartes + ' · ' + nf + ' feuille' + pl(nf) + ' A4' + (S.verso ? ' recto verso' : '');
  const c = $('#controle'); c.className = soucis.length ? 'non' : '';
  c.innerHTML = soucis.length ? ic('alerte') + '<span>' + esc(soucis[0]) + '</span>' : ic('juste') + '<span>' + (S.jeu === 'bataille' ? 'Vérifié : ' + (jeux.length > 1 ? 'dans chaque jeu, ' : '') + nc + ' valeurs toutes différentes' : 'Vérifié : ' + (jeux.length > 1 ? 'chaque boucle est fermée' : 'la boucle est fermée') + ', une seule réponse par calcul') + '</span>';
  $('#bImprimer').disabled = !!soucis.length; taille();
}
function taille() {
  const t = $('#apercu').clientWidth, G = F.JEUX[S.jeu], mm = 96 / 25.4, place = t - (innerWidth < 760 ? 28 : 40); let z = innerWidth < 760 ? .5 : .62; const un = (G.w + 3.4) * mm, n = Math.max(innerWidth < 760 ? 1 : 2, Math.floor((place + 8) / (un * z)));
  const jeu = S.jeu === 'dominos' ? G.w * mm * n + 1 : un * n; z = Math.min(1, (place - 2) / jeu); $('#apercu').style.setProperty('--z', z.toFixed(4));
  const f = innerWidth < 760 ? 1 : t > 1000 ? 4 : t > 640 ? 3 : 2; $('#apercu').style.setProperty('--zf', (t / ((210 * f + 16 * (f + 1) + 1) * mm)).toFixed(4));
}
function rendre() { try { tirer(); } catch (e) { console.error(e); soucis = [e.message]; } reglages(); apercu(); garder(CLE, S); }

/* ── Retoucher une carte ── */
function retoucher(p, i) {
  const J = jeux[p], c = J.couples[i], B = J.jeu === 'bataille', d = $('#boite'), prec = J.couples.findIndex((_, k) => T.suivant(J, k) === i), nomC = F.JEUX[J.jeu].carte;
  d.innerHTML = `<form class="dlg" method="dialog"><h2 id="boiteT">Retoucher ${B ? 'la carte n° ' + J.numero[i] : 'un calcul et sa réponse'}</h2><p>${B ? 'Sa place est recalculée toute seule.' : `Le calcul est sur ${J.jeu === 'dominos' ? 'le domino' : 'la carte'} n° ${J.numero[prec]}, la réponse sur ${J.jeu === 'dominos' ? 'le domino' : 'la carte'} n° ${J.numero[i]}.`}</p>
  <div class="champ"><label for="eQ">${B ? 'Le nombre ou le calcul' : 'Le calcul'}</label><div><input id="eQ" autocomplete="off" spellcheck="false"><output id="vQ"></output></div></div>${B ? '' : '<div class="champ"><label for="eR">La réponse</label><div><input id="eR" autocomplete="off" spellcheck="false"><output id="vR"></output></div></div>'}
  <div class="signes" aria-label="Signes">${['×', '÷', '−', '/', '√', '²', 'x', '%', 'de'].map(s => `<button type="button" data-s="${s}">${s === '/' ? 'a/b' : s}</button>`).join('')}</div><p class="verdict" role="status"></p>
  <div class="actions"><button type="button" class="btn clair" data-d="origine" ${S.retouches[cleR(J)] && S.retouches[cleR(J)][i] ? '' : 'hidden'}>Revenir au calcul d’origine</button><button type="button" class="btn clair fin" data-d="non">Annuler</button><button type="submit" class="btn" id="eOk">Enregistrer</button></div></form>`;
  const q = $('#eQ'), r = $('#eR'), net = t => t.trim().replace(/-/g, '−').replace(/\*/g, '×').replace(/\s*([×÷=])\s*/g, ' $1 ').replace(/\s+/g, ' ').trim(); q.value = c.q.replace(/^≈ /, ''); if (r) r.value = c.r; let dernier = q, nv = null;
  const pre = /^≈/.test(c.q) ? '≈ ' : '', voir = (o, t) => { try { o.innerHTML = F.calcul(C.tex(t), 34, 10, 5.4); return ''; } catch (e) { o.textContent = '…'; return e.message; } };
  function juger() {
    const a = { q: pre + net(q.value) }; if (r) a.r = net(r.value); let m = voir($('#vQ'), a.q); if (r) m = voir($('#vR'), a.r) || m;
    if (!m) { const K = Object.assign({}, J, { couples: J.couples.slice() }); K.couples[i] = Object.assign({}, c, a); const L = T.verifier(K); if (L.length) m = L[0].t; else if (r && a.q === a.r) m = 'Le calcul et la réponse sont identiques.'; }
    nv = m ? null : a; const v = $('.verdict', d); v.classList.toggle('non', !!m); v.innerHTML = ic(m ? 'alerte' : 'juste') + '<span>' + esc(m ? m.charAt(0).toUpperCase() + m.slice(1) : B ? 'Cette valeur est bien différente des autres.' : 'Le calcul est juste, et cette réponse est unique.') + '</span>'; $('#eOk').disabled = !!m;
  }
  d.oninput = juger; d.onfocusin = e => { if (e.target.matches('input')) dernier = e.target; };
  d.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.s) { dernier.setRangeText(b.dataset.s === 'de' ? ' de ' : b.dataset.s, dernier.selectionStart, dernier.selectionEnd, 'end'); dernier.focus(); juger(); } if (b.dataset.d === 'non') d.close(); if (b.dataset.d === 'origine') { delete S.retouches[cleR(J)][i]; d.close(); rendre(); } };
  $('form', d).onsubmit = e => { e.preventDefault(); if (!nv) return; const k = cleR(J); (S.retouches[k] = S.retouches[k] || {})[i] = nv; d.close(); rendre(); };
  juger(); d.showModal(); q.focus(); q.select();
}

/* ── Imprimer, et retrouver un jeu déjà imprimé ── */
const anciens = () => lire(CLE + '-imprimes') || [], resumeA = a => T.contenu(a.contenu) ? { t: F.JEUX[a.jeu].nom + ' · ' + T.contenu(a.contenu).nom + ', ' + a.classe + 'e', c: a.liste.join(', ') } : null;
function noter() {
  const a = { jeu: S.jeu, classe: S.classe, contenu: S.contenu, niveau: S.niveau, groupes: Object.assign({}, S.groupes), n: Object.assign({}, S.n), theme: S.theme, codes: {}, retouches: {}, liste: jeux.map(J => J.code), le: Date.now() };
  paquets().forEach(p => { a.codes[p.k] = S.codes[p.k]; }); jeux.forEach(J => { const R = S.retouches[cleR(J)]; if (R) a.retouches[cleR(J)] = R; });
  const sig = x => [x.jeu, x.contenu, x.classe, x.liste].join('|'); garder(CLE + '-imprimes', [a].concat(anciens().filter(x => sig(x) !== sig(a))).slice(0, 15)); bouton();
}
function bouton() { const n = anciens().length, b = $('#bAnciens'); b.hidden = !n; b.innerHTML = ic('anciens') + 'Jeux déjà imprimés'; }
function ouvrirAnciens() {
  const d = $('#boite'), L = anciens(); d.oninput = d.onfocusin = null;
  d.innerHTML = `<div class="dlg"><h2 id="boiteT">Jeux déjà imprimés</h2><p>Le code est écrit en petit sur chaque carte. Ces jeux sont gardés sur cet appareil.</p>${L.map((a, k) => { const r = resumeA(a); return r ? `<button type="button" class="ancien" data-k="${k}"><img src="jeux-prof/themes/${a.theme}-portrait.webp" alt=""><span>${esc(r.t)}<small>${a.liste.length > 1 ? 'Jeux' : 'Jeu'} ${esc(r.c)}, le ${new Date(a.le).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })}</small></span></button>` : ''; }).join('')}<div class="actions" style="margin-top:14px"><button type="button" class="btn clair fin" data-d="non">Fermer</button></div></div>`;
  d.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.k) { const a = Object.assign({}, L[b.dataset.k]); delete a.liste; delete a.le; a.retouches = Object.assign({}, S.retouches, a.retouches); Object.assign(S, a); rendre(); } d.close(); };
  d.showModal();
}
async function imprimer() {
  /* les images du dos doivent être chargées avant l'ouverture de la fenêtre d'impression */
  const U = new Set($('#planche').innerHTML.match(/jeux-prof\/themes\/[\w-]+\.webp/g)); await Promise.all([...U].map(u => { const i = new Image(); i.src = u; return i.decode().catch(() => {}); }).concat(document.fonts.ready));
  noter(); print();
}

/* ── Gestes ── */
$('#bAutres').innerHTML = ic('autres') + 'D’autres nombres'; $('#bImprimer').innerHTML = ic('imprimer') + 'Imprimer';
$('#bAutres').onclick = () => { S.codes = {}; S.retouches = {}; rendre(); }; $('#bImprimer').onclick = imprimer; $('#bAnciens').onclick = ouvrirAnciens;
$('#reglages').addEventListener('click', e => {
  const b = e.target.closest('button[data-a]'); if (!b) return; const a = b.dataset.a, v = b.dataset.v;
  if (a === 'jeu' || a === 'contenu' || a === 'theme') S[a] = v; else if (a === 'classe' || a === 'niveau') S[a] = +v; else if (a === 'n') S.n[S.jeu] = +v; else if (a === 'verso') S.verso = v === '1'; else if (a === 'plus') S.groupes[v]++; else if (a === 'moins') S.groupes[v]--;
  rendre();
});
$('#reglages').addEventListener('input', e => { if (e.target.id === 'nb') e.target.nextElementSibling.textContent = e.target.value; });
$('#reglages').addEventListener('change', e => { const a = e.target.dataset.a; if (a === 'nb') S.n.jai = +e.target.value; else if (a === 'eco') S.eco = e.target.checked; else if (a === 'dx' || a === 'dy') S[a] = Math.max(-8, Math.min(8, parseFloat(e.target.value) || 0)); else return; rendre(); });
$('#table').addEventListener('click', e => { const z = e.target.closest('.zone'); if (z) retoucher(+z.closest('.lot').dataset.p, +z.dataset.c); });
$$('.onglets button').forEach(b => { b.onclick = () => { vue = b.dataset.vue; $$('.onglets button').forEach(x => x.setAttribute('aria-pressed', x === b)); document.body.classList.toggle('voir-feuilles', vue === 'feuilles'); }; });
$('#table').insertAdjacentHTML('afterend', '<p class="aide">' + ic('crayon') + '<span>Cliquez sur une carte pour changer un calcul. À l’impression : format A4, échelle 100 %, recto verso sur le bord long.</span></p>');
let r0; addEventListener('resize', () => { clearTimeout(r0); r0 = setTimeout(taille, 120); });
window.__jeux = { S, rendre, jeux: () => jeux, pages: () => pages };
bouton(); const demarrer = () => rendre(); document.fonts && document.fonts.load ? Promise.all([document.fonts.load('100px KaTeX_Main'), document.fonts.load('italic 100px KaTeX_Math'), document.fonts.load('700 20px Fraunces'), document.fonts.load('600 20px "DM Sans"')]).then(demarrer, demarrer) : demarrer();
})();
