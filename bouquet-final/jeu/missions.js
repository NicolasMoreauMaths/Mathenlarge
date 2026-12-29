// Les sept missions. Chaque manche : l'élève règle, la fusée part vraiment là où il l'a envoyée, puis quelqu'un explique.
import { canonique, factorisee, val, sommet, racines, nb, nt, coef, xMoins, plus, texCan, texFac, texDev, suite } from './maths.js';
import { spectacle, composer } from './spectacle.js';
import { direct } from './direct.js';

export const mAlpha = (v, id = 'al', L = suite(-18, 18)) => ({ id, L, v, nom: 'dans le carré', tex: s => s === 0 ? 'x' : `(${xMoins(s)})` });
export const mBeta = (v, id = 'be', L = suite(5, 38)) => ({ id, L, v, nom: 'nombre ajouté', aise: 1, tex: s => plus(s) });
export const mFac = (v, id, L = suite(-18, 18)) => ({ id, L, v, nom: 'facteur', tex: s => s === 0 ? 'x' : `(${xMoins(s)})` });
export const mA = (v, id = 'a', L = [-1, -.8, -.5, -.4, -.25, -.2, -.1, -.05]) => ({ id, L, v, nom: 'coefficient', aise: 1, tex: s => nb(s) });
const m = v => `$${nb(v)}$`;

/** Écrit au sommet réellement atteint les deux nombres qui le repèrent. */
function mesure(j, x, y) { j.pointilles(x, y, [1.5, .5, .35]); j.ecrit(nt(x), x, 1.9, 1.9, [1.7, .6, .4]); j.ecrit(`${nt(y)} m`, x + (x > 14 ? -3.6 : 3.6), y, 1.9, [1.7, .6, .4]); }

/* ---------- 1. Le sommet ---------- */
function pourquoiSommet(a, al, be, [A, B]) {
  if (al !== A && be !== B && al === B && be === A) return `Tu as échangé les deux nombres. Celui qui est avec $x$, dans le carré, règle la gauche et la droite. Celui qui est ajouté à la fin règle la hauteur.`;
  if (al === -A && A !== 0) return `Regarde ton carré : $(${xMoins(al)})^2$. La fusée est au plus haut quand ce carré vaut $0$, donc quand $x=${nb(al)}$. Le signe écrit devant le nombre n'est pas celui de la position : c'est le piège le plus courant.`;
  if (al !== A) return `Ton carré $${al ? `(${xMoins(al)})^2` : 'x^2'}$ s'annule en $x=${nb(al)}$ : c'est là que ta fusée a culminé. Compare avec le point visé, en bas, sur la ligne de bouées.`;
  return `À gauche et à droite, c'est parfait. Mais quand le carré vaut $0$, il ne reste que $${nb(be)}$ : c'est la hauteur, et tu as éclaté à ${m(be)} m.`;
}
function manSommet({ cons, a, cible, v0 = [0, 20], cache = 0, indice, monter, bravo, type = 'pivoine', c = 'or', c2, avec }) {
  return async j => {
    const [A, B] = cible; await monter?.(j); if (!cache) j.cible(A, B); j.ordre(cons); let v = { al: v0[0], be: v0[1] };
    for (;;) {
      v = await j.regler({ lignes: [{ pieces: [`f(x)=${coef(a)}`, mAlpha(v.al), '{}^2', mBeta(v.be)] }], indice }); const f = canonique(a, v.al, v.be), ok = v.al === A && v.be === B;
      if (avec && ok) avec(j); await j.tirSommet(f, { type: ok ? type : 'pivoine', c: j.C[c], c2: j.C[c2] }); if (ok) { await j.reussi(A); if (bravo) await j.dire(...bravo); return; }
      j.faute(); const n = j.choses.length; mesure(j, v.al, v.be); j.son.fx('faux', { v: .6 }); await j.att(.8); await j.dire('salome', 'pense', pourquoiSommet(a, v.al, v.be, cible), { suite: 'Je recommence' }); j.choses.splice(n).forEach(g => g());
    }
  };
}
/** Prise en main : la trajectoire suit la molette en direct. */
const essaiSommet = async j => {
  const f = v => canonique(-.5, v.al, v.be ?? 18), cb = j.courbe(f({ al: 0 }), -6, 6, j.C.or, { a: .5, tirets: .7 }), live = v => { const g = f(v), r = racines(g); cb.poser(g, ...r); }; let v = { al: 0 };
  j.ordre('La courbe montre où ira la fusée. Tourne la molette : amène-la dans l\u2019anneau, puis tire.');
  for (const x of [5, -7]) { const n0 = j.choses.length; j.cible(x, 18); for (;;) { v = await j.regler({ lignes: [{ pieces: ['f(x)=-0{,}5', mAlpha(v.al), '{}^2+18'] }], change: live, note: x < 0 ? 'Maintenant, de l\u2019autre côté.' : '' }); await j.tirSommet(f(v), { c: j.C.or, trace: false }); if (v.al === x) break; await j.att(.4); } j.son.fx('juste'); await j.att(1); j.choses.splice(n0).forEach(g => g()); }
  for (;;) { const r = await j.dire('salome', 'parle', 'Tu as vu ce qui s\u2019écrit dans le carré ? Laquelle éclate au-dessus de $x=3$ ?', { options: ['$-0{,}5(x-3)^2+18$', '$-0{,}5(x+3)^2+18$'] }); const al = r ? -3 : 3; await j.tirSommet(canonique(-.5, al, 18), { c: j.C.turquoise }); await j.att(.7); if (!r) break; j.faute(); await j.dire('salome', 'pense', 'Elle a éclaté en $-3$. Le carré $(x+3)^2$ vaut $0$ quand $x=-3$. Et avec $-0{,}5$ devant, tout ce qui n\u2019est pas $0$ fait descendre la fusée.'); }
  await j.dire('salome', 'joie', 'Voilà le secret du métier : la fusée culmine là où le carré vaut $0$.');
};
const essaiHauteur = async j => {
  const f = v => canonique(-.5, v.al, v.be), cb = j.courbe(f({ al: 0, be: 18 }), -6, 6, j.C.or, { a: .5, tirets: .7 }); j.cible(-4, 27); j.ordre('Une deuxième molette. Trouve ce qu\u2019elle règle, et vise l\u2019anneau.'); let v = { al: 0, be: 18 };
  for (;;) { v = await j.regler({ lignes: [{ pieces: ['f(x)=-0{,}5', mAlpha(v.al), '{}^2', mBeta(v.be)] }], change: w => { const g = f(w); cb.poser(g, ...racines(g)); } }); await j.tirSommet(f(v), { c: j.C.bleu, c2: j.C.blanc, trace: false }); if (v.al === -4 && v.be === 27) break; await j.att(.5); }
  await j.reussi(); await j.dire('salome', 'ferme', 'Bien. À partir de maintenant, plus de courbe pour t\u2019aider : le public ne doit rien voir avant le tir. Tu lis le ciel, tu règles, tu tires.');
};
const M1 = {
  titre: 'Le sommet', phrase: 'Faire éclater la fusée au bon endroit', intro: [['salome', 'parle', 'Une fusée éclate toujours au **sommet** de sa trajectoire. Cette trajectoire est une courbe, et sur mon pupitre, chaque courbe a sa formule.']],
  manches: [essaiSommet, essaiHauteur,
    manSommet({ cons: 'Éclate dans l\u2019anneau, à la bonne hauteur, au-dessus du bateau de Maud.', a: -.4, cible: [8, 24], c: 'rouge', c2: 'or', monter: j => bateau(j, 8, 6), indice: 'Lis d\u2019abord le nombre sous le bateau. Quel facteur vaut $0$ pour ce nombre-là ?' }),
    manSommet({ cons: 'Encore un anneau. Lis bien les bouées.', a: -.5, cible: [-6, 15], v0: [0, 20], c: 'vert', c2: 'blanc', indice: 'Remplace $x$ par la position visée : le contenu du carré doit donner $0$.' }),
    manSommet({ cons: 'Éclate juste au-dessus du voilier, <b>5 m plus haut</b> que la pointe de son mât.', a: -.5, cible: [-9, 19], cache: 1, c: 'violet', c2: 'rose', monter: j => { bateau(j, -9, 14.9, 'navire2', 14); j.ecrit('14 m', -13.4, 14, 1.9); j.trait(-9.6, 14, 4, .06); }, indice: 'La pointe du mât est à 14 m de haut. Et la gauche du zéro, ce sont les nombres négatifs.' }),
    manSommet({ cons: 'Une fusée est prête : $-0{,}5(x-7)^2+22$. Tire sa <b>jumelle</b>, à la même distance de la balise, de l\u2019autre côté, même hauteur.', a: -.5, cible: [-11, 22], cache: 1, c: 'rose', c2: 'blanc', monter: j => { j.sprite({ nom: 'balise', x: -2, y: 0, e: .8 }); j.lueur(-2, 4.6, [.5, 2, .8], 2.6); j.ecrit('balise', -2, 6.6, 1.6); }, avec: j => { j.tirSommet(canonique(-.5, 7, 22), { c: j.C.rose, c2: j.C.blanc, radeau: false, trace: false }).catch(() => {}); }, indice: 'Où culmine la fusée déjà prête ? Compte les mètres de là jusqu\u2019à la balise, puis fais les mêmes de l\u2019autre côté.' }),
    manSommet({ cons: 'Deux fusées sont prêtes : $-0{,}5(x+10)^2+20$ et $-0{,}5(x-2)^2+20$. Place la troisième <b>exactement au milieu, 8 m plus haut</b>.', a: -.5, cible: [-4, 28], cache: 1, c: 'or', c2: 'rouge', avec: j => { for (const x of [-10, 2]) j.tirSommet(canonique(-.5, x, 20), { c: j.C.rouge, c2: j.C.or, radeau: false, trace: false }).catch(() => {}); }, indice: 'Trouve d\u2019abord où culminent les deux autres. L\u2019une est à gauche du zéro.' })],
  fin: [['maud', 'joie', 'Tout le quai a levé la tête en même temps. Joli !']],
};

