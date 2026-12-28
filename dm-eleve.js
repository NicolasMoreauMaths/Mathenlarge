/* ══════════════════════════════════════════════════════════════════════
   PAGE ÉLÈVE DES DEVOIRS MAISON — commune à tous les devoirs.
   La page d'un devoir ne contient que son énoncé (du HTML ordinaire, avec un
   <div data-q="…"></div> par réponse attendue). Ce fichier construit tout le
   reste autour : identité, suivi, clavier de maths, sauvegarde, envoi, retour
   du professeur, corrigé. Il s'appuie sur dm-moteur.js et sur le fichier de
   contenu du devoir, chargés avant lui.
   ══════════════════════════════════════════════════════════════════════ */
(function () {
'use strict';
var DM = window.MelDM;
/* Le code personnel de l'élève (compte-eleve.js). Sans ce fichier, la page marche comme avant, sans code. */
var CODE = window.COMPTE || null;
/* Le dossier où se trouve ce fichier : la page d'un devoir peut être rangée ailleurs. */
var ICI = ((document.currentScript && document.currentScript.src) || '').replace(/[^\/]*$/, '');

/* ══════════ 0. LA COQUILLE DE LA PAGE ══════════
   Tout ce qui entoure l'énoncé, identique d'un devoir à l'autre. */
var COQUILLE = {
  haut: [
  '<div class="haut">',
  '  <a href="index.html">← Mathenlarge</a>',
  '  <button type="button" class="btn-discret" id="btnSombre" aria-pressed="false">🌙 Mode sombre</button>',
  '</div>'
].join('\n'),
  avant: [
  '<div class="bandeau rebours" id="rebours">',
  '  <span aria-hidden="true">⏰</span>',
  '  <span class="rebours-lab" id="reboursLab">Temps restant avant la date limite :</span>',
  '  <span class="rebours-val" id="reboursVal">—</span>',
  '</div>',
  '',
  '<div class="bandeau alerte" id="alerteStockage" hidden>',
  '  ⚠️ Ton navigateur refuse d\'enregistrer ton travail sur cet appareil (navigation privée ?). Si tu fermes cette page, tes réponses seront perdues. Ouvre le devoir dans une fenêtre normale, ou télécharge régulièrement ta copie avec le lien en bas de page.',
  '</div>',
  '<div class="bandeau envoye" id="bandeauEnvoye" hidden></div>',
  '',
  '<!-- Copie corrigée (apparaît quand l\'élève a ouvert le lien donné par son professeur) -->',
  '<section id="copieCorrigee" hidden></section>',
  '<div class="carte retour" id="retour" hidden>',
  '  <p class="carte-titre" style="color:var(--purple)">📝 Ta copie corrigée est arrivée</p>',
  '  <div id="retourCorps"></div>',
  '</div>',
  '',
  '<div class="carte" id="quiEsTu">',
  '  <p class="carte-titre">📝 Qui es-tu ?</p>',
  '  <div class="code-zone" id="codeZone" hidden>',
  '    <form id="codeForm" novalidate><label for="id-code">🔑 Ton code personnel</label>',
  '      <div class="code-ligne"><input type="text" id="id-code" placeholder="RENARD-1234-AB" maxlength="24" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false"><button class="btn-plein" id="codeBtn">Entrer</button></div></form>',
  '    <p class="code-msg" id="codeMsg" role="status"></p>',
  '    <p class="code-aide" id="codeAide">C\'est le code donné par ton professeur, le même que pour la Pause Maths. Tu retrouves ton devoir sur n\'importe quel ordinateur, et ta copie corrigée s\'affichera ici.</p>',
  '    <div class="ou" id="codeOu">pas de code ?</div>',
  '  </div>',
  '  <div class="code-ouvert" id="codeOuvert" hidden>',
  '    <p><b id="codeNom"></b><span id="codeEtat"></span></p>',
  '    <button type="button" class="btn-discret" id="codeFin">J\'ai fini : fermer mon devoir</button>',
  '  </div>',
  '  <div class="code-local" id="codeLocal" hidden><p id="codeLocalTxt"></p><button type="button" class="btn-plein" id="codeLocalOui">Oui, je le garde avec mon code</button> <button type="button" class="btn-discret" id="codeLocalNon">Non</button></div>',
  '  <div class="ident" id="ident">',
  '    <div><label for="id-nom">Nom</label><input type="text" id="id-nom" autocomplete="off" maxlength="40"></div>',
  '    <div><label for="id-prenom">Prénom</label><input type="text" id="id-prenom" autocomplete="off" maxlength="40"></div>',
  '    <div><label for="id-classe">Classe</label><input type="text" id="id-classe" autocomplete="off" maxlength="12" placeholder="exemple : ' + DM.esc(DM.NIVEAU_COURT || '3e') + ' B"></div>',
  '  </div>',
  '</div>',
  '',
  '<details class="bandeau mode" id="modeEmploi">',
  '  <summary><span aria-hidden="true">🧭</span> Mode d\'emploi</summary>',
  '  <div class="mode-corps">',
  '    <p>🔢 <b>Une fraction :</b> touche <span class="touche">▯/▯</span>, écris le haut, <span class="touche">Suivant</span>, le bas, puis encore <span class="touche">Suivant</span>.</p>',
  '    <p>✍️ <b>Un calcul :</b> une étape par ligne. « Recopier la ligne » t\'évite de tout réécrire.</p>',
  '    <p>👀 <b>C\'est ton travail qui compte :</b> ton professeur voit le temps passé et les textes collés. Une erreur expliquée vaut mieux qu\'une réponse recopiée.</p>',
  '  </div>',
  '</details>',
  '',
  '<nav class="suivi" aria-label="Progression">',
  '  <a class="suivi-retour" href="index.html" aria-label="Retour à Mathenlarge" title="Retour à Mathenlarge">←</a>',
  '  <div class="suivi-barre" aria-hidden="true"><i id="suiviBarre"></i></div>',
  '  <span class="suivi-nb" id="suiviNb"></span>',
  '  <div class="suivi-ex" id="suiviEx"></div>',
  '  <span class="sauve" id="sauve" role="status"></span>',
  '</nav>'
].join('\n'),
  apres: [
  '<div id="leurres"></div>',
  '',
  '<!-- ═════════════ AUTO-ÉVALUATION ═════════════ -->',
  '<div class="carte" id="autoeval">',
  '  <p class="carte-titre" style="color:var(--purple)">🎯 Auto-évaluation — {{LES_COMPETENCES}}</p>',
  '  <p class="carte-sous">Pour chaque compétence, indique comment tu penses avoir réussi. Ton professeur te donnera ensuite son avis.</p>',
  '  <div id="aeLignes"></div>',
  '  <div class="legende">',
  '    <span><i style="background:#b91c1c"></i>1 · Insuffisante</span>',
  '    <span><i style="background:#f59e0b"></i>2 · Fragile</span>',
  '    <span><i style="background:#15803d"></i>3 · Satisfaisante</span>',
  '    <span><i style="background:#1d4ed8"></i>4 · Très bonne</span>',
  '  </div>',
  '</div>',
  '',
  '<!-- ═════════════ PHOTO ═════════════ -->',
  '<div class="carte">',
  '  <p class="carte-titre" style="color:var(--teal-fonce)">📷 Joindre une photo de ton brouillon (facultatif)</p>',
  '  <p class="carte-sous">Une seule photo, {{PHOTO_AIDE}}. Elle sera fortement réduite pour pouvoir être envoyée : écris gros et cadre de près.</p>',
  '  <div class="photo-ligne">',
  '    <label class="btn-plein" for="photoFichier" id="photoBtn">📎 Choisir ou prendre une photo</label>',
  '    <input type="file" id="photoFichier" accept="image/*">',
  '    <span class="photo-etat" id="photoEtat"></span>',
  '  </div>',
  '  <div class="photo-apercu" id="photoApercu"></div>',
  '</div>',
  '',
  '<!-- ═════════════ ENVOI ═════════════ -->',
  '<div class="envoi" id="envoi">',
  '  <h2>📨 Rendre mon devoir</h2>',
  '  <p id="envoiSous">Vérifie ton nom, ton prénom et ta classe, puis envoie. Ton professeur recevra ta copie.</p>',
  '  <div class="verif">',
  '    <label for="verifRep" id="verifQ">Petite vérification :</label>',
  '    <input type="text" inputmode="numeric" id="verifRep" autocomplete="off" maxlength="3" aria-describedby="verifQ">',
  '  </div>',
  '  <button type="button" class="btn-envoi" id="btnEnvoi">Envoyer mon devoir</button>',
  '  <div class="confirme" id="rappelCode" hidden>',
  '    <label for="rappelSaisie">🔑 Tu as un code personnel ? Entre-le maintenant : ta copie arrivera directement chez ton professeur, et tes réponses sont gardées.</label>',
  '    <form id="rappelForm" novalidate><input type="text" id="rappelSaisie" placeholder="RENARD-1234-AB" maxlength="24" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false"><button class="btn-clair plein">Entrer mon code</button></form>',
  '    <p class="rappel-msg" id="rappelMsg" role="status"></p>',
  '    <button type="button" class="btn-clair" id="rappelSans">Je n\'ai pas mon code</button>',
  '  </div>',
  '  <div class="confirme" id="confirme" hidden>',
  '    <span id="confirmeTxt"></span>',
  '    <div><button type="button" class="btn-clair" id="confirmeNon">Je continue mon devoir</button><button type="button" class="btn-clair" id="confirmeOui" style="background:#059669;border-color:#059669">Envoyer quand même</button></div>',
  '  </div>',
  '  <div class="envoi-msg" id="envoiMsg" role="status"></div>',
  '  <div class="envoi-plus" id="envoiSecours" hidden>',
  '    <button type="button" class="btn-clair" id="btnFichier">⬇ Télécharger ma copie (fichier à transmettre au professeur)</button>',
  '  </div>',
  '</div>',
  '<p class="sauvegarde">',
  '  Tu changes d\'appareil ? <button type="button" id="btnExport">Télécharger ma copie en cours</button> ·',
  '  <button type="button" id="btnImport">Reprendre une copie téléchargée</button>',
  '  <input type="file" id="importFichier" accept=".json,application/json" hidden>',
  '</p>',
  '',
  '<!-- ═════════════ CORRIGÉ (après la date limite) ═════════════ -->',
  '<div class="carte" id="corrige" hidden>',
  '  <p class="carte-titre" style="color:var(--green-fonce)">✅ Corrigé</p>',
  '  <p class="carte-sous">La date limite est passée : voici le corrigé. Compare-le avec tes réponses et note ce que tu veux revoir en classe.</p>',
  '  <div id="corrigeCorps"></div>',
  '</div>',
  '',
  '<footer class="pied">Mathenlarge · {{PIED}}</footer>'
].join('\n'),
  clavier: [
  '<!-- Clavier de mathématiques -->',
  '<div id="clavier" aria-hidden="true">',
  '  <div class="cl-in">',
  '    <div class="cl-tete"><span id="clInfo">Clavier de maths</span><button type="button" id="clFermer" tabindex="-1">Fermer ✕</button></div>',
  '    <div class="cl-lettres" id="clLettres" hidden></div>',
  '    <div class="cl-grille" id="clGrille"></div>',
  '  </div>',
  '</div>'
].join('\n')
};
var ENONCE_HTML = document.getElementById('enonce').innerHTML;
(function () {
  var enonce = document.getElementById('enonce'), boite = enonce.parentNode;
  var remplir = function (h) {
    return h.replace('href="index.html"', 'href="' + ICI + 'index.html"').replace('{{LES_COMPETENCES}}', DM.COMPETENCES.length === 6 ? 'les six compétences en mathématiques' : 'les compétences travaillées dans ce devoir').replace('{{PHOTO_AIDE}}', DM.esc(DM.PHOTO_AIDE || 'par exemple tes recherches au brouillon'))
      .replace('{{PIED}}', DM.esc(DM.TITRE_COURT + ' · ' + DM.NIVEAU));
  };
  boite.insertAdjacentHTML('afterbegin', remplir(COQUILLE.haut));
  enonce.insertAdjacentHTML('beforebegin', COQUILLE.avant);
  enonce.insertAdjacentHTML('afterend', remplir(COQUILLE.apres));
  document.body.insertAdjacentHTML('beforeend', COQUILLE.clavier);
})();
DM.injecterCSS();

/* ══════════ RÉGLAGES DE L'ENVOI ══════════
   Le titre, la date limite et les questions sont dans le fichier de contenu du devoir. */
var CONFIG = {
  EMAILJS_SCRIPT: 'https://cdn.jsdelivr.net/npm/@emailjs/browser@4/dist/email.min.js',
  EMAILJS_PUBLIC_KEY: '1YKIi4or8eaRiVBZb',
  EMAILJS_SERVICE_ID: 'service_ze2yuu9',
  EMAILJS_TEMPLATE_ID: 'template_3talbpa',
  BUDGET_OCTETS: 45000,      /* taille maximale d'un envoi EmailJS, avec une marge */
  PHOTO_OCTETS: 27000,       /* taille maximale de la photo jointe */
  ENVOIS_MAX: 2              /* un envoi, plus un renvoi après correction */
};

var $ = function (s, r) { return (r || document).querySelector(s); };
var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
var esc = DM.esc;
var MOINS = '−';
function cree(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; return e; }
function deux(n) { return (n < 10 ? '0' : '') + n; }

/* ══════════ 1. ENREGISTREMENT ══════════
   Tout l'état de la copie tient dans un seul objet S. Chaque réponse passe par
   repondre(), qui programme un enregistrement ; la page enregistre aussi quand
   on la quitte, la masque ou la recharge. */
var CLE = DM.ID + '_copie', CLE_PHOTO = DM.ID + '_photo', CLE_SOMBRE = 'mel_dm_sombre';
function lire(cle) { try { return localStorage.getItem(cle); } catch (e) { return null; } }
function ecrire(cle, v) { try { localStorage.setItem(cle, v); return true; } catch (e) { return false; } }
function oublier(cle) { try { localStorage.removeItem(cle); } catch (e) {} }
var stockageOk = (function () { if (!ecrire('__mel_test', '1')) return false; oublier('__mel_test'); return true; })();

function copieNeuve() {
  return { v: 1, dm: DM.ID, id: { nom: '', prenom: '', classe: '' }, r: {}, ae: {},
           tr: { o: Math.round(Date.now() / 1000), s: 0, a: 0, h: [0, 0], e: {}, f: {} }, env: [], k: {}, maj: 0 };
}
function remettreEnForme(o) {
  var n = copieNeuve();
  if (!o || o.dm !== DM.ID || typeof o !== 'object') return n;
  ['nom', 'prenom', 'classe'].forEach(function (k) { if (o.id && typeof o.id[k] === 'string') n.id[k] = o.id[k]; });
  if (o.r && typeof o.r === 'object') Object.keys(o.r).forEach(function (k) { if (DM.Q_PAR_ID[k] && typeof o.r[k] === 'string') n.r[k] = o.r[k]; });
  if (o.ae && typeof o.ae === 'object') n.ae = o.ae;
  if (o.tr && typeof o.tr === 'object') {
    ['o', 's', 'a'].forEach(function (k) { if (typeof o.tr[k] === 'number') n.tr[k] = o.tr[k]; });
    if (Array.isArray(o.tr.h)) n.tr.h = [o.tr.h[0] || 0, o.tr.h[1] || 0];
    if (o.tr.e && typeof o.tr.e === 'object') n.tr.e = o.tr.e;
    if (o.tr.f && typeof o.tr.f === 'object') n.tr.f = o.tr.f;
  }
  if (Array.isArray(o.env)) n.env = o.env;
  if (o.k && typeof o.k === 'object') DM.LEURRES.forEach(function (l) { if (typeof o.k[l.id] === 'string') n.k[l.id] = o.k[l.id].slice(0, 200); });
  n.maj = o.maj || 0;
  return n;
}
function chargerCopie() { var o = null; try { o = JSON.parse(lire(CLE) || 'null'); } catch (e) {} return remettreEnForme(o); }
/* ── Avec le code personnel ──
   La copie est alors en ligne, sous ce code et sans aucun nom (compte-eleve.js), et rien n'est écrit dans la case commune
   de l'appareil : le suivant ne trouve pas le devoir du précédent.
   avecCode : un code est ouvert. attente : le devoir n'est pas encore arrivé, on n'enregistre rien.
   rendue : la dernière copie envoyée avec le code, telle qu'elle a été envoyée. */
var avecCode = false, attente = false, rendue = null, verifie = false, modifsLigne = {};
var PHOTO_SURE = /^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+\/=]+$/;
function photoSure(p) { return typeof p === 'string' && PHOTO_SURE.test(p) ? p : ''; }
function etatEnLigne() {
  var s = JSON.parse(JSON.stringify(S)), o = { v: 1, s: s, b: [DM.QUESTIONS.filter(function (q) { return DM.etat(q, S.r[q.id]) === 'complet'; }).length, DM.QUESTIONS.length] };
  delete s.id;
  if (photo) o.ph = photo;
  if (rendue) { o.c = JSON.parse(JSON.stringify(rendue)); if (photo && o.c.ph && o.c.ph[0] === photo) o.c.ph = 1; }   /* la même photo n'est pas rangée deux fois */
  return o;
}
function copieRendue(o) {
  var c = o && o.c; if (!c || typeof c !== 'object' || !c.r) return null;
  if (c.ph === 1) c.ph = photoSure(o.ph) ? [o.ph] : []; return c;
}
var S = chargerCopie(), photo = lire(CLE_PHOTO) || '';
if (CODE) {
  CODE.relier({ champ: 'dm', sous: DM.ID, aussi: 'dmRetour.' + DM.ID, donner: etatEnLigne, etat: function (e) { etatCode(e); } });
  if (CODE.code()) {   /* page rechargée, ou code déjà entré dans une autre activité */
    var ici = CODE.ici(); S = remettreEnForme(ici && ici.s); photo = photoSure(ici && ici.ph); rendue = copieRendue(ici);
    if (ici) avecCode = true; else attente = true;
  }
}
var dejaCommence = S.maj > 0;
S.tr.s++;

var sale = false, minuterie = null, erreurStockage = !stockageOk;
/* modifs : ce qui a été changé ICI depuis le dernier enregistrement ('r:q11', 'id', 'ae', ou 'tout').
   majStock : date de la version présente dans le stockage, telle que cet onglet la connaît. */
var modifs = {}, majStock = S.maj;
function marquer(quoi) {
  sale = true; S.maj = Date.now();
  if (quoi) { modifs[quoi] = 1; modifsLigne[quoi] = 1; }
  if (!minuterie) minuterie = setTimeout(enregistrer, 300);
}
/* Le devoir est ouvert dans deux onglets ou deux fenêtres : on reprend de l'autre tout ce
   qui n'a pas été modifié ici entre-temps, pour que rien ne soit écrasé. */
function fusionner(n) {
  var change = [];
  DM.QUESTIONS.forEach(function (q) {
    var k = q.id;
    if (modifs['r:' + k] || (n.r[k] || '') === (S.r[k] || '')) return;
    if (n.r[k]) S.r[k] = n.r[k]; else delete S.r[k];
    change.push(k);
  });
  if (!modifs.id && JSON.stringify(n.id) !== JSON.stringify(S.id)) { S.id = n.id; change.push('*'); }
  if (!modifs.ae && JSON.stringify(n.ae) !== JSON.stringify(S.ae)) { S.ae = n.ae; change.push('*'); }
  if (n.env.length > S.env.length) { S.env = n.env; change.push('*'); }
  var t = S.tr, u = n.tr;
  t.o = Math.min(t.o, u.o || t.o); t.s = Math.max(t.s, u.s); t.a = Math.max(t.a, u.a);
  t.h = [Math.max(t.h[0], u.h[0]), Math.max(t.h[1], u.h[1])];
  Object.keys(u.e).forEach(function (k) { t.e[k] = Math.max(t.e[k] || 0, u.e[k] || 0); });
  Object.keys(u.f).forEach(function (k) {
    if (!Array.isArray(u.f[k])) return;
    if (!Array.isArray(t.f[k])) { t.f[k] = u.f[k].slice(); return; }
    for (var i = 0; i < 5; i++) t.f[k][i] = Math.max(t.f[k][i] || 0, u.f[k][i] || 0);
  });
  Object.keys(n.k).forEach(function (k) { if (!S.k[k]) S.k[k] = n.k[k]; });
  S.maj = Math.max(S.maj, n.maj);
  return change;
}
function repeindre(change) {
  if (!change.length) return;
  change.forEach(function (k) { if (W[k]) W[k].set(S.r[k] || ''); });
  if (change.indexOf('*') >= 0) {
    ['nom', 'prenom', 'classe'].forEach(function (k) { var e = $('#id-' + k); if (e && document.activeElement !== e) e.value = S.id[k] || ''; });
    peindreAutoEval(); peindreEnvoi();
  }
  majProgression();
}
/* Les champs invisibles à l'écran : s'ils sont remplis, on le garde en mémoire même après un rechargement. */
function releverLeurres() {
  DM.LEURRES.forEach(function (l) {
    var e = $('#lx-' + l.id), v = e ? e.value.trim().slice(0, 200) : '';
    if (v && S.k[l.id] !== v) { S.k[l.id] = v; sale = true; }
  });
}
function enregistrer() {
  clearTimeout(minuterie); minuterie = null;
  if (attente) return true;
  releverLeurres();
  if (!sale) return true;
  if (avecCode) { sale = false; modifs = {}; CODE.sauver(); afficherSauve(true); return true; }
  var change = [];
  if (!modifs.tout) {
    try {
      var o = JSON.parse(lire(CLE) || 'null');
      if (o && o.dm === DM.ID && (o.maj || 0) !== majStock) change = fusionner(remettreEnForme(o));
    } catch (e) {}
  }
  var ok = ecrire(CLE, JSON.stringify(S));
  if (ok) { sale = false; erreurStockage = false; modifs = {}; majStock = S.maj; }
  else erreurStockage = true;
  afficherSauve(ok);
  repeindre(change);
  return ok;
}
function afficherSauve(ok) {
  var el = $('#sauve'), d = new Date();
  if (avecCode) {
    var e = CODE.etat(), pb = e === 'panne';
    el.className = 'sauve ' + (pb ? 'ko' : 'ok'); el.textContent = pb ? '⚠ Pas enregistré en ligne' : e === 'ok' ? '☁️ Enregistré' : '… Enregistrement';
    $('#codeEtat').textContent = pb ? '⚠ Internet ne répond pas. Ton travail est gardé sur cet appareil et partira dès que possible : ne ferme pas la page.' : 'Ton devoir est enregistré avec ton code.';
    $('#alerteStockage').hidden = true; return;
  }
  if (ok) { el.className = 'sauve ok'; el.innerHTML = '✓ Enregistré<span class="sv-h"> à ' + deux(d.getHours()) + ' h ' + deux(d.getMinutes()) + '</span>'; }
  else { el.className = 'sauve ko'; el.textContent = '⚠ Enregistrement impossible'; }
  $('#alerteStockage').hidden = !erreurStockage;
}
window.addEventListener('pagehide', enregistrer);
window.addEventListener('beforeunload', enregistrer);
setInterval(enregistrer, 15000);
/* Si le devoir est ouvert dans deux onglets, chacun suit ce que l'autre enregistre. */
window.addEventListener('storage', function (e) {
  if (avecCode || attente || e.key !== CLE || !e.newValue) return;
  try {
    var n = remettreEnForme(JSON.parse(e.newValue));
    if (n.maj === majStock) return;
    majStock = n.maj;
    repeindre(fusionner(n));
  } catch (err) {}
});

var W = {};                 /* un « widget » par question : W[id].set(valeur) */
var progressionPrevue = false;
function repondre(id, val) {
  val = val == null ? '' : String(val);
  if ((S.r[id] || '') === val) return;
  if (val === '') delete S.r[id]; else S.r[id] = val;
  marquer('r:' + id);
  if (!progressionPrevue) { progressionPrevue = true; requestAnimationFrame(function () { progressionPrevue = false; majProgression(); }); }
  prevoirCorrige();
}

/* ══════════ 2. CHAMP MATHÉMATIQUE ET CLAVIER ══════════
   Un champ contient une ligne : des caractères et des fractions {n/d}.
   Le curseur est repéré par (ligne, position). */
var actif = null, fermeture = null;
function Champ(el, o) {
  o = o || {};
  this.el = el; this.simple = !!o.simple; this.entier = !!o.entier; this.egal = !!o.egal;
  this.lettres = o.lettres || '';   /* lettres acceptées dans un calcul littéral : 'x' */
  this.max = o.max || (this.simple ? 7 : 60);
  this.indice = o.indice || ''; this.onChange = o.onChange; this.onEntree = o.onEntree; this.onRetourVide = o.onRetourVide;
  this.racine = []; this.cur = { row: this.racine, i: 0 };
  el._champ = this;
  this.rendre();
}
Champ.prototype.val = function () { return DM.ser(this.racine); };
Champ.prototype.set = function (src) {
  this.racine = DM.parse(src || '').filter(function (n) { return n.h === undefined; });
  this.fin(); this.rendre();
};
Champ.prototype.fin = function () { this.cur = { row: this.racine, i: this.racine.length }; };
Champ.prototype.taille = function () {
  var n = 0; (function compte(r) { r.forEach(function (x) { n++; if (x.f) { compte(x.n); compte(x.d); } }); })(this.racine); return n;
};
/* Retrouve la fraction qui contient une ligne donnée. */
Champ.prototype.parent = function (row) {
  var res = null;
  (function cherche(r) {
    r.forEach(function (nd, idx) {
      if (!nd.f || res) return;
      if (nd.n === row) res = { f: nd, row: r, idx: idx, part: 'n' };
      else if (nd.d === row) res = { f: nd, row: r, idx: idx, part: 'd' };
      else { cherche(nd.n); cherche(nd.d); }
    });
  })(this.racine);
  return res;
};
Champ.prototype.rendre = function () {
  var ch = this, el = this.el, moi = actif === this;
  var m = cree('span', 'm');
  function barre() { return cree('span', 'mcaret'); }
  function construire(row, cont, racine) {
    cont._row = row;
    var prev = null, ici = moi && ch.cur.row === row;
    if (!row.length && !racine && !ici) cont.appendChild(cree('span', 'mcase'));
    row.forEach(function (nd, i) {
      if (ici && ch.cur.i === i) cont.appendChild(barre());
      var e;
      if (nd.f) {
        e = cree('span', 'mfr');
        var a = cree('span', 'mnum'), b = cree('span', 'mden');
        construire(nd.n, a); construire(nd.d, b);
        e.appendChild(a); e.appendChild(b); prev = 'v';
      } else {
        var c = nd.c;
        if ('+−×÷='.indexOf(c) >= 0) {
          var un = (c === MOINS || c === '+') && (prev === null || prev === 'op' || prev === '(');
          e = cree('span', un ? 'mun' : 'mop', c); prev = un ? 'un' : 'op';
        } else if (c === '²' || c === '³') { e = cree('span', 'mc mexp', c === '²' ? '2' : '3'); prev = 'v'; }
        else if (/^[a-z]$/.test(c)) { e = cree('span', 'mc mv'); e.appendChild(cree('i', '', c)); prev = 'v'; }   /* lettre : voir .mv dans DM.CSS */
        else { e = cree('span', 'mc', c); prev = c === '(' ? '(' : 'v'; }
      }
      e._i = i; cont.appendChild(e);
    });
    if (ici && ch.cur.i >= row.length) cont.appendChild(barre());
  }
  construire(this.racine, m, true);
  if (!this.racine.length && !moi && this.indice) m.appendChild(cree('span', 'mf-vide-txt', this.indice));
  el.textContent = ''; el.appendChild(m);
  el.classList.toggle('plein', this.racine.length > 0);
  if (moi) {
    var c = $('.mcaret', el);
    if (c && el.scrollWidth > el.clientWidth) {
      var rc = c.getBoundingClientRect(), re = el.getBoundingClientRect();
      if (rc.right > re.right - 14) el.scrollLeft += rc.right - re.right + 30;
      else if (rc.left < re.left + 14) el.scrollLeft -= re.left - rc.left + 30;
    }
  }
};
/* Place le curseur à l'endroit touché. */
Champ.prototype.viser = function (x, y) {
  var cont = this.el.firstChild, fr = $$('.mfr', this.el), k;
  for (k = 0; k < fr.length; k++) {
    var r = fr[k].getBoundingClientRect();
    if (x > r.left + 4 && x < r.right - 4) { cont = fr[k].children[y < r.top + r.height / 2 ? 0 : 1]; break; }
  }
  if (!cont || !cont._row) { this.fin(); return; }
  var row = cont._row, i = row.length;
  var enfants = Array.prototype.filter.call(cont.children, function (e) { return e._i !== undefined; });
  for (k = 0; k < enfants.length; k++) {
    var b = enfants[k].getBoundingClientRect();
    if (x < b.left + b.width / 2) { i = enfants[k]._i; break; }
  }
  this.cur = { row: row, i: i };
};
Champ.prototype.change = function () { this.rendre(); if (this.onChange) this.onChange(this.val()); };
Champ.prototype.permis = function (c) {
  if (/[0-9]/.test(c)) return true;
  if (this.lettres && c.length === 1 && this.lettres.indexOf(c) >= 0) return true;
  if (c === MOINS) return true;
  if (c === ',') return !this.entier;
  if (this.simple) return false;
  if (c === '=') return this.egal;
  return '+×÷()²³'.indexOf(c) >= 0;
};
Champ.prototype.inserer = function (c) {
  if (!this.permis(c) || this.taille() >= this.max) return;
  this.cur.row.splice(this.cur.i, 0, { c: c }); this.cur.i++;
  this.change();
};
Champ.prototype.fraction = function () {
  if (this.simple || this.cur.row !== this.racine || this.taille() >= this.max) return;
  var row = this.cur.row, i = this.cur.i, j = i;
  while (j > 0 && row[j - 1].c !== undefined && /[0-9,]/.test(row[j - 1].c)) j--;
  var pris = row.splice(j, i - j), nd = { f: 1, n: pris, d: [] };
  row.splice(j, 0, nd);
  this.cur = pris.length ? { row: nd.d, i: 0 } : { row: nd.n, i: 0 };
  this.change();
};
Champ.prototype.gauche = function () {
  var c = this.cur, p;
  if (c.i > 0) { var av = c.row[c.i - 1]; if (av.f) this.cur = { row: av.d, i: av.d.length }; else c.i--; }
  else if ((p = this.parent(c.row))) this.cur = p.part === 'd' ? { row: p.f.n, i: p.f.n.length } : { row: p.row, i: p.idx };
  this.rendre();
};
Champ.prototype.droite = function () {
  var c = this.cur, p;
  if (c.i < c.row.length) { var ap = c.row[c.i]; if (ap.f) this.cur = { row: ap.n, i: 0 }; else c.i++; }
  else if ((p = this.parent(c.row))) this.cur = p.part === 'n' ? { row: p.f.d, i: 0 } : { row: p.row, i: p.idx + 1 };
  this.rendre();
};
Champ.prototype.vertical = function (bas) {
  var p = this.parent(this.cur.row);
  if (p && bas && p.part === 'n') this.cur = { row: p.f.d, i: Math.min(this.cur.i, p.f.d.length) };
  else if (p && !bas && p.part === 'd') this.cur = { row: p.f.n, i: Math.min(this.cur.i, p.f.n.length) };
  this.rendre();
};
Champ.prototype.effacer = function () {
  var c = this.cur, p;
  if (c.i > 0) {
    var av = c.row[c.i - 1];
    if (av.f && (av.n.length || av.d.length)) { this.cur = { row: av.d, i: av.d.length }; this.rendre(); return; }
    c.row.splice(c.i - 1, 1); c.i--; this.change(); return;
  }
  if ((p = this.parent(c.row))) {
    if (p.part === 'd') { this.cur = { row: p.f.n, i: p.f.n.length }; this.rendre(); return; }
    if (!p.f.n.length && !p.f.d.length) { p.row.splice(p.idx, 1); this.cur = { row: p.row, i: p.idx }; this.change(); return; }
    this.cur = { row: p.row, i: p.idx }; this.rendre(); return;
  }
  if (!this.racine.length && this.onRetourVide) this.onRetourVide();
};
Champ.prototype.supprimer = function () {
  var c = this.cur;
  if (c.i < c.row.length && !c.row[c.i].f) { c.row.splice(c.i, 1); this.change(); }
};
Champ.prototype.suivant = function () {
  var p = this.parent(this.cur.row);
  if (p) { this.cur = p.part === 'n' ? { row: p.f.d, i: p.f.d.length } : { row: p.row, i: p.idx + 1 }; this.rendre(); return; }
  if (this.onEntree) this.onEntree(); else champSuivant(this.el);
};
Champ.prototype.touche = function (k) {
  if (k === 'frac') this.fraction();
  else if (k === 'gauche') this.gauche();
  else if (k === 'droite') this.droite();
  else if (k === 'efface') this.effacer();
  else if (k === 'suiv') this.suivant();
  else this.inserer(k);
};

function activer(ch) {
  clearTimeout(fermeture);
  if (actif === ch) { ch.rendre(); return; }
  var ancien = actif; actif = ch;
  if (ancien) { ancien.el.classList.remove('actif'); ancien.rendre(); }
  ch.el.classList.add('actif'); ch.rendre();
  ouvrirClavier(ch);
  conseils();
}
function desactiver() {
  if (!actif) return;
  var a = actif; actif = null;
  a.el.classList.remove('actif'); a.rendre();
  if (document.activeElement === a.el) a.el.blur();
  clearTimeout(fermeture); fermeture = setTimeout(fermerClavier, 140);
  conseils();
}
/* Conseils de forme sous les calculs : ils ne disent jamais si le résultat est juste. */
var conseillers = [];
function conseils() { conseillers.forEach(function (f) { f(); }); }
function allerA(ch) {
  ch.fin(); activer(ch);
  if (document.activeElement !== ch.el) ch.el.focus({ preventScroll: true });
  montrer(ch.el);
}
function montrer(el) { setTimeout(function () { try { el.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (e) {} }, 190); }
/* Champ suivant dans la même question ; au dernier, le clavier se ferme. */
function champSuivant(el) {
  var hote = el.closest('[data-q]'), tous = hote ? $$('.mf', hote) : [], i = tous.indexOf(el);
  if (i >= 0 && tous[i + 1] && tous[i + 1]._champ) allerA(tous[i + 1]._champ); else desactiver();
}

var TOUCHES = [
  ['7'], ['8'], ['9'], ['÷', 'op'], ['(', 'op'], [')', 'op'],
  ['4'], ['5'], ['6'], ['×', 'op'], ['frac', 'op', '<span class="cl-fr"><i></i><i></i></span>', 'Fraction'], ['²', 'op', '▯²', 'Au carré'],
  ['1'], ['2'], ['3'], [MOINS, 'op'], ['gauche', 'act', '◀', 'Curseur à gauche'], ['droite', 'act', '▶', 'Curseur à droite'],
  ['0'], [','], ['+', 'op'], ['efface', 'act', '⌫', 'Effacer'], ['suiv', 'suiv', 'Suivant ↵', 'Suivant']
];
function construireClavier() {
  var g = $('#clGrille');
  g.innerHTML = TOUCHES.map(function (t) {
    return '<button type="button" tabindex="-1" class="cl-k ' + (t[1] || '') + '" data-k="' + t[0] + '"' + (t[3] ? ' aria-label="' + t[3] + '"' : '') + '>' + (t[2] || t[0]) + '</button>';
  }).join('');
  function appui(e) {
    e.preventDefault();
    var b = e.target.closest('.cl-k');
    if (!b || b.disabled || !actif) return;
    actif.touche(b.dataset.k);
  }
  g.addEventListener('pointerdown', appui);
  $('#clLettres').addEventListener('pointerdown', appui);
  g.addEventListener('mousedown', function (e) { e.preventDefault(); });
  $('#clavier').addEventListener('mousedown', function (e) { e.preventDefault(); });
  $('#clFermer').addEventListener('click', desactiver);
}
function ouvrirClavier(ch) {
  var c = $('#clavier');
  $$('.cl-k', c).forEach(function (b) {
    var k = b.dataset.k;
    b.disabled = k.length === 1 ? !ch.permis(k) : (k === 'frac' && ch.simple);
  });
  /* Au-dessus des chiffres : les lettres de l'exercice (calcul littéral) et le signe « = » là où l'on peut écrire une égalité. */
  var L = $('#clLettres');
  L.hidden = !ch.lettres && !ch.egal;
  L.innerHTML = ch.lettres.split('').map(function (l) {
    return '<button type="button" tabindex="-1" class="cl-k var" data-k="' + l + '" aria-label="Lettre ' + l + '">' + l + '</button>';
  }).join('') + (ch.egal ? '<button type="button" tabindex="-1" class="cl-k egal" data-k="=" aria-label="Égal">=</button>' : '');
  $('#clInfo').textContent = ch.simple ? 'Écris un nombre' : ch.lettres ? 'Clavier de maths — la lettre est au-dessus des chiffres' : ch.egal ? 'Clavier de maths — le signe = est au-dessus des chiffres' : 'Clavier de maths — fraction : ▯/▯ puis Suivant';
  c.classList.add('ouvert');
  document.body.style.setProperty('--clavier-h', c.offsetHeight + 'px');
  montrer(ch.el);
}
function fermerClavier() {
  if (actif) return;
  $('#clavier').classList.remove('ouvert');
  document.body.style.setProperty('--clavier-h', '0px');
}
document.addEventListener('mousedown', function (e) { if (e.target.closest && e.target.closest('.mf')) e.preventDefault(); });
document.addEventListener('click', function (e) {
  var mf = e.target.closest('.mf');
  if (mf && mf._champ) {
    var ch = mf._champ;
    ch.viser(e.clientX, e.clientY); activer(ch);
    if (document.activeElement !== mf) mf.focus({ preventScroll: true });
    return;
  }
  if (e.target.closest('#clavier') || e.target.closest('.calc-outils') || e.target.closest('.calc-x')) return;
  desactiver();
});
document.addEventListener('focusin', function (e) {
  var mf = e.target.closest && e.target.closest('.mf');
  if (mf && mf._champ) { if (actif !== mf._champ) { mf._champ.fin(); activer(mf._champ); } return; }
  if (e.target.closest && e.target.closest('#clavier')) return;
  desactiver();
});
var CLES = { '-': MOINS, '−': MOINS, '–': MOINS, '*': '×', 'x': '×', 'X': '×', '×': '×', ':': '÷', '÷': '÷', '.': ',', ',': ',', '+': '+', '(': '(', ')': ')', '²': '²', '³': '³', '=': '=' };
document.addEventListener('keydown', function (e) {
  if (!actif || e.ctrlKey || e.metaKey) return;
  if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
  var k = e.key, fait = true;
  if (/^[0-9]$/.test(k)) actif.inserer(k);
  else if (k.length === 1 && actif.lettres && actif.lettres.indexOf(k.toLowerCase()) >= 0) actif.inserer(k.toLowerCase());
  else if (CLES[k]) actif.inserer(CLES[k]);
  else if (k === '/') actif.fraction();
  else if (k === 'Backspace') actif.effacer();
  else if (k === 'Delete') actif.supprimer();
  else if (k === 'ArrowLeft') actif.gauche();
  else if (k === 'ArrowRight') actif.droite();
  else if (k === 'ArrowDown') actif.vertical(true);
  else if (k === 'ArrowUp') actif.vertical(false);
  else if (k === 'Home') { actif.cur = { row: actif.racine, i: 0 }; actif.rendre(); }
  else if (k === 'End') { actif.fin(); actif.rendre(); }
  else if (k === 'Enter') actif.suivant();
  else if (k === 'Escape') desactiver();
  else if (k === ' ') { /* pas d'espace dans un calcul, et la page ne défile pas */ }
  else fait = false;
  if (fait) e.preventDefault();
});

/* ══════════ 3. LES WIDGETS DE RÉPONSE ══════════ */
function champHTML(cls, label, i) {
  return '<span class="mf ' + cls + '" tabindex="0" role="textbox" aria-label="' + esc(label) + '"' + (i !== undefined ? ' data-i="' + i + '"' : '') + '></span>';
}

/* — Phrase ou calcul à trous — */
function wTrous(q, h) {
  function math(t) { return t.t === 'n' || t.t === 'c'; }
  h.innerHTML = '<div class="trous' + (q.grille ? ' grille' : '') + (q.guide ? ' guide' : '') + (q.etapes ? ' etapes' : '') + '">' + DM.gabarit(q.tpl, function (i) {
    var t = q.trous[i];
    if (math(t)) return champHTML('mf-trou' + (t.t === 'c' ? ' mf-expr' : ''), 'Réponse ' + (i + 1), i);
    if (t.t === 's') return '<select class="tr-sel videsel" data-i="' + i + '" aria-label="Réponse ' + (i + 1) + '"><option value="">choisir…</option>' +
      t.o.map(function (o) { return '<option>' + esc(o) + '</option>'; }).join('') + '</select>';
    return '<input class="tr-mot" type="text" data-i="' + i + '" size="' + (t.l + 1) + '" maxlength="28" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" aria-label="Mot à écrire ' + (i + 1) + '">';
  }) + '</div>';
  var els = q.trous.map(function (t, i) { return $('[data-i="' + i + '"]', h); });
  function valeur() {
    var v = els.map(function (e, i) { return math(q.trous[i]) ? e._champ.val() : e.value.replace(/\|/g, '/').trim(); });
    return v.join('') === '' ? '' : v.join('|');
  }
  function maj() { repondre(q.id, valeur()); }
  els.forEach(function (e, i) {
    var t = q.trous[i];
    if (t.t === 'n') new Champ(e, { simple: true, onChange: maj });
    else if (t.t === 'c') new Champ(e, { egal: true, lettres: t.l || '', max: 40, onChange: maj });
    else if (t.t === 's') e.addEventListener('change', function () { e.classList.toggle('videsel', !e.value); e.classList.toggle('plein', !!e.value); maj(); });
    else e.addEventListener('input', function () { e.classList.toggle('plein', !!e.value.trim()); maj(); });
  });
  return { set: function (val) {
    var hh = DM.trous(q, val);
    els.forEach(function (e, i) {
      var t = q.trous[i];
      if (math(t)) e._champ.set(hh[i]);
      else { e.value = hh[i]; if (t.t === 's') e.classList.toggle('videsel', !e.value); e.classList.toggle('plein', !!e.value); }
    });
  } };
}

/* — Calcul rédigé, une étape par ligne — */
function wCalcul(q, h) {
  var lignes = [''], champs = [];
  h.innerHTML = '<div class="calc' + (q.libre ? ' libre' : '') + '">' +
    (q.donne ? '<div class="calc-donne">' + DM.math(q.nom + '=' + q.donne) + '</div>' : '') +
    '<div class="calc-lignes"></div><div class="calc-aide" role="status" hidden></div><div class="calc-outils">' +
    '<button type="button" class="btn-mini fort" data-a="copier">⧉ Recopier la ligne</button>' +
    '<button type="button" class="btn-mini" data-a="ajouter">+ Ligne vide</button></div></div>';
  var zone = $('.calc-lignes', h), aide = $('.calc-aide', h);
  /* On ne juge que la forme, et jamais la ligne que l'élève est en train d'écrire. */
  function conseiller() {
    var enCours = actif ? champs.indexOf(actif) : -1, msg = [], dern = -1;
    lignes.forEach(function (l, i) { if (l.trim()) dern = i; });
    lignes.forEach(function (l, i) {
      if (!l.trim() || i === enCours) return;
      if (DM.valeursLigne(l).some(function (v) { return v === null; }))
        msg.push('⚠️ Ligne ' + (i + 1) + ' : elle ne peut pas être calculée telle quelle. Vérifie les parenthèses, les cases de fraction vides et les signes en trop.');
    });
    if (q.simpl && dern >= 0 && dern !== enCours && DM.forme(lignes[dern]) === 'red')
      msg.push('💡 Ta dernière ligne est une fraction que l\'on peut encore simplifier.');
    aide.hidden = !msg.length;
    aide.innerHTML = msg.map(function (m) { return '<div>' + m + '</div>'; }).join('');
  }
  conseillers.push(conseiller);
  function valeur() { return lignes.join('').trim() === '' ? '' : lignes.join('\n'); }
  function maj() { repondre(q.id, valeur()); }
  function construire(focus) {
    zone.textContent = ''; champs = [];
    lignes.forEach(function (src, i) {
      var l = cree('div', 'calc-l');
      var pre = cree('span', 'calc-pre'); pre.innerHTML = DM.prefixe(q, i) ? DM.math(DM.prefixe(q, i)) : '';
      var f = cree('span', 'mf mf-ligne'); f.tabIndex = 0; f.setAttribute('role', 'textbox');
      f.setAttribute('aria-label', (q.donne ? 'Calcul ' + q.nom : 'Calcul') + ', ligne ' + (i + 1));
      var x = cree('button', 'calc-x', '×'); x.type = 'button'; x.setAttribute('aria-label', 'Supprimer la ligne ' + (i + 1)); x.title = 'Supprimer cette ligne';
      x.addEventListener('click', function () { retirer(i); });
      l.appendChild(pre); l.appendChild(f); l.appendChild(x); zone.appendChild(l);
      var ch = new Champ(f, {
        egal: true, lettres: q.lettres || '',
        indice: i === 0 ? (q.libre ? 'Écris ton calcul ici' : 'Première étape') : 'Étape suivante',
        onChange: function (v) { lignes[i] = v; maj(); },
        onEntree: function () {
          if (!lignes[i].trim()) return;
          if (i === lignes.length - 1) { if (lignes.length >= 10) return; lignes.push(''); construire(i + 1); }
          else allerA(champs[i + 1]);
        },
        onRetourVide: function () { if (lignes.length > 1) retirer(i); }
      });
      ch.set(src); champs.push(ch);
    });
    if (focus !== undefined && champs[focus]) allerA(champs[focus]);
    conseiller();
  }
  function retirer(i) {
    if (lignes.length === 1) lignes[0] = ''; else lignes.splice(i, 1);
    construire(Math.max(0, i - 1)); maj();
  }
  $('.calc-outils', h).addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    var dern = lignes.length - 1;
    if (b.dataset.a === 'ajouter') {
      if (lignes.length >= 10) return;
      if (lignes[dern].trim() === '') { construire(dern); return; }
      lignes.push(''); construire(dern + 1); return;
    }
    var source = '';
    for (var k = dern; k >= 0; k--) if (lignes[k].trim()) { source = lignes[k]; break; }
    if (!source) source = q.donne || '';
    if (!source) { construire(0); return; }
    if (lignes[dern].trim() === '') { lignes[dern] = source; construire(dern); }
    else { if (lignes.length >= 10) return; lignes.push(source); construire(dern + 1); }
    maj();
  });
  construire();
  return { set: function (val) { lignes = val ? String(val).split('\n').slice(0, 10) : ['']; construire(); } };
}

