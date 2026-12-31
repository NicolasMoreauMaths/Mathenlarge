/* ═══════════════════════════════════════════════════════════════
   Mission Oral — préparer un exposé de cinq minutes (mission-oral.html)

   L'élève raconte ce qu'il a fait au collège, ce qu'il y a appris (matières,
   compétences, preuves), puis ses pistes pour la suite. La page met en diapos,
   il note ses mots-clés, répète et s'entraîne aux questions du jury.
   Attendus officiels et sources : orientation-images/ATTENDUS-ORAL.md

   Où est quoi :
     - ici : les réponses de l'élève, les types de diapos, la répétition, le jury, l'enregistrement ;
     - mission-oral/moteur.js : le modèle d'une diapo (des éléments posés) et son dessin ;
     - mission-oral/styles.js, gabarits.js : les 21 styles et la mise en page de départ ;
     - mission-oral/editeur.js : déplacer, agrandir, écrire, ajouter, animer ;
     - mission-oral/lecteur.js : la présentation plein écran ; export.js : PowerPoint et fichier à emporter.

   Données :
     - navigateur : localStorage « missionoral:v1:{code} » ; images de l'élève dans
       IndexedDB « mel_oral » (jamais envoyées) ;
     - mode classe : champ « oral » du document /eleves/{code} (même code que Mission CV).
       Si les règles Firestore ne l'autorisent pas encore, le travail reste sur l'appareil.
   ═══════════════════════════════════════════════════════════════ */