/* ---------- Décor des manches ---------- */
/** Un bateau centré en x ; larg : largeur en mètres (ou haut : hauteur du mât). */
export function bateau(j, x, larg = 7, nom = 'navire1', haut = 0) { const d = nom === 'navire1' ? [24.67, -10.63, 22.9] : [34.85, -14.14, 30.4], e = haut ? haut / d[2] : larg / d[0]; const o = j.sprite({ nom, x: x - (d[1] + d[0] / 2) * e, y: 0, z: -.5, e, teinte: [3.6, 3.1, 2.6], roulis: .35 }); const w = d[0] * e; j.lueur(x + w * .3, 1.6, [2, 1, .35], 2); j.lueur(x - w * .28, 1.5, [2, 1, .35], 1.6); return o; }
export function lanterne(j, x, vive = 1, nom = '') { j.sprite({ nom: 'caisse', x, y: -.15, z: -.35, e: 1.7, teinte: [1.5, 1.3, 1.1] }); j.sprite({ nom: 'lanterne', x, y: .6, z: -.3, e: 5.4, teinte: [1.6, 1.4, 1.2] }); const l = j.lueur(x, 1.75, vive ? [3, 1.5, .4] : [.5, .6, .8], vive ? 5 : 2, -.2); if (nom) j.ecrit(nom, x, 5, 1.7); return l; }

