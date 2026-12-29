/* moteur.js — Guide le robot : lit un terrain et exécute un programme, sans rien afficher.
   (le même fichier sert au jeu et aux vérifications de tests/verifier.mjs)

   Terrain { g:[lignes], n:[[ligne, colonne, nombre]…], dit: nombre à annoncer (facultatif),
             retour: le drapeau est au départ, repere:[ligne, colonne de l'origine], cache: drapeau invisible }
     # vide   . case   * pièce   G arrivée   n case enneigée   N neige + pièce   x caisse   ^ > v < départ
   Bloc { t, … }
     av | ga | dr | saut            avn { n:valeur }   avancer de n cases
     rep  { n:valeur, body }            jusqu { c:condition, body }
     si   { c, body }                   sinon { c, body, sinon }
     met  { v:boîte, x:valeur }         aj    { v, x }            dire { x }
     trou                               (emplacement vide, à remplir)
   Valeur    : un nombre, ou { t:'var', v } { t:'sol' } { t:'+'|'-'|'*', a, b }, ou null (case vide)
   Condition : { t:'devant'|'gauche'|'droite'|'arrivee'|'neige'|'caisse'|'piece' } { t:'non', a } { t:'='|'<'|'>', a, b }, ou null */
export const DIRS = [[-1, 0], [0, 1], [1, 0], [0, -1]];
const DEPART = { '^': 0, '>': 1, 'v': 2, '<': 3 };
const MAX = 4000;

export function lireTerrain(t) {
  const h = t.g.length, w = Math.max(...t.g.map(l => l.length)), cases = [];
  let depart = null, arrivee = null; const pieces = [];
  for (let r = 0; r < h; r++) {
    const L = [];
    for (let c = 0; c < w; c++) {
      const ch = t.g[r][c] || '#';
      if (ch === '#') { L.push(null); continue; }
      const k = { neige: ch === 'n' || ch === 'N', caisse: ch === 'x', n: 0 };
      L.push(k);
      if (ch in DEPART) depart = { r, c, d: DEPART[ch] };
      else if (ch === 'G') arrivee = { r, c };
      else if (ch === '*' || ch === 'N') pieces.push(r + ',' + c);
    }
    cases.push(L);
  }
  (t.n || []).forEach(([r, c, n]) => { cases[r][c].n = n; });
  if (t.retour) arrivee = { r: depart.r, c: depart.c };
  return { h, w, cases, depart, arrivee, pieces, dit: t.dit, g: t.g, repere: t.repere, cache: !!t.cache };
}
export const caseEn = (m, r, c) => (r >= 0 && r < m.h && c >= 0 && c < m.w ? m.cases[r][c] : null);

export function neuf(m) {
  return { r: m.depart.r, c: m.depart.c, d: m.depart.d, reste: new Set(m.pieces), boites: {}, piece: false, pas: 0, fini: false, issue: null, bloc: null, dit: undefined, chemin: [[m.depart.r, m.depart.c]] };
}
const surArrivee = (m, s) => !!m.arrivee && s.r === m.arrivee.r && s.c === m.arrivee.c;

export function valeur(x, m, s) {
  if (typeof x === 'number') return x;
  if (!x) return NaN;
  if (x.t === 'var') return s.boites[x.v] || 0;
  if (x.t === 'sol') return caseEn(m, s.r, s.c).n;
  const a = valeur(x.a, m, s), b = valeur(x.b, m, s);
  return x.t === '+' ? a + b : x.t === '-' ? a - b : a * b;
}
export function vrai(c, m, s) {
  if (!c) return false;
  const voir = q => { const [dr, dc] = DIRS[(s.d + q) % 4]; return caseEn(m, s.r + dr, s.c + dc); };
  switch (c.t) {
    case 'devant': return !!voir(0);
    case 'droite': return !!voir(1);
    case 'gauche': return !!voir(3);
    case 'caisse': { const k = voir(0); return !!k && k.caisse; }
    case 'arrivee': return surArrivee(m, s);
    case 'neige': return caseEn(m, s.r, s.c).neige;
    case 'piece': return s.piece;
    case 'non': return !vrai(c.a, m, s);
    default: { const a = valeur(c.a, m, s), b = valeur(c.b, m, s); return c.t === '=' ? a === b : c.t === '<' ? a < b : a > b; }
  }
}

