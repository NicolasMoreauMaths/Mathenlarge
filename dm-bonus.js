/* ══════════════════════════════════════════════════════════════════
   LES BONUS FACULTATIFS, côté professeur (GeoGebra, 4e et 3e).
   L'élève les envoie avec son code (geogebra-college/bonus.js). Le site a
   déjà vérifié chaque mission : il n'y a rien à corriger, seulement à noter.
   La liste des bonus est dans dm-liste.js (MEL_BONUS). Ce fichier sert à
   l'espace professeur et à la page « Devoirs maison ».
   ══════════════════════════════════════════════════════════════════ */
window.MelBonus = (function () {
  'use strict';
  var LISTE = window.MEL_BONUS || [];
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  /* Un bonus par activité. Ce texte vient de l'ordinateur de l'élève : on ne garde que des nombres et une date vérifiés */
  function lire(b, e) {
    var f = (e.dm || {})[b.id], R = e.dmRetour || {}, o = null; try { o = f && JSON.parse(f.j); } catch (x) {}
    if (!o || typeof o !== 'object') return [];
    return b.parties.map(function (p, i) {
      var k = i + 1, L = o.p && Array.isArray(o.p[k]) ? o.p[k] : [], vus = {}; L.forEach(function (x) { if (x >= 0 && x < p[1] && x === Math.round(x)) vus[x] = 1; });
      var n = Object.keys(vus).length, c = o.c && typeof o.c === 'object' ? o.c[k] || (o.c.t ? o.c : null) : null, t = c && Date.parse(c.t), id = b.id + '_' + k; if (!n) return null;
      var rendu = t && n === p[1] ? new Date(t) : null;
      return { dm: b.id, b: { id: id, nom: b.nom + ' n° ' + k, niveau: b.niveau }, id: id, k: k, titre: p[0], n: n, max: p[1], rendu: rendu, note: !!(rendu && R[id]) };
    }).filter(Boolean);
  }
  function tous(e) { return LISTE.reduce(function (T, b) { return T.concat(lire(b, e)); }, []); }
  /* Ce que le professeur écrit quand il a noté un bonus (ou l'inverse) : id = celui du bonus, puis le numéro de l'activité */
  function champs(FB, id, oui) { var m = {}; m['dmRetour.' + id] = oui ? { j: '{"note":1}', le: FB.horodatage() } : FB.effacerChamp(); return m; }

  function recus(eleves, b) {
    var L = []; eleves.forEach(function (e) { lire(b, e).forEach(function (x) { if (x.rendu) L.push({ e: e, x: x }); }); });
    return L.sort(function (a, c) { return String(a.e.cl).localeCompare(c.e.cl, 'fr', { numeric: true }) || String(a.e.n || a.e.code).localeCompare(c.e.n || c.e.code, 'fr') || String(a.e.code).localeCompare(c.e.code) || a.x.k - c.x.k; });
  }
  function aNoter(eleves, b) { return recus(eleves, b).filter(function (l) { return !l.x.note; }).length; }

  /* Un bonus dans la page « Devoirs maison » : eleves = [{ code, n, p, cl, dm, dmRetour }] */
  function carte(eleves, b) {
    var L = recus(eleves, b), A = L.filter(function (l) { return !l.x.note; }), N = L.filter(function (l) { return l.x.note; });
    var li = function (l) { var nom = l.e.n ? '<b>' + esc(l.e.n) + '</b> ' + esc(l.e.p) : '<b>' + esc(l.e.code) + '</b>';
      return '<li><span>' + nom + ' <small class="muet">' + esc(l.e.cl) + ' · activité ' + l.x.k + ', ' + esc(l.x.titre) + ', envoyée le ' + l.x.rendu.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' }).replace(/^1 /, '1er ') + '</small></span><button class="btn" data-bonus-note="' + (l.x.note ? 0 : 1) + '" data-code="' + esc(l.e.code) + '" data-bonus-id="' + esc(l.x.id) + '">' + (l.x.note ? 'Annuler' : 'C\'est noté') + '</button></li>'; };
    return '<section class="carte carte-bonus" id="carteBonus"><h2>' + esc(b.nom) + ' de ' + esc(b.niveau) + ' <small class="muet">devoir facultatif</small></h2>' +
      (A.length ? '<p class="petit">' + (A.length > 1 ? A.length + ' activités réussies' : 'Une activité réussie') + '. Chaque mission a été vérifiée avant l\'envoi : rien à corriger, c\'est <b style="color:var(--lvl-blue)">un bleu par activité</b>.</p><ul>' + A.map(li).join('') + '</ul>'
        : N.length ? '<p class="petit">Tous les bonus reçus sont notés.</p>' : '<p><b>Aucun bonus reçu pour l\'instant.</b></p><p class="petit">Dès qu\'un élève réussit une activité et l\'envoie avec son code, son nom s\'affiche ici. Il n\'y aura rien à corriger : c\'est un bleu par activité.</p>') +
      (N.length ? '<details><summary>Déjà notés (' + N.length + ')</summary><ul>' + N.map(li).join('') + '</ul></details>' : '') + '</section>' +
      '<section class="carte"><h2>Les activités</h2><p class="petit">Vos élèves les trouvent sur le site, en ' + esc(b.niveau) + ' : Programmation, puis Exerciseurs.</p><ol class="bonus-act">' + b.parties.map(function (p, i) { return '<li><a href="' + esc(b.pages[i]) + '" target="_blank" rel="noopener">' + esc(p[0]) + '</a> <small class="muet">' + p[1] + ' missions</small></li>'; }).join('') + '</ol></section>';
  }
  /* La page d'un bonus. surListe(élèves) sert au menu, qui compte les bonus à noter */
  function page(FB, zone, b, surListe) {
    var arret = null, emu = /[?&]emulateur=1\b/.test(location.search) ? '&emulateur=1' : '';
    var dire = function (titre, texte) { zone.innerHTML = '<div class="vide carte"><h2>' + titre + '</h2>' + texte + '</div>'; };
    var panne = function () { dire('Internet ne répond pas', '<p>Vérifiez votre connexion, puis rechargez la page.</p>'); };
    if (!FB) return panne();
    FB.surEtatProf(function (u, prof) {
      if (arret) { arret(); arret = null; }
      if (!u || !prof) return dire('Connectez-vous pour voir les bonus', '<p>Ils arrivent dans Mon espace, avec le code de chaque élève.</p><p><a class="btn fort" href="espace-prof.html?page=' + encodeURIComponent('dm-prof.html?dm=' + b.id + emu) + emu + '">Se connecter à Mon espace</a></p>');
      arret = FB.ecouterDevoirs(function (L) {
        var E = L.map(function (x) { return { code: x.code, n: x.n, p: x.p, cl: x.classe || '?', dm: x.dm || {}, dmRetour: x.dmRetour || {} }; }), ouvert = zone.querySelector('details[open]');
        zone.innerHTML = carte(E, b); if (ouvert && zone.querySelector('details')) zone.querySelector('details').open = true; surListe(E);
      }, panne);
    }).catch(panne);
    zone.addEventListener('click', function (e) {
      var k = e.target.closest('[data-bonus-note]'); if (!k) return; k.disabled = true;
      FB.majEleve(k.dataset.code, champs(FB, k.dataset.bonusId, k.dataset.bonusNote === '1')).catch(function () { k.disabled = false; k.textContent = 'Pas enregistré, réessayez'; });
    });
  }
  return { liste: LISTE, tous: tous, aNoter: aNoter, page: page };
})();