/* ---------- 2. D'un quai à l'autre ---------- */
function pourquoiRacines(v, dep, arr) {
  const [r, s] = [v.r, v.s];
  if ([r, s].includes(-dep) && dep && !([r, s].includes(dep))) return `Ta fusée est partie de $${nb(-dep)}$. Le facteur $(${xMoins(-dep)})$ vaut $0$ quand $x=${nb(-dep)}$, pas quand $x=${nb(dep)}$.`;
  if (![r, s].includes(dep)) return `La fusée est au ras de l\u2019eau quand un des facteurs vaut $0$ : ici, en $${nb(r)}$ et en $${nb(s)}$. Aucun des deux ne la fait partir de la lanterne, en $${nb(dep)}$.`;
  const o = r === dep ? s : r; if (arr !== null && o === -arr && arr) return `Le départ est bon. Mais $(${xMoins(o)})$ vaut $0$ quand $x=${nb(o)}$ : elle est retombée du mauvais côté. Demande-toi toujours quel nombre annule la parenthèse.`;
  if (o === dep) return `Tes deux facteurs s\u2019annulent au même endroit, en $${nb(dep)}$ : la courbe touche l\u2019eau une seule fois, la fusée ne décolle pas.`;
  return `Le départ est bon. L\u2019autre facteur s\u2019annule en $x=${nb(o)}$ : c\u2019est là qu\u2019elle est retombée.`;
}
async function bond(j, { cons, a, dep, arr = null, juge, pourquoi, indice, c = 'or', v, garder }) {
  if (cons) j.ordre(cons); v = v || { r: 0, s: 5 };
  for (;;) {
    v = await j.regler({ lignes: [{ pieces: [`f(x)=${coef(a)}`, mFac(v.r, 'r'), mFac(v.s, 's')] }], indice }); const f = factorisee(a, v.r, v.s), bonDep = v.r === dep || v.s === dep, o = v.r === dep ? v.s : v.r, ok = bonDep && o !== dep && (arr !== null ? o === arr : juge(o));
    if (v.r === v.s) { await j.radeau(v.r); await j.rate(); } else { const x0 = bonDep ? dep : Math.abs(v.r - dep) < Math.abs(v.s - dep) ? v.r : v.s, x1 = x0 === v.r ? v.s : v.r; await j.tirComete(f, x0, x1, { c: j.C[c], duree: 1.9 }); if (ok) j.m.feux.gerbe(x1, 1, j.C[c], 60); else (pourquoi?.(o, bonDep) ? j.m.feux.eclater('ratee', x1, 2) : j.m.feux.eau(x1)); }
    if (ok) { if (garder) { j.trace.alpha = .3; j.choses.push((t => () => t.oter())(j.trace)); j.trace = null; } return o; }
    j.faute(); j.son.fx('faux', { v: .6 }); const n = j.choses.length; if (v.r !== v.s) for (const x of [v.r, v.s]) { j.trait(x, .5, .09, 3, [1.7, .5, .35], .9); j.ecrit(nt(x), x, 3, 1.9, [1.7, .6, .4]); } await j.att(.7); const p = bonDep && pourquoi?.(o, bonDep); await j.dire(p ? 'maud' : 'salome', p ? 'inquiet' : 'pense', p || pourquoiRacines(v, dep, arr), { suite: 'Je recommence' }); j.choses.splice(n).forEach(g => g());
  }
}
const essaiRacines = async j => {
  j.ordre('Cette fois, la flamme reste allumée jusqu\u2019à l\u2019eau. Amène-la d\u2019une lanterne à l\u2019autre.'); lanterne(j, 3, 1, 'départ'); lanterne(j, 11, 0, 'arrivée'); const F = v => factorisee(-1, v.r, v.s), cb = j.courbe(F({ r: 0, s: 6 }), 0, 6, j.C.or, { a: .5, tirets: .7 }), L = [j.lueur(0, .3, [3, .8, .5], 4), j.lueur(6, .3, [3, .8, .5], 4)]; let v = { r: 0, s: 6 };
  const live = w => { const g = F(w); cb.poser(g, Math.min(w.r, w.s), Math.max(w.r, w.s)); L[0].x = w.r; L[1].x = w.s; j.m.lueurs.sale = true; };
  for (;;) { v = await j.regler({ lignes: [{ pieces: ['f(x)=-', mFac(v.r, 'r', suite(-8, 14)), mFac(v.s, 's', suite(-8, 14))] }], change: live, pret: w => w.r !== w.s }); const x0 = Math.min(v.r, v.s), x1 = Math.max(v.r, v.s); await j.tirComete(F(v), x0, x1, { c: j.C.or }); if (x0 === 3 && x1 === 11) break; j.m.feux.eau(x1); await j.att(.5); }
  j.m.feux.gerbe(11, 1, j.C.or, 60); await j.reussi();
  for (;;) { const r = await j.dire('salome', 'parle', 'Un produit vaut $0$ dès qu\u2019un de ses facteurs vaut $0$. Alors, où est-ce que $-(x-4)(x+7)$ touche l\u2019eau ?', { options: ['en $4$ et en $7$', 'en $-4$ et en $7$', 'en $4$ et en $-7$'] }); if (r === 2) break; j.faute(); await j.dire('salome', 'pense', r ? '$x-4$ vaut $0$ quand $x=4$. Et $x+7$, il faut que $x$ vaille combien pour obtenir $0$ ?' : 'D\u2019accord pour $4$. Mais essaie $x=7$ dans $x+7$ : tu trouves $14$, pas $0$.'); }
  await j.tirComete(factorisee(-.5, 4, -7), -7, 4, { c: j.C.turquoise }); await j.att(.5);
};
const BATEAUX = [[-19, -13], [-9, -3], [2, 8]], libre = o => o < 0 && o > -20 && !BATEAUX.some(([p, q]) => o >= p && o <= q);
const M2 = {
  titre: 'D\u2019un quai à l\u2019autre', phrase: 'Retomber dans l\u2019eau, pas sur un bateau', intro: [['maud', 'ferme', 'Ce soir, mes bateaux sont serrés comme des sardines. Tes étincelles retombent dans l\u2019eau, et **seulement** dans l\u2019eau. Compris ?']],
  manches: [essaiRacines,
    async j => { lanterne(j, -8, 1); lanterne(j, 4, 0); bateau(j, -2, 7); await bond(j, { cons: 'Pars de la lanterne allumée. Allume l\u2019autre, sans toucher le bateau.', a: -.5, dep: -8, arr: 4, c: 'rouge', indice: 'Il te faut un facteur qui s\u2019annule au départ, et un autre qui s\u2019annule à l\u2019arrivée.' }); await j.reussi(); },
    async j => { lanterne(j, 0, 1); lanterne(j, -14, 0); bateau(j, -7, 8); await bond(j, { cons: 'Le départ est sur la bouée zéro. Quel facteur s\u2019annule en $0$ ?', a: -.4, dep: 0, arr: -14, v: { r: 3, s: 5 }, c: 'vert', indice: 'Cherche l\u2019expression la plus simple qui vaut $0$ quand $x=0$. Pas besoin de parenthèse.' }); await j.reussi(); },
    async j => { lanterne(j, 11, 1); for (const [p, q] of BATEAUX) { bateau(j, (p + q) / 2, q - p); j.trait((p + q) / 2, .3, q - p, .3, [2.4, .5, .35], .75); } await bond(j, { cons: 'Pars de la lanterne et retombe <b>à gauche du zéro</b>, dans l\u2019eau libre, entre deux bateaux.', a: -.2, dep: 11, juge: libre, c: 'violet', pourquoi: o => libre(o) ? '' : BATEAUX.some(([p, q]) => o >= p && o <= q) ? `Sur le pont d\u2019un bateau ! Ton deuxième facteur s\u2019annule en $x=${nb(o)}$, et en $${nb(o)}$, il y a du monde.` : `Tu es retombée en $x=${nb(o)}$. Le public est par là : reste à gauche du zéro.`, indice: 'Repère un endroit d\u2019eau libre, lis son nombre, puis écris le facteur qui s\u2019annule pour ce nombre. Plusieurs réponses marchent.' }); await j.reussi(); },
    async j => { lanterne(j, -15, 1); await bond(j, { cons: 'Pars de la lanterne et retombe <b>18 m plus loin</b>, vers la droite.', a: -.4, dep: -15, arr: 3, c: 'turquoise', indice: 'Trouve le point de chute sur la ligne de bouées avant d\u2019écrire quoi que ce soit.' }); await j.reussi(); },
    async j => { const P = [-17, -9, 1, 15], A = [-1, -.8, -.5], K = ['or', 'rose', 'bleu'], L = P.map((x, i) => lanterne(j, x, !i)); j.ordre('La flamme traverse tout le port, de lanterne en lanterne. Trois bonds, sans traîner !');
      for (let i = 0; i < 3; i++) { await bond(j, { a: A[i], dep: P[i], arr: P[i + 1], c: K[i], garder: 1, v: { r: 0, s: i * 4 }, indice: 'Deux lanternes, deux facteurs : un pour chacune.' }); Object.assign(L[i + 1], { c: [3, 1.5, .4], t: 5 }); j.m.lueurs.sale = true; j.son.fx('juste', { v: .7 }); await j.att(.4); }
      for (let i = 0; i < 3; i++) { j.m.feux.voler(factorisee(A[i], P[i], P[i + 1]), P[i], P[i + 1], { c: j.C[K[i]], duree: 1.1 }); await j.att(1.1); } P.forEach((x, i) => j.m.feux.gerbe(x, 1.5, j.C[K[i % 3]], 60, 14)); await j.reussi(); }],
  fin: [['maud', 'calme', 'Pas une voile brûlée. Tu peux rester.']],
};