/* — Zone de rédaction : texte, puces de symboles, traces de saisie — */
var PUCES = [MOINS, '×', '÷', '²', '′', '(', ')'];
var texteActif = null;
function redacHTML(indice) {
  return '<div class="redac"><textarea rows="2" maxlength="900" placeholder="' + esc(indice || '') + '"></textarea>' +
    '<div class="puces"><span>Symboles :</span>' + PUCES.map(function (s) { return '<button type="button" class="puce" tabindex="-1" data-s="' + s + '">' + s + '</button>'; }).join('') + '</div></div>';
}
function grandir(ta) { ta.style.height = 'auto'; ta.style.height = (ta.scrollHeight + 2) + 'px'; }
function brancherRedac(q, h, surSaisie) {
  var ta = $('textarea', h), avant = 0, colle = false;
  function f() { return S.tr.f[q.id] || (S.tr.f[q.id] = [0, 0, 0, 0, 0]); }
  function noteColle(txt) { var d = f(); d[1]++; d[2] += (txt || '').length; colle = true; }
  ta.addEventListener('paste', function (e) { var t = ''; try { t = (e.clipboardData || window.clipboardData).getData('text') || ''; } catch (err) {} noteColle(t); });
  ta.addEventListener('drop', function (e) { var t = ''; try { t = e.dataTransfer.getData('text') || ''; } catch (err) {} noteColle(t); });
  ta.addEventListener('input', function (e) {
    var n = ta.value.length, delta = n - avant, type = e.inputType || '';
    avant = n; grandir(ta);
    if (colle || /Paste|Drop/.test(type)) { colle = false; }
    else if (delta > 0) { var d = f(); if (delta <= 3) d[0] += delta; else { d[0]++; if (delta > d[3]) d[3] = delta; } }
    surSaisie();
  });
  ta.addEventListener('focus', function () { texteActif = q.id; });
  ta.addEventListener('blur', function () { if (texteActif === q.id) texteActif = null; });
  $('.puces', h).addEventListener('mousedown', function (e) { e.preventDefault(); });
  $('.puces', h).addEventListener('click', function (e) {
    var b = e.target.closest('.puce'); if (!b) return;
    var a = ta.selectionStart, z = ta.selectionEnd;
    ta.setRangeText(b.dataset.s, a, z, 'end'); ta.focus();
    avant = ta.value.length; f()[0]++; grandir(ta); surSaisie();
  });
  ta._poser = function (v) { ta.value = v; avant = v.length; grandir(ta); };
  return ta;
}

