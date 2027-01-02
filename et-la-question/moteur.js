/* et-la-question/moteur.js : le déroulé de « Et la question ? » (données dans situations.js et photos.js).
   Gardé en local seulement, clé « mel-et-la-question » : la classe, et pour chaque histoire l'étape atteinte,
   les questions résolues et la question inventée par l'élève. Aucun score, aucun envoi. */
(function () {
  'use strict';
  var $ = function (i) { return document.getElementById(i); }, NIV = ['6e', '5e', '4e', '3e'], CLE = 'mel-et-la-question';
  var mem = {}; try { mem = JSON.parse(localStorage.getItem(CLE)) || {}; } catch (e) { }
  mem.h = mem.h || {};
  function garder() { try { localStorage.setItem(CLE, JSON.stringify(mem)); } catch (e) { } }
  var demande = (new URLSearchParams(location.search).get('niv') || '').toLowerCase().replace('eme', 'e');
  var niv = NIV.indexOf(demande) >= 0 ? demande : (NIV.indexOf(mem.niv) >= 0 ? mem.niv : '6e');
  var S = null, E = null, etape = 1, tri = null, NOMS = ['L\'histoire', 'Les nombres', 'Les questions', 'À toi'];

  /* ── Écriture ── */
  function esc(t) { return t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
  function typo(t) {
    return t.replace(/(\d) (?=\d{3}(?!\d))/g, '$1\u202f').replace(/ ([?!:;»%])/g, '\u00a0$1').replace(/« /g, '«\u00a0')
      .replace(/(\d) (?=(m|km|cm|mm|g|kg|h|s|L|°C|ans|bars?|jours|heures?|minutes?|secondes|points|tonnes|litres?|fois|faces|pions|marches?|escaliers)\b)/g, '$1\u00a0')
      .replace(/Notre-Dame|c'est-à-dire|elle-même/g, '<span class="nb">$&</span>')
      .replace(/\^(\d+|e\b)/g, '<sup>$1</sup>')
      .replace(/(\d+)~(\d+)/g, '<span class="fr"><span>$1</span><span>$2</span></span>');
  }
  function melange(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
  function el(h) { var d = document.createElement('div'); d.innerHTML = h; return d.firstElementChild; }
  function photo(s) { return (window.PHOTOS || {})[s.id] || {}; }

  /* ── Sommaire ── */
  function sommaire() {
    S = null; document.body.className = 'vue-sommaire'; $('sommaire').hidden = false; $('article').hidden = true;
    document.title = 'Et la question ? — Mathenlarge';
    $('niveaux').innerHTML = NIV.map(function (n) { return '<button type="button" data-n="' + n + '"' + (n === niv ? ' aria-current="true"' : '') + '>' + n + '</button>'; }).join('');
    $('histoires').innerHTML = SITUATIONS.filter(function (s) { return s.niv === niv; }).map(function (s) {
      var h = mem.h[s.id] || {}, n = (h.q || []).length, p = photo(s);
      return '<li><button type="button" data-id="' + s.id + '"><img src="photos/' + s.id + '.webp" alt="" style="object-position:' + (p.pos || '50% 50%') + '"><div><span>' + s.rub + '</span><strong>' + typo(s.t) + '</strong>' +
        (n ? '<em>' + n + (n > 1 ? ' questions résolues' : ' question résolue') + '</em>' : h.e ? '<em>Commencée</em>' : '') + '</div></button></li>';
    }).join('');
    window.scrollTo(0, 0);
  }

  /* ── Histoire ── */
  function ouvrir(id) {
    S = SITUATIONS.filter(function (s) { return s.id === id; })[0]; if (!S) return sommaire();
    niv = S.niv; E = mem.h[id] = mem.h[id] || {}; tri = null;
    document.body.className = 'vue-article'; $('sommaire').hidden = true; $('article').hidden = false;
    document.documentElement.style.setProperty('--acc', S.acc); document.title = S.t + ' — Et la question ?';
    var p = photo(S);
    $('image').src = 'photos/' + S.id + '.webp'; $('image').alt = p.alt || ''; $('image').style.objectPosition = p.pos || '50% 50%';
    $('rub').textContent = S.rub + ', ' + S.niv; $('titre').innerHTML = typo(S.t);
    $('credit').innerHTML = p.url ? 'Photo\u00a0: <a href="' + esc(p.url) + '" target="_blank" rel="noopener">' + esc(p.aut + ', ' + p.lic) + '</a>' : '';
    window.scrollTo(0, 0); aller(1);
  }
  function recit(nombres, vu) {
    var i = -1;
    $('recit').innerHTML = nombres ? typo(S.t2.replace(/\{([^}]+)\}/g, function (_, n) { i++; return '<mark style="animation-delay:' + (i * .22).toFixed(2) + 's"' + (i === vu ? ' class="vu"' : '') + '>' + n + '</mark>'; })) : typo(S.t1);
    caler();
  }
  /* sur téléphone, la photo défile mais le texte de l'histoire reste affiché */
  function caler() { var p = $('photo'), t = $('recit'); if (!S) return; p.style.top = innerWidth <= 900 ? -Math.max(0, t.getBoundingClientRect().top - p.getBoundingClientRect().top - 12) + 'px' : ''; }
  addEventListener('resize', caler);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(caler);

  function aller(n) {
    etape = n; E.e = Math.max(E.e || 1, n); garder();
    $('temps').innerHTML = NOMS.map(function (t, i) { i++; return '<li class="' + (i === n ? 'ici' : i <= E.e ? 'fait' : '') + '"><button type="button" data-e="' + i + '"' + (i > E.e ? ' disabled' : '') + (i === n ? ' aria-current="step"' : '') + '>' + t + '</button></li>'; }).join('');
    recit(n > 1); [histoire, nombre, trier, choisir][n - 1](); haut();
  }
  function haut() { var z = $('page'); if (innerWidth > 900) z.scrollTop = 0; else { var y = z.getBoundingClientRect().top + scrollY - $('photo').offsetHeight - parseFloat($('photo').style.top || 0) - 4; if (scrollY > y) scrollTo(0, Math.max(0, y)); } }
  function poser(h) { var z = $('zone'); z.innerHTML = h; return z; }
  function montrer(e) { if (e && e.scrollIntoView) e.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }

  /* Un choix entre trois phrases : on peut se tromper, l'erreur est expliquée, et on recommence. */
  function choix(liste, fin) {
    var ordre = melange(liste.map(function (_, i) { return i; }));
    var ul = el('<ul class="choix">' + ordre.map(function (i, k) { return '<li><button type="button" data-l="' + 'ABC'[k] + '" data-i="' + i + '"><span>' + typo(liste[i][0]) + '</span></button></li>'; }).join('') + '</ul>');
    ul.addEventListener('click', function (ev) {
      var b = ev.target.closest('button'); if (!b || b.disabled) return;
      var i = +b.dataset.i, m = ul.nextElementSibling;
      if (m && m.classList.contains('mot')) m.remove();
      if (i) { b.classList.add('faux'); b.disabled = true; ul.after(el('<p class="mot" role="status">' + typo(liste[i][1]) + '</p>')); montrer(ul.nextElementSibling); }
      else { b.classList.add('juste'); [].forEach.call(ul.querySelectorAll('button'), function (x) { x.disabled = true; }); fin(ul); }
    });
    return ul;
  }
  function suite(z, t, f) { var d = el('<div class="bas"><button type="button" class="ok">' + t + '</button></div>'); z.appendChild(d); d.firstChild.onclick = f; d.firstChild.focus({ preventScroll: true }); montrer(d); }

  /* 1. Que se passe-t-il ? */
  function histoire() {
    var z = poser('<h2>Que se passe-t-il ?</h2><p class="consigne">Il n\'y a aucun nombre : lis seulement l\'histoire. Quelle phrase dit quelque chose de vrai ?</p>');
    z.appendChild(choix(S.h, function () { suite(z, 'Faire apparaitre les nombres', function () { aller(2); }); }));
  }
  /* 2. Les nombres */
  function nombre() {
    recit(true, S.n.k);
    var z = poser('<h2>' + typo(S.n.q) + '</h2><p class="consigne">Les nombres sont arrivés dans le texte. Relis-le avant de répondre.</p>');
    z.appendChild(choix(S.n.c, function () { suite(z, 'Et la question ?', function () { aller(3); }); }));
  }

  /* 3. Les questions */
  function trier() {
    if (tri && tri.fini) return bilanTri();
    var z = poser('<form class="libre"><h2>Il manque quelque chose à ce texte&nbsp;: une question.</h2><p class="consigne">Personne ne te demande rien. Toi, qu\'aurais-tu envie de savoir ?</p><label for="mienne">Ma question</label><input id="mienne" maxlength="140" autocomplete="off" placeholder="Combien… Quelle… Quand…"><div class="bas"><button class="ok">Voir d\'autres questions</button></div></form>');
    $('mienne').value = E.m || '';
    z.firstChild.onsubmit = function (ev) { ev.preventDefault(); E.m = $('mienne').value.trim(); garder(); tri = { file: melange(S.q.map(function (_, i) { return i; })), fait: [] }; carte(); haut(); };
  }
  var BACS = [['c', 'Je peux répondre'], ['m', 'Il me manque une information'], ['t', 'C\'est déjà dans le texte']];
  var REPLIQUE = {
    cm: 'Rien ne manque. Relis les nombres du texte : peux-tu en utiliser pour trouver ?',
    ct: 'Ce nombre n\'est pas écrit dans le texte. Mais peux-tu le trouver ?',
    mc: 'Avec quels nombres du texte ? Essaie d\'écrire le calcul : tu verras qu\'il te manque quelque chose.',
    mt: 'Cherche ce nombre dans le texte : il n\'y est pas.',
    tc: 'Pas besoin de calculer. Relis le texte mot à mot.',
    tm: 'Rien ne manque. Relis le texte mot à mot.'
  };
  function bacs(actif) {
    return '<div class="bacs">' + BACS.map(function (b) {
      return '<div class="bac" data-s="' + b[0] + '"><button type="button"' + (actif ? '' : ' disabled') + '>' + b[1] + '</button><ul>' + tri.fait.filter(function (i) { return S.q[i].s === b[0]; }).map(function (i) {
        var q = S.q[i]; return '<li>' + typo(q.q) + (b[0] === 'm' ? '<small>Il manque : ' + typo(q.m[0].charAt(0).toLowerCase() + q.m[0].slice(1)) + '.</small>' : '') + '</li>';
      }).join('') + '</ul></div>';
    }).join('') + '</div>';
  }
  function carte(mot) {
    if (!tri.file.length) { tri.fini = true; return bilanTri(mot); }
    var i = tri.file[0], q = S.q[i], k = tri.fait.length + 1;
    var z = poser('<div class="tri"><h2>Peux-tu y répondre ?</h2><p class="consigne">Question ' + k + ' sur ' + S.q.length + '. Glisse-la dans une case, ou touche la case.</p>' + (mot || '') + '<p class="carte">' + typo(q.q) + '</p>' + bacs(true) + '</div>');
    var c = z.querySelector('.carte');
    [].forEach.call(z.querySelectorAll('.bac>button'), function (b) { b.onclick = function () { ranger(b.parentNode.dataset.s); }; });
    glisser(c, z);
    function ranger(s) {
      var v = z.querySelector('.mot'); if (v) v.remove();
      if (s !== q.s) {
        c.classList.remove('non'); void c.offsetWidth; c.classList.add('non');
        c.before(el('<p class="mot" role="status">' + REPLIQUE[q.s + s] + '</p>')); return;
      }
      if (s === 'm') return manque(i, q);
      tri.file.shift(); tri.fait.push(i);
      recit(true, s === 't' ? q.t : -1);
      carte('<p class="mot bon" role="status">' + (s === 't' ? 'Oui : la réponse est surlignée dans le texte.' : 'Oui : elle n\'est pas écrite, mais le texte suffit pour la trouver.') + '</p>');
    }
    c._ranger = ranger;
  }
  function manque(i, q) {
    recit(true);
    var z = poser('<h2>Que te manque-t-il ?</h2><p class="consigne">Pour répondre à cette question, quelle information irais-tu chercher ?</p><p class="ma-question">' + typo(q.q) + '</p>');
    z.appendChild(choix(q.m.map(function (t, k) {
      var d = t.charAt(0) === '='; return [d ? t.slice(1) : t, d ? 'Cette information est déjà dans le texte. Elle ne suffit pas pour répondre.' : 'Imagine que tu la connaisses. Pourrais-tu répondre à la question ?'];
    }), function () { tri.file.shift(); tri.fait.push(i); setTimeout(function () { carte('<p class="mot bon" role="status">Oui, c\'est bien cela qui manque.</p>'); haut(); }, 750); }));
  }
  function glisser(c, z) {
    var dep = null, but = null;
    function viser(x, y) {
      c.style.visibility = 'hidden'; var e = document.elementFromPoint(x, y); c.style.visibility = '';
      var b = e && e.closest('.bac'); if (b === but) return; if (but) but.classList.remove('vise'); but = b; if (b) b.classList.add('vise');
    }
    c.addEventListener('pointerdown', function (e) { dep = [e.clientX, e.clientY]; c.setPointerCapture(e.pointerId); c.classList.add('prise'); });
    c.addEventListener('pointermove', function (e) { if (!dep) return; c.style.transform = 'translate(' + (e.clientX - dep[0]) + 'px,' + (e.clientY - dep[1]) + 'px) rotate(-1deg)'; viser(e.clientX, e.clientY); });
    function fin(ok) { if (!dep) return; dep = null; c.classList.remove('prise'); c.style.transform = ''; var b = but; but = null; if (b) { b.classList.remove('vise'); if (ok) c._ranger(b.dataset.s); } }
    c.addEventListener('pointerup', function () { fin(true); }); c.addEventListener('pointercancel', function () { fin(false); });
  }
  function bilanTri(mot) {
    var z = poser('<div class="tri"><h2>Tout est trié.</h2>' + (mot || '') + bacs(false) + (E.m ? '<p class="rappel">Et ta question : <q>' + esc(E.m) + '</q><br>Dans quelle case la mettrais-tu ?</p>' : '') + '</div>');
    suite(z, 'Choisir ma question', function () { aller(4); });
  }

  /* 4. Une question au choix */
  function choisir() {
    var L = S.q.map(function (q, i) { return i; }).filter(function (i) { return S.q[i].s === 'c'; }), faites = E.q || [];
    var z = poser('<h2>Laquelle veux-tu résoudre ?</h2><p class="consigne">C\'est toi qui choisis. Une seule suffit.</p><ul class="choix">' + L.map(function (i, k) {
      return '<li><button type="button" data-l="' + 'ABC'[k] + '" data-i="' + i + '"><span>' + typo(S.q[i].q) + '</span>' + (faites.indexOf(i) >= 0 ? '<small>Résolue</small>' : '') + '</button></li>';
    }).join('') + '</ul>' + (E.m ? '<p class="rappel">Ta question était : <q>' + esc(E.m) + '</q><br>Si le texte suffit pour y répondre, tu peux la résoudre sur ton cahier.</p>' : ''));
    z.querySelector('ul').onclick = function (e) { var b = e.target.closest('button'); if (b) resoudre(+b.dataset.i); };
  }
  function lire(t) { t = t.replace(/[\s\u202f\u00a0]/g, '').replace(',', '.').replace(/[−–]/g, '-'); return /^[-+]?\d+(\.\d+)?$/.test(t) ? parseFloat(t) : NaN; }
  function juger(q, v) {
    if (q.frac) {
      if (!(v[1] > 0) || v[0] % 1 || v[1] % 1) return 'Écris un nombre entier en haut et un autre en bas.';
      var e = (q.err || []).filter(function (x) { return x[0][0] === v[0] && x[0][1] === v[1]; })[0];
      if (e) return e[1];
      if (v[0] * q.frac[1] === v[1] * q.frac[0]) return '';
      e = (q.err || []).filter(function (x) { return x[0][0] * v[1] === x[0][1] * v[0]; })[0];
      return e ? e[1] : v[0] > v[1] ? 'Une probabilité est comprise entre 0 et 1.' : 'Combien y a-t-il d\'issues en tout ? Et combien conviennent ?';
    }
    if (Math.abs(v - q.r) <= (q.tol || 0) + 1e-9) return '';
    var p = null, d = 1e9;
    (q.err || []).forEach(function (x) { var k = Math.abs(x[0] - v); if (k <= Math.abs(x[0]) * .003 + 1e-9 && k < d) { d = k; p = x; } });
    if (p) return p[1];
    for (var k = -4; k < 5; k++) if (k && Math.abs(v - q.r * Math.pow(10, k)) <= Math.abs(v) * .002) return 'Les chiffres sont bons. Vérifie la virgule, les zéros et l\'unité demandée.';
    return 'Ce n\'est pas ce résultat. Relis ta question, puis retrouve dans le texte les nombres dont tu as besoin.';
  }
  function resoudre(i) {
    var q = S.q[i], rates = 0;
    var champ = q.frac ? '<span class="frac-s"><input id="r0" inputmode="numeric" autocomplete="off" aria-label="Numérateur"><i></i><input id="r1" inputmode="numeric" autocomplete="off" aria-label="Dénominateur"></span>' : '<input id="r0" inputmode="' + (S.id === 'lune' ? 'text' : 'decimal') + '" autocomplete="off">' + (q.u ? '<span class="unite">' + typo(q.u) + '</span>' : '');
    var z = poser('<p class="ma-question">' + typo(q.q) + '</p><p class="consigne">Écris ta rédaction sur ton cahier : ce que tu cherches, ton calcul, puis ta phrase réponse.</p>' +
      (q.i ? '<details><summary>Un coup de pouce</summary><p>' + typo(q.i) + '</p></details>' : '') +
      '<form class="rep"><label for="r0">Ton résultat' + (q.frac ? ', en fraction' : q.arr ? ', ' + typo(q.arr) : '') + '</label>' + champ + '<button class="ok">Vérifier</button></form><div id="retour"></div>');
    var f = z.querySelector('form'), R = $('retour'); $('r0').focus({ preventScroll: true });
    f.onsubmit = function (e) {
      e.preventDefault();
      var v = q.frac ? [lire($('r0').value), lire($('r1').value)] : lire($('r0').value);
      if (q.frac ? isNaN(v[0]) || isNaN(v[1]) : isNaN(v)) { R.innerHTML = '<p class="mot" role="status">Écris ton résultat avec des chiffres, sans l\'unité.</p>'; return; }
      var m = juger(q, v);
      if (!m) { E.q = E.q || []; if (E.q.indexOf(i) < 0) E.q.push(i); garder(); return corriger(z, q, true); }
      rates++;
      R.innerHTML = '<p class="mot" role="status">' + typo(m) + '</p><div class="bas">' + (rates > 1 ? '<button type="button" class="sec" id="voir">Voir la correction</button>' : '') + '<button type="button" class="sec" id="autre">Choisir une autre question</button></div>';
      if (rates > 1) $('voir').onclick = function () { corriger(z, q, false); };
      $('autre').onclick = function () { aller(4); };
      montrer(R);
    };
  }
  function corriger(z, q, juste) {
    var liste = SITUATIONS.filter(function (s) { return s.niv === S.niv; }), suiv = liste[(liste.indexOf(S) + 1) % liste.length];
    z.innerHTML = '<p class="ma-question">' + typo(q.q) + '</p><p class="mot ' + (juste ? 'bon' : '') + '" role="status">' + (juste ? 'C\'est juste. Compare ta rédaction avec celle-ci.' : 'Lis cette rédaction, puis refais-la seul sur ton cahier.') + '</p>' + redaction(q.cor) +
      '<div class="bas"><button type="button" class="ok" id="suiv">Histoire suivante</button><button type="button" class="sec" id="autre">Choisir une autre question</button></div>';
    $('suiv').onclick = function () { location.hash = suiv.id; }; $('autre').onclick = function () { aller(4); }; haut();
  }

  /* ── Correction ── */
  function frac(a, b, c) { return '<span class="fr"><span' + (c ? ' class="gd"' : '') + '>' + a + '</span><span' + (c ? ' class="pt"' : '') + '>' + b + '</span></span>'; }
  function redaction(cor) {
    return '<div class="cor">' + cor.map(function (c) {
      var t = c[0], r = c.slice(1);
      if (t === 'J') return '<p>' + typo(r[0]) + '</p>';
      if (t === 'D') return '<p class="donc">' + typo(r[0]) + '</p>';
      if (t === 'A') return '<div class="on"><b>' + typo(r[0]) + '</b><span>' + typo(r[1]) + '</span></div>';
      if (t === 'C') return '<div class="calc">' + r.map(function (l) {
        var m = /^([^=≈]*?) ?((?:=|≈) .*)$/.exec(l.replace(/class="/g, 'class@"'));
        m = m ? [m[1], m[2]] : ['', l]; return '<span>' + typo(m[0].replace(/@/g, '=')) + '</span><span>' + typo(m[1].replace(/@/g, '=')) + '</span>';
      }).join('').replace(/class="="/g, 'class="') + '</div>';
      if (t === 'T') return '<table>' + r.map(function (l) { return '<tr><th scope="row">' + typo(l[0]) + '</th>' + l.slice(1).map(function (x) { return '<td' + (x === '?' ? ' class="q"' : '') + '>' + typo(x).replace(/\u00a0\?/, ' ?') + '</td>'; }).join('') + '</tr>'; }).join('') + '</table>';
      if (t === 'Q') return '<div class="quot">' + r.map(function (x) { return frac(x[0], x[1], true); }).join('<span>=</span>') + '</div>';
      if (t === 'E') return equation(r);
      if (t === 'F') return FIG[r[0]];
      if (t === 'G') return double(r[0]);
    }).join('') + '</div>';
  }
  /* méthode des flèches : le terme à supprimer est entouré avec son signe, l'opération est écrite des deux côtés */
  function equation(L) {
    return '<div><div class="fleche">' + L.map(function (l) {
      var g = l[1] === 'x' ? '<i class="o">' + l[0] + '</i> x' : l[0] + (l[1] ? ' <i class="o">' + l[1] + '</i>' : '');
      var o = '<div class="eq"><span>' + g + '</span><span>=</span><span>' + l[2] + '</span></div>';
      if (l[3]) o += '<div><span class="op">' + l[3] + '</span><svg viewBox="0 0 20 36" aria-hidden="true"><path d="M15,2 C3,11 3,24 14,33"/><path d="M8,31 L14.5,33.5 L15,26.5"/></svg><span class="vide"></span><svg viewBox="0 0 20 36" aria-hidden="true"><path d="M5,2 C17,11 17,24 6,33"/><path d="M12,31 L5.5,33.5 L5,26.5"/></svg><span class="op">' + l[3] + '</span></div>';
      return o;
    }).join('') + '</div></div>';
  }
  function double(sorte) {
    var o = '<table class="double"><tr><th></th>', i, j, n = [1, 2, 3, 4, 5, 6];
    o += n.map(function (x) { return '<th>' + x + '</th>'; }).join('') + '</tr>';
    for (i = 1; i < 7; i++) { o += '<tr><th>' + i + '</th>'; for (j = 1; j < 7; j++) { var x = sorte === 'double' ? i === j : i + j === 7; o += '<td' + (x ? ' class="x"' : '') + '>' + (sorte === 'double' ? i + ' ; ' + j : i + j) + '</td>'; } o += '</tr>'; }
    return o + '</table>';
  }
  var FIG = {
    pythagore: '<svg class="figure" viewBox="0 0 420 180" role="img" aria-label="Triangle ABC rectangle en C, AB = 108 m, BC = 36 m, AC inconnu"><path d="M40 140H370V30Z" fill="none" stroke="#15171b" stroke-width="2.5" stroke-linejoin="round"/><path d="M354 140V124H370" fill="none" stroke="#c62828" stroke-width="2.5"/><text x="22" y="146">A</text><text x="376" y="28">B</text><text x="376" y="150">C</text><text x="182" y="72" text-anchor="middle">108 m</text><text x="380" y="92">36 m</text><text x="205" y="164" text-anchor="middle">?</text></svg>',
    thales: '<svg class="figure" viewBox="0 0 420 210" role="img" aria-label="Grand triangle OPS en rouge, petit triangle OMN en vert, M sur le segment OP et N sur le segment OS"><path d="M40 170H370V24Z" fill="none" stroke="#c62828" stroke-width="3" stroke-linejoin="round"/><path d="M40 170H130V130.2Z" fill="none" stroke="#1b7a40" stroke-width="5" stroke-linejoin="round"/><text x="20" y="176">O</text><text x="124" y="190">M</text><text x="118" y="120">N</text><text x="376" y="186">P</text><text x="376" y="24">S</text><text x="138" y="156" fill="#1b7a40">1,60 m</text><text x="62" y="190" fill="#1b7a40">1,20 m</text><text x="250" y="200" text-anchor="middle" fill="#c62828">OP = 63 m</text><text x="380" y="102" fill="#c62828">?</text></svg>'
  };

  /* ── Navigation ── */
  $('histoires').onclick = function (e) { var b = e.target.closest('button'); if (b) location.hash = b.dataset.id; };
  $('niveaux').onclick = function (e) { var b = e.target.closest('button'); if (!b) return; niv = mem.niv = b.dataset.n; garder(); try { history.replaceState(null, '', '?niv=' + niv); } catch (x) { } sommaire(); };
  $('b-sommaire').onclick = function () { location.hash = ''; };
  $('temps').onclick = function (e) { var b = e.target.closest('button'); if (b && !b.disabled) aller(+b.dataset.e); };
  function route() { var h = location.hash.slice(1); if (h) ouvrir(h); else sommaire(); }
  addEventListener('hashchange', route);
  /* plein écran : tout grossit pour être lu du fond de la classe */
  function projeter(o) { document.documentElement.classList.toggle('projection', o); $('b-plein').setAttribute('aria-pressed', o); $('b-plein').textContent = o ? 'Quitter le plein écran' : 'Plein écran'; caler(); }
  $('b-plein').onclick = function () {
    var o = !document.documentElement.classList.contains('projection'), d = document.documentElement;
    if (o && d.requestFullscreen) { var p = d.requestFullscreen(); if (p && p.catch) p.catch(function () { }); } else if (!o && document.fullscreenElement) document.exitFullscreen();
    projeter(o);
  };
  document.addEventListener('fullscreenchange', function () { if (!document.fullscreenElement) projeter(false); });
  route();
})();
