/* ═══════════════════════════════════════════════════════════════
   Mission Oral — préparer un exposé de cinq minutes (mission-oral.html)

   L'élève raconte ce qu'il a fait au collège, ce qu'il y a appris (matières,
   compétences, preuves), puis ses pistes pour la suite. La page met en diapos,
   il note ses mots-clés, répète et s'entraîne aux questions du jury.
   Attendus officiels et sources : orientation-images/ATTENDUS-ORAL.md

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
const nlEsc = t => esc(t).replace(/\n/g, '<br>');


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
  return { v: 1, etape: 'diapos', ou: '', theme: 'encre', modele: 'papier', cible: 5, transition: 'aucune', diapos: [], jury: {},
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
function reduireImage(fichier) {
  return new Promise((ok, ko) => {
    const url = URL.createObjectURL(fichier), img = new Image();
    img.onload = () => { const k = Math.min(1, 1400 / Math.max(img.width, img.height));
      const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url); ok(c.toDataURL('image/jpeg', .82)); };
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
const VUES = {}, enRoute = {}; // images du site déjà chargées
function chargerVue(cle) {
  return enRoute[cle] || (enRoute[cle] = (async () => {
    try {
      const [r, enc, acc] = cle.split('|'), n = r.slice(2);
      if (r[0] === 'p') VUES[cle] = await enData(await (await fetch('orientation-images/photos/' + n + '.jpg')).blob());
      else { const t = await (await fetch('orientation-images/dessins/' + n + '.svg')).text(); VUES[cle] = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(t.replace('<svg', '<svg width="1024" height="768"').split('#1B2541').join(enc).split('#FFC145').join(acc)))); }
      document.querySelectorAll('.dp-im').forEach(e => { if (e.dataset.ref === cle) e.style.backgroundImage = `url("${VUES[cle]}")`; });
    } catch (e) { delete enRoute[cle]; }
  })());
}
/* Le cadre d'une image sur la diapo. slot : img, img2, img3 */
function cadre(f, d, slot, cls) {
  slot = slot || 'img'; const r = f[slot]; cls = cls || '';
  if (!r) return `<div class="dp-im dp-trou dp-vide ${cls}"><span>Ton image</span></div>`;
  if (r === 'moi') { const u = MesImages.M[d.id + '|' + slot]; return u ? `<div class="dp-im ${cls}" style="background-image:url(&quot;${u}&quot;)">${cls === 'cote' && !vide(f.credit) ? `<small class="dp-credit">Photo : ${esc(net(f.credit))}</small>` : ''}</div>` : `<div class="dp-im absente ${cls}"><span>Image gardée sur ${Store.mode === 'lecture' ? 'l’appareil de l’élève' : 'ton autre appareil'}</span></div>`; }
  const cle = r[0] === 'd' ? r + '|#1B2541|' + couleurs().dessin : r; if (!VUES[cle]) chargerVue(cle);
  if (!(r[0] === 'd' ? DESSINS : PHOTOS).some(x => x[0] === r.slice(2))) return '';
  return `<div class="dp-im ${r[0] === 'd' ? 'ill' : ''} ${cls}" data-ref="${esc(cle)}" ${VUES[cle] ? `style="background-image:url(&quot;${VUES[cle]}&quot;)"` : ''}></div>`;
}
const toutesImages = () => Promise.all(S.diapos.flatMap(d => ['img', 'img2', 'img3'].map(s => d.f[s])).filter(r => r && r !== 'moi').map(r => chargerVue(r[0] === 'd' ? r + '|#1B2541|' + couleurs().dessin : r)));

/* ══════════════ Les types de diapos ══════════════
   titre, part (partie de l'exposé), but (à quoi elle sert), champs, corps, vide, dire (pistes pour parler).
   exp : c'est une expérience vécue, elle doit être reliée à une discipline et à une compétence. */
