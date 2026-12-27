// Les nombres, les intervalles et les explications du coach.
// ens : plus petit ensemble qui contient le nombre (0 = N, 1 = Z, 2 = D, 3 = Q, 4 = R)
export const LETTRES = ['N', 'Z', 'D', 'Q', 'R'];
export const UNI = ['ℕ', 'ℤ', '𝔻', 'ℚ', 'ℝ'];
export const NOMS = ['entiers naturels', 'entiers relatifs', 'décimaux', 'rationnels', 'réels'];
export const COULEURS = ['#ffd23f', '#ff8a3c', '#ff4d8d', '#a884ff', '#35d9e6'];

// t : ce qui est écrit sur le ballon ; e : sa valeur, montrée dans les explications
export const NOMBRES = [
  { t: '7', ens: 0 }, { t: '0', ens: 0 }, { t: '12', ens: 0 }, { t: '100', ens: 0 },
  { t: '√9', ens: 0, e: '3' }, { t: '√16', ens: 0, e: '4' }, { t: '√25', ens: 0, e: '5' }, { t: '6/3', ens: 0, e: '2' }, { t: '10/2', ens: 0, e: '5' },
  { t: '√36', ens: 0, e: '6' }, { t: '√49', ens: 0, e: '7' }, { t: '√100', ens: 0, e: '10' }, { t: '12/4', ens: 0, e: '3' }, { t: '5,0', ens: 0, e: '5' }, { t: '2026', ens: 0 },
  { t: '−4', ens: 1 }, { t: '−1', ens: 1 }, { t: '−12', ens: 1 }, { t: '−50', ens: 1 },
  { t: '−6/2', ens: 1, e: '−3' }, { t: '−√4', ens: 1, e: '−2' }, { t: '−√9', ens: 1, e: '−3' }, { t: '−8/4', ens: 1, e: '−2' },
  { t: '−√16', ens: 1, e: '−4' }, { t: '−20/5', ens: 1, e: '−4' }, { t: '−3,0', ens: 1, e: '−3' }, { t: '−7', ens: 1 },
  { t: '0,333', ens: 2 }, { t: '1,414', ens: 2 }, { t: '9/4', ens: 2, e: '2,25' }, { t: '−3/2', ens: 2, e: '−1,5' }, { t: '7/5', ens: 2, e: '1,4' },
  { t: '0,5', ens: 2 }, { t: '−2,75', ens: 2 }, { t: '1,25', ens: 2 }, { t: '3,14', ens: 2 }, { t: '−0,1', ens: 2 },
  { t: '3/4', ens: 2, e: '0,75' }, { t: '1/2', ens: 2, e: '0,5' }, { t: '7/2', ens: 2, e: '3,5' }, { t: '−1/4', ens: 2, e: '−0,25' }, { t: '3/10', ens: 2, e: '0,3' },
  { t: '1/3', ens: 3, e: '0,333…' }, { t: '2/3', ens: 3, e: '0,666…' }, { t: '−1/3', ens: 3, e: '−0,333…' }, { t: '4/3', ens: 3, e: '1,333…' }, { t: '5/3', ens: 3, e: '1,666…' }, { t: '1/9', ens: 3, e: '0,111…' }, { t: '1/7', ens: 3, e: '0,142857…' },
  { t: '22/7', ens: 3, e: '3,142857…' }, { t: '11/3', ens: 3, e: '3,666…' }, { t: '5/6', ens: 3, e: '0,8333…' }, { t: '−2/9', ens: 3, e: '−0,222…' },
  { t: '√7', ens: 4, e: '2,64575…' }, { t: '−√5', ens: 4, e: '−2,23606…' }, { t: '√8', ens: 4, e: '2,82842…' },
  { t: '√2', ens: 4, e: '1,41421…' }, { t: '√3', ens: 4, e: '1,73205…' }, { t: '√5', ens: 4, e: '2,23606…' }, { t: '−√2', ens: 4, e: '−1,41421…' }, { t: '√10', ens: 4, e: '3,16227…' }, { t: 'π', ens: 4, e: '3,14159…' }, { t: '−π', ens: 4, e: '−3,14159…' }
];