/* — Vrai / Faux (ou Oui / Non) puis justification — */
function wChoix(q, h) {
  var choix = '';
  h.innerHTML = '<div class="choix"><div class="choix-btns" role="radiogroup" aria-label="Ton choix">' +
    q.opts.map(function (o) { return '<button type="button" class="choix-b" role="radio" aria-checked="false" data-v="' + o + '">' + o + '</button>'; }).join('') +
    '</div>' + redacHTML('Choisis d\'abord « ' + q.opts[0] + ' » ou « ' + q.opts[1] + ' », puis justifie ici.') + '</div>';
  var ta = brancherRedac(q, h, maj), btns = $$('.choix-b', h);
  function valeur() { var t = ta.value.replace(/\|/g, '/'); return (!choix && !t.trim()) ? '' : choix + '|' + t; }
  function maj() { repondre(q.id, valeur()); }
  function peindre() { btns.forEach(function (b) { b.setAttribute('aria-checked', b.dataset.v === choix ? 'true' : 'false'); }); }
  btns.forEach(function (b) {
    b.addEventListener('click', function () {
      choix = choix === b.dataset.v ? '' : b.dataset.v; peindre();
      var t = ta.value.trim();
      var amorceSeule = !t || q.opts.some(function (k) { return DM.amorce(q, k).trim() === t; });
      if (amorceSeule) ta._poser(choix ? DM.amorce(q, choix) : '');
      else if (choix) {
        /* l'élève change d'avis après avoir rédigé : le début de sa phrase suit son nouveau choix, son texte reste */
        var brut = ta.value, ancien = q.opts.map(function (k) { return DM.amorce(q, k); }).filter(function (a) { return a && a !== DM.amorce(q, choix) && brut.indexOf(a) === 0; })[0];
        if (ancien) ta._poser(DM.amorce(q, choix) + brut.slice(ancien.length));
      }
      maj();
      if (choix) { ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length); }
    });
  });
  return { set: function (val) { var c = DM.choix(val); choix = c.c; peindre(); ta._poser(c.t); } };
}