const vt = (v, t) => vide(v) ? `<span class="dp-vide">${esc(t)}</span>` : esc(net(v)).replace(/\n/g, '<br>');
const ul = (L, t) => L.length ? `<ul>${L.map(x => `<li>${esc(maj(x))}</li>`).join('')}</ul>` : `<ul class="dp-vide">${t.split('|').map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
const bloc = (h, corps, cls) => `<div class="dp-bloc ${cls || ''}"><h3>${esc(h)}</h3>${corps}</div>`;
const T1 = (k, l, plus) => Object.assign({ type: 'texte', k, l }, plus);
const Z = (k, l, plus) => Object.assign({ type: 'zone', k, l, max: 14 }, plus);
const IMG = (l, slot, plus) => Object.assign({ type: 'img', slot: slot || 'img', l: l || 'Une image <small>(si tu veux)</small>' }, plus);
const LIEN = { type: 'lien' };
const rangs = (f, ...K) => (f.r || []).filter(x => K.some(k => !vide(x[k])));
const lignes = (f, k) => (f[k] || []).map(sansPt).filter(Boolean);
const quel = () => metier() || 'ce métier';
/* La discipline et la compétence, en bas de la diapo : un mot chacune, l'explication se dit à voix haute */
const ruban = f => { const D = f.disc || [], c = f.comp; return !D.length && !c ? '' : `<div class="dp-ruban">${D.length ? `<div><small>${D.length > 1 ? 'Disciplines' : 'Discipline'}</small><b>${esc(D.join(', '))}</b></div>` : ''}${c ? `<div><small>Compétence</small><b>${esc(c)}</b></div>` : ''}</div>`; };
const trois = (f, T, K, P) => `<div class="dp-trois">${K.map((k, i) => `<div class="dp-temps ${i === 1 ? 'fort' : ''}"><h3>${esc(T[i])}</h3><p>${vt(f[k], P[i])}</p></div>`).join('')}</div>`;
function etudes() { // étapes jusqu'au métier
  const n = niveau(), V = voies(), E = [['Maintenant', 'Collège']];
  if (n) {
    if (n.id === 'cap') E.push(['2 ans', 'CAP']); else if (n.id === 'bacpro') E.push(['3 ans', 'Bac professionnel']);
    else { E.push(['3 ans', V.length === 1 && V[0].id === 'pro' ? 'Bac professionnel' : 'Lycée et bac']); E.push([n.sup + ' ans' + (n.plus ? ' ou plus' : ''), net(S.metier.diplome) || n.t]); }
  }
  if (n && !n.sup && !vide(S.metier.diplome)) E[1][1] = net(S.metier.diplome);
  E.push([n ? 'Vers ' + (15 + n.ans) + ' ans' + (n.plus ? ' et plus' : '') : '', metier() ? maj(metier()) : '']);
  return E;
}
const TYPES = {
  /* — Toujours utiles — */
  titre: { nom: 'La première diapo', seul: true, fixe: true, but: 'Ton nom et ton sujet, rien de plus.', image: 'droite',
    champs: () => [{ rang: [T1('moi.prenom', 'Prénom'), T1('moi.nom', 'Nom')] }, T1('@sujet', 'Le titre de ton exposé', { ph: 'Mon parcours au collège', max: 48 }), { rang: [T1('moi.classe', 'Classe'), T1('moi.ville', 'Ville du collège')] }, T1('moi.college', 'Collège'), IMG()],
    special: f => `<div class="dp-une"><h1>${vt(nomComplet(), 'Prénom Nom')}</h1><div class="dp-trait"></div><p class="dp-sous">${esc(net(f.sujet) || 'Mon parcours au collège')}</p></div><div class="dp-pied"><span>${[nomCollege() && 'Collège ' + nomCollege(), net(S.moi.classe), villeCollege()].filter(Boolean).map(esc).join(', ')}</span><span>${anneeScolaire()}</span></div>`,
    vide: () => vide(S.moi.prenom), dire: ['Dis bonjour, puis ton prénom.', 'Annonce ton sujet en une phrase.', 'Fais une pause avant de changer de diapo.'] },
  plan: { nom: 'Le plan', seul: true, but: 'Elle se remplit toute seule, d’après tes diapos.',
    champs: () => plan().map((p, i) => T1('@' + p, `Nom de la partie ${i + 1}`, { ph: PARTS[p], max: 40 })),
    corps: () => `<div class="dp-plan">${plan().map((p, i) => `<div class="dp-ligne"><b>${i + 1}</b><span>${esc(nomPartie(p))}</span></div>`).join('')}</div>`,
    vide: () => false, dire: ['Annonce tes parties en une phrase, sans les lire.'] },
  /* — Ce que j'ai fait — */
  frise: { nom: 'Mes années de collège', part: 'fait', but: 'Deux à cinq moments qui comptent, de la 6e à aujourd’hui.',
    champs: () => [{ type: 'rangs', max: 5, etoile: true, l: 'Les moments <small class="muet" style="font-weight:500">(l’étoile met en avant celui qui a le plus compté)</small>', plus: 'Ajouter un moment', cols: [{ k: 'q', l: 'Quand', ph: '6e', max: 14 }, { k: 't', l: 'Quoi, en quelques mots', max: 46 }] }],
    corps: f => { const R = rangs(f, 'q', 't'), L = R.length ? R : [{ q: '6e', t: 'Un moment', v: 1 }, { q: '5e', t: 'Un autre', v: 1 }, { q: '4e', t: 'Cette année', v: 1 }];
      return `<div class="dp-frise nb${L.length}"><div class="dp-rail"></div>${L.map(x => `<div class="dp-an ${x.f ? 'fort' : ''} ${x.v ? 'dp-vide' : ''}"><b>${esc(maj(x.q))}</b><i></i><p>${esc(maj(x.t))}</p></div>`).join('')}</div>`; },
    vide: f => !rangs(f, 't').length, dire: ['Ne raconte pas tout : arrête-toi sur un seul moment.', 'Qu’est-ce que tu ne savais pas faire en 6e ?', 'Qu’est-ce qui a changé depuis ?'] },
  exp: { nom: 'Une expérience en détail', exp: true, part: 'fait', image: 'droite', but: 'Un projet, une sortie, un stage, un club… Dis surtout ce que toi, tu as fait.',
    titre: f => net(f.nom), champs: () => [T1('@nom', 'L’expérience', { max: 40, note: 'Sortie, projet de classe, exposé, tournoi, forum des métiers, mini-stage…' }), T1('@quand', 'Quand, et avec qui', { max: 40 }), Z('@avant', 'Avant : le but, la situation', { max: 12 }), Z('@role', 'Pendant : ce que toi, tu as fait', { max: 14 }), Z('@apres', 'Après : le résultat', { max: 12 }), LIEN, IMG()],
    corps: f => `${trois(f, ['Avant', 'Mon rôle', 'Après'], ['avant', 'role', 'apres'], ['Le but', 'Ce que toi, tu as fait', 'Le résultat'])}${ruban(f)}`,
    sous: f => net(f.quand), vide: f => vide(f.nom) && vide(f.role), dire: ['Qui a eu l’idée ? Combien étiez-vous ?', 'Raconte un moment précis, comme si on y était.', 'Qu’as-tu fait que personne d’autre n’a fait ?', 'Que sais-tu faire maintenant ?'] },
  engage: { nom: 'Un engagement', exp: true, part: 'fait', image: 'droite', but: 'Délégué, club, association sportive, tutorat, aide à la maison… un rôle que tu tiens dans la durée.',
    titre: f => net(f.nom), champs: () => [T1('@nom', 'Ton rôle', { max: 34 }), T1('@quand', 'Depuis quand, pour qui', { max: 40 }), { type: 'lignes', k: '@role', l: 'Ce que tu fais <small>(commence par un verbe)</small>' }, LIEN, IMG()],
    corps: f => `${bloc('Ce que je fais', ul(lignes(f, 'role'), 'Un verbe et un geste|Un autre'), 'gros')}${ruban(f)}`,
    sous: f => net(f.quand), vide: f => vide(f.nom) && !lignes(f, 'role').length, dire: ['Pourquoi t’es-tu proposé ?', 'Raconte une fois où on a eu besoin de toi.', 'Qu’est-ce qui est le plus difficile dans ce rôle ?'] },
  objet: { nom: 'Un objet, une production', exp: true, part: 'fait', image: 'gauche', but: 'Montre ce que tu as fabriqué, écrit, dessiné, programmé.',
    titre: f => net(f.nom), champs: () => [T1('@nom', 'L’objet', { max: 34 }), IMG('Sa photo'), T1('@quand', 'En une ligne : c’est quoi ?', { max: 52 }), { type: 'lignes', k: '@role', l: 'Comment je l’ai fait' }, LIEN],
    corps: f => `<div class="dp-numeros">${(lignes(f, 'role').length ? lignes(f, 'role') : ['Première étape', 'Deuxième étape']).map((x, i) => `<div class="dp-num ${lignes(f, 'role').length ? '' : 'dp-vide'}"><b>${i + 1}</b><p>${esc(maj(x))}</p></div>`).join('')}</div>${ruban(f)}`,
    sous: f => net(f.quand), vide: f => vide(f.nom) && !f.img, dire: ['Montre un détail sur l’image et explique-le.', 'Qu’as-tu raté, puis réparé ?', 'Que changerais-tu si tu recommençais ?'] },
  photo: { nom: 'Une photo, une phrase', part: 'fait', but: 'Une image en grand, et toi qui racontes.', nu: true,
    champs: () => [IMG('L’image'), Z('@phrase', 'Une seule phrase', { max: 10 }), T1('@credit', 'Où, quand <small>(ou qui a pris la photo)</small>', { max: 50 })],
    corps: f => `<div class="dp-legende"><p>${vt(f.phrase, 'Une phrase')}</p>${vide(f.credit) ? '' : `<small>${esc(net(f.credit))}</small>`}</div>`, fond: true,
    vide: f => !f.img && vide(f.phrase), dire: ['Que voit-on ? Où es-tu sur cette photo, ou derrière l’appareil ?', 'Que s’est-il passé juste après ?'] },
  galerie: { nom: 'Trois images', part: 'fait', but: 'Les étapes d’un projet, ou trois moments d’une sortie.',
    champs: () => [T1('@nom', 'Le titre', { max: 36 }), IMG('Image 1', 'img'), T1('@l1', 'Légende 1', { max: 32 }), IMG('Image 2', 'img2'), T1('@l2', 'Légende 2', { max: 32 }), IMG('Image 3', 'img3'), T1('@l3', 'Légende 3', { max: 32 })],
    titre: f => net(f.nom), corps: (f, d) => `<div class="dp-galerie">${['img', 'img2', 'img3'].map((s, i) => `<div>${cadre(f, d, s)}<p>${vt(f['l' + (i + 1)], 'Légende')}</p></div>`).join('')}</div>`,
    vide: f => !f.img && !f.img2 && !f.img3, dire: ['Une phrase par image, pas plus.', 'Laquelle préfères-tu ? Pourquoi ?'] },
  chiffre: { nom: 'Un chiffre', part: 'fait', but: 'Un seul nombre, que l’on retient.',
    champs: () => [{ rang: [T1('@n', 'Le nombre', { max: 6 }), T1('@u', 'L’unité', { max: 18 })] }, Z('@phrase', 'Ce qu’il raconte', { max: 12 })],
    corps: f => `<div class="dp-chiffre"><div class="dp-n"><b>${vt(f.n, '120')}</b>${vide(f.u) ? '' : ` <span>${esc(net(f.u))}</span>`}</div><p>${vt(f.phrase, 'Ce que ce nombre raconte')}</p></div>`, nu: true,
    vide: f => vide(f.n), dire: ['D’où vient ce nombre ? L’as-tu compté, mesuré, calculé ?', 'À quoi peux-tu le comparer pour qu’on se rende compte ?'] },
  citation: { nom: 'Une citation', part: 'fait', image: 'droite', but: 'Une phrase entendue, lue ou dite, qui t’a marqué.',
    champs: () => [Z('@phrase', 'La phrase exacte', { max: 22 }), T1('@qui', 'Qui l’a dite, et quand', { max: 50 }), IMG()], nu: true,
    corps: f => `<div class="dp-cite"><b>«</b><p>${vt(f.phrase, 'La phrase qui t’a marqué')}</p><small>${vt(f.qui, 'Qui, quand')}</small></div>`,
    vide: f => vide(f.phrase), dire: ['À quel moment as-tu entendu cette phrase ?', 'Es-tu d’accord avec elle ?'] },
  moi: { nom: 'Qui je suis', seul: true, part: 'fait', but: 'Deux ou trois qualités que tu peux prouver, et ce que tu aimes vraiment.',
    champs: () => [{ type: 'tags', k: 'moi.qualites', l: 'Mes qualités', max: 3, cv: () => duCV('qualites') }, { type: 'tags', k: 'moi.loisirs', l: 'Ce que j’aime faire', max: 3, cv: () => duCV('loisirs') }],
    corps: () => `<div class="dp-2">${bloc('Mes qualités', ul(S.moi.qualites, 'Première qualité|Deuxième qualité'), 'gros')}${bloc('Ce que j’aime', ul(S.moi.loisirs, 'Un centre d’intérêt'), 'gros')}</div>`,
    vide: () => !S.moi.qualites.length && !S.moi.loisirs.length, dire: ['Quel moment prouve ta première qualité ?', 'Depuis quand fais-tu cela, et avec qui ?', 'Qu’est-ce que cela t’a appris ?'] },
  /* — Ce que j'ai appris — */
  disc: { nom: 'Les matières qui m’ont servi', part: 'appris', but: 'Choisis une expérience, puis montre ce que chaque matière y a apporté.',
    champs: () => [T1('@nom', 'L’expérience, au centre', { max: 26, sugg: () => experiences().map(d => net(d.f.nom)).filter(Boolean) }), { type: 'rangs', max: 4, l: 'Les matières', plus: 'Ajouter une matière', cols: [{ k: 'm', l: 'Matière', opts: DISCIPLINES }, { k: 'c', l: 'Elle m’a servi à…', max: 44 }] }, { type: 'reprise', quoi: 'disc' }],
    corps: f => { const R = rangs(f, 'm', 'c'), L = R.length ? R : [{ m: 'Une matière', c: 'à quoi elle a servi', v: 1 }, { m: 'Une autre', c: 'à quoi elle a servi', v: 1 }, { m: 'Une troisième', c: 'à quoi elle a servi', v: 1 }];
      const P = { 1: [[800, 210]], 2: [[800, 95], [800, 325]], 3: [[800, 60], [800, 210], [800, 360]], 4: [[800, 48], [800, 156], [800, 264], [800, 372]] }[L.length], H = [0, 200, 180, 130, 104][L.length];
      return `<div class="dp-reseau nb${L.length}"><svg class="dp-liens" width="1112" height="420" viewBox="0 0 1112 420">${P.map(p => `<line x1="210" y1="210" x2="470" y2="${p[1]}"/>`).join('')}</svg><div class="dp-centre"><p>${vt(f.nom, 'Mon expérience')}</p></div>${L.map((x, i) => `<i class="dp-noeud" style="top:${P[i][1] - 13}px"></i><div class="dp-mat ${x.v ? 'dp-vide' : ''}" style="top:${P[i][1] - H / 2}px;height:${H}px"><b>${esc(x.m || '')}</b><p>${esc(net(x.c))}</p></div>`).join('')}</div>`; },
    vide: f => !rangs(f, 'm').length, dire: ['Dans quel cours as-tu appris cela ?', 'Donne un exemple précis : une formule, un mot, un geste.', 'Quelle matière t’a servi alors que tu ne t’y attendais pas ?'] },
  comp: { nom: 'Une compétence, sa preuve', part: 'appris', but: 'Une compétence sans preuve, tout le monde peut la dire.',
    champs: () => [{ type: 'choix', k: '@comp', l: 'Je sais…', options: () => COMPETENCES.map(c => [c, c]), autre: true }, Z('@preuve', 'La preuve : un moment précis', { max: 16 }), T1('@res', 'Elle me resservira pour…', { max: 50 }), { type: 'reprise', quoi: 'comp' }],
    corps: f => `<div class="dp-preuve"><div class="dp-comp"><h3>Ce que je sais faire</h3><p>${vt(f.comp, 'Une compétence')}</p></div><div class="dp-pile">${bloc('La preuve', `<p>${vt(f.preuve, 'Un moment précis')}</p>`, 'gros')}${vide(f.res) ? '' : bloc('Elle me resservira pour', `<p>${esc(net(f.res))}</p>`)}</div></div>`,
    vide: f => vide(f.comp), dire: ['Quand as-tu vraiment utilisé cette compétence ?', 'Qui pourrait confirmer ? Comment l’a-t-on vu ?', 'Où te servira-t-elle l’an prochain ?'] },
  obstacle: { nom: 'Une difficulté dépassée', exp: true, part: 'appris', but: 'Le jury adore : cela prouve que c’est bien toi qui as travaillé.',
    titre: f => net(f.nom), champs: () => [T1('@nom', 'Le titre', { max: 36, ph: 'Une difficulté dépassée' }), Z('@avant', 'Le problème', { max: 12 }), Z('@role', 'Ce que j’ai fait', { max: 14 }), Z('@apres', 'Ce que cela a donné', { max: 12 }), LIEN],
    corps: f => `<div class="dp-marches">${[['avant', 'Le problème', 'Ce qui bloquait'], ['role', 'Ce que j’ai fait', 'Une action'], ['apres', 'Le résultat', 'Même petit']].map((x, i) => `<div class="dp-marche m${i}"><h3>${x[1]}</h3><p>${vt(f[x[0]], x[2])}</p></div>`).join('')}</div>${ruban(f)}`,
    vide: f => vide(f.avant) && vide(f.role), dire: ['Qu’as-tu ressenti à ce moment-là ?', 'Qui t’a aidé ? Comment ?', 'Que ferais-tu tout de suite, maintenant ?'] },
  compare: { nom: 'Avant, maintenant', part: 'appris', but: 'Deux colonnes, une différence nette.',
    titre: f => net(f.nom), champs: () => [T1('@nom', 'Le titre', { max: 36 }), { rang: [T1('@ta', 'Titre à gauche', { ph: 'Avant', max: 18 }), T1('@tb', 'Titre à droite', { ph: 'Maintenant', max: 18 })] }, Z('@a', 'À gauche', { max: 14 }), Z('@b', 'À droite', { max: 14 })],
    corps: f => `<div class="dp-duo"><div class="dp-cote1"><h3>${esc(net(f.ta) || 'Avant')}</h3><p>${vt(f.a, 'Comment c’était')}</p></div><div class="dp-cote2"><h3>${esc(net(f.tb) || 'Maintenant')}</h3><p>${vt(f.b, 'Ce qui a changé')}</p></div></div>`,
    vide: f => vide(f.a) && vide(f.b), dire: ['Qu’est-ce qui a provoqué le changement ?', 'Es-tu arrivé au bout, ou est-ce que cela continue ?'] },
  coulisses: { nom: 'Préparer cet oral', seul: true, part: 'appris', but: 'Cet exposé est un projet, lui aussi. Quelles compétences as-tu travaillées en le préparant ?',
    champs: () => [Z('@a', 'Chercher et choisir : qu’as-tu gardé, qu’as-tu enlevé ?', { max: 12 }), Z('@b', 'Fabriquer : diapos, notes, images…', { max: 12 }), Z('@c', 'Répéter : devant qui, combien de fois, avec quel progrès ?', { max: 12 }), { type: 'choix', k: '@comp', l: 'La compétence que cela t’a fait travailler', options: () => COMPETENCES.map(c => [c, c]) }],
    corps: f => `${trois(f, ['Choisir', 'Fabriquer', 'Répéter'], ['a', 'b', 'c'], ['Ce que j’ai gardé', 'Ce que j’ai fait', 'Mes progrès'])}${f.comp ? ruban({ comp: f.comp }) : ''}`,
    vide: f => vide(f.a) && vide(f.b) && vide(f.c), dire: ['Qu’est-ce qui a été plus long que prévu ?', 'Qui t’a écouté ? Quel conseil as-tu suivi ?'] },
  college: { nom: 'Mes matières', seul: true, part: 'appris', but: 'Ce qui te plaît, et pourquoi.',
    champs: () => [{ type: 'tags', k: 'college.matieres', l: 'Matières préférées', max: 3, sugg: MATIERES }, Z('college.pourquoi', 'Ce qui me plaît dans ces matières'), { type: 'tags', k: 'college.engagements', l: 'Club, rôle ou équipe <small>(si tu en as)</small>', max: 3 }],
    corps: () => `<div class="dp-2">${bloc('Mes matières', ul(S.college.matieres, 'Une matière|Une autre'), 'gros')}<div class="dp-pile">${bloc('Ce qui me plaît', `<p>${vt(S.college.pourquoi, 'Quelques mots')}</p>`)}${S.college.engagements.length ? bloc('Au collège, je participe', ul(S.college.engagements, '')) : ''}</div></div>`,
    vide: () => !S.college.matieres.length && vide(S.college.pourquoi), dire: ['Raconte un cours dont tu te souviens.', 'Qu’est-ce que tu sais faire maintenant grâce à cette matière ?'] },
  defi: { nom: 'Une réussite, un défi', seul: true, part: 'appris', but: 'Reconnaître ce qui reste difficile, c’est une force à l’oral.',
    champs: () => [Z('college.fierte', 'Une réussite au collège'), Z('college.ameliorer', 'Ce que je veux améliorer avant la 3e')],
    corps: () => `<div class="dp-duo"><div class="dp-cote2"><h3>Ma réussite</h3><p>${vt(S.college.fierte, 'Un moment précis')}</p></div><div class="dp-cote1"><h3>Mon défi</h3><p>${vt(S.college.ameliorer, 'Ce que je veux améliorer')}</p></div></div>`,
    vide: () => vide(S.college.fierte) && vide(S.college.ameliorer), dire: ['Que s’est-il passé, exactement ?', 'Quelle est la première chose que tu vas changer ?'] },
  /* — Et après — */
  pistes: { nom: 'Mes pistes', seul: true, part: 'apres', but: 'Une à trois pistes : métier, domaine ou type de lycée. En 4e, hésiter est normal.',
    champs: () => [{ type: 'case', k: '@hesite', l: 'J’hésite encore, et je le dis' }, { type: 'rangs', max: 3, l: 'Les pistes', plus: 'Ajouter une piste', cols: [{ k: 'p', l: 'La piste', max: 30 }, { k: 'a', l: 'Ce qui m’attire', max: 48 }] }, T1('@lien', 'L’expérience du collège qui m’y a fait penser', { max: 44 })],
    corps: f => { const R = rangs(f, 'p', 'a'), L = R.length ? R : [{ p: 'Une piste', a: 'Ce qui t’attire', v: 1 }, { p: 'Une autre', a: 'Ce qui t’attire', v: 1 }];
      return `${f.hesite ? '<p class="dp-chapo">J’hésite encore entre plusieurs idées.</p>' : ''}<div class="dp-pistes nb${L.length}">${L.map(x => `<div class="dp-piste ${x.v ? 'dp-vide' : ''}"><h3>${esc(maj(x.p))}</h3><p>${esc(maj(x.a))}</p></div>`).join('')}</div>${vide(f.lien) ? '' : `<div class="dp-ruban"><div><small>L’idée m’est venue de</small><b>${esc(net(f.lien))}</b></div></div>`}`; },
    vide: f => !rangs(f, 'p').length, dire: ['D’où vient cette idée ?', 'Qu’est-ce qui t’aiderait à choisir ?', 'As-tu rencontré quelqu’un qui fait ce métier ?'] },
  lycee: { nom: 'Et après la 3e ?', seul: true, part: 'apres', but: 'Tu as le droit d’hésiter : dis entre quoi et quoi.',
    champs: () => [{ type: 'voies', k: 'lycee.voies', l: 'La voie que j’envisage <small>(deux si tu hésites)</small>' }, T1('lycee.precision', 'Une spécialité, un diplôme <small>(si tu sais)</small>'), { rang: [T1('lycee.nom', 'Un lycée', { liste: 'liste-lycees' }), T1('lycee.ville', 'Sa ville')] }, Z('lycee.pourquoi', 'Pourquoi cette voie'),
      { type: 'html', html: () => `<p class="muet">Pour vérifier : <a href="apres-la-3e.html" target="_blank" rel="noopener">les voies après la 3e</a>, <a href="lycees-autour.html" target="_blank" rel="noopener">les lycées autour de nous</a>.</p>` }],
    corps: () => `<div class="dp-2 large">${bloc(voies().length > 1 ? 'J’hésite entre' : 'J’envisage', `<p class="dp-fort">${voies().length ? voies().map(v => esc(v.t)).join('</p><p class="dp-fort">') : vt('', 'Une voie')}</p>${vide(S.lycee.precision) ? '' : `<p>${vt(S.lycee.precision)}</p>`}`)}<div class="dp-pile">${bloc('Pourquoi', `<p>${vt(S.lycee.pourquoi, 'Une raison qui te ressemble')}</p>`)}${vide(S.lycee.nom) ? '' : bloc('Un lycée', `<p>${esc(net(S.lycee.nom))}${villeLycee() ? ', ' + esc(villeLycee()) : ''}</p>`)}</div></div>`,
    vide: () => !voies().length && vide(S.lycee.pourquoi), dire: ['Comment préfères-tu apprendre : en classe, en atelier, en entreprise ?', 'Qu’as-tu vu ou lu sur ce lycée ?', 'Si tu hésites, qu’est-ce qui t’aidera à choisir ?'] },
  metier: { nom: 'Un métier exploré', seul: true, titre: () => maj(metier()), part: 'apres', but: 'Pas forcément le tien : un métier que tu as découvert.', image: 'droite',
    champs: () => [T1('metier.nom', 'Le métier', CVD && !vide(CVD.projet.poste) ? { note: 'Dans Mission CV, ton projet parlait de : ' + net(CVD.projet.poste) } : {}), { type: 'lignes', k: 'metier.missions', l: 'Trois choses que l’on y fait <small>(commence par un verbe)</small>' }, IMG(),
      { type: 'html', html: () => '<p class="muet">Une source sûre : <a href="https://www.onisep.fr/metiers" target="_blank" rel="noopener">le site de l’Onisep</a>. Lis, ferme, puis écris avec tes mots.</p>' }],
    corps: () => bloc('Ce que l’on y fait', ul(missions(), 'Un verbe et un geste|Un autre|Un troisième'), 'gros'),
    vide: () => !metier() && !missions().length, dire: ['Comment as-tu découvert ce métier ?', 'À quoi ressemble une journée ?', 'Avec qui travaille-t-on ?'] },
  etudes: { nom: 'Le chemin pour y arriver', seul: true, part: 'apres', but: 'Pour aller plus loin : ce n’est pas obligatoire en 4e.',
    champs: () => [{ type: 'choix', k: 'metier.niveau', l: 'Niveau d’études', options: () => NIVEAUX.map(n => [n.id, n.t]) }, { type: 'html', html: () => { const a = alerteVoie(); return a ? `<div class="retour mauvais" style="margin-top:0">${a}</div>` : ''; } }, T1('metier.diplome', 'Nom du diplôme <small>(si tu l’as trouvé)</small>')],
    corps: () => `<div class="dp-chemin"><div class="dp-rail"></div>${etudes().map((e, i, A) => `<div class="dp-etape ${i === A.length - 1 ? 'but' : ''}"><i></i><small>${esc(e[0])}</small><b>${e[1] ? esc(e[1]) : vt('', 'Le métier')}</b></div>`).join('')}</div>`,
    vide: () => !niveau(), dire: ['Quel bac ou quel CAP faut-il ?', 'Existe-t-il un autre chemin ?', 'Où pourrais-tu te former, près d’ici ?'] },
  avis: { nom: 'Ce métier et moi', seul: true, part: 'apres', but: 'Un avis honnête vaut mieux qu’un métier parfait.',
    champs: () => [Z('metier.plait', 'Ce qui me plaît'), Z('metier.difficile', 'Ce qui serait difficile pour moi')],
    corps: () => `<div class="dp-duo"><div class="dp-cote2"><h3>Ce qui me plaît</h3><p>${vt(S.metier.plait, 'Quelques mots')}</p></div><div class="dp-cote1"><h3>Ce qui serait difficile</h3><p>${vt(S.metier.difficile, 'Horaires, études, efforts…')}</p></div></div>`,
    vide: () => vide(S.metier.plait) && vide(S.metier.difficile), dire: ['Quel détail précis te plaît ?', 'Comment ferais-tu face à la difficulté ?'] },
  docs: { nom: 'Mon CV et ma lettre', seul: true, part: 'apres', but: 'Ils viennent de Mission CV. Pendant l’oral, un clic les agrandit.',
    champs: () => CVD ? [{ type: 'case', k: 'docs.cv', l: 'Montrer mon CV' }, { type: 'case', k: 'docs.lettre', l: 'Montrer ma lettre' }, { type: 'case', k: 'docs.masquer', l: 'Cacher mon adresse, mon téléphone et mon e-mail' }]
      : [{ type: 'html', html: () => '<p style="margin-bottom:14px">Ton CV n’est pas encore prêt. Il apparaîtra ici dès qu’il le sera.</p><a class="btn sec" href="mission-cv.html">Ouvrir Mission CV</a>' }],
    corps: () => { const m = CVD && CVD.modele; return `<div class="dp-docs">${cvDispo() ? `<div class="dp-page">${MCV.renderCV(cvPourDiapo(), m)}</div>` : ''}${lettreDispo() ? `<div class="dp-page">${MCV.renderLettre(lettrePourDiapo(), m)}</div>` : ''}${!cvDispo() && !lettreDispo() ? `<div class="dp-page dp-vide"></div><div class="dp-page dp-vide"></div><div class="dp-bloc"><p>${vt('', 'Ton CV et ta lettre viendront ici')}</p></div>` : `<div class="dp-bloc"><h3>J’ai écrit à</h3><p>${esc(net(CVD.projet.entreprise)) || 'une entreprise'}</p></div>`}</div>`; },
    vide: () => !cvDispo() && !lettreDispo(), dire: ['Quelle ligne de ton CV veux-tu montrer ? Pourquoi elle ?', 'Qu’est-ce qui a été le plus dur à écrire ?'] },
  /* — Pour finir — */
  fin: { nom: 'Ce que je retiens', seul: true, but: 'La dernière diapo reste affichée pendant les questions.',
    champs: () => [Z('conclusion.appris', 'Ce que mes années de collège m’ont appris sur moi'), { type: 'tags', k: 'conclusion.etapes', l: 'Mes prochaines étapes', max: 3, note: 'Un stage à trouver, une compétence à travailler, une personne à rencontrer…' }],
    corps: () => `<div class="dp-2 large">${bloc('', `<p class="dp-fort">${vt(S.conclusion.appris, 'Une idée, une seule')}</p>`)}${bloc('Et maintenant', ul(S.conclusion.etapes, 'Une prochaine étape'))}</div>`,
    vide: () => vide(S.conclusion.appris) && !S.conclusion.etapes.length, dire: ['Qu’est-ce qui a changé depuis la 6e ?', 'Quelle est ta toute prochaine étape ?', 'Remercie, puis attends les questions.'] },
  libre: { nom: 'Une diapo libre', image: 'droite', but: 'Un titre, peu de mots, une image.',
    titre: f => net(f.nom), champs: () => [T1('@nom', 'Le titre', { max: 40 }), Z('@phrase', 'Le texte', { max: 22 }), IMG()], corps: f => `<div class="dp-bloc gros"><p>${vt(f.phrase, 'Quelques mots')}</p></div>`,
    vide: f => vide(f.nom) && vide(f.phrase) && !f.img, dire: ['Pourquoi cette diapo compte-t-elle pour toi ?'] }
};
const FAMILLES = [['Ce que j’ai fait', ['frise', 'exp', 'engage', 'objet', 'photo', 'galerie', 'chiffre', 'citation', 'moi']], ['Ce que j’ai appris', ['disc', 'comp', 'obstacle', 'compare', 'coulisses', 'college', 'defi']], ['Et après', ['pistes', 'lycee', 'metier', 'etudes', 'avis', 'docs']], ['Ouvrir, conclure', ['plan', 'fin', 'libre']]];
const PARTS = { fait: 'Ce que j’ai vécu au collège', appris: 'Ce que j’y ai appris', apres: 'Et après' };
const DEPART = ['titre', 'plan', 'frise', 'exp', 'exp', 'disc', 'comp', 'coulisses', 'pistes', 'fin'];
const ANCIENNES = ['titre', 'plan', 'moi', 'college', 'defi', 'lycee', 'metier', 'etudes', 'avis', 'docs', 'fin']; // présentations commencées avant le choix des diapos

/* ══════════════ La suite de diapos : [{ id, t (type), f (réponses) }] ══════════════ */
const diapo = id => S.diapos.find(d => d.id === id);
const typeDe = id => TYPES[diapo(id).t];
const videDe = d => TYPES[d.t].vide(d.f, d);
function nouvelle(t) { let n = 1, id = t; if (!TYPES[t].seul) { while (S.diapos.some(d => d.id === t + n) || S.notes[t + n]) n++; id = t + n; } return { id, t, f: {} }; }
function assurerDiapos(charge) {
  if (Array.isArray(S.diapos) && S.diapos.length) S.diapos = S.diapos.filter(d => d && TYPES[d.t] && d.id).map(d => ({ id: d.id, t: d.t, f: d.f || {} }));
  else S.diapos = [];
  if (!S.diapos.length) {
    if (charge) { S.diapos = ANCIENNES.map(t => ({ id: t, t, f: {} })).filter(d => ['titre', 'plan', 'fin'].includes(d.t) || !videDe(d) || !vide(S.notes[d.id])); if (lireImage() && S.diapos.some(d => d.id === 'metier')) { const m = diapo('metier'); m.f.img = 'moi'; if (!MesImages.M['metier|img']) MesImages.poser('metier|img', lireImage()); } else if (charge.metier && charge.metier.credit && diapo('metier')) diapo('metier').f.img = 'moi';
      if (diapo('metier') && charge.metier) diapo('metier').f.credit = charge.metier.credit || '';
      if (diapo('titre')) diapo('titre').f.sujet = 'Mon projet d’orientation'; }
    else DEPART.forEach(t => S.diapos.push(nouvelle(t)));
  }
  if (!S.diapos.some(d => d.t === 'titre')) S.diapos.unshift({ id: 'titre', t: 'titre', f: {} });
}
const experiences = () => S.diapos.filter(d => TYPES[d.t].exp && !videDe(d));
const roleDe = d => Array.isArray(d.f.role) ? lignes(d.f, 'role').join(' ') : net(d.f.role);
const nomExp = d => net(d.f.nom) || TYPES[d.t].nom;
const plan = () => { const P = []; S.diapos.forEach(d => { const p = TYPES[d.t].part; if (p && !P.includes(p)) P.push(p); }); return P; };
const nomPartie = p => { const d = S.diapos.find(x => x.t === 'plan'); return d && net(d.f[p]) || PARTS[p]; };
const villeCollege = () => { const v = net(S.moi.ville); return v && !normalise(nomCollege()).includes(normalise(v)) ? v : ''; };
const listeDiapos = strict => S.diapos.filter(d => !(strict && videDe(d))).map(d => d.id);
const titreDiapo = id => { const d = diapo(id), T = TYPES[d.t]; return T.titre && T.titre(d.f) || T.nom; };
const notesDe = id => S.notes[id] || rappels(id).join('\n');

/* ══════════════ Dessin d'une diapo ══════════════ */
const STYLES = [['papier', 'Papier'], ['nuit', 'Nuit'], ['net', 'Bandeau'], ['affiche', 'Affiche'], ['toile', 'Toile'], ['musee', 'Galerie']];
const fonce = (h, k) => { const n = parseInt(h.slice(1), 16); return '#' + [n >> 16, (n >> 8) & 255, n & 255].map(v => Math.round(v * (1 - k)).toString(16).padStart(2, '0')).join(''); };
function couleurs() {
  const c = (MCV.COULEURS.find(x => x.id === S.theme) || MCV.COULEURS[2]).c, t = MCV.teinte, jaune = '#FFC94D';
  const base = { acc: c, plein: c, sur: '#FFFFFF', pale: t(c, .88), dessin: S.theme === 'encre' ? '#FFC145' : t(c, .45) };
  if (S.modele === 'nuit') { const a = S.theme === 'encre' ? jaune : t(c, .62); return { ...base, acc: a, plein: a, sur: '#151C36', pale: '#28345E', dessin: a }; }
  if (S.modele === 'affiche') return { ...base, fond: c, acc: jaune, plein: jaune, sur: '#1A1A1A', pale: fonce(c, .28), trait: t(c, .3), dessin: jaune };
  if (S.modele === 'toile') return { ...base, pale: '#FFFFFF' };
  return base;
}
const varsDiapo = () => Object.entries(couleurs()).map(([k, v]) => `--${k}:${v}`).join(';');
function diapoHTML(id, n) {
  const d = diapo(id), T = TYPES[d.t], f = d.f, im = T.image && f.img ? 'im-' + T.image : T.image === 'gauche' ? 'im-gauche' : '', tete = `<section class="dp ${S.modele} t-${d.t} ${im} ${T.nu ? 'nu' : ''} ${T.special ? 'une' : ''}" data-id="${id}" style="${varsDiapo()}">`;
  const image = im ? cadre(f, d, 'img', 'cote') : T.fond ? (f.img ? cadre(f, d, 'img', 'plein') : '') : '';
  if (T.special) return `${tete}${image}${T.special(f)}</section>`;
  const part = T.part ? nomPartie(T.part) : '', sous = T.sous && T.sous(f);
  return `${tete}${image}${T.nu ? '' : `<div class="dp-tete">${part ? `<span class="dp-part">${esc(part)}</span>` : ''}<h2>${esc(titreDiapo(id))}</h2>${sous ? `<p class="dp-quand">${esc(sous)}</p>` : ''}</div>`}
    <div class="dp-corps">${T.corps(f, d)}</div>${T.fond ? '' : `<div class="dp-pied"><span>${esc(nomComplet())}</span><span>${n || ''}</span></div>`}</section>`;
}
/* La plus grande taille de texte qui tient sur la diapo */
function ajusterDiapo(dp) {
  dp.querySelectorAll('.cvp,.lmp').forEach(p => MCV.ajuster(p));
  dp.classList.remove('casse'); // on réduit d'abord ; un mot n'est coupé qu'en dernier recours
  const h = dp.querySelector('h1,h2'); if (h) { h.style.fontSize = ''; let px = parseFloat(getComputedStyle(h).fontSize); const maxH = h.tagName === 'H1' ? 380 : px * 1.25;
    while (px > 26 && (h.scrollWidth > h.clientWidth + 1 || h.offsetHeight > maxH)) { px -= 3; h.style.fontSize = px + 'px'; if (px < 45 && h.offsetHeight <= 110 && h.scrollWidth <= h.clientWidth + 1) break; } }
  const c = dp.querySelector('.dp-corps'); if (!c) { dp.classList.add('casse'); return; }
  const q = dp.querySelector('.dp-tete'); if (q) c.style.top = Math.max(216, q.offsetTop + q.offsetHeight + 26) + 'px';
  let k = 1.25; c.style.setProperty('--k', k);
  const B = [...c.querySelectorAll('.dp-temps,.dp-marche,.dp-cote1,.dp-cote2,.dp-comp,.dp-piste,.dp-centre,.dp-mat,.dp-an')], deb = e => e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1, depasse = () => deb(c) || B.some(deb);
  while (k > .5 && depasse()) { k = Math.round((k - .05) * 100) / 100; c.style.setProperty('--k', k); }
  dp.dataset.k = k;
  if (depasse() || h && h.scrollWidth > h.clientWidth + 1) dp.classList.add('casse');
}
function poserDiapo(z, id, largeur) {
  const L = listeDiapos(false), k = largeur / 1280; z.style.width = largeur + 'px'; z.style.height = Math.round(720 * k) + 'px';
  z.innerHTML = diapoHTML(id, L.indexOf(id) + 1); const d = z.firstElementChild; d.style.transform = `scale(${k})`; ajusterDiapo(d); return d;
}
/* Trop de texte pour le fond de la salle ? */
function tropPlein(id, dp) { const n = mots([...dp.querySelectorAll('.dp-corps')].map(e => { const c = e.cloneNode(true); c.querySelectorAll('.dp-vide,.dp-docs').forEach(x => x.remove()); return c.textContent.replace(/([a-zé.])([A-ZÉÀ])/g, '$1 $2'); }).join(' ')), k = +dp.dataset.k || 1.25; return diapo(id).t === 'docs' ? '' : n > 45 ? `${n} mots sur cette diapo : le jury va lire au lieu de t’écouter. Vise 30.` : k < .7 ? 'Le texte est devenu petit : au fond de la salle, on ne lira pas. Raccourcis.' : ''; }

/* L'élève imaginaire des exemples (choix des diapos, accueil) */
function EXEMPLE() {
  const e = etatNeuf(); e.modele = S ? S.modele : 'papier'; e.theme = S ? S.theme : 'encre'; Object.assign(e.moi, { prenom: 'Noé', nom: 'Exemple', qualites: ['Curieux', 'Patient'], loisirs: ['Escalade', 'Dessin'] });
  Object.assign(e.college, { matieres: ['SVT', 'Technologie'], pourquoi: 'Observer, puis fabriquer', fierte: 'Parler devant 200 élèves', ameliorer: 'Lever la main plus souvent' });
  Object.assign(e.lycee, { voies: ['pro', 'gt'], pourquoi: 'J’aime les ateliers' }); Object.assign(e.metier, { nom: 'Paysagiste', missions: ['Dessiner un jardin', 'Choisir les plantes', 'Diriger un chantier'], niveau: 'bac2', plait: 'Travailler dehors', difficile: 'Le froid, l’hiver' }); Object.assign(e.conclusion, { appris: 'J’apprends mieux quand je fabrique', etapes: ['Trouver mon stage'] });
  const F = { frise: { r: [{ q: '6e', t: 'Le voyage en Bretagne' }, { q: '5e', t: 'Le club théâtre' }, { q: '4e', t: 'Le potager du collège', f: true }] },
    exp: { nom: 'Le potager du collège', quand: '4e, avec le club nature', avant: 'Un coin de cour vide', role: 'J’ai dessiné le plan et mesuré le terrain', apres: 'Douze bacs plantés', disc: ['Mathématiques'], comp: 'Travailler en équipe', img: 'p:foret' },
    engage: { nom: 'Délégué de classe', quand: 'Depuis septembre', role: ['Écouter chacun', 'Préparer le conseil'], comp: 'Prendre la parole', img: 'd:aider' }, objet: { nom: 'Mon nichoir', quand: 'En bois, pour les mésanges', role: ['Dessiner le patron', 'Scier et poncer', 'Assembler'], disc: ['Technologie'], img: 'p:bois' },
    photo: { img: 'p:escalade', phrase: 'Dix mètres de haut, et le vertige.' }, galerie: { nom: 'Trois jours en Bretagne', img: 'p:port', img2: 'p:mer', img3: 'p:baleine', l1: 'Le port', l2: 'La grève', l3: 'Le muséum' }, chiffre: { n: '340', u: 'kilos', phrase: 'de papier recyclé en un an' }, citation: { phrase: 'On ne joue pas pour soi, on joue pour l’équipe.', qui: 'Mon entraîneur, en 5e', img: 'd:elan' },
    disc: { nom: 'Le potager', r: [{ m: 'Mathématiques', c: 'calculer les surfaces' }, { m: 'SVT', c: 'choisir les plantes' }, { m: 'Français', c: 'écrire les panneaux' }] }, comp: { comp: 'Prendre la parole', preuve: 'J’ai présenté notre projet au principal', res: 'mon oral de 3e' },
    obstacle: { avant: 'Les semis ont gelé', role: 'J’ai construit un châssis', apres: 'Tout a repoussé', disc: ['Technologie'] }, compare: { nom: 'Parler devant la classe', a: 'Je lisais ma feuille', b: 'Je regarde les gens' }, coulisses: { a: 'Trois moments sur dix', b: 'Des photos à moi', c: 'Quatre fois, devant ma sœur', comp: 'M’organiser, tenir un délai' },
    pistes: { r: [{ p: 'Paysagiste', a: 'Travailler dehors' }, { p: 'Menuisier', a: 'Créer de mes mains' }], hesite: true }, libre: { nom: 'Mon carnet', phrase: 'J’y dessine tout ce que je vois.', img: 'd:lire' }, titre: { img: 'p:cour' }, metier: { img: 'd:plante' } };
  e.diapos = Object.keys(TYPES).map(t => ({ id: t, t, f: F[t] || {} })); return e;
}
const avecExemple = f => { const g = S; try { S = EXEMPLE(); return f(); } finally { S = g; } };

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
if (document.fonts) document.fonts.addEventListener('loadingdone', () => document.querySelectorAll('#app .dp').forEach(ajusterDiapo));
function afficher() {
  surRedim = null; app.oninput = app.onclick = app.onchange = app.onkeydown = null; document.body.classList.remove('plein'); dessinerEtapes();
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
  surRedim = () => avecExemple(() => { S.modele = 'papier'; S.theme = 'sapin'; poserDiapo($('.ecran'), 'exp', $('.scene').clientWidth); }); surRedim();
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
  if (!STYLES.some(m => m[0] === S.modele)) S.modele = 'papier';
  if (!MCV.COULEURS.some(m => m.id === S.theme)) S.theme = 'encre';
  if (!TRANSITIONS.some(t => t[0] === S.transition)) S.transition = 'aucune';
  chargerCV(); if (mode === 'lecture') MesImages.M = {}; else await MesImages.ouvrir(code);
  assurerDiapos(candidats[0]); Object.keys(MesImages.M).forEach(k => { if (!S.diapos.some(d => k.startsWith(d.id + '|'))) MesImages.poser(k); }); // images de diapos retirées
  if (mode !== 'lecture') { preremplir(); if (neuf && CVD) toast('Ton CV est retrouvé : il aura sa diapo.'); }
  if (S.moi.prenom && mode !== 'essai') S = MCVFB.remettreNoms(S, S.moi);
  afficher();
}

/* ══════════════ Mes diapos et mes notes : à gauche j'écris, à droite je vois ══════════════ */
let voirMob = false;
const enNotes = () => S.etape === 'notes';
const idCourant = () => { const L = listeDiapos(enNotes()); return L.includes(S.ou) ? S.ou : L[0]; };
/* Ce que l'élève a écrit pour relier son expérience au collège : dit à voix haute, jamais affiché */
const rappels = id => { const f = diapo(id).f, R = []; if (!TYPES[diapo(id).t].exp) return R; if (!vide(f.comment)) R.push((f.disc && f.disc.length ? f.disc.join(', ') + ' : ' : '') + net(f.comment)); if (!vide(f.preuve)) R.push((f.comp ? f.comp + ' : ' : '') + net(f.preuve)); return R; };
function vueDiapos() {
  document.body.classList.add('plein'); voirMob = false; listeLycees(); const N = enNotes();
  const o = (a, i, t) => `<button class="icone-b" data-op="${a}" title="${t}" aria-label="${t}">${ic(i)}</button>`;
  app.innerHTML = `<main class="atelier oral"><section class="gauche" id="gauche"></section><section class="droite"><div class="outils"><span class="muet" id="num"></span>${N ? '' : o('gauche', 'arrow-left', 'Avancer cette diapo dans l’ordre') + o('droite', 'arrow-right', 'Reculer cette diapo dans l’ordre') + o('copie', 'copy', 'Copier cette diapo') + o('retire', 'trash', 'Retirer cette diapo')}<button class="lien pousse" id="b-style" style="padding:0 10px" aria-label="Changer le style">${ic('palette')}<span class="t">Style</span></button><button class="icone-b" id="b-voir" title="Voir en plein écran" aria-label="Voir en plein écran">${ic('corners-out')}</button></div>
      <div class="vue"><div class="ecran" id="ecran"></div><p class="deborde cache" id="trop"></p><div class="pellicule" id="pellicule"></div></div></section></main>
    <nav class="bas-mob" aria-label="Affichage" id="bas"></nav>`;
  $('#b-style').onclick = choisirStyle; $('#b-voir').onclick = () => lancer(listeDiapos(true).indexOf(idCourant()));
  $('.outils').addEventListener('click', e => { const x = e.target.closest('[data-op]'); if (x) operer(x.dataset.op); });
  const P = $('#pellicule'); let tire = null;
  P.onclick = e => { if (e.target.closest('.plus-d')) return palette(); const x = e.target.closest('[data-p]'); if (x) allerDiapo(x.dataset.p, true); };
  if (!N) { // glisser une vignette pour changer l'ordre (à la souris ; les flèches font la même chose au doigt)
    P.ondragstart = e => { const x = e.target.closest('[data-p]'); if (!x || diapo(x.dataset.p).t === 'titre') return e.preventDefault(); tire = x.dataset.p; e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', ''); };
    P.ondragover = e => { const x = e.target.closest('[data-p]'); P.querySelectorAll('.ici').forEach(y => y.classList.remove('ici')); if (tire && x) { e.preventDefault(); if (x.dataset.p !== tire) x.classList.add('ici'); } };
    P.ondragend = () => { tire = null; P.querySelectorAll('.ici').forEach(y => y.classList.remove('ici')); };
    P.ondrop = e => { const x = e.target.closest('[data-p]'); if (!tire || !x || x.dataset.p === tire) return; e.preventDefault(); const D = S.diapos, k0 = D.findIndex(d => d.id === tire), k1 = D.findIndex(d => d.id === x.dataset.p), [d] = D.splice(k0, 1); D.splice(Math.max(1, k1), 0, d); S.ou = tire; tire = null; sauver(); dessinerGauche(); dessinerDroite(true); };
  }
  $('#bas').onclick = e => { const x = e.target.closest('button'); if (x) { voirMob = x.dataset.v === '1'; basMob(); dessinerDroite(true); window.scrollTo(0, 0); } };
  basMob(); dessinerGauche(); dessinerDroite(true); surRedim = () => dessinerDroite(true);
}
function basMob() { app.querySelector('.atelier').classList.toggle('voir', voirMob); $('#bas').innerHTML = `<button data-v="0" class="${voirMob ? '' : 'actif'}">Écrire</button><button data-v="1" class="${voirMob ? 'actif' : ''}">${enNotes() ? 'La diapo' : 'Les diapos'}</button>`; }
function allerDiapo(id, garderVue) { S.ou = id; if (!garderVue) voirMob = false; sauver(); basMob(); dessinerGauche(); dessinerDroite(true); if (!garderVue) window.scrollTo(0, 0); }
function operer(a) {
  const D = S.diapos, id = idCourant(), i = D.findIndex(d => d.id === id), d = D[i];
  if (a === 'gauche' || a === 'droite') { const j = i + (a === 'gauche' ? -1 : 1); if (j < 1 || j >= D.length || !i) return; D.splice(i, 1); D.splice(j, 0, d); }
  if (a === 'copie') { const n = nouvelle(d.t); n.f = JSON.parse(JSON.stringify(d.f)); D.splice(i + 1, 0, n); if (S.notes[id]) S.notes[n.id] = S.notes[id]; ['img', 'img2', 'img3'].forEach(s => { if (MesImages.M[id + '|' + s]) MesImages.poser(n.id + '|' + s, MesImages.M[id + '|' + s]); }); S.ou = n.id; toast('Diapo copiée.'); }
  if (a === 'retire') { D.splice(i, 1); S.ou = D[Math.min(i, D.length - 1)].id; toast('Diapo retirée.', 'Annuler', () => { S.diapos.splice(i, 0, d); S.ou = id; sauver(); if ($('#pellicule')) { dessinerGauche(); dessinerDroite(true); } }); }
  sauver(); dessinerGauche(); dessinerDroite(true);
}
function dessinerDroite(tout) {
  const id = idCourant(), v = $('.vue'), N = enNotes(), L = listeDiapos(N); if (!v || !v.clientWidth) return;
  const cs = getComputedStyle(v), dp = poserDiapo($('#ecran'), id, Math.min(1000, v.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), Math.max(300, (window.innerHeight - 250) * 16 / 9)));
  const i = L.indexOf(id), t = tropPlein(id, dp), d = diapo(id); $('#num').innerHTML = `<span class="t">Diapo </span>${i + 1}<span class="t"> sur </span><span class="b">/</span>${L.length}`; $('#trop').textContent = t; $('#trop').classList.toggle('cache', !t);
  app.querySelectorAll('[data-op]').forEach(b => { const a = b.dataset.op; b.disabled = d.t === 'titre' || a === 'gauche' && i < 2 || a === 'droite' && i === L.length - 1 || a === 'copie' && !!TYPES[d.t].seul; });
  if (!tout) { const m = $(`#pellicule [data-p="${id}"]`); if (m) { m.classList.toggle('blanche', videDe(d)); poserDiapo(m.firstElementChild, id, 148); } return; }
  $('#pellicule').innerHTML = L.map((x, k) => `<button data-p="${x}" ${N ? '' : 'draggable="true"'} class="${x === id ? 'actif' : ''} ${videDe(diapo(x)) ? 'blanche' : ''}" aria-label="Diapo ${k + 1} : ${esc(titreDiapo(x))}"><span class="ecran"></span>${N && !vide(S.notes[x]) ? ic('note-pencil') : ''}</button>`).join('') + (N ? '' : `<button class="plus-d">${ic('plus')}Ajouter</button>`);
  $('#pellicule').querySelectorAll('[data-p]').forEach(b => poserDiapo(b.firstElementChild, b.dataset.p, 148));
}
function dessinerGauche() {
  const g = $('#gauche'), N = enNotes(), L = listeDiapos(N), id = idCourant(), i = L.indexOf(id), dd = diapo(id), d = TYPES[dd.t], y = g.dataset.id === id + N ? (g.querySelector('.defile') || {}).scrollTop : 0;
  const C = N ? [] : [...d.champs(dd.f)].sort((a, b) => (b.type === 'reprise') - (a.type === 'reprise')), R = rappels(id); g.dataset.id = id + N;
  g.innerHTML = `<div class="defile"><div class="pas">${L.map(x => `<button data-p="${x}" class="${x === id ? 'actif' : (N ? !vide(S.notes[x]) : !videDe(diapo(x))) ? 'fait' : ''}" title="${esc(titreDiapo(x))}" aria-label="${esc(titreDiapo(x))}"></button>`).join('')}</div>
    <p class="surtitre">${d.part ? esc(nomPartie(d.part)) : N ? 'Mes notes' : 'Mes diapos'}</p><h1>${esc(N ? titreDiapo(id) : d.nom)}</h1>
    ${N ? `<p class="but">Note des mots, pas des phrases : tu parleras mieux si tu ne peux pas lire.</p>${R.length ? `<div class="lien-col"><h2>À dire, tu l’as déjà écrit</h2>${R.map(x => `<p>${esc(x)}</p>`).join('')}<button class="btn sec petit" data-rappel="1">Mettre dans mes mots</button></div>` : ''}<h2 style="font-size:18px;margin-bottom:6px">Pour trouver quoi dire</h2><ul class="pistes">${d.dire.map(q => `<li>${esc(q)}</li>`).join('')}</ul>
        <label class="ch">Mes mots pour cette diapo<textarea data-note="${id}" rows="6">${esc(S.notes[id] || '')}</textarea></label><p class="compteur" id="cn"></p>`
      : `<p class="but">${esc(d.but)}</p>${C.map(champHTML).join('')}<button class="lien" data-ajouter="1">${ic('plus')} Ajouter une diapo après celle-ci</button>`}</div>
    <div class="pied"><button class="btn sec" data-va="-1" ${i || N ? '' : 'disabled'}>${ic('arrow-left')} ${i || !N ? 'Précédente' : 'Mes diapos'}</button><button class="btn" data-va="1">${i < L.length - 1 ? 'Suivante' : N ? 'Répéter' : 'Écrire mes notes'} ${ic('arrow-right')}</button></div>`;
  if (y) g.querySelector('.defile').scrollTop = y;
  majLong();
  const change = redess => { sauver(); if (redess) dessinerGauche(); clearTimeout(tDoc); tDoc = setTimeout(() => dessinerDroite(false), redess ? 0 : 160); };
  g.oninput = e => { const D = e.target.dataset; if (D.note) { S.notes[D.note] = e.target.value; majLong(); return change(); } if (D.k && e.target.tagName !== 'SELECT') { ecrire(D.k, e.target.type === 'checkbox' ? e.target.checked : e.target.value); majLong(); change(); } };
  g.onchange = e => { const D = e.target.dataset; if (e.target.tagName !== 'SELECT') return; if (D.ajoutDisc) { const L = dd.f.disc = dd.f.disc || []; if (e.target.value && !L.includes(e.target.value)) L.push(e.target.value); return change(true); } ecrire(D.k, e.target.value); change(D.k === '@comp'); };
  g.onkeydown = e => { if (e.key === 'Enter' && e.target.dataset.tag) { e.preventDefault(); tag(e.target.dataset.tag, e.target.value); } };
  function tag(k, v) { v = net(v); const L = lire(k), c = C.find(x => x.k === k), inp = g.querySelector(`[data-tag="${k}"]`); if (!v) return inp.focus(); if (L.length >= c.max) return toast(`${c.max} au maximum : retires-en un d’abord.`); if (!L.some(x => normalise(x) === normalise(v))) L.push(maj(v)); change(true); const n = g.querySelector(`[data-tag="${k}"]`); if (n) n.focus(); }
  g.onclick = e => {
    const b = e.target.closest('button'); if (!b) return; const D = b.dataset;
    if (D.p) return allerDiapo(D.p);
    if (D.va) { const n = i + +D.va; if (n < 0) return aller('diapos'); if (n >= L.length) { S.ou = ''; return aller(N ? 'repeter' : 'notes'); } return allerDiapo(L[n]); }
    if (D.ajouter) return palette();
    if (D.rappel) { S.notes[id] = [net(S.notes[id])].concat(R.filter(x => !(S.notes[id] || '').includes(x))).filter(Boolean).join('\n'); return change(true); }
    if (D.tagOk) return tag(D.tagOk, g.querySelector(`[data-tag="${D.tagOk}"]`).value);
    if (D.sugg) { const L = lire(D.sugg), j = L.indexOf(D.v); if (j >= 0) { L.splice(j, 1); return change(true); } return tag(D.sugg, D.v); }
    if (D.retire) { const [k, j] = D.retire.split('|'); lire(k).splice(+j, 1); return change(true); }
    if (D.choix) { ecrire(D.choix, lire(D.choix) === D.v ? '' : D.v); return change(true); }
    if (D.voie) { const L = S.lycee.voies, j = L.indexOf(D.voie); if (j >= 0) L.splice(j, 1); else { L.push(D.voie); if (L.length > 2) L.shift(); } return change(true); }
    if (D.rplus) { dd.f.r = rangees(dd.f, +D.rplus); dd.f.r.push({}); change(true); const n = g.querySelector(`[data-k="@r.${dd.f.r.length - 1}.${D.col}"]`); if (n) n.focus(); return; }
    if (D.etoile) { dd.f.r = rangees(dd.f, +D.etoile + 1); dd.f.r.forEach((x, k) => { x.f = k === +D.etoile && !x.f; }); return change(true); }
    if (D.rmoins) { dd.f.r.splice(+D.rmoins, 1); return change(true); }
    if (D.img) return choisirImage(id, D.img, () => change(true));
    if (D.imgx) { delete dd.f[D.imgx]; MesImages.poser(id + '|' + D.imgx); return change(true); }
    if (D.reprise) { const x = diapo(D.reprise).f; if (dd.t === 'disc') { dd.f.nom = net(x.nom); dd.f.r = (x.disc || []).slice(0, 4).map((m, k) => ({ m, c: k ? '' : net(x.comment) })); } else { dd.f.comp = x.comp; dd.f.preuve = net(x.preuve); } return change(true); }
  };
}
const rangees = (f, min) => { const R = (f.r || []).map(x => x || {}); while (R.length < min) R.push({}); return R; };

