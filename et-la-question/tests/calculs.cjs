/* node et-la-question/tests/calculs.cjs : refait chaque calcul à part, à partir des nombres écrits dans le texte. */
global.window = {}; require('../situations.js');
const S = {}; window.SITUATIONS.forEach(s => S[s.id] = s);
let n = 0, faux = 0; const ko = m => { faux++; console.log('FAUX', m); };
const nb = s => parseFloat(s.replace(/\s/g, '').replace('−', '-').replace(',', '.'));
const T = id => [...S[id].t2.matchAll(/\{([^}]+)\}/g)].map(m => nb(m[1].replace(/^1\/25$/, '25').replace(/(\d) (?=\d{3}\b)/g, '$1').match(/−?\d+(,\d+)?/)?.[0] || 'x'));
const ppcm = (a, b) => { let m = a; while (m % b) m += a; return m; };
const des = f => { let k = 0; for (let i = 1; i < 7; i++) for (let j = 1; j < 7; j++) if (f(i, j)) k++; return [k, 36]; };
const R = {
  pyramide: ([, c, a, b]) => [4 * c, a - b, c * c], piano: ([t, b, l]) => [t - b, b * l],
  pizza: ([e, f, s, b]) => [e + f + s, (e + f + s) / b, 3000 * f / e], iss: ([v, d]) => [1440 / d, v * 60, 4 * d / 60],
  roue: ([d, c, p]) => [c * p, Math.round(Math.PI * d)], mermorte: ([, m, o, l]) => [m * l, m - o],
  lune: ([j, u, c]) => [j - u, u - c], cloche: ([m, d, p]) => [m * p / 100, m - m * p / 100, Math.round(Math.PI * d * 10) / 10],
  minieurope: ([e, l, t]) => [t / e, l * 100 / e], piscine: ([a, b, h, e]) => [a * b * h, e / a, a * b],
  cigales: ([a, b, y]) => [y + a, ppcm(a, b), y - b], basket: ([t, d, f, F, l]) => [3 * t + 2 * d + f, 3 * t + 2 * d + f - F, F - l],
  barge: ([, j, km]) => [j * 24 + 1, Math.round(km / (j * 24 + 1) * 10) / 10],
  funiculaire: ([L, h, p, t]) => [Math.round(Math.sqrt(L * L - h * h) * 10) / 10, Math.ceil(200 / p), L / t],
  panda: ([, a, p]) => { const b = Math.round(a * (1 + p / 100)); return [b, Math.round(b * 2 / 3)]; },
  soleil: ([v, , s, l]) => [s / v, l / v, v * 60], liberte: ([h, d, m, c]) => [(h - d) / 2, Math.round(c * 100 / m)],
  scrabble: ([n, e, a, j]) => [[e, n], [e + a, n], [n - j, n]],
  sequoia: ([r, o, O, c]) => [O * r / o, O - o, Math.round(c / Math.PI * 10) / 10], plongee: ([p, k, d, m, M]) => [p + m / d * k, (M - p) / k * d],
  jupiter: ([t, f, h]) => [f ** 3, t * f, 168 / h], maya: ([e, m, u, a, b]) => [e * m + u, ppcm(a, b)],
  finale: L => { const t = L.slice(-8).sort((a, b) => a - b); return [(t[3] + t[4]) / 2, t[7] - t[0], Math.round(360 / t[0] * 10) / 10]; },
  backgammon: () => [des((i, j) => i === j), des((i, j) => i !== j), des((i, j) => i + j === 7)]
};
const P = {};
window.SITUATIONS.forEach(s => {
  P[s.niv] = (P[s.niv] || 0) + 1;
  const r = R[s.id](T(s.id)), c = s.q.filter(q => q.s === 'c');
  if (r.length !== c.length) ko(s.id + ' : nombre de questions');
  if (!s.q.some(q => q.s === 'm') || !s.q.some(q => q.s === 't') || c.length < 2) ko(s.id + ' : il faut les trois sortes de questions');
  if (/\d/.test(s.t1.replace('100 mètres', ''))) ko(s.id + ' : un chiffre dans le premier texte');
  c.forEach((q, i) => {
    n++; const nom = s.id + ' ' + (i + 1);
    if (q.frac ? r[i][0] * q.frac[1] !== r[i][1] * q.frac[0] : Math.abs(r[i] - q.r) > 1e-9) ko(nom + ' : ' + r[i] + ' au lieu de ' + (q.frac || q.r));
    (q.err || []).forEach(e => { if (q.frac ? e[0][0] === q.frac[0] && e[0][1] === q.frac[1] : Math.abs(e[0] - q.r) <= (q.tol || 0) + 1e-9) ko(nom + ' : erreur égale à la réponse ' + e[0]); });
    const d = q.cor[q.cor.length - 1]; if (d[0] !== 'D' || !/^Donc/.test(d[1])) ko(nom + ' : pas de conclusion');
    if (!q.frac && !d[1].replace(/\s/g, '').includes(String(q.r).replace('.', ','))) ko(nom + ' : la conclusion ne donne pas ' + q.r + ' — ' + d[1]);
    /* chaque chaîne d'égalités purement numérique de la correction est recalculée */
    q.cor.filter(x => x[0] === 'C').forEach(x => {
      const v = x.slice(1).join(' ').replace(/<[^>]+>/g, '').split(/(?==|≈)/).map(z => {
        const ap = z[0] === '≈'; z = z.replace(/^[=≈]/, '').replace(/(\d)\s(?=\d{3}(?!\d))/g, '$1').replace(/,/g, '.').replace(/−/g, '-').replace(/×/g, '*').replace(/÷/g, '/').replace(/π/g, 'Math.PI')
          .replace(/√(\d+)/g, 'Math.sqrt($1)').replace(/(\d+)~(\d+)/g, '($1/$2)').replace(/\^(\d+)/g, '**$1').trim();
        if (/[a-zA-Z?]/.test(z.replace(/Math\.(PI|sqrt)/g, ''))) return null;
        try { return [eval(z), ap]; } catch (e) { return null; }
      }).filter(Boolean);
      for (let k = 1; k < v.length; k++) if (Math.abs(v[k][0] - v[k - 1][0]) > (v[k][1] ? Math.max(.5, 0) : 1e-6)) ko(nom + ' : ' + x.slice(1).join(' '));
    });
  });
});
console.log(window.SITUATIONS.length + ' histoires', P, n + ' résultats recalculés, ' + faux + ' erreur(s)');
process.exit(faux ? 1 : 0);
