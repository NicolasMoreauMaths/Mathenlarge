/* ═══════════════════════════════════════════════════════════════
   corrections.js — Mathenlarge
   Correction question par question sur les fiches d'exercices.

   • Sous chaque question : une pastille « ✓ Correction ». Elle ouvre
     seulement la correction de cette question.
   • En bas de la correction : « Compare avec ton cahier :
     J'ai réussi / À revoir ». Les deux referment la correction.
     « À revoir » affiche « Pas clair ? Demande à ton prof » et ajoute
     la question à la page « Retravailler » (retravailler.html).
   • En fin de fiche : un bilan (réussies / à revoir / restantes) avec
     des liens vers les questions à revoir.

   Association question ↔ correction : dans chaque carte .exercise,
   les <li> de « ol.enonce-list » et les « .correction-item » de la
   correction, dans l'ordre. Si leur nombre diffère, la carte garde
   son bouton « Voir la correction » habituel (rien n'est changé).

   À placer en fin de page : <script src="corrections.js" defer></script>
   ═══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__melCorr) return;
  window.__melCorr = true;

  var CLE = 'mel-retravailler';
  var PAGE = location.pathname.split('/').pop() || 'index.html';

  /* ---------- Mémoire partagée avec retravailler.html ---------- */
  function lire() { try { return JSON.parse(localStorage.getItem(CLE)) || {}; } catch (e) { return {}; } }
  function ecrire(d) { try { localStorage.setItem(CLE, JSON.stringify(d)); } catch (e) {} }
  function infosPage() {
    var t = (document.title || '').replace(/\s*\|\s*Mathenlarge.*$/i, '').trim();
    var m = PAGE.match(/^(6eme|5eme|4eme|3eme|2nde|1ere|term)/i);
    var niv = m ? { '6eme': '6e', '5eme': '5e', '4eme': '4e', '3eme': '3e', '2nde': '2nde', '1ere': '1re', 'term': 'Tle' }[m[1].toLowerCase()] : '';
    return { titre: t, niveau: niv };
  }
  function memoriser(cle, info, etat) {
    var d = lire(), p = d[PAGE];
    if (etat === 'revoir') {
      if (!p) p = d[PAGE] = { q: {} };
      var ip = infosPage(); p.titre = ip.titre; p.niveau = ip.niveau; p.maj = Date.now();
      p.q[cle] = { ex: info.ex, n: info.n, texte: info.texte, t: Date.now() };
    } else if (p && p.q[cle]) {
      delete p.q[cle];
      if (!Object.keys(p.q).length) delete d[PAGE];
    }
    ecrire(d);
  }

  /* ---------- Styles ---------- */
  var css = [
    '.cq-row{display:flex;flex-wrap:wrap;justify-content:flex-end;align-items:center;gap:.3rem .6rem;margin:.35rem 0 .2rem}',
    '.cq-row.cq-side{float:right;margin:0 0 .3rem .9rem;position:relative;top:-.1rem;max-width:45%}',
    '.cq-pill{display:inline-flex;align-items:center;gap:.4rem;font:700 .82rem "DM Sans",sans-serif;color:#047857;background:#ecfdf5;border:1.5px solid #6ee7b7;border-radius:999px;padding:.32rem .8rem .32rem .38rem;cursor:pointer;transition:background .2s,border-color .2s,color .2s,transform .1s;-webkit-tap-highlight-color:transparent;white-space:nowrap}',
    '.cq-pill:active{transform:scale(.96)}',
    '.cq-pill:focus-visible,.cq-bilan button:focus-visible,.cq-fin a:focus-visible{outline:3px solid #a78bfa;outline-offset:2px}',
    '.cq-ico{width:1.25rem;height:1.25rem;border-radius:50%;background:#10b981;color:#fff;display:inline-flex;align-items:center;justify-content:center;font-size:.72rem;line-height:1}',
    '.cq-chev{font-size:.7rem;transition:transform .25s;opacity:.75}',
    '.cq-pill[aria-expanded="true"]{background:#d1fae5;border-color:#10b981}',
    '.cq-pill[aria-expanded="true"] .cq-chev{transform:rotate(180deg)}',
    '.cq-pill.cq-reussi{background:#10b981;border-color:#10b981;color:#fff}',
    '.cq-pill.cq-reussi .cq-ico{background:#fff;color:#059669}',
    '.cq-pill.cq-arevoir{background:#fffbeb;border-color:#f59e0b;color:#b45309}',
    '.cq-pill.cq-arevoir .cq-ico{background:#f59e0b;color:#fff}',
    '.cq-note{display:none;font:600 .8rem "DM Sans",sans-serif;color:#b45309}',
    '.cq-note.on{display:block}',
    '.cq-row.cq-side .cq-note{text-align:right}',
    '.cq-panel{display:grid;grid-template-rows:0fr;transition:grid-template-rows .3s ease;clear:both}',
    '.cq-panel.open{grid-template-rows:1fr}',
    '.cq-panel>div{overflow:hidden}',
    '.cq-box{margin:.15rem 0 .6rem;background:#f0fdf4;border:1px solid #bbf7d0;border-left:4px solid #10b981;border-radius:12px;padding:.75rem 1rem;font-size:.98rem}',
    '.cq-box .num,.cq-box .cq-titre{display:none}',
    'html:not(.mel-print) .exercise.cq-on .correction{display:none!important}',
    '.cq-box .calcul-line{margin:.25rem 0}',
    '.cq-box>:first-child{margin-top:0}',
    '.cq-panel.cq-pa-rev .cq-box{border-left-color:#f59e0b;background:#fffbeb;border-color:#fde68a}',
    '.cq-bilan{display:flex;flex-wrap:wrap;align-items:center;gap:.45rem .55rem;margin-top:.75rem;padding-top:.65rem;border-top:1px dashed #a7f3d0}',
    '.cq-pa-rev .cq-bilan{border-top-color:#fcd34d}',
    '.cq-bilan span{font:600 .85rem "DM Sans",sans-serif;color:#065f46;margin-right:.2rem}',
    '.cq-bilan button{font:700 .82rem "DM Sans",sans-serif;border-radius:999px;padding:.36rem .85rem;cursor:pointer;border:1.5px solid;background:#fff;transition:background .2s,color .2s}',
    '.cq-bilan .cq-ok{color:#047857;border-color:#10b981}',
    '.cq-bilan .cq-rev{color:#b45309;border-color:#f59e0b}',
    '.cq-bilan .cq-ok[aria-pressed="true"]{background:#10b981;color:#fff}',
    '.cq-bilan .cq-rev[aria-pressed="true"]{background:#f59e0b;color:#fff}',
    '.exercise.cq-on .reveal-btn{display:none}',
    'li.cq-cible{animation:cqCible 2.4s ease 2;border-radius:10px}',
    '@keyframes cqCible{0%,100%{box-shadow:0 0 0 0 rgba(245,158,11,0)}30%{box-shadow:0 0 0 6px rgba(245,158,11,.35);background:#fffbeb}}',
    '.cq-refais{font:600 .85rem "DM Sans",sans-serif;color:#92400e;background:#fef3c7;border-radius:10px;padding:.45rem .7rem;margin:.4rem 0}',
    /* bilan de fin de fiche */
    '.cq-fin{background:#fff;border-radius:20px;padding:1.6rem 1.8rem;margin:1.5rem 0;box-shadow:0 10px 40px rgba(124,58,237,.12);border:2px solid #ede9fe;font-family:"DM Sans",sans-serif}',
    '.cq-fin[hidden]{display:none}',
    '.cq-fin h2{font-family:"Crimson Pro",serif;color:#5b21b6;font-size:1.6rem;margin:0 0 .8rem}',
    '.cq-barre{display:flex;height:12px;border-radius:99px;overflow:hidden;background:#f1f5f9;margin:.2rem 0 .6rem}',
    '.cq-barre i{display:block;height:100%;transition:width .4s}',
    '.cq-chiffres{display:flex;flex-wrap:wrap;gap:.3rem 1.1rem;font-weight:700;font-size:.92rem;color:#475569}',
    '.cq-chiffres .v{color:#047857}.cq-chiffres .o{color:#b45309}',
    '.cq-liste{display:flex;flex-wrap:wrap;gap:.5rem;margin:.9rem 0 .4rem}',
    '.cq-liste a{font-weight:700;font-size:.85rem;color:#b45309;background:#fffbeb;border:1.5px solid #f59e0b;border-radius:999px;padding:.35rem .85rem;text-decoration:none}',
    '.cq-fin p{margin:.6rem 0 0;color:#475569;font-size:.95rem}',
    '.cq-fin .cq-go{display:inline-flex;align-items:center;gap:.4rem;margin-top:.9rem;font-weight:700;color:#fff;background:linear-gradient(135deg,#7c3aed,#5b21b6);border-radius:999px;padding:.55rem 1.1rem;text-decoration:none;font-size:.9rem}',
    '@media(max-width:600px){.cq-fin{padding:1.2rem 1.1rem}}',
    '@media print{.cq-row,.cq-panel,.cq-fin{display:none!important}}'
  ].join('\n');
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var large = window.matchMedia('(min-width: 760px)');
  var toutes = [];      // { carte, cle, info, etat, b, panel, li }
  var fin;

  function texteSimple(li) {
    var c = li.cloneNode(true);
    c.querySelectorAll('.katex-mathml,.cq-row,.cq-panel,script,style').forEach(function (x) { x.remove(); });
    var t = c.textContent.replace(/\s+/g, ' ').trim();
    return t.length > 110 ? t.slice(0, 107).replace(/\s+\S*$/, '') + '…' : t;
  }
  function numeroExercice(carte, k) {
    var h = carte.querySelector('.exercise-title');
    var m = h && h.textContent.match(/(\d+)/);
    return m ? +m[1] : k + 1;
  }
  function math(el) {
    if (window.renderMathInElement) try {
      renderMathInElement(el, { delimiters: [{ left: '\\(', right: '\\)', display: false }, { left: '\\[', right: '\\]', display: true }], throwOnError: false });
    } catch (e) {}
  }

  /* Découpe la correction d'une carte en morceaux, un par question.
     Un morceau commence à chaque « .correction-item » ou à chaque titre
     numéroté (« p.part-title », h3, h4 : « 2. Tableau… ») ; ce qui suit un
     titre jusqu'au morceau suivant lui appartient (tableau, légende…).
     Renvoie le tableau des morceaux (HTML) dans l'ordre des questions,
     ou null si l'association n'est pas sûre. */
  function numeroDe(el) {
    var t = el.matches('.correction-item') ? (el.querySelector('.num') || el.firstElementChild || el) : el;
    var m = (t.textContent || '').match(/^\s*(\d+)\s*[.)°]/);
    return m ? +m[1] : null;
  }
  function associe(carte, nq) {
    if (!nq) return null;
    var c = carte.querySelector('.correction'); if (!c) return null;
    var cont = c.querySelector('.correction-content') || c;
    var morceaux = [], cur = null, avant = [];
    Array.prototype.forEach.call(cont.children, function (el) {
      var titre = el.matches('.correction-item') ||
        (el.matches('.part-title,h3,h4') && numeroDe(el) !== null);
      if (titre) { cur = { n: numeroDe(el), els: [el] }; morceaux.push(cur); }
      else if (cur) cur.els.push(el);
      else avant.push(el);
    });
    if (!morceaux.length) return null;
    morceaux[0].els = avant.concat(morceaux[0].els);
    var parNum = [], okNum = morceaux.length === nq;
    morceaux.forEach(function (m) { if (m.n === null || m.n < 1 || m.n > nq || parNum[m.n - 1]) okNum = false; else parNum[m.n - 1] = m; });
    var liste = okNum ? parNum : (morceaux.length === nq ? morceaux : null);
    if (!liste) return null;
    return liste.map(function (m) {
      return m.els.map(function (el, j) {
        var x = el.cloneNode(true);
        if (el.matches('.part-title')) x.classList.add('cq-titre');
        return x.outerHTML;
      }).join('');
    });
  }

  function init() {
    var cartes = Array.prototype.slice.call(document.querySelectorAll('.exercise'));
    cartes.forEach(function (carte, k) {
      var qs = Array.prototype.slice.call(carte.querySelectorAll('.exercise-content ol.enonce-list > li'));
      var cs = associe(carte, qs.length);
      if (!cs) return;
      carte.classList.add('cq-on');
      var ex = numeroExercice(carte, k);
      qs.forEach(function (li, i) { prepare(carte, li, cs[i], ex, i); });
    });
    if (!toutes.length) return;
    construitFin();
    var d = lire()[PAGE];                       // états gardés pour la page « Retravailler »
    if (d) toutes.forEach(function (q) { if (d.q[q.cle]) poseEtat(q, 'revoir', false, true); });
    majFin();
    cible();
    window.addEventListener('hashchange', cible);
  }

  function prepare(carte, li, corr, ex, i) {
    var q = { carte: carte, li: li, etat: null };
    q.cle = (carte.id || 'ex' + ex) + '-' + (i + 1);
    q.info = { ex: ex, n: i + 1, texte: texteSimple(li) };
    li.id = li.id || 'cq-' + q.cle;

    var row = document.createElement('div'); row.className = 'cq-row';
    var b = document.createElement('button'); b.type = 'button'; b.className = 'cq-pill'; b.id = 'cqb-' + q.cle;
    b.setAttribute('aria-expanded', 'false');
    b.setAttribute('aria-label', 'Correction de la question ' + (i + 1));
    b.innerHTML = '<span class="cq-ico" aria-hidden="true">✓</span><span class="cq-lab">Correction</span><span class="cq-chev" aria-hidden="true">▼</span>';
    var note = document.createElement('div'); note.className = 'cq-note'; note.setAttribute('role', 'status');
    note.textContent = 'Pas clair ? Demande à ton prof.';
    row.appendChild(b); row.appendChild(note);

    var panel = document.createElement('div'); panel.className = 'cq-panel';
    var inner = document.createElement('div'); var box = document.createElement('div'); box.className = 'cq-box';
    box.innerHTML = corr;
    var seul = box.children.length === 1 && box.firstElementChild.matches('.correction-item');
    if (seul) box.innerHTML = box.firstElementChild.innerHTML;
    box.insertAdjacentHTML('beforeend', '<div class="cq-bilan"><span>Compare avec ton cahier :</span>' +
      '<button type="button" class="cq-ok" id="cqok-' + q.cle + '" data-e="ok" aria-pressed="false">✓ J\'ai réussi</button>' +
      '<button type="button" class="cq-rev" id="cqrev-' + q.cle + '" data-e="revoir" aria-pressed="false">↻ À revoir</button></div>');
    inner.appendChild(box); panel.appendChild(inner);
    li.appendChild(row); li.appendChild(panel);
    q.b = b; q.panel = panel; q.note = note; q.row = row; q.box = box;

    function place() {
      if (large.matches) { row.classList.add('cq-side'); li.insertBefore(row, li.firstChild); }
      else { row.classList.remove('cq-side'); li.insertBefore(row, panel); }
    }
    place();
    if (large.addEventListener) large.addEventListener('change', place); else if (large.addListener) large.addListener(place);

    b.addEventListener('click', function () { montre(q, b.getAttribute('aria-expanded') !== 'true'); });
    Array.prototype.forEach.call(box.querySelectorAll('.cq-bilan button'), function (x) {
      x.addEventListener('click', function (e) { poseEtat(q, x.dataset.e, e.isTrusted ? 'clic' : 'rejeu'); });
    });
    toutes.push(q);
  }

  function libelle(q, ouvert) {
    if (ouvert) return 'Masquer';
    return q.etat === 'ok' ? 'Réussi' : q.etat === 'revoir' ? 'À revoir' : 'Correction';
  }
  function montre(q, ouvert) {
    q.b.setAttribute('aria-expanded', ouvert);
    q.panel.classList.toggle('open', ouvert);
    q.b.querySelector('.cq-lab').textContent = libelle(q, ouvert);
    q.b.querySelector('.cq-ico').textContent = !ouvert && q.etat === 'revoir' ? '↻' : '✓';
    q.note.classList.toggle('on', !ouvert && q.etat === 'revoir');
    if (ouvert) {
      if (!q.box.__math) { math(q.box); q.box.__math = true; }
      var r = q.li.querySelector('.cq-refais'); if (r) r.remove();
    }
  }
  function poseEtat(q, etat, parClic, sansMemoire) {
    q.etat = etat;
    Array.prototype.forEach.call(q.box.querySelectorAll('.cq-bilan button'), function (y) { y.setAttribute('aria-pressed', y.dataset.e === etat); });
    q.b.classList.toggle('cq-reussi', etat === 'ok');
    q.b.classList.toggle('cq-arevoir', etat === 'revoir');
    q.panel.classList.toggle('cq-pa-rev', etat === 'revoir');
    /* Le rejeu de sauvegarde.js (clics non « isTrusted ») ne réécrit pas la
       liste « Retravailler » : elle reflète déjà les vrais clics de l'élève. */
    if (!sansMemoire && parClic !== 'rejeu') memoriser(q.cle, q.info, etat);
    if (parClic === 'rejeu') montre(q, false);
    else if (etat && parClic) {
      setTimeout(function () {
        montre(q, false);
        var r = q.b.getBoundingClientRect();
        if (r.top < 0 || r.bottom > innerHeight) q.b.scrollIntoView({ block: 'center', behavior: 'smooth' });
      }, 350);
    } else montre(q, q.b.getAttribute('aria-expanded') === 'true');
    var cq = toutes.filter(function (x) { return x.carte === q.carte; });
    if (cq.every(function (x) { return x.etat; })) marqueVue(q.carte);
    majFin();
  }

  /* Carte entièrement corrigée : badge « ✓ Vu » et barre de progression
     de la page (on passe par son bouton d'origine, masqué : ouvrir puis
     refermer compte la correction comme vue, sans rien afficher). */
  function marqueVue(carte) {
    if (carte.classList.contains('seen')) return;
    var rb = carte.querySelector('.reveal-btn');
    if (rb) { rb.click(); if (carte.querySelector('.correction.show,.correction.open')) rb.click(); }
    carte.classList.add('seen');
  }

  /* ---------- Bilan de fin de fiche ---------- */
  function construitFin() {
    fin = document.createElement('section'); fin.className = 'cq-fin'; fin.hidden = true;
    fin.setAttribute('aria-live', 'polite');
    var der = document.querySelectorAll('.exercise'); der = der[der.length - 1];
    der.parentNode.insertBefore(fin, der.nextSibling);
  }
  function majFin() {
    if (!fin) return;
    var ok = toutes.filter(function (q) { return q.etat === 'ok'; }).length;
    var rev = toutes.filter(function (q) { return q.etat === 'revoir'; });
    var n = toutes.length, reste = n - ok - rev.length;
    fin.hidden = ok + rev.length === 0;
    var h = '<h2>📋 Bilan de la feuille</h2>' +
      '<div class="cq-barre" aria-hidden="true"><i style="width:' + (100 * ok / n) + '%;background:#10b981"></i><i style="width:' + (100 * rev.length / n) + '%;background:#f59e0b"></i></div>' +
      '<div class="cq-chiffres"><span class="v">✓ ' + ok + ' réussie' + (ok > 1 ? 's' : '') + '</span><span class="o">↻ ' + rev.length + ' à revoir</span><span>' + reste + ' pas encore corrigée' + (reste > 1 ? 's' : '') + '</span></div>';
    if (rev.length) {
      h += '<div class="cq-liste">' + rev.map(function (q) {
        return '<a href="#cq-' + q.cle + '" title="' + q.info.texte.replace(/"/g, '&quot;') + '">Ex ' + q.info.ex + ' · Q' + q.info.n + '</a>';
      }).join('') + '</div>' +
        '<p>Refais ces questions dans ton cahier sans regarder la correction. Si c\'est encore flou, demande à ton prof. Tu les retrouveras aussi plus tard dans la page « Retravailler ».</p>' +
        '<a class="cq-go" href="retravailler.html">↻ Ouvrir « Retravailler »</a>';
    } else if (reste === 0) {
      h += '<p>🎉 Bravo, tu as réussi toutes les questions corrigées de cette feuille !</p>';
    }
    fin.innerHTML = h;
  }

  /* ---------- Arrivée depuis « Retravailler » ou le bilan ---------- */
  function cible() {
    var m = location.hash.match(/^#cq-(.+)$/); if (!m) return;
    if (window.__melSaveRejeu) {                // la progression est en train d'être remise :
      document.addEventListener('mel-save-fin', cible, { once: true });   // on vise la question après
      return;
    }
    var q = toutes.filter(function (x) { return x.cle === m[1]; })[0]; if (!q) return;
    montre(q, false);
    if (!q.li.querySelector('.cq-refais')) {
      var r = document.createElement('div'); r.className = 'cq-refais';
      r.textContent = '✏️ Refais cette question dans ton cahier, puis ouvre la correction pour comparer.';
      q.li.insertBefore(r, q.panel);
    }
    q.li.classList.remove('cq-cible'); void q.li.offsetWidth; q.li.classList.add('cq-cible');
    setTimeout(function () { q.li.scrollIntoView({ block: 'center', behavior: 'smooth' }); }, 60);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
