/* Quiz en direct, côté élève. Un code, un avatar, des réponses en chiffres. Aucun nom, aucun texte libre.
   Le téléphone garde seulement le code, l'avatar, sa clé et ses réponses de la partie en cours : après un verrouillage
   ou un rechargement, il retrouve sa place. Tout est effacé à la fin. */
(function () {
  'use strict';
  var C = window.QuizCommun, J = window.QuizJuger, L = window.QuizLiaison, $ = C.$, ico = C.ico, NOM = C.NOMS, V = $('#vue'), R = $('#rideau');
  var DEMO = /[?&]demo=1\b/.test(location.search), CLE = DEMO ? 'mel-quiz-demo' : 'mel-quiz-eleve', RANGE = DEMO ? sessionStorage : localStorage;
  var P = null, E = null, salle = null, vue = '', saisie = null, duo = false, tour = null;
  C.Sons.muet(true); // trente téléphones qui sonnent, non : le son est au tableau

  function lire() { try { var p = JSON.parse(RANGE.getItem(CLE)); return p && Date.now() - p.quand < 6 * 3600e3 ? p : null; } catch (e) { return null; } }
  function garder() { try { RANGE.setItem(CLE, JSON.stringify(P)); } catch (e) {} }
  function oublier() { try { RANGE.removeItem(CLE); } catch (e) {} P = null; }
  function dire(t) { $('#dit').textContent = t; $('#dit').classList.add('la'); clearTimeout(dire.t); dire.t = setTimeout(function () { $('#dit').classList.remove('la'); }, 3200); }
  function pose(nom, html) { if (saisie) { saisie.fermer(); saisie = null; } vue = nom; V.className = 'v-' + nom.split(':')[0]; V.onclick = null; V.innerHTML = html; window.scrollTo(0, 0); }
  var tete = function (j, droite) { return '<header class="tete">' + (Array.isArray(j) ? j : [j]).map(function (x) { return '<span class="moi">' + C.avatar(x.a) + '<b>' + NOM[x.a - 1] + '</b></span>'; }).join('') + '<span class="tete-d">' + (droite || '') + '</span></header>'; };

  /* ── 1. Le code ── */
  function vueCode(message) {
    var c = ''; pose('code', '<div class="enseigne"><h1>Le quiz</h1></div><p class="consigne">' + (message || 'Tape le code affiché au tableau.') + '</p><div class="code-c" aria-live="polite">' + '<span></span>'.repeat(6) + '</div><div class="pave trois">' + [1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (n) { return '<button type="button" class="pan clair t" data-t="' + n + '">' + n + '</button>'; }).join('') + '<span></span><button type="button" class="pan clair t" data-t="0">0</button><button type="button" class="pan clair t" data-t="ret" aria-label="effacer">' + ico('backspace') + '</button></div>');
    var montre = function () { C.$$('.code-c span', V).forEach(function (s, i) { s.textContent = c[i] || ''; s.classList.toggle('ici', i === c.length); }); };
    var t = function (x) { if (c.length === 6) return; c = x === 'ret' ? c.slice(0, -1) : c + x; montre(); if (c.length === 6) setTimeout(function () { entrer(c); }, 180); };
    V.onclick = function (e) { var b = e.target.closest('[data-t]'); if (b) t(b.dataset.t); };
    vueCode.touche = function (e) { if (vue !== 'code') return; if (/^\d$/.test(e.key)) t(e.key); else if (e.key === 'Backspace') t('ret'); }; montre();
  }
  document.addEventListener('keydown', function (e) { if (vueCode.touche) vueCode.touche(e); });

  async function entrer(c) {
    pose('attente', '<div class="enseigne"><h1>Le quiz</h1></div><p class="consigne">On ouvre la porte…</p>');
    try { if (salle) salle.quitter(); salle = await L.rejoindre(c, DEMO); } catch (e) { return vueCode('Pas de connexion. Vérifie le réseau, puis tape le code.'); }
    if (!P || P.code !== c) P = { code: c, j: [], rep: {}, quand: Date.now() };
    E = null; var premier = true;
    salle.suivre(function (d) {
      if (!d) { if (!P) return; var avant = !premier; if (premier && !P.j.length) { oublier(); return vueCode('Ce code n’existe pas. Regarde bien le tableau.'); } if (avant || P.j.length) { if (vue !== 'fin') { oublier(); vueCode('La partie est finie. Pour une autre partie, tape son code.'); } else { oublier(); var g = $('.consigne', V); if (g) g.textContent = 'À bientôt !'; } } return; }
      premier = false; E = d; rendre();
    }, function () { oublier(); vueCode('Cette partie est finie. Tape le code affiché au tableau.'); });
  }

  /* ── 2. L'avatar ── */
  function pris(a) { return E.pris.indexOf(a) >= 0; }
  function vueAvatars() {
    var second = duo && P.j.length === 1;
    pose('avatars', (second ? '<p class="consigne">' + C.avatar(P.j[0].a, 'mini') + ' est prêt. Au tour de ton voisin.</p>' : '<h1 class="petit">Choisis ton avatar</h1><div class="mode" role="group" aria-label="Combien d’élèves sur ce téléphone ?"><button type="button" data-m="0" aria-pressed="' + !duo + '">' + ico('user') + 'Seul</button><button type="button" data-m="1" aria-pressed="' + duo + '">' + ico('users') + 'À deux sur ce téléphone</button></div>') + '<div class="galerie">' + NOM.map(function (_, i) { return i + 1; }).sort(function (a, b) { return pris(a) - pris(b) || a - b; }).map(function (a) { return '<button type="button" data-a="' + a + '" aria-label="' + NOM[a - 1] + '">' + C.vignette(a) + '<span>' + NOM[a - 1] + '</span></button>'; }).join('') + '</div>' + (second ? '<button type="button" class="lien" data-m="0">Finalement, je joue seul</button>' : ''));
    majAvatars();
    V.onclick = function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.dataset.m) { duo = b.dataset.m === '1'; if (P.j.length) { rendre(); } else C.$$('[data-m]', V).forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); return; }
      if (b.dataset.a) confirmer(Number(b.dataset.a));
    };
  }
  function majAvatars() { C.$$('[data-a]', V).forEach(function (b) { var n = Number(b.dataset.a); b.disabled = pris(n) || P.j.some(function (j) { return j.a === n; }); }); }
  function confirmer(a) {
    var d = C.boite('<div class="conf">' + C.avatar(a) + '<h2>' + NOM[a - 1] + '</h2><button type="button" class="pan vert" id="oui">' + ico('check-fat') + 'C’est moi</button><button type="button" class="lien" data-ferme>En choisir un autre</button></div>');
    $('#oui').onclick = async function () {
      this.disabled = true; var s = L.cle();
      try { await salle.prendre(a, s, P.j.length ? P.j[0].a : 0); P.j.push({ a: a, s: s }); garder(); d.close(); rendre(true); if (duo && P.j.length === 1) vueAvatars(); }
      catch (e) { d.close(); if (e && e.code === 'permission-denied') { if (E.ferme) dire('Les arrivées sont fermées.'); else { E.pris.push(a); majAvatars(); dire(NOM[a - 1] + ' vient d’être pris. Choisis-en un autre.'); } } else dire('Pas de connexion. Réessaie.'); }
    };
  }

  /* ── 3. La partie ── */
  function rendre(force) {
    var parti = P.j.filter(function (j) { return E.ex.indexOf(L.tag(j.s)) >= 0; });
    if (parti.length) { P.j = P.j.filter(function (j) { return parti.indexOf(j) < 0; }); garder(); if (!P.j.length) { duo = false; vueAvatars(); dire('Ton professeur t’a retiré. Choisis un avatar.'); return; } vue = ''; }
    if (P.j.length > 1) duo = true;
    if (!P.j.length || (duo && P.j.length < 2)) { if (E.e === 'fin') return vueFin(); if (vue !== 'avatars') vueAvatars(); else majAvatars(); return; }
    if (E.e === 'salon') { if (vue !== 'salon' || force) vueSalon(); }
    else if (E.e === 'question') { if (vue.split(':')[1] !== String(E.n) || !/^(question|envoye|passe)/.test(vue)) vueQuestion(); }
    else if (E.e === 'resultat') { if (vue !== 'resultat:' + E.n) vueResultat(); }
    else if (vue !== 'fin') vueFin();
  }
  function vueSalon() {
    ouvrirRideau();
    pose('salon', '<div class="scene-t">' + P.j.map(function (j) { return '<figure>' + C.avatar(j.a) + '<figcaption>' + NOM[j.a - 1] + '</figcaption></figure>'; }).join('') + '</div><h1>' + (P.j.length > 1 ? 'Vous êtes en scène !' : 'Tu es en scène !') + '</h1><p class="consigne">Regarde le tableau. Le quiz va commencer.</p>');
  }
  var ordre = function () { return P.j.length < 2 ? P.j : E.n % 2 ? P.j : [P.j[1], P.j[0]]; };
  function suivant() { var r = P.rep[E.n] || {}; return ordre().find(function (j) { return !(L.tag(j.s) in r); }); }
  function vueQuestion() {
    var j = suivant(), autre = P.j.length > 1 && j && ordre()[0] !== j; if (!j) return vueEnvoye();
    if (P.j.length < 2) { ouvrirRideau(); return poser(j); }
    // À deux : le rideau se ferme entre les deux élèves, l'écran est caché tant que le suivant n'a pas le téléphone.
    pose('passe:' + E.n, ''); fermerRideau();
    R.className = 'ferme'; R.setAttribute('aria-hidden', 'false'); $('#passe').innerHTML = '<p>' + (autre ? 'Passe le téléphone à' : 'C’est à') + '</p>' + C.avatar(j.a) + '<h2>' + NOM[j.a - 1] + '</h2><button type="button" class="pan vert" id="pret">' + ico('hand-tap') + 'C’est moi</button>';
    $('#pret').onclick = function () { if (E.e !== 'question') return; poser(j); ouvrirRideau(); };
  }
  function fermerRideau() { if (!$('#passe')) { var d = document.createElement('div'); d.id = 'passe'; R.appendChild(d); } R.className = 'ferme'; R.setAttribute('aria-hidden', 'false'); }
  function ouvrirRideau() { R.className = ''; R.setAttribute('aria-hidden', 'true'); var p = $('#passe'); if (p) p.innerHTML = ''; }
  function poser(j) {
    var q = JSON.parse(E.q), n = E.n; pose('question:' + n, tete(j, 'Question ' + (q.i || n)) + '<section class="papier fiche">' + (q.e ? '<div class="fiche-d">' + C.enonce(q) + '</div>' : '<div class="fiche-d tab">' + ico('monitor') + '<p>La question est au tableau.</p></div>') + '</section><section class="saisie"></section>');
    var f = $('.fiche', V); if (q.e) { C.maths(f); var fig = $('.eq-f', f); if (fig) { fig.setAttribute('role', 'button'); fig.tabIndex = 0; fig.setAttribute('aria-label', 'Agrandir la figure'); fig.onclick = function () { C.maths(C.boite('<div class="enonce-q loupe"><div class="eq-f qc-fig">' + C.icones(q.f) + '</div></div><button type="button" class="pan sombre" data-ferme>Fermer</button>', 'grande')); }; } }
    saisie = window.QuizSaisie($('.saisie', V), q, function (r) { envoyer(j, n, r); });
    if (q.e) caler(f);
  }
  /** L'énoncé au plus gros, puis la figure dans la place qui reste. */
  function caler(f) {
    var d = $('.fiche-d', f), t = $('.eq-t', f), im = $('.eq-f svg:not(.ico):not(.katex svg),.eq-f img', f), g = $('.eq-f', f), Z = f.parentNode; Z.classList.remove('serre');
    if (g) { g.classList.remove('repli'); if (!$('.zoom', g)) g.insertAdjacentHTML('beforeend', '<span class="zoom">' + ico('magnifying-glass-plus') + '<b>Voir la figure</b></span>'); }
    // trop peu de place pour qu'elle soit lisible : un bouton l'ouvre en grand (elle est aussi au tableau)
    var replier = function () { g.classList.add('repli'); Z.classList.remove('serre'); if (Z.scrollHeight > Z.clientHeight + 1) Z.classList.add('serre'); C.ajuster(f, d, .78, 1.5); };
    if (Z.scrollHeight > Z.clientHeight + 1 || (im && f.clientHeight < 190)) Z.classList.add('serre'); // peu de place : touches un peu moins hautes
    if (!im) { // un long script Scratch est réduit d'un bloc : on l'agrandit en le touchant
      if (g) g.style.zoom = ''; C.ajuster(f, d, .78, 1.5); var haut = function () { return f.scrollHeight > f.clientHeight + 2; }; if (haut()) Z.classList.add('serre');
      for (var z2 = .94; g && z2 > .7 && haut(); z2 -= .06) g.style.zoom = z2.toFixed(2); if (g && haut()) { g.style.zoom = ''; replier(); } return;
    }
    im.style.cssText += ';max-width:100%;width:auto;height:60px;max-height:none'; var H = f.clientHeight - parseFloat(getComputedStyle(f).paddingTop) * 2 - 10, h = 90;
    [1.35, 1.2, 1.05, .92, .82].some(function (z) { f.style.setProperty('--z', z); h = H - t.offsetHeight - (g.offsetHeight - 60); return h >= 130; }); im.style.height = Math.max(70, h) + 'px'; var trop = f.scrollHeight - f.clientHeight; if (trop > 0) im.style.height = Math.max(70, Math.max(70, h) - trop - 1) + 'px'; if (im.getBoundingClientRect().height < 95) replier();
  }
  window.QuizEleveCaler = caler;
  window.addEventListener('resize', function () { clearTimeout(caler.t); caler.t = setTimeout(function () { var f = $('.fiche', V); if (f && $('.enonce-q', f)) caler(f); }, 80); });
  function envoyer(j, n, r) {
    var t = L.tag(j.s); (P.rep[n] = P.rep[n] || {})[t] = { r: r, ok: 0 }; garder(); expedier(j, n, r); if (navigator.vibrate) try { navigator.vibrate(25); } catch (e) {}
    vue = ''; rendre();
  }
  function expedier(j, n, r) {
    var t = L.tag(j.s), fait = function (v) { if (!P || !P.rep[n]) return; P.rep[n][t].ok = v; garder(); if (/^envoye/.test(vue)) vueEnvoye(); };
    salle.repondre(j.s, j.a, n, r).then(function () { fait(1); }, function (e) { fait(e && e.code === 'permission-denied' && E && E.e === 'question' ? 1 : 2); });
  }
  function vueEnvoye() {
    ouvrirRideau(); var r = P.rep[E.n] || {}, l = P.j.map(function (j) { return (r[L.tag(j.s)] || {}).ok; }), part = l.some(function (v) { return !v; });
    pose('envoye:' + E.n, '<div class="scene-t petite">' + P.j.map(function (j) { return '<figure>' + C.avatar(j.a) + '<figcaption>' + NOM[j.a - 1] + '</figcaption></figure>'; }).join('') + '</div><h1>' + (part ? 'Ça part…' : 'C’est envoyé !') + '</h1><p class="consigne">' + (part && !navigator.onLine ? 'Le réseau est coupé. La réponse partira dès qu’il revient.' : 'Regarde le tableau.') + '</p>');
  }
  function vueResultat() {
    ouvrirRideau(); if ($('#boite').open) $('#boite').close();
    var s = JSON.parse(E.sol), q = { r: s.r }, rep = P.rep[E.n] || {}, deux = P.j.length > 1;
    pose('resultat:' + E.n, '<div class="cartes ' + (deux ? 'deux' : '') + '">' + P.j.map(function (j) {
      var t = L.tag(j.s), x = rep[t], res = E.res[t], ok = res && res[2], w = x && !ok ? J.pourquoi(q, x.r) : '';
      return '<article class="papier res ' + (ok ? 'oui' : x ? 'non' : 'rien') + '"><div class="res-h">' + C.avatar(j.a) + '<div><h2>' + (ok ? 'Bravo !' : x && res ? 'Pas cette fois' : x ? 'Arrivée trop tard' : 'Pas de réponse') + '</h2>' + (ok ? '<p class="plus">+' + res[0] + '</p>' : '') + '</div></div>' + (x && !ok ? '<p class="ligne">Ta réponse : <b>' + J.ecrire(q, x.r) + '</b></p>' : '') + (w ? '<p class="w">' + ico('lightbulb') + '<span>' + w + '</span></p>' : '') + '</article>';
    }).join('') + '</div><div class="papier bonne"><p>' + (J.bonne(q) || '').replace(/^/, 'La réponse : <b>') + '</b></p></div><p class="consigne">La correction est au tableau.</p>'); C.maths(V);
  }
  function vueFin() {
    ouvrirRideau(); if ($('#boite').open) $('#boite').close(); var j = P ? P.j : [], res = E ? E.res : {}, q = {}; try { q = JSON.parse(E.q); } catch (e) {}
    pose('fin', '<div class="scene-t">' + j.map(function (x) { var r = res[L.tag(x.s)] || [0, 0, 0, 0]; return '<figure>' + C.avatar(x.a) + '<figcaption>' + r[3] + (r[3] > 1 ? ' justes' : ' juste') + (q.nb ? ' sur ' + q.nb : '') + '</figcaption></figure>'; }).join('') + '</div><h1>C’est fini !</h1><p class="consigne">Garde ton téléphone encore un instant.</p>' + '<button type="button" class="pan sombre" id="autre">Rejoindre une autre partie</button>');
    $('#autre').onclick = function () { if (salle) { salle.quitter(); salle = null; } oublier(); location.hash = ''; vueCode(); };
  }

  /* ── Le téléphone qui s'éteint, le réseau qui coupe ── */
  var veille = null; function eveille() { if (navigator.wakeLock && document.visibilityState === 'visible' && !DEMO) navigator.wakeLock.request('screen').then(function (v) { veille = v; }, function () {}); }
  document.addEventListener('visibilitychange', eveille); document.addEventListener('click', function () { if (!veille || veille.released) eveille(); });
  var reseau = function () { document.body.classList.toggle('coupe', !navigator.onLine); }; window.addEventListener('online', reseau); window.addEventListener('offline', reseau); reseau();
  window.addEventListener('hashchange', function () { var c = codeDe(); if (c && (!P || P.code !== c)) entrer(c); });
  var codeDe = function () { var m = /^#(\d{6})$/.exec(location.hash); return m && m[1]; };
  P = lire(); var c = codeDe(); if (c && P && P.code !== c) P = null;
  if (c || P) entrer(c || P.code).then(function () { // une réponse partie juste avant un rechargement : on la renvoie (deux envois ne comptent qu'une fois)
    if (P && salle) Object.keys(P.rep).forEach(function (n) { P.j.forEach(function (j) { var x = P.rep[n][L.tag(j.s)]; if (x && !x.ok) expedier(j, Number(n), x.r); }); });
  }); else vueCode();
})();