/* ---------- 3. Le pont ---------- */
const TABLIER = 6;
function pont(j, cable = true) {
  for (const x of [-20, 20]) j.sprite({ nom: 'pile', x, y: 0, z: -1.6, e: 1, roulis: 0, teinte: [.8, .78, .76] }, j.choses); for (let i = 0; i < 6; i++) j.sprite({ nom: 'tablier', x: -36 + 12 * i, y: TABLIER, z: -1.5, roulis: 0, teinte: [.8, .76, .72] });
  const f = { a: .05, b: 0, c: 10 }; if (cable) { j.courbe(f, -20, 20, [.62, .56, .5], { a: .9, e: .11 }); for (let x = -18; x <= 18; x += 2) { const h = val(f, x); if (h > TABLIER + 1.6) j.trait(x, (h + TABLIER + 1.5) / 2, .05, h - TABLIER - 1.5, [.6, .56, .52], .5); } } for (let x = -18; x <= 18; x += 4) j.lueur(x, TABLIER + 2.6, [1.4, .8, .3], 1.5, -1.4);
}
/** Le passage : deux feux rouges, il faut passer entre les deux. */
function porte(j, x, y, h = 2, coul = [2.8, .5, .35]) { for (const s of [-1, 1]) { j.lueur(x, y + s * h, coul, 3.2, 0); j.trait(x, y + s * h, 2.6, .12, coul, .8); } j.trait(x, y, .05, 2 * h, coul, .35); j.ecrit(`${nt(y)} m`, x + (x < 0 && x > -14 ? -4.2 : 4.2), y, 1.8, [1.6, .9, .6]); }
const L3 = [-1, -.8, -.5, -.4, -.25, -.2, -.1, -.05];
function pourquoiA(a, al, be, x, y, h) {
  const d = Math.abs(x - al), t = a * d * d, bon = (y - be) / (d * d); const dist = al === 0 ? `En $x=${nb(x)}$, $x^2$ vaut $${nb(d * d)}$.` : `En $x=${nb(x)}$, on est à $${nb(d)}$ m du sommet, et le carré vaut $${nb(d * d)}$.`;
  if (Math.abs(a * d - (y - be)) < 1.2) return `${dist} C\u2019est le <b>carré</b> qui est multiplié par $${nb(a)}$, pas la distance : la fusée descend de $${nb(-t)}$ m.`;
  return `${dist} Avec $${nb(a)}$, la fusée est descendue de $${nb(-t)}$ m : ${a < bon ? 'trop serrée, elle plonge trop vite' : 'trop ouverte, elle passe trop haut'}. De combien devait-elle descendre ?`;
}
function manPont({ cons, al, be, x, y, h = 2, indice, c, v0 = -1 }) {
  return async j => { pont(j); porte(j, x, y, h); j.m.enseignes.sale = true; j.ordre(cons); let v = { a: v0 };
    for (;;) { v = await j.regler({ lignes: [{ pieces: ['f(x)=', mA(v.a, 'a', L3), `${al ? `(${xMoins(al)})^2` : 'x^2'}${plus(be)}`] }], indice }); const f = canonique(v.a, al, be), [r, s] = racines(f), g = val(f, x), ok = Math.abs(g - y) <= h + .01, x0 = Math.max(-25, x > al ? r : s > 25 ? 25 : s), fin = x > al ? Math.min(s, 26) : r;
      if (ok) { await j.tirComete(f, x > al ? x0 : Math.min(25, s), fin, { c: j.C[c], duree: 2.3 }); j.m.feux.eau(fin); j.m.feux.eclater('saule', al, be, j.C[c]); j.son.eclat(al, be); await j.reussi(); return; }
      const d = x > al ? x0 : Math.min(25, s); let arret = x; if (g < 0) arret = x > al ? s : r; await j.tirComete(f, d, arret, { c: j.C[c], duree: 1.9 }); j.m.feux.eclater('ratee', arret, Math.max(0, val(f, arret))); j.son.fx('eclat3', { v: .5 }); j.faute(); const n = j.choses.length; if (g > 0) j.ecrit(`${nt(g)} m`, x + (x > 12 ? -4.2 : x < al ? 4.2 : -4.2), g, 1.9, [1.7, .6, .4]); await j.att(.8); await j.dire('salome', 'pense', pourquoiA(v.a, al, be, x, y, h), { suite: 'Je recommence' }); j.choses.splice(n).forEach(q => q()); } };
}
const essaiA = async j => {
  j.ordre('Le sommet ne bouge plus. Tourne la molette : que change ce nombre ? Passe entre les deux feux rouges.'); pont(j); porte(j, 10, 20, 2); const F = v => canonique(v.a, 0, 30), cb = j.courbe(F({ a: -1 }), -6, 6, j.C.or, { a: .5, tirets: .7 }); let v = { a: -1 };
  for (;;) { v = await j.regler({ lignes: [{ pieces: ['f(x)=', mA(v.a, 'a', L3), 'x^2+30'] }], change: w => { const g = F(w), r = racines(g); cb.poser(g, ...r); } }); const g = F(v), r = racines(g); await j.tirComete(g, Math.max(-25, r[0]), Math.min(26, r[1]), { c: j.C.or }); if (v.a === -.1) break; await j.att(.4); }
  await j.reussi();
  for (;;) { const r = await j.dire('salome', 'parle', 'Avec $-0{,}1x^2+30$, elle passait à $20$ m de haut en $x=10$. Pourquoi ?', { options: ['$0{,}1\\times 10=1$', '$0{,}1\\times 10^2=10$'] }); if (r) break; j.faute(); await j.dire('salome', 'pense', 'Elle serait à $29$ m, alors. Regarde la formule : avant de multiplier, il y a un carré à faire.'); }
};
const M3 = {
  titre: 'Le pont', phrase: 'Passer entre les câbles sans rien toucher', intro: [['elio', 'parle', 'Elio, à la régie. Le public du pont veut des fusées qui passent **sous son nez**, entre les câbles. Moi, je filme. Toi, tu ne casses rien.']],
  manches: [essaiA,
    manPont({ cons: 'Sommet réglé à 30 m, au-dessus de la bouée zéro. Passe entre les deux feux rouges.', al: 0, be: 30, x: 8, y: 14, c: 'rouge', indice: 'De combien de mètres la fusée doit-elle descendre entre le sommet et le passage ? Compare avec le carré de la distance.' }),
    manPont({ cons: 'Le sommet est en $x=4$. Le passage est de l\u2019autre côté, en $x=-1$.', al: 4, be: 25, x: -1, y: 15, c: 'bleu', indice: 'Combien de mètres, à l\u2019horizontale, entre le sommet et le passage ? C\u2019est ce nombre qu\u2019on met au carré.' }),
    manPont({ cons: 'Sommet à 34 m. Passe au centre du passage, à 3 m près.', al: -4, be: 34, x: 6, y: 14, h: 3, c: 'vert', indice: 'Le carré vaut $100$ au passage. Multiplié par quoi donne-t-il la descente voulue ?' }),
    async j => { pont(j, false); j.zone = [-25, 27, -4, 41.8]; j.ordre('Une cascade de feu, à la place du câble : accrochée <b>en haut des deux piles</b>, à 30 m, et au plus bas à 10 m au milieu.'); for (const s of [-20, 20]) j.lueur(s, 30, [2.8, .5, .35], 3.4, 0); j.lueur(0, 10, [2.8, .5, .35], 3.4, 0); let v = { a: -.2 };
      for (;;) { v = await j.regler({ lignes: [{ pieces: ['f(x)=', mA(v.a, 'a', [-.5, -.2, -.1, -.05, .05, .1, .2, .5]), 'x^2+10'] }], feu: 'Feu', indice: 'La courbe monte-t-elle ou descend-elle quand on s\u2019éloigne du milieu ? Puis regarde ce qui se passe en $x=20$.' }); const f = canonique(v.a, 0, 10), lim = v.a > 0 ? Math.min(20, Math.sqrt(34 / v.a)) : Math.min(20, Math.sqrt(-10 / v.a)); j.tracer(f, -lim, lim, j.C.or, { a: .6, e: .16 }); j.son.fx('crepite', { v: 1 }); j.m.feux.cascade(f, 0, lim, j.C.or, 100, 3); j.m.feux.cascade(f, 0, -lim, j.C.or, 100, 3); j.m.eclairer(0, 14, j.C.or, 2.4, 3); await j.att(2.6); if (v.a === .05) { await j.reussi(); break; }
        j.faute(); await j.dire('salome', 'pense', v.a < 0 ? 'Le nombre devant $x^2$ est négatif : la courbe s\u2019ouvre vers le bas, comme une fusée. Une cascade suspendue, elle, remonte des deux côtés.' : `En $x=20$, le carré vaut déjà $400$. Avec $${nb(v.a)}$, la cascade monte de $${nb(v.a * 400)}$ m : bien plus haut que les piles.`, { suite: 'Je recommence' }); } j.zone = null; },
    async j => { pont(j); const P = [[4, 28, 'or', 'Or'], [10, 11, 'rose', 'Rose'], [-20, 16, 'turquoise', 'Bleue']]; P.forEach(([x, y, c]) => porte(j, x, y, 1.6, j.C[c])); j.ordre('Trois fusées, un seul sommet à 36 m : $f(x)=a\\,x^2+36$. Chacune passe entre les feux <b>de sa couleur</b>.'); let v = { a0: -1, a1: -1, a2: -1 };
      const css = { or: '#ffc95e', rose: '#ff7fb6', turquoise: '#5cf0f0' }; for (;;) { v = await j.regler({ lignes: [{ pieces: P.flatMap(([, , c], i) => [`\\textcolor{${css[c]}}{\\bullet}`, mA(v['a' + i], 'a' + i, L3)]) }], note: 'Le nombre $a$ de chaque fusée', indice: 'Une fusée à la fois : de combien descend-elle, et quel est le carré de la distance ?' }); const R = P.map(([x, y, c], i) => { const f = canonique(v['a' + i], 0, 36), g = val(f, x); return { f, x, y, c, g, a: v['a' + i], ok: Math.abs(g - y) <= 1.61 }; }); await j.radeau(0);
        await Promise.all(R.map(r => { const s = Math.min(26, racines(r.f)[1]) * Math.sign(r.x), but = r.ok ? s : r.g < 0 ? s : r.x; j.courbe(r.f, 0, but, j.C[r.c], { a: .3, e: .1 }); return j.suivre(j.m.feux.voler(r.f, 0, but, { c: j.C[r.c], duree: 1.9 })).then(() => r.ok ? j.m.feux.eau(s) : j.m.feux.eclater('ratee', but, Math.max(0, val(r.f, but)))); })); const f0 = R.find(r => !r.ok); if (!f0) { j.m.feux.eclater('pivoine', 0, 36, j.C.or, j.C.rose, 1.1); j.son.eclat(0, 36); await j.reussi(); return; }
        j.faute(); j.son.fx('faux', { v: .6 }); await j.att(.6); await j.dire('salome', 'pense', `${f0.c === 'or' ? 'La dorée' : f0.c === 'rose' ? 'La rose' : 'La bleue'} a touché. ` + pourquoiA(f0.a, 0, 36, f0.x, f0.y, 1.6), { suite: 'Je recommence' }); j.choses.splice(-3).forEach(q => q()); } }],
  fin: [['elio', 'joie', 'Trois passages au centimètre, et pas une lampe cassée. J\u2019ai tout filmé.']],
};

