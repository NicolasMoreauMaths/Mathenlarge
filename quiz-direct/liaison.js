/* ═══════════════════════════════════════════════════════════════
   liaison.js : relie le tableau du professeur et les téléphones des élèves pendant un quiz en direct.
   Projet Firebase « mission-cv », celui de l'espace professeur : même connexion, rien à retaper.

   /quizDirect/{code}            écrit par le professeur, lu par les téléphones
     e : 'salon' | 'question' | 'resultat' | 'fin'     n : numéro de passage, il augmente à chaque question
     q : la question sans sa réponse (JSON)            sol : la réponse, écrite seulement à la révélation (JSON)
     t0 : heure du serveur à l'ouverture               pris : numéros d'avatars pris     ferme : plus d'arrivées
     ex : joueurs retirés                              res : points par joueur { tag: [gagnés, total, juste] }
   /quizDirect/{code}/a/{numéro} { s, d, le }          un avatar pris : clé tirée au hasard, voisin de téléphone
   /quizDirect/{code}/r/{clé}    { a, n, r, le }       la réponse en cours de cet avatar : des chiffres
   Le professeur n'ouvre qu'une partie à la fois : {code} est toujours le même (SALLE), les téléphones y entrent sans rien taper.
   L'heure de fin (expire) ne change pas pendant une partie : c'est elle qui distingue une partie de la suivante.
   Aucun nom, aucun texte libre. Effacé à la fin. Règles : quiz-direct-firestore.rules
   Le « tag » d'un joueur est la fin de sa clé : lui seul sait que c'est le sien.

   Deux fonds pour une même interface : Firebase, ou « ici » (démonstration sur un seul appareil, sans Internet).
   Essais : ?emulateur=1 (émulateurs Firebase).
   ═══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var CONFIG = { apiKey: 'AIzaSyAJmjPrSDwXJ4ySZnWym6cAw1RCOXHPwww', authDomain: 'mission-cv.firebaseapp.com', projectId: 'mission-cv', storageBucket: 'mission-cv.firebasestorage.app', messagingSenderId: '971911790243', appId: '1:971911790243:web:e218354c19a58e68aa8916' };
  var V = '10.12.5', ESSAI = /[?&]emulateur=1\b/.test(location.search), pret = null, auth, db;
  var LETTRES = 'abcdefghijklmnopqrstuvwxyz0123456789', FORME = /^[0-9,;:/-]{1,40}$/, DUREE = 5.9 * 3600e3;
  function hasard(n) { var a = new Uint32Array(n); crypto.getRandomValues(a); return a; }
  var tag = function (s) { return s.slice(-6); };
  var cle = function () { return Array.from(hasard(26), function (x) { return LETTRES[x % 36]; }).join(''); };
  var SALLE = '000001'; // les règles demandent 6 chiffres
  var nouveauCode = function () { return String(hasard(1)[0] % 900000 + 100000); };
  function script(src) { return new Promise(function (ok, ko) { var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = function () { s.remove(); ko(new Error('hors-ligne')); }; document.head.appendChild(s); }); }
  function delai(p, ms) { return Promise.race([p, new Promise(function (_, ko) { setTimeout(function () { ko(new Error('hors-ligne')); }, ms); })]); }

  /* ── Firebase ── */
  function init(sansCompte) {
    if (pret) return pret;
    pret = (async function () {
      if (!window.firebase || !firebase.firestore) for (var m of sansCompte ? ['app', 'firestore'] : ['app', 'auth', 'firestore']) await script('https://www.gstatic.com/firebasejs/' + V + '/firebase-' + m + '-compat.js');
      // un élève n'a pas de compte : il passe par une liaison à part, sans connexion
      var nom = sansCompte ? 'quiz-eleve' : 'mission-cv', app = firebase.apps.find(function (a) { return a.name === nom; }) || firebase.initializeApp(ESSAI ? Object.assign({}, CONFIG, { projectId: 'demo-mission-cv' }) : CONFIG, nom);
      db = app.firestore(); if (ESSAI) db.useEmulator('127.0.0.1', 8080);
      if (sansCompte) return;
      auth = app.auth(); if (ESSAI) auth.useEmulator('http://127.0.0.1:9099');
      await new Promise(function (ok) { var stop = auth.onAuthStateChanged(function () { setTimeout(function () { stop(); }); ok(); }, ok); });
    })();
    pret.catch(function () { pret = null; });
    return pret;
  }
  var maintenant = function () { return firebase.firestore.FieldValue.serverTimestamp(); };
  var ms = function (t) { return t && t.toMillis ? t.toMillis() : t || 0; };
  function salleFirebase(code, partie) {
    var D = db.collection('quizDirect').doc(code), stops = [];
    var ecoute = function (ref, f, ko) { var s = ref.onSnapshot(f, function (e) { if (ko) ko(e); }); stops.push(s); return s; };
    return {
      code: code, partie: partie, local: false,
      /* professeur */
      dire: function (d) { d = Object.assign({}, d); if (d.t0) d.t0 = maintenant(); return D.update(d); },
      tableau: function (f, ko) { ecoute(D, function (s) { if (s.exists && !s.metadata.hasPendingWrites) f(Object.assign(s.data(), { t0: ms(s.data().t0) })); }, ko); },
      avatars: function (f, ko) { ecoute(D.collection('a'), function (s) { s.docChanges().forEach(function (c) { var v = c.doc.data(); f(c.type === 'removed' ? 'part' : 'vient', Number(c.doc.id), { s: v.s, d: v.d, le: ms(v.le) }); }); }, ko); },
      reponses: function (f, ko) { ecoute(D.collection('r'), function (s) { s.docChanges().forEach(function (c) { if (c.type === 'removed') return; var v = c.doc.data(); f(c.doc.id, { a: v.a, n: v.n, r: v.r, le: ms(v.le) }); }); }, ko); },
      retirer: function (a) { return D.collection('a').doc(String(a)).delete(); },
      finir: async function () { stops.forEach(function (s) { s(); }); await effacer(D); },
      /* élève */
      suivre: function (f, ko) { return ecoute(D, function (s) { if (!s.metadata.fromCache || s.exists) f(s.exists ? s.data() : null); }, ko); },
      prendre: function (a, s, d) { return delai(D.collection('a').doc(String(a)).set({ s: s, d: d || 0, le: maintenant() }), 15000); },
      repondre: function (s, a, n, r) { return D.collection('r').doc(s).set({ a: a, n: n, r: r, le: maintenant() }); },
      quitter: function () { stops.forEach(function (s) { s(); }); stops = []; }
    };
  }
  async function effacer(D) {
    for (var c of ['a', 'r']) { var s = await D.collection(c).get(), b = db.batch(); s.forEach(function (x) { b.delete(x.ref); }); await b.commit(); }
    await D.delete();
  }
  /** Dans la salle d'attente, q donne seulement le nom du Starter, pour que l'élève sache où il entre. */
  var DEPART = function (titre) { return { e: 'salon', n: 0, q: /^Starter \d+ · [\wèé ]+$/.test(titre || '') ? JSON.stringify({ titre: titre }) : '', sol: '', t0: null, pris: [], ex: [], ferme: false, res: {} }; };

  /* ── Ici : la même chose dans cet ordinateur, avec les mêmes règles ──
     La page du professeur garde la partie ; les téléphones de démonstration (autre onglet, ou cadre dans la page) lui parlent. */
  var CANAL = 'mel-quiz-direct';
  function salleIci(code, titre) {
    var E = Object.assign(DEPART(titre), { expire: Date.now() }), A = {}, R = {}, F = { t: [], a: [], r: [], e: [] }, canal = window.BroadcastChannel ? new BroadcastChannel(CANAL) : null, non = function () { return Promise.reject(Object.assign(new Error('refusé'), { code: 'permission-denied' })); };
    var publie = function () { var c = JSON.parse(JSON.stringify(E)); F.t.concat(F.e).forEach(function (f) { f(c); }); if (canal) canal.postMessage({ code: code, etat: c }); };
    var S = {
      code: code, local: true,
      dire: function (d) { Object.assign(E, d); if (d.t0) E.t0 = Date.now(); publie(); return Promise.resolve(); },
      tableau: function (f) { F.t.push(f); f(JSON.parse(JSON.stringify(E))); }, avatars: function (f) { F.a.push(f); Object.keys(A).forEach(function (k) { f('vient', Number(k), A[k]); }); }, reponses: function (f) { F.r.push(f); Object.keys(R).forEach(function (k) { f(k, R[k]); }); },
      retirer: function (a) { var v = A[a]; delete A[a]; if (v) F.a.forEach(function (f) { f('part', a, v); }); return Promise.resolve(); },
      finir: function () { if (canal) { canal.postMessage({ code: code, etat: null }); setTimeout(function () { canal.close(); }, 200); } F.e.forEach(function (f) { f(null); }); return Promise.resolve(); },
      suivre: function (f) { F.e.push(f); f(JSON.parse(JSON.stringify(E))); return function () { F.e.splice(F.e.indexOf(f), 1); }; },
      prendre: function (a, s, d) { if (A[a] || E.ferme || E.e === 'fin' || !(a >= 1 && a <= 64) || !/^[a-z0-9]{26}$/.test(s)) return non(); A[a] = { s: s, d: d || 0, le: Date.now() }; F.a.forEach(function (f) { f('vient', a, A[a]); }); return Promise.resolve(); },
      repondre: function (s, a, n, r) { if (E.e !== 'question' || n !== E.n || !A[a] || A[a].s !== s || !FORME.test(r) || (R[s] && R[s].n >= n)) return non(); R[s] = { a: a, n: n, r: r, le: Date.now() }; F.r.forEach(function (f) { f(s, R[s]); }); return Promise.resolve(); },
      quitter: function () {}
    };
    if (canal) canal.onmessage = function (e) {
      var m = e.data; if (m.code !== code || !m.demande) return; if (m.demande === 'etat') return publie();
      S[m.demande].apply(null, m.args).then(function () { canal.postMessage({ code: code, id: m.id, ok: true }); }, function () { canal.postMessage({ code: code, id: m.id, ok: false }); });
    };
    return S;
  }
  function telephoneIci(code) {
    var canal = new BroadcastChannel(CANAL), att = {}, suit = null, vu = false;
    var demande = function (quoi, args) { return new Promise(function (ok, ko) { var id = cle(); att[id] = [ok, ko]; canal.postMessage({ code: code, demande: quoi, args: args, id: id }); setTimeout(function () { if (att[id]) { delete att[id]; ko(new Error('hors-ligne')); } }, 4000); }); };
    canal.onmessage = function (e) { var m = e.data; if (m.code !== code) return; if ('etat' in m) { vu = true; if (suit) suit(m.etat); } else if (m.id && att[m.id]) { att[m.id][m.ok ? 0 : 1](m.ok ? undefined : Object.assign(new Error('refusé'), { code: 'permission-denied' })); delete att[m.id]; } };
    return { code: code, local: true, suivre: function (f) { suit = f; canal.postMessage({ code: code, demande: 'etat' }); setTimeout(function () { if (!vu && suit) suit(null); }, 1500); return function () { suit = null; }; },
      prendre: function (a, s, d) { return demande('prendre', [a, s, d]); }, repondre: function (s, a, n, r) { return demande('repondre', [s, a, n, r]); }, quitter: function () { suit = null; canal.close(); } };
  }

  window.QuizLiaison = {
    ESSAI: ESSAI, SALLE: SALLE, partie: function (d) { return ms(d.expire); }, tag: tag, cle: cle,
    connecte: async function () { await delai(init(), 12000); return !!(auth.currentUser && !auth.currentUser.isAnonymous); },
    connexion: async function (mail, mdp) { await init(); return auth.signInWithEmailAndPassword(mail, mdp); },
    /* Professeur : ouvre une partie, ou reprend la sienne après un rechargement */
    ouvrir: async function (titre, remplacer) {
      var D = db.collection('quizDirect').doc(SALLE), s = await delai(D.get({ source: 'server' }), 12000), fin = Date.now() + DUREE;
      if (s.exists && !remplacer && s.data().e !== 'fin' && ms(s.data().expire) > Date.now()) throw Object.assign(new Error('occupée'), { code: 'occupee' });
      await delai(effacer(D), 15000); // les avatars d'une partie oubliée ne passent pas dans la suivante
      await delai(D.set(Object.assign(DEPART(titre), { expire: firebase.firestore.Timestamp.fromMillis(fin) })), 12000);
      // les parties oubliées sont effacées au passage
      db.collection('quizDirect').where('expire', '<', firebase.firestore.Timestamp.now()).get().then(function (s) { s.forEach(function (x) { effacer(x.ref); }); }).catch(function () {});
      return salleFirebase(SALLE, fin);
    },
    reprendre: async function (c, partie) { var s = await delai(db.collection('quizDirect').doc(c).get({ source: 'server' }), 12000); return s.exists && s.data().e !== 'fin' && ms(s.data().expire) === partie ? salleFirebase(c, partie) : null; },
    ouvrirIci: function (titre) { return salleIci(nouveauCode(), titre); },
    /* Élève */
    rejoindre: async function (c, ici) { if (ici) return telephoneIci(c); await delai(init(true), 15000); return salleFirebase(c); }
  };
})();
