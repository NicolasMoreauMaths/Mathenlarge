/* ══════════════════════════════════════════════════════════════════════
   Les pastilles de positionnement (rouge, jaune, vert, bleu) sur la capture, une par discipline.
   Une pastille = une petite forme pleine (rond, carré, avec ou sans lettre) ou un cercle, d'une teinte vive,
   alignée avec d'autres d'une ligne à l'autre. Un fond de ligne, une bande, un logo ou un mot en couleur n'en sont pas.
   ══════════════════════════════════════════════════════════════════════ */
(function () {
'use strict';
const A = window.APG, mediane = L => { const s = [...L].sort((a, b) => a - b); return s.length ? s[s.length >> 1] : 0; };

/* 1 rouge, 2 jaune, 3 vert, 4 bleu, 5 autre teinte vive, 0 rien */
const NOMS = [, 'r', 'j', 'v', 'b', 'x'];
function teinte(r, g, b, photo) {
  const M = Math.max(r, g, b), m = Math.min(r, g, b), d = M - m, s = M ? d / M : 0; if (M < 70 || d < 45 || s < (photo ? .32 : .36)) return 0;
  let h = M === r ? (g - b) / d : M === g ? 2 + (b - r) / d : 4 + (r - g) / d; h = (h * 60 + 360) % 360;
  if (h < 17 || h >= 344) return s > .45 ? 1 : 0; if (h < 70) return s > .42 && M > 130 ? 2 : 0; if (h < 80) return 5; if (h < 172) return 3; if (h < 188) return 5; if (h < 252) return s > .42 ? 4 : 0; return 5;
}
/* Photo : le blanc du papier, coin par coin, pour retrouver les vraies teintes. */
function blancs(d, W, H) {
  const K = 14, B = []; for (let j = 0; j < K; j++) for (let i = 0; i < K; i++) { const L = []; for (let y = (H * j / K) | 0; y < H * (j + 1) / K; y += 4) for (let x = (W * i / K) | 0; x < W * (i + 1) / K; x += 4) { const k = (y * W + x) * 4; L.push([d[k] + d[k + 1] + d[k + 2], k]); } L.sort((a, b) => b[0] - a[0]); const k = L[Math.floor(L.length * .15)][1]; B.push([Math.max(60, d[k]), Math.max(60, d[k + 1]), Math.max(60, d[k + 2])]); }
  return (x, y) => B[Math.min(K - 1, (y * K / H) | 0) * K + Math.min(K - 1, (x * K / W) | 0)];
}

/* Les formes qui ressemblent à des pastilles */
function formes(I) {
  const { W, H, hl, photo } = I, d = I.c.getContext('2d').getImageData(0, 0, W, H).data, T = new Uint8Array(W * H), blanc = photo ? blancs(d, W, H) : null; let vifs = 0;
  if (photo) { for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { let r = 0, g = 0, b = 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const k = ((y + j) * W + x + i) * 4; r += d[k]; g += d[k + 1]; b += d[k + 2]; } const w = blanc(x, y); if (T[y * W + x] = teinte(Math.min(255, r / 9 * 245 / w[0]), Math.min(255, g / 9 * 245 / w[1]), Math.min(255, b / 9 * 245 / w[2]), 1)) vifs++; } }
  else for (let k = 0; k < T.length; k++) if (T[k] = teinte(d[k * 4], d[k * 4 + 1], d[k * 4 + 2])) vifs++;
  if (!vifs) return [];
  const min = Math.max(5, hl * .45), max = Math.max(16, hl * 3.2), vu = new Uint8Array(W * H), pile = new Int32Array(W * H), F = [];
  for (let k0 = 0; k0 < T.length; k0++) {
    if (!T[k0] || vu[k0]) continue; const c = T[k0]; let n = 0, fin = 1, x0 = W, x1 = 0, y0 = H, y1 = 0; pile[0] = k0; vu[k0] = 1; const pts = [];
    while (n < fin) { const k = pile[n++], x = k % W, y = (k / W) | 0; if (pts.length < 40000) pts.push(k); if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; for (const q of [x > 0 ? k - 1 : -1, x < W - 1 ? k + 1 : -1, y > 0 ? k - W : -1, y < H - 1 ? k + W : -1]) if (q >= 0 && !vu[q] && T[q] === c) { vu[q] = 1; pile[fin++] = q; } }
    const l = x1 - x0 + 1, h = y1 - y0 + 1; if (l < min || h < min || l > max || h > max || l / h > 1.4 || h / l > 1.4) continue;
    /* trous bouchés, rangée par rangée et colonne par colonne */
    const a = new Int32Array(h).fill(l), b = new Int32Array(h).fill(-1), e = new Int32Array(l).fill(h), f = new Int32Array(l).fill(-1); pts.forEach(k => { const x = k % W - x0, y = ((k / W) | 0) - y0; a[y] = Math.min(a[y], x); b[y] = Math.max(b[y], x); e[x] = Math.min(e[x], y); f[x] = Math.max(f[x], y); });
    let aire = 0, disque = 0, uD = 0; for (let y = 0; y < h; y++) for (let x = 0; x < l; x++) { const p = x >= a[y] && x <= b[y] && y >= e[x] && y <= f[x], D = ((x + .5 - l / 2) / (l / 2)) ** 2 + ((y + .5 - h / 2) / (h / 2)) ** 2 <= 1.02; if (p) aire++; if (p && D) disque++; if (p || D) uD++; }
    const plein = pts.length / aire, rond = disque / uD, carre = aire / (l * h); if (rond < .84 && carre < .9 || plein < .3) continue;
    F.push({ x: (x0 + x1) / 2, y: (y0 + y1) / 2, l, h, c, x0, x1, y0, y1, plein });
  }
  /* un mot en couleur : des lettres de même teinte, serrées, sur la même ligne */
  const encre = (x, y) => x >= 0 && x < W && y >= 0 && y < H && T[y * W + x];
  return F.filter(p => {
    if (p.plein > .9) return true; const e = Math.max(2, Math.round(p.l * .4)); let n = 0; for (let y = p.y0; y <= p.y1; y++) for (let i = 2; i <= e + 1; i++) { if (encre(p.x0 - i, y) === p.c) n++; if (encre(p.x1 + i, y) === p.c) n++; }
    return n < p.h * .3 && (p.plein > .55 || Math.min(p.l, p.h) >= hl * .95);
  });
}

/* Avant la lecture : on garde les pastilles alignées, et on les efface de l'encre (sinon elles se lisent « O » ou « @ »). */
A.chercherPastilles = function (I) {
  let F = formes(I); if (F.length < 2) return [];
  const t = mediane(F.filter(p => p.c !== 5).map(p => p.l)); F = F.filter(p => p.l > t * .6 && p.l < t * 1.65);
  const tol = Math.max(3, t * (I.photo ? 1.2 : .55)), G = []; [...F].sort((a, b) => a.y - b.y).forEach(p => { const g = G.filter(g => Math.abs(g.x - p.x) <= tol).sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x))[0]; if (g) { g.p.push(p); g.x = p.x; } else G.push({ x: p.x, p: [p] }); });
  const rangs = g => new Set(g.p.map(p => Math.round(p.y / (I.hl * 1.5)))).size, bons = G.filter(g => g.p.filter(p => p.c === 5).length <= .15 * g.p.length && rangs(g) >= 2), R = bons.flatMap(g => g.p.filter(p => p.c !== 5));
  /* les pastilles d'une même ligne, à côté d'une série déjà reconnue (compétences en nombre variable) */
  if (R.length) G.filter(g => !bons.includes(g)).forEach(g => g.p.forEach(p => { if (p.c !== 5 && p.plein > .55 && R.some(q => q !== p && Math.abs(q.y - p.y) < t * .4 && Math.abs(q.x - p.x) < t * 3)) R.push(p); }));
  /* une pastille posée juste après le nom : pas alignée, mais toutes pareilles */
  const libres = F.filter(p => p.plein > .9 && !R.includes(p)), tout = [...R, ...libres]; if (libres.length && !tout.some(p => p.c === 5) && tout.length >= 4 && libres.every(p => Math.abs(p.l - t) <= Math.max(1, t * .15)) && Math.max(...tout.map(p => p.x)) - Math.min(...tout.map(p => p.x)) < I.W * .3) R.push(...libres);
  const puces = G.filter(g => !bons.includes(g) && rangs(g) >= 3).flatMap(g => g.p.filter(p => p.plein > .9));      // puces de discipline : pas un positionnement, mais elles gênent la lecture
  [...R, ...puces].forEach(p => new Set([I.encre, I.libre]).forEach(E => { for (let y = Math.max(0, p.y0 - 3); y <= Math.min(I.H - 1, p.y1 + 3); y++) for (let x = Math.max(0, p.x0 - 3); x <= Math.min(I.W - 1, p.x1 + 3); x++) E[y * I.W + x] = 0; }));
  return R;
};

