/* Jeux à imprimer : dessiner les cartes et les feuilles A4. Toutes les mesures sont en millimètres.
   Le dos est posé dans l'ordre inverse, colonne par colonne : en recto verso « bord long », chaque dos tombe derrière sa carte.
   Le motif du dos garde une marge blanche de 4 mm : un petit décalage de l'imprimante ne se voit pas. */
(function () {
'use strict';
const C = JeuxCalcul, T = JeuxTirage, ic = JeuxIcones;
const THEMES = [
  { id: 'jardin', nom: 'Jardin', t: 'Tissu de William Morris, 1876', c: '#7a2e22' },
  { id: 'vague', nom: 'Vague', t: 'Estampe de Hokusai, vers 1831', c: '#1a4169' },
  { id: 'liane', nom: 'Liane', t: 'Planche botanique du XIXe siècle', c: '#34509c' },
  { id: 'gravure', nom: 'Gravure', t: 'Dessin de jeffshee, CC BY 3.0', c: '#681c3a' },
  { id: 'rosace', nom: 'Rosace', t: 'Dos de jeu de cartes géométrique', c: '#123a5c' }
];
const JEUX = {
  jai: { nom: 'J’ai… Qui a… ?', pour: 'Toute la classe', w: 92, h: 66, col: 2, lig: 4, img: 'paysage', carte: 'carte', cartes: 'cartes',
    regle: ['Tu reçois une ou plusieurs cartes : garde-les devant toi, face visible.', 'Un élève commence et lit la question écrite en bas de sa carte : « Qui a… ? »', 'Tout le monde cherche ; si la réponse est en haut d’une de tes cartes, annonce « J’ai… », puis lis à ton tour ta question.', 'Le jeu se termine quand la réponse revient à la carte qui a commencé : chronométrez-vous, puis essayez de faire mieux.'] },
  dominos: { nom: 'Dominos', pour: '2 à 4 élèves', w: 92, h: 44, col: 2, lig: 6, img: 'domino', carte: 'domino', cartes: 'dominos',
    regle: ['Mélangez les dominos, posez-en un au milieu de la table et partagez-vous tous les autres.', 'À ton tour, pose un domino à l’un des deux bouts de la chaîne : un calcul doit toucher son résultat.', 'Si aucun de tes dominos ne convient, passe ton tour ; si un camarade montre une erreur, reprends ton domino.', 'Le premier qui n’a plus de domino gagne ; terminez ensuite la chaîne ensemble, le dernier domino doit toucher le premier.'] },
  bataille: { nom: 'Bataille', pour: '2 élèves', w: 63, h: 88, col: 3, lig: 3, img: 'portrait', carte: 'carte', cartes: 'cartes',
    regle: ['Mélangez les cartes et partagez-les en deux paquets égaux, faces cachées.', 'Retournez en même temps la première carte de chaque paquet et comparez les deux nombres.', 'Celui qui a le plus grand nombre explique pourquoi, puis gagne les deux cartes ; si vous n’êtes pas d’accord, cherchez les deux numéros sur la fiche de vérification.', 'Quand les paquets sont vides, celui qui a gagné le plus de cartes remporte la partie.'] }
};
const REPERES = { 1: ['feuille', 'feuille'], 2: ['lune', 'lune'], 3: ['goutte', 'goutte'] };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const ieme = n => n + '<sup>' + (n === 1 ? 're' : 'e') + '</sup>';

/* ── Un calcul, à la plus grande taille qui tient dans sa case ── */
const cache = {};
function compose(tex) {
  if (cache[tex]) return cache[tex];
  const html = katex.renderToString(tex, { throwOnError: false }), m = document.getElementById('mesure'); m.innerHTML = html;
  const r = m.firstChild.getBoundingClientRect(), h = Math.max(...[...m.querySelectorAll('.base')].map(b => b.getBoundingClientRect().height));
  return (cache[tex] = { html, w: r.width / 100, h: h / 100 });
}
function calcul(tex, w, h, max) { const k = compose(tex), t = Math.min(max, w / k.w, h / k.h); return '<span class="calc" style="font-size:' + t.toFixed(2) + 'mm">' + k.html + '</span>'; }
const tx = t => { try { return C.tex(t); } catch (e) { return '\\text{?}'; } };

const marque = J => '<span class="marque">' + ic(REPERES[J.niveau][1]) + J.code + '</span>';
const avant = J => T.contenu(J.contenu).avant || '';

/* ── Les cartes ── */
function face(J, i, o) {
  const c = J.couples[i], n = '<span class="num">' + J.numero[i] + '</span>', d = o.eco ? '' : `url(jeux-prof/themes/${o.theme}-`;
  const ouvre = `<div class="carte ${J.jeu}${o.eco ? ' eco' : ''}" data-i="${i}" style="--c:${o.eco ? '#111' : THEMES.find(t => t.id === o.theme).c}">`;
  if (J.jeu === 'bataille') {
    const b = d ? `<i class="bandeau" style="background-image:${d}bandeau.webp)"></i>` : '';
    return ouvre + b.replace('bandeau"', 'bandeau haut"') + `<button type="button" class="zone" data-c="${i}" tabindex="-1"><span class="cadre">${calcul(tx(c.q), 49, 34, 15)}</span>${J.x ? `<span class="pourx">pour ${calcul('x=' + tx(J.x), 30, 9, 6)}</span>` : ''}</button><span class="coin g">n° ${J.numero[i]}</span><span class="coin d">n° ${J.numero[i]}</span>` + marque(J) + b.replace('bandeau"', 'bandeau bas"') + '</div>';
  }
  const s = T.suivant(J, i), q = J.couples[s], ct = T.contenu(J.contenu);
  if (J.jeu === 'dominos') return ouvre + `<button type="button" class="zone r" data-c="${i}" tabindex="-1">${calcul(tx(c.r), 33, 27, 11)}</button><i class="tranche"${d ? ` style="background-image:${d}bande.webp)"` : ''}></i><button type="button" class="zone q" data-c="${s}" tabindex="-1">${ct.court ? `<small>${ct.court}</small>` : ''}${calcul(tx(q.q), 35, ct.court ? 20 : 27, 10)}</button>` + marque(J) + n + '</div>';
  return ouvre + (d ? `<i class="bande" style="background-image:${d}bande.webp)"></i>` : '') + `<button type="button" class="zone r" data-c="${i}" tabindex="-1"><b>J’ai</b><span class="cadre">${calcul(tx(c.r), 52, 20, 13)}</span></button><button type="button" class="zone q" data-c="${s}" tabindex="-1"><b>Qui a</b>${avant(J) ? `<small>${avant(J)}</small>` : ''}<span class="cadre">${calcul(tx(q.q) + '\\;?', avant(J) ? 66 : 52, avant(J) ? 15 : 20, avant(J) ? 10.5 : 11.5)}</span></button>` + marque(J) + n + '</div>';
}
function dos(J, o) {
  return `<div class="carte dos ${J.jeu}${o.eco ? ' eco' : ''}">` + (o.eco ? `<i class="filet"></i><i class="medaillon" style="background-image:url(jeux-prof/themes/${o.theme}-eco.webp)"></i>` : `<i class="art" style="background-image:url(jeux-prof/themes/${o.theme}-${JEUX[J.jeu].img}.webp)"></i>`) + marque(J) + '</div>';
}

/* ── Les feuilles ── */
const titre = J => T.contenu(J.contenu).nom + ', ' + J.classe + 'e';
function feuillesCartes(J, o) {
  const G = JEUX[J.jeu], par = G.col * G.lig, x0 = (210 - G.col * G.w) / 2, y0 = (297 - G.lig * G.h) / 2, P = [], N = Math.ceil(J.ordre.length / par);
  for (let p = 0; p < N; p++) {
    const L = J.ordre.slice(p * par, (p + 1) * par); let R = '', V = '', coupe = '';
    const lignes = Math.ceil(L.length / G.col), pleine = L.length % G.col || G.col;
    L.forEach((i, k) => { const c = k % G.col, l = Math.floor(k / G.col), y = y0 + l * G.h;
      R += `<div class="pose" style="left:${x0 + c * G.w}mm;top:${y}mm">${face(J, i, o)}</div>`;
      V += `<div class="pose" style="left:${210 - x0 - (c + 1) * G.w + (o.dx || 0)}mm;top:${y + (o.dy || 0)}mm">${dos(J, o)}</div>`; });
    for (let c = 0; c <= G.col; c++) { const h = (c <= pleine ? lignes : lignes - 1) * G.h; if (h) coupe += `<i class="v" style="left:${x0 + c * G.w}mm;top:${y0 - 5}mm;height:${h + 10}mm"></i>`; }
    for (let l = 0; l <= lignes; l++) { const w = (l === lignes ? pleine : G.col) * G.w; coupe += `<i class="h" style="top:${y0 + l * G.h}mm;left:${x0 - 5}mm;width:${w + 10}mm"></i>`; }
    P.push({ t: 'recto', h: `<p class="entete">${G.nom} · ${esc(titre(J))} · jeu ${J.code}, feuille ${p + 1} sur ${N}</p>${R}<div class="coupe">${coupe}</div>` });
    if (o.verso) P.push({ t: 'verso', h: V });
  }
  return P;
}
function demi(J, o, contenu, classe = '') { return `<section class="demi ${classe}${o.eco ? ' eco' : ''}" style="--c:${o.eco ? '#111' : THEMES.find(t => t.id === o.theme).c}">${o.eco || classe === 'fiche' ? '' : `<i class="bande" style="background-image:url(jeux-prof/themes/${o.theme}-bande.webp)"></i>`}<div>${contenu}</div></section>`; }
function regle(J, o) {
  const G = JEUX[J.jeu], c = T.contenu(J.contenu), b = J.jeu === 'bataille' && J.x ? `Sur toutes les cartes, ${calcul('x=' + tx(J.x), 30, 9, 4.6)}.` : J.jeu !== 'bataille' && c.note || '';
  return demi(J, o, `<h2>${G.nom}</h2><h3>${G.pour} · ${J.couples.length} ${G.cartes}</h3><ol>${G.regle.map(t => '<li><span>' + t + '</span></li>').join('')}</ol>${b ? `<p class="note">${b}</p>` : ''}`, 'regle');
}
/* Ce que vaut une carte de bataille : même dénominateur pour les fractions, résultat pour un calcul. */
function vaut(J, i) {
  const c = J.couples[i], v = C.nombre(c.q, J.x); if (!v) return '';
  const N = T.contenu(J.contenu).commun && (c.commun || 0); if (N) { const h = v[0] * N / v[1]; if (!Number.isInteger(h) || new RegExp('/' + N + '$').test(c.q)) return ''; return (h < 0 ? '-' : '') + '\\dfrac{' + Math.abs(h) + '}{' + N + '}'; }
  const s = /^seul/.test(Object.keys(T.contenu(J.contenu)).find(k => k === 'seulementBataille') || '') && !J.x; if (s) return '';
  try { return C.tex(C.ecrire(v)); } catch (e) { return C.tex(C.fraction(v[0], v[1])); }
}
function fiche(J, o) {
  const R = T.rangs(J), L = J.ordre, n = L.length, lig = Math.ceil(n / 4), h = Math.min(13, 104 / lig);
  return demi(J, o, `<h2>Fiche de vérification</h2><p class="mode">Cherchez les deux numéros : la carte qui a la plus grande place gagne.</p><div class="grille" style="--lig:${lig};--hl:${h}mm">${L.map(i => { const v = vaut(J, i); return `<p><em>n° ${J.numero[i]}</em><span>${calcul(tx(J.couples[i].q) + (v ? '=' + v : ''), 27, h - 1.6, 4.4)}</span><b>${ieme(R[i])}</b></p>`; }).join('')}</div>`, 'fiche');
}
function prof(J, o) {
  const G = JEUX[J.jeu], n = J.couples.length, c = T.contenu(J.contenu), lig = Math.ceil(n / 2), h = Math.min(13.5, 228 / lig), B = J.jeu === 'bataille', R = B && T.rangs(J), L = J.couples.map((_, i) => i); if (B) L.sort((a, b) => R[a] - R[b]);
  const rangee = (i, k) => { if (B) { const v = vaut(J, i); return `<p><em>${ieme(k + 1)}</em><i>n° ${J.numero[i]}</i><span>${calcul(tx(J.couples[i].q) + (v ? '=' + v : ''), 56, h - 1.6, 4.6)}</span></p>`; }
    return `<p><em>${k + 1}</em><i>n° ${J.numero[i]}</i><span>${calcul(tx(J.couples[i].r), 24, h - 1.6, 4.6)}</span><u></u><span>${c.court ? '<small>environ</small> ' : ''}${calcul(tx(J.couples[T.suivant(J, i)].q) + (J.jeu === 'jai' ? '\\;?' : ''), c.court ? 26 : 36, h - 1.6, 4.6)}</span></p>`; };
  return `<div class="prof"><h2>Pour le professeur</h2><p class="quoi">${G.nom} · ${esc(titre(J))} · jeu ${J.code}<br><span class="rep">${ic(REPERES[J.niveau][1])} Repère ${REPERES[J.niveau][0]} : niveau ${J.niveau} sur 3, ${esc(c.dit[J.cran].charAt(0).toLowerCase() + c.dit[J.cran].slice(1))}${J.x ? '' : ''}</span></p><p class="mode">${B ? 'De la plus petite valeur à la plus grande.' : J.jeu === 'jai' ? 'L’ordre de la boucle. On peut commencer par n’importe quelle carte ; la dernière question revient à la première carte.' : 'La chaîne complète : résultat à gauche du domino, calcul à droite. Le dernier domino touche le premier.'} Le numéro est écrit en petit sur la carte.</p><div class="grille" style="--lig:${lig};--hl:${h}mm">${L.map(rangee).join('')}</div></div>`;
}
/* Toutes les feuilles, dans l'ordre d'impression. En recto verso, une page blanche suit les pages à donner aux élèves. */
function tout(L, o) {
  let P = []; const blanc = () => o.verso && P.push({ t: 'blanc', h: '' });
  L.forEach(J => { P = P.concat(feuillesCartes(J, o)); });
  const regles = []; if (L[0].jeu === 'bataille') L.forEach(J => regles.push(regle(J, o) + fiche(J, o))); else if (L[0].jeu === 'jai') regles.push(regle(L[0], o) + regle(L[0], o)); else for (let i = 0; i < L.length; i += 2) regles.push(regle(L[i], o) + regle(L[i + 1] || L[i], o));
  regles.forEach(h => { P.push({ t: 'regle', h: h + '<i class="pli"></i>' }); blanc(); });
  L.forEach(J => P.push({ t: 'prof', h: prof(J, o) }));
  return P;
}
const html = P => P.map(p => `<div class="feuille f-${p.t}">${p.h}</div>`).join('');
const nbFeuilles = (P, verso) => verso ? Math.ceil(P.length / 2) : P.length;
window.JeuxFeuilles = { THEMES, JEUX, REPERES, face, dos, tout, html, nbFeuilles, calcul, tx, titre, esc };
})();
