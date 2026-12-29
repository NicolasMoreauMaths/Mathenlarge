/* ═══════════════════════════════════════════════════════════════
   Mission Oral — mon exposé d'orientation (mission-oral.html)

   L'élève répond à des questions simples (lui, son collège, le lycée
   qu'il envisage, un métier) ; la page les met en diapos. Il écrit ensuite ses notes,
   répète avec un chronomètre, puis s’entraîne aux questions du jury.
   Le CV et la lettre de la partie 2 de Mission CV sont repris tels quels.

   Données :
     - navigateur : localStorage « missionoral:v1:{code} » (+ « :image », jamais envoyée) ;
     - mode classe : champ « oral » du document /eleves/{code} (même code que Mission CV).
       Si les règles Firestore ne l'autorisent pas encore, le travail reste sur l'ordinateur.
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
  return { v: 1, etape: 'diapos', ou: '', theme: 'encre', modele: 'papier', cible: 5, jury: {},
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

const lire = chemin => chemin.split('.').reduce((o, k) => o == null ? '' : o[k], S);
function ecrire(chemin, val) { const p = chemin.split('.'), d = p.pop(); p.reduce((o, k) => o[k], S)[d] = val; }
const fem = () => S.moi.accord === 'f';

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

const PARTS = { P1: 'Moi et mon collège', P2: 'Après la 3e', P3: 'Un métier' };
const duCV = k => (CVD && CVD.cv[k] || []).map(net).filter(Boolean);
const nomJury = ['jury1', 'jury2', 'jury3'];

/* ══════════════ Les diapos ══════════════
   Chaque diapo : ses questions (champs), son contenu (corps), des pistes pour parler (dire). */