/* — Rédaction avec un début de phrase déjà écrit — */
function wTexte(q, h) {
  h.innerHTML = redacHTML('');
  var ta = brancherRedac(q, h, function () {
    var t = ta.value;
    repondre(q.id, (!t.trim() || t.trim() === q.amorce.trim()) ? '' : t.replace(/\|/g, '/'));
  });
  return { set: function (val) { ta._poser(val || q.amorce || ''); } };
}

/* — Construction sur quadrillage — */
function wPlanche(q, h) {
  var cfg = DM.PLANCHES[q.planche], U = DM.U;
  var places = {}, actifNom = cfg.cibles[0].nom, histo = [], tire = null, depart = null;
  var aTraits = cfg.cibles.some(function (c) { return c.de || c.vers; }), traits = true;
  h.innerHTML = '<div class="planche"><div class="planche-barre">' +
    cfg.cibles.map(function (c) { return '<button type="button" class="pt-puce" data-nom="' + esc(c.nom) + '" aria-label="Point ' + esc(c.nom) + ' (flèches du clavier pour le déplacer)">' + esc(c.nom) + '</button>'; }).join('') +
    '<span class="sep"></span>' + (aTraits ? '<label class="interr"><input type="checkbox" checked> Traits de construction</label>' : '') +
    '<button type="button" class="btn-mini" data-a="annuler">↶ Annuler</button><button type="button" class="btn-mini" data-a="effacer">Effacer</button></div>' +
    '<div class="planche-zone">' + DM.planche(cfg, {}, {}) + '</div><div class="planche-info" aria-live="polite"></div></div>';
  var svg = $('svg', h), gT = $('[data-c="traces"]', svg), gP = $('[data-c="points"]', svg), gV = $('[data-c="viseur"]', svg);
  var puces = $$('.pt-puce', h), info = $('.planche-info', h);
  function valeur() { return DM.ecrirePlaces(cfg, places); }
  function premierLibre() { for (var i = 0; i < cfg.cibles.length; i++) if (!places[cfg.cibles[i].nom]) return cfg.cibles[i].nom; return null; }
  function traces() { gT.innerHTML = DM.plancheTraces(cfg, places, { traits: traits && aTraits }); }
  function peindre() {
    traces();
    gP.innerHTML = DM.planchePoints(cfg, places, { actif: actifNom });
    puces.forEach(function (b) { b.classList.toggle('place', !!places[b.dataset.nom]); b.classList.toggle('actif', b.dataset.nom === actifNom); });
    if (!actifNom) info.textContent = 'Tous les points sont placés. Touche un point pour le déplacer.';
    else if (places[actifNom]) info.textContent = 'Fais glisser ' + actifNom + ', ou touche un autre nœud du quadrillage pour le déplacer.';
    else info.textContent = 'Touche un nœud du quadrillage pour placer ' + actifNom + '.';
  }
  function memoriser() { histo.push(valeur()); if (histo.length > 40) histo.shift(); }
  function noeud(e) {
    var m = svg.getScreenCTM(); if (!m) return null;
    var pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
    var p = pt.matrixTransform(m.inverse());
    if (p.x < -DM.PAD || p.y < -DM.PAD || p.x > cfg.cols * U + DM.PAD || p.y > cfg.rows * U + DM.PAD) return null;
    return [Math.max(0, Math.min(cfg.cols, Math.round(p.x / U))), Math.max(0, Math.min(cfg.rows, Math.round(p.y / U)))];
  }
  function poser(nom, n) {
    memoriser(); places[nom] = n;
    actifNom = premierLibre(); peindre(); repondre(q.id, valeur());
  }
  function bougerPoignee(nom, n) {
    var g = null; $$('.bd-pg', gP).forEach(function (x) { if (x.dataset.nom === nom) g = x; });
    if (!g) return;
    var c = cfg.cibles.filter(function (x) { return x.nom === nom; })[0], d = DM.DIRS[c.dir] || DM.DIRS.ne;
    $$('circle', g).forEach(function (o) { o.setAttribute('cx', n[0] * U); o.setAttribute('cy', n[1] * U); });
    var t = $('text', g); t.setAttribute('x', n[0] * U + d[0]); t.setAttribute('y', n[1] * U + d[1]);
  }
  function viseur(n) {
    gV.innerHTML = (n && actifNom && !tire) ? '<circle class="bd-viseur" cx="' + n[0] * U + '" cy="' + n[1] * U + '" r="10"/><circle class="bd-viseur-pt" cx="' + n[0] * U + '" cy="' + n[1] * U + '" r="4"/>' : '';
  }
  svg.addEventListener('pointerdown', function (e) {
    if (e.button) return;
    var g = e.target.closest('.bd-pg');
    if (g) {
      actifNom = g.dataset.nom; tire = { nom: actifNom, avant: valeur(), bouge: false, id: e.pointerId };
      try { svg.setPointerCapture(e.pointerId); } catch (err) {}
      g.classList.add('tire'); viseur(null);
      puces.forEach(function (b) { b.classList.toggle('actif', b.dataset.nom === actifNom); });
      $$('.bd-pe', gP).forEach(function (c) { c.classList.toggle('actif', c.parentNode === g); });
      e.preventDefault(); return;
    }
    depart = { x: e.clientX, y: e.clientY };
  });
  svg.addEventListener('pointermove', function (e) {
    if (tire) {
      var n = noeud(e), p = places[tire.nom];
      if (n && (p[0] !== n[0] || p[1] !== n[1])) { places[tire.nom] = n; tire.bouge = true; bougerPoignee(tire.nom, n); traces(); }
      return;
    }
    if (e.pointerType === 'mouse') viseur(noeud(e));
  });
  function fin(e) {
    if (tire) {
      var t = tire; tire = null;
      if (t.bouge) { histo.push(t.avant); actifNom = premierLibre(); repondre(q.id, valeur()); }
      peindre(); return;
    }
    var d = depart; depart = null;
    if (!d || e.type === 'pointercancel') return;
    if (Math.abs(e.clientX - d.x) > 12 || Math.abs(e.clientY - d.y) > 12) return;
    var n = noeud(e);
    if (n && actifNom) poser(actifNom, n);
  }
  svg.addEventListener('pointerup', fin);
  svg.addEventListener('pointercancel', fin);
  svg.addEventListener('pointerleave', function () { viseur(null); });
  puces.forEach(function (b) {
    b.addEventListener('click', function () { actifNom = b.dataset.nom; peindre(); });
    b.addEventListener('keydown', function (e) {
      var d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
      if (!d) return;
      e.preventDefault();
      var nom = b.dataset.nom, p = places[nom] || [Math.round(cfg.cols / 2) - d[0], Math.round(cfg.rows / 2) - d[1]];
      memoriser();
      places[nom] = [Math.max(0, Math.min(cfg.cols, p[0] + d[0])), Math.max(0, Math.min(cfg.rows, p[1] + d[1]))];
      actifNom = nom; peindre(); repondre(q.id, valeur());
    });
  });
  $('.planche-barre', h).addEventListener('click', function (e) {
    var b = e.target.closest('[data-a]'); if (!b) return;
    if (b.dataset.a === 'annuler') { if (!histo.length) return; places = DM.lirePlaces(histo.pop()); }
    else { if (!valeur()) return; memoriser(); places = {}; }
    actifNom = premierLibre(); peindre(); repondre(q.id, valeur());
  });
  var cb = $('.interr input', h);
  if (cb) cb.addEventListener('change', function () { traits = cb.checked; traces(); });
  peindre();
  return { set: function (val) { places = DM.lirePlaces(val); histo = []; actifNom = premierLibre(); peindre(); } };
}

/* — Figures à observer (sans construction) — */
function planchesFixes() {
  $$('[data-fixe]').forEach(function (h) {
    h.innerHTML = '<div class="planche fixe"><div class="planche-zone">' + DM.planche(DM.PLANCHES[h.dataset.fixe]) + '</div></div>';
  });
  /* Figure animée (data-anime="nom de la planche") : la figure glisse jusqu'à son image. */
  $$('[data-anime]').forEach(animer);
}
function animer(v) {
  var cfg = DM.PLANCHES[v.dataset.anime];
  v.innerHTML = '<div class="planche fixe"><div class="planche-zone">' + DM.planche(cfg) + '</div>' +
    '<div class="outils" style="justify-content:center"><button type="button" class="btn-mini fort">' + esc(cfg.bouton || '▶ Voir la figure glisser') + '</button></div></div>';
  var g = $('[data-c="glisse"]', v), btn = $('button', v), enCours = false;
  btn.addEventListener('click', function () {
    if (enCours) return;
    enCours = true; btn.disabled = true;
    var t0 = null, duree = 2600;
    function pas(t) {
      if (t0 === null) t0 = t;
      var x = Math.min(1, (t - t0) / duree), doux = x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
      g.innerHTML = DM.plancheGlisse(cfg, doux, x >= 1);
      if (x < 1) requestAnimationFrame(pas); else { enCours = false; btn.disabled = false; btn.textContent = '↻ Revoir le glissement'; }
    }
    requestAnimationFrame(pas);
  });
}

/* — Schéma de la mosaïque — */
function wMosa(q, h) {
  var cases = [], coul = 'b', NOMS = { b: 'Bleu', j: 'Jaune', '.': 'Gomme' };
  function pal(k, fond) { return '<button type="button" class="pal" data-c="' + k + '" aria-pressed="false"><i style="background:' + fond + '"></i>' + NOMS[k] + '</button>'; }
  h.innerHTML = '<div class="mosa-zone"><div class="mosa-hote"></div><div><div class="palette" role="group" aria-label="Couleur à utiliser">' +
    pal('b', '#2f6fde') + pal('j', '#f5b921') + pal('.', '#fff') + '</div><p class="mosa-compte"></p></div></div>';
  var hote = $('.mosa-hote', h), compte = $('.mosa-compte', h);
  function valeur() { var s = cases.join(''); return /[bj]/.test(s) ? s : ''; }
  function peindre() {
    hote.innerHTML = DM.mosaique(cases.join(''), { actif: true });
    $$('.pal', h).forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.c === coul ? 'true' : 'false'); });
    var b = cases.filter(function (c) { return c === 'b'; }).length, j = cases.filter(function (c) { return c === 'j'; }).length;
    compte.textContent = 'Bleu : ' + b + ' · Jaune : ' + j + ' · Blanc : ' + (DM.mosaCases() - b - j);
  }
  hote.addEventListener('click', function (e) {
    var c = e.target.closest('.mosa-c'); if (!c) return;
    var i = +c.dataset.i;
    cases[i] = (coul === '.' || cases[i] === coul) ? '.' : coul;
    peindre(); repondre(q.id, valeur());
    var n = $('.mosa-c[data-i="' + i + '"]', hote); if (n) n.focus({ preventScroll: true });
  });
  $('.palette', h).addEventListener('click', function (e) { var b = e.target.closest('.pal'); if (b) { coul = b.dataset.c; peindre(); } });
  function poser(val) { cases = []; for (var i = 0, n = DM.mosaCases(); i < n; i++) { var c = String(val || '')[i]; cases.push(c === 'b' || c === 'j' ? c : '.'); } peindre(); }
  poser('');
  return { set: poser };
}

/* — Tableau d'essais — */
function wEssais(q, h) {
  var rangs = [];
  var COLS = DM.colonnesEssais(q);
  h.innerHTML = '<table class="essais"><thead><tr><th></th>' + COLS.map(function (c) { return '<th>' + esc(c).replace(' ', '<br>') + '</th>'; }).join('') + '</tr></thead><tbody></tbody></table>' +
    '<div class="outils"><button type="button" class="btn-mini">+ Ajouter un essai</button></div>';
  var corps = $('tbody', h), NOMS = COLS.map(function (c) { return c.toLowerCase(); });
  function valeur() {
    var r = rangs.slice();
    while (r.length && r[r.length - 1].join('') === '') r.pop();
    return r.map(function (c) { return c.join(','); }).join(';');
  }
  function construire(focus) {
    corps.textContent = '';
    rangs.forEach(function (c, i) {
      var tr = cree('tr'); tr.appendChild(cree('td', '', 'Essai ' + (i + 1)));
      c.forEach(function (v, k) {
        var td = cree('td'), f = cree('span', 'mf mf-trou'); f.tabIndex = 0; f.setAttribute('role', 'textbox');
        f.setAttribute('aria-label', 'Essai ' + (i + 1) + ', ' + NOMS[k]);
        td.appendChild(f); tr.appendChild(td);
        new Champ(f, { simple: true, entier: true, max: 4, onChange: function (x) { rangs[i][k] = x; repondre(q.id, valeur()); } }).set(v);
      });
      corps.appendChild(tr);
    });
    if (focus !== undefined) { var m = $$('.mf', corps)[focus * 3]; if (m) allerA(m._champ); }
  }
  $('button', h).addEventListener('click', function () { if (rangs.length >= 8) return; rangs.push(['', '', '']); construire(rangs.length - 1); });
  function poser(val) {
    rangs = DM.essais(val).map(function (c) { return c.slice(0, 3); });
    while (rangs.length < 3) rangs.push(['', '', '']);
    construire();
  }
  poser('');
  return { set: poser };
}

/* — Script Scratch : assembler les blocs, compléter les valeurs, tester le programme —
   Trois façons de poser un bloc : le faire glisser (à la souris, ou au doigt après un appui prolongé),
   le toucher (il va à la fin du programme, puis les repères « ici » permettent de le déplacer), ou au clavier.
   La structure de la page n'est reconstruite que lorsque le programme change : pendant un geste,
   on ne touche qu'aux classes, pour ne jamais retirer l'élément que le doigt est en train de tenir. */