// Pourquoi le panier choisi recrache ce nombre (sans donner le bon panier)
export function pourquoi(n, choisi) {
  const v = n.e ? `{${n.t}} = ${n.e}` : `{${n.t}}`;
  if (n.ens === 1) return `${v}${n.e ? ' : c’' : ' '}est négatif. Dans ℕ, on compte : 0, 1, 2, 3…`;
  if (choisi < 2) return n.e ? `${v} : il reste des chiffres après la virgule, ce n’est pas un entier.` : `${v} a des chiffres après la virgule : ce n’est pas un entier.`;
  if (n.ens === 3) return `${v} : les chiffres après la virgule ne s’arrêtent jamais. Un décimal, lui, s’arrête.`;
  if (n.t.includes('π')) return choisi === 2 ? `${v} : ça ne s’arrête jamais. 3,14 est seulement une valeur approchée de π.` : `Aucune fraction d’entiers ne vaut {${n.t}}. {22/7} est seulement une valeur approchée de π.`;
  return choisi === 2 ? `${v} : les chiffres après la virgule ne s’arrêtent jamais.` : `Aucune fraction d’entiers ne vaut {${n.t}} : ses décimales ne s’arrêtent pas et ne se répètent pas.`;
}

// Manche 3 : [ballon, valeur, trois paniers]. Un seul contient le nombre.
const I = Infinity;
export const lire = s => { const m = s.match(/^([\[\]])(.+);(.+)([\[\]])$/), n = x => x === '-oo' ? -I : x === '+oo' ? I : +x.replace(',', '.');
  return { a: n(m[2]), b: n(m[3]), fa: m[1] === '[', fb: m[4] === ']', texte: s.replace(/-oo/, '−∞').replace('+oo', '+∞').replace(/-/g, '−').replace(';', ' ; ') }; };
export const dedans = (v, i) => (v > i.a || (i.fa && v === i.a)) && (v < i.b || (i.fb && v === i.b));
export const LIGNES = [
  ['2', 2, '[1;4]', '[-4;-1]', ']3;5]'],
  ['3', 3, ']3;5]', '[-1;3]', '[-5;-2]'],
  ['−2', -2, '[-5;-2[', '[-2;1]', ']0;4]'],
  ['4', 4, ']1;4[', '[4;+oo[', '[-3;2]'],
  ['−3', -3, '[-2;2]', ']-3;0]', ']-oo;-3]'],
  ['0', 0, ']0;5]', '[-4;0[', '[-1;1]'],
  ['2,9', 2.9, '[3;5]', ']1;3[', '[-4;2]'],
  ['−4', -4, '[-3;1]', ']-4;-1]', ']-oo;-3['],
  ['1', 1, ']1;+oo[', '[-2;1]', '[2;5]'],
  ['−1', -1, ']-1;3]', '[-5;-1]', '[0;4]'],
  ['3,1', 3.1, '[-1;3]', ']3;5[', '[4;+oo['],
  ['√2', Math.SQRT2, '[2;4]', ']1;2[', '[-3;1]'],
  ['−2,5', -2.5, '[-2;0]', ']-oo;-3]', '[-3;-2]'],
  ['1/2', .5, '[1;4]', ']0;1[', ']-4;0]'],
  ['5', 5, '[1;5[', ']-3;4]', ']2;+oo['],
  ['π', Math.PI, '[-2;3]', ']3;4[', ']4;+oo[']
].map(([t, v, ...p]) => ({ t, v, paniers: p.map(lire) }));

export function pourquoiLigne(l, i) {
  const n = `{${l.t}}`, g = i.fa ? '[' : ']', d = i.fb ? ']' : '[';
  const dit = (c, cote) => `Pile sur la borne ! Regarde le crochet : « ${c} » est tourné vers l’extérieur, donc ${n} n’est pas compris.`;
  if (l.v === i.a) return dit(g); if (l.v === i.b) return dit(d);
  const bord = x => String(x).replace('.', ',').replace('-', '−');
  return l.v < i.a ? `${n} est plus petit que ${bord(i.a)} : il tombe à gauche du panier.` : `${n} est plus grand que ${bord(i.b)} : il tombe à droite du panier.`;
}

