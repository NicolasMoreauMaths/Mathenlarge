// Fait jouer des robots : node atelier/essais.mjs [matchs]
import { Match, dist, points, PANIER, rejouer } from '../match.js';
const N = +process.argv[2] || 400, DT = 1 / 30;
const S = {
  hasard: { eq: () => ['moussa', 'ines', 'tom', 'naim', 'awa'].sort(() => Math.random() - .5).slice(0, 3), att(m) { if (Math.random() < .025) { const r = Math.random(); if (r < .45) m.tirer(); else m.passer(m.nous[Math.random() * 3 | 0]); } else if (Math.random() < .03) m.courir(Math.random() * 12 - 6, 1 + Math.random() * 8); }, def(m) { if (Math.random() < .01) m.presser(m.eux[Math.random() * 3 | 0]); } },
  toujours3: { eq: () => ['ines', 'tom', 'awa'], att(m) { if (points(m.porteur) === 3 && m.t > .6) m.tirer(); else m.courir(m.porteur.x, 9.5); }, def() {} },
  prudent: { eq: () => ['moussa', 'ines', 'naim'], att(m) { const v = a => { const o = m.option(a); return o.vu * o.n; }, P = m.porteur, b = m.nous.filter(a => a !== P && !m.couloir(a)).sort((x, y) => v(y) - v(x))[0]; m.w = (m.w || 0) - DT; if (m.w > 0) return; m.w = .45; const seuil = m.chrono > 5 ? 1.12 : .8; if (v(P) >= seuil) return m.tirer(); if (b && v(b) > v(P) + .15) return m.passer(b); if (m.ecranOuvert && m.chrono < 11) m.bloquer(); if (m.chrono < 2) m.tirer(); else if (P.id !== 'ines') m.courir(P.x * .4 + (Math.random() - .5) * 3, 2.6); else m.courir(P.x + (Math.random() - .5) * 6, 8.5); }, def(m) { m.presser(m.eux[0]); } },
  poursuite: { eq: () => ['moussa', 'ines', 'naim'], att(m) { S.prudent.att(m); }, def(m) { m.r = (m.r || 0) - DT; if (m.r < 0) { m.r = .35; m.presser(m.porteur); } } }
};
for (const n in S) {
  let g = 0, d = 0, t = 0, pr = 0, p3 = 0, pn = 0, ppt = [0, 0], nt = [0, 0], perdu = 0, et = {}, bon = 0; for (let i = 0; i < N; i++) {
    const m = new Match(S[n].eq(), { dit: (e, x) => { if (e === 'fin' && x.perdu) perdu++; } }); let c = 0; m.commencer(0); let garde = 0; for (;;) { if (++garde > 60000) throw n; m.maj(DT); t += DT; if (m.phase === 'jeu') m.cote ? S[n].def(m) : S[n].att(m); if (m.phase === 'tir') m.conclure(); if (m.phase === 'fini') { c = m.suivant(); if (c === null) break; if (c === 'mi') { m.ecranOuvert = true; c = 0; } m.commencer(c); } }
    if (m.score[0] > m.score[1]) g++; d += m.score[0] - m.score[1]; for (const o of m.tirs) { ppt[o.cote] += o.p * o.n; nt[o.cote]++; if (!o.cote) { et[o.e] = (et[o.e] || 0) + 1; } } const R = rejouer(m.tirs); bon += R.filter(s => s[0] > s[1]).length; }
  console.log(n.padEnd(10), 'gagne', (g / N * 100).toFixed(0) + ' %', 'écart', (d / N).toFixed(1), 'points par tir', (ppt[0] / nt[0]).toFixed(2), '/', (ppt[1] / nt[1]).toFixed(2), 'pertes', (perdu / N).toFixed(1), 'durée', (t / N).toFixed(0) + ' s', et, 'rejoué', (bon / N).toFixed(0));
}
