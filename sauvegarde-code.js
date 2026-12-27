/* ═══════════════════════════════════════════════════════════════
   sauvegarde-code.js — Mathenlarge
   La progression du site (ateliers, exercices, XP, badges) rangée en ligne
   sous le code personnel de l'élève, le même que pour la Pause Maths, les
   devoirs maison et le passeport (il est créé dans espace-prof.html).

   L'élève tape son code une fois dans « Paramètres → Changer d'appareil »
   (fenêtre : transfert.js). Ensuite, ce script est chargé tout seul par
   curseur.js et xp-ateliers.js, sur toutes les pages, et il enregistre ce
   qui a changé toutes les 3 minutes, et quand l'élève quitte la page.

   Dans la base « mission-cv » (règles : mission-cv-firestore.rules) :
     /sauvegardes/{code}               { n, k, z, s, xp, p, le }
     /sauvegardes/{code}/morceaux/0…3  { d, n }
   n : numéro de l'enregistrement, qui doit toujours augmenter : un appareil en
   retard ne peut donc pas écraser une partie plus récente ; k : nombre de
   morceaux ; z : compressé ; s : appareil qui a enregistré ; xp : pour aider
   l'élève à choisir ; p : un prénom a été retiré ; le : date.

   AUCUN PRÉNOM NE PART EN LIGNE : voir NOMS et INTERDITES ci-dessous.
   Tout nouveau jeu qui demande un prénom doit le ranger dans un champ
   « prenom » ou « pseudo » (il est alors retiré tout seul).
   ═══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  if (window.MelSauvegarde) return;

  var TEST = /[?&]emulateur=1\b/.test(location.search);
  var BASE = (TEST ? 'http://127.0.0.1:8080' : 'https://firestore.googleapis.com') + '/v1/';
  var DOCS = 'projects/' + (TEST ? 'demo-mission-cv' : 'mission-cv') + '/databases/(default)/documents';
  var CLE_API = 'AIzaSyAJmjPrSDwXJ4ySZnWym6cAw1RCOXHPwww';
  var CLE = 'mel_sauvegarde';          // { c: code, n, h: empreinte de ce qui est en ligne, le, s: cet appareil }
  var PAUSE = 180000, MORCEAU = 900000, MAX = 4, PETIT = 45000;

  // Ne quittent jamais l'appareil : copies de devoirs, CV et passeport (ils contiennent des noms et ont déjà leur propre
  // enregistrement), espace du professeur, et ce qui ne concerne que cet appareil.
  var INTERDITES = /^(mel_sauvegarde|mel_eleve:|mel_code_eleve|mel_corrige:|mel_dm_|mel_prof|mel_espace|dm_|missioncv:|missionoral:|firebase|faux_|mathenlarge_appli_installee|mathenlarge_garder_partie|pm-dem|pm-prof|pm-ecran)|_(copie|photo)$/;
  // Bougent à chaque visite, sans que l'élève ait avancé : enregistrées avec le reste, mais elles ne déclenchent rien.
  var REMUANTES = /^(mathenlarge_(time_|days|badge|last_|ouvertures|xp_pending|ateliers_lances|rang_acquis|langue|mode_bureau)|mathenlarge-theme$|MathJax)/;
  // Champs où un jeu range un prénom, et ce qu'on y met sur un nouvel appareil si l'élève n'en donne pas.
  var NOMS = { prenom: 1, pseudo: 1, signature: 1 }, EN_PLUS = { clickmaths4e: { nom: 1 } }, PAR_DEFAUT = { aube2d_partie: 'Camille', aube5_partie: 'Camille' };

  var garde = Storage.prototype.setItem, retire = Storage.prototype.removeItem;   // les vraies fonctions (voir geler)
  function etat() { try { return JSON.parse(localStorage.getItem(CLE)) || null; } catch (e) { return null; } }
  function poserEtat(o) { try { o ? garde.call(localStorage, CLE, JSON.stringify(o)) : retire.call(localStorage, CLE); } catch (e) {} }
  function erreur(type) { return Object.assign(new Error(type), { type: type }); }
  function normaliser(c) { var m = String(c || '').toUpperCase().normalize('NFD').replace(/[^A-Z0-9]/g, '').match(/^([A-Z]+?)(\d{4})([A-Z]{2})$/); return m ? m[1] + '-' + m[2] + '-' + m[3] : ''; }

  /* ─────────── Lire et écrire la progression de l'appareil ─────────── */
  // Remplace chaque prénom par f(ancienne valeur). Rend le texte inchangé s'il n'y en a pas.
  function sansNoms(cle, texte, f) {
    var plus = EN_PLUS[cle] || {}, trouve = false, o;
    if (!/"(prenom|pseudo|signature)"/.test(texte) && !EN_PLUS[cle]) return texte;
    try { o = JSON.parse(texte); } catch (e) { return texte; }
    (function creuser(x, haut) {
      if (!x || typeof x !== 'object') return;
      Object.keys(x).forEach(function (k) {
        if ((NOMS[k] === 1 || (haut && plus[k])) && typeof x[k] === 'string') { var v = f(x[k]); if (v !== x[k]) { x[k] = v; trouve = true; } }
        else creuser(x[k], false);
      });
    })(o, true);
    return trouve ? JSON.stringify(o) : texte;
  }
  function cles() { var L = []; for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (!INTERDITES.test(k)) L.push(k); } return L.sort(); }
  function lire() {
    var d = {}, prenoms = false;
    cles().forEach(function (k) { var v = localStorage.getItem(k); if (v == null) return; d[k] = sansNoms(k, v, function (x) { if (x) prenoms = true; return ''; }); });
    return { d: d, p: prenoms };
  }
  // Empreinte courte de ce qui compte, pour savoir si l'élève a avancé
  function empreinte(d) {
    var a = 0xdeadbeef, b = 0x41c6ce57;
    Object.keys(d).sort().forEach(function (k) {
      if (REMUANTES.test(k)) return;
      var t = k + '\u0001' + d[k] + '\u0002';
      for (var i = 0; i < t.length; i++) { var c = t.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
    });
    return (a >>> 0).toString(36) + (b >>> 0).toString(36);
  }
  function xp(d) { return parseInt((d || {}).mathenlarge_xp_total) || 0; }
  // Rien de joué sur cet appareil : seulement ce que le site écrit tout seul en s'ouvrant
  function vide(d) { return !xp(d) && !Object.keys(d).some(function (k) { return !/^mathenlarge_(?!progress|redaction|xp_rewarded)|^mathenlarge-theme$|^MathJax/.test(k); }); }

  // Avant de remplacer la partie : la page ouverte (et les autres onglets) ne doivent plus réécrire l'ancienne par-dessus
  var gele = false, radio = null;
  function geler() { gele = true; Storage.prototype.setItem = function () { if (this !== localStorage) return garde.apply(this, arguments); }; Storage.prototype.removeItem = function () { if (this !== localStorage) return retire.apply(this, arguments); }; }
  function degeler() { gele = false; Storage.prototype.setItem = garde; Storage.prototype.removeItem = retire; }
  try {
    radio = new BroadcastChannel('mel-sauvegarde');
    radio.onmessage = function (e) { if (e.data === 'geler') geler(); else if (e.data === 'degeler') degeler(); else if (e.data === 'recharger') location.reload(); };
  } catch (e) {}
  function annoncer(m) { try { if (radio) radio.postMessage(m); } catch (e) {} }
  function attendre(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

  /* Remplace toute la partie de cet appareil par d ({} : tout effacer). La page doit être rechargée ensuite. */
  async function poser(d, prenom) {
    annoncer('geler'); geler(); await attendre(120);
    var avant = {}, anciens = {};
    cles().forEach(function (k) { var v = localStorage.getItem(k); avant[k] = v; sansNoms(k, v, function (x) { if (x && !anciens[k]) anciens[k] = x; return x; }); });
    try {
      Object.keys(avant).forEach(function (k) { retire.call(localStorage, k); });
      try { indexedDB.deleteDatabase('espresso-reserve'); } catch (x) {}   // la partie d'Espresso mise à part quand la mémoire était pleine
      Object.keys(d).forEach(function (k) {
        if (INTERDITES.test(k) || typeof d[k] !== 'string') return;
        var qui = prenom || anciens[k] || Object.values(anciens)[0] || PAR_DEFAUT[k] || '';
        garde.call(localStorage, k, sansNoms(k, d[k], function (x) { return x || qui; }));
      });
    } catch (e) {
      // Plus de place : on remet tout comme avant, plutôt qu'une moitié de partie
      cles().forEach(function (k) { retire.call(localStorage, k); });
      Object.keys(avant).forEach(function (k) { try { garde.call(localStorage, k, avant[k]); } catch (x) {} });
      degeler(); annoncer('degeler'); throw erreur('place');
    }
  }
  function finir() { annoncer('recharger'); location.reload(); }

  /* ─────────── La base en ligne (simples requêtes, comme compte-eleve.js) ─────────── */
  async function demander(adresse, o) {
    var stop = new AbortController(), t = setTimeout(function () { stop.abort(); }, 25000), r;
    try { r = await fetch(BASE + adresse + (adresse.indexOf('?') > 0 ? '&' : '?') + 'key=' + CLE_API, Object.assign({ cache: 'no-store' }, o, { signal: stop.signal })); }
    catch (e) { throw erreur('reseau'); } finally { clearTimeout(t); }
    var j = await r.json().catch(function () { return null; });
    if (r.ok && j) return j;
    // Un filtre de collège répond parfois à la place de Google, avec une page : ce n'est pas un vrai refus
    if (!j || !j.error) throw erreur('reseau');
    throw erreur(r.status === 404 ? 'inconnu' : r.status === 403 ? 'refus' : r.status === 429 ? 'quota' : 'reseau');
  }
  function val(f) { f = f || {}; return 'integerValue' in f ? +f.integerValue : 'stringValue' in f ? f.stringValue : 'booleanValue' in f ? f.booleanValue : f.timestampValue; }
  // Ce qui est en ligne, sans le contenu. null : ce code n'a encore rien enregistré.
  async function entete(c) {
    try { var f = (await demander(DOCS + '/sauvegardes/' + c)).fields, o = {}; Object.keys(f).forEach(function (k) { o[k] = val(f[k]); }); return o; }
    catch (e) { if (e.type === 'inconnu') return null; throw e; }
  }
  async function codeExiste(c) { try { await demander(DOCS + '/eleves/' + c + '?mask.fieldPaths=cree'); return true; } catch (e) { if (e.type === 'inconnu') return false; throw e; } }
  async function telecharger(c) {
    for (var essai = 0; essai < 3; essai++) {
      var m = await entete(c); if (!m) return null;
      var P = await Promise.all(Array.from({ length: m.k }, function (_, i) { return demander(DOCS + '/sauvegardes/' + c + '/morceaux/' + i); }));
      // Un autre appareil a pu enregistrer entre-temps : tous les morceaux doivent porter le même numéro
      if (P.every(function (p) { return val(p.fields.n) === m.n; })) {
        var t = P.map(function (p) { return val(p.fields.d); }).join(''), d;
        try { d = JSON.parse(m.z ? await decompresser(t) : t); } catch (e) { throw erreur('abimee'); }
        return { m: m, d: d };
      }
      await attendre(600);
    }
    throw erreur('reseau');
  }
  function corps(c, n, x, texte, z) {
    var doc = function (chemin, f) { return { name: DOCS + '/sauvegardes/' + c + chemin, fields: f }; }, S = function (v) { return { stringValue: v }; }, N = function (v) { return { integerValue: String(v) }; }, W = [], L = [];
    for (var i = 0; i < texte.length; i += MORCEAU) L.push(texte.slice(i, i + MORCEAU));
    if (L.length > MAX) throw erreur('trop-gros');
    W.push({ update: doc('', { n: N(n), k: N(L.length), z: { booleanValue: z }, s: S(etat().s), xp: N(xp(x.d)), p: { booleanValue: x.p } }), updateTransforms: [{ fieldPath: 'le', setToServerValue: 'REQUEST_TIME' }] });
    L.forEach(function (d, i) { W.push({ update: doc('/morceaux/' + i, { d: S(d), n: N(n) }) }); });
    return JSON.stringify({ writes: W });   // tout ou rien : la base n'accepte jamais une moitié d'enregistrement
  }

  function versBase64(o) { var b = ''; for (var i = 0; i < o.length; i += 0x8000) b += String.fromCharCode.apply(null, o.subarray(i, i + 0x8000)); return btoa(b); }
  async function compresser(t) { return versBase64(new Uint8Array(await new Response(new Blob([t]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer())); }
  async function decompresser(b) {
    if (typeof DecompressionStream === 'undefined') throw erreur('navigateur');
    return new Response(new Blob([Uint8Array.from(atob(b), function (c) { return c.charCodeAt(0); })]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
  }

  /* ─────────── Enregistrer ─────────── */
  var enRoute = null, dernier = Date.now(), situation = 'ok', ecoute = null;   // ok | envoi | panne | ailleurs | ferme
  function dit(s) { situation = s; if (ecoute) ecoute(s); }
  function change() { var E = etat(); return !!E && empreinte(lire().d) !== E.h; }

  async function envoyer(force) {
    var E = etat(); if (!E || gele) return false;
    var x = lire(), h = empreinte(x.d); if (h === E.h && !force) return true;
    dernier = Date.now(); dit('envoi');
    var brut = JSON.stringify(x.d), z = typeof CompressionStream !== 'undefined', texte = z ? await compresser(brut) : brut;
    for (var essai = 0; ; essai++) {
      try {
        await demander(DOCS + ':commit', { method: 'POST', body: corps(E.c, E.n + 1, x, texte, z) });
        var F = etat(); if (!F || F.c !== E.c) return false;
        poserEtat(Object.assign(F, { n: E.n + 1, h: h, le: Date.now() })); dit('ok'); return true;
      } catch (e) {
        if (e.type !== 'refus' || essai > 1) { dit('panne'); throw e; }
        // Refusé : un autre appareil a enregistré depuis, le code n'existe plus, ou c'était nous (réponse perdue, autre onglet)
        if (!await codeExiste(E.c)) { dit('ferme'); throw erreur('ferme'); }
        var m = await entete(E.c);
        if (!m || (m.s === E.s && m.n === E.n)) { dit('panne'); throw e; }
        if (m.s !== E.s) { dit('ailleurs'); throw erreur('ailleurs'); }
        E.n = m.n;
      }
    }
  }
  function enregistrer(force) {
    if (enRoute) return force ? enRoute.catch(function () {}).then(function () { return enregistrer(true); }) : enRoute;
    enRoute = envoyer(force); var fini = function () { enRoute = null; }; enRoute.then(fini, fini); return enRoute;
  }
  function doucement() { if (etat() && situation !== 'ailleurs' && situation !== 'ferme') enregistrer().catch(function () {}); }

  /* En partant : une petite partie part tout de suite (le navigateur finit l'envoi) ; une grosse partira à la page suivante. */
  function partir() {
    var E = etat(); if (!E || gele || enRoute || situation === 'ailleurs' || situation === 'ferme') return;
    var x = lire(); if (empreinte(x.d) === E.h) return;
    var brut = JSON.stringify(x.d); if (brut.length > PETIT || new Blob([brut]).size > PETIT) return;
    try { fetch(BASE + DOCS + ':commit?key=' + CLE_API, { method: 'POST', keepalive: true, body: corps(E.c, E.n + 1, x, brut, false) }).catch(function () {}); } catch (e) {}
  }
  addEventListener('pagehide', partir);
  document.addEventListener('visibilitychange', function () { if (document.hidden && Date.now() - dernier > 20000) doucement(); });
  addEventListener('online', doucement);
  setInterval(function () { if (!document.hidden && Date.now() - dernier > PAUSE) doucement(); }, 15000);
  // Page ressortie du cache du navigateur, alors qu'une autre partie a été posée depuis : elle montrerait l'ancienne
  var auDepart = (etat() || {}).pose; addEventListener('pageshow', function (e) { if (e.persisted && (etat() || {}).pose !== auDepart) location.reload(); });
  setTimeout(doucement, 6000);

  function appareil() { return (etat() || {}).s || Math.random().toString(36).slice(2, 12); }
  window.MelSauvegarde = {
    normaliser: normaliser, etat: etat, lire: lire, vide: vide, xp: xp, change: change, enregistrer: enregistrer,
    situation: function () { return situation; }, suivre: function (f) { ecoute = f; },

    /* Premier pas : que trouve-t-on sous ce code, et sur cet appareil ? */
    chercher: async function (saisie) {
      var c = normaliser(saisie); if (!c) throw erreur('forme');
      if (!await codeExiste(c)) throw erreur('inconnu');
      var m = await entete(c), x = lire();
      return { code: c, enLigne: m, ici: { xp: xp(x.d), vide: vide(x.d) } };
    },
    /* La partie de cet appareil devient celle du code */
    garderIci: async function (c) {
      var avant = etat(), m = await entete(c);
      poserEtat({ c: c, n: m ? m.n : 0, h: '', le: 0, s: appareil(), pose: (avant || {}).pose });
      situation = 'ok';
      try { await enregistrer(true); } catch (e) { poserEtat(avant); throw e; }
    },
    /* La partie en ligne remplace celle de cet appareil, puis la page se recharge */
    prendreEnLigne: async function (c, prenom) {
      var L = await telecharger(c); if (!L) throw erreur('inconnu');
      await poser(L.d, prenom); var x = lire();
      poserEtat({ c: c, n: L.m.n, h: empreinte(x.d), le: Date.parse(L.m.le) || Date.now(), s: appareil(), pose: Date.now() });
      finir();
    },
    /* Code neuf sur un appareil où quelqu'un d'autre a joué : on repart de zéro */
    repartirDeZero: async function (c) {
      await poser({}); poserEtat({ c: c, n: 0, h: '', le: 0, s: appareil(), pose: Date.now() }); finir();
    },
    /* À l'ouverture de l'accueil : null, ou { enLigne, ici } si l'élève doit choisir */
    comparer: async function () {
      var E = etat(); if (!E) return null;
      if (!await codeExiste(E.c)) { dit('ferme'); throw erreur('ferme'); }
      var m = await entete(E.c); if (!m) { doucement(); return null; }
      if (m.n <= E.n || m.s === E.s) { if (m.n > E.n) poserEtat(Object.assign(E, { n: m.n })); doucement(); return null; }
      if (!change()) { await this.prendreEnLigne(E.c); return null; }
      dit('ailleurs'); return { code: E.c, enLigne: m, ici: { xp: xp(lire().d), vide: false } };
    },
    /* « Ce n'est pas mon ordinateur » : tout est en ligne, puis plus rien ici */
    quitterEtEffacer: async function () {
      await enregistrer(change()); await poser({}); poserEtat(null); try { sessionStorage.clear(); } catch (e) {} finir();
    },
    /* Garde la partie sur l'appareil, sans plus l'enregistrer en ligne */
    debrancher: async function () { if (change()) await enregistrer(true); poserEtat(null); },
    oublier: function () { poserEtat(null); situation = 'ok'; }
  };
  dispatchEvent(new Event('mel-sauvegarde-prete'));
})();