(function () {
'use strict';
const { esc, ic } = MCV;
const $ = s => document.querySelector(s);
const app = $('#app');
document.querySelectorAll('[data-ic]').forEach(e => e.innerHTML = ic(e.dataset.ic));
const MO = window.MO;
const vide = s => !String(s == null ? '' : s).trim();
const mots = s => String(s || '').trim().split(/\s+/).filter(Boolean).length;
const normalise = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const chiffres = s => String(s || '').replace(/\D/g, '');
const lireJSON = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };

/* ══════════════ Petits outils de texte ══════════════ */
const net = s => String(s == null ? '' : s).trim().replace(/[ \t]+/g, ' ');
const maj = s => { s = net(s); return s ? s[0].toUpperCase() + s.slice(1) : ''; };
// minuscule au début, sauf sigle (« SVT ») ou nom propre évident
const minu = s => { s = net(s); return s && /^[A-ZÀ-Ý][a-zà-ÿ’' ]/.test(s) ? s[0].toLowerCase() + s.slice(1) : s; };
const pt = s => { s = maj(s); return !s ? '' : /[.!?…]$/.test(s) ? s : s + '.'; };
const sansPt = s => net(s).replace(/[.;,\s]+$/, '');
const enumerer = a => a.length <= 1 ? a.join('') : a.slice(0, -1).join(', ') + ' et ' + a[a.length - 1];
const de = x => (/^[aeiouyhàâäéèêëîïôöùûü]/i.test(net(x)) ? 'd’' : 'de ') + net(x);


/* ══════════════ Listes ══════════════ */
const MATIERES = ['Français', 'Mathématiques', 'Histoire-géographie', 'Anglais', 'Espagnol', 'Allemand', 'SVT', 'Physique-chimie', 'Technologie', 'EPS',
  'Arts plastiques', 'Éducation musicale', 'Latin'];
const VOIES = [
  { id: 'gt', t: 'Seconde générale et technologique' },
  { id: 'pro', t: 'Seconde professionnelle' },
  { id: 'cap', t: 'CAP' }
];
const NIVEAUX = [
  { id: 'cap', t: 'CAP', d: '2 ans après la 3e', ans: 2 },
  { id: 'bacpro', t: 'Bac professionnel', d: '3 ans après la 3e', ans: 3 },
  { id: 'bac2', t: 'Bac + 2', d: 'BTS…', ans: 5, sup: 2 },
  { id: 'bac3', t: 'Bac + 3', d: 'BUT, licence, diplôme d’État…', ans: 6, sup: 3 },
  { id: 'bac5', t: 'Bac + 5', d: 'master, école d’ingénieurs…', ans: 8, sup: 5 },
  { id: 'bac6', t: 'Bac + 6 ou plus', d: 'médecine, doctorat…', ans: 9, sup: 6, plus: true }
];

/* ══════════════ État et enregistrement ══════════════ */
const CLE = 'missionoral:v1:', CLE_CV = 'missioncv:v1:';
function etatNeuf() {
  return { v: 1, etape: 'diapos', ou: '', theme: 'encre', modele: 'papier', cible: 5, transition: 'fondu', vie: true, diapos: [], jury: {},
    moi: { prenom: '', nom: '', classe: '', college: '', ville: '', accord: '', qualites: [], loisirs: [] },
    college: { matieres: [], pourquoi: '', aime: [], engagements: [], fierte: '', ameliorer: '' },
    lycee: { voies: [], precision: '', nom: '', ville: '', pourquoi: '' },
    metier: { nom: '', decouverte: '', precision: '', missions: ['', '', ''], lieux: [], qualites: [], niveau: '', diplome: '', plait: '', difficile: '', credit: '' },
    docs: { cv: true, lettre: true, masquer: true, points: [], lien: '' },
    conclusion: { appris: '', etapes: [] },
    notes: {}, essais: [] };
}
// complète un état enregistré (ancienne version, champ manquant) avec la structure actuelle
function fusion(base, charge) {
  if (!charge || typeof charge !== 'object') return base;
  Object.keys(base).forEach(k => {
    const b = base[k], c = charge[k];
    if (c == null) return;
    if (Array.isArray(b)) { if (Array.isArray(c)) base[k] = c; }
    else if (b && typeof b === 'object') { if (typeof c === 'object' && !Array.isArray(c)) base[k] = k === 'notes' || k === 'jury' ? c : fusion(b, c); }
    else if (typeof c === typeof b) base[k] = c;
  });
  if (charge.majLocal) base.majLocal = charge.majLocal;
  return base;
}
let S = null;
const leger = () => Object.assign({}, S, { diapos: S.diapos.map(MO.alleger) }); // seulement ce que l'élève a changé, le reste se recalcule
const Store = {
  mode: 'essai', code: 'ESSAI', doc: null, enAttente: false, minuterie: null, refus: false,
  enregistrer(immediat) {
    if (!S || this.mode === 'lecture') return;
    S.majLocal = Date.now();
    try { localStorage.setItem(CLE + this.code, JSON.stringify(leger())); } catch (e) {}
    if (this.mode !== 'classe') return indiquer('local');
    if (this.refus) return indiquer('seul');
    this.enAttente = true; indiquer('attente');
    clearTimeout(this.minuterie);
    this.minuterie = setTimeout(() => this.pousser(), immediat ? 0 : 4000);
  },
  async pousser() {
    if (!this.enAttente || !S) return;
    this.enAttente = false;
    try { await MCVFB.eleveMaj(this.code, { oral: MCVFB.masquerOral(JSON.parse(JSON.stringify(leger()))) }); indiquer('ligne'); }
    catch (e) {
      if (e && e.code === 'permission-denied') { this.refus = true; indiquer('seul'); return; }
      this.enAttente = true; indiquer('horsligne'); clearTimeout(this.minuterie); this.minuterie = setTimeout(() => this.pousser(), 15000);
    }
  }
};
function indiquer(etat) {
  const el = $('#sauve'); if (!el) return;
  const T = { local: ['check', 'Enregistré'], attente: ['cloud-check', 'Enregistrement…'], ligne: ['cloud-check', 'Enregistré en ligne'],
    horsligne: ['cloud-slash', 'Hors ligne : gardé sur cet ordinateur'], seul: ['check', 'Enregistré sur cet ordinateur'] }[etat];
  el.innerHTML = ic(T[0]) + '<span class="t">' + T[1] + '</span>'; el.title = T[1]; el.classList.toggle('alerte', etat === 'horsligne');
  el.classList.add('vu'); clearTimeout(el._t);
  if (etat !== 'horsligne' && etat !== 'attente') el._t = setTimeout(() => el.classList.remove('vu'), 1600);
}
let tSauve = null;
function sauver() { clearTimeout(tSauve); tSauve = setTimeout(() => Store.enregistrer(), 350); }
function sauverMaintenant() { if (S) { clearTimeout(tSauve); Store.enregistrer(true); } }
window.addEventListener('beforeunload', sauverMaintenant);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') sauverMaintenant(); });

// « moi.nom » : une réponse commune ; « @nom » : une réponse de la diapo ouverte
const racine = c => c[0] === '@' ? [diapo(idCourant()).f, c.slice(1)] : [S, c];
const lire = chemin => { const [o0, c] = racine(chemin); return c.split('.').reduce((o, k) => o == null ? '' : o[k], o0); };
function ecrire(chemin, val) { const [o0, c] = racine(chemin), p = c.split('.'), d = p.pop(); p.reduce((o, k, i) => { if (o[k] == null || typeof o[k] !== 'object') o[k] = /^\d+$/.test(p[i + 1] || d) ? [] : {}; return o[k]; }, o0)[d] = val; }
const fem = () => S.moi.accord === 'f';

/* Ancienne image du métier (une seule par élève) : reprise dans « Mes images ». */
const cleImage = () => CLE + Store.code + ':image';
function lireImage() { if (Store.mode === 'lecture') return ''; try { return localStorage.getItem(cleImage()) || ''; } catch (e) { return ''; } }
function reduireImage(fichier, garderVide) { // garderVide : une image détourée garde son fond transparent
  return new Promise((ok, ko) => {
    const url = URL.createObjectURL(fichier), img = new Image();
    img.onload = () => { const k = Math.min(1, 1400 / Math.max(img.width, img.height));
      const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      const x = c.getContext('2d');
      if (garderVide && !/jpe?g/.test(fichier.type)) { x.drawImage(img, 0, 0, c.width, c.height); const p = x.getImageData(0, 0, c.width, c.height).data; for (let i = 3; i < p.length; i += 4) if (p[i] < 200) { URL.revokeObjectURL(url); return ok(c.toDataURL('image/png')); } }
      x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url); ok(c.toDataURL('image/jpeg', .82)); };
    img.onerror = () => { URL.revokeObjectURL(url); ko(new Error('image')); };
    img.src = url;
  });
}

/* ══════════════ Le CV et la lettre faits dans Mission CV (partie 2) ══════════════ */
let CVD = null;
function chargerCV() {
  let p2 = null;
  const local = Store.mode === 'lecture' ? null : lireJSON(CLE_CV + Store.code), l2 = local && local.p2 || null;
  const d2 = Store.doc && Store.doc.travail2 || null; // version en ligne : coordonnées déjà masquées, sans photo
  if (l2 && d2) p2 = (d2.majLocal || 0) > (l2.majLocal || 0) ? d2 : l2; else p2 = l2 || d2;
  if (!p2 || !p2.cv) return CVD = null;
  let photo = '';
  if (Store.mode !== 'lecture') { try { photo = localStorage.getItem(CLE_CV + Store.code + ':photo') || ''; } catch (e) {} }
  const c = p2.cv, L = p2.lettre || {};
  const cvPret = !!p2.modele && (!vide(c.accroche) || (c.competences || []).length > 0 || (c.qualites || []).length > 0 || (c.formations || []).some(f => !vide(f.diplome)));
  const lettrePrete = ['vous', 'moi', 'nous'].some(k => !vide(L[k]));
  return CVD = { cv: c, lettre: L, modele: p2.modele, projet: p2.projet || {}, accord: p2.accord || '', photo, cvPret, lettrePrete };
}
function masquerTel(t) { const d = chiffres(t); return vide(t) ? '' : (d.length >= 2 ? d.slice(0, 2) : '') + ' •• •• •• ••'; }
function masquerEmail(e) { const m = /^\s*([^@\s]+)@([^@\s]+)\s*$/.exec(String(e || '')); return vide(e) ? '' : m ? m[1][0] + '•••@' + m[2] : '•••'; }
function masquerTexte(t, cv) {
  if (vide(t)) return t;
  let r = String(t);
  if (cv && String(cv.adresse || '').trim().length > 3) r = r.split(String(cv.adresse).trim()).join('•••');
  r = r.replace(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g, masquerEmail);
  r = r.replace(/(\+33\s?|0)[1-9](?:[\s.-]?\d{2}){4}/g, masquerTel);
  return r;
}
/* En ligne, le nom est remplacé par [prénom] et [nom] : on le remet dès qu'on le connaît, sur cet ordinateur. */
const MARQUE = /^\[(prénom|nom)\]$/i, sansMarque = v => MARQUE.test(v || '') ? '' : v || '';
const avecNom = x => MCVFB.remettreNoms(x, S.moi);
function cvPourDiapo() {
  const c = Object.assign({ titreExp: 'Expériences et activités' }, avecNom(CVD.cv));
  if (S.docs.masquer) { c.adresse = vide(c.adresse) ? '' : '•••'; c.tel = masquerTel(c.tel); c.email = masquerEmail(c.email); }
  if (CVD.photo && !c.sansPhoto) c.photoURL = CVD.photo; else if (!c.photoURL) c.sansPhoto = true;
  return c;
}
function lettrePourDiapo() {
  const L = avecNom(CVD.lettre), R = {};
  ['expediteur', 'destinataire', 'lieuDate', 'objet', 'appel', 'vous', 'moi', 'nous', 'conclusion', 'politesse', 'signature'].forEach(k => {
    R[k] = S.docs.masquer && typeof L[k] === 'string' ? masquerTexte(L[k], CVD.cv) : L[k]; });
  return R;
}
const cvDispo = () => !!(CVD && CVD.cvPret && S.docs.cv);
const lettreDispo = () => !!(CVD && CVD.lettrePrete && S.docs.lettre);

/* Au premier lancement : on reprend ce qu'on sait déjà (nom donné par le professeur, CV). */
function preremplir() {
  const d = Store.doc || {}, c = CVD && CVD.cv || {}, m = S.moi;
  if (vide(m.prenom)) m.prenom = d.prenom || sansMarque(c.prenom);
  if (vide(m.nom)) m.nom = d.nom || sansMarque(c.nom);
  if (!m.accord && CVD && CVD.accord) m.accord = CVD.accord;
  const f = (c.formations || []).find(x => /coll[eè]ge/i.test(x.etablissement || ''));
  if (f) { if (vide(m.college)) m.college = net(f.etablissement); if (vide(m.ville)) m.ville = net(f.ville); }
  else if (vide(m.ville) && !vide(c.ville) && !String(c.ville).includes('•')) m.ville = net(c.ville);
}

/* ══════════════ Raccourcis sur les réponses ══════════════ */
const nomComplet = () => [net(S.moi.prenom), net(S.moi.nom)].filter(Boolean).join(' ');
const nomCollege = () => net(S.moi.college).replace(/^(le\s+)?coll[eè]ge\s+/i, '');
const nomLycee = () => net(S.lycee.nom).replace(/^(le\s+)?lyc[ée]e\s+/i, '');
// la ville du lycée, sauf si elle figure déjà dans son nom (« Lycée polyvalent de Cachan »)
const villeLycee = () => { const v = net(S.lycee.ville); return v && !normalise(nomLycee()).includes(normalise(v)) ? v : ''; };
const metier = () => sansPt(S.metier.nom);
const missions = () => S.metier.missions.map(sansPt).filter(Boolean);
const voies = () => S.lycee.voies.map(id => VOIES.find(v => v.id === id)).filter(Boolean);
const niveau = () => NIVEAUX.find(n => n.id === S.metier.niveau) || null;
function anneeScolaire() { const d = new Date(), a = d.getFullYear(); return d.getMonth() >= 7 ? a + ' – ' + (a + 1) : (a - 1) + ' – ' + a; }

function alerteVoie() {
  const n = niveau(), V = S.lycee.voies;
  if (!n || !V.length) return '';
  if ((n.id === 'cap' || n.id === 'bacpro') && V.every(v => v === 'gt'))
    return `Un ${n.id === 'cap' ? 'CAP' : 'bac pro'} se prépare dans la <b>voie professionnelle</b>, mais tu as choisi la seconde générale et technologique. Vérifie que ton lycée et ton métier vont bien ensemble, ou explique ton choix.`;
  if (n.sup >= 3 && V.every(v => v === 'cap'))
    return `Ce métier demande des études longues (${esc(n.t)}), et tu envisages un CAP. Ce n’est pas impossible (il existe des passerelles), mais vérifie le parcours avec ton professeur ou sur l’Onisep.`;
  return '';
}
let lyceesCharges = false;
function listeLycees() { // les lycées de la page « Les lycées autour de nous », proposés en saisie automatique
  const remplir = () => { let d = $('#liste-lycees'); if (!d) { d = document.createElement('datalist'); d.id = 'liste-lycees'; document.body.appendChild(d); }
    d.innerHTML = (window.LYCEES || []).map(l => `<option value="${esc(l.nom)}">${esc(l.ville)}</option>`).join(''); };
  if (window.LYCEES) return remplir();
  if (lyceesCharges) return; lyceesCharges = true;
  const s = document.createElement('script'); s.src = 'lycees-autour-donnees.js'; s.onload = remplir; document.head.appendChild(s);
}

/* ══════════════ Compétences, en mots d'élève (rattachées aux cinq domaines du socle : voir orientation-images/ATTENDUS-ORAL.md) ══════════════ */
const COMPETENCES = ['Travailler en équipe', 'M’organiser, tenir un délai', 'Prendre la parole', 'Écrire pour être compris', 'Chercher et vérifier une information', 'Raisonner, résoudre un problème', 'Créer, fabriquer',
  'Utiliser un outil numérique', 'M’entraîner, persévérer', 'Prendre une responsabilité', 'Donner un avis argumenté', 'Parler une autre langue'];
const DISCIPLINES = MATIERES.concat(['EMC', 'Physique', 'Chimie', 'Vie de classe']).filter((x, i, A) => !['Physique', 'Chimie'].includes(x) && A.indexOf(x) === i);

/* ══════════════ Images ══════════════
   Une image est une référence : « p:stade » (photo du site), « d:lire » (dessin du site), « moi » (image de l'élève).
   Les images de l'élève restent dans ce navigateur (IndexedDB) : jamais envoyées, jamais vues en ligne. */
const PHOTOS = [['cour', 'Une cour'], ['casiers', 'Des casiers'], ['salle', 'Une salle, un piano'], ['stade', 'Un stade'], ['escalade', 'Un mur d’escalade'], ['theatre', 'Un théâtre'], ['concert', 'Une salle de concert'], ['tele', 'Un studio de télévision'],
  ['musee', 'Un muséum'], ['baleine', 'Un squelette de baleine'], ['atelier', 'Un atelier'], ['bois', 'Une menuiserie'], ['mesures', 'Un laboratoire'], ['soufflerie', 'Une soufflerie'], ['soin', 'Une salle de soins'], ['foret', 'Un sentier'], ['automne', 'Une forêt en automne'],
  ['montagne', 'La montagne'], ['neige', 'La neige'], ['mer', 'La mer'], ['port', 'Un port'], ['ville', 'Une rue']];
const DESSINS = [['lire', 'Lire'], ['lecture', 'Étudier'], ['documents', 'Trop de papiers'], ['deballer', 'Découvrir'], ['telephone', 'Filmer'], ['danse', 'Danser'], ['musique', 'Bouger en musique'], ['courir', 'Courir'], ['elan', 'S’élancer'], ['roller', 'Rouler'], ['sauter', 'Sauter'],
  ['plante', 'Jardiner'], ['chien', 'Un chien'], ['animal', 'Prendre soin'], ['aider', 'Aider'], ['calme', 'Se calmer'], ['jouer', 'Jouer']];
const enData = b => new Promise((ok, ko) => { const f = new FileReader(); f.onload = () => ok(f.result); f.onerror = ko; f.readAsDataURL(b); });
const MesImages = {
  bd: null, M: {}, perdu: false,
  async ouvrir(code) {
    this.M = {}; this.code = code;
    try {
      this.bd = this.bd || await new Promise((ok, ko) => { const r = indexedDB.open('mel_oral', 1); r.onupgradeneeded = () => r.result.createObjectStore('images'); r.onsuccess = () => ok(r.result); r.onerror = () => ko(r.error); });
      await new Promise((ok, ko) => { const r = this.bd.transaction('images').objectStore('images').openCursor(IDBKeyRange.bound(code + '|', code + '|\uffff')); r.onsuccess = () => { const c = r.result; if (!c) return ok(); this.M[c.key.slice(code.length + 1)] = c.value; c.continue(); }; r.onerror = () => ko(r.error); });
    } catch (e) { this.perdu = true; }
  },
  poser(cle, data) {
    if (data) this.M[cle] = data; else delete this.M[cle];
    if (!this.bd) return;
    try { const s = this.bd.transaction('images', 'readwrite').objectStore('images'); data ? s.put(data, this.code + '|' + cle) : s.delete(this.code + '|' + cle); } catch (e) { this.perdu = true; }
  }
};
/* ══════════════ Les types de diapos ══════════════
   titre, part (partie de l'exposé), but (à quoi elle sert), champs, vide, dire (pistes pour parler).
   contenu(f, d) : ce que la diapo raconte ; mission-oral/gabarits.js en fait des éléments posés sur la page.
   exp : c'est une expérience vécue, elle doit être reliée à une discipline et à une compétence.
   lien : la réponse d'où vient le texte. Écrire dans la diapo remplit donc aussi la question (« L: » : une liste, une ligne par réponse). */
const T1 = (k, l, plus) => Object.assign({ type: 'texte', k, l }, plus);
const Z = (k, l, plus) => Object.assign({ type: 'zone', k, l, max: 14 }, plus);
const IMG = (l, slot, plus) => Object.assign({ type: 'img', slot: slot || 'img', l: l || 'Une image <small>(si tu veux)</small>' }, plus);
const LIEN = { type: 'lien' };
const te = s => esc(net(s)).replace(/&#39;/g, "'").replace(/&quot;/g, '"');
const rangs = (f, ...K) => (f.r || []).filter(x => x && K.some(k => !vide(x[k])));
const lignes = (f, k) => (f[k] || []).map(sansPt).filter(Boolean);
/* une boîte : petit titre, réponse (ou exemple grisé), réponse liée */
const C = (h, v, ex, lien, plus) => Object.assign({ h, txt: te(vide(v) ? ex : v), lien, v: vide(v) }, plus);
const CL = (h, L, ex, lien, plus) => Object.assign({ h, txt: (L.length ? L.map(maj) : ex.split('|')).map(te).join('\n'), lien: lien && 'L:' + lien, v: !L.length, puces: true }, plus);
const nomme = (v, ex, lien) => ({ txt: net(v) || ex, lien, v: vide(v) });
const cartes = (...L) => ({ type: 'cartes', L: L.filter(Boolean) });
const REF = (d, slot) => { const r = d.f[slot]; return !r ? '' : r === 'moi' ? 'm:' + d.id + '|' + slot : /^[pdikm]:/.test(r) ? r : ''; };
const remplies = (f, ...K) => (f.r || []).map((x, i) => ({ x: x || {}, i })).filter(o => K.some(k => !vide(o.x[k])));
/* La discipline et la compétence, en bas de la diapo : un mot chacune, l'explication se dit à voix haute */
const ruban = f => { const D = f.disc || [], R = []; if (D.length) R.push({ h: D.length > 1 ? 'Disciplines' : 'Discipline', t: D.join(', ') }); if (f.comp) R.push({ h: 'Compétence', t: f.comp }); return R; };
const lieu = () => [nomCollege() && 'Collège ' + nomCollege(), net(S.moi.classe), villeCollege()].filter(Boolean).concat(anneeScolaire()).join('  ·  ');
function etudes() { // étapes jusqu'au métier
  const n = niveau(), V = voies(), E = [['Maintenant', 'Collège']];
  if (n) {
    if (n.id === 'cap') E.push(['2 ans', 'CAP']); else if (n.id === 'bacpro') E.push(['3 ans', 'Bac professionnel']);
    else { E.push(['3 ans', V.length === 1 && V[0].id === 'pro' ? 'Bac professionnel' : 'Lycée et bac']); E.push([n.sup + ' ans' + (n.plus ? ' ou plus' : ''), net(S.metier.diplome) || n.t]); }
  }
  if (n && !n.sup && !vide(S.metier.diplome)) E[1][1] = net(S.metier.diplome);
  E.push([n ? 'Vers ' + (15 + n.ans) + ' ans' + (n.plus ? ' et plus' : '') : 'Un jour', metier() ? maj(metier()) : '']);
  return E;
}
const TYPES = {
  /* — Toujours utiles — */
  titre: { nom: 'La première diapo', seul: true, fixe: true, but: 'Ton nom et ton sujet, rien de plus.', image: 'droite',
    champs: () => [{ rang: [T1('moi.prenom', 'Prénom'), T1('moi.nom', 'Nom')] }, T1('@sujet', 'Le titre de ton exposé', { ph: 'Mon parcours au collège', max: 48 }), { rang: [T1('moi.classe', 'Classe'), T1('moi.ville', 'Ville du collège')] }, T1('moi.college', 'Collège'), IMG()],
    contenu: (f, d) => ({ type: 'une', titre: { txt: nomComplet() || 'Prénom Nom', v: !nomComplet() }, sous: { txt: net(f.sujet) || 'Mon parcours au collège', lien: '@sujet' }, pied: lieu(), img: { ref: REF(d, 'img') } }),
    vide: () => vide(S.moi.prenom), dire: ['Dis bonjour, puis ton prénom.', 'Annonce ton sujet en une phrase.', 'Fais une pause avant de changer de diapo.'] },
  plan: { nom: 'Le plan', seul: true, but: 'Elle se remplit toute seule, d’après tes diapos.',
    champs: () => plan().map((p, i) => T1('@' + p, `Nom de la partie ${i + 1}`, { ph: PARTS[p], max: 40 })),
    contenu: f => ({ corps: { type: 'numeros', L: plan().map(p => ({ h: '', txt: te(nomPartie(p)), lien: '@' + p })) } }),
    vide: () => false, dire: ['Annonce tes parties en une phrase, sans les lire.'] },
  /* — Ce que j'ai fait — */
  frise: { nom: 'Mes années de collège', part: 'fait', but: 'Deux à cinq moments qui comptent, de la 6e à aujourd’hui.',
    champs: () => [{ type: 'rangs', max: 5, etoile: true, l: 'Les moments <small class="muet" style="font-weight:500">(l’étoile met en avant celui qui a le plus compté)</small>', plus: 'Ajouter un moment', cols: [{ k: 'q', l: 'Quand', ph: '6e', max: 14 }, { k: 't', l: 'Quoi, en quelques mots', max: 46 }] }],
    contenu: f => { const R = remplies(f, 'q', 't'); return { corps: { type: 'frise', L: R.length ? R.map(o => ({ q: maj(o.x.q) || '…', lienQ: '@r.' + o.i + '.q', txt: te(maj(o.x.t)), lien: '@r.' + o.i + '.t', fort: !!o.x.f })) : [['6e', 'Un moment'], ['5e', 'Un autre'], ['4e', 'Cette année']].map((x, i) => ({ q: x[0], txt: x[1], v: true, lienQ: '@r.' + i + '.q', lien: '@r.' + i + '.t' })) } }; },
    vide: f => !rangs(f, 't').length, dire: ['Ne raconte pas tout : arrête-toi sur un seul moment.', 'Qu’est-ce que tu ne savais pas faire en 6e ?', 'Qu’est-ce qui a changé depuis ?'] },
  exp: { nom: 'Une expérience en détail', exp: true, part: 'fait', image: 'droite', but: 'Un projet, une sortie, un stage, un club… Dis surtout ce que toi, tu as fait.',
    titre: f => net(f.nom), champs: () => [T1('@nom', 'L’expérience', { max: 40, note: 'Sortie, projet de classe, exposé, tournoi, forum des métiers, mini-stage…' }), T1('@quand', 'Quand, et avec qui', { max: 40 }), Z('@avant', 'Avant : le but, la situation', { max: 12 }), Z('@role', 'Pendant : ce que toi, tu as fait', { max: 14 }), Z('@apres', 'Après : le résultat', { max: 12 }), LIEN, IMG()],
    contenu: f => ({ sous: nomme(f.quand, '', '@quand'), corps: cartes(C('Avant', f.avant, 'Le but', '@avant'), C('Mon rôle', f.role, 'Ce que toi, tu as fait', '@role', { fort: true }), C('Après', f.apres, 'Le résultat', '@apres')), ruban: ruban(f) }),
    vide: f => vide(f.nom) && vide(f.role), dire: ['Qui a eu l’idée ? Combien étiez-vous ?', 'Raconte un moment précis, comme si on y était.', 'Qu’as-tu fait que personne d’autre n’a fait ?', 'Que sais-tu faire maintenant ?'] },
  engage: { nom: 'Un engagement', exp: true, part: 'fait', image: 'droite', but: 'Délégué, club, association sportive, tutorat, aide à la maison… un rôle que tu tiens dans la durée.',
    titre: f => net(f.nom), champs: () => [T1('@nom', 'Ton rôle', { max: 34 }), T1('@quand', 'Depuis quand, pour qui', { max: 40 }), { type: 'lignes', k: '@role', l: 'Ce que tu fais <small>(commence par un verbe)</small>' }, LIEN, IMG()],
    contenu: f => ({ sous: nomme(f.quand, '', '@quand'), corps: cartes(CL('Ce que je fais', lignes(f, 'role'), 'Un verbe et un geste|Un autre', '@role')), ruban: ruban(f) }),
    vide: f => vide(f.nom) && !lignes(f, 'role').length, dire: ['Pourquoi t’es-tu proposé ?', 'Raconte une fois où on a eu besoin de toi.', 'Qu’est-ce qui est le plus difficile dans ce rôle ?'] },
  objet: { nom: 'Un objet, une production', exp: true, part: 'fait', image: 'gauche', but: 'Montre ce que tu as fabriqué, écrit, dessiné, programmé.',
    titre: f => net(f.nom), champs: () => [T1('@nom', 'L’objet', { max: 34 }), IMG('Sa photo'), T1('@quand', 'En une ligne : c’est quoi ?', { max: 52 }), { type: 'lignes', k: '@role', l: 'Comment je l’ai fait' }, LIEN],
    contenu: f => { const L = lignes(f, 'role'); return { sous: nomme(f.quand, '', '@quand'), corps: { type: 'numeros', L: (L.length ? L : ['Première étape', 'Deuxième étape']).map((x, i) => ({ h: '', txt: te(maj(x)), lien: '@role.' + i, v: !L.length })) }, ruban: ruban(f) }; },
    vide: f => vide(f.nom) && !f.img, dire: ['Montre un détail sur l’image et explique-le.', 'Qu’as-tu raté, puis réparé ?', 'Que changerais-tu si tu recommençais ?'] },
  photo: { nom: 'Une photo, une phrase', part: 'fait', but: 'Une image en grand, et toi qui racontes.',
    champs: () => [IMG('L’image'), Z('@phrase', 'Une seule phrase', { max: 10 }), T1('@credit', 'Où, quand <small>(ou qui a pris la photo)</small>', { max: 50 })],
    contenu: (f, d) => ({ type: 'photo', titre: nomme(f.phrase, 'Une phrase', '@phrase'), sous: nomme(f.credit, '', '@credit'), img: REF(d, 'img') ? { ref: REF(d, 'img') } : null }),
    vide: f => !f.img && vide(f.phrase), dire: ['Que voit-on ? Où es-tu sur cette photo, ou derrière l’appareil ?', 'Que s’est-il passé juste après ?'] },
  galerie: { nom: 'Trois images', part: 'fait', but: 'Les étapes d’un projet, ou trois moments d’une sortie.',
    champs: () => [T1('@nom', 'Le titre', { max: 36 }), IMG('Image 1', 'img'), T1('@l1', 'Légende 1', { max: 32 }), IMG('Image 2', 'img2'), T1('@l2', 'Légende 2', { max: 32 }), IMG('Image 3', 'img3'), T1('@l3', 'Légende 3', { max: 32 })],
    titre: f => net(f.nom),
    contenu: (f, d) => ({ corps: { type: 'galerie', L: ['img', 'img2', 'img3'].map((s, i) => ({ slot: s, ref: REF(d, s), txt: te(net(f['l' + (i + 1)]) || 'Légende'), v: vide(f['l' + (i + 1)]) && !f[s], lien: '@l' + (i + 1) })) } }),
    vide: f => !f.img && !f.img2 && !f.img3, dire: ['Une phrase par image, pas plus.', 'Laquelle préfères-tu ? Pourquoi ?'] },
  chiffre: { nom: 'Un chiffre', part: 'fait', but: 'Un seul nombre, que l’on retient.',
    champs: () => [{ rang: [T1('@n', 'Le nombre', { max: 6 }), T1('@u', 'L’unité', { max: 18 })] }, Z('@phrase', 'Ce qu’il raconte', { max: 12 })],
    contenu: f => ({ type: 'chiffre', titre: nomme(f.n, '120', '@n'), unite: nomme(f.u, '', '@u'), phrase: nomme(f.phrase, 'Ce que ce nombre raconte', '@phrase') }),
    vide: f => vide(f.n), dire: ['D’où vient ce nombre ? L’as-tu compté, mesuré, calculé ?', 'À quoi peux-tu le comparer pour qu’on se rende compte ?'] },
  citation: { nom: 'Une citation', part: 'fait', image: 'droite', but: 'Une phrase entendue, lue ou dite, qui t’a marqué.',
    champs: () => [Z('@phrase', 'La phrase exacte', { max: 22 }), T1('@qui', 'Qui l’a dite, et quand', { max: 50 }), IMG()],
    contenu: f => ({ type: 'citation', titre: nomme(f.phrase, 'La phrase qui t’a marqué', '@phrase'), sous: nomme(f.qui, 'Qui, quand', '@qui') }),
    vide: f => vide(f.phrase), dire: ['À quel moment as-tu entendu cette phrase ?', 'Es-tu d’accord avec elle ?'] },
  moi: { nom: 'Qui je suis', seul: true, part: 'fait', but: 'Deux ou trois qualités que tu peux prouver, et ce que tu aimes vraiment.',
    champs: () => [{ type: 'tags', k: 'moi.qualites', l: 'Mes qualités', max: 3, cv: () => duCV('qualites') }, { type: 'tags', k: 'moi.loisirs', l: 'Ce que j’aime faire', max: 3, cv: () => duCV('loisirs') }],
    contenu: () => ({ corps: cartes(CL('Mes qualités', S.moi.qualites, 'Première qualité|Deuxième qualité', 'moi.qualites'), CL('Ce que j’aime', S.moi.loisirs, 'Un centre d’intérêt', 'moi.loisirs')) }),
    vide: () => !S.moi.qualites.length && !S.moi.loisirs.length, dire: ['Quel moment prouve ta première qualité ?', 'Depuis quand fais-tu cela, et avec qui ?', 'Qu’est-ce que cela t’a appris ?'] },
  /* — Ce que j'ai appris — */
  disc: { nom: 'Les matières qui m’ont servi', part: 'appris', but: 'Choisis une expérience, puis montre ce que chaque matière y a apporté.',
    champs: () => [T1('@nom', 'L’expérience, au centre', { max: 26, sugg: () => experiences().map(d => net(d.f.nom)).filter(Boolean) }), { type: 'rangs', max: 4, l: 'Les matières', plus: 'Ajouter une matière', cols: [{ k: 'm', l: 'Matière', opts: DISCIPLINES }, { k: 'c', l: 'Elle m’a servi à…', max: 44 }] }, { type: 'reprise', quoi: 'disc' }],
    contenu: f => { const R = remplies(f, 'm', 'c'); return { corps: { type: 'reseau', centre: nomme(f.nom, 'Mon expérience', '@nom'), L: R.length ? R.map(o => ({ h: o.x.m || '', txt: te(o.x.c), lien: '@r.' + o.i + '.c' })) : ['Une matière', 'Une autre', 'Une troisième'].map(m => ({ h: m, txt: 'à quoi elle a servi', v: true })) } }; },
    vide: f => !rangs(f, 'm').length, dire: ['Dans quel cours as-tu appris cela ?', 'Donne un exemple précis : une formule, un mot, un geste.', 'Quelle matière t’a servi alors que tu ne t’y attendais pas ?'] },
  comp: { nom: 'Une compétence, sa preuve', part: 'appris', but: 'Une compétence sans preuve, tout le monde peut la dire.',
    champs: () => [{ type: 'choix', k: '@comp', l: 'Je sais…', options: () => COMPETENCES.map(c => [c, c]), autre: true }, Z('@preuve', 'La preuve : un moment précis', { max: 16 }), T1('@res', 'Elle me resservira pour…', { max: 50 }), { type: 'reprise', quoi: 'comp' }],
    contenu: f => ({ corps: cartes(C('Ce que je sais faire', f.comp, 'Une compétence', '@comp', { fort: true, poids: 1.05 }), C('La preuve', f.preuve, 'Un moment précis', '@preuve', { poids: 1.15 }), !vide(f.res) && C('Elle me resservira pour', f.res, '', '@res')) }),
    vide: f => vide(f.comp), dire: ['Quand as-tu vraiment utilisé cette compétence ?', 'Qui pourrait confirmer ? Comment l’a-t-on vu ?', 'Où te servira-t-elle l’an prochain ?'] },
  obstacle: { nom: 'Une difficulté dépassée', exp: true, part: 'appris', but: 'Le jury adore : cela prouve que c’est bien toi qui as travaillé.',
    titre: f => net(f.nom), champs: () => [T1('@nom', 'Le titre', { max: 36, ph: 'Une difficulté dépassée' }), Z('@avant', 'Le problème', { max: 12 }), Z('@role', 'Ce que j’ai fait', { max: 14 }), Z('@apres', 'Ce que cela a donné', { max: 12 }), LIEN],
    contenu: f => ({ corps: { type: 'marches', L: [C('Le problème', f.avant, 'Ce qui bloquait', '@avant'), C('Ce que j’ai fait', f.role, 'Une action', '@role'), C('Le résultat', f.apres, 'Même petit', '@apres', { fort: true })] }, ruban: ruban(f) }),
    vide: f => vide(f.avant) && vide(f.role), dire: ['Qu’as-tu ressenti à ce moment-là ?', 'Qui t’a aidé ? Comment ?', 'Que ferais-tu tout de suite, maintenant ?'] },
  compare: { nom: 'Avant, maintenant', part: 'appris', but: 'Deux colonnes, une différence nette.',
    titre: f => net(f.nom), champs: () => [T1('@nom', 'Le titre', { max: 36 }), { rang: [T1('@ta', 'Titre à gauche', { ph: 'Avant', max: 18 }), T1('@tb', 'Titre à droite', { ph: 'Maintenant', max: 18 })] }, Z('@a', 'À gauche', { max: 14 }), Z('@b', 'À droite', { max: 14 })],
    contenu: f => ({ corps: cartes(C(net(f.ta) || 'Avant', f.a, 'Comment c’était', '@a', { lienT: '@ta', gros: true }), C(net(f.tb) || 'Maintenant', f.b, 'Ce qui a changé', '@b', { lienT: '@tb', gros: true, fort: true })) }),
    vide: f => vide(f.a) && vide(f.b), dire: ['Qu’est-ce qui a provoqué le changement ?', 'Es-tu arrivé au bout, ou est-ce que cela continue ?'] },
  coulisses: { nom: 'Préparer cet oral', seul: true, part: 'appris', but: 'Cet exposé est un projet, lui aussi. Quelles compétences as-tu travaillées en le préparant ?',
    champs: () => [Z('@a', 'Chercher et choisir : qu’as-tu gardé, qu’as-tu enlevé ?', { max: 12 }), Z('@b', 'Fabriquer : diapos, notes, images…', { max: 12 }), Z('@c', 'Répéter : devant qui, combien de fois, avec quel progrès ?', { max: 12 }), { type: 'choix', k: '@comp', l: 'La compétence que cela t’a fait travailler', options: () => COMPETENCES.map(c => [c, c]) }],
    contenu: f => ({ corps: cartes(C('Choisir', f.a, 'Ce que j’ai gardé', '@a'), C('Fabriquer', f.b, 'Ce que j’ai fait', '@b'), C('Répéter', f.c, 'Mes progrès', '@c', { fort: true })), ruban: ruban({ comp: f.comp }) }),
    vide: f => vide(f.a) && vide(f.b) && vide(f.c), dire: ['Qu’est-ce qui a été plus long que prévu ?', 'Qui t’a écouté ? Quel conseil as-tu suivi ?'] },
  college: { nom: 'Mes matières', seul: true, part: 'appris', but: 'Ce qui te plaît, et pourquoi.',
    champs: () => [{ type: 'tags', k: 'college.matieres', l: 'Matières préférées', max: 3, sugg: MATIERES }, Z('college.pourquoi', 'Ce qui me plaît dans ces matières'), { type: 'tags', k: 'college.engagements', l: 'Club, rôle ou équipe <small>(si tu en as)</small>', max: 3 }],
    contenu: () => ({ corps: cartes(CL('Mes matières', S.college.matieres, 'Une matière|Une autre', 'college.matieres'), C('Ce qui me plaît', S.college.pourquoi, 'Quelques mots', 'college.pourquoi', { fort: true }), S.college.engagements.length && CL('Au collège, je participe', S.college.engagements, '', 'college.engagements')) }),
    vide: () => !S.college.matieres.length && vide(S.college.pourquoi), dire: ['Raconte un cours dont tu te souviens.', 'Qu’est-ce que tu sais faire maintenant grâce à cette matière ?'] },
  defi: { nom: 'Une réussite, un défi', seul: true, part: 'appris', but: 'Reconnaître ce qui reste difficile, c’est une force à l’oral.',
    champs: () => [Z('college.fierte', 'Une réussite au collège'), Z('college.ameliorer', 'Ce que je veux améliorer avant la 3e')],
    contenu: () => ({ corps: cartes(C('Ma réussite', S.college.fierte, 'Un moment précis', 'college.fierte', { fort: true, gros: true }), C('Mon défi', S.college.ameliorer, 'Ce que je veux améliorer', 'college.ameliorer', { gros: true })) }),
    vide: () => vide(S.college.fierte) && vide(S.college.ameliorer), dire: ['Que s’est-il passé, exactement ?', 'Quelle est la première chose que tu vas changer ?'] },
  /* — Et après — */
  pistes: { nom: 'Mes pistes', seul: true, part: 'apres', but: 'Une à trois pistes : métier, domaine ou type de lycée. En 4e, hésiter est normal.',
    champs: () => [{ type: 'case', k: '@hesite', l: 'J’hésite encore, et je le dis' }, { type: 'rangs', max: 3, l: 'Les pistes', plus: 'Ajouter une piste', cols: [{ k: 'p', l: 'La piste', max: 30 }, { k: 'a', l: 'Ce qui m’attire', max: 48 }] }, T1('@lien', 'L’expérience du collège qui m’y a fait penser', { max: 44 })],
    contenu: f => { const R = remplies(f, 'p', 'a'); return { chapo: f.hesite ? 'J’hésite encore entre plusieurs idées.' : '', corps: { type: 'cartes', L: R.length ? R.map(o => ({ h: maj(o.x.p), txt: te(maj(o.x.a)), lienT: '@r.' + o.i + '.p', lien: '@r.' + o.i + '.a', gros: true })) : ['Une piste', 'Une autre'].map(h => ({ h, txt: 'Ce qui t’attire', v: true })) }, ruban: vide(f.lien) ? [] : [{ h: 'L’idée m’est venue de', t: net(f.lien), lien: '@lien' }] }; },
    vide: f => !rangs(f, 'p').length, dire: ['D’où vient cette idée ?', 'Qu’est-ce qui t’aiderait à choisir ?', 'As-tu rencontré quelqu’un qui fait ce métier ?'] },
  lycee: { nom: 'Et après la 3e ?', seul: true, part: 'apres', but: 'Tu as le droit d’hésiter : dis entre quoi et quoi.',
    champs: () => [{ type: 'voies', k: 'lycee.voies', l: 'La voie que j’envisage <small>(deux si tu hésites)</small>' }, T1('lycee.precision', 'Une spécialité, un diplôme <small>(si tu sais)</small>'), { rang: [T1('lycee.nom', 'Un lycée', { liste: 'liste-lycees' }), T1('lycee.ville', 'Sa ville')] }, Z('lycee.pourquoi', 'Pourquoi cette voie'),
      { type: 'html', html: () => `<p class="muet">Pour vérifier : <a href="apres-la-3e.html" target="_blank" rel="noopener">les voies après la 3e</a>, <a href="lycees-autour.html" target="_blank" rel="noopener">les lycées autour de nous</a>.</p>` }],
    contenu: () => { const V = voies(); return { corps: cartes({ h: V.length > 1 ? 'J’hésite entre' : 'J’envisage', txt: (V.length ? V.map(v => v.t).concat(vide(S.lycee.precision) ? [] : net(S.lycee.precision)) : ['Une voie']).map(te).join('\n'), v: !V.length, fort: true, poids: 1.2, puces: V.length > 1 }, C('Pourquoi', S.lycee.pourquoi, 'Une raison qui te ressemble', 'lycee.pourquoi'), !vide(S.lycee.nom) && { h: 'Un lycée', txt: te(net(S.lycee.nom) + (villeLycee() ? ', ' + villeLycee() : '')) }) }; },
    vide: () => !voies().length && vide(S.lycee.pourquoi), dire: ['Comment préfères-tu apprendre : en classe, en atelier, en entreprise ?', 'Qu’as-tu vu ou lu sur ce lycée ?', 'Si tu hésites, qu’est-ce qui t’aidera à choisir ?'] },
  metier: { nom: 'Un métier exploré', seul: true, titre: () => maj(metier()), part: 'apres', but: 'Pas forcément le tien : un métier que tu as découvert.', image: 'droite',
    champs: () => [T1('metier.nom', 'Le métier', CVD && !vide(CVD.projet.poste) ? { note: 'Dans Mission CV, ton projet parlait de : ' + net(CVD.projet.poste) } : {}), { type: 'lignes', k: 'metier.missions', l: 'Trois choses que l’on y fait <small>(commence par un verbe)</small>' }, IMG(),
      { type: 'html', html: () => '<p class="muet">Une source sûre : <a href="https://www.onisep.fr/metiers" target="_blank" rel="noopener">le site de l’Onisep</a>. Lis, ferme, puis écris avec tes mots.</p>' }],
    contenu: () => ({ corps: cartes(CL('Ce que l’on y fait', missions(), 'Un verbe et un geste|Un autre|Un troisième', 'metier.missions')) }),
    vide: () => !metier() && !missions().length, dire: ['Comment as-tu découvert ce métier ?', 'À quoi ressemble une journée ?', 'Avec qui travaille-t-on ?'] },
  etudes: { nom: 'Le chemin pour y arriver', seul: true, part: 'apres', but: 'Pour aller plus loin : ce n’est pas obligatoire en 4e.',
    champs: () => [{ type: 'choix', k: 'metier.niveau', l: 'Niveau d’études', options: () => NIVEAUX.map(n => [n.id, n.t]) }, { type: 'html', html: () => { const a = alerteVoie(); return a ? `<div class="retour mauvais" style="margin-top:0">${a}</div>` : ''; } }, T1('metier.diplome', 'Nom du diplôme <small>(si tu l’as trouvé)</small>')],
    contenu: () => ({ corps: { type: 'frise', L: etudes().map((e, i, A) => ({ q: e[0], txt: te(e[1] || 'Le métier'), fort: i === A.length - 1 })) } }),
    vide: () => !niveau(), dire: ['Quel bac ou quel CAP faut-il ?', 'Existe-t-il un autre chemin ?', 'Où pourrais-tu te former, près d’ici ?'] },
  avis: { nom: 'Ce métier et moi', seul: true, part: 'apres', but: 'Un avis honnête vaut mieux qu’un métier parfait.',
    champs: () => [Z('metier.plait', 'Ce qui me plaît'), Z('metier.difficile', 'Ce qui serait difficile pour moi')],
    contenu: () => ({ corps: cartes(C('Ce qui me plaît', S.metier.plait, 'Quelques mots', 'metier.plait', { fort: true, gros: true }), C('Ce qui serait difficile', S.metier.difficile, 'Horaires, études, efforts…', 'metier.difficile', { gros: true })) }),
    vide: () => vide(S.metier.plait) && vide(S.metier.difficile), dire: ['Quel détail précis te plaît ?', 'Comment ferais-tu face à la difficulté ?'] },
  docs: { nom: 'Mon CV et ma lettre', seul: true, part: 'apres', but: 'Ils viennent de Mission CV. Pendant l’oral, un clic les agrandit.',
    champs: () => CVD ? [{ type: 'case', k: 'docs.cv', l: 'Montrer mon CV' }, { type: 'case', k: 'docs.lettre', l: 'Montrer ma lettre' }, { type: 'case', k: 'docs.masquer', l: 'Cacher mon adresse, mon téléphone et mon e-mail' }]
      : [{ type: 'html', html: () => '<p style="margin-bottom:14px">Ton CV n’est pas encore prêt. Il apparaîtra ici dès qu’il le sera.</p><a class="btn sec" href="mission-cv.html">Ouvrir Mission CV</a>' }],
    contenu: () => { const D = [cvDispo() && 'cv', lettreDispo() && 'lettre'].filter(Boolean); return { corps: { type: 'docs', docs: D, L: D.length ? [{ h: 'J’ai écrit à', txt: te(net(CVD.projet.entreprise) || 'une entreprise') }] : [] } }; },
    vide: () => !cvDispo() && !lettreDispo(), dire: ['Quelle ligne de ton CV veux-tu montrer ? Pourquoi elle ?', 'Qu’est-ce qui a été le plus dur à écrire ?'] },
  /* — Pour finir — */
  fin: { nom: 'Ce que je retiens', seul: true, but: 'La dernière diapo reste affichée pendant les questions.',
    champs: () => [Z('conclusion.appris', 'Ce que mes années de collège m’ont appris sur moi'), { type: 'tags', k: 'conclusion.etapes', l: 'Mes prochaines étapes', max: 3, note: 'Un stage à trouver, une compétence à travailler, une personne à rencontrer…' }],
    contenu: () => ({ corps: cartes(C('', S.conclusion.appris, 'Une idée, une seule', 'conclusion.appris', { fort: true, gros: true, poids: 1.2 }), CL('Et maintenant', S.conclusion.etapes, 'Une prochaine étape', 'conclusion.etapes')) }),
    vide: () => vide(S.conclusion.appris) && !S.conclusion.etapes.length, dire: ['Qu’est-ce qui a changé depuis la 6e ?', 'Quelle est ta toute prochaine étape ?', 'Remercie, puis attends les questions.'] },
  blanche: { nom: 'Une page blanche', but: 'Rien n’est décidé : ajoute du texte, des images et des formes avec la barre du haut.', titre: f => net(f.nom),
    champs: () => [T1('@nom', 'Le titre <small>(si tu en veux un)</small>', { max: 40 })],
    contenu: f => ({ type: 'blanche', titre: { txt: net(f.nom), lien: '@nom' } }),
    vide: f => vide(f.nom), dire: ['Que doit-on retenir de cette diapo ?'] },
  libre: { nom: 'Une diapo libre', image: 'droite', but: 'Un titre, peu de mots, une image.',
    titre: f => net(f.nom), champs: () => [T1('@nom', 'Le titre', { max: 40 }), Z('@phrase', 'Le texte', { max: 22 }), IMG()],
    contenu: f => ({ corps: cartes(C('', f.phrase, 'Quelques mots', '@phrase', { gros: true })) }),
    vide: f => vide(f.nom) && vide(f.phrase) && !f.img, dire: ['Pourquoi cette diapo compte-t-elle pour toi ?'] }
};
const FAMILLES = [['Ce que j’ai fait', ['frise', 'exp', 'engage', 'objet', 'photo', 'galerie', 'chiffre', 'citation', 'moi']], ['Ce que j’ai appris', ['disc', 'comp', 'obstacle', 'compare', 'coulisses', 'college', 'defi']], ['Et après', ['pistes', 'lycee', 'metier', 'etudes', 'avis', 'docs']], ['Ouvrir, conclure, inventer', ['plan', 'fin', 'libre', 'blanche']]];
const PARTS = { fait: 'Ce que j’ai vécu au collège', appris: 'Ce que j’y ai appris', apres: 'Et après' };
const DEPART = ['titre', 'plan', 'frise', 'exp', 'exp', 'disc', 'comp', 'coulisses', 'pistes', 'fin'];
const ANCIENNES = ['titre', 'plan', 'moi', 'college', 'defi', 'lycee', 'metier', 'etudes', 'avis', 'docs', 'fin']; // présentations commencées avant le choix des diapos

/* ══════════════ La suite de diapos ══════════════
   { id, t (type), f (réponses), st (style), pal (couleurs), fd (fond choisi par l'élève), els (éléments), sup (éléments retirés), ordre }
   Les anciennes présentations n'avaient qu'un style pour tout : il est donné à chaque diapo à l'ouverture. */
const diapo = id => S.diapos.find(d => d.id === id);
const retouchee = d => (d.els || []).some(e => !e.g || e.m && (e.m.txt || e.m.tt)); // l'élève y a mis quelque chose à la main
const videDe = d => TYPES[d.t].vide(d.f, d) && !retouchee(d);
const palAncienne = () => Math.max(0, MCV.COULEURS.findIndex(c => c.id === S.theme));
function habiller(d, st, pal) { d.st = MO.styleExiste(st) ? st : 'papier'; const n = MO.STYLES.find(s => s.id === d.st).pals.length; d.pal = pal >= 0 && pal < n ? pal | 0 : 0; return d; }
function nouvelle(t, voisine) { let n = 1, id = t; if (!TYPES[t].seul) { while (S.diapos.some(d => d.id === t + n) || S.notes[t + n]) n++; id = t + n; } return habiller({ id, t, f: {} }, voisine ? voisine.st : S.modele, voisine ? voisine.pal : palAncienne()); }
function assurerDiapos(charge) {
  const liste = x => Array.isArray(x) ? x : undefined;
  if (Array.isArray(S.diapos) && S.diapos.length) S.diapos = S.diapos.filter(d => d && TYPES[d.t] && d.id).map(d => { const o = habiller({ id: d.id, t: d.t, f: d.f || {} }, d.st ? String(d.st).toLowerCase() : S.modele, d.st ? d.pal : palAncienne()); if (liste(d.els)) o.els = d.els.filter(e => e && e.id).slice(0, 90); if (liste(d.sup)) o.sup = d.sup; if (liste(d.ordre)) o.ordre = d.ordre; if (d.fd && typeof d.fd === 'object') o.fd = d.fd; return o; });
  else S.diapos = [];
  if (!S.diapos.length) {
    const A = t => habiller({ id: t, t, f: {} }, S.modele, palAncienne());
    if (charge) { S.diapos = ANCIENNES.map(A).filter(d => ['titre', 'plan', 'fin'].includes(d.t) || !videDe(d) || !vide(S.notes[d.id])); if (lireImage() && S.diapos.some(d => d.id === 'metier')) { const m = diapo('metier'); m.f.img = 'moi'; if (!MesImages.M['metier|img']) MesImages.poser('metier|img', lireImage()); } else if (charge.metier && charge.metier.credit && diapo('metier')) diapo('metier').f.img = 'moi';
      if (diapo('metier') && charge.metier) diapo('metier').f.credit = charge.metier.credit || '';
      if (diapo('titre')) diapo('titre').f.sujet = 'Mon projet d’orientation'; }
    else DEPART.forEach(t => S.diapos.push(nouvelle(t)));
  }
  if (!S.diapos.some(d => d.t === 'titre')) S.diapos.unshift(habiller({ id: 'titre', t: 'titre', f: {} }, S.modele, palAncienne()));
}
const experiences = () => S.diapos.filter(d => TYPES[d.t].exp && !videDe(d));
const roleDe = d => Array.isArray(d.f.role) ? lignes(d.f, 'role').join(' ') : net(d.f.role);
const nomExp = d => net(d.f.nom) || TYPES[d.t].nom;
const plan = () => { const P = []; S.diapos.forEach(d => { const p = TYPES[d.t].part; if (p && !P.includes(p)) P.push(p); }); return P; };
const nomPartie = p => { const d = S.diapos.find(x => x.t === 'plan'); return d && net(d.f[p]) || PARTS[p]; };
const villeCollege = () => { const v = net(S.moi.ville); return v && !normalise(nomCollege()).includes(normalise(v)) ? v : ''; };
const listeDiapos = strict => S.diapos.filter(d => !(strict && videDe(d))).map(d => d.id);
const titreDiapo = id => { const d = diapo(id), T = TYPES[d.t], t = (d.els || []).find(e => e.id === 'titre' && e.m && e.m.txt); return T.titre && T.titre(d.f) || t && MO.brut(t.txt).replace(/\n/g, ' ') || T.nom; };
const notesDe = id => S.notes[id] || rappels(id).join('\n');

/* ══════════════ Dessin d'une diapo : contenu → éléments → page (mission-oral/moteur.js, styles.js, gabarits.js) ══════════════ */
/* finale : sans les exemples grisés ni les emplacements vides */
function contenuDe(d, finale) {
  const T = TYPES[d.t], f = d.f, c = T.contenu(f, d), D = finale ? listeDiapos(true) : listeDiapos(false);
  c.type = c.type || 'normal'; c.final = !!finale; c.n = Math.max(0, D.indexOf(d.id)) + 1; c.nom = nomComplet(); if (T.part) c.part = nomPartie(T.part);
  if (!c.titre) c.titre = { txt: T.titre && T.titre(f) || T.nom, lien: T.titre ? d.t === 'metier' ? 'metier.nom' : '@nom' : undefined };
  if (c.img === undefined && T.image) c.img = { ref: REF(d, 'img'), cote: T.image, toujours: T.image === 'gauche', credit: f.img === 'moi' ? net(f.credit) : '' };
  return c;
}
const accorder = d => MO.accorder(d, contenuDe(d));
const accorderTout = () => S.diapos.forEach(accorder);
MO.mesImages = cle => MesImages.M[cle] || '';
MO.docHTML = q => q === 'cv' ? cvDispo() ? MCV.renderCV(cvPourDiapo(), CVD.modele) : '' : q === 'lettre' && lettreDispo() ? MCV.renderLettre(lettrePourDiapo(), CVD.modele) : '';
const poserDiapo = (z, id, largeur) => MO.poser(z, accorder(diapo(id)), largeur);
/* Trop de texte pour le fond de la salle ? */
function tropPlein(d) {
  if (d.t === 'docs') return ''; let n = 0, petit = 99;
  (d.els || []).forEach(e => { if (e.t !== 'texte' || e.hors || e.v || e.deco || /^(titre|part|sous|pied|num|credit|lieu)$/.test(e.id) || !MO.brut(e.txt).trim()) return; n += mots(MO.brut(e.txt).replace(/\n/g, ' ')); petit = Math.min(petit, e.taille * (e.k || 1)); });
  return n > 45 ? `${n} mots sur cette diapo : le jury va lire au lieu de t’écouter. Vise 30.` : petit < 19 ? 'Un texte est très petit : au fond de la salle, on ne lira pas.' : '';
}

/* L'élève imaginaire des exemples (choix des diapos, accueil) */
function EXEMPLE(st, pal) {
  const e = etatNeuf();  Object.assign(e.moi, { prenom: 'Noé', nom: 'Exemple', qualites: ['Curieux', 'Patient'], loisirs: ['Escalade', 'Dessin'] });
  Object.assign(e.college, { matieres: ['SVT', 'Technologie'], pourquoi: 'Observer, puis fabriquer', fierte: 'Parler devant 200 élèves', ameliorer: 'Lever la main plus souvent' });
  Object.assign(e.lycee, { voies: ['pro', 'gt'], pourquoi: 'J’aime les ateliers' }); Object.assign(e.metier, { nom: 'Paysagiste', missions: ['Dessiner un jardin', 'Choisir les plantes', 'Diriger un chantier'], niveau: 'bac2', plait: 'Travailler dehors', difficile: 'Le froid, l’hiver' }); Object.assign(e.conclusion, { appris: 'J’apprends mieux quand je fabrique', etapes: ['Trouver mon stage'] });
  const F = { frise: { r: [{ q: '6e', t: 'Le voyage en Bretagne' }, { q: '5e', t: 'Le club théâtre' }, { q: '4e', t: 'Le potager du collège', f: true }] },
    exp: { nom: 'Le potager du collège', quand: '4e, avec le club nature', avant: 'Un coin de cour vide', role: 'J’ai dessiné le plan et mesuré le terrain', apres: 'Douze bacs plantés', disc: ['Mathématiques'], comp: 'Travailler en équipe', img: 'p:foret' },
    engage: { nom: 'Délégué de classe', quand: 'Depuis septembre', role: ['Écouter chacun', 'Préparer le conseil'], comp: 'Prendre la parole', img: 'd:aider' }, objet: { nom: 'Mon nichoir', quand: 'En bois, pour les mésanges', role: ['Dessiner le patron', 'Scier et poncer', 'Assembler'], disc: ['Technologie'], img: 'p:bois' },
    photo: { img: 'p:escalade', phrase: 'Dix mètres de haut, et le vertige.' }, galerie: { nom: 'Trois jours en Bretagne', img: 'p:port', img2: 'p:mer', img3: 'p:baleine', l1: 'Le port', l2: 'La grève', l3: 'Le muséum' }, chiffre: { n: '340', u: 'kilos', phrase: 'de papier recyclé en un an' }, citation: { phrase: 'On ne joue pas pour soi, on joue pour l’équipe.', qui: 'Mon entraîneur, en 5e', img: 'd:elan' },
    disc: { nom: 'Le potager', r: [{ m: 'Mathématiques', c: 'calculer les surfaces' }, { m: 'SVT', c: 'choisir les plantes' }, { m: 'Français', c: 'écrire les panneaux' }] }, comp: { comp: 'Prendre la parole', preuve: 'J’ai présenté notre projet au principal', res: 'mon oral de 3e' },
    obstacle: { avant: 'Les semis ont gelé', role: 'J’ai construit un châssis', apres: 'Tout a repoussé', disc: ['Technologie'] }, compare: { nom: 'Parler devant la classe', a: 'Je lisais ma feuille', b: 'Je regarde les gens' }, coulisses: { a: 'Trois moments sur dix', b: 'Des photos à moi', c: 'Quatre fois, devant ma sœur', comp: 'M’organiser, tenir un délai' },
    pistes: { r: [{ p: 'Paysagiste', a: 'Travailler dehors' }, { p: 'Menuisier', a: 'Créer de mes mains' }], hesite: true }, libre: { nom: 'Mon carnet', phrase: 'J’y dessine tout ce que je vois.', img: 'd:lire' }, titre: { img: 'p:cour' }, metier: { img: 'd:plante' } };
  e.diapos = Object.keys(TYPES).map(t => ({ id: t, t, f: F[t] || {}, st: st || 'papier', pal: pal || 0 })); return e;
}
const avecExemple = (f, st, pal) => { const g = S; try { S = EXEMPLE(st, pal); return f(); } finally { S = g; } };

/* Une diapo d'exemple dans un style donné (accueil, contrôles) */
MO.exemple = (z, t, st, pal, largeur) => avecExemple(() => poserDiapo(z, t, largeur), st, pal);

const duCV = k => (CVD && CVD.cv[k] || []).map(net).filter(Boolean);
const nomJury = ['jury1', 'jury2', 'jury3'];

/* ══════════════ Étapes ══════════════ */
const ETAPES = [{ id: 'diapos', t: 'Mes diapos' }, { id: 'notes', t: 'Mes notes' }, { id: 'repeter', t: 'Répéter' }, { id: 'jury', t: 'Les questions' }, { id: 'final', t: 'Présenter' }];
const fait = { diapos: () => { const n = listeDiapos(true).length; return n >= 6 && n >= S.diapos.length - 1; }, notes: () => { const L = listeDiapos(true); return L.filter(id => !vide(S.notes[id])).length >= Math.max(3, L.length - 3); }, repeter: () => S.essais.length > 0, jury: () => Object.keys(S.jury).length >= 5, final: () => false };
function dessinerEtapes() {
  const n = $('#etapes'); if (!S || Store.mode === 'lecture') { n.innerHTML = ''; return; }
  n.innerHTML = ETAPES.map((e, i) => `<button class="clic ${e.id === S.etape ? 'actif' : ''}" data-aller="${e.id}" ${e.id === S.etape ? 'aria-current="step"' : ''} aria-label="Étape ${i + 1} : ${e.t}">${e.id !== S.etape && fait[e.id]() ? ic('check') : `<span class="n">${i + 1}</span>`}<span class="t">${e.t}</span></button>`).join('');
}
$('#etapes').addEventListener('click', e => { const b = e.target.closest('[data-aller]'); if (b) aller(b.dataset.aller); });
function aller(id) { S.etape = id; sauver(); afficher(); window.scrollTo(0, 0); }
function toast(t, bouton, faire) { document.querySelectorAll('.toast').forEach(x => x.remove()); const d = document.createElement('div'); d.className = 'toast'; d.setAttribute('role', 'status'); d.textContent = t; if (bouton) { const b = document.createElement('button'); b.textContent = bouton; b.onclick = () => { d.remove(); faire(); }; d.append(b); } document.body.appendChild(d); setTimeout(() => d.remove(), bouton ? 7000 : 3400); }
function modale(html, large) {
  document.querySelectorAll('.toast').forEach(x => x.remove()); const v = document.createElement('div'); v.className = 'voile'; v.innerHTML = `<div class="boite ${large ? 'large' : ''}" role="dialog" aria-modal="true">${html}</div>`;
  v.addEventListener('click', e => { if (e.target === v || e.target.closest('[data-fermer]')) v.remove(); });
  v.addEventListener('keydown', e => { if (e.key === 'Escape') v.remove(); });
  document.body.appendChild(v); const b = v.querySelector('button'); if (b) b.focus(); return v;
}
let surRedim = null, tRedim = null;
window.addEventListener('resize', () => { clearTimeout(tRedim); tRedim = setTimeout(() => { if (surRedim) surRedim(); }, 120); });
let tPolices = null; // une police arrive : on remesure
if (document.fonts) document.fonts.addEventListener('loadingdone', () => { clearTimeout(tPolices); tPolices = setTimeout(() => { MO.oublierTailles(); if (surRedim) surRedim(); }, 60); });
function afficher() {
  if (ED) { ED.fermer(); ED = null; } surRedim = null; app.oninput = app.onclick = app.onchange = app.onkeydown = null; document.body.classList.remove('plein'); dessinerEtapes();
  const q = $('#qui'); q.classList.toggle('cache', !S); if (S) q.textContent = Store.mode === 'essai' ? 'Mode essai' : Store.mode === 'lecture' ? 'Vue du professeur' : S.moi.prenom || Store.code;
  if (Store.mode === 'lecture') return vueLecture();
  ({ diapos: vueDiapos, notes: vueDiapos, repeter: vueRepeter, jury: vueJury, final: vueFinale }[S.etape] || vueDiapos)();
}

/* ══════════════ Accueil ══════════════ */
function vueAccueil() {
  dessinerEtapes();
  app.innerHTML = `<main class="accueil"><div><h1>Raconte ce que tu as fait au collège.</h1>
      <p class="sous">Cinq minutes d’exposé, puis des questions : le même exercice que l’oral du brevet. Tu choisis tes diapos, tu répètes, tu t’entraînes.</p>
      <form id="f-code"><div style="flex:1 0 100%"><label for="code" style="margin:0">Ton code personnel</label></div><input class="champ-code" id="code" placeholder="RENARD-1234-AB" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="24"><button class="btn" id="go-code">Commencer</button></form>
      <div class="msg" id="msg-code" role="alert"></div>
      <div class="sous2"><button class="lien" id="go-essai">Essayer sans code</button><a class="lien" href="mission-cv.html">Mission CV</a></div>
      <p class="prof"><a href="espace-prof.html">Espace professeur</a></p></div>
    <div class="tableau scene" aria-hidden="true"><div class="ecran"></div><img src="orientation-images/explique.svg" alt=""></div></main>`;
  const V = [['titre', 'retro80'], ['exp', 'bd'], ['galerie', 'scrap'], ['chiffre', 'neon'], ['disc', 'papier'], ['frise', 'memphis']]; let iV = 0;
  surRedim = () => { const z = $('.scene .ecran'); if (z) avecExemple(() => poserDiapo(z, V[iV][0], $('.scene').clientWidth), V[iV][1], V[iV][1] === 'papier' ? 2 : 0); }; MO.pret.then(surRedim); if (document.fonts) document.fonts.ready.then(() => { MO.oublierTailles(); surRedim && surRedim(); });
  const tour = setInterval(() => { const z = $('.scene .ecran'); if (!z) return clearInterval(tour); if (document.hidden || matchMedia('(prefers-reduced-motion: reduce)').matches) return; iV = (iV + 1) % V.length; z.classList.add('part'); setTimeout(() => { if (z.isConnected) { surRedim(); z.classList.remove('part'); } }, 260); }, 3600);
  $('#go-essai').onclick = () => demarrer('essai', 'ESSAI', null);
  $('#f-code').onsubmit = async e => {
    e.preventDefault(); const c = MCVFB.normaliserCode($('#code').value), m = $('#msg-code'), b = $('#go-code');
    if (!c) { m.textContent = 'Écris ton code.'; m.className = 'msg ko'; return; }
    b.disabled = true; m.className = 'msg'; m.textContent = 'Connexion…';
    try {
      const doc = await MCVFB.eleveOuvrir(c);
      if (!doc) { m.textContent = 'Ce code n’existe pas. Vérifie-le, ou demande-le à ton professeur.'; m.className = 'msg ko'; b.disabled = false; return; }
      await demarrer('classe', doc.code, doc);
    } catch (err) { console.error(err); m.textContent = 'Connexion impossible pour le moment. Vérifie Internet et réessaie.'; m.className = 'msg ko'; b.disabled = false; }
  };
}
async function demarrer(mode, code, doc) {
  Store.mode = mode; Store.code = code; Store.doc = doc; Store.refus = false;
  const local = mode === 'lecture' ? null : lireJSON(CLE + code), distant = doc && doc.oral || null;
  const candidats = [local, distant].filter(x => x && x.v === 1).sort((a, b) => (b.majLocal || 0) - (a.majLocal || 0)), neuf = !candidats.length;
  S = fusion(etatNeuf(), candidats[0]);
  const ici = local && local.moi || {}, d0 = doc || {}, cv0 = mode === 'lecture' ? {} : ((lireJSON(CLE_CV + code) || {}).p2 || {}).cv || {};
  ['prenom', 'nom', 'classe'].forEach(k => { S.moi[k] = sansMarque(S.moi[k]) || sansMarque(ici[k]) || (k === 'classe' ? d0.nomClasse || '' : sansMarque(cv0[k]) || d0[k] || ''); });
  if (!ETAPES.some(e => e.id === S.etape)) S.etape = 'diapos';
  if (neuf) S.modele = 'degrade'; else if (!MO.styleExiste(S.modele)) S.modele = 'papier'; // un premier style qui a de la couleur ; l'élève en change quand il veut
  if (!MCV.COULEURS.some(m => m.id === S.theme)) S.theme = 'encre';
  if (!MO.TRANSITIONS.some(t => t[0] === S.transition)) S.transition = 'aucune';
  chargerCV(); if (mode === 'lecture') MesImages.M = {}; else await MesImages.ouvrir(code);
  await MO.pret; assurerDiapos(candidats[0]); nettoyerImages();
  if (mode !== 'lecture') { preremplir(); if (neuf && CVD) toast('Ton CV est retrouvé : il aura sa diapo.'); }
  if (S.moi.prenom && mode !== 'essai') S = MCVFB.remettreNoms(S, S.moi);
  accorderTout(); afficher();
}
/* Images de l'élève qui ne servent plus à aucune diapo (faites une seule fois, à l'ouverture : « Annuler » reste possible avant) */
function nettoyerImages() { const U = new Set(); S.diapos.forEach(d => { ['img', 'img2', 'img3'].forEach(s => { if (d.f[s] === 'moi') U.add(d.id + '|' + s); }); JSON.stringify(d, (k, v) => { if (typeof v === 'string' && v.startsWith('m:')) U.add(v.slice(2)); return v; }); }); Object.keys(MesImages.M).forEach(k => { if (!U.has(k)) MesImages.poser(k); }); }

/* ══════════════ Mes diapos et mes notes : l'éditeur (mission-oral/editeur.js) et, à côté, les questions ══════════════ */
const enNotes = () => S.etape === 'notes';
const idCourant = () => { const L = listeDiapos(false); return L.includes(S.ou) ? S.ou : L[0]; };
/* Ce que l'élève a écrit pour relier son expérience au collège : dit à voix haute, jamais affiché */
const rappels = id => { const f = diapo(id).f, R = []; if (!TYPES[diapo(id).t].exp) return R; if (!vide(f.comment)) R.push((f.disc && f.disc.length ? f.disc.join(', ') + ' : ' : '') + net(f.comment)); if (!vide(f.preuve)) R.push((f.comp ? f.comp + ' : ' : '') + net(f.preuve)); return R; };
/* Copie des images d'une diapo quand on la duplique */
const copierImages = (a, b) => ['img', 'img2', 'img3'].forEach(s => { if (MesImages.M[a + '|' + s]) MesImages.poser(b + '|' + s, MesImages.M[a + '|' + s]); });
let ED = null;
function vueDiapos() {
  document.body.classList.add('plein'); listeLycees();
  ED = MO.editeur({ app, $, ic, esc, toast, modale, TYPES, diapo, idCourant, listeDiapos, videDe, nouvelle, accorder, accorderTout, contenuDe, titreDiapo, tropPlein, copierImages, questions, mesNotes, choisirType: palette, lancer, aller, sauver, vide, net, lire, ecrire, reduireImage, MesImages, PHOTOS, DESSINS,
    get S() { return S; }, notes: enNotes(), surRedim: f => { surRedim = f; }, essai: () => Store.mode === 'essai' });
}
/* Le panneau « Questions » : les réponses qui remplissent la diapo. apres(redessiner) est appelé à chaque changement. */
function questions(g, apres) {
  const id = idCourant(), dd = diapo(id), d = TYPES[dd.t], y = g.dataset.id === id ? (g.querySelector('.defile') || {}).scrollTop : 0;
  const C = [...d.champs(dd.f)].sort((a, b) => (b.type === 'reprise') - (a.type === 'reprise')); g.dataset.id = id;
  g.innerHTML = `<div class="defile"><h2 class="q-t">${esc(d.nom)}</h2><p class="but">${esc(d.but)}</p>${C.map(champHTML).join('')}</div>`;
  if (y) g.firstElementChild.scrollTop = y;
  majLong();
  const change = redess => { apres(); if (redess) questions(g, apres); };
  g.oninput = e => { const D = e.target.dataset; if (D.k && e.target.tagName !== 'SELECT') { ecrire(D.k, e.target.type === 'checkbox' ? e.target.checked : e.target.value); majLong(); change(); } };
  g.onchange = e => { const D = e.target.dataset; if (e.target.tagName !== 'SELECT') return; if (D.ajoutDisc) { const L = dd.f.disc = dd.f.disc || []; if (e.target.value && !L.includes(e.target.value)) L.push(e.target.value); return change(true); } ecrire(D.k, e.target.value); change(D.k === '@comp'); };
  g.onkeydown = e => { if (e.key === 'Enter' && e.target.dataset.tag) { e.preventDefault(); tag(e.target.dataset.tag, e.target.value); } };
  function tag(k, v) { v = net(v); const L = lire(k), c = C.find(x => x.k === k), inp = g.querySelector(`[data-tag="${k}"]`); if (!v) return inp.focus(); if (L.length >= c.max) return toast(`${c.max} au maximum : retires-en un d’abord.`); if (!L.some(x => normalise(x) === normalise(v))) L.push(maj(v)); change(true); const n = g.querySelector(`[data-tag="${k}"]`); if (n) n.focus(); }
  g.onclick = e => {
    const b = e.target.closest('button'); if (!b) return; const D = b.dataset;
    if (D.tagOk) return tag(D.tagOk, g.querySelector(`[data-tag="${D.tagOk}"]`).value);
    if (D.sugg) { const L = lire(D.sugg), j = L.indexOf(D.v); if (j >= 0) { L.splice(j, 1); return change(true); } return tag(D.sugg, D.v); }
    if (D.retire) { const [k, j] = D.retire.split('|'); lire(k).splice(+j, 1); return change(true); }
    if (D.choix) { ecrire(D.choix, lire(D.choix) === D.v ? '' : D.v); return change(true); }
    if (D.voie) { const L = S.lycee.voies, j = L.indexOf(D.voie); if (j >= 0) L.splice(j, 1); else { L.push(D.voie); if (L.length > 2) L.shift(); } return change(true); }
    if (D.rplus) { dd.f.r = rangees(dd.f, +D.rplus); dd.f.r.push({}); change(true); const n = g.querySelector(`[data-k="@r.${dd.f.r.length - 1}.${D.col}"]`); if (n) n.focus(); return; }
    if (D.etoile) { dd.f.r = rangees(dd.f, +D.etoile + 1); dd.f.r.forEach((x, k) => { x.f = k === +D.etoile && !x.f; }); return change(true); }
    if (D.rmoins) { dd.f.r.splice(+D.rmoins, 1); return change(true); }
    if (D.img) return ED.image(D.img);
    if (D.imgx) { delete dd.f[D.imgx]; return change(true); }
    if (D.reprise) { const x = diapo(D.reprise).f; if (dd.t === 'disc') { dd.f.nom = net(x.nom); dd.f.r = (x.disc || []).slice(0, 4).map((m, k) => ({ m, c: k ? '' : net(x.comment) })); } else { dd.f.comp = x.comp; dd.f.preuve = net(x.preuve); } return change(true); }
  };
}
/* Le panneau « Mes notes » : ce que l'élève dira, jamais montré au jury */
function mesNotes(g) {
  const id = idCourant(), d = TYPES[diapo(id).t], R = rappels(id); g.dataset.id = '';
  g.innerHTML = `<div class="defile"><h2 class="q-t">${esc(titreDiapo(id))}</h2><p class="but">Note des mots, pas des phrases : tu parleras mieux si tu ne peux pas lire.</p>
    <label class="ch">Mes mots pour cette diapo<textarea data-note="${id}" rows="7">${esc(S.notes[id] || '')}</textarea></label><p class="compteur" id="cn"></p>
    ${R.length ? `<div class="lien-col"><h2>À dire, tu l’as déjà écrit</h2>${R.map(x => `<p>${esc(x)}</p>`).join('')}<button class="btn sec petit" data-rappel="1">Mettre dans mes mots</button></div>` : ''}<h3 class="q-h">Pour trouver quoi dire</h3><ul class="pistes">${d.dire.map(q => `<li>${esc(q)}</li>`).join('')}</ul></div>`;
  majLong(); g.onchange = g.onkeydown = null;
  g.oninput = e => { const D = e.target.dataset; if (D.note) { S.notes[D.note] = e.target.value; majLong(); sauver(); } };
  g.onclick = e => { if (e.target.closest('[data-rappel]')) { S.notes[id] = [net(S.notes[id])].concat(R.filter(x => !(S.notes[id] || '').includes(x))).filter(Boolean).join('\n'); sauver(); mesNotes(g); } };
}
const rangees = (f, min) => { const R = (f.r || []).map(x => x || {}); while (R.length < min) R.push({}); return R; };

/* ══════════════ Ajouter une diapo ══════════════ */
function palette(fait) {
  const la = t => TYPES[t].seul && S.diapos.find(d => d.t === t), v = document.createElement('div'), ici = diapo(idCourant()); v.className = 'palette'; v.setAttribute('role', 'dialog'); v.setAttribute('aria-modal', 'true');
  v.innerHTML = `<div class="pal-t"><h2>Quelle diapo veux-tu ajouter ?</h2><button class="icone-b" data-x aria-label="Fermer">${ic('x')}</button></div><div class="pal-c">${FAMILLES.map(F => `<h3>${F[0]}</h3><div class="pal-g">${F[1].map(t => `<button data-t="${t}" class="${la(t) ? 'deja' : ''}"><span class="ecran"></span><b>${esc(TYPES[t].nom)}</b>${la(t) ? '<small>Déjà dans ton diaporama</small>' : ''}</button>`).join('')}</div>`).join('')}</div>`;
  document.body.appendChild(v); const dessine = () => avecExemple(() => v.querySelectorAll('button[data-t]').forEach(b => poserDiapo(b.firstElementChild, b.dataset.t, b.clientWidth)), ici.st, ici.pal); dessine();
  if (document.fonts) document.fonts.ready.then(() => { if (v.isConnected) { MO.oublierTailles(); dessine(); } });
  const avant = surRedim, fermer = () => { v.remove(); surRedim = avant; }; surRedim = dessine; v.querySelector('[data-x]').focus();
  v.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape') fermer(); });
  v.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; fermer(); if (!b.dataset.t) return; const t = b.dataset.t, deja = la(t); if (deja) return fait(deja.id);
    const i = S.diapos.indexOf(ici), n = nouvelle(t, ici); S.diapos.splice(ici.t === 'fin' && t !== 'fin' ? Math.max(1, i) : i + 1, 0, n); fait(n.id, true); });
}
function champHTML(c) {
  if (c.rang) return `<div class="g2">${c.rang.map(champHTML).join('')}</div>`;
  const note = c.note ? `<p class="muet" style="margin:-10px 0 14px;font-size:15px">${esc(c.note)}</p>` : '';
  if (c.type === 'html') return c.html();
  if (c.type === 'texte') return `<label class="ch">${c.l}<input data-k="${c.k}" value="${esc(lire(c.k) || '')}" maxlength="${c.max || 70}" ${c.ph ? `placeholder="${esc(c.ph)}"` : ''} ${c.liste ? `list="${c.liste}"` : ''}></label>${note}${c.sugg && vide(lire(c.k)) && c.sugg().length ? `<div class="choix" style="margin-top:-8px">${c.sugg().map(x => `<button data-choix="${c.k}" data-v="${esc(x)}">${esc(x)}</button>`).join('')}</div>` : ''}`;
  if (c.type === 'zone') return `<label class="ch">${c.l}<textarea data-k="${c.k}" rows="2" data-long="${c.max}" maxlength="220">${esc(lire(c.k) || '')}</textarea></label>${note}<p class="compteur" data-pour="${c.k}"></p>`;
  if (c.type === 'case') return `<label class="case"><input type="checkbox" data-k="${c.k}" ${lire(c.k) ? 'checked' : ''}><span>${c.l}</span></label>`;
  if (c.type === 'lignes') return `<div class="ch">${c.l}${[0, 1, 2].map(i => `<input data-k="${c.k}.${i}" value="${esc((lire(c.k) || [])[i] || '')}" maxlength="70" aria-label="Ligne ${i + 1}">`).join('')}</div>`;
  const opts = (L, v, tete) => `<option value="">${tete}</option>${L.concat(v && !L.includes(v) ? [v] : []).map(o => `<option ${o === v ? 'selected' : ''}>${esc(o)}</option>`).join('')}`;
  if (c.type === 'choix') { const O = c.options(diapo(idCourant()).f), v = lire(c.k); return !O.length ? '' : `<p style="font-weight:700">${c.l}</p><div class="choix">${O.map(o => `<button data-choix="${c.k}" data-v="${esc(o[0])}" class="${v === o[0] ? 'sel' : ''}">${esc(o[1])}</button>`).join('')}</div>${c.autre ? `<label class="ch" style="margin-top:-6px">Une autre, avec tes mots<input data-k="${c.k}" value="${esc(O.some(o => o[0] === v) ? '' : v || '')}" maxlength="50"></label>` : ''}`; }
  if (c.type === 'rangs') { const f = diapo(idCourant()).f, R = rangees(f, c.max > 3 ? 2 : 1); return `<div class="groupe"><p style="font-weight:700">${c.l}</p>${R.map((x, i) => `<div class="rangee ${c.etoile ? 'et' : ''}">${c.cols.map(q => q.opts ? `<select class="saisie" data-k="@r.${i}.${q.k}" aria-label="${q.l} ${i + 1}">${opts(q.opts, x[q.k], q.l)}</select>` : `<input class="saisie" data-k="@r.${i}.${q.k}" value="${esc(x[q.k] || '')}" maxlength="${q.max}" placeholder="${esc(q.l)}" aria-label="${esc(q.l)} ${i + 1}">`).join('')}${c.etoile ? `<button class="icone-b etoile ${x.f ? 'sel' : ''}" data-etoile="${i}" title="Le moment qui a le plus compté" aria-label="Le moment qui a le plus compté : ligne ${i + 1}" aria-pressed="${!!x.f}">${ic('star')}</button>` : ''}<button class="icone-b" data-rmoins="${i}" aria-label="Retirer la ligne ${i + 1}" ${R.length > 1 && f.r && f.r.length > i ? '' : 'disabled'}>${ic('x')}</button></div>`).join('')}${R.length < c.max ? `<button class="lien" data-rplus="${R.length}" data-col="${c.cols[0].k}">${ic('plus')} ${c.plus}</button>` : ''}</div>`; }
  if (c.type === 'lien') { const f = diapo(idCourant()).f, D = f.disc || [];
    return `<div class="lien-col"><h2>Le lien avec le collège</h2><p class="muet">Sur la diapo, on ne voit que deux mots. Le reste, tu le diras.</p>${D.length ? `<div class="etiq">${D.map((x, i) => `<span>${esc(x)}<button class="icone-b" data-retire="@disc|${i}" aria-label="Retirer ${esc(x)}">${ic('x')}</button></span>`).join('')}</div>` : ''}
      ${D.length < 2 ? `<label class="ch">${D.length ? 'Une autre matière <small>(si besoin)</small>' : 'Quelle matière t’a servi ?'}<select class="saisie" data-ajout-disc="1">${opts(DISCIPLINES.filter(x => !D.includes(x)), '', 'Choisir une matière')}</select></label>` : ''}${D.length ? champHTML(Z('@comment', 'Comment t’a-t-elle servi ?', { max: 25, note: 'Une notion, un geste, un mot appris en cours…' })) : ''}
      <label class="ch">Quelle compétence as-tu travaillée ?<select class="saisie" data-k="@comp">${opts(COMPETENCES, f.comp, 'Choisir une compétence')}</select></label>${f.comp ? champHTML(Z('@preuve', 'À quel moment cela s’est-il vu ?', { max: 25 })) : ''}</div>`; }
  if (c.type === 'reprise') { const E = experiences().filter(d => c.quoi === 'disc' ? (d.f.disc || []).length : d.f.comp); return !E.length || !videDe(diapo(idCourant())) ? '' : `<div class="lien-col"><h2>Repartir d’une expérience déjà racontée</h2><div class="choix" style="margin-bottom:4px">${E.map(d => `<button data-reprise="${d.id}">${esc(nomExp(d))}${c.quoi === 'comp' ? ' : ' + esc(minu(d.f.comp)) : ''}</button>`).join('')}</div></div>`; }
  if (c.type === 'img') { const d = diapo(idCourant()), x = d.f[c.slot], u = MO.url(REF(d, c.slot)).replace(/(photos\/\w+)\.jpg$/, '$1-p.jpg');
    return `<div class="ch">${c.l}<div class="im-l">${u ? `<img src="${esc(u)}" alt="">` : ''}<button class="btn sec petit" data-img="${c.slot}">${ic('image')} ${x ? 'Changer' : 'Choisir une image'}</button>${x ? `<button class="lien" data-imgx="${c.slot}">Retirer</button>` : ''}</div></div>${x === 'moi' && TYPES[d.t].image ? champHTML(T1('@credit', 'Qui a pris cette photo ? <small>(si ce n’est pas toi)</small>', { max: 40 })) : ''}`; }
  if (c.type === 'voies') return `<p style="font-weight:700">${c.l}</p><div class="choix">${VOIES.map(v => `<button data-voie="${v.id}" class="${S.lycee.voies.includes(v.id) ? 'sel' : ''}">${esc(v.t)}</button>`).join('')}</div>`;
  const L = lire(c.k), S1 = (c.sugg || (c.cv ? c.cv() : [])).filter(x => c.sugg || !L.includes(x));
  return `<div class="groupe"><p style="font-weight:700">${c.l} <small class="muet" style="font-weight:500">${c.max} au plus</small></p>
    ${!c.sugg && L.length ? `<div class="etiq">${L.map((x, i) => `<span>${esc(x)}<button class="icone-b" data-retire="${c.k}|${i}" aria-label="Retirer ${esc(x)}">${ic('x')}</button></span>`).join('')}</div>` : ''}
    ${S1.length ? `${c.cv && !c.sugg ? '<p class="muet" style="font-size:15px">Dans ton CV :</p>' : ''}<div class="choix" style="margin-bottom:8px">${S1.concat(c.sugg ? L.filter(x => !c.sugg.includes(x)) : []).map(x => `<button data-sugg="${c.k}" data-v="${esc(x)}" class="${L.includes(x) ? 'sel' : ''}">${esc(x)}</button>`).join('')}</div>` : ''}
    ${L.length < c.max ? `<div class="ajout"><input class="saisie" data-tag="${c.k}" maxlength="50" aria-label="Ajouter"><button class="btn sec petit" data-tag-ok="${c.k}">Ajouter</button></div>` : ''}${c.note ? `<p class="muet" style="font-size:15px;margin-top:6px">${esc(c.note)}</p>` : ''}</div>`;
}
function majLong() {
  app.querySelectorAll('[data-pour]').forEach(p => { const n = mots(lire(p.dataset.pour)), m = +app.querySelector(`[data-k="${p.dataset.pour}"]`).dataset.long; p.textContent = n > m ? `${n} mots : c’est trop. Garde les plus forts, tu diras le reste.` : ''; p.style.color = 'var(--rouge)'; p.classList.toggle('cache', n <= m); });
  const c = $('#cn'); if (c) { const n = mots(S.notes[idCourant()]); c.textContent = n > 40 ? `${n} mots : c’est presque un texte à lire. Raccourcis.` : n ? `${n} mot${n > 1 ? 's' : ''}` : ''; c.style.color = n > 40 ? 'var(--rouge)' : ''; }
}
/* ══════════════ Répéter ══════════════ */
const OBJECTIFS = ['Regarder les gens, pas l’écran', 'Parler moins vite, faire des silences', 'Parler plus fort', 'Lire moins mes notes', 'Tenir le temps', 'Annoncer chaque partie', 'Donner un exemple précis'];
const CONSEILS = [
  ['Apprends ta première phrase', 'C’est la plus dure. Une fois dite, le reste vient.'], ['Pose tes pieds', 'Écartés comme tes épaules. Tes mains peuvent bouger, tes pieds non.'],
  ['Annonce, raconte, conclus', 'Trente secondes pour ouvrir, quatre minutes pour raconter, trente secondes pour finir.'], ['Tais-toi entre deux diapos', 'Deux secondes de silence : c’est long pour toi, agréable pour eux.'],
  ['Remplace « euh » par rien', 'Respire, puis continue. Le silence paraît réfléchi.'], ['Dis ce qui n’est pas écrit', 'La diapo donne le mot, toi tu racontes l’histoire.'],
  ['Un trou ?', 'Relis le titre de la diapo à voix haute, il te relancera.'], ['Répète debout, à voix haute', 'Dans ta tête, tout paraît facile et tout est trop court.']
];
const fmt = s => { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const dureeTexte = s => { s = Math.round(s); const m = Math.floor(s / 60); return (m ? m + ' min ' : '') + String(s % 60).padStart(m ? 2 : 1, '0') + ' s'; };
function vueRepeter() {
  const E = S.essais, d = E[E.length - 1], n = listeDiapos(true).length;
  app.innerHTML = `<main class="page rep-page"><header><h1>${E.length ? 'On recommence ?' : 'Première répétition'}</h1><p>${d && d.objectif ? 'Ton objectif, cette fois : <b style="color:var(--encre)">' + esc(d.objectif.toLowerCase()) + '</b>.' : 'Mets-toi debout. Parle à voix haute, même sans personne.'}</p></header>
    <div class="depart"><div><p style="font-weight:700">Combien de temps dois-tu parler ?</p><div class="choix">${[...new Set([3, 5, 10, S.cible])].sort((a, b) => a - b).map(m => `<button data-min="${m}" class="${S.cible === m ? 'sel' : ''}">${m} minutes</button>`).join('')}</div><p class="muet" style="margin:-6px 0 14px">Au brevet : 5 minutes d’exposé seul, 10 minutes en groupe. Puis le jury pose des questions, environ 10 minutes seul, 15 en groupe.</p>
      <label class="case"><input type="checkbox" id="mic"><span>M’enregistrer pour me réécouter <small class="muet">(le son reste sur cet appareil et s’efface quand tu quittes la page)</small></span></label>
      <button class="btn" id="go" style="margin-top:14px">${ic('play')} Commencer</button><p class="muet" style="margin-top:12px">${n} diapos, environ ${dureeTexte(S.cible * 60 / n)} chacune.</p></div><img src="orientation-images/explique.svg" alt=""></div>
    ${E.length ? `<h2>Mes répétitions</h2><ol class="essais">${E.map((x, i) => `<li><b>${dureeTexte(x.d)}</b><span class="jauge"><i style="width:${Math.min(100, x.d / (S.cible * 60) / 1.4 * 100)}%"></i><u style="left:${100 / 1.4}%"></u></span><span class="muet">${esc(x.objectif || '')}</span></li>`).join('')}</ol><p class="muet" style="margin-top:8px">Le trait marque ${S.cible} minutes.</p>` : ''}
    <details class="aide" style="margin-top:26px"><summary>${ic('lightbulb')} Huit conseils qui marchent</summary><div class="int conseils">${CONSEILS.map(c => `<div><h3>${c[0]}</h3><p>${c[1]}</p></div>`).join('')}</div></details></main>`;
  app.onclick = e => { const b = e.target.closest('[data-min]'); if (b) { S.cible = +b.dataset.min; sauver(); return vueRepeter(); } if (e.target.closest('#go')) repeter($('#mic').checked); };
}
async function repeter(son) {
  let rec = null, bouts = [], flux = null;
  if (son) { try { flux = await navigator.mediaDevices.getUserMedia({ audio: true }); rec = new MediaRecorder(flux); rec.ondataavailable = e => bouts.push(e.data); } catch (e) { toast('Le micro n’est pas disponible : on répète sans enregistrer.'); rec = null; } }
  sauverMaintenant(); const P = await preparer(), n = P.ids.length, T = P.ids.map(() => 0), cible = S.cible * 60;
  const R = document.createElement('div'); R.className = 'rep'; R.innerHTML = `<div class="rep-g"><div class="rep-ecran"></div><div class="rep-bas"><button class="btn sec petit" data-r="-1">${ic('arrow-left')} Précédente</button><span class="rep-n"></span><button class="btn jaune" data-r="1"></button></div></div>
    <aside class="rep-d"><div class="rep-t"><b id="r-t">0:00</b><span>sur ${fmt(cible)}</span><button class="icone-b" data-r="pause" aria-label="Pause">${ic('pause')}</button><button class="icone-b" data-r="fin" aria-label="Arrêter la répétition">${ic('x')}</button></div><div class="rep-barre"><i></i></div><p class="rep-ici"></p>
      <div class="rep-notes"></div><p class="rep-l">Ensuite</p><div class="rep-suiv"></div></aside>`;
  document.body.appendChild(R); document.body.classList.add('plein');
  let i = 0, pause = false, t = 0, der = performance.now(); if (rec) rec.start();
  const q = s => R.querySelector(s);
  const pose = (z, h) => { const k = Math.min(z.clientWidth / 1280, z.clientHeight / 720 || 9); z.innerHTML = h || ''; if (h) { const d = z.firstElementChild; d.style.cssText += `;position:absolute;left:50%;top:0;transform-origin:0 0;transform:scale(${k});margin-left:${-640 * k}px`; } };
  const montre = () => { pose(q('.rep-ecran'), P.html[i]); const sv = q('.rep-suiv'); if (sv.clientWidth) { sv.style.height = sv.clientWidth * .5625 + 'px'; pose(sv, P.html[i + 1]); } q('.rep-l').textContent = i < n - 1 ? 'Ensuite' : 'C’est la dernière diapo';
    q('.rep-n').textContent = `${i + 1} sur ${n}`; q('[data-r="1"]').innerHTML = i < n - 1 ? 'Suivante ' + ic('arrow-right') : 'J’ai fini ' + ic('check'); q('[data-r="-1"]').disabled = !i; q('.rep-notes').innerHTML = vide(P.notes[i]) ? '<span class="muet2">Pas de notes pour cette diapo.</span>' : esc(P.notes[i]).replace(/\n/g, '<br>'); };
  const tic = () => { const m = performance.now(), dt = (m - der) / 1000; der = m; if (!pause) { t += dt; T[i] += dt; } q('#r-t').textContent = fmt(t); q('.rep-barre i').style.width = Math.min(100, t / cible * 100) + '%'; R.classList.toggle('depasse', t > cible * 1.1); q('.rep-ici').textContent = `Cette diapo : ${fmt(T[i])} (environ ${fmt(cible / n)} prévu)`; };
  const h = setInterval(tic, 250);
  const fin = async ok => { tic(); clearInterval(h); document.removeEventListener('keydown', touche); window.removeEventListener('resize', montre); let url = '';
    if (rec) { await new Promise(r => { rec.onstop = r; rec.stop(); }); if (bouts.length) url = URL.createObjectURL(new Blob(bouts, { type: rec.mimeType })); } if (flux) flux.getTracks().forEach(x => x.stop());
    R.remove(); document.body.classList.remove('plein'); if (ok || t > 30) bilan(t, T, P.ids, url); };
  const va = x => { tic(); if (x === '1') { if (i < n - 1) { i++; montre(); } else fin(true); } else if (x === '-1') { if (i) { i--; montre(); } } else if (x === 'pause') { pause = !pause; if (rec) pause ? rec.pause() : rec.resume(); q('[data-r="pause"]').innerHTML = ic(pause ? 'play' : 'pause'); q('[data-r="pause"]').setAttribute('aria-label', pause ? 'Reprendre' : 'Pause'); } else fin(false); };
  const touche = e => { if (['ArrowRight', ' ', 'PageDown', 'Enter'].includes(e.key)) { e.preventDefault(); va('1'); } else if (['ArrowLeft', 'PageUp'].includes(e.key)) { e.preventDefault(); va('-1'); } else if (e.key === 'Escape') va('fin'); };
  if (document.activeElement) document.activeElement.blur(); document.addEventListener('keydown', touche); window.addEventListener('resize', montre); R.onclick = e => { const b = e.target.closest('[data-r]'); if (b) { b.blur(); va(b.dataset.r); } };
  montre(); tic();
}
function bilan(t, T, ids, url) {
  const c = S.cible * 60, max = Math.max(...T, c / ids.length * 1.5), avis = t < c * .7 ? 'C’est court : ajoute un exemple là où la barre est petite.' : t > c * 1.15 ? 'C’est long : coupe dans la plus grande barre.' : 'Tu es dans le temps.';
  app.onclick = null; surRedim = null;
  app.innerHTML = `<main class="page" style="max-width:900px"><header><h1>${dureeTexte(t)}</h1><p>${avis}</p></header>${url ? `<h2 style="font-size:21px;margin-bottom:8px">Réécoute-toi une minute</h2><audio controls src="${url}" style="width:100%;margin-bottom:26px"></audio>` : ''}
    <h2 style="font-size:21px">Temps par diapo</h2><ol class="temps">${ids.map((id, i) => `<li><span>${esc(titreDiapo(id))}</span><span class="jauge"><i style="width:${T[i] / max * 100}%"></i><u style="left:${c / ids.length / max * 100}%"></u></span><b>${fmt(T[i])}</b></li>`).join('')}</ol>
    <h2 style="font-size:21px;margin:28px 0 4px">Un seul objectif pour la prochaine fois</h2><div class="choix">${OBJECTIFS.map(o => `<button data-o="${esc(o)}">${esc(o)}</button>`).join('')}</div>
    <div class="actions"><button class="btn" id="b-ok" disabled>Garder cette répétition</button><button class="lien" id="b-non">Ne pas la garder</button></div></main>`;
  window.scrollTo(0, 0); let o = '';
  const sortir = () => { if (url) URL.revokeObjectURL(url); afficher(); window.scrollTo(0, 0); };
  app.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.o) { o = b.dataset.o; app.querySelectorAll('[data-o]').forEach(x => x.classList.toggle('sel', x === b)); $('#b-ok').disabled = false; }
    if (b.id === 'b-non') sortir(); if (b.id === 'b-ok') { S.essais.push({ d: Math.round(t), le: Date.now(), ok: t >= c * .7 && t <= c * 1.15 ? 1 : 0, par: T.map(Math.round), objectif: o }); S.essais = S.essais.slice(-10); sauverMaintenant(); sortir(); } };
}

