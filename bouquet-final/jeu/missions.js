// Les sept missions. Chaque manche : l'élève prévoit et règle, la fusée part vraiment là où il l'a envoyée, puis quelqu'un explique.
// Mêmes couleurs partout : bleu pour une position x, ambre pour une hauteur f(x), rose pour le nombre a.
import { canonique, factorisee, val, sommet, racines, nb, nt, coef, xMoins, plus, texCan, texFac, texDev, suite } from './maths.js';
import { spectacle, composer } from './spectacle.js';
import { direct } from './direct.js';
import { manZone, voilier } from './securite.js';
import { P as CAHIER } from './cahier.js';

export const mAlpha = (v, id = 'al', L = suite(-18, 18)) => ({ id, L, v, role: 'pos', nom: 'dans le carré', tex: s => s === 0 ? 'x' : `(${xMoins(s)})` });
export const mBeta = (v, id = 'be', L = suite(5, 38)) => ({ id, L, v, role: 'haut', nom: 'nombre ajouté', aise: 1, tex: s => plus(s) });
export const mFac = (v, id, L = suite(-18, 18)) => ({ id, L, v, role: 'pos', nom: 'facteur', tex: s => s === 0 ? 'x' : `(${xMoins(s)})` });
export const mA = (v, id = 'a', L = [-1, -.8, -.5, -.4, -.25, -.2, -.1, -.05]) => ({ id, L, v, role: 'ouv', nom: 'coefficient', aise: 1, tex: s => nb(s) });
const m = v => `$${nb(v)}$`;

/** Relie le sommet atteint aux deux nombres de la formule : même couleur dans la formule, sur les axes et dans la bulle. Se déplace avec les molettes. */
function repereSommet(j, al, be) {
  const v = j.trait(al, be / 2, .1, be, [.5, 1.5, 2], .75), h = j.trait(al / 2, be, Math.abs(al), .1, [2, 1.4, .5], .75), b = j.bulle('', al, be + 2.6, 'point');
  const va = (x, y) => { v.x = x; v.y = y / 2; v.h = y; h.x = x / 2; h.y = y; h.l = Math.max(.01, Math.abs(x)); b.x = x; b.y = y > 34 ? y - 3 : y + 2.6; b.ecrire(`S(<i class="pos">${nt(x)}</i>\u00a0; <i class="haut">${nt(y)}</i>)`); j.m.enseignes.sale = true; }; va(al, be); return va;
}
/** Les racines : le nombre qui annule chaque facteur, écrit là où la fusée touche l'eau. */
function repereRacines(j, r, s) { const B = [r, s].map(x => j.bulle(`<i class="pos">x = ${nt(x)}</i>`, x, 3.4, 'point')); return (r, s) => [r, s].forEach((x, i) => { B[i].x = x; B[i].y = i && Math.abs(r - s) < 7 ? 6.4 : 3.4; B[i].ecrire(`<i class="pos">x = ${nt(x)}</i>`); }); }

