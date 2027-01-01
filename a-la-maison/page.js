/* À la maison : trois questions à poser par chapitre. Contenu : fiches.js.
   Adresse d'un chapitre (à donner aux parents) : a-la-maison.html#4eme/Equations. Rien n'est enregistré sur l'enfant ;
   seule la classe choisie est gardée sur l'appareil (mel-maison). */
(function () {
  'use strict';
  var A = window.A_LA_MAISON, $ = function (s, r) { return (r || document).querySelector(s); }, niv, chap;
  function maths(e) { if (window.renderMathInElement) renderMathInElement(e, { delimiters: [{ left: '\\(', right: '\\)', display: false }], throwOnError: false }); }
  function esp(t) { return t.split(/(\\\([\s\S]*?\\\))/).map(function (x, i) { return i % 2 ? x : x.replace(/ ([?!:;»%€°])/g, '\u00a0$1').replace(/« /g, '«\u00a0').replace(/(\d) (?=\d{3}|cm|m\b|km|dm|L\b|h\b|min)/g, '$1\u00a0'); }).join(''); }
  function liste(n) { return window.niveaux[n].chaps.filter(function (c) { return A[n][c]; }); }
  /* au départ : le dernier chapitre commencé d'après la progression du professeur, sinon le premier */
  function enCours(n) {
    var m = new Date().getMonth() + 1, p = m >= 9 && m <= 10 ? 1 : m >= 11 ? 2 : m <= 2 ? 3 : m <= 4 ? 4 : 5, P = (window.PROGRESSION_COLLEGE || {})[n] || [], l = P.filter(function (x) { return !x.e && x.p === p; }).reduce(function (o, x) { return o.concat(x.site || []); }, []).filter(function (c) { return A[n][c]; });
    return l[0] || liste(n)[0];
  }
  function nom(c) { return c === 'Equations' ? 'Équations' : c === 'Equations et Inequations' ? 'Équations et inéquations' : c === 'Théorème' ? 'Choisir le bon théorème' : c.replace(/^Ele/, 'Élé').replace(/donnée$/, 'données'); }
  function montrer(n, c, garder) {
    niv = n; chap = A[n][c] ? c : enCours(n); var f = A[n][chap], d = window.dataChapitres[n + ':' + chap] || {}, le = (d.lecon || []).filter(function (x) { return !/activité/i.test(x.n); })[0];
    document.querySelectorAll('.classes button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.n === n); });
    $('#chap').innerHTML = liste(n).map(function (x) { return '<option value="' + x.replace(/"/g, '&quot;') + '"' + (x === chap ? ' selected' : '') + '>' + nom(x) + '</option>'; }).join('');
    $('#fiche').innerHTML = '<h2>' + nom(chap) + '</h2><p class="idee">' + esp(f.i) + '</p><h3>Trois questions à poser</h3><ol>' + f.q.map(function (q, i) { return '<li><p>' + esp(q[0]) + '</p><button type="button" aria-expanded="false" aria-controls="r' + i + '">Voir la réponse</button><div class="rep" id="r' + i + '" hidden>' + esp(q[1]) + '</div></li>'; }).join('') + '</ol><div class="erreur"><p><b>L\'erreur classique.</b> ' + esp(f.e) + '</p></div><div class="suite">' + (le ? '<a class="btn fort" href="' + le.url + '">Ouvrir la leçon</a>' : '') + '<button type="button" class="btn" id="imp">Imprimer</button><button type="button" class="btn" id="lien">Copier le lien</button></div>';
    $('#papier').innerHTML = '<h1>' + nom(chap) + ', ' + n.replace('eme', 'e') + '</h1><p class="idee">' + esp(f.i) + '</p><h3>Trois questions à poser</h3><ol>' + f.q.map(function (q) { return '<li><p>' + esp(q[0]) + '</p></li>'; }).join('') + '</ol><div class="erreur"><p><b>L\'erreur classique.</b> ' + esp(f.e) + '</p></div><div class="verso"><h3>Les réponses (à replier)</h3>' + f.q.map(function (q, i) { return '<p><b>' + (i + 1) + '.</b> ' + esp(q[1]) + '</p>'; }).join('') + '</div><small>mathenlarge.fr/a-la-maison.html</small>';
    maths($('#fiche')); maths($('#papier'));
    if (garder) { history.replaceState(null, '', '#' + n + '/' + encodeURIComponent(chap)); try { localStorage.setItem('mel-maison', n); } catch (e) {} }
  }
  function adresse() { var m = /^#(6eme|4eme|3eme)(?:\/(.*))?$/.exec(location.hash), c = ''; if (!m) return null; try { c = decodeURIComponent(m[2] || ''); } catch (e) {} return [m[1], c]; }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.dataset.n) montrer(b.dataset.n, '', true);
    else if (b.id === 'imp') print();
    else if (b.id === 'lien') { var u = location.href.split('#')[0] + '#' + niv + '/' + encodeURIComponent(chap); (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(function () { b.textContent = 'Lien copié'; }, function () { prompt('Le lien :', u); }); setTimeout(function () { b.textContent = 'Copier le lien'; }, 2500); }
    else if (b.hasAttribute('aria-controls')) { var r = document.getElementById(b.getAttribute('aria-controls')); r.hidden = !r.hidden; b.setAttribute('aria-expanded', !r.hidden); b.textContent = r.hidden ? 'Voir la réponse' : 'Cacher la réponse'; }
  });
  $('.choisir').onsubmit = function (e) { e.preventDefault(); };
  $('#chap').onchange = function () { montrer(niv, this.value, true); };
  addEventListener('hashchange', function () { var a = adresse(); if (a) montrer(a[0], a[1]); });
  var a = adresse(), g = null; try { g = localStorage.getItem('mel-maison'); } catch (e) {} montrer(a ? a[0] : A[g] ? g : '6eme', a ? a[1] : '');
})();
