/* Toutes les façons de réussir un niveau « poser », du terrain vide au stock entier (étoile prise ou non),
   et la question qui compte : la nouveauté du niveau est-elle obligatoire, ou peut-on s'en passer ? */
import { lire, neuf, battre, bilan, posable, cle, jouer } from '../moteur.js';
export function jouerEnDetail(n, m, poses, curieux) { // une partie, avec ce que chaque espèce a lu, cogné, pressé
  const s = neuf(m, poses), x = { p: poses, nb: Object.keys(poses).length, chocs: {}, lus: {}, parEspece: {}, qui: {}, pas: new Set(), plein: 0, t: 0 }; let b = null;
  while (!b) {
    const F = battre(m, s, (k, a) => { if (curieux && curieux(k)) x.trou ??= k; if (!a.lu && poses[k]) { x.lus[k] = (x.lus[k] || 0) + 1; x.parEspece[a.e] = (x.parEspece[a.e] || 0) + 1; (x.qui[k] ??= new Set()).add(a.id); } return s.panneaux[k]; });
    if (x.trou) return x; x.t++;
    for (const f of F) { if (f.k === 'cogne') { x.chocs[f.b.id] = (x.chocs[f.b.id] || 0) + 1; const v = [[-1, 0], [0, 1], [1, 0], [0, -1]][(f.b.d + 2) % 4]; if (m.maisons[cle(f.b.r + v[0], f.b.c + v[1])]) x.plein++; } if (f.a) x.pas.add(f.a.join()); }
    b = bilan(n, m, s);
  }
  return { ...x, ok: b.ok, cause: b.cause, etoile: Object.keys(s.etoiles).length, appuis: s.appuis, s };
}
export function toutes(n, plafond = 3e5) {
  const m = lire(n), L = []; let essais = 0;
  const va = (dec, reste) => {
    if (++essais > plafond) return; const poses = {}; for (const k in dec) if (dec[k]) poses[k] = dec[k]; const encore = reste.some(q => q.n);
    const x = jouerEnDetail(n, m, poses, k => encore && !(k in dec) && posable(m, k)); if (!x.trou) { if (x.ok) L.push(x); return; }
    va({ ...dec, [x.trou]: null }, reste);
    reste.forEach((st, i) => { if (!st.n) return; const r2 = reste.map((q, j) => j === i ? { ...q, n: q.n - 1 } : q); for (const d of st.t === 'saut' ? [0] : [0, 1, 2, 3]) va({ ...dec, [x.trou]: st.t === 'saut' ? { t: 'saut' } : { t: st.t, ...(st.e ? { e: st.e } : {}), d } }, r2); });
  };
  va({}, n.stock); return { L, abandon: essais > plafond };
}
/* La nouveauté de chaque niveau, dite en une condition que TOUTES les solutions doivent remplir. */
const bascule = (x, fois) => Object.keys(x.p).some(k => x.p[k].t === 'bascule' && x.lus[k] >= fois), a = (x, t) => Object.values(x.p).some(p => p.t === t);
/* la barrière sert-elle ? Si l'on réussit encore quand elle reste fermée pour toujours, elle n'est que du décor. */
export const utile = (x, n) => !jouer({ ...n, barrieres: n.barrieres.map(q => ({ ...q, n: 999 })) }, x.p).ok;
export const NOTION = {
  a4: ['une flèche lue par les deux bandes', x => Object.values(x.qui).some(q => q.size === x.s.betes.length)],
  b1: ['un trampoline', x => a(x, 'saut')], b3: ['un rebond pour chacun', x => !x.plein && x.s.betes.every(b => x.chocs[b.id])], b6: ['deux trampolines', x => Object.values(x.p).filter(p => p.t === 'saut').length >= 2],
  b2: ['guider aussi les éléphants', x => x.parEspece.elephant && x.parEspece.chick],
  b5: ['un détour pour le cochon', x => x.nb === 3],
  c2: ['deux flèches de couleur', x => x.nb === 2], c4: ['trois flèches de couleur', x => x.nb === 3], c5: ['la flèche du tigre', x => a(x, 'couleur')],
  d1: ['une bascule lue par tous', x => bascule(x, 4) && !x.plein], d3: ['trois bascules', x => x.nb === 3], d4: ['une bascule qui partage', x => bascule(x, 4)],
  e1: ['trois appuis', (x, n) => x.appuis >= 3 && utile(x, n)], e2: ['sept appuis', (x, n) => x.appuis >= 7 && utile(x, n)], e3: ['une bascule lue deux fois', (x, n) => bascule(x, 2) && utile(x, n)], e5: ['la barrière ouverte', (x, n) => utile(x, n)], e6: ['neuf appuis', (x, n) => utile(x, n)],
};
