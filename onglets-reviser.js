/* ═══════════════════════════════════════════════════════════════
   onglets-reviser.js — Mathenlarge
   La barre commune de l'espace « Réviser » (accueil : reviser.html).
   La page pose <nav data-onglets="fiches"></nav> avec une des clés de ONGLETS ;
   le script la remplit. MelReviser.maj() recompte après un changement.
   ═══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var nav = document.querySelector('nav[data-onglets]');
  if (!nav) return;

  var ONGLETS = [
    { cle: 'accueil', href: 'reviser.html', nom: 'Mon bureau' },
    { cle: 'fiches', href: 'editeur-fiches.html', nom: 'Ma fiche' },
    { cle: 'cartes', href: 'cartes-memoire.html', nom: 'Mes cartes' },     // cartes mémoire : retirer cette ligne suffit
    { cle: 'questions', href: 'retravailler.html', nom: 'À refaire' },
    { cle: 'pret', href: 'suis-je-pret.html', nom: 'Suis-je prêt ?' },
    { cle: 'carte', href: 'carte-notions.html', nom: 'Je bloque' }
  ];

  var st = document.createElement('style');
  st.textContent =
    '.onglets-reviser{display:flex;gap:.25rem;background:#fffdf8;border:1px solid #e2d3ba;border-radius:14px;padding:.3rem;margin-bottom:1.3rem;box-shadow:0 2px 0 #e2d3ba,0 8px 20px rgba(90,60,20,.09);font-family:"DM Sans",system-ui,sans-serif}' +
    '.onglets-reviser a{flex:1 1 auto;display:flex;align-items:center;justify-content:center;gap:.45rem;min-height:44px;padding:.3rem .6rem;border-radius:10px;color:#4b3620;font-weight:600;font-size:.98rem;text-decoration:none;text-align:center;line-height:1.15}' +
    '.onglets-reviser a:hover{background:#f6ead6}' +
    '.onglets-reviser a:focus-visible{outline:3px solid #1f5f8b;outline-offset:2px}' +
    '.onglets-reviser a[aria-current]{background:#4b3620;color:#fff}' +
    '.onglets-reviser b{font-size:.8rem;min-width:1.7em;padding:.1rem .4rem;border-radius:999px;background:#efe0c6;color:#4b3620}' +
    '.onglets-reviser b.presse{background:#ffd34d;color:#4a2c00}' +
    '@media(max-width:700px){.onglets-reviser{display:grid;grid-template-columns:repeat(3,1fr)}.onglets-reviser a{font-size:.92rem;padding:.3rem .25rem;gap:.3rem}}' +
    '@media print{.onglets-reviser{display:none}}';
  document.head.appendChild(st);

  function lire(cle) { try { return JSON.parse(localStorage.getItem(cle)) || {}; } catch (e) { return {}; } }
  function nbFiches() { var f = lire('mel-fiches').fiches; return (Array.isArray(f) ? f.length : 0) + Object.keys(lire('mel-fiches-papier')).length; }
  function nbQuestions() {      // à refaire aujourd'hui (même règle que le compteur du menu)
    var d = lire('mel-retravailler'), n = 0;
    Object.keys(d).forEach(function (p) { var q = (d[p] && d[p].q) || {}; Object.keys(q).forEach(function (k) { if (!q[k].du || Date.now() >= q[k].du) n++; }); });
    return n;
  }
  function maj() {
    var f = nbFiches(), q = nbQuestions();
    var n = { fiches: [f, f + ' fiche' + (f > 1 ? 's' : '') + ' faite' + (f > 1 ? 's' : '')], questions: [q, q + ' question' + (q > 1 ? 's' : '') + ' à refaire aujourd\'hui'] };
    nav.textContent = '';
    ONGLETS.forEach(function (o) {
      var a = document.createElement('a'); a.href = o.href; a.textContent = o.nom;
      if (nav.dataset.onglets === o.cle) a.setAttribute('aria-current', 'page');
      if (n[o.cle] && n[o.cle][0]) { var b = document.createElement('b'); b.textContent = n[o.cle][0]; b.title = n[o.cle][1]; if (o.cle === 'questions') b.className = 'presse'; a.appendChild(b); }
      nav.appendChild(a);
    });
  }
  nav.classList.add('onglets-reviser');
  nav.setAttribute('aria-label', 'Réviser');
  maj();
  window.MelReviser = { maj: maj };
})();
