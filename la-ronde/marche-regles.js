// Le marché, sans affichage. La courbe est un tarif : une liste de points [kilos, prix en euros].
import { ou, nb } from './regles.js';
export const K = 10, P = 20;
export const lu = (C, k) => k > C.at(-1)[0] + 1e-9 ? null : Math.round(ou(C, k) * 100) / 100;
export const cout = (N, k) => N.cout ? N.cout[0] + N.cout[1] * k : 0;
export const prixR = (r, k) => r.a + r.b * k;
const eu = v => (Number.isInteger(v) ? nb(v) : v.toFixed(2).replace('.', ',')) + ' €';
export { eu };

// Ce que fait un client devant ton tarif : il achète (peut-être en deux fois, s'il est malin), va chez un concurrent, ou repart.
export function vendre(N, C, c) {
  const f = lu(C, c.k); if (f === null) return { ou: 'vide', paye: 0, gain: 0, achats: [] };
  let A = [c.k], p = f;
  if (c.malin) {
    for (let a = 1; a <= c.k / 2; a++) { const u = lu(C, a), v = lu(C, c.k - a); if (u + v < p - 1e-9) { p = u + v; A = [a, c.k - a]; } }
    for (let k = c.k + 1; k <= K; k++) { const u = lu(C, k); if (u !== null && u < p - 1e-9) { p = u; A = [k]; } }
  }
  const R = (N.riv || []).map(r => [prixR(r, c.k), r]).sort((a, b) => a[0] - b[0])[0];
  if (R && R[0] < p - 1e-9 && R[0] <= (c.max ?? c.cache ?? 99)) return { ou: 'rival', r: R[1], rp: R[0], f: p, paye: 0, gain: 0, achats: [] };
  if (p > (c.max ?? c.cache ?? 99) + 1e-9) return { ou: 'non', f: p, paye: 0, gain: 0, achats: [] };
  return { ou: 'toi', f: p, seul: f, paye: p, gain: p - A.reduce((s, k) => s + cout(N, k), 0), achats: A };
}
export function journee(N, C) {
  const V = N.cl.map(c => vendre(N, C, c)), total = Math.round(V.reduce((s, v) => s + v.gain, 0) * 100) / 100;
  const faux = N.panneau ? N.cl.findIndex(c => Math.abs((lu(C, c.k) ?? -9) - ou(N.panneau, c.k)) > .01) : -1;
  const rate = V.findIndex(v => v.ou === 'vide'), parti = V.findIndex(v => v.ou !== 'toi'), perte = V.findIndex(v => v.ou === 'toi' && v.gain < -1e-9);
  let dit = null, i = -1; const c = j => N.cl[j], moins = N.cout ? 'gagné' : 'encaissé';
  if (rate >= 0) { i = rate; dit = ['Pas de prix !', `Un client veut ${c(i).k} kg, mais ta courbe s’arrête avant. Prolonge-la.`]; }
  else if (N.panneau) { if (faux >= 0) { i = faux; dit = ['Ce n’est pas ce que dit ton panneau.', `Pour ${c(i).k} kg, ta courbe dit ${eu(lu(C, c(i).k))}. Relis le panneau et refais le calcul pour ${c(i).k} kg.`]; } }
  else if (N.tous && parti >= 0) { i = parti; const v = V[i]; dit = v.ou === 'rival' ? ['Il est allé en face.', `Pour ${c(i).k} kg, tu demandes ${eu(v.f)}. ${v.r.nom} demande ${eu(v.rp)}.`] : ['Trop cher !', `Pour ${c(i).k} kg, ta courbe dit ${eu(v.f)}. ${c(i).max ? `Ce client n’a que ${eu(c(i).max)}.` : 'Ce client trouve que c’est trop.'}`]; }
  else if (total < N.gain - 1e-9) {
    const m = V.findIndex((v, j) => v.ou === 'toi' && v.achats.length > 1), g = V.findIndex((v, j) => v.ou === 'toi' && v.achats.length === 1 && v.achats[0] > N.cl[j].k);
    if (m >= 0) { i = m; const a = V[m].achats; dit = ['Le malin est passé deux fois.', `Il voulait ${c(m).k} kg, à ${eu(V[m].seul)}. Il a pris ${a[0]} kg, puis ${a[1]} kg : ${eu(V[m].paye)} en tout. Tu as gagné ${eu(total)}, il faut ${eu(N.gain)}.`]; }
    else if (g >= 0) { i = g; dit = ['Le malin en a pris plus.', `Chez toi, ${V[g].achats[0]} kg coûtent moins cher que ${c(g).k} kg. Tu as gagné ${eu(total)}, il faut ${eu(N.gain)}.`]; }
    else if (perte >= 0) { i = perte; dit = ['Tu vends à perte.', `Pour ${c(i).k} kg, tu reçois ${eu(V[i].paye)}, mais ce panier t’a coûté ${eu(cout(N, c(i).k))}. En tout, tu as ${total < 0 ? 'perdu' : moins} ${eu(Math.abs(total))} : il faut ${eu(N.gain)}.`]; }
    else { i = V.findIndex(v => v.ou !== 'toi'); dit = [`${eu(total)} : pas encore assez.`, `Il faut ${eu(N.gain)}. ` + (V.every(v => v.ou === 'toi') ? 'Tout le monde a acheté : certains auraient pu payer plus.' : i >= 0 && V[i].ou === 'rival' ? `Pour ${c(i).k} kg, tu demandes ${eu(V[i].f)}, et ${V[i].r.nom} ${eu(V[i].rp)}.` : 'Compare ce que chaque client peut payer avec ce que dit ta courbe.')]; }
  }
  return { ok: !dit, V, total, dit, i };
}

// La forme du tarif : une droite depuis zéro, une droite, ou une ligne brisée.
export const rayon = p => [[0, 0], [K, Math.round(p * K * 10) / 10]];
// Recherche du meilleur tarif (pour vérifier chaque jour, et pour fabriquer les jours au hasard).
export function meilleur(N, forme = N.forme) {
  let b = { total: -99, C: null }; const essai = C => { const J = journee({ ...N, gain: -99 }, C); if (!J.dit && J.total > b.total) b = { total: J.total, C }; return J.total - (J.dit ? 30 : 0); };
  if (forme === 'rayon') { for (let p = .1; p <= 2.001; p += .1) essai(rayon(Math.round(p * 10) / 10)); return b; }
  if (forme === 'droite') { for (let a = 0; a <= P; a++) for (let z = 0; z <= P; z++) essai([[0, a], [K, z]]); return b; }
  const X = [...new Set([0, ...N.cl.flatMap(c => c.malin ? [c.k, Math.floor(c.k / 2), Math.ceil(c.k / 2)] : [c.k]), K])].sort((a, b) => a - b);
  for (let k = 0; k < 24; k++) {
    let C = X.map(a => [a, k < 8 ? Math.min(P, Math.round(a * (k + 1) / 3 + k % 3)) : Math.floor(Math.random() * (P + 1))]), v = essai(C), mieux = true;
    while (mieux) { mieux = false; for (let i = 0; i < X.length; i++) for (let y = 0; y <= P; y++) { const D = C.map((q, j) => j === i ? [q[0], y] : q), w = essai(D); if (w > v + 1e-9) { v = w; C = D; mieux = true; } } }
  }
  return b;
}