/* Après la lecture : une couleur par discipline. cols : [[x0, x1, titre]] ou null */
A.poserPastilles = function (P, lignes, cols) {
  if (!P.length) return; const L = lignes.filter(l => l.zone && !(l.d && l.d.pole === 'vie')); if (!L.length) return;
  let Q = P, sur = false; const col = p => cols.findIndex(c => p.x >= c[0] && p.x < c[1]), T = cols ? cols.findIndex(c => /position|niveau|maitrise/.test(c[2] || '')) : -1, dans = (S, l) => S.filter(p => p.y >= l.zone.y0 && p.y < l.zone.y1), ici = S => L.filter(l => dans(S, l).length).length, seul = S => L.every(l => dans(S, l).length <= 1);
  if (T >= 0) { const S = P.filter(p => col(p) === T); if (ici(S) >= .5 * ici(P)) { Q = S; sur = true; } }
  if (!sur && cols && !seul(P)) { const C = [...new Set(P.map(col))].map(k => P.filter(p => col(p) === k)).filter(S => seul(S) && ici(S) >= .6 * ici(P)); if (C.length === 1) Q = C[0]; }
  if (ici(Q) < Math.min(2, L.length)) return;
  L.forEach(l => { const S = dans(Q, l).map(p => NOMS[p.c]); if (!S.length) return; S.sort((a, b) => A.niveauCouleur(a) - A.niveauCouleur(b)); l.couleur = S[(S.length - 1) >> 1]; l.coulDoute = S.length > 1 && S.some(c => c !== S[0]); });
};
})();