function wBlocs(q, h) {
  var E = { script: [], vals: {} }, sel = null, tire = null, avaleClic = false, image = null;
  var avecScene = q.scene !== false;
  h.innerHTML = '<div class="scratch' + (avecScene ? '' : ' sans-scene') + '">' +
    '<div class="sc-reserve"><p class="sc-titre">Blocs à placer</p><div class="sc-pool"></div></div>' +
    '<div class="sc-zone"><p class="sc-titre">🧩 Ton programme</p><div class="sc-script"></div></div>' +
    (avecScene ? '<div class="sc-essai"><p class="sc-titre">Ce que trace ton programme</p><div class="sc-scene"></div>' +
      '<button type="button" class="sc-go"><span aria-hidden="true">⚑</span> Tester mon programme</button><p class="sc-dit" aria-live="polite"></p></div>' : '') +
    '</div><p class="sc-aide" aria-live="polite"></p>';
  var racine = $('.scratch', h), script = $('.sc-script', h), pool = $('.sc-pool', h), aide = $('.sc-aide', h), scene = $('.sc-scene', h), dit = $('.sc-dit', h);
  var AIDE = 'Touche un bloc pour l\'ajouter à ton programme, ou fais-le glisser (au doigt : garde-le appuyé un instant).';
  function valeur() { return DM.ecrireBlocs(q, E); }
  function nomBloc(k) { return DM.blocDe(q, k).t.replace('⟨⟩', '…'); }
  function estBoucle(k) { return DM.blocDe(q, k).fait === 'repeter'; }
  function neuf(k) { var it = { k: k }; if (estBoucle(k)) it.dans = []; return it; }
  /* où se trouve un bloc dans le programme : { liste, i, it }, ou null s'il est encore dans la réserve */
  function trouver(k, liste) {
    liste = liste || E.script;
    for (var n = 0; n < liste.length; n++) {
      if (liste[n].k === k) return { liste: liste, i: n, it: liste[n] };
      if (liste[n].dans) { var r = trouver(k, liste[n].dans); if (r) return r; }
    }
    return null;
  }
  function prise(k, pose) {
    return '<div class="sc-rang"><span class="sc-prise" data-k="' + k + '" role="button" tabindex="0" aria-pressed="false" aria-label="Bloc « ' + esc(nomBloc(k)) + ' »">' +
      DM.blocHTML(DM.blocDe(q, k), { val: champHTML('mf-trou sc-champ', 'Valeur du bloc « ' + nomBloc(k) + ' »') }) + '</span>' +
      (pose ? '<button type="button" class="sc-x" data-k="' + k + '" aria-label="Retirer le bloc « ' + esc(nomBloc(k)) + ' » du programme" title="Retirer du programme">✕</button>' : '') + '</div>';
  }
  function repere(l, n, seul) {
    return '<div class="sc-gap' + (seul ? ' seul' : '') + '" data-l="' + l + '" data-i="' + n + '">' + (seul ? '<span class="sc-ici-txt">' + (l ? 'Les blocs à répéter vont ici' : 'Pose ici ton premier bloc') + '</span>' : '') +
      '<button type="button" class="sc-ici" tabindex="-1" aria-label="Placer le bloc choisi ici">ici</button></div>';
  }
  function liste(items, l) {
    var out = '';
    for (var n = 0; n <= items.length; n++) {
      out += repere(l, n, !items.length);
      if (n < items.length) {
        var it = items[n];
        out += it.dans ? '<div class="sc-boucle" data-b="' + it.k + '">' + prise(it.k, true) + '<div class="sc-dans">' + liste(it.dans, it.k) + '</div><span class="sc-pied"></span></div>' : prise(it.k, true);
      }
    }
    return out;
  }
  function peindre(focus) {
    var poses = DM.blocsPoses(E.script);
    script.innerHTML = liste(E.script, '');
    pool.innerHTML = q.blocs.filter(function (b) { return poses.indexOf(b.k) < 0; }).map(function (b) { return prise(b.k, false); }).join('') ||
      '<p class="sc-fini">Tous les blocs sont dans ton programme.</p>';
    $$('.sc-prise', h).forEach(function (p) {
      var k = p.dataset.k, f = $('.mf', p);
      if (f) new Champ(f, { simple: true, entier: true, max: 4, onChange: function (v) { E.vals[k] = v; change(); } }).set(E.vals[k] || '');
    });
    marquer();
    if (focus) { var c = $(focus, h); if (c) c.focus({ preventScroll: true }); }
  }
  /* le bloc choisi, et les repères « ici » où il peut aller (jamais dans sa propre boucle, ni là où il est déjà) */
  function marquer() {
    racine.classList.toggle('sc-choix', !!sel);
    $$('.sc-prise', h).forEach(function (p) {
      var oui = p.dataset.k === sel;
      p.classList.toggle('choisi', oui); p.setAttribute('aria-pressed', oui); p.parentNode.classList.toggle('choisi', oui);
    });
    var pos = sel ? trouver(sel) : null;
    $$('.sc-gap', h).forEach(function (g) {
      var n = +g.dataset.i, inutile = !sel || g.dataset.l === sel || (pos && pos.liste === listeDe(g.dataset.l) && (n === pos.i || n === pos.i + 1));
      g.classList.toggle('non', !!inutile);
      $('.sc-ici', g).tabIndex = inutile ? -1 : 0;
    });
  }
  function listeDe(l) { if (!l) return E.script; var p = trouver(l); return p ? p.it.dans : null; }
  function scenePropre() {
    if (!avecScene) return;
    scene.innerHTML = DM.sceneHTML({ segs: [], x: 0, y: 0, cap: 0 });
    dit.textContent = '';
  }
  function change() { scenePropre(); repondre(q.id, valeur()); }
  function poser(k, l, n) {
    var cible = listeDe(l), pos = trouver(k), it;
    if (!cible || l === k) return;
    if (pos) { if (pos.liste === cible && pos.i < n) n--; it = pos.liste.splice(pos.i, 1)[0]; }
    else it = neuf(k);
    cible.splice(n, 0, it); sel = null; aide.textContent = AIDE;
    peindre('.sc-prise[data-k="' + k + '"]'); change();
  }
  function ranger(k) {
    var pos = trouver(k); if (!pos) return;
    pos.liste.splice(pos.i, 1); sel = null; aide.textContent = AIDE;
    peindre('.sc-prise[data-k="' + k + '"]'); change();
  }
  function toucher(k) {
    if (sel === k) { sel = null; aide.textContent = AIDE; marquer(); return; }
    if (!trouver(k)) {
      E.script.push(neuf(k)); sel = k;
      peindre('.sc-prise[data-k="' + k + '"]'); change();
      aide.textContent = E.script.length > 1 ? 'Bloc ajouté à la fin du programme. Pour le mettre ailleurs, touche un repère « ici ».' : AIDE;
      if (E.script.length === 1) { sel = null; marquer(); }
      return;
    }
    sel = k; marquer();
    aide.textContent = 'Touche un repère « ici » pour déplacer ce bloc, ou ✕ pour le retirer du programme.';
  }
  function tester() {
    var R = DM.executer(q, E);
    scene.innerHTML = DM.sceneHTML(R, { anime: true });
    /* on dit ce qui se passe, jamais si c'est juste */
    dit.textContent = !R.demarre ? 'Il ne se passe rien quand on clique sur le drapeau vert.'
      : R.trop ? 'Le programme tourne trop longtemps : il a été arrêté.'
      : !R.segs.length ? 'Le programme se lance, mais rien n\'est tracé.' : 'Voilà ce que trace ton programme.';
  }
  h.addEventListener('click', function (e) {
    if (avaleClic) { avaleClic = false; return; }
    if (e.target.closest('.mf')) return;                 /* on écrit une valeur : le bloc ne bouge pas */
    var t;
    if (e.target.closest('.sc-go')) tester();
    else if ((t = e.target.closest('.sc-x'))) ranger(t.dataset.k);
    else if ((t = e.target.closest('.sc-gap'))) { if (sel && !t.classList.contains('non')) poser(sel, t.dataset.l, +t.dataset.i); else if (!sel) aide.textContent = 'Touche d\'abord un bloc, puis l\'endroit où tu veux le mettre.'; }
    else if ((t = e.target.closest('.sc-prise'))) toucher(t.dataset.k);
    else if (sel) { sel = null; aide.textContent = AIDE; marquer(); }
  });
  h.addEventListener('keydown', function (e) {
    var p = e.target.classList && e.target.classList.contains('sc-prise') ? e.target : null;
    if (e.key === 'Escape' && sel) { sel = null; aide.textContent = AIDE; marquer(); return; }
    if (!p) return;
    if (e.key === 'Enter' || e.key === ' ') { toucher(p.dataset.k); e.preventDefault(); }
    else if ((e.key === 'Delete' || e.key === 'Backspace') && trouver(p.dataset.k)) { ranger(p.dataset.k); e.preventDefault(); }
  });

  /* ── Glisser un bloc ── */
  function viser(x, y) {
    var zs = $('.sc-zone', h).getBoundingClientRect(), zr = $('.sc-reserve', h).getBoundingClientRect();
    var dans = function (r, m) { return x >= r.left - m && x <= r.right + m && y >= r.top - m && y <= r.bottom + m; };
    if (dans(zr, 0) && !dans(zs, 0)) return $('.sc-reserve', h);
    if (!dans(zs, 28)) return null;
    var mieux = null, dMin = 1e9, pos = trouver(tire.k);
    $$('.sc-gap', h).forEach(function (g) {
      if (g.dataset.l === tire.k || (tire.boucle && tire.boucle.contains(g))) return;
      var r = g.getBoundingClientRect(), d = Math.abs(y - (r.top + r.height / 2)) + (x < r.left - 6 ? 30 : 0);
      if (d < dMin) { dMin = d; mieux = g; }
    });
    return mieux;
  }
  function suivre() {
    image.style.transform = 'translate(' + (tire.x - tire.dx) + 'px,' + (tire.y - tire.dy) + 'px) rotate(-1.5deg)';
    var c = viser(tire.x, tire.y);
    if (c === tire.cible) return;
    if (tire.cible) tire.cible.classList.remove('vise');
    tire.cible = c; if (c) c.classList.add('vise');
  }
  function defile() {
    if (!tire || !tire.actif) return;
    var bas = window.innerHeight, v = tire.y < 70 ? -12 : tire.y > bas - 70 ? 12 : 0;
    if (v) { window.scrollBy(0, v); suivre(); }
    tire.anim = requestAnimationFrame(defile);
  }
  function lever() {
    clearTimeout(tire.minuterie);
    tire.actif = true; sel = null; marquer();
    tire.boucle = estBoucle(tire.k) ? tire.src.closest('.sc-boucle') : null;
    var modele = tire.boucle || tire.src, r = modele.getBoundingClientRect();
    tire.dx = tire.x0 - r.left; tire.dy = tire.y0 - r.top;
    image = modele.cloneNode(true); image.classList.add('sc-fantome'); image.style.width = r.width + 'px';
    $$('[tabindex]', image).forEach(function (e) { e.removeAttribute('tabindex'); });
    document.body.appendChild(image);
    modele.classList.add('sc-leve'); racine.classList.add('sc-tire');
    if (tire.tactile && navigator.vibrate) { try { navigator.vibrate(12); } catch (err) {} }
    aide.textContent = 'Lâche le bloc à l\'endroit voulu dans ton programme. Pour le retirer, lâche-le dans « Blocs à placer ».';
    suivre(); tire.anim = requestAnimationFrame(defile);
  }
  function finir() {
    if (!tire) return;
    clearTimeout(tire.minuterie); cancelAnimationFrame(tire.anim);
    window.removeEventListener('pointermove', bouge); window.removeEventListener('pointerup', lache); window.removeEventListener('pointercancel', finir);
    if (tire.cible) tire.cible.classList.remove('vise');
    if (image) { image.remove(); image = null; }
    $$('.sc-leve', h).forEach(function (e) { e.classList.remove('sc-leve'); });
    racine.classList.remove('sc-tire'); aide.textContent = AIDE;
    tire = null;
  }
  function bouge(e) {
    if (!tire || e.pointerId !== tire.id) return;
    tire.x = e.clientX; tire.y = e.clientY;
    if (!tire.actif) {
      var d = Math.abs(e.clientX - tire.x0) + Math.abs(e.clientY - tire.y0);
      if (tire.tactile) { if (d > 9) finir(); return; }     /* le doigt bouge avant la fin de l'appui : on fait défiler la page */
      if (d < 6) return;
      lever();
    }
    suivre();
  }
  function lache(e) {
    if (!tire || e.pointerId !== tire.id) return;
    var t = tire, c = t.actif ? t.cible : null, actif = t.actif;
    finir();
    if (!actif) return;                                    /* simple appui : c'est le clic qui agit */
    avaleClic = true; setTimeout(function () { avaleClic = false; }, 400);
    if (c && c.classList.contains('sc-reserve')) ranger(t.k);
    else if (c) poser(t.k, c.dataset.l, +c.dataset.i);
  }
  h.addEventListener('pointerdown', function (e) {
    if (e.button || tire || e.target.closest('.mf, .sc-x, .sc-ici, .sc-go')) return;
    var p = e.target.closest('.sc-prise'); if (!p) return;
    tire = { k: p.dataset.k, src: p, id: e.pointerId, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, actif: false, tactile: e.pointerType === 'touch', cible: null };
    if (tire.tactile) tire.minuterie = setTimeout(function () { if (tire && !tire.actif) lever(); }, 280);
    window.addEventListener('pointermove', bouge); window.addEventListener('pointerup', lache); window.addEventListener('pointercancel', finir);
  });
  /* au doigt : une fois le bloc levé, la page ne doit plus défiler sous lui */
  h.addEventListener('touchmove', function (e) { if (tire && tire.actif && e.cancelable) e.preventDefault(); }, { passive: false });
  h.addEventListener('contextmenu', function (e) { if (e.target.closest('.sc-prise') && !e.target.closest('.mf')) e.preventDefault(); });

  function ecrire(val) {
    finir(); E = DM.lireBlocs(q, val); sel = null; aide.textContent = AIDE;
    peindre(); scenePropre();
  }
  ecrire('');
  return { set: ecrire };
}

var FABRIQUE = { trous: wTrous, calcul: wCalcul, choix: wChoix, texte: wTexte, planche: wPlanche, mosaique: wMosa, essais: wEssais, blocs: wBlocs };

/* ══════════ 4. MISE EN PLACE DE LA PAGE ══════════ */
function nomComp(k) { for (var i = 0; i < DM.COMPETENCES.length; i++) if (DM.COMPETENCES[i].k === k) return DM.COMPETENCES[i].nom; return k; }
function installer() {
  $$('[data-m]').forEach(function (e) { e.innerHTML = DM.math(e.dataset.m); });
  DM.EXERCICES.forEach(function (ex) {
    var sec = $('#ex' + ex.n), t = cree('div', 'ex-tete');
    t.innerHTML = '<div><p class="ex-num">Exercice ' + ex.n + ' · ' + esc(ex.partie) + '</p><h2 class="ex-titre">' + esc(ex.titre) + '</h2><div class="tags">' +
      ex.comp.map(function (k) { return '<span class="etag">' + nomComp(k) + '</span>'; }).join('') +
      (ex.sansCalculatrice ? '<span class="etag sans">Sans calculatrice</span>' : '') + '</div></div><span class="ex-etat"></span>';
    sec.insertBefore(t, sec.firstChild);
    var a = cree('a', '', String(ex.n)); a.href = '#ex' + ex.n; a.title = 'Exercice ' + ex.n + ' — ' + ex.titre; a.setAttribute('aria-label', 'Aller à l\'exercice ' + ex.n);
    $('#suiviEx').appendChild(a);
  });
  planchesFixes();
  DM.QUESTIONS.forEach(function (q) {
    var h = $('[data-q="' + q.id + '"]');
    if (h) W[q.id] = FABRIQUE[q.type](q, h);
  });
  /* Consignes cachées et champs invisibles : voir PIEGES et LEURRES dans le fichier de contenu. */
  $$('[data-piege]').forEach(function (e) { e.className = 'cs'; e.setAttribute('aria-hidden', 'true'); e.textContent = ' ' + DM.PIEGES[e.dataset.piege] + ' '; });
  $('#leurres').innerHTML = DM.LEURRES.map(function (l) {
    return '<div class="q-bonus" aria-hidden="true"><label for="lx-' + l.id + '">' + esc(l.label) + '</label><input type="text" id="lx-' + l.id + '" name="' + l.id + '" tabindex="-1" autocomplete="off"></div>';
  }).join('');
  /* Auto-évaluation */
  $('#aeLignes').innerHTML = DM.COMPETENCES.map(function (c) {
    return '<div class="ae-ligne"><div class="ae-txt"><div class="ae-nom">' + c.nom + '</div><div class="ae-det">' + esc(c.eleve) + ' (' + c.ou + ').</div></div>' +
      '<div class="ae-niv" role="radiogroup" aria-label="' + c.nom + '">' + DM.NIVEAUX.map(function (n) {
        return '<button type="button" class="ae-b n' + n.n + '" role="radio" aria-checked="false" data-k="' + c.k + '" data-n="' + n.n + '" title="' + n.nom + '" aria-label="' + n.n + ' sur 4 : ' + n.nom + '">' + n.n + '</button>';
      }).join('') + '</div></div>';
  }).join('');
  $('#aeLignes').addEventListener('click', function (e) {
    var b = e.target.closest('.ae-b'); if (!b) return;
    var k = b.dataset.k, n = +b.dataset.n;
    if (S.ae[k] === n) delete S.ae[k]; else S.ae[k] = n;
    marquer('ae'); peindreAutoEval();
  });
  ['nom', 'prenom', 'classe'].forEach(function (k) {
    var e = $('#id-' + k);
    e.addEventListener('input', function () { S.id[k] = e.value; e.classList.remove('manque'); marquer('id'); });
  });
  construireClavier();
}
function peindreAutoEval() {
  $$('.ae-b').forEach(function (b) { b.setAttribute('aria-checked', S.ae[b.dataset.k] === +b.dataset.n ? 'true' : 'false'); });
}
function toutPeindre() {
  ['nom', 'prenom', 'classe'].forEach(function (k) { $('#id-' + k).value = S.id[k] || ''; });
  Object.keys(W).forEach(function (id) { W[id].set(S.r[id] || ''); });
  peindreAutoEval(); peindrePhoto(); peindreEnvoi(); majProgression();
}
function majProgression() {
  var total = 0, fait = 0;
  DM.EXERCICES.forEach(function (ex, i) {
    var qs = DM.QUESTIONS.filter(function (q) { return q.ex === ex.n; }), c = 0, p = 0;
    qs.forEach(function (q) { var e = DM.etat(q, S.r[q.id]); if (e === 'complet') c++; else if (e === 'partiel') p++; });
    total += qs.length; fait += c;
    var sec = $('#ex' + ex.n), etat = c === qs.length ? 'complet' : (c + p) ? 'partiel' : '';
    sec.classList.toggle('complet', etat === 'complet'); sec.classList.toggle('partiel', etat === 'partiel');
    $('.ex-etat', sec).textContent = etat === 'complet' ? '✓ Terminé' : c + ' / ' + qs.length;
    var a = $('#suiviEx').children[i]; a.className = etat;
  });
  $('#suiviBarre').style.width = (100 * fait / total) + '%';
  $('#suiviNb').textContent = fait + ' / ' + total;
  /* Dans l'énoncé : data-apres="q1 q2" n'apparaît qu'une fois ces questions traitées (un bilan à retenir, par exemple) ;
     data-avant="q1 q2" est le message d'attente affiché jusque-là. */
  $$('#enonce [data-apres], #enonce [data-avant]').forEach(function (x) {
    var pret = (x.dataset.apres || x.dataset.avant).split(/\s+/).every(function (id) { var q = DM.Q_PAR_ID[id]; return !q || DM.etat(q, S.r[id]) === 'complet'; });
    x.hidden = x.dataset.apres ? !pret : pret;
  });
}

