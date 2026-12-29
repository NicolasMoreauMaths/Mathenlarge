/* ═══════════════════════════════════════════════════════════
   classe-hors-ligne.js — « Télécharger ma classe » (accueil)

   Pour les élèves sans connexion mobile : toutes les leçons, fiches et starters d'une
   classe sont téléchargés en une fois, puis s'ouvrent sans connexion (voir sw.js).
   - Le bouton n'apparaît que s'il y a quelque chose à télécharger : une classe est choisie,
     elle n'est pas (ou plus) à jour sur l'appareil, et il y a du réseau.
   - Petite mise à jour (500 Ko au plus) : faite toute seule, sans rien afficher.
   - « × » le ferme pour cette classe ; on le retrouve dans Paramètres, comme « Retirer ».
   Les listes de fichiers sont faites à la mise en ligne par scripts/classes_hors_ligne.py.
   Ce qui est téléchargé est noté dans le même cache que les pages : si le navigateur
   efface les pages, il efface aussi cette note.
   ═══════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var choix = document.getElementById('classeChoix'), reprendre = document.getElementById('resumeWrap');
  if (!choix || !reprendre || !window.caches || !navigator.serviceWorker || !/^http/.test(location.protocol)) return;

  var NOM = { '6eme': '6e', '5eme': '5e', '4eme': '4e', '3eme': '3e', '2nde': '2de', '1erestc': '1re TC', '1erespe': '1re spé' };
  var DOSSIER = 'classes-hors-ligne/', ETAT = DOSSIER + 'etat', FERME = 'mathenlarge_classe_fermee', PETIT = 500000;
  var etat = { classes: {}, fichiers: {} }, resume = null, listes = {}, encours = null, message = null;

  function cache() { return caches.open('mathenlarge-pages'); }
  function lire(url) { return fetch(url, { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw r.status; return r.json(); }); }
  function liste(c) { return listes[c] || (listes[c] = lire(DOSSIER + c + '.json').catch(function (e) { delete listes[c]; throw e; })); }
  async function noter() { await (await cache()).put(ETAT, new Response(JSON.stringify(etat), { headers: { 'Content-Type': 'application/json' } })); }
  function classe() { var b = choix.querySelector('.classe-btn[aria-pressed="true"]'); return b ? b.dataset.classe : ''; }
  function fermees() { try { return JSON.parse(localStorage.getItem(FERME)) || []; } catch (e) { return []; } }
  function fermer(c, oui) {
    var f = fermees().filter(function (x) { return x !== c; });
    if (oui) f.push(c);
    try { localStorage.setItem(FERME, JSON.stringify(f)); } catch (e) {}
  }
  function aJour(c) { return !!(etat.classes[c] && resume && resume[c] && etat.classes[c].v === resume[c].v); }
  function poids(o) { return o < 1e6 ? Math.max(1, Math.round(o / 1000)) + ' Ko' : (o < 1e7 ? (o / 1e6).toFixed(1).replace('.', ',') : Math.round(o / 1e6)) + ' Mo'; }
  async function manquants(c) {
    var l = await liste(c);
    var f = Object.keys(l).filter(function (u) { return etat.fichiers[u] !== l[u][0]; });
    return { fichiers: f, octets: f.reduce(function (s, u) { return s + l[u][1]; }, 0) };
  }

  /* ---------- Téléchargement ---------- */
  async function telecharger(c, suivi, arret) {
    var l = await liste(c), v = resume[c].v, file = (await manquants(c)).fichiers, total = file.length, faits = 0, rates = 0, plein = false, k = await cache();
    var essayes = new Set();
    // 40 à la fois : une classe, c'est des centaines de petits fichiers, et l'attente du serveur compte plus que leur poids
    await Promise.all(Array.from({ length: 40 }).map(async function () {
      while (file.length && !plein && rates < 5 && !(arret && arret.oui)) {
        var u = file.shift();
        try {
          // « ?hl » : sw.js laisse passer sans répondre depuis son cache, on reçoit donc bien la dernière version
          var r = await fetch(u + '?hl', { cache: 'no-store' });
          if (!r.ok) throw r.status;
          await k.put(u, r);
          etat.fichiers[u] = l[u][0];
        } catch (e) {
          if (e && e.name === 'QuotaExceededError') plein = true;
          else if (!essayes.has(u)) { essayes.add(u); file.push(u); continue; }   // une deuxième chance
          rates++;
        }
        faits++;
        if (suivi) suivi(Math.round(100 * faits / total));
      }
    }));
    var fini = !rates && !plein && !file.length;
    if (fini) {
      var avant = etat.classes[c] ? etat.classes[c].liste : [];
      etat.classes[c] = { v: v, liste: Object.keys(l) };
      await nettoyer(avant);
    }
    await noter().catch(function () {});
    return fini ? 'fini' : plein ? 'plein' : rates ? 'coupe' : 'arret';
  }
  // Efface, parmi ces fichiers, ceux dont aucune classe téléchargée n'a besoin
  async function nettoyer(fichiers) {
    var utiles = new Set(), k = await cache();
    Object.keys(etat.classes).forEach(function (c) { etat.classes[c].liste.forEach(function (u) { utiles.add(u); }); });
    await Promise.all(fichiers.filter(function (u) { return !utiles.has(u); }).map(function (u) { delete etat.fichiers[u]; return k.delete(u); }));
  }
  async function retirer(c) {
    var l = etat.classes[c].liste;
    delete etat.classes[c];
    await nettoyer(l); await noter();
    fermer(c, true); montrer();
  }

  /* ---------- Affichage ---------- */
  var style = document.createElement('style');
  style.textContent = '.chl{--c2:color-mix(in srgb,var(--cc,#7c5cbf) 76%,#000);display:flex;align-items:center;gap:.7rem;width:fit-content;max-width:100%;margin-top:12px;padding:.5rem .4rem .5rem .8rem;border-radius:14px;background:var(--card-bg);box-shadow:0 2px 10px rgba(60,40,110,.1);color:var(--text);position:relative}' +
    '.chl[hidden]{display:none}.chl>.ic{width:22px;height:22px;flex:none;color:var(--c2)}.chl-t{flex:1;min-width:0;line-height:1.25}.chl-t b{display:block;font-size:.98rem;font-weight:800}.chl-t small{display:block;font-size:.85rem;font-weight:600;opacity:.8}' +
    '.chl button{flex:none;font:inherit;cursor:pointer;color:inherit;min-height:44px}.chl-ok{font-weight:800!important;font-size:.93rem!important;padding:.4rem .95rem;border-radius:11px;border:2px solid var(--c2);background:var(--c2);color:#fff!important}.chl-ok.doux{background:none;color:inherit!important;margin-right:.4rem}' +
    '.chl-x{width:36px;border:0;background:none;font-size:1.35rem!important;line-height:1;opacity:.65;border-radius:9px}.chl-x:hover{opacity:1}.chl-b{height:7px;width:min(46vw,250px);border-radius:9px;background:rgba(124,92,191,.2);overflow:hidden;margin:.35rem 0 .15rem}.chl-b i{display:block;height:100%;width:0;border-radius:9px;background:var(--cc)}' +
    '[data-theme="dark"] .chl>.ic{color:var(--cc)}@media(max-width:600px){.chl{width:100%;gap:.55rem}.chl-t b{font-size:.94rem}.chl-ok{padding:.4rem .75rem}}';
  document.head.appendChild(style);
  var z = document.createElement('div');
  z.className = 'chl'; z.hidden = true; z.setAttribute('role', 'status');
  reprendre.after(z);   // sous « Reprendre », qui ne bouge donc jamais

  function dessiner(c, icone, titre, note, bouton, action, options) {
    options = options || {};
    z.style.setProperty('--cc', 'var(--c-' + c + ')');
    z.innerHTML = '<svg class="ic" aria-hidden="true"><use href="#ic-' + icone + '"/></svg><div class="chl-t"><b></b>' + (options.barre ? '<div class="chl-b"><i></i></div>' : '') + '<small></small></div>';
    z.querySelector('b').textContent = titre; z.querySelector('small').textContent = note;
    if (bouton) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'chl-ok' + (options.doux ? ' doux' : ''); b.textContent = bouton; b.onclick = action; z.appendChild(b);
    }
    if (options.fermer) {
      var x = document.createElement('button'); x.type = 'button'; x.className = 'chl-x'; x.textContent = '×';
      x.setAttribute('aria-label', 'Masquer (à retrouver dans Paramètres)'); x.title = 'Masquer (à retrouver dans Paramètres)';
      x.onclick = function () { fermer(c, true); message = null; montrer(); }; z.appendChild(x);
    }
    z.hidden = false;
  }
  async function montrer() {
    if (encours) return;
    var c = classe();
    if (message && message.classe === c) { if (message.fini) return; } else message = null;
    if (!c || !resume || !resume[c] || !navigator.onLine || aJour(c) || fermees().indexOf(c) >= 0) { z.hidden = true; return; }
    var m, maj = !!etat.classes[c];
    try { m = await manquants(c); } catch (e) { z.hidden = true; return; }
    if (encours || classe() !== c || aJour(c)) return;
    dessiner(c, 'download-simple', message ? message.texte : maj ? 'Du nouveau en ' + NOM[c] : 'Ta ' + NOM[c] + ' hors ligne',
      message ? 'Il reste ' + poids(m.octets) : maj ? poids(m.octets) + ', en wifi' : poids(m.octets) + ', en wifi',
      message ? 'Continuer' : maj ? 'Mettre à jour' : 'Télécharger', function () { lancer(c); }, { fermer: true });
  }
  async function lancer(c) {
    if (encours) return;
    var arret = encours = { oui: false }, r;
    message = null; fermer(c, false);
    dessiner(c, 'download-simple', 'Téléchargement de la ' + NOM[c], '0 %', 'Arrêter', function () { arret.oui = true; }, { doux: true, barre: true });
    // Demande au navigateur de ne pas effacer ces pages tout seul (Firefox poserait une question à l'élève : on s'abstient)
    if (navigator.storage && navigator.storage.persist && !/Firefox/.test(navigator.userAgent)) navigator.storage.persist().catch(function () {});
    try {
      r = await telecharger(c, function (p) { z.querySelector('.chl-b i').style.width = p + '%'; z.querySelector('small').textContent = p + ' %'; }, arret);
    } catch (e) { r = 'coupe'; }
    encours = null;
    if (r === 'fini') {
      var fin = message = { classe: c, fini: true };
      dessiner(c, 'check-circle', 'C\'est prêt !', 'Ta ' + NOM[c] + ' s\'ouvre sans connexion');
      setTimeout(function () { if (message === fin) { message = null; montrer(); } }, 7000);
    } else {
      message = { classe: c, texte: r === 'plein' ? 'Plus assez de place' : r === 'coupe' ? 'C\'est coupé' : 'En pause' };
      montrer();
    }
  }

  /* ---------- Paramètres : retirer, ou retrouver le bouton fermé ---------- */
  document.addEventListener('DOMContentLoaded', function () {
    if (!window.MelConfort || !MelConfort.ajouter) return;
    var dessin = function (n) { return '<svg class="ic" aria-hidden="true"><use href="#ic-' + n + '"/></svg>'; };
    Object.keys(NOM).forEach(function (c) {
      MelConfort.ajouter({ ou: 'bas', icone: dessin('check-circle'), titre: 'Retirer la ' + NOM[c] + ' de cet appareil', aide: 'Téléchargée pour marcher sans connexion',
        si: function () { return !!etat.classes[c] && !encours; },
        action: function () { if (confirm('Retirer la ' + NOM[c] + ' ? Ses pages ne s\'ouvriront plus sans connexion. Ta progression est gardée.')) retirer(c); } });
      MelConfort.ajouter({ ou: 'bas', icone: dessin('download-simple'), titre: 'Télécharger la ' + NOM[c], aide: 'Pour travailler sans connexion',
        si: function () { return !!(resume && resume[c]) && !encours && navigator.onLine && !aJour(c) && classe() === c && fermees().indexOf(c) >= 0; },
        action: function () { fermer(c, false); lancer(c); z.scrollIntoView({ block: 'center' }); } });
    });
  });

  /* ---------- Démarrage ---------- */
  (async function () {
    try { var r = await (await cache()).match(ETAT); if (r) etat = await r.json(); } catch (e) {}
    if (navigator.onLine) try { resume = await lire(DOSSIER + 'resume.json'); } catch (e) {}
    new MutationObserver(montrer).observe(choix, { subtree: true, attributes: true, attributeFilter: ['aria-pressed'] });
    addEventListener('offline', montrer);
    addEventListener('online', async function () { if (!resume) try { resume = await lire(DOSSIER + 'resume.json'); } catch (e) {} montrer(); });
    if (resume && !(navigator.connection && navigator.connection.saveData)) {
      for (var c in etat.classes) if (resume[c] && !aJour(c) && !encours) {
        try { if ((await manquants(c)).octets <= PETIT && !encours) await telecharger(c); } catch (e) {}
      }
    }
    montrer();
  })();
})();
