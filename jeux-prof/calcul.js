/* Jeux à imprimer : lire, calculer et composer un calcul écrit simplement.
   Une seule écriture sert à tout : « 3/4 × 8 », « √49 », « 2(x + 3) », « 25 % de 40 », « 3,5 km en m », « x + 7 = 12 ».
     lire(t)        → l'arbre du calcul (erreur si le texte n'est pas compris)
     valeur(t, x)   → une clé : deux écritures égales ont la même clé (3/4 et 6/8 ; 2x + 6 et 2(x + 3) ; 3,5 km et 3 500 m)
     nombre(t, x)   → la valeur en fraction [haut, bas], ou null
     tex(t)         → la composition pour KaTeX
   Les calculs se font en fractions exactes, jamais en nombres à virgule de l'ordinateur. */
(function (G) {
'use strict';
/* ── Fractions exactes, puis polynômes en x : [terme constant, terme en x, terme en x²…] ── */
const pgcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
const fr = (h, b = 1) => { if (!b) throw Error('division par zéro'); if (b < 0) { h = -h; b = -b; } const d = pgcd(h, b); if (!Number.isSafeInteger(h) || !Number.isSafeInteger(b)) throw Error('nombre trop grand'); return [h / d || 0, b / d]; };
const plus = (a, b) => fr(a[0] * b[1] + b[0] * a[1], a[1] * b[1]), fois = (a, b) => fr(a[0] * b[0], a[1] * b[1]);
const net = P => { P = P.slice(); while (P.length > 1 && !P[P.length - 1][0]) P.pop(); return P; };
const pPlus = (P, Q) => net(Array.from({ length: Math.max(P.length, Q.length) }, (_, i) => plus(P[i] || [0, 1], Q[i] || [0, 1])));
const pFois = (P, Q) => { const R = Array.from({ length: P.length + Q.length - 1 }, () => [0, 1]); P.forEach((a, i) => Q.forEach((b, j) => { R[i + j] = plus(R[i + j], fois(a, b)); })); return net(R); };
const cst = P => { if (P.length > 1) throw Error('il reste une lettre'); return P[0]; };

/* ── Unités : grandeur et valeur dans l'unité de base ── */
const UNITES = {
  km: ['longueur', 1000000], hm: ['longueur', 100000], dam: ['longueur', 10000], m: ['longueur', 1000], dm: ['longueur', 100], cm: ['longueur', 10], mm: ['longueur', 1],
  t: ['masse', 1000000000], kg: ['masse', 1000000], g: ['masse', 1000], mg: ['masse', 1],
  hL: ['volume', 100000000], L: ['volume', 1000000], dL: ['volume', 100000], cL: ['volume', 10000], mL: ['volume', 1000],
  'm³': ['volume', 1000000000], 'dm³': ['volume', 1000000], 'cm³': ['volume', 1000], 'mm³': ['volume', 1],
  'km²': ['aire', 1000000000000], ha: ['aire', 10000000000], 'm²': ['aire', 1000000], 'dm²': ['aire', 10000], 'cm²': ['aire', 100], 'mm²': ['aire', 1],
  h: ['durée', 3600], min: ['durée', 60], s: ['durée', 1]
};
const NOMS_U = Object.keys(UNITES).sort((a, b) => b.length - a.length), RE_U = NOMS_U.join('|');

/* ── Lecture ── */
function jetons(t) {
  t = t.replace(/[\u00a0\u202f]/g, ' ').replace(/-/g, '−').replace(/\*/g, '×').replace(/:/g, '÷').replace(/\./g, ',').replace(/(\d) (?=\d{3}(?!\d))/g, '$1').trim();
  const J = [], re = /\s*(\d+(?:,\d+)?|de\b|[x()+−×÷\/√²³%])/gy; let m, i = 0;
  while (i < t.length) { re.lastIndex = i; m = re.exec(t); if (!m) { if (!t.slice(i).trim()) break; throw Error('« ' + t.slice(i).trim().slice(0, 12) + ' » n’est pas compris'); } J.push(m[1]); i = re.lastIndex; }
  return J;
}
function expression(t) {
  const J = jetons(t); let i = 0; const ici = () => J[i], mange = c => J[i] === c && ++i;
  const attend = c => { if (!mange(c)) throw Error('il manque « ' + c + ' »'); };
  function somme() {
    let s = mange('−') ? '−' : mange('+') ? '+' : '', a = produit(); if (s) a = { o: s === '−' ? 'moins' : 'plusSigne', a };
    while (ici() === '+' || ici() === '−') { const o = J[i++]; a = { o, a, b: produit() }; }
    return a;
  }
  function produit() { let a = colle(); while (ici() === '×' || ici() === '÷' || ici() === 'de') { const o = J[i++]; a = { o, a, b: colle() }; } return a; }
  /* 2x, 3(x + 1), (x + 2)(x + 3) : la multiplication sous-entendue */
  function colle() { let a = quotient(); while (ici() === 'x' || ici() === '(' || (ici() === '√' && i)) { if (/^[\d]/.test(J[i - 1]) || /^[x)²³]$/.test(J[i - 1])) a = { o: '·', a, b: quotient() }; else break; } return a; }
  function quotient() { let a = puissance(); while (mange('/')) a = { o: '/', a, b: puissance() }; return a; }
  function puissance() { let a = atome(); while (ici() === '²' || ici() === '³') a = { o: '^', a, n: J[i++] === '²' ? 2 : 3 }; if (mange('%')) a = { o: '%', a }; return a; }
  function atome() {
    const c = J[i++];
    if (c === undefined) throw Error('le calcul n’est pas fini');
    if (c === 'x') return { o: 'x' }; if (c === '(') { const a = somme(); attend(')'); return { o: '()', a }; } if (c === '√') return { o: '√', a: atome() };
    if (/^\d/.test(c)) return { o: 'n', t: c }; throw Error('« ' + c + ' » est mal placé');
  }
  const a = somme(); if (i < J.length) throw Error('« ' + J[i] + ' » est mal placé'); return a;
}
function lire(t) {
  t = String(t).trim(); let m;
  if (!t) throw Error('vide');
  if (/^(≈|environ)/.test(t)) return { o: '≈', a: expression(t.replace(/^(≈|environ)\s*/, '')) };
  if (t.includes('=')) { const P = t.split('='); if (P.length !== 2) throw Error('un seul signe ='); return { o: '=', a: expression(P[0]), b: expression(P[1]) }; }
  const U = new RegExp('^(.*?\\d)\\s*(' + RE_U + ')(?:\\s+en\\s+(' + RE_U + '))?$');
  if ((m = U.exec(t))) { const a = expression(m[1]); if (m[3] && UNITES[m[3]][0] !== UNITES[m[2]][0]) throw Error('ces deux unités ne mesurent pas la même chose'); return { o: 'u', a, u: m[2], v: m[3] }; }
  return expression(t);
}

/* ── Calcul ── */
const dec = t => { const [e, d = ''] = t.split(','); return fr(Number(e + d), 10 ** d.length); };
const racine = a => { const h = Math.round(Math.sqrt(a[0])), b = Math.round(Math.sqrt(a[1])); if (a[0] < 0 || h * h !== a[0] || b * b !== a[1]) throw Error('racine carrée non exacte'); return fr(h, b); };
function poly(n, x) {
  const f = k => poly(k, x);
  switch (n.o) {
    case 'n': return [dec(n.t)]; case 'x': return x ? [x] : [[0, 1], [1, 1]];
    case '()': case 'plusSigne': return f(n.a); case 'moins': return pFois([[-1, 1]], f(n.a));
    case '+': return pPlus(f(n.a), f(n.b)); case '−': return pPlus(f(n.a), pFois([[-1, 1]], f(n.b)));
    case '×': case '·': case 'de': return pFois(f(n.a), f(n.b));
    case '÷': case '/': { const d = cst(f(n.b)); return pFois(f(n.a), [fr(d[1], d[0])]); }
    case '^': { const a = f(n.a); return n.n === 2 ? pFois(a, a) : pFois(pFois(a, a), a); }
    case '√': return [racine(cst(f(n.a)))]; case '%': return pFois(f(n.a), [[1, 100]]);
  }
  throw Error('calcul inconnu');
}
/* Ordre de grandeur : chaque nombre est remplacé par le nombre rond le plus proche (un seul chiffre avant les zéros), puis on calcule. */
function rond(t) { const v = dec(t), r = v[0] / v[1]; if (!r) return '0'; const p = 10 ** Math.floor(Math.log10(r) + 1e-9), k = Math.round(r / p); return p >= 1 ? String(k * p) : ('0,' + '0'.repeat(-Math.log10(p) - 1) + k); }
const arrondi = n => n.o === 'n' ? { o: 'n', t: rond(n.t) } : Object.assign({}, n, n.a && { a: arrondi(n.a) }, n.b && { b: arrondi(n.b) });
function solution(n) { const P = pPlus(poly(n.a), pFois([[-1, 1]], poly(n.b))); if (P.length !== 2) throw Error('cette équation n’a pas une solution unique'); return fr(-P[0][0] * P[1][1], P[0][1] * P[1][0]); }
const cle = P => P.length > 1 ? 'p:' + P.map(c => c.join('/')).join(';') : 'n:' + P[0].join('/');
function valeur(t, x) {
  const n = typeof t === 'string' ? lire(t) : t;
  if (n.o === '=') return 's:' + solution(n).join('/');
  if (n.o === '≈') return cle(poly(arrondi(n.a)));
  if (n.o === 'u') { const v = fois(cst(poly(n.a)), [UNITES[n.u][1], 1]); return 'u:' + UNITES[n.u][0] + ':' + v.join('/'); }
  return cle(poly(n, x === undefined ? undefined : cst(poly(typeof x === 'string' ? expression(x) : x))));
}
function nombre(t, x) { try { const k = valeur(t, x); return /^[ns]:/.test(k) ? k.slice(2).split('/').map(Number) : null; } catch (e) { return null; } }

/* ── Composition ── */
const milliers = e => e.length > 4 || e.length === 4 ? e.replace(/\B(?=(\d{3})+(?!\d))/g, '\\,') : e;
const nTex = t => { const [e, d] = t.split(','); return milliers(e) + (d ? '{,}' + d : ''); };
function T(n) {
  switch (n.o) {
    case 'n': return nTex(n.t); case 'x': return 'x'; case '()': return '(' + T(n.a) + ')';
    case 'moins': return '-' + T(n.a); case 'plusSigne': return '{+}' + T(n.a);
    case '+': return T(n.a) + '+' + T(n.b); case '−': return T(n.a) + '-' + T(n.b);
    case '×': return T(n.a) + '\\times ' + T(n.b); case '÷': return T(n.a) + '\\div ' + T(n.b); case '·': return T(n.a) + T(n.b);
    case 'de': return T(n.a) + '\\text{ de }' + T(n.b);
    case '/': return '\\dfrac{' + T(n.a.o === '()' ? n.a.a : n.a) + '}{' + T(n.b.o === '()' ? n.b.a : n.b) + '}';
    case '^': return '{' + T(n.a) + '}^{' + n.n + '}'; case '√': return '\\sqrt{' + T(n.a.o === '()' ? n.a.a : n.a) + '}'; case '%': return T(n.a) + '\\,\\%';
    case '=': return T(n.a) + '=' + T(n.b); case '≈': return T(n.a);
    case 'u': return T(n.a) + '\\text{ ' + uTex(n.u) + '}' + (n.v ? '\\text{ en ' + uTex(n.v) + '}' : '');
  }
}
const uTex = u => u.replace('²', '$^2$').replace('³', '$^3$');
const tex = t => T(lire(t));

/* ── Écrire un nombre ── */
function ecrire(v) { let [h, b] = Array.isArray(v) ? fr(v[0], v[1]) : fr(v); const s = h < 0 ? '−' : ''; h = Math.abs(h); let k = 0, d = b; while (d % 10 === 0) { d /= 10; k++; } while (d % 2 === 0) { d /= 2; h *= 5; k++; } while (d % 5 === 0) { d /= 5; h *= 2; k++; } if (d !== 1) throw Error('pas un décimal'); let t = String(h).padStart(k + 1, '0'), e = k ? t.slice(0, -k) : t; const q = k ? t.slice(-k).replace(/0+$/, '') : ''; e = e.replace(/\B(?=(\d{3})+(?!\d))/g, ' '); return s + e + (q ? ',' + q : ''); }
const fraction = (h, b) => { const f = fr(h, b); return f[1] === 1 ? (f[0] < 0 ? '−' : '') + Math.abs(f[0]) : (f[0] < 0 ? '−' : '') + Math.abs(f[0]) + '/' + f[1]; };

G.JeuxCalcul = { lire, valeur, nombre, tex, ecrire, fraction, pgcd, fr, UNITES };
})(typeof window === 'undefined' ? globalThis : window);