/* ══════════ 5. TEMPS DE TRAVAIL (transmis au professeur) ══════════ */
var dernierGeste = 0, exCourant = 0, cacheDepuis = 0;
function geste(e) {
  dernierGeste = Date.now();
  var t = e && e.target && e.target.closest ? e.target.closest('.exercice') : null;
  if (t) exCourant = +t.dataset.ex;
}
['pointerdown', 'keydown', 'input'].forEach(function (ev) { document.addEventListener(ev, geste, true); });
window.addEventListener('scroll', function () { dernierGeste = Date.now(); }, { passive: true });
setInterval(function () {
  if (document.hidden || !dernierGeste || Date.now() - dernierGeste > 90000) return;
  S.tr.a++;
  if (exCourant) S.tr.e[exCourant] = (S.tr.e[exCourant] || 0) + 1;
  if (texteActif && S.tr.f[texteActif]) S.tr.f[texteActif][4]++;
  if (dejaCommence || Object.keys(S.r).length) sale = true;
}, 1000);
document.addEventListener('visibilitychange', function () {
  if (document.hidden) { cacheDepuis = Date.now(); if (Object.keys(S.r).length) { S.tr.h[0]++; sale = true; } enregistrer(); }
  else if (cacheDepuis) { if (Object.keys(S.r).length) S.tr.h[1] += Math.round((Date.now() - cacheDepuis) / 1000); cacheDepuis = 0; }
});

/* ══════════ 6. DATE LIMITE ET CORRIGÉ ══════════ */
var LIMITE = Date.parse(DM.DEADLINE), decalage = 0, heureSure = false;
function maintenant() { return Date.now() + decalage; }
/* L'heure est demandée au site : régler l'horloge de l'appareil ne débloque pas le corrigé.
   Tant que le site n'a pas répondu, le corrigé reste fermé (8 s au plus, pour le cas sans connexion). */
try {
  fetch(ICI + 'dm-moteur.js?h=' + Date.now(), { method: 'HEAD', cache: 'no-store' }).then(function (r) {
    var d = Date.parse(r.headers.get('date') || '');
    if (d && Math.abs(d - Date.now()) > 120000) decalage = d - Date.now();
  }).catch(function () {}).then(function () { heureSure = true; tic(); });
} catch (e) { heureSure = true; }
setTimeout(function () { heureSure = true; }, 8000);
function enRetard() { return maintenant() > LIMITE; }
function tic() {
  var r = LIMITE - maintenant(), b = $('#rebours'), v = $('#reboursVal');
  if (r <= 0 && !heureSure) { v.textContent = 'vérification de la date…'; return; }
  if (r <= 0) {
    b.className = 'bandeau rebours fini';
    $('#reboursLab').textContent = 'Le devoir était à rendre avant le ' + DM.DEADLINE_TEXTE + '.';
    v.textContent = 'Date limite dépassée';
    ouvrirCorrige();
    return;
  }
  var s = Math.floor(r / 1000), j = Math.floor(s / 86400), hh = Math.floor(s % 86400 / 3600), mm = Math.floor(s % 3600 / 60);
  v.textContent = j > 0 ? j + ' j ' + deux(hh) + ' h ' + deux(mm) + ' min' : deux(hh) + ' h ' + deux(mm) + ' min ' + deux(s % 60) + ' s';
  b.className = 'bandeau rebours' + (s < 172800 ? ' urgent' : '');
}
var corrigeEtat = 0, corrigeEssai = 0, corrigeMinuterie = null;   /* 0 = pas demandé, 1 = en cours, 2 = affiché */
function ouvrirCorrige() {
  if (corrigeEtat || Date.now() - corrigeEssai < 30000) return;
  corrigeEtat = 1; corrigeEssai = Date.now();
  /* Le fichier du site s'il y est encore, sinon la base, qui vérifie elle-même la date (dm-corriges.js) */
  if (!DM.CORRIGE) return corrigeEnLigne();
  var s = cree('script'); s.src = DM.CORRIGE;
  s.onload = function () { if (DM.corrigeCharge) { corrigeEtat = 2; afficherCorrige(); } else corrigeEnLigne(); };
  s.onerror = corrigeEnLigne;
  document.head.appendChild(s);
}
function corrigeEnLigne() {
  if (!CODE || !CODE.corrige) { corrigeEtat = 0; return; }
  CODE.corrige(DM.ID).then(function (j) {
    var s = cree('script'); s.textContent = j; document.head.appendChild(s);
    corrigeEtat = DM.corrigeCharge ? 2 : 0; afficherCorrige();
  }).catch(function () { corrigeEtat = 0; });
}
function prevoirCorrige() {
  if (corrigeEtat !== 2) return;
  clearTimeout(corrigeMinuterie); corrigeMinuterie = setTimeout(afficherCorrige, 1200);
}
function afficherCorrige() {
  if (!DM.corrigeCharge) return;
  var h = '';
  DM.EXERCICES.forEach(function (ex) {
    h += '<p class="cor-ex">Exercice ' + ex.n + ' — ' + esc(ex.titre) + '</p>';
    DM.QUESTIONS.filter(function (q) { return q.ex === ex.n; }).forEach(function (q) {
      var val = S.r[q.id] || '', v = DM.verifier(q, val);
      h += '<div class="cor-q"><div class="cor-lab">' + ((q.type === 'calcul' && q.donne) ? '' : 'Question ' + q.num + ' — ') + DM.libelle(q) + '</div>' +
        '<div class="cor-2"><div class="cor-bloc"><p class="cor-t">Ta réponse</p>' + DM.rendu(q, val, v, { traits: true }) + '</div>' +
        '<div class="cor-bloc att"><p class="cor-t">Corrigé</p>' + DM.attendu(q) + '</div></div>' +
        (q.expl ? '<p class="cor-expl">' + DM.explication(q) + '</p>' : '') + '</div>';
    });
  });
  $('#corrigeCorps').innerHTML = h;
  $('#corrige').hidden = false;
  if (document.body.classList.contains('mode-cc')) peindreCopieCorrigee();
}

/* ══════════ 7. PHOTO DU BROUILLON ══════════ */
function reduirePhoto(fichier) {
  return new Promise(function (ok, ko) {
    var url = URL.createObjectURL(fichier), img = new Image();
    img.onload = function () {
      var largeurs = [1000, 860, 720, 600, 500, 420, 340], qualites = [0.5, 0.4, 0.3], res = '';
      for (var a = 0; a < largeurs.length; a++) {
        var L = Math.min(largeurs[a], img.naturalWidth), H = Math.round(img.naturalHeight * L / img.naturalWidth);
        var cv = cree('canvas'); cv.width = L; cv.height = H;
        var cx = cv.getContext('2d');
        try { cx.filter = 'grayscale(1) contrast(1.15)'; } catch (e) {}
        cx.drawImage(img, 0, 0, L, H);
        for (var b = 0; b < qualites.length; b++) {
          res = cv.toDataURL('image/jpeg', qualites[b]);
          if (res.length <= CONFIG.PHOTO_OCTETS) { URL.revokeObjectURL(url); ok(res); return; }
        }
      }
      URL.revokeObjectURL(url);
      if (res && res.length <= CONFIG.PHOTO_OCTETS * 1.3) ok(res); else ko(new Error('trop lourde'));
    };
    img.onerror = function () { URL.revokeObjectURL(url); ko(new Error('illisible')); };
    img.src = url;
  });
}
function garderPhoto() {
  if (avecCode) { marquer('photo'); enregistrer(); return true; }
  if (!photo) { oublier(CLE_PHOTO); return true; }
  return ecrire(CLE_PHOTO, photo);
}
function peindrePhoto() {
  var z = $('#photoApercu');
  z.innerHTML = photo ? '<div class="photo-item"><img alt="Photo jointe au devoir" src="' + photo + '"><button type="button" aria-label="Retirer la photo">×</button></div>' : '';
  $('#photoBtn').textContent = photo ? '🔁 Remplacer la photo' : '📎 Choisir ou prendre une photo';
  $('#photoEtat').textContent = photo ? 'Photo jointe (' + Math.round(photo.length / 1024) + ' Ko).' : '';
}
$('#photoFichier').addEventListener('change', function () {
  var f = this.files && this.files[0]; this.value = '';
  if (!f) return;
  if (!/^image\//.test(f.type)) { $('#photoEtat').textContent = 'Ce fichier n\'est pas une image.'; return; }
  $('#photoEtat').textContent = 'Réduction de la photo…';
  reduirePhoto(f).then(function (d) {
    photo = d; if (!garderPhoto()) $('#photoEtat').textContent = 'Photo jointe, mais elle ne sera pas gardée si tu fermes la page.';
    peindrePhoto();
  }).catch(function () { $('#photoEtat').textContent = 'Impossible d\'utiliser cette photo. Essaie avec une autre image.'; });
});
$('#photoApercu').addEventListener('click', function (e) {
  if (!e.target.closest('button')) return;
  photo = ''; garderPhoto(); peindrePhoto(); $('#photoEtat').textContent = 'Photo retirée.';
});

/* ══════════ 8. ENVOI ══════════ */
function octets(s) { return new Blob([s]).size; }
function base64url(u8) {
  var s = '', i;
  for (i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000));
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
/* Lien vers la page de correction : la copie est compressée dans l'adresse. */
function faireLien(json) {
  var simple = DM.PAGE_PROF + '#j=' + encodeURIComponent(json);
  if (typeof CompressionStream === 'undefined') return Promise.resolve(simple);
  try {
    var flux = new Blob([json]).stream().pipeThrough(new CompressionStream('deflate-raw'));
    return new Response(flux).arrayBuffer().then(function (buf) { return DM.PAGE_PROF + '#c=' + base64url(new Uint8Array(buf)); }, function () { return simple; });
  } catch (e) { return Promise.resolve(simple); }
}
function copiePourEnvoi(avecPhoto) {
  var r = {}, k = {};
  DM.QUESTIONS.forEach(function (q) { if (S.r[q.id]) r[q.id] = S.r[q.id]; });
  releverLeurres();
  DM.LEURRES.forEach(function (l) { if (S.k[l.id]) k[l.id] = S.k[l.id]; });
  var c = { d: DM.ID, v: 2, t: new Date(maintenant()).toISOString(), n: S.id.nom.trim(), p: S.id.prenom.trim(), c: S.id.classe.trim(),
            r: r, ae: S.ae, k: k, tr: S.tr, e: S.env.length + 1 };
  if (avecPhoto && photo) c.ph = [photo];
  return c;
}
function dateFr(d) { return d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }) + ' à ' + deux(d.getHours()) + ' h ' + deux(d.getMinutes()); }
function resumeTexte(c) {
  var L = [], fait = 0;
  DM.QUESTIONS.forEach(function (q) { if (DM.etat(q, c.r[q.id]) === 'complet') fait++; });
  L.push(c.p + ' ' + c.n + ' — ' + c.c);
  L.push('Envoyé le ' + dateFr(new Date(c.t)) + (Date.parse(c.t) > LIMITE ? ' — APRÈS LA DATE LIMITE' : '') + (c.e > 1 ? ' (envoi n°' + c.e + ', il remplace le précédent)' : ''));
  L.push('Réponses complètes : ' + fait + ' / ' + DM.QUESTIONS.length + ' — temps de travail : ' + Math.round(c.tr.a / 60) + ' min');
  var ae = DM.COMPETENCES.map(function (k) { return k.nom + ' ' + (c.ae[k.k] ? c.ae[k.k] + '/4' : '—'); }).join(', ');
  L.push('Auto-évaluation : ' + ae);
  if (c.ph) L.push('Une photo est jointe (visible sur la page de correction).');
  DM.EXERCICES.forEach(function (ex) {
    L.push(''); L.push('EXERCICE ' + ex.n + ' — ' + ex.titre);
    DM.QUESTIONS.filter(function (q) { return q.ex === ex.n; }).forEach(function (q) {
      var nom = (q.type === 'calcul' && q.donne) ? q.nom : (q.lab || '').replace(/[⟦⟧]/g, '');
      L.push('  ' + q.num + ' · ' + nom + ' : ' + DM.resumeTexte(q, c.r[q.id]));
    });
  });
  return L.join('\n');
}
function preparerEnvoi() {
  var c = copiePourEnvoi(true), court = JSON.stringify(copiePourEnvoi(false)), resume = resumeTexte(c), photoRetiree = false;
  function fini(lien) {
    var total = octets(lien) + octets(court) + octets(resume) + 800;
    if (total > CONFIG.BUDGET_OCTETS && c.ph) { delete c.ph; photoRetiree = true; return faireLien(JSON.stringify(c)).then(fini); }
    if (total > CONFIG.BUDGET_OCTETS) { resume = resume.slice(0, 2500) + '\n… (suite sur la page de correction)'; }
    if (octets(lien) + octets(court) + octets(resume) + 800 > CONFIG.BUDGET_OCTETS) court = '(données disponibles par le lien de correction)';
    return { copie: c, lien: lien, json: court, resume: resume, photoRetiree: photoRetiree };
  }
  return faireLien(JSON.stringify(c)).then(fini);
}
function telecharger(nom, texte) {
  var a = cree('a'); a.href = URL.createObjectURL(new Blob([texte], { type: 'application/json' })); a.download = nom;
  document.body.appendChild(a); a.click();
  setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
}
function nomFichier(prefixe) {
  var n = (S.id.nom + '_' + S.id.prenom).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9_-]+/g, '-').replace(/^[-_]+|[-_]+$/g, '');
  return prefixe + '_' + (n || 'eleve') + '.json';
}
var verif = { a: 0, b: 0 }, envoiEnCours = false, confirmeOk = false;
function nouvelleVerif() {
  verif.a = 3 + Math.floor(Math.random() * 7); verif.b = 3 + Math.floor(Math.random() * 7);
  $('#verifQ').textContent = 'Petite vérification : combien font ' + verif.a + ' × ' + verif.b + ' ?';
  $('#verifRep').value = '';
}
function message(cls, txt) { var m = $('#envoiMsg'); m.className = 'envoi-msg ' + cls; m.textContent = txt; }
function peindreEnvoi() {
  var n = S.env.length, btn = $('#btnEnvoi'), b = $('#bandeauEnvoye');
  $('#envoi .verif').hidden = $('.sauvegarde').hidden = avecCode;   /* avec le code, on change d'appareil sans fichier */
  $('#envoiSous').textContent = avecCode ? 'Ta copie part directement chez ton professeur, avec ton code. Pas besoin d\'écrire ton nom.' : 'Vérifie ton nom, ton prénom et ta classe, puis envoie. Ton professeur recevra ta copie.';
  if (!n) { b.hidden = true; btn.disabled = envoiEnCours; btn.textContent = 'Envoyer mon devoir'; return; }
  var reste = CONFIG.ENVOIS_MAX - n, quand = dateFr(new Date(S.env[n - 1]));
  b.hidden = false;
  b.textContent = '✅ Devoir envoyé le ' + quand + '. ' + (reste > 0 ? 'Si tu corriges quelque chose, tu peux le renvoyer une fois : le nouvel envoi remplacera le premier.' : 'Tu l\'as déjà renvoyé : c\'est ce dernier envoi qui compte.') +
    (avecCode ? ' Quand ton professeur l\'aura corrigée, ta copie s\'affichera ici : reviens avec ton code.' : ' Quand ton professeur aura corrigé, il te donnera un lien : ta copie corrigée s\'ouvrira ici, sur cette page.' + (CODE ? ' Si tu as un code personnel, tu pourras aussi la voir en entrant ton code.' : ''));
  btn.disabled = envoiEnCours || reste <= 0;
  btn.textContent = reste > 0 ? 'Renvoyer mon devoir corrigé' : 'Devoir envoyé ✓';
}
var sansCode = false;   /* l'élève a dit qu'il n'a pas son code : on ne le redemande plus */
function envoyer() {
  if (envoiEnCours) return;
  $('#envoiSecours').hidden = true;
  if (!$('#codeLocal').hidden) { message('err', 'Réponds d\'abord à la question « C\'est le tien ? », en haut de la page.'); $('#codeLocal').scrollIntoView({ block: 'center' }); return; }
  if (S.env.length >= CONFIG.ENVOIS_MAX) return;
  if (CODE && !avecCode && !sansCode) { message('', ''); $('#confirme').hidden = true; messageCode('', ''); $('#rappelCode').hidden = false; $('#rappelSaisie').focus(); return; }
  var manque = avecCode ? [] : ['nom', 'prenom', 'classe'].filter(function (k) { return !S.id[k].trim(); });
  ['nom', 'prenom', 'classe'].forEach(function (k) { $('#id-' + k).classList.toggle('manque', manque.indexOf(k) >= 0); });
  if (manque.length) {
    message('err', 'Il manque ton ' + manque.join(', ton ').replace('ton classe', 'ta classe').replace('prenom', 'prénom') + ' en haut de la page.');
    $('#id-' + manque[0]).focus(); return;
  }
  if (!avecCode && parseInt($('#verifRep').value, 10) !== verif.a * verif.b) { message('err', 'La réponse à la petite vérification n\'est pas la bonne. Réessaie.'); $('#verifRep').focus(); return; }
  if (!confirmeOk) {
    var vides = [], exs = {};
    DM.QUESTIONS.forEach(function (q) { if (DM.etat(q, S.r[q.id]) !== 'complet') { vides.push(q); exs[q.ex] = 1; } });
    var txt = [];
    if (vides.length) txt.push('Il reste ' + vides.length + ' réponse' + (vides.length > 1 ? 's' : '') + ' vide' + (vides.length > 1 ? 's' : '') + ' ou incomplète' + (vides.length > 1 ? 's' : '') + ' (exercice' + (Object.keys(exs).length > 1 ? 's' : '') + ' ' + Object.keys(exs).join(', ') + ').');
    if (Object.keys(S.ae).length < DM.COMPETENCES.length) txt.push('Ton auto-évaluation n\'est pas terminée.');
    if (S.env.length) txt.push('Tu as déjà envoyé ton devoir : ce nouvel envoi le remplacera, et ce sera le dernier possible.');
    if (enRetard()) txt.push('La date limite est dépassée : ton devoir sera signalé comme rendu en retard, après la publication du corrigé.');
    if (txt.length) { $('#confirmeTxt').textContent = txt.join(' '); $('#confirme').hidden = false; message('', ''); return; }
  }
  confirmeOk = false; $('#confirme').hidden = true;
  envoiEnCours = true; peindreEnvoi(); message('info', 'Envoi en cours…');
  enregistrer();
  if (avecCode) { envoyerAvecCode(); return; }
  Promise.all([preparerEnvoi(), serviceEnvoi()]).then(function (x) {
    var p = x[0];
    /* La clé est donnée à chaque envoi : rien ne dépend d'une initialisation faite au chargement de la page. */
    return x[1].send(CONFIG.EMAILJS_SERVICE_ID, CONFIG.EMAILJS_TEMPLATE_ID, {
      dm_titre: DM.TITRE, nom: p.copie.n, prenom: p.copie.p, classe: p.copie.c, date_envoi: dateFr(new Date(p.copie.t)),
      reponses_texte: p.resume, lien_correction: p.lien, donnees_json: p.json
    }, { publicKey: CONFIG.EMAILJS_PUBLIC_KEY }).then(function () { return p; });
  }).then(function (p) {
    envoiEnCours = false;
    S.env.push(p.copie.t); marquer(); enregistrer();
    peindreEnvoi(); nouvelleVerif();
    message('ok', '✅ Devoir bien envoyé, bravo !' + (p.photoRetiree ? ' (La photo était trop lourde : elle n\'a pas pu être jointe.)' : ''));
  }).catch(function (err) {
    envoiEnCours = false; peindreEnvoi();
    if (window.console) console.warn('Envoi impossible', err);
    var detail = '';
    try { detail = String(err && (err.text || err.message) || '').replace(/\s+/g, ' ').slice(0, 90); if (err && err.status) detail = err.status + ' · ' + detail; } catch (e) {}
    message('err', 'L\'envoi n\'a pas fonctionné (connexion coupée ou service indisponible). Ton travail reste enregistré sur cet appareil : réessaie dans quelques minutes. Si cela ne marche toujours pas, télécharge ta copie et transmets le fichier à ton professeur.' + (detail ? ' [Détail technique à donner au professeur : ' + detail + ']' : ''));
    $('#envoiSecours').hidden = false;
  });
}
/* Un petit mail prévient le professeur : le nom du devoir et un lien vers la copie, jamais l'élève ni son code. Raté, il ne change rien à l'envoi.
   (ntfy.sh refuse depuis décembre 2026 tout message envoyé par une page web.) Même modèle de mail que les copies sans code ; son objet est « [DM] dm_titre — prenom nom (classe) ». */