/* ---------- 1. Le sommet ---------- */
function pourquoiSommet(a, al, be, [A, B]) {
  if (al !== A && be !== B && al === B && be === A) return `Tu as échangé les deux nombres. Celui qui est avec $x$, dans le carré, règle la gauche et la droite. Celui qui est ajouté à la fin règle la hauteur.`;
  if (al === -A && A !== 0) return `Regarde ton carré : $(${xMoins(al)})^2$. La fusée est au plus haut quand ce carré vaut $0$, donc quand $x=${nb(al)}$. Le signe écrit devant le nombre n'est pas celui de la position : c'est le piège le plus courant.`;
  if (al !== A) return `Ton carré $${al ? `(${xMoins(al)})^2` : 'x^2'}$ s'annule en $x=${nb(al)}$ : c'est là que ta fusée a culminé. Compare avec le point visé, en bas, sur la ligne de bouées.`;
  return `La position est parfaite. Mais quand le carré vaut $0$, il ne reste que $${nb(be)}$ : c'est la hauteur, et tu as éclaté à ${m(be)} m.`;
}
function manSommet({ cons, a, cible, v0 = [0, 20], cache = 0, indice, monter, bravo, type = 'pivoine', c = 'or', c2, avec }) {
  return async j => {
    const [A, B] = cible; await monter?.(j); if (!cache) j.cible(A, B); j.ordre(cons); let v = { al: v0[0], be: v0[1] };
    for (;;) {
      v = await j.regler({ lignes: [{ pieces: [`f(x)=${coef(a)}`, mAlpha(v.al), '{}^2', mBeta(v.be)] }], note: 'Calcule tes deux nombres, puis tire.', indice }); const f = canonique(a, v.al, v.be), ok = v.al === A && v.be === B;
      if (avec && ok) avec(j); await j.tirSommet(f, { type: ok ? type : 'pivoine', c: j.C[c], c2: j.C[c2] }); const n = j.choses.length; repereSommet(j, v.al, v.be); j.allume('al', 'be'); if (ok) { await j.reussi(A); await j.att(.9); if (bravo) await j.dire(...bravo); return; }
      j.faute(); j.son.fx('faux', { v: .6 }); await j.att(1); await j.dire('salome', 'pense', pourquoiSommet(a, v.al, v.be, cible), { suite: 'Je recommence' }); j.choses.splice(n).forEach(g => g());
    }
  };
}
/** Prise en main : la trajectoire suit la molette en direct. */
const essaiSommet = async j => {
  const f = v => canonique(-.5, v.al, v.be ?? 18), cb = j.courbe(f({ al: 0 }), -6, 6, j.C.or, { a: .5, tirets: .7 }), suis = repereSommet(j, 0, 18), live = v => { const g = f(v), r = racines(g); cb.poser(g, ...r); suis(v.al, 18); }; let v = { al: 0 };
  j.ordre('La courbe montre où ira la fusée. Tourne la molette pour amener son sommet $S$ dans l\u2019anneau, puis tire.');
  for (const x of [5, -7]) { const n0 = j.choses.length; j.cible(x, 18); for (;;) { v = await j.regler({ lignes: [{ pieces: ['f(x)=-0{,}5', mAlpha(v.al), '{}^2+18'] }], change: live, note: x < 0 ? 'Maintenant, de l\u2019autre côté.' : '' }); await j.tirSommet(f(v), { c: j.C.or, trace: false }); if (v.al === x) break; await j.att(.4); } j.son.fx('juste'); await j.att(1); j.choses.splice(n0).forEach(g => g()); }
  for (;;) { const r = await j.dire('salome', 'parle', 'Avant de tirer, prévois : laquelle éclatera au-dessus de $x=3$ ?', { options: ['$-0{,}5(x-3)^2+18$', '$-0{,}5(x+3)^2+18$'] }); const al = r ? -3 : 3; await j.tirSommet(canonique(-.5, al, 18), { c: j.C.turquoise }); await j.att(.7); if (!r) break; j.faute(); await j.dire('salome', 'pense', 'Elle a éclaté en $-3$. Le carré $(x+3)^2$ vaut $0$ quand $x=-3$. Et avec $-0{,}5$ devant, tout ce qui n\u2019est pas $0$ fait descendre la fusée.'); }
  await j.dire('salome', 'joie', 'Voilà le secret du métier : la fusée est au plus haut là où le carré vaut $0$. C\u2019est l\u2019abscisse du sommet, qu\u2019on note $\\alpha$ (alpha).');
};
const essaiHauteur = async j => {
  const f = v => canonique(-.5, v.al, v.be), cb = j.courbe(f({ al: 0, be: 18 }), -6, 6, j.C.or, { a: .5, tirets: .7 }); j.cible(-4, 27); j.ordre('Une deuxième molette. Trouve ce qu\u2019elle règle, et amène le sommet $S$ dans l\u2019anneau.'); const suis = repereSommet(j, 0, 18); let v = { al: 0, be: 18 };
  for (;;) { v = await j.regler({ lignes: [{ pieces: ['f(x)=-0{,}5', mAlpha(v.al), '{}^2', mBeta(v.be)] }], change: w => { const g = f(w); cb.poser(g, ...racines(g)); suis(w.al, w.be); } }); await j.tirSommet(f(v), { c: j.C.bleu, c2: j.C.blanc, trace: false }); if (v.al === -4 && v.be === 27) break; await j.att(.5); }
  await j.reussi(); await j.dire('salome', 'ferme', 'Le nombre ajouté à la fin donne la hauteur du sommet : on le note $\\beta$ (bêta). Maintenant, plus de courbe avant le tir : tu lis le point visé, tu calcules, tu tires.');
};
/** Dans l'autre sens : la formule est donnée, l'élève prévoit où la fusée éclatera, puis on tire. */
function ouEclate({ a, al, be, c, c2 }) {
  return async j => {
    j.ordre('Cette fusée est déjà réglée. <b>Prévois</b> où elle va éclater : fais glisser l\u2019anneau, puis tire.'); const f = canonique(a, al, be), p = j.poignee({ axe: 'xy', v: { x: 0, y: 20 }, min: -19, max: 19, etiquette: v => `(<i class="pos">${nt(v.x)}</i>\u00a0; <i class="haut">${nt(v.y)}</i>)` });
    for (;;) {
      await j.regler({ lignes: [{ pieces: [`f(x)=${texCan(a, al, be)}`] }], note: 'Lis la formule. L\u2019anneau affiche sa position et sa hauteur.', indice: 'Au sommet, le carré vaut $0$. Pour quelle valeur de $x$ ? Et que reste-t-il alors de la formule ?' }); const { x, y } = p.v, ok = x === al && y === be;
      await j.tirSommet(f, { type: 'pivoine', c: j.C[c], c2: j.C[c2] }); if (ok) { await j.reussi(); return; } j.faute(); j.son.fx('faux', { v: .6 }); await j.att(.9);
      await j.dire('salome', 'pense', x === be && y === al ? 'Tu as échangé les deux nombres. Celui du carré donne la position, le dernier donne la hauteur.' : x === -al ? `Tu as mis l\u2019anneau en $x=${nb(x)}$. Remplace $x$ par $${nb(x)}$ dans le carré : $${nb(x)}+${nb(-al)}=${nb(x - al)}$, pas $0$. C\u2019est le piège du signe.` : x !== al ? `Tu as mis l\u2019anneau en $x=${nb(x)}$. Mais là, le carré $(${xMoins(al)})^2$ vaut $${nb((x - al) ** 2)}$. Le sommet est là où il vaut $0$.` : `La position est bonne. Pour la hauteur, tu as dit ${m(y)} m. Quand le carré vaut $0$, que reste-t-il de la formule ?`, { suite: 'Je recommence' }); j.oterTrace();
    }
  };
}
const M1 = {
  titre: 'Le sommet', phrase: 'Faire éclater la fusée au bon endroit', intro: [['salome', 'parle', 'Une fusée éclate au **sommet** de sa trajectoire. Cette courbe s\u2019appelle une **parabole**, et sur mon pupitre, chaque parabole a sa formule.'], ['salome', 'calme', 'Soit $x$ la position au-dessus de la ligne de bouées, en mètres. Alors $f(x)$ est la **hauteur** de la fusée à cet endroit. Tu règles la formule, tu décides où elle éclate.']],
  manches: [essaiSommet, essaiHauteur,
    manSommet({ cons: 'Fais éclater la fusée dans l\u2019anneau, au-dessus du bateau de Maud.', a: -.4, cible: [8, 24], c: 'rouge', c2: 'or', monter: j => bateau(j, 8, 6), indice: 'Lis d\u2019abord le nombre sous le bateau. Quel facteur vaut $0$ pour ce nombre-là ?' }),
    ouEclate({ a: -.5, al: -6, be: 15, c: 'vert', c2: 'blanc' }),
    manSommet({ cons: 'Fais éclater la fusée pile au-dessus du <b>grand mât</b> du voilier, <b>5 m plus haut</b> que sa pointe.', a: -.5, cible: [-9, 19], cache: 1, c: 'violet', c2: 'rose', monter: j => { voilier(j, -9, 14); j.bulle('pointe du mât : 14 m', -14.6, 14, 'haut'); j.trait(-9, 16.5, .12, 5, [2, 1.4, .5], .8); for (const y of [14, 19]) j.trait(-9, y, 1.6, .1, [2, 1.4, .5], .8); j.bulle('5 m', -5.8, 16.5, 'haut'); }, indice: 'Il te faut deux nombres. La position : lis la bouée qui est juste sous le grand mât. La hauteur : 5 m de plus que la pointe.' }),
    manSommet({ cons: 'La fusée $-0{,}5(x-7)^2+22$ éclatera à droite de la balise. Règle sa <b>jumelle</b> : même hauteur, même distance de la balise, mais <b>à gauche</b>.', a: -.5, cible: [-11, 22], cache: 1, c: 'rose', c2: 'blanc', monter: j => { j.sprite({ nom: 'balise', x: -2, y: 0, e: .8 }); j.lueur(-2, 4.6, [.5, 2, .8], 2.6); j.bulle('balise : x = \u22122', -2, 7); }, avec: j => { j.tirSommet(canonique(-.5, 7, 22), { c: j.C.rose, c2: j.C.blanc, radeau: false, trace: false }).catch(() => {}); }, indice: 'Où culmine la fusée donnée ? Compte les mètres de là jusqu\u2019à la balise, puis fais les mêmes de l\u2019autre côté.' }),
    manSommet({ cons: 'Deux fusées sont prêtes : $-0{,}5(x+10)^2+20$ et $-0{,}5(x-2)^2+20$. Règle la troisième : <b>pile au milieu, 8 m plus haut</b>.', a: -.5, cible: [-4, 28], cache: 1, c: 'or', c2: 'rouge', avec: j => { for (const x of [-10, 2]) j.tirSommet(canonique(-.5, x, 20), { c: j.C.rouge, c2: j.C.or, radeau: false, trace: false }).catch(() => {}); }, indice: 'Trouve d\u2019abord où culminent les deux autres. L\u2019une est à gauche du zéro.' })],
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
async function bond(j, { cons, a, dep, arr = null, juge, pourquoi, indice, c = 'or', v, garder, note = 'Trouve tes deux nombres, puis tire.' }) {
  if (cons) j.ordre(cons); v = v || { r: 0, s: 5 };
  for (;;) {
    v = await j.regler({ lignes: [{ pieces: [`f(x)=${coef(a)}`, mFac(v.r, 'r'), mFac(v.s, 's')] }], note, indice }); const f = factorisee(a, v.r, v.s), bonDep = v.r === dep || v.s === dep, o = v.r === dep ? v.s : v.r, ok = bonDep && o !== dep && (arr !== null ? o === arr : juge(o));
    if (v.r === v.s) { await j.radeau(v.r); await j.rate(); } else { const x0 = bonDep ? dep : Math.abs(v.r - dep) < Math.abs(v.s - dep) ? v.r : v.s, x1 = x0 === v.r ? v.s : v.r; await j.tirComete(f, x0, x1, { c: j.C[c], duree: 1.9 }); if (ok) j.m.feux.gerbe(x1, 1, j.C[c], 60); else (pourquoi?.(o, bonDep) ? j.m.feux.eclater('ratee', x1, 2) : j.m.feux.eau(x1)); }
    const n = j.choses.length; if (v.r !== v.s) { repereRacines(j, v.r, v.s)(v.r, v.s); j.allume('r', 's'); }
    if (ok) { if (garder) { j.choses.splice(n).forEach(g => g()); j.trace.alpha = .3; j.choses.push((t => () => t.oter())(j.trace)); j.trace = null; } return o; }
    j.faute(); j.son.fx('faux', { v: .6 }); await j.att(.9); const p = bonDep && pourquoi?.(o, bonDep); await j.dire(p ? 'maud' : 'salome', p ? 'inquiet' : 'pense', p || pourquoiRacines(v, dep, arr), { suite: 'Je recommence' }); j.choses.splice(n).forEach(g => g());
  }
}
const essaiRacines = async j => {
  j.ordre('Règle les deux points où la fusée touche l\u2019eau : elle doit aller <b>d\u2019une lanterne à l\u2019autre</b>.'); lanterne(j, 3, 1); lanterne(j, 11, 0); const suis = repereRacines(j, 0, 6); const F = v => factorisee(-1, v.r, v.s), cb = j.courbe(F({ r: 0, s: 6 }), 0, 6, j.C.or, { a: .5, tirets: .7 }), L = [j.lueur(0, .3, [3, .8, .5], 4), j.lueur(6, .3, [3, .8, .5], 4)]; let v = { r: 0, s: 6 };
  const live = w => { const g = F(w); cb.poser(g, Math.min(w.r, w.s), Math.max(w.r, w.s)); L[0].x = w.r; L[1].x = w.s; suis(w.r, w.s); j.m.lueurs.sale = true; };
  for (;;) { v = await j.regler({ lignes: [{ pieces: ['f(x)=-', mFac(v.r, 'r', suite(-8, 14)), mFac(v.s, 's', suite(-8, 14))] }], change: live, pret: w => w.r !== w.s }); const x0 = Math.min(v.r, v.s), x1 = Math.max(v.r, v.s); await j.tirComete(F(v), x0, x1, { c: j.C.or }); if (x0 === 3 && x1 === 11) break; j.m.feux.eau(x1); await j.att(.5); }
  j.m.feux.gerbe(11, 1, j.C.or, 60); await j.reussi();
  j.ordre(''); for (;;) { const r = await j.dire('salome', 'parle', 'Un produit vaut $0$ dès qu\u2019un de ses facteurs vaut $0$. Prévois : où la courbe de $f(x)=-0{,}5(x-4)(x+7)$ touche-t-elle l\u2019eau ?', { options: ['en $4$ et en $7$', 'en $-4$ et en $7$', 'en $4$ et en $-7$'] }); if (r === 2) break; j.faute(); await j.dire('salome', 'pense', r ? '$x-4$ vaut $0$ quand $x=4$. Et $x+7$, il faut que $x$ vaille combien pour obtenir $0$ ?' : 'D\u2019accord pour $4$. Mais essaie $x=7$ dans $x+7$ : tu trouves $14$, pas $0$.'); }
  await j.tirComete(factorisee(-.5, 4, -7), -7, 4, { c: j.C.turquoise }); await j.att(.5);
};
/** L'axe de symétrie : le sommet est au milieu des racines. */
async function sousLeSommet(j, f, r, s) {
  const al = sommet(f)[0]; j.menage(); lanterne(j, r, 1); lanterne(j, s, 1); await j.dire('elio', 'parle', `Je garde cette fusée ! Elle part de $x=${nb(r)}$ et retombe en $x=${nb(s)}$. Mais je dois mettre mon projecteur **juste sous son sommet**. Où ?`.replace(/\*\*(.+?)\*\*/, '<b>$1</b>')); j.ordre(`Racines : $${nb(r)}$ et $${nb(s)}$. Fais glisser le projecteur <b>sous le sommet</b>, puis tire.`);
  const p = poserObjet(j, 'projecteur', 12);
  for (;;) { await j.regler({ lignes: [{ pieces: [`f(x)=${texFac(f.a, r, s)}`] }], note: 'Prévois la position du sommet.', indice: 'Une parabole est symétrique. Où est son axe, par rapport aux deux racines ?' }); const ok = p.v === al; await j.tirSommet(f, { type: 'pivoine', c: j.C.turquoise, c2: j.C.blanc, x0: r }); if (ok) { await j.reussi(); return; } j.faute(); j.son.fx('faux', { v: .6 }); await j.att(.6);
    await j.dire('salome', 'pense', `De $${nb(r)}$ à ton projecteur, il y a $${nb(Math.abs(p.v - r))}$ m. De ton projecteur à $${nb(s)}$, il y a $${nb(Math.abs(s - p.v))}$ m. La parabole est symétrique : son sommet est à la même distance des deux racines.`, { suite: 'Je recommence' }); j.oterTrace(); }
}
const BATEAUX = [[-19, -13], [-9, -3], [2, 8]], libre = o => o < 0 && o > -20 && !BATEAUX.some(([p, q]) => o >= p && o <= q);
const M2 = {
  titre: 'D\u2019un quai à l\u2019autre', phrase: 'Retomber dans l\u2019eau, pas sur un bateau', intro: [['maud', 'ferme', 'Ce soir, mes bateaux sont serrés comme des sardines. Tes fusées partent d\u2019un point et retombent à un autre : **dans l\u2019eau**, pas sur mes ponts.'], ['salome', 'calme', 'Au ras de l\u2019eau, la hauteur vaut $0$. Les nombres $x$ tels que $f(x)=0$ s\u2019appellent les **racines** de $f$.']],
  manches: [essaiRacines,
    async j => { lanterne(j, -8, 1); lanterne(j, 4, 0); bateau(j, -2, 7); await bond(j, { cons: 'La fusée part de la lanterne allumée et doit retomber sur l\u2019autre.', a: -.5, dep: -8, arr: 4, c: 'rouge', indice: 'Il te faut un facteur qui s\u2019annule au départ, et un autre qui s\u2019annule à l\u2019arrivée.' }); await j.reussi(); },
    async j => { lanterne(j, 0, 1); lanterne(j, -14, 0); bateau(j, -7, 8); await bond(j, { cons: 'La fusée part de la bouée zéro et retombe sur l\u2019autre lanterne. Quel facteur vaut $0$ quand $x=0$ ?', a: -.4, dep: 0, arr: -14, v: { r: 3, s: 5 }, c: 'vert', indice: 'Cherche l\u2019expression la plus simple qui vaut $0$ quand $x=0$. Pas besoin de parenthèse.' }); await j.reussi(); },
    async j => { lanterne(j, 11, 1); for (const [p, q] of BATEAUX) { bateau(j, (p + q) / 2, q - p); j.trait((p + q) / 2, .3, q - p, .3, [2.4, .5, .35], .75); } await bond(j, { cons: 'La fusée part de la lanterne. Fais-la retomber <b>à gauche du zéro</b>, dans l\u2019eau, entre deux bateaux.', a: -.2, dep: 11, juge: libre, c: 'violet', pourquoi: o => libre(o) ? '' : BATEAUX.some(([p, q]) => o >= p && o <= q) ? `Sur le pont d\u2019un bateau ! Ton deuxième facteur s\u2019annule en $x=${nb(o)}$, et en $${nb(o)}$, il y a du monde.` : `Tu es retombée en $x=${nb(o)}$. Le public est par là : reste à gauche du zéro.`, indice: 'Repère un endroit d\u2019eau libre, lis son nombre, puis écris le facteur qui s\u2019annule pour ce nombre. Plusieurs réponses marchent.' }); await j.reussi(); },
    async j => { lanterne(j, -15, 1); await bond(j, { cons: 'La fusée part de la lanterne et retombe <b>18 m plus loin</b>, vers la droite.', a: -.4, dep: -15, arr: 3, c: 'turquoise', indice: 'Trouve le point de chute sur la ligne de bouées avant de régler quoi que ce soit.' }); await j.reussi(); await sousLeSommet(j, factorisee(-.4, -15, 3), -15, 3); },
    async j => { const P = [-17, -9, 1, 15], A = [-1, -.8, -.5], K = ['or', 'rose', 'bleu'], L = P.map((x, i) => lanterne(j, x, !i)); j.ordre('La flamme traverse le port, de lanterne en lanterne. Règle les <b>trois bonds</b>, de gauche à droite.');
      for (let i = 0; i < 3; i++) { await bond(j, { a: A[i], dep: P[i], arr: P[i + 1], c: K[i], garder: 1, note: `Bond <b>${i + 1} sur 3</b> : la prochaine lanterne.`, v: { r: 0, s: i * 4 }, indice: 'Deux lanternes, deux facteurs : un pour chacune.' }); Object.assign(L[i + 1], { c: [3, 1.5, .4], t: 5 }); j.m.lueurs.sale = true; j.son.fx('juste', { v: .7 }); await j.att(.4); }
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
function porte(j, x, y, h = 2, coul = [2.8, .5, .35], bords = false) { for (const s of [-1, 1]) { j.lueur(x, y + s * h, coul, 3.2, 0); j.trait(x, y + s * h, 2.6, .12, coul, .8); } j.trait(x, y, .05, 2 * h, coul, .35); const X = x + (x < 0 && x > -14 ? -4.4 : 4.4); if (bords) { for (const s of [-1, 1]) j.bulle(`${nt(y + s * h)} m`, X, y + s * h, 'haut'); j.trait(x, (y - h) / 2, .06, y - h, [.5, 1.5, 2], .5); j.bulle(`<i class="pos">x = ${nt(x)}</i>`, x, 2.8); } else j.bulle(`${nt(y)} m`, X, y, 'haut'); }
const L3 = [-1, -.8, -.5, -.4, -.25, -.2, -.1, -.05];
function pourquoiA(a, al, be, x, y, h) {
  const d = Math.abs(x - al), t = a * d * d, bon = (y - be) / (d * d); const dist = al === 0 ? `En $x=${nb(x)}$, $x^2$ vaut $${nb(d * d)}$.` : `En $x=${nb(x)}$, on est à $${nb(d)}$ m du sommet, et le carré vaut $${nb(d * d)}$.`;
  if (Math.abs(a * d - (y - be)) < 1.2) return `${dist} C\u2019est le <b>carré</b> qui est multiplié par $${nb(a)}$, pas la distance : la fusée descend de $${nb(-t)}$ m.`;
  return `${dist} Avec $${nb(a)}$, la fusée est descendue de $${nb(-t)}$ m : ${a < bon ? 'trop serrée, elle plonge trop vite' : 'trop ouverte, elle passe trop haut'}. De combien devait-elle descendre ?`;
}
function manPont({ cons, al, be, x, y, h = 2, indice, c, v0 = -1 }) {
  return async j => { pont(j); porte(j, x, y, h, undefined, true); j.m.enseignes.sale = true; let v = { a: v0, h: 20 };
    for (;;) { j.ordre(cons); v = { ...v, ...await j.regler({ feu: 'OK', note: '<b>1.</b> Choisis le nombre $a$.', lignes: [{ pieces: ['f(x)=', mA(v.a, 'a', L3), `${al ? `(${xMoins(al)})^2` : 'x^2'}${plus(be)}`] }], indice }) }; j.ordre(`Elio place sa caméra au passage. À quelle hauteur ta fusée sera-t-elle en $x=${nb(x)}$ ?`);
      v = { ...v, ...await j.regler({ lignes: [{ pieces: [`f(x)=${texCan(v.a, al, be)}`] }, { pieces: [`f(${nb(x)})=`, { id: 'h', L: suite(-40, 40), v: v.h, nom: 'hauteur annoncée', role: 'haut', aise: 1, tex: q => nb(q) }, '\\text{ m}'] }], note: '<b>2.</b> Calcule, puis annonce la hauteur.', indice: `Remplace $x$ par $${nb(x)}$ dans la formule. D\u2019abord la parenthèse, puis le carré, puis la multiplication.` }) };
      const f = canonique(v.a, al, be), [r, s] = racines(f), g = val(f, x), dedans = Math.abs(g - y) <= h + .01, juste = Math.abs(g - v.h) < 1, ok = dedans && juste, cam = j.choses.length, cx = x + (x > al ? 3.2 : -3.2); if (v.h > 0) { j.sprite({ nom: 'camera', x: cx, y: v.h - 1, z: .2, e: 15, roulis: 0, teinte: [2.4, 2.3, 2.2] }); j.trait(x, v.h, 4.4, .12, [2, 1.4, .5], .9); }
      const x0 = Math.max(-25, x > al ? r : s > 25 ? 25 : s), fin = x > al ? Math.min(s, 26) : r;
      if (dedans) { await j.tirComete(f, x > al ? x0 : Math.min(25, s), fin, { c: j.C[c], duree: 2.3 }); j.m.feux.eau(fin); j.bulle(`${nt(g)} m`, x + (x > al ? -3.6 : 3.6), g, 'haut'); if (ok) { j.m.feux.eclater('saule', al, be, j.C[c]); j.son.eclat(al, be); await j.reussi(); return; }
        j.faute(); j.son.fx('faux', { v: .5 }); await j.att(.8); const d = x - al, q = v.a * d + be, sq = v.a * v.a * d * d + be; await j.dire('elio', 'pense', `Elle passe entre les feux, bravo ! Mais ma caméra attendait à ${m(v.h)} m, et la fusée est passée à ${m(g)} m. ` + (Math.abs(v.h - q) < 1 ? 'Tu as oublié de mettre la distance au carré.' : Math.abs(v.h - (be - v.a * d * d)) < 1 ? 'Le nombre $a$ est négatif : on enlève à la hauteur du sommet, on n\u2019ajoute pas.' : Math.abs(v.h - sq) < 1 ? 'Le carré ne porte que sur la parenthèse, pas sur le nombre devant.' : `$${al ? `(${nb(x)}${plus(-al)})^2` : `(${nb(x)})^2`}=${nb(d * d)}$. Multiplie ensuite par $${nb(v.a)}$, puis ajoute $${nb(be)}$.`), { suite: 'Je recommence' }); j.choses.splice(cam).forEach(k => k()); j.oterTrace(); continue; }
      const d = x > al ? x0 : Math.min(25, s); let arret = x; if (g < 0) arret = x > al ? s : r; await j.tirComete(f, d, arret, { c: j.C[c], duree: 1.9 }); j.m.feux.eclater('ratee', arret, Math.max(0, val(f, arret))); j.son.fx('eclat3', { v: .5 }); j.faute(); if (g > 0) j.bulle(`${nt(g)} m`, x + (x < al ? 4.2 : -4.2), g, 'mal'); await j.att(.8); await j.dire('salome', 'pense', pourquoiA(v.a, al, be, x, y, h), { suite: 'Je recommence' }); j.choses.splice(cam).forEach(q => q()); } };
}
const essaiA = async j => {
  j.ordre('Le sommet reste à 30 m. Tourne la molette pour changer le nombre $a$ : la fusée doit passer <b>entre les deux feux rouges</b>.'); pont(j); porte(j, 10, 20, 2); const F = v => canonique(v.a, 0, 30), cb = j.courbe(F({ a: -1 }), -6, 6, j.C.or, { a: .5, tirets: .7 }); let v = { a: -1 };
  for (;;) { v = await j.regler({ lignes: [{ pieces: ['f(x)=', mA(v.a, 'a', L3), 'x^2+30'] }], change: w => { const g = F(w), r = racines(g); cb.poser(g, ...r); } }); const g = F(v), r = racines(g); await j.tirComete(g, Math.max(-25, r[0]), Math.min(26, r[1]), { c: j.C.or }); if (v.a === -.1) break; await j.att(.4); }
  await j.reussi();
  for (;;) { const r = await j.dire('salome', 'parle', 'Avec $-0{,}1x^2+30$, elle passait à $20$ m de haut en $x=10$. Pourquoi ?', { options: ['$0{,}1\\times 10=1$', '$0{,}1\\times 10^2=10$'] }); if (r) break; j.faute(); await j.dire('salome', 'pense', 'Elle serait à $29$ m, alors. Regarde la formule : avant de multiplier, il y a un carré à faire.'); }
};
const M3 = {
  titre: 'Le pont', phrase: 'Passer entre les feux rouges sans rien toucher', intro: [['elio', 'parle', 'Elio, à la régie. Le public du pont veut des fusées qui passent **sous son nez**, entre des feux rouges. Moi, je filme : tu m\u2019annonces la hauteur au passage **avant** de tirer, et je place ma caméra.'], ['salome', 'calme', 'Le sommet est déjà réglé. Il te reste le nombre $a$, celui qui multiplie le carré.']],
  manches: [essaiA,
    manPont({ cons: 'La fusée doit passer <b>entre les deux feux rouges</b>, en $x=8$. Son sommet est à 30 m, en $x=0$.', al: 0, be: 30, x: 8, y: 15, c: 'rouge', indice: 'De combien de mètres la fusée doit-elle descendre entre le sommet et le passage ? Compare avec le carré de la distance.' }),
    manPont({ cons: 'La fusée doit passer <b>entre les deux feux rouges</b>, en $x=-1$. Son sommet est à 25 m, en $x=4$.', al: 4, be: 25, x: -1, y: 16, c: 'bleu', indice: 'Combien de mètres, à l\u2019horizontale, entre le sommet et le passage ? C\u2019est ce nombre qu\u2019on met au carré.' }),
    manPont({ cons: 'La fusée doit passer <b>entre les deux feux rouges</b>, en $x=6$. À toi de lire où est son sommet.', al: -4, be: 34, x: 6, y: 16, h: 3, c: 'vert', indice: 'Quelle distance à l\u2019horizontale entre le sommet et le passage ? Mets-la au carré. Multipliée par quoi donne-t-elle la descente voulue ?' }),
    async j => { pont(j, false); j.zone = [-25, 27, -4, 41.8]; j.ordre('Remplace le câble du pont par une cascade de feu : elle passe par les <b>trois feux rouges</b>, à 30 m en haut des piles et à 10 m au milieu.'); for (const s of [-20, 20]) j.lueur(s, 30, [2.8, .5, .35], 3.4, 0); j.lueur(0, 10, [2.8, .5, .35], 3.4, 0); let v = { a: -.2 };
      for (;;) { v = await j.regler({ lignes: [{ pieces: ['f(x)=', mA(v.a, 'a', [-.5, -.2, -.1, -.05, .05, .1, .2, .5]), 'x^2+10'] }], feu: 'Feu', indice: 'La courbe monte-t-elle ou descend-elle quand on s\u2019éloigne du milieu ? Puis regarde ce qui se passe en $x=20$.' }); const f = canonique(v.a, 0, 10), lim = v.a > 0 ? Math.min(20, Math.sqrt(34 / v.a)) : Math.min(20, Math.sqrt(-10 / v.a)); j.tracer(f, -lim, lim, j.C.or, { a: .6, e: .16 }); j.son.fx('crepite', { v: 1 }); j.m.feux.cascade(f, 0, lim, j.C.or, 100, 3); j.m.feux.cascade(f, 0, -lim, j.C.or, 100, 3); j.m.eclairer(0, 14, j.C.or, 2.4, 3); await j.att(2.6); if (v.a === .05) { await j.reussi(); break; }
        j.faute(); await j.dire('salome', 'pense', v.a < 0 ? 'Le nombre devant $x^2$ est négatif : la courbe s\u2019ouvre vers le bas, comme une fusée. Une cascade suspendue, elle, remonte des deux côtés.' : `En $x=20$, le carré vaut déjà $400$. Avec $${nb(v.a)}$, la cascade monte de $${nb(v.a * 400)}$ m : bien plus haut que les piles.`, { suite: 'Je recommence' }); } j.zone = null; },
    async j => { pont(j); const P = [[4, 28, 'or', 'Or'], [10, 11, 'rose', 'Rose'], [-20, 16, 'turquoise', 'Bleue']]; P.forEach(([x, y, c]) => porte(j, x, y, 1.6, j.C[c])); j.ordre('Trois fusées, un seul sommet à 36 m : $f(x)=a\\,x^2+36$. Trouve le $a$ de chacune : elle passe entre les feux <b>de sa couleur</b>.'); let v = { a0: -1, a1: -1, a2: -1 };
      const css = { or: '#ffc95e', rose: '#ff7fb6', turquoise: '#5cf0f0' }; for (;;) { v = await j.regler({ lignes: [{ pieces: P.flatMap(([, , c], i) => [`\\textcolor{${css[c]}}{\\bullet}`, mA(v['a' + i], 'a' + i, L3)]) }], note: 'Le nombre $a$ de chaque fusée', indice: 'Une fusée à la fois : de combien descend-elle, et quel est le carré de la distance ?' }); const R = P.map(([x, y, c], i) => { const f = canonique(v['a' + i], 0, 36), g = val(f, x); return { f, x, y, c, g, a: v['a' + i], ok: Math.abs(g - y) <= 1.61 }; }); await j.radeau(0);
        await Promise.all(R.map(r => { const s = Math.min(26, racines(r.f)[1]) * Math.sign(r.x), but = r.ok ? s : r.g < 0 ? s : r.x; j.courbe(r.f, 0, but, j.C[r.c], { a: .3, e: .1 }); return j.suivre(j.m.feux.voler(r.f, 0, but, { c: j.C[r.c], duree: 1.9 })).then(() => r.ok ? j.m.feux.eau(s) : j.m.feux.eclater('ratee', but, Math.max(0, val(r.f, but)))); })); const f0 = R.find(r => !r.ok); if (!f0) { j.m.feux.eclater('pivoine', 0, 36, j.C.or, j.C.rose, 1.1); j.son.eclat(0, 36); await j.reussi(); return; }
        j.faute(); j.son.fx('faux', { v: .6 }); await j.att(.6); await j.dire('salome', 'pense', `${f0.c === 'or' ? 'La dorée' : f0.c === 'rose' ? 'La rose' : 'La bleue'} a touché. ` + pourquoiA(f0.a, 0, 36, f0.x, f0.y, 1.6), { suite: 'Je recommence' }); j.choses.splice(-3).forEach(q => q()); } }],
  fin: [['elio', 'joie', 'Trois passages au centimètre, et pas une lampe cassée. J\u2019ai tout filmé.']],
};

/* ---------- 4. La bonne écriture ---------- */
const NOMS = ['développée', 'factorisée', 'canonique'];
const DIT = [f => `La forme développée donne tout de suite la hauteur en $x=0$ : il ne reste que $${nb(f.c)}$. Elle ne dit rien d\u2019immédiat sur le reste.`, () => 'La forme factorisée montre où un facteur s\u2019annule, donc où la fusée touche l\u2019eau. Pour le reste, il faudrait calculer.', () => 'La forme canonique montre le sommet : sa position et sa hauteur. Pour le reste, il faudrait résoudre ou calculer.'];
const OBJ = { filet: { bonne: 1, axe: 'x', nom: 'le point de chute' }, camera: { bonne: 2, axe: 'y', nom: 'la hauteur maximale' }, guirlande: { bonne: 0, axe: 'y', nom: 'la hauteur en $x=0$' }, projecteur: { bonne: 2, axe: 'x', nom: 'la position du sommet' } };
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
    const f = factorisee(a, r, s), [al, be] = sommet(f), E = [texDev(f), texFac(a, r, s), texCan(a, al, be)], o = OBJ[quoi], juste = quoi === 'filet' ? [r, s] : quoi === 'camera' ? [be] : quoi === 'guirlande' ? [f.c] : [al]; j.ordre(cons); if (quoi === 'guirlande') { j.trait(0, 20, .12, 40, [1.2, .85, .5], .5); } const p = poserObjet(j, quoi, o.axe === 'x' ? 12 : 10);
    p.el.style.visibility = 'hidden'; for (;;) { const k = ordreF[await j.choisir({ note: `Tu cherches <b>${o.nom}</b>. Quelle forme te répond sans calcul ?`, options: ordreF.map(i => `<span>$${E[i]}$<small>forme ${NOMS[i]}</small></span>`), indice: 'De quoi as-tu besoin : le sommet, les points où elle touche l\u2019eau, ou la hauteur en $x=0$ ?' })]; if (k === o.bonne) break; j.faute(); j.son.fx('faux', { v: .6 }); await j.dire('salome', 'pense', DIT[k](f) + ` Toi, tu cherches ${o.nom}.`, { suite: 'Je choisis encore' }); }
    j.son.fx('juste', { v: .6 }); p.el.style.visibility = '';
    for (;;) { await j.regler({ lignes: [{ pieces: [`f(x)=${E[o.bonne]}`] }], note: { filet: 'Fais glisser la caisse jusqu\u2019au point de chute, puis tire.', camera: 'Règle la hauteur de la caméra, puis tire.', guirlande: 'Règle la hauteur de la guirlande, puis tire.', projecteur: 'Place le projecteur, puis tire.' }[quoi], indice: indicePlace }); const v = p.v, ok = juste.includes(v); let d = r < s ? r : s, e = r < s ? s : r; if (quoi === 'filet' && Math.abs(v - d) < Math.abs(v - e)) [d, e] = [e, d];
      if (quoi === 'camera' || quoi === 'projecteur') await j.tirSommet(f, { type: 'anneau', c: j.C[c], c2: j.C.blanc, x0: d }); else await j.tirComete(f, d, e, { c: j.C[c], duree: 2, suivi: (x, y) => { if (quoi === 'guirlande' && !j.passe && Math.abs(x) < .8) { j.passe = 1; j.m.feux.gerbe(0, y, j.C[c], 70, 12); } } }); j.passe = 0; if (quoi === 'filet') ok ? j.m.feux.gerbe(e, 1.5, j.C[c], 70, 12) : j.m.feux.eau(e);
      if (ok) { await j.reussi(); return; } j.faute(); j.son.fx('faux', { v: .6 }); await j.att(.5); const sg = v !== 0 && juste.includes(-v);
      await j.dire('salome', 'pense', quoi === 'filet' ? (sg ? `Attention au signe : dans $${E[1]}$, cherche la valeur de $x$ qui rend un facteur nul. En $${nb(v)}$, aucun ne l\u2019est.` : `En $x=${nb(v)}$, aucun facteur ne vaut $0$ : la fusée n\u2019y touche pas l\u2019eau.`) : quoi === 'projecteur' ? (sg ? `$${al < 0 ? `x+${nb(-al)}` : `x-${nb(al)}`}$ ne vaut pas $0$ en $${nb(v)}$. Le sommet est là où le carré s\u2019annule.` : `Le carré doit valoir $0$ sous le sommet. En $${nb(v)}$, ce n\u2019est pas le cas.`) : quoi === 'camera' ? `Tu as mis la caméra à ${m(v)} m. Au sommet, le carré vaut $0$ : que reste-t-il de la formule ?` : `Remplace $x$ par $0$ dans la formule : les deux premiers termes disparaissent. La guirlande était à ${m(v)} m.`, { suite: 'Je recommence' }); } };
}
const M4 = {
  titre: 'La bonne écriture', phrase: 'Trois formules, une seule fusée', intro: [['elio', 'pense', 'J\u2019ai trois fiches pour la même fusée. Trois formules différentes, et pourtant la même courbe ! J\u2019ai une question, et le temps de lire une seule fiche : choisis **celle qui répond sans calcul**.']],
  manches: [
    manEcriture({ a: -.5, r: 8, s: -4, quoi: 'filet', c: 'or', cons: 'Place la caisse flottante <b>là où la fusée retombe</b> dans l\u2019eau.', indicePlace: 'La hauteur vaut $0$ quand un des facteurs vaut $0$.' }),
    manEcriture({ a: -.25, r: 4, s: -16, quoi: 'camera', c: 'bleu', ordreF: [1, 2, 0], cons: 'Règle la caméra d\u2019Elio à la <b>hauteur maximale</b> de la fusée.', indicePlace: 'Un carré multiplié par un nombre négatif ne peut que faire baisser la hauteur. Quand ne la baisse-t-il pas ?' }),
    manEcriture({ a: -.5, r: 4, s: -10, quoi: 'guirlande', c: 'vert', ordreF: [2, 0, 1], cons: 'Place la guirlande à la hauteur où la fusée passe <b>au-dessus de la bouée zéro</b>, là où $x=0$.', indicePlace: 'Au-dessus de la bouée zéro, $x$ vaut $0$.' }),
    manEcriture({ a: -1, r: 1, s: 9, quoi: 'projecteur', c: 'violet', ordreF: [1, 0, 2], cons: 'Place le projecteur <b>juste sous le sommet</b> de la fusée.', indicePlace: 'L\u2019éclat a lieu au sommet. Quelle valeur de $x$ annule le carré ?' }),
    async j => { const f = { a: -.5, r: 6, s: -10 }; await manEcriture({ ...f, quoi: 'camera', c: 'rose', ordreF: [0, 2, 1], cons: 'Une fusée, trois réglages. D\u2019abord la caméra : à quelle <b>hauteur maximale</b> ?', indicePlace: 'Au sommet, le carré vaut $0$.' })(j); j.menage(); await manEcriture({ ...f, quoi: 'guirlande', c: 'rose', ordreF: [2, 1, 0], cons: 'La même fusée. La guirlande est <b>au-dessus de la bouée zéro</b> : à quelle hauteur ?', indicePlace: 'Remplace $x$ par $0$.' })(j); j.menage(); await manEcriture({ ...f, quoi: 'filet', c: 'rose', ordreF: [1, 0, 2], cons: 'La même fusée, encore. Place la caisse <b>au point de chute</b>.', indicePlace: 'Un produit est nul quand un de ses facteurs est nul.' })(j); }],
  fin: [['elio', 'joie', 'Sommet, chute, départ : chaque question a sa formule. Je garde les trois fiches.']],
};

/* ---------- 5. La sécurité ---------- */
const sol = (k, A, B) => `$f(x)>${k}$ quand $x\\in\\,]{${nb(A)}}\\,;\\,${nb(B)}[$`;
const SOUS = 'Écarte les deux pinces : le voilier naviguera de l\u2019une à l\u2019autre.';
const M5 = {
  titre: 'La sécurité', phrase: 'Un voilier sous la trajectoire', intro: [['maud', 'ferme', 'Pendant le spectacle, un **voilier** doit naviguer sous tes fusées. Elles suivent toutes la même trajectoire. Si la pointe de son **mât** la touche, il brûle.'], ['maud', 'calme', 'Ma question est simple : **entre quelles positions la fusée est-elle plus haute que le mât ?** Là, mon voilier est à l\u2019abri.']],
  manches: [
    manZone({ f: canonique(-.25, 1, 26), k: 17, ecrit: texCan(-.25, 1, 26), vue: 'toute', demo: 10, c: 'or', cons: 'Nouveau voilier : son mât mesure <b>17 m</b>. Entre quelles positions la fusée passe-t-elle <b>au-dessus de 17 m</b> ?', note: SOUS, indice: 'Suis la droite $y=17$. Où coupe-t-elle la courbe ? Descends ensuite jusqu\u2019aux bouées pour lire $x$.', bravo: ['maud', 'joie', `Mon voilier navigue de $-5$ à $7$. En $-5$ et en $7$, le mât toucherait : on ne les compte pas. On écrit : ${sol(17, -5, 7)}.`] }),
    manZone({ f: canonique(-.25, 3, 21), k: 12, ecrit: texCan(-.25, 3, 21), vue: 'moitie', c: 'bleu', cons: 'Mât de <b>12 m</b>. La fumée cache la moitié gauche de la courbe. Où la fusée est-elle <b>au-dessus de 12 m</b> ?', note: SOUS, indice: 'À droite, lis la limite sur la courbe. À gauche, sers-toi de la symétrie : l\u2019axe passe par le sommet, et la formule te dit où il est.', bravo: ['maud', 'joie', `La limite de gauche est à la même distance de l\u2019axe $x=3$ que celle de droite. ${sol(12, -3, 9)}.`] }),
    manZone({ f: canonique(-.25, -2, 35), k: 10, ecrit: texCan(-.25, -2, 35), c: 'violet', cons: 'Mât de <b>10 m</b>. Plus de courbe du tout, seulement la formule. Où la fusée est-elle <b>au-dessus de 10 m</b> ?', note: 'Calcule les deux limites, puis place les pinces.', indice: 'Cherche où $f(x)=10$. Isole le carré : il vaut combien ? Deux nombres ont ce carré-là, un positif et un négatif.', bravo: ['maud', 'joie', `Trouvé par le calcul, sans rien voir. ${sol(10, -12, 8)}.`] }),
    manZone({ f: factorisee(-.5, -6, 8), k: 0, objet: 'bougies', ecrit: texFac(-.5, -6, 8), v0: [-3, 3], c: 'or', cons: 'Pose des bougies sur l\u2019eau, partout où la fusée passera <b>au-dessus de l\u2019eau</b> : $f(x)>0$.', note: 'Les bougies flottent entre les deux pinces.', indice: 'Pas de mât, cette fois : la limite est à $0$ m. Quand ce produit vaut-il $0$ ?', bravo: ['maud', 'joie', `Un vrai chemin de lumière. La fusée est en l\u2019air entre ses deux racines : ${sol(0, -6, 8)}.`] }),
    manZone({ f: canonique(-.5, 1, 32), k: 14, objet: 'drone', ecrit: texCan(-.5, 1, 32), v0: [-2, 4], c: 'turquoise', cons: 'Le drone d\u2019Elio vole à <b>14 m</b> et filme vers le bas. Où la fusée est-elle <b>en dessous de 14 m</b> : $f(x)<14$ ?', note: 'Cette fois, le drone filme <b>à l\u2019extérieur</b> des deux pinces.', indice: 'Les limites se cherchent pareil : $f(x)=14$. Ensuite, demande-toi où la fusée est basse : au milieu, ou sur les bords ?', bravo: ['elio', 'joie', 'Je filme le départ et la chute. $f(x)<14$ avant $-5$ et après $7$ : $x\\in\\,]{-\\infty}\\,;\\,{-5}[\\,\\cup\\,]7\\,;\\,{+\\infty}[$. (Dans l\u2019eau, la formule continue, mais plus la fusée !)'] }),
    manZone({ f: { a: -.5, b: 4, c: 10 }, k: 10, ecrit: texDev({ a: -.5, b: 4, c: 10 }), c: 'rose', cons: 'Dernier voilier, mât de <b>10 m</b>. La formule est sous forme développée. Où la fusée est-elle <b>au-dessus de 10 m</b> ?', note: 'Calcule les deux limites, puis place les pinces.', indice: 'Écris $f(x)=10$, puis enlève $10$ des deux côtés. Il reste deux termes : mets $x$ en facteur.', bravo: ['maud', 'joie', `Les $10$ se sont annulés : $x(-0{,}5x+4)=0$, un produit nul. ${sol(10, 0, 8)}.`] })],
  fin: [['maud', 'joie', 'Pas un mât roussi. Tu as ma confiance, et je ne la donne pas souvent.']],
};

/* ---------- 6 et 7 ---------- */
const M6 = { titre: 'Le direct', phrase: 'Le public commande, en musique', intro: [['elio', 'joie', 'On passe en direct ! Le public désigne un endroit. Tu as trois fusées chargées, trois formules : touche **la bonne** avant que la barre soit vide. Tout se lit, rien ne se calcule.']], manches: [j => direct(j)], fin: [['elio', 'joie', 'Quelle énergie ! Le port n\u2019a jamais fait autant de bruit.']] };
const M7 = { titre: 'Le bouquet final', phrase: 'Compose ton spectacle, puis regarde-le', intro: [['salome', 'calme', 'Le dernier tableau est pour toi. Cinq commandes à remplir. À chaque fois, choisis **la forme** qui t\u2019arrange, canonique ou factorisée, puis tes nombres.']], manches: [0, 1, 2, 3, 4].map(i => j => composer(j, i)).concat([j => spectacle(j)]), fin: [['salome', 'joie', 'Trente ans que je tire des fusées, et j\u2019ai eu la gorge serrée. La prochaine fois, c\u2019est moi qui serai ton assistante.']], spectacle };
export const MISSIONS = { 1: M1, 2: M2, 3: M3, 4: M4, 5: M5, 6: M6, 7: M7 };
for (const n in MISSIONS) MISSIONS[n].notion = CAHIER[n].notion;
for (const M of Object.values(MISSIONS)) for (const L of [M.intro, M.fin]) L.forEach(p => { p[2] = p[2].replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>'); });
