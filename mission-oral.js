/* ═══════════════════════════════════════════════════════════════
   Mission Oral — mon exposé d'orientation (mission-oral.html)

   L'élève répond à des questions simples (lui, son collège, le lycée
   qu'il envisage, un métier) ; la page construit le diaporama, les notes
   « ce que je dis », et un lecteur plein écran pour présenter.
   Le CV et la lettre de la partie 2 de Mission CV sont repris tels quels.

   Données :
     - navigateur : localStorage « missionoral:v1:{code} » (+ « :image », jamais envoyée) ;
     - mode classe : champ « oral » du document /eleves/{code} (même code que Mission CV).
       Si les règles Firestore ne l'autorisent pas encore, le travail reste sur l'ordinateur.
   ═══════════════════════════════════════════════════════════════ */
(function () {
'use strict';
const esc = MCV.esc;
const $ = s => document.querySelector(s);
const app = $('#app');
const vide = s => !String(s == null ? '' : s).trim();
const mots = s => String(s || '').trim().split(/\s+/).filter(Boolean).length;
const normalise = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const chiffres = s => String(s || '').replace(/\D/g, '');
const lireJSON = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };

/* ══════════════ Petits outils de texte ══════════════ */
const net = s => String(s == null ? '' : s).trim().replace(/[ \t]+/g, ' ');
const maj = s => { s = net(s); return s ? s[0].toUpperCase() + s.slice(1) : ''; };
// minuscule au début, sauf sigle (« SVT ») ou nom propre évident
const minu = s => { s = net(s); return s && /^[A-ZÀ-Ý][a-zà-ÿ’' ]/.test(s) ? s[0].toLowerCase() + s.slice(1) : s; };
const pt = s => { s = maj(s); return !s ? '' : /[.!?…]$/.test(s) ? s : s + '.'; };
const sansPt = s => net(s).replace(/[.;,\s]+$/, '');
const enumerer = a => a.length <= 1 ? a.join('') : a.slice(0, -1).join(', ') + ' et ' + a[a.length - 1];
const de = x => (/^[aeiouyhàâäéèêëîïôöùûü]/i.test(net(x)) ? 'd’' : 'de ') + net(x);
const nlEsc = t => esc(t).replace(/\n/g, '<br>');

/* ══════════════ Listes de suggestions ══════════════ */
const QUALITES = [['Curieux', 'Curieuse'], ['Sérieux', 'Sérieuse'], ['Motivé', 'Motivée'], ['Ponctuel', 'Ponctuelle'], ['Organisé', 'Organisée'], ['Souriant', 'Souriante'],
  ['Autonome', 'Autonome'], ['Persévérant', 'Persévérante'], ['Dynamique', 'Dynamique'], ['Créatif', 'Créative'], ['Patient', 'Patiente'], ['Rigoureux', 'Rigoureuse'],
  ['Poli', 'Polie'], ['À l’écoute', 'À l’écoute'], ['Calme', 'Calme'], ['Responsable', 'Responsable'], ['Minutieux', 'Minutieuse'], ['Sportif', 'Sportive'],
  ['Habile de ses mains', 'Habile de ses mains'], ['Solidaire', 'Solidaire']];
const MATIERES = ['Français', 'Mathématiques', 'Histoire-géographie', 'Anglais', 'Espagnol', 'Allemand', 'SVT', 'Physique-chimie', 'Technologie', 'EPS',
  'Arts plastiques', 'Éducation musicale', 'Latin'];
const AIME = ['Retrouver mes amis', 'Les projets en groupe', 'Les sorties et les voyages', 'Le CDI', 'Les clubs du midi', 'Les cours de sport',
  'Les expériences en sciences', 'Apprendre de nouvelles choses'];
const ENGAGEMENTS = [['Délégué de classe', 'Déléguée de classe'], ['Éco-délégué', 'Éco-déléguée'], ['Association sportive (UNSS)', 'Association sportive (UNSS)'],
  ['Club du collège', 'Club du collège'], ['Chorale', 'Chorale'], ['Conseil de la vie collégienne', 'Conseil de la vie collégienne'],
  ['Tuteur d’un élève plus jeune', 'Tutrice d’un élève plus jeune'], ['Médiateur entre élèves', 'Médiatrice entre élèves']];
const LOISIRS = ['Football', 'Basket', 'Danse', 'Natation', 'Musique', 'Dessin', 'Lecture', 'Jeux vidéo', 'Cuisine', 'Vélo', 'Bricolage', 'Photographie'];
const VOIES = [
  { id: 'gt', ic: '📚', t: 'Seconde générale et technologique', court: '2de générale et technologique', d: 'Vers un bac général ou technologique, puis des études.', frise: 'bac général ou technologique', dire: 'une seconde générale et technologique' },
  { id: 'pro', ic: '🛠️', t: 'Seconde professionnelle', court: '2de professionnelle', d: 'Vers un bac pro en 3 ans, avec des stages en entreprise.', frise: 'bac professionnel en 3 ans', dire: 'une seconde professionnelle, pour préparer un bac pro' },
  { id: 'cap', ic: '🎯', t: 'CAP', court: 'CAP', d: 'Apprendre un métier précis en 2 ans.', frise: 'un métier en 2 ans', dire: 'un CAP' }
];
const DECOUVERTES = [
  ['stage', 'Pendant un stage', 'pendant un stage'],
  ['rencontre', 'En rencontrant un professionnel', 'en rencontrant un professionnel'],
  ['proche', 'Grâce à un proche', 'grâce à un proche'],
  ['recherche', 'En faisant des recherches (Onisep, CDI…)', 'en faisant des recherches'],
  ['forum', 'Lors d’un forum ou d’une visite', 'lors d’un forum des métiers ou d’une visite'],
  ['video', 'Dans une vidéo ou un reportage', 'dans une vidéo ou un reportage']
];
const LIEUX = ['Dans un bureau', 'En extérieur', 'Dans un atelier', 'Dans un magasin', 'À l’hôpital ou en cabinet', 'Sur un chantier', 'Dans une école',
  'Dans un laboratoire', 'En cuisine', 'Chez les clients', 'Dans un véhicule', 'Sur une scène ou un plateau'];
// ans : années d'études après la 3e (lycée compris)
const NIVEAUX = [
  { id: 'cap', t: 'CAP', d: '2 ans après la 3e', ans: 2 },
  { id: 'bacpro', t: 'Bac professionnel', d: '3 ans après la 3e', ans: 3 },
  { id: 'bac2', t: 'Bac + 2', d: 'BTS…', ans: 5, sup: 2 },
  { id: 'bac3', t: 'Bac + 3', d: 'BUT, licence, diplôme d’État…', ans: 6, sup: 3 },
  { id: 'bac5', t: 'Bac + 5', d: 'master, école d’ingénieurs…', ans: 8, sup: 5 },
  { id: 'bac6', t: 'Bac + 6 ou plus', d: 'médecine, doctorat…', ans: 9, sup: 6, plus: true }
];
const PROCHAINES = ['Trouver mon stage d’observation de 3e', 'Aller aux portes ouvertes d’un lycée', 'Faire un mini-stage en lycée', 'Rencontrer un professionnel du métier',
  'Prendre rendez-vous avec le ou la psychologue de l’Éducation nationale', 'Progresser dans une matière importante pour mon projet', 'Me renseigner sur le site de l’Onisep', 'Réussir mon brevet'];
const THEMES = [['nuit', 'Nuit étoilée', '#121A33', '#FFC145'], ['ocean', 'Océan', '#0B4F8A', '#5CC8F2'], ['foret', 'Forêt', '#1F5137', '#F2B441'],
  ['corail', 'Corail', '#B8324A', '#FFC145'], ['violet', 'Violet', '#44309E', '#FF8FB1'], ['ardoise', 'Ardoise', '#2B3440', '#E8772E']];
const MODELES = [['classique', 'Classique'], ['lateral', 'Bandeau'], ['epure', 'Épuré'], ['sombre', 'Sombre'], ['pop', 'Pop'], ['cadre', 'Cadre']];
const POLICES = [['ronde', 'Ronde', "'Fredoka','Trebuchet MS',sans-serif", 600], ['serif', 'Élégante', "'Times New Roman',Tinos,'Liberation Serif',Times,serif", 700],
  ['nette', 'Nette', "'Nunito Sans',Arial,sans-serif", 800], ['machine', 'Machine', "'Courier New',Cousine,'Liberation Mono',Courier,monospace", 700]];
const MOTIFS = [['aucun', 'Aucun'], ['bulles', 'Bulles'], ['confettis', 'Confettis'], ['pois', 'Pois'], ['traits', 'Traits']];
const AUTOCOLLANTS = ['⭐', '✨', '🎯', '💡', '🚀', '🏆', '❤️', '👍', '🙂', '😎', '🎓', '📚', '✏️', '🔬', '💻', '🎨', '🎵', '⚽', '🏀', '🎮', '🌍', '🌱', '🐾', '🍳',
  '🔧', '🏥', '✈️', '🏗️', '📷', '🎬', '💬', '🤝', '➡️', '❓', '❗', '🔥'];
const MAX_AUTOCOLLANTS = 8;
const TYPES_CV = { stage: 'un stage d’observation de 3e', job: 'un petit job', alternance: 'un apprentissage', spontanee: 'une candidature spontanée' };
const CRITERES = ['J’ai regardé mon public, pas seulement l’écran.', 'J’ai parlé assez fort et pas trop vite.', 'Je n’ai pas lu mes notes mot à mot.',
  'J’ai annoncé mon plan et fait des transitions.', 'J’ai respecté le temps prévu.', 'Je me suis tenu droit, sans mains dans les poches.'];

/* ══════════════ État et enregistrement ══════════════ */
const CLE = 'missionoral:v1:', CLE_CV = 'missioncv:v1:';
function etatNeuf() {
  return { v: 1, etape: 'moi', theme: 'nuit', modele: 'classique', police: 'ronde', motif: 'aucun', deco: {}, pos: {}, cible: 5,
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
    else if (b && typeof b === 'object') { if (typeof c === 'object' && !Array.isArray(c)) base[k] = k === 'notes' || k === 'deco' || k === 'pos' ? c : fusion(b, c); }
    else if (typeof c === typeof b) base[k] = c;
  });
  if (charge.majLocal) base.majLocal = charge.majLocal;
  return base;
}
let S = null;
const Store = {
  mode: 'essai', code: 'ESSAI', doc: null, enAttente: false, minuterie: null, refus: false,
  enregistrer(immediat) {
    if (!S || this.mode === 'lecture') return;
    S.majLocal = Date.now();
    try { localStorage.setItem(CLE + this.code, JSON.stringify(S)); } catch (e) {}
    if (this.mode !== 'classe') return indiquer('local');
    if (this.refus) return indiquer('seul');
    this.enAttente = true; indiquer('attente');
    clearTimeout(this.minuterie);
    this.minuterie = setTimeout(() => this.pousser(), immediat ? 0 : 4000);
  },
  async pousser() {
    if (!this.enAttente || !S) return;
    this.enAttente = false;
    try { await MCVFB.eleveMaj(this.code, { oral: MCVFB.masquerOral(JSON.parse(JSON.stringify(S))) }); indiquer('ligne'); }
    catch (e) {
      if (e && e.code === 'permission-denied') { this.refus = true; indiquer('seul'); return; }
      this.enAttente = true; indiquer('horsligne'); clearTimeout(this.minuterie); this.minuterie = setTimeout(() => this.pousser(), 15000);
    }
  }
};
function indiquer(etat) {
  const el = $('#sauve'); if (!el) return;
  const T = { local: '✓ Enregistré', attente: '… Enregistrement', ligne: '☁️ Enregistré en ligne', horsligne: '⚠️ Hors ligne : enregistré sur cet ordinateur',
    seul: '✓ Enregistré sur cet ordinateur' };
  el.textContent = T[etat]; el.classList.toggle('alerte', etat === 'horsligne');
  el.classList.add('vu'); clearTimeout(el._t);
  if (etat !== 'horsligne' && etat !== 'attente') el._t = setTimeout(() => el.classList.remove('vu'), 1600);
}
let tSauve = null;
function sauver() { clearTimeout(tSauve); tSauve = setTimeout(() => Store.enregistrer(), 350); }
function sauverMaintenant() { if (S) { clearTimeout(tSauve); Store.enregistrer(true); } }
window.addEventListener('beforeunload', sauverMaintenant);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') sauverMaintenant(); });

const lire = chemin => chemin.split('.').reduce((o, k) => o == null ? '' : o[k], S);
function ecrire(chemin, val) { const p = chemin.split('.'), d = p.pop(); p.reduce((o, k) => o[k], S)[d] = val; }
const fem = () => S.moi.accord === 'f';
const accorder = paires => paires.map(x => fem() ? x[1] : x[0]);

/* Image d'illustration du métier : uniquement dans ce navigateur, jamais envoyée en ligne. */
const cleImage = () => CLE + Store.code + ':image';
function lireImage() { if (Store.mode === 'lecture') return ''; try { return localStorage.getItem(cleImage()) || ''; } catch (e) { return ''; } }
function ecrireImage(d) { try { if (d) localStorage.setItem(cleImage(), d); else localStorage.removeItem(cleImage()); return true; } catch (e) { return false; } }
function reduireImage(fichier) {
  return new Promise((ok, ko) => {
    const url = URL.createObjectURL(fichier), img = new Image();
    img.onload = () => { const k = Math.min(1, 900 / Math.max(img.width, img.height));
      const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url); ok(c.toDataURL('image/jpeg', .82)); };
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
// la ville du lycée, sauf si elle figure déjà dans son nom (« Lycée polyvalent de Cachan »)
const villeLycee = () => { const v = net(S.lycee.ville); return v && !normalise(nomLycee()).includes(normalise(v)) ? v : ''; };
const metier = () => sansPt(S.metier.nom);
const missions = () => S.metier.missions.map(sansPt).filter(Boolean);
const voies = () => S.lycee.voies.map(id => VOIES.find(v => v.id === id)).filter(Boolean);
const niveau = () => NIVEAUX.find(n => n.id === S.metier.niveau) || null;
const communes = () => S.moi.qualites.filter(q => S.metier.qualites.some(x => normalise(x).slice(0, 5) === normalise(q).slice(0, 5)));
function anneeScolaire() { const d = new Date(), a = d.getFullYear(); return d.getMonth() >= 7 ? a + ' – ' + (a + 1) : (a - 1) + ' – ' + a; }

/* ══════════════ Les étapes et leurs questions ══════════════ */
const rTexte = (k, msg) => () => vide(lire(k)) ? msg : '';
const rMots = (k, n, msg) => () => mots(lire(k)) < n ? msg : '';
const rNb = (k, n, msg) => () => lire(k).filter(x => !vide(x)).length < n ? msg : '';
const duCV = k => (CVD && CVD.cv[k] || []).map(net).filter(Boolean);

const ETAPES = [
  { id: 'moi', t: 'Moi', titre: 'Qui es-tu ?', diapos: ['titre', 'sommaire', 'moi'],
    intro: 'On commence par le plus simple : toi. Réponds aux questions, et regarde tes premières diapos apparaître à droite. Ton nom et ta classe restent sur cet ordinateur : si tu en changes, tu les réécriras.',
    champs: () => [
      { type: 'rang', champs: [
        { type: 'texte', k: 'moi.prenom', l: 'Ton prénom', max: 30, req: rTexte('moi.prenom', 'Indique ton prénom.') },
        { type: 'texte', k: 'moi.nom', l: 'Ton nom', max: 40, req: rTexte('moi.nom', 'Indique ton nom.') }] },
      { type: 'rang', champs: [
        { type: 'texte', k: 'moi.classe', l: 'Ta classe', ph: 'Ex. 4e B', max: 14, req: rTexte('moi.classe', 'Indique ta classe.') },
        { type: 'choix', k: 'moi.accord', l: 'Accorder les mots au…', options: [['m', 'masculin'], ['f', 'féminin']] }] },
      { type: 'rang', champs: [
        { type: 'texte', k: 'moi.college', l: 'Le nom de ton collège', ph: 'Ex. Collège Victor Hugo', max: 50, req: rTexte('moi.college', 'Indique le nom de ton collège.') },
        { type: 'texte', k: 'moi.ville', l: 'La ville', ph: 'Ex. Cachan', max: 40 }] },
      { type: 'tags', k: 'moi.qualites', l: 'Tes 3 principales qualités', max: 3, ph: 'Une autre qualité',
        aide: 'Choisis celles que tu pourrais prouver par un exemple si on te le demande.',
        cv: () => duCV('qualites'), sugg: () => accorder(QUALITES), req: rNb('moi.qualites', 2, 'Choisis au moins 2 qualités.') },
      { type: 'tags', k: 'moi.loisirs', l: 'Tes centres d’intérêt', max: 4, ph: 'Ex. Judo en club depuis 3 ans',
        aide: 'Sois précis : « Basket en club depuis 4 ans » en dit plus que « Sport ».',
        cv: () => duCV('loisirs'), sugg: () => LOISIRS, req: rNb('moi.loisirs', 1, 'Ajoute au moins un centre d’intérêt.') }
    ] },
  { id: 'college', t: 'Mon collège', titre: 'Ton collège et toi', diapos: ['college', 'fierte'],
    intro: 'Première partie de ton exposé : ce que tu vis au collège. Quelques mots suffisent à chaque fois.',
    champs: () => [
      { type: 'tags', k: 'college.matieres', l: 'Tes matières préférées', max: 3, ph: 'Une autre matière', sugg: () => MATIERES,
        req: rNb('college.matieres', 1, 'Choisis au moins une matière préférée.') },
      { type: 'zone', k: 'college.pourquoi', l: 'Pourquoi ces matières ?', min: 6, max: 160, lignes: 2,
        debuts: ['J’aime ces matières parce que ', 'Ce qui me plaît, c’est ', 'J’y réussis bien car '],
        req: rMots('college.pourquoi', 6, 'Explique en une phrase pourquoi tu aimes ces matières.') },
      { type: 'tags', k: 'college.aime', l: 'Ce que tu apprécies dans ton collège', max: 3, ph: 'Autre chose', sugg: () => AIME,
        req: rNb('college.aime', 1, 'Indique au moins une chose que tu apprécies au collège.') },
      { type: 'tags', k: 'college.engagements', l: 'Tes engagements et activités au collège (facultatif)', max: 3, ph: 'Ex. Club échecs',
        aide: 'Un rôle, un club, une équipe… C’est très apprécié à l’oral : cela montre que tu t’impliques.',
        cv: () => (CVD && CVD.cv.experiences || []).map(x => net(x.poste)).filter(Boolean), sugg: () => accorder(ENGAGEMENTS) },
      { type: 'zone', k: 'college.fierte', l: 'Ta plus grande fierté ou ton meilleur souvenir au collège', min: 8, max: 200,
        debuts: ['Je suis ' + (fem() ? 'fière' : 'fier') + ' d’avoir ', 'Mon meilleur souvenir est ', 'J’ai réussi à '],
        req: rMots('college.fierte', 8, 'Raconte ta fierté ou ton meilleur souvenir (au moins 8 mots).') },
      { type: 'zone', k: 'college.ameliorer', l: 'Ton défi : ce que tu veux améliorer d’ici la 3e', min: 6, max: 200,
        aide: 'Personne n’est parfait : montrer que tu connais tes points faibles, c’est une qualité.',
        debuts: ['Je veux progresser en ', 'Je dois apprendre à ', 'Mon objectif est de '],
        req: rMots('college.ameliorer', 6, 'Écris ton défi pour progresser (au moins 6 mots).') }
    ] },
  { id: 'lycee', t: 'Mon lycée', titre: 'Et après la 3e ?', diapos: ['lycee'],
    intro: 'Deuxième partie : ce que tu aimerais faire au lycée. Tu as le droit d’hésiter : ton projet peut encore changer.',
    champs: () => [
      { type: 'html', html: () => `<div class="info">🧭 Tu ne te souviens plus des différences entre les voies ? Revois <a href="apres-la-3e.html" target="_blank" rel="noopener">la carte des voies</a>. Pour choisir un lycée : <a href="lycees-autour.html" target="_blank" rel="noopener">les lycées autour de nous</a>.</div>` },
      { type: 'voies', k: 'lycee.voies', l: 'La voie que tu envisages', aide: 'Tu hésites ? Choisis-en deux.', req: rNb('lycee.voies', 1, 'Choisis au moins une voie.') },
      { type: 'texte', k: 'lycee.precision', l: voies().some(v => v.id !== 'gt') ? 'La spécialité qui t’attire (facultatif)' : 'Ce que tu aimerais y étudier (facultatif)', max: 70,
        ph: voies().some(v => v.id !== 'gt') ? 'Ex. Bac pro Métiers de l’électricité' : 'Ex. Les sciences, les langues, un bac STMG…' },
      { type: 'rang', champs: [
        { type: 'texte', k: 'lycee.nom', l: 'Un lycée qui t’intéresse (facultatif)', ph: 'Ex. Lycée polyvalent de Cachan', max: 60, liste: 'liste-lycees' },
        { type: 'texte', k: 'lycee.ville', l: 'Sa ville', max: 40 }] },
      { type: 'zone', k: 'lycee.pourquoi', l: 'Pourquoi ce choix ?', min: 10, max: 240,
        aide: 'Pense à tes goûts, à ta façon d’apprendre, à ton projet de métier.',
        debuts: ['Cette voie me correspond parce que ', 'Je préfère apprendre en ', 'Pour mon projet de métier, il faut ', 'J’hésite encore car '],
        req: rMots('lycee.pourquoi', 10, 'Explique ton choix (au moins 10 mots).') }
    ] },
  { id: 'metier', t: 'Mon métier', titre: 'Un métier que tu as découvert', diapos: ['metier', 'etudes', 'avis'],
    intro: 'Troisième partie : présente un métier. Ce n’est pas forcément celui que tu feras : c’est un métier que tu as exploré.',
    champs: () => [
      { type: 'html', html: () => CVD && !vide(CVD.projet.poste) ? `<div class="info or">📄 Dans Mission CV, ton projet était : <b>${esc(CVD.projet.poste)}</b>${vide(CVD.projet.entreprise) ? '' : ' (' + esc(CVD.projet.entreprise) + ')'}. Tu peux présenter le métier qui correspond.</div>` : '' },
      { type: 'texte', k: 'metier.nom', l: 'Le nom du métier', ph: 'Ex. infirmier, boulangère, électricien…', max: 50, req: rTexte('metier.nom', 'Indique le nom du métier.') },
      { type: 'html', html: () => `<div class="info">🔎 Besoin d’informations fiables ? <a href="#" data-act="onisep">Cherche ce métier sur le site de l’Onisep</a> : missions, études, qualités… Note tes réponses avec <b>tes mots</b>, sans copier-coller.</div>` },
      { type: 'choix', k: 'metier.decouverte', l: 'Comment as-tu découvert ce métier ?', options: DECOUVERTES.map(d => [d[0], d[1]]),
        req: rTexte('metier.decouverte', 'Indique comment tu as découvert ce métier.') },
      { type: 'texte', k: 'metier.precision', l: 'Précise en quelques mots (facultatif)', ph: 'Ex. Ma tante est infirmière à l’hôpital', max: 90 },
      { type: 'lignes', k: 'metier.missions', l: 'En quoi consiste ce métier ? 3 choses que l’on fait',
        aide: 'Commence chaque ligne par un verbe : « Soigner les patients », « Préparer le pain »…',
        ph: ['Ex. Soigner les patients', 'Ex. Préparer les médicaments', 'Ex. Rassurer les familles'], max: 70,
        req: rNb('metier.missions', 2, 'Écris au moins 2 choses que l’on fait dans ce métier.') },
      { type: 'tags', k: 'metier.lieux', l: 'Où travaille-t-on ?', max: 3, ph: 'Un autre lieu', sugg: () => LIEUX },
      { type: 'tags', k: 'metier.qualites', l: 'Pour ce métier, il faut être…', max: 4, ph: 'Une autre qualité', sugg: () => accorder(QUALITES),
        req: rNb('metier.qualites', 2, 'Choisis au moins 2 qualités nécessaires pour ce métier.') },
      { type: 'choix', k: 'metier.niveau', l: 'Quel niveau d’études faut-il ?', options: NIVEAUX.map(n => [n.id, n.t, n.d]),
        req: rTexte('metier.niveau', 'Indique le niveau d’études nécessaire.') },
      { type: 'html', html: alerteVoie },
      { type: 'texte', k: 'metier.diplome', l: 'Le nom du diplôme (facultatif)', ph: 'Ex. Diplôme d’État d’infirmier, CAP Boulanger…', max: 70 },
      { type: 'zone', k: 'metier.plait', l: 'Ce qui te plaît dans ce métier', min: 8, max: 200,
        debuts: ['Ce qui me plaît, c’est ', 'J’aimerais ', 'Ce métier me correspond car '],
        req: rMots('metier.plait', 8, 'Explique ce qui te plaît dans ce métier (au moins 8 mots).') },
      { type: 'zone', k: 'metier.difficile', l: 'Ce qui serait difficile pour toi', min: 6, max: 200,
        aide: 'Horaires, études longues, stress, efforts physiques… Un avis honnête vaut mieux qu’un métier « parfait ».',
        debuts: ['Le plus difficile serait ', 'Il faut accepter de ', 'Je devrai progresser en '],
        req: rMots('metier.difficile', 6, 'Indique ce qui serait difficile pour toi (au moins 6 mots).') },
      { type: 'image' }
    ] },
  { id: 'docs', t: 'CV et lettre', titre: 'Ton CV et ta lettre de motivation', diapos: ['cv', 'lettre'],
    intro: 'Le CV et la lettre que tu as réalisés dans Mission CV viennent compléter ta présentation : inutile de les refaire.',
    champs: champsDocs },
  { id: 'conclusion', t: 'Conclusion', titre: 'Ta conclusion', diapos: ['conclusion', 'fin'],
    intro: 'Une bonne conclusion dit ce que tu retiens et ce que tu vas faire ensuite. C’est la dernière impression que tu laisses.',
    champs: () => [
      { type: 'zone', k: 'conclusion.appris', l: 'Ce que ce travail t’a appris', min: 10, max: 240,
        debuts: ['Ce travail m’a permis de ', 'J’ai compris que ', 'Je sais maintenant que '],
        req: rMots('conclusion.appris', 10, 'Écris ce que ce travail t’a appris (au moins 10 mots).') },
      { type: 'tags', k: 'conclusion.etapes', l: 'Tes prochaines étapes', max: 3, ph: 'Une autre étape', sugg: () => PROCHAINES,
        req: rNb('conclusion.etapes', 1, 'Choisis au moins une prochaine étape.') }
    ] },
  { id: 'final', t: 'Ma présentation' }
];
function alerteVoie() {
  const n = niveau(), V = S.lycee.voies;
  if (!n || !V.length) return '';
  if ((n.id === 'cap' || n.id === 'bacpro') && V.every(v => v === 'gt'))
    return `<div class="info or">🤔 Un ${n.id === 'cap' ? 'CAP' : 'bac pro'} se prépare dans la <b>voie professionnelle</b>, mais tu as choisi la seconde générale et technologique à l’étape « Mon lycée ». Vérifie que ton lycée et ton métier vont bien ensemble… ou explique ton choix à l’oral !</div>`;
  if (n.sup >= 3 && V.every(v => v === 'cap'))
    return `<div class="info or">🤔 Ce métier demande des études longues (${esc(n.t)}), et tu envisages un CAP. Ce n’est pas impossible (il existe des passerelles), mais vérifie le parcours avec ton professeur ou sur l’Onisep.</div>`;
  return '';
}
function champsDocs() {
  if (!CVD) return [{ type: 'html', html: () => `<div class="q"><div class="lab">📄 Je n’ai pas trouvé ton CV</div>
      <p class="aide">${Store.mode === 'essai' ? 'En mode essai, je cherche le CV du mode essai de Mission CV, sur cet ordinateur.' : 'Ton propre CV se fait dans la partie 2 de Mission CV, avec le même code.'}
      Tu peux le réaliser maintenant puis revenir ici, ou continuer sans : ta présentation fonctionnera quand même.</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap"><a class="btn petit" href="mission-cv.html" target="_blank" rel="noopener">Ouvrir Mission CV ↗</a>
      <button class="btn petit fantome" data-act="recharger-cv">🔄 Rechercher à nouveau mon CV</button></div></div>` }];
  const m = MCV.MODELES.find(x => x.id === CVD.modele);
  const pts = () => [].concat(duCV('competences'), duCV('qualites'), (CVD.cv.experiences || []).map(x => net(x.poste)).filter(Boolean), duCV('langues'));
  return [
    { type: 'html', html: () => `<div class="info vert">✅ ${CVD.cvPret ? `J’ai retrouvé ton CV${m ? ' (modèle « ' + esc(m.nom) + ' »)' : ''}` : 'J’ai retrouvé ton CV, mais il est presque vide'}${CVD.lettrePrete ? ' et ta lettre de motivation' : ''}.
      Si tu les modifies dans <a href="mission-cv.html" target="_blank" rel="noopener">Mission CV</a>, clique sur <a href="#" data-act="recharger-cv">actualiser</a>.</div>` },
    { type: 'html', html: () => `<div class="q"><div class="lab">Ce que tu montres</div>
      <label class="bascule"><input type="checkbox" data-case="docs.cv" ${S.docs.cv && CVD.cvPret ? 'checked' : ''} ${CVD.cvPret ? '' : 'disabled'}><span>Une diapo avec mon CV${CVD.cvPret ? '' : '<small>Ton CV n’est pas assez avancé : complète-le dans Mission CV.</small>'}</span></label>
      <label class="bascule"><input type="checkbox" data-case="docs.lettre" ${S.docs.lettre && CVD.lettrePrete ? 'checked' : ''} ${CVD.lettrePrete ? '' : 'disabled'}><span>Une diapo avec ma lettre de motivation${CVD.lettrePrete ? '' : '<small>Ta lettre n’est pas encore rédigée dans Mission CV.</small>'}</span></label>
      <label class="bascule"><input type="checkbox" data-case="docs.masquer" ${S.docs.masquer ? 'checked' : ''}><span>Cacher mon adresse, mon téléphone et mon e-mail<small>Conseillé : tes diapos seront projetées devant toute la classe.</small></span></label></div>` },
    { type: 'tags', k: 'docs.points', l: 'Les 3 points de ton CV que tu veux mettre en avant', max: 3, ph: 'Un autre point',
      aide: 'À l’oral, tu ne liras pas ton CV : tu montreras ce qui compte le plus.', cv: pts, sugg: () => [],
      req: () => cvDispo() && S.docs.points.length < 2 ? 'Choisis au moins 2 points forts de ton CV.' : '' },
    { type: 'zone', k: 'docs.lien', l: 'Quel lien entre ton CV et ton projet ?', min: 8, max: 220,
      debuts: ['Mon CV montre que ', 'Mes activités prouvent que ', metier() ? 'Pour devenir ' + metier() + ', je peux déjà m’appuyer sur ' : 'Pour mon projet, je peux déjà m’appuyer sur '],
      req: () => cvDispo() && mots(S.docs.lien) < 8 ? 'Explique le lien entre ton CV et ton projet (au moins 8 mots).' : '' }
  ];
}
const etapeCourante = () => ETAPES.find(e => e.id === S.etape) || ETAPES[0];
const aplatir = L => L.reduce((a, f) => a.concat(f.type === 'rang' ? f.champs : [f]), []);
const manques = e => e.champs ? aplatir(e.champs()).map(f => f.req ? f.req() : '').filter(Boolean) : [];

/* ══════════════ Dessin des questions ══════════════ */
function htmlChamp(f) {
  if (f.type === 'rang') return `<div class="grille2 rang">${f.champs.map(htmlChamp).join('')}</div>`;
  if (f.type === 'html') return f.html();
  if (f.type === 'image') return htmlImage();
  const v = lire(f.k), ok = f.req && !f.req() ? 'ok' : '', id = 'c-' + f.k.replace('.', '-');
  const aide = f.aide ? `<div class="aide">${f.aide}</div>` : '';
  const tete = `<div class="q ${ok}" data-q="${f.k}">`;
  if (f.type === 'texte') return `${tete}<label for="${id}">${f.l}</label>${aide}
    <input type="text" id="${id}" data-k="${f.k}" value="${esc(v)}" placeholder="${esc(f.ph || '')}" maxlength="${f.max || 80}" ${f.liste ? `list="${f.liste}"` : ''} autocomplete="off"></div>`;
  if (f.type === 'zone') return `${tete}<label for="${id}">${f.l}</label>${aide}
    <div class="debuts">${(f.debuts || []).map(d => `<button type="button" data-debut="${esc(d)}">${esc(d)}…</button>`).join('')}</div>
    <textarea id="${id}" data-k="${f.k}" rows="${f.lignes || 3}" maxlength="${f.max || 240}">${esc(v)}</textarea>
    <div class="compte" data-compte="${f.k}" data-min="${f.min || 0}"></div></div>`;
  if (f.type === 'lignes') return `${tete}<div class="lab">${f.l}</div>${aide}
    ${v.map((x, i) => `<input type="text" data-k="${f.k}" data-i="${i}" value="${esc(x)}" placeholder="${esc(f.ph[i] || '')}" maxlength="${f.max || 80}" style="margin-bottom:6px" aria-label="${esc(f.l)} — ligne ${i + 1}">`).join('')}</div>`;
  if (f.type === 'choix') return `${tete}<div class="lab">${f.l}</div>${aide}
    <div class="choix">${f.options.map(o => `<button type="button" data-choix="${o[0]}" class="${v === o[0] ? 'sel' : ''}" aria-pressed="${v === o[0]}">${esc(o[1])}${o[2] ? `<small>${esc(o[2])}</small>` : ''}</button>`).join('')}</div></div>`;
  if (f.type === 'voies') return `${tete}<div class="lab">${f.l}</div>${aide}
    <div class="voies">${VOIES.map(o => `<button type="button" data-voie="${o.id}" class="${v.includes(o.id) ? 'sel' : ''}" aria-pressed="${v.includes(o.id)}"><span>${o.ic}</span>${o.t}<small>${o.d}</small></button>`).join('')}</div></div>`;
  if (f.type === 'tags') {
    const plein = v.length >= f.max, a = x => v.some(y => normalise(y) === normalise(x));
    const vus = new Set(), uniq = L => L.filter(x => { const n = normalise(x); if (!n || vus.has(n)) return false; vus.add(n); return true; });
    const S1 = uniq(f.cv ? f.cv() : []), S2 = uniq(f.sugg ? f.sugg() : []);
    const b = (x, cv) => `<button type="button" data-plus="${esc(x)}" class="${cv ? 'cv' : ''}" ${plein || a(x) ? 'disabled' : ''} ${cv ? 'title="Repris de ton CV"' : ''}>${cv ? '📄' : '＋'} ${esc(x)}</button>`;
    return `${tete}<div class="lab">${f.l} <small style="color:var(--muted);font-weight:700">(${v.length} / ${f.max})</small></div>${aide}
      <div class="tags">${v.map((x, i) => `<span class="tag">${esc(x)}<button type="button" data-moins="${i}" aria-label="Retirer ${esc(x)}">✕</button></span>`).join('')}</div>
      <div class="ajout"><input type="text" data-ajout="${f.k}" placeholder="${esc(f.ph || 'Ajouter')}" maxlength="60" ${plein ? 'disabled' : ''} aria-label="${esc(f.l)} : ajouter"><button type="button" class="btn petit" data-ajout-ok ${plein ? 'disabled' : ''}>Ajouter</button></div>
      <div class="suggs">${S1.map(x => b(x, true)).join('')}${S2.map(x => b(x, false)).join('')}</div>
      ${S1.length ? '<div class="aide" style="margin:6px 0 0">📄 = repris de ton CV</div>' : ''}</div>`;
  }
  return '';
}
function htmlImage() {
  const im = lireImage();
  return `<div class="q" data-q="image"><div class="lab">Une image pour illustrer le métier (facultatif)</div>
    <div class="aide">🔒 L’image reste sur cet ordinateur (elle n’est pas enregistrée en ligne) : ajoute-la le jour où tu télécharges ta présentation. Utilise une photo que tu as prise, ou une image libre de droits.</div>
    <div class="image-zone"><div class="vign ${im ? 'pleine' : ''}" style="${im ? `background-image:url('${im}')` : ''}">${im ? '' : 'Aucune'}</div>
      <div><label class="btn petit" style="cursor:pointer">📁 ${im ? 'Changer d’image' : 'Choisir une image'}<input type="file" id="image-in" accept="image/*" hidden></label>
      ${im ? '<button type="button" class="btn petit fantome" data-act="image-retirer" style="margin-left:6px">Retirer</button>' : ''}</div></div>
    ${im ? `<label for="c-credit" style="display:block;font-weight:800;margin:10px 0 6px">D’où vient cette image ?</label><input type="text" id="c-credit" data-k="metier.credit" value="${esc(S.metier.credit)}" placeholder="Ex. Photo personnelle — ou : Wikimedia Commons, auteur…" maxlength="70">` : ''}</div>`;
}
function dessinerForm() {
  const e = etapeCourante(), z = $('#form'); if (!z || !e.champs) return;
  z.innerHTML = e.champs().map(htmlChamp).join('');
  z.querySelectorAll('[data-compte]').forEach(majCompte);
  z.querySelectorAll('textarea').forEach(t => hauteurNote(t, 70));
  if (e.id === 'lycee') listeLycees();
}
function majCompte(el) {
  const n = mots(lire(el.dataset.compte)), min = +el.dataset.min;
  el.textContent = min ? `${n} mot${n > 1 ? 's' : ''} (au moins ${min})` : `${n} mot${n > 1 ? 's' : ''}`;
  el.classList.toggle('ok', n >= min && min > 0);
}
function majBilan() {
  const e = etapeCourante(), z = $('#bilan'); if (!z) return;
  const M = manques(e);
  z.className = 'bilan' + (M.length ? '' : ' complet');
  z.innerHTML = M.length ? `<h3>Il reste à compléter :</h3><ul>${M.map(m => `<li>${m}</li>`).join('')}</ul>` : '<h3>✅ Cette étape est complète : bravo !</h3>';
  // contour vert des questions réussies
  aplatir(e.champs()).forEach(f => { if (!f.k || !f.req) return; const q = app.querySelector(`.q[data-q="${f.k}"]`); if (q) q.classList.toggle('ok', !f.req()); });
  dessinerEtapes();
}
let lyceesCharges = false;
function listeLycees() { // les lycées de la page « Les lycées autour de nous », proposés en saisie automatique
  const remplir = () => { let d = $('#liste-lycees'); if (!d) { d = document.createElement('datalist'); d.id = 'liste-lycees'; document.body.appendChild(d); }
    d.innerHTML = (window.LYCEES || []).map(l => `<option value="${esc(l.nom)}">${esc(l.ville)}</option>`).join(''); };
  if (window.LYCEES) return remplir();
  if (lyceesCharges) return; lyceesCharges = true;
  const s = document.createElement('script'); s.src = 'lycees-autour-donnees.js'; s.onload = remplir; document.head.appendChild(s);
}

/* ══════════════ Les diapos ══════════════ */
const ph = t => `<span class="dp-vide">${t}</span>`;
const ou = (v, t) => vide(v) ? ph(t) : nlEsc(net(v));
const puces = (L, t, cls) => L.length ? L.map(x => `<span class="dp-puce ${cls || ''}">${esc(x)}</span>`).join('') : ph(t);
const ul = (L, t) => L.length ? `<ul>${L.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : `<p>${ph(t)}</p>`;
const P1 = '1 · Moi et mon collège', P2 = '2 · Après la 3e', P3 = '3 · Un métier', PD = 'Mes documents';
function friseEtudes() {
  const n = niveau(), m = metier() || 'Le métier', C = [['3e', 'brevet']];
  if (!n) C.push(['…', 'études']);
  else if (n.id === 'cap') C.push(['CAP', '2 ans']);
  else if (n.id === 'bacpro') C.push(['Bac pro', '3 ans']);
  else { C.push(['Bac', '3 ans de lycée']); C.push([n.t.replace(/ \+ /, '\u00a0+\u00a0'), n.sup + ' ans' + (n.plus ? ' ou plus' : '') + ' après le bac']); }
  return `<div class="dp-chemin">${C.map(c => `<div><b>${esc(c[0])}</b><small>${esc(c[1])}</small></div><i>➜</i>`).join('')}<div class="but"><b>${esc(maj(m))}</b><small>le métier</small></div></div>`;
}
/* Style des diapos : modèle, couleurs, police, décor. ST sert aux petits aperçus de choix. */
let ST = null;
const st = k => (ST && ST[k]) || S[k];
const attrs = id => `data-theme="${st('theme')}" data-modele="${st('modele')}" data-police="${st('police')}" data-id="${id}"`;
function hasard(graine) { let h = 2166136261; for (const c of graine) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
  return () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 10000) / 10000; }; }
/* Décor de fond : de vraies formes (elles se retrouvent telles quelles dans le PowerPoint). */
function decorHTML(id) {
  const m = st('motif'); if (!m || m === 'aucun') return '';
  const r = hasard(id + '·' + m + '·' + nomComplet()), F = [], C = ['var(--t2)', 'var(--t3)'];
  const f = (x, y, w, h, c, o, ray) => F.push(`<i class="dp-deco" style="left:${Math.round(x)}px;top:${Math.round(y)}px;width:${Math.round(w)}px;height:${Math.round(h)}px;background:${c};opacity:${o};border-radius:${ray}"></i>`);
  if (m === 'bulles') { const a = 170 + r() * 90, b = 120 + r() * 80, c = 46 + r() * 30;
    f(1280 - a * .62, -a * .42, a, a, C[0], .3, '50%'); f(-b * .45, 720 - b * .6, b, b, C[1], .32, '50%'); f(1060 - r() * 160, 20 + r() * 30, c, c, C[1], .4, '50%'); f(90 + r() * 120, 664 - r() * 8, c * .7, c * .7, C[0], .45, '50%'); }
  if (m === 'confettis') { const Z = [[1050, 8, 210, 90], [330, 678, 620, 26], [4, 130, 34, 520], [1242, 130, 30, 520], [20, 6, 300, 20]];
    for (let i = 0; i < 18; i++) { const z = Z[i % Z.length], t = 12 + r() * 14, rond = r() < .5;
      f(z[0] + r() * (z[2] - t), z[1] + r() * (z[3] - t), t, rond ? t : t * .55, C[i % 2], .75, rond ? '50%' : '4px'); } }
  if (m === 'pois') { for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) f(1100 + i * 28, 16 + j * 28, 10, 10, C[0], .7, '50%');
    for (let i = 0; i < 2; i++) for (let j = 0; j < 7; j++) f(12 + i * 22, 500 + j * 28, 9, 9, C[1], .7, '50%'); }
  if (m === 'traits') { [0, 1, 2].forEach(i => f(1280 - 200 + i * 56, 36 + i * 22, 200 - i * 56 - 16, 10, C[i % 2], .8, '5px'));
    [0, 1].forEach(i => f(640 - 80 + i * 26, 683 + i * 17, 160 - i * 52, 9, C[(i + 1) % 2], .8, '5px')); }
  return F.join('');
}
const autocollantsHTML = id => (S.deco[id] || []).map((a, i) => `<span class="dp-stick" data-s="${i}" style="left:${a.x}px;top:${a.y}px;font-size:${a.s}px;transform:rotate(${a.r || 0}deg)">${esc(a.e)}</span>`).join('');
const extras = id => [decorHTML(id), autocollantsHTML(id)];
const DIAPOS = {
  titre: { titre: 'Titre', special: () => {
      const m = S.moi, lieu = [m.classe, nomCollege() ? 'Collège ' + nomCollege() : '', m.ville].map(net).filter(Boolean).join(' · ');
      const X = extras('titre');
      return `<section class="dp dp-titre" ${attrs('titre')}>${X[0]}<div class="sur">Orientation · ${anneeScolaire()}</div><h1>Mon parcours d’orientation</h1>
        <div class="sous">Mon collège · Mon lycée · Mon métier</div><div class="qui">${nomComplet() ? esc(nomComplet()) : ph('Ton prénom et ton nom')}<small>${lieu ? esc(lieu) : ph('Ta classe et ton collège')}</small></div>${X[1]}</section>`; },
    notes: () => `Bonjour. Je m’appelle ${nomComplet() || '…'}, je suis en ${net(S.moi.classe) || '…'} au collège ${nomCollege() || '…'}${vide(S.moi.ville) ? '' : ', à ' + net(S.moi.ville)}. Je vais vous présenter mon parcours d’orientation.` },
  sommaire: { titre: 'Mon plan', part: 'Sommaire',
    corps: () => `<div class="dp-corps col"><div class="dp-plan">
        <div><span class="num">1</span><h3>Moi et mon collège</h3><p>Qui je suis, ce que j’aime, mes points forts et mon défi.</p></div>
        <div><span class="num">2</span><h3>Après la 3e</h3><p>La voie et le lycée que j’envisage, et pourquoi.</p></div>
        <div><span class="num">3</span><h3>Un métier${metier() ? ' : ' + esc(metier()) : ''}</h3><p>Ce que l’on y fait, comment y arriver, mon avis.</p></div></div>
        ${cvDispo() || lettreDispo() ? `<div><span class="dp-puce clair">＋ ${cvDispo() && lettreDispo() ? 'Mon CV et ma lettre de motivation' : cvDispo() ? 'Mon CV' : 'Ma lettre de motivation'}</span></div>` : ''}</div>`,
    notes: () => `Ma présentation comporte trois parties. D’abord, je vais vous parler de moi et de mon collège. Ensuite, je vous expliquerai ce que j’aimerais faire après la 3e. Enfin, je vous présenterai un métier que j’ai découvert${metier() ? ' : ' + metier() : ''}.${cvDispo() || lettreDispo() ? ' Je terminerai en vous montrant ' + (cvDispo() && lettreDispo() ? 'mon CV et ma lettre de motivation.' : cvDispo() ? 'mon CV.' : 'ma lettre de motivation.') : ''}` },
  moi: { titre: 'Qui suis-je ?', part: P1,
    corps: () => { const m = S.moi;
      return `<div class="dp-corps"><div class="dp-carte c1 etroit"><h3>Je me présente</h3><ul><li>${nomComplet() ? '<b>' + esc(nomComplet()) + '</b>' : ph('Prénom et nom')}</li>
        <li>${vide(m.classe) ? ph('Ma classe') : 'Élève de ' + esc(net(m.classe))}</li><li>${nomCollege() ? 'Collège ' + esc(nomCollege()) : ph('Mon collège')}${vide(m.ville) ? '' : '<br>' + esc(net(m.ville))}</li></ul></div>
        <div class="dp-col"><div class="dp-carte"><h3>Mes qualités</h3><div>${puces(m.qualites, 'Tes qualités apparaîtront ici')}</div></div>
        <div class="dp-carte c3"><h3>Mes centres d’intérêt</h3><div>${puces(m.loisirs, 'Tes centres d’intérêt apparaîtront ici', 'clair')}</div></div></div></div>`; },
    notes: () => { const m = S.moi, R = [];
      if (m.qualites.length) R.push(`Pour me décrire en quelques mots, voici mes principales qualités : ${enumerer(m.qualites.map(minu))}.`);
      if (m.loisirs.length) R.push(`En dehors du collège, ${m.loisirs.length > 1 ? 'mes centres d’intérêt sont' : 'mon centre d’intérêt est'} : ${enumerer(m.loisirs.map(minu))}.`);
      return R.join(' ') || 'Je me présente : mes qualités et mes centres d’intérêt.'; } },
  college: { titre: 'Mon collège', part: P1, vide: () => !S.college.matieres.length && !S.college.aime.length && !S.college.engagements.length,
    corps: () => { const c = S.college;
      return `<div class="dp-corps"><div class="dp-carte"><h3>Mes matières préférées</h3><div>${puces(c.matieres, 'Tes matières préférées')}</div>
          ${vide(c.pourquoi) ? '' : `<p class="dp-cit">« ${esc(sansPt(c.pourquoi))} »</p>`}</div>
        <div class="dp-carte c3"><h3>Ce que j’apprécie</h3>${ul(c.aime, 'Ce que tu apprécies au collège')}</div>
        ${c.engagements.length ? `<div class="dp-carte c1"><h3>Je m’engage</h3>${ul(c.engagements, '')}</div>` : ''}</div>`; },
    notes: () => { const c = S.college, R = [];
      R.push(`Je suis au collège ${nomCollege() || '…'}${vide(S.moi.ville) ? '' : ', à ' + net(S.moi.ville)}.`);
      if (c.matieres.length) R.push(`${c.matieres.length > 1 ? 'Mes matières préférées sont' : 'Ma matière préférée est'} ${enumerer(c.matieres.map(x => /^[A-Z]{2,}/.test(x) ? x : x[0].toLowerCase() + x.slice(1)))}.`);
      if (!vide(c.pourquoi)) R.push(pt(c.pourquoi));
      if (c.aime.length) R.push(`Ce que j’apprécie dans mon collège : ${enumerer(c.aime.map(minu))}.`);
      if (c.engagements.length) R.push(`Je participe aussi à la vie du collège : ${enumerer(c.engagements.map(minu))}.`);
      return R.join(' '); } },
  fierte: { titre: 'Ma fierté et mon défi', part: P1, vide: () => vide(S.college.fierte) && vide(S.college.ameliorer),
    corps: () => `<div class="dp-corps"><div class="dp-carte"><h3>🏅 Ma fierté</h3><p>${ou(S.college.fierte, 'Ta fierté ou ton meilleur souvenir')}</p></div>
      <div class="dp-carte c3"><h3>🎯 Mon défi</h3><p>${ou(S.college.ameliorer, 'Ce que tu veux améliorer')}</p></div></div>`,
    notes: () => [vide(S.college.fierte) ? '' : pt(S.college.fierte), vide(S.college.ameliorer) ? '' : 'J’ai aussi un défi pour progresser. ' + pt(S.college.ameliorer)].filter(Boolean).join(' ') },
  lycee: { titre: 'Après la 3e', part: P2, vide: () => !S.lycee.voies.length && vide(S.lycee.pourquoi),
    corps: () => { const V = voies(), l = S.lycee;
      const but = V.length ? `<div class="but"><b>${V.map(v => esc(v.court)).join('<br>ou ')}</b><small>${V.length === 1 ? esc(V[0].frise) : 'j’hésite encore'}</small></div>` : `<div class="but"><b>?</b><small>ma voie</small></div>`;
      return `<div class="dp-corps col"><div class="dp-chemin"><div><b>${esc(net(S.moi.classe) || '4e')}</b><small>aujourd’hui</small></div><i>➜</i><div><b>3e</b><small>brevet et choix d’orientation</small></div><i>➜</i>${but}</div>
        <div class="dp-rang"><div class="dp-carte etroit"><h3>Mon projet</h3><ul>${V.length ? V.map(v => `<li>${esc(v.t)}</li>`).join('') : `<li>${ph('La voie que tu envisages')}</li>`}
          ${vide(l.precision) ? '' : `<li>${esc(net(l.precision))}</li>`}${nomLycee() ? `<li>Lycée ${esc(nomLycee())}${villeLycee() ? ' (' + esc(villeLycee()) + ')' : ''}</li>` : ''}</ul></div>
        <div class="dp-carte c3"><h3>Pourquoi ce choix ?</h3><p>${ou(l.pourquoi, 'Ton explication apparaîtra ici')}</p></div></div></div>`; },
    notes: () => { const V = voies(), l = S.lycee, R = [];
      if (V.length === 1) R.push(`Après la 3e, j’aimerais entrer en ${V[0].id === 'cap' ? 'CAP' : V[0].dire.replace(/^une /, '')}.`);
      else if (V.length > 1) R.push(`Après la 3e, j’hésite encore entre ${V.map(v => v.dire).join(' et ')}.`);
      if (!vide(l.precision)) R.push(`Plus précisément : ${sansPt(minu(l.precision))}.`);
      if (nomLycee()) R.push(`Un lycée m’intéresse : le lycée ${nomLycee()}${villeLycee() ? ', à ' + villeLycee() : ''}.`);
      if (!vide(l.pourquoi)) R.push(pt(l.pourquoi));
      return R.join(' '); } },
  metier: { titre: () => 'Le métier : ' + (metier() || '…'), part: P3, vide: () => vide(S.metier.nom),
    corps: () => { const m = S.metier, im = lireImage(), d = DECOUVERTES.find(x => x[0] === m.decouverte);
      const quoi = `<div class="dp-carte"><h3>En quoi ça consiste ?</h3>${ul(missions().map(maj), 'Ce que l’on fait dans ce métier')}</div>`;
      const decouv = `<div class="dp-carte c3 ${im ? 'fixe' : ''}"><h3>Comment je l’ai découvert</h3><p>${d ? esc(d[1]) : ph('Stage, rencontre, recherches…')}${vide(m.precision) ? '' : '<br><span class="dp-cit">' + esc(sansPt(m.precision)) + '</span>'}</p>
        ${m.lieux.length ? `<h3>Où travaille-t-on ?</h3><div>${puces(m.lieux, '', 'clair')}</div>` : ''}</div>`;
      return im ? `<div class="dp-corps"><div class="dp-col">${quoi}${decouv}</div><div class="dp-photo" style="background-image:url('${im}')">${vide(m.credit) ? '' : `<span>${esc(net(m.credit))}</span>`}</div></div>`
        : `<div class="dp-corps">${quoi}${decouv}</div>`; },
    notes: () => { const m = S.metier, d = DECOUVERTES.find(x => x[0] === m.decouverte), M = missions(), R = [];
      R.push(`Le métier que j’ai choisi de vous présenter est celui ${de(metier() || '…')}.`);
      if (d) R.push(`Je l’ai découvert ${d[2]}.` + (vide(m.precision) ? '' : ' ' + pt(m.precision)));
      if (M.length) R.push(`Concrètement, ce métier consiste à ${enumerer(M.map(minu))}.`);
      if (m.lieux.length) R.push(`On l’exerce ${enumerer(m.lieux.map(minu))}.`);
      return R.join(' '); } },
  etudes: { titre: 'Comment y arriver ?', part: P3, vide: () => vide(S.metier.nom) || (!S.metier.niveau && vide(S.metier.diplome) && !S.metier.qualites.length),
    corps: () => { const m = S.metier, n = niveau();
      return `<div class="dp-corps col">${friseEtudes()}<div class="dp-rang"><div class="dp-carte"><h3>Les études</h3>
          <p>${vide(m.diplome) ? (n ? esc(n.t) : ph('Le diplôme à préparer')) : esc(net(m.diplome))}</p>
          ${n ? `<p><b>${n.ans}${n.plus ? ' ans ou plus' : ' ans'}</b> d’études après la 3e</p>` : ''}</div>
        <div class="dp-carte c3"><h3>Il faut être…</h3><div>${puces(m.qualites, 'Les qualités nécessaires')}</div></div></div></div>`; },
    notes: () => { const m = S.metier, n = niveau(), R = [];
      if (n) R.push(`Pour exercer ce métier, il faut un niveau ${n.id === 'cap' ? 'CAP' : n.id === 'bacpro' ? 'bac professionnel' : minu(n.t)}${vide(m.diplome) ? '' : ' : ' + sansPt(net(m.diplome))}.`);
      else if (!vide(m.diplome)) R.push(`Pour exercer ce métier, il faut préparer : ${sansPt(net(m.diplome))}.`);
      if (n) R.push(`Cela représente ${n.ans} ans d’études${n.plus ? ' ou plus' : ''} après la 3e.`);
      if (m.qualites.length) R.push(`Pour réussir dans ce métier, il faut être ${enumerer(m.qualites.map(minu))}.`);
      return R.join(' '); } },
  avis: { titre: 'Ce métier et moi', part: P3, vide: () => vide(S.metier.nom) || (vide(S.metier.plait) && vide(S.metier.difficile)),
    corps: () => { const m = S.metier, C = communes();
      return `<div class="dp-corps col"><div class="dp-rang"><div class="dp-carte"><h3>👍 Ce qui me plaît</h3><p>${ou(m.plait, 'Ce qui te plaît dans ce métier')}</p></div>
        <div class="dp-carte c1"><h3>💪 Ce qui serait difficile</h3><p>${ou(m.difficile, 'Ce qui serait difficile pour toi')}</p></div></div>
        ${C.length ? `<div class="dp-carte c3 fixe"><h3>Mes qualités qui correspondent</h3><div>${puces(C, '', 'clair')}</div></div>` : ''}</div>`; },
    notes: () => { const m = S.metier, C = communes(), R = [];
      if (!vide(m.plait)) R.push(pt(m.plait));
      if (!vide(m.difficile)) R.push('En revanche, tout ne serait pas facile. ' + pt(m.difficile));
      if (C.length) R.push(`Je pense avoir déjà ${C.length > 1 ? 'des qualités utiles' : 'une qualité utile'} pour ce métier : ${enumerer(C.map(minu))}.`);
      return R.join(' '); } },
  cv: { titre: 'Mon CV', part: PD,
    corps: () => `<div class="dp-corps serre"><div class="dp-page">${MCV.renderCV(cvPourDiapo(), CVD.modele)}</div>
      <div class="dp-col"><div class="dp-carte"><h3>Ce que montre mon CV</h3>${ul(S.docs.points, 'Choisis tes points forts')}</div>
      <div class="dp-carte c3"><h3>Le lien avec mon projet</h3><p>${ou(S.docs.lien, 'Ton explication apparaîtra ici')}</p></div></div></div>`,
    notes: () => { const R = ['Voici mon CV. (Clique sur le CV pour l’agrandir.) J’y présente ma formation, mes activités et mes qualités.'];
      if (S.docs.points.length) R.push(`Je voudrais attirer votre attention sur ${S.docs.points.length > 1 ? 'ces points' : 'ce point'} : ${enumerer(S.docs.points.map(minu))}.`);
      if (!vide(S.docs.lien)) R.push(pt(S.docs.lien));
      return R.join(' '); } },
  lettre: { titre: 'Ma lettre de motivation', part: PD,
    corps: () => { const pj = CVD.projet;
      return `<div class="dp-corps serre"><div class="dp-page">${MCV.renderLettre(lettrePourDiapo())}</div>
      <div class="dp-col"><div class="dp-carte"><h3>Ma candidature</h3><ul>${TYPES_CV[pj.type] ? `<li>Pour ${esc(TYPES_CV[pj.type])}</li>` : ''}
          ${vide(pj.poste) ? '' : `<li>${esc(net(pj.poste))}</li>`}${vide(pj.entreprise) ? '' : `<li>${esc(net(pj.entreprise))}</li>`}</ul></div>
      <div class="dp-carte c3"><h3>Le plan de ma lettre</h3><ul><li><b>Vous</b> : l’entreprise et ce qui m’attire</li><li><b>Moi</b> : mon parcours et mes qualités</li><li><b>Nous</b> : ce que nous ferions ensemble</li></ul></div></div></div>`; },
    notes: () => { const pj = CVD.projet;
      return `Voici ma lettre de motivation. (Clique sur la lettre pour l’agrandir.)${TYPES_CV[pj.type] ? ' Je l’ai écrite pour ' + TYPES_CV[pj.type] + (vide(pj.entreprise) ? '' : ' ; l’entreprise visée est ' + net(pj.entreprise)) + '.' : ''} Elle suit un plan en trois parties : d’abord « vous », où je parle de l’entreprise ; puis « moi », où je présente mon parcours ; enfin « nous », où j’explique ce que nous pourrions faire ensemble.`; } },
  conclusion: { titre: 'Ce que je retiens', part: 'Conclusion', vide: () => vide(S.conclusion.appris) && !S.conclusion.etapes.length,
    corps: () => `<div class="dp-corps"><div class="dp-carte"><h3>Ce que ce travail m’a appris</h3><p>${ou(S.conclusion.appris, 'Ce que tu as appris')}</p></div>
      <div class="dp-carte c3"><h3>Mes prochaines étapes</h3>${ul(S.conclusion.etapes, 'Tes prochaines étapes')}</div></div>`,
    notes: () => { const c = S.conclusion, R = [];
      if (!vide(c.appris)) R.push('Pour conclure : ' + pt(c.appris).replace(/^./, x => x.toLowerCase()));
      if (c.etapes.length) R.push(`${c.etapes.length > 1 ? 'Mes prochaines étapes sont' : 'Ma prochaine étape est'} : ${enumerer(c.etapes.map(minu))}.`);
      return R.join(' '); } },
  fin: { titre: 'Fin', special: () => `<section class="dp dp-fin" ${attrs('fin')}>${decorHTML('fin')}<h1>Merci de votre écoute</h1><p>Avez-vous des questions ?</p><small>${esc(nomComplet())}${vide(S.moi.classe) ? '' : ' — ' + esc(net(S.moi.classe))}</small>${autocollantsHTML('fin')}</section>`,
    notes: () => 'Je vous remercie de votre écoute. Avez-vous des questions ?' }
};
const ORDRE = ['titre', 'sommaire', 'moi', 'college', 'fierte', 'lycee', 'metier', 'etudes', 'avis', 'cv', 'lettre', 'conclusion', 'fin'];
// strict : seulement les diapos qui ont du contenu (c'est la présentation réelle)
function listeDiapos(strict) {
  return ORDRE.filter(id => id === 'cv' ? cvDispo() : id === 'lettre' ? lettreDispo() : !(strict && DIAPOS[id].vide && DIAPOS[id].vide()));
}
const titreDiapo = id => { const t = DIAPOS[id].titre; return typeof t === 'function' ? t() : t; };
function diapoHTML(id, n, total) {
  const d = DIAPOS[id];
  if (d.special) return d.special();
  return `<section class="dp" ${attrs(id)}>${decorHTML(id)}<div class="dp-tete"><span class="dp-part">${esc(d.part)}</span><h2>${esc(titreDiapo(id))}</h2></div>
    ${d.corps()}<div class="dp-pied"><span>${esc(nomComplet())}${vide(S.moi.classe) ? '' : ' — ' + esc(net(S.moi.classe))}</span><span>${n ? n + ' / ' + total : ''}</span></div>${autocollantsHTML(id)}</section>`;
}
const notesAuto = id => DIAPOS[id].notes();
const notesDe = id => S.notes[id] != null ? S.notes[id] : notesAuto(id);

/* Les blocs que l'élève peut déplacer ; chacun reçoit un nom stable (data-b). */
const MOBILES = '.dp-carte,.dp-chemin,.dp-photo,.dp-page,.dp-plan>div,.dp-titre>div,.dp-titre>h1,.dp-fin>h1,.dp-fin>p,.dp-fin>small';
const cleBloc = t => String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 28);
function baliser(dp) {
  const vus = {};
  dp.querySelectorAll(MOBILES).forEach(el => {
    const h = el.classList.contains('dp-carte') && el.querySelector('h3');
    let k = (h && cleBloc(h.textContent)) || el.classList[0] || (el.parentElement.classList.contains('dp-plan') ? 'plan' : el.tagName.toLowerCase());
    vus[k] = (vus[k] || 0) + 1; if (vus[k] > 1) k += vus[k];
    el.dataset.b = k;
  });
}
/* Choisit la plus grande taille de texte qui tient sur la diapo ; ajuste aussi le CV et la lettre,
   puis remet à leur place les blocs que l'élève a déplacés. */
function ajusterDiapo(dp) {
  dp.querySelectorAll('.cvp,.lmp').forEach(p => MCV.ajuster(p));
  dp.querySelectorAll('[data-b]').forEach(el => { el.style.transform = ''; });
  const c = dp.querySelector('.dp-corps');
  if (c) {
    c.classList.remove('libre');
    // on part d'un texte bien lisible de loin, et on réduit tant que ça dépasse
    let k = 1.4; c.style.setProperty('--k', k);
    const B = [...c.querySelectorAll('.dp-carte,.dp-plan>div,.dp-chemin>div')];
    const depasse = () => c.scrollHeight > c.clientHeight + 1 || c.scrollWidth > c.clientWidth + 1 || B.some(x => x.scrollHeight > x.clientHeight + 1 || x.scrollWidth > x.clientWidth + 1);
    while (k > .56 && depasse()) { k = Math.round((k - .04) * 100) / 100; c.style.setProperty('--k', k); }
    // le titre de la diapo : on le réduit s'il est coupé
    const t = dp.querySelector('.dp-tete'), h = t && t.querySelector('h2');
    if (h) { h.style.fontSize = ''; let px = parseFloat(getComputedStyle(h).fontSize);
      while (px > 22 && (h.scrollWidth > h.clientWidth + 1 || h.offsetTop < 4 || h.offsetTop + h.offsetHeight > t.clientHeight - 4)) { px -= 2; h.style.fontSize = px + 'px'; } }
  } else { // diapo de titre ou de fin
    const h = dp.querySelector('h1');
    if (h) { h.style.fontSize = ''; let px = parseFloat(getComputedStyle(h).fontSize);
      const E = [...dp.children].filter(x => !x.matches('.dp-deco,.dp-stick')), haut = () => E[0].offsetTop < 28 || E[E.length - 1].offsetTop + E[E.length - 1].offsetHeight > 692;
      while (px > 44 && (haut() || h.scrollWidth > h.clientWidth + 1)) { px -= 4; h.style.fontSize = px + 'px'; } }
  }
  baliser(dp);
  const P = S.pos[dp.dataset.id] || {}; let bouge = false;
  dp.querySelectorAll('[data-b]').forEach(el => { const p = P[el.dataset.b]; if (p && (p.x || p.y)) { el.style.transform = `translate(${p.x}px,${p.y}px)`; bouge = true; } });
  if (c && bouge) c.classList.add('libre');
}
function poser(cont, ids, largeur, avecDire) {
  const L = listeDiapos(false), k = largeur / 1280;
  cont.innerHTML = ids.map(id => `<div class="vignette"><div class="cadre" style="width:${largeur}px;height:${Math.round(720 * k)}px">${diapoHTML(id, L.indexOf(id) + 1, L.length)}</div>
    ${avecDire ? `<div class="dire" style="width:${largeur}px"><b>🗣️ Ce que tu pourras dire</b>${esc(notesDe(id)) || '<i>Réponds aux questions : une proposition apparaîtra ici.</i>'}</div>` : ''}</div>`).join('');
  cont.querySelectorAll('.dp').forEach(d => { d.style.transform = `scale(${k})`; ajusterDiapo(d); });
}
let tApercu = null;
function majApercu(vite) {
  clearTimeout(tApercu);
  tApercu = setTimeout(() => {
    const z = $('#apercu'), e = etapeCourante(); if (!z || !e.diapos) return;
    const ids = e.diapos.filter(id => id === 'cv' ? cvDispo() : id === 'lettre' ? lettreDispo() : true);
    const larg = Math.max(260, Math.min(520, z.clientWidth || 520));
    if (!ids.length) { z.innerHTML = '<div class="info">Tes diapos « Mon CV » et « Ma lettre » apparaîtront ici quand ton CV sera retrouvé.</div>'; return; }
    poser(z, ids, larg, true);
  }, vite ? 0 : 220);
}
let tRedim = null;
window.addEventListener('resize', () => { clearTimeout(tRedim); tRedim = setTimeout(() => { if (!S) return; if (S.etape === 'final') dessinerListe(); else majApercu(true); }, 150); });
if (document.fonts) document.fonts.addEventListener('loadingdone', () => document.querySelectorAll('#app .dp').forEach(ajusterDiapo));

/* ══════════════ Barre des étapes, fenêtres ══════════════ */
function dessinerEtapes() {
  const nav = $('#etapes');
  if (!S || Store.mode === 'lecture') { nav.innerHTML = ''; return; }
  nav.innerHTML = ETAPES.map((e, i) => {
    const fait = e.champs ? !manques(e).length : false, actif = e.id === S.etape;
    return `<button class="et ${fait ? 'fait' : ''} ${actif ? 'actif' : ''}" data-aller="${e.id}" ${actif ? 'aria-current="step"' : ''}><span class="n">${fait ? '✓' : e.id === 'final' ? '▶' : i + 1}</span><span class="t">${e.t}</span></button>`;
  }).join('');
  const a = nav.querySelector('.actif'); if (a && nav.scrollWidth > nav.clientWidth) nav.scrollLeft = a.offsetLeft - 60;
}
$('#etapes').addEventListener('click', e => { const b = e.target.closest('[data-aller]'); if (b) aller(b.dataset.aller); });
function aller(id) { S.etape = id; sauver(); afficher(); window.scrollTo(0, 0); }
function toast(t) { const d = document.createElement('div'); d.className = 'toast'; d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 3200); }
function modale(html) {
  const v = document.createElement('div'); v.className = 'voile';
  v.innerHTML = `<div class="boite" role="dialog" aria-modal="true">${html}</div>`;
  v.addEventListener('click', e => { if (e.target === v || e.target.closest('[data-fermer]')) v.remove(); });
  document.body.appendChild(v); return v;
}
function afficher() {
  if (S && (S.moi.prenom || S.moi.nom)) S = avecNom(S);
  dessinerEtapes();
  const q = $('#qui');
  if (S) { q.classList.remove('cache');
    q.textContent = Store.mode === 'essai' ? 'Mode essai' : Store.mode === 'lecture' ? 'Lecture seule' : S.moi.prenom ? `${S.moi.prenom} ${S.moi.nom ? S.moi.nom[0] + '.' : ''}` : Store.code;
    q.title = Store.mode === 'classe' ? 'Code : ' + Store.code : ''; }
  if (!S) return vueAccueil();
  if (S.etape === 'final' || Store.mode === 'lecture') return vueFinale();
  vueEtape();
}

/* ══════════════ Accueil ══════════════ */
function vueAccueil() {
  dessinerEtapes();
  app.innerHTML = `<section class="scene">
    <div class="titre-jeu"><h1>Mission <span>Oral</span></h1>
      <p>Réponds à des questions simples sur ton collège, ton futur lycée et un métier : ton diaporama se construit tout seul. Il ne te restera plus qu’à le présenter&nbsp;!</p></div>
    <div class="accueil">
      <div class="panneau"><h2>🔑 J’ai mon code</h2>
        <p>Le même code que pour Mission CV. Ton CV et ta lettre de motivation seront repris automatiquement dans ta présentation.</p>
        <input class="champ-code" id="code" placeholder="RENARD-1234-AB" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="24" aria-label="Ton code personnel">
        <button class="btn or" id="go-code" style="width:100%">Préparer mon oral</button>
        <div class="msg" id="msg-code"></div></div>
      <div class="panneau"><h2>🧪 Mode essai</h2>
        <p>Pour découvrir l’activité sans code. Ton travail reste uniquement sur cet ordinateur.</p>
        <button class="btn fantome" id="go-essai" style="width:100%;color:#fff">Essayer sans code</button></div>
    </div>
    <div class="quete">
      <div><b>🏫</b>Parle de toi et de ton collège</div>
      <div><b>🧭</b>Explique ton projet pour le lycée</div>
      <div><b>💼</b>Présente un métier que tu as découvert</div>
      <div><b>🎤</b>Lance ton diaporama et entraîne-toi</div>
    </div>
    <p style="text-align:center;margin-top:26px"><a href="espace-prof.html" style="color:rgba(255,255,255,.45);font-size:.85rem;text-decoration:none">👩‍🏫 Espace professeur</a></p></section>`;
  $('#go-essai').onclick = () => demarrer('essai', 'ESSAI', null);
  const go = async () => {
    const c = MCVFB.normaliserCode($('#code').value), m = $('#msg-code'), b = $('#go-code');
    if (!c) { m.textContent = 'Tape ton code.'; m.className = 'msg ko'; return; }
    b.disabled = true; m.className = 'msg'; m.textContent = 'Connexion…';
    try {
      const doc = await MCVFB.eleveOuvrir(c);
      if (!doc) { m.textContent = 'Code inconnu. Vérifie-le (lettres, chiffres et tirets) ou demande-le à ton professeur.'; m.className = 'msg ko'; b.disabled = false; return; }
      demarrer('classe', doc.code, doc);
    } catch (e) {
      console.error(e);
      m.textContent = 'Connexion impossible pour le moment. Vérifie la connexion Internet et réessaie.'; m.className = 'msg ko'; b.disabled = false;
    }
  };
  $('#go-code').onclick = go;
  $('#code').addEventListener('keydown', e => { if (e.key === 'Enter') go(); });
}
function demarrer(mode, code, doc) {
  Store.mode = mode; Store.code = code; Store.doc = doc; Store.refus = false;
  const local = mode === 'lecture' ? null : lireJSON(CLE + code), distant = doc && doc.oral || null;
  const candidats = [local, distant].filter(x => x && x.v === 1).sort((a, b) => (b.majLocal || 0) - (a.majLocal || 0));
  const neuf = !candidats.length;
  S = fusion(etatNeuf(), candidats[0]);
  const ici = local && local.moi || {}, d0 = doc || {}, cv0 = mode === 'lecture' ? {} : ((lireJSON(CLE_CV + code) || {}).p2 || {}).cv || {};
  ['prenom', 'nom', 'classe'].forEach(k => { S.moi[k] = sansMarque(S.moi[k]) || sansMarque(ici[k]) || (k === 'classe' ? d0.nomClasse || '' : sansMarque(cv0[k]) || d0[k] || ''); });
  if (!ETAPES.some(e => e.id === S.etape)) S.etape = 'moi';
  if (neuf && mode !== 'lecture') { // chaque élève part d'un style différent (il le changera à la fin s'il veut)
    const tirer = L => L[Math.floor(Math.random() * L.length)][0];
    S.modele = tirer(MODELES); S.theme = tirer(THEMES); S.motif = tirer(MOTIFS.slice(1));
  }
  if (!MODELES.some(m => m[0] === S.modele)) S.modele = 'classique';
  if (!THEMES.some(m => m[0] === S.theme)) S.theme = 'nuit';
  if (!POLICES.some(m => m[0] === S.police)) S.police = 'ronde';
  if (!MOTIFS.some(m => m[0] === S.motif)) S.motif = 'aucun';
  chargerCV();
  if (mode !== 'lecture') { preremplir(); if (neuf && CVD) toast('📄 J’ai retrouvé ton CV : il complétera ta présentation.'); }
  afficher();
}

/* ══════════════ Une étape : questions à gauche, diapos à droite ══════════════ */
function vueEtape() {
  const e = etapeCourante(), i = ETAPES.indexOf(e);
  if (e.id === 'docs') chargerCV();
  app.innerHTML = `<div class="atelier"><div class="col-form">
      <div class="entete-etape"><span class="num">Étape ${i + 1} sur ${ETAPES.length}</span><h1>${e.titre}</h1><p>${e.intro}</p></div>
      <div id="form"></div><div id="bilan"></div>
      <div class="nav-etape">${i > 0 ? `<button class="btn fantome" data-aller="${ETAPES[i - 1].id}">← ${ETAPES[i - 1].t}</button>` : '<span></span>'}
        <button class="btn or" data-aller="${ETAPES[i + 1].id}">${ETAPES[i + 1].id === 'final' ? 'Voir ma présentation ▶' : ETAPES[i + 1].t + ' →'}</button></div></div>
    <aside class="col-apercu"><h3>👀 Tes diapos se construisent toutes seules</h3><div id="apercu"></div></aside></div>`;
  dessinerForm(); majBilan(); majApercu(true);
}
function apresChangement(redessiner, focus) {
  sauver();
  if (redessiner) { dessinerForm(); if (focus) { const el = app.querySelector(focus); if (el && !el.disabled) el.focus(); } }
  majBilan(); majApercu(redessiner);
}
app.addEventListener('input', e => {
  const t = e.target;
  if (t.dataset.note) { // notes de l'écran final
    const id = t.dataset.note;
    if (t.value === notesAuto(id)) delete S.notes[id]; else S.notes[id] = t.value;
    hauteurNote(t); sauver(); majDuree(); return;
  }
  if (!t.dataset.k) return;
  if (t.dataset.i != null) lire(t.dataset.k)[+t.dataset.i] = t.value; else ecrire(t.dataset.k, t.value);
  const c = app.querySelector(`[data-compte="${t.dataset.k}"]`); if (c) majCompte(c);
  if (t.tagName === 'TEXTAREA') hauteurNote(t, 70);
  apresChangement(false);
});
app.addEventListener('change', async e => {
  const t = e.target;
  if (t.dataset.case) { ecrire(t.dataset.case, t.checked); apresChangement(true); }
  if (t.id === 'image-in' && t.files && t.files[0]) {
    try { const d = await reduireImage(t.files[0]); if (!ecrireImage(d)) toast('Image trop lourde pour être gardée : choisis-en une autre.'); }
    catch (er) { toast('Je n’arrive pas à lire cette image.'); }
    apresChangement(true);
  }
});
function ajouterTag(q, valeur) {
  const k = q.dataset.q, f = aplatir(etapeCourante().champs()).find(x => x.k === k), L = lire(k), v = net(valeur);
  if (!f || !v || L.length >= f.max || L.some(y => normalise(y) === normalise(v))) return false;
  L.push(maj(v)); return true;
}
app.addEventListener('keydown', e => {
  if (e.key !== 'Enter' || !e.target.dataset.ajout) return;
  e.preventDefault();
  const q = e.target.closest('.q');
  if (ajouterTag(q, e.target.value)) apresChangement(true, `[data-ajout="${q.dataset.q}"]`);
});
app.addEventListener('click', async e => {
  const b = e.target.closest('button,a'); if (!b) return;
  if (b.dataset.aller) return aller(b.dataset.aller);
  const act = b.dataset.act;
  if (act === 'onisep') { e.preventDefault(); window.open('https://www.onisep.fr/recherche?context=metier&text=' + encodeURIComponent(metier()), '_blank', 'noopener'); return; }
  if (act === 'recharger-cv') { e.preventDefault(); return rechargerCV(); }
  if (act === 'image-retirer') { ecrireImage(''); S.metier.credit = ''; return apresChangement(true); }
  if (act) return actionsFinales(act, b);
  const q = b.closest('.q'); if (!q || !q.dataset.q) return;
  const k = q.dataset.q;
  if (b.dataset.debut != null) { // début de phrase proposé : on l'écrit si la zone est vide
    const z = q.querySelector('textarea');
    if (vide(z.value)) { z.value = b.dataset.debut; ecrire(k, z.value); }
    z.focus(); z.setSelectionRange(z.value.length, z.value.length); apresChangement(false); majCompte(q.querySelector('[data-compte]')); return;
  }
  if (b.dataset.choix) { ecrire(k, lire(k) === b.dataset.choix && k !== 'moi.accord' ? '' : b.dataset.choix); return apresChangement(true); }
  if (b.dataset.voie) { const L = lire(k), i = L.indexOf(b.dataset.voie);
    if (i >= 0) L.splice(i, 1); else { if (L.length >= 2) L.shift(); L.push(b.dataset.voie); }
    return apresChangement(true); }
  if (b.dataset.moins != null) { lire(k).splice(+b.dataset.moins, 1); return apresChangement(true); }
  if (b.dataset.plus != null) { if (ajouterTag(q, b.dataset.plus)) apresChangement(true); return; }
  if (b.dataset.ajoutOk != null) { const i = q.querySelector('[data-ajout]'); if (ajouterTag(q, i.value)) apresChangement(true, `[data-ajout="${k}"]`); else i.focus(); }
});
async function rechargerCV() {
  if (Store.mode === 'classe') { try { const d = await MCVFB.eleveOuvrir(Store.code); if (d) Store.doc = d; } catch (e) {} }
  chargerCV();
  toast(CVD ? '📄 CV retrouvé !' : 'Je ne trouve pas encore ton CV.');
  if (S.etape === 'final') vueFinale(); else { dessinerForm(); majBilan(); majApercu(true); }
}

/* ══════════════ Écran final : ma présentation ══════════════ */
const MOTS_MIN = 130; // débit moyen à l'oral, en mots par minute
const motsTotal = () => listeDiapos(true).reduce((a, id) => a + mots(notesDe(id).replace(/\([^)]*\)/g, '')), 0);
function vueFinale() {
  const lect = Store.mode === 'lecture';
  chargerCV();
  const E = ETAPES.filter(e => e.champs);
  app.innerHTML = `<div class="final">
    <div class="lancement"><h1>${lect ? 'Présentation de <span>' + esc(nomComplet() || 'l’élève') + '</span>' : 'Ta présentation est <span>prête</span>'}</h1>
      <p>${lect ? 'Vue du professeur : lecture seule. Le CV affiché est la version envoyée en ligne (coordonnées masquées, sans photo).' : 'Lance-la en plein écran pour la présenter, ou entraîne-toi d’abord avec le chronomètre et tes notes.'}</p>
      <div class="actions"><button class="btn or gros" data-act="lancer">▶ Lancer ma présentation</button>${lect ? '' : '<button class="btn turq gros" data-act="entrainer">⏱️ M’entraîner</button>'}</div>
      <div class="sec"><button class="btn fantome petit" style="color:#fff" data-act="pptx">📊 Enregistrer en PowerPoint</button>
        ${lect ? '' : '<button class="btn fantome petit" style="color:#fff" data-act="telecharger">⬇️ Télécharger (page web)</button>'}
        <button class="btn fantome petit" style="color:#fff" data-act="imp-diapos">🖨️ Imprimer les diapos</button>
        <button class="btn fantome petit" style="color:#fff" data-act="imp-notes">🖨️ Imprimer mes notes</button></div></div>
    ${lect ? '' : `<div class="bloc"><h2>✅ Où en es-tu ?</h2><div class="etat-parties">${E.map(e => { const M = manques(e);
        return `<button data-aller="${e.id}" class="${M.length ? '' : 'ok'}"><b>${M.length ? '✏️' : '✅'} ${e.t}</b><small>${M.length ? M.length + ' chose' + (M.length > 1 ? 's' : '') + ' à compléter' : 'Complet'}</small></button>`; }).join('')}</div>
      ${Store.mode === 'classe' && Store.refus ? '<div class="info or" style="margin:12px 0 0">💾 Ton travail est enregistré sur <b>cet ordinateur</b> seulement. Pour présenter ailleurs, utilise « Enregistrer en PowerPoint » ou « Télécharger (page web) ».</div>' : ''}</div>
    <div class="bloc styles"><h2>🎨 Le style de tes diapos</h2>
      <p style="color:var(--muted);margin-bottom:12px">Compose un style <b>qui te ressemble</b> : ta présentation ne doit pas être la même que celle de ton voisin. Plus bas, le bouton « Décorer et déplacer » de chaque diapo permet d’ajouter des autocollants et de bouger les blocs.</p>
      <h3>Le modèle</h3><div class="minis">${MODELES.map(m => `<button data-act="modele" data-v="${m[0]}" class="${S.modele === m[0] ? 'sel' : ''}" aria-pressed="${S.modele === m[0]}"><div data-apercu="modele:${m[0]}"></div><b>${m[1]}</b></button>`).join('')}</div>
      <h3>Les couleurs</h3><div class="themes">${THEMES.map(t => `<button data-act="theme" data-v="${t[0]}" class="${S.theme === t[0] ? 'sel' : ''}" aria-pressed="${S.theme === t[0]}"><i style="background:linear-gradient(135deg,${t[2]} 62%,${t[3]} 62%)"></i><b>${t[1]}</b></button>`).join('')}</div>
      <h3>L’écriture des titres</h3><div class="polices">${POLICES.map(f => `<button data-act="police" data-v="${f[0]}" class="${S.police === f[0] ? 'sel' : ''}" aria-pressed="${S.police === f[0]}" style="font-family:${f[2]};font-weight:${f[3]}">Mon oral<small>${f[1]}</small></button>`).join('')}</div>
      <h3>Le décor de fond</h3><div class="minis">${MOTIFS.map(m => `<button data-act="motif" data-v="${m[0]}" class="${S.motif === m[0] ? 'sel' : ''}" aria-pressed="${S.motif === m[0]}"><div data-apercu="motif:${m[0]}"></div><b>${m[1]}</b></button>`).join('')}</div></div>
    <div class="bloc"><h2>⏱️ La durée de ton exposé</h2>
      <div class="duree"><span>Durée demandée :</span><div class="choix">${[3, 4, 5].map(n => `<button data-act="cible" data-v="${n}" class="${S.cible === n ? 'sel' : ''}">${n} min</button>`).join('')}</div>
        <div class="jauge"><i id="jauge"></i></div><b id="duree-txt"></b></div>
      <p id="duree-avis" style="margin-top:8px;color:var(--muted)"></p></div>`}
    <div class="bloc"><h2>🗣️ ${lect ? 'Les diapos et les notes' : 'Tes diapos et ce que tu dis'}</h2>
      ${lect ? '' : '<p style="color:var(--muted);margin-bottom:6px">Pour chaque diapo, je te propose un texte. <b>Modifie-le avec tes mots</b> : le jour de l’oral, tu ne liras pas, tu raconteras. Les diapos encore vides ne sont pas montrées.</p>'}
      <div id="liste"></div></div>
    ${lect ? '' : `<div class="bloc"><h2>💡 Les conseils pour réussir ton oral</h2><div class="conseils">
      <div><b>👀 Regarde ton public</b>La diapo est un aide-mémoire, pas un texte à lire.</div>
      <div><b>🔊 Parle fort et lentement</b>Fais une courte pause à chaque changement de diapo.</div>
      <div><b>🧭 Annonce ton plan</b>« D’abord… ensuite… enfin… » : on te suit plus facilement.</div>
      <div><b>🧍 Tiens-toi droit</b>Debout, face à la salle, les mains libres.</div>
      <div><b>🔁 Entraîne-toi 3 fois</b>Seul, puis devant quelqu’un : c’est ce qui change tout.</div>
      <div><b>❓ Prépare les questions</b>« Pourquoi ce métier ? », « Et si tu changes d’avis ? »…</div></div>
      ${S.essais.length ? `<h2 style="font-size:1.05rem;margin:16px 0 6px">Mes entraînements</h2><ul class="essais">${S.essais.slice(-5).map(x => `<li>${new Date(x.le).toLocaleDateString('fr-FR')} : ${fmtDuree(x.d)} — ${x.ok} critère${x.ok > 1 ? 's' : ''} réussi${x.ok > 1 ? 's' : ''} sur ${CRITERES.length}</li>`).join('')}</ul>` : ''}</div>`}
  </div>`;
  dessinerApercusStyle(); dessinerListe(); majDuree();
}
/* Petites diapos d'exemple dans les boutons de choix du modèle et du décor. */
function dessinerApercusStyle() {
  const larg = 148, k = larg / 1280;
  app.querySelectorAll('[data-apercu]').forEach(z => {
    const [quoi, v] = z.dataset.apercu.split(':');
    ST = { [quoi]: v };
    try { z.innerHTML = `<div class="cadre" style="width:${larg}px;height:${Math.round(720 * k)}px">${diapoHTML(quoi === 'modele' ? 'sommaire' : 'titre', 0, 0)}</div>`; } finally { ST = null; }
    const d = z.querySelector('.dp'); d.style.transform = `scale(${k})`; ajusterDiapo(d);
  });
}
function dessinerListe() {
  const z = $('#liste'); if (!z) return;
  const L = listeDiapos(true), lect = Store.mode === 'lecture', larg = Math.min(320, Math.max(240, z.clientWidth - 4));
  z.innerHTML = L.map((id, i) => `<div class="ligne-diapo"><div data-mini="${id}"></div><div><h4>Diapo ${i + 1} — ${esc(titreDiapo(id))}</h4>
    <textarea data-note="${id}" ${lect ? 'readonly' : ''} aria-label="Ce que je dis pour la diapo ${i + 1}">${esc(notesDe(id))}</textarea>
    ${lect ? '' : `<div class="outils"><span data-mots="${id}"></span>${S.notes[id] != null ? `<button data-act="note-auto" data-v="${id}">↺ Revenir au texte proposé</button>` : ''}</div>`}</div></div>`).join('');
  z.querySelectorAll('[data-mini]').forEach(m => {
    const id = m.dataset.mini, k = larg / 1280;
    m.innerHTML = `<div class="cadre" style="width:${larg}px;height:${Math.round(720 * k)}px">${diapoHTML(id, L.indexOf(id) + 1, L.length)}</div>
      ${lect ? '' : `<button class="btn-mep" data-act="atelier" data-v="${id}">🎨 Décorer et déplacer${(S.deco[id] || []).length || Object.keys(S.pos[id] || {}).length ? ' ✓' : ''}</button>`}`;
    const d = m.querySelector('.dp'); d.style.transform = `scale(${k})`; ajusterDiapo(d);
  });
  z.querySelectorAll('textarea').forEach(t => hauteurNote(t));
}
function hauteurNote(t, min) { t.style.height = 'auto'; t.style.height = Math.max(min || 104, t.scrollHeight + 4) + 'px'; }
const fmtDuree = s => { s = Math.round(s); return Math.floor(s / 60) + ' min ' + String(s % 60).padStart(2, '0') + ' s'; };
function majDuree() {
  const j = $('#jauge'); if (!j) return;
  const n = motsTotal(), sec = n / MOTS_MIN * 60, c = S.cible * 60;
  j.style.width = Math.min(100, 100 * sec / c) + '%';
  j.style.background = sec < c * .7 ? 'var(--or)' : sec > c * 1.15 ? 'var(--ko)' : 'var(--turq)';
  $('#duree-txt').textContent = 'environ ' + fmtDuree(sec);
  $('#duree-avis').textContent = sec < c * .7 ? 'C’est un peu court : complète tes réponses, ou ajoute un exemple à l’oral sur les diapos qui te tiennent à cœur.'
    : sec > c * 1.15 ? 'C’est un peu long : raccourcis tes notes, ou garde l’essentiel.' : 'La durée est bonne. Vérifie-la en t’entraînant avec le chronomètre.';
  app.querySelectorAll('[data-mots]').forEach(el => { const m = mots(notesDe(el.dataset.mots)); el.textContent = m + ' mot' + (m > 1 ? 's' : ''); });
}
function actionsFinales(act, b) {
  if (act === 'theme' || act === 'modele' || act === 'police' || act === 'motif') { S[act] = b.dataset.v; sauver(); return vueFinale(); }
  if (act === 'atelier') return ouvrirAtelier(b.dataset.v);
  if (act === 'cible') { S.cible = +b.dataset.v; sauver(); return vueFinale(); }
  if (act === 'note-auto') { delete S.notes[b.dataset.v]; sauver(); dessinerListe(); return majDuree(); }
  if (act === 'lancer') return lancer(false);
  if (act === 'entrainer') return lancer(true);
  if (act === 'telecharger') return telecharger();
  if (act === 'pptx') return enregistrerPptx();
  if (act === 'imp-diapos') return imprimer('diapos');
  if (act === 'imp-notes') return imprimer('notes');
}

/* ══════════════ Atelier : décorer une diapo et déplacer ses blocs ══════════════ */
function ouvrirAtelier(id) {
  let L = listeDiapos(true), dp = null, k = 1, sel = null, glisse = null; // sel : { s: n° d'autocollant } ou { b: nom du bloc }
  if (!L.includes(id)) id = L[0];
  const v = document.createElement('div'); v.className = 'mep';
  v.innerHTML = `<div class="mep-barre"><h2></h2><button data-m="prec" title="Diapo précédente">◀</button><button data-m="suiv" title="Diapo suivante">▶</button><button class="or" data-m="fermer">✓ Terminé</button></div>
    <div class="mep-zone"><div class="mep-scene"><div class="cadre"></div></div>
    <div class="mep-outils"><h3>Déplacer</h3><p>Attrape un bloc ou un autocollant et fais-le glisser.<span class="mep-aide-clavier"> Les flèches du clavier le déplacent petit à petit.</span></p>
      <h3>Élément choisi</h3><div class="mep-sel"></div>
      <h3>Ajouter un autocollant</h3><div class="mep-emojis">${AUTOCOLLANTS.map(e => `<button data-emoji="${e}" title="Ajouter ${e}">${e}</button>`).join('')}</div>
      <h3>Tout annuler</h3><button data-m="raz">↩ Remettre cette diapo comme au début</button></div></div>`;
  document.body.appendChild(v);
  const cadre = v.querySelector('.cadre'), scene = v.querySelector('.mep-scene');
  const liste = () => S.deco[id] || (S.deco[id] = []), posit = () => S.pos[id] || (S.pos[id] = {});
  const menage = () => { if (S.deco[id] && !S.deco[id].length) delete S.deco[id]; if (S.pos[id] && !Object.keys(S.pos[id]).length) delete S.pos[id]; };
  const elChoisi = () => !sel || !dp ? null : sel.s != null ? dp.querySelector(`.dp-stick[data-s="${sel.s}"]`) : dp.querySelector(`[data-b="${sel.b}"]`);
  function outils() {
    const z = v.querySelector('.mep-sel'), a = sel && sel.s != null ? liste()[sel.s] : null;
    z.innerHTML = a ? `<button data-m="plus" title="Agrandir">＋ Grand</button><button data-m="moins" title="Réduire">－ Petit</button><button data-m="gauche" title="Pencher à gauche">↺</button><button data-m="droite" title="Pencher à droite">↻</button><button data-m="suppr">🗑️ Enlever</button>`
      : sel ? `<button data-m="replacer">↩ Remettre ce bloc à sa place</button>` : '<p>Clique sur un bloc ou un autocollant de la diapo.</p>';
    v.querySelectorAll('[data-emoji]').forEach(b => { b.disabled = liste().length >= MAX_AUTOCOLLANTS; });
    menage();
  }
  function dessiner() {
    L = listeDiapos(true);
    const i = L.indexOf(id);
    v.querySelector('h2').textContent = `🎨 Diapo ${i + 1} sur ${L.length} — ${titreDiapo(id)}`;
    v.querySelector('[data-m=prec]').disabled = i <= 0; v.querySelector('[data-m=suiv]').disabled = i >= L.length - 1;
    k = Math.max(.2, Math.min((scene.clientWidth - 8) / 1280, (scene.clientHeight - 8) / 720, 1));
    cadre.style.width = Math.round(1280 * k) + 'px'; cadre.style.height = Math.round(720 * k) + 'px';
    cadre.innerHTML = diapoHTML(id, i + 1, L.length);
    dp = cadre.firstElementChild; dp.style.transform = `scale(${k})`; dp.classList.add('edition'); ajusterDiapo(dp);
    const e = elChoisi(); if (e) e.classList.add('choisi'); else sel = null;
    outils();
  }
  function choisir(x) { sel = x; dp.querySelectorAll('.choisi').forEach(e => e.classList.remove('choisi')); const e = elChoisi(); if (e) e.classList.add('choisi'); outils(); }
  // boîte d'un élément, en pixels de la diapo
  const boite = el => { const r = el.getBoundingClientRect(), o = dp.getBoundingClientRect(); return { g: (r.left - o.left) / k, h: (r.top - o.top) / k, d: (r.right - o.left) / k, b: (r.bottom - o.top) / k }; };
  const borne = (x, a, b) => Math.max(Math.min(a, b), Math.min(Math.max(a, b), x));
  function deplacer(el, dx, dy, depart, B) { // dx, dy : déplacement voulu depuis « depart », sans sortir de la diapo
    dx = borne(Math.round(dx / 5) * 5, -B.g, 1280 - B.d); dy = borne(Math.round(dy / 5) * 5, -B.h, 720 - B.b);
    if (el.classList.contains('dp-stick')) { const a = liste()[+el.dataset.s]; a.x = Math.round(depart.x + dx); a.y = Math.round(depart.y + dy); el.style.left = a.x + 'px'; el.style.top = a.y + 'px'; }
    else { const P = posit(), x = Math.round(depart.x + dx), y = Math.round(depart.y + dy);
      if (x || y) { P[el.dataset.b] = { x, y }; el.style.transform = `translate(${x}px,${y}px)`; } else { delete P[el.dataset.b]; el.style.transform = ''; }
      const c = dp.querySelector('.dp-corps'); if (c) c.classList.toggle('libre', Object.keys(P).length > 0); }
  }
  const departDe = el => el.classList.contains('dp-stick') ? { x: liste()[+el.dataset.s].x, y: liste()[+el.dataset.s].y } : Object.assign({ x: 0, y: 0 }, posit()[el.dataset.b]);
  cadre.addEventListener('pointerdown', e => {
    const el = e.target.closest('.dp-stick') || e.target.closest('[data-b]');
    if (!el) return choisir(null);
    e.preventDefault();
    choisir(el.classList.contains('dp-stick') ? { s: +el.dataset.s } : { b: el.dataset.b });
    glisse = { el, x: e.clientX, y: e.clientY, depart: departDe(el), B: boite(el), id: e.pointerId };
    try { cadre.setPointerCapture(e.pointerId); } catch (er) {}
  });
  cadre.addEventListener('pointermove', e => { if (glisse && e.pointerId === glisse.id) deplacer(glisse.el, (e.clientX - glisse.x) / k, (e.clientY - glisse.y) / k, glisse.depart, glisse.B); });
  const lacher = e => { if (!glisse || e.pointerId !== glisse.id) return; glisse = null; menage(); sauver(); };
  cadre.addEventListener('pointerup', lacher); cadre.addEventListener('pointercancel', lacher);
  function fermer() { document.removeEventListener('keydown', touche, true); window.removeEventListener('resize', dessiner); v.remove(); menage(); sauverMaintenant(); if (S.etape === 'final') dessinerListe(); }
  function touche(e) {
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); return fermer(); }
    const el = elChoisi(); if (!el) return;
    const F = { ArrowLeft: [-10, 0], ArrowRight: [10, 0], ArrowUp: [0, -10], ArrowDown: [0, 10] }[e.key];
    if (F) { e.preventDefault(); deplacer(el, F[0], F[1], departDe(el), boite(el)); sauver(); }
    else if ((e.key === 'Delete' || e.key === 'Backspace') && sel.s != null) { e.preventDefault(); action('suppr'); }
  }
  function action(m) {
    const a = sel && sel.s != null ? liste()[sel.s] : null;
    if (m === 'fermer') return fermer();
    if (m === 'prec' || m === 'suiv') { const i = L.indexOf(id) + (m === 'prec' ? -1 : 1); if (L[i]) { id = L[i]; sel = null; dessiner(); } return; }
    if (m === 'raz') { if (!confirm('Enlever les autocollants de cette diapo et remettre tous ses blocs à leur place ?')) return; delete S.deco[id]; delete S.pos[id]; sel = null; }
    else if (m === 'replacer' && sel) delete posit()[sel.b];
    else if (!a) return;
    else if (m === 'plus') a.s = Math.min(260, Math.round(a.s * 1.25));
    else if (m === 'moins') a.s = Math.max(28, Math.round(a.s / 1.25));
    else if (m === 'gauche') a.r = ((a.r || 0) - 15) % 360;
    else if (m === 'droite') a.r = ((a.r || 0) + 15) % 360;
    else if (m === 'suppr') { liste().splice(sel.s, 1); sel = null; }
    sauver(); dessiner();
  }
  v.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.emoji) { const n = liste().length; if (n >= MAX_AUTOCOLLANTS) return;
      liste().push({ e: b.dataset.emoji, x: 980 - (n % 4) * 90, y: 150 + (n % 3) * 110, s: 90, r: 0 }); sel = { s: n }; sauver(); return dessiner(); }
    if (b.dataset.m) action(b.dataset.m);
  });
  document.addEventListener('keydown', touche, true);
  window.addEventListener('resize', dessiner);
  dessiner();
}

/* ══════════════ Préparation des diapos définitives ══════════════ */
async function preparer() {
  chargerCV();
  const L = listeDiapos(true), z = $('#mesure');
  z.innerHTML = L.map((id, i) => diapoHTML(id, i + 1, L.length)).join('');
  await Promise.all([...z.querySelectorAll('img')].map(i => i.complete ? 0 : new Promise(ok => { i.onload = i.onerror = ok; })));
  if (document.fonts && document.fonts.ready) await Promise.race([document.fonts.ready, new Promise(ok => setTimeout(ok, 2500))]);
  const D = [...z.querySelectorAll(':scope > .dp')];
  D.forEach(ajusterDiapo);
  const R = { ids: L, html: D.map(d => d.outerHTML), notes: L.map(notesDe) };
  z.innerHTML = '';
  return R;
}
function htmlLecteur(html, autonome, titre) {
  return `<div class="lect" tabindex="-1"><div class="lect-scene">${html.join('')}</div><div class="lect-prog"><i></i></div><div class="lect-notes"></div>
    <div class="lect-chrono">0:00</div>
    <div class="lect-cmd"><span class="lect-n"></span><button type="button" data-l="prec" title="Diapo précédente (←)">◀</button><button type="button" data-l="suiv" title="Diapo suivante (→)">▶</button>
      <button type="button" data-l="notes" title="Afficher mes notes (N)">📝</button><button type="button" data-l="chrono" title="Chronomètre (C)">⏱️</button>
      <button type="button" data-l="plein" title="Plein écran (F)">⛶</button>${autonome ? '' : '<button type="button" data-l="fermer" title="Fermer (Échap)">✕</button>'}</div>
    <div class="lect-depart" ${autonome ? '' : 'hidden'}><h1>${esc(titre || 'Ma présentation')}</h1>
      <p>Avance avec <kbd>→</kbd> ou un clic, reviens avec <kbd>←</kbd>. <kbd>N</kbd> : mes notes · <kbd>C</kbd> : chronomètre · <kbd>F</kbd> : plein écran.</p>
      <button type="button" data-l="demarrer">▶ Commencer</button></div>
    <div class="lect-fin" hidden><h1>Bravo !</h1><p class="lect-bilan"></p><button type="button" data-l="terminer">Terminer</button><button type="button" class="sec" data-l="revoir">Recommencer</button></div></div>`;
}

/* Le lecteur. Cette fonction ne dépend de rien d'autre : elle est recopiée telle quelle
   dans le fichier que l'élève télécharge. */
function lecteur(R, o) {
  o = o || {};
  var q = function (s) { return R.querySelector(s); };
  var sc = q('.lect-scene'), D = [].slice.call(R.querySelectorAll('.lect-scene > .dp'));
  var i = 0, t0 = 0, horloge = null, tActif = null, ferme = false, x0 = null;
  function taille() {
    var k = Math.min(sc.clientWidth / 1280, sc.clientHeight / 720);
    D.forEach(function (d) { d.style.transform = 'translate(-50%,-50%) scale(' + k + ')'; });
  }
  function montrer(n) {
    i = Math.max(0, Math.min(D.length - 1, n));
    D.forEach(function (d, j) { d.classList.toggle('vu', j === i); });
    q('.lect-n').textContent = (i + 1) + ' / ' + D.length;
    q('.lect-prog i').style.width = (100 * (i + 1) / D.length) + '%';
    var zn = q('.lect-notes'); zn.textContent = ''; var b = document.createElement('b'); b.textContent = 'Ce que je dis'; zn.appendChild(b);
    zn.appendChild(document.createTextNode((o.notes && o.notes[i]) || '')); zn.scrollTop = 0;
    fermerZoom();
  }
  function ecoule() { return t0 ? (Date.now() - t0) / 1000 : 0; }
  function fmt(s) { s = Math.floor(s); return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); }
  function tic() { var c = q('.lect-chrono'), s = ecoule(); c.textContent = fmt(s) + (o.cible ? ' / ' + o.cible + ':00' : ''); c.classList.toggle('depasse', !!o.cible && s > o.cible * 60); }
  function demarrer() { q('.lect-depart').hidden = true; q('.lect-fin').hidden = true; t0 = Date.now(); clearInterval(horloge); horloge = setInterval(tic, 500); tic(); montrer(0); taille(); R.focus(); }
  function finir() {
    var s = ecoule(); clearInterval(horloge);
    var m = Math.floor(s / 60), r = Math.round(s % 60), t = 'Tu as parlé pendant ' + m + ' min ' + ('0' + r).slice(-2) + ' s.';
    if (o.cible) t += s < o.cible * 60 * 0.7 ? ' C’est un peu court pour ' + o.cible + ' minutes : développe tes exemples.' : s > o.cible * 60 * 1.15 ? ' C’est un peu long pour ' + o.cible + ' minutes : va à l’essentiel.' : ' C’est la bonne durée pour ' + o.cible + ' minutes !';
    q('.lect-bilan').textContent = t; q('.lect-fin').hidden = false; R._duree = s;
  }
  function suivant() { if (!q('.lect-fin').hidden || !q('.lect-depart').hidden) return; if (i >= D.length - 1) { if (o.entrainement) finir(); return; } montrer(i + 1); }
  function precedent() { if (!q('.lect-fin').hidden) return; montrer(i - 1); }
  function basculer(c) { R.classList.toggle(c); taille(); }
  function plein() { var d = document; if (d.fullscreenElement) d.exitFullscreen(); else if (R.requestFullscreen) R.requestFullscreen().catch(function () {}); }
  function fermerZoom() { var z = q('.lect-zoom'); if (z) z.remove(); }
  function zoom(page) {
    var src = page.firstElementChild; if (!src) return;
    var k = Math.min((R.clientHeight - 24) / 1123, (R.clientWidth - 24) / 794);
    var z = document.createElement('div'); z.className = 'lect-zoom';
    var bo = document.createElement('div'); bo.style.width = (794 * k) + 'px'; bo.style.height = (1123 * k) + 'px';
    var c = src.cloneNode(true); c.style.transform = 'scale(' + k + ')'; bo.appendChild(c); z.appendChild(bo);
    z.addEventListener('click', function (e) { e.stopPropagation(); fermerZoom(); });
    R.appendChild(z);
  }
  function fermer() {
    if (ferme) return; ferme = true; clearInterval(horloge);
    document.removeEventListener('keydown', touche); window.removeEventListener('resize', taille); document.removeEventListener('fullscreenchange', taille);
    if (document.fullscreenElement) document.exitFullscreen();
    R.remove(); if (o.surFermer) o.surFermer();
  }
  function touche(e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    var k = e.key;
    if (q('.lect-zoom')) { fermerZoom(); e.preventDefault(); return; }
    if (!q('.lect-depart').hidden) { if (k === 'Enter' || k === ' ' || k === 'ArrowRight') { e.preventDefault(); demarrer(); } return; }
    if (k === 'ArrowRight' || k === 'ArrowDown' || k === 'PageDown' || k === ' ' || k === 'Enter') { e.preventDefault(); suivant(); }
    else if (k === 'ArrowLeft' || k === 'ArrowUp' || k === 'PageUp' || k === 'Backspace') { e.preventDefault(); precedent(); }
    else if (k === 'Home') montrer(0);
    else if (k === 'End') montrer(D.length - 1);
    else if (k === 'n' || k === 'N') basculer('avec-notes');
    else if (k === 'c' || k === 'C') basculer('avec-chrono');
    else if (k === 'f' || k === 'F') plein();
    else if (k === 'Escape' && !o.autonome) fermer();
  }
  sc.addEventListener('click', function (e) {
    var p = e.target.closest ? e.target.closest('.dp-page') : null;
    if (p) { zoom(p); return; }
    suivant();
  });
  sc.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
  sc.addEventListener('touchend', function (e) { if (x0 == null) return; var dx = e.changedTouches[0].clientX - x0; x0 = null; if (dx > 60) { if (e.cancelable) e.preventDefault(); precedent(); } else if (dx < -60) { if (e.cancelable) e.preventDefault(); suivant(); } });
  R.addEventListener('mousemove', function () { R.classList.add('actif'); clearTimeout(tActif); tActif = setTimeout(function () { R.classList.remove('actif'); }, 2600); });
  R.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('[data-l]') : null; if (!b) return;
    var a = b.getAttribute('data-l');
    if (a === 'prec') precedent(); else if (a === 'suiv') suivant(); else if (a === 'notes') basculer('avec-notes'); else if (a === 'chrono') basculer('avec-chrono');
    else if (a === 'plein') plein(); else if (a === 'fermer') fermer(); else if (a === 'demarrer' || a === 'revoir') demarrer();
    else if (a === 'terminer') { if (o.surFin) o.surFin(R._duree || 0); if (o.autonome) { q('.lect-fin').hidden = true; q('.lect-depart').hidden = false; } else fermer(); }
  });
  document.addEventListener('keydown', touche);
  window.addEventListener('resize', taille);
  document.addEventListener('fullscreenchange', taille);
  if (o.entrainement) { R.classList.add('avec-notes'); R.classList.add('avec-chrono'); }
  montrer(0); taille();
  if (!o.autonome) demarrer();
  return { fermer: fermer };
}

async function lancer(entrainement) {
  sauverMaintenant();
  const P = await preparer();
  const boite = document.createElement('div');
  boite.innerHTML = htmlLecteur(P.html, false);
  const R = boite.firstElementChild;
  document.body.appendChild(R);
  if (R.requestFullscreen) R.requestFullscreen().catch(() => {});
  lecteur(R, { notes: P.notes, entrainement, cible: entrainement ? S.cible : 0,
    surFin: d => { if (entrainement && Store.mode !== 'lecture') bilanEntrainement(d); },
    surFermer: () => { if (S.etape === 'final' || Store.mode === 'lecture') majDuree(); } });
}
function bilanEntrainement(duree) {
  const v = modale(`<h2>🎤 Comment s’est passé cet entraînement ?</h2><p>Durée : <b>${fmtDuree(duree)}</b> (objectif : ${S.cible} min). Coche ce que tu as réussi, honnêtement :</p>
    <div class="auto">${CRITERES.map((c, i) => `<label><input type="checkbox" data-crit="${i}">${c}</label>`).join('')}</div>
    <div class="actions"><button class="btn" id="ok-essai">Enregistrer cet entraînement</button></div>`);
  v.querySelector('#ok-essai').onclick = () => {
    S.essais.push({ d: Math.round(duree), le: Date.now(), ok: v.querySelectorAll('[data-crit]:checked').length });
    S.essais = S.essais.slice(-10); sauverMaintenant(); v.remove();
    toast(S.essais.length >= 3 ? '👏 ' + S.essais.length + ' entraînements : tu es de plus en plus à l’aise !' : 'Entraînement enregistré. Recommence pour progresser !');
    if (S.etape === 'final') vueFinale();
  };
}

/* ══════════════ Télécharger : un seul fichier qui s'ouvre partout ══════════════ */
async function telecharger() {
  const P = await preparer();
  const css = $('#css-diapos').textContent + ($('#mcv-css') ? $('#mcv-css').textContent : '');
  const polices = liensPolices().map(u => `<link rel="stylesheet" href="${esc(u)}">`).join('\n');
  const titre = 'Mon parcours d’orientation' + (nomComplet() ? ' — ' + nomComplet() : '');
  const json = JSON.stringify({ notes: P.notes, autonome: true }).replace(/</g, '\\u003c');
  const page = `<!DOCTYPE html>
<html lang="fr"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(titre)}</title>
${polices}
<style>html,body{margin:0;height:100%;background:#05070F}${css}</style></head>
<body>${htmlLecteur(P.html, true, titre)}
<script>(${lecteur.toString()})(document.querySelector('.lect'), ${json});<\/script>
</body></html>`;
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([page], { type: 'text/html;charset=utf-8' }));
  a.download = 'mon-oral' + (S.moi.prenom ? '-' + normalise(S.moi.prenom).replace(/ /g, '-') : '') + '.html';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  modale(`<h2>⬇️ Présentation téléchargée</h2><p>Le fichier <b>${esc(a.download)}</b> contient toute ta présentation (diapos, notes${cvDispo() ? ', CV' : ''}${lettreDispo() ? ', lettre' : ''}). Mets-le sur une clé USB ou dans ton espace numérique : il s’ouvre d’un double-clic sur n’importe quel ordinateur, dans le navigateur.</p>
    <p style="color:var(--muted)">Si tu modifies tes réponses ensuite, pense à le télécharger de nouveau.</p><div class="actions"><button class="btn" data-fermer>Compris</button></div>`);
}

/* ══════════════ Enregistrer en PowerPoint (.pptx) ══════════════
   Chaque diapo affichée est relue élément par élément (position, couleur, taille du texte)
   et recopiée en formes et zones de texte natives : le fichier reste entièrement modifiable
   dans PowerPoint, LibreOffice Impress ou Google Slides. Seuls le CV et la lettre sont des images.
   Bibliothèque : PptxGenJS (licence MIT), dossier pptxgenjs/, chargée seulement à la demande. */
function chargerScript(src) {
  return new Promise((ok, ko) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => ko(new Error(src)); document.head.appendChild(s); });
}
const coul = c => { const m = /rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?/.exec(c || ''); return !m || (m[4] !== undefined && +m[4] === 0) ? null : [m[1], m[2], m[3]].map(v => (+v).toString(16).padStart(2, '0')).join('').toUpperCase(); };
const opacite = c => { const m = /rgba\([^)]*,\s*([\d.]+)\s*\)/.exec(c || ''); return m ? +m[1] : 1; };
// feuilles de polices de la page (hébergées sur le site, ou chez Google pour une ancienne version)
const liensPolices = () => [...document.querySelectorAll('link[rel=stylesheet][href*="polices/google/"],link[rel=stylesheet][href*="fonts.googleapis.com"]')].map(l => l.href);
/* Polices du CV, intégrées à l'image (sinon le dessin du CV utiliserait une police de secours). */
async function policesIntegrees(familles) {
  try {
    // chaque bloc « latin » des polices utiles, avec l'adresse complète de son fichier
    const blocs = (await Promise.all(liensPolices().map(u => fetch(u).then(r => r.text()).then(css => (css.match(/\/\*\s*latin\s*\*\/\s*@font-face\s*\{[^}]*\}/g) || [])
      .map(b => b.replace(/url\(([^)]+)\)/, (m, a) => 'url(' + new URL(a.replace(/["']/g, ''), u).href + ')')))))).flat().filter(b => familles.some(f => b.includes("'" + f + "'")));
    const cache = {};
    const enData = u => cache[u] || (cache[u] = fetch(u).then(r => r.blob()).then(b => new Promise(ok => { const fr = new FileReader(); fr.onload = () => ok(fr.result); fr.readAsDataURL(b); })));
    return (await Promise.all(blocs.map(async b => { const u = /url\(([^)]+)\)/.exec(b); return u ? b.replace(u[1], await enData(u[1])) : ''; }))).join('\n');
  } catch (e) { return ''; }
}
/* Une page A4 (CV ou lettre) déjà affichée → image PNG. Renvoie '' si le navigateur ne le permet pas. */
async function pageEnImage(page, cssPolices) {
  try {
    const boite = document.createElement('div'); boite.setAttribute('xmlns', 'http://www.w3.org/1999/xhtml');
    const st = document.createElement('style'); st.textContent = cssPolices + ($('#mcv-css') ? $('#mcv-css').textContent : ''); boite.appendChild(st);
    const c = page.cloneNode(true); c.style.transform = 'none'; c.style.position = 'static'; boite.appendChild(c);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="794" height="1123"><foreignObject width="100%" height="100%">${new XMLSerializer().serializeToString(boite)}</foreignObject></svg>`;
    const img = new Image();
    await new Promise((ok, ko) => { img.onload = ok; img.onerror = ko; img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); });
    await new Promise(ok => setTimeout(ok, 120)); // laisse le temps aux polices intégrées
    const cv = document.createElement('canvas'); cv.width = 794 * 2; cv.height = 1123 * 2;
    const x = cv.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, cv.width, cv.height); x.drawImage(img, 0, 0, cv.width, cv.height);
    return cv.toDataURL('image/png');
  } catch (e) { return ''; }
}
async function enregistrerPptx() {
  const v = modale('<h2>📊 Préparation du PowerPoint…</h2><p>Quelques secondes, le temps de recopier tes diapos.</p>');
  try {
    if (!window.PptxGenJS) await chargerScript('pptxgenjs/pptxgen.bundle.js');
    chargerCV();
    const L = listeDiapos(true), z = $('#mesure');
    z.innerHTML = L.map((id, i) => diapoHTML(id, i + 1, L.length)).join('');
    await Promise.all([...z.querySelectorAll('img')].map(i => i.complete ? 0 : new Promise(ok => { i.onload = i.onerror = ok; })));
    if (document.fonts && document.fonts.ready) await Promise.race([document.fonts.ready, new Promise(ok => setTimeout(ok, 2500))]);
    const D = [...z.querySelectorAll(':scope > .dp')];
    D.forEach(ajusterDiapo);
    // images du CV et de la lettre
    const pages = new Map(), P = [...z.querySelectorAll('.dp-page > *')];
    if (P.length) {
      const m = MCV.MODELES.find(x => x.id === (CVD && CVD.modele)) || {};
      const polices = await Promise.race([policesIntegrees([m.fT, m.fB, 'Source Sans 3'].filter(Boolean)), new Promise(ok => setTimeout(() => ok(''), 6000))]);
      for (const p of P) pages.set(p.parentElement, await pageEnImage(p, polices));
    }
    const pptx = new window.PptxGenJS();
    pptx.layout = 'LAYOUT_WIDE'; // 13,33 × 7,5 pouces : nos diapos de 1280 × 720 px à 96 px par pouce
    pptx.title = 'Mon parcours d’orientation'; pptx.author = nomComplet() || 'Élève'; pptx.company = 'Mathenlarge — Mission Oral';
    D.forEach((dp, i) => diapoVersPptx(pptx, dp, pages, notesDe(L[i]).replace(/\s*\(Clique sur [^)]*\)/g, '')));
    z.innerHTML = '';
    const nom = 'mon-oral' + (S.moi.prenom ? '-' + normalise(S.moi.prenom).replace(/ /g, '-') : '') + '.pptx';
    await pptx.writeFile({ fileName: nom });
    v.remove();
    modale(`<h2>📊 PowerPoint enregistré</h2><p>Le fichier <b>${esc(nom)}</b> s’ouvre avec PowerPoint, LibreOffice Impress ou Google Slides. Tout y est <b>modifiable</b> : textes, couleurs, ordre des diapos… Tes notes « ce que je dis » sont dans les commentaires du présentateur.</p>
      <p style="color:var(--muted)">Garde-le précieusement (clé USB, espace numérique) : tu pourras le reprendre en 3e pour ton oral du brevet.</p><div class="actions"><button class="btn" data-fermer>Compris</button></div>`);
  } catch (e) {
    console.error(e); $('#mesure').innerHTML = ''; v.remove();
    modale('<h2>Le PowerPoint n’a pas pu être créé</h2><p>Vérifie ta connexion Internet et réessaie. En attendant, tu peux utiliser « Télécharger (page web) » ou « Imprimer les diapos » (en PDF).</p><div class="actions"><button class="btn" data-fermer>Fermer</button></div>');
  }
}
function diapoVersPptx(pptx, dp, pages, notes) {
  const slide = pptx.addSlide(), o = dp.getBoundingClientRect(), PO = 1 / 96, PT = 0.75;
  const bo = r => ({ x: (r.left - o.left) * PO, y: (r.top - o.top) * PO, w: Math.max(r.width, 1) * PO, h: Math.max(r.height, 1) * PO });
  const fondDe = cs => { const c = coul(cs.backgroundColor); if (!c) return null; const a = opacite(cs.backgroundColor) * (+cs.opacity || 1); return a < 1 ? { color: c, transparency: Math.round((1 - a) * 100) } : { color: c }; };
  // polices présentes sur tous les ordinateurs ; le texte est très légèrement réduit pour ne jamais déborder
  const police = f => /^\W*Fredoka/i.test(f) ? ['Trebuchet MS', .95] : /^\W*Times/i.test(f) ? ['Times New Roman', .97] : /^\W*Courier/i.test(f) ? ['Courier New', .97] : /Emoji/i.test(f) ? ['Segoe UI Emoji', 1] : ['Arial', .93];
  const style = cs => { const pf = police(cs.fontFamily), px = parseFloat(cs.fontSize), ls = parseFloat(cs.letterSpacing);
    const st = { fontFace: pf[0], fontSize: Math.round(px * PT * pf[1] * 2) / 2, color: coul(cs.color) || '000000', bold: (+cs.fontWeight || 400) >= 600, italic: cs.fontStyle === 'italic' };
    if (ls > 0) st.charSpacing = Math.round(ls * PT * 10) / 10;
    return st; };
  const enLigne = c => { const cs = getComputedStyle(c); return cs.display === 'inline' && !coul(cs.backgroundColor); };
  const blocTexte = el => !!el.textContent.trim() && [...el.children].every(enLigne);
  function morceaux(el, R) { // texte d'un bloc → suite de morceaux (gras, italique…)
    el.childNodes.forEach(n => {
      if (n.nodeType === 3) { const cs = getComputedStyle(n.parentElement); let t = n.nodeValue.replace(/\s+/g, ' '); if (!t) return;
        if (cs.textTransform === 'uppercase') t = t.toUpperCase();
        const o = style(cs); if (R.br && R.length) o.softBreakBefore = true; R.br = false;
        R.push({ text: t, options: o }); }
      else if (n.nodeType === 1) { if (n.tagName === 'BR') R.br = true; else if (!n.classList.contains('dp-vide')) morceaux(n, R); }
    });
    return R;
  }
  function nettoyer(R) { // espaces de début et de fin, morceaux vides
    R = R.filter(x => x.text.trim() !== '' || !x.options.softBreakBefore).filter(x => x.text !== '');
    R.forEach((x, i) => { if (i === 0 || x.options.softBreakBefore) x.text = x.text.replace(/^ +/, ''); if (i === R.length - 1 || R[i + 1].options.softBreakBefore) x.text = x.text.replace(/ +$/, ''); });
    return R.filter(x => x.text !== '');
  }
  const interligne = cs => { const lh = parseFloat(cs.lineHeight), fs = parseFloat(cs.fontSize); return lh && fs ? Math.round(lh / fs / 1.17 * 100) / 100 : 1; };
  function alignement(el, cs) {
    const flex = cs.display === 'flex' || cs.display === 'inline-flex';
    return { align: cs.textAlign === 'center' || (flex && cs.justifyContent === 'center' && cs.flexDirection !== 'column') || (flex && cs.flexDirection === 'column' && cs.alignItems === 'center') ? 'center' : cs.textAlign === 'right' ? 'right' : 'left',
      valign: flex && (cs.flexDirection === 'column' ? cs.justifyContent === 'center' : cs.alignItems === 'center') ? 'middle' : 'top' };
  }
  function forme(r, cs, fill, ombre, trait) {
    const ray = Math.min(parseFloat(cs.borderTopLeftRadius) || 0, r.width / 2, r.height / 2);
    const rond = /%/.test(cs.borderTopLeftRadius) && Math.abs(r.width - r.height) < 2;
    const type = rond ? pptx.ShapeType.ellipse : ray > 0 ? pptx.ShapeType.roundRect : pptx.ShapeType.rect;
    const dur = ombre && /^(rgba?\([^)]*\))\s+(-?[\d.]+)px\s+(-?[\d.]+)px\s+0px/.exec(cs.boxShadow || '');
    if (dur && coul(dur[1])) { // ombre nette et décalée : une seconde forme, glissée dessous
      const d = Object.assign({ fill: { color: coul(dur[1]) }, line: { type: 'none' } }, bo({ left: r.left + +dur[2], top: r.top + +dur[3], width: r.width, height: r.height }));
      if (ray > 0 && !rond) d.rectRadius = ray * PO;
      slide.addShape(type, d);
    }
    if (trait) r = { left: r.left + trait.w / 2, top: r.top + trait.w / 2, width: r.width - trait.w, height: r.height - trait.w };
    const opt = Object.assign({ fill, line: trait ? { color: trait.c, width: trait.w * PT } : { type: 'none' } }, bo(r));
    if (ray > 0 && !rond) opt.rectRadius = Math.max(ray - (trait ? trait.w / 2 : 0), 0) * PO;
    if (ombre && !dur && cs.boxShadow !== 'none') opt.shadow = { type: 'outer', color: '000000', opacity: .1, blur: 10, offset: 3, angle: 90 };
    slide.addShape(type, opt);
  }
  function pseudo(el, quel) { // décor en ::before / ::after (cercles, liseré)
    const cs = getComputedStyle(el, quel); if (!cs.content || cs.content === 'none' || cs.content === 'normal') return;
    const f = fondDe(cs); if (!f) return;
    const R = el.getBoundingClientRect(), w = parseFloat(cs.width), h = parseFloat(cs.height); if (!(w > 0 && h > 0)) return;
    const x = cs.left !== 'auto' ? R.left + parseFloat(cs.left) : R.right - parseFloat(cs.right) - w;
    const y = cs.top !== 'auto' ? R.top + parseFloat(cs.top) : R.bottom - parseFloat(cs.bottom) - h;
    forme({ left: x, top: y, width: w, height: h }, cs, f, false);
  }
  function texte(el, cs, r) {
    const R = nettoyer(morceaux(el, [])); if (!R.length) return;
    const a = alignement(el, cs), f = fondDe(cs), b = bo(r);
    const lignes = (r.height - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom)) / (parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.2);
    // un titre, une pastille ou un texte centré qui tient sur une ligne ne doit jamais passer sur deux lignes
    const uneLigne = cs.whiteSpace === 'nowrap' || (lignes < 1.5 && !R.some(x => x.options.softBreakBefore) && (!!f || a.align !== 'left' || /^H[1-3]$/.test(el.tagName)));
    const opt = Object.assign({ margin: 0, align: a.align, valign: a.valign, lineSpacingMultiple: interligne(cs), wrap: !uneLigne, fit: 'none' }, b);
    if (!uneLigne && a.align === 'left' && !f) opt.w += 8 * PO; // petite marge : un mot ne doit pas passer à la ligne pour un pixel
    if (el.parentElement.classList.contains('dp-pied')) { // pied de page : nom à gauche, numéro à droite
      const droite = el === el.parentElement.lastElementChild && el.parentElement.children.length > 1;
      opt.w = droite ? 2 : 8; if (droite) { opt.x = (r.right - o.left) * PO - 2; opt.align = 'right'; } opt.wrap = false;
    }
    if (f) { // pastille : une forme arrondie avec son texte centré
      const rond = /%/.test(cs.borderTopLeftRadius) && Math.abs(r.width - r.height) < 2;
      Object.assign(opt, { shape: rond ? pptx.ShapeType.ellipse : pptx.ShapeType.roundRect, fill: f, align: 'center', valign: 'middle', line: { type: 'none' } });
      if (!rond) opt.rectRadius = Math.min(parseFloat(cs.borderTopLeftRadius) || 0, r.height / 2) * PO;
    }
    slide.addText(R, opt);
  }
  function liste(ul) { // une seule zone de texte à puces, facile à modifier
    const R = [], items = [...ul.children].filter(li => li.textContent.trim());
    items.forEach((li, i) => { const cs = getComputedStyle(li), M = nettoyer(morceaux(li, [])); if (!M.length) return;
      M[0].options.bullet = { characterCode: '25CF', indent: Math.round(parseFloat(cs.paddingLeft) * PT) };
      M.forEach(m => { m.options.paraSpaceAfter = Math.round(parseFloat(cs.marginBottom) * PT * 10) / 10; m.options.lineSpacingMultiple = interligne(cs); });
      if (i < items.length - 1) M[M.length - 1].options.breakLine = true;
      R.push(...M); });
    if (R.length) slide.addText(R, Object.assign({ margin: 0, valign: 'top', align: 'left', wrap: true, fit: 'none' }, bo(ul.getBoundingClientRect())));
  }
  function visite(el) {
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || el.classList.contains('dp-vide')) return;
    const r = el.getBoundingClientRect();
    if (el.classList.contains('dp-stick')) { // autocollant : une zone de texte carrée, centrée sur le dessin
      const px = parseFloat(cs.fontSize), cote = px * 1.5, cx = el.offsetLeft + el.offsetWidth / 2, cy = el.offsetTop + el.offsetHeight / 2;
      const rot = +(/rotate\((-?[\d.]+)deg\)/.exec(el.style.transform) || [0, 0])[1];
      slide.addText(el.textContent, { x: (cx - cote / 2) * PO, y: (cy - cote / 2) * PO, w: cote * PO, h: cote * PO, margin: 0, align: 'center', valign: 'middle', fontFace: 'Segoe UI Emoji', fontSize: Math.round(px * PT * .92), rotate: (rot + 360) % 360, wrap: false, fit: 'none' });
      return;
    }
    if (el.classList.contains('dp-page')) { // CV ou lettre : image, sinon cadre à remplir
      const im = pages.get(el), b = bo(r);
      if (im) slide.addImage(Object.assign({ data: im }, b));
      else slide.addText('Insère ici une image de ton document', Object.assign({ shape: pptx.ShapeType.rect, fill: { color: 'FFFFFF' }, line: { color: 'B0B7C3', width: 1, dashType: 'dash' }, color: '8A93A3', fontFace: 'Arial', fontSize: 12, align: 'center', valign: 'middle' }, b));
      slide.addShape(pptx.ShapeType.rect, Object.assign({ fill: { type: 'none' }, line: { color: 'C8CFD8', width: .75 } }, b));
      return;
    }
    if (el.classList.contains('dp-photo')) {
      const u = /url\(["']?(data:[^"')]+)["']?\)/.exec(cs.backgroundImage), b = bo(r);
      if (u) slide.addImage(Object.assign({ data: u[1], sizing: { type: 'cover', w: b.w, h: b.h } }, b));
      [...el.children].forEach(visite); return;
    }
    if (el.tagName === 'UL') return liste(el);
    if (blocTexte(el)) return texte(el, cs, r);
    const f = fondDe(cs);
    if (el === dp) { if (f) slide.background = { color: f.color }; }
    else if (f) {
      const haut = parseFloat(cs.borderTopWidth) || 0, gauche = parseFloat(cs.borderLeftWidth) || 0, ray = parseFloat(cs.borderTopLeftRadius) || 0;
      if (haut > 0 && gauche > 0 && coul(cs.borderTopColor)) forme(r, cs, f, true, { c: coul(cs.borderTopColor), w: haut }); // contour complet
      else if ((haut > 0 && coul(cs.borderTopColor)) || (gauche > 0 && coul(cs.borderLeftColor))) { // carte : un liseré de couleur en haut ou à gauche
        const c = { color: haut > 0 ? coul(cs.borderTopColor) : coul(cs.borderLeftColor) };
        if (f.transparency) { // fond translucide : le liseré est une simple barre posée sur la carte
          forme(r, cs, f, false);
          slide.addShape(pptx.ShapeType.rect, Object.assign({ fill: c, line: { type: 'none' } }, bo(haut > 0 ? { left: r.left + ray, top: r.top, width: r.width - 2 * ray, height: haut } : { left: r.left, top: r.top + ray, width: gauche, height: r.height - 2 * ray })));
        } else {
          forme(r, cs, c, true);
          forme(haut > 0 ? { left: r.left, top: r.top + haut, width: r.width, height: r.height - haut } : { left: r.left + gauche, top: r.top, width: r.width - gauche, height: r.height }, cs, f, false);
        }
      } else forme(r, cs, f, true);
    }
    if (el === dp || el.classList.contains('dp-tete')) { pseudo(el, '::before'); pseudo(el, '::after'); }
    el.childNodes.forEach(n => {
      if (n.nodeType === 1) visite(n);
      else if (n.nodeType === 3 && n.nodeValue.trim()) { // texte posé directement dans une boîte
        const g = document.createRange(); g.selectNodeContents(n); const rr = g.getBoundingClientRect(), R = el.getBoundingClientRect();
        let t = n.nodeValue.replace(/\s+/g, ' ').trim(); if (cs.textTransform === 'uppercase') t = t.toUpperCase();
        const a = alignement(el, cs), large = a.align !== 'left';
        slide.addText([{ text: t, options: style(cs) }], Object.assign({ margin: 0, align: a.align, valign: 'top', lineSpacingMultiple: interligne(cs), wrap: true, fit: 'none' },
          bo({ left: large ? R.left : rr.left, top: rr.top, width: large ? R.width : Math.max(rr.width, R.right - rr.left - parseFloat(cs.paddingRight || 0)), height: rr.height })));
      }
    });
  }
  visite(dp);
  if (notes) slide.addNotes(notes);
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
    zi.innerHTML = `<div class="imp-notes"><h1>🎤 Mon oral d’orientation — mes notes</h1><p>${esc(nomComplet())}${vide(S.moi.classe) ? '' : ' — ' + esc(net(S.moi.classe))} · durée prévue : ${S.cible} min. Ces notes servent à s’entraîner : le jour de l’oral, on ne lit pas !</p>
      ${P.html.map((h, i) => `<div class="n"><div class="mini">${h}</div><div><h3>Diapo ${i + 1} — ${esc(titreDiapo(P.ids[i]))}</h3><p>${esc(P.notes[i])}</p></div></div>`).join('')}</div>`;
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
