/* moteur.js — Le train du jour : les règles et la fabrication des énigmes. Aucun affichage ici.
   Une énigme ne dépend que de la date et de la classe : toute la classe a la même, sans rien stocker en ligne. */
export const L = 7, H = 5;
export const CLASSES = ['6e', '5e', '4e', '3e'];
const cle = (x, y) => y * L + x;
export const voisines = (a, b) => Math.abs(a % L - b % L) + Math.abs((a / L | 0) - (b / L | 0)) === 1;

/* Tirage au sort toujours identique pour un même texte */
export function hasard(txt) {
  let h = 1779033703; for (const c of txt) { h = Math.imul(h ^ c.charCodeAt(0), 3432918353); h = h << 13 | h >>> 19; }
  const f = () => { h = h + 0x6D2B79F5 | 0; let t = Math.imul(h ^ h >>> 15, 1 | h); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  f.ent = (a, b) => a + Math.floor(f() * (b - a + 1)); f.un = t => t[Math.floor(f() * t.length)];
  f.mele = t => { const r = t.slice(); for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(f() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };
  return f;
}

/* ── Ce qui se passe dans une gare ──
   +n et -n : des passagers montent ou descendent ; *n : le nombre est multiplié
   d a/b : une fraction des passagers descend ; p% : un pourcentage descend ; e% : évolution en pourcentage */
export function appliquer(v, g) {
  let r;
  if (g.k === '+') r = v + g.n; else if (g.k === '-') r = v - g.n; else if (g.k === '*') r = v * g.n;
  else if (g.k === 'd') r = v - v * g.a / g.b; else if (g.k === 'p') r = v - v * g.n / 100; else r = v + v * g.n / 100;
  const q = Math.round(r); if (Math.abs(q - r) > 1e-9) return { rate: 'partage' }; if (q < 0) return { rate: 'vide' }; return { v: q };
}
const DESC = {
  '6e': [['+', [3, 4, 5, 6, 7, 8, 9, 10, 12, 15]], ['-', [2, 3, 4, 5, 6, 7, 8, 9, 10]], ['*', [2, 2, 3]], ['d', [[1, 2], [1, 2], [1, 3], [1, 4]]]],
  '5e': [['+', [4, 5, 6, 7, 8, 9, 11, 12, 15, 18]], ['-', [3, 4, 5, 6, 7, 8, 9, 12]], ['*', [2, 3, 4]], ['d', [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [1, 5]]]],
  '4e': [['+', [5, 6, 8, 9, 12, 14, 15, 18, 20]], ['-', [4, 5, 6, 7, 8, 9, 12, 15]], ['*', [2, 3]], ['d', [[1, 3], [2, 3], [3, 4], [2, 5], [1, 6]]], ['p', [50, 25, 10, 20, 75]]],
  '3e': [['+', [6, 8, 9, 12, 15, 18, 20, 24]], ['-', [5, 6, 8, 9, 12, 15, 18]], ['d', [[1, 3], [2, 3], [3, 5], [1, 6]]], ['e', [20, -20, 50, -40, 25, -25, 10, -10, 30]], ['e', [20, -20, 50, 25, -50, -30]]]
};
function gare(h, c) { const [k, t] = h.un(DESC[c]), x = h.un(t); return k === 'd' ? { k, a: x[0], b: x[1] } : { k, n: x }; }
const meme = (a, b) => a.k === b.k && a.n === b.n && a.a === b.a && a.b === b.b;

/* Lundi, et le dimanche si l'élève choisit ce voyage : gares, gares utiles au moins, trajets possibles au moins */
const SEMAINE = { 0: [6, 4, 24], 1: [6, 3, 20] };

export function parcourir(e, chemin) { // l'histoire du trajet, gare après gare
  let v = e.depart; const H = [];
  for (const c of chemin) { const g = e.gares[c]; if (!g) continue; const r = appliquer(v, g); H.push({ c, g, avant: v, apres: r.v, rate: r.rate }); if (r.rate) return { H, rate: r.rate }; v = r.v; }
  return { H, v };
}

export function toutes(e, max) { // chaque suite de gares possible, avec le plus court chemin trouvé
  const V = new Map(), pris = new Uint8Array(L * H), bloque = new Uint8Array(L * H); e.obstacles.forEach(o => { bloque[o.c] = 1; }); let n = 0, trop = false; const ch = [], S = [];
  const voir = c => {
    if (trop) return; pris[c] = 1; ch.push(c); const g = e.gares[c]; if (g) S.push(c);
    if (c === e.b) { if (++n > max) trop = true; const k = S.join(','), d = V.get(k); if (!d || d.length > ch.length) V.set(k, ch.slice()); }
    else { const x = c % L, y = c / L | 0; if (x < L - 1 && !pris[c + 1] && !bloque[c + 1]) voir(c + 1); if (y && !pris[c - L] && !bloque[c - L]) voir(c - L); if (y < H - 1 && !pris[c + L] && !bloque[c + L]) voir(c + L); if (x && !pris[c - 1] && !bloque[c - 1]) voir(c - 1); }
    pris[c] = 0; ch.pop(); if (g) S.pop();
  };
  voir(e.a); return trop ? null : V;
}

/* Un plateau : départ à gauche, arrivée à droite, des gares variées et des obstacles */
export function plan(h, classe, nb) {
  const a = cle(0, h.ent(0, H - 1)), b = cle(L - 1, h.ent(0, H - 1)), libres = h.mele([...Array(L * H).keys()].filter(c => c !== a && c !== b && !voisines(c, a) && !voisines(c, b)));
  const e = { a, b, gares: {}, obstacles: [] }, G = [];
  for (const c of libres) { if (G.length === nb) break; if (G.some(d => voisines(c, d))) continue; let g; do g = gare(h, classe); while (G.some(d => meme(e.gares[d], g))); e.gares[c] = g; G.push(c); }
  if (G.length < nb || new Set(G.map(c => e.gares[c].k)).size < 3) return null;
  e.obstacles = libres.filter(c => !e.gares[c]).slice(0, h.ent(7, 10)).map(c => ({ c, t: h.ent(0, 99) })); return e;
}

export function enigme(date, classe) { // date : 'AAAA-MM-JJ'
  const h = hasard('train ' + date + ' ' + classe), [nb, mini, varies] = SEMAINE[new Date(date + 'T12:00:00').getDay()];
  for (let essai = 0; essai < 3000; essai++) {
    const e = plan(h, classe, nb); if (!e) continue; Object.assign(e, { date, classe });
    const V = toutes(e, 12000); if (!V || V.size < varies) continue;
    for (let t = 0; t < 12; t++) {
      e.depart = h.ent(classe === '6e' ? 6 : 10, classe === '6e' ? 24 : classe === '3e' ? 60 : 40);
      const R = new Map(); let justes = 0;
      for (const [k, ch] of V) { const r = parcourir(e, ch); if (r.rate) continue; justes++; (R.get(r.v) || R.set(r.v, []).get(r.v)).push({ k, ch, v: r.v, n: k ? k.split(',').length : 0, H: r.H }); }
      if (justes < varies * .6) continue;
      const C = [...R.values()].filter(l => l.length <= 2 && l.every(s => s.n >= mini) && l[0].v !== e.depart && l[0].v > 4 && l[0].v <= (classe === '6e' ? 99 : 199) && l.every(s => s.H.some(x => x.g.k !== '+' && x.g.k !== '-') && s.H.every(x => x.apres > 0 && x.apres <= 240)));
      if (!C.length) continue;
      const c = h.un(C), ordre = l => l.length; c.sort((p, q) => p.ch.length - q.ch.length || ordre(p.ch) - ordre(q.ch));
      e.arrivee = c[0].v; e.solution = c[0].ch; e.nb = c[0].n; e.trajets = V.size; e.justes = c.length; e.valables = justes;
      return e;
    }
  }
  return null;
}