/* ══════════════ Ajouter une diapo ══════════════ */
function palette() {
  const la = t => TYPES[t].seul && S.diapos.find(d => d.t === t), v = document.createElement('div'); v.className = 'palette'; v.setAttribute('role', 'dialog'); v.setAttribute('aria-modal', 'true');
  v.innerHTML = `<div class="pal-t"><h2>Quelle diapo veux-tu ajouter ?</h2><button class="icone-b" data-x aria-label="Fermer">${ic('x')}</button></div><div class="pal-c">${FAMILLES.map(F => `<h3>${F[0]}</h3><div class="pal-g">${F[1].map(t => `<button data-t="${t}" class="${la(t) ? 'deja' : ''}"><span class="ecran"></span><b>${esc(TYPES[t].nom)}</b>${la(t) ? '<small>Déjà dans ton diaporama</small>' : ''}</button>`).join('')}</div>`).join('')}</div>`;
  document.body.appendChild(v); const dessine = () => avecExemple(() => v.querySelectorAll('[data-t]').forEach(b => poserDiapo(b.firstElementChild, b.dataset.t, b.clientWidth))); dessine();
  if (document.fonts) document.fonts.ready.then(() => v.isConnected && v.querySelectorAll('.dp').forEach(ajusterDiapo));
  const avant = surRedim, fermer = () => { v.remove(); surRedim = avant; }; surRedim = dessine; v.querySelector('[data-x]').focus();
  v.addEventListener('keydown', e => { if (e.key === 'Escape') fermer(); });
  v.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; fermer(); if (!b.dataset.t) return; const t = b.dataset.t, deja = la(t); if (deja) return allerDiapo(deja.id);
    const n = nouvelle(t), i = S.diapos.findIndex(d => d.id === idCourant()); S.diapos.splice(S.diapos[i].t === 'fin' && t !== 'fin' ? Math.max(1, i) : i + 1, 0, n); allerDiapo(n.id); });
}
/* ══════════════ Choisir une image ══════════════ */
function choisirImage(id, slot, apres) {
  const v = modale(`<h2>Choisis une image</h2><label class="btn" style="cursor:pointer">${ic('image')} Prendre une image à moi<input type="file" accept="image/*" hidden></label>
    <p class="muet" style="margin:10px 0 22px;font-size:15px">Elle reste sur cet appareil : ton professeur ne la voit pas en ligne. Si l’on reconnaît quelqu’un, demande-lui d’abord son accord.</p>
    <h3>Dessins</h3><div class="im-g">${DESSINS.map(x => `<button data-r="d:${x[0]}" title="${x[1]}" aria-label="${x[1]}"><img src="orientation-images/dessins/${x[0]}.svg" alt="" loading="lazy"></button>`).join('')}</div>
    <h3>Photos d’ambiance</h3><p class="muet" style="font-size:15px">Une photo à toi vaut toujours mieux.</p><div class="im-g">${PHOTOS.map(x => `<button data-r="p:${x[0]}" title="${x[1]}" aria-label="${x[1]}"><img src="orientation-images/photos/${x[0]}-p.jpg" alt="" loading="lazy"></button>`).join('')}</div>
    <div class="actions"><button class="btn sec" data-fermer>Fermer</button></div>`, true);
  const f = diapo(id).f;
  v.addEventListener('click', e => { const b = e.target.closest('[data-r]'); if (b) { f[slot] = b.dataset.r; MesImages.poser(id + '|' + slot); v.remove(); apres(); } });
  v.querySelector('input').onchange = async e => { try { const u = await reduireImage(e.target.files[0]); MesImages.poser(id + '|' + slot, u); f[slot] = 'moi'; v.remove(); if (MesImages.perdu) toast('Ce navigateur ne garde pas les images : télécharge ta présentation avant de fermer la page.'); apres(); } catch (x) { toast('Ce fichier n’est pas une image que je sais lire. Essaie en JPG ou en PNG.'); } };
}
let tDoc = null;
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
  if (c.type === 'img') { const f = diapo(idCourant()).f, x = f[c.slot], u = !x ? '' : x === 'moi' ? MesImages.M[idCourant() + '|' + c.slot] || '' : 'orientation-images/' + (x[0] === 'p' ? 'photos/' + x.slice(2) + '-p.jpg' : 'dessins/' + x.slice(2) + '.svg');
    return `<div class="ch">${c.l}<div class="im-l">${u ? `<img src="${esc(u)}" alt="">` : ''}<button class="btn sec petit" data-img="${c.slot}">${ic('image')} ${x ? 'Changer' : 'Choisir une image'}</button>${x ? `<button class="lien" data-imgx="${c.slot}">Retirer</button>` : ''}</div></div>${x === 'moi' && TYPES[diapo(idCourant()).t].image ? champHTML(T1('@credit', 'Qui a pris cette photo ? <small>(si ce n’est pas toi)</small>', { max: 40 })) : ''}`; }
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
/* ══════════════ Passage d'une diapo à l'autre ══════════════ */
const TRANSITIONS = [['aucune', 'Aucune'], ['fondu', 'Fondu'], ['glisse', 'Glissement'], ['balaye', 'Balayage']];
/* Joue une transition entre deux diapos déjà affichées. Recopiée telle quelle dans le fichier téléchargé.
   sens : 1 pour avancer, -1 pour revenir. fini est toujours appelé, même si l'élève passe déjà à la suivante. */
