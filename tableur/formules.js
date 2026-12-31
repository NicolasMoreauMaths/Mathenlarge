/* formules.js — le moteur du tableur : lire une formule, la calculer, la recopier.
   Écriture française : SOMME, MOYENNE, SI… ; « ; » entre deux arguments, « , » pour les décimaux.
   Rien ici ne touche à la page : ce fichier est testé tout seul (tests/formules.mjs). */

export const col = n => { let s = ''; while (n > 0) { s = String.fromCharCode(65 + (n - 1) % 26) + s; n = Math.floor((n - 1) / 26); } return s; };
export const numCol = s => [...s].reduce((n, c) => n * 26 + c.charCodeAt(0) - 64, 0);
export const lire = r => { const m = /^\$?([A-Z]{1,2})\$?(\d+)$/.exec(r); return m && { c: numCol(m[1]), l: +m[2] }; };
export const nom = (c, l) => col(c) + l;
export function plage(txt) {
  const [a, b = a] = txt.split(':').map(lire), r = [];
  for (let l = Math.min(a.l, b.l); l <= Math.max(a.l, b.l); l++) for (let c = Math.min(a.c, b.c); c <= Math.max(a.c, b.c); c++) r.push(nom(c, l));
  return r;
}
export const FONCTIONS = ['SOMME', 'MOYENNE', 'MIN', 'MAX', 'MEDIANE', 'SI', 'NB', 'NB.SI', 'ARRONDI', 'ALEA', 'ALEA.ENTRE.BORNES', 'RACINE', 'ENT', 'ET', 'OU', 'ABS'];

export class Faute extends Error { constructor(code, info) { super(code); this.code = code; this.info = info; } }
const err = (code, info) => { throw new Faute(code, info); };
export const estErreur = v => !!v && typeof v === 'object' && 'err' in v;
const E = t => ({ err: t });

/* ── Ce que l'élève a tapé : un nombre, une formule, ou du texte ── */
export const net = s => String(s).replace(/[\u00a0\u202f]/g, ' ').replace(/[−–—]/g, '-').replace(/[“”«»]/g, '"').trim();
export function saisie(txt) {
  const s = net(txt); if (s === '') return '';
  if (s[0] === '=') return s;
  const n = s.replace(/\s/g, '').replace(/€$/, '');
  if (/^[+-]?\d+(,\d+)?$/.test(n)) return parseFloat(n.replace(',', '.'));
  if (/^[+-]?\d+(,\d+)?%$/.test(n)) return Math.round(parseFloat(n.replace(',', '.')) * 1e10) / 1e12;
  return s;
}
export const estFormule = v => typeof v === 'string' && v[0] === '=';