/* Chaque « yield » est un évènement à montrer : { k, b:bloc, … } */
function* suite(L, m, s) {
  for (const b of L) {
    if (s.fini) return;
    if (++s.pas > MAX) { s.fini = true; s.issue = 'boucle'; s.bloc = b; return; }
    if (b.t === 'av' || b.t === 'saut' || b.t === 'avn') for (let fois = b.t === 'avn' ? Math.round(valeur(b.n, m, s)) : 1; fois > 0; fois--) {
      if (++s.pas > MAX) { s.fini = true; s.issue = 'boucle'; s.bloc = b; return; }
      const n = b.t === 'saut' ? 2 : 1, [dr, dc] = DIRS[s.d], k = caseEn(m, s.r + dr, s.c + dc), cible = caseEn(m, s.r + dr * n, s.c + dc * n);
      let rate = null;
      if (b.t !== 'saut') rate = !k ? 'vide' : k.caisse ? 'choc' : null;
      else rate = !k || !k.caisse ? 'rien' : !cible ? 'vide' : cible.caisse ? 'choc' : null;
      if (rate) { s.fini = true; s.issue = rate; s.bloc = b; yield { k: 'rate', b, rate, r: s.r + dr * n, c: s.c + dc * n }; return; }
      s.r += dr * n; s.c += dc * n; s.chemin.push([s.r, s.c]);
      s.piece = s.reste.delete(s.r + ',' + s.c);
      yield { k: b.t === 'saut' ? 'saut' : 'av', b, piece: s.piece };
    }
    else if (b.t === 'ga' || b.t === 'dr') { s.d = (s.d + (b.t === 'dr' ? 1 : 3)) % 4; yield { k: 'tourne', b, sens: b.t === 'dr' ? 1 : -1 }; }
    else if (b.t === 'rep') {
      const n = Math.round(valeur(b.n, m, s));
      for (let i = 0; i < n; i++) {
        yield { k: 'tour', b, i: i + 1, n };
        yield* suite(b.body, m, s);
        if (s.fini) return;
        if (++s.pas > MAX) { s.fini = true; s.issue = 'boucle'; s.bloc = b; return; }
      }
      if (!(n > 0)) yield { k: 'tour', b, i: 0, n };
    } else if (b.t === 'jusqu') {
      for (;;) {
        const v = vrai(b.c, m, s);
        yield { k: 'test', b, v };
        if (v) break;
        yield* suite(b.body, m, s);
        if (s.fini) return;
        if (++s.pas > MAX) { s.fini = true; s.issue = 'boucle'; s.bloc = b; return; }
      }
    } else if (b.t === 'si' || b.t === 'sinon') {
      const v = vrai(b.c, m, s);
      yield { k: 'test', b, v };
      yield* suite(v ? b.body : b.sinon || [], m, s);
    } else if (b.t === 'met' || b.t === 'aj') {
      const x = valeur(b.x, m, s);
      s.boites[b.v] = b.t === 'met' ? x : (s.boites[b.v] || 0) + x;
      yield { k: 'boite', b, v: b.v, x: s.boites[b.v] };
    } else if (b.t === 'dire') { s.dit = valeur(b.x, m, s); yield { k: 'dire', b, x: s.dit }; }
  }
}
export function* executer(prog, m, s) {
  yield* suite(prog, m, s);
  if (s.fini) return;
  s.fini = true;
  s.issue = !m.arrivee ? (s.reste.size ? 'pieces' : m.dit === undefined ? (m.pieces.length ? 'gagne' : 'fin') : s.dit === m.dit ? 'gagne' : 'dit') : !surArrivee(m, s) ? (m.arrivee && s.chemin.some(p => p[0] === m.arrivee.r && p[1] === m.arrivee.c) ? 'depasse' : 'court')
    : s.reste.size ? 'pieces' : m.dit !== undefined && s.dit !== m.dit ? 'dit' : 'gagne';
}
export function jouer(prog, terrain) {
  const m = terrain.cases ? terrain : lireTerrain(terrain), s = neuf(m);
  for (const _ of executer(prog, m, s)) { /* rien à montrer */ }
  return s;
}

