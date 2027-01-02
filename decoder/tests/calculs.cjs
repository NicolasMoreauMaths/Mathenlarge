/* node decoder/tests/calculs.cjs : recalcule chaque réponse avec une formule indépendante, 200 tirages par problème */
require('../problemes.js'); const { liste } = globalThis.DecoderProblemes;
const h = (a, b) => Math.sqrt(a * a + b * b), c = (a, b) => Math.sqrt(a * a - b * b), r1 = x => Math.round(x * 10 + 1e-9) / 10;
const FR = { 'deux cinquièmes': 2 / 5, 'trois quarts': 3 / 4, 'trois cinquièmes': 3 / 5, 'deux tiers': 2 / 3, 'un tiers': 1 / 3, 'un quart': 1 / 4, 'la moitié': 1 / 2, 'un sixième': 1 / 6, 'deux neuvièmes': 2 / 9, 'un huitième': 1 / 8, 'un dixième': 1 / 10, 'trois dixièmes': 3 / 10, 'quatre neuvièmes': 4 / 9 };
const F = {
  '6-cine': d => d.a - d.b - d.c, '6-bus': d => d.p - d.a - d.b, '6-cadeau': d => (d.a + d.b) / 4, '6-lecture': d => d.l - 7 * d.p, '6-trajet': (d, q) => d.N * (1 - FR[q.d.f.t]), '6-recette': d => d.A / d.n * d.m, '6-ruban': d => d.t * 100 - d.n * d.c,
  '6-cahiers': d => 6 * d.u - 2 * d.l, '6-train': d => d.h + d.t + d.b, '6-potager': d => 2 * d.L + 2 * d.l - d.p, '6-minibus': d => Math.ceil((d.a + d.b) / d.p), '6-vente': d => d.a * d.pa + d.b * d.pb - d.f,
  '5-croissants': d => d.a - (d.n * d.p + d.j), '5-capteur': d => Math.abs((d.a - d.b) - d.c), '5-cactus': (d, q) => { const [t, s] = q.d.r.t.split(':').map(Number); return d.T * s / t; }, '5-sentier': (d, q) => d.N - d.N * FR[q.d.f.t] - d.N * FR[q.d.g.t], '5-voilier': (d, q) => d.L * Number(q.d.e.t.split(':')[1]) / 100, '5-depart': d => d.h - 15 - d.t,
  '5-oeufs': d => { let b = 0; for (let o = d.k * d.p; o >= 12; o -= 12) b++; return b; }, '5-collecte': d => d.N * (100 - d.p) / 100, '5-cartons': d => d.b * (d.A / d.a), '5-batterie': d => d.B * 60 * d.p / 100 - d.f, '5-garage': d => 2 * (d.L * d.h - d.p) / d.r, '5-tournoi': d => { let t = 0; for (let i = 1; i <= d.n; i++) t += d.p + (i < d.n ? d.q : 0); return t; },
  '4-pommes': d => d.A * d.b / d.a, '4-velo': d => d.v * d.t / 60, '4-guirlande': d => h(d.h, d.s), '4-temperature': d => d.a + d.b - d.c, '4-argent': (d, q) => d.N * (1 - FR[q.d.f.t]) * (1 - FR[q.d.g.t]), '4-echelle': d => r1(c(d.L, d.d)), '4-remise': d => d.P * (1 - d.p / 100), '4-fuite': d => d.a * 1440 / 1000,
  '4-moyenne': d => { for (let x = 0; x <= 20; x++) if ((d.a + d.b + d.c + x) / 4 === d.m) return x; }, '4-raccourci': d => d.a + d.b - h(d.a, d.b), '4-club': d => d.n * d.s - (d.c + d.n * d.q), '4-carte': d => d.cm * d.k / 1000 / d.v * 60,
  '3-licencies': d => d.N * (1 + d.p / 100), '3-arbre': d => r1(d.b * d.O / d.o), '3-tirelire': d => { for (let x = 1; x < 200; x++) if (x + (x + d.k) + 2 * x === d.T) return x; }, '3-cocktail': (d, q) => { const [a, b] = q.d.r.t.split(':').map(Number); return d.V * 100 * a / (a + b); }, '3-orage': d => 0.34 * d.s, '3-soldes': d => d.B / (1 - d.p / 100),
  '3-riviere': d => r1(d.c * d.b / d.a), '3-salle': d => { for (let x = 1; x < 99; x++) if (x * d.s === d.C + x * d.q) return x; }, '3-allee': d => h(d.a, d.b) * d.p, '3-deuxfois': d => d.A - d.A * (1 + d.h / 100) * (1 - d.b / 100), '3-terrain': d => { for (let l = 1; l < 99; l++) if (2 * (l + l + d.k) === d.P) return l; }, '3-rdv': d => d.D / d.a * 60 - (d.r + d.D / d.b * 60)
};
const fac = { km: 1000, m: 1, cm: .01, L: 1, cL: .01, mL: .001, h: 60, min: 1, kg: 1, g: .001 }; let err = 0, dist = {}, ko = (p, m) => { if (err++ < 30) console.log('ERREUR', p.id, m); };
for (const p of liste) {
  if (!F[p.id]) { ko(p, 'pas de formule'); continue; } const vus = new Set();
  for (let n = 0; n < 200; n++) {
    const q = p.gen(), d = {}, V = {}, U = {}; vus.add(q.txt + JSON.stringify(q.d));
    for (const k in q.d) { d[k] = q.d[k].v; U[k] = q.d[k].u; V[k] = q.d[k].r != null && q.d[k].u !== 'km' ? q.d[k].r : q.d[k].v; (q.d[k].plus || []).forEach(x => V[x.id] = x.v); }
    for (const k in q.r) { if (k in V) ko(p, 'nom déjà pris : ' + k); U[k] = q.r[k].u; } const R = F[p.id](d, q), eq = (a, b) => Math.abs(a - b) < 1e-6;
    if (q.donne) V[q.donne.id] = q.donne.v; if (q.donne && q.donne.id === 'R' && !eq(q.donne.v, R)) ko(p, 'donne ' + q.donne.v + ' ≠ ' + R); if (!q.donne && !q.voies.length) ko(p, 'rien à calculer');
    for (const w of q.voies) { for (const [o, a, b, r] of w) { const x = typeof a === 'number' ? a : V[a], y = typeof b === 'number' ? b : V[b]; if (x == null || (o !== '→' && y == null)) ko(p, 'valeur inconnue ' + a + b); if (!q.r[r]) ko(p, 'sans nom ' + r);
        const z = o === '+' ? x + y : o === '−' ? x - y : o === '×' ? x * y : o === '÷' ? x / y : o === '÷r' ? Math.floor(x / y) : x * fac[U[a]] / fac[b]; if (V[r] != null && !eq(V[r], z) && !/^(m|m2|x|pc|un|p)$/.test(r)) ko(p, r + ' ' + V[r] + ' ' + z); V[r] = z; if (q.r[r] && q.r[r].frac && !eq(z, q.r[r].frac[0] / q.r[r].frac[1])) ko(p, 'fraction ' + r); if (z < 0 && U[r] !== '°C' && !q.relatifs) ko(p, 'négatif ' + r); }
      if (!eq(V.R, R)) ko(p, 'voie → ' + V.R + ' au lieu de ' + R); }
    if (!(R > q.est[0] && R <= q.est[1])) ko(p, 'bornes ' + R + ' ' + q.est.slice(0, 2)); if (R < q.est[4][0] || R > q.est[4][1]) ko(p, 'règle ' + R); if (!eq(R, Math.round(R * 100) / 100)) ko(p, 'trop de décimales ' + R);
    if (p.niv === '5e' && p.aide < 3) for (const k in V) if (k !== 'R' && q.r[k] && q.r[k].u === q.r.R.u && eq(V[k], V.R)) ko(p, 'étape ' + k + ' égale à la réponse ' + V.R);
    (q.pieges || []).forEach(g => q.voies.forEach(w => w.forEach(s => { const v = x => typeof x === 'number' ? x : V[x]; if (g[0] === s[0] && g[0] !== '→' && [1, 2].every(i => eq(v(g[i]), v(s[i])) && (g[i] === s[i] || typeof g[i] !== typeof s[i] || typeof g[i] === 'number'))) ko(p, 'piège = calcul prévu ' + g.slice(0, 3)); })));
    q.finaux && q.finaux.forEach(f => eq(f[0], R) && ko(p, 'piège = réponse')); (q.txt.match(/\{\{/g) || []).length !== (q.inu || []).length && ko(p, 'infos inutiles');
    [...(q.txt.replace(/\{\{.*?\}\}/g, '').match(/\{\w+\}/g) || [])].forEach(m => { const k = m.slice(1, -1); if (!q.d[k] && !(q.libre || {})[k]) ko(p, 'donnée ' + k); }); for (const k in q.d) if (!q.txt.includes('{' + k + '}')) ko(p, 'absente ' + k);
    (q.lignes || []).forEach(l => l.tr.forEach(t => { if (t.o && !t.o.includes(t.r)) ko(p, 'choix ' + t.r); if (t.v != null && !isFinite(t.v)) ko(p, 'NaN'); }));
  } dist[p.id] = vus.size;
  if (!require('fs').existsSync(__dirname + '/../images/' + p.img + '.webp')) ko(p, 'image absente ' + p.img); if (liste.filter(x => x.img === p.img).length > 1) ko(p, 'image utilisée deux fois');
}
for (const n of ['6e', '5e', '4e', '3e']) { const r = [1, 2, 3].map(a => liste.filter(p => p.niv === n && p.aide === a).length).join(); if (r !== '4,5,3') ko({ id: n }, 'répartition ' + r); }
const m = Object.entries(dist).sort((a, b) => a[1] - b[1]); console.log(liste.length + ' problèmes × 200 tirages, ' + err + ' erreur(s). Versions différentes, au minimum : ' + m.slice(0, 6).map(x => x.join(' ')).join(', ')); process.exit(err ? 1 : 0);
