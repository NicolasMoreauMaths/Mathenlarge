/* ═══════════════════════════════════════════════════════════════
   Mission CV — liaison avec Firebase (projet « mission-cv »)
   Utilisé par la page élève (mission-cv.html) et par le tableau de
   bord du professeur (mission-cv-prof.html).

   Données (Firestore) :
     /profs/{uid}         créé à la main dans la console : reconnaît le professeur
     /classes/{id}        { nom, cree }
     /eleves/{code}       { classe, prenom, nom, tirage[3], cree,
                            travail1, p1:{statut,le,bilan}, eval1:{note,commentaire,grille,le},
                            p2Debloquee, travail2, p2, eval2, maj,
                            oral }   ← présentation de Mission Oral (mission-oral.html)
     /temoignages/{id}    interview d'un lycéen envoyée par un élève (code personnel) :
                          { code, classe, lycee, formation, niveau, prenom, reponses{q1…q6},
                            consentement, statut: attente|publie|refuse, cree } — lu par le professeur seul
     /temoignagesPublies/{id}  version relue et publiée par le professeur, sans le code :
                          { lycee, formation, niveau, prenom, reponses, mois, publie } — lecture publique
                          (page « Les lycées autour de nous »)
   Les règles de sécurité sont dans mission-cv-firestore.rules.
   ═══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  const CONFIG = {
    apiKey: 'AIzaSyAJmjPrSDwXJ4ySZnWym6cAw1RCOXHPwww',
    authDomain: 'mission-cv.firebaseapp.com',
    projectId: 'mission-cv',
    storageBucket: 'mission-cv.firebasestorage.app',
    messagingSenderId: '971911790243',
    appId: '1:971911790243:web:e218354c19a58e68aa8916'
  };
  const VERSION = '10.12.5';
  const SDK = ['app', 'auth', 'firestore'].map(m => `https://www.gstatic.com/firebasejs/${VERSION}/firebase-${m}-compat.js`);

  // Tests locaux uniquement : ?emulateur=1 branche la page sur les émulateurs Firebase.
  const EMULATEUR = /[?&]emulateur=1\b/.test(location.search);

  let pret = null, app, auth, db;

  function chargerScript(src) {
    return new Promise((ok, ko) => {
      if (document.querySelector(`script[src="${src}"]`)) return ok();
      const s = document.createElement('script');
      s.src = src; s.onload = ok; s.onerror = () => ko(new Error('Impossible de charger ' + src));
      document.head.appendChild(s);
    });
  }

  function init() {
    if (pret) return pret;
    pret = (async () => {
      for (const src of SDK) await chargerScript(src);
      app = firebase.apps.find(a => a.name === 'mission-cv') || firebase.initializeApp(EMULATEUR ? Object.assign({}, CONFIG, { projectId: 'demo-mission-cv' }) : CONFIG, 'mission-cv');
      auth = app.auth(); db = app.firestore();
      if (EMULATEUR) { auth.useEmulator('http://127.0.0.1:9099'); db.useEmulator('127.0.0.1', 8080); }
      // On attend de savoir si quelqu'un est déjà connecté : sans cela, un professeur qui ouvre
      // une page élève dans un autre onglet serait remplacé par une connexion anonyme.
      await new Promise(ok => { const stop = auth.onAuthStateChanged(() => { stop(); ok(); }, () => { stop(); ok(); }); });
      return { auth, db };
    })();
    pret.catch(() => { pret = null; });
    return pret;
  }
  const horodatage = () => firebase.firestore.FieldValue.serverTimestamp();

  /* ─────────── Codes personnels ───────────
     Format MOT-1234-AB : un animal, 4 chiffres, 2 lettres sans ambiguïté.
     ≈ 60 × 10 000 × 576 = 345 millions de possibilités : impossible à deviner. */
  const ANIMAUX = ['RENARD', 'LOUTRE', 'FAUCON', 'HIBOU', 'CASTOR', 'BLAIREAU', 'CHAMOIS', 'LYNX', 'PANDA', 'KOALA', 'ZEBRE', 'GIRAFE',
    'DAUPHIN', 'BALEINE', 'MANCHOT', 'PINGOUIN', 'TOUCAN', 'PERROQUET', 'COLIBRI', 'AIGLE', 'CONDOR', 'CHOUETTE', 'MOUETTE', 'HERON',
    'CIGOGNE', 'FLAMANT', 'TORTUE', 'LEZARD', 'GECKO', 'IGUANE', 'JAGUAR', 'PUMA', 'GUEPARD', 'TIGRE', 'LION', 'OURS', 'BISON',
    'ELAN', 'CERF', 'MARMOTTE', 'HERISSON', 'ECUREUIL', 'LAPIN', 'LIEVRE', 'BELETTE', 'HERMINE', 'SURICATE', 'OTARIE', 'PHOQUE',
    'MORSE', 'POULPE', 'REQUIN', 'ESPADON', 'MURENE', 'CORBEAU', 'PIVERT', 'MESANGE', 'ALPAGA', 'LAMA', 'CHAMEAU'];
  const LETTRES = 'ABCDEFGHJKLMNPQRSTUVWXYZ'; // sans I ni O
  function alea(n) { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % n; }
  function nouveauCode() {
    return ANIMAUX[alea(ANIMAUX.length)] + '-' + String(alea(10000)).padStart(4, '0') + '-' + LETTRES[alea(LETTRES.length)] + LETTRES[alea(LETTRES.length)];
  }
  const normaliserCode = c => String(c || '').toUpperCase().replace(/[^A-Z0-9]+/g, '-').replace(/^-|-$/g, '');

  /* ─────────── Tirage équilibré des cartes ───────────
     Chaque élève reçoit une carte de chaque difficulté (★, ★★, ★★★) quand c'est possible,
     en choisissant les personnages les moins distribués dans la classe. */
  function tirerCartes(persos, dejaTires) {
    const compte = {};
    persos.forEach(p => compte[p.id] = 0);
    dejaTires.flat().forEach(id => { if (id in compte) compte[id]++; });
    const choisis = [];
    const prendre = liste => {
      const dispo = liste.filter(p => !choisis.includes(p.id));
      if (!dispo.length) return;
      const min = Math.min(...dispo.map(p => compte[p.id]));
      const meilleurs = dispo.filter(p => compte[p.id] === min);
      const p = meilleurs[alea(meilleurs.length)];
      choisis.push(p.id); compte[p.id]++;
    };
    [1, 2, 3].forEach(d => prendre(persos.filter(p => p.difficulte === d)));
    while (choisis.length < 3) prendre(persos);
    // ordre des cartes aléatoire
    for (let i = choisis.length - 1; i > 0; i--) { const j = alea(i + 1); [choisis[i], choisis[j]] = [choisis[j], choisis[i]]; }
    return choisis;
  }

  /* ─────────── Côté élève ─────────── */
  async function eleveOuvrir(code) {
    await init();
    if (!auth.currentUser) await auth.signInAnonymously();
    const snap = await db.collection('eleves').doc(normaliserCode(code)).get();
    return snap.exists ? Object.assign({ code: snap.id }, snap.data()) : null;
  }
  async function eleveMaj(code, champs) {
    await init();
    return db.collection('eleves').doc(code).update(Object.assign({}, champs, { maj: horodatage() }));
  }
  function eleveEcouter(code, rappel) {
    return db.collection('eleves').doc(code).onSnapshot(s => rappel(s.exists ? Object.assign({ code: s.id }, s.data()) : null), () => {});
  }

  /* ─────────── Côté professeur ─────────── */
  async function profConnexion(email, mdp) { await init(); return auth.signInWithEmailAndPassword(email, mdp); }
  async function profDeconnexion() { await init(); return auth.signOut(); }
  async function profReinitMdp(email) { await init(); return auth.sendPasswordResetEmail(email); }
  async function surEtatProf(rappel) {
    await init();
    return auth.onAuthStateChanged(async u => {
      if (!u || u.isAnonymous) return rappel(null, false);
      try { const d = await db.collection('profs').doc(u.uid).get(); rappel(u, d.exists); }
      catch (e) { rappel(u, false); }
    });
  }
  function ecouterClasses(rappel, erreur) {
    return db.collection('classes').onSnapshot(s => rappel(s.docs.map(d => Object.assign({ id: d.id }, d.data()))
      .sort((a, b) => a.nom.localeCompare(b.nom, 'fr', { numeric: true }))), erreur);
  }
  async function creerClasse(nom) { return db.collection('classes').add({ nom: String(nom).trim(), cree: horodatage() }); }
  async function renommerClasse(id, nom) { return db.collection('classes').doc(id).update({ nom: String(nom).trim() }); }
  async function supprimerClasse(id) {
    const s = await db.collection('eleves').where('classe', '==', id).get();
    const lots = [];
    let lot = db.batch(), n = 0;
    s.docs.forEach(d => { lot.delete(d.ref); if (++n % 400 === 0) { lots.push(lot); lot = db.batch(); } });
    lot.delete(db.collection('classes').doc(id)); lots.push(lot);
    for (const l of lots) await l.commit();
  }
  function ecouterEleves(classe, rappel, erreur) {
    return db.collection('eleves').where('classe', '==', classe).onSnapshot(
      s => rappel(s.docs.map(d => Object.assign({ code: d.id }, d.data()))), erreur);
  }
  async function ajouterEleves(classe, liste, persos, tiragesExistants) {
    const deja = tiragesExistants.slice();
    const lot = db.batch(), crees = [];
    for (const e of liste) {
      let code;
      do { code = nouveauCode(); } while (crees.some(c => c.code === code));
      const tirage = tirerCartes(persos, deja); deja.push(tirage);
      const doc = { classe, prenom: e.prenom, nom: e.nom, tirage, cree: horodatage(), p2Debloquee: false };
      lot.set(db.collection('eleves').doc(code), doc);
      crees.push(Object.assign({ code }, doc));
    }
    await lot.commit();
    return crees;
  }
  async function majEleve(code, champs) { return db.collection('eleves').doc(code).update(champs); }
  async function supprimerEleve(code) { return db.collection('eleves').doc(code).delete(); }
  async function changerCode(code) { // nouveau code, même dossier (en cas de code perdu ou divulgué)
    const ref = db.collection('eleves').doc(code);
    const s = await ref.get(); if (!s.exists) throw new Error('Élève introuvable');
    const nv = nouveauCode();
    const lot = db.batch();
    lot.set(db.collection('eleves').doc(nv), s.data()); lot.delete(ref);
    await lot.commit();
    return nv;
  }
  const effacerChamp = () => firebase.firestore.FieldValue.delete();

  /* ─────────── Témoignages de lycéens (page « Les lycées autour de nous ») ─────────── */
  async function temoignagesPublies() { // lecture publique, sans connexion
    await init();
    const s = await db.collection('temoignagesPublies').get();
    return s.docs.map(d => Object.assign({ id: d.id }, d.data()));
  }
  async function envoyerTemoignage(code, t) { // côté élève : vérifie le code puis envoie
    await init();
    if (!auth.currentUser) await auth.signInAnonymously();
    const c = normaliserCode(code);
    const e = await db.collection('eleves').doc(c).get();
    if (!e.exists) { const er = new Error('Code inconnu'); er.code = 'code-inconnu'; throw er; }
    const doc = Object.assign({}, t, { code: c, classe: e.data().classe, consentement: true, statut: 'attente', cree: horodatage() });
    const r = await db.collection('temoignages').add(doc);
    return { id: r.id, prenomEleve: e.data().prenom || '' };
  }
  function ecouterTemoignages(rappel, erreur) { // côté professeur : tous les envois
    return db.collection('temoignages').onSnapshot(s => rappel(s.docs.map(d => Object.assign({ id: d.id }, d.data()))), erreur);
  }
  function ecouterTemoignagesPublies(rappel, erreur) {
    return db.collection('temoignagesPublies').onSnapshot(s => rappel(s.docs.map(d => Object.assign({ id: d.id }, d.data()))), erreur);
  }
  async function publierTemoignage(id, pub, depuisEnvoi) { // pub : version relue, sans code
    const lot = db.batch();
    lot.set(db.collection('temoignagesPublies').doc(id), Object.assign({}, pub, { publie: horodatage() }));
    if (depuisEnvoi) lot.update(db.collection('temoignages').doc(id), { statut: 'publie' });
    return lot.commit();
  }
  async function retirerTemoignage(id, depuisEnvoi) {
    const lot = db.batch();
    lot.delete(db.collection('temoignagesPublies').doc(id));
    if (depuisEnvoi) lot.update(db.collection('temoignages').doc(id), { statut: 'attente' });
    return lot.commit();
  }
  async function statutTemoignage(id, statut) { return db.collection('temoignages').doc(id).update({ statut }); }
  async function supprimerTemoignage(id) {
    const lot = db.batch();
    lot.delete(db.collection('temoignages').doc(id)); lot.delete(db.collection('temoignagesPublies').doc(id));
    return lot.commit();
  }
  const nouvelId = () => db.collection('temoignagesPublies').doc().id;

  window.MCVFB = {
    init, normaliserCode, nouveauCode, tirerCartes, horodatage, effacerChamp, EMULATEUR,
    eleveOuvrir, eleveMaj, eleveEcouter,
    profConnexion, profDeconnexion, profReinitMdp, surEtatProf,
    ecouterClasses, creerClasse, renommerClasse, supprimerClasse,
    ecouterEleves, ajouterEleves, majEleve, supprimerEleve, changerCode,
    temoignagesPublies, envoyerTemoignage, ecouterTemoignages, ecouterTemoignagesPublies,
    publierTemoignage, retirerTemoignage, statutTemoignage, supprimerTemoignage, nouvelId
  };
})();
