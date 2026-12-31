/* Quiz en direct : la partie, au tableau. La page du professeur garde les bonnes réponses, compte, et dit aux téléphones où on en est.
   Étapes : salon → question → revele → correction → (classement) → question suivante … → podium → bilan */
(function () {
  'use strict';
  var C = window.QuizCommun, J = window.QuizJuger, L = window.QuizLiaison, $ = C.$, $$ = C.$$, ico = C.ico, NOM = C.NOMS, T = $('#tableau'), CLE = 'mel-quiz-partie';
  /* Le professeur sur son téléphone : mêmes seuils que la fin de prof.css */
  var TEL = matchMedia('(max-width:700px),(max-height:500px) and (pointer:coarse)'), DEBOUT = matchMedia('(max-width:700px) and (orientation:portrait)');
  var G = null, minuteur = 0, quitte = function () {}, PLURIEL = function (n, m) { return n + ' ' + m + (n > 1 ? 's' : ''); };
  function dire(t) { $('#dit').textContent = t; $('#dit').classList.add('la'); clearTimeout(dire.t); dire.t = setTimeout(function () { $('#dit').classList.remove('la'); }, 3000); }
  function garder() { if (!G || G.salle.local) return; try { sessionStorage.setItem(CLE, JSON.stringify({ code: G.code, partie: G.partie, titre: G.titre, q: G.q, i: G.i, n: G.n, etape: G.etape, joueurs: G.joueurs, ex: G.ex, hist: G.hist, reg: G.reg, passes: G.passes, debut: G.debut, quand: Date.now() })); } catch (e) {} }
  function gardee() { try { var p = JSON.parse(sessionStorage.getItem(CLE)); return p && Date.now() - p.quand < 5.5 * 3600e3 ? p : null; } catch (e) { return null; } }
  function oublier() { try { sessionStorage.removeItem(CLE); } catch (e) {} }

  /* ── Joueurs ── */
  var presents = function () { return Object.keys(G.joueurs).map(function (s) { return G.joueurs[s]; }).filter(function (j) { return !j.parti; }).sort(function (a, b) { return a.le - b.le; }); };
  var duAvatar = function (a) { return presents().find(function (j) { return j.a === a; }); };
  var attendus = function () { return presents().filter(function (j) { return j.manque < 2; }); };
  var reponses = function () { return (G.hist[G.i] || { rep: {} }).rep; };
  function partenaire(j) { return presents().find(function (x) { return x !== j && (x.a === j.d || x.d === j.a); }); }
  function brancher() {
    var ko = function () { dire('La liaison est coupée. Vérifie Internet, puis recharge la page : la partie reprend.'); };
    G.salle.tableau(function (d) { if (d.t0) G.t0[d.n] = d.t0; }, ko);
    G.salle.avatars(function (quoi, a, v) {
      if (!G) return;
      if (quoi === 'vient') { if (G.joueurs[v.s]) { G.joueurs[v.s].parti = false; } else { G.joueurs[v.s] = { a: a, s: v.s, d: v.d, le: v.le, manque: 0 }; C.Sons.joue('arrivee', .6); } }
      else if (v && G.joueurs[v.s]) G.joueurs[v.s].parti = true;
      annoncer(); garder(); if (G.etape === 'salon') majSalon(); else majRampe();
    }, ko);
    G.salle.reponses(function (s, v) {
      if (!G || v.n !== G.n || !G.joueurs[s] || !G.hist[G.i]) return; var q = G.q[G.i]; if (!J.forme(q.r, v.r) || G.hist[G.i].rep[s]) return;
      G.hist[G.i].rep[s] = { r: v.r, le: v.le }; G.joueurs[s].manque = 0; garder();
      if (G.etape === 'question') { majRampe(); toutLeMonde(); } else if (G.etape === 'revele') { compter(); publier(); vueRevele(); } // partie avant la fin, arrivée juste après
    }, ko);
  }
  /** Les avatars pris, annoncés aux téléphones par paquets : une écriture pour plusieurs arrivées. */
  function annoncer() { var p = presents().map(function (j) { return j.a; }).sort(function (a, b) { return a - b; }), k = p.join(); if (k === G.annonce || G.attente) return; G.attente = setTimeout(function () { G && (G.attente = 0, p = presents().map(function (j) { return j.a; }), G.annonce = p.slice().sort(function (a, b) { return a - b; }).join(), G.salle.dire({ pris: p })); }, Math.max(1500, 4000 - (Date.now() - (G.derniere || 0)))); G.derniere = Date.now(); }
  function retirer(j) {
    var B = C.boite('<div class="ret">' + C.avatar(j.a) + '<h2>Retirer ' + NOM[j.a - 1] + ' ?</h2><p>L’élève pourra choisir un autre avatar' + (G.ferme ? ' quand les arrivées seront ouvertes' : '') + '.</p><div class="rang-b"><button type="button" class="pan sombre" data-ferme>Non</button><button type="button" class="pan rouge" id="ok">' + ico('user-minus') + 'Retirer</button></div></div>');
    $('#ok').onclick = function () { j.parti = true; G.ex.push(L.tag(j.s)); G.salle.retirer(j.a); G.annonce = presents().map(function (x) { return x.a; }).sort(function (a, b) { return a - b; }).join(); G.salle.dire({ ex: G.ex, pris: presents().map(function (x) { return x.a; }) }); B.close(); garder(); if (G.etape === 'salon') majSalon(); else majRampe(); };
  }

  /* ── Points : la justesse d'abord ── */
  function dureeDe(q) { var t = G.reg.temps; if (t === 'auto') return q.r.k === 'qcm' ? 60 : 90; return Number(t) || 0; }
  function compter() {
    var h = G.hist[G.i], q = G.q[G.i], T0 = dureeDe(q) || 90; h.g = {};
    presents().forEach(function (j) {
      var x = h.rep[j.s]; if (!x) return; var ok = J.juste(q, x.r), dep = G.t0[G.n] || h.t0 || x.le, p = partenaire(j), y = p && h.rep[p.s]; h.t0 = dep;
      if (y && y.le < x.le) dep = y.le; // à deux sur un téléphone : le temps du second part quand le premier a fini
      h.g[j.s] = [ok ? 100 + Math.round(G.reg.vitesse * Math.max(0, 1 - (x.le - dep) / 1000 / T0)) : 0, ok ? 1 : 0, Math.max(0, x.le - dep)];
    });
  }
  function totaux() { return presents().map(function (j) { var t = { j: j, p: 0, ok: 0, ms: 0, plus: 0 }; G.hist.forEach(function (h, i) { var g = h && h.g && h.g[j.s]; if (g) { t.p += g[0]; t.ok += g[1]; t.ms += g[2]; if (i === G.i) t.plus = g[0]; } }); return t; }).sort(function (a, b) { return b.p - a.p || b.ok - a.ok || a.ms - b.ms; }); }
  function publier() { var q = G.q[G.i], res = {}; totaux().forEach(function (t) { var g = G.hist[G.i].g[t.j.s]; res[L.tag(t.j.s)] = [g ? g[0] : 0, t.p, g ? g[1] : 0, t.ok]; }); return G.salle.dire({ e: 'resultat', sol: JSON.stringify({ r: q.r }), res: res }); }

  /* ── Ouvrir, reprendre ── */
  /** Pendant la partie. Au téléphone, l'écran ne s'éteint pas, et la barre de « Mon espace » laisse toute la place (espace-prof.css). */
  var veille = null;
  function enScene(oui) {
    document.body.classList.toggle('joue', oui); try { if (window.MelCadre) parent.document.body.classList.toggle('quiz-joue', oui); } catch (e) {}
    if (veille) { veille.release().catch(function () {}); veille = null; } if (oui) eveille();
  }
  function eveille() { if (navigator.wakeLock && TEL.matches && document.visibilityState === 'visible') navigator.wakeLock.request('screen').then(function (v) { if (G) veille = v; else v.release(); }).catch(function () {}); }
  document.addEventListener('visibilitychange', function () { if (G) eveille(); });
  async function ouvrir(serie, mode, reg, fin) {
    quitte = fin || quitte; C.Sons.muet(!reg.son); var salle = mode === 'tel' ? await L.ouvrir(serie.titre, reg.remplacer) : L.ouvrirIci(serie.titre);
    G = { salle: salle, code: salle.code, partie: salle.partie, mode: mode, titre: serie.titre, q: window.QuizSeries.preparer(serie), i: -1, n: 0, etape: 'salon', joueurs: {}, ex: [], hist: [], reg: reg, t0: {}, passes: 0, debut: 0 };
    T.hidden = false; enScene(true); T.dataset.mode = mode; brancher(); if (mode === 'sans') return poser(0); vueSalon(); garder(); if (mode === 'demo') demo();
  }
  async function reprendre(fin) {
    var p = gardee(); if (!p) return false; var salle = await L.reprendre(p.code, p.partie); if (!salle) { oublier(); return false; } quitte = fin || quitte;
    G = Object.assign({ salle: salle, mode: 'tel', t0: {} }, p); T.hidden = false; enScene(true); T.dataset.mode = 'tel'; brancher();
    if (G.etape === 'salon') vueSalon(); else if (G.etape === 'question') vueQuestion(); else if (G.etape === 'podium' || G.etape === 'bilan') vueBilan(); else { vueQuestion(true); vueRevele(); } return true;
  }

  /* ── Barre du professeur : toujours au même endroit ── */
  function barre(principal, icone, autres) {
    return '<nav class="barre-p" aria-label="Commandes">' + (autres || '') + bt('son', C.Sons.muet() ? 'speaker-slash' : 'speaker-high', 'Musique et sons (M)') + (document.documentElement.requestFullscreen ? bt('plein', document.fullscreenElement ? 'arrows-in' : 'arrows-out', 'Plein écran (F)') : '') + bt('quitter', 'x', 'Arrêter la partie') + '<button type="button" class="pan vert suite" data-b="suite">' + principal + ico(icone || 'arrow-right') + '</button></nav>';
  }
  var bt = function (a, i, l) { return '<button type="button" class="rond" data-b="' + a + '" title="' + l + '" aria-label="' + l + '">' + ico(i) + '</button>'; };
  var maths = function () { C.maths(T); };

  /* ── Salon ── */
  function vueSalon() {
    G.etape = 'salon'; C.Sons.musique('musique-salon');
    T.className = 'salon'; T.innerHTML = '<div class="affiche papier"><div class="aff-t"><p>Sur Mathenlarge, dans ta classe</p><b class="adr">Le Starter' + ico('arrow-right') + 'Le Quiz</b><p>puis choisis ton avatar</p></div></div><p class="compte" id="nb"></p><div class="troupe" id="troupe"></div>' + barre('Commencer', 'play', bt('ferme', G.ferme ? 'lock-simple' : 'lock-simple-open', 'Fermer ou ouvrir les arrivées'));
    majSalon();
  }
  function majSalon() {
    var l = presents(), Z = $('#troupe'); if (!Z) return; $('#nb').innerHTML = l.length ? PLURIEL(l.length, 'élève') + ' en scène' + (G.ferme ? ' · arrivées fermées' : '') : 'La scène est à vous';
    $$('[data-s]', Z).forEach(function (b) { if (!l.some(function (j) { return j.s === b.dataset.s; })) Z.removeChild(b); });
    l.forEach(function (j) { if ($$('[data-s]', Z).some(function (b) { return b.dataset.s === j.s; })) return; var b = document.createElement('button'); b.type = 'button'; b.className = 'act'; b.dataset.s = j.s; b.title = 'Retirer ' + NOM[j.a - 1]; b.innerHTML = C.avatar(j.a) + '<span>' + NOM[j.a - 1].replace('Extrater', 'Extra\u00adter').replace('pignon', 'pi\u00adgnon').replace('Locomo', 'Loco\u00admo') + '</span>'; Z.appendChild(b); });
    Z.style.setProperty('--n', Math.max(8, Math.ceil(l.length / (l.length > 36 ? 3 : l.length > 9 ? 2 : 1)))); $('.suite', T).disabled = !l.length;
  }

  /* ── Question ── */
  function poser(i) {
    G.i = i; G.n++; G.etape = 'question'; G.passes = 0; G.debut = Date.now(); G.pause = 0; G.rallonge = 0; G.supp = 0; G.hist[i] = { rep: {}, g: {} }; if (!G.debutQuiz) G.debutQuiz = Date.now();
    var q = G.q[i], p = J.publique(q, G.reg.enonce); p.i = i + 1; p.nb = G.q.length; if (q.l) p.l = 1;
    if (G.mode !== 'sans') G.salle.dire({ e: 'question', n: G.n, q: JSON.stringify(p), sol: '', t0: true }).catch(function () { dire('La question n’est pas partie : vérifie Internet.'); });
    C.Sons.joue('question', .5); C.Sons.musique('musique-question'); vueQuestion(); garder();
  }
  function vueQuestion(fige) {
    var q = G.q[G.i], r = q.r, cote = q.f && large(q.f) < 1.9 && !DEBOUT.matches, d = dureeDe(q);
    T.className = 'jeu k-' + r.k + (cote ? ' cote' : ''); T.innerHTML = '<header class="haut"><span class="num">' + (G.i + 1) + '<small> / ' + G.q.length + '</small></span>' + (d && !fige ? '<div class="temps" role="timer"><span><i></i></span><b></b></div>' : '<span></span>') + (G.mode === 'sans' ? '<span></span>' : '<span class="rep"><b id="nrep">0</b><small> / <span id="ntot"></span></small></span>') + '</header>' +
      '<div class="milieu"><section class="papier q-carte"><div class="q-d">' + C.enonce(q) + '<p class="indice" hidden></p></div></section><section class="papier corr" hidden></section></div>' +
      '<div class="bas">' + (r.k === 'qcm' ? '<div class="planches n' + r.c.length + '">' + r.c.map(function (c, i) { return '<div class="pan p' + 'abcde'[i] + '" data-i="' + i + '"><b class="let">' + C.LETTRES[i] + '</b><span class="txt">' + C.icones(c.t) + '</span></div>'; }).join('') + '</div>' : r.k === 'coche' ? '<div class="tuiles" style="--col:' + Math.max(r.col, r.v.length > 8 ? 8 : r.v.length) + '">' + r.v.map(function (v) { return '<span class="pan clair">$' + String(v).replace(',', '{,}') + '$</span>'; }).join('') + '</div>' : '<div class="forme papier"><span class="forme-t">Réponse</span><span class="forme-c">' + C.casesVides(J.publique(q)) + '</span></div>') + '</div><div class="rampe" id="rampe"></div>' +
      barre('Révéler', 'arrow-right', (q.i ? bt('indice', 'lightbulb', 'Un indice (I)') : '') + (d && !fige ? bt('pause', 'pause', 'Pause (P)') + bt('plus', 'plus', '30 secondes de plus (+)') : ''));
    maths(); majRampe(); caler(); if (d && !fige) battre();
  }
  function large(f) { var m = /viewBox=["']\s*[-\d.]+\s+[-\d.]+\s+([\d.]+)\s+([\d.]+)/.exec(f); return m ? m[1] / m[2] : /<table/.test(f) ? 3 : 1.2; }
  /** Tout au plus gros, sans défiler : l'énoncé dans sa carte, chaque proposition dans sa planche. */
  function caler() {
    var c = $('.q-carte', T), d = $('.q-d', T), tel = TEL.matches; if (!c) return; T.classList.remove('cale'); if (tel) { var fg = G.q[G.i].f; T.classList.toggle('cote', !!fg && large(fg) < 1.9 && !DEBOUT.matches); } /* téléphone tourné */ var pl = $('.planches', T), k = $('.corr', T);
    if (pl) { var t = 1.75, cap = T.clientHeight * .34, serre = function () { return pl.offsetHeight > cap || $$('.txt', pl).some(function (s) { return s.scrollWidth > s.clientWidth + 1; }); }; do { pl.style.fontSize = t + 'em'; t -= .09; } while (t > .8 && serre()); }
    var im = $('.eq-f svg:not(.ico):not(.katex svg),.eq-f img', d), pad = parseFloat(getComputedStyle(c).paddingTop) * 2 + 6, H = c.clientHeight - pad;
    var g = $('.eq-f', d); if (g) g.style.fontSize = '';
    if (g && T.classList.contains('cote') && !T.classList.contains('corrige')) { // l'énoncé et la figure côte à côte : chacun à sa taille
      g.style.display = 'none'; C.ajuster(c, d, tel ? 1 : .8, tel ? 1.7 : 2.7); g.style.display = '';
      if (im) { im.style.cssText += ';width:100%;height:40px;max-width:100%;max-height:none'; var seule = g.offsetHeight < 60; if (!seule) g.style.fontSize = (1.5 / parseFloat(c.style.getPropertyValue('--z'))).toFixed(2) + 'em'; im.style.cssText += ';height:auto;max-height:' + Math.max(70, H - 12 - (g.offsetHeight - 40)) + 'px'; }
      else { var k2 = 1.3; do { g.style.fontSize = k2.toFixed(2) + 'em'; k2 -= .06; } while (k2 > .3 && (d.offsetHeight > H - 4 || g.scrollWidth > g.clientWidth + 1 || d.scrollWidth > d.clientWidth + 1)); }
    }
    else if (im) { im.style.cssText += ';width:auto;max-width:100%;max-height:none;height:50px'; var h = 0; (tel ? [1.7, 1.5, 1.3, 1.1, 1] : [2.6, 2.3, 2, 1.75, 1.5, 1.3, 1.1, .95, .8]).some(function (z) { c.style.setProperty('--z', z); h = H - (d.offsetHeight - 50); return h >= H * .5 && d.scrollWidth <= c.clientWidth; }); im.style.height = Math.max(70, h - 4) + 'px'; }
    else C.ajuster(c, d, tel ? 1 : .7, tel ? 2.3 : 3.7);
    if (!k.hidden) { // une correction très haute (méthode des flèches en deux temps) est réduite d'un bloc
      if (tel) { C.ajuster(k, $('.corr-d', k), 1, 1.6); T.classList.add('cale'); return; } // au téléphone, une longue correction défile dans sa carte
      var e = $('.corr-d', k), z = 1, HK = k.clientHeight - pad; e.style.zoom = ''; if (C.ajuster(k, e, .8, 2.7) < .85) { k.style.setProperty('--z', 1); while (z > .5 && (e.getBoundingClientRect().height > HK)) { z -= .04; e.style.zoom = z.toFixed(2); } }
    }
    T.classList.add('cale');
  }
  function majRampe() {
    var Z = $('#rampe'); if (!Z || G.mode === 'sans') return; var r = reponses(), l = presents(), a = attendus();
    $('#nrep').textContent = l.filter(function (j) { return r[j.s]; }).length; $('#ntot').textContent = a.length;
    l.forEach(function (j) { var b = $$('[data-s]', Z).find(function (x) { return x.dataset.s === j.s; }); if (!b) { b = document.createElement('button'); b.type = 'button'; b.dataset.s = j.s; b.title = NOM[j.a - 1]; b.innerHTML = C.avatar(j.a); Z.appendChild(b); } b.classList.toggle('fait', !!r[j.s]); });
    $$('[data-s]', Z).forEach(function (b) { if (!l.some(function (j) { return j.s === b.dataset.s; })) Z.removeChild(b); }); Z.style.setProperty('--t', (l.length > 14 ? Math.min(2.3, 52 / Math.ceil(l.length / 2)) : 3.6) + 'em');
  }
  function toutLeMonde() { var r = reponses(), a = attendus(); if (!a.length || !a.every(function (j) { return r[j.s]; })) return; T.classList.add('complet'); var n = G.n; if (G.reg.auto) setTimeout(function () { if (G && G.n === n && G.etape === 'question') reveler(); }, 1300); }
  /* Le temps : compté ici, jamais sur les téléphones. */
  function reste() { return dureeDe(G.q[G.i]) + G.supp - ((G.pause || Date.now()) - G.debut) / 1000; }
  function battre() {
    clearInterval(minuteur); var dernier = 99, un = function () {
      if (!G || G.etape !== 'question' || !$('.temps', T)) return clearInterval(minuteur); var s = reste(), tot = dureeDe(G.q[G.i]) + G.supp, k = Math.max(0, Math.ceil(s)); $('.temps i', T).style.transform = 'scaleX(' + Math.max(0, Math.min(1, s / tot)).toFixed(3) + ')';
      if (k !== dernier) { dernier = k; $('.temps b', T).textContent = k >= 60 ? Math.floor(k / 60) + ' min ' + ('0' + k % 60).slice(-2) : k + ' s'; $('.temps', T).classList.toggle('presse', k <= 10); if (k <= 5 && k > 0 && !G.pause) C.Sons.joue('tic', .7); }
      if (s <= 0 && !G.pause) { // à deux : si le second n'a pas pu répondre, toute la classe a une rallonge, une seule fois
        var r = reponses(); if (!G.rallonge && attendus().some(function (j) { var p = partenaire(j); return p && !!r[p.s] !== !!r[j.s]; })) { G.rallonge = 1; G.supp += Math.min(30, dureeDe(G.q[G.i]) / 2); dire('Rallonge pour les équipes à deux.'); return; }
        clearInterval(minuteur); setTimeout(function () { if (G && G.etape === 'question' && !G.pause) reveler(); }, 900);
      }
    }; un(); minuteur = setInterval(un, 200);
  }

  /* ── Révélation ── */
  function groupes() {
    var q = G.q[G.i], r = reponses(), d = {}; presents().forEach(function (j) { var x = r[j.s]; if (!x) return; var k = J.cle(q, x.r); (d[k] = d[k] || { k: k, r: x.r, n: 0, ok: J.juste(q, x.r) }).n++; });
    return Object.keys(d).map(function (k) { return d[k]; }).sort(function (a, b) { return b.ok - a.ok || b.n - a.n; });
  }
  function reveler() {
    if (G.etape !== 'question') return; clearInterval(minuteur); G.etape = 'revele'; var r = reponses(); presents().forEach(function (j) { if (!r[j.s]) j.manque++; });
    compter(); if (G.mode !== 'sans') publier(); C.Sons.musique(null); C.Sons.joue('revelation'); vueRevele(); garder();
  }
  function vueRevele() {
    var q = G.q[G.i], g = groupes(), tot = g.reduce(function (s, x) { return s + x.n; }, 0), B = $('.bas', T); T.classList.add('revele'); T.classList.remove('complet'); var t = $('.temps', T); if (t) t.style.visibility = 'hidden';
    if (q.r.k === 'qcm') $$('.planches .pan', T).forEach(function (b, i) { var x = g.find(function (y) { return y.k === String(i); }), n = x ? x.n : 0; b.classList.add(q.r.c[i].ok ? 'bon' : 'faux'); if ($('.nb', b)) b.removeChild($('.nb', b)); if (G.mode !== 'sans') b.insertAdjacentHTML('beforeend', '<span class="nb"><b>' + n + '</b><i style="--p:' + (tot ? n / tot : 0) + '"></i></span>'); if (q.r.c[i].ok && !$('.coche', b)) b.insertAdjacentHTML('beforeend', '<span class="coche">' + ico('check-fat') + '</span>'); });
    else {
      var l = g.filter(function (x) { return x.ok; }), f = g.filter(function (x) { return !x.ok; }), bons = l.reduce(function (s, x) { return s + x.n; }, 0), reste = f.slice(3).reduce(function (s, x) { return s + x.n; }, 0), un = function (h, n, c) { return '<div class="pan ' + c + '"><span class="txt">' + h + '</span>' + (G.mode === 'sans' ? '' : '<span class="nb"><b>' + n + '</b><i style="--p:' + (tot ? n / tot : 0) + '"></i></span>') + (/bon/.test(c) ? '<span class="coche">' + ico('check-fat') + '</span>' : '') + '</div>'; };
      B.innerHTML = '<div class="planches libre">' + un(J.bonne(q), bons, 'pd bon') + (G.mode === 'sans' ? '' : f.slice(0, 3).map(function (x) { return un(J.ecrire(q, x.r), x.n, 'sombre faux'); }).join('') + (reste ? un('autres', reste, 'sombre faux') : '')) + '</div>'; C.maths(B);
    }
    $('.suite', T).innerHTML = 'Correction' + ico('arrow-right'); $$('[data-b=pause],[data-b=plus]', T).forEach(function (b) { b.hidden = true; }); caler();
  }
  /** L'erreur la plus fréquente, si au moins deux élèves l'ont faite. À peu près à égalité, on préfère celle qu'on sait expliquer. */
  function erreur() {
    var f = groupes().filter(function (x) { return !x.ok && x.n > 1; }).sort(function (a, b) { return b.n - a.n; }), dit = function (x) { return J.pourquoi(G.q[G.i], x.r); }; if (!f.length) return null;
    var x = f.find(function (y) { return y.n >= f[0].n * .6 && dit(y); }) || f[0]; return { r: x.r, n: x.n, w: dit(x) };
  }
  function vueCorrection() {
    G.etape = 'correction'; var q = G.q[G.i], x = erreur(), K = $('.corr', T); K.hidden = false; T.classList.add('corrige'); $('.indice', T).hidden = true;
    K.innerHTML = '<div class="corr-d"><h2>Correction</h2><div class="enonce-q">' + C.icones(q.a || J.bonne(q)) + (q.d ? '<div class="det">' + q.d + '</div>' : '') + '</div>' + (x ? '<div class="err"><h3>' + ico('warning') + 'Erreur fréquente : <span>' + J.ecrire(q, x.r) + '</span></h3>' + (x.w ? '<p>' + x.w + '</p>' : '') + '</div>' : q.r.k === 'qcm' && G.mode === 'sans' && q.r.c.some(function (c) { return c.w; }) ? '<div class="err"><h3>' + ico('warning') + 'Le piège : <span>' + q.r.c.find(function (c) { return c.w; }).t + '</span></h3><p>' + q.r.c.find(function (c) { return c.w; }).w + '</p></div>' : '') + '</div>';
    C.maths(K); $('.suite', T).innerHTML = (G.mode !== 'sans' && G.reg.classement === 'chaque' ? 'Classement' : dernierePassee() ? (G.mode === 'sans' ? 'Terminer' : 'Podium') : 'Suivante') + ico('arrow-right'); caler(); garder();
  }
  var dernierePassee = function () { return G.i >= G.q.length - 1; };

  /* ── Classement : seulement les premiers ── */
  var rang = function (tous, t) { return 1 + tous.filter(function (x) { return x.p > t.p; }).length; };
  /** Autant de points que le dernier affiché : on le dit, personne n'est oublié. */
  function exaequo(tous, l) { var d = l[l.length - 1], n = d ? tous.slice(l.length).filter(function (x) { return x.p === d.p; }).length : 0; return n ? '<p class="exa">et ' + PLURIEL(n, 'autre') + ' avec ' + d.p + ' points</p>' : ''; }
  function vueClassement() {
    G.etape = 'classement'; var tous = totaux().filter(function (t) { return t.p > 0; }), l = tous.slice(0, 5), m = l.length ? l[0].p : 1; C.Sons.joue('classement', .7);
    T.className = 'rang'; T.innerHTML = '<h1>En tête</h1><ol class="tete-l">' + l.map(function (t, i) { return '<li style="--i:' + i + '"><b>' + rang(tous, t) + '</b>' + C.avatar(t.j.a) + '<span class="nom">' + NOM[t.j.a - 1] + '</span><i class="jauge"><i style="--p:' + (t.p / m).toFixed(3) + '"></i></i><span class="pts">' + t.p + (t.plus ? '<small>+' + t.plus + '</small>' : '') + '</span></li>'; }).join('') + '</ol>' + exaequo(tous, l) + barre(dernierePassee() ? 'Podium' : 'Suivante'); garder();
  }
  /* ── Podium ── */
  function vuePodium() {
    G.etape = 'podium'; var tous = totaux().filter(function (t) { return t.p > 0; }), l = tous.slice(0, 3); G.salle.dire({ e: 'fin' }); C.Sons.joue('podium'); C.Sons.musique('musique-podium');
    T.className = 'podium'; T.innerHTML = '<h1>Le podium</h1>' + l.map(function (t, i) { return '<figure class="pl p-' + (i + 1) + '"><b class="medaille">' + (rang(tous, t) > 1 ? rang(tous, t) : ico('crown-simple')) + '</b>' + C.avatar(t.j.a) + '<figcaption><b>' + NOM[t.j.a - 1] + '</b><span>' + t.p + ' points</span></figcaption></figure>'; }).join('') + exaequo(tous, l) + '<canvas class="conf" aria-hidden="true"></canvas>' + barre('Bilan', 'chart-bar'); confettis(); garder();
  }
  function confettis() {
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) return; var c = $('canvas', T), x = c.getContext('2d'), W = c.width = T.clientWidth, H = c.height = T.clientHeight, P = [], coul = ['#e9b44c', '#a83a2c', '#1c6b78', '#3f7a36', '#fbf3e0', '#6d4c8c'], t0 = performance.now() + 1700;
    for (var i = 0; i < 170; i++) P.push({ x: Math.random() * W, y: -Math.random() * H * .9, v: H * (.16 + Math.random() * .16), a: Math.random() * 6, w: W * (.004 + Math.random() * .005), c: coul[i % 6], d: Math.random() * 6 });
    (function f(t) { if (!c.isConnected) return; var s = (t - t0) / 1000; x.clearRect(0, 0, W, H); if (s > 0) { P.forEach(function (p) { var y = p.y + p.v * s; if (y > H) return; x.save(); x.translate(p.x + Math.sin(s * 2 + p.d) * W * .012, y); x.rotate(p.a + s * 2); x.scale(1, Math.cos(s * 5 + p.d)); x.fillStyle = p.c; x.fillRect(-p.w, -p.w * .6, p.w * 2, p.w * 1.2); x.restore(); }); if (s > 9) return x.clearRect(0, 0, W, H); } requestAnimationFrame(f); })(performance.now());
  }
  /* ── Bilan : par question, jamais par élève ── */
  function vueBilan() {
    G.etape = 'bilan'; var i0 = G.i, L2 = G.q.map(function (q, i) { var h = G.hist[i]; if (!h) return null; G.i = i; var g = groupes(), n = g.reduce(function (s, x) { return s + x.n; }, 0), ok = g.filter(function (x) { return x.ok; }).reduce(function (s, x) { return s + x.n; }, 0), e = erreur(); return { i: i, q: q, n: n, p: n ? Math.round(ok / n * 100) : null, e: e }; }).filter(Boolean); G.i = i0;
    var rates = L2.filter(function (x) { return x.p !== null && x.p < 60; });
    T.className = 'bilan'; T.innerHTML = '<h1>Bilan de la classe</h1><div class="papier bil"><ol>' + L2.map(function (x) { return '<li class="' + (x.p !== null && x.p < 60 ? 'bas-s' : '') + '"><b>' + (x.i + 1) + '</b><div class="b-q">' + C.enonce({ e: x.q.e, css: x.q.css }) + '</div><div class="b-p">' + (x.p === null ? '–' : '<i style="--p:' + x.p / 100 + '"></i><b>' + x.p + ' %</b>') + '</div><div class="b-e">' + (x.e ? '<span>' + J.ecrire(x.q, x.e.r) + '</span><small>' + PLURIEL(x.e.n, 'élève') + '</small>' : '') + '</div></li>'; }).join('') + '</ol></div>' +
      '<nav class="barre-p">' + bt('son', C.Sons.muet() ? 'speaker-slash' : 'speaker-high', 'Musique et sons (M)') + (rates.length ? '<button type="button" class="pan sombre" data-b="rejouer">' + ico('arrow-counter-clockwise') + 'Rejouer les ' + PLURIEL(rates.length, 'question') + ' difficiles</button>' : '') + '<button type="button" class="pan vert suite" data-b="terminer">' + ico('flag-checkered') + 'Terminer</button></nav>'; maths(); G.rates = rates.map(function (x) { return x.q; }); garder();
  }
  function rejouer() { G.q = window.QuizSeries.preparer({ q: G.rates }); G.hist = []; Object.keys(G.joueurs).forEach(function (s) { G.joueurs[s].manque = 0; }); poser(0); }
  async function terminer() {
    clearInterval(minuteur); clearTimeout(G.attente); C.Sons.musique(null); var S = G.salle; G = null; oublier(); T.hidden = true; T.innerHTML = ''; enScene(false); $('#demo').hidden = true; $('#demo').innerHTML = ''; document.body.classList.remove('avec-demo'); if (document.fullscreenElement) document.exitFullscreen(); quitte();
    try { await S.finir(); } catch (e) { dire('La partie sera effacée à la prochaine ouverture du quiz.'); }
  }
  function arreter() { var B = C.boite('<h2>Arrêter la partie ?</h2><p>Les réponses sont effacées et les téléphones sont libérés.</p><div class="rang-b"><button type="button" class="pan sombre" data-ferme>Continuer</button><button type="button" class="pan rouge" id="ok">Arrêter</button></div>'); $('#ok').onclick = function () { B.close(); G.salle.dire({ e: 'fin' }); terminer(); }; }

  /* ── Avancer : un seul bouton, une seule touche ── */
  function avancer() {
    if (!G || $('#boite').open) return; var e = G.etape;
    if (e === 'salon') { if (presents().length) poser(0); } else if (e === 'question') reveler(); else if (e === 'revele') vueCorrection();
    else if (e === 'correction' && G.mode !== 'sans' && G.reg.classement === 'chaque' && !dernierePassee()) vueClassement();
    else if (e === 'correction' || e === 'classement') { if (!dernierePassee()) poser(G.i + 1); else if (G.mode === 'sans') terminer(); else vuePodium(); } else if (e === 'podium') vueBilan();
  }
  function reculer() { if (!G) return; if (G.etape === 'correction') { G.etape = 'revele'; $('.corr', T).hidden = true; T.classList.remove('corrige'); $('.suite', T).innerHTML = 'Correction' + ico('arrow-right'); caler(); } }
  var ACT = {
    suite: avancer, terminer: function () { terminer(); }, rejouer: function () { rejouer(); }, quitter: arreter,
    son: function () { var m = C.Sons.muet(!C.Sons.muet()); $$('[data-b=son]', T).forEach(function (b) { b.innerHTML = ico(m ? 'speaker-slash' : 'speaker-high'); }); },
    plein: function () { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen().catch(function () { dire('Plein écran refusé par le navigateur : touche F11.'); }); },
    pause: function () { if (G.etape !== 'question' || !$('.temps', T)) return; if (G.pause) { G.debut += Date.now() - G.pause; G.pause = 0; } else G.pause = Date.now(); T.classList.toggle('en-pause', !!G.pause); $('[data-b=pause]', T).innerHTML = ico(G.pause ? 'play' : 'pause'); },
    plus: function () { if (G.etape === 'question' && $('.temps', T)) { G.supp += 30; dire('30 secondes de plus.'); if (reste() > 0) battre(); } },
    indice: function () { var q = G.q[G.i], z = $('.indice', T); if (!q || !q.i || !z || /correction/.test(G.etape)) return; z.hidden = !z.hidden; z.innerHTML = ico('lightbulb') + '<span>' + q.i + '</span>'; C.maths(z); caler(); },
    ferme: function () { G.ferme = !G.ferme; G.salle.dire({ ferme: G.ferme }); $('[data-b=ferme]', T).innerHTML = ico(G.ferme ? 'lock-simple' : 'lock-simple-open'); majSalon(); dire(G.ferme ? 'Les arrivées sont fermées.' : 'Les arrivées sont ouvertes.'); }
  };
  T.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b || !G) return; C.Sons.eveil(); if (b.dataset.b) { b.blur(); ACT[b.dataset.b](); } else if (b.dataset.s && G.joueurs[b.dataset.s]) retirer(G.joueurs[b.dataset.s]); });
  document.addEventListener('keydown', function (e) {
    if (!G || $('#boite').open || e.ctrlKey || e.metaKey || e.altKey || (e.target.closest && e.target.closest('input,textarea'))) return; var k = e.key, b = document.activeElement;
    if (k === ' ' || k === 'ArrowRight' || k === 'PageDown' || k === 'ArrowDown' || k === 'Enter') { if ((k === ' ' || k === 'Enter') && b && b.closest('button')) return; e.preventDefault(); if (!e.repeat) { if (G.etape === 'bilan') return; avancer(); } } else if (k === 'ArrowLeft' || k === 'PageUp' || k === 'ArrowUp') { e.preventDefault(); reculer(); }
    else if (k === 'm' || k === 'M') ACT.son(); else if (k === 'f' || k === 'F') ACT.plein(); else if (k === 'p' || k === 'P') ACT.pause(); else if (k === '+') ACT.plus(); else if (k === 'i' || k === 'I') ACT.indice();
  });
  document.addEventListener('fullscreenchange', function () { $$('[data-b=plein]', T).forEach(function (b) { b.innerHTML = ico(document.fullscreenElement ? 'arrows-in' : 'arrows-out'); }); });
  window.addEventListener('resize', function () { clearTimeout(caler.t); caler.t = setTimeout(function () { if (G) caler(); }, 120); });
  window.addEventListener('beforeunload', function (e) { if (G && G.mode === 'tel' && G.etape !== 'bilan') { garder(); e.preventDefault(); } });

  /* ── Démonstration sur un seul appareil : un vrai téléphone dans la page, et des élèves simulés ── */
  function demo() {
    var D = $('#demo'); D.hidden = false; document.body.classList.add('avec-demo'); try { sessionStorage.removeItem('mel-quiz-demo'); } catch (e) {}
    D.innerHTML = '<div class="tel"><iframe title="Le téléphone d’un élève" src="quiz.html?demo=1#' + G.code + '"></iframe></div><button type="button" class="pan sombre" id="robots">' + ico('users-three') + '12 élèves simulés</button>';
    $('#robots').onclick = function () { this.disabled = true; var S = G.salle, libres = C.NOMS.map(function (_, i) { return i + 1; }).filter(function (a) { return !duAvatar(a); }).sort(function () { return Math.random() - .5; }).slice(0, 12); libres.forEach(function (a, i) { var s = L.cle(); setTimeout(function () { S.prendre(a, s, 0).then(function () { robot(S, a, s, .45 + Math.random() * .5); }, function () {}); }, 250 + i * 260); }); };
  }
  function robot(S, a, s, niveau) { var vu = 0; S.suivre(function (e) { if (!e || e.e !== 'question' || e.n === vu || !G) return; vu = e.n; var q = G.q[G.i], n = e.n; setTimeout(function () { S.repondre(s, a, n, imaginer(q, Math.random() < niveau)).catch(function () {}); }, 2500 + Math.random() * 14000); }); }
  function imaginer(q, bien) {
    var r = q.r, h = Math.random(); if (r.k === 'qcm') { var l = r.c.map(function (c, i) { return i; }).filter(function (i) { return !!r.c[i].ok === bien; }); return String(l[Math.floor(h * h * l.length)]); }
    if (r.k === 'nb') { var v = J.num(r.j); return bien ? r.j : String(Math.round((h < .5 ? -v || 1 : h < .75 ? v * 10 : v + 1) * 1e4) / 1e4).replace('.', ','); } if (r.k === 'fr') return bien ? r.j.join('/') : h < .6 ? r.j[1] + '/' + String(r.j[0]).replace('-', '') : (Number(r.j[0]) + 1) + '/' + r.j[1];
    if (r.k === 'cases') return bien ? r.j.join(';') : r.j.slice().reverse().map(function (x, i) { return h < .5 ? x : String(J.num(x) + i).replace('.', ','); }).join(';'); var j = r.v.map(function (_, i) { return i; }).filter(function (i) { return r.j.map(J.num).indexOf(J.num(r.v[i])) >= 0; }); return (bien ? j : j.slice(0, -1).concat(j.length > 1 ? [] : [(j[0] + 1) % r.v.length])).join(':');
  }
  window.QuizTableau = { ouvrir: ouvrir, reprendre: reprendre, gardee: gardee, oublier: oublier, _: function () { return G; } };
})();
