/* ═══════════════════════════════════════════════════════════════
   onglets-reviser.js — Mathenlarge
   La barre commune de l'espace « Réviser » (accueil : reviser.html).
   La page pose <nav data-onglets="fiches"></nav> avec une des clés de ONGLETS ;
   le script la remplit. Les outils vont par deux (« avec »), comme sur l'accueil :
   une couleur par paire, et sur téléphone on ne montre que la paire où l'on est. MelReviser.maj() recompte après un changement.
   ═══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var nav = document.querySelector('nav[data-onglets]');
  if (!nav) return;

  var ONGLETS = [
    { cle: 'accueil', href: 'reviser.html', nom: 'Réviser' },
    { cle: 'plan', href: 'reviser.html#controle', nom: 'Mon plan', avec: 'fiches' },
    { cle: 'fiches', href: 'editeur-fiches.html', nom: 'Ma fiche', avec: 'plan' },
    { cle: 'cartes', href: 'cartes-memoire.html', nom: 'Mes cartes', avec: 'questions' },     // cartes mémoire : retirer cette ligne suffit
    { cle: 'questions', href: 'retravailler.html', nom: 'À refaire', avec: 'cartes' },
    { cle: 'pret', href: 'suis-je-pret.html', nom: 'Suis-je prêt ?' },
    { cle: 'carte', href: 'carte-notions.html', nom: 'Je bloque', avec: 'pret' }
  ];

  var st = document.createElement('style');
  /* des intercalaires cartonnés (rendus 3D, reviser/onglet-*.webp) glissés derrière une réglette de kraft */
  var COULEUR = { accueil: 'kraft', plan: 'bleu', fiches: 'bleu', cartes: 'vert', questions: 'vert', pret: 'ocre', carte: 'ocre' };
  var base = (document.currentScript && document.currentScript.src || 'onglets-reviser.js').replace(/onglets-reviser\.js.*$/, 'reviser/');
  st.textContent =
    '.onglets-reviser{position:relative;display:flex;gap:2px;padding:8px 10px 9px;font-family:"DM Sans",system-ui,sans-serif;isolation:isolate}' +
    '.onglets-reviser::after{content:"";position:absolute;z-index:2;left:-24px;right:-24px;bottom:-24px;height:62px;box-sizing:border-box;border-image:url(' + base + 'bande.webp) 82 fill stretch;border-image-width:26px;pointer-events:none}' +
    '.onglets-reviser a{position:relative;z-index:0;flex:1 1 auto;display:flex;align-items:center;justify-content:center;gap:.4rem;min-height:48px;padding:.35rem .7rem .3rem;color:#2f1f0c;font-weight:700;font-size:1rem;text-decoration:none;text-align:center;line-height:1.12;transition:transform .15s}' +
    '.onglets-reviser a::before{content:"";position:absolute;z-index:-1;inset:-9.5px -9.5px -14px;border-image:var(--o) 60 60 30 60 fill stretch;border-image-width:30px 30px 15px;pointer-events:none}' +
    '.onglets-reviser a:hover{transform:translateY(-4px)}' +
    '.onglets-reviser a:focus-visible{outline:3px solid #0f5597;outline-offset:-3px;border-radius:12px}' +
    '.onglets-reviser a[aria-current]{transform:translateY(-6px)}' +
    '.onglets-reviser b{font-size:.82rem;min-width:1.75em;padding:.12rem .4rem;border-radius:999px;background:rgba(255,253,246,.85);color:#3a2812}' +
    '.onglets-reviser b.presse{background:#a8321c;color:#fff}' +
    '.onglets-reviser .paire{margin-left:14px}' +
    '@media(max-width:700px){.onglets-reviser .ailleurs{display:none}.onglets-reviser .paire{margin-left:0}.onglets-reviser{display:grid;grid-template-columns:repeat(3,1fr);gap:7px 2px;padding:6px 6px 9px}.onglets-reviser a{font-size:.94rem;padding:.3rem .2rem;gap:.3rem}}' +
    '@media(prefers-reduced-motion:reduce){.onglets-reviser a{transition:none}}' +
    '@media print{.onglets-reviser{display:none!important}}';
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
      var ici = nav.dataset.onglets === o.cle; if (ici) a.setAttribute('aria-current', 'page');
      if (/^(plan|cartes|pret)$/.test(o.cle)) a.classList.add('paire');
      if (o.cle !== 'accueil' && !ici && o.avec !== nav.dataset.onglets) a.classList.add('ailleurs');
      a.style.setProperty('--o', 'url(' + base + 'onglet-' + (ici ? 'ivoire' : COULEUR[o.cle]) + '.webp)');
      if (n[o.cle] && n[o.cle][0]) { var b = document.createElement('b'); b.textContent = n[o.cle][0]; b.title = n[o.cle][1]; if (o.cle === 'questions') b.className = 'presse'; a.appendChild(b); }
      nav.appendChild(a);
    });
  }
  nav.classList.add('onglets-reviser');
  nav.setAttribute('aria-label', 'Réviser');
  maj();
  window.MelReviser = { maj: maj };
})();