/* ══════════════ Les questions du jury ══════════════ */
const cv1 = () => CVD && (CVD.cv.experiences || []).map(x => sansPt(x.poste)).find(Boolean);
const E1 = () => experiences().find(d => !vide(d.f.nom)), E2 = () => experiences().filter(d => !vide(d.f.nom))[1], q1 = d => `« ${net(d.f.nom)} »`;
const avec = (t, k) => S.diapos.find(d => d.t === t && !vide(d.f[k]));
const discDe = () => { const d = S.diapos.find(x => (x.f.disc || []).length); if (d) return d.f.disc[0]; const y = S.diapos.find(x => x.t === 'disc' && rangs(x.f, 'm').length); return y ? rangs(y.f, 'm')[0].m : ''; };
const compDe = () => { const d = S.diapos.find(x => !vide(x.f.comp)); return d ? net(d.f.comp) : ''; };
const vousDe = c => minu(c).replace(/^m’/, 'vous ');
/* fam : f (ce que j'ai fait), a (ce que j'ai appris), p (préparer l'oral), v (plus tard) */
const QUESTIONS = [
  { id: 'role', fam: 'f', si: E1, q: () => `${q1(E1())} : qu’avez-vous fait, vous, exactement ?`, b: ['Commence par « je », pas par « on »', 'Un geste ou une décision', 'Ce qui aurait manqué sans toi'] },
  { id: 'role2', fam: 'f', si: E2, q: () => `${q1(E2())} : racontez-moi un moment précis.`, b: ['Le lieu et le jour', 'Ce que l’on voyait, entendait', 'Pourquoi ce moment-là'] },
  { id: 'sujet', fam: 'f', q: () => 'Pourquoi avez-vous choisi de nous parler de cela ?', b: ['Une vraie raison', 'Ce que tu aurais pu choisir à la place'] },
  { id: 'fier', fam: 'f', q: () => 'De quoi êtes-vous fier ou fière dans vos années de collège ?', b: ['Un fait', 'L’effort que cela a demandé'] },
  { id: 'groupe', fam: 'f', q: () => 'Comment vous êtes-vous réparti le travail dans le groupe ?', b: ['Qui faisait quoi', 'Un désaccord, et comment il s’est réglé'] },
  { id: 'chiffre', fam: 'f', si: () => avec('chiffre', 'n'), q: () => `D’où vient ce nombre : ${net(avec('chiffre', 'n').f.n)} ${net(avec('chiffre', 'n').f.u)} ?`, b: ['Compté, mesuré, calculé ou lu ?', 'Une comparaison qui parle'] },
  { id: 'image', fam: 'f', si: () => S.diapos.some(d => d.f.img), q: () => 'Pourquoi avoir choisi cette image ?', b: ['Ce qu’elle montre', 'Ce qu’elle ne montre pas'] },
  { id: 'cv', fam: 'f', si: cv1, q: () => `Sur votre CV, je lis « ${cv1()} ». Racontez.`, b: ['Quand et où', 'Ce que tu faisais exactement'] },
  { id: 'matiereutile', fam: 'a', si: discDe, q: () => `Vous citez cette matière : ${minu(discDe())}. À quoi vous a-t-elle servi ?`, b: ['Une notion vue en cours', 'Le moment où tu l’as utilisée'] },
  { id: 'notion', fam: 'a', si: discDe, q: () => `Expliquez-moi, avec des mots simples, une chose apprise dans cette matière : ${minu(discDe())}.`, b: ['Une définition courte', 'Un exemple de ton projet'] },
  { id: 'competence', fam: 'a', si: compDe, q: () => `Vous dites savoir ${vousDe(compDe())}. Donnez-moi une preuve.`, b: ['Un moment daté', 'Ce que tu as fait, toi', 'Quelqu’un qui l’a vu'] },
  { id: 'difficile', fam: 'a', q: () => 'Quelle a été la plus grosse difficulté ? Comment l’avez-vous dépassée ?', b: ['Le problème, sans accuser', 'Ce que tu as essayé', 'Le résultat, même imparfait'] },
  { id: 'autrement', fam: 'a', q: () => 'Si vous recommenciez ce projet, que feriez-vous autrement ?', b: ['Un point précis', 'Pourquoi ce serait mieux'] },
  { id: 'dur', fam: 'a', q: () => 'Quelle matière vous résiste, et que faites-vous pour progresser ?', b: ['Une matière, sans te plaindre', 'Une action que tu fais déjà'] },
  { id: 'sixieme', fam: 'a', q: () => 'Que savez-vous faire que vous ne saviez pas faire en 6e ?', b: ['Avant, puis maintenant', 'Ce qui t’a fait progresser'] },
  { id: 'matiere', fam: 'a', si: () => S.college.matieres[0], q: () => `Pourquoi cette matière : ${minu(S.college.matieres[0])} ?`, b: ['Un cours ou un projet précis', 'Ce que tu sais faire maintenant'] },
  { id: 'prouve', fam: 'a', si: () => S.moi.qualites[0], q: () => `Vous dites être ${minu(S.moi.qualites[0])}. Donnez-moi un exemple.`, b: ['Un moment daté', 'Ce que tu as fait, toi', 'Le résultat'] },
  { id: 'loisir', fam: 'a', si: () => S.moi.loisirs[0], q: () => `« ${S.moi.loisirs[0]} » : qu’est-ce que cela vous apprend ?`, b: ['Une chose apprise', 'Où elle te sert au collège'] },
  { id: 'defaut', fam: 'a', q: () => 'Quel est votre principal défaut ?', b: ['Un vrai défaut, pas « trop parfait »', 'Ce que tu fais pour le corriger'] },
  { id: 'prepare', fam: 'p', q: () => 'Comment avez-vous préparé cet oral ?', b: ['Les étapes, dans l’ordre', 'Qui t’a écouté', 'Ce que tu as changé après une répétition'] },
  { id: 'appris', fam: 'p', q: () => 'Quelles compétences avez-vous travaillées en préparant cet oral ?', b: ['Une compétence nommée', 'Le moment où tu l’as utilisée'] },
  { id: 'refaire', fam: 'p', q: () => 'Que changeriez-vous dans votre présentation ?', b: ['Un point précis', 'Pourquoi ce serait mieux'] },
  { id: 'saispas', fam: 'p', q: () => 'Je n’ai pas compris un mot de votre exposé. Lequel faut-il m’expliquer, à votre avis ?', b: ['Un mot technique que tu as dit', 'Sa définition, puis un exemple'] },
  { id: 'question', fam: 'p', q: () => 'Voulez-vous ajouter quelque chose ?', b: ['Oui : une idée oubliée', 'Une seule phrase, puis merci'] },
  { id: 'lien', fam: 'v', q: () => 'Ce que vous avez vécu au collège vous donne-t-il des idées pour plus tard ?', b: ['Une envie, même vague', 'Tu as le droit de dire « je ne sais pas encore »', 'Ce que tu vas faire pour y voir plus clair'] },
  { id: 'stage', fam: 'v', q: () => 'Où aimeriez-vous faire votre stage de 3e, et pourquoi ?', b: ['Un endroit précis', 'Ce que tu veux y voir'] },
  { id: 'hesite', fam: 'v', si: () => { const d = diapo('pistes'); return d && rangs(d.f, 'p').length > 1; }, q: () => 'Vous hésitez entre plusieurs pistes. Comment allez-vous choisir ?', b: ['Ce qu’elles ont en commun', 'Une personne à rencontrer, un lieu à visiter'] },
  { id: 'voie', fam: 'v', si: () => voies()[0], q: () => `Pourquoi pas une autre voie que : ${minu(voies()[0].t)} ?`, b: ['Tu connais l’autre voie', 'Une raison qui parle de toi'] },
  { id: 'journee', fam: 'v', si: metier, q: () => `${maj(metier())} : décrivez une journée de travail.`, b: ['Des gestes, pas des idées', 'Les personnes rencontrées'] },
  { id: 'source', fam: 'v', si: metier, q: () => 'Comment avez-vous trouvé vos informations sur ce métier ?', b: ['Une source que tu peux nommer', 'Une personne interrogée, si possible'] },
  { id: 'inconv', fam: 'v', si: metier, q: () => 'Quel est le mauvais côté de ce métier ?', b: ['Un inconvénient réel', 'Pourquoi tu l’acceptes, ou non'] }
];
/* Cinq questions : surtout sur ce que l'élève a fait et appris, une seule au plus sur l'avenir */
function tirer(Q) {
  const note = q => S.jury[q.id] ? S.jury[q.id].n : 0, T = Q.map(q => [note(q) + Math.random() * .9, q]).sort((a, b) => a[0] - b[0]).map(x => x[1]), M = { f: 2, a: 2, p: 1, v: 1 }, R = [];
  T.forEach(q => { if (R.length < 5 && M[q.fam]-- > 0) R.push(q); }); T.forEach(q => { if (R.length < 5 && !R.includes(q) && q.fam !== 'v') R.push(q); }); return R;
}
const motNiv = n => n === 3 && fem() ? 'Je suis prête' : NIV[n - 1][1];
const NIV = [['1', 'À retravailler'], ['2', 'Ça va'], ['3', 'Je suis prêt']];
let serie = null;
function vueJury() {
  if (serie) return questionJury();
  const Q = QUESTIONS.filter(q => !q.si || q.si()), F = Q.filter(q => S.jury[q.id]);
  app.innerHTML = `<main class="page"><div class="jury-t"><div><h1>Le jury a des questions</h1><p>Cinq questions, à partir de ce que tu as écrit. Réponds à voix haute, puis juge-toi.</p><button class="btn" id="go">${F.length ? 'Cinq autres questions' : 'Faire entrer le jury'} ${ic('arrow-right')}</button></div>
      <div class="table">${nomJury.map(j => `<img src="orientation-images/${j}.svg" alt="">`).join('')}</div></div>
    ${F.length ? `<h2 style="margin-bottom:10px">Tes réponses</h2><ul class="reponses">${F.sort((a, b) => S.jury[a.id].n - S.jury[b.id].n).map(q => `<li><button data-q="${q.id}"><b class="n${S.jury[q.id].n}">${motNiv(S.jury[q.id].n)}</b><span>${esc(q.q())}${vide(S.jury[q.id].note) ? '' : `<small>${esc(S.jury[q.id].note)}</small>`}</span>${ic('caret-right')}</button></li>`).join('')}</ul>` : ''}</main>`;
  app.onclick = e => { const b = e.target.closest('button'); if (!b) return;
    if (b.id === 'go') { serie = { L: tirer(Q), i: 0 }; questionJury(); window.scrollTo(0, 0); }
    if (b.dataset.q) { serie = { L: [QUESTIONS.find(q => q.id === b.dataset.q)], i: 0 }; questionJury(); window.scrollTo(0, 0); } };
}
function questionJury() {
  const q = serie.L[serie.i], j = S.jury[q.id] || {}; let n = 0, t0 = 0, h = null;
  app.innerHTML = `<main class="page question"><p class="surtitre">${serie.L.length > 1 ? `Question ${serie.i + 1} sur ${serie.L.length}` : 'Une question à reprendre'}</p><div class="pose"><img src="orientation-images/${nomJury[QUESTIONS.indexOf(q) % 3]}.svg" alt=""><h1>${esc(q.q())}</h1></div>
    <div class="actions" style="align-items:center"><button class="btn" id="parle">${ic('microphone')} Je réponds à voix haute</button><b id="t" style="font-size:24px;font-variant-numeric:tabular-nums"></b><span class="muet">Vise entre 30 secondes et une minute.</span></div>
    <details class="aide" style="margin-top:20px"><summary>${ic('lightbulb')} Une bonne réponse contient…</summary><div class="int"><ul>${q.b.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div></details>
    <label class="ch">Des mots à retenir pour cette réponse<textarea id="note" rows="2" maxlength="300">${esc(j.note || '')}</textarea></label>
    <p style="font-weight:700">Alors, cette réponse ?</p><div class="choix">${NIV.map(x => `<button data-n="${x[0]}">${motNiv(+x[0])}</button>`).join('')}</div>
    <div class="actions"><button class="btn" id="suite" disabled>${serie.i < serie.L.length - 1 ? 'Question suivante' : 'Terminer'} ${ic('arrow-right')}</button><button class="lien" id="stop">Arrêter</button></div></main>`;
  const quitter = () => { clearInterval(h); serie = null; afficher(); window.scrollTo(0, 0); };
  app.onclick = e => { const b = e.target.closest('button'); if (!b) return;
    if (b.id === 'parle') { if (h) { clearInterval(h); h = null; b.innerHTML = ic('microphone') + ' Recommencer'; } else { t0 = Date.now(); h = setInterval(() => { const z = $('#t'); if (z) z.textContent = fmt((Date.now() - t0) / 1000); else clearInterval(h); }, 200); b.innerHTML = ic('stop') + ' J’ai fini'; } }
    if (b.dataset.n) { n = +b.dataset.n; app.querySelectorAll('[data-n]').forEach(x => x.classList.toggle('sel', x === b)); $('#suite').disabled = false; }
    if (b.id === 'suite') { clearInterval(h); S.jury[q.id] = { n, note: net($('#note').value), le: Date.now() }; sauver(); dessinerEtapes(); if (serie.i < serie.L.length - 1) { serie.i++; questionJury(); window.scrollTo(0, 0); } else quitter(); }
    if (b.id === 'stop') quitter(); };
}