// Comprend n'importe quelle écriture (7, −2,5, √49, 5/3, π, π²) : ensemble, valeur, écriture décimale
const PAR = Object.fromEntries(NOMBRES.map(n => [n.t, n])), pgcd = (a, b) => b ? pgcd(b, a % b) : a, CH = { 'π': '3,14159265358979', 'π²': '9,86960440108935' };
const virg = x => String(x).replace('.', ',');
export function division(a, b) {   // écriture décimale de a/b : partie entière, décimales, début et longueur de la période
  let r = a % b, d = '', vu = {}; while (r && vu[r] === undefined) { vu[r] = d.length; r *= 10; d += Math.floor(r / b); r %= b; } return { ent: Math.floor(a / b), d, debut: r ? vu[r] : -1, per: r ? d.length - vu[r] : 0 };
}
export function nombre(t) {
  const neg = t[0] === '−', c = neg ? t.slice(1) : t, s = neg ? '−' : ''; let ens, e, v, dec = '', per = 0, deb = -1;
  if (CH[c]) { ens = 4; v = +CH[c].replace(',', '.'); dec = CH[c]; e = s + CH[c].slice(0, 7) + '…'; }
  else if (c[0] === '√') { const k = +c.slice(1), r = Math.sqrt(k); v = r; if (Number.isInteger(r)) { ens = 0; e = s + r; dec = String(r); } else { ens = 4; dec = virg(r).slice(0, 16); e = s + virg(r).slice(0, 7) + '…'; } }
  else if (c.includes('/')) { const [a, b] = c.split('/').map(Number), q = division(a, b); v = a / b; if (!q.d) { ens = 0; dec = String(q.ent); e = s + dec; } else if (q.debut < 0) { ens = 2; dec = q.ent + ',' + q.d; e = s + dec; } else { ens = 3; deb = q.debut; per = q.per; let x = q.d; while (x.length < 14) x += q.d.slice(q.debut); dec = q.ent + ',' + x; e = s + q.ent + ',' + (per === 1 ? q.d + q.d.slice(-1).repeat(2) : q.d) + '…'; } }
  else { v = +c.replace(',', '.'); ens = Number.isInteger(v) ? 0 : 2; dec = Number.isInteger(v) ? String(v) : c; if (dec !== c) e = s + dec; }
  if (neg) { v = -v; if (!ens) ens = 1; } return { t, ens, e: PAR[t]?.e ?? e, v, dec: s + dec, per, deb };
}
export const oppose = n => nombre(n.v === 0 ? '0' : n.t[0] === '−' ? n.t.slice(1) : '−' + n.t);
export function carre(n) {
  const c = n.t.replace('−', ''); if (c === 'π²') return null; if (c === 'π') return nombre('π²'); if (c[0] === '√') return nombre(c.slice(1));
  if (c.includes('/')) { let [a, b] = c.split('/').map(Number); const g = pgcd(a, b); a /= g; b /= g; return nombre(b === 1 ? String(a * a) : `${a * a}/${b * b}`); }
  const k = (c.split(',')[1] || '').length, x = Math.round(Math.abs(n.v) * 10 ** k); return nombre(virg(+(x * x / 10 ** (2 * k)).toFixed(2 * k)));
}

// --- outils des autres sports
export const ecr = x => x === Infinity ? '+∞' : x === -Infinity ? '−∞' : String(+x.toFixed(6)).replace('.', ',').replace('-', '−');
export const inter = (a, b, fa = true, fb = true) => ({ a, b, fa: isFinite(a) && fa, fb: isFinite(b) && fb, texte: `${isFinite(a) && fa ? '[' : ']'}${ecr(a)} ; ${ecr(b)}${isFinite(b) && fb ? ']' : '['}` });
// Le même intervalle, dit autrement : crochets, inégalités ou distance à un centre
export const inegalite = i => { const g = i.fa ? '≤' : '<', d = i.fb ? '≤' : '<'; return !isFinite(i.a) ? `x ${d} ${ecr(i.b)}` : !isFinite(i.b) ? `x ${i.fa ? '≥' : '>'} ${ecr(i.a)}` : `${ecr(i.a)} ${g} x ${d} ${ecr(i.b)}`; };
export const distance = i => { const c = (i.a + i.b) / 2, r = (i.b - i.a) / 2; return `|x${c ? ` ${c > 0 ? '−' : '+'} ${ecr(Math.abs(c))}` : ''}| ${i.fa ? '≤' : '<'} ${ecr(r)}`; };
export const hasard = l => l[Math.random() * l.length | 0], brasser = l => { l = [...l]; for (let i = l.length; i > 1;) { const j = Math.random() * i-- | 0; [l[i], l[j]] = [l[j], l[i]]; } return l; };
