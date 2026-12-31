/* ══════════════════════════════════════════════════════════════════════
   MODE SOMBRE DE L'ESPACE PROFESSEUR — appliqué d'office, un bouton dans la barre l'enlève.

   Chargé par espace-prof.html et par les pages qui s'affichent dedans, APRÈS leurs feuilles de style.
   Rien à écrire en double : ce fichier lit les styles de la page et en fabrique la version sombre
   (mêmes sélecteurs, couleurs converties). Une couleur ajoutée ou changée dans un .css suit donc toute seule.

     • le papier reste blanc : data-papier="…" sur la balise <script> donne les zones à laisser telles quelles
       (feuille d'un test, CV, étiquettes) ;
     • l'impression ne change pas : tout est réservé à l'écran ;
     • le choix est gardé sur l'appareil (localStorage « mel_prof_theme »), commun à toutes ces pages.
   Le quiz en direct n'est pas concerné : son décor de théâtre est déjà sombre, et il est projeté.
   ══════════════════════════════════════════════════════════════════════ */
(function () {
'use strict';
var CLE = 'mel_prof_theme', html = document.documentElement, moi = document.currentScript;
var PAPIER = (moi && moi.getAttribute('data-papier') || '').trim();
var VRAI = moi && moi.getAttribute('data-vrai') || '';   /* éléments dont la couleur est une donnée (choix d'une couleur) : jamais convertie */
var feuille = null, inline = null, connus = {}, nb = 0, racine = {}, guet = null, sombre = false;

/* ── Couleurs : lecture, passage en OKLCH (clarté, vivacité, teinte), retour ── */
var ctx = null, lues = {};
function lire(t) {
  if (t in lues) return lues[t];
  if (!ctx) ctx = document.createElement('canvas').getContext('2d');
  ctx.fillStyle = '#010203'; ctx.fillStyle = t; var s = ctx.fillStyle, m, c = null;
  if ((m = /^#(..)(..)(..)$/.exec(s))) c = [parseInt(m[1], 16), parseInt(m[2], 16), parseInt(m[3], 16), 1];
  else if ((m = /^rgba?\(([^)]+)\)$/.exec(s))) c = m[1].split(',').map(Number);
  if (s === '#010203') c = null;
  if (!c) return (lues[t] = null);
  var l = c.slice(0, 3).map(function (v) { v /= 255; return v <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); });
  var a = Math.cbrt(.4122214708 * l[0] + .5363325363 * l[1] + .0514459929 * l[2]), b = Math.cbrt(.2119034982 * l[0] + .6806995451 * l[1] + .1073969566 * l[2]), d = Math.cbrt(.0883024619 * l[0] + .2817188376 * l[1] + .6299787005 * l[2]);
  var L = .2104542553 * a + .793617785 * b - .0040720468 * d, A = 1.9779984951 * a - 2.428592205 * b + .4505937099 * d, B = .0259040371 * a + .7827717662 * b - .808675766 * d;
  return (lues[t] = { L: L, C: Math.hypot(A, B), H: Math.atan2(B, A), a: c.length > 3 ? c[3] : 1 });
}
function ecrire(L, C, H, al) {
  for (var k = 0; k < 24; k++, C *= .9) {
    var A = C * Math.cos(H), B = C * Math.sin(H), l = Math.pow(L + .3963377774 * A + .2158037573 * B, 3), m = Math.pow(L - .1055613458 * A - .0638541728 * B, 3), s = Math.pow(L - .0894841775 * A - 1.291485548 * B, 3);
    var r = [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s];
    if (k === 23 || r.every(function (v) { return v > -.002 && v < 1.002; })) break;
  }
  r = r.map(function (v) { v = Math.min(1, Math.max(0, v)); return Math.round(255 * (v <= .0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - .055)); });
  return 'rgba(' + r.join(',') + ',' + Math.round(al * 1000) / 1000 + ')';
}
function pente(x, P) { for (var i = 1; i < P.length; i++) if (x <= P[i][0]) { var a = P[i - 1], b = P[i]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); } return P[P.length - 1][1]; }
var BLEU = -1.65;                                     /* teinte des gris : le bleu nuit de l'espace */
var vive = function (c) { return c.a > .6 && c.L > .7 && c.C > .11; };   /* jaune, orange… : reste vif, avec du texte foncé */
var ROLES = {
  /* fond */
  b: function (c) {
    if (c.L < .72) {
      if (c.a < .25) return ecrire(Math.max(c.L, .75), c.C, c.H, c.a);   /* voile léger : il éclaircit au lieu d'assombrir */
      return c.L < .27 && c.a > .8 ? ecrire(.29, Math.max(c.C, .02), c.C < .02 ? BLEU : c.H, c.a) : null;
    }
    if (vive(c) || c.a < .4) return null;
    /* gris, blancs et beiges : cartes un peu plus claires que la page ; fonds teintés (lilas, vert pâle, jaune pâle…) : la même teinte, foncée */
    var d = c.H * 180 / Math.PI, g = c.C < .012 || (c.C < .021 && d > 40 && d < 115);
    return g ? ecrire(pente(c.L, [[.72, .42], [.8, .37], [.9, .31], [.94, .25], [.955, .185], [.985, .205], [1, .25]]), .022, BLEU, c.a)
      : ecrire(pente(c.L, [[.72, .42], [.85, .37], [1, .31]]), Math.min(.075, Math.max(.03, c.C * 1.5)), d < -40 && d > -75 ? -1.15 : c.H, c.a);   /* lilas : un peu plus bleu, sinon il vire au brun */
  },
  /* texte et traits de dessin */
  f: function (c) { if (c.L >= .72) return null; var g = c.C < .035; return ecrire(pente(c.L, [[0, .93], [.33, .92], [.55, .78], [.72, .78]]), g ? .012 : Math.min(.13, c.C), g ? BLEU : c.H, c.a); },
  /* bordures */
  t: function (c) {
    if (vive(c) || c.a < .3) return null;
    if (c.L > .72) { var g = c.C < .025; return ecrire(pente(c.L, [[.72, .5], [.85, .4], [1, .34]]), g ? .022 : Math.min(.09, c.C * 1.5), g ? BLEU : c.H, c.a); }
    return c.L < .6 ? ecrire(.66, c.C < .06 ? .03 : c.C, c.C < .06 ? BLEU : c.H, c.a) : null;
  },
  /* ombres */
  o: function (c) { return c.L > .72 ? ROLES.b(c) : c.a < 1 ? 'rgba(0,0,0,' + Math.min(.55, c.a * 2.5) + ')' : ROLES.t(c); }
};
ROLES.s = function (c) { return c.L > .85 && c.C < .06 ? ROLES.b(c) : ROLES.f(c); };   /* remplissage d'un dessin */

/* ── Styles : chaque déclaration de couleur, convertie selon ce qu'elle colore ── */
var MOTIF = /url\((?:"[^"]*"|'[^']*'|[^)]*)\)|"[^"]*"|'[^']*'|#[0-9a-f]{3,8}\b|(?:rgb|hsl)a?\([^()]*\)|var\(\s*(--[\w-]+)|(?:^|(?<=[\s,(]))(?:white|black|red|green|blue|gray|grey|orange|yellow|purple|silver|gold|navy|teal|pink|brown|crimson|tomato|snow|ivory|beige|whitesmoke|lightgray|lightgrey|darkgray|darkgrey|dimgray)(?=[\s,)]|$)/gi;
function convertir(v, role, base) {
  /* var(--x) devient var(--x--f, var(--x)) : la variante de la variable pour ce rôle, sinon la variable elle-même */
  var fermer = [], i = 0, r = '', prof = 0;
  v.replace(MOTIF, function (m, nom, pos) { if (typeof pos !== 'number') return m; avance(v.slice(i, pos)); i = pos + m.length;
    if (nom) { r += 'var(' + nom + '--' + role + ',' + m; fermer.push(prof); prof++; }
    else if (/^url/i.test(m)) r += base ? m.replace(/^url\((["']?)([^"')]*)\1\)$/i, function (t, g, u) { return /^(data:|#|blob:)/.test(u) ? t : 'url("' + new URL(u, base).href + '")'; }) : m;
    else if (/^["']/.test(m)) r += m;
    else { var c = lire(m); r += c && ROLES[role](c) || m; }
    return m; });
  avance(v.slice(i)); return r;
  function avance(t) { for (var k = 0; k < t.length; k++) { r += t[k]; if (t[k] === '(') prof++; else if (t[k] === ')') { prof--; if (fermer[fermer.length - 1] === prof) { fermer.pop(); r += ')'; } } } }
}
function declarations(t) {
  var L = [], p = 0, g = '', d = 0, i, c;
  for (i = 0; i <= t.length; i++) { c = t[i];
    if (g) { if (c === '\\') i++; else if (c === g) g = ''; continue; }
    if (c === '"' || c === "'") g = c; else if (c === '(') p++; else if (c === ')') p--;
    else if ((c === ';' && !p) || c === undefined) { var x = t.slice(d, i), k = x.indexOf(':'); if (k > 0) L.push([x.slice(0, k).trim(), x.slice(k + 1).trim()]); d = i + 1; } }
  return L;
}
function roleDe(p) {
  if (/^(color|caret-color|-webkit-text-fill-color|text-decoration.*|outline.*|stroke)$/.test(p)) return 'f';
  if (p === 'fill') return 's';
  if (/^background/.test(p)) return 'b';
  if (/^(border(?!-(radius|collapse|spacing|image|.*-radius))|column-rule)/.test(p)) return 't';
  return /^(box|text)-shadow$/.test(p) ? 'o' : '';
}
function resoudre(v) { for (var k = 0, m; k < 5 && (m = /^var\(\s*(--[\w-]+)\s*\)$/.exec(v)); k++) v = racine[m[1]] || ''; return v; }
function sombres(style, base) {
  var L = declarations(style), S = [], fond = null, texte = false;
  L.forEach(function (d) { if (/^background(-color)?$/.test(d[0])) fond = lire(resoudre(d[1].replace(/\s*!important$/, ''))); });
  var garde = fond && vive(fond);
  L.forEach(function (d) { var p = d[0], v = d[1], r;
    if (/^--/.test(p)) { MOTIF.lastIndex = 0; if (MOTIF.test(v)) 'bftos'.split('').forEach(function (q) { S.push(p + '--' + q + ':' + convertir(v, q, base)); }); MOTIF.lastIndex = 0; return; }
    if (!(r = roleDe(p))) return;
    /* « border:… var(--x);border-left:… » : le navigateur rend alors une valeur vide pour les autres côtés */
    if (!v) { if (r === 't' && /color$/.test(p)) S.push(p + ':#3d4454'); return; }
    if (p === 'color' && garde) { texte = true; S.push(p + ':' + v); return; }
    S.push(p + ':' + convertir(v, r, base)); });
  if (garde && !texte) S.push('color:#16213a');
  return S;
}
/* Le papier est exclu sans changer la priorité des règles : « :where » ne compte pas. */
function selecteur(s) {
  if (!PAPIER) return s;
  var L = [], p = 0, d = 0, i;
  for (i = 0; i <= s.length; i++) { if (s[i] === '(' || s[i] === '[') p++; else if (s[i] === ')' || s[i] === ']') p--; else if ((s[i] === ',' && !p) || i === s.length) { L.push(s.slice(d, i).trim()); d = i + 1; } }
  return L.map(function (x) { var k = x.search(/::[\w-]+(\([^)]*\))?(:[\w-]+)*$/), a = k < 0 ? x : x.slice(0, k), b = k < 0 ? '' : x.slice(k); if (/[\s>+~]$/.test(a) || !a) a += '*'; return a + ':where(:not(' + PAPIER + ',:is(' + PAPIER + ') *))' + b; }).join(',');
}
function regles(R, base) {
  var S = '';
  Array.prototype.forEach.call(R, function (r) {
    if (r.type === 1) { var d = sombres(r.style.cssText, base); if (d.length) S += selecteur(r.selectorText) + '{' + d.join(';') + '}\n'; if (r.cssRules && r.cssRules.length) S += regles(r.cssRules, base); }
    else if (r.type === 4) { if (!/^\s*(only\s+)?print\b/.test(r.media.mediaText)) S += bloc('@media ' + r.media.mediaText, r.cssRules, base); }
    else if (r.type === 12) S += bloc('@supports ' + r.conditionText, r.cssRules, base);
    else if (r.type === 7) { var K = '', oui = false; Array.prototype.forEach.call(r.cssRules, function (k) { var d = sombres(k.style.cssText, base); if (d.length) oui = true; K += k.keyText + '{' + k.style.cssText + ';' + d.join(';') + '}'; }); if (oui) S += '@keyframes ' + r.name + '{' + K + '}\n'; }
  });
  return S;
}
function bloc(tete, R, base) { var s = regles(R, base); return s ? tete + '{' + s + '}\n' : ''; }

function fabriquer() {
  var S = '', corps = '';
  var F = Array.prototype.filter.call(document.styleSheets, function (f) { var n = f.ownerNode; if (n === feuille || n === inline || !n || /katex/.test(f.href || '') || /^print$/.test(f.media.mediaText)) return false; try { return !!f.cssRules; } catch (e) { return false; } });
  racine = {};
  F.forEach(function (f) { Array.prototype.forEach.call(f.cssRules, function (r) { if (r.type !== 1) return;
    if (/^(:root|html)$/.test(r.selectorText) || (/^html\.dans-espace$/.test(r.selectorText) && html.classList.contains('dans-espace'))) declarations(r.style.cssText).forEach(function (d) { if (/^--/.test(d[0])) racine[d[0]] = d[1]; });
    if (r.selectorText === 'body' && r.style.color) corps = r.style.color; }); });
  F.forEach(function (f) { var s = regles(f.cssRules, f.href || location.href); S += f.media.mediaText ? '@media ' + f.media.mediaText + '{' + s + '}' : s; });
  if (PAPIER) S += ':where(' + PAPIER + '){color-scheme:light;color:' + (corps || '#111') + '}\n';
  if (!feuille) { feuille = document.createElement('style'); feuille.id = 'theme-sombre'; feuille.media = 'screen'; }
  feuille.textContent = ':root{color-scheme:dark}iframe{color-scheme:normal}' +
    ':where(textarea,select,input:not([type=checkbox],[type=radio],[type=range],[type=color],[type=file])){background-color:#141924}\n' + S +
    'html:not(.dans-espace) .barre .onglet[aria-selected=true]{background:#dde3f3;color:#1b2a4a}';
  document.head.appendChild(feuille);
}

/* ── Couleurs écrites dans les éléments eux-mêmes (style="…") ── */
function unElement(e) {
  var t = e.getAttribute('style'), d = t && /#|rgb|hsl|--|color|background/.test(t) && !(PAPIER && e.closest(PAPIER)) && !(VRAI && e.matches(VRAI)) ? sombres(e.style.cssText).join(';') : '', n = '';
  if (d) { n = connus[d]; if (!n) { n = connus[d] = String(++nb); inline.appendChild(document.createTextNode('[data-sombre="' + n + '"]{' + d.replace(/\s*!important/g, '').replace(/;|$/g, function (x) { return '!important' + x; }) + '}\n')); } }
  if (n) { if (e.getAttribute('data-sombre') !== n) e.setAttribute('data-sombre', n); } else if (e.hasAttribute('data-sombre')) e.removeAttribute('data-sombre');
}
function elements(z) { if (z.nodeType !== 1) return; if (z.hasAttribute('style')) unElement(z); Array.prototype.forEach.call(z.querySelectorAll('[style]'), unElement); }

function mettre(oui) {
  sombre = oui; html.classList.toggle('sombre', oui);
  if (guet) { guet.disconnect(); guet = null; }
  if (!oui) { if (feuille) feuille.remove(); if (inline) inline.remove(); feuille = inline = null; connus = {}; Array.prototype.forEach.call(document.querySelectorAll('[data-sombre]'), function (e) { e.removeAttribute('data-sombre'); }); }
  else {
    fabriquer(); inline = document.createElement('style'); inline.media = 'screen'; document.head.appendChild(inline); elements(html);
    guet = new MutationObserver(function (M) { var refaire = false;
      M.forEach(function (m) { if (m.type === 'attributes') return unElement(m.target); Array.prototype.forEach.call(m.addedNodes, function (n) { if (n === feuille || n === inline) return; if (/^(style|link)$/i.test(n.nodeName)) { refaire = true; if (n.nodeName === 'LINK') n.addEventListener('load', fabriquer); } else elements(n); }); });
      if (refaire) fabriquer(); });
    guet.observe(html, { childList: true, subtree: true, attributes: true, attributeFilter: ['style'] });
  }
  bouton();
}

/* ── Le bouton : dans la barre de la page ouverte ; une page affichée dans Mon espace suit celui de l'espace ── */
var LUNE = '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/>', SOLEIL = '<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.6M12 18.9v2.6M2.5 12h2.6M18.9 12h2.6M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"/>';
function bouton() {
  if (window.parent !== window) return;
  var b = document.getElementById('bTheme');
  if (!b) {
    var barre = document.querySelector('.barre'); if (!barre) return;
    b = document.createElement('button'); b.type = 'button'; b.id = 'bTheme';
    b.style.cssText = 'flex:none;width:44px;height:44px;display:inline-grid;place-items:center;padding:0;border:0;border-radius:50%;background:none;color:inherit;cursor:pointer';
    b.onclick = function () { var v = sombre ? 'clair' : 'sombre'; try { localStorage.setItem(CLE, v); } catch (e) {} mettre(v === 'sombre'); prevenir(); };
    var d = barre.querySelector('.barre-d,.droite'); if (d) d.insertBefore(b, d.firstChild); else barre.appendChild(b);
  }
  var t = sombre ? 'Passer en mode clair' : 'Passer en mode sombre';
  b.title = t; b.setAttribute('aria-label', t);
  b.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" style="fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round">' + (sombre ? SOLEIL : LUNE) + '</svg>';
}
/* Les pages déjà ouvertes dans Mon espace changent en même temps. */
function prevenir() { Array.prototype.forEach.call(document.querySelectorAll('iframe'), function (f) { try { if (f.contentWindow.MelTheme) f.contentWindow.MelTheme(sombre); } catch (e) {} }); }
window.MelTheme = function (oui) { if (oui !== sombre) mettre(oui); };
window.addEventListener('storage', function (e) { if (e.key === CLE) window.MelTheme(e.newValue !== 'clair'); });

var choix = null; try { choix = localStorage.getItem(CLE); } catch (e) {}
mettre(choix !== 'clair');
document.addEventListener('DOMContentLoaded', bouton);
})();
