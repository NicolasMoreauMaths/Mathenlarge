// Les règles : ce que montre l'affiche, ce qui est vrai, ce que le public en pense. Aucun dessin ici.
export const nb = (x, d = 2) => (Math.round(x * 10 ** d) / 10 ** d).toLocaleString('fr-FR', { maximumFractionDigits: d }).replace(/\u202f/g, '\u00a0');
export const lire = s => { s = String(s ?? '').replace(/[\s\u00a0]/g, '').replace(',', '.'); return s === '' || isNaN(+s) ? null : +s; };
export const somme = L => L.reduce((a, b) => a + b, 0);
export const moyenne = L => somme(L) / L.length;
export const mediane = L => { const t = [...L].sort((a, b) => a - b), n = t.length; return n % 2 ? t[(n - 1) / 2] : (t[n / 2 - 1] + t[n / 2]) / 2; };
export const tri = L => [...L].sort((a, b) => a - b);
const suite = (a, b, p) => { const r = []; for (let x = a; x <= b + 1e-9; x += p) r.push(+x.toFixed(6)); return r; };

// Tous les états qu'un outil permet (pour vérifier que chaque commande est faisable).
export const etats = {
  axe: t => suite(0, t.max ?? Math.min(...t.d.vals) - t.d.pas, t.d.pas).flatMap(m => (t.d.unites || [0]).map(u => ({ m, u }))),
  echelle: t => t.d.unites.map(u => ({ u })),
  fenetre: t => t.d.vals.flatMap((_, a) => t.d.vals.map((_, b) => ({ a, b }))).filter(e => e.b > e.a),
  resume: t => t.d.choix.flatMap(q => (t.d.invite ? suite(0, t.d.invite, 5) : [0]).map(x => ({ q, x }))),
  image: t => suite(1, t.d.maxH, .5).map(h => ({ h })),
  mots: t => t.d.cartes.map((_, k) => ({ k })),
  classes: t => { const R = [], n = t.d.bornes, go = (L, i) => { if (L.length === n) return R.push({ s: L }); for (let x = i; x < 20; x++) go([...L, x], x + 1); }; go([], 1); return R; },
  micros: t => { const R = [], T = t.d.total; for (let a = 0; a <= T; a++) for (let b = 0; a + b <= T; b++) R.push({ n: [a, b, T - a - b] }); return R; },
  enquete: t => t.d.zones.map(z => ({ z: z.id })),
};
// Ce que donne une impression : nombres faux, puis ce que le public pense.
export function juger(t, e, champs) {
  const v = t.vrai(e), faux = [];
  v.forEach((x, i) => { const c = lire(champs[i]); if (c === null || Math.abs(c - x) > (t.tol ?? .011)) faux.push({ i, vide: c === null, x, c }); });
  const avis = t.juge(e);
  return { faux, avis, ok: !faux.length && avis.every(a => a.ok) };
}
export const solutions = t => etats[t.o](t).filter(e => t.juge(e).every(a => a.ok));

// ── Fabriques, partagées par les affaires et la rotative ──
const P = 'presses', M = 'mefiants', A = 'atelier';
export const avis = (qui, ok, mot) => ({ qui, ok, mot });
export const classesDe = (L, s) => { const b = [0, ...s, 20.001]; return b.slice(1).map((h, i) => L.filter(x => x >= b[i] && x < h).length); };