export const copie = o => JSON.parse(JSON.stringify(o));
/* parcourt tous les blocs : f(bloc, liste, rang) */
export function visiter(L, f) { L.forEach((b, i) => { f(b, L, i); if (b.body) visiter(b.body, f); if (b.sinon) visiter(b.sinon, f); }); }
export function compter(L) { let n = 0; visiter(L, () => n++); return n; }
const videX = (x, cond) => x == null || (typeof x === 'object' && (('a' in x && videX(x.a)) || ('b' in x && videX(x.b)) || (x.t === 'non' && !x.a)));
export function trous(L) { // cases et emplacements encore vides
  let n = 0;
  visiter(L, b => { if (b.t === 'trou') n++; ['n', 'c', 'x'].forEach(k => { if (k in b && videX(b[k])) n++; }); });
  return n;
}

/* Une erreur classique se cache-t-elle derrière l'échec ? */
export function erreurClassique(prog, terrains) {
  const gagne = p => terrains.every(t => jouer(p, t).issue === 'gagne');
  const p = copie(prog); let ga = 0;
  visiter(p, b => { if (b.t === 'ga') { b.t = 'dr'; ga++; } else if (b.t === 'dr') { b.t = 'ga'; ga++; } });
  if (ga && gagne(p)) return 'gauchedroite';
  let un = false; const q = copie(prog);
  visiter(q, b => { if (un || (b.t !== 'rep' && b.t !== 'avn') || typeof b.n !== 'number') return; [1, -1].forEach(d => { if (un) return; b.n += d; if (gagne(q)) un = true; b.n -= d; }); });
  if (un) return 'compte';
  let ini = false;
  visiter(prog, b => { if (b.t !== 'rep' && b.t !== 'jusqu') return; b.body.forEach((x, i) => { if (ini || x.t !== 'met') return; const c = copie(prog); let fait = false; visiter(c, (y, L, j) => { if (!fait && y.id === b.id) { fait = true; const [m] = y.body.splice(i, 1); L.splice(j, 0, m); } }); if (gagne(c)) ini = true; }); });
  if (ini) return 'remise';
  return null;
}

/* Labyrinthe sans boucle, n × n salles */
export function labyrinthe(n, hasard = Math.random) {
  const N = 2 * n - 1, g = Array.from({ length: N }, () => Array(N).fill('#')), vu = Array.from({ length: n }, () => Array(n).fill(false)), pile = [[0, 0]];
  vu[0][0] = true; g[0][0] = '.';
  while (pile.length) {
    const [r, c] = pile[pile.length - 1];
    const v = DIRS.map(([a, b]) => [r + a, c + b, a, b]).filter(([a, b]) => a >= 0 && a < n && b >= 0 && b < n && !vu[a][b]);
    if (!v.length) { pile.pop(); continue; }
    const [a, b, dr, dc] = v[Math.floor(hasard() * v.length)];
    vu[a][b] = true; g[2 * r + dr][2 * c + dc] = '.'; g[2 * a][2 * b] = '.'; pile.push([a, b]);
  }
  g[0][0] = g[0][1] === '.' ? '>' : 'v'; g[N - 1][N - 1] = 'G';
  return { g: g.map(l => l.join('')) };
}
