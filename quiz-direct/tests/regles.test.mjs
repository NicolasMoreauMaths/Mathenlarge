// Règles Firestore du quiz, essayées contre l'émulateur (Java). Voir LISEZMOI.md.
//   FB=<dossier où firebase-tools et @firebase/rules-unit-testing sont installés>
//   cd $FB && npx firebase emulators:exec --only firestore --project demo-mission-cv "node <dépôt>/quiz-direct/tests/regles.test.mjs"
import { readFileSync } from 'node:fs'; import { createRequire } from 'node:module'; import { join, dirname } from 'node:path'; import { fileURLToPath } from 'node:url';
const ICI = dirname(fileURLToPath(import.meta.url)), require = createRequire(join(process.env.FB || process.cwd(), 'x.js'));
const { initializeTestEnvironment, assertFails, assertSucceeds } = require('@firebase/rules-unit-testing');
const F = require('firebase/firestore'), { doc, getDoc, getDocs, setDoc, updateDoc, deleteDoc, collection, serverTimestamp, Timestamp, onSnapshot } = F;
export const regles = () => `rules_version = '2';\nservice cloud.firestore {\n  match /databases/{database}/documents {\n    function estProf() { return request.auth != null && exists(/databases/$(database)/documents/profs/$(request.auth.uid)); }\n    match /profs/{uid} { allow get: if request.auth != null && request.auth.uid == uid; }\n${readFileSync(join(ICI, '../../quiz-direct-firestore.rules'), 'utf8')}\n  }\n}\n`;
const env = await initializeTestEnvironment({ projectId: 'demo-mission-cv', firestore: { host: '127.0.0.1', port: 8080, rules: regles() } }); await env.clearFirestore();
await env.withSecurityRulesDisabled(async (c) => setDoc(doc(c.firestore(), 'profs/prof'), { ok: true }));
const P = env.authenticatedContext('prof').firestore(), X = env.authenticatedContext('intrus').firestore(), E = env.unauthenticatedContext().firestore();
let n = 0, ko = 0; const t = async (nom, p) => { n++; try { await p; console.log('✓', nom); } catch (e) { ko++; console.log('✗', nom, '→', String(e.message).slice(0, 160)); } }; const oui = (nom, p) => t(nom, assertSucceeds(p)), non = (nom, p) => t(nom, assertFails(p));
const S = (l) => l.repeat(26), H = 3600e3, salle = (x = {}) => ({ e: 'salon', n: 0, q: '', sol: '', t0: null, pris: [], ex: [], ferme: false, res: {}, expire: Timestamp.fromMillis(Date.now() + 5 * H), ...x });
const G = 'quizDirect/482913', av = (k, s, x = {}) => ({ s, d: 0, le: serverTimestamp(), ...x }), rep = (a, k, r, x = {}) => ({ a, n: k, r, le: serverTimestamp(), ...x });
await oui('un code libre se lit (il n’existe pas)', getDoc(doc(E, G)));
await non('un élève ne crée pas de partie', setDoc(doc(E, G), salle())); await non('un compte sans droit de professeur non plus', setDoc(doc(X, G), salle()));
await non('pas de partie de plus de 6 heures', setDoc(doc(P, G), salle({ expire: Timestamp.fromMillis(Date.now() + 9 * H) })));
await oui('le professeur ouvre une partie', setDoc(doc(P, G), salle())); await oui('un élève lit l’écran en cours', getDoc(doc(E, G))); await non('un élève ne liste pas les parties', getDocs(collection(E, 'quizDirect')));
await oui('l’élève 1 prend le n° 7', setDoc(doc(E, G + '/a/7'), av(7, S('a')))); await non('un autre ne prend pas le n° 7', setDoc(doc(E, G + '/a/7'), av(7, S('b')))); await non('ni en modifiant la clé', updateDoc(doc(E, G + '/a/7'), { s: S('b') })); await non('ni en l’effaçant', deleteDoc(doc(E, G + '/a/7')));
await oui('l’élève 2 prend le n° 8', setDoc(doc(E, G + '/a/8'), av(8, S('b')))); await non('avatar n° 65', setDoc(doc(E, G + '/a/65'), av(65, S('c')))); await non('avatar n° 0', setDoc(doc(E, G + '/a/0'), av(0, S('c')))); await non('avatar « toto »', setDoc(doc(E, G + '/a/toto'), av(1, S('c'))));
await non('un avatar avec un texte en plus', setDoc(doc(E, G + '/a/9'), av(9, S('c'), { nom: 'Kevin' }))); await non('une clé trop longue', setDoc(doc(E, G + '/a/9'), av(9, S('c') + 'c'))); await non('une heure inventée', setDoc(doc(E, G + '/a/9'), av(9, S('c'), { le: Timestamp.fromMillis(1) })));
await non('un élève ne lit pas les avatars (les clés)', getDoc(doc(E, G + '/a/7'))); await non('ni leur liste', getDocs(collection(E, G + '/a')));
await non('pas de réponse dans la salle d’attente', setDoc(doc(E, G + '/r/' + S('a')), rep(7, 0, '1')));
await oui('le professeur pose la question 1', updateDoc(doc(P, G), { e: 'question', n: 1, q: '{"k":"nb"}', t0: serverTimestamp() }));
await non('un élève ne change pas la question', updateDoc(doc(E, G), { q: '{}' })); await non('ni l’étape', updateDoc(doc(E, G), { e: 'resultat' })); await non('ni les points', updateDoc(doc(E, G), { res: { aaaaaa: [999, 999, 1] } })); await non('ni n’efface la partie', deleteDoc(doc(E, G)));
await t('la bonne réponse n’est pas en ligne', getDoc(doc(E, G)).then((s) => { if (s.data().sol !== '' || /"j"|"ok"/.test(s.data().q)) throw new Error('visible'); }));
await oui('l’élève 1 répond', setDoc(doc(E, G + '/r/' + S('a')), rep(7, 1, '-12,5'))); await non('il ne répond pas deux fois', setDoc(doc(E, G + '/r/' + S('a')), rep(7, 1, '12'))); await non('il ne répond pas à la place du n° 8', setDoc(doc(E, G + '/r/' + S('a')), rep(8, 1, '12'))); await non('ni avec une clé au hasard', setDoc(doc(E, G + '/r/' + S('z')), rep(8, 1, '12')));
await non('du texte dans une réponse', setDoc(doc(E, G + '/r/' + S('b')), rep(8, 1, 'coucou'))); await non('une réponse trop longue', setDoc(doc(E, G + '/r/' + S('b')), rep(8, 1, '1'.repeat(41)))); await non('un champ en plus', setDoc(doc(E, G + '/r/' + S('b')), rep(8, 1, '1', { x: 1 }))); await non('une réponse à la question suivante', setDoc(doc(E, G + '/r/' + S('b')), rep(8, 2, '1'))); await non('une heure de téléphone', setDoc(doc(E, G + '/r/' + S('b')), rep(8, 1, '1', { le: Timestamp.now() })));
await non('un élève ne lit pas sa propre réponse, ni celle des autres', getDoc(doc(E, G + '/r/' + S('a')))); await non('ni toutes', getDocs(collection(E, G + '/r'))); await non('il n’efface pas une réponse', deleteDoc(doc(E, G + '/r/' + S('a'))));
await oui('le professeur lit tout', Promise.all([getDocs(collection(P, G + '/a')), getDocs(collection(P, G + '/r'))]));
await oui('un retardataire arrive pendant une question', setDoc(doc(E, G + '/a/9'), av(9, S('c')))); await oui('et répond', setDoc(doc(E, G + '/r/' + S('c')), rep(9, 1, '3/8')));
await oui('le professeur révèle', updateDoc(doc(P, G), { e: 'resultat', sol: '{}' })); await non('trop tard pour répondre', setDoc(doc(E, G + '/r/' + S('b')), rep(8, 1, '4')));
await oui('question 2', updateDoc(doc(P, G), { e: 'question', n: 2, q: '{}', sol: '', t0: serverTimestamp() })); await oui('l’élève 1 répond à la question 2', setDoc(doc(E, G + '/r/' + S('a')), rep(7, 2, '0:3')));
await oui('le professeur retire le n° 8', deleteDoc(doc(P, G + '/a/8'))); await non('le n° 8 ne peut plus répondre', setDoc(doc(E, G + '/r/' + S('b')), rep(8, 2, '4'))); await oui('le n° 8 est de nouveau libre', setDoc(doc(E, G + '/a/8'), av(8, S('d'))));
await oui('arrivées fermées', updateDoc(doc(P, G), { ferme: true })); await non('plus personne n’entre', setDoc(doc(E, G + '/a/10'), av(10, S('e')))); await oui('ceux qui jouent continuent', setDoc(doc(E, G + '/r/' + S('d')), rep(8, 2, '4')));
await env.withSecurityRulesDisabled(async (c) => updateDoc(doc(c.firestore(), G), { expire: Timestamp.fromMillis(Date.now() - 1000), ferme: false }));
await non('partie expirée : illisible', getDoc(doc(env.unauthenticatedContext().firestore(), G))); await non('partie expirée : on n’y entre plus', setDoc(doc(E, G + '/a/11'), av(11, S('f')))); await oui('le professeur peut encore l’effacer', deleteDoc(doc(P, G)));
await env.cleanup(); console.log(`\n${n - ko}/${n} essais réussis`); process.exit(ko ? 1 : 0);