/* ══════════════ Présenter ══════════════ */
/* Ce que le jury attend : voir orientation-images/ATTENDUS-ORAL.md. Pas de note, seulement ce qui manque et où aller. */
function attendus(lourdes) {
  const E = experiences(), riche = d => mots(roleDe(d)) >= 3 && (d.t === 'engage' || d.t === 'objet' || !vide(d.f.apres)), R = E.filter(riche), sansD = E.filter(d => !(d.f.disc || []).length || mots(d.f.comment) < 2);
  const de1 = t => S.diapos.find(d => d.t === t), D = de1('disc'), C = de1('comp'), K = de1('coulisses'), L = listeDiapos(true), sansNotes = L.filter(id => vide(S.notes[id])), der = S.essais[S.essais.length - 1], cible = S.cible * 60;
  const expVide = S.diapos.find(d => TYPES[d.t].exp && !riche(d)), relie = !!E.length && (!sansD.length || sansD.length === 1 && E.length > 1 && D && rangs(D.f, 'm').filter(x => !vide(x.m) && !vide(x.c)).length > 1), preuve = C && !vide(C.f.comp) && !vide(C.f.preuve) || E.some(d => d.f.comp && !vide(d.f.preuve));
  const va = (d, t) => d ? ['diapos', d.id] : ['ajout', t], suite = S.diapos.find(d => TYPES[d.t].part === 'apres' && !videDe(d));
  return [['Ce que tu racontes', [
    { t: 'Deux expériences vécues, avec ce que toi, tu as fait', ok: R.length > 1, a: R.length ? 'Il en manque une. Un projet, une sortie, un club, un exposé : tout compte.' : 'Dis ce que tu as fait, puis le résultat.', va: va(expVide, 'exp') },
    { t: 'Chaque expérience reliée à une matière, en disant comment', ok: relie, a: sansD.length ? `À compléter : ${sansD.map(nomExp).slice(0, 2).join(', ')}.` : 'Quelle matière t’a servi, et à quoi ?', va: va(sansD[0] || S.diapos.find(d => TYPES[d.t].exp), 'exp') },
    { t: 'Une compétence, avec sa preuve', ok: preuve, a: 'Choisis une compétence, puis le moment où on l’a vue.', va: va(C, 'comp') },
    { t: 'Les compétences travaillées en préparant cet oral', ok: !!K && [K.f.a, K.f.b, K.f.c].filter(x => !vide(x)).length > 1 && !vide(K.f.comp), a: 'Choisir, fabriquer, répéter : c’est aussi du travail à raconter.', va: va(K, 'coulisses') },
    { t: 'Ce que tu as appris sur toi', ok: !vide(S.conclusion.appris) && !!de1('fin'), a: 'C’est ta conclusion : une idée, une seule.', va: va(de1('fin'), 'fin') },
    { t: 'Un mot sur la suite, même si tu hésites', ok: !!suite, a: 'Une piste suffit. Tu es en 4e, tu as le temps.', va: va(de1('pistes'), 'pistes') }]],
  ['Ta façon de le dire', [
    { t: 'Des diapos légères', ok: !lourdes.length, a: `Trop de texte : ${lourdes.map(titreDiapo).slice(0, 2).join(', ')}.`, va: ['diapos', lourdes[0]] },
    { t: 'Des mots notés pour parler sans lire', ok: L.length > 2 && sansNotes.length <= 2, a: sansNotes.length === L.length ? 'Tes notes sont vides.' : `${sansNotes.length} diapos n’ont pas de notes.`, va: ['notes', sansNotes[0]] },
    { t: `Un exposé d’environ ${S.cible} minutes`, ok: !!der && der.d >= cible * .7 && der.d <= cible * 1.15, a: der ? `Ta dernière répétition a duré ${dureeTexte(der.d)}.` : 'Tu n’as pas encore répété.', va: ['repeter', ''] },
    { t: 'Cinq questions du jury préparées', ok: Object.keys(S.jury).length >= 5, a: 'Après l’exposé, le jury t’interroge : entraîne-toi.', va: ['jury', ''] }]]];
}
const controle = (A, lecture) => A.map(([h, L]) => `<div><h3>${lecture ? h.replace('tu racontes', 'l’élève raconte').replace('Ta façon', 'Sa façon') : h}</h3><ul class="controle">${L.map(x => `<li class="${x.ok ? 'ok' : ''}">${ic(x.ok ? 'check-circle' : 'circle')}<div><b>${esc(x.t)}</b>${x.ok || lecture ? '' : `<p>${esc(x.a)}</p>`}</div>${x.ok || lecture ? '' : `<button class="btn sec petit" data-aller="${x.va[0]}" data-ou="${x.va[1] || ''}">${x.va[0] === 'ajout' ? 'Ajouter' : x.va[0] === 'repeter' || x.va[0] === 'jury' ? 'Y aller' : 'Compléter'}</button>`}</li>`).join('')}</ul></div>`).join('');
function peser() { const z = $('#mesure'), R = []; listeDiapos(true).forEach(id => { MO.poser(z, accorder(diapo(id)), 1280); if (tropPlein(diapo(id))) R.push(id); }); z.innerHTML = ''; z.style.cssText = ''; return R; }
function vueFinale() {
  const A = attendus(peser()), n = A.flatMap(x => x[1]).filter(x => !x.ok).length;
  app.innerHTML = `<main class="page"><div class="final"><div class="ecran" id="une"></div><div><h1>${n ? n > 4 ? 'Encore un peu de travail' : 'Presque au point' : 'Tu peux y aller'}</h1><p class="muet" style="margin:12px 0 20px">${n ? 'Regarde plus bas ce que le jury attend encore.' : 'Tout ce que le jury attend est là.'}</p>
      <button class="btn" data-f="presenter">${ic('presentation-chart')} Présenter en plein écran</button><p class="muet" style="margin-top:8px;font-size:15px">Le jury ne voit que les diapos. Touche N pour afficher tes notes.</p></div></div>
    <h2 class="t-controle">Ce que le jury attend</h2><div class="controles">${controle(A)}</div>${emporter()}</main>`;
  surRedim = () => poserDiapo($('#une'), S.diapos[0].id, $('.final').clientWidth > 800 ? ($('.final').clientWidth - 48) / 2 : $('.final').clientWidth); surRedim();
  app.onclick = e => { const b = e.target.closest('button'); if (!b) return; const D = b.dataset;
    if (D.aller === 'ajout') { const x = nouvelle(D.ou), f = S.diapos.findIndex(d => d.t === 'fin'), P = TYPES[D.ou].part, der = S.diapos.map(d => !!P && TYPES[d.t].part === P).lastIndexOf(true); Object.assign(x, { st: S.diapos[S.diapos.length - 1].st, pal: S.diapos[S.diapos.length - 1].pal }); S.diapos.splice(der > 0 ? der + 1 : f > 0 ? f : S.diapos.length, 0, x); S.ou = x.id; return aller('diapos'); }
    if (D.aller) { S.ou = D.ou || S.ou; return aller(D.aller); } actionsFinales(D.f); };
}
const emporter = () => `<h2 style="margin:40px 0 12px">Emporter ma présentation</h2><div class="emporter"><button data-f="pptx">${ic('presentation-chart')}<b>PowerPoint</b><span>Modifiable, notes comprises</span></button><button data-f="html">${ic('download-simple')}<b>Fichier à ouvrir partout</b><span>Animations comprises, sans Internet</span></button><button data-f="notes">${ic('note-pencil')}<b>Fiche de notes</b><span>À imprimer, une page ou deux</span></button><button data-f="imp">${ic('printer')}<b>Diapos en PDF</b><span>Au cas où l’ordinateur boude</span></button></div>`;
function actionsFinales(f) { if (f === 'presenter') lancer(0); else if (f === 'pptx' || f === 'html') exporter(f); else if (f === 'notes') imprimer('notes'); else if (f === 'imp') imprimer('diapos'); }
/* Vue du professeur : lecture seule */
function vueLecture() {
  const L = listeDiapos(true), J = QUESTIONS.filter(q => S.jury[q.id]);
  app.innerHTML = `<main class="page"><header><h1>L’oral ${de(S.moi.prenom || 'cet élève')}</h1><p>${L.length} diapos, ${S.essais.length} répétition${S.essais.length > 1 ? 's' : ''}${S.essais.length ? ' (la dernière : ' + dureeTexte(S.essais[S.essais.length - 1].d) + ', objectif ' + S.cible + ' min)' : ''}, ${J.length} question${J.length > 1 ? 's' : ''} du jury travaillée${J.length > 1 ? 's' : ''}.</p><div class="actions"><button class="btn" data-f="presenter">${ic('presentation-chart')} Voir en plein écran</button></div></header>
    <details class="aide"><summary>${ic('check-circle')} Ce que le jury attend : ce qui est déjà là</summary><div class="int controles">${controle(attendus(peser()), true)}</div></details>
    <div class="lecture-d">${L.map(id => `<div><div class="ecran" data-id="${id}"></div><p>${vide(notesDe(id)) ? '<span class="muet">Pas de notes.</span>' : esc(notesDe(id)).replace(/\n/g, '<br>')}</p></div>`).join('')}</div>
    ${J.length ? `<h2 style="margin:34px 0 10px">Questions du jury</h2><ul class="reponses">${J.map(q => `<li><div><b class="n${S.jury[q.id].n}">${motNiv(S.jury[q.id].n)}</b><span>${esc(q.q())}<small>${esc(S.jury[q.id].note || '')}</small></span></div></li>`).join('')}</ul>` : ''}${emporter()}</main>`;
  surRedim = () => app.querySelectorAll('.lecture-d .ecran').forEach(z => poserDiapo(z, z.dataset.id, z.parentElement.clientWidth)); surRedim();
  app.onclick = e => { const b = e.target.closest('[data-f]'); if (b) actionsFinales(b.dataset.f); };
}
async function lancer(debut) {
  sauverMaintenant(); const P = await preparer(true), boite = document.createElement('div'); boite.innerHTML = htmlLecteur(P.html, false); const R = boite.firstElementChild; document.body.appendChild(R);
  if (R.requestFullscreen) R.requestFullscreen().catch(() => {});
  MO.lecteur(R, { notes: P.notes, debut: Math.max(0, debut || 0), transition: S.transition }, MO.passage, MO.apparition);
}

