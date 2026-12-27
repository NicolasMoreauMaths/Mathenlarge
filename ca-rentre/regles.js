// Les zones de jeu : dix-huit paliers, de l'intervalle fermé à la réunion.
export const ecr = x => String(+x.toFixed(2)).replace('.', ',').replace('-', '−');
const h = l => l[Math.random() * l.length | 0], INF = Infinity, ch = z => z.map(([a, b, f, g]) => `${f ? '[' : ']'}${isFinite(a) ? ecr(a) : '−∞'} ; ${isFinite(b) ? ecr(b) : '+∞'}${g ? ']' : '['}`);
export const dans = (r, x) => r.z.some(([a, b, f, g]) => (x > a || f && x === a) && (x < b || g && x === b));
const borne = (min = 2, max = 6) => { for (;;) { const a = Math.floor(Math.random() * 8) - 4, b = a + min + Math.floor(Math.random() * (max - min + 1)); if (b <= 4 && (a > -4 || b < 4)) return [a, b]; } }, coin = () => Math.random() < .5;
const G = {
  ferme: () => { const [a, b] = borne(3); return { z: [[a, b, true, true]] }; },
  borne: () => { const [a, b] = borne(3), f = coin(); return { z: [[a, b, f, Math.random() < .6 ? !f : f]] }; },
  ouvert: () => { const [a, b] = borne(3), f = Math.random() < .3; return { z: [[a, b, f, !f && Math.random() < .3]] }; },
  infini: () => { const a = h([-2, -1, 0, 1, 2]), f = coin(); return { z: [coin() ? [a, INF, f, false] : [-INF, a, false, f]] }; },
  inegalite: () => { const r = G.borne(), [a, b, f, g] = r.z[0]; return { ...r, txt: `${ecr(a)} ${f ? '≤' : '<'} x ${g ? '≤' : '<'} ${ecr(b)}` }; },
  inegalite1: () => { const r = G.infini(), [a, b, f, g] = r.z[0]; return { ...r, txt: isFinite(a) ? `x ${f ? '≥' : '>'} ${ecr(a)}` : `x ${g ? '≤' : '<'} ${ecr(b)}` }; },
  distance: () => { const c = h([-2, -1, 1, 2]), r = h([1, 2, 2]), f = coin(); return { z: [[c - r, c + r, f, f]], txt: `|x ${c > 0 ? '−' : '+'} ${Math.abs(c)}| ${f ? '≤' : '<'} ${r}` }; },
  distance0: () => { const r = h([1, 2, 3]), f = coin(); return { z: [[-r, r, f, f]], txt: `|x| ${f ? '≤' : '<'} ${r}` }; },
  union: () => { const a = h([-4, -3]), b = a + h([1, 2]), c = b + h([2, 3]), d = Math.min(5, c + h([1, 2])), z = [[a, b, coin(), coin()], [c, d, coin(), coin()]]; return { z, txt: ch(z).join(' ∪ ') }; },
  unionInf: () => { const a = h([-3, -2, -1]), b = h([1, 2, 3]), z = [[-INF, a, false, coin()], [b, INF, coin(), false]]; return { z, txt: ch(z).join(' ∪ ') }; },
  inter: () => { const a = h([-5, -4, -3]), b = h([-2, -1]), c = h([1, 2]), d = h([3, 4, 5]), f = coin(), g = coin(); return { z: [[b, c, f, g]], txt: ch([[a, c, coin(), g], [b, d, f, coin()]]).join(' ∩ ') }; }
};
export const zoneNeuve = (genres, avant) => { for (let i = 0; ; i++) { const r = G[h(genres)](); r.txt ??= ch(r.z)[0]; r.cr = ch(r.z).join(' ∪ '); if (r.txt !== avant || i > 9) return r; } };
export const PALIERS = [   // g : écritures ; T : durée de vol ; v : vitesse de l'adversaire ; o : part de balles dehors ; long : balles dedans d'affilée au plus ; nb : balles à nombre ; ch : la zone change en plein échange
  { g: ['ferme'], T: 1.85, v: 4.2, o: 0.34, long: 3 }, { g: ['ouvert'], T: 1.78, v: 4.6, o: 0.33, long: 3, piege: .3 }, { g: ['ferme', 'borne', 'borne'], T: 1.68, v: 5.2, o: 0.32, long: 4, piege: .5 },
  { g: ['inegalite'], T: 1.74, v: 5.0, o: 0.33, long: 4, piege: .35 }, { g: ['infini', 'inegalite1'], T: 1.66, v: 5.4, o: 0.32, long: 4, piege: .35 }, { g: ['borne', 'inegalite', 'infini', 'inegalite1'], T: 1.56, v: 5.9, o: 0.31, long: 5, piege: .45 },
  { g: ['ferme', 'borne'], T: 1.82, v: 5.4, o: 0.33, long: 4, piege: .3, nb: 1 }, { g: ['borne', 'inegalite'], T: 1.74, v: 5.8, o: 0.32, long: 5, piege: .3, nb: 2 }, { g: ['borne', 'inegalite', 'infini'], T: 1.62, v: 6.3, o: 0.31, long: 5, piege: .4, nb: 2 },
  { g: ['distance0', 'distance0', 'borne'], T: 1.72, v: 5.8, o: 0.32, long: 5, piege: .35 }, { g: ['distance', 'distance0'], T: 1.68, v: 6.2, o: 0.31, long: 5, piege: .4 }, { g: ['distance', 'distance0', 'inegalite'], T: 1.6, v: 6.6, o: 0.3, long: 6, piege: .4, nb: 2 },
  { g: ['union', 'unionInf'], T: 1.68, v: 6.2, o: 0.31, long: 5, piege: .35 }, { g: ['inter'], T: 1.66, v: 6.6, o: 0.3, long: 5, piege: .4 }, { g: ['union', 'inter', 'distance'], T: 1.56, v: 7.0, o: 0.29, long: 6, piege: .4, ch: 1 },
  { g: ['borne', 'infini', 'inegalite', 'distance'], T: 1.5, v: 7.0, o: 0.29, long: 6, piege: .45, ch: 1, grad: [0, 1] }, { g: ['union', 'inter', 'distance', 'inegalite1'], T: 1.45, v: 7.4, o: 0.28, long: 6, piege: .45, nb: 2, grad: [-5, 0, 5] }, { g: ['union', 'inter', 'distance', 'borne', 'unionInf'], T: 1.36, v: 7.9, o: 0.27, long: 7, piege: .5, nb: 2, ch: 1, grad: [0, 1] }
];
const NB1 = [['−1,5', -1.5], ['2,9', 2.9], ['3,1', 3.1], ['−2,1', -2.1], ['−0,8', -.8], ['7/2', 3.5], ['−5/2', -2.5], ['1/2', .5], ['9/2', 4.5], ['−3/4', -.75], ['8/2', 4], ['−6/2', -3], ['1,2', 1.2], ['−4,5', -4.5], ['−3,9', -3.9], ['5/4', 1.25], ['−1/2', -.5], ['−7/2', -3.5], ['2', 2], ['−1', -1], ['0', 0]],
  NB2 = [['√2', Math.SQRT2], ['√7', 7 ** .5], ['−√5', -(5 ** .5)], ['π', Math.PI], ['−π', -Math.PI], ['4/3', 4 / 3], ['−7/3', -7 / 3], ['√10', 10 ** .5], ['−10/3', -10 / 3], ['√16', 4], ['−√9', -3], ['5/3', 5 / 3], ['−√2', -Math.SQRT2], ['√20', 20 ** .5], ['−2/3', -2 / 3], ['√4', 2], ['−√17', -(17 ** .5)], ['π/2', Math.PI / 2], ['√3 − 2', 3 ** .5 - 2]];
