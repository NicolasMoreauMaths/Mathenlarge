/* Jeux à imprimer : tirer un jeu, puis le vérifier.
   fabriquer({ jeu, contenu, classe, niveau, n, code }) → { … , cartes, retouches }
     j'ai / dominos : couples[i] = { q, r } ; la carte i porte la réponse r du couple i et le calcul q du couple suivant : la boucle se ferme.
     bataille       : couples[i] = { q } ; rang[i] du plus petit (1) au plus grand (n).
   verifier(jeu) → liste de problèmes (vide si tout est juste). Rien n'est imprimé sans ce contrôle.
   Le même code redonne toujours le même jeu. */
(function (G) {
'use strict';
const C = G.JeuxCalcul, CONTENUS = G.JeuxContenus;
function hasard(t) {
  let h = 2166136261; for (const c of t) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); }
  const f = () => { h = h + 0x6D2B79F5 | 0; let t = Math.imul(h ^ h >>> 15, 1 | h); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  for (let i = 0; i < 5; i++) f();
  const r = { ent: (a, b) => a + Math.floor(f() * (b - a + 1)), un: L => L[Math.floor(f() * L.length)], sig: (a, b) => (f() < .5 ? -1 : 1) * r.ent(a, b), n: (a, b) => (r.dernier = r.ent(a, b)), dernier: 0,
    melange: L => { L = L.slice(); for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(f() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } return L; } };
  return r;
}
const LETTRES = 'ABCDEFGHJKLMNPRSTUVWXYZ', nouveauCode = (alea = Math.random) => LETTRES[Math.floor(alea() * LETTRES.length)] + String(10 + Math.floor(alea() * 90));
const contenu = id => CONTENUS.find(c => c.id === id), cranDe = (c, classe, niveau) => c.classes[classe][niveau - 1];
const pour = (jeu, classe) => CONTENUS.filter(c => c.classes[classe] && (jeu === 'bataille' ? c.bataille || c.seulementBataille : !c.seulementBataille));
const compare = (a, b) => a[0] * b[1] - b[0] * a[1];

function fabriquer(o) {
  const c = contenu(o.contenu), cran = cranDe(c, o.classe, o.niveau), r = hasard([o.code, o.jeu, o.contenu, cran, o.n].join('|')), x = c.x && c.x[cran];
  const J = Object.assign({}, o, { cran, x, couples: [], retouches: {} }), vus = new Set(), textes = new Set(), memo = {};
  for (let essai = 0; J.couples.length < o.n && essai < 30000; essai++) {
    const k = c.gen[cran](r, memo); if (!k || textes.has(k.q)) continue;
    const v = C.valeur(k.q, x); if (vus.has(v)) continue;
    vus.add(v); textes.add(k.q); J.couples.push(o.jeu === 'bataille' ? { q: k.q, commun: k.commun } : { q: k.q, r: k.r });
  }
  if (J.couples.length < o.n) throw Error('Pas assez de résultats différents pour ' + o.n + ' cartes : ' + o.contenu + ' ' + cran);
  /* Le numéro imprimé sur les cartes et leur place sur les feuilles ne disent rien de l'ordre. */
  J.ordre = r.melange(J.couples.map((_, i) => i)); J.numero = []; J.ordre.forEach((i, k) => { J.numero[i] = k + 1; });
  return J;
}
const suivant = (J, i) => (i + 1) % J.couples.length;
function rangs(J) { const L = J.couples.map((c, i) => ({ i, v: C.nombre(c.q, J.x) })).sort((a, b) => compare(a.v, b.v)), R = []; L.forEach((e, k) => { R[e.i] = k + 1; }); return R; }

function verifier(J) {
  const P = [], val = (t, ou) => { try { return C.valeur(t, J.x); } catch (e) { P.push({ t: ou + ' : ' + e.message }); return null; } };
  if (J.jeu === 'bataille') {
    const vus = {}; J.couples.forEach((c, i) => { const v = val(c.q, 'Carte n° ' + J.numero[i]); if (v && !C.nombre(c.q, J.x)) P.push({ i, t: 'La carte n° ' + J.numero[i] + ' n’a pas de valeur à comparer.' }); if (v && v in vus) P.push({ i, t: 'Les cartes n° ' + J.numero[vus[v]] + ' et n° ' + J.numero[i] + ' ont la même valeur.' }); else if (v) vus[v] = i; });
    return P;
  }
  const n = J.couples.length, R = J.couples.map((c, i) => val(c.r, 'Réponse « ' + c.r + ' »')), Q = J.couples.map(c => val(c.q, 'Calcul « ' + c.q + ' »')); if (P.length) return P;
  J.couples.forEach((c, i) => { if (R[i] !== Q[i]) P.push({ i, t: '« ' + c.q + ' » ne donne pas « ' + c.r + ' ».' }); });
  R.forEach((v, i) => { const j = R.indexOf(v); if (j < i) P.push({ i, t: 'Deux cartes portent la même valeur : « ' + J.couples[j].r + ' » et « ' + J.couples[i].r + ' ».' }); });
  if (P.length) return P;
  /* On joue la partie : depuis la première carte, on cherche à chaque appel les cartes qui répondent. */
  let i = 0, faites = new Set(); do { faites.add(i); const appel = Q[suivant(J, i)], L = R.map((v, k) => v === appel ? k : -1).filter(k => k >= 0); if (L.length !== 1) { P.push({ i, t: L.length + ' cartes répondent au même appel.' }); return P; } i = L[0]; } while (!faites.has(i));
  if (i !== 0 || faites.size !== n) P.push({ t: 'La boucle se referme trop tôt.' });
  return P;
}
G.JeuxTirage = { fabriquer, verifier, rangs, suivant, nouveauCode, contenu, cranDe, pour, hasard };
})(typeof window === 'undefined' ? globalThis : window);
