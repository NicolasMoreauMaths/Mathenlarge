/* ══════════════════════════════════════════════════════════════════════
   MOTEUR DES DEVOIRS MAISON — commun à tous les devoirs du site.
   Il est chargé par la page élève de chaque devoir et par l'espace de
   correction (dm-prof.html). Il ne contient AUCUN énoncé : un devoir se
   déclare dans son propre fichier « …-contenu.js » avec DM.definir({…}),
   et ses réponses dans « …-corrige.js » avec DM.chargerCorrige({…}).
   Une correction faite ici profite donc à tous les devoirs.

   Sommaire
     1. Déclaration d'un devoir (titre, date limite, compétences, questions)
     2. Calcul exact : fractions, lecture et calcul d'une expression
     3. Écriture mathématique (affichage des fractions)
     4. Outils de texte
     5. Planches de géométrie (quadrillage, figures, constructions)
     6. Schéma à colorier (mosaïque)
     7. Types de questions
     8. État d'une réponse, vérification et affichage
     9. Indices d'authenticité
    10. Styles partagés
   ══════════════════════════════════════════════════════════════════════ */
(function (root) {
'use strict';
var DM = {};

/* ═══════════════ 1. DÉCLARATION D'UN DEVOIR ═══════════════ */
/* L'espace de correction est le même pour tous les devoirs. */
DM.PAGE_PROF = 'https://mathenlarge.fr/dm-prof.html';

/* Les six compétences mathématiques du programme (cycle 4). Chaque devoir y
   ajoute sa propre phrase pour l'élève (« eleve ») et les exercices concernés (« ou »). */
var COMPETENCES = [
  { k: 'chercher', nom: 'Chercher' }, { k: 'modeliser', nom: 'Modéliser' }, { k: 'representer', nom: 'Représenter' },
  { k: 'raisonner', nom: 'Raisonner' }, { k: 'calculer', nom: 'Calculer' }, { k: 'communiquer', nom: 'Communiquer' }
];
DM.COMPETENCES = COMPETENCES.map(function (c) { return { k: c.k, nom: c.nom, eleve: '', ou: '' }; });
/* Les six, quel que soit le devoir affiché : pour suivre un élève d'un devoir à l'autre. */
DM.COMPETENCES_TOUTES = COMPETENCES.map(function (c) { return { k: c.k, nom: c.nom }; });
DM.NIVEAUX = [
  { n: 1, nom: 'Insuffisante', court: 'Insuff.' },
  { n: 2, nom: 'Fragile', court: 'Fragile' },
  { n: 3, nom: 'Satisfaisante', court: 'Satisf.' },
  { n: 4, nom: 'Très bonne', court: 'Très bonne' }
];
/* « vendredi 26 février 2027 à 20 h », à l'heure de Paris, à partir de la date ISO. */
DM.texteDate = function (iso) {
  var d = new Date(iso);
  try {
    var jour = d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Paris' }).replace(/ 1 /, ' 1er ');
    var hm = d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Europe/Paris' }).split(':');
    return jour + ' à ' + (+hm[0]) + ' h' + (+hm[1] ? ' ' + hm[1] : '');
  } catch (e) { return d.toLocaleString(); }
};
DM.EXERCICES = []; DM.QUESTIONS = []; DM.Q_PAR_ID = {}; DM.PLANCHES = {}; DM.MOSA = null; DM.PIEGES = {}; DM.LEURRES = [];
/* Un devoir se déclare en une fois (voir 3emedm2-contenu.js, qui sert de modèle). */
DM.definir = function (d) {
  ['ID', 'NUMERO', 'TITRE', 'TITRE_COURT', 'NIVEAU', 'NIVEAU_COURT', 'DEADLINE', 'PAGE_ELEVE', 'CORRIGE', 'FICHIER', 'PHOTO_AIDE',
    'EXERCICES', 'QUESTIONS', 'PLANCHES', 'MOSA', 'PIEGES', 'LEURRES'].forEach(function (k) { if (d[k] !== undefined) DM[k] = d[k]; });
  if (d.PAGE_PROF) DM.PAGE_PROF = d.PAGE_PROF;
  DM.DEADLINE_TEXTE = DM.texteDate(DM.DEADLINE);
  /* Un devoir ne déclare que les compétences qu'il travaille : seules celles-là sont évaluées. */
  DM.COMPETENCES = COMPETENCES.filter(function (c) { return !d.COMPETENCES || d.COMPETENCES[c.k]; }).map(function (c) {
    var x = (d.COMPETENCES || {})[c.k] || {};
    return { k: c.k, nom: c.nom, eleve: x.eleve || '', ou: x.ou || '' };
  });
  DM.Q_PAR_ID = {};
  DM.QUESTIONS.forEach(function (q) { DM.Q_PAR_ID[q.id] = q; });
  DM.defini = true;
};

/* ═══════════════ 2. CALCUL EXACT ═══════════════ */
function pgcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
function Q(n, d) {
  if (d === undefined) d = 1;
  if (!isFinite(n) || !isFinite(d) || d === 0) return null;
  if (d < 0) { n = -n; d = -d; }
  var g = pgcd(n, d);
  return { n: n / g, d: d / g };
}
var qAdd = function (a, b) { return Q(a.n * b.d + b.n * a.d, a.d * b.d); };
var qSub = function (a, b) { return Q(a.n * b.d - b.n * a.d, a.d * b.d); };
var qMul = function (a, b) { return Q(a.n * b.n, a.d * b.d); };
var qDiv = function (a, b) { return b.n === 0 ? null : Q(a.n * b.d, a.d * b.n); };
var qNeg = function (a) { return Q(-a.n, a.d); };
var qEq = function (a, b) { return !!a && !!b && a.n === b.n && a.d === b.d; };
function qPow(a, e) { var r = Q(1); for (var i = 0; i < e; i++) r = qMul(r, a); return r; }
DM.Q = Q; DM.qEq = qEq; DM.qDiv = qDiv;

/* Une expression est enregistrée sous forme de texte : les caractères tels
   quels, et une fraction entre accolades : {numérateur/dénominateur}.
   Exemple : {3/4}−{5/6}. Dans un énoncé, ⟨2⟩ désigne le trou n°2. */
var MOINS = '−';
function normCar(c) {
  if (c === '-' || c === '–') return MOINS;
  if (c === '*' || c === 'x' || c === 'X') return '×';
  if (c === ':') return '÷';
  if (c === '.') return ',';
  return c;
}
function parse(src) {
  src = String(src == null ? '' : src);
  var i = 0;
  function row(dans) {
    var out = [];
    while (i < src.length) {
      var c = src[i];
      if (c === '{') {
        i++;
        var n = row(true);
        if (src[i] === '/') i++;
        var d = row(true);
        if (src[i] === '}') i++;
        out.push({ f: 1, n: n, d: d });
      } else if (c === '/' || c === '}') {
        if (dans) break;
        i++;
      } else if (c === '⟨') {
        var j = src.indexOf('⟩', i);
        if (j < 0) { i++; continue; }
        out.push({ h: +src.slice(i + 1, j) });
        i = j + 1;
      } else { out.push({ c: c }); i++; }
    }
    return out;
  }
  return row(false);
}
function ser(row) {
  var s = '';
  for (var k = 0; k < row.length; k++) {
    var nd = row[k];
    if (nd.f) s += '{' + ser(nd.n) + '/' + ser(nd.d) + '}';
    else if (nd.h !== undefined) s += '⟨' + nd.h + '⟩';
    else s += nd.c;
  }
  return s;
}
DM.parse = parse; DM.ser = ser;

function evalRow(row) {
  var t = [], num = '', k, nd, c;
  function flush() {
    if (num === '') return true;
    if (!/^\d+(,\d+)?$/.test(num)) return false;
    var p = num.split(',');
    t.push({ k: 'n', v: p[1] ? Q(parseInt(p[0] + p[1], 10), Math.pow(10, p[1].length)) : Q(parseInt(p[0], 10)) });
    num = '';
    return true;
  }
  for (k = 0; k < row.length; k++) {
    nd = row[k];
    if (nd.f) {
      if (!flush()) return null;
      var a = evalRow(nd.n), b = evalRow(nd.d);
      if (!a || !b || b.n === 0) return null;
      t.push({ k: 'n', v: qDiv(a, b) });
    } else if (nd.h !== undefined) { return null; }
    else {
      c = normCar(nd.c);
      if (/[0-9,]/.test(c)) num += c;
      else if (c === ' ' || c === ' ' || c === ' ') { if (!flush()) return null; }
      else {
        if (!flush()) return null;
        if ('+−×÷()²³'.indexOf(c) < 0) return null;
        t.push({ k: c });
      }
    }
  }
  if (!flush()) return null;
  if (!t.length) return null;
  var p = 0;
  function peek() { return t[p] && t[p].k; }
  function expr() {
    var a = term(); if (!a) return null;
    while (peek() === '+' || peek() === MOINS) {
      var op = t[p++].k, b = term(); if (!b) return null;
      a = op === '+' ? qAdd(a, b) : qSub(a, b);
    }
    return a;
  }
  function term() {
    var a = fact(); if (!a) return null;
    for (;;) {
      var kk = peek(), b;
      if (kk === '×' || kk === '÷') {
        p++; b = fact(); if (!b) return null;
        a = kk === '×' ? qMul(a, b) : qDiv(a, b);
        if (!a) return null;
      } else if (kk === '(') { b = fact(); if (!b) return null; a = qMul(a, b); }
      else break;
    }
    return a;
  }
  function fact() {
    var kk = peek(), a;
    if (kk === MOINS) { p++; a = fact(); return a && qNeg(a); }
    if (kk === '+') { p++; return fact(); }
    return puis();
  }
  function puis() {
    var a = prim(); if (!a) return null;
    while (peek() === '²' || peek() === '³') a = qPow(a, t[p++].k === '²' ? 2 : 3);
    return a;
  }
  function prim() {
    var kk = peek(), a;
    if (kk === 'n') return t[p++].v;
    if (kk === '(') { p++; a = expr(); if (!a || peek() !== ')') return null; p++; return a; }
    return null;
  }
  var r = expr();
  if (!r || p !== t.length) return null;
  return r;
}
/* Valeur d'une expression (null si elle n'est pas calculable). */
DM.valeur = function (src) { return evalRow(parse(src)); };
/* Une ligne peut contenir plusieurs « = » : on rend la valeur de chaque morceau. */
DM.valeursLigne = function (src) {
  var row = parse(src), parts = [[]];
  row.forEach(function (nd) { if (nd.c === '=') parts.push([]); else parts[parts.length - 1].push(nd); });
  return parts.filter(function (p) { return ser(p).replace(/\s/g, '') !== ''; }).map(evalRow);
};
/* Forme du résultat final : 'entier', 'decimal', 'irr' (fraction irréductible),
   'red' (fraction encore simplifiable) ou 'autre' (calcul non terminé). */
DM.forme = function (src) {
  var s = String(src || '').replace(/[\s  ]/g, '').replace(/-/g, MOINS);
  var parts = s.split('='); s = parts[parts.length - 1];
  if (/^[−+]?\d+$/.test(s)) return 'entier';
  if (/^[−+]?\d+,\d+$/.test(s)) return 'decimal';
  var m = s.match(/^([−+]?)\{([−+]?)(\d+)\/([−+]?)(\d+)\}$/);
  if (m) {
    var n = +m[3], d = +m[5];
    if (d === 0) return 'autre';
    return (pgcd(n, d) === 1 && d !== 1) ? 'irr' : 'red';
  }
  return 'autre';
};
DM.ecrireQ = function (q) {
  if (!q) return '';
  if (q.d === 1) return (q.n < 0 ? MOINS : '') + Math.abs(q.n);
  return (q.n < 0 ? MOINS : '') + '{' + Math.abs(q.n) + '/' + q.d + '}';
};

/* ═══════════════ 3. ÉCRITURE MATHÉMATIQUE ═══════════════ */
function esc(s) {
  return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
DM.esc = esc;
/* Rend le HTML d'une ligne ; o.trou(i) fournit le HTML d'un trou. */
function rowHTML(row, o) {
  var h = '', prev = null;
  row.forEach(function (nd) {
    if (nd.f) {
      h += '<span class="mfr"><span class="mnum">' + (rowHTML(nd.n, o) || '<span class="mvide"></span>') +
           '</span><span class="mden">' + (rowHTML(nd.d, o) || '<span class="mvide"></span>') + '</span></span>';
      prev = 'v';
    } else if (nd.h !== undefined) {
      h += (o && o.trou) ? o.trou(nd.h) : '<span class="mvide"></span>';
      prev = 'v';
    } else {
      var c = nd.c;
      if (c === ' ') return;
      if ('+−×÷=-'.indexOf(c) >= 0) {
        var un = (c === MOINS || c === '+' || c === '-') && (prev === null || prev === 'op' || prev === '(');
        h += '<span class="' + (un ? 'mun' : 'mop') + '">' + (c === '-' ? MOINS : c) + '</span>';
        prev = un ? 'un' : 'op';
      } else {
        h += '<span class="mc">' + esc(c) + '</span>';
        prev = c === '(' ? '(' : 'v';
      }
    }
  });
  return h;
}
DM.rowHTML = rowHTML;
DM.math = function (src, o) { return '<span class="m">' + rowHTML(parse(src), o) + '</span>'; };
/* Version « texte brut » d'une expression (pour le résumé du mail). */
DM.mathTexte = function (src) {
  function t(row) {
    return row.map(function (nd) {
      if (nd.f) {
        var a = t(nd.n), b = t(nd.d);
        var simple = /^[−\d,]*$/;
        return (simple.test(a) ? a : '(' + a + ')') + '/' + (simple.test(b) ? b : '(' + b + ')');
      }
      return nd.c || '';
    }).join('');
  }
  return t(parse(src));
};
/* Gabarit d'énoncé : ⟦…⟧ = écriture mathématique, ⟨i⟩ = trou n° i, ;; = nouvelle ligne. */
DM.gabarit = function (tpl, trou) {
  var lignes = String(tpl).split(';;');
  var html = lignes.map(function (l) {
    var out = '', re = /⟦([^⟧]*)⟧|⟨(\d+)⟩/g, last = 0, m;
    while ((m = re.exec(l))) {
      out += l.slice(last, m.index);
      if (m[1] !== undefined) out += DM.math(m[1], { trou: trou });
      else out += trou(+m[2]);
      last = re.lastIndex;
    }
    out += l.slice(last);
    return lignes.length > 1 ? '<div class="gab-l">' + out + '</div>' : out;
  }).join('');
  return html;
};

/* ═══════════════ 4. OUTILS DE TEXTE ═══════════════ */
DM.norm = function (s) {
  return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[’'`]/g, "'").replace(/[^a-z0-9' ]/g, ' ').replace(/\s+/g, ' ').trim();
};
function lev(a, b) {
  var m = a.length, n = b.length, d = [], i, j;
  for (i = 0; i <= m; i++) d[i] = [i];
  for (j = 0; j <= n; j++) d[0][j] = j;
  for (i = 1; i <= m; i++) for (j = 1; j <= n; j++)
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[m][n];
}
/* Compare un mot tapé à la liste des mots acceptés : true, 'ortho' (une ou deux lettres d'écart) ou false. */
DM.motOk = function (saisi, acceptes) {
  var s = DM.norm(saisi).replace(/^(le|la|les|un|une|l'|des|du|de la) ?/, '').trim();
  if (!s) return null;
  var best = false;
  acceptes.forEach(function (a) {
    var an = DM.norm(a);
    if (s === an) best = true;
    else if (best !== true && an.length >= 6 && lev(s, an) <= 2) best = 'ortho';
  });
  return best;
};

/* ═══════════════ 5. PLANCHES DE GÉOMÉTRIE ═══════════════
   Coordonnées en carreaux, origine en haut à gauche, y vers le bas.
   Chaque planche : cols × rows carreaux, des points et figures donnés,
   et des « cibles » : les points que l'élève doit placer. */
var U = 40, PAD = 26;
DM.U = U; DM.PAD = PAD;
var P = '′';   /* prime : A′ */


DM.lirePlaces = function (s) {
  var o = {};
  String(s || '').split(';').forEach(function (part) {
    var m = part.match(/^(.+):(-?\d+),(-?\d+)$/);
    if (m) o[m[1]] = [+m[2], +m[3]];
  });
  return o;
};
DM.ecrirePlaces = function (cfg, places) {
  return (cfg.cibles || []).filter(function (c) { return places[c.nom]; })
    .map(function (c) { return c.nom + ':' + places[c.nom][0] + ',' + places[c.nom][1]; }).join(';');
};

var DIRS = DM.DIRS = { n: [0, -13, 'middle'], s: [0, 25, 'middle'], e: [13, 6, 'start'], w: [-13, 6, 'end'],
             ne: [10, -9, 'start'], nw: [-10, -9, 'end'], se: [10, 21, 'start'], sw: [-10, 21, 'end'] };
function lab(x, y, dir, txt, cls) {
  var d = DIRS[dir] || DIRS.ne;
  return '<text class="bd-lab ' + (cls || '') + '" x="' + (x * U + d[0]) + '" y="' + (y * U + d[1]) + '" text-anchor="' + d[2] + '">' + esc(txt) + '</text>';
}
function coords(cfg, p) { return typeof p === 'string' ? cfg.pts[p] : p; }
function polyPts(cfg, liste) {
  return liste.map(function (p) { var c = coords(cfg, p); return (c[0] * U) + ',' + (c[1] * U); }).join(' ');
}
/* Coupe la droite (pq) au bord de la planche. */
function coupe(p, q, cols, rows) {
  var dx = q[0] - p[0], dy = q[1] - p[1], t0 = -1e9, t1 = 1e9;
  function bord(den, num) {       /* den·t <= num */
    if (den === 0) return num >= 0;
    var t = num / den;
    if (den > 0) t1 = Math.min(t1, t); else t0 = Math.max(t0, t);
    return true;
  }
  if (!bord(-dx, p[0]) || !bord(dx, cols - p[0]) || !bord(-dy, p[1]) || !bord(dy, rows - p[1]) || t0 > t1) return null;
  return [[p[0] + t0 * dx, p[1] + t0 * dy], [p[0] + t1 * dx, p[1] + t1 * dy]];
}

/* Fond de la planche : papier, quadrillage, repère, figures et points donnés. */
DM.plancheFond = function (cfg) {
  var W = cfg.cols * U, H = cfg.rows * U, s = '', i;
  s += '<rect class="bd-papier" x="0" y="0" width="' + W + '" height="' + H + '" rx="6"/>';
  for (i = 1; i < cfg.cols; i++) s += '<line class="bd-g" x1="' + i * U + '" y1="0" x2="' + i * U + '" y2="' + H + '"/>';
  for (i = 1; i < cfg.rows; i++) s += '<line class="bd-g" x1="0" y1="' + i * U + '" x2="' + W + '" y2="' + i * U + '"/>';
  if (cfg.rep) {
    var ox = cfg.rep.ox, oy = cfg.rep.oy;
    s += '<line class="bd-rep" x1="0" y1="' + oy * U + '" x2="' + (W - 4) + '" y2="' + oy * U + '" marker-end="url(#bd-fl-rep)"/>';
    s += '<line class="bd-rep" x1="' + ox * U + '" y1="' + H + '" x2="' + ox * U + '" y2="4" marker-end="url(#bd-fl-rep)"/>';
    for (i = 0; i <= cfg.cols; i++) if (i !== ox && i < cfg.cols)
      s += '<line class="bd-rep" x1="' + i * U + '" y1="' + (oy * U - 4) + '" x2="' + i * U + '" y2="' + (oy * U + 4) + '"/>' +
           '<text class="bd-grad" x="' + i * U + '" y="' + (oy * U + 17) + '" text-anchor="middle">' + String(i - ox).replace('-', MOINS) + '</text>';
    for (i = 1; i <= cfg.rows; i++) if (i !== oy)
      s += '<line class="bd-rep" x1="' + (ox * U - 4) + '" y1="' + i * U + '" x2="' + (ox * U + 4) + '" y2="' + i * U + '"/>' +
           '<text class="bd-grad" x="' + (ox * U - 8) + '" y="' + (i * U + 4) + '" text-anchor="end">' + String(oy - i).replace('-', MOINS) + '</text>';
    s += '<text class="bd-grad" x="' + (ox * U - 8) + '" y="' + (oy * U + 17) + '" text-anchor="end">0</text>';
  }
  (cfg.polys || []).forEach(function (pl) {
    s += '<polygon class="bd-poly bd-' + pl.cls + '" points="' + polyPts(cfg, pl.p) + '"/>';
    if (pl.lab) s += '<text class="bd-nom bd-nom-' + pl.cls + '" x="' + pl.labAt[0] * U + '" y="' + (pl.labAt[1] * U + 7) + '" text-anchor="middle">' + pl.lab + '</text>';
  });
  if (cfg.axe) {
    s += '<line class="bd-axe" x1="' + cfg.axe.a[0] * U + '" y1="' + cfg.axe.a[1] * U + '" x2="' + cfg.axe.b[0] * U + '" y2="' + cfg.axe.b[1] * U + '"/>';
    s += '<text class="bd-lab bd-lab-axe" x="' + cfg.axe.labAt[0] * U + '" y="' + (cfg.axe.labAt[1] * U + 6) + '">' + cfg.axe.lab + '</text>';
  }
  (cfg.fleches || []).forEach(function (f) {
    s += '<line class="bd-fleche" x1="' + f.a[0] * U + '" y1="' + f.a[1] * U + '" x2="' + f.b[0] * U + '" y2="' + f.b[1] * U + '" marker-end="url(#bd-fl)"/>';
  });
  Object.keys(cfg.pts || {}).forEach(function (nom) {
    var p = cfg.pts[nom];
    s += '<circle class="bd-pt' + (p[3] === 'c' ? ' bd-pt-centre' : '') + '" cx="' + p[0] * U + '" cy="' + p[1] * U + '" r="' + (p[3] === 'c' ? 6 : 4.2) + '"/>';
    s += lab(p[0], p[1], p[2], nom, p[3] === 'c' ? 'bd-lab-centre' : '');
  });
  return s;
};
/* Figure qui glisse vers son image (découverte de la translation) : t entre 0 et 1. */
DM.plancheGlisse = function (cfg, t, final) {
  var g = cfg.glisse; if (!g) return '';
  var dx = g.v[0] * t, dy = g.v[1] * t, s = '';
  cfg.polys.forEach(function (pl) {
    s += '<polygon class="bd-poly bd-img" points="' + pl.p.map(function (p) { return ((p[0] + dx) * U) + ',' + ((p[1] + dy) * U); }).join(' ') + '"/>';
  });
  if (final) {
    Object.keys(g.noms).forEach(function (nom) {
      var p = cfg.pts[nom], q = [p[0] + g.v[0], p[1] + g.v[1]];
      s += '<line class="bd-fleche bd-fleche-fine" x1="' + p[0] * U + '" y1="' + p[1] * U + '" x2="' + q[0] * U + '" y2="' + q[1] * U + '" marker-end="url(#bd-fl)"/>';
      s += '<circle class="bd-pt bd-pt-img" cx="' + q[0] * U + '" cy="' + q[1] * U + '" r="4.2"/>' + lab(q[0], q[1], g.noms[nom][1], g.noms[nom][0], 'bd-lab-img');
    });
    s += '<text class="bd-nom bd-nom-img" x="' + g.labAt[0] * U + '" y="' + (g.labAt[1] * U + 7) + '" text-anchor="middle">' + g.lab + '</text>';
  }
  return s;
};
/* Tracés de l'élève : figure image, droite, traits de construction. o.traits, o.attendu */
DM.plancheTraces = function (cfg, places, o) {
  o = o || {}; var s = '';
  if (o.attendu && cfg.att) {
    if (cfg.mode === 'droite') {
      var sg = cfg.att.seg;
      s += '<line class="bd-att-l" x1="' + sg[0][0] * U + '" y1="' + sg[0][1] * U + '" x2="' + sg[1][0] * U + '" y2="' + sg[1][1] * U + '"/>';
    } else {
      (cfg.lie || []).forEach(function (ch) {
        s += '<polygon class="bd-att" points="' + ch.map(function (n) { return cfg.att[n][0] * U + ',' + cfg.att[n][1] * U; }).join(' ') + '"/>';
      });
      (cfg.cibles || []).forEach(function (c) {
        var a = cfg.att[c.nom];
        s += '<circle class="bd-att-pt" cx="' + a[0] * U + '" cy="' + a[1] * U + '" r="5"/>';
      });
    }
  }
  if (o.traits) (cfg.cibles || []).forEach(function (c) {
    var src = c.de || c.vers, q = places[c.nom];
    if (src && q) { var p = cfg.pts[src]; s += '<line class="bd-trait" x1="' + p[0] * U + '" y1="' + p[1] * U + '" x2="' + q[0] * U + '" y2="' + q[1] * U + '"/>'; }
  });
  if (cfg.mode === 'droite') {
    var a = places[cfg.cibles[0].nom], b = places[cfg.cibles[1].nom];
    if (a && b && (a[0] !== b[0] || a[1] !== b[1])) {
      var cl = coupe(a, b, cfg.cols, cfg.rows);
      if (cl) s += '<line class="bd-axe bd-axe-eleve" x1="' + cl[0][0] * U + '" y1="' + cl[0][1] * U + '" x2="' + cl[1][0] * U + '" y2="' + cl[1][1] * U + '"/>';
    }
  }
  (cfg.lie || []).forEach(function (ch) {
    var tous = ch.every(function (n) { return places[n]; });
    if (tous && ch.length > 2) {
      s += '<polygon class="bd-poly bd-eleve" points="' + ch.map(function (n) { return places[n][0] * U + ',' + places[n][1] * U; }).join(' ') + '"/>';
    } else {
      for (var i = 0; i < ch.length; i++) {
        var p = places[ch[i]], q = places[ch[(i + 1) % ch.length]];
        if (p && q && (i + 1 < ch.length || ch.length > 2))
          s += '<line class="bd-poly bd-eleve" x1="' + p[0] * U + '" y1="' + p[1] * U + '" x2="' + q[0] * U + '" y2="' + q[1] * U + '"/>';
      }
    }
  });
  return s;
};
/* Points placés par l'élève. o.verdict = {nom: true/false}, o.actif = nom */
DM.planchePoints = function (cfg, places, o) {
  o = o || {}; var s = '';
  (cfg.cibles || []).forEach(function (c) {
    var p = places[c.nom]; if (!p) return;
    var v = o.verdict && o.verdict[c.nom];
    var cls = 'bd-pe' + (c.centre ? ' bd-pe-centre' : '') + (v === true ? ' ok' : v === false ? ' ko' : '') + (o.actif === c.nom ? ' actif' : '');
    s += '<g class="bd-pg" data-nom="' + esc(c.nom) + '"><circle class="bd-prise" cx="' + p[0] * U + '" cy="' + p[1] * U + '" r="19"/>' +
         '<circle class="' + cls + '" cx="' + p[0] * U + '" cy="' + p[1] * U + '" r="7"/>' + lab(p[0], p[1], c.dir, c.nom, 'bd-lab-eleve') + '</g>';
  });
  return s;
};
DM.plancheDefs = '<defs>' +
  '<marker id="bd-fl" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="bd-fl-tete" d="M0,0 L10,5 L0,10 z"/></marker>' +
  '<marker id="bd-fl-rep" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path class="bd-fl-rep" d="M0,1 L10,5 L0,9 z"/></marker>' +
  '</defs>';
/* Planche complète, sans interaction (page prof, corrigé, impression). */
DM.planche = function (cfg, places, o) {
  o = o || {}; places = places || {};
  var W = cfg.cols * U, H = cfg.rows * U;
  return '<svg class="bd ' + (o.cls || '') + '" viewBox="' + (-PAD) + ' ' + (-PAD) + ' ' + (W + 2 * PAD) + ' ' + (H + 2 * PAD) + '" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + esc(cfg.alt || 'Figure') + '">' +
    DM.plancheDefs + '<g data-c="fond">' + DM.plancheFond(cfg) + '</g>' +
    '<g data-c="glisse">' + (cfg.glisse ? DM.plancheGlisse(cfg, 1, true) : '') + '</g>' +
    '<g data-c="traces">' + DM.plancheTraces(cfg, places, o) + '</g>' +
    '<g data-c="points">' + DM.planchePoints(cfg, places, o) + '</g><g data-c="viseur"></g><g data-c="annot">' + (o.annot || '') + '</g></svg>';
};
DM.verifPlanche = function (cfg, places) {
  var det = {}, nb = 0, ok = 0;
  if (cfg.mode === 'droite') {
    var e = cfg.att.eq, n0 = cfg.cibles[0].nom, n1 = cfg.cibles[1].nom, a = places[n0], b = places[n1];
    var sur = function (p) { return !!p && e[0] * p[0] + e[1] * p[1] + e[2] === 0; };
    if (!a && !b) return { note: null, det: det };
    det[n0] = a ? sur(a) : null; det[n1] = b ? sur(b) : null;
    var bon = sur(a) && sur(b) && (a[0] !== b[0] || a[1] !== b[1]);
    return { note: bon ? 'ok' : (sur(a) || sur(b)) ? 'part' : 'ko', det: det };
  }
  cfg.cibles.forEach(function (c) {
    var p = places[c.nom], a = cfg.att[c.nom];
    if (!p) { det[c.nom] = null; return; }
    nb++;
    det[c.nom] = p[0] === a[0] && p[1] === a[1];
    if (det[c.nom]) ok++;
  });
  if (!nb) return { note: null, det: det };
  var total = cfg.cibles.length;
  return { note: ok === total ? 'ok' : ok * 2 >= total ? 'part' : 'ko', det: det };
};

/* ═══════════════ 6. SCHÉMA À COLORIER (MOSAÏQUE) ═══════════════
   DM.MOSA = { cols, rows } est déclaré par le devoir. Valeur : une lettre par case,
   b = bleu, j = jaune, w = blanc, . = pas colorié */
DM.mosaCases = function () { return DM.MOSA ? DM.MOSA.cols * DM.MOSA.rows : 0; };
DM.mosaique = function (val, o) {
  val = String(val || ''); o = o || {};
  var s = '<div class="mosa' + (o.actif ? ' mosa-actif' : '') + '" style="grid-template-columns:repeat(' + DM.MOSA.cols + ',1fr)">';
  for (var i = 0, n = DM.mosaCases(); i < n; i++) {
    var c = val[i] || '.';
    s += '<button type="button" class="mosa-c mosa-' + (c === 'b' ? 'b' : c === 'j' ? 'j' : c === 'w' ? 'w' : 'v') + '" data-i="' + i + '"' + (o.actif ? '' : ' tabindex="-1"') + ' aria-label="Case ' + (i + 1) + '"></button>';
  }
  return s + '</div>';
};
DM.verifMosaique = function (val) {
  val = String(val || '');
  var b = 0, j = 0, autre = 0;
  for (var i = 0, n = DM.mosaCases(); i < n; i++) { var c = val[i] || '.'; if (c === 'b') b++; else if (c === 'j') j++; else autre++; }
  var a = DM.MOSA.att;
  if (b + j === 0 || !a) return { note: null, b: b, j: j };
  return { note: (b === a.b && j === a.j) ? 'ok' : (b === a.b || j === a.j) ? 'part' : 'ko', b: b, j: j, blancs: autre };
};

/* ═══════════════ 7. TYPES DE QUESTIONS ═══════════════
   Les questions d'un devoir sont déclarées dans son fichier de contenu. Types :
     trous   — phrase ou calcul à trous. Réponse : valeurs séparées par |
               trou n (nombre), s (liste de choix), t (mot à taper)
     calcul  — calcul rédigé ligne par ligne. Réponse : lignes séparées par ↵
     choix   — un choix (Vrai/Faux, Oui/Non) puis une justification. Réponse : choix|texte
     texte   — rédaction avec amorce
     planche — construction sur quadrillage. Réponse : A′:9,9;B′:10,5
     mosaique (schéma à colorier), essais (tableau d'essais : 12,8,36;…)
   Les réponses attendues ne sont jamais dans le fichier de contenu : elles sont
   dans le fichier corrigé, que la page élève ne charge qu'après la date limite. */

/* ═══════════════ 8. ÉTAT, VÉRIFICATION ET AFFICHAGE ═══════════════ */
DM.lignes = function (val) { return String(val || '').split('\n').filter(function (l) { return l.replace(/\s/g, '') !== ''; }); };
DM.trous = function (q, val) {
  var t = String(val == null ? '' : val).split('|');
  while (t.length < q.trous.length) t.push('');
  return t;
};
/* Début de phrase proposé à l'élève selon son choix (ne dépend pas de la bonne réponse). */
DM.AMORCES = {
  Vrai: 'C\'est vrai car ', Faux: 'C\'est faux. Contre-exemple : ',
  Oui: 'Oui, c\'est possible : par exemple avec ', Non: 'Non, c\'est impossible car '
};
/* Découpe une réponse « choix|texte ». */
DM.choix = function (val) {
  val = String(val == null ? '' : val);
  var i = val.indexOf('|');
  return i < 0 ? { c: val, t: '' } : { c: val.slice(0, i), t: val.slice(i + 1) };
};
/* Ce que l'élève a réellement écrit, une fois l'amorce retirée. */
DM.texteUtile = function (q, val) {
  var t = String(val == null ? '' : val), am = [];
  if (q.type === 'choix') { t = DM.choix(val).t; am = Object.keys(DM.AMORCES).map(function (k) { return DM.AMORCES[k]; }); }
  else if (q.amorce) am = [q.amorce];
  t = t.trim();
  am.forEach(function (a) { a = a.trim(); if (t.indexOf(a) === 0) t = t.slice(a.length); });
  return t.trim();
};
/* Intitulés des trois colonnes d'un tableau d'essais (q.cols dans le contenu du devoir). */
DM.colonnesEssais = function (q) { return q.cols || ['Valeur 1', 'Valeur 2', 'Résultat']; };
DM.essais = function (val) {
  return String(val || '').split(';').map(function (x) { var c = x.split(','); while (c.length < 3) c.push(''); return c; });
};
/* État d'une réponse, sans rien savoir du corrigé : 'vide', 'partiel' ou 'complet'. */
DM.etat = function (q, val) {
  val = val == null ? '' : String(val);
  var nb, tot;
  if (q.type === 'trous') {
    var h = DM.trous(q, val); tot = q.trous.length;
    nb = h.filter(function (x) { return String(x).trim() !== ''; }).length;
  } else if (q.type === 'calcul') { tot = 1; nb = DM.lignes(val).length ? 1 : 0; }
  else if (q.type === 'choix') { tot = 2; nb = (DM.choix(val).c ? 1 : 0) + (DM.texteUtile(q, val).length >= 3 ? 1 : 0); }
  else if (q.type === 'texte') { tot = 1; nb = DM.texteUtile(q, val).length >= 3 ? 1 : 0; }
  else if (q.type === 'planche') {
    var cfg = DM.PLANCHES[q.planche], pl = DM.lirePlaces(val); tot = cfg.cibles.length;
    nb = cfg.cibles.filter(function (c) { return pl[c.nom]; }).length;
  } else if (q.type === 'mosaique') { tot = 1; nb = /[bj]/.test(val) ? 1 : 0; }
  else if (q.type === 'essais') {
    tot = 1;
    nb = DM.essais(val).some(function (c) { return c[0].trim() !== '' && c[1].trim() !== '' && c[2].trim() !== ''; }) ? 1 :
         (val.replace(/[;,\s]/g, '') !== '' ? 0.5 : 0);
  } else { tot = 1; nb = val.trim() ? 1 : 0; }
  return nb === 0 ? 'vide' : nb >= tot ? 'complet' : 'partiel';
};

/* Le corrigé du devoir (son fichier « …-corrige.js ») vient se brancher ici. */
DM.corrigeCharge = false;
/* Une copie entièrement juste, construite à partir du corrigé (une fois celui-ci chargé).
   Sert aux copies d'exemple de l'espace de correction et aux tests de cohérence d'un devoir. */
DM.reponsesJustes = function () {
  var juste = {};
  DM.QUESTIONS.forEach(function (q) {
    if (q.type === 'trous') juste[q.id] = q.trous.map(function (t) { return Array.isArray(t.r) ? t.r[0] : t.r; }).join('|');
    else if (q.type === 'calcul') juste[q.id] = q.corr.join('\n');
    else if (q.type === 'choix') juste[q.id] = q.rep + '|' + DM.AMORCES[q.rep] + q.corr.replace(/^(Vrai|Faux|Oui|Non)[.,:]? (Contre-exemple : )?/, '').replace(/^./, function (x) { return x.toLowerCase(); });
    else if (q.type === 'texte') juste[q.id] = q.corr;
    else if (q.type === 'essais') juste[q.id] = q.essai ? q.essai.ex : '';
    else if (q.type === 'planche') { var cfg = DM.PLANCHES[q.planche], pl = {}; if (cfg.mode === 'droite') { pl[cfg.cibles[0].nom] = cfg.att.pts[0]; pl[cfg.cibles[1].nom] = cfg.att.pts[1]; } else cfg.cibles.forEach(function (c) { pl[c.nom] = cfg.att[c.nom]; }); juste[q.id] = DM.ecrirePlaces(cfg, pl); }
    else if (q.type === 'mosaique') juste[q.id] = DM.MOSA.att.ex;
  });
  return juste;
};

DM.chargerCorrige = function (C) {
  DM.QUESTIONS.forEach(function (q) {
    var c = C.questions[q.id]; if (!c) return;
    if (c.r && q.trous) q.trous.forEach(function (tr, i) { tr.r = c.r[i]; });
    ['rep', 'corr', 'expl', 'essai'].forEach(function (k) { if (c[k] !== undefined) q[k] = c[k]; });
    if (C.verifs && C.verifs[q.id]) q.verif = C.verifs[q.id];
  });
  Object.keys(C.planches || {}).forEach(function (k) { DM.PLANCHES[k].att = C.planches[k]; });
  if (DM.MOSA) DM.MOSA.att = C.mosaique;
  DM.EXEMPLES = C.exemples || null;
  DM.MARQUES = C.marques;
  DM.corrigeCharge = true;
};

function verifTrou(tr, v) {
  if (v === '' || v == null) return null;
  if (tr.t === 'n') return qEq(DM.valeur(v), DM.valeur(tr.r));
  if (tr.t === 's') return v === tr.r;
  return DM.motOk(v, tr.r);
}
/* Rend { note: 'ok' | 'part' | 'ko' | null, … } ; null = à apprécier par le professeur (ou vide). */
DM.verifier = function (q, val) {
  val = val == null ? '' : String(val);
  var vide = DM.etat(q, val) === 'vide';
  var r = { note: null, vide: vide, auto: false };
  if (!DM.corrigeCharge) return r;
  if (q.type === 'trous') {
    var h = DM.trous(q, val);
    r.det = q.verif ? q.verif(h) : q.trous.map(function (tr, i) { return verifTrou(tr, h[i]); });
    r.auto = true;
    if (vide) return r;
    var bons = r.det.filter(function (b) { return b === true || b === 'ortho'; }).length;
    r.bons = bons; r.total = q.trous.length;
    r.note = bons === r.total ? 'ok' : bons * 2 >= r.total ? 'part' : 'ko';
  } else if (q.type === 'calcul') {
    var att = DM.valeur(q.rep), L = DM.lignes(val);
    r.auto = true;
    r.lignes = L.map(function (l) {
      var vs = DM.valeursLigne(l);
      return { src: l, ok: vs.length ? vs.every(function (v) { return v ? qEq(v, att) : false; }) : null, lisible: vs.every(function (v) { return !!v; }) };
    });
    if (!L.length) return r;
    var dern = r.lignes[r.lignes.length - 1], f = DM.forme(dern.src), attF = DM.forme(q.rep);
    r.forme = f;
    r.finalOk = !!dern.ok;
    r.simplifie = dern.ok && (f === attF || (attF === 'entier' && f === 'entier'));
    var fausses = r.lignes.filter(function (l) { return l.ok === false; }).length;
    if (dern.ok && r.simplifie && !fausses) r.note = 'ok';
    else if (dern.ok || r.lignes.some(function (l) { return l.ok; })) r.note = 'part';
    else r.note = 'ko';
    r.uneLigne = L.length === 1 && !/=/.test(L[0]);
  } else if (q.type === 'choix') {
    var cx = DM.choix(val), ch = cx.c;
    r.choix = ch; r.texte = DM.texteUtile(q, val); r.choixOk = ch ? ch === q.rep : null;
    if (ch && ch !== q.rep) { r.note = 'ko'; r.auto = true; }
  } else if (q.type === 'planche') {
    var cfg = DM.PLANCHES[q.planche], v = DM.verifPlanche(cfg, DM.lirePlaces(val));
    r.auto = true; r.det = v.det; r.note = v.note;
  } else if (q.type === 'mosaique') {
    var m = DM.verifMosaique(val);
    r.auto = true; r.note = m.note; r.det = m;
  } else if (q.type === 'essais') {
    var rows = DM.essais(val).filter(function (c) { return c.join('').trim() !== ''; });
    /* La règle vient du corrigé : essai = { somme, coefs: [a, b], cible, unite, ex }.
       Un essai (x, y, résultat) est cohérent si x + y = somme (quand elle est imposée) et résultat = a·x + b·y ;
       il aboutit si, en plus, résultat = cible. */
    var re = q.essai;
    r.rangs = rows.map(function (c) {
      var b = DM.valeur(c[0]), mm = DM.valeur(c[1]), s = DM.valeur(c[2]);
      if (!re || !b || !mm || !s) return { c: c, ok: null };
      var coh = b.d === 1 && mm.d === 1 && (re.somme == null || b.n + mm.n === re.somme) && qEq(s, Q(re.coefs[0] * b.n + re.coefs[1] * mm.n));
      return { c: c, ok: coh, trouve: coh && qEq(s, Q(re.cible)) };
    });
    r.auto = !!re;
    if (re && rows.length) {
      var coh2 = r.rangs.filter(function (x) { return x.ok; }).length;
      r.note = r.rangs.some(function (x) { return x.trouve; }) ? 'ok' : coh2 ? 'part' : 'ko';
    }
  }
  return r;
};
/* Début d'une ligne de calcul : « A = » pour un calcul donné ; pour un calcul que
   l'élève pose lui-même, rien sur la première ligne puis « = » sur les suivantes. */
DM.prefixe = function (q, i) { return q.libre ? (i ? '=' : '') : q.nom + '='; };
/* Libellé d'une question pour le professeur (avec l'écriture mathématique). */
DM.libelle = function (q) {
  if (q.type === 'calcul' && q.donne) return DM.math(q.nom + '=' + q.donne);
  return DM.gabarit(q.lab || '', function () { return '…'; });
};
function cl(b) { return b === true ? 'ok' : b === 'ortho' ? 'ortho' : b === false ? 'ko' : 'vide'; }
/* Réponse de l'élève, mise en forme. v = résultat de DM.verifier (pour colorer), ou null. */
DM.rendu = function (q, val, v, o) {
  val = val == null ? '' : String(val); o = o || {};
  if (q.type === 'trous') {
    var h = DM.trous(q, val);
    return '<div class="rd-trous' + (q.grille ? ' rd-grille' : '') + (q.guide ? ' rd-guide' : '') + '">' + DM.gabarit(q.tpl, function (i) {
      var tr = q.trous[i], x = h[i], c = (v && v.det) ? cl(v.det[i]) : (x === '' ? 'vide' : '');
      var dedans = x === '' ? '&nbsp;' : tr.t === 'n' ? DM.math(x) : esc(x);
      return '<span class="rt rt-' + c + '">' + dedans + '</span>';
    }) + '</div>';
  }
  if (q.type === 'calcul') {
    var L = DM.lignes(val);
    if (!L.length) return '<div class="rd-vide">Pas de réponse</div>';
    return '<div class="rd-calc">' + (q.donne ? '<div class="rc-l rc-donne">' + DM.math(q.nom + '=' + q.donne) + '</div>' : '') +
      L.map(function (l, i) {
        var e = v && v.lignes && v.lignes[i];
        return '<div class="rc-l">' + DM.math(DM.prefixe(q, i) + l) + (e ? '<span class="rc-v rc-' + (e.ok === true ? 'ok' : e.ok === false ? (e.lisible ? 'ko' : 'ill') : 'ill') + '">' +
          (e.ok === true ? '✓' : e.ok === false && e.lisible ? '✗' : '?') + '</span>' : '') + '</div>';
      }).join('') + '</div>';
  }
  if (q.type === 'choix') {
    var cx = DM.choix(val), ch = cx.c, txt = cx.t;
    return '<div class="rd-choix">' + (ch ? '<span class="rt rt-' + ((v && q.rep) ? cl(ch === q.rep) : '') + '">' + esc(ch) + '</span>' : '<span class="rt rt-vide">pas de choix</span>') +
      (DM.texteUtile(q, val) ? '<div class="rd-texte">' + esc(txt).replace(/\n/g, '<br>') + '</div>' : '<div class="rd-vide">Pas de justification</div>') + '</div>';
  }
  if (q.type === 'texte') {
    if (!DM.texteUtile(q, val)) return '<div class="rd-vide">Pas de réponse</div>';
    return '<div class="rd-texte">' + esc(val).replace(/\n/g, '<br>') + '</div>';
  }
  if (q.type === 'planche') {
    var cfg = DM.PLANCHES[q.planche];
    return '<div class="rd-planche">' + DM.planche(cfg, DM.lirePlaces(val), { attendu: !!o.attendu, verdict: (v && v.det) || null, traits: !!o.traits, annot: o.annot }) + '</div>';
  }
  if (q.type === 'mosaique') return '<div class="rd-mosa">' + DM.mosaique(val) + '</div>';
  if (q.type === 'essais') {
    var rows = DM.essais(val).filter(function (c) { return c.join('').trim() !== ''; });
    if (!rows.length) return '<div class="rd-vide">Pas d\'essai</div>';
    return '<table class="rd-essais"><tr>' + DM.colonnesEssais(q).map(function (c) { return '<th>' + esc(c) + '</th>'; }).join('') + '<th></th></tr>' + rows.map(function (c, k) {
      var e = v && v.rangs && v.rangs[k];
      return '<tr><td>' + DM.math(c[0] || '') + '</td><td>' + DM.math(c[1] || '') + '</td><td>' + DM.math(c[2] || '') + '</td><td>' +
        (e ? (e.ok === true ? '<span class="rc-v rc-ok">' + (e.trouve ? '✓ ' + q.essai.cible + (q.essai.unite ? ' ' + esc(q.essai.unite) : '') : '✓ essai cohérent') + '</span>' : e.ok === false ? '<span class="rc-v rc-ko">✗ incohérent</span>' : '') : '') + '</td></tr>';
    }).join('') + '</table>';
  }
  return esc(val);
};
/* Réponse attendue, mise en forme. */
DM.attendu = function (q) {
  var s = '';
  if (!DM.corrigeCharge) return s;
  if (q.type === 'trous') {
    s = '<div class="rd-trous' + (q.grille ? ' rd-grille' : '') + (q.guide ? ' rd-guide' : '') + '">' + DM.gabarit(q.tpl, function (i) {
      var tr = q.trous[i], r = Array.isArray(tr.r) ? tr.r[0] : tr.r;
      return '<span class="rt rt-att">' + (tr.t === 'n' ? DM.math(r) : esc(r)) + '</span>';
    }) + '</div>';
  } else if (q.type === 'calcul') {
    s = '<div class="rd-calc">' + (q.donne ? '<div class="rc-l rc-donne">' + DM.math(q.nom + '=' + q.donne) + '</div>' : '') +
      q.corr.map(function (l, i) { return '<div class="rc-l">' + DM.math(DM.prefixe(q, i) + l) + '</div>'; }).join('') + '</div>';
  } else if (q.type === 'choix' || q.type === 'texte') {
    s = '<div class="rd-texte">' + esc(q.corr) + '</div>';
  } else if (q.type === 'planche') {
    var cfg = DM.PLANCHES[q.planche], pl = {};
    if (cfg.mode === 'droite') { pl[cfg.cibles[0].nom] = cfg.att.pts[0]; pl[cfg.cibles[1].nom] = cfg.att.pts[1]; }
    else cfg.cibles.forEach(function (c) { pl[c.nom] = cfg.att[c.nom]; });
    s = '<div class="rd-planche">' + DM.planche(cfg, pl, { traits: true }) + '</div>';
  } else if (q.type === 'mosaique') {
    s = '<div class="rd-mosa">' + DM.mosaique(DM.MOSA.att.ex) + '</div>';
  } else if (q.type === 'essais' && q.essai && q.essai.ex) {
    s = DM.rendu(q, q.essai.ex, DM.verifier(q, q.essai.ex));
  }
  return s;
};
DM.explication = function (q) {
  return q.expl ? DM.gabarit(q.expl, function () { return ''; }) : '';
};
/* Résumé en texte brut (corps du mail). */
DM.resumeTexte = function (q, val) {
  val = val == null ? '' : String(val);
  if (DM.etat(q, val) === 'vide') return '(vide)';
  if (q.type === 'calcul') return (q.libre ? '' : q.nom + ' = ') + DM.lignes(val).map(DM.mathTexte).join(' = ');
  if (q.type === 'trous') return DM.trous(q, val).map(function (x) { return x === '' ? '_' : DM.mathTexte(x); }).join(' | ');
  if (q.type === 'choix') return val.replace('|', ' — ');
  if (q.type === 'mosaique') { var m = DM.verifMosaique(val); return m.b + ' bleus, ' + m.j + ' jaunes'; }
  return val.replace(/\n/g, ' / ');
};

/* ═══════════════ 10. STYLES PARTAGÉS ═══════════════ */
DM.CSS = [
  /* Écriture mathématique */
  '.m{display:inline-flex;align-items:center;flex-wrap:nowrap;font-family:"Times New Roman",Cambria,Georgia,serif;font-size:1.16em;line-height:1.25;white-space:nowrap;vertical-align:middle}',
  '.m .mc{padding:0 .02em}.m .mop{padding:0 .28em}.m .mun{padding:0 .03em 0 .08em}',
  '.m .mfr{display:inline-flex;flex-direction:column;align-items:center;vertical-align:middle;margin:0 .14em;text-align:center}',
  '.m .mnum{display:inline-flex;align-items:center;justify-content:center;padding:0 .22em .08em;min-width:.9em}',
  '.m .mden{display:inline-flex;align-items:center;justify-content:center;padding:.08em .22em 0;min-width:.9em;border-top:.09em solid currentColor;align-self:stretch}',
  '.m .mfr .mfr{font-size:.86em}',
  '.m .mvide{display:inline-block;width:.85em;height:1em;border:1.5px dashed var(--muted,#888);border-radius:4px;opacity:.6}',
  '.gab-l{margin:.45rem 0;line-height:2.1}',
  /* Planches */
  '.bd{display:block;width:100%;height:auto;max-width:100%;-webkit-user-select:none;user-select:none}',
  '.bd-papier{fill:var(--bd-papier,#fffdf8);stroke:var(--bd-bord,#cfc5b6);stroke-width:1.5}',
  '.bd-g{stroke:var(--bd-grille,#ddd4c6);stroke-width:1}',
  '.bd-rep{stroke:var(--navy,#1b2a4a);stroke-width:1.8;fill:none}.bd-fl-rep{fill:var(--navy,#1b2a4a)}',
  '.bd-grad{font:600 12px "Plus Jakarta Sans",sans-serif;fill:var(--muted,#6b7280)}',
  '.bd-poly{stroke-width:2.6;stroke-linejoin:round;stroke-linecap:round}',
  '.bd-fig{fill:rgba(107,63,160,.17);stroke:var(--purple,#6b3fa0)}',
  '.bd-img{fill:rgba(232,160,0,.2);stroke:var(--gold-fonce,#b97a00)}',
  '.bd-eleve{fill:rgba(13,148,136,.16);stroke:var(--teal,#0d9488)}',
  'line.bd-eleve{fill:none}',
  '.bd-att{fill:rgba(5,150,105,.07);stroke:var(--green,#059669);stroke-width:2;stroke-dasharray:7 5}',
  '.bd-att-l{stroke:var(--green,#059669);stroke-width:2.4;stroke-dasharray:7 5}',
  '.bd-att-pt{fill:none;stroke:var(--green,#059669);stroke-width:2}',
  '.bd-axe{stroke:var(--coral,#f4623a);stroke-width:2.8;stroke-dasharray:11 6;stroke-linecap:round}',
  '.bd-axe-eleve{stroke:var(--teal,#0d9488);stroke-dasharray:none}',
  '.bd-fleche{stroke:var(--coral,#f4623a);stroke-width:3;stroke-linecap:round}.bd-fleche-fine{stroke-width:1.8;stroke-dasharray:5 4}.bd-fl-tete{fill:var(--coral,#f4623a)}',
  '.bd-trait{stroke:var(--muted,#6b7280);stroke-width:1.4;stroke-dasharray:4 5}',
  '.bd-pt{fill:var(--purple,#6b3fa0)}.bd-pt-centre{fill:var(--coral,#f4623a);stroke:var(--bd-papier,#fff);stroke-width:2}.bd-pt-img{fill:var(--gold-fonce,#b97a00)}',
  '.bd-lab{font:italic 700 18px Fraunces,Georgia,serif;fill:var(--navy,#1b2a4a);paint-order:stroke;stroke:var(--bd-papier,#fffdf8);stroke-width:4px;stroke-linejoin:round}',
  '.bd-lab-axe,.bd-lab-centre{fill:var(--coral-dark,#c0401c)}.bd-lab-eleve{fill:var(--teal-fonce,#0b6f66)}.bd-lab-img{fill:var(--gold-fonce,#b97a00)}',
  '.bd-nom{font:900 24px Fraunces,Georgia,serif;paint-order:stroke;stroke:var(--bd-papier,#fffdf8);stroke-width:5px}.bd-nom-fig{fill:var(--purple,#6b3fa0)}.bd-nom-img{fill:var(--gold-fonce,#b97a00)}',
  '.bd-pe{fill:var(--teal,#0d9488);stroke:var(--bd-papier,#fff);stroke-width:2.5}.bd-pe-centre{fill:var(--coral,#f4623a)}',
  '.bd-pe.ok{fill:var(--green,#059669)}.bd-pe.ko{fill:var(--lvl-red,#b91c1c)}',
  '.bd-prise{fill:transparent}',
  /* Mosaïque */
  '.mosa{display:grid;grid-template-columns:repeat(5,1fr);gap:5px;max-width:330px;padding:8px;background:var(--navy,#1b2a4a);border-radius:12px}',
  '.mosa-c{aspect-ratio:1;border:0;border-radius:6px;padding:0;background:#f8f5ef;cursor:default}',
  '.mosa-actif .mosa-c{cursor:pointer}.mosa-b{background:#2f6fde}.mosa-j{background:#f5b921}.mosa-w{background:#fff}',
  '.mosa-v{background:#f8f5ef repeating-linear-gradient(45deg,transparent 0 6px,rgba(27,42,74,.09) 6px 8px)}',
  /* Réponses mises en forme (corrigé, page prof) */
  '.rt{display:inline-block;min-width:2.2em;text-align:center;padding:.05em .5em;margin:0 .15em;border-radius:7px;border:1.5px solid var(--border,#ddd);background:var(--card,#fff);font-weight:700;line-height:1.5}',
  '.m .rt{min-width:1.5em;padding:0 .3em;margin:.08em .1em;font-weight:400}',
  '.rt-ok{border-color:var(--green,#059669);background:var(--green-light,#d1fae5);color:var(--green-fonce,#04603f)}',
  '.rt-ortho{border-color:var(--gold,#e8a000);background:var(--gold-light,#fff8e1);color:#7a5200}',
  '.rt-ko{border-color:var(--lvl-red,#b91c1c);background:var(--rouge-clair,#fee2e2);color:var(--lvl-red,#b91c1c)}',
  '.rt-vide{border-style:dashed;color:var(--muted,#888);font-weight:500;font-style:italic}',
  '.rt-att{border-color:var(--green,#059669);background:var(--green-light,#d1fae5);color:var(--green-fonce,#04603f)}',
  '.rd-grille{display:grid;grid-template-columns:repeat(auto-fill,minmax(205px,1fr));gap:.1rem 1.2rem}',
  '.rd-guide .gab-l{margin:.9rem 0}',
  '.rd-calc{display:flex;flex-direction:column;gap:.5rem;align-items:flex-start}',
  '.rc-l{display:flex;align-items:center;gap:.7rem}.rc-donne{color:var(--muted,#6b7280)}',
  '.rc-v{font:800 .8rem "Plus Jakarta Sans",sans-serif;padding:.12rem .5rem;border-radius:99px;white-space:nowrap}',
  '.rc-ok{background:var(--green-light,#d1fae5);color:var(--green-fonce,#04603f)}.rc-ko{background:var(--rouge-clair,#fee2e2);color:var(--lvl-red,#b91c1c)}.rc-ill{background:var(--gold-light,#fff8e1);color:#7a5200}',
  '.rd-texte{white-space:normal;line-height:1.7}.rd-vide{color:var(--muted,#888);font-style:italic}',
  '.rd-choix{display:flex;flex-direction:column;gap:.45rem;align-items:flex-start}',
  '.rd-planche{max-width:520px}.rd-mosa{max-width:260px}',
  '.rd-essais{border-collapse:collapse}.rd-essais th,.rd-essais td{border:1.5px solid var(--border,#ddd);padding:.3rem .8rem;text-align:center}.rd-essais th{font-size:.78rem;text-transform:uppercase;letter-spacing:.04em;color:var(--muted,#6b7280)}.rd-essais td:last-child,.rd-essais th:last-child{border:0;text-align:left}'
].join('\n');
DM.injecterCSS = function () {
  if (typeof document === 'undefined' || document.getElementById('dm2-css')) return;
  var st = document.createElement('style'); st.id = 'dm2-css'; st.textContent = DM.CSS;
  document.head.appendChild(st);
};

/* ═══════════════ 9. INDICES D'AUTHENTICITÉ ═══════════════
   Ce sont des indices, jamais des preuves. Ils servent à savoir avec quel
   élève rediscuter du devoir. Niveaux : 3 = fort, 2 = à regarder, 1 = information. */
DM.duree = function (sec) {
  var min = Math.round((sec || 0) / 60);
  return min >= 60 ? Math.floor(min / 60) + ' h ' + ('0' + (min % 60)).slice(-2) : min + ' min';
};
DM.indices = function (copie) {
  var out = [], r = copie.r || {}, tr = copie.tr || {};
  var leurres = copie.k || {};
  Object.keys(leurres).forEach(function (id) {
    if (String(leurres[id]).trim()) out.push({ n: 3, t: 'Un champ invisible à l\'écran a été rempli (« ' + String(leurres[id]).slice(0, 60) + ' ») : seul un outil automatique peut le voir.' });
  });
  DM.QUESTIONS.forEach(function (q) {
    if (!q.piege) return;
    var txt = DM.norm(r[q.id]);
    ((DM.MARQUES || {})[q.piege] || []).forEach(function (m) {
      if (txt.indexOf(m) >= 0) out.push({ n: 3, q: q.id, t: 'Exercice ' + q.ex + ', question ' + q.num + ' : la réponse suit une consigne cachée dans l\'énoncé, invisible à l\'écran. L\'énoncé a donc été copié-collé hors de la page, le plus souvent vers une IA.' });
    });
  });
  var f = tr.f || {};
  Object.keys(f).forEach(function (id) {
    var q = DM.Q_PAR_ID[id]; if (!q) return;
    var d = f[id], frappes = d[0] || 0, colles = d[1] || 0, carColles = d[2] || 0, saut = d[3] || 0;
    var lg = DM.texteUtile(q, r[id]).length;
    var ou = 'Exercice ' + q.ex + ', question ' + q.num;
    if (carColles >= 40 && carColles >= 0.6 * lg) out.push({ n: 2, q: id, t: ou + ' : texte collé (' + carColles + ' caractères collés en ' + colles + ' fois, pour une réponse de ' + lg + ' caractères).' });
    else if (lg >= 80 && frappes < 0.3 * lg && saut >= 40) out.push({ n: 2, q: id, t: ou + ' : texte apparu d\'un bloc (' + saut + ' caractères d\'un coup, ' + frappes + ' frappes au clavier pour ' + lg + ' caractères). Dictée vocale ou saisie automatique possibles.' });
  });
  if (tr.a !== undefined) {
    var remplies = 0;
    DM.QUESTIONS.forEach(function (q) { if (DM.etat(q, r[q.id]) !== 'vide') remplies++; });
    if (remplies >= 0.7 * DM.QUESTIONS.length && tr.a < 15 * 60) out.push({ n: 2, t: 'Devoir presque complet (' + remplies + ' questions sur ' + DM.QUESTIONS.length + ') en ' + DM.duree(tr.a) + ' de travail actif seulement.' });
    out.push({ n: 1, t: 'Temps de travail actif : ' + DM.duree(tr.a) + ', en ' + (tr.s || 1) + ' séance' + ((tr.s || 1) > 1 ? 's' : '') + '.' });
  }
  if (tr.h && tr.h[0] >= 15) out.push({ n: 1, t: 'A quitté la page ' + tr.h[0] + ' fois pendant le travail (' + DM.duree(tr.h[1]) + ' au total).' });
  out.sort(function (a, b) { return b.n - a.n; });
  return out;
};

root.MelDM = DM;
})(typeof window !== 'undefined' ? window : globalThis);
