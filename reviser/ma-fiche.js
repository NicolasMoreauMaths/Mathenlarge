/* ═══════════════════════════════════════════════════════════════
   reviser/ma-fiche.js — Mathenlarge, « Ma fiche » (editeur-fiches.html)
   Trois touches au plus : la classe, le chapitre, la façon de faire.
     #/                      choix de la classe et du chapitre
     #/<leçon.html>          choix de la façon
     #/<leçon.html>/stylo    l'écran dicte, l'élève écrit sur sa feuille
     #/<leçon.html>/papier   une page A4 à imprimer, à compléter au stylo
   Le bouton Retour du téléphone fonctionne : chaque écran a son adresse.
   ═══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var F = window.MelFiche, S = window.MelSuivi, L = window.MelLecon, racine = document.getElementById('simple');
  if (!racine || !document.body.classList.contains('simple')) return;
  var ecran = document.getElementById('ecran'), COULEUR = { definition: 'var(--bleu)', propriete: 'var(--vert)', methode: 'var(--violet)', piege: 'var(--rouge)' };
  var NOMS = { definition: 'Définition', propriete: 'Propriété', methode: 'Méthode', piege: 'Attention' };
  var e = L.echapper;

  function nomClasse(n) { return window.niveaux[n].label.split(/\s+[—–]\s+/)[0]; }
  function classe() { var c = null; try { c = sessionStorage.getItem('mathenlarge_classe') || localStorage.getItem('mel-fiches-niveau'); } catch (x) {} return window.niveaux[c] && F.chapitres(c).length ? c : null; }
  function formules(z) {
    z.querySelectorAll('.mf[data-tex]').forEach(function (m) {
      if (m.firstChild) return;
      try { window.katex.render(m.getAttribute('data-tex'), m, { throwOnError: false, strict: false, trust: false }); } catch (x) { m.textContent = m.getAttribute('data-tex'); }
    });
    return Promise.all(Array.prototype.map.call(z.querySelectorAll('img.fig:not([src])'), function (i) {
      return L.figure(i.getAttribute('data-fig')).then(function (d) { i.src = d.src; i.alt = 'Figure de la leçon'; if (d.l) i.style.width = Math.min(d.l, 380) + 'px'; return i.decode && i.decode().catch(function () {}); }).catch(function () { i.remove(); });
    }));
  }
  function poser(html, nav) { document.getElementById('barre').hidden = !nav; ecran.innerHTML = html; scrollTo(0, 0); return ecran; }
  function titreDe(l) { return l.chap; }
  function intitule(b) { return !b.theme ? NOMS[b.sorte] : b.theme.indexOf(NOMS[b.sorte]) === 0 ? b.theme : NOMS[b.sorte] + ' : ' + b.theme; }
  function titreBloc(b) { return b.sujet || b.theme || (b.mot ? b.mot.charAt(0).toUpperCase() + b.mot.slice(1) : NOMS[b.sorte]); }

  /* ═════ 1. Classe et chapitre ═════ */
  function choisir(c) {
    c = c || classe();
    var z = poser('<h1>Ta fiche, sur du papier</h1><p class="chapo">Une feuille, un stylo : c\'est comme ça qu\'on retient. Le site choisit l\'essentiel de la leçon, et toi tu l\'écris.</p>' +
      '<div class="classes" role="group" aria-label="Ta classe"></div><div id="lesChaps"></div><p class="discret" id="versEditeur"></p>', true);
    Object.keys(window.niveaux).forEach(function (n) {
      if (!F.chapitres(n).length) return;
      var b = document.createElement('button'); b.type = 'button'; b.textContent = nomClasse(n); b.setAttribute('aria-pressed', n === c); 
      b.onclick = function () { try { localStorage.setItem('mel-fiches-niveau', n); sessionStorage.setItem('mathenlarge_classe', n); } catch (x) {} choisir(n); };
      z.querySelector('.classes').appendChild(b);
    });
    var nb = (S.lire('mel-fiches', {}).fiches || []).length;
    z.querySelector('#versEditeur').innerHTML = nb ? '<a href="#editeur">Retrouver ' + (nb > 1 ? 'mes ' + nb + ' fiches faites' : 'ma fiche faite') + ' à l\'ordinateur</a>' : 'Tu préfères taper au clavier ? <a href="#editeur">Ouvrir l\'éditeur de fiches</a>';
    if (!c) { z.querySelector('#lesChaps').innerHTML = '<h2>Touche ta classe pour voir les chapitres.</h2>'; return; }
    var faites = S.fiches(), h = '<h2>Quel chapitre ?</h2><ul class="chaps">';
    F.chapitres(c).forEach(function (x) {
      x.lecons.forEach(function (l) {
        var n = l.n.replace(/^\s*(leçon|chapitre|cours)\s*[–—:-]\s*/i, '').replace(/\s*[–—-]\s*leçon$/i, '');
        var meme = L.simple(n) === L.simple(x.nom) || x.lecons.length === 1;
        h += '<li><a href="#/' + l.url + '"><span>' + e(x.nom) + (meme ? '' : '<small>' + e(n) + '</small>') + '</span>' + (faites[l.url] ? '<span class="deja">Faite</span>' : '') + '</a></li>';
      });
    });
    z.querySelector('#lesChaps').innerHTML = h + '</ul>';
  }

  /* ═════ 2. La façon ═════ */
  function facon(l) {
    poser('<a class="menu-lien" href="#/">← Changer de chapitre</a><h1>' + e(titreDe(l)) + '</h1><p class="chapo">Comment veux-tu faire ta fiche ?</p><div class="facons">' +
      '<a href="#/' + l.url + '/stylo"><img src="reviser/facon-stylo.webp" width="800" height="500" alt=""><div><strong>Avec mon stylo</strong><span>Prends une feuille. L\'écran te dit quoi écrire, un morceau à la fois.</span></div></a>' +
      '<a href="#/' + l.url + '/papier"><img src="reviser/facon-papier.webp" width="800" height="500" alt=""><div><strong>À imprimer et compléter</strong><span>Une page déjà prête : il manque les mots et les formules importants. La correction est à part.</span></div></a></div>' +
      '<p class="discret"><a href="' + l.url + '">Relire la leçon d\'abord</a></p>', true);
  }

  /* ═════ 3. Au stylo ═════ */
  var CRAYON = '<svg viewBox="0 0 34 34" aria-hidden="true"><path d="M5 29l2-8L23 5l6 6-16 16z" fill="#ffd34d" stroke="#4b3620" stroke-width="2" stroke-linejoin="round"/><path d="M5 29l2-8 6 6z" fill="#f6e3c3" stroke="#4b3620" stroke-width="2" stroke-linejoin="round"/><path d="M20 8l6 6" stroke="#4b3620" stroke-width="2"/></svg>';
  function choix(blocs, n) {      // les n plus utiles, dans l'ordre de la leçon ; un seul piège
    var nOui = blocs.filter(function (b) { return b.oui; }).length;             // les encadrés choisis pour cette leçon passent tous
    n = Math.max(n, nOui + (blocs.some(function (b) { return b.sorte === 'piege' && !b.oui; }) && !blocs.some(function (b) { return b.sorte === 'piege' && b.oui; }) ? 1 : 0));
    var piege = 0, pris = blocs.slice().sort(function (a, b) { return b.poids - a.poids || a.rang - b.rang; }).filter(function (b) { return b.sorte !== 'piege' || !piege++; }).slice(0, n);
    var p = blocs.filter(function (b) { return b.sorte === 'piege'; })[0];
    if (p && pris.indexOf(p) < 0 && pris.length === n) pris[n - 1] = p;
    var m = blocs.filter(function (b) { return b.sorte === 'methode'; }).sort(function (a, b) { return b.poids - a.poids; })[0];
    if (m && nOui < n - 1 && !pris.some(function (b) { return b.sorte === 'methode'; }) && pris.length > 2) pris[pris[n - 1] === p ? n - 2 : pris.length - 1] = m;
    return pris.sort(function (a, b) { return a.rang - b.rang; });
  }

  // « Prends tes stylos rouge et vert » : seulement quand la leçon elle-même est en couleurs
  function couleurs(html) {
    var noms = { 'c0322b': 'rouge', 'dc2626': 'rouge', 'b91c1c': 'rouge', 'c0392b': 'rouge', 'e11d48': 'rouge', '1b7a40': 'vert', '16a34a': 'vert', '15803d': 'vert', '1a5f9e': 'bleu', '2563eb': 'bleu', '1d4ed8': 'bleu', 'b4560b': 'orange', 'ea580c': 'orange', '6b3fa0': 'violet' }, vus = [];
    html.replace(/data-c="(rouge|bleu|vert|violet|orange)"|textcolor\{#?(\w+)\}/g, function (t, a, b) { var c = a || noms[b.toLowerCase()] || { red: 'rouge', blue: 'bleu', green: 'vert', orange: 'orange', purple: 'violet' }[b]; if (c && vus.indexOf(c) < 0) vus.push(c); return t; });
    return vus.length ? ' Garde les couleurs de la leçon : ' + (vus.length > 1 ? vus.slice(0, -1).join(', ') + ' et ' : '') + vus[vus.length - 1] + '.' : '';
  }
  function stylo(l, lu, verso) {
    var liste = choix(verso || lu.blocs, 6), reste = (verso || lu.blocs).filter(function (b) { return liste.indexOf(b) < 0; });
    var etapes = [], pieges = liste.filter(function (b) { return b.sorte === 'piege'; });
    if (!verso) etapes.push({ t: 'titre' });
    liste.forEach(function (b) { if (b.sorte !== 'piege') etapes.push({ t: 'bloc', b: b }); });
    if (!verso) etapes.push({ t: 'exemple' });
    pieges.forEach(function (b) { etapes.push({ t: 'bloc', b: b }); });
    var i = 0, vu = false;
    poser('<a class="menu-lien" href="#/' + l.url + '">← ' + e(titreDe(l)) + '</a><div class="dictee"><div><div class="avance" role="progressbar" aria-label="Avancement de la fiche"></div><div class="carte-etape" id="etape" tabindex="-1"></div><div class="gros" id="bas"></div></div><aside class="modele" aria-hidden="true"><p>Ta feuille</p><div class="mini"></div></aside></div>');
    var zone = ecran.querySelector('#etape'), bas = ecran.querySelector('#bas'), mini = ecran.querySelector('.mini');

    function consigne(t) { return '<p class="consigne">' + CRAYON + '<span>' + t + '</span></p>'; }
    function bouton(t, f, clair) { var b = document.createElement('button'); b.type = 'button'; b.className = clair ? 'lien' : 'btn'; b.textContent = t; b.onclick = f; bas.appendChild(b); return b; }
    function suite() { i++; vu = false; if (i >= etapes.length) return fini(); montrer(); }
    function dicte(b, html, cl) { return '<div class="dicte ' + (cl || '') + '" style="--c:' + COULEUR[b.sorte] + '">' + (cl !== 'mot' ? '<h3>' + e(b.sujet || intitule(b)) + '</h3>' : '') + html + '</div>'; }
    function traits(b) { var n = Math.max(1, Math.min(4, Math.round((b.long || 120) / 75))), h = ''; for (var k = 0; k < n; k++) h += '<u style="width:' + (k === n - 1 ? 55 : 96 - 7 * (k % 2)) + '%"></u>'; return h; }
    function feuille() {
      var h = '<b>' + e(titreDe(l)) + (verso ? ' (verso)' : '') + '</b>';
      etapes.slice(0, i + (vu ? 1 : 0)).forEach(function (x) {
        if (x.t === 'bloc') h += '<div class="' + (x.b.sorte === 'piege' ? 'cadre' : '') + '" style="--c:' + COULEUR[x.b.sorte] + '"><em>' + e(titreBloc(x.b)) + '</em>' + traits(x.b) + '</div>';
        if (x.t === 'exemple') h += '<div style="--c:#8a5a12"><em>Exemple</em>' + traits({ long: 220 }) + '</div>';
      });
      mini.innerHTML = i || vu || verso ? h : '';
      var trop = mini.scrollHeight > 424; mini.style.zoom = ''; if (trop) mini.querySelectorAll('div u:nth-of-type(n+2)').forEach(function (u) { u.remove(); });
    }
    function reveler() { zone.querySelectorAll('.trou,.mf.cache').forEach(function (t) { t.classList.add('plein'); }); }

    function montrer() {
      var x = etapes[i], b = x.b, nb = etapes.length;
      var av = ecran.querySelector('.avance'); av.innerHTML = etapes.map(function (y, k) { return '<i class="' + (k < i ? 'ok' : k === i ? 'ici' : '') + '"></i>'; }).join('');
      av.setAttribute('aria-valuemin', 0); av.setAttribute('aria-valuemax', nb); av.setAttribute('aria-valuenow', i + 1);
      bas.textContent = ''; feuille();
      if (x.t === 'titre') {
        zone.innerHTML = consigne('Prends une feuille. Écris le titre en haut, au milieu, et souligne-le en rouge.') + '<div class="dicte titre"><span>' + e(titreDe(l)) + '</span></div>';
        bouton('C\'est écrit', suite);
      } else if (x.t === 'exemple') {
        if (lu.exemple && lu.exemple.etapes) guide(lu.exemple);
        else if (lu.exemple) {
          zone.innerHTML = consigne('Refais cet exemple de la leçon sur ta feuille, sans regarder la correction.') + '<div class="dicte" style="--c:#8a5a12">' + lu.exemple.html + '</div><div class="dicte" id="cor" style="--c:var(--vert);margin-top:.9rem" hidden>' + lu.exemple.rep + '</div>';
          bouton('J\'ai fini, voir la correction', function () { zone.querySelector('#cor').hidden = false; zone.querySelector('.consigne span').textContent = 'Compare. Corrige en vert ce qui n\'est pas pareil.'; bas.textContent = ''; bouton('C\'est corrigé', suite); });
        } else {
          zone.innerHTML = consigne('Écris un exemple à toi : reprends un exemple de la leçon et change les nombres.') + '<div class="dicte" style="--c:#8a5a12"><p>Un exemple qu\'on a inventé se retient mieux qu\'un exemple recopié. Si tu n\'as pas d\'idée, ouvre la leçon, choisis un exemple, referme-la et refais-le de tête.</p></div>';
          bouton('C\'est écrit', suite);
          var a = document.createElement('a'); a.className = 'btn clair'; a.href = l.url; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'Ouvrir la leçon'; bas.appendChild(a);
        }
      } else if (b.sorte === 'piege') {
        zone.innerHTML = consigne('Trace un cadre rouge. Écris le piège dedans, avec tes mots.') + dicte(b, b.html);
        bouton('C\'est écrit', suite);
      } else if (b.mot) {
        zone.innerHTML = consigne('Sans regarder la leçon, écris avec tes mots ce que ça veut dire :') + dicte(b, e(b.mot.charAt(0).toUpperCase() + b.mot.slice(1)), 'mot');
        bouton('J\'ai écrit, je vérifie', function () { verifier(b, 'Compare avec la leçon. Complète ta feuille en vert s\'il manque quelque chose.', b.html); });
      } else if (b.trous || b.formules) {
        zone.innerHTML = consigne((b.sorte === 'methode' ? 'Écris la méthode. ' + (b.trous ? 'Trouve les mots qui manquent.' : 'Trouve la formule qui manque.') : b.formules && !b.trous ? 'Recopie, et écris toi-même la formule qui manque.' : 'Recopie, et trouve toi-même ce qui manque.') + couleurs(b.trou)) + dicte(b, b.trou);
        pasAPas(function () { bouton('J\'ai écrit, je vérifie', function () { vu = true; reveler(); feuille(); zone.querySelector('.consigne span').textContent = 'Compare. Corrige en vert ce qui n\'est pas pareil.'; bas.textContent = ''; bouton('C\'est bon, la suite', suite); }); });
      } else if (b.sorte === 'methode' || b.long > 260) {
        zone.innerHTML = consigne((b.sorte === 'methode' ? 'Écris la méthode. Tu peux raccourcir les phrases.' : 'Recopie. Tu peux raccourcir les phrases.') + couleurs(b.html)) + dicte(b, b.html);
        pasAPas(function () { bouton('C\'est écrit', suite); });
      } else {
        zone.innerHTML = consigne('Lis deux fois. Ensuite, cache le texte et écris-le de mémoire.' + couleurs(b.html)) + dicte(b, b.html);
        bouton('Je cache et j\'écris', function () {
          var d = zone.querySelector('.dicte'); d.className = 'dicte voile'; d.innerHTML = '<span>' + e(titreBloc(b)) + '</span>';
          zone.querySelector('.consigne span').textContent = 'Écris ce que tu as retenu, avec tes mots.'; bas.textContent = '';
          bouton('J\'ai écrit, je vérifie', function () { verifier(b, 'Compare. Complète ta feuille en vert s\'il manque quelque chose.', b.html); });
        });
      }
      if (x.t === 'bloc' && !bas.querySelector('.lien')) bouton('Passer', suite, true);
      formules(zone); zone.focus({ preventScroll: true }); if (i) scrollTo(0, 0);
    }
    // Un exemple de la leçon avec d'autres nombres : une étape, l'élève écrit, il vérifie, puis la suivante
    function guide(ex) {
      var k = 0, n = ex.etapes.length;
      zone.innerHTML = consigne('À toi : le même exemple que dans la leçon, avec d\'autres nombres. Écris d\'abord l\'énoncé.') + '<div class="dicte" style="--c:#8a5a12">' + ex.html + '</div><div class="dicte" id="cor" style="--c:var(--vert);margin-top:.9rem" hidden></div>';
      var c = zone.querySelector('.consigne span'), cor = zone.querySelector('#cor');
      function dire() {
        bas.textContent = ''; c.innerHTML = (n > 1 ? 'Étape ' + (k + 1) + ' sur ' + n + '. ' : '') + ex.etapes[k][0]; formules(c);
        bouton('J\'ai écrit, je vérifie', function () {
          var d = document.createElement('div'); d.innerHTML = ex.etapes[k][1]; cor.hidden = false; cor.appendChild(d); formules(d);
          c.textContent = 'Compare. Corrige en vert ce qui n\'est pas pareil.'; bas.textContent = ''; k++;
          bouton(k < n ? 'Étape suivante' : 'C\'est corrigé', k < n ? dire : suite);
          var r = bas.getBoundingClientRect(); if (r.bottom > innerHeight) scrollBy(0, r.bottom - innerHeight + 20);
        });
      }
      bouton('C\'est écrit', dire);
    }
    // La méthode se dicte étape par étape : la suivante n'apparaît que quand la précédente est écrite
    function pasAPas(fin) {
      var lis = zone.querySelectorAll('.dicte ol > li'), k = 1, n = lis.length;
      if (n < 3 || zone.querySelectorAll('.dicte ol').length > 1) return fin();
      lis.forEach(function (x, m) { x.hidden = m > 0; });
      function dire() {
        bas.textContent = '';
        if (k >= n) return fin();
        bouton('C\'est écrit, étape ' + (k + 1), function () { lis[k++].hidden = false; dire(); });
        bouton('Passer', suite, true);
      }
      dire();
    }
    function verifier(b, t, html) { vu = true; zone.innerHTML = consigne(t) + dicte(b, html); feuille(); bas.textContent = ''; bouton('C\'est bon, la suite', suite); formules(zone); }
    function fini() {
      S.ficheFaite(l.url); if (window.MelReviser) window.MelReviser.maj();
      i = etapes.length; feuille(); ecran.querySelector('.avance').innerHTML = etapes.map(function () { return '<i class="ok"></i>'; }).join('');
      ecran.querySelector('.modele').classList.add('fin');
      zone.innerHTML = '<h1>Ta fiche est faite.</h1><p>C\'est ton écriture, tes mots : elle te servira bien plus qu\'une fiche toute prête.</p><ul class="conseils"><li><strong>Maintenant</strong> : retourne-la, et dis à voix haute ce qu\'il y a dessus.</li><li><strong>Demain</strong> : redis-la sans la regarder. Le bureau te le rappellera.</li><li><strong>La veille du contrôle</strong> : refais l\'exemple sur un brouillon.</li></ul>';
      bas.innerHTML = '<a class="btn" href="reviser.html">Retour au bureau</a>';
      if (reste.length > 1) { var b = document.createElement('button'); b.className = 'btn clair'; b.type = 'button'; b.textContent = 'Continuer au verso (' + reste.length + ' points)'; b.onclick = function () { stylo(l, lu, reste); }; bas.appendChild(b); }
    }
    montrer();
  }

  /* ═════ 4. À imprimer ═════ */
  function boite(b, cor) {
    var t = b.sujet || intitule(b), h;
    if (b.trous || b.formules) h = b.trou;
    else if (b.mot || b.long < 170) { var n = Math.max(2, Math.min(5, Math.ceil(b.long / 38))); h = b.mot ? '<p>Avec tes mots, ' + e(b.mot) + ' :</p>' : ''; h = cor && b.mot ? '<div class="rep">' + b.html + '</div>' : b.mot ? h + '<div class="lignes" style="--n:' + n + '"></div>' : b.html; }
    else h = b.html;
    return '<section class="boite ' + b.sorte + '" style="--c:' + COULEUR[b.sorte] + '"><h3>' + e(t) + '</h3>' + h + '</section>';
  }
  function page(l, blocs, o) {
    var d = document.createElement('div'); d.className = 'cadre-page' + (o.cor ? ' cor' : '');
    d.innerHTML = '<div class="page ' + (o.cor ? 'corrige' : '') + '"><header><h1><small>' + e(nomClasse(l.niv)) + (o.verso ? ' · verso' : '') + (o.cor ? ' · correction' : ' · fiche de révision') + '</small>' + e(titreDe(l)) + '</h1>' + (o.cor || o.verso ? '' : '<p>Prénom : <i></i><br>Date : <i></i></p>') + '</header><div class="essentiel">' + blocs.map(function (b) { return boite(b, o.cor); }).join('') + '</div>' +
      (o.cor ? (o.ex ? '<div class="mien" style="flex:0 1 auto"><h3>Correction de l\'exemple</h3><div style="background:none">' + o.ex.rep + '</div></div><span style="flex:1"></span>' : '<span style="flex:1"></span>') :
        '<div class="mien"><h3>' + (o.ex ? (o.ex.etapes ? 'À toi : le même exemple, avec d\'autres nombres' : 'L\'exemple à refaire') : o.verso ? 'Ce que je dois encore travailler' : 'Mon exemple, avec mes nombres') + '</h3>' + (o.ex ? '<section>' + o.ex.html + '</section>' : '') + '<div></div></div>') +
      '<footer><span>' + (o.cor ? 'Compare avec ta fiche et corrige en vert.' : 'Complète au stylo, sans la leçon. Vérifie ensuite avec la correction.') + '</span><span>mathenlarge.fr</span></footer></div>';
    d.querySelectorAll('.boite .trou').forEach(function (t) { if (!o.cor) t.style.minWidth = Math.min(58, Math.max(20, t.getAttribute('data-mot').length * 2.9)) + 'mm'; });
    return d;
  }
  // Remplit une page : on retire le moins important jusqu'à ce que tout tienne, avec de la place pour écrire
  function remplir(l, blocs, o, zone) {
    var pris = blocs.slice(), laisses = [];
    function essai() {
      var p = page(l, pris, o); zone.appendChild(p);
      return formules(p).then(function () {
        var pg = p.firstChild, m = pg.querySelector('.mien'), mm = pg.getBoundingClientRect().width / 210, ok;
        var es = pg.querySelector('.essentiel'), libre = pg.clientHeight - (pg.querySelector('header').offsetHeight + es.offsetHeight + 14);
        var besoin = o.cor ? (m ? m.scrollHeight : 0) + 70 : 225 + (o.ex ? pg.querySelector('.mien section').offsetHeight + 60 : 0);
        ok = libre >= besoin && es.scrollWidth <= es.clientWidth + 3;
        if (ok || pris.length < 2) return { p: p, pris: pris, laisses: laisses, serre: !ok };
        p.remove();
        var pire = pris.slice().sort(function (a, b) { return a.poids - b.poids || b.long - a.long; })[0];
        laisses.push(pire); pris = pris.filter(function (b) { return b !== pire; });
        return essai();
      });
    }
    return essai();
  }
  function echelle() {
    ecran.querySelectorAll('.cadre-page').forEach(function (c) {
      var w = Math.min(ecran.clientWidth, 794), k = w / 794; c.style.width = w + 'px'; c.style.height = 1122.5 * k + 'px'; c.firstChild.style.transform = 'scale(' + k + ')';
    });
  }
  function papier(l, lu) {
    poser('<a class="menu-lien" href="#/' + l.url + '">← ' + e(titreDe(l)) + '</a><h1>Ta fiche à compléter</h1><p class="chapo">Imprime, range la leçon, complète au stylo. Prends la correction seulement à la fin.</p><div class="barre-imp"></div><div class="attente">Je prépare ta page…</div>');
    var z = document.createElement('div'); z.className = 'apercus'; racine.querySelector('.apercus') && racine.querySelector('.apercus').remove();
    z.style.cssText = 'position:absolute;left:-3000px;top:0;width:794px'; racine.appendChild(z);
    var ex = lu.exemple && lu.exemple.html.length < 900 ? lu.exemple : null, blocs = lu.blocs.slice(), pages = [];
    return remplir(l, blocs, { ex: ex }, z).then(function (r) {
      pages.push({ r: r, o: { ex: ex } });
      if (r.laisses.length < 2) return;
      return remplir(l, r.laisses.sort(function (a, b) { return a.rang - b.rang; }), { verso: 1 }, z).then(function (v) { pages.push({ r: v, o: { verso: 1 } }); });
    }).then(function () {
      var suite = Promise.resolve();
      pages.forEach(function (p) {
        suite = suite.then(function () { var c = page(l, p.r.pris, { cor: 1, verso: p.o.verso, ex: p.o.ex }); z.appendChild(c); return formules(c).then(function () { return document.fonts && document.fonts.ready; }).then(function () {
          // La correction de l'exemple est longue : on serre un peu, sinon elle passe sur sa propre page
          var pg = c.firstChild, z1 = pg.querySelector('.essentiel'), m = pg.querySelector('.mien');
          function trop(g) { var x = g.querySelector('.mien'); return g.scrollHeight > g.clientHeight + 2 || x && x.scrollHeight > x.clientHeight + 3; }
          for (var k = 1; trop(pg) && k > .8; k -= .04) { z1.style.zoom = k; if (m) m.style.zoom = k; }
          if (!trop(pg) || !m) return;
          m.remove(); z1.style.zoom = '';
          var c2 = page(l, [], { cor: 1, ex: p.o.ex }); z.appendChild(c2);
          return formules(c2).then(function () { var g = c2.firstChild; for (var k = 1; trop(g) && k > .6; k -= .04) g.querySelector('.mien').style.zoom = k; });
        }); });
      });
      return suite;
    }).then(function () {
      if (location.hash.indexOf('/papier') < 0) { z.remove(); return; }
      ecran.querySelector('.attente').remove(); z.style.cssText = ''; ecran.appendChild(z); racine.classList.add('imp');
      var h = document.createElement('h2'); h.textContent = 'La correction'; z.insertBefore(h, z.querySelector('.cor'));
      echelle();
      var b = ecran.querySelector('.barre-imp');
      [['Imprimer la fiche' + (pages.length > 1 ? ' (recto verso)' : ''), 'que-fiche', 'btn'], ['Imprimer la correction', 'que-cor', 'btn clair']].forEach(function (x) {
        var t = document.createElement('button'); t.type = 'button'; t.className = x[2]; t.textContent = x[0];
        t.onclick = function () {
          document.body.classList.remove('que-fiche', 'que-cor'); document.body.classList.add(x[1]);
          z.querySelectorAll('.der').forEach(function (d) { d.classList.remove('der'); });
          var s = z.querySelectorAll(x[1] === 'que-cor' ? '.cor' : '.cadre-page:not(.cor)'); s[s.length - 1].classList.add('der');
          if (x[1] === 'que-fiche') { S.ficheFaite(l.url); }
          window.print();
        };
        b.appendChild(t);
      });
      document.body.classList.add('que-fiche'); var s = z.querySelectorAll('.cadre-page:not(.cor)'); s[s.length - 1].classList.add('der');
      document.body.dataset.pret = '1';
    });
  }
  addEventListener('resize', echelle);

  /* ═════ Adresses ═════ */
  function router() {
    var h = decodeURIComponent(location.hash.slice(1));
    if (h && h[0] !== '/') { location.reload(); return; }                    // ancien éditeur
    var p = h.split('/'), l = p[1] ? F.trouver(p[1]) : null; delete document.body.dataset.pret;
    document.title = (l ? l.chap + ' | ' : '') + 'Ma fiche de révision | Mathenlarge';
    if (!l) return choisir();
    if (!F.fichable(l.url)) return rien(l);
    if (p[2] !== 'stylo' && p[2] !== 'papier') return facon(l);
    poser('<div class="attente">J\'ouvre la leçon…</div>');
    F.lire(l.url).then(function (lu) {
      if (!lu.blocs.length) return rien(l);
      return p[2] === 'stylo' ? stylo(l, lu) : papier(l, lu);
    }).catch(function () {
      poser('<h1>La leçon ne s\'ouvre pas</h1><p class="chapo">Vérifie ta connexion, puis réessaie.</p><div class="gros"><button class="btn" type="button" onclick="location.reload()">Réessayer</button></div>', true);
    });
  }
  function rien(l) {
    poser('<a class="menu-lien" href="#/">← Changer de chapitre</a><h1>' + e(l.n) + '</h1><p class="chapo">Cette page est une activité : il n\'y a pas de cours à mettre en fiche. Choisis plutôt la leçon du chapitre.</p><div class="gros"><a class="btn" href="#/">Choisir une leçon</a><a class="btn clair" href="' + l.url + '">Ouvrir l\'activité</a></div>', true);
  }
  var q = new URLSearchParams(location.search).get('lecon');
  if (q && !location.hash) history.replaceState(null, '', location.pathname + (F.trouver(q) ? '#/' + q : ''));
  addEventListener('hashchange', router);
  router();
})();