function passage(avant, apres, type, sens, fini) {
  var doux = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!avant || !apres || avant === apres || !apres.animate || doux || ['fondu', 'glisse', 'balaye'].indexOf(type) < 0) { fini(); return null; }
  var o = { duration: type === 'fondu' ? 350 : 420, easing: 'cubic-bezier(.3,0,.2,1)', fill: 'both' }, x = (sens < 0 ? -1 : 1) * avant.parentElement.clientWidth, L = [], pos = function (e, d) { var t = e.style.transform; return { transform: 'translateX(' + d + 'px)' + (t ? ' ' + t : '') }; };
  apres.style.zIndex = 2; avant.style.zIndex = 1;
  if (type === 'fondu') L.push(apres.animate([{ opacity: 0 }, { opacity: 1 }], o));
  if (type === 'glisse') { L.push(apres.animate([pos(apres, x), pos(apres, 0)], o)); L.push(avant.animate([pos(avant, 0), pos(avant, -x)], o)); }
  if (type === 'balaye') L.push(apres.animate([{ clipPath: sens < 0 ? 'inset(0 100% 0 0)' : 'inset(0 0 0 100%)' }, { clipPath: 'inset(0 0 0 0)' }], o));
  var clos = false, fin = function () { if (clos) return; clos = true; L.forEach(function (a) { a.cancel(); }); apres.style.zIndex = avant.style.zIndex = ''; fini(); };
  L[0].onfinish = fin; return fin; // appelé par la suite si l'on appuie vite : la transition s'arrête net
}
function choisirStyle() {
  const v = modale('<h2>Le style des diapos</h2><div class="styles"></div><h3 style="margin-bottom:10px">La couleur</h3><div class="nuancier"></div><h3 style="margin:22px 0 10px">Le passage d’une diapo à l’autre</h3><div class="trans"><div class="ecran" aria-hidden="true"></div><div class="choix"></div></div><div class="actions"><button class="btn" data-fermer>Garder ce choix</button></div>', true);
  const dessine = () => {
    const m = S.modele; v.querySelector('.styles').innerHTML = STYLES.map(s => `<button data-m="${s[0]}" class="${s[0] === m ? 'sel' : ''}"><span class="ecran"></span>${s[1]}</button>`).join('');
    v.querySelectorAll('[data-m]').forEach(b => { S.modele = b.dataset.m; avecExemple(() => poserDiapo(b.firstElementChild, 'exp', b.clientWidth)); }); S.modele = m;
    v.querySelector('.nuancier').innerHTML = MCV.COULEURS.map(c => `<button data-c="${c.id}" class="${c.id === S.theme ? 'sel' : ''}" style="--n:${c.c}" title="${c.nom}" aria-label="${c.nom}"></button>`).join('');
  };
  const Z0 = v.querySelector('.trans .ecran'), poseT = () => { const l = Z0.parentElement.clientWidth < 600 ? Math.min(300, Z0.parentElement.clientWidth) : 260; Z0.style.width = l + 'px'; Z0.style.height = l * .5625 + 'px'; Z0.innerHTML = avecExemple(() => ['frise', 'comp'].map(t => `<div class="tr-d">${diapoHTML(t, 1)}</div>`).join('')); [...Z0.children].forEach((x, i) => { x.firstElementChild.style.transform = `scale(${l / 1280})`; ajusterDiapo(x.firstElementChild); x.hidden = !!i; }); };
  const boutonsT = () => { v.querySelector('.trans .choix').innerHTML = TRANSITIONS.map(t => `<button data-tr="${t[0]}" class="${S.transition === t[0] ? 'sel' : ''}">${t[1]}</button>`).join(''); }; boutonsT(); poseT(); let tT = null;
  const montreT = () => { clearTimeout(tT); const [a, b] = Z0.children; const passe = (x, y, s) => { passage(x, y, S.transition, s, () => { x.hidden = true; }); y.hidden = false; }; if (a.hidden) poseT(); tT = setTimeout(() => { const [a, b] = Z0.children; passe(a, b, 1); tT = setTimeout(() => { if (Z0.isConnected) passe(b, a, -1); }, 1300); }, 150); };
  v.addEventListener('click', e => { const b = e.target.closest('[data-tr]'); if (b) { S.transition = b.dataset.tr; sauver(); boutonsT(); montreT(); } });
  dessine(); if (document.fonts) document.fonts.ready.then(() => v.querySelectorAll('.dp').forEach(ajusterDiapo)); v.addEventListener('click', e => { const b = e.target.closest('[data-m],[data-c]'); if (!b) return; if (b.dataset.m) S.modele = b.dataset.m; else S.theme = b.dataset.c; sauver(); dessine(); poseT(); dessinerDroite(true); });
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
function peser() { const z = $('#mesure'), R = []; listeDiapos(true).forEach(id => { z.innerHTML = diapoHTML(id, 1); const d = z.firstElementChild; ajusterDiapo(d); if (tropPlein(id, d)) R.push(id); }); z.innerHTML = ''; return R; }
function vueFinale() {
  const A = attendus(peser()), n = A.flatMap(x => x[1]).filter(x => !x.ok).length;
  app.innerHTML = `<main class="page"><div class="final"><div class="ecran" id="une"></div><div><h1>${n ? n > 4 ? 'Encore un peu de travail' : 'Presque au point' : 'Tu peux y aller'}</h1><p class="muet" style="margin:12px 0 20px">${n ? 'Regarde plus bas ce que le jury attend encore.' : 'Tout ce que le jury attend est là.'}</p>
      <button class="btn" data-f="presenter">${ic('presentation-chart')} Présenter en plein écran</button><p class="muet" style="margin-top:8px;font-size:15px">Le jury ne voit que les diapos. Touche N pour afficher tes notes.</p></div></div>
    <h2 class="t-controle">Ce que le jury attend</h2><div class="controles">${controle(A)}</div>${emporter()}</main>`;
  surRedim = () => poserDiapo($('#une'), S.diapos[0].id, $('.final').clientWidth > 800 ? ($('.final').clientWidth - 48) / 2 : $('.final').clientWidth); surRedim();
  app.onclick = e => { const b = e.target.closest('button'); if (!b) return; const D = b.dataset;
    if (D.aller === 'ajout') { const x = nouvelle(D.ou), f = S.diapos.findIndex(d => d.t === 'fin'), P = TYPES[D.ou].part, der = S.diapos.map(d => !!P && TYPES[d.t].part === P).lastIndexOf(true); S.diapos.splice(der > 0 ? der + 1 : f > 0 ? f : S.diapos.length, 0, x); S.ou = x.id; return aller('diapos'); }
    if (D.aller) { S.ou = D.ou || S.ou; return aller(D.aller); } actionsFinales(D.f); };
}
const emporter = () => `<h2 style="margin:40px 0 12px">Emporter ma présentation</h2><div class="emporter"><button data-f="pptx">${ic('presentation-chart')}<b>PowerPoint</b><span>Modifiable, notes comprises</span></button><button data-f="html">${ic('download-simple')}<b>Fichier à ouvrir partout</b><span>Sans Internet, sur clé USB</span></button><button data-f="notes">${ic('note-pencil')}<b>Fiche de notes</b><span>À imprimer, une page ou deux</span></button><button data-f="imp">${ic('printer')}<b>Diapos en PDF</b><span>Au cas où l’ordinateur boude</span></button></div>`;
function actionsFinales(f) { if (f === 'presenter') lancer(0); else if (f === 'pptx') enregistrerPptx(); else if (f === 'html') telecharger(); else if (f === 'notes') imprimer('notes'); else if (f === 'imp') imprimer('diapos'); }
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
  sauverMaintenant(); const P = await preparer(), boite = document.createElement('div'); boite.innerHTML = htmlLecteur(P.html, false); const R = boite.firstElementChild; document.body.appendChild(R);
  if (R.requestFullscreen) R.requestFullscreen().catch(() => {});
  lecteur(R, { notes: P.notes, debut: Math.max(0, debut || 0), transition: S.transition }, passage);
}

