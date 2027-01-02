/* Jeux à imprimer : les contenus.
   Chaque contenu donne, pour chaque classe, trois crans de difficulté (du plus simple au plus exigeant).
   Un cran fabrique un couple { q, r } : q le calcul, r son résultat, écrits comme dans calcul.js.
   Nombres choisis pour se calculer de tête. Écritures et méthodes : celles des leçons du site
   (relatifs entre parenthèses puis en écriture simplifiée, fractions simplifiées au maximum, « fraction de » = multiplier). */
(function (G) {
'use strict';
const C = G.JeuxCalcul, { ecrire: E, fraction: F, pgcd } = C;
const sg = n => n > 0 ? '+' + n : n < 0 ? '−' + -n : '0', pa = n => '(' + sg(n) + ')', neg = n => n < 0 ? '(−' + -n + ')' : '' + n, mi = n => n < 0 ? '−' + -n : '' + n;
/* a x² + b x + c, réduit et dans l'ordre */
const P = (c, b = 0, a = 0) => { let s = ''; [[a, 'x²'], [b, 'x'], [c, '']].forEach(([k, l]) => { if (!k) return; const v = Math.abs(k), t = (v === 1 && l ? '' : E(v)) + l; s += s ? (k < 0 ? ' − ' : ' + ') + t : (k < 0 ? '−' : '') + t; }); return s || '0'; };
const choisir = (r, L) => L[r.ent(0, L.length - 1)]();
/* fractions simplifiées, dénominateur d'une liste, entre min et max */
const irred = (D, max, min = 0) => { const L = []; D.forEach(b => { for (let a = 1; a < max * b; a++) if (pgcd(a, b) === 1 && a / b > min) L.push([a, b]); }); return L; };
const PETITES = irred([2, 3, 4, 5, 10], 2), MOYENNES = irred([2, 3, 4, 5, 6, 7, 8, 9, 10], 2), GRANDES = irred([3, 4, 5, 6, 7, 8, 9, 10, 11, 12], 2);
const PROPRES = irred([2, 3, 4, 5, 6, 8, 10], 1), div = (a, b) => a + '/' + b;
/* fraction d'une quantité */
const part = (r, L, kmax) => { const [a, b] = r.un(L), k = kmax ? r.ent(2, kmax) : r.un([11, 12, 15, 20, 21, 25, 30, 40, 50, 60, 70, 80, 100]); return { q: div(a, b) + ' de ' + E(b * k), r: E(a * k) }; };
/* somme ou différence de fractions */
const somme = (r, D1, D2, moins, signe) => { const b = r.un(D1), d = r.un(D2(b)), a = r.ent(1, b + (r.ent(0, 2) ? -1 : 2)), c = r.ent(1, d - 1) || 1, m = moins && r.ent(0, 1), h = a * d + (m ? -c * b : c * b); if (pgcd(a, b) > 1 && b !== d || pgcd(c, d) > 1 && b !== d || h === 0 || (h < 0) !== !!signe && (h < 0 || signe) || Math.abs(h) > 3 * b * d) return null; return { q: div(a, b) + (m ? ' − ' : ' + ') + div(c, d), r: F(h, b * d) }; };
const pct = (r, T, B) => { const t = r.un(T), b = r.un(B); return (t * b) % 100 ? null : { q: t + ' % de ' + E(b), r: E(t * b / 100) }; };
const dizaines = (a, b, p) => { const L = []; for (let i = a; i <= b; i += p) L.push(i); return L; };
const conv = (r, L) => { const [u, v, vals] = r.un(L), a = C.UNITES[u][1], b = C.UNITES[v][1], x = C.fr(r.un(vals), 1000), y = C.fr(x[0] * a, x[1] * b); return { q: E(x) + ' ' + u + ' en ' + v, r: E(y) + ' ' + v }; };
const ml = (...L) => L.map(x => Math.round(x * 1000));
/* Ordres de grandeur : une échelle où deux résultats voisins diffèrent d'au moins 20 % ; aucune hésitation possible entre deux cartes. */
const ECHELLE = [20, 30, 40, 50, 60, 80, 100, 120, 150, 200, 250, 300, 400, 500, 600, 800, 1000, 1200, 1500, 2000, 2500, 3000, 4000, 5000, 6000, 8000, 10000, 12000, 15000, 20000, 25000, 30000, 40000, 50000, 60000, 80000];
const ronds = n => { const s = String(n); return /^\d0*$/.test(s); };
const presque = (r, n, fin) => { const p = 10 ** (String(n).length - 1), d = n / p; if (n < 10) return fin ? E([n * 10 + r.un(d === 1 ? [1] : [-1, 1, -2, 2].filter(e => d > 2 || Math.abs(e) < 2)), 10]) : '' + n; const m = Math.max(1, Math.floor(n * .04)); let e = (r.ent(0, 1) ? 1 : -1) * r.ent(Math.max(1, Math.floor(m / 2)), m); if (d === 1) e = Math.abs(e); if (n >= 10000) e = Math.round(e / 100) * 100 || 100; else if (n >= 1000) e = Math.round(e / 10) * 10 || 10; return E(n + e); };
/* le calcul exact doit rester tout près de la réponse, et plus loin de toutes les autres réponses de l'échelle */
const net = f => r => { const k = f(r); if (!k) return null; const v = C.nombre(k.q.slice(2)), R = +k.r.replace(/ /g, ''), x = v[0] / v[1]; return Math.abs(x / R - 1) < .08 ? k : null; };

const CONTENUS = [
{ id: 'tables', nom: 'Tables et divisions', famille: 'Nombres entiers et décimaux', bataille: true, classes: { 6: [1, 2, 3], 5: [1, 2, 3], 4: [2, 3, 4], 3: [2, 3, 4] },
  dit: { 1: 'Tables de 2, 3, 4, 5 et 10', 2: 'Tables de 6 à 9 et divisions', 3: 'Dizaines, 25, 15 et grandes divisions', 4: 'Dizaines et nombres à virgule' },
  gen: {
    1: r => r.ent(0, 4) ? (() => { const a = r.un([2, 3, 4, 5, 10]), b = r.ent(2, 12); return r.ent(0, 1) ? { q: a + ' × ' + b, r: '' + a * b } : { q: b + ' × ' + a, r: '' + a * b }; })() : (() => { const a = r.un([2, 3, 4, 5, 10]), b = r.ent(2, 10); return { q: a * b + ' ÷ ' + a, r: '' + b }; })(),
    2: r => r.ent(0, 2) ? (() => { const a = r.ent(6, 9), b = r.ent(3, 12); return { q: a + ' × ' + b, r: '' + a * b }; })() : (() => { const a = r.ent(6, 9), b = r.ent(2, 12); return { q: a * b + ' ÷ ' + a, r: '' + b }; })(),
    3: r => choisir(r, [() => { const a = r.ent(3, 9), b = r.ent(2, 9) * 10; return { q: a + ' × ' + b, r: '' + a * b }; }, () => { const a = r.un([15, 25]), b = r.un([2, 3, 4, 6, 8]); return { q: b + ' × ' + a, r: '' + a * b }; }, () => { const a = r.ent(3, 9), b = r.ent(3, 9) * 10; return { q: a * b + ' ÷ ' + a, r: '' + b }; }, () => { const a = r.ent(3, 9), b = r.ent(11, 15); return { q: a + ' × ' + b, r: '' + a * b }; }]),
    4: r => choisir(r, [() => { const a = r.ent(3, 9) * 10, b = r.ent(3, 9) * 10; return { q: a + ' × ' + b, r: E(a * b) }; }, () => { const a = r.ent(3, 9), b = r.ent(2, 9); return { q: a + ' × 0,' + b, r: E([a * b, 10]) }; }, () => { const a = r.ent(3, 9), b = r.ent(3, 9) * 100; return { q: E(a * b) + ' ÷ ' + a, r: E(b) }; }, () => { const a = r.ent(3, 9), b = r.ent(3, 9); return { q: E([a * b, 10]) + ' ÷ ' + a, r: E([b, 10]) }; }]) } },

{ id: 'decimaux', nom: 'Nombres décimaux', famille: 'Nombres entiers et décimaux', bataille: true, classes: { 6: [1, 2, 3], 5: [2, 3, 4], 4: [2, 3, 4], 3: [2, 3, 4] },
  dit: { 1: 'Multiplier par 10, 100 et petites additions', 2: 'Diviser par 10, 100, additions, soustractions', 3: 'Un décimal par un entier, doubles et moitiés', 4: 'Produit de deux décimaux, multiplier par 0,1' },
  gen: {
    1: r => choisir(r, [() => { const a = r.ent(2, 99), p = r.un([10, 100]); return a % 10 ? { q: E([a, 10]) + ' × ' + p, r: E([a * p, 10]) } : null; }, () => { const a = r.ent(1, 9), b = r.ent(1, 9); return { q: '0,' + a + ' + 0,' + b, r: E([a + b, 10]) }; }, () => { const a = r.ent(1, 9), b = r.ent(1, 9), c = r.ent(1, 9); return { q: a + ',' + b + ' + ' + c, r: E([10 * (a + c) + b, 10]) }; }]),
    2: r => choisir(r, [() => { const a = r.ent(2, 99), p = r.un([10, 100]); return a % 10 ? { q: a + ' ÷ ' + p, r: E([a, p]) } : null; }, () => { const a = r.ent(11, 49), b = r.ent(2, 9); return a % 10 ? { q: E([a, 10]) + ' + 0,' + b, r: E([a + b, 10]) } : null; }, () => { const a = r.ent(1, 9), b = r.ent(1, 9); return { q: a + ' − 0,' + b, r: E([10 * a - b, 10]) }; }, () => { const a = r.ent(11, 99), p = r.un([10, 100]); return a % 10 ? { q: E([a, 100]) + ' × ' + p, r: E([a * p, 100]) } : null; }]),
    3: r => choisir(r, [() => { const a = r.ent(2, 9), b = r.ent(2, 9); return { q: a + ' × 0,' + b, r: E([a * b, 10]) }; }, () => { const a = r.ent(1, 6), b = r.un([2, 4, 6, 8]); return { q: b + ' × ' + a + ',5', r: E([b * (10 * a + 5), 10]) }; }, () => { const a = r.ent(3, 12), b = r.un([2, 4]); return a % b ? { q: a + ' ÷ ' + b, r: E([a, b]) } : null; }, () => { const b = r.un([4, 8, 12, 16]), a = r.un(['0,25', '0,75', '1,25']); return { q: b + ' × ' + a, r: E([b * +a.replace(',', ''), 100]) }; }]),
    4: r => choisir(r, [() => { const a = r.ent(2, 9), b = r.ent(2, 9); return { q: '0,' + a + ' × 0,' + b, r: E([a * b, 100]) }; }, () => { const a = r.ent(12, 980), p = r.un([['0,1', 10], ['0,01', 100]]); return a % 10 ? { q: a + ' × ' + p[0], r: E([a, p[1]]) } : null; }, () => { const a = r.ent(2, 9), b = r.ent(2, 9); return { q: a * 10 + ' × 0,0' + b, r: E([a * b, 10]) }; }, () => { const a = r.ent(5, 49); return { q: a * 2 + ' × 0,5', r: '' + a }; }]) } },

{ id: 'ordre', nom: 'Ordres de grandeur', famille: 'Nombres entiers et décimaux', avant: 'un ordre de grandeur de', court: 'environ', classes: { 6: [1, 2, 3], 5: [1, 2, 3], 4: [2, 3, 4], 3: [2, 3, 4] }, note: 'Pour trouver un ordre de grandeur, on remplace chaque nombre par un nombre rond proche.',
  dit: { 1: 'Sommes et différences', 2: 'Produits et sommes', 3: 'Produits et divisions', 4: 'Avec des nombres à virgule' },
  gen: (() => { const S = r => { const R = r.un(ECHELLE), p = 10 ** (String(R).length - 1), A = []; for (let a = p; a < R; a += p) if (ronds(a) && ronds(R - a)) A.push([a, R - a, '+']); for (let a = R + p; a <= 9 * p; a += p) if (ronds(a) && ronds(a - R)) A.push([a, a - R, '−']); if (!A.length || R < 50) { const q = p / 10; for (let a = R / 10; q >= 1 && a < R; a += q) if (ronds(a) && ronds(R - a)) A.push([a, R - a, '+']); } const L = A.filter(x => x[1] >= 10 && x[0] >= 10); if (!L.length) return null; const [a, b, o] = r.un(L); return { q: '≈ ' + presque(r, a) + ' ' + o + ' ' + presque(r, b), r: E(R) }; };
    const M = (r, fin, min = 10) => { const R = r.un(ECHELLE), A = []; for (let p = 1; p <= 1000; p *= 10) for (let d = 1; d < 10; d++) { const a = d * p, b = R / a; if (a >= (fin ? 2 : min) && Number.isInteger(b) && ronds(b) && b >= 2 && (a >= 10 || b >= 10)) A.push([a, b]); } if (!A.length) return null; const [a, b] = r.un(A); return { q: '≈ ' + presque(r, a, fin) + ' × ' + presque(r, b, fin), r: E(R) }; };
    const D = r => { const R = r.un(ECHELLE), b = r.un([2, 3, 4, 5, 20, 30, 40, 50]); if (!ronds(R * b) || R * b > 90000) return null; return { q: '≈ ' + presque(r, R * b) + ' ÷ ' + (b < 10 ? b : presque(r, b)), r: E(R) }; };
    return { 1: net(S), 2: net(r => r.ent(0, 2) ? M(r, false, 2) : S(r)), 3: net(r => r.ent(0, 2) ? M(r, false) : D(r)), 4: net(r => r.ent(0, 3) ? M(r, true) : D(r)) }; })() },

{ id: 'conversions', nom: 'Conversions', famille: 'Grandeurs', classes: { 6: [1, 2, 3], 5: [1, 2, 4], 4: [2, 3, 4], 3: [2, 4, 5] },
  dit: { 1: 'Vers une unité plus petite', 2: 'Dans les deux sens, avec des virgules', 3: 'Avec les durées', 4: 'Avec les aires et les durées', 5: 'Aires, volumes et contenances' },
  gen: (() => {
    const A = [['m', 'cm', ml(2, 3, 4, 5, 7, 1.5, 2.5, 3.2)], ['km', 'm', ml(2, 3, 5, 7, 1.5, 2.5, 4.2)], ['kg', 'g', ml(2, 4, 6, 1.5, 3.5, 2.2)], ['L', 'cL', ml(2, 3, 5, 1.5, 2.5)], ['cm', 'mm', ml(3, 6, 8, 12, 4.5, 7.5)], ['L', 'mL', ml(4, 6, 8)], ['m', 'dm', ml(6, 8, 9)]];
    const B = [['cm', 'm', ml(25, 50, 75, 80, 120, 350, 5)], ['m', 'km', ml(500, 800, 250, 1200, 3500)], ['g', 'kg', ml(500, 750, 200, 1800, 2500)], ['cL', 'L', ml(25, 50, 33, 75, 150)], ['mm', 'cm', ml(5, 25, 48, 120)], ['km', 'm', ml(.5, .2, 1.25, .75, 3.4)], ['kg', 'g', ml(.5, .25, .3, 1.2, .05)], ['L', 'mL', ml(.5, .25, .1, 1.2)], ['m', 'cm', ml(.4, 1.75, .05, 1.08)]];
    const H = [['h', 'min', ml(2, 3, .5, 1.5, 2.5, .25, .75, .1, .2)], ['min', 's', ml(1, 2, 5, 10, 1.5)], ['min', 'h', ml(30, 90, 15, 45, 120, 180, 150)], ['s', 'min', ml(60, 180, 30, 240)]];
    const S = [['m²', 'cm²', ml(1, 2, 5, .5, .03)], ['m²', 'dm²', ml(3, 7, 1.5, .4)], ['cm²', 'mm²', ml(2, 6, 4.5)], ['km²', 'm²', ml(1, 2)], ['dm²', 'm²', ml(50, 250, 800)], ['cm²', 'dm²', ml(20, 350)]];
    const V = [['m³', 'L', ml(1, 2, 5, .5, .2, .07)], ['dm³', 'L', ml(3, 8, 12, 45)], ['L', 'cm³', ml(4, 6, .75, .25)], ['cm³', 'mL', ml(15, 80, 330)], ['L', 'm³', ml(300, 1500, 40)], ['mL', 'cm³', ml(125, 600)], ['m³', 'dm³', ml(3, .4)]];
    return { 1: r => conv(r, A), 2: r => conv(r, r.ent(0, 2) ? B : A), 3: r => conv(r, r.ent(0, 2) ? H : B), 4: r => conv(r, r.un([S, S, H, B])), 5: r => conv(r, r.un([S, V, V, H])) }; })() },

{ id: 'pourcentages', nom: 'Pourcentages de tête', famille: 'Grandeurs', bataille: true, classes: { 6: [1, 2, 3], 5: [1, 2, 3], 4: [1, 2, 3], 3: [1, 3, 4] },
  dit: { 1: '50 %, 25 % et 10 %', 2: '10 %, 20 %, 75 %, 5 %', 3: '30 %, 40 %, 60 %, 15 %, 1 %', 4: '35 %, 12 %, 2 %, 150 %' },
  gen: {
    1: r => r.ent(0, 2) ? r.ent(0, 1) ? pct(r, [50], dizaines(4, 120, 2).concat(200, 300, 500, 600)) : pct(r, [25], dizaines(8, 120, 4).concat(200, 400, 800)) : pct(r, [10], dizaines(20, 900, 10)),
    2: r => pct(r, [10, 20, 20, 75, 75, 5], dizaines(8, 60, 4).concat(dizaines(70, 400, 10), 600, 800)),
    3: r => pct(r, [30, 40, 60, 15, 1, 90], dizaines(10, 90, 10).concat(15, 25, 35, 120, 150, 200, 300, 400, 500, 600, 900)),
    4: r => pct(r, [35, 12, 2, 150, 45, 11, 120], [10, 20, 40, 50, 60, 80, 100, 200, 300, 400, 500, 700, 900]) } },

{ id: 'relatifs-somme', nom: 'Relatifs : additionner, soustraire', famille: 'Nombres relatifs', bataille: true, classes: { 5: [1, 2, 3], 4: [2, 3, 4], 3: [2, 3, 4] },
  dit: { 1: 'Additions', 2: 'Additions et soustractions', 3: 'Écriture sans parenthèses', 4: 'Trois nombres' },
  gen: {
    1: r => { const a = r.sig(1, 12), b = r.sig(1, 12); return { q: pa(a) + ' + ' + pa(b), r: sg(a + b) }; },
    2: r => { const a = r.sig(1, 12), b = r.sig(1, 12); return r.ent(0, 2) ? { q: pa(a) + ' − ' + pa(b), r: sg(a - b) } : { q: pa(a) + ' + ' + pa(b), r: sg(a + b) }; },
    3: r => { const a = r.sig(1, 15), b = r.sig(1, 15); return a > 0 && b > 0 || a >= -b && a > 0 && r.ent(0, 2) ? null : { q: mi(a) + (b < 0 ? ' − ' + -b : ' + ' + b), r: sg(a + b) }; },
    4: r => { const a = r.sig(2, 12), b = r.sig(2, 12), c = r.sig(2, 10); return a > 0 && b > 0 && c > 0 ? null : { q: mi(a) + [b, c].map(n => n < 0 ? ' − ' + -n : ' + ' + n).join(''), r: sg(a + b + c) }; } } },

{ id: 'relatifs-produit', nom: 'Relatifs : multiplier, diviser', famille: 'Nombres relatifs', bataille: true, classes: { 4: [1, 2, 3], 3: [1, 2, 3] },
  dit: { 1: 'Produits de deux nombres', 2: 'Produits et quotients', 3: 'Trois facteurs, carrés, quotients' },
  gen: (() => { const M = (r, m) => { const a = r.sig(2, m), b = r.sig(2, m); return a > 0 && b > 0 ? null : { q: mi(a) + ' × ' + neg(b), r: sg(a * b) }; }, D = r => { const a = r.sig(2, 9), b = r.sig(2, 9); return a * b > 0 && b > 0 ? null : { q: mi(a * b) + ' ÷ ' + neg(b), r: sg(a) }; };
    return { 1: r => M(r, 7), 2: r => r.ent(0, 2) ? M(r, 9) : D(r), 3: r => choisir(r, [() => { const a = r.sig(2, 5), b = r.sig(1, 5), c = r.sig(2, 5); return a < 0 && (b < 0 || c < 0) || (b < 0 && c < 0) ? { q: mi(a) + ' × ' + neg(b) + ' × ' + neg(c), r: sg(a * b * c) } : null; }, () => { const a = r.ent(2, 10); return r.ent(0, 1) ? { q: '(−' + a + ')²', r: sg(a * a) } : { q: '−' + a + '²', r: sg(-a * a) }; }, () => D(r), () => { const a = r.sig(2, 9), b = r.un([10, 11, 20]) * r.un([1, -1]); return a > 0 && b > 0 ? null : { q: mi(a) + ' × ' + neg(b), r: sg(a * b) }; }]) }; })() },

{ id: 'fractions-egales', nom: 'Fractions égales, simplifier', famille: 'Fractions', avant: 'la fraction simplifiée égale à', classes: { 6: [1, 2, 3], 5: [1, 2, 3], 4: [2, 3, 4], 3: [2, 3, 4] }, note: 'Les réponses sont des fractions simplifiées au maximum.',
  dit: { 1: 'Diviser par 2, 3, 5 ou 10', 2: 'Diviser par 2 à 6, et par 10', 3: 'Diviser par 4 à 9', 4: 'Nombres plus grands, en deux étapes' },
  gen: (() => { const S = (L, K, max) => r => { const [a, b] = r.un(L), k = r.un(K); return a * k > max || b * k > max ? null : { q: div(a * k, b * k), r: div(a, b) }; };
    return { 1: S(PETITES.concat(irred([6, 7, 8, 9], 1)), [2, 3, 5, 10], 100), 2: S(MOYENNES, [2, 3, 4, 5, 6, 10], 90), 3: S(MOYENNES, [4, 5, 6, 7, 8, 9], 99), 4: S(GRANDES, [6, 7, 8, 9, 10, 12, 15], 120) }; })() },

{ id: 'fractions-quantite', nom: 'Fraction d’une quantité', famille: 'Fractions', bataille: true, classes: { 6: [1, 2, 3], 5: [1, 2, 3], 4: [2, 3, 4], 3: [2, 3, 4] },
  dit: { 1: 'La moitié, le tiers, le quart…', 2: 'Deux tiers, trois quarts, deux cinquièmes…', 3: 'Septièmes, huitièmes, et plus grand que 1', 4: 'Quantités plus grandes' },
  gen: { 1: r => part(r, [[1, 2], [1, 2], [1, 3], [1, 3], [1, 4], [1, 4], [1, 5], [1, 10]], r.un([10, 12, 15, 25, 50])), 2: r => part(r, [[2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [3, 10], [7, 10]], 20), 3: r => part(r, [[5, 6], [3, 7], [2, 7], [3, 8], [5, 8], [4, 9], [3, 2], [4, 3], [5, 4], [7, 5], [7, 8], [5, 9], [8, 5]], 12), 4: r => part(r, [[2, 3], [3, 4], [3, 5], [5, 6], [5, 8], [3, 8], [7, 4], [9, 10], [4, 9]], null) } },

{ id: 'fractions-somme', nom: 'Fractions : additionner, soustraire', famille: 'Fractions', classes: { 6: [1, 2, 3], 5: [1, 3, 4], 4: [3, 4, 5], 3: [3, 4, 5] }, note: 'Les réponses sont des fractions simplifiées au maximum, ou des nombres entiers.',
  dit: { 1: 'Même dénominateur', 2: 'Un dénominateur double de l’autre', 3: 'Un dénominateur multiple de l’autre', 4: 'Dénominateurs différents', 5: 'Dénominateurs différents, avec des résultats négatifs' },
  gen: { 1: r => somme(r, [3, 4, 5, 6, 7, 8, 9, 10, 11], b => [b], true), 2: r => r.ent(0, 3) ? somme(r, [2, 3, 4, 5, 6, 7], b => [2 * b], true) : somme(r, [3, 4, 5, 6, 7, 9], b => [b], true), 3: r => r.ent(0, 3) ? somme(r, [2, 3, 4, 5, 6], b => [2, 3, 4, 5].map(k => k * b).filter(d => d <= 20), true) : (() => { const [a, b] = r.un(PROPRES), n = r.ent(1, 3), m = r.ent(0, 1); return m ? { q: n + ' − ' + div(a, b), r: F(n * b - a, b) } : { q: n + ' + ' + div(a, b), r: F(n * b + a, b) }; })(),
    4: r => somme(r, [2, 3, 4, 5], b => [2, 3, 4, 5, 6, 7].filter(d => pgcd(b, d) < Math.min(b, d) && b * d / pgcd(b, d) <= 30), true), 5: r => somme(r, [2, 3, 4, 5, 6], b => [2, 3, 4, 5, 6].filter(d => d % b && b % d), true, r.ent(0, 1)) } },

{ id: 'fractions-produit', nom: 'Fractions : multiplier', famille: 'Fractions', classes: { 5: [1, 2, 3], 4: [2, 4, 5], 3: [4, 5, 6] }, note: 'Les réponses sont des fractions simplifiées au maximum, ou des nombres entiers.',
  dit: { 1: 'Un entier par une fraction', 2: 'Un entier par une fraction, à simplifier', 3: 'Un entier plus grand, à simplifier', 4: 'Deux fractions', 5: 'Deux fractions, à simplifier', 6: 'Produits et divisions, avec des signes' },
  gen: (() => { const M = (r, a, b, c, d, o = ' × ') => ({ q: div(a, b) + o + div(c, d), r: F(a * c, b * d) });
    const X = irred([3, 4, 5, 6, 7, 8, 9, 10, 11], 1), E1 = (r, k, simple) => { const [a, b] = r.un(X), g = pgcd(k, b); if (simple ? g > 1 : g === 1) return null; return r.ent(0, 2) ? { q: k + ' × ' + div(a, b), r: F(a * k, b) } : { q: div(a, b) + ' × ' + k, r: F(a * k, b) }; };
    return { 1: r => E1(r, r.ent(2, 7), true), 2: r => E1(r, r.ent(2, 8), false), 3: r => E1(r, r.un([9, 10, 12, 14, 15, 16, 18, 20]), false),
      4: r => { const [a, b] = r.un(irred([2, 3, 4, 5, 6, 7, 8, 9], 1.5)), [c, d] = r.un(irred([2, 3, 4, 5, 7, 9], 1.5)); return pgcd(a * c, b * d) > 1 || b * d > 63 || a > 9 || c > 9 ? null : M(r, a, b, c, d); },
      5: r => { const [a, b] = r.un(irred([2, 3, 4, 5, 6, 7, 8, 9, 10], 2)), [c, d] = r.un(irred([2, 3, 4, 5, 6, 7, 8, 9, 10], 2)); return pgcd(a * c, b * d) < 2 || a * c > 45 || b * d > 90 || a * c === b * d ? null : M(r, a, b, c, d); },
      6: r => { const [a, b] = r.un(irred([2, 3, 4, 5, 7, 8], 1.5)), [c, d] = r.un(irred([2, 3, 4, 5, 7], 1.5)); if (r.ent(0, 1)) return a * d > 40 || b * c > 40 || a * d === b * c ? null : { q: div(a, b) + ' ÷ ' + div(c, d), r: F(a * d, b * c) }; const s = r.ent(0, 1); if (a * c > 40 || b * d > 60) return null; return { q: '−' + div(a, b) + ' × ' + (s ? '(−' + div(c, d) + ')' : div(c, d)), r: F((s ? 1 : -1) * a * c, b * d) }; } }; })() },

{ id: 'priorites', nom: 'Priorités de calcul', famille: 'Enchaîner', bataille: true, classes: { 5: [1, 2, 3], 4: [2, 4, 5], 3: [2, 4, 5] },
  dit: { 1: 'Une multiplication et une addition', 2: 'Parenthèses, divisions, gauche à droite', 3: 'Parenthèses et multiplication mêlées', 4: 'Avec des carrés', 5: 'Avec des nombres relatifs' },
  gen: {
    1: r => { const a = r.ent(2, 20), b = r.ent(2, 9), c = r.ent(2, 9); return choisir(r, [() => ({ q: a + ' + ' + b + ' × ' + c, r: '' + (a + b * c) }), () => ({ q: b + ' × ' + c + ' + ' + a, r: '' + (a + b * c) }), () => a <= b * c ? null : ({ q: a + ' − ' + b + ' × ' + c, r: '' + (a - b * c) }), () => b * c <= a ? null : ({ q: b + ' × ' + c + ' − ' + a, r: '' + (b * c - a) })]); },
    2: r => { const a = r.ent(2, 9), b = r.ent(2, 9), c = r.ent(2, 9), n = r.ent(6, 30); return choisir(r, [() => ({ q: '(' + a + ' + ' + b + ') × ' + c, r: '' + (a + b) * c }), () => a <= b ? null : ({ q: c + ' × (' + a + ' − ' + b + ')', r: '' + (a - b) * c }), () => ({ q: n + ' + ' + a * b + ' ÷ ' + b, r: '' + (n + a) }), () => n <= a ? null : ({ q: n + ' − ' + a * b + ' ÷ ' + b, r: '' + (n - a) }), () => n <= a + c ? null : ({ q: n + ' − ' + a + ' + ' + c, r: '' + (n - a + c) }), () => ({ q: a * b + ' ÷ ' + b + ' × ' + c, r: '' + a * c })]); },
    3: r => { const a = r.ent(2, 9), b = r.ent(2, 6), c = r.ent(1, 6), d = r.ent(2, 6), n = r.ent(2, 20); return choisir(r, [() => ({ q: n + ' + ' + b + ' × (' + c + ' + ' + d + ')', r: '' + (n + b * (c + d)) }), () => { const v = (c + d) * b - a; return v < 1 ? null : { q: '(' + c + ' + ' + d + ') × ' + b + ' − ' + a, r: '' + v }; }, () => { const v = a + 10 - b * c; return a + 10 <= b * c || c < 2 ? null : { q: d + ' × (' + (a + 10) + ' − ' + b + ' × ' + c + ')', r: '' + d * v }; }, () => ({ q: '(' + (b * a - c) + ' + ' + c + ') ÷ ' + b + ' + ' + d, r: '' + (a + d) })]); },
    4: r => { const a = r.ent(2, 9), b = r.ent(2, 5), n = r.ent(2, 20); return choisir(r, [() => ({ q: a + '² + ' + n, r: '' + (a * a + n) }), () => ({ q: b + ' × ' + a + '²', r: '' + b * a * a }), () => ({ q: n + ' + ' + b + ' × ' + b + '²', r: '' + (n + b ** 3) }), () => a * a <= n ? null : ({ q: a + '² − ' + n, r: '' + (a * a - n) }), () => { const c = r.ent(1, a - 1); return { q: '(' + c + ' + ' + (a - c) + ')² − ' + b, r: mi(a * a - b) }; }, () => ({ q: b + '² × ' + b + ' − ' + a, r: mi(b ** 3 - a) })]); },
    5: r => { const a = r.ent(2, 9), b = r.ent(2, 9), n = r.ent(1, 15); return choisir(r, [() => n >= a * b ? null : ({ q: n + ' − ' + a + ' × ' + b, r: mi(n - a * b) }), () => ({ q: '−' + a + ' × ' + b + ' + ' + n, r: mi(n - a * b) }), () => a >= b ? null : ({ q: n % 8 + 2 + ' × (' + a + ' − ' + b + ')', r: mi((n % 8 + 2) * (a - b)) }), () => ({ q: n + ' − ' + a + ' × (−' + b + ')', r: '' + (n + a * b) }), () => ({ q: '−' + n + ' + ' + a + ' × ' + b, r: mi(a * b - n) })]); } } },

{ id: 'carres', nom: 'Carrés et racines carrées', famille: 'Enchaîner', bataille: true, classes: { 4: [1, 2, 3], 3: [1, 2, 3] },
  dit: { 1: 'Carrés et racines des carrés parfaits', 2: 'Avec des dizaines et un petit calcul', 3: 'Deux opérations, et des nombres à virgule' },
  gen: (() => { const A = r => { const n = r.ent(1, 12); return r.ent(0, 1) ? { q: n + '²', r: '' + n * n } : { q: '√' + n * n, r: '' + n }; }, B = r => { const n = r.ent(2, 9); return r.ent(0, 1) ? { q: 10 * n + '²', r: E(100 * n * n) } : { q: '√(' + E(100 * n * n) + ')', r: '' + 10 * n }; };
    return { 1: r => r.ent(0, 3) ? A(r) : B(r), 2: r => choisir(r, [() => A(r), () => B(r), () => { const n = r.ent(2, 12), k = r.ent(1, 10); return { q: '√' + n * n + ' + ' + k, r: '' + (n + k) }; }, () => { const n = r.ent(2, 10), k = r.ent(1, 10); return { q: n + '² + ' + k, r: '' + (n * n + k) }; }, () => { const n = r.ent(2, 9), k = r.ent(2, 5); return { q: k + ' × √' + n * n, r: '' + k * n }; }]),
      3: r => choisir(r, [() => { const n = r.ent(2, 9), k = r.ent(2, 5); return { q: k + ' × ' + n + '²', r: '' + k * n * n }; }, () => { const n = r.ent(1, 12); return { q: '√(' + E([n * n, 100]) + ')', r: E([n, 10]) }; }, () => { const n = r.ent(1, 12); return { q: E([n, 10]) + '²', r: E([n * n, 100]) }; }, () => { const [a, b, c] = r.un([[9, 16, 5], [36, 64, 10], [20, 16, 6], [40, 9, 7], [50, 14, 8], [60, 21, 9], [3, 1, 2], [5, 4, 3], [100, 21, 11]]); return { q: '√(' + a + ' + ' + b + ')', r: '' + c }; }, () => { const a = r.ent(2, 12), b = r.ent(2, 12); return { q: '√' + a * a + ' × √' + b * b, r: '' + a * b }; }]) }; })() },

{ id: 'reduire', nom: 'Réduire une expression', famille: 'Calcul littéral', avant: 'la forme réduite de', classes: { 5: [1, 2, 3], 4: [2, 3, 4], 3: [2, 4, 5] },
  dit: { 1: 'Ajouter des x', 2: 'Des x et des nombres', 3: 'Quatre termes', 4: 'Supprimer des parenthèses', 5: 'Avec des x²' },
  gen: {
    1: r => { const a = r.ent(2, 12), b = r.ent(1, 9); return choisir(r, [() => ({ q: P(0, a) + ' + ' + P(0, b), r: P(0, a + b) }), () => a <= b ? null : ({ q: P(0, a) + ' − ' + P(0, b), r: P(0, a - b) }), () => ({ q: P(0, a) + ' + ' + P(0, b) + ' + ' + r.n(1, 9), r: P(r.dernier, a + b) })]); },
    2: r => { const a = r.ent(1, 9), b = r.ent(1, 9), n = r.ent(1, 12), m = r.ent(1, 9); return choisir(r, [() => ({ q: P(n, a) + ' + ' + P(0, b), r: P(n, a + b) }), () => a <= b ? null : ({ q: P(n, a) + ' − ' + P(0, b), r: P(n, a - b) }), () => ({ q: P(n, a) + ' + ' + m, r: P(n + m, a) }), () => ({ q: n + ' + ' + P(0, a) + ' + ' + P(0, b), r: P(n, a + b) })]); },
    3: r => { const a = r.ent(2, 9), b = r.ent(1, 8), n = r.ent(1, 12), m = r.ent(1, 12), s = r.un([1, -1]), t = r.un([1, -1]); if (a + s * b < 1 || n + t * m < 1) return null; return { q: P(n, a) + (s < 0 ? ' − ' : ' + ') + P(0, b) + (t < 0 ? ' − ' : ' + ') + m, r: P(n + t * m, a + s * b) }; },
    4: r => { const a = r.ent(2, 12), b = r.ent(1, 9), n = r.sig(1, 9), s = r.un([1, -1, -1]), m = r.ent(0, 1) * r.ent(1, 9); if (a + s * b === 0) return null; return m ? { q: m + (s < 0 ? ' − ' : ' + ') + '(' + P(n, b) + ')', r: P(m + s * n, s * b) } : { q: P(0, a) + (s < 0 ? ' − ' : ' + ') + '(' + P(n, b) + ')', r: P(s * n, a + s * b) }; },
    5: r => { const a = r.ent(1, 9), b = r.ent(1, 9), c = r.ent(1, 9), s = r.un([1, -1]); return choisir(r, [() => ({ q: P(0, a, c) + (s < 0 ? ' − ' : ' + ') + P(0, b), r: P(0, a + s * b, c) }), () => c + s * b === 0 ? null : ({ q: P(0, a, c) + (s < 0 ? ' − ' : ' + ') + P(0, 0, b), r: P(0, a, c + s * b) }), () => a < 2 || b < 2 ? null : ({ q: P(0, a) + ' × ' + P(0, b), r: P(0, 0, a * b) }), () => a < 2 ? null : ({ q: P(0, a) + ' × ' + P(0, b) + ' + ' + P(0, c), r: P(0, c, a * b) })]); } } },

{ id: 'developper', nom: 'Développer une expression', famille: 'Calcul littéral', avant: 'la forme développée de', classes: { 5: [1, 2, 3], 4: [1, 2, 4], 3: [2, 4, 5] },
  dit: { 1: '2(x + 3)', 2: '4(2x + 3)', 3: '4(2x + 3) et x(x + 5)', 4: 'Avec des signes moins et des x²', 5: 'Double distributivité' },
  gen: (() => { const S = (r, b) => { const k = r.ent(2, 9), n = r.ent(1, 9), s = r.un([1, 1, -1]); return { q: k + '(' + P(s * n, b) + ')', r: P(s * k * n, k * b) }; }, X = (r, s) => { const b = r.ent(1, 5), n = r.ent(1, 9) * s, k = r.ent(1, 4); return { q: P(0, k) + '(' + P(n, b) + ')', r: P(0, k * n, k * b) }; };
    return { 1: r => S(r, 1), 2: r => S(r, r.ent(2, 6)), 3: r => r.ent(0, 2) ? r.ent(0, 2) ? S(r, r.ent(2, 9)) : (() => { const k = r.ent(2, 9), n = r.ent(1, 9), b = r.ent(1, 5); return { q: k + '(' + n + ' − ' + P(0, b) + ')', r: P(k * n, -k * b) }; })() : X(r, 1),
      4: r => r.ent(0, 2) ? (() => { const k = -r.ent(2, 9), b = r.ent(1, 6), n = r.sig(1, 9); return { q: mi(k) + '(' + P(n, b) + ')', r: P(k * n, k * b) }; })() : X(r, r.un([1, -1])),
      5: r => { const a = r.sig(1, 7), b = r.sig(1, 7), k = r.un([1, 1, 2]); return { q: '(' + P(a, k) + ')(' + P(b, 1) + ')', r: P(a * b, k * b + a, k) }; } }; })() },

{ id: 'equations', nom: 'Équations', famille: 'Calcul littéral', avant: 'la solution de', classes: { 4: [1, 2, 3], 3: [1, 2, 3] },
  dit: { 1: 'x + 7 = 12 ou 3x = 18', 2: '2x + 5 = 17 ou x/4 = 8', 3: 'Des x des deux côtés, solutions négatives' },
  gen: {
    1: r => { const a = r.ent(2, 12), x = r.ent(1, 12); return choisir(r, [() => ({ q: 'x + ' + a + ' = ' + (x + a), r: 'x = ' + x }), () => { const X = r.ent(a + 1, 40); return { q: 'x − ' + a + ' = ' + (X - a), r: 'x = ' + X }; }, () => a > 9 ? null : ({ q: a + 'x = ' + a * x, r: 'x = ' + x }), () => { const X = r.ent(5, 30); return { q: a + ' + x = ' + (a + X), r: 'x = ' + X }; }]); },
    2: r => { const a = r.ent(2, 9), b = r.ent(1, 12), x = r.ent(1, 12); return choisir(r, [() => ({ q: a + 'x + ' + b + ' = ' + (a * x + b), r: 'x = ' + x }), () => ({ q: a + 'x − ' + b + ' = ' + mi(a * x - b), r: 'x = ' + x }), () => a > 6 ? null : ({ q: 'x/' + a + ' = ' + x, r: 'x = ' + a * x }), () => { const X = -r.ent(1, 12); return { q: 'x + ' + b + ' = ' + mi(X + b), r: 'x = ' + mi(X) }; }]); },
    3: r => { const a = r.ent(3, 9), c = r.ent(1, 7), b = r.sig(1, 12), x = r.sig(1, 12), w = n => n < 0 ? ' − ' + -n : ' + ' + n; return choisir(r, [() => { if (a <= c) return null; const d = (a - c) * x + b; return !d || Math.abs(d) > 40 ? null : { q: P(b, a) + ' = ' + P(d, c), r: 'x = ' + mi(x) }; }, () => ({ q: P(b, a) + ' = ' + mi(a * x + b), r: 'x = ' + mi(x) }), () => ({ q: '−' + a + 'x = ' + mi(-a * x), r: 'x = ' + mi(x) }), () => { const k = r.ent(-9, 20), h = 2 * k + 1; return { q: '2x = ' + mi(h), r: 'x = ' + E([h, 2]) }; }, () => a > 6 ? null : ({ q: 'x/' + a + ' = ' + mi(x), r: 'x = ' + mi(a * x) })]); } } },

/* ── Pour la bataille seulement : comparer des valeurs ── */
{ id: 'comparer-decimaux', nom: 'Comparer des décimaux', famille: 'Comparer', seulementBataille: true, classes: { 6: [1, 2, 3], 5: [2, 3, 4], 4: [2, 3, 4], 3: [2, 3, 4] },
  dit: { 1: 'Dixièmes : 3,4 et 4,3', 2: 'Dixièmes et centièmes : 3,5 et 3,45', 3: 'Le piège du zéro : 3,05 ; 3,5 ; 3,45', 4: 'Jusqu’aux millièmes, entre 0 et 1' },
  gen: { 1: r => r.ent(0, 3) ? { q: E([r.ent(11, 79), 10]) } : { q: '' + r.ent(1, 8) }, 2: r => { const e = r.ent(2, 4); return r.ent(0, 1) ? { q: E([e * 10 + r.ent(1, 9), 10]) } : { q: E([e * 100 + r.ent(11, 99), 100]) }; }, 3: r => { const e = r.ent(3, 4), d = r.ent(1, 9); return choisir(r, [() => ({ q: e + ',' + d }), () => ({ q: e + ',0' + d }), () => ({ q: e + ',' + d + r.ent(1, 9) }), () => ({ q: '' + e })]); }, 4: r => { const a = r.ent(1, 9), b = r.ent(1, 9); return choisir(r, [() => ({ q: '0,' + a }), () => ({ q: '0,0' + a }), () => ({ q: '0,' + a + b }), () => ({ q: '0,' + a + '0' + b }), () => ({ q: '0,0' + a + b })]); } } },

{ id: 'comparer-fractions', nom: 'Comparer des fractions', famille: 'Comparer', seulementBataille: true, commun: { 1: 0, 2: 12, 3: 24, 4: 60, 5: 60 }, classes: { 6: [1, 2, 3], 5: [1, 2, 4], 4: [2, 4, 5], 3: [2, 4, 5] },
  dit: { 1: 'Demis, quarts, huitièmes… ou dixièmes', 2: 'Jusqu’aux douzièmes', 3: 'Tiers, huitièmes, vingt-quatrièmes', 4: 'Cinquièmes, sixièmes, douzièmes', 5: 'Avec des fractions négatives' },
  gen: (() => { const S = (N, D, max, s) => r => { const d = r.un(D), a = r.ent(1, Math.floor(max * d)); return { q: (s && r.ent(0, 1) ? '−' : '') + div(a, d), commun: N }; };
    return { 1: (r, j) => (j.N = j.N || r.un([8, 10]), S(j.N, j.N === 8 ? [2, 4, 8] : [2, 5, 10], 5)(r)), 2: S(12, [2, 3, 4, 6, 12], 3.2), 3: S(24, [3, 4, 6, 8, 12, 24], 2), 4: S(60, [2, 3, 4, 5, 6, 10, 12], 2), 5: S(60, [2, 3, 4, 5, 6, 10, 12], 1.5, true) }; })() },

{ id: 'comparer-relatifs', nom: 'Comparer des relatifs', famille: 'Comparer', seulementBataille: true, classes: { 5: [1, 2, 3], 4: [1, 2, 3], 3: [1, 2, 3] },
  dit: { 1: 'Nombres entiers', 2: 'Avec des dixièmes', 3: 'Dixièmes et centièmes, autour de −3 et 0' },
  gen: { 1: r => ({ q: sg(r.sig(1, 25)) }), 2: r => { const n = r.ent(-60, 40); return { q: n ? (n > 0 ? '+' : '') + E([n, 10]) : '0' }; }, 3: r => { const e = r.un([0, 2, 3]), d = r.ent(1, 9), s = r.un(['−', '−', '+']); return choisir(r, [() => ({ q: s + e + ',' + d }), () => ({ q: s + e + ',0' + d }), () => ({ q: s + e + ',' + d + r.ent(1, 9) })]); } } },

{ id: 'comparer-expressions', nom: 'Calculer pour un x donné', famille: 'Comparer', seulementBataille: true, x: { 1: '3', 2: '5', 3: '10', 4: '−2', 5: '−3' }, classes: { 5: [1, 2, 3], 4: [2, 4, 5], 3: [2, 4, 5] },
  dit: { 1: 'Pour x = 3', 2: 'Pour x = 5, avec des parenthèses', 3: 'Pour x = 10, avec des x²', 4: 'Pour x = −2', 5: 'Pour x = −3, avec des x²' },
  gen: (() => { const A = r => { const a = r.ent(1, 9), b = r.sig(1, 9); return { q: P(b, a) }; }, B = r => ({ q: P(0, r.ent(2, 9)) }), K = r => ({ q: r.ent(2, 6) + '(' + P(r.sig(1, 4), 1) + ')' }), M = r => ({ q: r.ent(10, 30) + ' − ' + P(0, r.ent(1, 4)) }), Q = r => ({ q: P(r.ent(0, 1) * r.sig(1, 9), 0, r.ent(1, 3)) }), N = r => ({ q: P(r.ent(0, 1) * r.sig(1, 9), -r.ent(1, 6)) });
    return { 1: r => r.un([A, A, B, M])(r), 2: r => r.un([A, K, K, M, B])(r), 3: r => r.un([A, K, M, Q, Q])(r), 4: r => r.un([A, B, N, M])(r), 5: r => r.un([A, N, Q, Q, K])(r) }; })() }
];
G.JeuxContenus = CONTENUS;
})(typeof window === 'undefined' ? globalThis : window);