/* ---------- 4. La bonne écriture ---------- */
const NOMS = ['développée', 'factorisée', 'canonique'];
const DIT = [f => `La forme développée donne tout de suite la hauteur en $x=0$ : il ne reste que $${nb(f.c)}$. Elle ne dit rien d\u2019immédiat sur le reste.`, () => 'La forme factorisée montre où un facteur s\u2019annule, donc où la fusée touche l\u2019eau. Pour le reste, il faudrait calculer.', () => 'La forme canonique montre le sommet : sa position et sa hauteur. Pour le reste, il faudrait résoudre ou calculer.'];
const OBJ = { filet: { bonne: 1, axe: 'x', nom: 'la chute' }, camera: { bonne: 2, axe: 'y', nom: 'la hauteur maximale' }, guirlande: { bonne: 0, axe: 'y', nom: 'la hauteur en $x=0$' }, projecteur: { bonne: 2, axe: 'x', nom: 'la position du sommet' } };
function poserObjet(j, quoi, v0) {
  const o = OBJ[quoi]; if (o.axe === 'x') j.avecPinces(); let maj;
  if (quoi === 'filet') { const b = j.sprite({ nom: 'caisse', x: v0, y: -.2, e: 3.4, teinte: [1.6, 1.5, 1.4], roulis: .5 }), l = j.lueur(v0, 1.4, [.5, 2.2, 1.2], 4, 0); maj = v => { b.x = v; l.x = v; }; }
  if (quoi === 'camera') { const c = j.sprite({ nom: 'camera', x: -20, y: v0 - 1.4, z: -.2, e: 24, roulis: 0, teinte: [2.2, 2.1, 2] }), t = j.trait(0, v0, 40, .07, [2.4, .5, .4], .5), l = j.lueur(-19, v0, [2.8, .3, .2], 2, 0); maj = v => { c.y = v - 1.4; t.y = v; l.y = v; j.m.enseignes.sale = true; }; }
  if (quoi === 'guirlande') { const G = []; for (let i = 0; i < 9; i++) G.push(j.lueur(-4 + i, v0 - .8 * Math.sin(i / 8 * Math.PI) + .4, [[2.4, .7, .4], [2.2, 1.7, .5], [.6, 1.7, 2.4]][i % 3], 1.7, 0)); maj = v => G.forEach((g, i) => { g.y = v - .8 * Math.sin(i / 8 * Math.PI) + .4; }); }
  if (quoi === 'projecteur') { const l = j.lueur(v0, .8, [2.2, 2.2, 2.8], 5, 0), t = j.trait(v0, 20, .9, 39, [.7, .8, 1.2], .16), t2 = j.trait(v0, 20, .12, 39, [1.1, 1.2, 1.6], .5); maj = v => { l.x = t.x = t2.x = v; j.m.enseignes.sale = true; }; }
  const pg = j.poignee({ axe: o.axe, v: v0, fixe: o.axe === 'x' ? -3.2 : quoi === 'camera' ? -16.5 : 6.5, min: o.axe === 'x' ? -19 : 1, max: o.axe === 'x' ? 19 : 39, etiquette: v => o.axe === 'x' ? `$x=${nb(v)}$` : `${m(v)} m`, change: v => { maj(v); j.m.port.sale = j.m.lueurs.sale = true; } }); return pg;
}
function manEcriture({ a, r, s, quoi, cons, c, choix = true, indicePlace, ordreF = [0, 1, 2] }) {
  return async j => {
    const f = factorisee(a, r, s), [al, be] = sommet(f), E = [texDev(f), texFac(a, r, s), texCan(a, al, be)], o = OBJ[quoi], juste = quoi === 'filet' ? [r, s] : quoi === 'camera' ? [be] : quoi === 'guirlande' ? [f.c] : [al]; j.ordre(cons); if (quoi === 'guirlande') { j.trait(0, 20, .12, 40, [1.2, .85, .5], .5); }
    for (;;) { const k = ordreF[await j.choisir({ note: 'La même fusée, écrite de trois façons. Laquelle te répond sans calcul ?', options: ordreF.map(i => `<span>$${E[i]}$<small>forme ${NOMS[i]}</small></span>`), indice: 'De quoi as-tu besoin : le sommet, les points où elle touche l\u2019eau, ou la hauteur en $x=0$ ?' })]; if (k === o.bonne) break; j.faute(); j.son.fx('faux', { v: .6 }); await j.dire('salome', 'pense', DIT[k](f) + ` Toi, tu cherches ${o.nom}.`, { suite: 'Je choisis encore' }); }
    j.son.fx('juste', { v: .6 }); const p = poserObjet(j, quoi, o.axe === 'x' ? 0 : 10);
    for (;;) { await j.regler({ lignes: [{ pieces: [`f(x)=${E[o.bonne]}`] }], note: { filet: 'Fais glisser la nacelle sous le point de chute.', camera: 'Règle la hauteur de la caméra.', guirlande: 'Règle la hauteur de la guirlande.', projecteur: 'Place le projecteur sous l\u2019éclat.' }[quoi], indice: indicePlace }); const v = p.v, ok = juste.includes(v); let d = r < s ? r : s, e = r < s ? s : r; if (quoi === 'filet' && Math.abs(v - d) < Math.abs(v - e)) [d, e] = [e, d];
      if (quoi === 'camera' || quoi === 'projecteur') await j.tirSommet(f, { type: 'anneau', c: j.C[c], c2: j.C.blanc, x0: d }); else await j.tirComete(f, d, e, { c: j.C[c], duree: 2, suivi: (x, y) => { if (quoi === 'guirlande' && !j.passe && Math.abs(x) < .8) { j.passe = 1; j.m.feux.gerbe(0, y, j.C[c], 70, 12); } } }); j.passe = 0; if (quoi === 'filet') ok ? j.m.feux.gerbe(e, 1.5, j.C[c], 70, 12) : j.m.feux.eau(e);
      if (ok) { await j.reussi(); return; } j.faute(); j.son.fx('faux', { v: .6 }); await j.att(.5); const sg = v !== 0 && juste.includes(-v);
      await j.dire('salome', 'pense', quoi === 'filet' ? (sg ? `Attention au signe : dans $${E[1]}$, cherche la valeur de $x$ qui rend un facteur nul. En $${nb(v)}$, aucun ne l\u2019est.` : `En $x=${nb(v)}$, aucun facteur ne vaut $0$ : la fusée n\u2019y touche pas l\u2019eau.`) : quoi === 'projecteur' ? (sg ? `$${al < 0 ? `x+${nb(-al)}` : `x-${nb(al)}`}$ ne vaut pas $0$ en $${nb(v)}$. Le sommet est là où le carré s\u2019annule.` : `Le carré doit valoir $0$ sous le sommet. En $${nb(v)}$, ce n\u2019est pas le cas.`) : quoi === 'camera' ? `Tu as mis la caméra à ${m(v)} m. Au sommet, le carré vaut $0$ : que reste-t-il de la formule ?` : `Remplace $x$ par $0$ dans la formule : les deux premiers termes disparaissent. La guirlande était à ${m(v)} m.`, { suite: 'Je recommence' }); } };
}
const M4 = {
  titre: 'La bonne écriture', phrase: 'Trois formules, une seule fusée', premiere: 1, intro: [['elio', 'pense', 'J\u2019ai trois fiches pour la même fusée. Trois formules différentes, et pourtant la même courbe ! Je n\u2019ai le temps d\u2019en lire qu\u2019une : **la plus pratique**.']],
  manches: [
    manEcriture({ a: -.5, r: 8, s: -4, quoi: 'filet', c: 'or', cons: 'La nacelle doit récupérer la fusée <b>là où elle retombe</b>.', indicePlace: 'La hauteur vaut $0$ quand un des facteurs vaut $0$.' }),
    manEcriture({ a: -.25, r: 4, s: -16, quoi: 'camera', c: 'bleu', ordreF: [1, 2, 0], cons: 'Elio règle sa caméra à la <b>hauteur maximale</b> de la fusée.', indicePlace: 'Un carré multiplié par un nombre négatif ne peut que faire baisser la hauteur. Quand ne la baisse-t-il pas ?' }),
    manEcriture({ a: -.5, r: 4, s: -10, quoi: 'guirlande', c: 'vert', ordreF: [2, 0, 1], cons: 'La fusée doit allumer la guirlande <b>en passant au-dessus de la bouée zéro</b>.', indicePlace: 'Au-dessus de la bouée zéro, $x$ vaut $0$.' }),
    manEcriture({ a: -1, r: 1, s: 9, quoi: 'projecteur', c: 'violet', ordreF: [1, 0, 2], cons: 'Le projecteur doit éclairer <b>juste sous l\u2019éclat</b>.', indicePlace: 'L\u2019éclat a lieu au sommet. Quelle valeur de $x$ annule le carré ?' }),
    async j => { const f = { a: -.5, r: 6, s: -10 }; await manEcriture({ ...f, quoi: 'camera', c: 'rose', ordreF: [0, 2, 1], cons: 'Une fusée, trois réglages. D\u2019abord la caméra : à quelle <b>hauteur maximale</b> ?', indicePlace: 'Au sommet, le carré vaut $0$.' })(j); j.menage(); await manEcriture({ ...f, quoi: 'guirlande', c: 'rose', ordreF: [2, 1, 0], cons: 'La même fusée. La guirlande est <b>au-dessus de la bouée zéro</b> : à quelle hauteur ?', indicePlace: 'Remplace $x$ par $0$.' })(j); j.menage(); await manEcriture({ ...f, quoi: 'filet', c: 'rose', ordreF: [1, 0, 2], cons: 'La même fusée, encore. La nacelle attend <b>au point de chute</b>.', indicePlace: 'Un produit est nul quand un de ses facteurs est nul.' })(j); }],
  fin: [['elio', 'joie', 'Sommet, chute, départ : chaque question a sa formule. Je garde les trois fiches.']],
};