/* ══════════════ Préparation des diapos définitives ══════════════ */
/* Dessine toutes les diapos pour de bon (images chargées, tailles ajustées) dans une zone hors écran */
async function monter() {
  chargerCV(); await toutesImages();
  const L = listeDiapos(true), z = $('#mesure'); z.innerHTML = L.map((id, i) => diapoHTML(id, i + 1)).join('');
  await Promise.all([...z.querySelectorAll('img')].map(i => i.complete ? 0 : new Promise(ok => { i.onload = i.onerror = ok; })));
  if (document.fonts && document.fonts.ready) await Promise.race([document.fonts.ready, new Promise(ok => setTimeout(ok, 2500))]);
  const D = [...z.querySelectorAll(':scope > .dp')];
  D.forEach(d => { d.querySelectorAll('.dp-trou').forEach(t => { if (t.classList.contains('cote')) { d.classList.remove('im-gauche', 'im-droite'); t.remove(); } }); ajusterDiapo(d); });
  return { L, D, z };
}
async function preparer() {
  const { L, D, z } = await monter(), R = { ids: L, html: D.map(d => d.outerHTML), notes: L.map(notesDe) }; z.innerHTML = '';
  return R;
}
function htmlLecteur(html, autonome, titre) {
  const b = (a, i, t) => `<button type="button" data-l="${a}" title="${t}" aria-label="${t}">${ic(i)}</button>`;
  return `<div class="lect" tabindex="-1"><div class="lect-scene">${html.join('')}</div><div class="lect-prog"><i></i></div><div class="lect-notes"></div><div class="lect-chrono">0:00</div>
    <div class="lect-cmd"><span class="lect-n"></span>${b('prec', 'arrow-left', 'Précédente (flèche gauche)')}${b('suiv', 'arrow-right', 'Suivante (flèche droite)')}${b('notes', 'note-pencil', 'Mes notes (N)')}${b('chrono', 'timer', 'Chronomètre (C)')}${b('plein', 'corners-out', 'Plein écran (F)')}${autonome ? '' : b('fermer', 'x', 'Fermer (Échap)')}</div>
    <div class="lect-depart" ${autonome ? '' : 'hidden'}><h1>${esc(titre || 'Ma présentation')}</h1><p>Avance avec <kbd>→</kbd> ou un clic, reviens avec <kbd>←</kbd>. <kbd>N</kbd> affiche les notes, <kbd>F</kbd> le plein écran.</p><button type="button" data-l="demarrer">Commencer</button></div></div>`;
}