function prevenirProf(t) {
  if (!(/(^|\.)mathenlarge\.fr$/.test(location.hostname) || window.__essaiNotif)) return;
  var devoir = DM.TITRE_COURT + ' de ' + DM.NIVEAU_COURT, lien = new URL('espace-prof.html?page=' + encodeURIComponent('dm-prof.html?dm=' + DM.ID) + '#copie=' + Date.parse(t), location.href).href;
  serviceEnvoi().then(function (s) {
    return s.send(CONFIG.EMAILJS_SERVICE_ID, CONFIG.EMAILJS_TEMPLATE_ID, {
      dm_titre: DM.TITRE_COURT, nom: 'Nouvelle copie', prenom: '', classe: DM.NIVEAU_COURT, date_envoi: dateFr(new Date(t)),
      reponses_texte: 'Une copie du ' + devoir + ' vient d\'arriver dans votre espace. Ouvrez le lien pour la lire et la corriger.', lien_correction: lien, donnees_json: '-'
    }, { publicKey: CONFIG.EMAILJS_PUBLIC_KEY });
  }).catch(function (e) { if (window.console) console.warn('Mail d\'avis non parti', e); });
}
/* Avec le code : la copie est posée en ligne, sous le code. Le professeur la reçoit dans son espace de correction. */
function envoyerAvecCode() {
  var c = JSON.parse(JSON.stringify(copiePourEnvoi(true))), avant = rendue;
  delete c.n; delete c.p; delete c.c;
  S.env.push(c.t); rendue = c; marquer('env'); enregistrer();
  CODE.maintenant().then(function (ok) {
    envoiEnCours = false;
    if (ok) { message('ok', '✅ Devoir bien envoyé, bravo !'); prevenirProf(c.t); }
    else {
      S.env = S.env.filter(function (x) { return x !== c.t; }); if (rendue === c) rendue = avant; marquer('env'); enregistrer();
      message('err', CODE.etat() === 'panne' ? 'Internet ne répond pas : ton devoir n\'est pas encore envoyé. Ton travail est gardé. Réessaie dans quelques minutes.' : 'Ton devoir était aussi ouvert ailleurs. Vérifie tes réponses, puis envoie-le de nouveau.');
    }
    peindreEnvoi();
  });
}
/* Le service d'envoi est préchargé à l'ouverture de la page ; au moment d'envoyer, on attend qu'il soit là
   et, s'il manque (réseau lent, script bloqué), on le recharge. */
(function () { var sc = document.createElement('script'); sc.src = CONFIG.EMAILJS_SCRIPT; sc.async = true; document.head.appendChild(sc); })();
function serviceEnvoi() {
  return new Promise(function (ok, non) {
    if (window.emailjs && window.emailjs.send) { ok(window.emailjs); return; }
    var fini = false, t0 = Date.now(), relance = false;
    function charger() {
      var sc = document.createElement('script'); sc.src = CONFIG.EMAILJS_SCRIPT; sc.async = true;
      document.head.appendChild(sc); relance = true;
    }
    var veille = setInterval(function () {
      if (fini) return;
      if (window.emailjs && window.emailjs.send) { fini = true; clearInterval(veille); ok(window.emailjs); return; }
      var ecoule = Date.now() - t0;
      if (ecoule > 1500 && !relance) charger();
      if (ecoule > 15000) { fini = true; clearInterval(veille); non(new Error('service d\'envoi non chargé')); }
    }, 150);
  });
}
$('#btnEnvoi').addEventListener('click', envoyer);
$('#confirmeOui').addEventListener('click', function () { confirmeOk = true; envoyer(); });
$('#confirmeNon').addEventListener('click', function () { $('#confirme').hidden = true; });
$('#btnFichier').addEventListener('click', function () { telecharger(nomFichier(DM.FICHIER), JSON.stringify(copiePourEnvoi(true))); });
/* Sauvegarde pour changer d'appareil */
$('#btnExport').addEventListener('click', function () { enregistrer(); telecharger(nomFichier(DM.FICHIER + '_en_cours'), JSON.stringify({ sauvegarde: DM.ID, copie: S, photo: photo })); });
$('#btnImport').addEventListener('click', function () { $('#importFichier').click(); });
$('#importFichier').addEventListener('change', function () {
  var f = this.files && this.files[0]; this.value = '';
  if (!f) return;
  var lecteur = new FileReader();
  lecteur.onload = function () {
    try {
      var o = JSON.parse(lecteur.result);
      if (!o || o.sauvegarde !== DM.ID || !o.copie) throw new Error('format');
      if (Object.keys(S.r).length && !window.confirm('Remplacer le travail présent sur cet appareil par celui du fichier ?')) return;
      S = remettreEnForme(o.copie); photo = photoSure(o.photo); garderPhoto();
      marquer('tout'); enregistrer(); toutPeindre();
      window.alert('Copie reprise : tu peux continuer ton travail.');
    } catch (e) { window.alert('Ce fichier n\'est pas une copie en cours de ce devoir.'); }
  };
  lecteur.readAsText(f);
});

/* ══════════ 8 bis. LA COPIE CORRIGÉE ══════════
   Le professeur donne à l'élève un lien personnel. Ce lien contient la copie telle qu'elle a été
   rendue, les évaluations, les commentaires et l'appréciation : l'élève retrouve donc sa copie
   corrigée complète sur n'importe quel appareil, et rien ne passe par un serveur.
   Le corrigé détaillé, lui, n'apparaît qu'une fois la date limite passée. */
var CLE_RETOUR = DM.ID + '_retour', RETOUR = null, ccDansHistorique = false;
var SIG = { ok: '✓', part: '±', ko: '✗', nf: '∅' }, MOT = { ok: 'Réussi', part: 'En partie réussi', ko: 'À revoir', nf: 'Non fait' };
var COMPTE = { ok: ['réussie', 'réussies'], part: ['en partie réussie', 'en partie réussies'], ko: ['à revoir', 'à revoir'], nf: ['non faite', 'non faites'] };
function lireRetourAdresse() {
  var m = /^#retour=([A-Za-z0-9_-]+)$/.exec(location.hash);
  if (!m || typeof DecompressionStream === 'undefined') return Promise.resolve(null);
  var b64 = m[1].replace(/-/g, '+').replace(/_/g, '/'); while (b64.length % 4) b64 += '=';
  return Promise.resolve().then(function () {
    var bin = atob(b64), u = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
    return new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text();
  }).then(function (t) {
    var o = JSON.parse(t);
    if (!o || o.d !== DM.ID) return null;
    ecrire(CLE_RETOUR, JSON.stringify(o));
    try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
    return o;
  }).catch(function () { return null; });
}
/* Les réponses de la copie rendue (à défaut, avec un ancien lien : celles gardées sur cet appareil). */
function reponsesRetour(o) { return (o.r && typeof o.r === 'object') ? o.r : S.r; }
function compteRetour(o) {
  var n = { ok: 0, part: 0, ko: 0, nf: 0 }, m = o.m || {};
  DM.QUESTIONS.forEach(function (q) { if (n[m[q.id]] !== undefined) n[m[q.id]]++; });
  return n;
}
function nomQuestion(q) {
  var tous = DM.QUESTIONS.filter(function (x) { return x.ex === q.ex; });
  if (q.type === 'calcul' && q.donne) return 'Calcul ' + q.nom;
  if (/^[A-E]$/.test(q.num)) return 'Calcul ' + q.num;
  var memes = tous.filter(function (x) { return x.num === q.num && !(x.type === 'calcul' && x.donne); });
  return 'Question ' + q.num + (memes.length > 1 ? (memes.indexOf(q) === 0 ? ', début' : ', suite') : '');
}
function quiRetour(o) {
  var qui = ((o.p || '') + ' ' + String(o.n || '').toUpperCase()).trim();
  return [esc(qui), esc(o.c || ''), o.t && !isNaN(Date.parse(o.t)) ? 'devoir rendu le ' + dateFr(new Date(o.t)) : ''].filter(Boolean).join(' · ');
}
function barreRetour(n) {
  var tot = n.ok + n.part + n.ko + n.nf || 1;
  return '<div class="cc-barre-r" aria-hidden="true">' + ['ok', 'part', 'ko', 'nf'].map(function (k) { return n[k] ? '<i class="' + k + '" style="width:' + (100 * n[k] / tot) + '%"></i>' : ''; }).join('') + '</div>' +
    '<p class="cc-compte">' + ['ok', 'part', 'ko', 'nf'].map(function (k) { return '<span><span class="rt-m ' + k + '">' + SIG[k] + '</span>' + n[k] + ' ' + COMPTE[k][n[k] > 1 ? 1 : 0] + '</span>'; }).join('') + '</p>';
}
/* La carte en haut de la page du devoir : l'essentiel, et le bouton pour ouvrir la copie corrigée. */
function afficherRetour(o) {
  if (!o || typeof o !== 'object') return;
  RETOUR = o;
  var h = '<p class="rt-pour">' + quiRetour(o) + '</p>';
  if (String(o.appr || '').trim()) h += '<div class="rt-appr">' + esc(o.appr) + '</div>';
  h += barreRetour(compteRetour(o));
  h += '<button type="button" class="btn-plein cc-ouvrir" id="btnCopieCorrigee">Voir ma copie corrigée →</button>';
  $('#retourCorps').innerHTML = h; $('#retour').hidden = false;
}
function blocCorrige(q, o) {
  var val = reponsesRetour(o)[q.id] || '', note = (o.m || {})[q.id], com = (o.com || {})[q.id];
  var h = '<div class="cc-q' + (note ? ' cc-' + note : '') + '" id="cc-q-' + q.id + '">' +
    '<div class="cc-tete">' + (note && SIG[note] ? '<span class="rt-m ' + note + '">' + SIG[note] + '</span><b>' + MOT[note] + '</b>' : '<b class="cc-sans">Pas d\'évaluation pour cette réponse</b>') +
    '<span class="cc-nom">' + esc(nomQuestion(q)) + '</span></div>' +
    '<div class="cc-rep"><p class="cor-t">Ta réponse</p>' + (DM.etat(q, val) === 'vide' ? '<p class="cc-vide">Tu n\'as rien répondu.</p>' : DM.rendu(q, val, DM.verifier(q, val), { traits: true })) + '</div>';
  if (com) h += '<div class="cc-com"><p class="cor-t">Le mot de ton professeur</p>' + esc(com) + '</div>';
  if (DM.corrigeCharge) h += '<div class="cor-bloc att"><p class="cor-t">Corrigé</p>' + DM.attendu(q) + '</div>' + (q.expl ? '<p class="cor-expl">' + DM.explication(q) + '</p>' : '');
  return h + '</div>';
}
function peindreCopieCorrigee() {
  var o = RETOUR, z = $('#copieCorrigee'); if (!o) return;
  var n = compteRetour(o), comp = o.comp || {}, ae = o.ae || {}, haut = window.scrollY;
  var h = '<div class="cc-haut"><button type="button" class="btn-discret" data-cc="fermer">← Revenir au devoir</button><span>📝 Ma copie corrigée</span></div>';
  h += '<div class="carte cc-bilan"><p class="cc-titre">' + esc(DM.TITRE) + '</p><p class="rt-pour">' + quiRetour(o) + '</p>';
  if (String(o.appr || '').trim()) h += '<p class="cor-t">L\'appréciation de ton professeur</p><div class="rt-appr">' + esc(o.appr) + '</div>';
  h += barreRetour(n);
  if (Object.keys(comp).length) {
    h += '<p class="cor-t cc-st">' + (DM.COMPETENCES.length === 6 ? 'Les six compétences' : 'Les compétences travaillées') + '</p><div class="rt-comp">' + DM.COMPETENCES.map(function (k) {
      var x = comp[k.k], moi = ae[k.k];
      return '<div class="rt-c"><span class="rt-n' + (x ? ' n' + x : '') + '">' + (x || '–') + '</span><span>' + k.nom + '<small>' + (x ? DM.NIVEAUX[x - 1].nom : 'non évaluée') + (moi ? ' · toi : ' + moi + '/4' : '') + '</small></span></div>';
    }).join('') + '</div>';
  }
  var revoir = DM.QUESTIONS.filter(function (q) { var x = (o.m || {})[q.id]; return x === 'ko' || x === 'part' || x === 'nf'; });
  if (revoir.length) {
    h += '<p class="cor-t cc-st">À revoir en priorité — touche une question pour y aller</p><div class="rt-puces">' + revoir.map(function (q) {
      return '<a class="rt-puce" href="#cc-q-' + q.id + '" data-cc-vers="' + q.id + '"><span class="rt-m ' + o.m[q.id] + '">' + SIG[o.m[q.id]] + '</span>Ex. ' + q.ex + ' · ' + esc(nomQuestion(q)) + '</a>';
    }).join('') + '</div>';
  } else if (n.ok) h += '<p class="cc-bravo">🎉 Tout ce qui a été évalué est réussi.</p>';
  h += '</div>';
  if (!DM.corrigeCharge) h += '<div class="bandeau cc-info">🔒 Le corrigé détaillé de chaque question s\'affichera ici après la date limite (' + esc(DM.DEADLINE_TEXTE) + ').</div>';
  if (!o.r) h += '<div class="bandeau cc-info">Les réponses affichées sont celles enregistrées sur cet appareil.</div>';
  z.innerHTML = h;
  /* l'énoncé du devoir, avec la réponse de l'élève et son évaluation à la place de chaque case */
  var e = cree('div', 'cc-enonce'); e.innerHTML = ENONCE_HTML;
  $$('[id]', e).forEach(function (x) { x.removeAttribute('id'); });
  $$('[data-piege],[data-avant]', e).forEach(function (x) { x.remove(); });
  $$('[data-apres]', e).forEach(function (x) { x.hidden = false; });
  $$('[data-m]', e).forEach(function (x) { x.innerHTML = DM.math(x.dataset.m); x.removeAttribute('data-m'); });
  $$('[data-fixe],[data-anime]', e).forEach(function (x) {
    var cfg = DM.PLANCHES[x.dataset.fixe || x.dataset.anime];
    x.innerHTML = cfg ? '<div class="planche fixe"><div class="planche-zone">' + DM.planche(cfg) + '</div></div>' : '';
    x.removeAttribute('data-fixe'); x.removeAttribute('data-anime');
  });
  $$('section', e).forEach(function (sec) {
    var ex = null; DM.EXERCICES.forEach(function (x) { if (String(x.n) === sec.dataset.ex) ex = x; });
    var d = cree('div', 'carte cc-exo');
    d.innerHTML = (ex ? '<p class="ex-num">Exercice ' + ex.n + ' · ' + esc(ex.partie) + '</p><h2 class="ex-titre">' + esc(ex.titre) + '</h2>' : '') + sec.innerHTML;
    sec.parentNode.replaceChild(d, sec);
  });
  $$('[data-q]', e).forEach(function (x) {
    var q = DM.Q_PAR_ID[x.dataset.q];
    x.removeAttribute('data-q');
    if (q) x.innerHTML = blocCorrige(q, o);
  });
  z.appendChild(e);
  var pied = cree('div', 'cc-pied');
  pied.innerHTML = '<p class="rt-leg">✓ réussi · ± en partie réussi · ✗ à revoir · ∅ non fait.</p><button type="button" class="btn-plein" data-cc="fermer">← Revenir au devoir</button>';
  z.appendChild(pied);
  if (document.body.classList.contains('mode-cc')) window.scrollTo(0, haut);
}
function ouvrirCopieCorrigee(dansHistorique) {
  if (!RETOUR) return;
  fermerClavierSiOuvert();
  peindreCopieCorrigee();
  $('#copieCorrigee').hidden = false;
  document.body.classList.add('mode-cc');
  window.scrollTo(0, 0);
  /* le bouton « retour » du téléphone ramène au devoir au lieu de quitter la page */
  if (dansHistorique !== false && !ccDansHistorique) { try { history.pushState({ cc: 1 }, '', '#copie-corrigee'); ccDansHistorique = true; } catch (e) {} }
}
function fermerCopieCorrigee() {
  if (!document.body.classList.contains('mode-cc')) return;
  document.body.classList.remove('mode-cc');
  $('#copieCorrigee').hidden = true; $('#copieCorrigee').innerHTML = '';
  window.scrollTo(0, 0);
}
function fermerClavierSiOuvert() { var a = document.activeElement; if (a && a !== document.body && a.blur) a.blur(); }
document.addEventListener('click', function (e) {
  var t = e.target, x;
  if (t.id === 'btnCopieCorrigee') { ouvrirCopieCorrigee(); return; }
  if (t.closest && t.closest('[data-cc="fermer"]')) {
    if (ccDansHistorique) { ccDansHistorique = false; history.back(); } else fermerCopieCorrigee();
    return;
  }
  if (t.closest && (x = t.closest('[data-cc-vers]'))) {
    e.preventDefault();
    var cible = document.getElementById('cc-q-' + x.dataset.ccVers);
    if (cible) cible.scrollIntoView({ block: 'start', behavior: 'smooth' });
  }
});
window.addEventListener('popstate', function () { if (location.hash !== '#copie-corrigee') { ccDansHistorique = false; fermerCopieCorrigee(); } });
(function () {
  var garde = null; try { garde = JSON.parse(lire(CLE_RETOUR) || 'null'); } catch (e) {}
  if (garde && garde.d === DM.ID && !avecCode && !attente) afficherRetour(garde);
  var arrive = function (o) { if (o) { afficherRetour(o); ouvrirCopieCorrigee(); } };
  if (location.hash === '#copie-corrigee') { if (RETOUR) { ccDansHistorique = true; ouvrirCopieCorrigee(false); } else { try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {} } }
  lireRetourAdresse().then(arrive);
  window.addEventListener('hashchange', function () { lireRetourAdresse().then(arrive); });
})();