// où l'adversaire envoie la balle : dedans ou dehors, parfois pile sur une borne, jamais hors de portée
export function viser(r, p, dedans, moi, portee, nombres) {
  const L = []; if (nombres) for (const [t, x] of nombres > 1 ? [...NB1.slice(0, 12), ...NB2, ...NB2] : NB1) L.push([x, t]); else for (let i = -10; i <= 10; i++) L.push([i / 2, ecr(i / 2)]);
  const b = r.z.flatMap(z => [z[0], z[1]]).filter(isFinite), ok = L.filter(([x]) => dans(r, x) === dedans && Math.abs(x - moi) < portee), pi = Math.random() < (p.piege || 0) ? ok.filter(([x]) => b.some(y => Math.abs(x - y) < (nombres ? .55 : .1))) : [], loin = ok.filter(([x]) => Math.abs(x - moi) > 1.6); return h(pi.length ? pi : loin.length && Math.random() < .7 ? loin : ok.length ? ok : L.filter(([x]) => dans(r, x) === dedans));
}
// une phrase courte, celle qu'on lit en un coup d'œil
export function raison(r, x, t = ecr(x)) { const b = r.z.flatMap(([a, c, f, g]) => [[a, f], [c, g]]).find(([y]) => y === x); if (b) return b[1] ? `${t} compris` : `${t} exclu`; return dans(r, x) ? `${t} dans la zone` : `${t} hors zone`; }
