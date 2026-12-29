/* ═══════════════════════════════════════════════════════════════
   onglets-reviser.js — Mathenlarge
   Les quatre onglets de l'espace « Réviser » :
     Mes fiches (editeur-fiches.html) | À retravailler (retravailler.html)
     | Suis-je prêt ? (suis-je-pret.html) | Je bloque (carte-notions.html)
   La page pose <nav data-onglets="fiches"></nav> ou "questions", "pret", "carte" ;
   le script la remplit. MelReviser.maj() recompte après un changement.
   ═══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var nav = document.querySelector('nav[data-onglets]');
  if (!nav) return;

  var st = document.createElement('style');
  st.textContent =
    '.onglets-reviser{display:flex;gap:.3rem;background:rgba(255,255,255,.65);border:1px solid #ddd6fe;border-radius:14px;padding:.3rem;margin-bottom:1.1rem}' +
    '.onglets-reviser a{flex:1;display:flex;align-items:center;justify-content:center;gap:.5rem;min-height:44px;padding:.3rem .6rem;border-radius:10px;color:#5b21b6;font-weight:700;text-decoration:none;text-align:center;line-height:1.2}' +
    '.onglets-reviser a:hover{background:#fff}' +
    '.onglets-reviser a[aria-current]{background:#5b3fa0;color:#fff}' +
    '.onglets-reviser b{font-size:.78rem;min-width:1.6em;padding:.12rem .45rem;border-radius:999px;background:#ede9fe;color:#46308a}' +
    '@media(max-width:640px){.onglets-reviser{display:grid;grid-template-columns:1fr 1fr}}' +
    '.onglets-reviser b.presse{background:#fde68a;color:#7c2d12}';
  document.head.appendChild(st);

  function lire(cle) { try { return JSON.parse(localStorage.getItem(cle)) || {}; } catch (e) { return {}; } }
  function nbFiches() { var f = lire('mel-fiches').fiches; return Array.isArray(f) ? f.length : 0; }
  function nbQuestions() {      // à refaire aujourd'hui (même règle que le compteur du menu)
    var d = lire('mel-retravailler'), n = 0;
    Object.keys(d).forEach(function (p) { var q = (d[p] && d[p].q) || {}; Object.keys(q).forEach(function (k) { if (!q[k].du || Date.now() >= q[k].du) n++; }); });
    return n;
  }
  function onglet(cle, href, nom, n, titre) {
    var a = document.createElement('a'); a.href = href; a.textContent = nom;
    if (nav.dataset.onglets === cle) a.setAttribute('aria-current', 'page');
    if (n) { var b = document.createElement('b'); b.textContent = n; b.title = titre; if (cle === 'questions') b.className = 'presse'; a.appendChild(b); }
    return a;
  }
  function maj() {
    nav.textContent = '';
    var f = nbFiches(), q = nbQuestions();
    nav.appendChild(onglet('fiches', 'editeur-fiches.html', 'Mes fiches', f, f + ' fiche' + (f > 1 ? 's' : '') + ' créée' + (f > 1 ? 's' : '')));
    nav.appendChild(onglet('questions', 'retravailler.html', 'À retravailler', q, q + ' question' + (q > 1 ? 's' : '') + ' à refaire aujourd\'hui'));
    nav.appendChild(onglet('pret', 'suis-je-pret.html', 'Suis-je prêt ?'));
    nav.appendChild(onglet('carte', 'carte-notions.html', 'Je bloque'));
  }
  nav.classList.add('onglets-reviser');
  nav.setAttribute('aria-label', 'Réviser');
  maj();
  window.MelReviser = { maj: maj };
})();