/* Le lecteur. Cette fonction ne dépend de rien d'autre : elle est recopiée telle quelle
   dans le fichier que l'élève télécharge. */
function lecteur(R, o, passage) {
  o = o || {};
  var q = function (s) { return R.querySelector(s); };
  var sc = q('.lect-scene'), D = [].slice.call(R.querySelectorAll('.lect-scene > .dp'));
  var i = 0, t0 = 0, horloge = null, tActif = null, ferme = false, x0 = null, fin = null, lance = false;
  function taille() {
    var k = Math.min(sc.clientWidth / 1280, sc.clientHeight / 720);
    D.forEach(function (d) { d.style.transform = 'translate(-50%,-50%) scale(' + k + ')'; });
  }
  function montrer(n) {
    if (fin) { fin(); fin = null; } // un appui rapide termine la transition en cours
    var de0 = i; i = Math.max(0, Math.min(D.length - 1, n));
    var pose = function () { D.forEach(function (d, j) { d.classList.toggle('vu', j === i); }); };
    if (!lance || !passage || de0 === i) pose(); else { D[i].classList.add('vu'); fin = passage(D[de0], D[i], o.transition, i - de0, pose); }
    q('.lect-n').textContent = (i + 1) + ' / ' + D.length;
    q('.lect-prog i').style.width = (100 * (i + 1) / D.length) + '%';
    var zn = q('.lect-notes'); zn.textContent = (o.notes && o.notes[i]) || 'Pas de notes pour cette diapo.'; zn.scrollTop = 0;
    fermerZoom();
  }
  function ecoule() { return t0 ? (Date.now() - t0) / 1000 : 0; }
  function fmt(s) { s = Math.floor(s); return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); }
  function tic() { var c = q('.lect-chrono'), s = ecoule(); c.textContent = fmt(s); }
  function demarrer() { q('.lect-depart').hidden = true; t0 = Date.now(); clearInterval(horloge); horloge = setInterval(tic, 500); tic(); montrer(o.debut || 0); lance = true; taille(); R.focus(); }
  function suivant() { if (!q('.lect-depart').hidden || i >= D.length - 1) return; montrer(i + 1); }
  function precedent() { montrer(i - 1); }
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
    else if (a === 'plein') plein(); else if (a === 'fermer') fermer(); else if (a === 'demarrer') demarrer();
  });
  document.addEventListener('keydown', touche);
  window.addEventListener('resize', taille);
  document.addEventListener('fullscreenchange', taille);
  montrer(0); taille();
  if (!o.autonome) demarrer();
  return { fermer: fermer };
}

