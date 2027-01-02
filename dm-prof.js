/* ══════════════════════════════════════════════════════════════════════
   ESPACE DE CORRECTION DES DEVOIRS MAISON — le même pour tous les devoirs.
   La liste des devoirs est dans dm-liste.js. Tout est enregistré sur
   l'appareil du professeur (IndexedDB) : rien n'est envoyé sur Internet.
   ══════════════════════════════════════════════════════════════════════ */
(function () {
'use strict';
var DM = window.MelDM, DEVOIRS = window.MEL_DEVOIRS || [], DEVOIR = null, BONUS = window.MelBonus ? window.MelBonus.liste : [];
var CLE_DEVOIR = 'mel_dm_prof_devoir', CORRIGES = window.MelCorriges;

/* ══════════ 0. QUEL DEVOIR ? ══════════
   Dans l'ordre : celui de la copie reçue par mail (lien #c=…), celui de l'adresse (?dm=…),
   le dernier devoir ouvert sur cet appareil, sinon le plus récent de la liste. */
function base64VersOctets(s) {
  s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '=';
  var b = atob(s), u = new Uint8Array(b.length);
  for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i);
  return u;
}
function gonfler(u8) { return new Response(new Blob([u8]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text(); }
function octetsVersBase64(u8) {
  var s = ''; for (var i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000));
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function degonfler(texte) { return new Response(new Blob([texte]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer().then(function (b) { return octetsVersBase64(new Uint8Array(b)); }); }
function bonusDe(id) { return BONUS.filter(function (b) { return b.id === id; })[0] || null; }
/* Le menu : les devoirs, puis les bonus facultatifs. nb(id) : copies reçues ; eleves : pour compter les bonus à noter */
function remplirMenu(actif, nb, eleves) {
  var sel = document.getElementById('choixDM'), titre = document.getElementById('titreDM'), opt = function (d, n) { return '<option value="' + d.id + '"' + (d.id === actif ? ' selected' : '') + '>' + (d.nom + ' · ' + d.niveau).replace(/[<&]/g, '') + n + '</option>'; };
  var h = DEVOIRS.map(function (d) { var n = nb ? nb(d.id) : 0; return opt(d, n ? ' (' + n + ')' : ''); }).join('') + BONUS.map(function (b) { var n = eleves ? window.MelBonus.aNoter(eleves, b) : 0; return opt(b, n ? ' (' + n + ' à noter)' : ''); }).join('');
  sel.hidden = DEVOIRS.length + BONUS.length < 2; titre.hidden = !sel.hidden; if (sel._h !== h) { sel._h = h; sel.innerHTML = h; }
}
function adresseDevoir(id) { return location.pathname + '?dm=' + encodeURIComponent(id) + (/[?&]emulateur=1\b/.test(location.search) ? '&emulateur=1' : ''); }
function partirVers(vers) { if (window.MelCadre) location.replace(vers); else location.href = vers; }
/* Le menu quand l'espace de correction n'est pas lancé (bonus, ou corrigé pas encore déposé) */
function menuSeul(eleves) { remplirMenu(DEVOIR.id, null, eleves); document.getElementById('choixDM').onchange = function () { partirVers(adresseDevoir(this.value)); }; }
function ouvrirBonus(b) {
  DEVOIR = b; try { localStorage.setItem(CLE_DEVOIR, b.id); } catch (e) {}
  document.title = b.nom + ' de ' + b.niveau + ' — Devoirs maison (professeur)'; document.querySelector('.onglets').hidden = true; menuSeul();
  window.MelBonus.page(window.MCVFB, document.getElementById('vue'), b, menuSeul);
}
function devoirDe(id) { for (var i = 0; i < DEVOIRS.length; i++) if (DEVOIRS[i].id === id) return DEVOIRS[i]; return null; }
function choisirDevoir() {
  var q = /[?&]dm=([A-Za-z0-9_-]+)/.exec(location.search), garde = null;
  try { garde = localStorage.getItem(CLE_DEVOIR); } catch (e) {}
  var defaut = devoirDe(q && q[1]) || bonusDe(q && q[1]) || devoirDe(garde) || bonusDe(garde) || DEVOIRS[DEVOIRS.length - 1] || null;
  var c = /^#c=([A-Za-z0-9_-]+)/.exec(location.hash), j = /^#j=([^\s"'<>]+)/.exec(location.hash);
  var lu = c ? Promise.resolve().then(function () { return gonfler(base64VersOctets(c[1])); }).then(JSON.parse)
         : j ? Promise.resolve().then(function () { return JSON.parse(decodeURIComponent(j[1])); }) : Promise.resolve(null);
  return lu.catch(function () { return null; }).then(function (o) { return (o && devoirDe(o.d)) || defaut; });
}
function chargerScript(src) {
  return new Promise(function (ok, ko) {
    var s = document.createElement('script'); s.src = src; s.onload = ok;
    s.onerror = function () { ko(new Error('fichier introuvable : ' + src)); };
    document.head.appendChild(s);
  });
}
/* Rien ne démarre avant le mot de passe du professeur (dm-prof-acces.js) : ni les copies, ni le corrigé. */
if (!window.MelAcces) throw new Error('dm-prof-acces.js doit être chargé avant dm-prof.js');
window.MelAcces.ouvert.then(choisirDevoir).then(function (dv) {
  if (!dv) throw new Error('aucun devoir dans dm-liste.js');
  if (bonusDe(dv.id)) return ouvrirBonus(dv);
  DEVOIR = dv;
  return chargerScript(dv.contenu).then(function () { return CORRIGES.trouver(dv); }).then(CORRIGES.executer).then(demarrer);
}).catch(function (e) {
  if (DEVOIR && e && (e.code === 'connexion' || e.code === 'absent')) return corrigeManquant(e.code);
  document.getElementById('vue').innerHTML = '<div class="vide carte"><h2>Le devoir n\'a pas pu être chargé</h2><p>' + String(e && e.message || e).replace(/[<&]/g, '') + '</p><p>Vérifiez votre connexion, puis rechargez la page.</p></div>';
});

function demarrer() {
  if (!DM.defini || DM.ID !== DEVOIR.id || !DM.corrigeCharge) throw new Error('le devoir « ' + DEVOIR.id + ' » ne correspond pas à ses fichiers');
  try { localStorage.setItem(CLE_DEVOIR, DEVOIR.id); } catch (e) {}
  lancer();
}

/* Le corrigé n'est ni sur le site ni sur cet appareil : on se connecte pour le retrouver, ou on le dépose. */
function corrigeManquant(quoi) {
  var z = document.getElementById('vue'), nom = DEVOIR.nom + ' de ' + DEVOIR.niveau, emu = /[?&]emulateur=1\b/.test(location.search) ? '&emulateur=1' : '';
  z.innerHTML = quoi === 'connexion'
    ? '<div class="vide carte"><h2>Connectez-vous pour ouvrir le ' + nom + '</h2><p>Son corrigé est à l\'abri dans votre base : il faut être connecté à Mon espace pour le lire sur cet appareil.</p><p><a class="btn fort" href="espace-prof.html?page=' + encodeURIComponent('dm-prof.html?dm=' + DEVOIR.id + emu + location.hash) + emu + '">Se connecter à Mon espace</a></p></div>'
    : '<div class="vide carte"><h2>Le corrigé du ' + nom + ' n\'est pas encore déposé</h2><p>Choisissez son fichier (il se termine par « -corrige.js »). Les élèves ne pourront le lire qu\'après la date limite.</p><p><button class="btn fort" type="button">Déposer le corrigé…</button></p><input type="file" accept=".js" hidden><p class="petit" role="alert"></p></div>';
  menuSeul();
  var f = z.querySelector('input'); if (!f) return;
  z.querySelector('button').onclick = function () { f.click(); };
  f.onchange = function () { if (f.files[0]) f.files[0].text().then(function (j) { return CORRIGES.deposer(DEVOIR, j); }).then(function () { location.reload(); }, function (e) { f.value = ''; z.querySelector('[role=alert]').textContent = '⚠ ' + soucisDepot(e); }); };
}
function soucisDepot(e) {
  return e && e.code === 'fichier' ? 'Ce fichier n\'est pas un corrigé, ou il est abîmé.' : e && e.code === 'permission-denied' ? 'Firebase a refusé : publiez les nouvelles règles, puis réessayez.' : 'Internet ne répond pas. Réessayez dans un moment.';
}

/* ═══════════════════════ L'APPLICATION ═══════════════════════ */
function lancer() {
DM.injecterCSS();
var $ = function (s, r) { return (r || document).querySelector(s); };
var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
var esc = DM.esc;
var LIMITE = Date.parse(DM.DEADLINE);
var NOTES = [['ok', '✓', 'Réussi'], ['part', '±', 'Partiel'], ['ko', '✗', 'Faux'], ['nf', '∅', 'Non fait']];
var SIGNE = { ok: '✓', part: '±', ko: '✗', nf: '∅' };
var POINTS = { ok: 1, part: 0.5, ko: 0, nf: 0 };
var STATUTS = { a: 'À corriger', c: 'En cours', t: 'Terminée' };
var BANQUE_DEFAUT = [
  'Très bien.', 'Bonne méthode.', 'Bien rédigé.', 'Erreur de signe.', 'Priorités de calcul à revoir.',
  'Détaille davantage les étapes.', 'Fraction à simplifier.', 'Mets au même dénominateur avant d\'ajouter.',
  'Diviser, c\'est multiplier par l\'inverse.', 'Justification incomplète.', 'Un contre-exemple suffisait.',
  'Utilise le vocabulaire de la leçon.', 'Point mal placé : recompte les carreaux.', 'Relis l\'énoncé.', 'À reprendre en classe.',
  'Réduis jusqu\'au bout.', 'Factorisation incomplète.', 'Distribue aussi le signe.', 'Mets le nombre négatif entre parenthèses.'
];

/* ══════════ 1. ÉTAT ET STOCKAGE ══════════
   Les copies sont gardées dans IndexedDB : la place disponible se compte en
   centaines de Mo (contre 5 Mo pour l'ancien stockage du DM n°1). */
var E = { copies: [], vue: 'classe', classe: '', id: null, qFocus: 0, qid: (DM.QUESTIONS.filter(function (q) { return q.type === 'choix' || q.type === 'texte'; })[0] || DM.QUESTIONS[0]).id, tri: 'nom', cherche: '',
          corrige: true, aLire: false, banque: BANQUE_DEFAUT.slice(), persiste: null, sauvegarde: 0 };
/* E.copies : les copies du devoir affiché. AUTRES : celles des autres devoirs (suivi, sauvegarde). */
var AUTRES = [];
var CACHE = new WeakMap(), POIGNEES = {}, compteur = 0;
var bd = null;
function ouvrirBD() {
  return new Promise(function (ok) {
    try {
      var rq = indexedDB.open('mel_dm_prof', 1);
      rq.onupgradeneeded = function () {
        var d = rq.result;
        if (!d.objectStoreNames.contains('copies')) d.createObjectStore('copies', { keyPath: 'id' });
        if (!d.objectStoreNames.contains('reglages')) d.createObjectStore('reglages');
      };
      rq.onsuccess = function () { bd = rq.result; ok(true); };
      rq.onerror = function () { ok(false); };
      rq.onblocked = function () { ok(false); };
    } catch (e) { ok(false); }
  });
}
function bdDemande(magasin, mode, action) {
  return new Promise(function (ok) {
    if (!bd) return ok(null);
    try {
      var rq = action(bd.transaction(magasin, mode).objectStore(magasin));
      rq.onsuccess = function () { ok(rq.result); };
      rq.onerror = function () { ok(null); };
    } catch (e) { ok(null); }
  });
}
function nu(c) { var o = {}; Object.keys(c).forEach(function (k) { if (k[0] !== '_') o[k] = c[k]; }); return o; }
function bdMettre(c) { return bdDemande('copies', 'readwrite', function (s) { return s.put(nu(c)); }); }
function bdOter(id) { secoursOter(id); return bdDemande('copies', 'readwrite', function (s) { return s.delete(id); }); }
/* Les réglages (commentaires rapides, listes de classes…) valent pour tous les devoirs.
   Repli sur l'ancien rangement, propre à un devoir, pour ne rien perdre. */
function reglageLire(k) {
  return bdDemande('reglages', 'readonly', function (s) { return s.get('g:' + k); }).then(function (v) {
    return v != null ? v : bdDemande('reglages', 'readonly', function (s) { return s.get(DM.ID + ':' + k); });
  });
}
function reglageEcrire(k, v) { return bdDemande('reglages', 'readwrite', function (s) { return s.put(v, 'g:' + k); }); }
/* Filet de secours. IndexedDB écrit avec un léger retard : si la page est fermée ou rechargée juste
   après une saisie, le navigateur peut abandonner l'écriture. La correction est donc d'abord notée,
   tout de suite, dans localStorage ; la note est retirée dès que l'écriture est confirmée, et reprise
   à l'ouverture suivante si elle est restée. */
var SECOURS = 'mel_dm_prof:secours:';
function secoursNoter(c) {
  try { localStorage.setItem(SECOURS + c.id, JSON.stringify({ cor: c.cor, n: c.n, p: c.p, c: c.c, eleve: c.eleve })); } catch (e) {}
}
function secoursLire(id) { try { return JSON.parse(localStorage.getItem(SECOURS + id)); } catch (e) { return null; } }
/* Avec « maj » : seulement si aucune saisie plus récente n'a été notée depuis. */
function secoursOter(id, maj) {
  try {
    if (maj != null) { var o = secoursLire(id); if (o && o.cor && o.cor.maj !== maj) return; }
    localStorage.removeItem(SECOURS + id);
  } catch (e) {}
}
function secoursReprendre(copies) {
  copies.forEach(function (c) {
    var o = secoursLire(c.id);
    if (!o || !o.cor) return;
    if ((o.cor.maj || 0) > ((c.cor && c.cor.maj) || 0)) { ['cor', 'n', 'p', 'c', 'eleve'].forEach(function (k) { if (o[k] !== undefined) c[k] = o[k]; }); ecrireCopie(c); }
    else secoursOter(c.id);
  });
}
function ecrireCopie(c) {
  if (!bd) return;
  var id = c.id, maj = c.cor.maj;
  try {
    var tr = bd.transaction('copies', 'readwrite');
    tr.oncomplete = function () { secoursOter(id, maj); };
    tr.objectStore('copies').put(nu(c));
  } catch (e) {}
}
var aSauver = {}, minuterieSauve = null, attenteDepuis = 0;
function sauver(c) {
  c.cor.maj = Math.max(Date.now(), (c.cor.sync || 0) + 1); CACHE.delete(c);   /* une horloge en retard ne doit pas bloquer le partage */
  if (c.dm === DM.ID) c.cor.taux = analyse(c).taux;
  aSauver[c.id] = c; partagerBientot();
  /* 0,35 s après la dernière frappe, et au moins une fois par seconde pendant une longue saisie */
  if (!attenteDepuis) attenteDepuis = Date.now();
  clearTimeout(minuterieSauve); minuterieSauve = setTimeout(vider, Math.max(0, Math.min(350, attenteDepuis + 1000 - Date.now())));
}
function vider() {
  clearTimeout(minuterieSauve); attenteDepuis = 0;
  Object.keys(aSauver).forEach(function (id) { secoursNoter(aSauver[id]); ecrireCopie(aSauver[id]); });
  aSauver = {}; majRendre();
}
window.addEventListener('pagehide', vider);
document.addEventListener('visibilitychange', function () { if (document.hidden) vider(); });
function adopter(c) {
  if (!c.cor) c.cor = {};
  ['m', 'com', 'comp'].forEach(function (k) { if (!c.cor[k]) c.cor[k] = {}; });
  if (!c.cor.statut) c.cor.statut = 'a';
  if (c.cor.appr == null) c.cor.appr = '';
  c._h = 'c' + (++compteur); POIGNEES[c._h] = c;
  return c;
}
function copie(h) { return POIGNEES[h] || null; }

/* ══════════ 1 bis. LISTES DE CLASSES — « QUI N'A PAS RENDU ? » ══════════
   { '3e B': [{ n: 'Durand', p: 'Élise' }, …] } : collées une fois, communes à tous les devoirs. */
var LISTES = {};
function jetons(n, p) { return DM.norm((n || '') + ' ' + (p || '')).replace(/'/g, ' ').split(' ').filter(Boolean).sort(); }
/* Un élève se reconnaît à son nom et son prénom, dans n'importe quel ordre, sans accents ni majuscules. */
function cleNom(n, p) { return jetons(n, p).join(' '); }
function nomListe(el) { return String(el.n || '').toUpperCase() + (el.p ? ' ' + el.p : ''); }
/* Lit une liste collée, un élève par ligne : « DURAND Élise », « Durand, Élise », deux colonnes d'un tableur… */
function lireListe(texte) {
  var vus = {}, L = [];
  String(texte || '').split(/\r?\n/).forEach(function (ligne) {
    ligne = ligne.replace(/^\s*\d+\s*[.)\-:]?\s+/, '').replace(/^\s*[-•*]\s*/, '').trim();
    if (!ligne) return;
    var n, p, parts = ligne.split(/\t|;/).map(function (x) { return x.trim(); }).filter(Boolean);
    if (parts.length >= 2) { n = parts[0]; p = parts[1]; }
    else if (ligne.indexOf(',') > 0) { parts = ligne.split(','); n = parts[0]; p = parts.slice(1).join(' '); }
    else {
      var mots = ligne.split(/\s+/), maj = mots.filter(function (m) { return /[A-ZÀ-Ý]/.test(m) && m === m.toUpperCase(); });
      if (maj.length && maj.length < mots.length) { n = maj.join(' '); p = mots.filter(function (m) { return maj.indexOf(m) < 0; }).join(' '); }
      else { n = mots[0]; p = mots.slice(1).join(' '); }
    }
    n = propre(n); p = propre(p);
    if (/^(nom|noms|eleve|eleves)$/.test(DM.norm(n)) && (!p || /prenom|classe/.test(DM.norm(p)))) return;   /* ligne de titres */
    var k = cleNom(n, p); if (!k || vus[k]) return; vus[k] = 1;
    L.push({ n: n, p: p });
  });
  return trierListe(L).slice(0, 60);
}
function trierListe(L) { return L.sort(function (a, b) { return nomListe(a).localeCompare(nomListe(b), 'fr'); }); }
function ecrireListes() { reglageEcrire('listes', LISTES); }
/* Listes venues d'une sauvegarde : on ajoute les élèves qui manquent, sans rien retirer. */
function fusionnerListes(L) {
  var ajout = 0;
  Object.keys(L || {}).forEach(function (cl) {
    if (!Array.isArray(L[cl])) return;
    var ici = LISTES[cl] || (LISTES[cl] = []), vus = {};
    ici.forEach(function (el) { vus[cleNom(el.n, el.p)] = 1; });
    L[cl].forEach(function (el) { var k = el && cleNom(el.n, el.p); if (k && !vus[k]) { vus[k] = 1; ici.push({ n: propre(el.n), p: propre(el.p) }); ajout++; } });
    trierListe(ici);
  });
  if (ajout) ecrireListes();
  return ajout;
}
/* ── Liste de classe lue dans un fichier CSV (export de Pronote, d'un tableur, de l'ENT…) ── */
/* Le fichier lui-même est lu par listes-csv.js, commun avec l'espace professeur. */
/* Rend { classes: { '3e A': [{ n, p }], '': [élèves sans classe] }, total }. */
function listesDepuisCSV(texte) {
  var par = {}, vus = {}, total = 0;
  LISTES_CSV.lignes(texte).forEach(function (r) {
    var el = r.entier == null ? { n: propre(r.n), p: propre(r.p) } : lireListe(r.entier)[0];
    if (!el || !el.n || !cleNom(el.n, el.p)) return;
    var cl = r.classe ? classeNorm(r.classe) : '';
    if (cl === '?') cl = '';
    var k = cl + '|' + cleNom(el.n, el.p); if (vus[k]) return; vus[k] = 1;
    (par[cl] = par[cl] || []).push(el); total++;
  });
  Object.keys(par).forEach(function (cl) { par[cl] = trierListe(par[cl]).slice(0, 60); });
  return { classes: par, total: total };
}
var LISTES_LUES = null;
/* Un message à propos du fichier : dans la boîte de la liste si elle est ouverte, sinon dans une boîte à part. */
function avisListe(texte, bon) {
  var z = $('#listeAvis');
  if (!z) { ouvrirDlg('👥 Liste de classe', '<p class="avis-liste' + (bon ? ' bon' : '') + '">' + esc(texte) + '</p><div class="ligne-b"><button class="btn fort" data-a="listeFichier">Choisir un autre fichier</button><button class="btn" data-liste="">Coller une liste</button></div>', 'Liste de classe'); return; }
  z.textContent = texte; z.hidden = false; z.classList.toggle('bon', !!bon);
}
function importerListeFichier(fichier) {
  if (!fichier) return;
  LISTES_CSV.lire(fichier).then(function (texte) {
    var r = listesDepuisCSV(texte), nommees = Object.keys(r.classes).filter(Boolean).sort();
    if (!r.total) { avisListe(LISTES_CSV.VIDE(fichier.name)); return; }
    if (nommees.length >= 2) { choisirListesLues(r, nommees, fichier.name); return; }
    /* une seule classe (ou pas de colonne « Classe ») : la liste est versée dans la boîte, à vérifier puis enregistrer */
    var L = trierListe((r.classes[nommees[0]] || []).concat(nommees.length ? [] : r.classes[''] || []));
    if (!$('#listeTexte')) ouvrirListe(nommees[0] || '');
    $('#listeTexte').value = L.map(nomListe).join('\n');
    if (nommees[0]) $('#listeClasse').value = nommees[0];
    majInfoListe();
    avisListe('📄 ' + L.length + ' élève' + (L.length > 1 ? 's lus' : ' lu') + ' dans « ' + fichier.name + ' »' + (nommees[0] ? ' (classe ' + nommees[0] + ')' : '') + '. Vérifiez' + ($('#listeClasse').value.trim() ? '' : ', indiquez la classe') + ', puis enregistrez.', true);
    if (!$('#listeClasse').value.trim()) $('#listeClasse').focus();
  }).catch(function (e) { avisListe(e.message); });
}
/* Le fichier contient plusieurs classes : on choisit lesquelles enregistrer. */
function choisirListesLues(r, nommees, nomFichier) {
  var connues = classes().filter(function (c) { return nommees.indexOf(c) >= 0; }), sans = (r.classes[''] || []).length;
  LISTES_LUES = r.classes;
  ouvrirDlg('👥 Classes trouvées dans le fichier',
    '<p><b>' + nommees.length + ' classes</b> dans « ' + esc(nomFichier) + ' ». Cochez celles dont vous voulez enregistrer la liste' + (connues.length ? ' (vos classes sont déjà cochées)' : '') + '.</p>' +
    '<div class="listes-lues">' + nommees.map(function (cl) {
      var n = r.classes[cl].length, coche = connues.length ? connues.indexOf(cl) >= 0 : true;
      return '<label><input type="checkbox" data-classe="' + esc(cl) + '"' + (coche ? ' checked' : '') + '><b>' + esc(cl) + '</b><span class="muet">' + n + ' élève' + (n > 1 ? 's' : '') + '</span>' +
        (LISTES[cl] ? '<span class="petit remplace">remplace la liste actuelle (' + LISTES[cl].length + ')</span>' : '') + '</label>';
    }).join('') + '</div>' +
    (sans ? '<p class="petit muet">' + sans + ' élève' + (sans > 1 ? 's' : '') + ' sans classe dans le fichier : non repris.</p>' : '') +
    '<div class="ligne-b"><button class="btn fort" data-a="listesEnregistrer">Enregistrer les listes cochées</button><button class="btn" data-a="fermerDlg">Annuler</button></div>', 'Classes trouvées dans le fichier');
}
function enregistrerListesLues() {
  var choix = $$('#dlg .listes-lues input:checked').map(function (x) { return x.dataset.classe; });
  if (!choix.length) { toast('Cochez au moins une classe.'); return; }
  choix.forEach(function (cl) { LISTES[cl] = LISTES_LUES[cl]; });
  LISTES_LUES = null; ecrireListes(); fermerDlg(); rendre();
  toast(choix.length + ' liste' + (choix.length > 1 ? 's enregistrées' : ' enregistrée') + ' : ' + choix.map(function (cl) { return cl + ' (' + LISTES[cl].length + ')'; }).join(', ') + '.');
}
function distance(a, b) {
  var m = a.length, n = b.length, d = [], i, j;
  for (i = 0; i <= m; i++) d[i] = [i];
  for (j = 1; j <= n; j++) d[0][j] = j;
  for (i = 1; i <= m; i++) for (j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[m][n];
}
/* Deux écritures du même élève ? (prénom abrégé, faute de frappe, nom composé incomplet) */
function proche(a, b) {
  var communs = a.filter(function (x) { return b.indexOf(x) >= 0; }).length;
  var ra = a.filter(function (x) { return b.indexOf(x) < 0; }), rb = b.filter(function (x) { return a.indexOf(x) < 0; });
  /* l'une des deux écritures est contenue dans l'autre : prénom oublié, nom composé incomplet */
  if (communs && (!ra.length || !rb.length)) return true;
  if (communs && ra.length === 1 && rb.length === 1) {
    var x = ra[0], y = rb[0];
    if (x[0] === y[0] && (x.length <= 2 || y.length <= 2)) return true;
    if (x.length >= 3 && y.length >= 3 && x.slice(0, 3) === y.slice(0, 3)) return true;
    if (distance(x, y) <= (Math.min(x.length, y.length) >= 5 ? 2 : 1)) return true;
  }
  var sa = a.join(' '), sb = b.join(' ');
  return Math.min(sa.length, sb.length) >= 6 && distance(sa, sb) <= 2;
}
/* Rapproche la liste d'une classe et les copies reçues pour le devoir affiché. */
function pointage(cl) {
  var liste = LISTES[cl] && LISTES[cl].length ? LISTES[cl] : ESPACE.listes[cl]; if (!liste || !liste.length) return null;
  var toutes = dernieres(), libres = toutes.filter(function (c) { return c.c === cl; });
  var lignes = liste.map(function (el) { return { el: el, c: null, approx: false, ailleurs: null }; });
  lignes.forEach(function (x) {
    var k = cleNom(x.el.n, x.el.p);
    for (var i = 0; i < libres.length; i++) if (cleNom(libres[i].n, libres[i].p) === k) { x.c = libres.splice(i, 1)[0]; break; }
  });
  lignes.forEach(function (x) {
    if (x.c) return;
    var a = jetons(x.el.n, x.el.p), cand = libres.filter(function (c) { return proche(a, jetons(c.n, c.p)); });
    if (cand.length !== 1) return;
    var b = jetons(cand[0].n, cand[0].p);
    if (lignes.filter(function (y) { return !y.c && proche(jetons(y.el.n, y.el.p), b); }).length !== 1) return;
    x.c = cand[0]; x.approx = true; libres.splice(libres.indexOf(cand[0]), 1);
  });
  lignes.forEach(function (x) {
    if (x.c) return;
    var k = cleNom(x.el.n, x.el.p);
    x.ailleurs = toutes.filter(function (c) { return c.c !== cl && cleNom(c.n, c.p) === k; })[0] || null;
  });
  return { classe: cl, lignes: lignes, hors: libres, manquants: lignes.filter(function (x) { return !x.c; }) };
}
function portee() { return E.classe ? [E.classe] : classes(); }
/* La carte « qui n'a pas rendu » de la vue Classe. */
function carteRendus() {
  var h = '', sans = [];
  portee().forEach(function (cl) {
    var pt = pointage(cl);
    if (!pt) { if (cl !== '?') sans.push(cl); return; }
    var nb = pt.lignes.length, manq = pt.manquants, rendu = nb - manq.length, approx = pt.lignes.filter(function (x) { return x.approx; });
    h += '<div class="rendus" data-classe="' + esc(cl) + '"><div class="rendus-t"><span><b>' + esc(cl) + '</b> — ' + rendu + ' devoir' + (rendu > 1 ? 's rendus' : ' rendu') + ' sur ' + nb + ' élève' + (nb > 1 ? 's' : '') + '</span>' +
      '<span class="sep"></span>' + (LISTES[cl] && LISTES[cl].length ? '<button class="btn" data-liste="' + esc(cl) + '">Modifier la liste</button>' : '') + '</div>';
    if (!manq.length) h += '<p class="rendus-ok">✅ Tous les élèves de la liste ont rendu leur devoir.</p>';
    else h += '<p class="rendus-manq"><b>' + manq.length + ' élève' + (manq.length > 1 ? 's n\'ont' : ' n\'a') + ' pas rendu :</b> ' +
      manq.map(function (x) { return '<span class="absent-n">' + esc(nomListe(x.el)) + (x.ailleurs ? ' <button class="btn mini" data-ouvrir="' + x.ailleurs._h + '">une copie à ce nom en ' + esc(x.ailleurs.c) + '</button>' : '') + '</span>'; }).join('') +
      '</p><div class="ligne-b"><button class="btn" data-absents="' + esc(cl) + '">Copier ces noms</button></div>';
    if (approx.length) h += '<p class="petit muet rendus-note">Reconnu' + (approx.length > 1 ? 's' : '') + ' malgré une écriture différente : ' + approx.map(function (x) { return '« ' + esc(nomAff(x.c)) + ' » → ' + esc(nomListe(x.el)); }).join(' ; ') + '.</p>';
    if (pt.hors.length) h += '<p class="petit rendus-note">⚠ ' + pt.hors.length + ' copie' + (pt.hors.length > 1 ? 's' : '') + ' dont le nom n\'est pas dans la liste : ' +
      pt.hors.map(function (c) { return '<button class="btn mini" data-ouvrir="' + c._h + '">' + esc(nomAff(c)) + '</button>'; }).join(' ') + ' Ouvrez la copie pour corriger le nom ou la classe (carte « Élève et copie »).</p>';
    h += '</div>';
  });
  if (sans.length) h += '<div class="rendus invite"><p>👥 <b>Qui n\'a pas rendu ?</b> Donnez une fois la liste de vos élèves (fichier CSV ou copier-coller) : ceux qui n\'ont pas rendu s\'afficheront ici, pour ce devoir et pour les suivants.</p><div class="ligne-b">' +
    sans.map(function (cl) { return '<button class="btn" data-liste="' + esc(cl) + '">Ajouter la liste de ' + esc(cl) + '</button>'; }).join('') + '<button class="btn" data-a="listeFichier">📄 Importer un fichier CSV</button></div></div>';
  return h ? '<div class="carte carte-rendus">' + h + '</div>' : '';
}
/* Boîte de dialogue commune (liste de classe, remise des copies). */
function oterDlg() { var z = $('#dlg'); if (z) { z.remove(); document.body.style.overflow = ''; } return z; }
/* En fermant le panneau de remise, la liste de la classe se met à jour (pastilles « remise »). */
function fermerDlg() { var z = oterDlg(); if (z && z.classList.contains('remise') && E.vue === 'classe') rendre(); }
function ouvrirDlg(titre, corps, etiquette) {
  oterDlg();
  var z = document.createElement('div'); z.id = 'dlg';
  z.innerHTML = '<div class="dlg-boite" role="dialog" aria-modal="true" aria-label="' + esc(etiquette || titre) + '"><div class="dlg-tete"><h2>' + titre + '</h2><span class="sep"></span><button class="btn" data-a="fermerDlg">Fermer ✕</button></div><div class="dlg-corps">' + corps + '</div></div>';
  document.body.appendChild(z); document.body.style.overflow = 'hidden';
  return z;
}
function ouvrirListe(cl) {
  var L = LISTES[cl] || [];
  var z = ouvrirDlg('👥 Liste de la classe',
    '<label class="champ">Classe<input id="listeClasse" value="' + esc(cl && cl !== '?' ? cl : '') + '" placeholder="exemple : 3e B" maxlength="12" autocomplete="off"></label>' +
    '<div class="ligne-b liste-import"><button class="btn" data-a="listeFichier">📄 Importer un fichier CSV</button><span class="petit muet">export de Pronote ou d\'un tableur</span></div>' +
    '<p class="avis-liste" id="listeAvis" role="status" hidden></p>' +
    '<label class="champ">Élèves — un par ligne<textarea id="listeTexte" rows="11" placeholder="DURAND Élise&#10;MARTIN Léo&#10;…">' + esc(L.map(nomListe).join('\n')) + '</textarea></label>' +
    '<p class="petit" id="listeInfo" role="status"></p>' +
    '<p class="petit muet">Deux façons de faire : importer un fichier CSV (s\'il contient une colonne « Classe », toutes vos classes sont créées d\'un coup), ou coller les noms ici — « NOM Prénom », « Nom, Prénom » ou deux colonnes d\'un tableur. La liste reste sur cet appareil ; elle sert pour tous les devoirs et fait partie de la sauvegarde.</p>' +
    '<div class="ligne-b"><button class="btn fort" data-a="listeEnregistrer">Enregistrer la liste</button>' + (L.length ? '<button class="btn danger" data-a="listeSupprimer">Supprimer cette liste</button>' : '') + '</div>', 'Liste de la classe');
  z.dataset.classe = LISTES[cl] ? cl : '';
  majInfoListe();
  if (!L.length && cl && cl !== '?') $('#listeTexte').focus(); else if (!cl || cl === '?') $('#listeClasse').focus();
}
function majInfoListe() {
  var z = $('#listeInfo'); if (!z) return;
  var n = lireListe($('#listeTexte').value).length;
  z.textContent = n ? n + ' élève' + (n > 1 ? 's reconnus' : ' reconnu') + '.' : 'Aucun élève pour l\'instant.';
}
function enregistrerListe() {
  var cl = classeNorm($('#listeClasse').value), L = lireListe($('#listeTexte').value), avant = $('#dlg').dataset.classe;
  if (cl === '?') { toast('Indiquez le nom de la classe (par exemple « 3e B »).'); $('#listeClasse').focus(); return; }
  if (!L.length) { toast('La liste est vide : collez un élève par ligne.'); $('#listeTexte').focus(); return; }
  if (avant && avant !== cl) delete LISTES[avant];
  LISTES[cl] = L; ecrireListes(); fermerDlg();
  if (E.vue === 'classe' && E.classe && E.classe !== cl) E.classe = cl;
  rendre(); toast('Liste de la ' + cl + ' enregistrée : ' + L.length + ' élève' + (L.length > 1 ? 's' : '') + '.');
}


/* ══════════ 2. IMPORT DES COPIES ══════════ */
function propre(s, max) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim().slice(0, max || 40); }
/* « 3b », « 3ème B », « 3e-b » → « 3e B » ; « 3e », « 3ème » → « 3e ».
   La lettre E prête à confusion avec le « e » de « 3e » : un E majuscule seul (« 4E », « 4 E ») est la classe E,
   un e minuscule seul (« 4e ») est « quatrième » sans lettre ; « 4eE », « 4e E », « 4ème E » sont la classe E. */
function classeNorm(s) {
  var t = propre(s, 12); if (!t) return '?';
  var brut = t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9]+/g, ' ').trim();
  var m = brut.match(/^(\d)\s*(.*)$/);
  if (!m) return t.toUpperCase();
  var reste = m[2] === 'E' ? 'E' : m[2].replace(/^(?:eme|e)\s*/i, '').replace(/\s+/g, '');
  if (!reste) return m[1] + 'e';
  return /^[A-Za-z0-9]{1,2}$/.test(reste) ? m[1] + 'e ' + reste.toUpperCase() : t.toUpperCase();
}
function cleEleve(n, p, c) { return DM.norm(n) + '|' + DM.norm(p) + '|' + DM.norm(c); }
function versCopie(o) {
  if (!o || typeof o !== 'object' || !devoirDe(o.d) || !o.r || typeof o.r !== 'object') throw new Error('pas une copie d\'un devoir connu');
  var ici = o.d === DM.ID;
  var n = propre(o.n) || '(sans nom)', p = propre(o.p), c = classeNorm(o.c);
  var t = (o.t && !isNaN(Date.parse(o.t))) ? o.t : new Date().toISOString(), r = {};
  Object.keys(o.r).forEach(function (k) { if (ici ? DM.Q_PAR_ID[k] : /^[A-Za-z0-9_]{1,16}$/.test(k)) r[k] = String(o.r[k]); });
  return adopter({ id: o.d + '|' + cleEleve(n, p, c) + '|' + t, dm: o.d, eleve: cleEleve(n, p, c), n: n, p: p, c: c, t: t,
    env: o.e || 1, r: r, ae: o.ae || {}, k: o.k || {}, tr: o.tr || {}, ph: Array.isArray(o.ph) ? o.ph.filter(function (x) { return /^data:image\//.test(x); }) : [],
    recu: new Date().toISOString(), demo: !!o.demo });
}
/* Retrouve toutes les copies contenues dans un texte : liens reçus par mail, données JSON, sauvegarde. */
function extraire(texte) {
  texte = String(texte || '');
  var promesses = [], m, re = /#c=([A-Za-z0-9_-]+)/g, re2 = /#j=([^\s"'<>]+)/g;
  while ((m = re.exec(texte))) (function (jeton) {
    promesses.push(Promise.resolve().then(function () { return gonfler(base64VersOctets(jeton)); }).then(JSON.parse).catch(function () { return null; }));
  })(m[1]);
  while ((m = re2.exec(texte))) (function (jeton) {
    promesses.push(Promise.resolve().then(function () { return JSON.parse(decodeURIComponent(jeton)); }).catch(function () { return null; }));
  })(m[1]);
  if (!promesses.length) {
    try {
      var o = JSON.parse(texte);
      if (o && o.sauvegardeProf && Array.isArray(o.copies)) return Promise.resolve(o.copies.map(function (c) { return { _fiche: c }; }).concat(o.listes ? [{ _listes: o.listes }] : []).concat(Array.isArray(o.banque) ? [{ _banque: o.banque }] : []));
      return Promise.resolve(Array.isArray(o) ? o : [o]);
    } catch (e) {
      /* plusieurs objets JSON collés à la suite, un par ligne */
      var lignes = texte.split(/\n+/).map(function (l) { try { return JSON.parse(l.trim()); } catch (err) { return null; } }).filter(Boolean);
      return Promise.resolve(lignes);
    }
  }
  return Promise.all(promesses);
}
function importer(objets) {
  var ajout = 0, deja = 0, rate = 0, maj = 0, derniere = null, ailleurs = {}, listes = 0;
  (objets || []).forEach(function (o) {
    var c = null;
    if (o && o._listes) { listes += fusionnerListes(o._listes); return; }
    if (o && o._banque) { if (o._banque.length && E.banque.join('\n') === BANQUE_DEFAUT.join('\n')) { E.banque = o._banque.map(String).slice(0, 40); reglageEcrire('banque', E.banque); } return; }
    try {
      if (o && o._fiche) { if (!o._fiche.dm || !o._fiche.id) throw new Error('fiche illisible'); c = adopter(o._fiche); }
      else c = versCopie(o);
    } catch (e) { rate++; return; }
    var ici = c.dm === DM.ID, rayon = ici ? E.copies : AUTRES;
    var existe = rayon.filter(function (x) { return x.id === c.id; })[0];
    if (existe) {
      /* une sauvegarde plus récente remplace la correction en place */
      if (o._fiche && (c.cor.maj || 0) > (existe.cor.maj || 0)) { existe.cor = c.cor; CACHE.delete(existe); bdMettre(existe); maj++; }
      else if (ici) deja++;
      if (ici) derniere = existe;
      return;
    }
    rayon.push(c); bdMettre(c);
    if (ici) { ajout++; derniere = c; } else ailleurs[c.dm] = (ailleurs[c.dm] || 0) + 1;
  });
  if (ajout) oublierRessemblances();
  if ((ajout || Object.keys(ailleurs).length) && navigator.storage && navigator.storage.persist && E.persiste !== true) navigator.storage.persist().then(function (p) { E.persiste = p; });
  return { ajout: ajout, deja: deja, rate: rate, maj: maj, derniere: derniere, ailleurs: ailleurs, listes: listes };
}
function bilanImport(r) {
  var t = [];
  if (r.ajout) t.push(r.ajout + ' copie' + (r.ajout > 1 ? 's ajoutées' : ' ajoutée') + (r.ajout === 1 && r.derniere ? ' : ' + nomAff(r.derniere) : ''));
  if (r.maj) t.push(r.maj + ' correction' + (r.maj > 1 ? 's mises' : ' mise') + ' à jour');
  if (r.deja) t.push(r.deja + ' déjà présente' + (r.deja > 1 ? 's' : ''));
  Object.keys(r.ailleurs || {}).forEach(function (id) { var n = r.ailleurs[id], dv = devoirDe(id); t.push(n + ' copie' + (n > 1 ? 's rangées' : ' rangée') + ' avec ' + (dv ? dv.nom : 'un autre devoir')); });
  if (r.listes) t.push(r.listes + ' élève' + (r.listes > 1 ? 's ajoutés' : ' ajouté') + ' aux listes de classes');
  if (r.rate) t.push(r.rate + ' élément' + (r.rate > 1 ? 's' : '') + ' illisible' + (r.rate > 1 ? 's' : ''));
  toast(t.length ? t.join(' · ') : 'Aucune copie trouvée dans ce contenu.');
  peindreTitre();
}

/* ══════════ 3. ANALYSE D'UNE COPIE ══════════ */
function niveau(taux) { return taux == null ? 0 : taux >= 0.85 ? 4 : taux >= 0.6 ? 3 : taux >= 0.35 ? 2 : 1; }
function analyse(c) {
  var a = CACHE.get(c); if (a) return a;
  a = { q: {}, nb: { ok: 0, part: 0, ko: 0, nf: 0, lire: 0 }, comp: {}, ex: {}, complets: 0 };
  DM.COMPETENCES.forEach(function (k) { a.comp[k.k] = { pts: 0, nb: 0 }; });
  DM.EXERCICES.forEach(function (e) { a.ex[e.n] = { pts: 0, nb: 0 }; });
  var pts = 0, nb = 0;
  DM.QUESTIONS.forEach(function (q) {
    var val = c.r[q.id] || '', v = DM.verifier(q, val), etat = DM.etat(q, val);
    var auto = v.vide ? 'nf' : v.note, man = c.cor.m[q.id] || null, eff = man || auto;
    a.q[q.id] = { v: v, auto: auto, man: man, eff: eff, etat: etat };
    if (etat === 'complet') a.complets++;
    if (!eff) { a.nb.lire++; return; }
    a.nb[eff]++; pts += POINTS[eff]; nb++;
    a.ex[q.ex].pts += POINTS[eff]; a.ex[q.ex].nb++;
    q.comp.forEach(function (k) { a.comp[k].pts += POINTS[eff]; a.comp[k].nb++; });
  });
  a.taux = nb ? pts / nb : null;
  Object.keys(a.comp).forEach(function (k) { var x = a.comp[k]; x.taux = x.nb ? x.pts / x.nb : null; x.sug = niveau(x.taux); });
  Object.keys(a.ex).forEach(function (k) { var x = a.ex[k]; x.taux = x.nb ? x.pts / x.nb : null; });
  a.ind = DM.indices(c);
  a.indMax = a.ind.reduce(function (m, i) { return Math.max(m, i.n); }, 0);
  a.retard = Date.parse(c.t) > LIMITE;
  CACHE.set(c, a);
  return a;
}
function nomAff(c) { return c.n.toUpperCase() + (c.p ? ' ' + c.p : ''); }

/* ══════════ 3 bis. COPIES QUI SE RESSEMBLENT ══════════
   On compare les copies deux à deux (dernier envoi de chaque élève, toutes classes) :
   - les rédactions d'au moins 8 mots, presque mot pour mot identiques ;
   - les réponses fausses strictement identiques, quand cette erreur est rare dans les copies.
   Une paire n'est signalée que si plusieurs éléments concordent. C'est un indice, pas une preuve. */
var RESS = null;
var Q_TEXTE = DM.QUESTIONS.filter(function (q) { return q.type === 'choix' || q.type === 'texte'; });
var Q_AUTO = DM.QUESTIONS.filter(function (q) { return q.type !== 'choix' && q.type !== 'texte'; });
function motsUtiles(q, val) { var t = DM.norm(DM.texteUtile(q, val)); return t ? t.split(' ') : []; }
function trigrammes(m) { var s = {}; for (var i = 0; i + 2 < m.length; i++) s[m[i] + ' ' + m[i + 1] + ' ' + m[i + 2]] = 1; return s; }
function proximite(a, b) {
  var ka = Object.keys(a), nb = Object.keys(b).length, commun = 0;
  ka.forEach(function (k) { if (b[k]) commun++; });
  var union = ka.length + nb - commun;
  return union ? commun / union : 0;
}
function ressemblances() {
  if (RESS) return RESS;
  var L = dernieres(), paires = [], par = {};
  var prep = L.map(function (c) {
    var a = analyse(c), t = {}, e = {};
    /* phraseAttendue : la bonne réponse s'écrit presque toujours avec les mêmes mots, deux élèves honnêtes peuvent donc écrire la même phrase */
    Q_TEXTE.forEach(function (q) { if (q.phraseAttendue) return; var m = motsUtiles(q, c.r[q.id]); if (m.length >= 8) t[q.id] = { n: m.length, tri: trigrammes(m), txt: m.join(' ') }; });
    Q_AUTO.forEach(function (q) { var x = a.q[q.id]; if (c.r[q.id] && (x.auto === 'ko' || x.auto === 'part')) e[q.id] = c.r[q.id]; });
    par[c.id] = [];
    return { c: c, t: t, e: e };
  });
  var freq = {}, rareMax = Math.max(2, Math.floor(L.length * 0.15));
  prep.forEach(function (p) { Object.keys(p.e).forEach(function (k) { var cle = k + '§' + p.e[k]; freq[cle] = (freq[cle] || 0) + 1; }); });
  for (var i = 0; i < prep.length; i++) for (var j = i + 1; j < prep.length; j++) {
    var A = prep[i], B = prep[j], textes = [], erreurs = [], score = 0;
    Q_TEXTE.forEach(function (q) {
      var x = A.t[q.id], y = B.t[q.id]; if (!x || !y) return;
      var s = x.txt === y.txt ? 1 : proximite(x.tri, y.tri);
      if (s >= 0.7) { textes.push(q.id); score += Math.min(x.n, y.n) >= 15 ? 3 : 2; }
    });
    Q_AUTO.forEach(function (q) {
      var k = q.id;
      if (A.e[k] && A.e[k] === B.e[k] && freq[k + '§' + A.e[k]] <= rareMax) { erreurs.push(k); score++; }
    });
    if (score >= 4) { var p = { a: A.c, b: B.c, textes: textes, erreurs: erreurs, score: score }; paires.push(p); par[A.c.id].push(p); par[B.c.id].push(p); }
  }
  paires.sort(function (x, y) { return y.score - x.score; });
  RESS = { paires: paires, par: par };
  return RESS;
}
function resumePaire(p) {
  var t = [];
  if (p.textes.length) t.push(p.textes.length + ' rédaction' + (p.textes.length > 1 ? 's' : '') + ' presque identique' + (p.textes.length > 1 ? 's' : ''));
  if (p.erreurs.length) t.push(p.erreurs.length + ' erreur' + (p.erreurs.length > 1 ? 's' : '') + ' identique' + (p.erreurs.length > 1 ? 's' : '') + ' peu courante' + (p.erreurs.length > 1 ? 's' : ''));
  return t.join(' et ');
}
/* Tous les indices d'une copie : déroulement du travail + ressemblances avec d'autres copies. */
function indices(c) {
  var L = analyse(c).ind.slice();
  (ressemblances().par[c.id] || []).forEach(function (p) {
    var o = p.a === c ? p.b : p.a;
    L.push({ n: 2, t: 'Ressemble à la copie de ' + nomAff(o) + ' (' + o.c + ') : ' + resumePaire(p) + '.', paire: p });
  });
  return L.sort(function (x, y) { return y.n - x.n; });
}
function oublierRessemblances() { RESS = null; }
function dateCourte(iso) { var d = new Date(iso); return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }) + ' ' + ('0' + d.getHours()).slice(-2) + ' h ' + ('0' + d.getMinutes()).slice(-2); }
function pct(t) { return t == null ? '—' : Math.round(t * 100) + ' %'; }
/* Une ligne par élève : son dernier envoi. */
function dernieres() {
  var par = {};
  E.copies.forEach(function (c) { var d = par[c.eleve]; if (!d || Date.parse(c.t) > Date.parse(d.t)) par[c.eleve] = c; });
  return Object.keys(par).map(function (k) { return par[k]; });
}
function versions(c) { return E.copies.filter(function (x) { return x.eleve === c.eleve; }).sort(function (a, b) { return Date.parse(a.t) - Date.parse(b.t); }); }
/* Les listes de classes sont communes à tous les devoirs, mais une classe n'est concernée que par les devoirs de son niveau :
   la « 3e B » n'a pas à rendre un devoir de 4e. Une classe dont le nom ne commence pas par un chiffre est gardée partout,
   et une classe qui a rendu une copie de ce devoir est toujours concernée. */
function duNiveau(cl) { var n = /\d/.exec((DEVOIR && DEVOIR.niveau) || ''), c = /^\s*(\d)/.exec(cl || ''); return !n || !c || n[0] === c[1]; }
function classeConcernee(cl) { return duNiveau(cl) || E.copies.some(function (c) { return c.c === cl; }); }
function classes() { var s = {}; dernieres().forEach(function (c) { s[c.c] = 1; }); Object.keys(LISTES).forEach(function (cl) { if (LISTES[cl].length && classeConcernee(cl)) s[cl] = 1; }); Object.keys(ESPACE.listes).forEach(function (cl) { if (classeConcernee(cl)) s[cl] = 1; }); return Object.keys(s).sort(); }
function visibles() {
  var L = dernieres().filter(function (c) { return !E.classe || c.c === E.classe; });
  if (E.cherche) { var x = DM.norm(E.cherche); L = L.filter(function (c) { return DM.norm(c.n + ' ' + c.p).indexOf(x) >= 0; }); }
  var cmpNom = function (a, b) { return (a.c + ' ' + nomAff(a)).localeCompare(b.c + ' ' + nomAff(b), 'fr'); };
  var tris = {
    nom: cmpNom,
    date: function (a, b) { return Date.parse(b.t) - Date.parse(a.t); },
    taux: function (a, b) { return (analyse(b).taux || 0) - (analyse(a).taux || 0); },
    statut: function (a, b) { return 'act'.indexOf(a.cor.statut) - 'act'.indexOf(b.cor.statut) || cmpNom(a, b); },
    indices: function (a, b) { return indMax(b) - indMax(a) || indices(b).length - indices(a).length || cmpNom(a, b); },
    temps: function (a, b) { return (b.tr.a || 0) - (a.tr.a || 0); }
  };
  return L.sort(tris[E.tri] || cmpNom);
}
function indMax(c) { return indices(c).reduce(function (m, i) { return Math.max(m, i.n); }, 0); }
function barreNotes(nb) {
  var tot = nb.ok + nb.part + nb.ko + nb.nf + nb.lire || 1;
  return '<div class="barre-r" title="' + nb.ok + ' réussies · ' + nb.part + ' partielles · ' + nb.ko + ' fausses · ' + nb.nf + ' non faites · ' + nb.lire + ' à lire">' +
    ['ok', 'part', 'ko', 'lire', 'nf'].map(function (k) { return nb[k] ? '<i class="r-' + k + '" style="width:' + (100 * nb[k] / tot) + '%"></i>' : ''; }).join('') + '</div>';
}

function pairesVisibles(L) { return ressemblances().paires.filter(function (p) { return L.indexOf(p.a) >= 0 || L.indexOf(p.b) >= 0; }); }

/* ══════════ 4. VUE « CLASSE » ══════════ */
function vueClasse() {
  if (!E.copies.length) return carteLigne() + accueilVide() + carteRendus();
  var L = visibles(), tous = dernieres().filter(function (c) { return !E.classe || c.c === E.classe; });
  var fini = tous.filter(function (c) { return c.cor.statut === 't'; }).length;
  var retard = tous.filter(function (c) { return analyse(c).retard; }).length;
  var forts = tous.filter(function (c) { return analyse(c).indMax >= 3; }).length;
  var taux = tous.map(function (c) { return analyse(c).taux; }).filter(function (t) { return t != null; });
  var moy = taux.length ? taux.reduce(function (a, b) { return a + b; }, 0) / taux.length : null;
  /* effectif attendu : connu seulement si chaque classe affichée a sa liste */
  var points = portee().map(pointage), attendus = points.length && points.every(Boolean) ? points.reduce(function (s, p) { return s + p.lignes.length + p.hors.length; }, 0) : 0;
  var absents = [];
  points.forEach(function (p) { if (p) p.manquants.forEach(function (x) { absents.push({ cl: p.classe, el: x.el }); }); });
  if (E.cherche) { var motif = DM.norm(E.cherche); absents = absents.filter(function (a) { return DM.norm(a.el.n + ' ' + a.el.p).indexOf(motif) >= 0; }); }
  var h = '<div class="chiffres">' +
    '<div class="chiffre"><b>' + tous.length + (attendus ? ' / ' + attendus : '') + '</b><span>copie' + (tous.length > 1 ? 's reçues' : ' reçue') + (E.classe ? ' en ' + esc(E.classe) : '') + '</span></div>' +
    '<div class="chiffre"><b>' + fini + ' / ' + tous.length + '</b><span>correction' + (fini > 1 ? 's terminées' : ' terminée') + '</span></div>' +
    '<div class="chiffre"><b>' + pct(moy) + '</b><span>réussite moyenne (questions déjà évaluées)</span></div>' +
    '<div class="chiffre"><b>' + retard + '</b><span>rendue' + (retard > 1 ? 's' : '') + ' en retard</span></div>' +
    '<div class="chiffre"><b>' + forts + '</b><span>avec un indice fort d\'aide extérieure</span></div>' +
    '<div class="chiffre" data-vue="bilan" style="cursor:pointer" title="Voir le détail dans le bilan"><b>' + pairesVisibles(tous).length + '</b><span>paire' + (pairesVisibles(tous).length > 1 ? 's' : '') + ' de copies qui se ressemblent</span></div></div>';
  if (E.copies.length && (!E.sauvegarde || Date.now() - E.sauvegarde > 7 * 864e5))
    h += '<div class="carte petit" style="margin-bottom:.8rem;border-color:var(--gold)">💾 Les copies et vos corrections sont enregistrées dans ce navigateur, sur cet appareil. ' + (E.sauvegarde ? 'Dernière sauvegarde téléchargée le ' + dateCourte(new Date(E.sauvegarde).toISOString()) + '.' : 'Aucune sauvegarde n\'a encore été téléchargée.') + ' <button class="btn" data-a="sauvegarde">Télécharger une sauvegarde</button></div>';
  h += carteLigne() + carteRendus();
  h += '<div class="outils"><input type="search" id="cherche" placeholder="Chercher un élève…" value="' + esc(E.cherche) + '" aria-label="Chercher un élève">' +
    '<span class="sep"></span><button class="btn fort" data-a="remise" title="Donner à chaque élève le lien de sa copie corrigée">📤 Rendre les copies</button><button class="btn" data-a="pronote" title="Copier les niveaux de compétences pour les coller dans Pronote">📋 Copier vers Pronote</button><button class="btn" data-a="fiches">🖨 Imprimer les fiches de retour</button><button class="btn" data-a="csv">⬇ Tableau (CSV)</button></div>';
  var th = function (k, t) { return '<th data-tri="' + k + '"' + (E.tri === k ? ' class="tri"' : '') + '>' + t + '</th>'; };
  h += '<div class="liste-zone"><table class="liste"><thead><tr>' + th('nom', 'Élève') + th('date', 'Reçue') + th('taux', 'Réussite') + '<th>Détail des ' + DM.QUESTIONS.length + ' réponses</th>' + th('temps', 'Temps') + th('indices', 'Indices') + '<th>Compétences</th>' + th('statut', 'Correction') + '</tr></thead><tbody>';
  L.forEach(function (c) {
    var a = analyse(c), nv = versions(c).length, marques = indices(c).filter(function (i) { return i.n >= 2; }), niv = indMax(c);
    var ind = marques.length ? '<span class="indice i' + niv + '" title="' + esc(marques.map(function (i) { return i.t; }).join('\n')) + '"><i></i>' + marques.length + (marques.some(function (i) { return i.paire; }) ? ' <span class="jumeaux" aria-label="ressemble à une autre copie">⇄</span>' : '') + '</span>' : '<span class="muet">—</span>';
    h += '<tr data-h="' + c._h + '"><td class="nom">' + esc(nomAff(c)) + ' <small>' + esc(c.c) + '</small>' + (c.demo ? ' <span class="pastille demo">exemple</span>' : '') + '</td>' +
      '<td class="petit">' + dateCourte(c.t) + (a.retard ? ' <span class="pastille retard">retard</span>' : '') + (nv > 1 ? ' <span class="pastille renvoi">' + nv + ' envois</span>' : '') + '</td>' +
      '<td><b>' + pct(a.taux) + '</b></td><td>' + barreNotes(a.nb) + '</td>' +
      '<td class="petit">' + (c.tr.a !== undefined ? DM.duree(c.tr.a) : '—') + '</td><td>' + ind + '</td>' +
      '<td><div class="points">' + DM.COMPETENCES.map(function (k) { var n = c.cor.comp[k.k]; return '<span class="pt' + (n ? ' n' + n : '') + '" title="' + k.nom + (n ? ' : ' + n + '/4' : ' : pas encore évaluée') + '"></span>'; }).join('') + '</div></td>' +
      '<td><span class="pastille s-' + c.cor.statut + '">' + STATUTS[c.cor.statut] + '</span>' + (c.cor.rendu ? ' <span class="pastille rendue" title="Lien de la copie corrigée remis le ' + dateCourte(new Date(c.cor.rendu).toISOString()) + '">remise</span>' : '') + (a.nb.lire && c.cor.statut !== 't' ? ' <span class="petit muet">' + a.nb.lire + ' à lire</span>' : '') + '</td></tr>';
  });
  absents.forEach(function (a) {
    h += '<tr class="absent"><td class="nom">' + esc(nomListe(a.el)) + ' <small>' + esc(a.cl) + '</small></td><td colspan="7"><span class="pastille s-nr">Non rendu</span></td></tr>';
  });
  h += '</tbody></table></div>';
  if (!L.length && !absents.length) h += '<p class="muet" style="padding:1rem">Aucun élève ne correspond à cette recherche.</p>';
  h += '<div class="legende"><span><i class="r-ok"></i>réussi</span><span><i class="r-part"></i>partiel</span><span><i class="r-ko"></i>faux</span><span><i class="r-lire"></i>à lire par vous</span><span><i class="r-nf"></i>non fait</span>' +
    '<span>· Compétences : <i style="background:var(--lvl-red);border-radius:50%"></i>1 <i style="background:var(--lvl-yellow);border-radius:50%"></i>2 <i style="background:var(--lvl-green);border-radius:50%"></i>3 <i style="background:var(--lvl-blue);border-radius:50%"></i>4</span></div>';
  return h;
}
function accueilVide() {
  return '<div class="vide carte"><h2>Aucune copie pour l\'instant</h2>' +
    '<p>Les copies faites avec le code personnel arrivent ici toutes seules.</p><p>Pour un élève sans code, vous recevez un mail avec un lien : cliquez dessus, et la copie s\'ajoute ici.</p>' +
    '<p>Vous pouvez aussi coller plusieurs liens d\'un coup, ou déposer des fichiers, dans l\'onglet « Import · sauvegarde ».</p>' +
    '<div class="btns"><button class="btn fort" data-a="demo">Essayer avec 5 copies d\'exemple</button><button class="btn" data-vue="donnees">Importer des copies</button></div></div>';
}

/* ══════════ 5. BLOC D'UNE QUESTION (copie et vue par question) ══════════ */
function piedQuestion(c, q, a) {
  var h = '<div class="qb-pied"><div class="notes" role="group" aria-label="Évaluation">';
  NOTES.forEach(function (n) {
    h += '<button type="button" class="note n-' + n[0] + (a.man === n[0] ? ' on' : '') + (!a.man && a.auto === n[0] ? ' auto' : '') + '" data-n="' + n[0] + '" title="' + n[2] + '" aria-pressed="' + (a.eff === n[0]) + '">' + n[1] + '</button>';
  });
  h += '</div><span class="note-info' + (a.eff ? '' : ' lire') + '">' + (a.man ? 'votre évaluation' : a.auto ? 'vérification automatique' : 'à lire') + '</span>' +
    '<input class="com" type="text" maxlength="300" placeholder="Commentaire pour l\'élève…" value="' + esc(c.cor.com[q.id] || '') + '" aria-label="Commentaire"></div>' +
    '<div class="banque">' + E.banque.map(function (b) { return '<button type="button" data-b="' + esc(b) + '">' + esc(b) + '</button>'; }).join('') + '</div>';
  return h;
}
function blocQuestion(c, q, mode) {
  var a = analyse(c).q[q.id], visuel = q.type === 'planche';
  var h = '<div class="qb m-' + (a.eff || 'lire') + '" data-q="' + q.id + '" data-h="' + c._h + '" tabindex="-1">';
  if (mode === 'question') h += '<div class="pq-nom"><span>' + esc(nomAff(c)) + ' <small class="muet">' + esc(c.c) + '</small></span><button type="button" data-a="ouvrir">ouvrir la copie</button></div>';
  else h += '<div class="qb-tete"><div class="qb-lab"><span class="qb-num">' + q.num + (q.type === 'calcul' && q.donne ? '' : ' ·') + '</span>' + DM.libelle(q) + '</div>' +
    '<div class="qb-comp">' + q.comp.map(nomComp).join(' · ') + '</div></div>';
  h += '<div class="qb-corps"><div class="bloc"><div class="bloc-t">Réponse de l\'élève' + (visuel && E.corrige ? ' — en pointillés verts : l\'attendu' : '') + '</div>' +
    DM.rendu(q, c.r[q.id], a.v, { attendu: E.corrige, traits: true }) + '</div>';
  if (E.corrige && !visuel && mode !== 'question') h += '<div class="bloc att"><div class="bloc-t">Attendu</div>' + DM.attendu(q) + '</div>';
  return h + '</div>' + piedQuestion(c, q, a) + '</div>';
}
function nomComp(k) { for (var i = 0; i < DM.COMPETENCES.length; i++) if (DM.COMPETENCES[i].k === k) return DM.COMPETENCES[i].nom; return k; }
function rafraichirBloc(c, qid) {
  $$('.qb').forEach(function (b) {
    if (b.dataset.q !== qid || b.dataset.h !== c._h) return;
    var avaitFocus = b.classList.contains('focus'), t = document.createElement('div');
    t.innerHTML = blocQuestion(c, DM.Q_PAR_ID[qid], E.vue === 'question' ? 'question' : 'copie');
    var n = t.firstChild; if (avaitFocus) n.classList.add('focus');
    b.parentNode.replaceChild(n, b);
  });
}
function noter(c, qid, note) {
  if (note && c.cor.m[qid] !== note) c.cor.m[qid] = note; else delete c.cor.m[qid];
  if (c.cor.statut === 'a') c.cor.statut = 'c';
  sauver(c); rafraichirBloc(c, qid);
  if (E.vue === 'copie') { rafraichirCote(); majNavBas(); }
}

/* ══════════ 6. VUE « COPIE » ══════════ */
function courante() {
  var L = visibles(), c = null;
  E.copies.forEach(function (x) { if (x.id === E.id) c = x; });
  if (!c && L.length) { c = L[0]; E.id = c.id; }
  return c;
}
function vueCopie() {
  var c = courante();
  if (!c) return accueilVide();
  var a = analyse(c), L = visibles(), pos = L.indexOf(c), vs = versions(c);
  var h = '<div class="copie-tete"><button class="btn" data-a="prec" title="Copie précédente (←)"' + (L.length < 2 ? ' disabled' : '') + '>←</button>' +
    '<h2>' + esc(nomAff(c)) + '</h2><span class="muet">' + esc(c.c) + ' · reçue le ' + dateCourte(c.t) + '</span>' +
    (a.retard ? '<span class="pastille retard">en retard</span>' : '') + (c.demo ? '<span class="pastille demo">exemple</span>' : '') +
    (vs.length > 1 ? '<span class="pastille renvoi">envoi ' + (vs.indexOf(c) + 1) + ' sur ' + vs.length + '</span>' : '') +
    '<span class="sep"></span><label class="petit muet"><input type="checkbox" id="voirCorrige"' + (E.corrige ? ' checked' : '') + '> afficher l\'attendu</label>' +
    '<span class="petit muet">' + (pos >= 0 ? (pos + 1) + ' / ' + L.length : '') + '</span>' +
    '<button class="btn" data-a="suiv" title="Copie suivante (→)"' + (L.length < 2 ? ' disabled' : '') + '>→</button></div>';
  h += '<div class="copie-grille"><div id="questions">';
  DM.EXERCICES.forEach(function (ex) {
    var x = a.ex[ex.n];
    h += '<div class="ex-titre">Exercice ' + ex.n + ' — ' + esc(ex.titre) + '<small>' + (c.tr.e && c.tr.e[ex.n] ? DM.duree(c.tr.e[ex.n]) + ' passées' : '') + '</small></div>';
    DM.QUESTIONS.forEach(function (q) { if (q.ex === ex.n) h += blocQuestion(c, q, 'copie'); });
  });
  h += '</div><aside class="cote" id="cote">' + coteHTML(c) + '</aside></div>';
  /* Au téléphone : une barre fixe en bas pour passer d'une copie à l'autre et sauter aux réponses à lire. */
  h += '<nav class="nav-bas" aria-label="Navigation dans la copie"><button class="btn" data-a="prec" aria-label="Copie précédente"' + (L.length < 2 ? ' disabled' : '') + '>←</button>' +
    '<button class="btn fort" data-a="aLire" id="navLire"></button><button class="btn" data-a="versBilan">Bilan ↓</button>' +
    '<button class="btn" data-a="suiv" aria-label="Copie suivante"' + (L.length < 2 ? ' disabled' : '') + '>→</button></nav>';
  return h;
}
function majNavBas() {
  var b = $('#navLire'), c = b && courante(); if (!c) return;
  var n = analyse(c).nb.lire;
  b.textContent = n ? n + ' à lire ↓' : '✓ Tout est lu';
  b.disabled = !n; b.classList.toggle('fort', !!n);
}
/* Fait défiler jusqu'à la prochaine réponse à lire sous le haut de l'écran (ou revient à la première). */
function versALire() {
  var L = $$('#questions .qb.m-lire'), haut = $('.barre').offsetHeight + 12, cible = null;
  L.forEach(function (e) { if (!cible && e.getBoundingClientRect().top > haut + 20) cible = e; });
  cible = cible || L[0]; if (!cible) return;
  window.scrollTo({ top: cible.getBoundingClientRect().top + window.scrollY - haut, behavior: 'smooth' });
}
function coteHTML(c) {
  var a = analyse(c), h = '';
  /* Bilan et statut */
  h += '<div class="carte"><h3>Bilan de la copie</h3>' + barreNotes(a.nb) +
    '<p class="petit" style="margin:.45rem 0"><b>' + pct(a.taux) + '</b> de réussite · ✓ ' + a.nb.ok + ' · ± ' + a.nb.part + ' · ✗ ' + a.nb.ko + ' · ∅ ' + a.nb.nf +
    (a.nb.lire ? ' · <b style="color:#7c3aed">' + a.nb.lire + ' à lire</b>' : '') + '</p>' +
    '<div class="ligne-b">' + Object.keys(STATUTS).map(function (s) { return '<button class="btn' + (c.cor.statut === s ? ' fort' : '') + '" data-statut="' + s + '">' + STATUTS[s] + '</button>'; }).join('') + '</div>' +
    '<div class="ligne-b"><button class="btn vert" data-a="terminer" style="flex:1">✓ Terminer et passer à la suivante</button></div><div id="zoneRendre">' + zoneRendre(c) + '</div></div>';
  /* Compétences */
  var avant = anterieurs(c);
  h += '<div class="carte"><h3>Compétences</h3>';
  DM.COMPETENCES.forEach(function (k) {
    var x = a.comp[k.k], choisi = c.cor.comp[k.k];
    var rappel = avant.map(function (v) { var n = v.c.cor.comp[k.k]; return n ? '<span class="avant" title="' + esc(v.dv.nom) + ' : ' + DM.NIVEAUX[n - 1].nom + '">' + esc(v.dv.nom) + ' <b class="n' + n + '">' + n + '</b></span>' : ''; }).join('');
    h += '<div class="comp-l"><div><div class="comp-n">' + k.nom + '</div><div class="comp-d">' + (x.nb ? pct(x.taux) + ' sur ' + x.nb + ' question' + (x.nb > 1 ? 's' : '') : 'rien d\'évalué') + '</div>' + (rappel ? '<div class="comp-avant">' + rappel + '</div>' : '') + '</div><div class="niv">' +
      [1, 2, 3, 4].map(function (n) {
        return '<button type="button" class="n' + n + (choisi === n ? ' on' : '') + (!choisi && x.sug === n ? ' sug' : '') + (c.ae[k.k] === n ? ' eleve' : '') + '" data-comp="' + k.k + '" data-n="' + n + '" title="' + DM.NIVEAUX[n - 1].nom + (c.ae[k.k] === n ? ' — auto-évaluation de l\'élève' : '') + '">' + n + '</button>';
      }).join('') + '</div></div>';
  });
  h += '<div class="ligne-b"><button class="btn" data-a="suggestions">Valider les niveaux suggérés</button></div>' +
    '<p class="petit muet" style="margin-top:.45rem">Contour pointillé : niveau suggéré d\'après vos évaluations. Point noir : auto-évaluation de l\'élève.</p></div>';
  /* Appréciation */
  h += '<div class="carte"><h3>Appréciation</h3><textarea class="appr" id="appr" maxlength="900" placeholder="Votre appréciation…">' + esc(c.cor.appr) + '</textarea>' +
    '<div class="ligne-b"><button class="btn" data-a="generer">✨ Proposer un texte</button><button class="btn" data-a="copierAppr">Copier</button></div></div>';
  /* Indices */
  h += '<div class="carte"><h3>Déroulement du travail</h3>';
  var ind = indices(c), niv = indMax(c);
  if (!ind.length) h += '<p class="petit muet">Pas d\'information de déroulement dans cette copie.</p>';
  ind.forEach(function (i) {
    h += '<div class="ind n' + i.n + '">' + (i.n === 3 ? '🔴 ' : i.n === 2 ? '🟠 ' : '') + esc(i.t) +
      (i.paire ? '<br><button class="btn" data-compare="' + i.paire.a._h + ',' + i.paire.b._h + '" style="margin-top:.4rem">⇄ Comparer les deux copies</button>' : '') + '</div>';
  });
  if (c.tr.e && Object.keys(c.tr.e).length) {
    var max = Math.max.apply(null, DM.EXERCICES.map(function (e) { return c.tr.e[e.n] || 0; })) || 1;
    h += '<div class="temps">' + DM.EXERCICES.map(function (e) { var s = c.tr.e[e.n] || 0; return '<div title="Exercice ' + e.n + ' : ' + DM.duree(s) + '"><div class="col"><i style="height:' + Math.round(44 * s / max) + 'px"></i></div>Ex. ' + e.n + '<br>' + Math.round(s / 60) + ' min</div>'; }).join('') + '</div>';
  }
  if (niv >= 2) h += '<p class="petit muet" style="margin-top:.5rem">Ce sont des indices, pas des preuves : ils indiquent avec qui reparler du devoir.</p>';
  h += '</div>';
  if (c.ph.length) h += '<div class="carte photo"><h3>Photo jointe</h3>' + c.ph.map(function (p) { return '<img src="' + p + '" alt="Photo jointe par l\'élève">'; }).join('') + '</div>';
  /* Élève, versions, actions */
  var vs = versions(c);
  h += '<div class="carte"><h3>Élève et copie</h3><div class="ident-edit"><input id="edNom" value="' + esc(c.n) + '" aria-label="Nom"><input id="edPrenom" value="' + esc(c.p) + '" aria-label="Prénom"><input id="edClasse" value="' + esc(c.c) + '" aria-label="Classe"></div>';
  if (vs.length > 1) h += '<p class="petit" style="margin-top:.5rem">Cet élève a envoyé ' + vs.length + ' fois son devoir : ' + vs.map(function (v, i) { return v === c ? '<b>envoi ' + (i + 1) + '</b>' : '<button class="btn" data-version="' + v._h + '">voir l\'envoi ' + (i + 1) + '</button>'; }).join(' ') + '</p>';
  h += '<div class="ligne-b"><button class="btn" data-a="fiche">🖨 Fiche de retour</button><button class="btn" data-a="retour" title="Lien à transmettre à l\'élève : il ouvre sa copie corrigée complète">🔗 Copier le lien de la copie corrigée</button><button class="btn" data-a="voirEleve" title="Voir la copie corrigée comme l\'élève la verra">👁 Voir comme l\'élève</button><button class="btn danger" data-a="supprimer">Supprimer</button></div></div>';
  return h;
}
/* Rendre cette copie sans passer par la liste : seulement si l'élève a un code. */
function zoneRendre(c) {
  if (!codeDe(c)) return '';
  if (REMISE && REMISE.encours) return '<p class="petit rendue">Envoi…</p>';
  if (c.cor.ligne && aJour(c)) return '<p class="petit rendue">✓ <b>Rendue.</b> L\'élève voit cette correction avec son code.</p>';
  return '<div class="ligne-b"><button class="btn fort" data-a="rendreUne" style="flex:1">📤 ' + (c.cor.ligne ? 'Rendre la correction modifiée' : 'Terminer et rendre à l\'élève') + '</button></div>';
}
function majRendre() { var z = $('#zoneRendre'), c = z && courante(); if (!c) return; var h = zoneRendre(c); if (z._h !== h) { z._h = h; z.innerHTML = h; } }
function rafraichirCote() {
  var c = courante(), z = $('#cote'); if (!c || !z) return;
  var appr = $('#appr'), actifAppr = document.activeElement === appr, pos = appr ? appr.selectionStart : 0, haut = z.scrollTop;
  z.innerHTML = coteHTML(c); z.scrollTop = haut;
  if (actifAppr) { var n = $('#appr'); n.focus(); n.setSelectionRange(pos, pos); }
}
function focusQuestion(i, defile) {
  var blocs = $$('#vue .qb'); if (!blocs.length) return;
  E.qFocus = Math.max(0, Math.min(blocs.length - 1, i));
  blocs.forEach(function (b, k) { b.classList.toggle('focus', k === E.qFocus); });
  if (defile) blocs[E.qFocus].scrollIntoView({ block: 'center', behavior: 'smooth' });
}
function allerCopie(delta) {
  var L = visibles(), c = courante(), i = L.indexOf(c);
  if (!L.length) return;
  E.id = L[(i + delta + L.length) % L.length].id; E.qFocus = 0;
  rendre(); window.scrollTo(0, 0);
}
function themeEx(e) { return e.theme || ('l\'exercice ' + e.n); }
function proposerAppreciation(c) {
  var a = analyse(c), t = a.taux, p = [], forts = [], faibles = [];
  var debut = t == null ? 'Devoir à compléter.' : t >= 0.85 ? 'Très bon devoir, sérieux et abouti.' : t >= 0.68 ? 'Bon devoir dans l\'ensemble.' : t >= 0.5 ? 'Devoir correct, mais inégal.' : t >= 0.3 ? 'Devoir fragile : plusieurs notions sont à reprendre.' : 'Devoir très insuffisant pour l\'instant.';
  p.push((c.p ? c.p + ', ' + debut.charAt(0).toLowerCase() + debut.slice(1) : debut));
  DM.EXERCICES.forEach(function (e) { var x = a.ex[e.n]; if (x.taux == null) return; if (x.taux >= 0.8) forts.push(themeEx(e)); else if (x.taux < 0.5) faibles.push(themeEx(e)); });
  var liste = function (L) { return L.length > 1 ? L.slice(0, -1).join(', ') + ' et ' + L[L.length - 1] : L[0]; };
  if (forts.length) p.push('Points forts : ' + liste(forts) + '.');
  if (faibles.length) p.push('À retravailler : ' + liste(faibles) + '.');
  if (a.nb.nf >= 4) p.push(a.nb.nf + ' questions n\'ont pas été traitées : il faut aller au bout du devoir.');
  var redac = a.comp.communiquer;
  if (redac.nb >= 3 && redac.taux >= 0.8) p.push('Les explications sont claires et bien rédigées.');
  else if (redac.nb >= 3 && redac.taux < 0.5) p.push('Les justifications doivent être plus précises.');
  if (a.retard) p.push('Devoir rendu après la date limite.');
  if (t != null && t >= 0.5 && faibles.length) p.push('Reprends les exercices signalés avec le corrigé.');
  return p.join(' ');
}

/* ══════════ 7. VUE « PAR QUESTION » ══════════ */
function vueQuestion() {
  if (!E.copies.length) return accueilVide();
  var q = DM.Q_PAR_ID[E.qid] || DM.QUESTIONS[0], L = visibles();
  var reste = function (qq) { return L.filter(function (c) { return !analyse(c).q[qq.id].eff; }).length; };
  var h = '<div class="pq-tete"><button class="btn" data-a="qprec" title="Question précédente">←</button><select id="choixQ" aria-label="Question">';
  DM.EXERCICES.forEach(function (ex) {
    h += '<optgroup label="Exercice ' + ex.n + ' — ' + esc(ex.titre) + '">';
    DM.QUESTIONS.forEach(function (qq) {
      if (qq.ex !== ex.n) return;
      var r = reste(qq);
      h += '<option value="' + qq.id + '"' + (qq.id === q.id ? ' selected' : '') + '>' + qq.num + ' · ' + esc((qq.type === 'calcul' && qq.donne ? 'Calcul ' + qq.nom : qq.lab || '').replace(/[⟦⟧]/g, '')) + (r ? ' — ' + r + ' à lire' : '') + '</option>';
    });
    h += '</optgroup>';
  });
  h += '</select><button class="btn" data-a="qsuiv" title="Question suivante">→</button>' +
    '<button class="btn fort" data-a="qlire">Prochaine question à lire</button>' +
    '<label class="petit muet"><input type="checkbox" id="seulALire"' + (E.aLire ? ' checked' : '') + '> seulement les réponses à lire</label></div>';
  h += '<div class="carte" style="margin-bottom:.9rem"><h3>Exercice ' + q.ex + ', question ' + q.num + ' — ' + q.comp.map(nomComp).join(' · ') + '</h3><div style="font-weight:700;margin-bottom:.5rem;overflow-x:auto">' + DM.libelle(q) + '</div>' +
    '<div class="bloc att"><div class="bloc-t">Attendu</div>' + DM.attendu(q) + (q.expl ? '<div class="expl">' + DM.explication(q) + '</div>' : '') + '</div></div>';
  var cartes = L.filter(function (c) { return !E.aLire || !analyse(c).q[q.id].eff || c._gardeVisible === q.id; });
  h += '<div class="pq-grille">' + cartes.map(function (c) { return blocQuestion(c, q, 'question'); }).join('') + '</div>';
  if (!cartes.length) h += '<p class="muet" style="padding:1rem">' + (E.aLire ? 'Toutes les réponses à cette question sont évaluées. 🎉' : 'Aucune copie.') + '</p>';
  return h;
}
function allerQuestion(delta) {
  var i = DM.QUESTIONS.indexOf(DM.Q_PAR_ID[E.qid]);
  E.qid = DM.QUESTIONS[(i + delta + DM.QUESTIONS.length) % DM.QUESTIONS.length].id; E.qFocus = 0;
  E.copies.forEach(function (c) { delete c._gardeVisible; });
  rendre(); window.scrollTo(0, 0);
}

/* ══════════ 8. VUE « BILAN » ══════════ */
function vueBilan() {
  if (!E.copies.length) return accueilVide();
  var L = visibles(), n = L.length || 1;
  var h = '<div class="outils"><h2>Bilan ' + (E.classe ? 'de la ' + esc(E.classe) : 'de toutes les classes') + ' — ' + L.length + ' copie' + (L.length > 1 ? 's' : '') + '</h2></div><div class="bilan-2"><div class="carte"><h3>Réussite par question</h3>';
  var pires = [];
  DM.EXERCICES.forEach(function (ex) {
    var totEx = { pts: 0, nb: 0 }, lignes = '';
    DM.QUESTIONS.forEach(function (q) {
      if (q.ex !== ex.n) return;
      var nb = { ok: 0, part: 0, ko: 0, nf: 0, lire: 0 }, pts = 0, ev = 0;
      L.forEach(function (c) { var e = analyse(c).q[q.id].eff; if (e) { nb[e]++; pts += POINTS[e]; ev++; } else nb.lire++; });
      totEx.pts += pts; totEx.nb += ev;
      var nom = (q.type === 'calcul' && q.donne ? 'Calcul ' + q.nom : q.lab || '').replace(/[⟦⟧]/g, '');
      if (ev && nb.lire <= 0.2 * L.length) pires.push({ q: q, nom: nom, t: pts / ev });
      lignes += '<div class="bl" data-vers="' + q.id + '" style="cursor:pointer" title="Voir toutes les réponses à cette question"><span class="bl-lab">' + q.num + ' · ' + esc(nom) + '</span>' + barreNotes(nb) + '<b' + (nb.lire ? ' class="incomplet" title="' + nb.lire + ' réponse' + (nb.lire > 1 ? 's' : '') + ' pas encore lue' + (nb.lire > 1 ? 's' : '') + '"' : '') + '>' + (ev ? Math.round(100 * pts / ev) + ' %' : '—') + '</b></div>';
    });
    h += '<div class="bl titre"><span>Exercice ' + ex.n + ' — ' + esc(ex.titre) + '</span><span></span><b>' + (totEx.nb ? Math.round(100 * totEx.pts / totEx.nb) + ' %' : '—') + '</b></div>' + lignes;
  });
  h += '</div><div><div class="carte"><h3>Compétences — niveaux validés (ou suggérés s\'ils ne sont pas encore validés)</h3>';
  DM.COMPETENCES.forEach(function (k) {
    var rep = [0, 0, 0, 0, 0];
    L.forEach(function (c) { rep[c.cor.comp[k.k] || analyse(c).comp[k.k].sug || 0]++; });
    var max = Math.max(rep[1], rep[2], rep[3], rep[4]) || 1, coul = ['', 'var(--lvl-red)', 'var(--lvl-yellow)', 'var(--lvl-green)', 'var(--lvl-blue)'];
    h += '<div class="comp-l" style="grid-template-columns:1fr 190px;padding:1.5rem 0 .4rem"><div class="comp-n">' + k.nom + '</div><div class="repart">' +
      [1, 2, 3, 4].map(function (i) { return '<div style="height:' + Math.max(5, Math.round(100 * rep[i] / max)) + '%;background:' + coul[i] + (rep[i] ? '' : ';opacity:.25') + '"><span>' + rep[i] + '</span></div>'; }).join('') + '</div></div>';
  });
  h += '</div><div class="carte"><h3>À reprendre en classe — les questions les moins réussies</h3>';
  pires.sort(function (a, b) { return a.t - b.t; }).slice(0, 6).forEach(function (p) {
    h += '<div class="bl" data-vers="' + p.q.id + '" style="cursor:pointer;grid-template-columns:1fr 3.2rem"><span>Ex. ' + p.q.ex + ', question ' + p.q.num + ' — ' + esc(p.nom) + '</span><b>' + Math.round(100 * p.t) + ' %</b></div>';
  });
  if (!pires.length) h += '<p class="petit muet">Le classement apparaîtra quand les réponses auront été évaluées.</p>';
  else h += '<p class="petit muet" style="margin-top:.5rem">Les questions dont des réponses restent à lire ne sont pas classées. Un clic sur une ligne ouvre toutes les réponses à la question.</p>';
  var PV = pairesVisibles(L);
  h += '</div><div class="carte"><h3>Copies qui se ressemblent</h3>';
  if (!PV.length) h += '<p class="petit muet">Aucune ressemblance marquée entre les copies' + (L.length < 2 ? ' (il en faut au moins deux)' : '') + '.</p>';
  PV.forEach(function (p) {
    h += '<div class="paire"><div><b>' + esc(nomAff(p.a)) + '</b> <span class="muet">' + esc(p.a.c) + '</span> ⇄ <b>' + esc(nomAff(p.b)) + '</b> <span class="muet">' + esc(p.b.c) + '</span><div class="petit muet">' + resumePaire(p) + '</div></div>' +
      '<button class="btn" data-compare="' + p.a._h + ',' + p.b._h + '">Comparer</button></div>';
  });
  if (PV.length) h += '<p class="petit muet" style="margin-top:.5rem">Sont comparées : les rédactions d\'au moins 8 mots et les réponses fausses identiques quand l\'erreur est rare. Deux élèves peuvent aussi avoir travaillé ensemble ou utilisé la même source : c\'est un indice, pas une preuve.</p>';
  var temps = L.map(function (c) { return c.tr.a; }).filter(function (t) { return t !== undefined; }).sort(function (a, b) { return a - b; });
  h += '</div><div class="carte"><h3>En bref</h3><p class="petit">' +
    (temps.length ? 'Temps de travail médian : <b>' + DM.duree(temps[Math.floor(temps.length / 2)]) + '</b> (de ' + DM.duree(temps[0]) + ' à ' + DM.duree(temps[temps.length - 1]) + ').<br>' : '') +
    'Rendus en retard : <b>' + L.filter(function (c) { return analyse(c).retard; }).length + '</b>. Corrections terminées : <b>' + L.filter(function (c) { return c.cor.statut === 't'; }).length + ' / ' + L.length + '</b>.</p></div></div></div>';
  return h;
}

/* ══════════ 8 ter. VUE « SUIVI » — D'UN DEVOIR À L'AUTRE ══════════
   Les copies de tous les devoirs sont gardées sur cet appareil : on retrouve donc,
   pour chaque élève, les niveaux attribués aux six compétences à chaque devoir. */
function cleSuivi(c) {
  var L = LISTES[c.c], k = cleNom(c.n, c.p);
  if (L && !L.some(function (el) { return cleNom(el.n, el.p) === k; })) {
    var a = jetons(c.n, c.p), cand = L.filter(function (el) { return proche(jetons(el.n, el.p), a); });
    if (cand.length === 1) k = cleNom(cand[0].n, cand[0].p);
  }
  return c.c + '|' + k;
}
function suivi() {
  var par = {}, connus = DEVOIRS.map(function (d) { return d.id; });
  E.copies.concat(AUTRES).forEach(function (c) {
    if (connus.indexOf(c.dm) < 0) return;
    var k = cleSuivi(c), e = par[k] || (par[k] = { k: k, n: c.n, p: c.p, c: c.c, dm: {} });
    var d = e.dm[c.dm]; if (!d || Date.parse(c.t) > Date.parse(d.t)) e.dm[c.dm] = c;
  });
  Object.keys(LISTES).forEach(function (cl) {
    LISTES[cl].forEach(function (el) { var k = cl + '|' + cleNom(el.n, el.p); if (!par[k]) par[k] = { k: k, n: el.n, p: el.p, c: cl, dm: {} }; else { par[k].n = el.n; par[k].p = el.p; } });
  });
  return Object.keys(par).map(function (k) { return par[k]; }).filter(function (e) { return classeConcernee(e.c); });
}
function tauxDe(c) { return c.dm === DM.ID ? analyse(c).taux : (typeof c.cor.taux === 'number' ? c.cor.taux : null); }
function niveauMoyen(c) {
  var L = DM.COMPETENCES_TOUTES.map(function (k) { return c.cor.comp[k.k]; }).filter(Boolean);
  return L.length ? L.reduce(function (a, b) { return a + b; }, 0) / L.length : null;
}
/* Les copies du même élève aux autres devoirs, dans l'ordre de la liste des devoirs. */
function anterieurs(c) {
  var k = cleSuivi(c), par = {};
  AUTRES.forEach(function (x) { if (devoirDe(x.dm) && cleSuivi(x) === k && (!par[x.dm] || Date.parse(x.t) > Date.parse(par[x.dm].t))) par[x.dm] = x; });
  return DEVOIRS.filter(function (d) { return par[d.id]; }).map(function (d) { return { dv: d, c: par[d.id] }; });
}
function pointsComp(c) {
  return '<span class="points">' + DM.COMPETENCES_TOUTES.map(function (k) { var n = c.cor.comp[k.k]; return '<span class="pt' + (n ? ' n' + n : '') + '" title="' + k.nom + (n ? ' : ' + n + '/4' : ' : pas encore évaluée') + '"></span>'; }).join('') + '</span>';
}
function vueSuivi() {
  var eleves = suivi().filter(function (e) { return !E.classe || e.c === E.classe; });
  if (!eleves.length) return accueilVide();
  eleves.sort(function (a, b) { return (a.c + ' ' + nomListe(a)).localeCompare(b.c + ' ' + nomListe(b), 'fr'); });
  var cols = DEVOIRS.filter(function (d) { return d.id === DM.ID || eleves.some(function (e) { return e.dm[d.id]; }); });
  var h = '<div class="carte"><h3>Suivi des compétences, d\'un devoir à l\'autre' + (E.classe ? ' — ' + esc(E.classe) : '') + '</h3>' +
    '<p class="petit muet">Pour chaque élève : les niveaux que vous avez attribués aux six compétences à chaque devoir. Touchez un élève pour voir le détail et vos appréciations.</p>' +
    (cols.length < 2 ? '<p class="petit" style="margin-top:.5rem">Pour l\'instant, un seul devoir a des copies ici. Le suivi se construira tout seul au fil de l\'année : les prochains devoirs s\'ajouteront en colonnes.</p>' : '') + '</div>';
  /* La classe, compétence par compétence */
  h += '<div class="carte"><h3>La classe, compétence par compétence</h3><div class="liste-zone plat"><table class="tab-suivi synth"><thead><tr><th>Compétence</th>' +
    cols.map(function (d) { return '<th>' + esc(d.nom) + '</th>'; }).join('') + '</tr></thead><tbody>';
  DM.COMPETENCES_TOUTES.forEach(function (k) {
    h += '<tr><td class="nom">' + k.nom + '</td>' + cols.map(function (d) {
      var L = eleves.map(function (e) { return e.dm[d.id] && e.dm[d.id].cor.comp[k.k]; }).filter(Boolean);
      if (!L.length) return '<td class="muet">—</td>';
      var m = L.reduce(function (a, b) { return a + b; }, 0) / L.length;
      return '<td><span class="jauge"><i class="n' + Math.max(1, Math.min(4, Math.round(m))) + '" style="width:' + Math.round(m * 25) + '%"></i></span> <b>' + m.toFixed(1).replace('.', ',') + '</b><small> / 4 · ' + L.length + ' élève' + (L.length > 1 ? 's' : '') + '</small></td>';
    }).join('') + '</tr>';
  });
  h += '<tr class="total"><td class="nom">Devoirs rendus</td>' + cols.map(function (d) { var n = eleves.filter(function (e) { return e.dm[d.id]; }).length; return '<td><b>' + n + '</b><small> sur ' + eleves.length + '</small></td>'; }).join('') + '</tr>';
  h += '</tbody></table></div></div>';
  /* Élève par élève */
  h += '<div class="liste-zone"><table class="tab-suivi eleves"><thead><tr><th>Élève</th>' + cols.map(function (d) { return '<th>' + esc(d.nom) + '</th>'; }).join('') + (cols.length > 1 ? '<th>Évolution</th>' : '') + '</tr></thead><tbody>';
  eleves.forEach(function (e) {
    var ouvert = E.suivi === e.k, moy = [];
    h += '<tr class="sv-l' + (ouvert ? ' ouvert' : '') + '" data-suivi="' + esc(e.k) + '"><td class="nom">' + esc(nomListe(e)) + ' <small>' + esc(e.c) + '</small></td>';
    cols.forEach(function (d) {
      var c = e.dm[d.id];
      if (!c) { h += '<td data-dm="' + esc(d.nom) + '"><span class="pastille s-nr">non rendu</span></td>'; return; }
      var t = tauxDe(c), m = niveauMoyen(c); if (m != null) moy.push(m);
      h += '<td data-dm="' + esc(d.nom) + '">' + pointsComp(c) + (t != null ? ' <small>' + pct(t) + '</small>' : '') + (m == null ? ' <span class="pastille s-' + c.cor.statut + '">' + (c.cor.statut === 't' ? 'sans niveaux' : 'à évaluer') + '</span>' : '') + '</td>';
    });
    if (cols.length > 1) {
      var ev = '<span class="muet">—</span>';
      if (moy.length >= 2) { var dd = moy[moy.length - 1] - moy[moy.length - 2]; ev = dd >= 0.5 ? '<span class="ev haut">↗ en progrès</span>' : dd <= -0.5 ? '<span class="ev bas">↘ en baisse</span>' : '<span class="ev">→ stable</span>'; }
      h += '<td data-dm="Évolution">' + ev + '</td>';
    }
    h += '</tr>';
    if (ouvert) {
      h += '<tr class="sv-d"><td colspan="' + (cols.length + (cols.length > 1 ? 2 : 1)) + '"><div class="sv-detail">';
      h += '<div class="sv-comp">' + DM.COMPETENCES_TOUTES.map(function (k) {
        return '<div class="sv-c"><span class="sv-cn">' + k.nom + '</span>' + cols.map(function (d) {
          var c = e.dm[d.id], n = c && c.cor.comp[k.k];
          return '<span class="sv-n' + (n ? ' n' + n : '') + '" title="' + esc(d.nom) + (n ? ' : ' + DM.NIVEAUX[n - 1].nom : c ? ' : pas évaluée' : ' : non rendu') + '">' + (n || (c ? '·' : '∅')) + '</span>';
        }).join('<span class="sv-f">→</span>') + '</div>';
      }).join('') + '</div>';
      cols.forEach(function (d) {
        var c = e.dm[d.id];
        h += '<div class="sv-dm"><b>' + esc(d.nom) + '</b> ' + (c ? '<span class="muet petit">rendu le ' + dateCourte(c.t) + (tauxDe(c) != null ? ' · ' + pct(tauxDe(c)) + ' de réussite' : '') + '</span>' : '<span class="pastille s-nr">non rendu</span>') +
          (c && String(c.cor.appr || '').trim() ? '<p class="sv-appr">' + esc(c.cor.appr) + '</p>' : '') +
          (c ? '<div class="ligne-b">' + (c.dm === DM.ID ? '<button class="btn" data-ouvrir="' + c._h + '">Ouvrir la copie</button>' : '<button class="btn" data-autre-dm="' + esc(c.dm) + '" data-copie="' + esc(c.id) + '">Ouvrir la copie (' + esc(d.nom) + ')</button>') + '</div>' : '') + '</div>';
      });
      h += '</div></td></tr>';
    }
  });
  h += '</tbody></table></div>';
  h += '<div class="legende"><span>Six points = ' + DM.COMPETENCES_TOUTES.map(function (k) { return k.nom; }).join(', ') + ' :</span><span><i style="background:var(--lvl-red);border-radius:50%"></i>1 <i style="background:var(--lvl-yellow);border-radius:50%"></i>2 <i style="background:var(--lvl-green);border-radius:50%"></i>3 <i style="background:var(--lvl-blue);border-radius:50%"></i>4 <i style="background:#e5e7eb;border-radius:50%"></i>pas évaluée</span></div>';
  return h;
}

/* ══════════ 8 bis. COMPARAISON DE DEUX COPIES ══════════ */
function ouvrirComparaison(a, b) {
  var p = (ressemblances().par[a.id] || []).filter(function (x) { return x.a === b || x.b === b; })[0];
  if (!p) return;
  var ids = p.textes.concat(p.erreurs), Q = DM.QUESTIONS.filter(function (q) { return ids.indexOf(q.id) >= 0; });
  var h = '<div class="cmp-boite" role="dialog" aria-modal="true" aria-label="Comparaison de deux copies"><div class="cmp-tete"><h2>Comparaison</h2><span class="muet">' + resumePaire(p) + '</span><span class="sep"></span><button class="btn" data-a="fermerCompare">Fermer ✕</button></div>' +
    '<div class="cmp-noms"><div><b>' + esc(nomAff(a)) + '</b> <span class="muet">' + esc(a.c) + ' · ' + dateCourte(a.t) + '</span> <button class="btn" data-ouvrir="' + a._h + '">ouvrir</button></div>' +
    '<div><b>' + esc(nomAff(b)) + '</b> <span class="muet">' + esc(b.c) + ' · ' + dateCourte(b.t) + '</span> <button class="btn" data-ouvrir="' + b._h + '">ouvrir</button></div></div><div class="cmp-corps">';
  Q.forEach(function (q) {
    var texte = p.textes.indexOf(q.id) >= 0;
    h += '<div class="cmp-q"><div class="cmp-lab"><span class="qb-num">Ex. ' + q.ex + ' — ' + q.num + (q.type === 'calcul' && q.donne ? '' : ' ·') + '</span>' + DM.libelle(q) +
      '<span class="pastille ' + (texte ? 'renvoi' : 'retard') + '">' + (texte ? 'rédaction presque identique' : 'même erreur') + '</span></div><div class="cmp-2">' +
      [a, b].map(function (c) { return '<div class="bloc"><div class="cmp-qui">' + esc(nomAff(c)) + '</div>' + DM.rendu(q, c.r[q.id], analyse(c).q[q.id].v, { attendu: false, traits: true }) + '</div>'; }).join('') + '</div></div>';
  });
  h += '</div><p class="petit muet" style="padding:.8rem 1.2rem">Seules les réponses qui concordent sont affichées. Deux élèves peuvent avoir travaillé ensemble ou utilisé la même source : c\'est un indice, pas une preuve.</p></div>';
  fermerComparaison();
  var z = document.createElement('div'); z.id = 'compare'; z.innerHTML = h; document.body.appendChild(z);
  document.body.style.overflow = 'hidden';
  $('.btn', z).focus();
}
function fermerComparaison() { var z = $('#compare'); if (z) { z.remove(); document.body.style.overflow = ''; } }

/* ══════════ 9. VUE « IMPORT · SAUVEGARDE » ══════════ */
function vueDonnees() {
  var nbDemo = E.copies.filter(function (c) { return c.demo; }).length;
  return '<div class="don-2"><div class="carte"><h3>Ajouter des copies</h3>' +
    '<p class="petit muet" style="margin-bottom:.6rem">Le plus simple : cliquer sur le lien reçu dans chaque mail. Sinon, collez ci-dessous un ou plusieurs liens (ou le texte complet de plusieurs mails), ou déposez les fichiers transmis par les élèves.</p>' +
    '<textarea class="coller" id="zoneColler" placeholder="Collez ici les liens ou les données reçus par mail…"></textarea>' +
    '<div class="ligne-b"><button class="btn fort" data-a="importerTexte">Importer</button><button class="btn" data-a="choisirFichiers">Choisir des fichiers…</button></div></div>' +
    '<div class="carte"><h3>Sauvegarde</h3><p class="petit" id="infoStock">' + E.copies.length + ' copie' + (E.copies.length > 1 ? 's' : '') + ' enregistrée' + (E.copies.length > 1 ? 's' : '') + ' dans ce navigateur pour ce devoir.</p>' +
    '<p class="petit muet" style="margin:.4rem 0 .6rem"><b>Copies rendues avec le code personnel :</b> elles sont en ligne, sous le code de l\'élève et sans son nom, et sur chaque appareil où vous ouvrez cette page en étant connecté à Mon espace. Vos corrections vous suivent aussi.</p>' +
    '<p class="petit muet" style="margin:.4rem 0 .6rem"><b>Copies reçues par mail, sans code :</b> elles restent seulement sur l\'appareil où vous avez ouvert le lien. Pour les avoir ailleurs, téléchargez la sauvegarde ici et importez-la sur l\'autre appareil : pour chaque copie, la correction la plus récente est gardée.</p>' +
    '<p class="petit muet" style="margin:0 0 .6rem"><b>Téléchargez une sauvegarde</b> après chaque devoir corrigé, et avant « Nouvelle année scolaire », qui retire les anciens devoirs de la partie en ligne. Elle contient les copies de tous vos devoirs, vos évaluations, vos commentaires, vos appréciations et vos listes de classes.</p>' +
    '<div class="ligne-b"><button class="btn fort" data-a="sauvegarde">⬇ Télécharger la sauvegarde</button><button class="btn" data-a="choisirFichiers">Restaurer une sauvegarde…</button><button class="btn" data-a="csv">⬇ Tableau des résultats (CSV)</button></div></div>' +
    '<div class="carte"><h3>Listes de classes</h3><p class="petit muet" style="margin-bottom:.6rem">Avec la liste d\'une classe, la vue « Classe » montre qui n\'a pas rendu le devoir. Une liste sert pour tous les devoirs.</p>' +
    (Object.keys(LISTES).length ? '<div class="listes-l">' + Object.keys(LISTES).sort().map(function (cl) { return '<div><b>' + esc(cl) + '</b> <span class="muet">' + LISTES[cl].length + ' élève' + (LISTES[cl].length > 1 ? 's' : '') + '</span><button class="btn" data-liste="' + esc(cl) + '">Modifier</button></div>'; }).join('') + '</div>' : '') +
    '<div class="ligne-b"><button class="btn fort" data-liste="">Ajouter une classe</button><button class="btn" data-a="listeFichier">📄 Importer un fichier CSV</button></div></div>' +
    '<div class="carte"><h3>Commentaires rapides</h3><p class="petit muet" style="margin-bottom:.5rem">Un commentaire par ligne. Ils apparaissent sous la question sélectionnée : un clic les ajoute au commentaire.</p>' +
    '<textarea class="banque-edit" id="banqueEdit">' + esc(E.banque.join('\n')) + '</textarea><div class="ligne-b"><button class="btn fort" data-a="banque">Enregistrer</button><button class="btn" data-a="banqueDefaut">Revenir à la liste d\'origine</button></div></div>' +
    '<div class="carte"><h3>Retrouver cette page</h3><p class="petit" style="margin-bottom:.4rem">Son adresse directe : <b>mathenlarge.fr/prof</b></p>' +
    '<p class="petit muet">Mettez-la en favori, ou installez-la comme une application : sur ordinateur, l\'icône « Installer » à droite de la barre d\'adresse ; sur téléphone, le menu du navigateur puis « Ajouter à l\'écran d\'accueil ». Aucune page du site ne mène ici, et elle est protégée par votre mot de passe.</p>' +
    (window.MelCadre ? '<p class="petit muet">Sur un appareil partagé, cliquez sur « Se déconnecter » en haut : vos copies restent enregistrées.</p></div>' :
    '<div class="remise-b"><button class="btn" data-a="verrouiller">🔒 Verrouiller cet appareil</button></div>' +
    '<p class="petit muet" style="margin-top:.4rem">À utiliser sur un appareil partagé : le mot de passe sera redemandé à la prochaine ouverture. Vos copies restent enregistrées.</p></div>') +
    carteCorriges() +
    (DEVOIR.archive ? '<div class="carte"><h3>Copies d\'une année passée</h3><p class="petit muet" style="margin-bottom:.6rem">Ce devoir a été refait. Les copies reçues avec son ancienne version, et leurs corrections, restent dans l\'ancienne page de correction, sur ce navigateur.</p>' +
      '<div class="ligne-b"><a class="btn" href="' + esc(DEVOIR.archive.page) + '">' + esc(DEVOIR.archive.nom) + ' →</a></div></div>' : '') +
    '<div class="carte"><h3>Exemples et ménage</h3><p class="petit muet" style="margin-bottom:.6rem">Les copies d\'exemple permettent d\'essayer la page avant de recevoir de vraies copies.</p>' +
    '<div class="ligne-b"><button class="btn" data-a="demo">Ajouter 5 copies d\'exemple</button><button class="btn"' + (nbDemo ? '' : ' disabled') + ' data-a="demoOter">Retirer les copies d\'exemple</button><button class="btn danger" data-a="toutEffacer">Tout effacer…</button></div></div></div>';
}
/* Où en est chaque corrigé (dm-corriges.js) */
function carteCorriges() {
  var quand = function (id) { return new Date(CORRIGES.ouverture(id)).toLocaleString('fr-FR', { timeZone: 'Europe/Paris', day: 'numeric', month: 'long', year: 'numeric', hour: 'numeric', minute: '2-digit' }); };
  var dit = { ok: function (dv) { return dv.corrige ? '🟠 copié dans votre base, mais encore lisible sur le site' : '🔒 à l\'abri, ouvert aux élèves le ' + quand(dv.id); },
    absent: function () { return '⚠ pas encore déposé'; }, regles: function () { return '⚠ refusé par Firebase : publiez les nouvelles règles'; }, panne: function () { return '⚠ pas vérifié : le service en ligne ne répond pas'; },
    '': function () { return ESPACE.etat === 'non' ? 'connectez-vous à Mon espace pour vérifier' : 'vérification…'; } };
  return '<div class="carte" id="carteCorriges"><h3>Corrigés</h3><p class="petit muet" style="margin-bottom:.6rem">Rangés dans votre base Firebase : les élèves ne peuvent les lire qu\'une fois la date limite passée.</p><div class="corriges-l">' +
    DEVOIRS.map(function (dv) { var e = CORRIGES.etat(dv.id);
      return '<div data-corrige="' + dv.id + '"><b>' + esc(dv.nom + ' · ' + dv.niveau) + '</b> <span class="muet">' + dit[e](dv) + '</span>' + (e === 'ok' ? '<button class="btn" data-corrige-copie="' + dv.id + '">⬇ Copie</button>' : '') +
        (!dv.corrige && (e === 'ok' || e === 'absent') ? '<button class="btn" data-corrige-depot="' + dv.id + '">' + (e === 'ok' ? 'Remplacer…' : 'Déposer…') + '</button>' : '') + '</div>'; }).join('') + '</div></div>';
}
function repeindreCorriges() { var z = $('#carteCorriges'); if (z) z.outerHTML = carteCorriges(); }
function deposerCorrige(id) {
  var f = document.createElement('input'); f.type = 'file'; f.accept = '.js';
  f.onchange = function () { if (f.files[0]) f.files[0].text().then(function (j) { return CORRIGES.deposer(devoirDe(id), j); }).then(function () { repeindreCorriges(); toast(id === DM.ID ? 'Corrigé déposé. Rechargez la page pour l\'utiliser.' : 'Corrigé déposé.'); }, function (e) { toast(soucisDepot(e)); }); };
  f.click();
}
function majInfoStock() {
  var z = $('#infoStock'); if (!z || !navigator.storage || !navigator.storage.estimate) return;
  navigator.storage.estimate().then(function (e) {
    var mo = function (o) { return o >= 1048576 ? (o / 1048576).toFixed(1).replace('.', ',') + ' Mo' : Math.max(1, Math.round(o / 1024)) + ' Ko'; };
    var places = e.quota && e.usage ? Math.floor((e.quota - e.usage) / 40000) : 0;
    z.innerHTML = '<b>' + E.copies.length + ' copie' + (E.copies.length > 1 ? 's' : '') + '</b> enregistrée' + (E.copies.length > 1 ? 's' : '') + ' dans ce navigateur — ' + mo(e.usage || 0) + ' utilisés sur ' + mo(e.quota || 0) + ' disponibles' +
      (places > 1000 ? ' (de la place pour plusieurs milliers de copies)' : '') + '.' + (E.persiste === true ? ' Le navigateur s\'est engagé à ne pas effacer ces données tout seul.' : '');
  });
}

/* ══════════ 10. EXPORTS ══════════ */
function telecharger(nom, contenu, type) {
  var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([contenu], { type: type || 'application/json' })); a.download = nom;
  document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
}
function jour() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
function sauvegarde() {
  vider();
  var tout = E.copies.concat(AUTRES);
  telecharger('Corrections_DM_' + jour() + '.json', JSON.stringify({ sauvegardeProf: 2, date: new Date().toISOString(), copies: tout.map(nu), listes: LISTES, banque: E.banque }));
  E.sauvegarde = Date.now(); reglageEcrire('sauvegarde', E.sauvegarde);
  toast('Sauvegarde téléchargée (' + tout.length + ' copie' + (tout.length > 1 ? 's' : '') + (AUTRES.length ? ', tous devoirs confondus' : '') + ').');
}
function exporterCSV() {
  var L = visibles(), sep = ';', cell = function (v) { v = String(v == null ? '' : v); return /[";\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
  var lignes = [['Classe', 'Nom', 'Prénom', 'Envoyé le', 'En retard', 'Réponses complètes', 'Réussite (%)'].concat(DM.COMPETENCES.map(function (k) { return k.nom; })).concat(DM.COMPETENCES.map(function (k) { return 'Auto-éval. ' + k.nom; })).concat(['Appréciation', 'Temps de travail (min)', 'Indices forts', 'Ressemble à', 'Correction'])];
  L.forEach(function (c) {
    var a = analyse(c);
    lignes.push([c.c, c.n.toUpperCase(), c.p, new Date(c.t).toLocaleString('fr-FR'), a.retard ? 'oui' : 'non', a.complets + '/' + DM.QUESTIONS.length, a.taux == null ? '' : Math.round(a.taux * 100)]
      .concat(DM.COMPETENCES.map(function (k) { return c.cor.comp[k.k] || ''; })).concat(DM.COMPETENCES.map(function (k) { return c.ae[k.k] || ''; }))
      .concat([c.cor.appr, c.tr.a !== undefined ? Math.round(c.tr.a / 60) : '', a.ind.filter(function (i) { return i.n === 3; }).length, (ressemblances().par[c.id] || []).map(function (p) { return nomAff(p.a === c ? p.b : p.a); }).join(', '), STATUTS[c.cor.statut]]));
  });
  portee().forEach(function (cl) { var pt = pointage(cl); if (pt) pt.manquants.forEach(function (x) { var l = [cl, String(x.el.n).toUpperCase(), x.el.p, 'Non rendu']; while (l.length < lignes[0].length) l.push(''); lignes.push(l); }); });
  telecharger(DM.FICHIER + '_resultats' + (E.classe ? '_' + E.classe.replace(/\s+/g, '') : '') + '_' + jour() + '.csv', '\ufeff' + lignes.map(function (l) { return l.map(cell).join(sep); }).join('\r\n'), 'text/csv;charset=utf-8');
}
function ficheHTML(c) {
  var a = analyse(c), coul = ['', '#b91c1c', '#f59e0b', '#15803d', '#1d4ed8'];
  var niv = function (n) { return n ? '<span class="f-niv" style="background:' + coul[n] + '"></span>' + n + ' — ' + DM.NIVEAUX[n - 1].nom : '—'; };
  var h = '<div class="fiche"><h1>' + esc(DM.TITRE) + '</h1><p class="f-sous">' + esc(nomAff(c)) + ' · ' + esc(c.c) + ' · rendu le ' + dateCourte(c.t) + (a.retard ? ' (après la date limite)' : '') + '</p>' +
    '<h2>Compétences</h2><table><tr><th>Compétence</th><th>Évaluation du professeur</th><th>Ton auto-évaluation</th></tr>' +
    DM.COMPETENCES.map(function (k) { return '<tr><td>' + k.nom + '</td><td>' + niv(c.cor.comp[k.k]) + '</td><td>' + niv(c.ae[k.k]) + '</td></tr>'; }).join('') + '</table>';
  if (c.cor.appr.trim()) h += '<h2>Appréciation</h2><div class="f-appr">' + esc(c.cor.appr) + '</div>';
  h += '<h2>Détail, question par question</h2><table><tr><th>Question</th><th></th><th>Commentaire</th></tr>';
  DM.QUESTIONS.forEach(function (q) {
    var e = a.q[q.id].eff, nom = (q.type === 'calcul' && q.donne ? 'Calcul ' + q.nom : q.lab || '').replace(/[⟦⟧]/g, '');
    h += '<tr><td>Ex. ' + q.ex + ' — ' + q.num + ' · ' + esc(nom) + '</td><td class="f-m">' + (e ? SIGNE[e] : '') + '</td><td>' + esc(c.cor.com[q.id] || '') + '</td></tr>';
  });
  return h + '</table><p class="f-sous">✓ réussi · ± partiellement réussi · ✗ à revoir · ∅ non fait. Le corrigé complet est sur la page du devoir.</p></div>';
}
function imprimer(L) {
  if (!L.length) return;
  $('#impression').innerHTML = L.map(ficheHTML).join('');
  setTimeout(function () { window.print(); }, 60);
}
/* Lien de la copie corrigée : il contient la copie telle que l'élève l'a rendue, les évaluations,
   les commentaires et l'appréciation. L'élève l'ouvre sur n'importe quel appareil ; rien ne passe par un serveur. */
function pageEleve() {
  var local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  return new URL(DM.PAGE_ELEVE, local ? location.href : DM.PAGE_PROF).href;
}
function objetRetour(c) {
  var a = analyse(c), m = {};
  DM.QUESTIONS.forEach(function (q) { if (a.q[q.id].eff) m[q.id] = a.q[q.id].eff; });
  return { d: DM.ID, v: 2, n: c.n, p: c.p, c: c.c, t: c.t, r: c.r, ae: c.ae, m: m, com: c.cor.com, comp: c.cor.comp, appr: c.cor.appr };
}
function lienRetour(c) {
  return degonfler(JSON.stringify(objetRetour(c))).then(function (b) { return pageEleve() + '#retour=' + b; });
}
/* Le panneau « Rendre les copies » : un lien par élève, à copier ou à partager, avec le pointage de ce qui est remis. */
/* ══════════ Copier vers Pronote ══════════
   Pronote accepte qu'on colle dans sa grille de saisie des cellules copiées d'un tableur : on prépare donc
   une ligne par élève (dans l'ordre de la liste de la classe) et une colonne par compétence. */
var PRONOTE = { codes: ['1', '2', '3', '4'], ne: 'N', nr: 'N' }, PN = null;
function pronoteLignes(cl) {
  var pt = pointage(cl);
  if (pt) return { liste: true, hors: pt.hors, lignes: pt.lignes.map(function (x) { return { nom: nomListe(x.el), c: x.c }; }) };
  var L = dernieres().filter(function (c) { return c.c === cl; }).sort(function (a, b) { return nomAff(a).localeCompare(nomAff(b), 'fr'); });
  return { liste: false, hors: [], lignes: L.map(function (c) { return { nom: nomAff(c), c: c }; }) };
}
/* Ce qui va dans une case : le niveau validé, « pas évaluée » ou « devoir non rendu ». */
function pronoteCode(c, k) { if (!c) return PRONOTE.nr; var n = c.cor.comp[k]; return n ? PRONOTE.codes[n - 1] : PRONOTE.ne; }
function pronoteTexte(cl, comps) {
  return pronoteLignes(cl).lignes.map(function (x) { return comps.map(function (k) { return pronoteCode(x.c, k); }).join('\t'); }).join('\n');
}
function ouvrirPronote() {
  var cls = classes();
  if (!cls.length) { toast('Aucune copie pour l\'instant.'); return; }
  var garde = PN && PN.dm === DM.ID;
  PN = { dm: DM.ID, cl: E.classe || (garde && cls.indexOf(PN.cl) >= 0 ? PN.cl : cls[0]), comps: garde ? PN.comps : DM.COMPETENCES.map(function (k) { return k.k; }) };
  peindrePronote();
}
function peindrePronote() {
  var cls = classes(), cl = PN.cl, P = pronoteLignes(cl), n = P.lignes.length;
  var comps = DM.COMPETENCES.filter(function (k) { return PN.comps.indexOf(k.k) >= 0; });
  var incomplets = P.lignes.filter(function (x) { return x.c && comps.some(function (k) { return !x.c.cor.comp[k.k]; }); }).length;
  var pl = function (x, un, des) { return x + ' ' + (x > 1 ? des : un); };
  var h = '<p>Les niveaux que vous avez validés, prêts à être collés dans la grille de saisie de Pronote : <b>une ligne par élève, une colonne par compétence</b>.</p>';
  h += '<div class="pn-haut">' + (cls.length > 1
    ? '<label class="champ pn-classe">Classe<select id="pnClasse">' + cls.map(function (c) { return '<option' + (c === cl ? ' selected' : '') + '>' + esc(c) + '</option>'; }).join('') + '</select></label>'
    : '<p class="pn-classe-seule">Classe : <b>' + esc(cl) + '</b></p>') + '</div>';
  h += '<fieldset class="pn-codes"><legend>Ce qui sera collé dans chaque case</legend>' +
    DM.NIVEAUX.map(function (v, i) { return '<label><span class="pt n' + v.n + '"></span>' + v.nom + '<input data-pn="' + i + '" value="' + esc(PRONOTE.codes[i]) + '" maxlength="4" autocomplete="off" aria-label="Maîtrise ' + v.nom.toLowerCase() + '"></label>'; }).join('') +
    '<label><span class="pt"></span>Pas évaluée<input data-pn="ne" value="' + esc(PRONOTE.ne) + '" maxlength="4" autocomplete="off"></label>' +
    '<label><span class="pt"></span>Devoir non rendu<input data-pn="nr" value="' + esc(PRONOTE.nr) + '" maxlength="4" autocomplete="off"></label>' +
    '<p class="petit muet">Du rouge au bleu. Si votre Pronote attend d\'autres touches, modifiez-les ici : elles sont retenues. Une case laissée vide ne colle rien.</p></fieldset>';
  if (!P.liste) h += '<p class="avis-liste">⚠ Pas de liste pour la ' + esc(cl) + ' : seuls les élèves qui ont rendu apparaissent, donc les lignes ne tomberont pas en face de celles de Pronote. <button class="btn mini" data-liste="' + esc(cl) + '">Ajouter la liste</button></p>';
  if (P.hors.length) h += '<p class="avis-liste">⚠ ' + pl(P.hors.length, 'copie n\'est pas reprise, son nom n\'est', 'copies ne sont pas reprises, leur nom n\'est') + ' pas dans la liste : ' + P.hors.map(function (c) { return esc(nomAff(c)); }).join(', ') + '.</p>';
  if (incomplets) h += '<p class="petit pn-note">' + pl(incomplets, 'élève a rendu son devoir mais n\'a pas tous ses', 'élèves ont rendu leur devoir mais n\'ont pas tous leurs') + ' niveaux validés : ces cases sont « pas évaluée ».</p>';
  if (!n) h += '<p class="remise-vide">Aucun élève dans cette classe pour ce devoir.</p>';
  else {
    h += '<div class="pn-zone"><table class="pn-tab"><thead><tr><th>Élève' + (P.liste ? '<small>ordre de la liste</small>' : '') + '</th>' + DM.COMPETENCES.map(function (k) {
      var on = PN.comps.indexOf(k.k) >= 0;
      return '<th class="' + (on ? '' : 'off') + '"><label><input type="checkbox" data-pn-comp="' + k.k + '"' + (on ? ' checked' : '') + '>' + esc(k.nom) + '</label><button class="btn mini" data-pn-col="' + k.k + '" title="Copier seulement la colonne « ' + esc(k.nom) + ' »">Copier</button></th>';
    }).join('') + '</tr></thead><tbody>' + P.lignes.map(function (x) {
      return '<tr' + (x.c ? '' : ' class="nr"') + '><td>' + esc(x.nom) + (x.c ? '' : '<small>non rendu</small>') + '</td>' + DM.COMPETENCES.map(function (k) {
        var niv = x.c && x.c.cor.comp[k.k], v = pronoteCode(x.c, k.k);
        return '<td class="' + (PN.comps.indexOf(k.k) >= 0 ? '' : 'off') + '"><span class="pn-v' + (niv ? ' n' + niv : '') + '">' + (v === '' ? '&nbsp;' : esc(v)) + '</span></td>';
      }).join('') + '</tr>';
    }).join('') + '</tbody></table></div>';
    h += '<div class="ligne-b pn-bas"><button class="btn fort" data-a="pnTout"' + (comps.length ? '' : ' disabled') + '>📋 Copier tout le tableau</button><span class="petit muet">' + pl(n, 'ligne', 'lignes') + ' × ' + pl(comps.length, 'colonne', 'colonnes') + ' — sans les noms ni les titres</span></div>';
    h += '<ol class="pn-mode petit"><li>Dans Pronote, ouvrez la saisie de l\'évaluation de la ' + esc(cl) + '.</li><li>Vérifiez que les élèves et les compétences y sont <b>dans le même ordre</b> qu\'ici ; décochez une compétence absente de votre évaluation.</li>' +
      '<li>Cliquez sur la case du premier élève, première compétence, puis collez (Ctrl + V).</li><li>Si Pronote n\'accepte qu\'une colonne à la fois, utilisez le bouton « Copier » de chaque compétence.</li></ol>';
  }
  ouvrirDlg('📋 Copier vers Pronote', h, 'Copier vers Pronote').classList.add('pronote');
}
function copierPronote(k) {
  var comps = k ? [k] : DM.COMPETENCES.filter(function (x) { return PN.comps.indexOf(x.k) >= 0; }).map(function (x) { return x.k; });
  var n = pronoteLignes(PN.cl).lignes.length, nom = k ? DM.COMPETENCES.filter(function (x) { return x.k === k; })[0].nom : '';
  copierTexte(pronoteTexte(PN.cl, comps), (k ? 'Colonne « ' + nom + ' » copiée' : 'Tableau copié') + ' : ' + n + ' ligne' + (n > 1 ? 's' : '') + (k ? '' : ' × ' + comps.length + ' colonne' + (comps.length > 1 ? 's' : '')) + '. Collez dans Pronote.');
}
function reglerPronote(champ, valeur) {
  var v = String(valeur).replace(/[\t\r\n]/g, '').trim().slice(0, 4);
  if (champ === 'ne' || champ === 'nr') PRONOTE[champ] = v; else PRONOTE.codes[+champ] = v;
  reglageEcrire('pronote', PRONOTE); peindrePronote();
}

var REMISE = null;
function ouvrirRemise() {
  var L = visibles().slice().sort(function (a, b) { return (a.c + ' ' + nomAff(a)).localeCompare(b.c + ' ' + nomAff(b), 'fr'); });
  var finies = L.filter(function (c) { return c.cor.statut === 't'; });
  Promise.all(finies.map(lienRetour)).then(function (liens) {
    REMISE = { L: L, liens: {}, message: REMISE ? REMISE.message : false, encours: false, souci: '' };
    finies.forEach(function (c, i) { REMISE.liens[c._h] = liens[i]; });
    peindreRemise();
  });
}
function peindreRemise() {
  var R = REMISE, finies = R.L.filter(function (c) { return R.liens[c._h]; }), reste = R.L.filter(function (c) { return !R.liens[c._h]; });
  var remis = finies.filter(function (c) { return c.cor.rendu; }).length, partage = !!navigator.share;
  var avec = finies.filter(codeDe), aRendre = avec.filter(function (c) { return !aJour(c); }), sans = finies.length - avec.length;
  var h = '<p>L\'élève retrouve sa copie corrigée complète : ses réponses, vos évaluations, vos commentaires, votre appréciation et, une fois la date limite passée, le corrigé.</p>';
  if (avec.length) h += '<div class="remise-ligne"><p>' + (aRendre.length ? '<b>' + aRendre.length + ' copie' + (aRendre.length > 1 ? 's sont prêtes' : ' est prête') + '.</b> Chaque élève verra la sienne en entrant son code dans le devoir. Aucun nom ne part en ligne : si vous avez écrit son prénom dans un commentaire, il est retiré.' : '<b>✓ Toutes les copies terminées sont en ligne.</b> Chaque élève voit la sienne en entrant son code dans le devoir.') + '</p>' +
    (aRendre.length ? '<button class="btn fort" data-remise="tout"' + (R.encours ? ' disabled' : '') + '>📤 ' + (aRendre.length > 1 ? 'Rendre les ' + aRendre.length + ' copies' : 'Rendre cette copie') + '</button>' : '') + (R.souci ? '<p class="remise-souci" role="alert">' + esc(R.souci) + '</p>' : '') + '</div>';
  if (sans) h += '<p>' + (avec.length ? 'Pour les élèves sans code' : 'Chaque élève reçoit <b>son lien personnel</b>') + (avec.length ? ', donnez à chacun <b>son lien personnel</b>.' : ' : il l\'ouvre sur son téléphone ou sur n\'importe quel appareil.') + '</p>';
  if (!finies.length) h += '<p class="remise-vide">Aucune correction n\'est encore marquée « Terminée » : les liens ne sont créés que pour les copies terminées.</p>';
  else {
    h += '<div class="remise-outils"><span class="remise-nb" id="remiseNb"><b>' + remis + ' / ' + finies.length + '</b> copie' + (finies.length > 1 ? 's remises' : ' remise') + '</span><span class="sep"></span>' + (!sans ? '</div>' :
      '<label class="petit"><input type="checkbox" id="remiseMsg"' + (R.message ? ' checked' : '') + '> ajouter une phrase d\'accompagnement</label>' +
      '<button class="btn" data-a="liens" title="Un tableau « élève + lien » pour un publipostage">⬇ Tous les liens (tableau)</button></div>');
    h += '<div class="remise-liste">' + finies.map(function (c) {
      return '<div class="remise-l' + (c.cor.rendu ? ' fait' : '') + '" data-h="' + c._h + '"><div class="remise-n"><b>' + esc(nomAff(c)) + '</b> <small>' + esc(c.c) + '</small>' +
        '<span class="remise-etat">' + (c.cor.rendu ? '✓ remise le ' + dateCourte(new Date(c.cor.rendu).toISOString()) : '') + (codeDe(c) && c.cor.ligne && !aJour(c) ? ' · modifiée depuis' : '') + '</span></div>' +
        '<div class="remise-b"><a class="btn" target="_blank" rel="noopener" href="' + esc(R.liens[c._h]) + '" title="Voir la copie corrigée comme l\'élève la verra">👁 Aperçu</a>' +
        (codeDe(c) ? (aJour(c) ? '<button class="btn" data-remise="retirer">Ne plus la montrer</button></div></div>' : '<button class="btn fort" data-remise="rendre"' + (R.encours ? ' disabled' : '') + '>' + (c.cor.ligne ? 'Mettre à jour' : 'Rendre') + '</button></div></div>') :
        '<button class="btn fort" data-remise="copier">Copier le lien</button>' + (partage ? '<button class="btn" data-remise="partager">Partager…</button>' : '') +
        '<button class="btn coche" data-remise="coche" aria-pressed="' + (c.cor.rendu ? 'true' : 'false') + '" title="Marquer comme remise / non remise" aria-label="Copie remise">✓</button></div></div>');
    }).join('') + '</div>';
  }
  if (reste.length) h += '<p class="petit muet remise-reste">Correction non terminée (pas encore de lien) : ' + reste.map(function (c) { return '<button class="btn mini" data-ouvrir="' + c._h + '">' + esc(nomAff(c)) + '</button>'; }).join(' ') + '</p>';
  var haut = $('#dlg .dlg-boite') ? $('#dlg').scrollTop : 0;
  ouvrirDlg('📤 Rendre les copies' + (E.classe ? ' — ' + esc(E.classe) : ''), h, 'Rendre les copies').classList.add('remise');
  $('#dlg').scrollTop = haut;
}
function texteRemise(c) {
  var l = REMISE.liens[c._h];
  return REMISE.message ? 'Bonjour' + (c.p ? ' ' + c.p : '') + ', voici ta copie corrigée du ' + DM.TITRE_COURT + ' : ' + l : l;
}
function marquerRemise(c, oui) {
  if (oui) c.cor.rendu = Date.now(); else delete c.cor.rendu;
  sauver(c);
  if ($('#dlg.remise')) peindreRemise();
}
/* ══════════ 10 bis. LES COPIES FAITES AVEC LE CODE PERSONNEL ══════════
   La base ne connaît que des codes ; les noms viennent de cet ordinateur (espace-prof-noms.js, rempli dans « Mon espace »).
   Une copie reçue est rangée ici comme les autres. La copie corrigée repart sous le code, sans aucun nom. */
var ESPACE = { etat: '', eleves: {}, listes: {}, lus: {} }, ECARTEES = [], FB = window.MCVFB || null;
var EMU = /[?&]emulateur=1\b/.test(location.search), attendue = 0,   /* copie à ouvrir dès qu'elle est là : lien du mail */
    eleveAttendu = (/[?&]eleve=([A-Za-z0-9-]{4,30})/.exec(location.search) || [])[1] || '';
function carteLigne() {
  if (ESPACE.etat === 'ok') return '<p class="ligne-etat">☁️ Les copies faites avec le code personnel arrivent ici toutes seules' + (CORR.etat === 'ok' ? ', et vos corrections vous suivent sur tous vos appareils' : '') + '.' +
    (Object.keys(ESPACE.eleves).length && !Object.keys(ESPACE.listes).length ? ' Cet appareil n\'affiche que les codes : la liste des noms est sur votre ordinateur.' : '') + '</p>' +
    (CORR.etat === 'regles' ? '<div class="carte ligne-etat non">⚠ Vos corrections restent sur cet appareil : pour les retrouver ailleurs, publiez les nouvelles règles Firebase.</div>' : '');
  if (ESPACE.etat === 'non') return '<div class="carte ligne-etat non">🔑 Pour recevoir les copies faites avec le code personnel, <a href="espace-prof.html?page=' + encodeURIComponent('dm-prof.html?dm=' + DM.ID + (EMU ? '&emulateur=1' : '') + (attendue ? '#copie=' + attendue : '')) + (EMU ? '&emulateur=1' : '') + '">connectez-vous à Mon espace</a>. Vous reviendrez ici ensuite.</div>';
  if (ESPACE.etat === 'panne') return '<div class="carte ligne-etat non">⚠ Les copies faites avec le code ne peuvent pas arriver pour l\'instant : le service en ligne ne répond pas. Rechargez la page plus tard. Les copies déjà reçues sont bien là.</div>';
  return '';
}
function entier(v, max) { v = Math.round(+v); return v > 0 ? Math.min(v, max) : 0; }
/* Ce texte vient de l'ordinateur de l'élève : on ne garde que ce qui est attendu. */
function copieEnLigne(id, j) {
  var o = null; try { o = JSON.parse(j); } catch (e) {}
  var c = o && typeof o === 'object' && o.c; if (!c || typeof c !== 'object' || !c.r || typeof c.r !== 'object' || isNaN(Date.parse(c.t))) return null;
  var n = { d: id, t: new Date(c.t).toISOString(), e: entier(c.e, 9) || 1, r: {}, ae: {}, k: {}, tr: {}, ph: [] }, tr = c.tr && typeof c.tr === 'object' ? c.tr : {};
  Object.keys(c.r).slice(0, 300).forEach(function (k) { if (/^[A-Za-z0-9_]{1,16}$/.test(k) && typeof c.r[k] === 'string') n.r[k] = c.r[k].slice(0, 6000); });
  DM.COMPETENCES_TOUTES.forEach(function (k) { var v = entier((c.ae || {})[k.k], 4); if (v) n.ae[k.k] = v; });
  Object.keys(c.k && typeof c.k === 'object' ? c.k : {}).slice(0, 20).forEach(function (k) { if (/^[A-Za-z0-9_-]{1,24}$/.test(k)) n.k[k] = String(c.k[k]).slice(0, 200); });
  ['o', 's', 'a'].forEach(function (k) { n.tr[k] = entier(tr[k], 1e11); });
  n.tr.h = [entier((tr.h || [])[0], 1e7), entier((tr.h || [])[1], 1e9)]; n.tr.e = {}; n.tr.f = {};
  Object.keys(tr.e && typeof tr.e === 'object' ? tr.e : {}).slice(0, 40).forEach(function (k) { if (/^\d{1,2}$/.test(k)) n.tr.e[k] = entier(tr.e[k], 1e7); });
  Object.keys(tr.f && typeof tr.f === 'object' ? tr.f : {}).slice(0, 100).forEach(function (k) { if (/^[A-Za-z0-9_]{1,16}$/.test(k) && Array.isArray(tr.f[k])) n.tr.f[k] = [0, 1, 2, 3, 4].map(function (i) { return entier(tr.f[k][i], 1e7); }); });
  var ph = c.ph === 1 ? o.ph : Array.isArray(c.ph) ? c.ph[0] : null;
  if (typeof ph === 'string' && /^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+\/=]+$/.test(ph)) n.ph = [ph];
  return n;
}
function marqueEcartee(c) { return c.code + '|' + c.dm + '|' + c.t; }
function ecarter(L) { L = L.filter(function (c) { return c.code; }); if (L.length) { ECARTEES = ECARTEES.concat(L.map(marqueEcartee)); reglageEcrire('ecartees', ECARTEES); } }
function recevoir(L) {
  var ajout = [], retouche = false; ESPACE.eleves = {}; ESPACE.listes = {};
  L.forEach(function (x) {
    ESPACE.eleves[x.code] = x; x.cl = x.classe ? classeNorm(x.classe) : '?';
    if (x.classe && x.n) (ESPACE.listes[x.cl] = ESPACE.listes[x.cl] || []).push({ n: x.n, p: x.p });
    DEVOIRS.forEach(function (dv) {
      var f = x.dm[dv.id]; if (!f || typeof f.j !== 'string') return;
      var cle = x.code + '|' + dv.id, vu = f.n + '|' + x.n + '|' + x.p + '|' + x.cl; if (ESPACE.lus[cle] === vu) return; ESPACE.lus[cle] = vu;
      var o = copieEnLigne(dv.id, f.j); if (!o || ECARTEES.indexOf(x.code + '|' + dv.id + '|' + o.t) >= 0) return;
      o.n = x.n || x.code; o.p = x.n ? x.p : ''; o.c = x.cl;
      var c = versCopie(o), rayon = dv.id === DM.ID ? E.copies : AUTRES; c.code = x.code;
      var deja = rayon.filter(function (y) { return y.id === c.id || (y.code === x.code && y.t === c.t); })[0];
      if (deja) { if (deja.code !== x.code || (x.n && deja.eleve !== c.eleve)) { deja.code = x.code; if (x.n) { deja.n = c.n; deja.p = c.p; deja.c = c.c; deja.eleve = c.eleve; Object.keys(deja.cor.com).forEach(function (k) { deja.cor.com[k] = devoiler(deja.cor.com[k], deja); }); deja.cor.appr = devoiler(deja.cor.appr, deja); } bdMettre(deja); retouche = true; } return; }
      rayon.push(c); bdMettre(c); ajout.push(c);
    });
  });
  Object.keys(ESPACE.listes).forEach(function (cl) { trierListe(ESPACE.listes[cl]); });
  var ici = ajout.filter(function (c) { return c.dm === DM.ID; }), premier = ESPACE.etat !== 'ok'; ESPACE.etat = 'ok';
  if (ajout.length || retouche) oublierRessemblances();
  if (ici.length) toast(ici.length === 1 ? 'Copie reçue : ' + nomAff(ici[0]) + '.' : ici.length + ' copies reçues.');
  else if (ajout.length) toast(ajout.length + ' copie' + (ajout.length > 1 ? 's reçues' : ' reçue') + ' pour un autre devoir.');
  recevoirCorrections();
  if (ouvrirAttendue() || ouvrirAttendu()) return;
  majRendre();
  peindreTitre();
  if (ajout.length || retouche || premier) { var a = document.activeElement; if (E.vue === 'classe' && !$('#dlg') && !(a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName))) rendre(); }
}
function brancherEnLigne() {
  if (!FB) return;
  var arret = null, arretC = null, poser = function (e) { if (ESPACE.etat === e) return; ESPACE.etat = e; if (ouvrirAttendu()) return; if (E.vue === 'classe' && !$('#dlg')) rendre(); };
  FB.surEtatProf(function (u, prof) {
    if (arret) { arret(); arret = null; } if (arretC) { arretC(); arretC = null; }
    if (!u || !prof) { ESPACE.eleves = {}; CORR.etat = ''; CORR.docs = {}; return poser('non'); }
    CORRIGES.ranger().then(function (L) { repeindreCorriges(); if (L.indexOf(DM.ID) >= 0) toast('Le corrigé a changé : rechargez la page pour l\'utiliser.'); });
    arret = FB.ecouterDevoirs(recevoir, function () { poser('panne'); });
    arretC = FB.ecouterCorrections(function (o) { var premier = CORR.etat !== 'ok'; CORR.docs = o; CORR.etat = 'ok'; recevoirCorrections(); if (premier) repeindreClasse(); },
      function (e) { CORR.etat = e && e.code === 'permission-denied' ? 'regles' : ''; repeindreClasse(); });
  }).catch(function () { poser('panne'); });
}
/* Le code d'une copie. Pour une copie reçue par mail : l'élève de même nom et de même classe, s'il n'y en a qu'un. */
function codeDe(c) {
  if (ESPACE.etat !== 'ok' || c.demo) return '';
  if (c.code && ESPACE.eleves[c.code]) return c.code;
  var k = cleNom(c.n, c.p), L = Object.keys(ESPACE.eleves).filter(function (x) { var e = ESPACE.eleves[x]; return e.n && e.cl === c.c && cleNom(e.n, e.p) === k; });
  return L.length === 1 ? L[0] : '';
}
/* ── Les corrections d'un appareil à l'autre ──
   Chaque correction part, peu après la dernière saisie, dans une case que seul le professeur peut lire. « maj » est l'heure de la
   dernière saisie, « cor.sync » celle de la dernière version commune : la plus récente l'emporte. Si les deux appareils ont
   avancé chacun de leur côté, on réunit les deux corrections au lieu d'en perdre une. */
var CORR = { etat: '', docs: {}, minuterie: null, enRoute: {} };
function cleCorr(c) { return c.dm + '_' + Date.parse(c.t); }
function repeindreClasse() { var a = document.activeElement; if (E.vue === 'classe' && !$('#dlg') && !(a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName))) rendre(); }
function corrPourEnvoi(c) {
  var o = JSON.parse(JSON.stringify(c.cor)); delete o.sync;
  Object.keys(o.com).forEach(function (k) { o.com[k] = voiler(o.com[k], c); }); o.appr = voiler(o.appr, c); return JSON.stringify(o);
}
function corrRecue(c, x) {
  var o = null; try { o = JSON.parse(x.j); } catch (e) {} if (!o || typeof o !== 'object') return null;
  ['m', 'com', 'comp'].forEach(function (k) { if (!o[k] || typeof o[k] !== 'object') o[k] = {}; });
  Object.keys(o.com).forEach(function (k) { o.com[k] = devoiler(String(o.com[k]), c); }); o.appr = devoiler(String(o.appr || ''), c); if (!STATUTS[o.statut]) o.statut = 'a';
  return o;
}
function reunir(neuve, vieille) {
  var o = JSON.parse(JSON.stringify(neuve));
  ['m', 'com', 'comp'].forEach(function (k) { Object.keys(vieille[k]).forEach(function (q) { if (!o[k][q]) o[k][q] = vieille[k][q]; }); });
  if (!o.appr.trim()) o.appr = vieille.appr; return o;
}
function recevoirCorrections() {
  if (CORR.etat !== 'ok' || ESPACE.etat !== 'ok') return;
  var change = [], act = document.activeElement, saisie = act && /^(INPUT|TEXTAREA)$/.test(act.tagName) && act.closest('#vue');
  E.copies.concat(AUTRES).forEach(function (c) {
    var k = codeDe(c), x = k && (CORR.docs[k] || {})[cleCorr(c)]; if (!x || typeof x.j !== 'string' || !(x.maj > (c.cor.sync || 0))) return;
    if (x.maj === c.cor.maj) { c.cor.sync = x.maj; ecrireCopie(c); return; }
    if (saisie && c.dm === DM.ID) return;   /* une phrase est en train d'être écrite : on attend qu'elle soit finie */
    var o = corrRecue(c, x); if (!o) return;
    var ici = c.cor.maj || 0, seul = ici > (c.cor.sync || 0);   /* « seul » : cet appareil a une correction pas encore partagée */
    if (seul) { o = x.maj > ici ? reunir(o, c.cor) : reunir(c.cor, o); o.maj = Math.max(Date.now(), x.maj + 1); } else o.maj = x.maj;
    o.sync = x.maj; delete aSauver[c.id]; c.cor = o; CACHE.delete(c); ecrireCopie(c); if (c.dm === DM.ID) change.push(c);
  });
  partagerBientot(400);
  if (!change.length) return;
  if ($('#dlg.remise')) ouvrirRemise(); else if (!$('#dlg') && !$('#compare') && (E.vue !== 'copie' || change.indexOf(courante()) >= 0)) { var y = window.scrollY; rendre(); window.scrollTo(0, y); }
}
document.addEventListener('focusout', function () { setTimeout(recevoirCorrections, 50); });
function partagerBientot(ms) { if (CORR.etat !== 'ok') return; clearTimeout(CORR.minuterie); CORR.minuterie = setTimeout(partager, ms || 2500); }
function partager() {
  clearTimeout(CORR.minuterie); if (CORR.etat !== 'ok' || ESPACE.etat !== 'ok') return;
  var lots = {};
  E.copies.concat(AUTRES).forEach(function (c) {
    if (!c.cor.maj || c.cor.maj <= (c.cor.sync || 0) || CORR.enRoute[c.id] === c.cor.maj) return;
    var k = codeDe(c); if (k) (lots[k] = lots[k] || []).push(c);
  });
  Object.keys(lots).forEach(function (k) {
    var champs = {}, connu = {}, vus = lots[k].map(function (c) { var maj = c.cor.maj; CORR.enRoute[c.id] = maj; champs[cleCorr(c)] = { j: corrPourEnvoi(c), maj: maj }; connu[cleCorr(c)] = c.cor.sync || 0; return [c, maj]; });
    var fini = function () { vus.forEach(function (v) { if (CORR.enRoute[v[0].id] === v[1]) delete CORR.enRoute[v[0].id]; }); };
    FB.poserCorrections(k, champs, connu).then(function () { fini(); vus.forEach(function (v) { if (v[1] > (v[0].cor.sync || 0)) { v[0].cor.sync = v[1]; ecrireCopie(v[0]); } }); }, function (e) {
      fini(); if (e.code === 'depasse') { setTimeout(recevoirCorrections, 300); return; }
      if (window.console) console.warn(e); partagerBientot(15000);   /* pas d'Internet : on réessaie */
    });
  });
}
document.addEventListener('visibilitychange', function () { if (document.hidden) partager(); });
window.addEventListener('online', function () { partagerBientot(500); });
/* Le lien du mail mène droit à la copie : « #copie=<heure d'envoi> » */
function ouvrirAttendue() {
  if (!attendue || !E.copies) return false;
  var c = E.copies.filter(function (x) { return Date.parse(x.t) === attendue; })[0];
  if (!c) { if (ESPACE.etat === 'ok') { attendue = 0; toast('Cette copie n\'est plus là.'); } return false; }
  attendue = 0; montrerCopie(c); return true;
}
function montrerCopie(c) { oterDlg(); peindreTitre(); if (E.classe && E.classe !== c.c) E.classe = ''; E.cherche = ''; E.id = c.id; E.qFocus = 0; aller('copie'); }
/* Depuis la liste des élèves de Mon espace : « ?eleve=<code> » ouvre sa dernière copie. */
function ouvrirEleve(code) { eleveAttendu = code; if (!ouvrirAttendu()) rendre(); }
function ouvrirAttendu() {
  if (!eleveAttendu || !E.copies || (ESPACE.etat !== 'ok' && ESPACE.etat !== 'panne')) return false;
  var L = E.copies.filter(function (x) { return x.code === eleveAttendu || codeDe(x) === eleveAttendu; }).sort(function (a, b) { return Date.parse(b.t) - Date.parse(a.t); });
  eleveAttendu = ''; if (!L.length) { toast('Sa copie n\'est pas sur cet appareil.'); aller('classe'); return true; }
  montrerCopie(L[0]); return true;
}
function lireAttendue() {
  var m = /^#copie=(\d{10,15})$/.exec(location.hash); if (!m) return;
  attendue = +m[1]; try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
}
/* Le prénom et le nom ne partent jamais en ligne : ils deviennent « ‹L.› » et « ‹M…› », que l'ordinateur retraduit s'il connaît l'élève. */
function voiler(t, c) {
  t = String(t || ''); if (c.code && c.n === c.code) return t;
  [[c.p, 0], [c.n, 1], [String(c.n || '').toUpperCase(), 1], [propreNom(c.n), 1]].forEach(function (v) {
    var m = v[0]; if (!m || m.length < 2) return;
    t = t.replace(new RegExp('(^|[^\\p{L}‹])' + m.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?!\\p{L})', 'gu'), function (_, a) { return a + '‹' + m.charAt(0).toUpperCase() + (v[1] ? '…›' : '.›'); });
  });
  return t;
}
function devoiler(t, c) { return c.code && c.n === c.code ? t : t.replace(/‹\p{L}\.›/gu, c.p || c.n).replace(/‹\p{L}…›/gu, c.n); }
/* Pour l'élève : « Bravo Léa ! » devient « Bravo ! », « Léa, … » commence sans son prénom, sinon il reste l'initiale. */
function sansNom(t, c) {
  var x = '‹(\\p{L})[.…]›';
  return voiler(t, c).replace(new RegExp('(^|[.!?…]\\s+|\\n)' + x + '\\s*[,:]\\s*(\\S)', 'gu'), function (_, a, i, b) { return a + b.toUpperCase(); })
    .replace(new RegExp(',?\\s+' + x + '(?=\\s*(?:[,.!?…;:]|$))', 'gu'), '').replace(new RegExp(x, 'gu'), '$1.');
}
function propreNom(n) { return String(n || '').toLowerCase().replace(/(^|[^a-zà-öø-ÿ])([a-zà-öø-ÿ])/g, function (_, a, b) { return a + b.toUpperCase(); }); }
function retourEnLigne(c) {
  var o = objetRetour(c), com = {}; delete o.n; delete o.p; delete o.c;
  Object.keys(o.com || {}).forEach(function (k) { com[k] = sansNom(o.com[k], c); }); o.com = com; o.appr = sansNom(o.appr, c);
  return JSON.stringify(o);
}
function empreinte(t) { var h = 5381; for (var i = 0; i < t.length; i++) h = (h * 33 ^ t.charCodeAt(i)) >>> 0; return h.toString(36) + '.' + t.length; }
function aJour(c) { return !!c.cor.ligne && c.cor.ligne === empreinte(retourEnLigne(c)); }
function rendreEnLigne(L) {
  if (!REMISE) REMISE = { L: [], liens: {}, message: false, encours: false, souci: '' };
  if (REMISE.encours) return; REMISE.encours = true; REMISE.souci = ''; if ($('#dlg.remise')) peindreRemise(); else majRendre();
  var fait = 0;
  L.reduce(function (suite, c) {
    return suite.then(function () {
      var j = retourEnLigne(c), m = {}; m['dmRetour.' + DM.ID] = { j: j, t: c.t, le: FB.horodatage() };
      return delai(FB.majEleve(codeDe(c), m)).then(function () { c.cor.rendu = Date.now(); c.cor.ligne = empreinte(j); sauver(c); fait++; });
    });
  }, Promise.resolve()).then(function () { toast(fait > 1 ? fait + ' copies rendues.' : 'Copie rendue.'); }, soucieux).then(finRemise);
}
function retirerEnLigne(c) {
  var m = {}; m['dmRetour.' + DM.ID] = FB.effacerChamp(); REMISE.souci = '';
  delai(FB.majEleve(codeDe(c), m)).then(function () { delete c.cor.rendu; delete c.cor.ligne; sauver(c); }, soucieux).then(finRemise);
}
/* Sans Internet, Firebase attend sans rien dire : au bout de 15 s, on le signale. */
function delai(p) { return Promise.race([p, new Promise(function (ok, ko) { setTimeout(function () { ko(new Error('lent')); }, 15000); })]); }
function soucieux(e) { if (window.console) console.warn(e); REMISE.souci = e && e.code === 'permission-denied' ? 'Firebase a refusé. Reconnectez-vous dans Mon espace, puis réessayez.' : 'Internet ne répond pas. Les copies marquées d\'un ✓ sont bien parties ; réessayez pour les autres.'; }
function finRemise() { REMISE.encours = false; if ($('#dlg.remise')) peindreRemise(); else if (E.vue === 'classe') rendre(); else { rafraichirCote(); if (REMISE.souci) toast('⚠ ' + REMISE.souci); } }
/* Un tableau « élève + lien de retour » pour toutes les corrections terminées de la classe affichée. */
function exporterLiens() {
  var tous = visibles(), L = tous.filter(function (c) { return c.cor.statut === 't'; }), reste = tous.length - L.length;
  if (!L.length) { toast('Aucune correction n\'est marquée « Terminée » : les liens ne sont créés que pour celles-là.'); return; }
  Promise.all(L.map(lienRetour)).then(function (liens) {
    var cell = function (v) { v = String(v == null ? '' : v); return /[";\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
    var lignes = [['Classe', 'Nom', 'Prénom', 'Lien de la copie corrigée']].concat(L.map(function (c, i) { return [c.c, c.n.toUpperCase(), c.p, liens[i]]; }));
    telecharger(DM.FICHIER + '_liens_retour' + (E.classe ? '_' + E.classe.replace(/\s+/g, '') : '') + '_' + jour() + '.csv', '\ufeff' + lignes.map(function (l) { return l.map(cell).join(';'); }).join('\r\n'), 'text/csv;charset=utf-8');
    toast(L.length + ' lien' + (L.length > 1 ? 's' : '') + ' dans le tableau téléchargé' + (reste ? ' (' + reste + ' correction' + (reste > 1 ? 's' : '') + ' non terminée' + (reste > 1 ? 's' : '') + ' laissée' + (reste > 1 ? 's' : '') + ' de côté)' : '') + '.');
  });
}
function copierTexte(t, msg) {
  var fin = function () { toast(msg); };
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(fin, function () { window.prompt('Copiez ce texte :', t); });
  else window.prompt('Copiez ce texte :', t);
}

/* ══════════ 11. COPIES D'EXEMPLE ══════════
   Une copie « tout juste » est fabriquée à partir du corrigé ; le devoir peut fournir
   ses propres copies d'exemple (« exemples » dans son fichier corrigé). */
function copiesExemple() {
  var juste = DM.reponsesJustes();
  if (typeof DM.EXEMPLES === 'function') return DM.EXEMPLES(juste, LIMITE);
  /* À défaut : une copie entièrement juste et une copie à moitié faite. */
  var t0 = Math.min(Date.now(), LIMITE - 3 * 864e5), moitie = {}, ae = {};
  DM.QUESTIONS.forEach(function (q, n) { if (n % 2 === 0) moitie[q.id] = juste[q.id]; });
  DM.COMPETENCES.forEach(function (k) { ae[k.k] = 3; });
  return [
    { d: DM.ID, v: 2, demo: true, t: new Date(t0 - 5 * 3600e3).toISOString(), n: 'Exemple', p: 'Alice', c: DM.NIVEAU_COURT + ' A', r: juste, ae: ae, k: {}, tr: { a: 3600, s: 2, e: {} }, e: 1 },
    { d: DM.ID, v: 2, demo: true, t: new Date(t0 - 2 * 3600e3).toISOString(), n: 'Exemple', p: 'Bilal', c: DM.NIVEAU_COURT + ' A', r: moitie, ae: {}, k: {}, tr: { a: 1500, s: 1, e: {} }, e: 1 }
  ];
}

/* ══════════ 12. RENDU ET ÉVÉNEMENTS ══════════ */
var VUES = { classe: vueClasse, copie: vueCopie, question: vueQuestion, bilan: vueBilan, suivi: vueSuivi, donnees: vueDonnees };
function rendre() {
  $$('.onglet').forEach(function (o) { o.setAttribute('aria-selected', o.dataset.vue === E.vue ? 'true' : 'false'); });
  var ong = $('.onglet[aria-selected=true]'), zo = $('.onglets');
  if (ong && zo.scrollWidth > zo.clientWidth) zo.scrollLeft = ong.offsetLeft - zo.offsetLeft - (zo.clientWidth - ong.offsetWidth) / 2;
  var cl = classes(), sel = $('#filtreClasse');
  if (E.classe && cl.indexOf(E.classe) < 0) E.classe = '';
  sel.innerHTML = '<option value="">Toutes les classes</option>' + cl.map(function (c) { return '<option' + (c === E.classe ? ' selected' : '') + '>' + esc(c) + '</option>'; }).join('');
  sel.hidden = cl.length < 2;
  peindreTitre();
  $('#vue').innerHTML = VUES[E.vue]();
  majNavBas();
  $('#aide').hidden = !(E.copies.length && (E.vue === 'copie' || E.vue === 'question'));
  if (E.vue === 'copie' || E.vue === 'question') focusQuestion(E.qFocus, false);
  if (E.vue === 'donnees') majInfoStock();
}
function aller(vue) { E.vue = vue; rendre(); window.scrollTo(0, 0); }
var minuterieToast = null;
function toast(t) { var z = $('#toast'); z.textContent = t; z.classList.add('vu'); clearTimeout(minuterieToast); minuterieToast = setTimeout(function () { z.classList.remove('vu'); }, 3800); }
function blocDe(el) { var b = el.closest('.qb'); return b ? { el: b, c: copie(b.dataset.h), q: DM.Q_PAR_ID[b.dataset.q] } : null; }

document.addEventListener('click', function (e) {
  var t = e.target, x;
  if ((x = t.closest('.onglet,[data-vue]')) && x.dataset.vue) { aller(x.dataset.vue); return; }
  if (t.closest('#loupe')) { $('#loupe').remove(); return; }
  if ((x = t.closest('[data-compare]'))) { var hs = x.dataset.compare.split(','); ouvrirComparaison(copie(hs[0]), copie(hs[1])); return; }
  if (t.id === 'compare' || t.closest('[data-a="fermerCompare"]')) { fermerComparaison(); return; }
  if ((x = t.closest('[data-ouvrir]'))) { fermerComparaison(); oterDlg(); E.id = copie(x.dataset.ouvrir).id; E.qFocus = 0; aller('copie'); return; }
  if ((x = t.closest('[data-corrige-copie]'))) { telecharger(devoirDe(x.dataset.corrigeCopie).contenu.replace(/^.*\//, '').replace('-contenu', '-corrige'), CORRIGES.texte(x.dataset.corrigeCopie), 'text/javascript'); return; }
  if ((x = t.closest('[data-corrige-depot]'))) { deposerCorrige(x.dataset.corrigeDepot); return; }
  if ((x = t.closest('[data-liste]'))) { ouvrirListe(x.dataset.liste); return; }
  if ((x = t.closest('[data-pn-col]'))) { copierPronote(x.dataset.pnCol); return; }
  if ((x = t.closest('[data-absents]'))) {
    var ptA = pointage(x.dataset.absents);
    if (ptA) copierTexte(ptA.manquants.map(function (m) { return nomListe(m.el); }).join('\n'), ptA.manquants.length + ' nom' + (ptA.manquants.length > 1 ? 's copiés' : ' copié') + '.');
    return;
  }
  if ((x = t.closest('[data-autre-dm]'))) { changerDevoir(x.dataset.autreDm, '', x.dataset.copie); return; }
  if ((x = t.closest('[data-remise]')) && x.dataset.remise === 'tout') { rendreEnLigne(REMISE.L.filter(function (c) { return REMISE.liens[c._h] && codeDe(c) && !aJour(c); })); return; }
  if ((x = t.closest('[data-remise]'))) {
    var cR = copie(x.closest('.remise-l').dataset.h), quoi = x.dataset.remise;
    if (quoi === 'rendre') { rendreEnLigne([cR]); return; }
    if (quoi === 'retirer') { retirerEnLigne(cR); return; }
    if (quoi === 'coche') marquerRemise(cR, !cR.cor.rendu);
    else if (quoi === 'copier') { copierTexte(texteRemise(cR), 'Lien de ' + nomAff(cR) + ' copié.'); marquerRemise(cR, true); }
    else if (quoi === 'partager') navigator.share({ title: 'Copie corrigée — ' + DM.TITRE_COURT, text: 'Bonjour' + (cR.p ? ' ' + cR.p : '') + ', voici ta copie corrigée du ' + DM.TITRE_COURT + ' :', url: REMISE.liens[cR._h] }).then(function () { marquerRemise(cR, true); }, function () {});
    return;
  }
  if ((x = t.closest('tr[data-suivi]'))) { E.suivi = E.suivi === x.dataset.suivi ? null : x.dataset.suivi; rendre(); return; }
  if ((x = t.closest('.photo img'))) { var l = document.createElement('div'); l.id = 'loupe'; l.innerHTML = '<img alt="" src="' + x.src + '">'; document.body.appendChild(l); return; }
  var b = blocDe(t);
  if (b && b.c) {
    var blocs = $$('#vue .qb'); focusQuestion(blocs.indexOf(b.el), false);
    if ((x = t.closest('.note'))) { if (E.vue === 'question') b.c._gardeVisible = b.q.id; noter(b.c, b.q.id, x.dataset.n); focusQuestion(E.qFocus, false); return; }
    if ((x = t.closest('.banque button'))) {
      var champ = $('.com', b.el), v = champ.value.trim();
      champ.value = (v ? v + ' ' : '') + x.dataset.b; b.c.cor.com[b.q.id] = champ.value;
      if (b.c.cor.statut === 'a') b.c.cor.statut = 'c';
      sauver(b.c); return;
    }
    if (t.closest('[data-a="ouvrir"]')) { E.id = b.c.id; E.qFocus = DM.QUESTIONS.indexOf(b.q); aller('copie'); focusQuestion(E.qFocus, true); return; }
  }
  if ((x = t.closest('tr[data-h]'))) { E.id = copie(x.dataset.h).id; E.qFocus = 0; aller('copie'); return; }
  if ((x = t.closest('th[data-tri]'))) { E.tri = x.dataset.tri; rendre(); return; }
  if ((x = t.closest('[data-vers]'))) { E.qid = x.dataset.vers; E.qFocus = 0; aller('question'); return; }
  var c = E.vue === 'copie' ? courante() : null;
  if ((x = t.closest('[data-statut]')) && c) { c.cor.statut = x.dataset.statut; sauver(c); rafraichirCote(); return; }
  if ((x = t.closest('[data-comp]')) && c) {
    var k = x.dataset.comp, n = +x.dataset.n;
    if (c.cor.comp[k] === n) delete c.cor.comp[k]; else c.cor.comp[k] = n;
    if (c.cor.statut === 'a') c.cor.statut = 'c';
    sauver(c); rafraichirCote(); return;
  }
  if ((x = t.closest('[data-version]'))) { E.id = copie(x.dataset.version).id; rendre(); return; }
  if (!(x = t.closest('[data-a]'))) return;
  var a = x.dataset.a;
  if (a === 'aLire') versALire();
  else if (a === 'versBilan') window.scrollTo({ top: $('#cote').getBoundingClientRect().top + window.scrollY - $('.barre').offsetHeight - 8, behavior: 'smooth' });
  else if (a === 'prec') allerCopie(-1);
  else if (a === 'suiv') allerCopie(1);
  else if (a === 'rendreUne' && c) { c.cor.statut = 't'; sauver(c); rendreEnLigne([c]); }
  else if (a === 'terminer' && c) { c.cor.statut = 't'; sauver(c); vider(); toast('Copie de ' + nomAff(c) + ' terminée.'); allerCopie(1); }
  else if (a === 'suggestions' && c) {
    var an = analyse(c); DM.COMPETENCES.forEach(function (k) { if (!c.cor.comp[k.k] && an.comp[k.k].sug) c.cor.comp[k.k] = an.comp[k.k].sug; });
    sauver(c); rafraichirCote();
  }
  else if (a === 'generer' && c) {
    var texte = proposerAppreciation(c);
    if (c.cor.appr.trim() && c.cor.appr.trim() !== texte && !window.confirm('Remplacer l\'appréciation déjà écrite par une nouvelle proposition ?')) return;
    c.cor.appr = texte; sauver(c); rafraichirCote();
  }
  else if (a === 'copierAppr' && c) copierTexte(c.cor.appr, 'Appréciation copiée.');
  else if (a === 'fiche' && c) imprimer([c]);
  else if (a === 'fiches') imprimer(visibles());
  else if (a === 'liens') exporterLiens();
  else if (a === 'retour' && c) lienRetour(c).then(function (l) { copierTexte(l, 'Lien de la copie corrigée copié : collez-le dans un message à ' + (c.p || 'l\'élève') + '.'); c.cor.rendu = Date.now(); sauver(c); });
  else if (a === 'voirEleve' && c) { var fen = window.open('', '_blank'); lienRetour(c).then(function (l) { if (fen) fen.location = l; else location.href = l; }); }
  else if (a === 'remise') ouvrirRemise();
  else if (a === 'pronote') ouvrirPronote();
  else if (a === 'pnTout') copierPronote();
  else if (a === 'fermerDlg') fermerDlg();
  else if (a === 'listeEnregistrer') enregistrerListe();
  else if (a === 'listeFichier') $('#fichierListe').click();
  else if (a === 'listesEnregistrer') enregistrerListesLues();
  else if (a === 'listeSupprimer') {
    var clS = $('#dlg').dataset.classe;
    if (!clS || !window.confirm('Supprimer la liste de la ' + clS + ' ? Les copies ne sont pas touchées.')) return;
    delete LISTES[clS]; ecrireListes(); fermerDlg(); rendre(); toast('Liste de la ' + clS + ' supprimée.');
  }
  else if (a === 'supprimer' && c) {
    if (!window.confirm('Supprimer définitivement la copie de ' + nomAff(c) + ' et sa correction ?')) return;
    ecarter([c]); E.copies.splice(E.copies.indexOf(c), 1); delete aSauver[c.id]; bdOter(c.id); E.id = null; oublierRessemblances(); aller('classe');
  }
  else if (a === 'qprec') allerQuestion(-1);
  else if (a === 'qsuiv') allerQuestion(1);
  else if (a === 'qlire') {
    var L = visibles(), i0 = DM.QUESTIONS.indexOf(DM.Q_PAR_ID[E.qid]), trouve = null;
    for (var i = 1; i <= DM.QUESTIONS.length && !trouve; i++) { var q = DM.QUESTIONS[(i0 + i) % DM.QUESTIONS.length]; if (L.some(function (cc) { return !analyse(cc).q[q.id].eff; })) trouve = q; }
    if (!trouve) { toast('Plus aucune réponse à lire : tout est évalué. 🎉'); return; }
    E.qid = trouve.id; E.qFocus = 0; E.aLire = true; E.copies.forEach(function (cc) { delete cc._gardeVisible; }); rendre(); window.scrollTo(0, 0);
  }
  else if (a === 'sauvegarde') { sauvegarde(); if (E.vue === 'classe') rendre(); }
  else if (a === 'csv') exporterCSV();
  else if (a === 'importerTexte') extraire($('#zoneColler').value).then(function (o) { var r = importer(o); bilanImport(r); if (r.ajout) aller('classe'); });
  else if (a === 'choisirFichiers') $('#fichiers').click();
  else if (a === 'demo') { var r = importer(copiesExemple()); bilanImport(r); aller('classe'); }
  else if (a === 'verrouiller') { CORRIGES.oublier(); window.MelAcces.verrouiller(); }
  else if (a === 'demoOter') { E.copies.filter(function (cc) { return cc.demo; }).forEach(function (cc) { bdOter(cc.id); delete aSauver[cc.id]; }); E.copies = E.copies.filter(function (cc) { return !cc.demo; }); E.id = null; oublierRessemblances(); toast('Copies d\'exemple retirées.'); rendre(); }
  else if (a === 'toutEffacer') {
    if (window.prompt('Cette action supprime TOUTES les copies et toutes vos corrections de ce devoir.\nPour confirmer, tapez EFFACER') !== 'EFFACER') return;
    ecarter(E.copies);
    E.copies.forEach(function (cc) { bdOter(cc.id); }); E.copies = []; aSauver = {}; E.id = null; oublierRessemblances(); toast('Tout a été effacé.'); aller('classe');
  }
  else if (a === 'banque') { E.banque = $('#banqueEdit').value.split('\n').map(function (l) { return l.trim(); }).filter(Boolean).slice(0, 40); reglageEcrire('banque', E.banque); toast('Commentaires rapides enregistrés.'); }
  else if (a === 'banqueDefaut') { E.banque = BANQUE_DEFAUT.slice(); reglageEcrire('banque', E.banque); rendre(); }
});
document.addEventListener('input', function (e) {
  var t = e.target, b;
  if (t.classList.contains('com') && (b = blocDe(t)) && b.c) {
    if (t.value.trim()) b.c.cor.com[b.q.id] = t.value; else delete b.c.cor.com[b.q.id];
    if (b.c.cor.statut === 'a') b.c.cor.statut = 'c';
    sauver(b.c); return;
  }
  var c = E.vue === 'copie' ? courante() : null;
  if (t.id === 'appr' && c) { c.cor.appr = t.value; if (c.cor.statut === 'a') c.cor.statut = 'c'; sauver(c); }
  else if (t.id === 'listeTexte') majInfoListe();
  else if (t.id === 'cherche') {
    E.cherche = t.value; var pos = t.selectionStart; rendre();
    var n = $('#cherche'); n.focus(); n.setSelectionRange(pos, pos);
  }
});
document.addEventListener('change', function (e) {
  var t = e.target, c = E.vue === 'copie' ? courante() : null;
  if (t.id === 'choixDM') { changerDevoir(t.value); return; }
  if (t.id === 'remiseMsg') { REMISE.message = t.checked; return; }
  if (t.id === 'pnClasse') { PN.cl = t.value; peindrePronote(); return; }
  if (t.dataset.pn != null) { reglerPronote(t.dataset.pn, t.value); return; }
  if (t.dataset.pnComp) { PN.comps = PN.comps.filter(function (k) { return k !== t.dataset.pnComp; }).concat(t.checked ? [t.dataset.pnComp] : []); peindrePronote(); return; }
  if (t.id === 'filtreClasse') { E.classe = t.value; E.id = null; rendre(); }
  else if (t.id === 'voirCorrige') { E.corrige = t.checked; rendre(); }
  else if (t.id === 'choixQ') { E.qid = t.value; E.qFocus = 0; rendre(); }
  else if (t.id === 'seulALire') { E.aLire = t.checked; E.copies.forEach(function (cc) { delete cc._gardeVisible; }); rendre(); }
  else if ((t.id === 'edNom' || t.id === 'edPrenom' || t.id === 'edClasse') && c) {
    c.n = propre($('#edNom').value) || c.n; c.p = propre($('#edPrenom').value); c.c = classeNorm($('#edClasse').value);
    c.eleve = cleEleve(c.n, c.p, c.c); oublierRessemblances(); sauver(c); rendre(); toast('Identité mise à jour.');
  }
  else if (t.id === 'fichiers') { lireFichiers(t.files); t.value = ''; }
  else if (t.id === 'fichierListe') { importerListeFichier(t.files[0]); t.value = ''; }
});
function lireFichiers(liste) {
  var fichiers = Array.prototype.slice.call(liste || []);
  if (!fichiers.length) return;
  Promise.all(fichiers.map(function (f) {
    return new Promise(function (ok) { var l = new FileReader(); l.onload = function () { ok(extraire(l.result)); }; l.onerror = function () { ok([]); }; l.readAsText(f); });
  })).then(function (lots) {
    var r = importer([].concat.apply([], lots)); bilanImport(r);
    if (r.ajout || r.deja) aller('classe');
  });
}
document.addEventListener('dragover', function (e) { e.preventDefault(); document.body.classList.add('depot'); });
document.addEventListener('dragleave', function (e) { if (!e.relatedTarget) document.body.classList.remove('depot'); });
document.addEventListener('drop', function (e) {
  e.preventDefault(); document.body.classList.remove('depot');
  if (e.dataTransfer.files && e.dataTransfer.files.length) lireFichiers(e.dataTransfer.files);
  else { var txt = e.dataTransfer.getData('text'); if (txt) extraire(txt).then(function (o) { var r = importer(o); bilanImport(r); if (r.ajout) aller('classe'); }); }
});
/* Raccourcis clavier */
document.addEventListener('keydown', function (e) {
  var t = e.target, saisie = /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName);
  if ($('#compare')) { if (e.key === 'Escape') fermerComparaison(); return; }
  if ($('#dlg')) { if (e.key === 'Escape') fermerDlg(); return; }
  if (saisie) {
    if (t.classList.contains('com') && (e.key === 'Enter' || e.key === 'Escape')) { t.blur(); if (e.key === 'Enter') focusQuestion(E.qFocus + 1, true); e.preventDefault(); }
    return;
  }
  if (e.ctrlKey || e.metaKey || e.altKey || (E.vue !== 'copie' && E.vue !== 'question')) return;
  var blocs = $$('#vue .qb'), b = blocs[E.qFocus], k = e.key, fait = true;
  var idx = { '1': 'ok', '2': 'part', '3': 'ko', '4': 'nf', '&': 'ok', 'é': 'part', '"': 'ko', "'": 'nf' }[k];
  if (idx && b) {
    var c = copie(b.dataset.h), qid = b.dataset.q;
    if (c.cor.m[qid] !== idx) { if (E.vue === 'question') c._gardeVisible = qid; noter(c, qid, idx); }
    focusQuestion(E.qFocus + 1, true);
  }
  else if ((k === '0' || k === 'Backspace' || k === 'à') && b) { var c2 = copie(b.dataset.h); if (c2.cor.m[b.dataset.q]) noter(c2, b.dataset.q, null); focusQuestion(E.qFocus, false); }
  else if (k === 'ArrowDown' || k === 'j') focusQuestion(E.qFocus + 1, true);
  else if (k === 'ArrowUp' || k === 'k') focusQuestion(E.qFocus - 1, true);
  else if (k === 'c' && b) { var ch = $('.com', b); ch.focus(); ch.setSelectionRange(ch.value.length, ch.value.length); }
  else if (k === 'ArrowRight' || k === 'n') { if (E.vue === 'copie') allerCopie(1); else allerQuestion(1); }
  else if (k === 'ArrowLeft' || k === 'p') { if (E.vue === 'copie') allerCopie(-1); else allerQuestion(-1); }
  else if (k === 't' && E.vue === 'copie') { var c3 = courante(); if (c3) { c3.cor.statut = 't'; sauver(c3); vider(); toast('Copie de ' + nomAff(c3) + ' terminée.'); allerCopie(1); } }
  else fait = false;
  if (fait) e.preventDefault();
});
window.addEventListener('afterprint', function () { $('#impression').innerHTML = ''; });

/* ══════════ 13. DÉMARRAGE ══════════ */
function lireAdresse() {
  lireAttendue();
  var h = location.hash;
  if (!/^#[cj]=/.test(h)) return Promise.resolve(null);
  return extraire(h).then(function (o) {
    /* une copie d'un autre devoir : on change de devoir, la copie s'ouvrira là-bas */
    var autre = (o || []).filter(function (x) { return x && x.d !== DM.ID && devoirDe(x.d); })[0];
    if (autre && !(o || []).some(function (x) { return x && x.d === DM.ID; })) { changerDevoir(autre.d, h); return new Promise(function () {}); }
    var r = importer(o);
    try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
    return r;
  });
}
function changerDevoir(id, suite, idCopie) { vider(); partirVers(adresseDevoir(id) + (idCopie ? '&copie=' + encodeURIComponent(idCopie) : '') + (suite || '')); }
/* Le titre et, s'il y a plusieurs devoirs, la liste pour passer de l'un à l'autre. */
function peindreTitre() {
  $('#titreDM').textContent = DM.TITRE_COURT + ' · ' + DM.NIVEAU_COURT;
  document.title = DM.TITRE_COURT + ' de ' + DM.NIVEAU + ' — Espace de correction (professeur)';
  var nb = {}; E.copies.concat(AUTRES).forEach(function (c) { (nb[c.dm] = nb[c.dm] || {})[c.eleve] = 1; });
  remplirMenu(DM.ID, function (id) { return Object.keys(nb[id] || {}).length; }, Object.keys(ESPACE.eleves).map(function (k) { return ESPACE.eleves[k]; }));
}
ouvrirBD().then(function (ok) {
  return Promise.all([bdDemande('copies', 'readonly', function (s) { return s.getAll(); }), reglageLire('banque'), reglageLire('sauvegarde'), ok, reglageLire('listes'), reglageLire('pronote'), reglageLire('ecartees')]);
}).then(function (res) {
  secoursReprendre(res[0] || []);
  (res[0] || []).forEach(function (c) { (c.dm === DM.ID ? E.copies : AUTRES).push(adopter(c)); });
  if (Array.isArray(res[1]) && res[1].length) E.banque = res[1];
  E.sauvegarde = res[2] || 0;
  if (res[4] && typeof res[4] === 'object') LISTES = res[4];
  if (Array.isArray(res[6])) ECARTEES = res[6];
  if (res[5] && Array.isArray(res[5].codes) && res[5].codes.length === 4) PRONOTE = { codes: res[5].codes.map(String), ne: String(res[5].ne == null ? 'N' : res[5].ne), nr: String(res[5].nr == null ? 'N' : res[5].nr) };
  peindreTitre();
  if (!res[3]) toast('⚠ Ce navigateur refuse d\'enregistrer les copies (navigation privée ?). Elles seront perdues à la fermeture.');
  if (navigator.storage && navigator.storage.persisted) navigator.storage.persisted().then(function (p) { E.persiste = p; });
  return lireAdresse();
}).then(function (r) {
  /* le taux de réussite accompagne la correction (il se lit alors depuis un autre devoir) */
  E.copies.forEach(function (c) { var tx = analyse(c).taux; if (c.cor.taux !== tx) { c.cor.taux = tx; bdMettre(c); } });
  var voulue = /[?&]copie=([^&#]+)/.exec(location.search);
  if (voulue) { voulue = decodeURIComponent(voulue[1]); if (E.copies.some(function (c) { return c.id === voulue; })) { E.id = voulue; E.vue = 'copie'; } }
  if (r && r.derniere) { bilanImport(r); E.id = r.derniere.id; E.vue = 'copie'; }
  else if (r) bilanImport(r);
  if (!ouvrirAttendue()) rendre();
  brancherEnLigne();
});
window.addEventListener('hashchange', function () { lireAdresse().then(function (r) { ouvrirAttendue(); if (r) { bilanImport(r); if (r.derniere) { E.id = r.derniere.id; E.vue = 'copie'; } rendre(); } }); });
window.__prof = { devoir: function () { return DM.ID; }, ouvrirEleve: ouvrirEleve, liste: function () { oterDlg(); aller('classe'); }, etat: function () { return E; }, analyse: analyse, lienRetour: lienRetour, vider: vider, ressemblances: ressemblances, listes: function () { return LISTES; }, pointage: pointage, lireListe: lireListe, pronoteTexte: pronoteTexte, classeNorm: classeNorm, listesDepuisCSV: listesDepuisCSV, autres: function () { return AUTRES; } };
}   /* fin de lancer() */
})();