const vt = (v, t) => vide(v) ? `<span class="dp-vide">${esc(t)}</span>` : esc(net(v)).replace(/\n/g, '<br>');
const ul = (L, t) => L.length ? `<ul>${L.map(x => `<li>${esc(maj(x))}</li>`).join('')}</ul>` : `<ul class="dp-vide">${t.split('|').map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
const bloc = (h, corps, cls) => `<div class="dp-bloc ${cls || ''}"><h3>${esc(h)}</h3>${corps}</div>`;
const T1 = (k, l, plus) => Object.assign({ type: 'texte', k, l }, plus);
const Z = (k, l, plus) => Object.assign({ type: 'zone', k, l, max: 14 }, plus);
const quel = () => metier() || 'ce métier';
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
const DIAPOS = {
  titre: { titre: 'La première diapo', but: 'Ton nom et ton sujet, rien de plus.',
    champs: () => [{ rang: [T1('moi.prenom', 'Prénom'), T1('moi.nom', 'Nom')] }, { rang: [T1('moi.classe', 'Classe'), T1('moi.ville', 'Ville du collège')] }, T1('moi.college', 'Collège')],
    special: () => `<div class="dp-une"><h1>${vt(nomComplet(), 'Prénom Nom')}</h1><div class="dp-trait"></div><p class="dp-sous">Mon projet d’orientation</p></div><div class="dp-pied"><span>${esc([nomCollege() ? 'Collège ' + nomCollege() : '', net(S.moi.classe), net(S.moi.ville)].filter(Boolean).join(', '))}</span><span>${anneeScolaire()}</span></div>`,
    vide: () => false, dire: ['Bonjour, et qui es-tu ?', 'De quoi vas-tu parler ?'] },
  plan: { titre: 'Le plan', but: 'Elle se remplit toute seule. Elle dit au jury où tu vas.', champs: () => [],
    corps: () => `<div class="dp-plan">${[PARTS.P1, PARTS.P2, metier() ? 'Un métier : ' + metier() : PARTS.P3].map((t, i) => `<div class="dp-ligne"><b>${i + 1}</b><span>${esc(t)}</span></div>`).join('')}</div>`,
    vide: () => false, dire: ['Annonce tes trois parties, sans les lire.'] },
  moi: { titre: 'Qui je suis', part: PARTS.P1, but: 'Deux ou trois qualités que tu peux prouver, et ce que tu aimes vraiment.',
    champs: () => [{ type: 'tags', k: 'moi.qualites', l: 'Mes qualités', max: 3, cv: () => duCV('qualites') }, { type: 'tags', k: 'moi.loisirs', l: 'Ce que j’aime faire', max: 3, cv: () => duCV('loisirs') }],
    corps: () => `<div class="dp-2">${bloc('Mes qualités', ul(S.moi.qualites, 'Première qualité|Deuxième qualité'), 'gros')}${bloc('Ce que j’aime', ul(S.moi.loisirs, 'Un centre d’intérêt'), 'gros')}</div>`,
    vide: () => !S.moi.qualites.length && !S.moi.loisirs.length, dire: ['Quel moment prouve ta première qualité ?', 'Depuis quand fais-tu cela, et avec qui ?', 'Qu’est-ce que cela t’a appris ?'] },
  college: { titre: 'Mon collège', part: PARTS.P1, but: 'Ce qui te plaît, et ce que tu y fais en dehors des cours.',
    champs: () => [{ type: 'tags', k: 'college.matieres', l: 'Matières préférées', max: 3, sugg: MATIERES }, Z('college.pourquoi', 'Ce qui me plaît dans ces matières'), { type: 'tags', k: 'college.engagements', l: 'Club, rôle ou équipe <small>(si tu en as)</small>', max: 3 }],
    corps: () => `<div class="dp-2">${bloc('Mes matières', ul(S.college.matieres, 'Une matière|Une autre'), 'gros')}<div class="dp-pile">${bloc('Ce qui me plaît', `<p>${vt(S.college.pourquoi, 'Quelques mots')}</p>`)}${S.college.engagements.length ? bloc('Au collège, je participe', ul(S.college.engagements, '')) : ''}</div></div>`,
    vide: () => !S.college.matieres.length && vide(S.college.pourquoi), dire: ['Raconte un cours dont tu te souviens.', 'Qu’est-ce que tu sais faire maintenant grâce à cette matière ?'] },
  defi: { titre: 'Une réussite, un défi', part: PARTS.P1, but: 'Reconnaître ce qui reste difficile, c’est une force à l’oral.',
    champs: () => [Z('college.fierte', 'Une réussite au collège'), Z('college.ameliorer', 'Ce que je veux améliorer avant la 3e')],
    corps: () => `<div class="dp-2 filet">${bloc('Ma réussite', `<p>${vt(S.college.fierte, 'Un moment précis')}</p>`, 'gros')}${bloc('Mon défi', `<p>${vt(S.college.ameliorer, 'Ce que je veux améliorer')}</p>`, 'gros')}</div>`,
    vide: () => vide(S.college.fierte) && vide(S.college.ameliorer), dire: ['Que s’est-il passé, exactement ?', 'Quelle est la première chose que tu vas changer ?'] },
  lycee: { titre: 'Et après la 3e ?', part: PARTS.P2, but: 'Tu as le droit d’hésiter : dis entre quoi et quoi.',
    champs: () => [{ type: 'voies', k: 'lycee.voies', l: 'La voie que j’envisage <small>(deux si tu hésites)</small>' }, T1('lycee.precision', 'Une spécialité, un diplôme <small>(si tu sais)</small>'), { rang: [T1('lycee.nom', 'Un lycée', { liste: 'liste-lycees' }), T1('lycee.ville', 'Sa ville')] }, Z('lycee.pourquoi', 'Pourquoi cette voie'),
      { type: 'html', html: () => `<p class="muet">Pour vérifier : <a href="apres-la-3e.html" target="_blank" rel="noopener">les voies après la 3e</a>, <a href="lycees-autour.html" target="_blank" rel="noopener">les lycées autour de nous</a>.</p>` }],
    corps: () => `<div class="dp-2 large">${bloc(voies().length > 1 ? 'J’hésite entre' : 'J’envisage', `<p class="dp-fort">${voies().length ? voies().map(v => esc(v.t)).join('</p><p class="dp-fort">') : vt('', 'Une voie')}</p>${vide(S.lycee.precision) ? '' : `<p>${vt(S.lycee.precision)}</p>`}`)}<div class="dp-pile">${bloc('Pourquoi', `<p>${vt(S.lycee.pourquoi, 'Une raison qui te ressemble')}</p>`)}${vide(S.lycee.nom) ? '' : bloc('Un lycée', `<p>${esc(net(S.lycee.nom))}${villeLycee() ? ', ' + esc(villeLycee()) : ''}</p>`)}</div></div>`,
    vide: () => !voies().length && vide(S.lycee.pourquoi), dire: ['Comment préfères-tu apprendre : en classe, en atelier, en entreprise ?', 'Qu’as-tu vu ou lu sur ce lycée ?', 'Si tu hésites, qu’est-ce qui t’aidera à choisir ?'] },
  metier: { titre: () => maj(metier()) || 'Un métier', part: PARTS.P3, but: 'Pas forcément le tien : un métier que tu as exploré.',
    champs: () => [T1('metier.nom', 'Le métier', CVD && !vide(CVD.projet.poste) ? { note: 'Dans Mission CV, ton projet parlait de : ' + net(CVD.projet.poste) } : {}), { type: 'lignes', k: 'metier.missions', l: 'Trois choses que l’on y fait <small>(commence par un verbe)</small>' }, { type: 'image' },
      { type: 'html', html: () => '<p class="muet">Une source sûre : <a href="https://www.onisep.fr/metiers" target="_blank" rel="noopener">le site de l’Onisep</a>. Lis, ferme, puis écris avec tes mots.</p>' }],
    corps: () => { const im = lireImage(); return `<div class="${im ? 'dp-2 large' : ''}">${bloc('Ce que l’on y fait', ul(missions(), 'Un verbe et un geste|Un autre|Un troisième'), 'gros')}${im ? `<div><div class="dp-photo" style="background-image:url('${im}')"></div>${vide(S.metier.credit) ? '' : `<p class="dp-credit">Photo : ${esc(net(S.metier.credit))}</p>`}</div>` : ''}</div>`; },
    vide: () => !metier() && !missions().length, dire: ['Comment as-tu découvert ce métier ?', 'À quoi ressemble une journée ?', 'Avec qui travaille-t-on ?'] },
  etudes: { titre: 'Le chemin pour y arriver', part: PARTS.P3, but: 'Le jury aime savoir que tu as cherché.',
    champs: () => [{ type: 'choix', k: 'metier.niveau', l: 'Niveau d’études', options: NIVEAUX.map(n => [n.id, n.t]) }, { type: 'html', html: () => { const a = alerteVoie(); return a ? `<div class="retour mauvais" style="margin-top:0">${a}</div>` : ''; } }, T1('metier.diplome', 'Nom du diplôme <small>(si tu l’as trouvé)</small>')],
    corps: () => `<div class="dp-chemin"><div class="dp-rail"></div>${etudes().map((e, i, A) => `<div class="dp-etape ${i === A.length - 1 ? 'but' : ''}"><i></i><small>${esc(e[0])}</small><b>${e[1] ? esc(e[1]) : vt('', 'Le métier')}</b></div>`).join('')}</div>`,
    vide: () => !niveau(), dire: ['Quel bac ou quel CAP faut-il ?', 'Existe-t-il un autre chemin ?', 'Où pourrais-tu te former, près d’ici ?'] },
  avis: { titre: 'Ce que j’en pense', part: PARTS.P3, but: 'Un avis honnête vaut mieux qu’un métier parfait.',
    champs: () => [Z('metier.plait', 'Ce qui me plaît'), Z('metier.difficile', 'Ce qui serait difficile pour moi')],
    corps: () => `<div class="dp-2 filet">${bloc('Ce qui me plaît', `<p>${vt(S.metier.plait, 'Quelques mots')}</p>`, 'gros')}${bloc('Ce qui serait difficile', `<p>${vt(S.metier.difficile, 'Horaires, études, efforts…')}</p>`, 'gros')}</div>`,
    vide: () => vide(S.metier.plait) && vide(S.metier.difficile), dire: ['Quel détail précis te plaît ?', 'Comment ferais-tu face à la difficulté ?'] },
  docs: { titre: 'Mon CV et ma lettre', but: 'Ils viennent de Mission CV. Pendant l’oral, un clic les agrandit.',
    champs: () => CVD ? [{ type: 'case', k: 'docs.cv', l: 'Montrer mon CV' }, { type: 'case', k: 'docs.lettre', l: 'Montrer ma lettre' }, { type: 'case', k: 'docs.masquer', l: 'Cacher mon adresse, mon téléphone et mon e-mail' }]
      : [{ type: 'html', html: () => '<p style="margin-bottom:14px">Ton CV n’est pas encore prêt. Cette diapo apparaîtra dès qu’il le sera.</p><a class="btn sec" href="mission-cv.html">Ouvrir Mission CV</a>' }],
    corps: () => { const m = CVD && CVD.modele; return `<div class="dp-docs">${cvDispo() ? `<div class="dp-page">${MCV.renderCV(cvPourDiapo(), m)}</div>` : ''}${lettreDispo() ? `<div class="dp-page">${MCV.renderLettre(lettrePourDiapo(), m)}</div>` : ''}${!cvDispo() && !lettreDispo() ? vt('', 'Ton CV et ta lettre viendront ici') : `<div class="dp-bloc"><h3>J’ai écrit à</h3><p>${esc(net(CVD.projet.entreprise)) || 'une entreprise'}</p></div>`}</div>`; },
    vide: () => !cvDispo() && !lettreDispo(), dire: ['Quelle ligne de ton CV veux-tu montrer ? Pourquoi elle ?', 'Qu’est-ce qui a été le plus dur à écrire ?'] },
  fin: { titre: 'Ce que je retiens', but: 'La dernière diapo reste affichée pendant les questions.',
    champs: () => [Z('conclusion.appris', 'Ce que j’ai compris grâce à ce travail'), { type: 'tags', k: 'conclusion.etapes', l: 'Mes prochaines étapes', max: 3, note: 'Un stage à trouver, des portes ouvertes, une personne à rencontrer…' }],
    corps: () => `<div class="dp-2 large">${bloc('', `<p class="dp-fort">${vt(S.conclusion.appris, 'Une idée, une seule')}</p>`)}${bloc('Et maintenant', ul(S.conclusion.etapes, 'Une prochaine étape'))}</div>`,
    vide: () => vide(S.conclusion.appris) && !S.conclusion.etapes.length, dire: ['Qu’est-ce qui a changé dans ta tête ?', 'Quelle est ta toute prochaine étape ?', 'Remercie, puis attends les questions.'] }
};
const ORDRE = Object.keys(DIAPOS);
const listeDiapos = strict => ORDRE.filter(id => !(strict && DIAPOS[id].vide()));
const titreDiapo = id => { const t = DIAPOS[id].titre; return typeof t === 'function' ? t() : t; };
const notesDe = id => S.notes[id] || '';
const STYLES = [['papier', 'Papier'], ['nuit', 'Nuit'], ['net', 'Net']];
function varsDiapo() {
  const c = (MCV.COULEURS.find(x => x.id === S.theme) || MCV.COULEURS[2]).c, nuit = S.modele === 'nuit';
  return `--acc:${nuit ? (S.theme === 'encre' ? '#FFC145' : MCV.teinte(c, .58)) : c};--pale:${nuit ? '#27345C' : MCV.teinte(c, .86)}`;
}
function diapoHTML(id, n, total) {
  const d = DIAPOS[id];
  if (d.special) return `<section class="dp ${S.modele} une" data-id="${id}" style="${varsDiapo()}">${d.special()}</section>`;
  return `<section class="dp ${S.modele}" data-id="${id}" style="${varsDiapo()}"><div class="dp-tete">${d.part ? `<span class="dp-part">${esc(d.part)}</span>` : ''}<h2>${esc(titreDiapo(id))}</h2></div>
    <div class="dp-corps">${d.corps()}</div><div class="dp-pied"><span>${esc(nomComplet())}</span><span>${n || ''}</span></div></section>`;
}
/* La plus grande taille de texte qui tient sur la diapo */
function ajusterDiapo(dp) {
  dp.querySelectorAll('.cvp,.lmp').forEach(p => MCV.ajuster(p));
  dp.classList.remove('casse'); // on réduit d'abord ; un mot n'est coupé qu'en dernier recours
  const h = dp.querySelector('h1,h2'); h.style.fontSize = ''; let px = parseFloat(getComputedStyle(h).fontSize);
  const maxH = h.tagName === 'H1' ? 380 : dp.classList.contains('net') ? 420 : 130;
  while (px > 26 && (h.scrollWidth > h.clientWidth + 1 || h.offsetHeight > maxH)) { px -= 3; h.style.fontSize = px + 'px'; }
  const c = dp.querySelector('.dp-corps'); if (!c) { dp.classList.add('casse'); return; }
  let k = 1.25; c.style.setProperty('--k', k); const depasse = () => c.scrollHeight > c.clientHeight + 1 || c.scrollWidth > c.clientWidth + 1;
  while (k > .5 && depasse()) { k = Math.round((k - .05) * 100) / 100; c.style.setProperty('--k', k); }
  if (depasse() || h.scrollWidth > h.clientWidth + 1) dp.classList.add('casse');
}
function poserDiapo(z, id, largeur) {
  const L = listeDiapos(false), k = largeur / 1280; z.style.width = largeur + 'px'; z.style.height = Math.round(720 * k) + 'px';
  z.innerHTML = diapoHTML(id, L.indexOf(id) + 1); const d = z.firstElementChild; d.style.transform = `scale(${k})`; ajusterDiapo(d);
}

/* ══════════════ Étapes ══════════════ */
const ETAPES = [{ id: 'diapos', t: 'Mes diapos' }, { id: 'notes', t: 'Mes notes' }, { id: 'repeter', t: 'Répéter' }, { id: 'jury', t: 'Les questions' }, { id: 'final', t: 'Présenter' }];
const fait = { diapos: () => listeDiapos(true).length >= 8, notes: () => listeDiapos(true).filter(id => !vide(S.notes[id])).length >= 6, repeter: () => S.essais.length > 0, jury: () => Object.keys(S.jury).length >= 5, final: () => false };
function dessinerEtapes() {
  const n = $('#etapes'); if (!S || Store.mode === 'lecture') { n.innerHTML = ''; return; }
  n.innerHTML = ETAPES.map((e, i) => `<button class="clic ${e.id === S.etape ? 'actif' : ''}" data-aller="${e.id}" ${e.id === S.etape ? 'aria-current="step"' : ''} aria-label="Étape ${i + 1} : ${e.t}">${e.id !== S.etape && fait[e.id]() ? ic('check') : `<span class="n">${i + 1}</span>`}<span class="t">${e.t}</span></button>`).join('');
}
$('#etapes').addEventListener('click', e => { const b = e.target.closest('[data-aller]'); if (b) aller(b.dataset.aller); });
function aller(id) { S.etape = id; sauver(); afficher(); window.scrollTo(0, 0); }
function toast(t) { const d = document.createElement('div'); d.className = 'toast'; d.setAttribute('role', 'status'); d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 3400); }
function modale(html, large) {
  const v = document.createElement('div'); v.className = 'voile'; v.innerHTML = `<div class="boite ${large ? 'large' : ''}" role="dialog" aria-modal="true">${html}</div>`;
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
  app.innerHTML = `<main class="accueil"><div><h1>Parler de toi, sans lire ta feuille.</h1>
      <p class="sous">Tu prépares des diapos simples, tu répètes, puis tu t’entraînes aux questions du jury.</p>
      <form id="f-code"><div style="flex:1 0 100%"><label for="code" style="margin:0">Ton code personnel</label></div><input class="champ-code" id="code" placeholder="RENARD-1234-AB" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="24"><button class="btn" id="go-code">Commencer</button></form>
      <div class="msg" id="msg-code" role="alert"></div>
      <div class="sous2"><button class="lien" id="go-essai">Essayer sans code</button><a class="lien" href="mission-cv.html">Mission CV</a></div>
      <p class="prof"><a href="espace-prof.html">Espace professeur</a></p></div>
    <div class="tableau scene" aria-hidden="true"><div class="ecran"></div><img src="orientation-images/explique.svg" alt=""></div></main>`;
  surRedim = () => { const garde = S; S = EXEMPLE(); const z = $('.ecran'); poserDiapo(z, 'defi', $('.scene').clientWidth); S = garde; }; surRedim();
  $('#go-essai').onclick = () => demarrer('essai', 'ESSAI', null);
  $('#f-code').onsubmit = async e => {
    e.preventDefault(); const c = MCVFB.normaliserCode($('#code').value), m = $('#msg-code'), b = $('#go-code');
    if (!c) { m.textContent = 'Écris ton code.'; m.className = 'msg ko'; return; }
    b.disabled = true; m.className = 'msg'; m.textContent = 'Connexion…';
    try {
      const doc = await MCVFB.eleveOuvrir(c);
      if (!doc) { m.textContent = 'Ce code n’existe pas. Vérifie-le, ou demande-le à ton professeur.'; m.className = 'msg ko'; b.disabled = false; return; }
      demarrer('classe', doc.code, doc);
    } catch (err) { console.error(err); m.textContent = 'Connexion impossible pour le moment. Vérifie Internet et réessaie.'; m.className = 'msg ko'; b.disabled = false; }
  };
}
const EXEMPLE = () => { const e = etatNeuf(); e.modele = 'nuit'; e.theme = 'encre'; e.moi.prenom = 'Lina'; e.college.fierte = 'Parler devant 200 élèves'; e.college.ameliorer = 'Lever la main plus souvent'; return e; };
function demarrer(mode, code, doc) {
  Store.mode = mode; Store.code = code; Store.doc = doc; Store.refus = false;
  const local = mode === 'lecture' ? null : lireJSON(CLE + code), distant = doc && doc.oral || null;
  const candidats = [local, distant].filter(x => x && x.v === 1).sort((a, b) => (b.majLocal || 0) - (a.majLocal || 0)), neuf = !candidats.length;
  S = fusion(etatNeuf(), candidats[0]);
  const ici = local && local.moi || {}, d0 = doc || {}, cv0 = mode === 'lecture' ? {} : ((lireJSON(CLE_CV + code) || {}).p2 || {}).cv || {};
  ['prenom', 'nom', 'classe'].forEach(k => { S.moi[k] = sansMarque(S.moi[k]) || sansMarque(ici[k]) || (k === 'classe' ? d0.nomClasse || '' : sansMarque(cv0[k]) || d0[k] || ''); });
  if (!ETAPES.some(e => e.id === S.etape)) S.etape = 'diapos';
  if (!STYLES.some(m => m[0] === S.modele)) S.modele = 'papier';
  if (!MCV.COULEURS.some(m => m.id === S.theme)) S.theme = 'encre';
  chargerCV();
  if (mode !== 'lecture') { preremplir(); if (neuf && CVD) toast('Ton CV est retrouvé : il aura sa diapo.'); }
  if (S.moi.prenom && mode === 'classe') S = MCVFB.remettreNoms(S, S.moi);
  afficher();
}

/* ══════════════ Mes diapos et mes notes : à gauche j'écris, à droite je vois ══════════════ */
let voirMob = false;
const enNotes = () => S.etape === 'notes';
const idCourant = () => { const L = enNotes() ? listeDiapos(true) : ORDRE; return L.includes(S.ou) ? S.ou : L[0]; };
function vueDiapos() {
  document.body.classList.add('plein'); voirMob = false; listeLycees();
  app.innerHTML = `<main class="atelier oral"><section class="gauche" id="gauche"></section><section class="droite"><div class="outils"><span class="muet" id="num" style="padding-left:6px;font-weight:600"></span><button class="lien pousse" id="b-style" style="padding:0 10px" aria-label="Changer le style">${ic('palette')}<span class="t">Style</span></button><button class="icone-b" id="b-voir" title="Voir en plein écran" aria-label="Voir en plein écran">${ic('corners-out')}</button></div>
      <div class="vue"><div class="ecran" id="ecran"></div><div class="pellicule" id="pellicule"></div></div></section></main>
    <nav class="bas-mob" aria-label="Affichage" id="bas"></nav>`;
  $('#b-style').onclick = choisirStyle; $('#b-voir').onclick = () => lancer(ORDRE.filter(id => listeDiapos(true).includes(id)).indexOf(idCourant()));
  $('#pellicule').onclick = e => { const b = e.target.closest('[data-p]'); if (b) { voirMob = false; allerDiapo(b.dataset.p); } };
  $('#bas').onclick = e => { const b = e.target.closest('button'); if (b) { voirMob = b.dataset.v === '1'; basMob(); dessinerDroite(true); window.scrollTo(0, 0); } };
  basMob(); dessinerGauche(); dessinerDroite(true); surRedim = () => dessinerDroite(true);
}
function basMob() { app.querySelector('.atelier').classList.toggle('voir', voirMob); $('#bas').innerHTML = `<button data-v="0" class="${voirMob ? '' : 'actif'}">Écrire</button><button data-v="1" class="${voirMob ? 'actif' : ''}">${enNotes() ? 'La diapo' : 'Les diapos'}</button>`; }
function allerDiapo(id) { S.ou = id; sauver(); basMob(); dessinerGauche(); dessinerDroite(true); window.scrollTo(0, 0); }
function dessinerDroite(tout) {
  const id = idCourant(), v = $('.vue'), L = enNotes() ? listeDiapos(true) : ORDRE; if (!v || !v.clientWidth) return;
  const cs = getComputedStyle(v); poserDiapo($('#ecran'), id, Math.min(1000, v.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)));
  $('#num').textContent = `Diapo ${L.indexOf(id) + 1} sur ${L.length}`;
  if (!tout) { const m = $(`#pellicule [data-p="${id}"]`); if (m) { m.classList.toggle('blanche', DIAPOS[id].vide()); poserDiapo(m.firstElementChild, id, 148); } return; }
  $('#pellicule').innerHTML = L.map((x, i) => `<button data-p="${x}" class="${x === id ? 'actif' : ''} ${DIAPOS[x].vide() ? 'blanche' : ''}" aria-label="Diapo ${i + 1} : ${esc(titreDiapo(x))}"><span class="ecran"></span>${enNotes() && !vide(S.notes[x]) ? ic('note-pencil') : ''}</button>`).join('');
  $('#pellicule').querySelectorAll('[data-p]').forEach(b => poserDiapo(b.firstElementChild, b.dataset.p, 148));
}
function dessinerGauche() {
  const g = $('#gauche'), N = enNotes(), L = N ? listeDiapos(true) : ORDRE, id = idCourant(), i = L.indexOf(id), d = DIAPOS[id], y = g.dataset.id === id + N ? (g.querySelector('.defile') || {}).scrollTop : 0;
  g.dataset.id = id + N;
  g.innerHTML = `<div class="defile"><div class="pas">${L.map(x => `<button data-p="${x}" class="${x === id ? 'actif' : (N ? !vide(S.notes[x]) : !d_vide(x)) ? 'fait' : ''}" title="${esc(titreDiapo(x))}" aria-label="${esc(titreDiapo(x))}"></button>`).join('')}</div>
    <p class="surtitre">${d.part ? esc(d.part) : N ? 'Mes notes' : 'Mes diapos'}</p><h1>${esc(titreDiapo(id))}</h1>
    ${N ? `<p class="but">Note des mots, pas des phrases : tu parleras mieux si tu ne peux pas lire.</p><h2 style="font-size:18px;margin-bottom:6px">Pour trouver quoi dire</h2><ul class="pistes">${d.dire.map(q => `<li>${esc(q)}</li>`).join('')}</ul>
        <label class="ch">Mes mots pour cette diapo<textarea data-note="${id}" rows="6">${esc(S.notes[id] || '')}</textarea></label><p class="compteur" id="cn"></p>`
      : `<p class="but">${esc(d.but)}</p>${d.champs().map(champHTML).join('')}`}</div>
    <div class="pied"><button class="btn sec" data-va="-1" ${i ? '' : N ? '' : 'disabled'}>${ic('arrow-left')} ${i ? 'Précédente' : N ? 'Mes diapos' : 'Précédente'}</button><button class="btn" data-va="1">${i < L.length - 1 ? 'Suivante' : N ? 'Répéter' : 'Écrire mes notes'} ${ic('arrow-right')}</button></div>`;
  if (y) g.querySelector('.defile').scrollTop = y;
  majLong();
  const change = (redess) => { sauver(); if (redess) dessinerGauche(); clearTimeout(tDoc); tDoc = setTimeout(() => dessinerDroite(false), redess ? 0 : 160); };
  g.oninput = e => { const D = e.target.dataset; if (D.note) { S.notes[D.note] = e.target.value; majLong(); return change(); } if (D.k) { ecrire(D.k, e.target.type === 'checkbox' ? e.target.checked : e.target.value); majLong(); change(); } };
  g.onchange = async e => { if (e.target.id !== 'image-in' || !e.target.files[0]) return; try { if (!ecrireImage(await reduireImage(e.target.files[0]))) return toast('Cette image est trop lourde pour cet ordinateur.'); change(true); } catch (x) { toast('Ce fichier n’est pas une image.'); } };
  g.onkeydown = e => { if (e.key === 'Enter' && e.target.dataset.tag) { e.preventDefault(); tag(e.target.dataset.tag, e.target.value); } };
  function tag(k, v) { v = net(v); const L = lire(k), c = d.champs().find(x => x.k === k), inp = g.querySelector(`[data-tag="${k}"]`); if (!v) return inp.focus(); if (L.length >= c.max) return toast(`${c.max} au maximum : retires-en un d’abord.`); if (!L.some(x => normalise(x) === normalise(v))) L.push(maj(v)); change(true); const n = g.querySelector(`[data-tag="${k}"]`); if (n) n.focus(); }
  g.onclick = e => {
    const b = e.target.closest('button'); if (!b) return; const D = b.dataset;
    if (D.p) return allerDiapo(D.p);
    if (D.va) { const n = i + +D.va; if (n < 0) return aller('diapos'); if (n >= L.length) { S.ou = ''; return aller(N ? 'repeter' : 'notes'); } return allerDiapo(L[n]); }
    if (D.tagOk) return tag(D.tagOk, g.querySelector(`[data-tag="${D.tagOk}"]`).value);
    if (D.sugg) { const L = lire(D.sugg), j = L.indexOf(D.v); if (j >= 0) { L.splice(j, 1); return change(true); } return tag(D.sugg, D.v); }
    if (D.retire) { const [k, j] = D.retire.split('|'); lire(k).splice(+j, 1); return change(true); }
    if (D.choix) { ecrire(D.choix, lire(D.choix) === D.v ? '' : D.v); return change(true); }
    if (D.voie) { const L = S.lycee.voies, j = L.indexOf(D.voie); if (j >= 0) L.splice(j, 1); else { L.push(D.voie); if (L.length > 2) L.shift(); } return change(true); }
    if (b.id === 'image-x') { ecrireImage(''); return change(true); }
  };
}
let tDoc = null; const d_vide = id => DIAPOS[id].vide();
function champHTML(c) {
  if (c.rang) return `<div class="g2">${c.rang.map(champHTML).join('')}</div>`;
  const note = c.note ? `<p class="muet" style="margin:-10px 0 14px;font-size:15px">${esc(c.note)}</p>` : '';
  if (c.type === 'html') return c.html();
  if (c.type === 'texte') return `<label class="ch">${c.l}<input data-k="${c.k}" value="${esc(lire(c.k) || '')}" maxlength="70" ${c.liste ? `list="${c.liste}"` : ''}></label>${note}`;
  if (c.type === 'zone') return `<label class="ch">${c.l}<textarea data-k="${c.k}" rows="2" data-long="${c.max}" maxlength="220">${esc(lire(c.k) || '')}</textarea></label><p class="compteur" data-pour="${c.k}"></p>`;
  if (c.type === 'case') return `<label class="case"><input type="checkbox" data-k="${c.k}" ${lire(c.k) ? 'checked' : ''}><span>${c.l}</span></label>`;
  if (c.type === 'lignes') return `<div class="ch">${c.l}${[0, 1, 2].map(i => `<input data-k="${c.k}.${i}" value="${esc(lire(c.k)[i] || '')}" maxlength="70" aria-label="Ligne ${i + 1}">`).join('')}</div>`;
  if (c.type === 'choix') return `<p style="font-weight:700">${c.l}</p><div class="choix">${c.options.map(o => `<button data-choix="${c.k}" data-v="${o[0]}" class="${lire(c.k) === o[0] ? 'sel' : ''}">${esc(o[1])}</button>`).join('')}</div>`;
  if (c.type === 'voies') return `<p style="font-weight:700">${c.l}</p><div class="choix">${VOIES.map(v => `<button data-voie="${v.id}" class="${S.lycee.voies.includes(v.id) ? 'sel' : ''}">${esc(v.t)}</button>`).join('')}</div>`;
  if (c.type === 'image') { const im = lireImage(); return `<div class="ch">Une image du métier <small>(si tu en as une)</small><div style="display:flex;gap:12px;align-items:center;margin-top:6px"><label class="btn sec petit" style="cursor:pointer">${im ? 'Changer l’image' : 'Choisir une image'}<input type="file" id="image-in" accept="image/*" hidden></label>${im ? '<button class="lien" id="image-x">Retirer</button>' : ''}</div></div>${im ? champHTML(T1('metier.credit', 'Qui a fait cette photo ?')) : ''}`; }
  const L = lire(c.k), S1 = (c.sugg || (c.cv ? c.cv() : [])).filter(x => c.sugg || !L.includes(x));
  return `<div class="groupe"><p style="font-weight:700">${c.l} <small class="muet" style="font-weight:500">${c.max} au plus</small></p>
    ${!c.sugg && L.length ? `<div class="etiq">${L.map((x, i) => `<span>${esc(x)}<button class="icone-b" data-retire="${c.k}|${i}" aria-label="Retirer ${esc(x)}">${ic('x')}</button></span>`).join('')}</div>` : ''}
    ${S1.length ? `${c.cv && !c.sugg ? '<p class="muet" style="font-size:15px">Dans ton CV :</p>' : ''}<div class="choix" style="margin-bottom:8px">${S1.concat(c.sugg ? L.filter(x => !c.sugg.includes(x)) : []).map(x => `<button data-sugg="${c.k}" data-v="${esc(x)}" class="${L.includes(x) ? 'sel' : ''}">${esc(x)}</button>`).join('')}</div>` : ''}
    ${L.length < c.max ? `<div class="ajout"><input class="saisie" data-tag="${c.k}" maxlength="50" aria-label="Ajouter"><button class="btn sec petit" data-tag-ok="${c.k}">Ajouter</button></div>` : ''}${c.note ? `<p class="muet" style="font-size:15px;margin-top:6px">${esc(c.note)}</p>` : ''}</div>`;
}
function majLong() {
  app.querySelectorAll('[data-pour]').forEach(p => { const n = mots(lire(p.dataset.pour)), m = +app.querySelector(`[data-k="${p.dataset.pour}"]`).dataset.long; p.textContent = n > m ? `${n} mots : trop pour une diapo. Garde les plus forts, tu diras le reste.` : ''; p.style.color = 'var(--rouge)'; p.classList.toggle('cache', n <= m); });
  const c = $('#cn'); if (c) { const n = mots(S.notes[idCourant()]); c.textContent = n > 40 ? `${n} mots : c’est presque un texte à lire. Raccourcis.` : n ? `${n} mot${n > 1 ? 's' : ''}` : ''; c.style.color = n > 40 ? 'var(--rouge)' : ''; }
}
function choisirStyle() {
  const v = modale('<h2>Le style des diapos</h2><div class="styles"></div><h3 style="margin-bottom:10px">La couleur</h3><div class="nuancier"></div><div class="actions"><button class="btn" data-fermer>Garder ce choix</button></div>', true);
  const dessine = () => {
    const m = S.modele; v.querySelector('.styles').innerHTML = STYLES.map(s => `<button data-m="${s[0]}" class="${s[0] === m ? 'sel' : ''}"><span class="ecran"></span>${s[1]}</button>`).join('');
    v.querySelectorAll('[data-m]').forEach(b => { S.modele = b.dataset.m; poserDiapo(b.firstElementChild, 'moi', b.clientWidth); }); S.modele = m;
    v.querySelector('.nuancier').innerHTML = MCV.COULEURS.map(c => `<button data-c="${c.id}" class="${c.id === S.theme ? 'sel' : ''}" style="--n:${c.c}" title="${c.nom}" aria-label="${c.nom}"></button>`).join('');
  };
  dessine(); v.addEventListener('click', e => { const b = e.target.closest('[data-m],[data-c]'); if (!b) return; if (b.dataset.m) S.modele = b.dataset.m; else S.theme = b.dataset.c; sauver(); dessine(); dessinerDroite(true); });
}