/* ══════════════ Préparation des diapos définitives ══════════════ */
/* Dessine toutes les diapos pour de bon (images chargées, tailles ajustées) dans une zone hors écran.
   On travaille sur des copies : les exemples grisés disparaissent et la mise en page se resserre. */
async function monter(vivant) {
  chargerCV(); await MO.pret; const L = listeDiapos(true), z = $('#mesure');
  const E = L.map(id => { const d = MO.accorder(MO.copie(diapo(id)), contenuDe(diapo(id), true)); d.els = d.els.filter(e => !e.hors && !e.v && !(e.t === 'image' && !e.ref)); return d; });
  z.innerHTML = E.map(d => MO.diapoHTML(d, { vivant, lecture: Store.mode === 'lecture' })).join('');
  await Promise.all([...z.querySelectorAll('img')].map(i => i.complete ? 0 : new Promise(ok => { i.onload = i.onerror = ok; })));
  if (document.fonts && document.fonts.ready) await Promise.race([document.fonts.ready, new Promise(ok => setTimeout(ok, 2500))]);
  MO.oublierTailles(); const D = [...z.querySelectorAll(':scope > .dp')]; D.forEach((dp, i) => MO.ajuster(dp, E[i].els));
  return { L, D, E, z };
}
async function preparer(vivant) {
  const { L, D, z } = await monter(vivant && S.vie), R = { ids: L, html: D.map(d => d.outerHTML), notes: L.map(notesDe) }; z.innerHTML = '';
  return R;
}
function htmlLecteur(html, autonome, titre) {
  const b = (a, i, t) => `<button type="button" data-l="${a}" title="${t}" aria-label="${t}">${ic(i)}</button>`;
  return `<div class="lect" tabindex="-1"><div class="lect-scene">${html.join('')}</div><div class="lect-prog"><i></i></div><div class="lect-notes"></div><div class="lect-chrono">0:00</div>
    <div class="lect-cmd"><span class="lect-n"></span>${b('prec', 'arrow-left', 'Précédente (flèche gauche)')}${b('suiv', 'arrow-right', 'Suivante (flèche droite)')}${b('notes', 'note-pencil', 'Mes notes (N)')}${b('chrono', 'timer', 'Chronomètre (C)')}${b('plein', 'corners-out', 'Plein écran (F)')}${autonome ? '' : b('fermer', 'x', 'Fermer (Échap)')}</div>
    <div class="lect-depart" ${autonome ? '' : 'hidden'}><h1>${esc(titre || 'Ma présentation')}</h1><p>Avance avec <kbd>→</kbd> ou un clic, reviens avec <kbd>←</kbd>. <kbd>N</kbd> affiche les notes, <kbd>F</kbd> le plein écran.</p><button type="button" data-l="demarrer">Commencer</button></div></div>`;
}

