/* moteur.js — Suivez la flèche ! : les règles du jeu, sans aucun affichage (les tests s'en servent aussi).
   Une règle pour tous les animaux : « je marche tout droit ; si je me cogne, je fais demi-tour ».
   C'est le terrain qu'on programme, pas l'animal.

   Terrain (une lettre par case) :  '.' sol   ' ' eau   'A' arbre   'R' rocher
   Panneau : { t:'fleche', d }              tout le monde tourne
             { t:'couleur', d, e }          seule l'espèce e obéit
             { t:'bascule', d }             se retourne après chaque passage
             { t:'saut' }                   trampoline : saute par-dessus la case suivante
   d : 0 haut, 1 droite, 2 bas, 3 gauche */
export const DIRS = [[-1, 0], [0, 1], [1, 0], [0, -1]];
export const cle = (r, c) => r + ',' + c;

export function lire(niv) {
  const g = niv.g, h = g.length, w = Math.max(...g.map(l => l.length)), sol = {}, obstacles = {};
  for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) {
    const k = g[r][c] || ' '; if (k === ' ') continue;
    sol[cle(r, c)] = true; if (k === 'A' || k === 'R') obstacles[cle(r, c)] = k;
  }
  const index = (L = []) => Object.fromEntries(L.map((o, i) => [cle(o.r, o.c), { ...o, i }]));
  return { w, h, sol, obstacles, tuyaux: niv.tuyaux || [], maisons: index(niv.maisons), etoiles: index(niv.etoiles), boutons: index(niv.boutons), barrieres: index(niv.barrieres), fixes: niv.fixes || {} };
}

export function neuf(m, poses = {}) {
  const panneaux = {}; for (const [k, p] of [...Object.entries(m.fixes), ...Object.entries(poses)]) panneaux[k] = { ...p };
  const betes = []; let id = 0;
  for (const t of m.tuyaux) t.file.forEach((e, i) => betes.push({ id: id++, e, r: t.r, c: t.c, d: t.d, sort: (t.retard || 0) + i * (t.ecart || 1), etat: 'attend' }));
  return { t: 0, panneaux, betes, appuis: 0, dedans: {}, etoiles: {}, ordre: [], vus: new Set() };
}
const libre = (m, s, r, c, b) => {
  const k = cle(r, c); if (m.obstacles[k]) return false;
  if (m.barrieres[k] && s.appuis < m.barrieres[k].n) return false;
  if (m.tuyaux.some(t => t.r === r && t.c === c)) return false;
  const h = m.maisons[k]; if (h) { if (h.e && h.e !== b.e) return false; if (h.n && (s.dedans[k] || 0) >= h.n) return false; }
  return true;
};

/* Un battement : chaque animal fait une chose. Renvoie ce qui s'est passé, pour l'animation. */
export function battre(m, s, lirePanneau) {
  const faits = []; s.t++;
  for (const b of s.betes) {
    if (b.etat === 'attend') { if (s.t <= b.sort) continue; b.etat = 'marche'; }
    if (b.etat !== 'marche') continue;
    const k0 = cle(b.r, b.c), p = lirePanneau ? lirePanneau(k0, b) : s.panneaux[k0]; let saut = false;
    // on obéit au panneau de la case où l'on est
    if (p && !b.lu) {
      if (p.t === 'fleche' || p.t === 'bascule' || (p.t === 'couleur' && p.e === b.e)) { if (b.d !== p.d) faits.push({ k: 'tourne', b, d: p.d }); b.d = p.d; }
      if (p.t === 'bascule') { p.d = (p.d + 2) % 4; faits.push({ k: 'bascule', case: k0, d: p.d }); }
      b.lu = true;
    }
    if (p && p.t === 'saut') saut = true;
    const n = saut ? 2 : 1, r = b.r + DIRS[b.d][0] * n, c = b.c + DIRS[b.d][1] * n;
    if (!libre(m, s, r, c, b)) { b.d = (b.d + 2) % 4; faits.push({ k: 'cogne', b, saut }); continue; }
    faits.push({ k: saut ? 'saute' : 'avance', b, de: [b.r, b.c], a: [r, c] });
    b.r = r; b.c = c; b.lu = false; const k = cle(r, c);
    if (!m.sol[k]) { b.etat = 'eau'; faits.push({ k: 'plouf', b }); continue; }
    if (m.maisons[k]) { b.etat = 'rentre'; s.dedans[k] = (s.dedans[k] || 0) + 1; s.ordre.push(b.e); faits.push({ k: 'rentre', b, case: k }); continue; }
    if (m.etoiles[k] && !s.etoiles[k]) { s.etoiles[k] = true; faits.push({ k: 'etoile', b, case: k }); }
    if (m.boutons[k]) { s.appuis++; faits.push({ k: 'bouton', b, case: k, n: s.appuis }); }
  }
  return faits;
}
const photo = s => s.betes.map(b => b.etat[0] + b.r + b.c + b.d + (b.lu ? 1 : 0)).join('|') + '#' + Object.values(s.panneaux).map(p => p.d).join('') + '#' + Math.min(s.appuis, 99) + '#' + Object.keys(s.etoiles).length;

/* Où en est-on ?  null : ça continue ; sinon { ok, cause } */
export function bilan(niv, m, s) {
  const L = s.betes, marche = L.filter(b => b.etat === 'marche' || b.etat === 'attend').length, eau = L.filter(b => b.etat === 'eau');
  const faux = L.find(b => b.etat === 'rentre' && niv.interdit && niv.interdit.e === b.e && !m.maisons[cle(b.r, b.c)].e);
  if (faux) return { ok: false, cause: 'interdit' };
  if (niv.ordre && s.ordre.some((e, i) => e !== niv.ordre[i])) return { ok: false, cause: 'ordre' };
  const perdus = eau.filter(b => !(niv.baignade && niv.baignade.includes(b.e))), mal = L.find(b => b.etat === 'rentre' && niv.baignade && niv.baignade.includes(b.e));
  if (!marche && !perdus.length && !mal) return { ok: true };
  let boucle = s.t > 400;
  if (marche && L.every(b => b.etat !== 'attend')) { const p = photo(s); if (s.vus.has(p)) boucle = true; s.vus.add(p); }
  if (marche && !boucle) return null;
  return perdus.length ? { ok: false, cause: 'eau', n: perdus.length } : mal ? { ok: false, cause: 'baignade' } : { ok: false, cause: 'boucle' };
}
export function jouer(niv, poses = {}, m = lire(niv)) {
  const s = neuf(m, poses); let b = null; while (!b) { battre(m, s); b = bilan(niv, m, s); }
  return { ...b, etoiles: Object.keys(s.etoiles).length, s };
}
/* Peut-on poser un panneau sur cette case ? */
export const posable = (m, k) => !!m.sol[k] && !m.obstacles[k] && !m.maisons[k] && !m.boutons[k] && !m.barrieres[k] && !m.fixes[k] && !m.etoiles[k] && !m.tuyaux.some(t => cle(t.r, t.c) === k);
/* Les étoiles d'un niveau à panneaux : réussi, étoile du terrain ramassée, pas de panneau en trop. */
export const noter = (niv, m, res, poses) => res.ok ? [true, !Object.keys(m.etoiles).length || res.etoiles === Object.keys(m.etoiles).length, Object.keys(poses).length <= niv.court] : [false, false, false];
