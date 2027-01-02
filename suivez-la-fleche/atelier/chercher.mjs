/* Cherche la plus courte solution d'un niveau : à chaque case encore indécise où un animal arrive,
   on essaie « rien » puis chaque panneau du stock. Recherche complète, du plus petit nombre de panneaux au plus grand. */
import { lire, neuf, battre, bilan, posable, cle } from '../moteur.js';
export function solutions(n, { etoile = true, max = 9, toutes = false, plafond = 4e5 } = {}) {
  const m = lire(n), nb = Object.keys(m.etoiles).length, trouve = []; let essais = 0;
  const tot = n.stock.reduce((a, s) => a + s.n, 0);
  for (let but = 0; but <= Math.min(max, tot); but++) {
    const va = (dec, reste, pose) => {
      if (trouve.length && !toutes) return; if (++essais > plafond) return;
      const poses = {}; for (const k in dec) if (dec[k]) poses[k] = dec[k];
      const s = neuf(m, poses); let b = null, trou = null;
      while (!b) {
        battre(m, s, (k, x) => { if (!trou && pose < but && !(k in dec) && posable(m, k)) trou = k; return s.panneaux[k]; });
        if (trou) break; b = bilan(n, m, s);
      }
      if (!trou) { if (b.ok && pose === but && (!etoile || Object.keys(s.etoiles).length === nb)) trouve.push(poses); return; }
      va({ ...dec, [trou]: null }, reste, pose);
      reste.forEach((st, i) => { if (!st.n) return; const r2 = reste.map((x, j) => j === i ? { ...x, n: x.n - 1 } : x); for (const d of st.t === 'saut' ? [0] : [0, 1, 2, 3]) va({ ...dec, [trou]: st.t === 'saut' ? { t: 'saut' } : st.t === 'couleur' ? { t: 'couleur', e: st.e, d } : { t: st.t, d } }, r2, pose + 1); });
    };
    va({}, n.stock, 0); if (trouve.length) return { court: but, trouve, essais, abandon: essais > plafond };
  }
  return { court: null, trouve, essais, abandon: essais > plafond };
}
export const dit = p => Object.entries(p).map(([k, v]) => k + (v.t === 'saut' ? '~' : (v.t === 'bascule' ? 'B' : v.t === 'couleur' ? v.e.slice(0, 3) : '') + '^>v<'[v.d])).join(' ');
