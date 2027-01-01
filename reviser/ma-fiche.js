/* ═══════════════════════════════════════════════════════════════
   reviser/ma-fiche.js — Mathenlarge, « Ma fiche » (editeur-fiches.html)
   Trois touches au plus : la classe, le chapitre, la façon de faire.
     #/                      choix de la classe et du chapitre
     #/<leçon.html>          choix de la façon
     #/<leçon.html>/stylo    un exemple à la fois : l'élève cherche, puis la correction arrive étape par étape
     #/<leçon.html>/papier   les mêmes exemples sur une page A4 à imprimer (recto verso au plus)
     #/<leçon.html>/photos   la fiche faite, en photo (reviser/photos.js : rien ne quitte l'appareil)
   On ne recopie jamais la leçon : 3 à 5 exemples à faire (reviser/exemples/) la couvrent.
   Le bouton Retour du téléphone fonctionne : chaque écran a son adresse.
   ═══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var F = window.MelFiche, P = window.MelPhotos, S = window.MelSuivi, L = window.MelLecon, racine = document.getElementById('simple');
  if (!racine || !document.body.classList.contains('simple')) return;
  var ecran = document.getElementById('ecran'), e = L.echapper;

  function nomClasse(n) { return window.niveaux[n].label.split(/\s+[—–]\s+/)[0]; }
  function classe() { var c = null; try { c = sessionStorage.getItem('mathenlarge_classe') || localStorage.getItem('mel-fiches-niveau'); } catch (x) {} return window.niveaux[c] && F.chapitres(c).length ? c : null; }
  function formules(z) {
    z.querySelectorAll('.mf[data-tex]').forEach(function (m) {
      if (m.firstChild) return;
      try { window.katex.render(m.getAttribute('data-tex'), m, { throwOnError: false, strict: false, trust: false }); } catch (x) { m.textContent = m.getAttribute('data-tex'); }
    });
  }
  function poser(html, nav) { document.getElementById('barre').hidden = !nav; ecran.innerHTML = html; scrollTo(0, 0); return ecran; }
  function titreDe(l) { return l.chap; }

  /* ═════ 1. Classe et chapitre ═════ */
  function choisir(c) {
    c = c || classe();
    var z = poser('<h1>Ta fiche, sur du papier</h1><p class="chapo">Ici, on ne recopie pas la leçon. Tu fais quelques exemples qui la couvrent toute, et tu notes tes astuces à côté.</p>' +
      '<div id="mesPhotos"></div><div class="classes" role="group" aria-label="Ta classe"></div><div id="lesChaps"></div><p class="discret" id="versEditeur"></p>', true);
    Object.keys(window.niveaux).forEach(function (n) {
      if (!F.chapitres(n).length) return;
      var b = document.createElement('button'); b.type = 'button'; b.textContent = nomClasse(n); b.setAttribute('aria-pressed', n === c); 
      b.onclick = function () { try { localStorage.setItem('mel-fiches-niveau', n); sessionStorage.setItem('mathenlarge_classe', n); } catch (x) {} choisir(n); };
      z.querySelector('.classes').appendChild(b);
    });
    mesPhotos(z.querySelector('#mesPhotos'));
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

  /* ═════ La fiche en photo ═════ */
  function images(z, l) { l.forEach(function (p, n) { var i = z.querySelectorAll('img[data-p]')[n]; if (!i) return; i.onload = function () { URL.revokeObjectURL(i.src); }; i.src = P.adresse(i.dataset.p === 'mini' ? p.mini : p.image, p.type); }); }
  // « Mes fiches » : une vignette par fiche, la dernière faite d'abord
  function mesPhotos(z) {
    P.toutes().then(function (t) {
      var g = {}, o = []; t.forEach(function (p) { if (!g[p.url]) { g[p.url] = []; o.push(p.url); } g[p.url].push(p); });
      if (!o.length || !z.isConnected) return;
      o.sort(function (a, b) { return g[b][g[b].length - 1].id - g[a][g[a].length - 1].id; });
      z.innerHTML = '<h2>Mes fiches</h2><ul class="vignettes">' + o.map(function (u) { var p = g[u][0], n = g[u].length; return '<li><a href="#/' + e(u) + '/photos"><img data-p="mini" alt=""><strong>' + e(p.chap) + '</strong><small>' + e(window.niveaux[p.niv] ? nomClasse(p.niv) : '') + (n > 1 ? ', ' + n + ' pages' : '') + '</small></a></li>'; }).join('') + '</ul><h2>Une nouvelle fiche</h2>';
      images(z, o.map(function (u) { return g[u][0]; }));
    }).catch(function () {});
  }
  // Les deux boutons : l'appareil photo, ou une photo déjà prise. apres() quand c'est gardé
  function boutonsPhoto(z, l, texte, apres) {
    var d = document.createElement('div'); d.className = 'photo';
    d.innerHTML = '<button type="button" class="btn">' + texte + '</button><button type="button" class="lien">Choisir une photo déjà prise</button><input type="file" accept="image/*" capture="environment" hidden><input type="file" accept="image/*" multiple hidden><p role="status"></p>';
    var b = d.querySelectorAll('button'), f = d.querySelectorAll('input'), dit = d.querySelector('p');
    [0, 1].forEach(function (n) {
      b[n].onclick = function () { f[n].click(); };
      f[n].onchange = function () {
        var l2 = Array.prototype.slice.call(f[n].files); f[n].value = ''; if (!l2.length) return;
        b[0].disabled = b[1].disabled = true; dit.textContent = 'Je range ta photo…';
        l2.reduce(function (s, x) { return s.then(function () { return P.ajouter(l, x); }); }, Promise.resolve()).then(function () {
          if (!S.fiches()[l.url]) S.ficheFaite(l.url);
          if (window.MelReviser) window.MelReviser.maj();
          dit.textContent = ''; b[0].disabled = b[1].disabled = false; apres();
        }).catch(function (x) { b[0].disabled = b[1].disabled = false; dit.textContent = x && x.name === 'QuotaExceededError' ? 'Il n\'y a plus de place sur ton appareil. Supprime une ancienne photo, puis réessaie.' : 'Cette photo n\'a pas pu être gardée. Réessaie.'; });
      };
    });
    z.appendChild(d); return d;
  }
  function photos(l) {
    var z = poser('<a class="menu-lien" href="#/">← Mes fiches</a><h1>' + e(titreDe(l)) + '</h1><div class="pages"></div><div class="ajout"></div><p class="discret garde">Tes photos restent sur cet appareil. Garde aussi ta feuille.</p>' + (F.trouver(l.url) ? '<div class="gros"><a class="lien" href="#/' + l.url + '">Refaire cette fiche</a></div>' : ''), true), pages = z.querySelector('.pages');
    function montrer() {
      return P.pour(l.url).then(function (t) {
        var b = z.querySelector('.ajout .btn'); if (b) b.textContent = t.length ? 'Ajouter une page' : 'Prendre ma fiche en photo';
        pages.innerHTML = t.length ? t.map(function (p, n) { return '<figure><div class="loupe"><button type="button" aria-pressed="false" aria-label="Agrandir la page ' + (n + 1) + '"><img data-p="image" alt="Ma fiche, page ' + (n + 1) + '"></button></div><figcaption><span>Page ' + (n + 1) + ', ' + S.enClair(p.le) + '</span><button type="button" class="lien">Supprimer</button></figcaption></figure>'; }).join('') : '<p class="chapo">Aucune photo pour cette fiche.</p>';
        images(pages, t);
        pages.querySelectorAll('figure').forEach(function (f, n) {
          var g = f.querySelector('.loupe button'), s = f.querySelector('.lien'), c = f.querySelector('.loupe');
          g.onclick = function (ev) { var r = g.getBoundingClientRect(), x = ev.clientX ? (ev.clientX - r.left) / r.width : .5, grand = g.getAttribute('aria-pressed') !== 'true'; g.setAttribute('aria-pressed', grand); c.scrollLeft = grand ? x * g.offsetWidth - c.clientWidth / 2 : 0; };
          s.onclick = function () { if (!s.dataset.sur) { s.dataset.sur = 1; s.textContent = 'Supprimer pour de bon ?'; setTimeout(function () { delete s.dataset.sur; s.textContent = 'Supprimer'; }, 4000); return; } P.retirer(t[n].id).then(montrer); };
        });
      }).catch(function () { pages.innerHTML = '<p class="chapo">Ton navigateur ne laisse pas garder de photos ici. En navigation privée, c\'est normal.</p>'; });
    }
    boutonsPhoto(z.querySelector('.ajout'), l, 'Ajouter une page', montrer); montrer();
  }

  /* ═════ 2. La façon ═════ */
  function facon(l) {
    poser('<a class="menu-lien" href="#/">← Changer de chapitre</a><h1>' + e(titreDe(l)) + '</h1><p class="chapo">Comment veux-tu faire ta fiche ?</p><div class="facons">' +
      '<a href="#/' + l.url + '/stylo"><img src="reviser/facon-stylo.webp" width="800" height="500" alt=""><div><strong>Avec mon stylo</strong><span>Prends une feuille. L\'écran te donne un exemple, tu cherches, puis tu découvres la correction étape par étape.</span></div></a>' +
      '<a href="#/' + l.url + '/papier"><img src="reviser/facon-papier.webp" width="800" height="500" alt=""><div><strong>À imprimer</strong><span>Les mêmes exemples sur une feuille, avec la place pour les faire. La correction est à part.</span></div></a></div>' +
      '<div id="dejaFaite"></div><p class="discret">Essaie d\'abord sans la leçon. Tu bloques ? <a href="' + l.url + '">Elle est ici.</a></p>', true);
    var z = ecran.querySelector('#dejaFaite');
    P.pour(l.url).then(function (t) {
      if (!z.isConnected) return;
      z.innerHTML = '<h2>' + (t.length ? 'Ma fiche déjà faite' : 'Ta fiche est déjà faite ?') + '</h2>';
      if (!t.length) return boutonsPhoto(z, l, 'La prendre en photo', function () { location.hash = '#/' + l.url + '/photos'; });
      z.insertAdjacentHTML('beforeend', '<ul class="vignettes"><li><a href="#/' + l.url + '/photos"><img data-p="mini" alt=""><strong>Voir ma fiche</strong><small>' + S.enClair(t[t.length - 1].le) + '</small></a></li></ul>'); images(z, t);
    }).catch(function () {});
  }

  /* ═════ 3. Au stylo ═════ */
  var CRAYON = '<svg viewBox="0 0 34 34" aria-hidden="true"><path d="M5 29l2-8L23 5l6 6-16 16z" fill="#ffd34d" stroke="#4b3620" stroke-width="2" stroke-linejoin="round"/><path d="M5 29l2-8 6 6z" fill="#f6e3c3" stroke="#4b3620" stroke-width="2" stroke-linejoin="round"/><path d="M20 8l6 6" stroke="#4b3620" stroke-width="2"/></svg>';
  function stylo(l, liste) {
    var i = -1, k = 0;                                   // i : l'exemple (-1 = le titre), k : les étapes déjà montrées
    poser('<a class="menu-lien" href="#/' + l.url + '">← ' + e(titreDe(l)) + '</a><div class="dictee"><div><div class="avance" role="progressbar" aria-label="Avancement de la fiche"></div><div class="carte-etape" id="etape" tabindex="-1"></div><div class="gros" id="bas"></div></div><aside class="modele" aria-hidden="true"><p>Ta feuille</p><div class="mini"></div></aside></div>');
    var zone = ecran.querySelector('#etape'), bas = ecran.querySelector('#bas'), mini = ecran.querySelector('.mini');

    function consigne(t) { return '<p class="consigne">' + CRAYON + '<span>' + t + '</span></p>'; }
    function dire(t) { zone.querySelector('.consigne span').textContent = t; }
    function bouton(t, f, clair) { var b = document.createElement('button'); b.type = 'button'; b.className = clair ? 'lien' : 'btn'; b.textContent = t; b.onclick = f; bas.appendChild(b); return b; }
    function traits(n) { var h = ''; for (var m = 0; m < n; m++) h += '<u style="width:' + (m === n - 1 ? 55 : 96 - 7 * (m % 2)) + '%"></u>'; return h; }
    function feuille(note) {
      mini.innerHTML = i < 0 ? '' : '<b>' + e(titreDe(l)) + '</b>' + liste.slice(0, i + 1).map(function (x, m) {
        var fait = m < i || k > 0, n = Math.max(1, Math.min(3, Math.round(x.n / 3)));
        return fait ? '<div><em>' + x.titre.replace(/<[^>]*>/g, '') + '</em>' + traits(n) + (m < i || note ? '<s></s>' : '') + '</div>' : '';
      }).join('');
      if (mini.scrollHeight > 424) mini.querySelectorAll('div u:nth-of-type(n+3)').forEach(function (u) { u.remove(); });
    }
    function avancer() {
      var av = ecran.querySelector('.avance'), nb = liste.length;
      av.innerHTML = liste.map(function (y, m) { return '<i class="' + (m < i ? 'ok' : m === i ? 'ici' : '') + '"></i>'; }).join('');
      av.setAttribute('aria-valuemin', 0); av.setAttribute('aria-valuemax', nb); av.setAttribute('aria-valuenow', Math.max(0, i));
    }
    function voir() { var r = bas.getBoundingClientRect(); if (r.bottom > innerHeight) scrollBy({ top: r.bottom - innerHeight + 20, behavior: 'smooth' }); }

    function titre() {
      avancer(); feuille();
      zone.innerHTML = consigne('Prends une feuille. Écris le titre en haut, et garde une marge à droite pour tes notes.') + '<div class="dicte titre"><span>' + e(titreDe(l)) + '</span></div>';
      bouton('C\'est prêt', suite);
    }
    function suite() {
      i++; k = 0; bas.textContent = '';
      if (i >= liste.length) return fini();
      avancer(); feuille();
      var x = liste[i];
      zone.innerHTML = consigne('Écris l\'exemple en court, puis cherche sur ta feuille.') +
        '<div class="dicte exemple"><h3>' + (i + 1) + '. ' + x.titre + '</h3>' + x.enonce + '</div><div class="dicte correction" hidden></div>';
      bouton('J\'ai cherché, je vérifie', function () { montrer(1); });
      bas.insertAdjacentHTML('beforeend', '<a class="lien" href="' + l.url + '" target="_blank" rel="noopener">Revoir la leçon</a>');
      formules(zone); zone.focus({ preventScroll: true }); scrollTo(0, 0);
    }
    // La correction arrive étape par étape : bloqué au début, l'élève peut reprendre la suite seul
    function montrer(combien) {
      var x = liste[i], cor = zone.querySelector('.correction'); cor.hidden = false; bas.textContent = '';
      while (combien-- > 0 && k < x.etapes.length) { var d = document.createElement('div'); d.className = 'pas'; d.innerHTML = x.etapes[k++]; cor.appendChild(d); formules(d); }
      if (k < x.etapes.length) {
        dire('Compare et corrige en vert. Tu étais bloqué ? Continue seul à partir d\'ici.');
        bouton('Étape suivante', function () { montrer(1); });
        bouton('Tout voir', function () { montrer(99); }, true);
      } else {
        dire('Compare et corrige en vert.');
        zone.insertAdjacentHTML('beforeend', (x.formule ? '<div class="formule"><strong>La seule formule à garder. Encadre-la sur ta feuille :</strong>' + x.formule + '</div>' : '') +
          '<div class="note"><strong>Note à moi-même</strong><p>' + x.question + '</p><small>Réponds dans la marge, en quelques mots à toi.</small></div>');
        formules(zone);
        bouton(i < liste.length - 1 ? 'C\'est noté, exemple suivant' : 'C\'est noté, j\'ai fini', suite);
      }
      feuille(k >= x.etapes.length); voir();
    }
    function fini() {
      S.ficheFaite(l.url); if (window.MelReviser) window.MelReviser.maj();
      i = liste.length; avancer(); feuille(); ecran.querySelector('.modele').classList.add('fin');
      zone.innerHTML = '<h1>Ta fiche est faite.</h1><p>Tes exemples couvrent toute la leçon, avec tes mots à côté.</p><ul class="conseils"><li><strong>Demain</strong> : cache tes réponses et refais un exemple de tête. « Ce soir » te le rappellera.</li><li><strong>La veille du contrôle</strong> : refais ceux où tu as écrit en vert.</li></ul>';
      zone.insertAdjacentHTML('beforeend', '<div class="souvenir"><h2>Garde-la aussi en photo</h2><p>Tu la retrouveras dans « Mes fiches », même si tu la perds.</p></div>');
      boutonsPhoto(zone.querySelector('.souvenir'), l, 'Prendre ma fiche en photo', function () { location.hash = '#/' + l.url + '/photos'; });
      bas.innerHTML = '<a class="lien" href="reviser.html">Retour à Réviser</a><a class="lien" href="' + l.url + '">Revoir la leçon</a>'; scrollTo(0, 0);
    }
    titre();
  }

  /* ═════ 4. À imprimer ═════ */
  // De vrais traits (pas une image de fond) : ils sortent bien sur toutes les imprimantes
  function trame(pas, coul, ep, debout) {
    var d = ''; for (var y = pas; y < 290; y += pas) d += 'M0 ' + y + 'H200' + (debout && y < 200 ? 'M' + y + ' 0V290' : '');
    return '<svg aria-hidden="true" width="200mm" height="290mm" viewBox="0 0 200 290"><path d="' + d + '" stroke="' + coul + '" stroke-width="' + ep + '" fill="none"/></svg>';
  }
  function lignes(n, genre) { return '<div class="lignes ' + (genre || '') + '" style="--n:' + n + '">' + (genre === 'carreaux' ? trame(5, '#bccbe2', .2, 1) : trame(7.9, genre === 'jaune' ? '#cdbd72' : '#a0a0a0', .25)) + '</div>'; }
  function page(l, corps, o) {
    var d = document.createElement('div'); d.className = 'cadre-page' + (o.cor ? ' cor' : '');
    d.innerHTML = '<div class="page"><header><h1><small>' + e(nomClasse(l.niv)) + (o.cor ? ' · correction' : ' · ma fiche') + (o.verso ? ' (suite)' : '') + '</small>' + e(titreDe(l)) + '</h1>' + (o.cor || o.verso ? '' : '<p>Prénom : <i></i><br>Date : <i></i></p>') + '</header>' + corps +
      '<footer><span>' + (o.cor ? 'Compare avec ta fiche et corrige en vert.' : 'Cherche sans la leçon, corrige en vert, puis réponds dans la case jaune avec tes mots.') + '</span><span>mathenlarge.fr</span></footer></div>';
    return d;
  }
  // Un exemple à faire : l'énoncé, de la place pour chercher, et à droite la note à moi-même
  function boite(x, n) {
    // Une figure pas trop large se met à droite des lignes : l'élève garde de la place, et peut dessiner dessous
    var z = document.createElement('div'), cote = ''; z.innerHTML = x.enonce;
    var dessin = /(^|[\s(.?!])(trace|dessine|construis|place|recopie|reproduis)\b|(fais|aide-toi d'|avec) une? (figure|dessin|croquis|sch[ée]ma|petit croquis)|tableau de (signes|variations)|à main levée/i.test(z.textContent);
    var surFigure = dessin && z.querySelector('.quadrillage');      // on construit directement sur le quadrillage donné : il reste grand
    if (surFigure) surFigure.classList.add('grand');
    else z.querySelectorAll('.figure').forEach(function (f) { var v = f.querySelector('svg'), b = v && v.getAttribute('viewBox').split(' '); if (v && b[2] / b[3] < 2.3) { cote += f.outerHTML; f.remove(); } });
    return '<section class="boite" style="--k:' + x.n + '"><div class="faire"><h3>' + n + '. ' + x.titre + '</h3><div class="enonce">' + z.innerHTML + '</div><div class="place">' + (surFigure ? lignes(2) : lignes(Math.max(dessin ? 5 : 3, Math.round(x.n * .7)), dessin ? 'carreaux' : '')) + (cote ? '<div class="cote">' + cote + '</div>' : '') + '</div>' + (x.formule ? '<p class="garder">La formule à garder, de tête :</p>' + lignes(1, 'une') : '') + '</div>' +
      '<div class="note"><strong>Note à moi-même</strong><p>' + x.question + '</p>' + lignes(2, 'jaune') + '</div></section>';
  }
  function corrige(x, n) {
    return '<section class="boite"><h3>' + n + '. ' + x.titre + '</h3>' + x.etapes.map(function (t) { return '<div class="pas">' + t + '</div>'; }).join('') + (x.formule ? '<div class="garder">' + x.formule + '</div>' : '') + '</section>';
  }
  function deborde(p) { var g = p.firstChild; return g.scrollHeight > g.clientHeight + 1; }
  function echelle() {
    ecran.querySelectorAll('.cadre-page').forEach(function (c) {
      var w = Math.min(ecran.clientWidth, 794), k = w / 794; c.style.width = w + 'px'; c.style.height = 1122.5 * k + 'px'; c.firstChild.style.transform = 'scale(' + k + ')';
    });
  }
  function papier(l, liste) {
    poser('<a class="menu-lien" href="#/' + l.url + '">← ' + e(titreDe(l)) + '</a><h1>Ta fiche à imprimer</h1><p class="chapo">Imprime, range la leçon, fais les exemples. Prends la correction seulement à la fin.</p><div class="barre-imp"></div><div class="attente">Je prépare ta page…</div>');
    var z = document.createElement('div'); z.className = 'apercus'; z.style.cssText = 'position:absolute;left:-3000px;top:0;width:794px'; racine.appendChild(z);
    function poserPage(html, o) { var p = page(l, html, o); z.appendChild(p); formules(p); return p; }
    function fiche(de, a, verso) { return poserPage('<div class="exemples">' + liste.slice(de, a).map(function (x, m) { return boite(x, de + m + 1); }).join('') + '</div>', { verso: verso }); }
    function correction(de, a, verso) { return poserPage('<div class="essentiel">' + liste.slice(de, a).map(function (x, m) { return corrige(x, de + m + 1); }).join('') + '</div>', { cor: 1, verso: verso }); }
    // Tout sur une page si on a la place d'écrire ; sinon recto verso, coupé au plus équilibré
    function repartir(fait) {
      var p = fait(0, liste.length), g = p.querySelector('.essentiel');
      if (g) [1.2, 1.1, 1].some(function (k) { g.style.zoom = k; return !deborde(p); });       // correction courte : on l'écrit plus gros
      if (!deborde(p) || liste.length < 2) return;
      p.remove();
      var mieux = null;
      for (var c = 1; c < liste.length; c++) {
        var a = fait(0, c), b = fait(c, liste.length, 1), h = Math.max(haut(a), haut(b));
        a.remove(); b.remove(); if (!mieux || h < mieux.h) mieux = { h: h, c: c };
      }
      fait(0, mieux.c); fait(mieux.c, liste.length, 1);
    }
    function haut(p) { var g = p.firstChild, h; g.style.height = 'auto'; h = g.offsetHeight; g.style.height = ''; return h; }
    return (document.fonts ? Promise.all([document.fonts.ready, document.fonts.load('16px KaTeX_Main'), document.fonts.load('italic 16px KaTeX_Math'), document.fonts.load('400 16px "DM Sans"')]) : Promise.resolve()).catch(function () {}).then(function () {
      repartir(fiche); repartir(correction);
      if (location.hash.indexOf('/papier') < 0) { z.remove(); return; }
      var recto = z.querySelectorAll('.cadre-page:not(.cor)').length > 1;
      ecran.querySelector('.attente').remove(); z.style.cssText = ''; ecran.appendChild(z);
      var h = document.createElement('h2'); h.textContent = 'La correction'; z.insertBefore(h, z.querySelector('.cor'));
      echelle();
      var b = ecran.querySelector('.barre-imp');
      function dernier(c) { z.querySelectorAll('.der').forEach(function (d) { d.classList.remove('der'); }); var s = z.querySelectorAll(c === 'que-cor' ? '.cor' : '.cadre-page:not(.cor)'); s[s.length - 1].classList.add('der'); document.body.classList.remove('que-fiche', 'que-cor'); document.body.classList.add(c); }
      [['Imprimer la fiche' + (recto ? ' (recto verso)' : ''), 'que-fiche', 'btn'], ['Imprimer la correction', 'que-cor', 'lien']].forEach(function (x) {
        var t = document.createElement('button'); t.type = 'button'; t.className = x[2]; t.textContent = x[0];
        t.onclick = function () { dernier(x[1]); if (x[1] === 'que-fiche') S.ficheFaite(l.url); window.print(); };
        b.appendChild(t);
      });
      dernier('que-fiche'); document.body.dataset.pret = '1';
    });
  }
  addEventListener('resize', echelle);

  /* ═════ Adresses ═════ */
  function router() {
    var h = decodeURIComponent(location.hash.slice(1));
    if (h && h[0] !== '/') { location.reload(); return; }                    // ancien éditeur
    var p = h.split('/'), l = p[1] ? F.trouver(p[1]) : null; delete document.body.dataset.pret;
    document.title = (l ? l.chap + ' | ' : '') + 'Ma fiche de révision | Mathenlarge';
    if (p[2] === 'photos') {
      if (l) return photos(l);
      P.pour(p[1]).then(function (t) { if (t.length) photos({ url: p[1], chap: t[0].chap, niv: t[0].niv, n: t[0].chap }); else choisir(); }).catch(function () { choisir(); }); return;      // leçon renommée depuis : ses photos restent lisibles
    }
    if (!l) return choisir();
    if (!F.fichable(l.url)) return rien(l);
    if (p[2] !== 'stylo' && p[2] !== 'papier') return facon(l);
    poser('<div class="attente">J\'ouvre la leçon…</div>');
    F.lire(l.url).then(function (lu) {
      if (!lu.length) return rien(l);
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