/* ══════════════ Télécharger : un seul fichier qui s'ouvre partout ══════════════ */
const sujet = () => { const d = S.diapos.find(x => x.t === 'titre'); return d && net(d.f.sujet) || 'Mon parcours au collège'; };
const familles = () => S.modele === 'affiche' ? ['Bebas Neue', 'Barlow'] : S.modele === 'toile' ? ['Caveat Brush', 'Figtree'] : S.modele === 'musee' ? ['Playfair Display', 'DM Sans'] : ['Fraunces', 'Plus Jakarta Sans'];
async function telecharger() {
  const P = await preparer();
  const css = $('#css-diapos').textContent.replace('orientation-images/fond-toile.jpg', S.modele === 'toile' ? await enData(await (await fetch('orientation-images/fond-toile.jpg')).blob()) : 'data:,') + ($('#mcv-css') ? $('#mcv-css').textContent : '');
  const m = MCV.lireMise(CVD && CVD.modele).m, polices = await policesIntegrees(familles().concat(cvDispo() || lettreDispo() ? [m.fT, m.fB] : [])); // le fichier s'ouvre sans Internet
  const titre = sujet();
  const json = JSON.stringify({ notes: P.notes, autonome: true, transition: S.transition }).replace(/</g, '\\u003c');
  const page = `<!DOCTYPE html>
<html lang="fr"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(titre)}</title>
<style>${polices}
html,body{margin:0;height:100%;background:#0B1022}${css}</style></head>
<body>${htmlLecteur(P.html, true, titre)}
<script>(${lecteur.toString()})(document.querySelector('.lect'), ${json}, ${passage.toString()});<\/script>
</body></html>`;
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([page], { type: 'text/html;charset=utf-8' }));
  a.download = 'mon-oral' + (S.moi.prenom ? '-' + normalise(S.moi.prenom).replace(/ /g, '-') : '') + '.html';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  modale(`<h2>C’est téléchargé</h2><p>Le fichier <b>${esc(a.download)}</b> contient tes diapos et tes notes. Il s’ouvre d’un double-clic, même sans Internet. Télécharge-le de nouveau si tu changes quelque chose.</p><div class="actions"><button class="btn" data-fermer>Compris</button></div>`);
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
    // chaque bloc « latin » des polices utiles, avec l'adresse complète de son fichier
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
/* Une image recadrée exactement comme sur la diapo (PowerPoint n'a plus rien à rogner) */
async function imageCadree(e) {
  const m = /url\(["']?(data:[^"')]+)["']?\)/.exec(getComputedStyle(e).backgroundImage); if (!m) return '';
  try {
    const i = new Image(); await new Promise((ok, ko) => { i.onload = ok; i.onerror = ko; i.src = m[1]; });
    const ill = e.classList.contains('ill'), w = e.clientWidth, h = e.clientHeight, z = Math.min(2, 1920 / w), k = Math[ill ? 'min' : 'max'](w / i.naturalWidth, h / i.naturalHeight), c = document.createElement('canvas'); c.width = Math.round(w * z); c.height = Math.round(h * z);
    const x = c.getContext('2d'); x.scale(z, z); x.drawImage(i, (w - i.naturalWidth * k) / 2, (h - i.naturalHeight * k) / 2, i.naturalWidth * k, i.naturalHeight * k);
    return ill ? c.toDataURL('image/png') : c.toDataURL('image/jpeg', .85);
  } catch (x) { return ''; }
}
/* Transitions natives de PowerPoint : PptxGenJS ne sait pas les écrire, on les ajoute dans chaque diapo du fichier. */
const TRANS_PPT = { fondu: '<p:fade/>', glisse: '<p:push dir="l"/>', balaye: '<p:wipe dir="l"/>' };
async function livrerPptx(blob, nom) {
  const T = TRANS_PPT[S.transition];
  if (T) {
    const ms = S.transition === 'fondu' ? 350 : 420, zip = await window.JSZip.loadAsync(blob);
    const x = `<mc:AlternateContent xmlns:mc="http://schemas.openxmlformats.org/markup-compatibility/2006"><mc:Choice xmlns:p14="http://schemas.microsoft.com/office/powerpoint/2010/main" Requires="p14"><p:transition spd="fast" p14:dur="${ms}">${T}</p:transition></mc:Choice><mc:Fallback><p:transition spd="fast">${T}</p:transition></mc:Fallback></mc:AlternateContent>`;
    for (const f of Object.keys(zip.files).filter(f => /^ppt\/slides\/slide\d+\.xml$/.test(f))) zip.file(f, (await zip.file(f).async('string')).replace(/<\/p:clrMapOvr>/, m => m + x));
    blob = await zip.generateAsync({ type: 'blob', compression: 'DEFLATE', mimeType: 'application/vnd.openxmlformats-officedocument.presentationml.presentation' });
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nom; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
async function enregistrerPptx() {
  const v = modale('<h2>Je prépare le PowerPoint…</h2><p>Quelques secondes suffisent.</p>');
  try {
    if (!window.PptxGenJS) await chargerScript('pptxgenjs/pptxgen.bundle.js');
    const { L, D, z } = await monter(), images = new Map(); for (const e of z.querySelectorAll('.dp-im')) images.set(e, await imageCadree(e));
    const toile = S.modele === 'toile' ? await enData(await (await fetch('orientation-images/fond-toile.jpg')).blob()) : '';
    // images du CV et de la lettre
    const pages = new Map(), P = [...z.querySelectorAll('.dp-page > *')];
    if (P.length) {
      const m = MCV.lireMise(CVD && CVD.modele).m;
      const polices = await Promise.race([policesIntegrees([m.fT, m.fB, 'Source Sans 3'].filter(Boolean)), new Promise(ok => setTimeout(() => ok(''), 6000))]);
      for (const p of P) pages.set(p.parentElement, await pageEnImage(p, polices));
    }
    const pptx = new window.PptxGenJS();
    pptx.layout = 'LAYOUT_WIDE'; // 13,33 × 7,5 pouces : nos diapos de 1280 × 720 px à 96 px par pouce
    pptx.title = sujet(); pptx.author = nomComplet() || 'Élève'; pptx.company = 'Mathenlarge — Mission Oral';
    D.forEach((dp, i) => diapoVersPptx(pptx, dp, pages, notesDe(L[i]), images, toile));
    z.innerHTML = '';
    const nom = 'mon-oral' + (S.moi.prenom ? '-' + normalise(S.moi.prenom).replace(/ /g, '-') : '') + '.pptx';
    await livrerPptx(await pptx.write({ outputType: 'blob' }), nom);
    v.remove();
    modale(`<h2>PowerPoint enregistré</h2><p>Le fichier <b>${esc(nom)}</b> s’ouvre avec PowerPoint, LibreOffice ou Google Slides. Tout se modifie, et tes notes sont dans les commentaires.</p><p>Garde-le : il te resservira en 3e pour l’oral du brevet.</p><div class="actions"><button class="btn" data-fermer>Compris</button></div>`);
  } catch (e) {
    console.error(e); $('#mesure').innerHTML = ''; v.remove();
    modale('<h2>Le PowerPoint n’a pas pu être créé</h2><p>Vérifie ta connexion Internet et réessaie. En attendant, tu peux utiliser le fichier à ouvrir partout, ou les diapos en PDF.</p><div class="actions"><button class="btn" data-fermer>Fermer</button></div>');
  }
}
function diapoVersPptx(pptx, dp, pages, notes, images, toile) {
  dp.classList.add('plat'); // sans rotation, pour mesurer ; l'inclinaison des images est redonnée à PowerPoint
  const slide = pptx.addSlide(), o = dp.getBoundingClientRect(), PO = 1 / 96, PT = 0.75;
  const bo = r => ({ x: (r.left - o.left) * PO, y: (r.top - o.top) * PO, w: Math.max(r.width, 1) * PO, h: Math.max(r.height, 1) * PO });
  const fondDe = cs => { const c = coul(cs.backgroundColor); if (!c) return null; const a = opacite(cs.backgroundColor) * (+cs.opacity || 1); return a < 1 ? { color: c, transparency: Math.round((1 - a) * 100) } : { color: c }; };
  // polices présentes sur tous les ordinateurs ; le texte est très légèrement réduit pour ne jamais déborder
  const police = f => /^\W*Fraunces/i.test(f) ? ['Georgia', .9] : /^\W*Playfair/i.test(f) ? ['Georgia', .92] : /^\W*Bebas/i.test(f) ? ['Impact', .72] : /^\W*Caveat/i.test(f) ? ['Trebuchet MS', .84] : /^\W*Barlow/i.test(f) ? ['Arial', .87] : /^\W*Times/i.test(f) ? ['Times New Roman', .97] : /^\W*Courier/i.test(f) ? ['Courier New', .97] : ['Arial', .93];
  const style = cs => { const pf = police(cs.fontFamily), px = parseFloat(cs.fontSize), ls = parseFloat(cs.letterSpacing);
    const st = { fontFace: pf[0], fontSize: Math.round(px * PT * pf[1] * 2) / 2, color: coul(cs.color) || '000000', bold: (+cs.fontWeight || 400) >= 600, italic: cs.fontStyle === 'italic' };
    if (ls > 0) st.charSpacing = Math.round(ls * PT * 10) / 10;
    return st; };
  const enLigne = c => { const cs = getComputedStyle(c); return c.parentElement.classList.contains('dp-n') || cs.display === 'inline' && !coul(cs.backgroundColor); };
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
    const uneLigne = cs.whiteSpace === 'nowrap' || (lignes < 1.5 && !R.some(x => x.options.softBreakBefore) && (!!f || a.align !== 'left' || /^H[1-3]$/.test(el.tagName) || !!el.closest('.dp-ruban,.dp-pied')));
    const opt = Object.assign({ margin: 0, align: a.align, valign: a.valign, lineSpacingMultiple: interligne(cs), wrap: !uneLigne, fit: 'none' }, b);
    if (!uneLigne && a.align === 'left' && !f) { const q = el.parentElement, d = el === q.lastElementChild ? q.getBoundingClientRect().right - (parseFloat(getComputedStyle(q).paddingRight) || 0) - r.right : 0; opt.w += Math.max(d, 8) * PO; }
    if (el.classList.contains('dp-n')) Object.assign(opt, { valign: 'middle', lineSpacingMultiple: 1 });
    // // petite marge : un mot ne doit pas passer à la ligne pour un pixel
    if (el.parentElement.classList.contains('dp-pied')) { // pied de page : nom à gauche, numéro à droite
      const droite = el === el.parentElement.lastElementChild && el.parentElement.children.length > 1;
      opt.w = droite ? 2 : 8; if (droite) { opt.x = (r.right - o.left) * PO - 2; opt.align = 'right'; } opt.wrap = false;
    }
    if (f) { // texte sur un fond : la forme d'abord, puis le texte dans ses marges
      forme(r, cs, f, true); const m = k => parseFloat(cs['padding' + k]) || 0;
      Object.assign(opt, bo({ left: r.left + m('Left'), top: r.top + m('Top'), width: r.width - m('Left') - m('Right'), height: r.height - m('Top') - m('Bottom') }));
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
    if (el.classList.contains('dp-page')) { // CV ou lettre : image, sinon cadre à remplir
      const im = pages.get(el), b = bo(r);
      if (im) slide.addImage(Object.assign({ data: im }, b));
      else slide.addText('Insère ici une image de ton document', Object.assign({ shape: pptx.ShapeType.rect, fill: { color: 'FFFFFF' }, line: { color: 'B0B7C3', width: 1, dashType: 'dash' }, color: '8A93A3', fontFace: 'Arial', fontSize: 12, align: 'center', valign: 'middle' }, b));
      slide.addShape(pptx.ShapeType.rect, Object.assign({ fill: { type: 'none' }, line: { color: 'C8CFD8', width: .75 } }, b));
      return;
    }
    if (el.classList.contains('dp-im')) {
      const bd = parseFloat(cs.borderTopWidth) || 0, rot = parseFloat(cs.getPropertyValue('--rot')) || 0, b = bo(r), d = images.get(el), f = fondDe(cs), tour = rot ? { rotate: (rot + 360) % 360 } : {};
      if (bd || f) slide.addShape(pptx.ShapeType.rect, Object.assign({ fill: { color: bd ? coul(cs.borderTopColor) : f.color }, line: bd > 4 ? { color: 'D9D4C8', width: .75 } : { type: 'none' } }, tour, b));
      const dd = bo({ left: r.left + bd, top: r.top + bd, width: r.width - 2 * bd, height: r.height - 2 * bd });
      if (bd && f) slide.addShape(pptx.ShapeType.rect, Object.assign({ fill: f, line: { type: 'none' } }, tour, dd));
      if (d) slide.addImage(Object.assign({ data: d, altText: 'Image de la diapo' }, tour, dd));
      [...el.children].forEach(visite); return;
    }
    if (el.tagName === 'svg') { // traits du réseau
      el.querySelectorAll('line').forEach(l => { const [x1, y1, x2, y2] = ['x1', 'y1', 'x2', 'y2'].map(k => +l.getAttribute(k)), q = getComputedStyle(l);
        slide.addShape(pptx.ShapeType.line, { line: { color: coul(q.stroke) || '888888', width: parseFloat(q.strokeWidth) * PT }, flipV: y2 < y1, x: (r.left - o.left + Math.min(x1, x2)) * PO, y: (r.top - o.top + Math.min(y1, y2)) * PO, w: Math.abs(x2 - x1) * PO, h: Math.abs(y2 - y1) * PO }); });
      return;
    }
    if (el.tagName === 'UL') return liste(el);
    if (blocTexte(el)) return texte(el, cs, r);
    const f = fondDe(cs);
    if (el === dp) { if (toile && cs.backgroundImage !== 'none') slide.background = { data: toile }; else if (f) slide.background = { color: f.color }; }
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
    } else { // sans fond : contour complet, ou simple filet en haut ou en bas
      const h = parseFloat(cs.borderTopWidth) || 0, b = parseFloat(cs.borderBottomWidth) || 0, g = parseFloat(cs.borderLeftWidth) || 0, filet = (y, w, c) => { if (w && coul(c)) slide.addShape(pptx.ShapeType.rect, Object.assign({ fill: { color: coul(c) }, line: { type: 'none' } }, bo({ left: r.left, top: y, width: r.width, height: w }))); };
      if (h && g && coul(cs.borderTopColor)) slide.addShape(pptx.ShapeType.rect, Object.assign({ fill: { type: 'none' }, line: { color: coul(cs.borderTopColor), width: h * PT } }, bo(r)));
      else { filet(r.top, h, cs.borderTopColor); filet(r.bottom - b, b, cs.borderBottomColor); }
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
