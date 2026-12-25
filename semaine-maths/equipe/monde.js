/* La géométrie de l'énigme du reflet : tirages, miroir, trajet de la lumière. Aucun affichage ici.
   Tout sort d'un seul nombre (la graine) : les écrans d'une même équipe tirent donc la même partie sans se l'envoyer.
   Quadrillage : colonnes A à K (x de 0 à 10), lignes 1 à 9 de bas en haut (y de 0 à 8). */
(function (racine) {
  'use strict';
  const NX = 10, NY = 8, BORD = .7, R_ENCRE = .62, R_AMPOULE = .3, FRANC = .37, PRES = 1.2;
  const nom = (x, y) => 'ABCDEFGHIJK'[x] + (y + 1), dedans = (x, y) => x >= 0 && y >= 0 && x <= NX && y <= NY;
  function hasard(graine) { let a = graine >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const entre = (r, a, b) => a + Math.floor(r() * (b - a + 1)), pgcd = (a, b) => b ? pgcd(b, a % b) : Math.abs(a);

  /* Le miroir : V (vertical, x = c), H (horizontal, y = c), M (monte, y = x + c), D (descend, y = -x + c) */
  const cote = (m, x, y) => m.t === 'V' ? x - m.c : m.t === 'H' ? y - m.c : m.t === 'M' ? y - x - m.c : y + x - m.c;
  const ecart = (m, x, y) => Math.abs(cote(m, x, y)) / (m.t === 'V' || m.t === 'H' ? 1 : Math.SQRT2);
  const reflet = (m, x, y) => m.t === 'V' ? [2 * m.c - x, y] : m.t === 'H' ? [x, 2 * m.c - y] : m.t === 'M' ? [y - m.c, x + m.c] : [m.c - y, m.c - x];
  /* les deux bouts du miroir, au bord de la pièce */
  function bouts(m) {
    const a = -BORD, X = NX + BORD, Y = NY + BORD; if (m.t === 'V') return [[m.c, a], [m.c, Y]]; if (m.t === 'H') return [[a, m.c], [X, m.c]];
    const f = m.t === 'M' ? x => x + m.c : x => m.c - x, g = m.t === 'M' ? y => y - m.c : y => m.c - y, p = [];
    for (const x of [a, X]) if (f(x) >= a && f(x) <= Y) p.push([x, f(x)]);
    for (const y of [a, Y]) if (g(y) > a && g(y) < X) p.push([g(y), y]);
    return p.slice(0, 2);
  }

  const distSeg = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy, t = l ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l)) : 0; return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy); };
  function sortie(p, d) { let t = Infinity; if (d[0]) t = Math.min(t, ((d[0] > 0 ? NX + BORD : -BORD) - p[0]) / d[0]); if (d[1]) t = Math.min(t, ((d[1] > 0 ? NY + BORD : -BORD) - p[1]) / d[1]); return t; }
  function dansEncre(e, a, b) {   /* où l'encre arrête le segment, ou null */
    if (!e || distSeg(e, a, b) >= R_ENCRE) return null;
    const dx = b[0] - a[0], dy = b[1] - a[1], fx = a[0] - e[0], fy = a[1] - e[1], A = dx * dx + dy * dy, B = 2 * (fx * dx + fy * dy), C = fx * fx + fy * fy - R_ENCRE * R_ENCRE, q = B * B - 4 * A * C;
    const t = Math.max(0, (-B - Math.sqrt(Math.max(0, q))) / (2 * A)); return [a[0] + t * dx, a[1] + t * dy];
  }
  /* Le trajet de la lumière quand on vise le point (x, y) depuis la lampe.
     fin : gagne | rate (rebond ailleurs) | encre1 (avant le miroir) | encre2 (après) | sans (n'a pas touché le miroir) */
  function tirer(s, x, y) {
    const L = s.lampe, d = [x - L[0], y - L[1]], u = cote(s.miroir, L[0], L[1]), v = cote(s.miroir, x, y), bord = sortie(L, d), t = u === v ? Infinity : u / (u - v);
    const touche = t > 0 && t <= bord, I = touche ? [L[0] + t * d[0], L[1] + t * d[1]] : [L[0] + bord * d[0], L[1] + bord * d[1]];
    const e1 = dansEncre(s.encre, L, I); if (e1) return { fin: 'encre1', leg1: [L, e1] };
    if (!touche) return { fin: 'sans', leg1: [L, I] };
    const Lr = reflet(s.miroir, L[0], L[1]), d2 = [I[0] - Lr[0], I[1] - Lr[1]], k = sortie(I, d2), F = [I[0] + k * d2[0], I[1] + k * d2[1]];
    const e2 = dansEncre(s.encre, I, F), B = s.ampoule, bout = e2 || F;
    if (distSeg(B, I, bout) < R_AMPOULE) return { fin: 'gagne', leg1: [L, I], leg2: [I, B] };
    return { fin: e2 ? 'encre2' : 'rate', leg1: [L, I], leg2: [I, bout], frole: distSeg(B, I, bout) < .55, ecart: distSeg(B, I, bout) };
  }

  function tirerMiroir(r, types) {
    const t = types[entre(r, 0, types.length - 1)];
    return { t, c: t === 'V' ? entre(r, 4, 6) : t === 'H' ? entre(r, 3, 5) : t === 'M' ? entre(r, -3, 1) : entre(r, 7, 11) };
  }
  /* Une ampoule à rallumer. Le bon point est le symétrique de l'ampoule. Un ou deux autres, loin de lui mais presque dans
     la même direction, envoient aussi la lumière sur l'ampoule : c'est vrai en physique, donc on l'accepte. */
  const TYPES = [['V', 'H'], ['M', 'D'], ['M', 'D']];
  function manche(graine, k) {
    const r = hasard(graine + 101 * (k + 1)); let autres = TYPES[k];
    if (k === 2) { const avant = manche(graine, 1).miroir.t; autres = [avant === 'M' ? 'D' : 'M']; }
    for (let n = 0; n < 60000; n++) {
      const m = tirerMiroir(r, autres), L = [entre(r, 0, NX), entre(r, 0, NY)], B = [entre(r, 0, NX), entre(r, 0, NY)];
      const u = cote(m, L[0], L[1]), v = cote(m, B[0], B[1]); if (u * v <= 0 || ecart(m, L[0], L[1]) < 1.2 || ecart(m, B[0], B[1]) < 1.2) continue;
      if (Math.hypot(L[0] - B[0], L[1] - B[1]) < 3.4) continue;
      const V = reflet(m, B[0], B[1]); if (!dedans(V[0], V[1])) continue;
      const dx = V[0] - L[0], dy = V[1] - L[1]; if (!dx || !dy || pgcd(dx, dy) !== 1) continue;
      const s = { miroir: m, lampe: L, ampoule: B, reflet: V, encre: [(L[0] + B[0]) / 2, (L[1] + B[1]) / 2] };
      if (ecart(m, s.encre[0], s.encre[1]) < R_ENCRE + .2) continue;
      if (tirer(s, V[0], V[1]).fin !== 'gagne') continue;
      let bons = 0, voisin = false;
      for (let x = 0; x <= NX && !voisin; x++) for (let y = 0; y <= NY; y++) {
        if (x === L[0] && y === L[1]) continue; const f = tirer(s, x, y), d = Math.hypot(x - V[0], y - V[1]);
        if (f.fin === 'gagne') bons++; if (d && ((d < 2.3 && f.fin === 'gagne') || (d < PRES && f.ecart < FRANC))) { voisin = true; break; }   /* près du bon point, un tir raté doit se voir nettement */
      }
      if (!voisin && bons <= 3) return s;
    }
    throw new Error('tirage impossible');
  }

  /* Un morceau du trajet : quatre gouttes d'encre et leurs symétriques. « faux » : la goutte déplacée { k, x, y }, ou null */
  function morceau(graine, sorte) {
    const r = hasard(graine + 7001 + sorte * 977);
    for (;;) {
      const m = tirerMiroir(r, ['M', 'D', 'V', 'H']), g = [], i = [], pris = {}; let essais = 0;
      while (g.length < 4 && essais++ < 300) {
        const x = entre(r, 0, NX), y = entre(r, 0, NY), v = reflet(m, x, y); if (!dedans(v[0], v[1]) || cote(m, x, y) * (g.length ? cote(m, g[0][0], g[0][1]) : 1) <= 0 || ecart(m, x, y) < .9) continue;
        if (g.some(q => Math.hypot(q[0] - x, q[1] - y) < 1.4)) continue;
        g.push([x, y]); i.push(v); pris[x + ',' + y] = pris[v[0] + ',' + v[1]] = 1;
      }
      if (g.length === 4) return { miroir: m, gouttes: g, images: i, pris };
    }
  }
  const libre = (mo, k, x, y) => dedans(x, y) && cote(mo.miroir, x, y) !== 0 && !mo.gouttes.some(q => q[0] === x && q[1] === y) && !mo.images.some((q, j) => j !== k && q[0] === x && q[1] === y);
  function truquer(graine, mo, sorte) {   /* un faux crédible : une case à côté */
    const r = hasard(graine + 9001 + sorte * 31);
    for (;;) { const k = entre(r, 0, 3), q = mo.images[k], d = [[1, 0], [-1, 0], [0, 1], [0, -1]][entre(r, 0, 3)], x = q[0] + d[0], y = q[1] + d[1]; if (libre(mo, k, x, y)) return { k, x, y }; }
  }
  const avecFaux = (mo, f) => mo.images.map((q, k) => f && f.k === k ? [f.x, f.y] : q);
  const complice = (graine, nb) => Math.floor(hasard(graine + 31)() * nb), pirateAgit = graine => hasard(graine + 57)() < .5;

  /* Les missions secrètes sans danger : une différente par joueur */
  const MISSIONS = ['Fais dire le mot « perpendiculaire » à quelqu’un de ton équipe, sans le dire toi-même.', 'Fais dire le mot « milieu » à quelqu’un de ton équipe, sans le dire toi-même.', 'Fais dire le mot « symétrique » à quelqu’un de ton équipe, sans le dire toi-même.',
    'Fais compter des carreaux à voix haute à quelqu’un de ton équipe.', 'Fais dire « Tu es sûr ? » ou « T’es sûr ? » à quelqu’un de ton équipe.', 'Glisse le mot « lanterne » dans une phrase, sans que personne ne le remarque.'];
  function missions(graine) { const r = hasard(graine + 83), l = MISSIONS.slice(); for (let i = l.length - 1; i > 0; i--) { const j = entre(r, 0, i); [l[i], l[j]] = [l[j], l[i]]; } return l.slice(0, 3); }

  /* Qui voit quoi : à chaque ampoule, les places tournent */
  function roles(nb, k) {
    if (k === 3) return nb === 3 ? { lampe: 0, plan: 1, miroir: 2 } : { lampe: 1, plan: 1, miroir: 0 };
    return nb === 3 ? { lampe: k % 3, plan: (k + 1) % 3, miroir: (k + 2) % 3 } : { lampe: k % 2, plan: k % 2, miroir: (k + 1) % 2 };
  }
  const api = { NX, NY, BORD, R_ENCRE, nom, dedans, cote, ecart, reflet, bouts, tirer, manche, morceau, libre, truquer, avecFaux, complice, pirateAgit, missions, roles };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else racine.Monde = api;
})(this);