/* ══════════════ Emporter : fichier autonome et PowerPoint (mission-oral/export.js, chargé à la demande) ══════════════ */
const sujet = () => { const d = S.diapos.find(x => x.t === 'titre'); return d && net(d.f.sujet) || 'Mon parcours au collège'; };
const nomFichier = ext => 'mon-oral' + (S.moi.prenom ? '-' + normalise(S.moi.prenom).replace(/ /g, '-') : '') + ext;
function chargerScript(src) { return new Promise((ok, ko) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => ko(new Error(src)); document.head.appendChild(s); }); }
async function exporter(quoi) {
  const v = modale(`<h2>${quoi === 'pptx' ? 'Je prépare le PowerPoint…' : 'Je prépare ton fichier…'}</h2><p>Quelques secondes suffisent.</p>`);
  try {
    if (!MO.exporter) await chargerScript('mission-oral/export.js?v=1');
    const M = await monter(quoi === 'html' && S.vie), m = MCV.lireMise(CVD && CVD.modele).m, nom = nomFichier('.' + quoi);
    await MO.exporter[quoi]({ M, nom, sujet: sujet(), auteur: nomComplet(), notes: M.L.map(notesDe), transition: S.transition, htmlLecteur, chargerScript, policesCV: [m.fT, m.fB] });
    M.z.innerHTML = ''; v.remove(); const anim = S.diapos.some(d => (d.els || []).some(e => e.an));
    modale(quoi === 'pptx' ? `<h2>PowerPoint enregistré</h2><p>Le fichier <b>${esc(nom)}</b> s’ouvre avec PowerPoint, LibreOffice ou Google Slides. Tout se modifie, et tes notes sont dans les commentaires.</p>${anim ? '<p><b>À savoir :</b> les apparitions d’éléments ne passent pas dans PowerPoint. Tes diapos y sont complètes, tout s’affiche d’un coup. Pour garder les apparitions, présente depuis cette page ou avec le « Fichier à ouvrir partout ».</p>' : ''}<p>Garde-le : il te resservira en 3e pour l’oral du brevet.</p><div class="actions"><button class="btn" data-fermer>Compris</button></div>`
      : `<h2>C’est téléchargé</h2><p>Le fichier <b>${esc(nom)}</b> contient tes diapos, tes animations et tes notes. Il s’ouvre d’un double-clic, même sans Internet. Télécharge-le de nouveau si tu changes quelque chose.</p><div class="actions"><button class="btn" data-fermer>Compris</button></div>`);
  } catch (e) {
    console.error(e); $('#mesure').innerHTML = ''; v.remove();
    modale(`<h2>${quoi === 'pptx' ? 'Le PowerPoint' : 'Le fichier'} n’a pas pu être créé</h2><p>Vérifie ta connexion Internet et réessaie. En attendant, tu peux enregistrer les diapos en PDF.</p><div class="actions"><button class="btn" data-fermer>Fermer</button></div>`);
  }
}