/* ── Découper ── */
function jetons(src) {
  const t = []; let i = 0;
  while (i < src.length) {
    const c = src[i], reste = src.slice(i); let m;
    if (/\s/.test(c)) { i++; continue; }
    if (c === '"') { const j = src.indexOf('"', i + 1); if (j < 0) err('guillemet'); t.push({ k: 's', v: src.slice(i + 1, j) }); i = j + 1; continue; }
    if ((m = /^\d+(\.\d+)/.exec(reste))) err('point', m[0]);
    if ((m = /^\d+(,\d+)?/.exec(reste))) { t.push({ k: 'n', v: parseFloat(m[0].replace(',', '.')) }); i += m[0].length; continue; }
    if ((m = /^(\$?)([A-Za-z]{1,2})(\$?)(\d+)(?![A-Za-z0-9(])/.exec(reste))) { t.push({ k: 'r', c: numCol(m[2].toUpperCase()), l: +m[4], fc: !!m[1], fl: !!m[3] }); i += m[0].length; continue; }
    if ((m = /^[A-Za-zÀ-ÖØ-öø-ÿ][A-Za-zÀ-ÖØ-öø-ÿ.]*/.exec(reste))) {
      const f = m[0].normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase(); i += m[0].length;
      if (/^X$/.test(f)) err('fois');
      t.push({ k: 'f', v: f }); continue;
    }
    if ((m = /^(<=|>=|<>|[<>=+\-*/^():;%])/.exec(reste))) { t.push({ k: m[0] }); i += m[0].length; continue; }
    if (c === '×') err('fois'); if (c === '÷') err('divise'); if (c === '²') err('carre'); if (c === ',') err('virgule'); if (c === '$') err('dollar'); if (c === '{' || c === '[') err('crochet');
    err('signe', c);
  }
  return t;
}
/* ── Comprendre : un arbre ── */
export function analyser(txt) {
  let s = net(txt); if (s[0] !== '=') err('egal'); s = s.slice(1);
  const t = jetons(s); let p = 0; if (!t.length) err('vide');
  const vu = k => t[p] && t[p].k === k, manque = () => err(!t[p] ? 'fin' : 'ordre', t[p]);
  const ouv = t.filter(x => x.k === '(').length, fer = t.filter(x => x.k === ')').length;
  if (ouv !== fer) err('parenthese', ouv > fer ? ')' : '(');
  const gauche = (suiv, ...ops) => () => { let a = suiv(); while (t[p] && ops.includes(t[p].k)) { const o = t[p++].k; a = { t: 'op', o, a, b: suiv() }; } return a; };
  const prim = () => {
    const x = t[p]; if (!x) err('fin');
    if (x.k === 'n') { p++; if (vu('r') || vu('(')) err('fois_oublie'); return { t: 'n', v: x.v }; }
    if (x.k === 's') { p++; return { t: 's', v: x.v }; }
    if (x.k === 'r') { p++; if (!x.l) err('reference'); if (vu(':')) { p++; if (!vu('r')) err('plage'); const y = t[p++]; if (!vu(')') && !vu(';')) err('plage_seule'); return { t: 'p', a: x, b: y }; } if (vu('n') || vu('r') || vu('(')) err('fois_oublie'); return { t: 'r', ...x, k: undefined }; }
    if (x.k === '(') { p++; const e = cmp(); if (!vu(')')) manque(); p++; if (vu('(') || vu('r') || vu('n')) err('fois_oublie'); if (e.t === 'p') err('plage_seule'); return { t: '()', a: e }; }
    if (x.k === 'f') {
      if (!FONCTIONS.includes(x.v)) err(t[p + 1] && t[p + 1].k === '(' ? 'fonction' : 'mot', x.v);
      p++; if (!vu('(')) err('fonction_parenthese', x.v); p++; const args = [];
      if (!vu(')')) { args.push(cmp()); while (vu(';')) { p++; args.push(cmp()); } }
      if (!vu(')')) manque(); p++;
      const min = { SI: 2, 'NB.SI': 2, ARRONDI: 2, ALEA: 0, 'ALEA.ENTRE.BORNES': 2 }[x.v] ?? 1, max = { SI: 3, 'NB.SI': 2, ARRONDI: 2, ALEA: 0, 'ALEA.ENTRE.BORNES': 2, RACINE: 1, ENT: 1, ABS: 1 }[x.v] ?? 99;
      if (args.length < min || args.length > max) err('arguments', x.v);
      return { t: 'f', f: x.v, args };
    }
    manque();
  };
  const signe = () => { if (vu('-')) { p++; return { t: '-', a: signe() }; } if (vu('+')) { p++; return signe(); } let a = prim(); while (vu('%')) { p++; a = { t: '%', a }; } return a; };
  const puiss = gauche(signe, '^'), prod = gauche(puiss, '*', '/'), som = gauche(prod, '+', '-'), cmp = gauche(som, '=', '<>', '<', '>', '<=', '>=');
  const a = cmp(); if (p < t.length) err(t[p].k === ':' ? 'deux_points' : t[p].k === ';' ? 'point_virgule' : 'ordre', t[p]);
  if (a.t === 'p') err('plage_seule');
  return a;
}
export function visiter(a, f) { if (!a) return; f(a); if (a.a && a.t !== 'p') visiter(a.a, f); if (a.b && a.t !== 'p') visiter(a.b, f); (a.args || []).forEach(x => visiter(x, f)); }
export const cellulesDe = a => { const s = new Set(); visiter(a, x => { if (x.t === 'r') s.add(nom(x.c, x.l)); if (x.t === 'p') plage(nom(x.a.c, x.a.l) + ':' + nom(x.b.c, x.b.l)).forEach(c => s.add(c)); }); return s; };

/* ── Calculer. env : { val(ref), hasard(), ici } ── */
function valeur(a, env) {
  const V = x => valeur(x, env);
  const nb = v => { if (estErreur(v)) throw v; if (typeof v === 'number') return v; if (v === '' || v === undefined) return 0; if (typeof v === 'boolean') return v ? 1 : 0; throw E('#VALEUR!'); };
  const plate = args => args.flatMap(x => x.t === 'p' ? plage(nom(x.a.c, x.a.l) + ':' + nom(x.b.c, x.b.l)).map(r => { const v = env.val(r); if (estErreur(v)) throw v; return v; }).filter(v => typeof v === 'number') : x.t === 'r' ? (v => { if (estErreur(v)) throw v; return typeof v === 'number' ? [v] : []; })(env.val(nom(x.c, x.l))) : [nb(V(x))]);
  const vrai = v => { if (estErreur(v)) throw v; if (typeof v === 'string' && v !== '') throw E('#VALEUR!'); return !!v; };
  switch (a.t) {
    case 'n': case 's': return a.v;
    case 'r': { const v = env.val(nom(a.c, a.l)); if (estErreur(v)) throw v; return v === undefined ? '' : v; }
    case '()': return V(a.a);
    case '-': return -nb(V(a.a));
    case '%': return nb(V(a.a)) / 100;
    case 'op': {
      const x = V(a.a), y = V(a.b);
      if ('+-*/^'.includes(a.o)) {
        const m = nb(x), n = nb(y); if (a.o === '/' && n === 0) throw E('#DIV/0!');
        const r = a.o === '+' ? m + n : a.o === '-' ? m - n : a.o === '*' ? m * n : a.o === '/' ? m / n : m ** n; if (!isFinite(r)) throw E('#NOMBRE!'); return r;
      }
      const k = v => typeof v === 'string' && v !== '' ? 2 : 1, g = v => k(v) === 2 ? v.toLowerCase() : v === '' ? 0 : typeof v === 'number' ? Math.round(v * 1e9) / 1e9 : v, kx = k(x), ky = k(y), gx = g(x), gy = g(y), d = kx !== ky ? kx - ky : kx === 2 ? gx.localeCompare(gy, 'fr') : gx - gy;
      return { '=': d === 0, '<>': d !== 0, '<': d < 0, '>': d > 0, '<=': d <= 0, '>=': d >= 0 }[a.o];
    }
    case 'p': throw E('#VALEUR!');
    case 'f': {
      const A = a.args;
      switch (a.f) {
        case 'SOMME': return plate(A).reduce((s, v) => s + v, 0);
        case 'MOYENNE': { const v = plate(A); if (!v.length) throw E('#DIV/0!'); return v.reduce((s, x) => s + x, 0) / v.length; }
        case 'MIN': case 'MAX': { const v = plate(A); return v.length ? v.reduce((m, x) => a.f === 'MIN' ? Math.min(m, x) : Math.max(m, x)) : 0; }
        case 'MEDIANE': { const v = plate(A).sort((x, y) => x - y), n = v.length; if (!n) throw E('#NOMBRE!'); return n % 2 ? v[(n - 1) / 2] : (v[n / 2 - 1] + v[n / 2]) / 2; }
        case 'NB': return plate(A).length;
        case 'NB.SI': {
          if (A[0].t !== 'p' && A[0].t !== 'r') throw E('#VALEUR!');
          const z = A[0].t === 'p' ? plage(nom(A[0].a.c, A[0].a.l) + ':' + nom(A[0].b.c, A[0].b.l)) : [nom(A[0].c, A[0].l)], crit = V(A[1]), m = /^(<=|>=|<>|<|>|=)?(.*)$/.exec(String(crit)), o = m[1] || '=', c = saisie(typeof crit === 'number' ? String(crit).replace('.', ',') : m[2]);
          return z.filter(r => { const v = env.val(r); if (estErreur(v)) return false; if (v === undefined || v === '') return c === ''; if (typeof c === 'number') { if (typeof v !== 'number') return o === '<>'; const d = v - c; return { '=': d === 0, '<>': d !== 0, '<': d < 0, '>': d > 0, '<=': d <= 0, '>=': d >= 0 }[o]; } const e = String(v).toLowerCase() === String(c).toLowerCase(); return o === '<>' ? !e : o === '=' && e; }).length;
        }
        case 'SI': return vrai(V(A[0])) ? V(A[1]) : A[2] ? V(A[2]) : false;
        case 'ET': return A.every(x => vrai(V(x))); case 'OU': return A.some(x => vrai(V(x)));
        case 'ARRONDI': { const n = 10 ** nb(V(A[1])), x = nb(V(A[0])); return Math.sign(x) * Math.round(Math.abs(x) * n + 1e-9) / n; }
        case 'ALEA': return env.hasard();
        case 'ALEA.ENTRE.BORNES': { const m = Math.ceil(nb(V(A[0]))), n = Math.floor(nb(V(A[1]))); if (n < m) throw E('#NOMBRE!'); return m + Math.floor(env.hasard() * (n - m + 1)); }
        case 'RACINE': { const x = nb(V(A[0])); if (x < 0) throw E('#NOMBRE!'); return Math.sqrt(x); }
        case 'ENT': return Math.floor(nb(V(A[0])) + 1e-12); case 'ABS': return Math.abs(nb(V(A[0])));
      }
    }
  }
}
/* hasard répétable : la même graine donne les mêmes tirages */
export const graine = n => { let s = n >>> 0; return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const memo = new Map();
const arbre = s => { let a = memo.get(s); if (!a) { try { a = { a: analyser(s) }; } catch (e) { if (!(e instanceof Faute)) throw e; a = { f: e }; } if (memo.size > 4000) memo.clear(); memo.set(s, a); } return a; };
export const faute = s => arbre(s).f || null;
export const arbreDe = s => arbre(s).a || null;

/* Calcule toute la feuille. cellules : { B2: 12, C2: '=B2*3' }. Rend une fonction val(ref). */
export function calculer(cellules, tirage = 1) {
  const fait = new Map(), encours = new Set();
  const val = r => {
    if (fait.has(r)) return fait.get(r);
    const b = cellules[r]; let v;
    if (b === undefined || b === null) v = '';
    else if (!estFormule(b)) v = b;
    else if (encours.has(r)) return E('#CERCLE');
    else {
      const { a, f } = arbre(b);
      if (f) v = E(['fonction', 'mot'].includes(f.code) ? '#NOM?' : '#ERREUR');
      else {
        encours.add(r); const p = lire(r), h = graine(tirage * 7919 + p.l * 131 + p.c * 17);
        try { v = valeur(a, { val, hasard: h }); if (v === '') v = 0; if (typeof v === 'number') v = Math.round(v * 1e11) / 1e11 + 0; } catch (e) { if (estErreur(e)) v = e; else throw e; }
        encours.delete(r);
      }
    }
    fait.set(r, v); return v;
  };
  return val;
}

/* ── Recopier : on décale les références, sauf ce qui est bloqué par $ ── */
export function decaler(f, dc, dl) {
  if (!estFormule(f)) return f;
  return f.split(/("[^"]*")/).map((m, i) => i % 2 ? m : m.replace(/(\$?)\b([A-Za-z]{1,2})(\$?)(\d+)(?![A-Za-z0-9(])/g, (z, fc, c, fl, l) => {
    const nc = fc ? numCol(c.toUpperCase()) : numCol(c.toUpperCase()) + dc, nl = fl ? +l : +l + dl;
    return nc < 1 || nl < 1 ? '#REF!' : fc + col(nc) + fl + nl;
  })).join('').replace(/#REF!/g, 'XX0');
}
export function recopier(cellules, source, cibles) {
  const s = lire(source), r = {}; for (const c of cibles) { if (c === source) continue; const p = lire(c); r[c] = decaler(cellules[source], p.c - s.c, p.l - s.l); } return r;
}
/* F4 : B1 → $B$1 → B$1 → $B1 → B1 ; ici on fait le plus utile, B1 ↔ $B$1, puis les deux mixtes */
export const tournerDollar = r => { const m = /^(\$?)([A-Za-z]{1,2})(\$?)(\d+)$/.exec(r), e = (m[1] ? 2 : 0) + (m[3] ? 1 : 0), n = { 0: 3, 3: 1, 1: 2, 2: 0 }[e]; return (n & 2 ? '$' : '') + m[2] + (n & 1 ? '$' : '') + m[4]; };
export const REFS = /(\$?[A-Za-z]{1,2}\$?\d+)(:\$?[A-Za-z]{1,2}\$?\d+)?(?![A-Za-z0-9(])/g;

/* ── Écrire un nombre à la française ── */
const milliers = s => s.replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f');
export function nombre(x, dec) {
  if (typeof x !== 'number') return String(x);
  let s = dec === undefined ? String(Math.round(x * 1e4) / 1e4) : (Math.round((Math.abs(x) + 1e-9) * 10 ** dec) / 10 ** dec * (x < 0 ? -1 : 1)).toFixed(dec);
  if (/e/.test(s)) s = String(x); if (/^-0([.]0*)?$/.test(s)) s = s.slice(1);
  const [e, d] = s.replace('-', '').split('.'); return (s[0] === '-' ? '−' : '') + milliers(e) + (d ? ',' + d : '');
}
export function afficher(v, f) {
  if (estErreur(v)) return v.err; if (typeof v === 'boolean') return v ? 'VRAI' : 'FAUX'; if (typeof v !== 'number') return v === undefined ? '' : String(v);
  if (!f) return nombre(v); if (f === 'brut') return String(v).replace('.', ',').replace('-', '−');
  if (f === '€') return nombre(v, Math.abs(v - Math.round(v)) < 1e-9 ? 0 : 2) + '\u00a0€';
  if (f === '%') return nombre(v * 100, Math.abs(v * 100 - Math.round(v * 100)) < 1e-9 ? 0 : 1) + '\u00a0%';
  if (/^\d$/.test(f)) return nombre(v, +f);
  const m = /^(\d)?\s?(.*)$/.exec(f); return nombre(v, m[1] === undefined ? undefined : +m[1]) + '\u00a0' + m[2];
}
