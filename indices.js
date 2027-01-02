/* ═══════════════════════════════════════════════════════════════
   indices.js — Mathenlarge
   Indices progressifs des fiches d'exercices.

   Les indices d'un exercice s'affichent sous forme d'une rangée compacte
   de pastilles (une par question : Q1, Q2, Q3 ★…). Un toucher sur une
   pastille ouvre l'indice de cette question, sous la rangée.
   Chaque indice peut avoir deux paliers :
     1. « Piste »         : où regarder, quelle propriété utiliser
                            (souvent une question, sans calcul) ;
     2. « Coup de pouce » : la première étape, appliquée aux données
                            de l'exercice — jamais la réponse finale.
   Le palier 2 ne s'affiche qu'à la demande (« Encore un coup de pouce »).

   Écrire un indice (dans la page) :
     <div class="hints-section">
       <p class="hints-title">💡 Indices</p>
       <div class="hints-list">
         <div class="hint-item">
           <button class="hint-btn" data-hint="h3-1">💡 Indice — Question 1</button>
           <div class="hint-text" id="h3-1">
             <span class="ind">Piste…</span>
             <span class="ind">Coup de pouce…</span>
           </div>
         </div>
         …
       </div>
     </div>
   Un indice sans <span class="ind"> s'affiche en un seul palier.
   Les anciennes présentations (« Indice (1/2) », « Indice (2/2) »…) sont
   reconnues : leurs indices successifs deviennent des paliers.

   Lien « Indice » dans l'énoncé (facultatif) :
     <a href="#" class="mi-goto" data-goto-hint="h3-1">Indice</a>
   À placer à la fin d'une question : un clic (ou Entrée / Espace) fait
   défiler la page jusqu'à la rangée de pastilles de l'exercice et ouvre
   l'indice h3-1, comme un toucher sur sa pastille. L'attribut
   data-goto-hint porte l'id du .hint-text visé ; si cet indice n'existe
   pas, le lien est masqué. Style discret (.mi-goto), surchargeable.
   Le lien ne s'affiche que s'il est utile : quand la question est à plus
   de 0,8 hauteur d'écran de la rangée de pastilles (exercice long).
   Sinon il reçoit la classe .mi-goto--off (masqué). Recalculé au
   chargement, au redimensionnement et quand la hauteur de la page change.

   À placer avant </body> :
   <script src="indices.js" defer></script>
   ═══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__melIndices || /[?&]lecture=1/.test(location.search)) return;   // lecture=1 : la fiche est lue par « Créer un test »
  window.__melIndices = true;

  var CSS = [
    '.mi{margin-top:1.1rem;font-size:.95rem;}',
    '.mi-bar{display:flex;flex-wrap:wrap;align-items:center;gap:.45rem .5rem;padding:.6rem .75rem;border:1.5px dashed #c4b5fd;border-radius:14px;background:#faf8ff;}',
    '.mi-t{font-weight:700;color:#6d28d9;font-size:.9rem;margin-right:.2rem;display:inline-flex;align-items:center;gap:.35rem;}',
    '.mi-chips{display:flex;flex-wrap:wrap;gap:.4rem;}',
    '.mi-chip{font:inherit;font-size:.88rem;font-weight:700;line-height:1.15;color:#6d28d9;background:#fff;border:2px solid #c4b5fd;border-radius:999px;min-height:2.3rem;min-width:2.9rem;padding:.3rem .8rem;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:.35rem;transition:background .15s,border-color .15s,color .15s,box-shadow .15s;-webkit-tap-highlight-color:transparent;text-align:center;}',
    '.mi-chip:hover{border-color:#8b5cf6;background:#f5f3ff;}',
    '.mi-chip:focus-visible{outline:3px solid #a78bfa;outline-offset:2px;}',
    '.mi-chip.vu{background:#f3efff;}',
    '.mi-chip[aria-expanded="true"]{background:#7c3aed;border-color:#7c3aed;color:#fff;box-shadow:0 3px 10px rgba(124,58,237,.28);}',
    '.mi-pips{display:inline-flex;gap:2px;}',
    '.mi-pips i{width:6px;height:6px;border-radius:50%;border:1.5px solid currentColor;opacity:.75;}',
    '.mi-pips i.on{background:currentColor;opacity:1;}',
    '.mi-panel{margin-top:.55rem;background:#fff;border:1.5px solid #ddd6fe;border-left:5px solid #7c3aed;border-radius:12px;padding:.75rem .9rem .8rem;box-shadow:0 4px 14px rgba(76,29,149,.08);animation:mi-in .22s ease;}',
    '.mi-panel[hidden]{display:none!important;}',
    '@keyframes mi-in{from{opacity:0;transform:translateY(-4px);}to{opacity:1;transform:none;}}',
    '.mi-head{display:flex;align-items:center;gap:.5rem;margin-bottom:.45rem;}',
    '.mi-h{flex:1;font-weight:800;color:#4c1d95;font-size:.92rem;}',
    '.mi-x{font:inherit;border:0;background:#f3f0ff;color:#6d28d9;width:2rem;height:2rem;border-radius:50%;cursor:pointer;font-size:1rem;line-height:1;flex-shrink:0;}',
    '.mi-x:hover{background:#ede9fe;}',
    '.mi .hint-text{display:block!important;max-height:none!important;opacity:1!important;overflow:visible!important;padding:0!important;margin:0!important;background:none!important;border:0!important;border-radius:0!important;box-shadow:none!important;font-size:inherit!important;color:inherit;animation:none!important;transition:none!important;}',
    '.mi .hint-text[hidden],.mi-lv[hidden]{display:none!important;}',
    '.mi-lv{display:block;padding:.15rem 0 .1rem;line-height:1.55;color:#1f2937;}',
    '.mi .mi-lv+.mi-lv,.mi .mi-ent>.mi-lv~.mi-lv{margin-top:.55rem!important;padding-top:.6rem!important;border-top:1px dashed #ddd6fe!important;animation:mi-in .22s ease!important;}',
    '.mi-tag{display:inline-block;font-size:.72rem;font-weight:800;letter-spacing:.05em;text-transform:uppercase;color:#7c3aed;background:#f3efff;border-radius:6px;padding:.12rem .45rem;margin:0 .45rem .15rem 0;vertical-align:.08em;}',
    '.mi-lv.c2 .mi-tag{color:#b45309;background:#fff4e0;}',
    '.mi-more{font:inherit;font-size:.88rem;font-weight:700;margin-top:.65rem;display:inline-flex;align-items:center;gap:.35rem;color:#b45309;background:#fff8ec;border:2px solid #fcd9a4;border-radius:999px;min-height:2.3rem;padding:.3rem .95rem;cursor:pointer;}',
    '.mi-more:hover{background:#ffefd6;border-color:#f6b962;}',
    '.mi-more[hidden]{display:none!important;}',
    '.mi-note{margin-top:.55rem;font-size:.8rem;color:#6b7280;}',
    '.mi-note[hidden]{display:none!important;}',
    '.mi-src{display:none!important;}',
    '.mi-fr{display:inline-flex;flex-direction:column;align-items:center;vertical-align:middle;font-size:.88em;line-height:1.05;margin:0 .12em;}',
    '.mi-fr>span{display:block;padding:0 .18em;}',
    '.mi-fr>span:first-child{border-bottom:1.5px solid currentColor;}',
    '@media(max-width:600px){.mi-bar{padding:.55rem .6rem;}.mi-t{width:100%;}.mi-chip{min-height:2.55rem;min-width:3.1rem;font-size:.92rem;}.mi-panel{padding:.7rem .75rem;}.mi-more{width:100%;justify-content:center;min-height:2.6rem;}}',
    '@media print{.mi{display:none!important;}}',
    'html.mel-print .mi{display:none!important;}',
    '.mi-goto{display:inline;margin-left:.4em;font-size:.8em;font-weight:600;color:var(--mi-goto-c,inherit);opacity:.92;text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:.18em;white-space:nowrap;cursor:pointer;-webkit-tap-highlight-color:transparent;}',
    '.mi-goto:hover{opacity:1;}',
    '.mi-goto:focus-visible{opacity:1;outline:2px solid currentColor;outline-offset:2px;border-radius:3px;}',
    '.mi-goto[hidden],.mi-goto--off{display:none!important;}',
    '@media print{.mi-goto{display:none!important;}}',
    'html.mel-print .mi-goto{display:none!important;}'
  ].join('\n');

  function injecterStyle() {
    if (document.getElementById('mi-style')) return;
    var st = document.createElement('style');
    st.id = 'mi-style';
    st.textContent = CSS;
    document.head.appendChild(st);
  }

  /* ---------- Libellés ---------- */
  function nettoyer(t) {
    return (t || '')
      .replace(/\s+/g, ' ')
      .replace(/^[\s✓✔]+/, '')
      .replace(/^\s*💡\s*/, '')
      .replace(/^(indices?|aide)\b\s*/i, '')
      .replace(/^[\s—–\-:·•]+/, '')
      .replace(/[\s▾▸►]+$/, '')
      .trim();
  }
  // « (1/2) », « 1/2 », « 2 », « » : libellé sans cible → palier d'un même indice
  function estGenerique(t) {
    return !t || /^(\(\s*\d+\s*\/\s*\d+\s*\)|\d+\s*\/\s*\d+|\d+)$/.test(t);
  }
  function libelles(t) {
    var m = /^question\s*(\d+)\s*(.*)$/i.exec(t);
    if (m) {
      var reste = m[2].trim();
      var etoile = /★/.test(reste);
      reste = reste.replace(/★/g, '').replace(/^[\s:—–\-]+/, '').trim();
      return {
        court: 'Q' + m[1] + (reste ? ' ' + reste : '') + (etoile ? ' ★' : ''),
        long: 'Question ' + m[1] + (reste ? ' ' + reste : '') + (etoile ? ' ★' : '')
      };
    }
    // « a) », « b) et c) », « a) à d) » : sous-questions
    var n = /^(\d+)\)\s*$/.exec(t);
    if (n) return { court: 'Q' + n[1], long: 'Question ' + n[1] };
    if (/^([a-z]|\d+)\)/.test(t)) {
      return { court: t, long: (/\b(et|à)\b|,/.test(t) ? 'Questions ' : 'Question ') + t };
    }
    var long = t.charAt(0).toUpperCase() + t.slice(1);
    return { court: t, long: long };
  }

  /* ---------- Lecture d'une section d'indices ---------- */
  function boutonDe(ht) {
    var it = ht.closest('.hint-item,.hint-row');
    var b = it ? it.querySelector('.hint-btn') : null;
    if (!b && ht.id) b = document.querySelector('[data-hint="' + ht.id + '"]');
    return b;
  }
  // Texte du bouton, sans la double écriture des formules (KaTeX/MathJax)
  // ni les délimiteurs \( \) d'une formule pas encore composée.
  function texteBouton(b) {
    if (!b) return '';
    var c = b.cloneNode(true);
    Array.prototype.forEach.call(c.querySelectorAll('.katex-mathml,mjx-assistive-mml,.MJX_Assistive_MathML,script'), function (x) { x.remove(); });
    return c.textContent.replace(/\\[()\[\]]/g, '').replace(/\\(text|mathrm|mathbf)\{([^}]*)\}/g, '$2');
  }
  var RE_PROG = /^\(?\s*(\d+)\s*\/\s*(\d+)\s*\)?\s*(?:[—–\-:·]\s*(.*))?$/;
  function lire(section) {
    var textes = Array.prototype.filter.call(section.querySelectorAll('.hint-text'), function (ht) {
      return !ht.closest('.mi');
    });
    var bruts = textes.map(function (ht) {
      var t = nettoyer(texteBouton(boutonDe(ht)));
      return { el: ht, t: t, p: RE_PROG.exec(t) };
    });
    if (!bruts.length) return [];
    // Tous les libellés sont génériques (« Indice (1/2) », « Indice (2/2) »…) :
    // ce sont les paliers successifs d'un seul indice.
    if (bruts.every(function (x) { return estGenerique(x.t); })) {
      return [{ lib: null, sources: bruts.map(function (x) { return x.el; }) }];
    }
    var entrees = [], cur = null;
    bruts.forEach(function (x) {
      if (x.p && +x.p[1] > 1 && cur && cur.prog) { cur.sources.push(x.el); return; }
      cur = { lib: x.p ? null : (estGenerique(x.t) ? null : libelles(x.t)), sources: [x.el], prog: !!x.p };
      entrees.push(cur);
    });
    return entrees;
  }

  /* ---------- Construction ---------- */
  var nSection = 0;
  var cibles = {};   // id d'un .hint-text → moyen d'ouvrir son indice
  function construire(section) {
    var entrees = lire(section);
    if (!entrees.length) return;
    nSection++;
    var base = 'mi' + nSection;

    var mi = document.createElement('div');
    mi.className = 'mi';
    mi.id = base;

    var bar = document.createElement('div');
    bar.className = 'mi-bar';
    var titre = document.createElement('span');
    titre.className = 'mi-t';
    titre.innerHTML = '<span aria-hidden="true">💡</span> ' +
      (entrees.length > 1 ? 'Un indice pour quelle question ?' : 'Besoin d\'un coup de pouce ?');
    bar.appendChild(titre);
    var chips = document.createElement('div');
    chips.className = 'mi-chips';
    bar.appendChild(chips);
    mi.appendChild(bar);

    var panel = document.createElement('div');
    panel.className = 'mi-panel';
    panel.id = base + '-p';
    panel.hidden = true;
    panel.setAttribute('role', 'region');
    panel.innerHTML = '<div class="mi-head"><span class="mi-h"></span>' +
      '<button type="button" class="mi-x" id="' + base + '-x" aria-label="Fermer l\'indice">✕</button></div>' +
      '<div class="mi-body" aria-live="polite"></div>' +
      '<button type="button" class="mi-more" id="' + base + '-plus"><span aria-hidden="true">👣</span> Encore un coup de pouce</button>' +
      '<p class="mi-note" hidden>C\'est le dernier indice : essaie maintenant, tu peux y arriver !</p>';
    mi.appendChild(panel);
    var head = panel.querySelector('.mi-h');
    var body = panel.querySelector('.mi-body');
    var plus = panel.querySelector('.mi-more');
    var note = panel.querySelector('.mi-note');

    var actif = -1;

    entrees.forEach(function (e, i) {
      // Paliers : <span class="ind"> à l'intérieur d'un indice, ou indices successifs.
      var paliers = [];
      e.sources.forEach(function (ht) {
        var inds = Array.prototype.filter.call(ht.children, function (c) { return c.classList.contains('ind'); });
        if (inds.length) inds.forEach(function (c) { paliers.push(c); });
        else paliers.push(ht);
      });
      e.paliers = paliers;
      e.vus = 0;

      // Conteneur de l'indice dans le panneau : on y DÉPLACE les éléments
      // d'origine (les formules déjà composées restent intactes).
      var box = document.createElement('div');
      box.className = 'mi-ent';
      box.hidden = true;
      e.sources.forEach(function (ht) { ht.hidden = false; box.appendChild(ht); });
      paliers.forEach(function (p, k) {
        p.classList.add('mi-lv');
        if (k > 0) p.classList.add('c2');
        p.hidden = true;
        if (paliers.length > 1 && !p.querySelector(':scope > .mi-tag')) {
          var tag = document.createElement('span');
          tag.className = 'mi-tag';
          tag.textContent = k === 0 ? 'Piste' : (k === 1 ? 'Coup de pouce' : 'Coup de pouce ' + k);
          p.insertBefore(tag, p.firstChild);
        }
      });
      body.appendChild(box);
      e.box = box;

      var c = document.createElement('button');
      c.type = 'button';
      c.className = 'mi-chip';
      c.id = base + '-' + (i + 1);
      c.setAttribute('aria-expanded', 'false');
      c.setAttribute('aria-controls', panel.id);
      var court, long;
      if (entrees.length === 1 && !e.lib) { court = 'Voir l\'indice'; long = 'Indice'; }
      else if (e.lib) { court = e.lib.court; long = 'Indice · ' + e.lib.long; }
      else { court = 'Indice ' + (i + 1); long = 'Indice ' + (i + 1); }
      if (entrees.length === 1 && e.lib) { court = 'Indice · ' + e.lib.court; }
      c.innerHTML = '<span class="mi-cl"></span>';
      c.firstChild.textContent = court;
      c.setAttribute('aria-label', long.replace(/^Indice · /, 'Indice pour la ').replace(/^Indice pour la Q/, 'Indice pour la q'));
      if (paliers.length > 1) {
        var pips = document.createElement('span');
        pips.className = 'mi-pips';
        pips.setAttribute('aria-hidden', 'true');
        for (var k = 0; k < paliers.length; k++) pips.appendChild(document.createElement('i'));
        c.appendChild(pips);
        e.pips = pips;
      }
      e.chip = c;
      e.long = long;
      chips.appendChild(c);
      c.addEventListener('click', function () { basculer(i); });
    });

    function majPips(e) {
      if (!e.pips) return;
      Array.prototype.forEach.call(e.pips.children, function (p, k) { p.classList.toggle('on', k < e.vus); });
    }
    function majPlus(e) {
      var reste = e.vus < e.paliers.length;
      plus.hidden = !reste;
      note.hidden = reste || e.paliers.length < 2;
      if (reste) plus.lastChild.textContent = e.vus === 1 ? ' Encore un coup de pouce' : ' Encore un indice';
    }
    function montrer(e, n) {
      e.vus = Math.max(e.vus, n);
      e.paliers.forEach(function (p, k) { p.hidden = k >= e.vus; });
      majPips(e);
      majPlus(e);
    }
    function fermer() {
      if (actif < 0) return;
      var e = entrees[actif];
      e.chip.setAttribute('aria-expanded', 'false');
      e.box.hidden = true;
      panel.hidden = true;
      actif = -1;
    }
    function basculer(i) {
      if (actif === i) { fermer(); return; }
      fermer();
      var e = entrees[i];
      actif = i;
      e.chip.setAttribute('aria-expanded', 'true');
      e.chip.classList.add('vu');
      head.textContent = e.long;
      e.box.hidden = false;
      panel.hidden = false;
      montrer(e, Math.max(1, e.vus));
    }
    plus.addEventListener('click', function () {
      if (actif < 0) return;
      var e = entrees[actif];
      montrer(e, e.vus + 1);
    });
    panel.querySelector('.mi-x').addEventListener('click', function () {
      var e = actif >= 0 ? entrees[actif] : null;
      fermer();
      if (e) try { e.chip.focus({ preventScroll: true }); } catch (err) {}
    });

    // Mise en place : la rangée remplace l'ancienne liste de boutons.
    section.parentNode.insertBefore(mi, section);
    section.classList.add('mi-src');
    // Ancien bouton « 💡 Indices » qui dépliait la section : devenu inutile.
    if (section.id) {
      Array.prototype.forEach.call(document.querySelectorAll('.hint-toggle-btn[data-hints="' + section.id + '"]'), function (b) {
        b.classList.add('mi-src');
        var row = b.parentElement;
        if (row && row.classList.contains('btn-row') &&
            Array.prototype.every.call(row.children, function (x) { return x.classList.contains('mi-src'); })) {
          row.classList.add('mi-src');
        }
      });
    }

    // Pour les liens « Indice » des énoncés (data-goto-hint).
    entrees.forEach(function (e, i) {
      var cible = {
        mi: mi,
        chip: e.chip,
        lib: e.lib,
        ouvrir: function () { if (actif !== i) basculer(i); }
      };
      e.sources.forEach(function (ht) { if (ht.id) cibles[ht.id] = cible; });
    });
  }

  /* ---------- Liens « Indice » des énoncés ---------- */
  // Hauteur occupée en haut de l'écran par une barre fixe ou collante.
  function hautMasque() {
    var h = 0;
    var pad = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop);
    if (pad > 0) h = pad;
    if (document.elementsFromPoint) {
      Array.prototype.forEach.call(document.elementsFromPoint(window.innerWidth / 2, 2), function (el) {
        var pos = getComputedStyle(el).position;
        if (pos !== 'fixed' && pos !== 'sticky') return;
        var r = el.getBoundingClientRect();
        if (r.top <= 2 && r.bottom < window.innerHeight / 2) h = Math.max(h, r.bottom + 10);
      });
    }
    return h;
  }
  function allerA(cible) {
    if (window.__melSaveRejeu) return;   // rejeu de sauvegarde.js : il replace lui-même la page
    var bar = cible.mi.querySelector('.mi-bar') || cible.mi;
    var doux = !(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    var y = window.pageYOffset + bar.getBoundingClientRect().top - hautMasque() - 12;
    try { window.scrollTo({ top: Math.max(0, y), behavior: doux ? 'smooth' : 'auto' }); }
    catch (err) { window.scrollTo(0, Math.max(0, y)); }
    try { cible.chip.focus({ preventScroll: true }); } catch (err) {}
  }
  // Le lien n'est utile que si la question et la rangée de pastilles ne
  // tiennent pas sur un même écran. On mesure depuis le haut de l'élément
  // qui contient le lien (sa position ne dépend pas du lien lui-même).
  var actifs = [];
  var SEUIL = 0.8;
  function majVisibilite() {
    var lim = SEUIL * window.innerHeight;
    actifs.forEach(function (x) {
      var bar = x.cible.mi.querySelector('.mi-bar') || x.cible.mi;
      var rb = bar.getBoundingClientRect();
      var rq = (x.a.parentElement || x.a).getBoundingClientRect();
      var utile = rb.height > 0 && rq.height > 0 && Math.abs(rb.top - rq.top) > lim;
      x.a.classList.toggle('mi-goto--off', !utile);
    });
  }
  var minuterie = null;
  function majBientot() {
    clearTimeout(minuterie);
    minuterie = setTimeout(majVisibilite, 150);
  }
  function surveiller() {
    window.addEventListener('resize', majBientot);
    window.addEventListener('orientationchange', majBientot);
    window.addEventListener('load', majBientot);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(majBientot);
    // Correction affichée, panneau ouvert, formules composées… : la hauteur
    // de la page change.
    if (window.ResizeObserver) new ResizeObserver(majBientot).observe(document.body);
    else document.addEventListener('click', majBientot, true);
  }

  function brancherLiens(liens) {
    liens.forEach(function (a) {
      if (a.__melGoto) return;
      a.__melGoto = true;
      var cible = cibles[a.getAttribute('data-goto-hint')];
      if (!cible) { a.hidden = true; return; }
      actifs.push({ a: a, cible: cible });
      var tag = a.tagName;
      if (tag === 'A' && !a.hasAttribute('href')) a.setAttribute('href', '#');
      if (tag !== 'BUTTON') a.setAttribute('role', 'button');
      if (tag !== 'A' && tag !== 'BUTTON' && !a.hasAttribute('tabindex')) a.tabIndex = 0;
      if (!a.hasAttribute('aria-label')) {
        var q = cible.lib ? cible.lib.long.replace(/ ★$/, '') : '';
        a.setAttribute('aria-label', !q ? 'Voir l\'indice'
          : /^Questions /.test(q) ? 'Voir l\'indice des q' + q.slice(1)
          : /^Question /.test(q) ? 'Voir l\'indice de la q' + q.slice(1)
          : 'Voir l\'indice : ' + q);
      }
      function activer(ev) {
        if (ev) ev.preventDefault();
        cible.ouvrir();
        allerA(cible);
      }
      a.addEventListener('click', activer);
      a.addEventListener('keydown', function (ev) {
        if (tag === 'BUTTON') return;   // un vrai bouton gère déjà le clavier
        if (ev.key === ' ' || ev.key === 'Spacebar' || (ev.key === 'Enter' && tag !== 'A')) activer(ev);
      });
    });
  }

  function demarrer() {
    var sections = Array.prototype.filter.call(document.querySelectorAll('.hints-section'), function (s) {
      return !s.closest('.question') && s.querySelector('.hint-text');
    });
    var liens = Array.prototype.slice.call(document.querySelectorAll('[data-goto-hint]'));
    if (!sections.length && !liens.length) return;
    injecterStyle();
    sections.forEach(function (s) {
      try { construire(s); } catch (e) { if (window.console) console.warn('indices.js', e); }
    });
    if (liens.length) {
      brancherLiens(liens);
      if (actifs.length) { majVisibilite(); surveiller(); }
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', demarrer);
  else demarrer();

  /* « S'échauffer : 3 questions », en haut des fiches du collège (voir echauffement.js) */
  if (document.currentScript && /\/[3-6]eme_ch\d+_exercice\d+(\.html)?$/.test(location.pathname)) {
    var ech = document.createElement('script');
    ech.src = document.currentScript.src.replace(/indices\.js(\?.*)?$/, 'echauffement.js');
    document.head.appendChild(ech);
  }
})();