/* ══════════════ Répéter ══════════════ */
const OBJECTIFS = ['Regarder les gens, pas l’écran', 'Parler moins vite, faire des silences', 'Parler plus fort', 'Lire moins mes notes', 'Tenir le temps', 'Annoncer chaque partie', 'Donner un exemple précis'];
const CONSEILS = [
  ['Apprends ta première phrase', 'C’est la plus dure. Une fois dite, le reste vient.'], ['Pose tes pieds', 'Écartés comme tes épaules. Tes mains peuvent bouger, tes pieds non.'],
  ['Choisis trois visages', 'Un à gauche, un au milieu, un à droite. Parle à chacun son tour.'], ['Tais-toi entre deux diapos', 'Deux secondes de silence : c’est long pour toi, agréable pour eux.'],
  ['Remplace « euh » par rien', 'Respire, puis continue. Le silence paraît réfléchi.'], ['Dis ce qui n’est pas écrit', 'La diapo donne le mot, toi tu racontes l’histoire.'],
  ['Un trou ?', 'Relis le titre de la diapo à voix haute, il te relancera.'], ['Répète debout, à voix haute', 'Dans ta tête, tout paraît facile et tout est trop court.']
];
const fmt = s => { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const dureeTexte = s => { s = Math.round(s); const m = Math.floor(s / 60); return (m ? m + ' min ' : '') + String(s % 60).padStart(m ? 2 : 1, '0') + ' s'; };
function vueRepeter() {
  const E = S.essais, d = E[E.length - 1], n = listeDiapos(true).length;
  app.innerHTML = `<main class="page rep-page"><header><h1>${E.length ? 'On recommence ?' : 'Première répétition'}</h1><p>${d && d.objectif ? 'Ton objectif, cette fois : <b style="color:var(--encre)">' + esc(d.objectif.toLowerCase()) + '</b>.' : 'Mets-toi debout. Parle à voix haute, même sans personne.'}</p></header>
    <div class="depart"><div><p style="font-weight:700">Combien de temps dois-tu parler ?</p><div class="choix">${[3, 5, 8, 10].map(m => `<button data-min="${m}" class="${S.cible === m ? 'sel' : ''}">${m} minutes</button>`).join('')}</div>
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
const QUESTIONS = [
  { id: 'trois', q: () => 'Présentez-vous en trois phrases, sans dire votre classe.', b: ['Une qualité, avec sa preuve', 'Une activité précise', 'Une envie'] },
  { id: 'prouve', si: () => S.moi.qualites[0], q: () => `Vous dites être ${minu(S.moi.qualites[0])}. Donnez-moi un exemple.`, b: ['Un moment daté', 'Ce que tu as fait, toi', 'Le résultat'] },
  { id: 'defaut', q: () => 'Quel est votre principal défaut ?', b: ['Un vrai défaut, pas « trop parfait »', 'Ce que tu fais pour le corriger'] },
  { id: 'loisir', si: () => S.moi.loisirs[0], q: () => `« ${S.moi.loisirs[0]} » : qu’est-ce que cela vous apprend ?`, b: ['Une chose apprise', 'Où elle te sert ailleurs'] },
  { id: 'matiere', si: () => S.college.matieres[0], q: () => `Pourquoi cette matière : ${minu(S.college.matieres[0])} ?`, b: ['Un cours ou un projet précis', 'Ce que tu sais faire maintenant'] },
  { id: 'dur', q: () => 'Quelle matière vous résiste, et que faites-vous pour progresser ?', b: ['Une matière, sans te plaindre', 'Une action que tu fais déjà'] },
  { id: 'fier', q: () => 'De quoi êtes-vous fier ou fière cette année ?', b: ['Un fait', 'L’effort que cela a demandé'] },
  { id: 'groupe', q: () => 'Racontez un travail de groupe qui s’est mal passé.', b: ['Le problème, sans accuser', 'Ce que tu as fait', 'Ce que tu ferais maintenant'] },
  { id: 'voie', si: () => voies()[0], q: () => `Pourquoi pas une autre voie que : ${minu(voies()[0].t)} ?`, b: ['Tu connais l’autre voie', 'Une raison qui parle de toi'] },
  { id: 'hesite', q: () => 'Et si vous n’êtes pas pris où vous voulez ?', b: ['Un deuxième choix, réel', 'Du calme'] },
  { id: 'lycee', si: () => !vide(S.lycee.nom), q: () => `Que savez-vous de ce lycée : ${net(S.lycee.nom)} ?`, b: ['Une formation qu’il propose', 'D’où tu tiens l’information'] },
  { id: 'journee', si: metier, q: () => `${maj(metier())} : décrivez une journée de travail.`, b: ['Le matin, puis l’après-midi', 'Des gestes, pas des idées', 'Les personnes rencontrées'] },
  { id: 'source', si: metier, q: () => 'Comment avez-vous trouvé vos informations sur ce métier ?', b: ['Une source que tu peux nommer', 'Une personne interrogée, si possible'] },
  { id: 'inconv', si: metier, q: () => 'Quel est le mauvais côté de ce métier ?', b: ['Un inconvénient réel', 'Pourquoi tu l’acceptes, ou non'] },
  { id: 'salaire', si: metier, q: () => 'Combien gagne-t-on en débutant ? Cela compte-t-il pour vous ?', b: ['Un ordre de grandeur, ou « je ne sais pas, je vais chercher »', 'Un avis honnête'] },
  { id: 'etudes', si: metier, q: () => 'Combien d’années d’études faut-il ? Cela vous fait-il peur ?', b: ['Le bon nombre d’années', 'Ce qui t’aidera à tenir'] },
  { id: 'demain', si: metier, q: () => 'Ce métier existera-t-il encore dans vingt ans ?', b: ['Ce qui change déjà', 'Ce qu’une machine ne fera pas'] },
  { id: 'cv', si: cv1, q: () => `Sur votre CV, je lis « ${cv1()} ». Racontez.`, b: ['Quand et où', 'Ce que tu faisais exactement'] },
  { id: 'stage', q: () => 'Où aimeriez-vous faire votre stage de 3e, et pourquoi ?', b: ['Un endroit précis', 'Ce que tu veux y voir'] },
  { id: 'appris', q: () => 'Qu’avez-vous appris en préparant cet oral ?', b: ['Quelque chose que tu ignorais', 'Sur toi, pas seulement sur le métier'] },
  { id: 'refaire', q: () => 'Si c’était à refaire, que changeriez-vous dans votre présentation ?', b: ['Un point précis', 'Pourquoi ce serait mieux'] },
  { id: 'saispas', q: () => 'Citez une entreprise importante près de chez vous. Que fait-elle ?', b: ['La réponse, ou bien', '« Je ne sais pas », dit simplement', 'Une piste : « je dirais… car… »'] },
  { id: 'convaincre', q: () => 'Vous avez vingt secondes : dites-moi pourquoi vous écouter.', b: ['Une seule idée', 'Un regard', 'Une vraie fin'] },
  { id: 'question', q: () => 'Avez-vous une question à nous poser ?', b: ['Oui !', 'Une question sur leur métier ou leur parcours'] }
];
const motNiv = n => n === 3 && fem() ? 'Je suis prête' : NIV[n - 1][1];
const NIV = [['1', 'À retravailler'], ['2', 'Ça va'], ['3', 'Je suis prêt']];
let serie = null;
function vueJury() {
  if (serie) return questionJury();
  const Q = QUESTIONS.filter(q => !q.si || q.si()), F = Q.filter(q => S.jury[q.id]);
  app.innerHTML = `<main class="page"><div class="jury-t"><div><h1>Le jury a des questions</h1><p>Cinq questions tirées au sort, à partir de ce que tu as écrit. Réponds à voix haute, puis juge-toi.</p><button class="btn" id="go">${F.length ? 'Cinq autres questions' : 'Faire entrer le jury'} ${ic('arrow-right')}</button></div>
      <div class="table">${nomJury.map(j => `<img src="orientation-images/${j}.svg" alt="">`).join('')}</div></div>
    ${F.length ? `<h2 style="margin-bottom:10px">Tes réponses</h2><ul class="reponses">${F.sort((a, b) => S.jury[a.id].n - S.jury[b.id].n).map(q => `<li><button data-q="${q.id}"><b class="n${S.jury[q.id].n}">${motNiv(S.jury[q.id].n)}</b><span>${esc(q.q())}${vide(S.jury[q.id].note) ? '' : `<small>${esc(S.jury[q.id].note)}</small>`}</span>${ic('caret-right')}</button></li>`).join('')}</ul>` : ''}</main>`;
  app.onclick = e => { const b = e.target.closest('button'); if (!b) return;
    if (b.id === 'go') { const note = q => S.jury[q.id] ? S.jury[q.id].n : 0; serie = { L: Q.map(q => [note(q) + Math.random() * .9, q]).sort((a, b) => a[0] - b[0]).slice(0, 5).map(x => x[1]), i: 0 }; questionJury(); window.scrollTo(0, 0); }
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
function vueFinale() {
  const L = listeDiapos(true), v = ORDRE.filter(d_vide).filter(id => id !== 'docs'), manque = [];
  if (v.length) manque.push(['diapos', v[0], `${v.length} diapo${v.length > 1 ? 's vides' : ' vide'} : ${v.map(id => titreDiapo(id)).slice(0, 3).join(', ')}${v.length > 3 ? '…' : ''}`]);
  if (L.filter(id => !vide(S.notes[id])).length < 4) manque.push(['notes', '', 'Tes notes sont presque vides']);
  if (S.essais.length < 2) manque.push(['repeter', '', S.essais.length ? 'Une seule répétition : fais-en une deuxième' : 'Tu n’as pas encore répété']);
  if (Object.keys(S.jury).length < 5) manque.push(['jury', '', 'Entraîne-toi à cinq questions du jury']);
  app.innerHTML = `<main class="page"><div class="final"><div class="ecran" id="une"></div><div><h1>${manque.length ? 'Presque au point' : 'Tu peux y aller'}</h1>
      ${manque.length ? `<ul class="points">${manque.map(m => `<li><button data-aller="${m[0]}" data-ou="${m[1]}"><span>${esc(m[2])}</span>${ic('caret-right')}</button></li>`).join('')}</ul>` : '<p style="margin:12px 0 18px" class="muet">Diapos, notes, répétitions, questions : tout a été travaillé.</p>'}
      <button class="btn" data-f="presenter">${ic('presentation-chart')} Présenter en plein écran</button><p class="muet" style="margin-top:8px;font-size:15px">Le jury ne voit que les diapos. Touche N pour afficher tes notes.</p></div></div>
    ${emporter()}</main>`;
  surRedim = () => poserDiapo($('#une'), 'titre', $('.final').firstElementChild.parentElement.clientWidth > 800 ? ($('.final').clientWidth - 48) / 2 : $('.final').clientWidth); surRedim();
  app.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.aller) { S.ou = b.dataset.ou || S.ou; return aller(b.dataset.aller); } actionsFinales(b.dataset.f); };
}
const emporter = () => `<h2 style="margin:40px 0 12px">Emporter ma présentation</h2><div class="emporter"><button data-f="pptx">${ic('presentation-chart')}<b>PowerPoint</b><span>Modifiable, notes comprises</span></button><button data-f="html">${ic('download-simple')}<b>Fichier à ouvrir partout</b><span>Sans Internet, sur clé USB</span></button><button data-f="notes">${ic('note-pencil')}<b>Fiche de notes</b><span>À imprimer, une page ou deux</span></button><button data-f="imp">${ic('printer')}<b>Diapos en PDF</b><span>Au cas où l’ordinateur boude</span></button></div>`;
function actionsFinales(f) { if (f === 'presenter') lancer(0); else if (f === 'pptx') enregistrerPptx(); else if (f === 'html') telecharger(); else if (f === 'notes') imprimer('notes'); else if (f === 'imp') imprimer('diapos'); }
/* Vue du professeur : lecture seule */
function vueLecture() {
  const L = listeDiapos(true), J = QUESTIONS.filter(q => S.jury[q.id]);
  app.innerHTML = `<main class="page"><header><h1>L’oral ${de(S.moi.prenom || 'cet élève')}</h1><p>${L.length} diapos, ${S.essais.length} répétition${S.essais.length > 1 ? 's' : ''}${S.essais.length ? ' (la dernière : ' + dureeTexte(S.essais[S.essais.length - 1].d) + ', objectif ' + S.cible + ' min)' : ''}, ${J.length} question${J.length > 1 ? 's' : ''} du jury travaillée${J.length > 1 ? 's' : ''}.</p><div class="actions"><button class="btn" data-f="presenter">${ic('presentation-chart')} Voir en plein écran</button></div></header>
    <div class="lecture-d">${L.map(id => `<div><div class="ecran" data-id="${id}"></div><p>${vide(notesDe(id)) ? '<span class="muet">Pas de notes.</span>' : esc(notesDe(id)).replace(/\n/g, '<br>')}</p></div>`).join('')}</div>
    ${J.length ? `<h2 style="margin:34px 0 10px">Questions du jury</h2><ul class="reponses">${J.map(q => `<li><div><b class="n${S.jury[q.id].n}">${motNiv(S.jury[q.id].n)}</b><span>${esc(q.q())}<small>${esc(S.jury[q.id].note || '')}</small></span></div></li>`).join('')}</ul>` : ''}${emporter()}</main>`;
  surRedim = () => app.querySelectorAll('.lecture-d .ecran').forEach(z => poserDiapo(z, z.dataset.id, z.parentElement.clientWidth)); surRedim();
  app.onclick = e => { const b = e.target.closest('[data-f]'); if (b) actionsFinales(b.dataset.f); };
}
async function lancer(debut) {
  sauverMaintenant(); const P = await preparer(), boite = document.createElement('div'); boite.innerHTML = htmlLecteur(P.html, false); const R = boite.firstElementChild; document.body.appendChild(R);
  if (R.requestFullscreen) R.requestFullscreen().catch(() => {});
  lecteur(R, { notes: P.notes, debut: Math.max(0, debut || 0) });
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
  const b = (a, i, t) => `<button type="button" data-l="${a}" title="${t}" aria-label="${t}">${ic(i)}</button>`;
  return `<div class="lect" tabindex="-1"><div class="lect-scene">${html.join('')}</div><div class="lect-prog"><i></i></div><div class="lect-notes"></div><div class="lect-chrono">0:00</div>
    <div class="lect-cmd"><span class="lect-n"></span>${b('prec', 'arrow-left', 'Précédente (flèche gauche)')}${b('suiv', 'arrow-right', 'Suivante (flèche droite)')}${b('notes', 'note-pencil', 'Mes notes (N)')}${b('chrono', 'timer', 'Chronomètre (C)')}${b('plein', 'corners-out', 'Plein écran (F)')}${autonome ? '' : b('fermer', 'x', 'Fermer (Échap)')}</div>
    <div class="lect-depart" ${autonome ? '' : 'hidden'}><h1>${esc(titre || 'Ma présentation')}</h1><p>Avance avec <kbd>→</kbd> ou un clic, reviens avec <kbd>←</kbd>. <kbd>N</kbd> affiche les notes, <kbd>F</kbd> le plein écran.</p><button type="button" data-l="demarrer">Commencer</button></div></div>`;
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
    var zn = q('.lect-notes'); zn.textContent = (o.notes && o.notes[i]) || 'Pas de notes pour cette diapo.'; zn.scrollTop = 0;
    fermerZoom();
  }
  function ecoule() { return t0 ? (Date.now() - t0) / 1000 : 0; }
  function fmt(s) { s = Math.floor(s); return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); }
  function tic() { var c = q('.lect-chrono'), s = ecoule(); c.textContent = fmt(s); }
  function demarrer() { q('.lect-depart').hidden = true; t0 = Date.now(); clearInterval(horloge); horloge = setInterval(tic, 500); tic(); montrer(o.debut || 0); taille(); R.focus(); }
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
async function telecharger() {
  const P = await preparer();
  const css = $('#css-diapos').textContent + ($('#mcv-css') ? $('#mcv-css').textContent : '');
  const m = MCV.lireMise(CVD && CVD.modele).m, polices = await policesIntegrees(['Fraunces', 'Plus Jakarta Sans'].concat(cvDispo() || lettreDispo() ? [m.fT, m.fB] : [])); // le fichier s'ouvre sans Internet
  const titre = 'Mon projet d’orientation';
  const json = JSON.stringify({ notes: P.notes, autonome: true }).replace(/</g, '\\u003c');
  const page = `<!DOCTYPE html>
<html lang="fr"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(titre)}</title>
<style>${polices}
html,body{margin:0;height:100%;background:#0B1022}${css}</style></head>
<body>${htmlLecteur(P.html, true, titre)}
<script>(${lecteur.toString()})(document.querySelector('.lect'), ${json});<\/script>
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
async function enregistrerPptx() {
  const v = modale('<h2>Je prépare le PowerPoint…</h2><p>Quelques secondes suffisent.</p>');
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
      const m = MCV.lireMise(CVD && CVD.modele).m;
      const polices = await Promise.race([policesIntegrees([m.fT, m.fB, 'Source Sans 3'].filter(Boolean)), new Promise(ok => setTimeout(() => ok(''), 6000))]);
      for (const p of P) pages.set(p.parentElement, await pageEnImage(p, polices));
    }
    const pptx = new window.PptxGenJS();
    pptx.layout = 'LAYOUT_WIDE'; // 13,33 × 7,5 pouces : nos diapos de 1280 × 720 px à 96 px par pouce
    pptx.title = 'Mon parcours d’orientation'; pptx.author = nomComplet() || 'Élève'; pptx.company = 'Mathenlarge — Mission Oral';
    D.forEach((dp, i) => diapoVersPptx(pptx, dp, pages, notesDe(L[i])));
    z.innerHTML = '';
    const nom = 'mon-oral' + (S.moi.prenom ? '-' + normalise(S.moi.prenom).replace(/ /g, '-') : '') + '.pptx';
    await pptx.writeFile({ fileName: nom });
    v.remove();
    modale(`<h2>PowerPoint enregistré</h2><p>Le fichier <b>${esc(nom)}</b> s’ouvre avec PowerPoint, LibreOffice ou Google Slides. Tout se modifie, et tes notes sont dans les commentaires.</p><p>Garde-le : il te resservira en 3e pour l’oral du brevet.</p><div class="actions"><button class="btn" data-fermer>Compris</button></div>`);
  } catch (e) {
    console.error(e); $('#mesure').innerHTML = ''; v.remove();
    modale('<h2>Le PowerPoint n’a pas pu être créé</h2><p>Vérifie ta connexion Internet et réessaie. En attendant, tu peux utiliser le fichier à ouvrir partout, ou les diapos en PDF.</p><div class="actions"><button class="btn" data-fermer>Fermer</button></div>');
  }
}
function diapoVersPptx(pptx, dp, pages, notes) {
  const slide = pptx.addSlide(), o = dp.getBoundingClientRect(), PO = 1 / 96, PT = 0.75;
  const bo = r => ({ x: (r.left - o.left) * PO, y: (r.top - o.top) * PO, w: Math.max(r.width, 1) * PO, h: Math.max(r.height, 1) * PO });
  const fondDe = cs => { const c = coul(cs.backgroundColor); if (!c) return null; const a = opacite(cs.backgroundColor) * (+cs.opacity || 1); return a < 1 ? { color: c, transparency: Math.round((1 - a) * 100) } : { color: c }; };
  // polices présentes sur tous les ordinateurs ; le texte est très légèrement réduit pour ne jamais déborder
  const police = f => /^\W*Fraunces/i.test(f) ? ['Georgia', .9] : /^\W*Times/i.test(f) ? ['Times New Roman', .97] : /^\W*Courier/i.test(f) ? ['Courier New', .97] : ['Arial', .93];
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
