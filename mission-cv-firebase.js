/* ═══════════════════════════════════════════════════════════════
   Mission CV — liaison avec Firebase (projet « mission-cv »)
   Utilisé par la page élève (mission-cv.html), par l'espace professeur
   commun (espace-prof.html) et par le suivi de Mission CV (mission-cv-prof.html).

   AUCUN NOM D'ÉLÈVE EN LIGNE : un élève n'est qu'un code. La liste « code → nom »
   et le nom des classes restent sur l'ordinateur du professeur (espace-prof-noms.js).

   Données (Firestore) :
     /profs/{uid}         créé à la main dans la console : reconnaît le professeur
     /classes/{id}        { cree }
     /eleves/{code}       { classe, tirage[3], cree,
                            travail1, p1:{statut,le,bilan}, eval1:{note,commentaire,grille,le},
                            p2Debloquee, travail2, p2, eval2, maj,
                            oral,    ← présentation de Mission Oral (mission-oral.html)
                            passeport:{j,n,s,le},  ← « Objectif passeport » (compte-eleve.js)
                            pause:{j,n,s,le},       ← la Pause Maths (compte-eleve.js)
                            dm:{ [devoir]:{j,n,s,le} }, dmQui   ← devoirs maison : brouillon et copie rendue (dm-eleve.js)
                            dmRetour:{ [devoir]:{j,le} } }      ← copie corrigée, écrite par le professeur (dm-prof.js)
     /corrections/{code}  { [devoir_date]:{j,maj} }  ← corrections en cours, lues et écrites par le professeur seul : il les retrouve
                          sur tous ses appareils (dm-prof.js). Les noms écrits dans les commentaires sont remplacés par « ‹L.› »
     /sauvegardes/{code}  { n,k,z,s,xp,p,le } et /morceaux/0…3 { d,n }  ← progression du site : ateliers, exercices, XP (sauvegarde-code.js)
     /corriges/{devoir}   { j, ouvre, le }  ← corrigé d'un devoir maison ; les élèves ne peuvent le lire qu'à partir de « ouvre » (dm-corriges.js)
     /rdvDemandes/{code}  { sujets[], texte, creneaux, le }  ← demande de rendez-vous avec la Psy-EN (rdv-psyen.js) : lue par le professeur seul
     /rdvSuivi/{code}     { etat: recue|fixe|autres|fait, le, quand, lieu, mot }  ← où en est cette demande : l'élève le relit avec son code
     (anciens dossiers : prenom, nom et classes.nom, à retirer avec retirerNoms)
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

  /* ─────────── Le nom de l'élève dans son propre CV ───────────
     Remplacé par [prénom] et [nom] avant l'envoi, remis à l'affichage. */
  const MARQUES = [['prenom', '[prénom]'], ['nom', '[nom]']];
  const partout = (x, f) => typeof x === 'string' ? f(x) : Array.isArray(x) ? x.map(y => partout(y, f)) : x && typeof x === 'object' && Object.getPrototypeOf(x) === Object.prototype ? Object.fromEntries(Object.entries(x).map(([k, y]) => [k, partout(y, f)])) : x;
  const echappe = t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  // Dans un diaporama, une couleur ou du gras peut couper le nom en deux (No<b>é</b>) : les balises entre ses lettres ne le protègent pas
  const BALISE = /<[^<>]*>/g, motifNom = w => { const j = '(?:<[^<>]*>)*'; return new RegExp(`(?<![\\p{L}])(?<!\\p{L}${j}(?<=>))` + [...w].map(l => /\s/.test(l) ? '(?:\\s|&nbsp;)' : l === "'" || l === '’' ? "(?:['’]|&#39;)" : echappe(l)).join(j) + `(?!${j}\\p{L})`, 'gu'); };
  function masquerNoms(t) { // t : travail2
    const c = (t && t.cv) || {}; let r = t;
    MARQUES.forEach(([k, m]) => {
      const v = String(c[k] || '').trim(); if (v.length < 2 || v === m) return;
      const cap = v.toLowerCase().replace(/(^|[\s'’-])(\p{L})/gu, (a, b, l) => b + l.toUpperCase());
      [[v.toUpperCase(), m.toUpperCase()], [v, m], [cap, m]].forEach(([w, par]) => { r = partout(r, s => s.replace(motifNom(w), x => par + (x.match(BALISE) || []).join(''))); });
    });
    if (r && r.cv) r.cv = Object.assign({}, r.cv, ...MARQUES.map(([k, m]) => String(c[k] || '').trim() ? { [k]: m } : {}));
    return r;
  }
  /* Même chose pour la présentation de Mission Oral ; la classe ne part pas non plus */
  function masquerOral(o, autre) { // autre : { prenom, nom } tels que donnés par le professeur
    if (!o || !o.moi) return o;
    let r = masquerNoms({ cv: { prenom: o.moi.prenom, nom: o.moi.nom }, o }).o; if (autre) r = masquerNoms({ cv: autre, o: r }).o;
    const garde = {}; ['etape', 'theme', 'modele', 'police', 'motif', 'deco', 'pos'].forEach(k => { if (k in o) garde[k] = o[k]; });
    return Object.assign({}, r, garde, { moi: Object.assign({}, r.moi, { classe: '' }, ...MARQUES.map(([k, m]) => ({ [k]: String(o.moi[k] || '').trim() ? m : '' }))) });
  }
  const vraiNom = (o, k) => { const v = String((o && o[k]) || '').trim(); return MARQUES.some(([, m]) => m === v) ? '' : v; };
  function remettreNoms(t, e) { // e : { prenom, nom }
    return MARQUES.reduce((r, [k, m]) => { const v = String((e && e[k]) || '').trim(); return v ? partout(r, s => s.split(m).join(v).split(m.toUpperCase()).join(v.toUpperCase())) : r; }, t);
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
    let docs = null;
    const dire = () => docs && NOMS.pret.then(() => rappel(docs.map(d => Object.assign({ id: d.id }, d.data(), { nom: NOMS.classe(d.id) || d.data().nom || 'Classe ' + d.id.slice(0, 4), enLigne: !!d.data().nom }))
      .sort((a, b) => a.nom.localeCompare(b.nom, 'fr', { numeric: true }))));
    NOMS.suivre(dire); const stop = db.collection('classes').onSnapshot(s => { docs = s.docs; dire(); }, erreur);
    return () => { docs = null; stop(); };
  }
  /* Le nom d'abord sur l'ordinateur : s'il ne peut pas être gardé, rien n'est créé en ligne. */
  async function creerClasse(nom) {
    const ref = db.collection('classes').doc(); await NOMS.poserClasse(ref.id, nom);
    try { await ref.set({ cree: horodatage() }); } catch (e) { await NOMS.oterClasse(ref.id, []); throw e; }
    return ref;
  }
  async function renommerClasse(id, nom) { return NOMS.poserClasse(id, nom); }
  /* ─────────── Suppressions : tout passe par la corbeille ───────────
     /corbeille/{lot} : { le, type, codes, classes } ; /corbeille/{lot}/docs/{chemin avec ~} : chaque document, tel quel.
     Un élève est déplacé d'un seul bloc (transaction) : jamais à moitié, et sans perdre ce qu'il enregistre au même moment. */
  const cheminsDe = c => ['eleves/' + c, ...['corrections', 'rdvDemandes', 'rdvSuivi', 'sauvegardes'].map(x => x + '/' + c), ...[0, 1, 2, 3].map(i => `sauvegardes/${c}/morceaux/${i}`)];
  const lotCorbeille = id => db.collection('corbeille').doc(id), copieDe = (lot, chemin) => lot.collection('docs').doc(chemin.replace(/\//g, '~'));
  const deplacer = (lot, chemins) => db.runTransaction(async T => { const S = await Promise.all(chemins.map(p => T.get(db.doc(p)))); S.forEach((s, i) => { if (s.exists) { T.set(copieDe(lot, chemins[i]), s.data()); T.delete(s.ref); } }); });
  async function parPaquets(L, f, avance) { let i = 0, n = 0; await Promise.all([1, 2, 3, 4].map(async () => { while (i < L.length) { const x = L[i++]; try { await f(x); } catch (e) { i = L.length; throw e; } n++; if (avance) avance(n, L.length); } })); }
  async function jeter(type, codes, classes, avance) {
    const lot = db.collection('corbeille').doc(), faits = [], faitsC = [];
    try { await lot.set({ le: horodatage(), type, codes, classes }); } catch (e) { throw e.code === 'permission-denied' ? new Error('Rien n’a été supprimé : la corbeille n’est pas encore ouverte. Publiez d’abord les nouvelles règles de sécurité dans Firebase.') : e; }
    try { await parPaquets(codes, async c => { await deplacer(lot, cheminsDe(c)); faits.push(c); }, avance); for (const c of classes) { await deplacer(lot, ['classes/' + c]); faitsC.push(c); } }
    catch (e) { console.warn(e); await new Promise(r => setTimeout(r, 1500)); if (!faits.length) await lot.delete().catch(() => {}); throw new Error(`La suppression s’est arrêtée en route (${faits.length} élève${faits.length > 1 ? 's' : ''} sur ${codes.length} dans la corbeille). Rien n’est perdu : vérifiez Internet, puis recommencez ou restaurez.`); }
    finally { if (faits.length || faitsC.length) await NOMS.jeter(lot.id, faits, faitsC); }
    return lot.id;
  }
  const codesDe = async classe => (await db.collection('eleves').where('classe', '==', classe).get({ source: 'server' })).docs.map(d => d.id);
  async function supprimerClasse(id, avance) { return jeter('classe', await codesDe(id), [id], avance); }
  async function supprimerEleve(code) { return jeter('eleve', [code], []); }
  async function toutEffacer(avance) { // fin d'année
    const C = new Set(), S = { source: 'server' }; for (const c of ['eleves', 'corrections', 'rdvDemandes', 'rdvSuivi', 'sauvegardes']) { const s = await sansRegle(() => db.collection(c).get(S)); if (s) s.docs.forEach(d => C.add(d.id)); }
    return jeter('tout', [...C], (await db.collection('classes').get(S)).docs.map(d => d.id), avance);
  }
  /* rappel(lots, sûr) ; sûr : la liste vient bien du serveur */
  function ecouterCorbeille(rappel, erreur) { return db.collection('corbeille').onSnapshot(s => rappel(s.docs.map(d => { const x = d.data({ serverTimestamps: 'estimate' }); return { id: d.id, type: x.type, codes: x.codes || [], classes: x.classes || [], passes: x.passes || [], le: x.le ? x.le.toMillis() : 0 }; }).sort((a, b) => b.le - a.le), !s.metadata.fromCache), erreur); }
  /* Remet chaque document à sa place ; ce qui existe déjà en ligne n'est jamais remplacé. Si la classe d'un élève n'existe plus, elle est recréée. */
  async function restaurerCorbeille(id, avance) {
    const lot = lotCorbeille(id), m = await lot.get({ source: 'server' }); if (!m.exists) throw new Error('Ce lot n’est plus dans la corbeille.');
    const { codes, classes } = m.data(), recreees = new Set(classes); let n = 0;
    const remettre = chemins => db.runTransaction(async T => {
      const K = await Promise.all(chemins.map(p => T.get(copieDe(lot, p)))), V = await Promise.all(chemins.map((p, i) => K[i].exists ? T.get(db.doc(p)) : null)), e = /^eleves\//.test(chemins[0]) && K[0].exists ? K[0].data().classe : '', c = e ? await T.get(db.doc('classes/' + e)) : null;
      K.forEach((k, i) => { if (!k.exists) return; if (!V[i].exists) T.set(db.doc(chemins[i]), k.data()); T.delete(k.ref); }); if (c && !c.exists) T.set(c.ref, { cree: horodatage() }); return { e, la: !!e };
    });
    for (const c of classes) await remettre(['classes/' + c]);
    if (m.data().type === 'annee') await annulerAnnee(lot, m.data(), remettre);
    await parPaquets(codes, async c => { const r = await remettre(cheminsDe(c)); if (r.la) { n++; recreees.add(r.e); } }, avance);
    await NOMS.ramener(id, [...recreees]); await lot.delete(); return n;
  }
  /* ─────────── Nouvelle année scolaire (espace-prof-annee.js) ───────────
     plan : { depuis, anciennes: [classes], partis: [codes], classes: [{ nom, crees: [{ nom, prenom }], passes: [{ code, nom, prenom, corrige, dm: [devoirs à garder] }] }] }
     Le lot de la corbeille est écrit en premier, avec tout ce qui va changer : même arrêtée en route, l'opération s'annule d'un clic. */
  const rdvDe = c => ['rdvDemandes/' + c, 'rdvSuivi/' + c];
  async function nouvelleAnnee(plan, persos, avance) {
    const lot = db.collection('corbeille').doc(), vus = new Set(), code = () => { let c; do { c = nouveauCode(); } while (vus.has(c)); vus.add(c); return c; };
    const C = plan.classes.map(c => ({ ...c, id: db.collection('classes').doc().id, codes: c.crees.map(code) })), passes = C.flatMap(c => c.passes.map(p => ({ ...p, vers: c.id })));
    try { await lot.set({ le: horodatage(), type: 'annee', codes: plan.partis, classes: plan.anciennes, passes: passes.map(p => p.code), nouvelles: C.map(c => c.id), crees: C.flatMap(c => c.codes) }); } catch (e) { throw e.code === 'permission-denied' ? new Error('Rien n’a changé : Firebase a refusé. Les règles de sécurité sont-elles publiées ?') : e; }
    try {
      const crees = [], n = C.length + passes.length + plan.partis.length; let i = 0; const pas = () => avance && avance(++i, n);
      for (const c of C) { await NOMS.poserClasse(c.id, c.nom); await db.collection('classes').doc(c.id).set({ cree: horodatage() }); if (c.crees.length) crees.push(...(await ajouterEleves(c.id, c.crees, persos, [], c.codes)).map(e => ({ code: e.code, nom: e.nom, prenom: e.prenom, classe: c.nom }))); pas(); }
      await parPaquets(passes, async p => { await passer(lot, p, plan.depuis); pas(); });
      const noms = passes.filter(p => p.corrige); if (noms.length) await NOMS.poserEleves(noms.map(p => ({ code: p.code, n: p.nom, p: p.prenom })));
      await parPaquets(plan.partis, async c => { await deplacer(lot, cheminsDe(c)); pas(); });
      for (const c of plan.anciennes) await deplacer(lot, ['classes/' + c]);
      await NOMS.jeter(lot.id, plan.partis, plan.anciennes); return { lot: lot.id, crees, classe: C[0].id };
    } catch (e) { throw Object.assign(new Error(e.message || String(e)), { lot: lot.id }); }
  }
  /* Un élève reconnu : sa nouvelle classe, le même code. Ses devoirs et sa demande de rendez-vous de l'an dernier vont dans le lot. */
  const passer = (lot, p, depuis) => db.runTransaction(async T => {
    const r = db.collection('eleves').doc(p.code), [s, d, u] = await Promise.all([r, ...rdvDe(p.code).map(x => db.doc(x))].map(x => T.get(x))); if (!s.exists) return; const x = s.data(), garde = o => Object.fromEntries(Object.entries(o || {}).filter(([k]) => p.dm.includes(k)));
    const avant = { classe: x.classe }, ch = { classe: p.vers }; ['dm', 'dmRetour'].forEach(k => { if (x[k]) { avant[k] = x[k]; ch[k] = garde(x[k]); } });
    T.set(copieDe(lot, 'retour/' + p.code), avant); T.update(r, ch); if (d.exists && !(d.data().le && d.data().le.toMillis() >= depuis)) [d, u].forEach(y => { if (y.exists) { T.set(copieDe(lot, y.ref.path), y.data()); T.delete(y.ref); } });
  });
  /* Tout redevient comme avant. Les classes et les codes créés vont à leur tour dans la corbeille : du travail a pu y être fait. */
  async function annulerAnnee(lot, m, remettre) {
    await parPaquets(m.passes, async c => {
      await db.runTransaction(async T => { const k = copieDe(lot, 'retour/' + c), r = db.collection('eleves').doc(c), [a, s] = [await T.get(k), await T.get(r)]; if (!a.exists) return; const x = a.data(); if (s.exists) { const ch = { classe: x.classe }; ['dm', 'dmRetour'].forEach(q => { if (x[q]) ch[q] = { ...x[q], ...(s.data()[q] || {}) }; }); T.update(r, ch); } T.delete(k); }); await remettre(rdvDe(c));
    });
    const crees = new Set(m.crees), vides = [], la = []; for (const c of m.nouvelles) { const L = await codesDe(c); la.push(...L.filter(x => crees.has(x))); if (L.every(x => crees.has(x))) vides.push(c); }
    if (la.length) await jeter('annule', la, vides); else for (const c of vides) { await db.collection('classes').doc(c).delete(); await NOMS.oterClasse(c, []); }
  }
  async function purgerCorbeille(e) {
    const lot = lotCorbeille(e.id), P = [...e.codes.flatMap(cheminsDe), ...e.classes.map(c => 'classes/' + c), ...(e.passes || []).flatMap(c => ['retour/' + c, ...rdvDe(c)])];
    for (let i = 0; i < P.length; i += 400) { const b = db.batch(); P.slice(i, i + 400).forEach(p => b.delete(copieDe(lot, p))); await b.commit(); }
    await lot.delete(); await NOMS.oublier(e.id);
  }
  /* Les en-têtes des parties enregistrées : { code: { xp, le } } */
  async function parties(codes) { const o = {}; await Promise.all(codes.map(c => sansRegle(async () => { const s = await db.collection('sauvegardes').doc(c).get(); if (s.exists) o[c] = { xp: s.data().xp, le: s.data().le ? s.data().le.toMillis() : 0 }; }))); return o; }
  /* Sans classe : tous les élèves */
  function ecouterEleves(classe, rappel, erreur) {
    let docs = null;
    const dire = () => docs && NOMS.pret.then(() => docs && rappel(docs.map(eleveAvecNom)));
    NOMS.suivre(dire); const tous = db.collection('eleves'), stop = (classe ? tous.where('classe', '==', classe) : tous).onSnapshot(s => { docs = s.docs; dire(); }, erreur);
    return () => { docs = null; stop(); };
  }
  /* Le dossier en ligne, complété avec le nom gardé sur cet ordinateur */
  function eleveAvecNom(d) {
    const x = d.data(), l = NOMS.eleve(d.id), e = Object.assign({ code: d.id }, x, { prenom: l ? l.p : x.prenom || '', nom: l ? l.n : x.nom || '', enLigne: 'nom' in x || 'prenom' in x, connu: !!l });
    if (!e.prenom && !e.nom) e.nom = d.id;
    if (e.travail2) e.travail2 = remettreNoms(e.travail2, l ? { prenom: l.p, nom: l.n } : x);
    return e;
  }
  async function ajouterEleves(classe, liste, persos, tiragesExistants, codes) { // codes : déjà choisis (nouvelle année)
    const deja = tiragesExistants.slice();
    const lot = db.batch(), crees = [];
    for (const e of liste) {
      let code;
      if (codes) code = codes[crees.length]; else do { code = nouveauCode(); } while (crees.some(c => c.code === code));
      const tirage = tirerCartes(persos, deja); deja.push(tirage);
      const doc = { classe, tirage, cree: horodatage(), p2Debloquee: false };
      lot.set(db.collection('eleves').doc(code), doc);
      crees.push(Object.assign({ code, prenom: e.prenom, nom: e.nom }, doc));
    }
    await NOMS.poserEleves(crees.map(e => ({ code: e.code, p: e.prenom, n: e.nom })));
    try { await lot.commit(); } catch (e) { await NOMS.oterEleves(crees.map(x => x.code)); throw e; }
    return crees;
  }
  /* Devoirs maison (dm-prof.html) : toutes les classes à la fois. [{ code, classe, n, p, dm, dmRetour }] */
  function ecouterDevoirs(rappel, erreur) {
    let docs = null;
    const dire = () => docs && NOMS.pret.then(() => docs && rappel(docs.map(d => { const x = d.data(), l = NOMS.eleve(d.id) || { n: x.nom || '', p: x.prenom || '' }; return { code: d.id, classe: NOMS.classe(x.classe), n: l.n, p: l.p, dm: x.dm || {}, dmRetour: x.dmRetour || {} }; })));
    NOMS.suivre(dire); return db.collection('eleves').onSnapshot(s => { docs = s.docs; dire(); }, erreur);
  }
  /* Corrections des devoirs, d'un appareil du professeur à l'autre. { code: { cle: { j, maj } } } */
  function ecouterCorrections(rappel, erreur) { return db.collection('corrections').onSnapshot(s => { const o = {}; s.docs.forEach(d => { o[d.id] = d.data(); }); rappel(o); }, erreur); }
  /* On relit avant d'écrire : si un autre appareil a avancé depuis « connu », rien n'est écrasé ({ code: 'depasse' }) et la nouvelle version arrive par l'écoute. */
  async function poserCorrections(code, champs, connu) {
    const ref = db.collection('corrections').doc(code);
    return db.runTransaction(async T => {
      const s = await T.get(ref), la = s.exists ? s.data() : {};
      if (Object.keys(champs).some(k => la[k] && la[k].maj > connu[k])) throw Object.assign(new Error('version plus récente'), { code: 'depasse' });
      T.set(ref, champs, { merge: true });
    });
  }
  /* Corrigés des devoirs maison (dm-corriges.js) : { devoir: { j, ouvre } } ; « ouvre » : l'heure à partir de laquelle les élèves peuvent le lire */
  async function lireCorriges() { const o = {}; (await db.collection('corriges').get({ source: 'server' })).docs.forEach(d => { const x = d.data(); o[d.id] = { j: x.j, ouvre: x.ouvre ? x.ouvre.toMillis() : 0 }; }); return o; }
  async function poserCorrige(id, j, ouvre) { return db.collection('corriges').doc(id).set({ j, ouvre: firebase.firestore.Timestamp.fromMillis(ouvre), le: horodatage() }); }
  async function majEleve(code, champs) { return db.collection('eleves').doc(code).update(champs); }
  /* Tant que les nouvelles règles ne sont pas publiées, « corrections » est refusé : le reste doit marcher quand même. */
  /* La progression du site rangée sous ce code (sauvegarde-code.js) : l'en-tête, puis ses morceaux. null : rien, ou règles pas encore publiées */
  async function partie(code) { return sansRegle(async () => { const e = await db.collection('sauvegardes').doc(code).get(); return e.exists ? [e, ...(await e.ref.collection('morceaux').get()).docs] : null; }); }
  async function sansRegle(f) { try { return await f(); } catch (e) { if (e.code !== 'permission-denied') throw e; return null; } }
  /* Anciens dossiers : ce qui reste de nominatif en ligne, puis son retrait (les noms doivent déjà être sur l'ordinateur) */
  async function nomsEnLigne() {
    const [E, C] = await Promise.all([db.collection('eleves').get(), db.collection('classes').get()]);
    const dedans = x => { const cv = (x.travail2 || {}).cv, moi = (x.oral || {}).moi; return { cv, moi, oui: 'nom' in x || 'prenom' in x || [cv, moi].some(o => vraiNom(o, 'nom') || vraiNom(o, 'prenom')) || !!(moi && moi.classe) }; };
    return { eleves: E.docs.map(d => ({ d, x: d.data() })).filter(({ x }) => dedans(x).oui).map(({ d, x }) => { const { cv, moi } = dedans(x), v = k => x[k] || vraiNom(cv, k) || vraiNom(moi, k); return { code: d.id, n: v('nom'), p: v('prenom'), travail2: x.travail2 || null, oral: x.oral || null }; }),
      classes: C.docs.filter(d => d.data().nom).map(d => ({ id: d.id, nom: d.data().nom })) };
  }
  async function retirerNoms(L) {
    const f = effacerChamp(), T = [...L.eleves.map(e => { const m = { prenom: f, nom: f }; if (e.travail2) { let t = masquerNoms(e.travail2); t = remasquer(t, e); m.travail2 = t; } if (e.oral) m.oral = masquerOral(e.oral, { prenom: e.p, nom: e.n }); return [db.collection('eleves').doc(e.code), m]; }), ...L.classes.map(c => [db.collection('classes').doc(c.id), { nom: f }])];
    for (let i = 0; i < T.length; i += 200) { const lot = db.batch(); T.slice(i, i + 200).forEach(([r, m]) => lot.update(r, m)); await lot.commit(); }
  }
  /* Le nom donné par le professeur peut s'écrire autrement que celui tapé par l'élève : on retire les deux */
  function remasquer(t, e) { const cv = t.cv || {}, x = masquerNoms(Object.assign({}, t, { cv: Object.assign({}, cv, { prenom: e.p, nom: e.n }) })); if (x.cv) { x.cv.prenom = cv.prenom ? '[prénom]' : ''; x.cv.nom = cv.nom ? '[nom]' : ''; } return x; }
  async function changerCode(code) { // nouveau code, même dossier (en cas de code perdu ou divulgué)
    const ref = db.collection('eleves').doc(code);
    const s = await ref.get(); if (!s.exists) throw new Error('Élève introuvable');
    const nv = nouveauCode(), l = NOMS.eleve(code) || { n: s.data().nom || '', p: s.data().prenom || '' };
    await NOMS.poserEleves([{ code: nv, n: l.n, p: l.p }]);
    const lot = db.batch();
    lot.set(db.collection('eleves').doc(nv), s.data()); lot.delete(ref);
    const cor = await sansRegle(() => db.collection('corrections').doc(code).get()).catch(() => null);
    if (cor && cor.exists) { lot.set(db.collection('corrections').doc(nv), cor.data()); lot.delete(cor.ref); }
    for (const c of ['rdvDemandes', 'rdvSuivi']) { const x = await sansRegle(() => db.collection(c).doc(code).get()); if (x && x.exists) { lot.set(db.collection(c).doc(nv), x.data()); lot.delete(x.ref); } }
    const p = await partie(code);
    if (p) { const ici = db.collection('sauvegardes').doc(nv); p.forEach((d, i) => { lot.set(i ? ici.collection('morceaux').doc(d.id) : ici, d.data()); lot.delete(d.ref); }); }
    try { await lot.commit(); } catch (e) { await NOMS.oterEleves([nv]); throw e; }
    await NOMS.oterEleves([code]);
    return nv;
  }
  const effacerChamp = () => firebase.firestore.FieldValue.delete();

  /* ─────────── Rendez-vous avec la Psy-EN (espace-prof-rdv.js) ───────────
     rappel([{ code, sujets, texte, creneaux, le, etat, quand, lieu, mot }]) ; dates en millisecondes */
  function ecouterRdv(rappel, erreur) {
    let D = null, S = null, fini = false; const ms = t => t && t.toMillis ? t.toMillis() : 0;
    const dire = () => { if (!fini && D && S) rappel(D.docs.map(d => { const x = d.data(), s = S.docs.find(y => y.id === d.id), y = s ? s.data() : {}; return { code: d.id, sujets: Array.isArray(x.sujets) ? x.sujets : [], texte: String(x.texte || ''), creneaux: String(x.creneaux || ''), le: ms(x.le), etat: y.etat || 'recue', quand: ms(y.quand), lieu: String(y.lieu || ''), mot: String(y.mot || '') }; })); };
    const rate = e => { if (!fini) { fini = true; stop(); erreur(e); } }, a = db.collection('rdvDemandes').onSnapshot(s => { D = s; dire(); }, rate), b = db.collection('rdvSuivi').onSnapshot(s => { S = s; dire(); }, rate);
    function stop() { fini = true; a(); b(); } return stop;
  }
  /* « le » : la demande que le professeur a sous les yeux. Si l'élève l'a changée entre-temps, rien n'est écrit. */
  async function traiterRdv(code, le, champs) {
    const s = db.collection('rdvSuivi').doc(code), d = db.collection('rdvDemandes').doc(code);
    return db.runTransaction(async T => {
      const x = await T.get(d); if (!x.exists) throw Object.assign(new Error('L’élève vient d’annuler sa demande.'), { code: 'change' }); if (x.data().le.toMillis() !== le) throw Object.assign(new Error('L’élève vient de changer sa demande. Fermez cette fenêtre pour voir la nouvelle version.'), { code: 'change' });
      T.set(s, Object.assign({ le: horodatage() }, champs));
    });
  }
  const fixerRdv = (code, le, o) => traiterRdv(code, le, { etat: 'fixe', quand: firebase.firestore.Timestamp.fromMillis(o.quand), lieu: o.lieu, mot: o.mot });
  const demanderCreneaux = (code, le, mot) => traiterRdv(code, le, { etat: 'autres', mot });
  const rdvFait = (code, le) => traiterRdv(code, le, { etat: 'fait' });
  async function supprimerRdv(code) { const lot = db.batch(); lot.delete(db.collection('rdvDemandes').doc(code)); lot.delete(db.collection('rdvSuivi').doc(code)); return lot.commit(); }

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
    masquerNoms, masquerOral, remettreNoms, nomsEnLigne, retirerNoms, toutEffacer,
    eleveOuvrir, eleveMaj, eleveEcouter,
    profConnexion, profDeconnexion, profReinitMdp, surEtatProf,
    ecouterClasses, creerClasse, renommerClasse, supprimerClasse,
    ecouterEleves, ecouterDevoirs, ecouterCorrections, poserCorrections, lireCorriges, poserCorrige, ajouterEleves, majEleve, supprimerEleve, changerCode,
    nouvelleAnnee, ecouterCorbeille, restaurerCorbeille, purgerCorbeille, parties,
    ecouterRdv, fixerRdv, demanderCreneaux, rdvFait, supprimerRdv,
    temoignagesPublies, envoyerTemoignage, ecouterTemoignages, ecouterTemoignagesPublies,
    publierTemoignage, retirerTemoignage, statutTemoignage, supprimerTemoignage, nouvelId
  };
})();