/* ══════════ 8 ter. LE CODE PERSONNEL ══════════ */
var PB_CODE = {
  forme: 'Ce code n\'est pas complet. Il ressemble à RENARD-1234-AB.',
  inconnu: 'Ce code n\'existe pas. Vérifie chaque lettre et chaque chiffre, ou demande-le à ton professeur.',
  refus: 'Les codes ne sont pas encore ouverts ici. Préviens ton professeur. En attendant, tu peux travailler sans code.',
  reseau: 'Internet ne répond pas. Réessaie dans un instant.'
};
function messageCode(cls, txt) { var m = $('#codeMsg'); m.className = 'code-msg ' + cls; m.textContent = $('#rappelMsg').textContent = txt; }
function peindreCode() {
  $('#codeZone').hidden = !CODE || avecCode; $('#codeOuvert').hidden = !avecCode;
  $('#ident').hidden = avecCode || attente; $('#codeAide').hidden = $('#codeOu').hidden = attente;
  document.body.classList.toggle('dm-attente', attente);
  if (avecCode) { $('#codeNom').textContent = '🔑 ' + CODE.code(); afficherSauve(true); }
}
function etatCode(e) {
  if (!avecCode) return;
  if (e === 'ok' && !verifie) modifsLigne = {};
  if (e === 'ferme') { codeFerme(); return; }
  if (e === 'ailleurs') { ailleurs(); return; }
  afficherSauve(true);
}
/* Le même devoir a avancé sur un autre ordinateur : on reprend de l'autre tout ce qui n'a pas été modifié ici. */
function reprendreEnLigne(d) {
  if (!d || !d.s) return;
  var n = remettreEnForme(d.s), garde = modifs, change;
  if (n.env.length > S.env.length) rendue = copieRendue(d);
  modifs = modifsLigne; change = fusionner(n); modifs = garde;
  if (!modifsLigne.photo && photoSure(d.ph) !== photo) { photo = photoSure(d.ph); peindrePhoto(); }
  repeindre(change);
}
function retourEnLigne(o) { if (o && o.d === DM.ID && (!RETOUR || JSON.stringify(o) !== JSON.stringify(RETOUR))) afficherRetour(o); }
function verifierEnLigne() {
  verifie = true;
  return CODE.ouvrir(CODE.code()).then(function (x) { verifie = false; if (!x.local) reprendreEnLigne(x.d); retourEnLigne(x.plus); afficherSauve(true); }, function (e) { verifie = false; throw e; });
}
function ailleurs() { verifierEnLigne().then(function () { CODE.sauver(true); }, function () { setTimeout(ailleurs, 8000); }); }
function codeFerme() {
  avecCode = false; attente = true;
  CODE.quitter(true).then(function () { peindreCode(); messageCode('ko', 'Ton professeur t\'a donné un nouveau code. Ton devoir est gardé : entre avec ton nouveau code.'); $('#quiEsTu').scrollIntoView({ block: 'center' }); });
}
/* Ouvre un code tapé (ou déjà connu) : le devoir commencé avec ce code remplace ce qui est à l'écran. */
function ouvrirCode(saisie, pourEnvoyer) {
  var b = $('#codeBtn'); if (b.disabled) return;
  b.disabled = true; messageCode('', 'Je cherche ton devoir…');
  CODE.ouvrir(saisie).then(function (x) {
    enregistrer();   /* le travail fait sans code reste dans la case de l'appareil */
    var deja = !attente && Object.keys(S.r).length ? { s: S, photo: photo } : null;
    if (attente) { var l = chargerCopie(); if (Object.keys(l.r).length) deja = { s: l, photo: photoSure(lire(CLE_PHOTO)) }; }
    attente = false; avecCode = true; sale = false; modifs = {}; modifsLigne = {};
    S = remettreEnForme(x.d && x.d.s); photo = photoSure(x.d && x.d.ph); rendue = copieRendue(x.d); S.tr.s++;
    var vide = !Object.keys(S.r).length && !S.env.length;
    RETOUR = null; $('#retour').hidden = true; messageCode('', ''); message('', ''); $('#envoiSecours').hidden = true; $('#confirme').hidden = true;
    toutPeindre(); peindreCode(); retourEnLigne(x.plus); prevoirCorrige();
    $('#rappelCode').hidden = true;
    if (deja) proposerLocal(deja, vide);
    /* Code entré au moment d'envoyer : le travail à l'écran est le sien, on le garde sans poser la question. */
    if (pourEnvoyer && deja && vide) { $('#codeLocalOui').onclick(); message('info', 'Tes réponses sont gardées avec ton code. Tu peux envoyer.'); $('#btnEnvoi').focus(); return; }
    if (pourEnvoyer) $('#quiEsTu').scrollIntoView({ block: 'center' });
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
  }).catch(function (e) {
    if (!PB_CODE[e.type] && window.console) console.error(e);
    if (attente && e.type === 'inconnu') CODE.quitter(true);
    messageCode('ko', PB_CODE[e.type] || PB_CODE.reseau);
  }).then(function () { b.disabled = false; });
}
/* Un devoir a été commencé sans code sur cet appareil : est-ce celui de cet élève ? Si oui, on réunit les deux : ses réponses
   vont là où la copie du code est vide (cas de l'élève qui commence en classe et continue chez lui sans connexion). */
function proposerLocal(deja, vide) {
  var z = $('#codeLocal'), txt = $('#codeLocalTxt'), oui = $('#codeLocalOui'), non = $('#codeLocalNon'), L = deja.s;
  var n = Object.keys(L.r).length, qui = (L.id.prenom + ' ' + L.id.nom).trim();
  var neuves = DM.QUESTIONS.filter(function (q) { return L.r[q.id] && L.r[q.id] !== S.r[q.id]; });
  if (!neuves.length) { [CLE, CLE_PHOTO].forEach(oublier); return; }   /* tout est déjà dans la copie du code */
  txt.textContent = 'Un devoir commencé sans code est sur cet appareil' + (qui ? ', au nom de ' + qui : '') + ' (' + n + ' réponse' + (n > 1 ? 's' : '') + '). C\'est le tien ?';
  oui.textContent = vide ? 'Oui, je le garde avec mon code' : 'Oui, ajoute mes réponses';
  non.textContent = vide ? 'Non, je commence le mien' : 'Non'; z.hidden = false;
  function finir() {
    z.hidden = true; message('', ''); dejaCommence = true;
    marquer('tout'); marquer('photo'); enregistrer(); [CLE, CLE_PHOTO].forEach(oublier); toutPeindre();
  }
  function prendre(q) { S.r[q.id] = L.r[q.id]; if (L.tr.f[q.id]) S.tr.f[q.id] = L.tr.f[q.id]; marquer('r:' + q.id); }
  non.onclick = function () { z.hidden = true; message('', ''); };
  oui.onclick = function () {
    if (vide) { S = remettreEnForme(L); S.id = copieNeuve().id; photo = deja.photo; finir(); return; }
    var deux = neuves.filter(function (q) { return S.r[q.id]; });
    neuves.forEach(function (q) { if (!S.r[q.id]) prendre(q); });
    Object.keys(L.ae).forEach(function (k) { if (!S.ae[k]) S.ae[k] = L.ae[k]; });
    Object.keys(L.k).forEach(function (k) { if (!S.k[k]) S.k[k] = L.k[k]; });
    S.tr.a += L.tr.a; Object.keys(L.tr.e).forEach(function (k) { S.tr.e[k] = (S.tr.e[k] || 0) + L.tr.e[k]; });
    if (!photo) photo = deja.photo;
    if (!deux.length) { finir(); return; }
    /* La même question a deux réponses différentes : l'élève choisit */
    txt.textContent = 'Tu as répondu deux fois, différemment, à : ' + deux.map(function (q) { return 'exercice ' + q.ex + ' question ' + q.num; }).filter(function (x, i, T) { return T.indexOf(x) === i; }).join(', ') + '. Quelles réponses veux-tu garder ?';
    oui.textContent = 'Celles de cet appareil'; non.textContent = 'Celles d\'avant, avec mon code';
    non.onclick = finir; oui.onclick = function () { deux.forEach(prendre); finir(); };
  };
}
function quitterCode() {
  var partir = function () { avecCode = false; attente = true; sale = false; window.scrollTo(0, 0); location.reload(); };
  enregistrer(); $('#codeFin').disabled = true;
  CODE.quitter().then(function (ok) {
    if (ok) return partir();
    $('#codeFin').disabled = false;
    if (window.confirm('Internet ne répond pas : tes dernières réponses ne sont pas encore en ligne. Si tu fermes maintenant, elles restent sur cet appareil seulement, et tu les retrouveras ici avec ton code. Fermer quand même ?')) CODE.quitter(true).then(partir);
  });
}
$('#codeForm').addEventListener('submit', function (e) { e.preventDefault(); ouvrirCode($('#id-code').value); });
$('#codeFin').addEventListener('click', quitterCode);
$('#rappelForm').addEventListener('submit', function (e) { e.preventDefault(); ouvrirCode($('#rappelSaisie').value, true); });
$('#rappelSans').addEventListener('click', function () { sansCode = true; $('#rappelCode').hidden = true; envoyer(); });

/* ══════════ 9. DÉMARRAGE ══════════ */
if (lire(CLE_SOMBRE) === '1') document.body.classList.add('dark');
function peindreSombre() {
  var s = document.body.classList.contains('dark'), b = $('#btnSombre');
  b.textContent = s ? '☀️ Mode clair' : '🌙 Mode sombre'; b.setAttribute('aria-pressed', s ? 'true' : 'false');
}
$('#btnSombre').addEventListener('click', function () { document.body.classList.toggle('dark'); ecrire(CLE_SOMBRE, document.body.classList.contains('dark') ? '1' : '0'); peindreSombre(); });
peindreSombre();
$('#badgeLimite').textContent = 'À rendre avant le ' + DM.DEADLINE_TEXTE.replace(' à ', ', ');
installer();
toutPeindre();
$('#modeEmploi').open = !dejaCommence;
$('#alerteStockage').hidden = stockageOk;
peindreCode();
if (dejaCommence && !avecCode) { var el = $('#sauve'); el.className = 'sauve ok'; el.innerHTML = '✓ Travail retrouvé<span class="sv-h"> sur cet appareil</span>'; }
if (avecCode) { afficherSauve(true); verifierEnLigne().catch(function (e) { if (e.type === 'inconnu') codeFerme(); }); }
else if (attente) { $('#id-code').value = CODE.code(); ouvrirCode(CODE.code()); }
nouvelleVerif();
tic(); setInterval(tic, 1000);
window.addEventListener('resize', function () { $$('.redac textarea').forEach(grandir); if (actif) document.body.style.setProperty('--clavier-h', $('#clavier').offsetHeight + 'px'); });
/* Pour les tests automatiques uniquement. */
window.__dm = { etat: function () { return S; }, enregistrer: enregistrer, preparer: preparerEnvoi, retour: function () { return RETOUR; } };
})();
