/* Quiz en direct : ce que le tableau et les téléphones ont en commun (avatars, icônes, maths, sons). */
(function () {
  'use strict';
  var NOMS = ['Lapin', 'Chat', 'Chenille', 'Poussin', 'Chien', 'Éléphant', 'Poisson', 'Girafe', 'Sanglier', 'Lion', 'Perroquet', 'Tigre', 'Cerf', 'Panda', 'Pingouin', 'Abeille', 'Chauve-souris', 'Crabe', 'Dragon', 'Fantôme', 'Yéti', 'Cyclope', 'Pieuvre', 'Cactus', 'Champignon', 'Extraterrestre', 'Renne', 'Baleine', 'Requin', 'Zèbre', 'Mouton', 'Flamant rose', 'Grenouille', 'Voiture de course', 'Lune', 'Vaisseau', 'Donut', 'Pizza', 'Burger', 'Glace', 'Avocat', 'Ananas', 'Cupcake', 'Maki', 'Fraise', 'Cookie', 'Croissant', 'Citrouille', 'Fromage', 'Gaufre', 'Pancakes', 'Gâteau', 'Taco', 'Frites', 'Bonhomme de neige', 'Pain d’épices', 'Locomotive', 'Cadeau', 'Casse-noisette', 'Kart', 'Tracteur', 'Camion de pompiers', 'Borne d’arcade', 'Carotte'];
  var LETTRES = 'ABCDE', BASE = 'quiz-direct/';
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var ico = function (n) { return '<svg class="ico" viewBox="0 0 256 256" aria-hidden="true"><path d="' + (window.QuizIcones[n] || '') + '"/></svg>'; };
  var avatar = function (n, c) { return '<img class="av ' + (c || '') + '" src="' + BASE + 'images/avatars/' + n + '.webp" alt="' + NOMS[n - 1] + '" width="256" height="256" draggable="false">'; };
  /** Dans la planche : une seule image pour les 64, plus léger sur un téléphone. */
  var vignette = function (n) { return '<span class="vig" style="background-position:' + ((n - 1) % 8) / 7 * 100 + '% ' + Math.floor((n - 1) / 8) / 7 * 100 + '%"></span>'; };
  function maths(b) { try { renderMathInElement(b, { delimiters: [{ left: '$$', right: '$$', display: true }, { left: '$', right: '$', display: false }], throwOnError: false, strict: false }); } catch (e) {} return b; }
  var feuilles = {};
  /** Le style d'un niveau ou une police vient d'arriver : les tailles sont à recalculer. */
  function remesure() { window.dispatchEvent(new Event('resize')); }
  if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', remesure);
  function styleDe(n) { if (!n || feuilles[n]) return; feuilles[n] = 1; var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = BASE + 'starters/' + n + '.css'; l.onload = remesure; document.head.appendChild(l); }
  /** Un point ou une virgule ne se retrouve jamais seul à la ligne après une formule. */
  var colle = function (h) { return h.split('$$').map(function (m, i) { return i % 2 ? m : m.replace(/(\$[^$<]+\$)([.,;:!?)»]+)/g, '<span class="nw">$1$2</span>'); }).join('$$'); };
  /** Les pictogrammes des scripts Scratch deviennent des icônes dessinées (hors des figures SVG). */
  var PICTO = { '\u2691': 'flag', '\u{1F3C1}': 'flag', '\u{1F6A9}': 'flag', '\u{1F3F4}': 'flag', '\u2328': 'keyboard', '\u25B6': 'play', '\u26A0': 'warning' };
  var icones = function (h) { return String(h || '').split(/(<svg[\s\S]*?<\/svg>)/).map(function (m, i) { return i % 2 ? m : m.replace(/([\u2691\u2328\u25B6\u26A0\u{1F3C1}\u{1F6A9}\u{1F3F4}])\uFE0F?/gu, function (_, c) { return ico(PICTO[c]); }).replace(/ ([!?»])/g, '\u00a0$1').replace(/« /g, '«\u00a0'); }).join(''); };
  function enonce(q) { styleDe(q.css); return '<div class="enonce-q"><div class="eq-t">' + colle(icones(q.e)) + '</div>' + (q.f ? '<div class="eq-f qc-fig ' + (q.fc || '') + '">' + icones(q.f) + '</div>' : '') + '</div>'; }
  /** La forme de la réponse, en cases vides : au tableau, on voit ce qui est attendu. */
  function casesVides(p) {
    var c = '<span class="cv"></span>';
    if (p.k === 'nb') return (p.av ? '<span>' + p.av + '</span>' : '') + c + (p.u ? '<span>' + p.u + '</span>' : '');
    if (p.k === 'fr') return '<span class="cf">' + c + '<i></i>' + c + '</span>';
    if (p.k === 'cases') return p.h.replace(/\[\[\d\]\]/g, c); return '';
  }
  /* ── Le plus gros possible sans défiler : --z grossit le contenu jusqu'à remplir sa carte ── */
  function ajuster(carte, dedans, mini, maxi) {
    var formules = Array.prototype.slice.call(dedans.querySelectorAll('.katex-display>.katex')); formules.forEach(function (f) { f.style.fontSize = ''; f.style.display = 'inline-block'; });
    var S = getComputedStyle(carte), H = carte.clientHeight - parseFloat(S.paddingTop) - parseFloat(S.paddingBottom), W = carte.clientWidth - parseFloat(S.paddingLeft) - parseFloat(S.paddingRight);
    var a = mini, b = maxi; for (var i = 0; i < 9; i++) { var m = (a + b) / 2; carte.style.setProperty('--z', m.toFixed(3)); if (dedans.scrollHeight <= H + 1 && dedans.scrollWidth <= W + 1 && !deborde(dedans)) a = m; else b = m; }
    carte.style.setProperty('--z', a.toFixed(3));
    // une formule plus large que la carte, même au plus petit : elle seule est réduite
    formules.forEach(function (f) { var l = f.parentNode.getBoundingClientRect().width, w = f.getBoundingClientRect().width; if (w > l + 1) f.style.fontSize = (1.12 * l / w * .98).toFixed(3) + 'em'; }); return a;
  }
  function deborde(d) { var r = d.getBoundingClientRect(); return Array.prototype.some.call(d.querySelectorAll('.katex-display>.katex,table,svg'), function (x) { var s = x.getBoundingClientRect(); return s.width && (s.right > r.right + 2 || s.left < r.left - 2); }); }

  /* ── Sons : musique en boucle et effets. Tout se coupe ensemble. ── */
  var ctx = null, tampons = {}, muet = false, musique = null, voulue = null, VOL = { 'musique-salon': .5, 'musique-question': .32, 'musique-podium': .55 };
  function charger(n) { return tampons[n] || (tampons[n] = fetch(BASE + 'sons/' + n + '.mp3').then(function (r) { return r.arrayBuffer(); }).then(function (b) { return ctx.decodeAudioData(b); }).catch(function () { delete tampons[n]; return null; })); }
  function eveil() { if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return false; } } if (ctx.state === 'suspended') ctx.resume(); return true; }
  function joue(n, v) { if (muet || !eveil()) return; charger(n).then(function (b) { if (!b || muet) return; var s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = b; g.gain.value = v == null ? .7 : v; s.connect(g).connect(ctx.destination); s.start(); }); }
  function arret(d) { if (!musique) return; var m = musique; musique = null; try { m.g.gain.setTargetAtTime(0, ctx.currentTime, d || .25); m.s.stop(ctx.currentTime + (d || .25) * 5); } catch (e) {} }
  function boucle(n) { voulue = n; if (musique && musique.n === n && !muet) return; arret(); if (!n || muet || !eveil()) return; charger(n).then(function (b) { if (!b || muet || voulue !== n || musique) return; var s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = b; s.loop = true; g.gain.value = 0; g.gain.setTargetAtTime(VOL[n] || .4, ctx.currentTime, .4); s.connect(g).connect(ctx.destination); s.start(); musique = { n: n, s: s, g: g }; }); }
  var Sons = { joue: joue, musique: boucle, eveil: eveil, muet: function (v) { if (v === undefined) return muet; muet = v; if (muet) arret(.05); else boucle(voulue); return muet; } };

  /** Petite fenêtre du site (jamais celle du navigateur). */
  function boite(html, classe) { var d = document.getElementById('boite'); d.className = classe || ''; d.innerHTML = '<div class="boite-c">' + html + '</div>'; if (!d.open) d.showModal(); d.onclick = function (e) { if (e.target === d || e.target.closest('[data-ferme]')) d.close(); }; return d; }
  window.QuizCommun = { NOMS: NOMS, LETTRES: LETTRES, esc: esc, ico: ico, icones: icones, avatar: avatar, vignette: vignette, maths: maths, enonce: enonce, styleDe: styleDe, casesVides: casesVides, ajuster: ajuster, Sons: Sons, boite: boite, $: function (s, b) { return (b || document).querySelector(s); }, $$: function (s, b) { return Array.prototype.slice.call((b || document).querySelectorAll(s)); } };
})();