/* ══════════════ Impression ══════════════ */
async function imprimer(quoi) {
  const P = await preparer(), zi = $('#impression');
  let st = $('#css-page'); if (!st) { st = document.createElement('style'); st.id = 'css-page'; document.head.appendChild(st); }
  if (quoi === 'diapos') {
    st.textContent = '@page{size:A4 landscape;margin:0}';
    zi.innerHTML = P.html.map(h => `<div class="imp-diapo">${h}</div>`).join('');
  } else {
    st.textContent = '@page{size:A4 portrait;margin:14mm}';
    zi.innerHTML = `<div class="imp-notes"><h1>${esc(nomComplet() || 'Mon oral')} : mes notes pour ${S.cible} minutes</h1>
      ${P.html.map((h, i) => `<div class="n"><div class="mini">${h}</div><div><h3>${i + 1}. ${esc(titreDiapo(P.ids[i]))}</h3><p>${esc(P.notes[i])}</p></div></div>`).join('')}</div>`;
  }
  window.print();
}

/* ══════════════ Démarrage ══════════════ */
MCV.installer();
(async function () {
  const m = /[?&]voir=([^&]+)/.exec(location.search);
  if (!m) return vueAccueil();
  // Vue du professeur (depuis l'espace professeur) : lecture seule, rien n'est enregistré
  app.innerHTML = '<p style="padding:40px">Chargement de la présentation…</p>';
  try {
    const doc = await MCVFB.eleveOuvrir(decodeURIComponent(m[1]));
    // Le nom vient de l'ordinateur du professeur, jamais d'Internet
    await new Promise(ok => { const s = document.createElement('script'); s.src = 'espace-prof-noms.js'; s.onload = s.onerror = ok; document.head.append(s); });
    if (doc && window.NOMS && await NOMS.pret) { const l = NOMS.eleve(doc.code); if (l) { doc.prenom = l.p; doc.nom = l.n; } doc.nomClasse = NOMS.classe(doc.classe) || ''; }
    if (!doc) { app.innerHTML = '<p style="padding:40px">Code inconnu.</p>'; return; }
    if (!doc.oral) { app.innerHTML = `<p style="padding:40px">${esc(doc.prenom || 'Cet élève')} n’a pas encore commencé sa présentation (ou elle n’est enregistrée que sur son ordinateur).</p>`; return; }
    demarrer('lecture', doc.code, doc);
  } catch (e) { console.error(e); app.innerHTML = '<p style="padding:40px">Connexion impossible pour le moment.</p>'; }
})();
})();
