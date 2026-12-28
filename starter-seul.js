/*
 * starter-seul.js — « Je m'entraîne seul » sur les fiches « Le Starter ».
 *
 * Chargé par starter-chrono.js. Rien ne change en classe : tout est caché
 * tant que l'élève n'a pas touché le bouton. Une fois activé :
 *   - après avoir dévoilé une réponse, l'élève dit « J'ai réussi » ou « À revoir » ;
 *   - un petit bilan se remplit au fur et à mesure ;
 *   - les questions « À revoir » partent dans « Retravailler » (même mémoire
 *     et mêmes délais que les fiches : 2, 7 puis 21 jours, voir corrections.js).
 * Tout reste sur l'appareil. Les éléments ajoutés portent la classe
 * mel-save-ui : sauvegarde.js les ignore.
 */
(function () {
  'use strict';
  if (window.__starterSeul || typeof cards === 'undefined' || typeof Q === 'undefined') return;
  window.__starterSeul = true;

  var CLE = 'mel-retravailler', DELAIS = [2, 7, 21], JOUR = 86400000;
  var PAGE = location.pathname.split('/').pop() || 'index.html';
  var rangee = document.getElementById('reset'), actif = false, etat = {};
  if (!rangee) return;

  function lire(c, d) { try { return JSON.parse(localStorage.getItem(c)) || d; } catch (e) { return d; } }
  function ecrire(c, v) { try { localStorage.setItem(c, JSON.stringify(v)); } catch (e) {} }
  function dans(j) { var m = new Date(); m.setHours(0, 0, 0, 0); return m.getTime() + j * JOUR; }

  /* ---------- Mémoire partagée avec « Retravailler » ---------- */
  function enTexte(html) {
    var d = document.createElement('div');
    d.innerHTML = String(html).replace(/<br\s*\/?>/gi, ' ').replace(/\$\$([\s\S]*?)\$\$/g, ' $$$1$$ ').replace(/<table[\s\S]*?<\/table>/gi, ' (tableau) ').replace(/<svg[\s\S]*?<\/svg>/gi, ' ');
    var t = (d.textContent || '').replace(/\s+/g, ' ').trim();
    if (t.length > 170) {                               // on ne coupe jamais au milieu d'une formule
      var c = t.slice(0, 160); if ((c.match(/\$/g) || []).length % 2) c = c.slice(0, c.lastIndexOf('$'));
      t = c.replace(/\s+\S*$/, '') + '…';
    }
    return t;
  }
  function memoriser(i, choix) {
    var d = lire(CLE, {}), p = d[PAGE], cle = 'st' + (i + 1), x;
    if (choix === 'revoir') {
      if (!p) p = d[PAGE] = { q: {} };
      var m = PAGE.match(/^(6eme|5eme|4eme|3eme|2nde|1ere)/);
      p.titre = (typeof TITRE === 'string' ? TITRE : 'Le Starter').replace(/&amp;/g, '&');
      p.niveau = m ? { '6eme': '6e', '5eme': '5e', '4eme': '4e', '3eme': '3e', '2nde': '2nde', '1ere': '1re' }[m[1]] : '';
      p.maj = Date.now();
      p.q[cle] = { ex: i + 1, n: Q[i].t || '', texte: enTexte(Q[i].e), t: Date.now(), e: 0, du: dans(DELAIS[0]) };
      ecrire(CLE, d);
      return 'Je te la reproposerai dans 2 jours, sur la page « Retravailler ».';
    }
    x = p && p.q[cle];
    if (!x) return '';
    if (x.du && Date.now() < x.du) {
      if (x.e === 0 && x.t && Date.now() - x.t < 60000) {  // l'élève s'était trompé de bouton
        delete p.q[cle]; if (!Object.keys(p.q).length) delete d[PAGE]; ecrire(CLE, d); return '';
      }
      return 'Bien ! Je te la repropose quand même plus tard, pour vérifier que c\'est solide.';
    }
    var e = (x.e || 0) + 1, msg;
    if (e >= DELAIS.length) { delete p.q[cle]; msg = 'Réussie trois fois, à plusieurs jours d\'écart : cette question est acquise !'; }
    else { x.e = e; x.du = dans(DELAIS[e]); x.ok = Date.now(); msg = 'Bravo ! Elle reviendra dans ' + DELAIS[e] + ' jours.'; }
    if (!Object.keys(p.q).length) delete d[PAGE];
    ecrire(CLE, d);
    return msg;
  }

  /* ---------- Style ---------- */
  var st = document.createElement('style');
  st.textContent =
    '.ss-choix{display:none;gap:8px;margin-top:10px}' +
    'html.st-seul .card.done .ss-choix{display:flex}' +
    '.ss-choix button{flex:1;min-height:44px;padding:6px 8px;border-radius:11px;border:1.5px solid var(--line);background:var(--paper);color:var(--ink);font:600 .88rem/1.15 "DM Sans",sans-serif;cursor:pointer}' +
    '.ss-choix button:hover{border-color:var(--muted)}' +
    '.ss-choix button:focus-visible{outline:2px solid var(--teal);outline-offset:2px}' +
    '.ss-choix .oui[aria-pressed="true"]{background:#2f7d5b;border-color:#2f7d5b;color:#fff}' +
    '.ss-choix .non[aria-pressed="true"]{background:#a8571a;border-color:#a8571a;color:#fff}' +
    '#ssBilan{display:none;margin-top:12px;padding:12px 14px;border-radius:12px;background:var(--chip);color:var(--ink);font-size:.95rem;line-height:1.45}' +
    'html.st-seul #ssBilan{display:block}' +
    '#ssBilan b{font-family:"Fraunces",serif;font-size:1.1rem}' +
    '#ssBilan .jauge{display:flex;gap:4px;margin:8px 0 4px}' +
    '#ssBilan .jauge i{flex:1;height:8px;border-radius:5px;background:var(--line)}' +
    '#ssBilan .jauge i.oui{background:#2f7d5b}#ssBilan .jauge i.non{background:#c9742c}' +
    '#ssBilan a{color:inherit;font-weight:700}' +
    '#ssBouton[aria-pressed="true"]{border-color:var(--teal);box-shadow:inset 0 0 0 1px var(--teal)}' +
    '.card.ss-cible{outline:3px solid var(--teal);outline-offset:3px}' +
    '@media print{.ss-choix,#ssBilan,#ssBouton{display:none!important}}';
  document.head.appendChild(st);

  /* ---------- Bouton et bilan ---------- */
  var b = document.createElement('button');
  b.type = 'button'; b.id = 'ssBouton'; b.className = 'btn mel-save-ui';
  b.textContent = 'Je m\'entraîne seul';
  b.title = 'Note tes réussites et garde les questions ratées pour les refaire plus tard';
  b.setAttribute('aria-pressed', 'false');
  rangee.insertAdjacentElement('afterend', b);
  var bilan = document.createElement('div');
  bilan.id = 'ssBilan'; bilan.className = 'mel-save-ui'; bilan.setAttribute('aria-live', 'polite');
  rangee.parentNode.insertAdjacentElement('afterend', bilan);

  function majBilan(message) {
    var ok = 0, non = 0;
    cards.forEach(function (c, i) { if (etat[i] === 'ok') ok++; else if (etat[i] === 'revoir') non++; });
    var reste = cards.length - ok - non, t;
    if (!ok && !non) t = 'Cherche sur ta feuille, puis touche une carte pour voir la réponse. Dis ensuite si tu avais réussi.';
    else if (reste) t = '<b>' + ok + '</b> réussie' + (ok > 1 ? 's' : '') + ' · <b>' + non + '</b> à revoir · encore ' + reste;
    else t = '<b>' + ok + ' / ' + cards.length + '</b>. ' + (ok === cards.length ? 'Sans faute, bravo !' : non === 1 ? 'La question ratée t\'attend dans ' : 'Les ' + non + ' questions ratées t\'attendent dans ') + (non ? '<a href="retravailler.html">Retravailler</a>.' : '');
    bilan.innerHTML = '<div>' + t + '</div><div class="jauge" aria-hidden="true">' + cards.map(function (c, i) { return '<i class="' + (etat[i] === 'ok' ? 'oui' : etat[i] === 'revoir' ? 'non' : '') + '"></i>'; }).join('') + '</div>' + (message ? '<div>' + message + '</div>' : '');
  }
  function activer(oui) {
    actif = oui;
    document.documentElement.classList.toggle('st-seul', oui);
    b.setAttribute('aria-pressed', oui ? 'true' : 'false');
    if (oui) majBilan();
  }
  b.addEventListener('click', function () { activer(!actif); });

  cards.forEach(function (c, i) {
    var d = document.createElement('div');
    d.className = 'ss-choix mel-save-ui';
    d.innerHTML = '<button type="button" class="oui" aria-pressed="false">J\'ai réussi</button><button type="button" class="non" aria-pressed="false">À revoir</button>';
    (c.querySelector('.foot') || c).appendChild(d);
    ['click', 'keydown'].forEach(function (ev) { d.addEventListener(ev, function (e) { e.stopPropagation(); }); });   // sans refermer la carte
    d.addEventListener('click', function (e) {
      var x = e.target.closest('button'); if (!x) return;
      var choix = x.className === 'oui' ? 'ok' : 'revoir';
      if (etat[i] === choix) return;
      etat[i] = choix;
      d.children[0].setAttribute('aria-pressed', choix === 'ok'); d.children[1].setAttribute('aria-pressed', choix === 'revoir');
      majBilan(memoriser(i, choix));
    });
  });
  rangee.addEventListener('click', function () {        // « Réinitialiser » vide aussi le bilan
    etat = {};
    document.querySelectorAll('.ss-choix button').forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
    if (actif) majBilan();
  });

  /* Arrivée depuis « Retravailler » : la bonne carte, prête à être refaite */
  var m = location.hash.match(/^#cq-st(\d+)$/), cible = m && cards[m[1] - 1];
  if (cible) {
    activer(true); cible.classList.add('ss-cible');
    setTimeout(function () { cible.scrollIntoView({ block: 'center' }); }, 350);
  }
})();
