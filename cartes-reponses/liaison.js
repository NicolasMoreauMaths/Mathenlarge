/* ═══════════════════════════════════════════════════════════════
   liaison.js : relie l'ordinateur (tableau) et le téléphone (caméra) pendant une séance de cartes-réponses.
   Projet Firebase « mission-cv », celui de l'espace professeur : même connexion, rien à retaper.

   /seances/{code}  { n, e, q, nb, abs, expire }  écrits par l'ordinateur
                    { lu, cmd }                   écrits par le téléphone
     n : numéro de passage (change à chaque question)   e : 'question' | 'resultat' | 'fin'
     q : la question affichée, en texte JSON            nb, abs : cartes attendues, numéros absents
     lu : '{"n":3,"r":{"12":0,"7":2}}'                  cmd : 'suite:17', un ordre donné depuis le téléphone
   Aucun nom : seulement des numéros de carte. Effacé à la fin. Règles : cartes-reponses-firestore.rules
   Essais sur cet ordinateur : ?emulateur=1 (émulateurs Firebase).
   ═══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var CONFIG = { apiKey: 'AIzaSyAJmjPrSDwXJ4ySZnWym6cAw1RCOXHPwww', authDomain: 'mission-cv.firebaseapp.com', projectId: 'mission-cv', storageBucket: 'mission-cv.firebasestorage.app', messagingSenderId: '971911790243', appId: '1:971911790243:web:e218354c19a58e68aa8916' };
  var V = '10.12.5', ESSAI = /[?&]emulateur=1\b/.test(location.search), pret = null, auth, db;
  var LETTRES = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

  function script(src) { return new Promise(function (ok, ko) { var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = function () { s.remove(); ko(new Error('hors-ligne')); }; document.head.appendChild(s); }); }
  function init() {
    if (pret) return pret;
    pret = (async function () {
      if (!window.firebase || !firebase.firestore) for (var m of ['app', 'auth', 'firestore']) await script('https://www.gstatic.com/firebasejs/' + V + '/firebase-' + m + '-compat.js');
      var app = firebase.apps.find(function (a) { return a.name === 'mission-cv'; }) || firebase.initializeApp(ESSAI ? Object.assign({}, CONFIG, { projectId: 'demo-mission-cv' }) : CONFIG, 'mission-cv');
      auth = app.auth(); db = app.firestore();
      if (ESSAI) { auth.useEmulator('http://127.0.0.1:9099'); db.useEmulator('127.0.0.1', 8080); }
      await new Promise(function (ok) { var stop = auth.onAuthStateChanged(function () { setTimeout(function () { stop(); }); ok(); }, ok); });
    })();
    pret.catch(function () { pret = null; });
    return pret;
  }
  function delai(p, ms) { return Promise.race([p, new Promise(function (_, ko) { setTimeout(function () { ko(new Error('hors-ligne')); }, ms); })]); }
  var doc = function (c) { return db.collection('seances').doc(c); };
  function nouveauCode() { var a = new Uint32Array(10); crypto.getRandomValues(a); return Array.from(a, function (x) { return LETTRES[x % LETTRES.length]; }).join(''); }

  window.Liaison = {
    connecte: async function () { await delai(init(), 12000); return !!(auth.currentUser && !auth.currentUser.isAnonymous); },
    connexion: async function (mail, mdp) { await init(); return auth.signInWithEmailAndPassword(mail, mdp); },
    /* Ordinateur : ouvre une séance et rend son code */
    ouvrir: async function (d) {
      var c = nouveauCode();
      await delai(doc(c).set(Object.assign({}, d, { expire: firebase.firestore.Timestamp.fromMillis(Date.now() + 5.9 * 3600e3) })), 12000);
      // les séances oubliées sont effacées au passage
      db.collection('seances').where('expire', '<', firebase.firestore.Timestamp.now()).get().then(function (s) { s.forEach(function (x) { x.ref.delete(); }); }).catch(function () {});
      return c;
    },
    dire: function (c, d) { return doc(c).update(d); },
    fermer: function (c) { return doc(c).delete(); },
    suivre: async function (c, f, ko) {
      await delai(init(), 12000);
      return doc(c).onSnapshot(function (s) { f(s.exists ? s.data() : null, s.metadata.hasPendingWrites); }, function (e) { if (ko) ko(e); });
    }
  };
})();
