// Joue des carrières entières avec des robots : node atelier/carriere.mjs [carrières]
import { Match, valeur } from '../match.js';
import * as Z from '../saison.js';
const N = +process.argv[2] || 30, al = n => Math.random() * n | 0, r = (f, n) => f['s' + n][0] / f['s' + n][1], best = f => Math.max(r(f, 2) * 2, r(f, 3) * 3), zone = f => r(f, 3) * 3 > r(f, 2) * 2 ? 3 : 2;
for (const bot of ['calcule', 'hasard']) {
  const b = bot === 'calcule', G = [[0, 0], [0, 0], [0, 0]], P = [[0, 0], [0, 0], [0, 0]], saisons = []; let duree = 0;
  for (let c = 0; c < N; c++) {
    const S = Z.neuve(); let n = 0;
    while (!S.titres && n < 12) {
      n++; const d = S.div;
      while (!Z.fini(S)) {
        const [adv] = Z.rencontre(S), F = S.fiches, tri = S.equipe.slice().sort((x, y) => b ? best(F[y]) - best(F[x]) : Math.random() - .5), m = new Match(tri.slice(0, 3), { adv, fiches: F, effectif: S.equipe, mi: d === 2 && b ? 4 : 8, presse: b ? tri[0] : null });
        m.commencer(); for (let k = 0; k < 1e5; k++) {
          m.maj(1 / 30); duree += 1 / 30; if (m.phase === 'moment') { const v = m.moment.o.map(o => valeur(m.moment, o)); m.repondre(b ? v.indexOf(Math.max(...v)) : al(3)); } if (m.phase === 'tir') { m.conclure(); if (m.suivant() === null) break;
            if (b) { for (const a of m.nous) m.tirerA(a, zone(a)); m.coller(m.eux.slice().sort((x, y) => best(y) - best(x))[0]); const L = m.nous.filter(a => m.vise !== a).sort((x, y) => best(y) - best(x)); if (m.prio !== L[0]) m.priorite(L[0]); for (const a of m.nous) if (m.fatigue(a)) { if (!m.booster('souffle', a)) { const e = m.banc.filter(x => x.energie > 75).sort((x, y) => best(y) - best(x))[0]; if (e) m.remplacer(a, e); } } m.booster('confiance', L[0]); if (m.cote === 0) m.booster('mur'); }
            else { for (const a of m.nous) if (!a.zone || Math.random() < .1) m.tirerA(a, 2 + al(2)); if (Math.random() < .15) m.coller(m.eux[al(3)]); if (Math.random() < .1) m.remplacer(m.nous[al(3)], m.banc[al(2)]); }
            m.commencer(); } }
        Z.finMatch(S, m); G[d][0] += m.score[0] > m.score[1]; G[d][1]++; if (S.jour < 6) { const i = b ? tri[0] : S.equipe[al(5)]; Z.entrainer(S, i, b ? zone(F[i]) : 2 + al(2)); Z.question(S); }
      }
      const e = Z.monter(S); P[d][0] += d === 2 ? e === 0 : e < 2; P[d][1]++;
      if (S.marche) { const L = Object.keys(S.marche.f), f = S.marche.f; if (b) for (const i of L) Z.observer(f[i], zone(f[i]), 20); const s = b ? L.sort((x, y) => best(f[y]) - best(f[x]))[0] : L[al(3)], w = b ? S.equipe.slice().sort((x, y) => best(S.fiches[x]) - best(S.fiches[y]))[0] : S.equipe[al(5)]; if (!b || best(f[s]) > best(S.fiches[w])) Z.signer(S, s, w); }
    }
    saisons.push(n);
  }
  const pc = L => L.map(x => Math.round(x[0] / x[1] * 100) + ' %').join(', '); console.log(bot, '| matchs gagnés par division', pc(G), '| montées ou titres', pc(P), '| saisons', (saisons.reduce((x, y) => x + y) / N).toFixed(1), '| min de jeu par carrière', Math.round(duree / N / 60));
}