/* ---------- 5. La sécurité ---------- */
const haut = v => v < 0 ? 'sous l\u2019eau' : `à $${nb(v)}$ m`;
function manMeche({ f, k, dehors = 0, cons, ecrit, c = 'or', indice, v0 = [-16, 16], intro }) {
  const [A, B] = racines(f, k), [R, S] = racines(f);
  return async j => {
    if (intro) await j.dire(...intro); j.avecPinces(); j.ordre(cons); if (k) { j.trait(0, k, 41, .12, [2.6, .5, .35], .75); j.ecrit(`${nt(k)} m`, 22.6 - 3.4, k + 1.6, 1.8, [2.2, .7, .5]); } const L = [Math.min(v0[0], A - 2), v0[1]], gl = [j.trait(0, .25, 1, .34, [3, 1.5, .4], .9), j.trait(0, .25, 1, .34, [3, 1.5, .4], .9)];
    let pa, pb; const maj = () => { if (!pb) return; const p = Math.min(pa.v, pb.v), q = Math.max(pa.v, pb.v), z = (o, u, w) => { o.x = (u + w) / 2; o.l = Math.max(.01, w - u); }; if (dehors) { z(gl[0], -20, p); z(gl[1], q, 20); } else { z(gl[0], p, q); z(gl[1], 0, 0); } j.m.enseignes.sale = true; };
    pa = j.poignee({ axe: 'x', v: L[0], fixe: -3.2, min: -19, max: 19, etiquette: v => `$${nb(v)}$`, change: maj }); pb = j.poignee({ axe: 'x', v: L[1], fixe: -3.2, min: -19, max: 19, etiquette: v => `$${nb(v)}$`, change: maj }); maj(); await 0;
    for (;;) {
      await j.regler({ lignes: [{ pieces: [`f(x)=${ecrit}`] }], note: dehors ? 'La mèche brûle <b>à l\u2019extérieur</b> des deux pinces.' : 'La mèche brûle <b>entre</b> les deux pinces.', indice, pret: null }); const p = Math.min(pa.v, pb.v), q = Math.max(pa.v, pb.v), brule = x => dehors ? x < p || x > q : x > p && x < q, faut = x => dehors ? val(f, x) < k : val(f, x) > k; await j.radeau(R); const cb = j.tracer(f, R, S, [.5, .6, .9], { a: .4 }); cb.fini = 0; let mal = 0, vide = 0, dernier = 0;
      await j.suivre(j.m.feux.voler(f, R, S, { c: [.5, .6, 1], duree: 3, traine: .35, suivi: (x, y, u) => { cb.fini = u; if (u - dernier < .018) return; dernier = u; const b = brule(x), g = faut(x); if (b) { const K = g ? j.C[c] : [3.6, .35, .2]; for (let i = 0; i < 9; i++) { const t = i / 9 * 6.283 + u * 9; j.m.feux.e(x, y, 0, Math.cos(t) * 5, Math.sin(t) * 5, 0, { c: K, c2: g ? [3, 2.6, 2] : [2, .3, .1], v: .7 + Math.random() * .5, k: 2, g: 4, tr: .1, s: .1, w: .5 }); } j.m.eclairer(x, y, K, .9, .35); if (!((u * 50 | 0) % 5)) j.son.fx('crepite', { v: .35, pan: j.son.pan(x), vit: 1.6 }); if (!g) mal++; } else if (g) vide++; } }));
      if (p === A && q === B) { j.m.feux.eclater('croisette', (A + B) / 2, Math.min(37, val(f, (A + B) / 2)), j.C[c], j.C.blanc); j.son.eclat((A + B) / 2, 30); await j.reussi(); return; }
      j.faute(); j.son.fx('faux', { v: .7 }); const n = j.choses.length; if (k !== undefined) for (const x of [p, q]) { const y = val(f, x); if (y > 0) { j.pointilles(x, y, [1.5, .5, .35], 'x'); j.ecrit(`${nt(y)} m`, x, y + 1.9, 1.8, [1.8, .7, .5]); } } await j.att(.6);
      const [r0, s0] = [R, S]; let t; if (k && Math.abs(p - r0) < .01 && Math.abs(q - s0) < .01) t = `Tu as pris les points où la hauteur vaut $0$. Il faut comparer à $${nb(k)}$, pas à $0$.`; else if (p === -B && q === -A) t = 'Les deux signes sont inversés. Vérifie en remplaçant $x$ par une de tes bornes : tu dois retrouver la hauteur limite.'; else if (p === A && q !== B || q === B && p !== A) t = `Une borne est juste. À l\u2019autre, la fusée est ${haut(val(f, p === A ? q : p))} : la limite est $${nb(k)}$ m. N\u2019oublie pas qu\u2019un carré peut venir d\u2019un nombre positif ou d\u2019un nombre négatif.`; else t = mal ? `Des étincelles rouges : la mèche brûlait alors que la fusée était ${dehors ? 'encore trop haute' : 'trop basse'}. ` + `Aux pinces, elle est ${haut(val(f, p))} et ${haut(val(f, q))}.` : `Rien de dangereux, mais un trou noir : la fusée était ${dehors ? 'assez basse' : 'assez haute'} et la mèche ne brûlait pas. Aux pinces, elle est ${haut(val(f, p))} et ${haut(val(f, q))}.`;
      await j.dire(mal ? 'maud' : 'elio', mal ? 'inquiet' : 'pense', t, { suite: 'Je recommence' }); j.choses.splice(n).forEach(g => g()); } };
}
const M5 = {
  titre: 'La sécurité', phrase: 'Allumer seulement quand la fusée est assez haute', premiere: 1, intro: [['maud', 'ferme', 'Règle de sécurité : pas une étincelle tant que la fusée est trop basse. Tu places deux pinces sur la **mèche**, le cordon qui met le feu. Elle ne brûle que là où tu le décides.']],
  manches: [
    manMeche({ f: factorisee(-.5, -6, 8), k: 0, ecrit: texFac(-.5, -6, 8), cons: 'Étincelles permises dès que la fusée est <b>au-dessus de l\u2019eau</b> : $f(x)>0$.', c: 'or', indice: 'Où ce produit change-t-il de signe ?' }),
    manMeche({ f: canonique(-.5, 3, 30), k: 12, ecrit: texCan(-.5, 3, 30), cons: 'Étincelles permises <b>au-dessus de 12 m</b> : $f(x)>12$.', c: 'bleu', indice: 'Cherche d\u2019abord quand $f(x)=12$. Isole le carré : il vaut combien ? Deux nombres ont ce carré-là.' }),
    manMeche({ f: canonique(-.25, -2, 35), k: 10, ecrit: texCan(-.25, -2, 35), cons: 'Étincelles permises <b>au-dessus de 10 m</b> : $f(x)>10$.', c: 'violet', indice: 'Isole le carré dans $f(x)=10$. Attention en divisant par un nombre négatif.' }),
    manMeche({ f: { a: -1, b: 4, c: 17 }, k: 5, ecrit: texDev({ a: -1, b: 4, c: 17 }), cons: 'La fiche est en forme développée. Étincelles permises <b>au-dessus de 5 m</b> : $f(x)>5$.', c: 'vert', indice: 'Ramène tout du même côté pour comparer à $0$, puis cherche les racines du trinôme obtenu.' }),
    manMeche({ f: canonique(-.5, 1, 32), k: 14, dehors: 1, ecrit: texCan(-.5, 1, 32), v0: [-3, 3], cons: 'Une fusée à fumée, cette fois : elle ne brûle que <b>sous 14 m</b> : $f(x)<14$.', c: 'turquoise', intro: ['elio', 'parle', 'Changement : cette fumée colorée doit rester en bas, sinon elle cache le ciel.'], indice: 'Les bornes se cherchent pareil. Ensuite, demande-toi de quel côté la fusée est basse : au milieu, ou sur les bords ?' }),
    manMeche({ f: { a: -.5, b: -2, c: 30 }, k: 14, ecrit: texDev({ a: -.5, b: -2, c: 30 }), cons: 'Dernière vérification avant le direct : $f(x)>14$.', c: 'rose', indice: '$f(x)-14$ est un trinôme. Quel est son signe entre ses racines ?' })],
  fin: [['maud', 'joie', 'Pas un toit roussi. Tu as ma confiance, et je ne la donne pas souvent.']],
};