export function axe({ noms, vals, pas, min, max = Infinity, quoi, ...r }) {
  const [a, b] = vals, rap = e => (b - e.m) / (a - e.m);
  return { o: 'axe', d: { noms, vals, pas }, e0: { m: 0, u: 0 }, tol: .051, buts: [`La barre « ${noms[1]} » doit avoir l’air entre ${nb(min)} et ${nb(max)} fois plus haute que l’autre.`, 'Au-delà, les méfiants sortent leur règle.', 'Calcule cet effet avant d’imprimer, arrondi au dixième.'],
    phrase: [`${noms[1]} : `, 0, ` ${quoi} de plus !`], calcul: ['La barre a l’air ', 1, ' fois plus haute.'], vrai: e => [b - a, rap(e)],
    comment: e => ['C’est un écart : le plus grand nombre moins le plus petit.', `Ton axe commence à ${nb(e.m)}. Les hauteurs dessinées sont donc ${nb(b)} − ${nb(e.m)} et ${nb(a)} − ${nb(e.m)}. Calcule-les, puis divise la grande par la petite.`],
    juge: e => [avis(P, rap(e) >= min - 1e-9, `La barre a l’air ${nb(rap(e))} fois plus haute : trop peu pour les pressés. Il faut au moins ${nb(min)} fois.`), avis(M, rap(e) <= max + 1e-9, `La barre a l’air ${nb(rap(e))} fois plus haute : les méfiants ne te croient plus. Au plus ${nb(max)} fois.`)],
    bilan: e => ({ vu: '×' + nb(rap(e)), vrai: '×' + nb(b / a), mot: `L’axe commence à ${nb(e.m)} : on ne voit que le haut des barres.` }),
    aide: ['Hauteur dessinée d’une barre = sa valeur moins le début de l’axe.', `Essaie un début d’axe, calcule les deux hauteurs, puis divise la grande par la petite. Exemple : si l’axe commence à ${nb(Math.round(a / 2 / pas) * pas)}, les hauteurs sont ${nb(a - Math.round(a / 2 / pas) * pas)} et ${nb(b - Math.round(a / 2 / pas) * pas)}.`], ...r };
}
export function image({ noms, vals, min = 0, max = 99, maxH = 5, honnete, ...r }) {
  const k = vals[1] / vals[0];
  return { o: 'image', d: { noms, vals, maxH }, e0: { h: 1 }, phrase: honnete ? ['En vrai : ', 0, ' fois plus de ventes.'] : ['Ventes : ', 0, ' fois plus !'], calcul: honnete ? null : ['Le grand dessin couvre ', 1, ' fois plus de carreaux.'],
    vrai: e => honnete ? [k] : [k, e.h * e.h], comment: ['Divise les ventes du grand par les ventes du petit.', 'Compte les carreaux couverts par les deux cadres, puis divise. La largeur grandit en même temps que la hauteur.'],
    juge: e => honnete ? [avis(M, Math.abs(e.h * e.h - k) < .01, `Ton grand dessin couvre ${nb(e.h * e.h)} fois plus de carreaux, mais les ventes ne sont que ${nb(k)} fois plus grandes.`)]
      : [avis(P, e.h * e.h >= min - 1e-9, `Ton dessin couvre ${nb(e.h * e.h)} fois plus de carreaux. Il en faut au moins ${nb(min)}.`), avis(M, e.h <= k + 1e-9 && e.h * e.h <= max, e.h > k ? `Ton dessin est ${nb(e.h)} fois plus haut, mais les ventes ne sont que ${nb(k)} fois plus grandes.` : `Ton dessin couvre ${nb(e.h * e.h)} fois plus de carreaux. C’est trop : au plus ${nb(max)}.`)],
    bilan: e => ({ vu: '×' + nb(e.h * e.h), vrai: '×' + nb(k), mot: honnete ? 'La surface dessinée suit enfin les ventes.' : `Hauteur ×${nb(e.h)}, largeur ×${nb(e.h)} : la surface est multipliée par ${nb(e.h)} × ${nb(e.h)}.` }), ...r };
}
export function micros({ lieux, total = 10, min, max, chacun, ...r }) {
  const pour = e => somme(e.n.map((n, i) => n * lieux[i].pour)) / total, N = somme(lieux.map(l => l.hab)), vrai = somme(lieux.map(l => l.hab * l.pour)) / N;
  return { o: 'micros', d: { lieux, total }, e0: { n: [0, 0, 0] }, phrase: [0, ' % des personnes interrogées disent oui.'], vrai: e => [pour(e)], comment: [`Dans chaque lieu, calcule combien de personnes disent oui (un micro = 10 personnes). Additionne, puis ramène à 100.`],
    juge: e => [avis(A, somme(e.n) === total, `Place tes ${total} micros.`), ...(min ? [avis(P, pour(e) >= min, `Seulement ${nb(pour(e))} % de oui. Il en faut au moins ${min} %.`)] : []), ...(max ? [avis(P, pour(e) <= max, `Encore ${nb(pour(e))} % de oui. Il en faut au plus ${max} %.`)] : []),
      avis(M, e.n.every(n => n >= chacun), `Il faut au moins ${chacun} micro${chacun > 1 ? 's' : ''} dans chaque lieu, sinon les méfiants le voient.`)],
    bilan: e => ({ vu: nb(pour(e)) + ' %', vrai: nb(vrai) + ' %', mot: 'Les réponses sont vraies. Mais tu as choisi à qui poser la question.' }), ...r };
}
