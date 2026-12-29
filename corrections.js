/* ═══════════════════════════════════════════════════════════════
   corrections.js — Mathenlarge
   Correction question par question sur les fiches d'exercices.

   • Sous chaque question : une pastille « ✓ Correction ». Elle ouvre
     seulement la correction de cette question.
   • Questions en grille (a, b, c… côte à côte) : une seule rangée
     « Correction : a b c … » sous la grille, pour ne pas surcharger.
   • En bas de la correction : « Compare avec ton cahier :
     J'ai réussi / À revoir ». Les deux referment la correction.
     « À revoir » affiche « Pas clair ? Demande à ton prof » et ajoute
     la question à la page « Retravailler » (retravailler.html), qui la
     repropose à 2, 7 puis 21 jours (révision espacée, voir memoriser).
   • En fin de fiche : un bilan (réussies / à revoir / restantes) avec
     des liens vers les questions à revoir.
   • L'état de chaque question est aussi noté pour les coches de
     l'accueil : verte (tout est réussi) ou orange (à revoir). Voir « État de la fiche » plus bas : toutes les
     fiches d'exercices passent par là, même celles qui ont leur
     propre système de correction.

   Association question ↔ correction (carte .exercise par carte) :
   les questions sont repérées par leur étiquette (« 1. », « a) »,
   pastille de numéro, <li> d'une liste numérotée…), les morceaux de la
   correction aussi (« .corr-item », « .correction-item », « a) … »,
   « Question 2 », « Questions 2 et 3 »…). Si toutes les étiquettes
   correspondent exactement, chaque question reçoit sa correction.
   Sinon, la carte reçoit une seule pastille pour tout l'exercice :
   l'élève retrouve partout la même façon de faire.

   Les morceaux de correction sont DÉPLACÉS (pas copiés) : les figures
   dessinées par la page et les identifiants restent valables.

   Une fiche peut refuser le système : <body data-cq="non">.
   C'est le cas des feuilles à thème : elles gardent la même révision
   espacée, avec leur propre affichage (voir fiche-theme.js).
   Fiches à corrections simples (.ex/.corr, .carte/.ouvrir) : elles
   gardent leur affichage, on ajoute « J'ai réussi / À revoir » en bas
   de chaque correction (voir autoEvaluation).
   À placer en fin de page : <script src="corrections.js" defer></script>
   ═══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.__melCorr || /[?&]lecture=1/.test(location.search)) return;   // lecture=1 : la fiche est lue par « Créer un test »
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
  /* Révision espacée : une question « À revoir » est reproposée après 2 jours ;
     réussie ce jour-là (ou après), elle revient 7 jours plus tard, puis 21 jours
     plus tard ; à la troisième réussite elle est acquise et quitte la liste.
     « À revoir » à n'importe quel moment : on repart de 2 jours.
     Chaque question garde : e = nombre de révisions réussies, du = date de la prochaine. */
  var DELAIS = [2, 7, 21], JOUR = 86400000;
  function dans(jours) { var m = new Date(); m.setHours(0, 0, 0, 0); return m.getTime() + jours * JOUR; }
  function estDue(x) { return !x.du || Date.now() >= x.du; }
  function memoriser(q, etat) {
    var d = lire(), p = d[PAGE];
    if (etat === 'revoir') {
      if (!p) p = d[PAGE] = { q: {} };
      var ip = infosPage(); p.titre = ip.titre; p.niveau = ip.niveau; p.maj = Date.now();
      p.q[q.cle] = { ex: q.info.ex, n: q.info.n, texte: q.info.texte, t: Date.now(), e: 0, du: dans(DELAIS[0]) };
      ecrire(d);
      annonce('↻ Je te la reproposerai dans ' + DELAIS[0] + ' jours, sur la page « Retravailler ».');
    } else if (p && p.q[q.cle]) {
      var x = p.q[q.cle];
      if (etat !== 'ok') {                      /* état effacé : la question sort de la liste */
        delete p.q[q.cle];
      } else if (!estDue(x)) {                  /* réussie trop tôt : la date prévue ne change pas */
        var reste = Math.max(1, Math.round((x.du - dans(0)) / JOUR));
        annonce('👍 Bien ! Pour être sûr, je te la repropose dans ' + reste + ' jour' + (reste > 1 ? 's' : '') + '.');
        return;
      } else {
        var e = (x.e || 0) + 1;
        if (e >= DELAIS.length) {
          delete p.q[q.cle];
          annonce('🎉 Réussie trois fois à plusieurs jours d\'écart : cette question est acquise !');
        } else {
          x.e = e; x.du = dans(DELAIS[e]); x.ok = Date.now();
          annonce('✓ Bravo ! Je te la repropose dans ' + DELAIS[e] + ' jours pour vérifier que c\'est solide.');
        }
      }
      if (!Object.keys(p.q).length) delete d[PAGE];
      ecrire(d);
    }
  }
  /* Pour les feuilles à thème, qui ont leur propre affichage (voir fiche-theme.js) */
  window.MelRetravailler = {
    memorise: memoriser, coupe: coupe,
    due: function (cle) { var p = lire()[PAGE], x = p && p.q[cle]; return !!x && estDue(x); }
  };
  /* Petit message en bas de l'écran (révision espacée) */
  function annonce(texte) {
    var a = document.getElementById('cq-annonce');
    if (!a) {
      a = document.createElement('div'); a.id = 'cq-annonce'; a.setAttribute('role', 'status');
      a.style.cssText = 'position:fixed;left:50%;bottom:5.2rem;transform:translateX(-50%);z-index:2147483000;max-width:min(92vw,30rem);' +
        'background:#1e1b4b;color:#fff;font:600 .92rem/1.4 "DM Sans",system-ui,sans-serif;padding:.75rem 1.1rem;border-radius:14px;' +
        'box-shadow:0 10px 30px rgba(30,27,75,.35);text-align:center;transition:opacity .3s;opacity:0;pointer-events:none';
      document.body.appendChild(a);
    }
    a.textContent = texte; a.style.opacity = '1';
    clearTimeout(annonce.t); annonce.t = setTimeout(function () { a.style.opacity = '0'; }, 5000);
  }

  /* ---------- État de la fiche, pour les coches de l'accueil ----------
     localStorage « mathenlarge_fiches » :
       { "4eme_ch3_exercice1.html": { n: 12, q: { "card-ex1-a": 1, "card-ex1-b": 0 } } }
     n = nombre de questions corrigées de la fiche ; 1 = réussie, 0 = à revoir ;
     une question absente n'a pas encore été corrigée. Lu par index.html. */
  var CLE_FICHES = 'mathenlarge_fiches';
  var NOM_FICHE = PAGE.toLowerCase().replace(/\.html$/, '') + '.html';
  function fiches() { try { return JSON.parse(localStorage.getItem(CLE_FICHES)) || {}; } catch (e) { return {}; } }
  function notesFiche() { var f = fiches()[NOM_FICHE]; return (f && f.q) || {}; }
  function ecrireFiche(n, q) {
    var d = fiches(), f = { n: n, q: q };
    if (JSON.stringify(d[NOM_FICHE]) === JSON.stringify(f)) return;
    d[NOM_FICHE] = f;
    try { localStorage.setItem(CLE_FICHES, JSON.stringify(d)); } catch (e) {}
  }
  /* etats : { cle: 1 | 0 } lus dans la page. On n'ajoute que ce qui manque :
     un vrai clic de l'élève passe par noter(), qui a toujours le dernier mot. */
  function completer(cles, etats) {
    var avant = notesFiche(), q = {};
    cles.forEach(function (c) { if (c in avant) q[c] = avant[c]; else if (c in etats) q[c] = etats[c]; });
    ecrireFiche(cles.length, q);
  }
  function noter(cles, cle, etat) {
    var q = notesFiche();
    if (etat) q[cle] = etat === 'ok' ? 1 : 0; else delete q[cle];
    ecrireFiche(cles.length, q);
  }

  /* ---------- Styles ---------- */
  var css = [
    '.cq-row{display:flex;flex-wrap:wrap;justify-content:flex-end;align-items:center;gap:.3rem .6rem;margin:.35rem 0 .2rem}',
    '.cq-row.cq-side{float:right;margin:0 0 .3rem .9rem;position:relative;top:-.1rem;max-width:45%}',
    '.cq-pill{display:inline-flex;align-items:center;gap:.4rem;font:700 .82rem "DM Sans",system-ui,sans-serif;color:#047857;background:#ecfdf5;border:1.5px solid #6ee7b7;border-radius:999px;padding:.32rem .8rem .32rem .38rem;cursor:pointer;transition:background .2s,border-color .2s,color .2s,transform .1s;-webkit-tap-highlight-color:transparent;white-space:nowrap;line-height:1.2;text-transform:none;letter-spacing:normal}',
    '.cq-pill:active,.cq-chip:active{transform:scale(.96)}',
    '.cq-pill:focus-visible,.cq-chip:focus-visible,.cq-bilan button:focus-visible,.cq-fin a:focus-visible{outline:3px solid #a78bfa;outline-offset:2px}',
    '.cq-ico{width:1.25rem;height:1.25rem;border-radius:50%;background:#10b981;color:#fff;display:inline-flex;align-items:center;justify-content:center;font-size:.72rem;line-height:1}',
    '.cq-chev{font-size:.7rem;transition:transform .25s;opacity:.75}',
    '.cq-pill[aria-expanded="true"]{background:#d1fae5;border-color:#10b981}',
    '.cq-pill[aria-expanded="true"] .cq-chev{transform:rotate(180deg)}',
    '.cq-pill.cq-reussi{background:#10b981;border-color:#10b981;color:#fff}',
    '.cq-pill.cq-reussi .cq-ico{background:#fff;color:#059669}',
    '.cq-pill.cq-arevoir{background:#fffbeb;border-color:#f59e0b;color:#b45309}',
    '.cq-pill.cq-arevoir .cq-ico{background:#f59e0b;color:#fff}',
    /* rangée de pastilles pour les questions en grille */
    '.cq-bar{display:flex;flex-wrap:wrap;align-items:center;justify-content:flex-end;gap:.4rem;margin:.6rem 0 .3rem;clear:both}',
    '.cq-bar-lab{display:inline-flex;align-items:center;gap:.4rem;font:700 .82rem "DM Sans",system-ui,sans-serif;color:#047857;margin-right:.1rem}',
    '.cq-chip{min-width:2.2rem;height:2.2rem;padding:0 .55rem;border-radius:999px;font:700 .85rem "DM Sans",system-ui,sans-serif;color:#047857;background:#ecfdf5;border:1.5px solid #6ee7b7;cursor:pointer;transition:background .2s,border-color .2s,color .2s,transform .1s;-webkit-tap-highlight-color:transparent;line-height:1}',
    '.cq-chip[aria-expanded="true"]{background:#d1fae5;border-color:#047857;box-shadow:0 0 0 2px #a7f3d0}',
    '.cq-chip.cq-reussi{background:#10b981;border-color:#10b981;color:#fff}',
    '.cq-chip.cq-arevoir{background:#fffbeb;border-color:#f59e0b;color:#b45309}',
    '.cq-bar .cq-note{flex-basis:100%;text-align:right}',
    '.cq-note{display:none;font:600 .8rem "DM Sans",system-ui,sans-serif;color:#b45309}',
    '.cq-note.on{display:block}',
    '.cq-row.cq-side .cq-note{text-align:right}',
    /* panneau de correction */
    '.cq-panel{display:grid;grid-template-rows:0fr;transition:grid-template-rows .3s ease;clear:both}',
    '.cq-panel.open{grid-template-rows:1fr}',
    '.cq-panel>div{overflow:hidden;min-width:0}',
    '.cq-box{margin:.15rem 0 .6rem;background:#f0fdf4;border:1px solid #bbf7d0;border-left:4px solid #10b981;border-radius:12px;padding:.75rem 1rem;font-size:.98rem;text-align:left;overflow-x:auto}',
    '.cq-box .cq-titre{display:none}',
    '.cq-box>.cq-cc{margin:0!important;padding:0!important;max-height:none!important;overflow:visible!important}',
    '.cq-box>.cq-cc>:first-child{margin-top:0}',
    '.cq-box .calcul-line{margin:.25rem 0}',
    '.cq-box>:first-child{margin-top:0}',
    '.cq-box .cq-qt{font:700 .85rem "DM Sans",system-ui,sans-serif;color:#047857;margin:0 0 .4rem}',
    '.cq-panel.cq-pa-rev .cq-box{border-left-color:#f59e0b;background:#fffbeb;border-color:#fde68a}',
    '.cq-bilan{display:flex;flex-wrap:wrap;align-items:center;gap:.45rem .55rem;margin-top:.75rem;padding-top:.65rem;border-top:1px dashed #a7f3d0}',
    '.cq-pa-rev .cq-bilan{border-top-color:#fcd34d}',
    '.cq-bilan span{font:600 .85rem "DM Sans",system-ui,sans-serif;color:#065f46;margin-right:.2rem}',
    '.cq-bilan button{font:700 .82rem "DM Sans",system-ui,sans-serif;border-radius:999px;padding:.36rem .85rem;cursor:pointer;border:1.5px solid;background:#fff;transition:background .2s,color .2s;text-transform:none;letter-spacing:normal}',
    '.cq-bilan .cq-ok{color:#047857;border-color:#10b981}',
    '.cq-bilan .cq-rev{color:#b45309;border-color:#f59e0b}',
    '.cq-bilan .cq-ok[aria-pressed="true"]{background:#10b981;color:#fff}',
    '.cq-bilan .cq-rev[aria-pressed="true"]{background:#f59e0b;color:#fff}',
    /* l'ancien bouton et l'ancienne correction s'effacent */
    '.exercise.cq-on .reveal-btn,.exercise.cq-on .btn-corr,.exercise.cq-on [data-target].reveal{display:none!important}',
    'html:not(.mel-print) .exercise.cq-on .correction{display:none!important}',
    '.cq-cible{animation:cqCible 2.4s ease 2;border-radius:10px}',
    '@keyframes cqCible{0%,100%{box-shadow:0 0 0 0 rgba(245,158,11,0)}30%{box-shadow:0 0 0 6px rgba(245,158,11,.35);background:#fffbeb}}',
    '.cq-refais{font:600 .85rem "DM Sans",system-ui,sans-serif;color:#92400e;background:#fef3c7;border-radius:10px;padding:.45rem .7rem;margin:.4rem 0;clear:both}',
    /* bilan de fin de fiche */
    '.cq-fin{background:#fff;border-radius:20px;padding:1.6rem 1.8rem;margin:1.5rem 0;box-shadow:0 10px 40px rgba(124,58,237,.12);border:2px solid #ede9fe;font-family:"DM Sans",system-ui,sans-serif;color:#1e293b}',
    '.cq-fin[hidden]{display:none}',
    '.cq-fin h2{font-family:"Crimson Pro",Georgia,serif;color:#5b21b6;font-size:1.6rem;margin:0 0 .8rem;text-align:left}',
    '.cq-barre{display:flex;height:12px;border-radius:99px;overflow:hidden;background:#f1f5f9;margin:.2rem 0 .6rem}',
    '.cq-barre i{display:block;height:100%;transition:width .4s}',
    '.cq-chiffres{display:flex;flex-wrap:wrap;gap:.3rem 1.1rem;font-weight:700;font-size:.92rem;color:#475569}',
    '.cq-chiffres .v{color:#047857}.cq-chiffres .o{color:#b45309}',
    '.cq-liste{display:flex;flex-wrap:wrap;gap:.5rem;margin:.9rem 0 .4rem}',
    '.cq-liste a{font-weight:700;font-size:.85rem;color:#b45309;background:#fffbeb;border:1.5px solid #f59e0b;border-radius:999px;padding:.35rem .85rem;text-decoration:none}',
    '.cq-fin p{margin:.6rem 0 0;color:#475569;font-size:.95rem;text-align:left}',
    '.cq-fin .cq-go{display:inline-flex;align-items:center;gap:.4rem;margin-top:.9rem;font-weight:700;color:#fff;background:linear-gradient(135deg,#7c3aed,#5b21b6);border-radius:999px;padding:.55rem 1.1rem;text-decoration:none;font-size:.9rem}',
    /* fiches à corrections simples : état de l'exercice, sous l'énoncé */
    '.cq-suivi{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:.4rem;margin:.6rem 0 .3rem;font:700 .82rem "DM Sans",system-ui,sans-serif}',
    '.cq-suivi:empty{display:none}',
    '.cq-suivi span{border:1.5px solid;border-radius:999px;padding:.25rem .8rem}',
    '.cq-suivi .v{color:#047857;background:#ecfdf5;border-color:#10b981}.cq-suivi .o{color:#b45309;background:#fffbeb;border-color:#f59e0b}',
    '@media print{.cq-suivi{display:none}}',
    '@media(max-width:600px){.cq-fin{padding:1.2rem 1.1rem}.cq-bilan span{flex-basis:100%}}',
    /* fiches à fond sombre : encadré teinté, le texte garde la couleur de la page */
    '.cq-sombre .cq-box{background:rgba(16,185,129,.10);border-color:rgba(110,231,183,.35)}',
    '.cq-sombre .cq-panel.cq-pa-rev .cq-box{background:rgba(245,158,11,.10);border-color:rgba(252,211,77,.35)}',
    '.cq-sombre .cq-bilan span,.cq-sombre .cq-box .cq-qt,.cq-sombre .cq-bar-lab{color:#6ee7b7}',
    '.cq-sombre .cq-note{color:#fcd34d}',
    '.cq-sombre .cq-refais{background:rgba(245,158,11,.18);color:#fde68a}',
    /* impression : « avec les corrections » (imprimer.js) déplie tout */
    '@media print{.cq-row,.cq-bar,.cq-fin,.cq-refais,.cq-bilan{display:none!important}.cq-panel{display:none!important}' +
      'html.mel-corr .cq-panel{display:block!important}html.mel-corr .cq-panel>div{overflow:visible}' +
      'html.mel-corr .cq-box{background:none!important;border:none!important;border-left:3px solid #10b981!important;padding:.2rem 0 .2rem .7rem;margin:.2rem 0 .4rem}}',
    'html.mel-print.mel-corr .cq-panel{grid-template-rows:1fr!important;transition:none!important}'
  ].join('\n');

  /* ---------- Étiquettes « 1. », « a) », « Question 2 »… ---------- */
  var RX_Q = /^\s*question(s?)\s*(\d{1,2})(?![\d,])((?:\s*(?:,|&|et|à)\s*\d{1,2}(?!\d)|[-–]\d{1,2}(?!\d))*)/i;
  var RX_L = /^\s*\(?(\d{1,2}|[a-h])\s*[.)°](?![\d,])/i;
  var RX_NU = /^\s*\(?(\d{1,2}|[a-h])\s*[.)°]?\s*$/i;
  var RX_PLUS = /^\s*(?:,|&|et)\s*\(?(\d{1,2}|[a-h])\s*[.)°](?![\d,])/i;
  /* pastilles de numéro reconnues (« 2 » en gras au début d'un calcul n'en est pas une) */
  var CL_ETIQ = /(^|\s)(qi-num|qnum|q-num|q-nb|qn|expr-lbl|expr-num|num|label|letter|vf-num|item-num|q-label|q-lbl|qlabel|lettre|numero)(\s|$)/;
  function norm(t) { return (t || '').replace(/[\u00a0\u202f\u2009]/g, ' '); }
  function debut(el) { return norm(el.textContent).replace(/^\s+/, '').slice(0, 60); }
  /* Étiquettes par lesquelles commence un élément (liste, éventuellement vide) */
  function etiquettes(el) {
    var t = debut(el), m = t.match(RX_Q), out = [];
    if (m) {
      out.push(m[2]);
      var reste = m[1] ? m[3] || '' : '', r, re = /(,|&|et|à|-|–)\s*(\d{1,2})/g, prec = +m[2];
      while ((r = re.exec(reste))) {
        var n = +r[2];
        if ((r[1] === 'à' || r[1] === '-' || r[1] === '–') && n > prec) for (var k = prec + 1; k < n; k++) out.push(String(k));
        out.push(String(n)); prec = n;
      }
      return out;
    }
    var f = el.firstElementChild;
    if (f && CL_ETIQ.test(f.className || '') && RX_NU.test(norm(f.textContent)) && t.indexOf(norm(f.textContent).trim()) === 0 && !RX_L.test(t)) {
      return [norm(f.textContent).trim().replace(/[().°\s]/g, '').toLowerCase()];
    }
    m = t.match(RX_L);
    if (!m) return out;
    out.push(m[1].toLowerCase());
    var suite = t.slice(m[0].length), p;
    while ((p = suite.match(RX_PLUS))) { out.push(p[1].toLowerCase()); suite = suite.slice(p[0].length); }
    return out;
  }
  function genre(l) { return /^\d+$/.test(l) ? 'n' : 'a'; }
  function affiche(l) { return /^\d+$/.test(l) ? 'Q' + l : l + ')'; }

  /* ---------- Découpe de la correction ---------- */
  function etiquettesEnfant(el, idx, ol) {
    if (ol) {                                   // <li> d'une liste numérotée : étiquette implicite
      var n = +(ol.getAttribute('start') || 1) + idx;
      return [(ol.getAttribute('type') || '').toLowerCase() === 'a' ? String.fromCharCode(96 + n) : String(n)];
    }
    var item = el.matches('.corr-item,.correction-item');
    var tete = item ? (el.querySelector('.num') || el.firstElementChild || el) : el;
    var ls = etiquettes(tete);
    if (!ls.length && item && tete !== el) ls = etiquettes(el);
    return ls.length && (item || el.matches('p,div,h2,h3,h4,h5,h6,section,li,span,.part-title')) ? ls : [];
  }
  /* « <strong>a)</strong> … <br> <strong>b)</strong> … » dans un même paragraphe */
  function etiquetteEnLigne(n) {
    if (n.nodeType !== 1 || !n.matches('strong,b')) return null;
    var t = norm(n.textContent).trim(), m = t.match(RX_L);
    return m && m[0].trim().length === t.length ? [m[1].toLowerCase()] : (t.match(RX_Q) && t.length < 14 ? etiquettes(n) : null);
  }
  function decoupe(cont, enLigne) {
    var ol = cont.tagName === 'OL' ? cont : null;
    var morceaux = [], cur = null, avant = [], items = 0, itemsSans = 0, k = 0;
    var noeuds = enLigne ? cont.childNodes : cont.children;
    Array.prototype.forEach.call(noeuds, function (el) {
      if (el.nodeType === 1 && el.matches('script,style')) return;
      var ls;
      if (enLigne) ls = etiquetteEnLigne(el) || [];
      else {
        var item = el.matches('.corr-item,.correction-item');
        ls = etiquettesEnfant(el, ol && el.tagName === 'LI' ? k++ : 0, ol && el.tagName === 'LI' ? ol : null);
        if (item) { items++; if (!ls.length) itemsSans++; }
      }
      /* même étiquette juste avant (« Question 2a », « Question 2b ») : même morceau */
      if (ls.length && cur && ls.length === 1 && cur.ls[cur.ls.length - 1] === ls[0]) { cur.els.push(el); return; }
      if (ls.length) { cur = { ls: ls, els: [el], tete: el }; morceaux.push(cur); }
      else if (cur) cur.els.push(el);
      else avant.push(el);
    });
    if (enLigne) morceaux.forEach(function (m) {           // pas de <br> qui traîne en fin de morceau
      while (m.els.length > 1) {
        var d = m.els[m.els.length - 1];
        if (d.nodeType === 1 && d.tagName === 'BR' || d.nodeType === 3 && !d.textContent.trim()) m.els.pop();
        else break;
      }
    });
    return { cont: cont, morceaux: morceaux, avant: avant, items: items, itemsSans: itemsSans, enLigne: !!enLigne };
  }
  /* La correction peut ranger ses morceaux dans un bloc intérieur
     (« .methode » avec une ligne par question…) : on cherche le bloc
     dont les enfants portent le plus d'étiquettes différentes. */
  function morceauxCorrection(carte) {
    var c = carte.querySelector('.correction'); if (!c) return null;
    var cont = c.querySelector('.correction-content') || c;
    var score = function (d) { var t = []; d.morceaux.forEach(function (m) { t = t.concat(m.ls); }); return new Set(t).size; };
    var top = decoupe(cont), sTop = score(top), autres = [];
    top.racine = cont;
    var lieux = [];
    Array.prototype.forEach.call(cont.querySelectorAll('div,section,ol,ul,span,p'), function (el) {
      if (el.closest('svg,table,.katex') || el.children.length < 2) return;
      if (!el.closest('.corr-item,.correction-item') && !el.matches('p')) lieux.push([el, false]);
      var n = 0; Array.prototype.forEach.call(el.children, function (c) { if (etiquetteEnLigne(c)) n++; });
      if (n >= 2) lieux.push([el, true]);
    });
    if (cont.children.length >= 2) {
      var n0 = 0; Array.prototype.forEach.call(cont.children, function (c) { if (etiquetteEnLigne(c)) n0++; });
      if (n0 >= 2) lieux.push([cont, true]);
    }
    lieux.forEach(function (lieu) {
      var el = lieu[0], d = decoupe(el, lieu[1]), sc = score(d);
      if (sc < 2 || sc <= sTop) return;
      /* ce qui entoure le bloc : avant → premier morceau, après → dernier ;
         chaque morceau sera remis dans une copie vide des blocs parents
         pour garder la mise en forme de la page */
      var avant = [], apres = [], n = el, chaine = [];
      while (n !== cont) {
        var p = n.parentElement, kids = Array.prototype.slice.call(p.children), i = kids.indexOf(n);
        avant = kids.slice(0, i).concat(avant); apres = apres.concat(kids.slice(i + 1));
        chaine.unshift(n); n = p;
      }
      /* refusé si une autre étiquette traîne autour (sous-questions d'une question…) */
      var etiqAutour = avant.concat(apres).some(function (e) {
        return etiquettesEnfant(e, 0, null).length || Array.prototype.some.call(e.querySelectorAll('.corr-item,.correction-item,.part-title,p,div'), function (x) { return etiquettesEnfant(x, 0, null).length; });
      });
      if (etiqAutour) return;
      d.avant = avant.concat(d.avant); d.apres = apres; d.chaine = chaine; d.racine = cont; d.sc = sc;
      autres.push(d);
    });
    autres.sort(function (a, b) { return b.sc - a.sc; });
    return [top].concat(autres);
  }
  /* Enveloppe les éléments d'un morceau dans les copies vides des blocs parents */
  function habille(mc, els) {
    if (!mc.chaine || !mc.chaine.length) return els;
    var dedans = els.filter(function (e) { return mc.cont.contains(e); });
    var dehors = els.filter(function (e) { return dedans.indexOf(e) < 0; });
    if (!dedans.length) return els;
    var racine = null, bout = null;
    mc.chaine.forEach(function (b) {
      var copie = b.cloneNode(false); copie.removeAttribute('id');
      if (bout) bout.appendChild(copie); else racine = copie;
      bout = copie;
    });
    dedans.forEach(function (e) { bout.appendChild(e); });
    var i0 = els.indexOf(dedans[0]);
    var avantD = dehors.filter(function (e) { return els.indexOf(e) < i0; });
    var apresD = dehors.filter(function (e) { return els.indexOf(e) > i0; });
    return avantD.concat([racine], apresD);
  }

  /* ---------- Repérage des questions dans l'énoncé ---------- */
  function enonceDe(carte) {
    return carte.querySelector('.exercise-content,.ex-content,.exercice-content,.exo-content,.exercise-body,.ex-body') || carte;
  }
  var EXCLUS = '.exercise-header,.ex-header,.seen-badge,.mi,.hints-section,.btn-row,.hint-item,svg,table,script,style,.katex,.cq-row,.cq-panel,.cq-bar,.correction,canvas,select,option,input,textarea,button';
  function questionsEnonce(carte, genreVoulu) {
    var cont = enonceDe(carte);
    var marques = [];
    /* <li> d'une liste numérotée (sans étiquette écrite) */
    Array.prototype.forEach.call(cont.querySelectorAll('ol'), function (ol) {
      if (ol.closest(EXCLUS)) return;
      var type = (ol.getAttribute('type') || '').toLowerCase();
      var g = type === 'a' ? 'a' : 'n';
      if (g !== genreVoulu) return;
      var depart = +(ol.getAttribute('start') || 1), k = 0;
      Array.prototype.forEach.call(ol.children, function (li) {
        if (li.tagName !== 'LI') return;
        var n = depart + k++;
        marques.push({ el: li, l: g === 'a' ? String.fromCharCode(96 + n) : String(n), li: true });
      });
    });
    Array.prototype.forEach.call(cont.querySelectorAll('*'), function (el) {
      if (el.closest(EXCLUS) || el.tagName === 'LI' && el.parentElement.tagName === 'OL') return;
      var ls = etiquettes(el);
      if (ls.length !== 1 || genre(ls[0]) !== genreVoulu) return;
      marques.push({ el: el, l: ls[0] });
    });
    if (!marques.length) return null;
    /* bloc d'une question : le plus grand ancêtre qui ne contient
       aucune marque d'une autre étiquette */
    function autre(p, l) { return marques.some(function (m) { return m.l !== l && p !== m.el && p.contains(m.el); }); }
    /* un conteneur qui commence par « a) » mais contient aussi « b) » n'est pas une question */
    marques = marques.filter(function (m) { return !autre(m.el, m.l); });
    var blocs = [];
    marques.forEach(function (m) {
      var b = m.el;
      while (b.parentElement && b.parentElement !== cont && !autre(b.parentElement, m.l)) b = b.parentElement;
      if (b.parentElement === cont && !autre(cont, m.l)) return;   // une seule question : pas de découpe
      if (!blocs.some(function (x) { return x.el === b; })) blocs.push({ el: b, l: m.l, li: !!m.li && b === m.el });
    });
    blocs.sort(function (a, b) { return a.el.compareDocumentPosition(b.el) & 4 ? -1 : 1; });
    /* blocs imbriqués : on ne garde que les plus extérieurs */
    blocs = blocs.filter(function (x) { return !blocs.some(function (y) { return y !== x && y.el.contains(x.el); }); });
    return { cont: cont, blocs: blocs };
  }

  /* ---------- Association ---------- */
  function associe(carte) {
    var cands = morceauxCorrection(carte);
    if (!cands) return null;
    for (var i = 0; i < cands.length; i++) {
      var r = associeAvec(carte, cands[i]);
      if (r) return r;
    }
    return null;
  }
  function associeAvec(carte, mc) {
    var ms = mc.morceaux;
    /* corrections sans étiquettes : .correction-item dans l'ordre */
    if (!ms.length && mc.items >= 2 && mc.items === mc.itemsSans) {
      var qn = questionsEnonce(carte, 'n');
      if (!qn || qn.blocs.length !== mc.items) return null;
      var its = Array.prototype.filter.call(mc.cont.children, function (e) { return e.matches('.corr-item,.correction-item'); });
      ms = its.map(function (e, i) { return { ls: [qn.blocs[i].l], els: [e], tete: e }; });
      var k = 0; mc.avant = [];
      Array.prototype.forEach.call(mc.cont.children, function (e) {
        if (e.matches('.corr-item,.correction-item')) k++;
        else if (k) ms[k - 1].els.push(e); else mc.avant.push(e);
      });
    }
    if (ms.length < 1) return null;
    var toutes = [];
    ms.forEach(function (m) { toutes = toutes.concat(m.ls); });
    if (toutes.length < 2) return null;
    var g = genre(toutes[0]);
    if (toutes.some(function (l) { return genre(l) !== g; })) return null;
    if (new Set(toutes).size !== toutes.length) return null;
    var qe = questionsEnonce(carte, g);
    if (!qe || qe.blocs.length !== toutes.length) return null;
    var ordre = qe.blocs.map(function (b) { return b.l; });
    var attendu = toutes.slice();
    if (ordre.join('|') !== attendu.join('|')) return null;
    if (mc.avant.length) ms[0].els = mc.avant.concat(ms[0].els);
    if (mc.apres && mc.apres.length) ms[ms.length - 1].els = ms[ms.length - 1].els.concat(mc.apres);
    var parL = {};
    ms.forEach(function (m) { m.mc = mc; m.ls.forEach(function (l) { parL[l] = m; }); });
    return qe.blocs.map(function (b) { return { bloc: b, morceau: parL[b.l] }; });
  }

  /* ---------- Outils ---------- */
  var large = window.matchMedia('(min-width: 760px)');
  var toutes = [];      // questions préparées
  var fin;

  function texteSimple(el, sansEtiquette) {
    var c = el.cloneNode(true);
    if (sansEtiquette && c.firstElementChild && RX_NU.test(norm(c.firstElementChild.textContent))) c.firstElementChild.remove();
    /* racines carrées dessinées (svg.sq, « racine carrée de 25 ») : réécrites en formule, \(\sqrt{25}\) */
    c.querySelectorAll('svg.sq[aria-label]').forEach(function (x) {
      x.replaceWith('\\(\\sqrt{' + x.getAttribute('aria-label').replace('racine carrée de ', '').replace(',', '{,}') + '}\\)');
    });
    c.querySelectorAll('.mi,.mi-goto,.katex-mathml,.cq-row,.cq-panel,.cq-bar,.hints-section,.btn-row,script,style,svg,table,button').forEach(function (x) { x.remove(); });
    var t = norm(c.textContent).replace(/\s+/g, ' ').trim();
    if (sansEtiquette) t = t.replace(RX_L, '').trim();
    return coupe(t);
  }
  function coupe(t) {
    if (t.length <= 110) return t;
    var c2 = t.slice(0, 107).replace(/\s+\S*$/, '');
    var o = c2.lastIndexOf('\\('), f = c2.lastIndexOf('\\)');
    if (o > f) c2 = c2.slice(0, o).replace(/\s+$/, '');   // ne pas couper une formule en deux
    return c2 + '…';
  }
  function numeroExercice(carte, k) {
    var h = carte.querySelector('.exercise-title,h2,h3');
    var m = h && h.textContent.match(/(\d+)/);
    return m ? +m[1] : k + 1;
  }
  function math(el) {
    if (window.renderMathInElement) try {
      renderMathInElement(el, { delimiters: [{ left: '\\(', right: '\\)', display: false }, { left: '\\[', right: '\\]', display: true }, { left: '$$', right: '$$', display: true }], throwOnError: false });
    } catch (e) {}
  }
  function texteClair(el) {
    var m = getComputedStyle(el).color.match(/\d+(\.\d+)?/g); if (!m) return false;
    return (0.299 * m[0] + 0.587 * m[1] + 0.114 * m[2]) / 255 > 0.6;
  }
  function enGrille(el) {
    var p = el.parentElement; if (!p) return false;
    var s = getComputedStyle(p);
    if (s.display.indexOf('grid') >= 0) return true;
    return s.display.indexOf('flex') >= 0 && s.flexDirection.indexOf('row') === 0;
  }
  function htmlBilan(cle) {
    return '<div class="cq-bilan"><span>Compare avec ton cahier :</span>' +
      '<button type="button" class="cq-ok" id="cqok-' + cle + '" data-e="ok" aria-pressed="false">✓ J\'ai réussi</button>' +
      '<button type="button" class="cq-rev" id="cqrev-' + cle + '" data-e="revoir" aria-pressed="false">↻ À revoir</button></div>';
  }
  function nouveauPanneau(q, contenu, titre) {
    var panel = document.createElement('div'); panel.className = 'cq-panel';
    var inner = document.createElement('div'); var box = document.createElement('div'); box.className = 'cq-box';
    if (titre) box.insertAdjacentHTML('beforeend', '<p class="cq-qt">' + titre + '</p>');
    var cc = document.createElement('div'); cc.className = 'correction-content cq-cc';   // garde la mise en forme de la page
    contenu.forEach(function (n) { cc.appendChild(n); });
    box.appendChild(cc);
    box.insertAdjacentHTML('beforeend', htmlBilan(q.cle));
    inner.appendChild(box); panel.appendChild(inner);
    q.panel = panel; q.box = box;
    Array.prototype.forEach.call(box.querySelectorAll('.cq-bilan button'), function (x) {
      x.addEventListener('click', function (e) {
        var etat = x.dataset.e;
        /* Rejeu de sauvegarde.js : un ancien « J'ai réussi » ne doit pas masquer une question
           qui est de nouveau à refaire (révision espacée). */
        if (!e.isTrusted) {
          var notes = notesFiche();
          if (q.cle in notes) etat = notes[q.cle] ? 'ok' : 'revoir';     // le dernier vrai clic l'emporte
          var m = (lire()[PAGE] || { q: {} }).q[q.cle];
          if (etat === 'ok' && m && (estDue(m) || (!m.e && notes[q.cle] !== 1))) etat = 'revoir';
        }
        poseEtat(q, etat, e.isTrusted ? 'clic' : 'rejeu');
        if (e.isTrusted) noter(clesDe(toutes), q.cle, etat);
      });
    });
    return panel;
  }
  function nouvellePastille(q, aria) {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'cq-pill'; b.id = 'cqb-' + q.cle;
    b.setAttribute('aria-expanded', 'false');
    b.setAttribute('aria-label', aria);
    b.innerHTML = '<span class="cq-ico" aria-hidden="true">✓</span><span class="cq-lab">Correction</span><span class="cq-chev" aria-hidden="true">▼</span>';
    b.addEventListener('click', function () { montre(q, b.getAttribute('aria-expanded') !== 'true'); });
    return b;
  }
  function nouvelleNote() {
    var note = document.createElement('div'); note.className = 'cq-note'; note.setAttribute('role', 'status');
    note.textContent = /1erespe_/.test(location.pathname) ? 'Pas clair ? Relis cette partie de la leçon, puis réessaie demain.' : 'Pas clair ? Demande à ton prof.';   // 1re spé : pour des élèves sans prof
    return note;
  }
  function placeApres(ref, noeuds) {
    var p = ref.parentNode, s = ref.nextSibling;
    noeuds.forEach(function (n) { p.insertBefore(n, s); });
  }
  /* Fin d'une question écrite « à plat » : on avance sur les éléments
     frères (figure, lignes de réponse…) jusqu'à la question suivante. */
  function finDeBloc(b, blocs) {
    var e = b, n = b.nextElementSibling;
    while (n && !blocs.some(function (x) { return x.el === n || n.contains(x.el); }) &&
           !n.matches('.mi,.hints-section,.btn-row,.correction,.cq-row,.cq-bar,.cq-panel,h2,h3,h4,.part-title,script,style')) { e = n; n = n.nextElementSibling; }
    return e;
  }

  /* Diagnostic pour les vérifications automatiques (window.__melCorrDebug) */
  function diag(carte) {
    var cs = morceauxCorrection(carte), mc = cs && cs.sort(function (a, b) { return (b.sc || 0) - (a.sc || 0); })[0], qn = questionsEnonce(carte, 'n'), qa = questionsEnonce(carte, 'a');
    return { corr: mc ? mc.morceaux.map(function (m) { return m.ls.join('+'); }) : null, items: mc && mc.items, sans: mc && mc.itemsSans,
      qn: qn ? qn.blocs.map(function (b) { return b.l; }) : null, qa: qa ? qa.blocs.map(function (b) { return b.l; }) : null };
  }

  /* ---------- Mise en place ---------- */
  function init() {
    if (document.body.getAttribute('data-cq') === 'non') { suivreAutrement(); return; }
    document.head.appendChild(Object.assign(document.createElement('style'), { textContent: css }));
    var cartes = Array.prototype.slice.call(document.querySelectorAll('.exercise'));
    var audit = [];
    if (cartes[0] && texteClair(cartes[0])) document.documentElement.classList.add('cq-sombre');
    cartes.forEach(function (carte, k) {
      if (!carte.querySelector('.correction')) return;
      var ex = numeroExercice(carte, k), id = carte.id || 'ex' + ex;
      var paires = null;
      try { paires = associe(carte); } catch (e) { paires = null; }
      carte.classList.add('cq-on');
      if (paires) {
        var grille = paires.every(function (p) { return !p.bloc.li; }) && enGrille(paires[0].bloc.el) &&
          paires.every(function (p) { return p.bloc.el.parentElement === paires[0].bloc.el.parentElement; });
        if (grille) prepareGrille(carte, paires, ex, id); else paires.forEach(function (p) { prepareQuestion(carte, p, ex, id, paires); });
        audit.push({ id: id, mode: grille ? 'grille' : 'questions', n: paires.length, l: paires.map(function (p) { return p.bloc.l; }).join(',') });
      } else {
        var dg = window.__melCorrDebug ? diag(carte) : null;
        prepareExercice(carte, ex, id);
        audit.push({ id: id, mode: 'exercice', n: 1, diag: dg });
      }
    });
    /* pour les vérifications automatiques (aucun effet sur la page) */
    window.__melCorrAudit = audit; window.__melCorrQ = toutes;
    if (!toutes.length) { suivreAutrement(); return; }
    /* « Afficher toutes les corrections » et « Tout masquer », en haut de la fiche, agissent aussi sur les corrections rangées ici */
    document.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('[onclick="showAll()"],[onclick="hideAll()"]'); if (!b) return;
      var ouvrir = /show/.test(b.getAttribute('onclick')); toutes.forEach(function (q) { montre(q, ouvrir); });
    });
    construitFin();
    var notes = notesFiche();                   // on retrouve la fiche comme l'élève l'a laissée
    toutes.forEach(function (q) { if (q.cle in notes) poseEtat(q, notes[q.cle] ? 'ok' : 'revoir', false, true); });
    var d = lire()[PAGE];                       // états gardés pour la page « Retravailler »
    /* une question déjà réussie et pas encore à réviser n'est plus affichée « À revoir » */
    if (d) toutes.forEach(function (q) { var x = d.q[q.cle]; if (x && (estDue(x) || (!x.e && notes[q.cle] !== 1))) poseEtat(q, 'revoir', false, true); });
    majFin();
    var garde = function () {
      var e = {};
      toutes.forEach(function (q) { if (q.etat) e[q.cle] = q.etat === 'ok' ? 1 : 0; });
      completer(clesDe(toutes), e);
    };
    garde();
    document.addEventListener('mel-save-fin', garde);       // progression remise par sauvegarde.js
    cible();
    window.addEventListener('hashchange', cible);
  }
  function clesDe(l) { return l.map(function (q) { return q.cle; }); }

  /* ---------- Fiches qui ont leur propre système de correction ---------- */
  function suivreAutrement() {
    var S = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
    var l;
    /* 1. Corrections simplement affichées : on ajoute « J'ai réussi / À revoir » */
    l = S('.ex .corr .cc').map(function (cc) {
      var carte = cc.closest('.ex'), c = cc.closest('.corr');
      return { cle: c.id, carte: carte, zone: cc, corr: c, b: carte.querySelector('.rb[data-target]'), n: '' };
    });
    if (!l.length) l = S('.carte .ouvrir[aria-controls]').map(function (b) {
      var c = document.getElementById(b.getAttribute('aria-controls'));
      return { cle: c.id, carte: b.closest('.carte'), zone: c.querySelector('.boite') || c, corr: c, b: b, n: 'Q' + b.dataset.q };
    });
    if (l.length) { autoEvaluation(l); return; }

    /* 2. Fiches qui gardent elles-mêmes l'état de chaque question : « .question » des feuilles
       à thème (ok / revoir), blocs « #q1-2 » (ok / vue : correction ouverte avant d'avoir réussi) */
    //    (« .repere » : préparation sans « J'ai réussi », comme « Repère les deux triangles » en Thalès)
    l = S('.question:not(.repere)').filter(function (q) { return q.querySelector('.b-corr'); });
    if (!l.length) l = S('[id^="q"]').filter(function (q) { return /^q\d+-\d+$/.test(q.id) && q.querySelector('.b-corr'); });
    if (l.length) {
      recopier(l.map(function (q) { return q.id; }), function () {
        var e = {};
        l.forEach(function (q) { if (q.classList.contains('ok')) e[q.id] = 1; else if (q.matches('.revoir,.vue')) e[q.id] = 0; });
        return e;
      }, true);
      if (typeof window.vide === 'function') verificationAutomatique();
      return;
    }

    /* 3. TP Python : chaque réponse validée affiche un message juste (ok) ou faux (ko) */
    l = S('.qfb,.lfb,.qcm-feedback,.libre-feedback').filter(function (x) { return x.id; });
    if (l.length) {
      recopier(l.map(function (x) { return x.id; }), function () {
        var e = {};
        l.forEach(function (x) { if (x.classList.contains('ok')) e[x.id] = 1; else if (x.classList.contains('ko')) e[x.id] = 0; });
        return e;
      });
      return;
    }

    /* 4. Scratch et tableur : la page vérifie elle-même, exercice par exercice (done[1], done[2]…) */
    if (window.done && (window.TOTAL || (window.EXOS && window.EXOS.length))) {
      l = window.EXOS ? window.EXOS.map(String) : Array.apply(null, Array(window.TOTAL)).map(function (_, i) { return String(i + 1); });
      recopier(l, function () {
        var e = {};
        l.forEach(function (n) { if (window.done[n]) e[n] = 1; });
        return e;
      });
      return;
    }

    /* 5. Rien à corriger (défi avec indices…) : la fiche compte dès qu'elle est ouverte */
    ecrireFiche(0, {});
  }

  /* Recopie l'état affiché par la page : au chargement, après le rejeu de sauvegarde.js et après
     chaque action. exact : la page garde elle-même ses réponses, on la suit à la lettre (même
     quand l'élève recommence) ; sinon on ne retire jamais une réussite déjà notée. */
  function recopier(cles, lireEtats, exact) {
    var maj = function () {
      var e = lireEtats();
      if (exact && !window.__melSaveRejeu) { ecrireFiche(cles.length, e); return; }
      var q = notesFiche(), r = {};
      cles.forEach(function (c) { if (c in e) r[c] = e[c]; else if (c in q) r[c] = q[c]; });
      ecrireFiche(cles.length, r);
    };
    var bientot = function () { setTimeout(maj, 0); setTimeout(maj, 900); };     // certaines vérifications sont animées
    maj();
    document.addEventListener('mel-save-fin', maj);
    ['click', 'change', 'keyup', 'pointerup'].forEach(function (t) { document.addEventListener(t, bientot); });
    window.addEventListener('pagehide', maj);
  }

  /* Fiches de fonctions : la page vérifie les réponses et annonce « mel-question ». Une question dont
     la correction a été regardée avant d'avoir trouvé rejoint « Retravailler », comme un « À revoir ». */
  function verificationAutomatique() {
    var enonce = function (q) {
      var c = (q.querySelector('.q-enonce') || q).cloneNode(true);
      c.querySelectorAll('.mi,.mi-goto,.correction,.feedback,button,input,svg,table').forEach(function (x) { x.remove(); });
      c.querySelectorAll('.katex').forEach(function (k) {
        var t = k.querySelector('annotation');
        k.replaceWith(t ? '\\(' + t.textContent.replace(/\\htmlClass\{\w+\}\{([^{}]*)\}/g, '$1') + '\\)' : k.textContent);
      });
      return coupe(c.textContent.replace(/\s+/g, ' ').trim());
    };
    document.addEventListener('mel-question', function (e) {
      var q = document.getElementById(e.detail.id), m = e.detail.id.match(/^q(\d+)-(\d+)$/);
      memoriser({ cle: q.id, info: { ex: +m[1], n: 'Q' + m[2], texte: enonce(q) } }, e.detail.etat);
    });
    var vise = function () {                      // arrivée depuis « Retravailler »
      var m = location.hash.match(/^#cq-(q(\d+-\d+))$/), q = m && document.getElementById(m[1]);
      if (!q) return;
      if (window.MelRetravailler.due(q.id)) {
        window.vide(m[2]);
        window.message(m[2], 'info', 'Refais cette question, sans regarder la correction.');
      }
      setTimeout(function () { q.scrollIntoView({ block: 'center', behavior: 'smooth' }); }, 80);
    };
    vise(); window.addEventListener('hashchange', vise);
  }

  function autoEvaluation(l) {
    document.head.appendChild(Object.assign(document.createElement('style'), { textContent: css }));
    var notes = notesFiche(), cles = clesDe(l), etats = {};
    var ouverte = function (q) { return q.corr.classList.contains('show'); };
    var suivi = function (carte) {
      var qs = l.filter(function (q) { return q.carte === carte; }), z = carte.querySelector('.cq-suivi');
      if (!z) { z = document.createElement('p'); z.className = 'cq-suivi'; z.setAttribute('role', 'status'); qs[0].corr.parentNode.insertBefore(z, qs[0].corr); }
      z.innerHTML = qs.filter(function (q) { return etats[q.cle]; }).map(function (q) {
        var ok = etats[q.cle] === 'ok';
        return '<span class="' + (ok ? 'v' : 'o') + '">' + (ok ? '✓' : '↻') + ' ' + (q.n ? 'Question ' + q.n.slice(1) + ' : ' : '') + (ok ? 'réussi' : 'à revoir') + '</span>';
      }).join('');
    };
    var titreDe = function (carte, h) {           // « Simplifier », pour la page « Retravailler »
      var t = carte.querySelector('.tr');
      if (t) return Array.prototype.map.call(t.children, function (x) { return x.textContent.trim(); }).join(' · ');
      return ((h || carte).textContent || '').replace(/\s+/g, ' ').trim();
    };
    var pose = function (q, etat) {
      if (etat) etats[q.cle] = etat; else delete etats[q.cle];
      Array.prototype.forEach.call(q.zone.querySelectorAll('.cq-bilan button'), function (y) { y.setAttribute('aria-pressed', y.dataset.e === etat); });
      suivi(q.carte);
    };
    l.forEach(function (q) {
      var h = q.carte.querySelector('h2,h3,.et'), m = h && h.textContent.match(/(\d+)/);
      q.info = { ex: m ? +m[1] : (+(q.cle.match(/\d+/) || [1])[0]), n: q.n, texte: coupe(titreDe(q.carte, h)) };
      q.zone.insertAdjacentHTML('beforeend', htmlBilan(q.cle));
      Array.prototype.forEach.call(q.zone.querySelectorAll('.cq-bilan button'), function (x) {
        x.addEventListener('click', function (e) {
          var etat = x.dataset.e;
          if (!e.isTrusted) { var n = notesFiche(); if (q.cle in n) etat = n[q.cle] ? 'ok' : 'revoir'; }
          pose(q, etat);
          if (e.isTrusted) {
            memoriser(q, etat); noter(cles, q.cle, etat);
            setTimeout(function () { if (ouverte(q)) { q.b.click(); q.b.focus({ preventScroll: true }); q.carte.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } }, 350);
          } else if (ouverte(q)) q.b.click();
        });
      });
      if (q.cle in notes) pose(q, notes[q.cle] ? 'ok' : 'revoir');
    });
    var garde = function () {
      var e = {};
      cles.forEach(function (c) { if (etats[c]) e[c] = etats[c] === 'ok' ? 1 : 0; });
      completer(cles, e);
    };
    garde();
    document.addEventListener('mel-save-fin', garde);
    /* « Recommencer » propre à la fiche (elle vient d'effacer sa mémoire) */
    var rec = document.getElementById('recom');
    if (rec) rec.addEventListener('click', function () {
      if (localStorage.getItem('mathenlarge-' + NOM_FICHE.replace(/\.html$/, ''))) return;      // l'élève a annulé
      l.forEach(function (q) { pose(q, null); });
      ecrireFiche(cles.length, {});
    });
    /* Arrivée depuis « Retravailler » */
    var vise = function () {
      var m = location.hash.match(/^#cq-(.+)$/), q = m && l.filter(function (x) { return x.cle === decodeURIComponent(m[1]); })[0];
      if (q) setTimeout(function () { q.carte.scrollIntoView({ block: 'start', behavior: 'smooth' }); }, 80);
    };
    vise(); window.addEventListener('hashchange', vise);
  }

  function base(carte, ex, id, l, el, texte) {
    var q = { carte: carte, el: el, etat: null, l: l };
    q.cle = id + '-' + (l || 'tout');
    q.info = { ex: ex, n: l ? affiche(l) : '', texte: texte };
    toutes.push(q);
    return q;
  }

  /* Une pastille sous chaque question */
  function prepareQuestion(carte, p, ex, id, paires) {
    var b = p.bloc, q = base(carte, ex, id, b.l, b.el, texteSimple(b.el, true));
    var row = document.createElement('div'); row.className = 'cq-row';
    var pill = nouvellePastille(q, 'Correction de la question ' + affiche(b.l));
    var note = nouvelleNote();
    row.appendChild(pill); row.appendChild(note);
    var panel = nouveauPanneau(q, contenuMorceau(p.morceau));
    if (p.morceau.ls.length === 1) marqueTitre(p.morceau);
    q.b = pill; q.note = note; q.row = row;
    if (b.li) {
      b.el.appendChild(row); b.el.appendChild(panel);
      var place = function () {
        if (large.matches) { row.classList.add('cq-side'); b.el.insertBefore(row, b.el.firstChild); }
        else { row.classList.remove('cq-side'); b.el.insertBefore(row, panel); }
      };
      place();
      if (large.addEventListener) large.addEventListener('change', place); else if (large.addListener) large.addListener(place);
    } else {
      placeApres(finDeBloc(b.el, paires.map(function (x) { return x.bloc; })), [row, panel]);
    }
  }
  /* Morceau commun à plusieurs questions (« Questions 2 et 3 ») :
     la première le reçoit, les suivantes une copie. */
  function contenuMorceau(m) {
    if (!m.pris) { m.pris = true; return habille(m.mc, m.els.slice()); }
    return m.els.map(function (e) { return e.cloneNode(true); });
  }
  /* Le titre « 2. … » d'un morceau est masqué : la question est juste au-dessus */
  function marqueTitre(m) {
    var t = m.tete;
    if (t.matches('.corr-item,.correction-item')) { var n = t.querySelector('.num'); if (n && t.firstElementChild === n) n.classList.add('cq-titre'); }
    else if (t.matches('.part-title,h3,h4,h5') || (t.children.length === 0 && norm(t.textContent).trim().length < 60) ||
             (t.firstElementChild && t.firstElementChild.matches('strong,b') && norm(t.textContent).trim() === norm(t.firstElementChild.textContent).trim())) t.classList.add('cq-titre');
  }

  /* Questions en grille : une rangée « Correction : a b c » */
  function prepareGrille(carte, paires, ex, id) {
    var grilleEl = paires[0].bloc.el.parentElement;
    var bar = document.createElement('div'); bar.className = 'cq-bar';
    bar.innerHTML = '<span class="cq-bar-lab"><span class="cq-ico" aria-hidden="true">✓</span>Correction :</span>';
    var note = nouvelleNote();
    var panneaux = [];
    paires.forEach(function (p) {
      var b = p.bloc, q = base(carte, ex, id, b.l, b.el, texteSimple(b.el, true));
      var chip = document.createElement('button'); chip.type = 'button'; chip.className = 'cq-chip'; chip.id = 'cqb-' + q.cle;
      chip.textContent = b.l; chip.setAttribute('aria-expanded', 'false');
      chip.setAttribute('aria-label', 'Correction de ' + affiche(b.l));
      chip.addEventListener('click', function () {
        var ouvrir = chip.getAttribute('aria-expanded') !== 'true';
        if (ouvrir) q.groupe.forEach(function (x) { if (x !== q) montre(x, false); });
        montre(q, ouvrir);
      });
      bar.appendChild(chip);
      q.b = chip; q.note = note; q.row = bar; q.puce = true;
      panneaux.push(nouveauPanneau(q, contenuMorceau(p.morceau)));
      q.groupe = [];
    });
    bar.appendChild(note);
    var grp = toutes.slice(-paires.length);
    grp.forEach(function (q) { q.groupe = grp; });
    placeApres(grilleEl, [bar].concat(panneaux));
  }

  /* Pas de découpe sûre : une pastille pour tout l'exercice */
  function prepareExercice(carte, ex, id) {
    var corr = carte.querySelector('.correction');
    var cont = corr.querySelector('.correction-content') || corr;
    var enonce = enonceDe(carte);
    var q = base(carte, ex, id, null, enonce, texteSimple(enonce));
    var row = document.createElement('div'); row.className = 'cq-row';
    var pill = nouvellePastille(q, 'Correction de l\'exercice ' + ex);
    var note = nouvelleNote();
    row.appendChild(pill); row.appendChild(note);
    var panel = nouveauPanneau(q, Array.prototype.slice.call(cont.childNodes));
    q.b = pill; q.note = note; q.row = row;
    corr.parentNode.insertBefore(row, corr);
    corr.parentNode.insertBefore(panel, corr);
  }

  function libelle(q, ouvert) {
    if (ouvert) return 'Masquer';
    return q.etat === 'ok' ? 'Réussi' : q.etat === 'revoir' ? 'À revoir' : 'Correction';
  }
  function montre(q, ouvert) {
    q.b.setAttribute('aria-expanded', ouvert);
    q.panel.classList.toggle('open', ouvert);
    if (!q.puce) {
      q.b.querySelector('.cq-lab').textContent = libelle(q, ouvert);
      q.b.querySelector('.cq-ico').textContent = !ouvert && q.etat === 'revoir' ? '↻' : '✓';
      q.note.classList.toggle('on', !ouvert && q.etat === 'revoir');
    } else {
      q.note.classList.toggle('on', q.groupe.some(function (x) { return x.etat === 'revoir' && x.b.getAttribute('aria-expanded') !== 'true'; }));
    }
    if (ouvert) {
      if (!q.box.__math) { math(q.box); q.box.__math = true; }
      var r = q.carte.querySelector('.cq-refais'); if (r) r.remove();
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
    if (!sansMemoire && parClic !== 'rejeu') memoriser(q, etat);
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
    if (rb) {
      var x = window.scrollX, y = window.scrollY, avant = rb.textContent;
      try { rb.click(); if (rb.textContent !== avant) rb.click(); } catch (e) {}
      window.scrollTo(x, y);
    }
    carte.classList.add('seen');
  }

  /* ---------- Bilan de fin de fiche ---------- */
  function construitFin() {
    fin = document.createElement('section'); fin.className = 'cq-fin'; fin.hidden = true;
    fin.setAttribute('aria-live', 'polite');
    fin.addEventListener('click', function (e) {     // même lien cliqué deux fois : pas de « hashchange »
      var a = e.target.closest('a[href^="#cq-"]');
      if (a && location.hash === a.getAttribute('href')) { e.preventDefault(); cible(); }
    });
    var der = document.querySelectorAll('.exercise.cq-on'); der = der[der.length - 1];
    der.parentNode.insertBefore(fin, der.nextSibling);
  }
  function nom(q) { return 'Ex ' + q.info.ex + (q.info.n ? ' · ' + q.info.n : ''); }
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
        return '<a href="#cq-' + q.cle + '" title="' + q.info.texte.replace(/&/g, '&amp;').replace(/"/g, '&quot;') + '">' + nom(q) + '</a>';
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
    var cle = decodeURIComponent(m[1]);
    var q = toutes.filter(function (x) { return x.cle === cle; })[0]; if (!q) return;
    montre(q, false);
    var ancien = q.carte.querySelector('.cq-refais'); if (ancien) ancien.remove();
    var r = document.createElement('div'); r.className = 'cq-refais';
    r.textContent = '✏️ Refais ' + (q.l ? (q.puce ? 'la question ' + q.l + (/^\d+$/.test(q.l) ? '' : ')') : 'cette question') : 'cet exercice') +
      ' dans ton cahier, puis ouvre la correction pour comparer.';
    q.row.parentNode.insertBefore(r, q.row);
    var vise = q.puce ? q.row : q.el;
    vise.classList.remove('cq-cible'); void vise.offsetWidth; vise.classList.add('cq-cible');
    if (q.puce) { q.el.classList.remove('cq-cible'); void q.el.offsetWidth; q.el.classList.add('cq-cible'); }
    setTimeout(function () { (q.l ? q.el : q.row).scrollIntoView({ block: 'center', behavior: 'smooth' }); }, 60);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