/* ---------- 6 et 7 ---------- */
const M6 = { titre: 'Le direct', phrase: 'Le public commande, en musique', intro: [['elio', 'joie', 'On passe en direct ! Le public désigne un endroit du ciel. Tu as trois mortiers chargés : touche **le bon**, avant que la barre soit vide.']], manches: [j => direct(j)], fin: [['elio', 'joie', 'Quelle énergie ! Le port n\u2019a jamais fait autant de bruit.']] };
const M7 = { titre: 'Le bouquet final', phrase: 'Compose ton spectacle, puis regarde-le', intro: [['salome', 'calme', 'Le dernier tableau est pour toi. Cinq commandes à remplir. À chaque fois, tu choisis **l\u2019écriture** qui t\u2019arrange, puis tes nombres.']], manches: [0, 1, 2, 3, 4].map(i => j => composer(j, i)).concat([j => spectacle(j)]), fin: [['salome', 'joie', 'Trente ans que je tire des fusées, et j\u2019ai eu la gorge serrée. La prochaine fois, c\u2019est moi qui serai ton assistante.']], spectacle };
export const MISSIONS = { 1: M1, 2: M2, 3: M3, 4: M4, 5: M5, 6: M6, 7: M7 };
for (const M of Object.values(MISSIONS)) for (const L of [M.intro, M.fin]) L.forEach(p => { p[2] = p[2].replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>'); });
