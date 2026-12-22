/* ═══════════════════════════════════════════════════════════════
   cordee-interface.js — Mathenlarge
   Affichage et animations du jeu « Cordée » (jeu_cordee.html).
   Les règles sont dans cordee-moteur.js : ici, on ne fait que montrer.

   Sauvegarde (dans le navigateur) :
     cordee-partie-v2 : l'ascension en cours (reprise possible)
     cordee-profil-v1 : réglages, records, compagnons et rivaux rencontrés,
                        paquets débloqués
   ═══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var M = window.CordeeMoteur, D = window.CordeeDessins;
  var P = D.icone('piece');   // la petite pièce d'or, utilisée partout
  var CLE_PARTIE = 'cordee-partie-v2', CLE_PROFIL = 'cordee-profil-v1';

  function $(id) { return document.getElementById(id); }
  function lire(cle) { try { return JSON.parse(localStorage.getItem(cle)); } catch (e) { return null; } }
  function ecrire(cle, v) { try { localStorage.setItem(cle, JSON.stringify(v)); } catch (e) {} }
  function oublier(cle) { try { localStorage.removeItem(cle); } catch (e) {} }
  function nb(x) { return Math.round(x).toLocaleString('fr-FR'); }
  var fr = M.fr;
  /* Espaces insécables à la française */
  function typo(s) { return s.replace(/ ([:;!?»])/g, '\u00a0$1').replace(/« /g, '«\u00a0'); }
  function pluriel(n, mot) { return n + ' ' + mot + (n > 1 ? 's' : ''); }

  var profil = lire(CLE_PROFIL) || {};
  if (typeof profil.son !== 'boolean') profil.son = true;
  if (!profil.vus) profil.vus = [];
  if (!profil.record) profil.record = { etape: 0, victoires: 0, parties: 0, meilleure: 0 };
  if (typeof profil.guide !== 'boolean') profil.guide = true;
  if (!profil.combos) profil.combos = {};          // cordées jouées, par type (toutes parties confondues)
  if (!profil.recrutes) profil.recrutes = [];      // compagnons déjà recrutés
  if (!profil.rivaux) profil.rivaux = {};          // rival → nombre de victoires
  if (!profil.rivauxVus) profil.rivauxVus = [];
  if (!profil.meteos) profil.meteos = [];          // météos déjà affrontées sur une paroi
  if (!profil.debloques) profil.debloques = [];    // paquets dont le déblocage a été annoncé
  if (!profil.succes) profil.succes = {};          // « paquet|niveau » → sommet final atteint
  if (!profil.jour) profil.jour = {};              // code du défi du jour → meilleur résultat
  if (!profil.choix) profil.choix = { difficulte: 'ascension', depart: 'classique' };
  delete profil.tout;   // ancien réglage « tous les paquets débloqués », retiré
  function sauverProfil() { ecrire(CLE_PROFIL, profil); }
  /* Ce que le moteur a besoin de savoir pour débloquer les paquets de départ */
  function resumeProfil() {
    return {
      etapes: profil.record.etape || 0, victoires: profil.record.victoires || 0,
      rivaux: Object.keys(profil.rivaux).length, compagnons: profil.recrutes.length,
      combos: profil.combos
    };
  }

  var run = null;          // l'ascension en cours
  var sel = [];            // cartes sélectionnées (uid)
  var mainAffichee = [];   // cartes montrées dans la main (uid)
  var occupe = false;      // une animation est en cours
  var loupeActive = false;
  var accelere = false;
  var piecesVues = 0;
  var choix = null;        // carte visée par un outil du refuge
  var avalerClic = false;

  function sauver() { if (run) ecrire(CLE_PARTIE, run); }

  /* ════════════ CLASSE, ALTITUDE, QUÊTES ════════════ */
  if (typeof profil.xp !== 'number') profil.xp = 0;          // « altitude » : mètres gravis, tous jeux confondus
  if (!profil.notions) profil.notions = {};                  // thème de question → { vues, justes }
  if (!profil.serie) profil.serie = { jour: '', n: 0 };      // jours d'affilée avec au moins une quête réussie
  if (M.CLASSES.indexOf(profil.classe) < 0) profil.classe = null;
  if (!profil.trophees) profil.trophees = {};                // succès obtenus : identifiant → jour
  var indiceMain = false;   // un indice a été demandé pour la main en cours
  var dernierGain = 0;      // altitude gagnée à la dernière étape (pour l'écran de bilan)

  var DESC_CLASSE = {
    '6e': 'Questions du gardien : multiples, diviseurs, critères de divisibilité, division euclidienne.',
    '5e': 'En plus de la 6ᵉ : nombres premiers, décompositions, plus grand diviseur commun, fractions à simplifier.',
    '4e': 'En plus de la 5ᵉ : carrés parfaits, racines carrées, puissances et théorème de Pythagore.',
    '3e': 'Tout le programme du collège, avec un accent sur ce qu\'on révise pour le brevet.'
  };
  function htmlChoixClasse(actuelle, action) {
    return '<div class="rayon-titre">Ta classe</div><div class="choix-classes">' + M.CLASSES.concat([null]).map(function (c) {
      var actif = (c || null) === (actuelle || null);
      return '<button type="button" class="choix-classe' + (actif ? ' actif' : '') + '" data-action="' + action + '" data-id="' + (c || '') + '" aria-pressed="' + actif + '">' +
        (c ? M.NOMS_CLASSES[c] : 'Toutes') + '</button>';
    }).join('') + '</div><p class="choix-desc court">' + typo(actuelle ? DESC_CLASSE[actuelle] :
      'Toutes les notions du collège, qui arrivent peu à peu au fil de l\'ascension.') + '</p>';
  }
  function texteConseil(id) {
    var d = M.COMPAGNONS[id];
    if (!d.notion) return '';
    return 'Fait travailler ' + d.notion + (d.classes.length ? ' · conseillé en ' + d.classes.map(function (c) { return M.NOMS_CLASSES[c]; }).join(' et ') : '');
  }

  function jourCle() { return M.codeDuJour().slice(4); }
  function veille(cle) {
    var d = new Date(+cle.slice(0, 4), +cle.slice(4, 6) - 1, +cle.slice(6, 8) - 1);
    return '' + d.getFullYear() + ('0' + (d.getMonth() + 1)).slice(-2) + ('0' + d.getDate()).slice(-2);
  }
  /* Les quêtes du jour (créées à la première visite de la journée) */
  function quetes() {
    var jour = jourCle(), cl = profil.classe || '', q = profil.quetes;
    var entamees = q && q.jour === jour && q.liste.some(function (x) { return x.n > 0; });
    if (!q || q.jour !== jour || (q.classe !== cl && !entamees)) {
      profil.quetes = { jour: jour, classe: cl, liste: M.quetesDuJour(jour, profil.classe), trio: false };
      sauverProfil();
    }
    return profil.quetes;
  }
  function serieEnCours() {
    var s = profil.serie, jour = jourCle();
    return s.n && (s.jour === jour || s.jour === veille(jour)) ? s.n : 0;
  }
  function gagnerXp(n) {
    if (!n) return;
    var avant = M.rangDe(profil.xp);
    profil.xp += n;
    var apres = M.rangDe(profil.xp);
    sauverProfil();
    if (apres.index > avant.index) {
      setTimeout(function () { annoncer(D.icone('trophee') + ' Nouveau rang : <b>' + apres.nom + '</b>'); son('debloque'); }, 1500);
    }
  }
  function noterNotion(theme, juste) {
    var s = profil.notions[theme] || (profil.notions[theme] = { vues: 0, justes: 0 });
    var avant = M.etoilesNotion(s.vues, s.justes);
    s.vues++; if (juste) s.justes++;
    sauverProfil();
    return M.etoilesNotion(s.vues, s.justes) - avant;
  }
  /* Tout ce qui se passe d'intéressant passe par ici : les quêtes avancent */
  function evenement(ev) {
    var q = quetes(), finies = M.avancerQuetes(q.liste, ev);
    finies.forEach(function (x, k) {
      gagnerXp(M.XP.quete);
      setTimeout(function () {
        annoncer(D.icone('etoile') + ' Quête réussie : ' + M.texteQuete(x).replace(/<\/?b>/g, '') + ' <b>+' + M.XP.quete + ' m</b>'); son('debloque');
      }, 500 + k * 900);
    });
    if (finies.length) {
      profil.nbQuetes = (profil.nbQuetes || 0) + finies.length;
      var jour = jourCle(), s = profil.serie;
      if (s.jour !== jour) { s.n = s.jour === veille(jour) ? s.n + 1 : 1; s.jour = jour; }
      if (!q.trio && q.liste.every(function (x) { return x.fait; })) {
        q.trio = true;
        profil.trios = (profil.trios || 0) + 1;
        gagnerXp(M.XP.trio);
        setTimeout(function () { annoncer(D.icone('trophee') + ' Les trois quêtes du jour ! <b>+' + M.XP.trio + ' m</b>'); }, 500 + finies.length * 900);
      }
    }
    sauverProfil();
    verifierSucces(ev, 500 + (finies.length + 1) * 900);
    return finies;
  }

  /* ── Succès ── */
  var ICONE_SUCCES = { cordees: 'corde', ascension: 'sommet', savoir: 'question', collection: 'carnet', regularite: 'calendrier' };
  function etatSucces() {
    var cordees = 0, bonnes = 0, p0 = resumeProfil();
    Object.keys(profil.combos).forEach(function (c) { cordees += profil.combos[c]; });
    var notes = M.THEMES_QUESTION.map(function (t) {
      var s = profil.notions[t.id];
      if (s) bonnes += s.justes;
      return s ? M.etoilesNotion(s.vues, s.justes) : 0;
    });
    var gagnes = {};
    Object.keys(profil.succes).forEach(function (k) { gagnes[k.split('|')[0]] = 1; });
    return {
      types: M.ORDRE_COMBOS.filter(function (c) { return c !== 'solo' && profil.combos[c]; }).length,
      cordees: cordees, parfaites: profil.parfaites || 0,
      rivaux: Object.keys(profil.rivaux), victoires: profil.record.victoires || 0,
      expedition: Object.keys(profil.succes).some(function (k) { return /\|expedition$/.test(k); }),
      etapeMax: profil.record.etape || 0, paquetsGagnes: Object.keys(gagnes).length, pieces: run ? run.pieces : 0,
      bonnes: bonnes, etoilesMax: Math.max.apply(null, notes), notionsEtoilees: notes.filter(function (n) { return n > 0; }).length,
      recrues: profil.recrutes.length, meteos: profil.meteos.length,
      legendaire: profil.recrutes.some(function (id) { return M.COMPAGNONS[id] && M.COMPAGNONS[id].rarete === 'legendaire'; }),
      paquets: M.ORDRE_PAQUETS.filter(function (id) { return M.paquetDebloque(id, p0); }).length,
      quetes: profil.nbQuetes || 0, trios: profil.trios || 0, serie: serieEnCours(),
      defis: Object.keys(profil.jour).filter(function (k) { return profil.jour[k].etapes >= 1; }).length,
      rang: M.rangDe(profil.xp).index
    };
  }
  function verifierSucces(ev, delai) {
    var neufs = M.nouveauxSucces(etatSucces(), ev, profil.trophees);
    if (!neufs.length) return;
    neufs.forEach(function (id, k) {
      profil.trophees[id] = jourCle();
      gagnerXp(M.XP_SUCCES);
      var s = M.SUCCES.filter(function (x) { return x.id === id; })[0];
      setTimeout(function () { annoncer(D.icone('trophee') + ' Succès : <b>' + s.nom + '</b> +' + M.XP_SUCCES + ' m'); son('debloque'); }, (delai || 900) + k * 900);
    });
    sauverProfil();
  }
  function htmlSucces() {
    var n = M.SUCCES.filter(function (s) { return profil.trophees[s.id]; }).length;
    var h = '<p>' + typo('Tu as obtenu <b>' + n + ' succès sur ' + M.SUCCES.length + '</b>. Chacun vaut +' + M.XP_SUCCES + ' m d\'altitude.') + '</p>';
    Object.keys(M.CATEGORIES_SUCCES).forEach(function (cat) {
      h += '<div class="progres-classe">' + M.CATEGORIES_SUCCES[cat] + '</div><div class="succes-grille">' +
        M.SUCCES.filter(function (s) { return s.cat === cat; }).map(function (s) {
          var ok = !!profil.trophees[s.id];
          return '<div class="succes' + (ok ? ' obtenu' : '') + '"><i class="medaille">' + D.icone(ok ? ICONE_SUCCES[cat] : 'cadenas') + '</i><div><b>' + s.nom + '</b><small>' + typo(s.desc) + '</small></div></div>';
        }).join('') + '</div>';
    });
    return h;
  }

  function htmlEtoiles(n) {
    return '<span class="etoiles" role="img" aria-label="' + n + ' étoile' + (n > 1 ? 's' : '') + ' sur 3">' + [0, 1, 2].map(function (i) {
      return '<i' + (i < n ? ' class="pleine"' : '') + '>' + D.icone('etoile') + '</i>';
    }).join('') + '</span>';
  }
  function htmlRang() {
    var r = M.rangDe(profil.xp);
    return '<span class="rang-nom">' + D.icone('sommet') + ' ' + r.nom + '</span>' +
      '<span class="rang-barre"><i style="width:' + Math.max(3, Math.round(r.part * 100)) + '%"></i></span>' +
      '<span class="rang-alt">' + nb(r.xp) + ' m' + (r.suivant ? ' · ' + r.suivant.nom + ' à ' + nb(r.suivant.xp) + ' m' : ' · rang le plus haut') + '</span>';
  }
  function htmlAltitude() {
    return '<div class="altitude">' + (dernierGain ? '<b class="gain-alt">+' + dernierGain + ' m d\'altitude</b>' : '') + '<div class="rang">' + htmlRang() + '</div></div>';
  }
  function htmlQuetes() {
    var q = quetes(), faites = q.liste.filter(function (x) { return x.fait; }).length, serie = serieEnCours();
    return '<div class="quetes-tete"><span>' + D.icone('etoile') + ' Quêtes du jour</span><small>' + faites + ' / 3' +
      (serie > 1 ? ' · ' + serie + ' jours d\'affilée' : '') + '</small></div>' +
      q.liste.map(function (x) {
        return '<div class="quete' + (x.fait ? ' faite' : '') + '"><i class="coche" aria-hidden="true">' + (x.fait ? '✓' : '') + '</i><span>' + typo(M.texteQuete(x)) + '</span><b>' +
          (x.fait ? 'réussie' : nb(x.n) + ' / ' + nb(x.cible)) + '</b></div>';
      }).join('') +
      '<div class="quetes-pied">' + (q.trio ? typo('Les trois sont réussies, bravo ! De nouvelles quêtes t\'attendent demain.') :
        'Chaque quête : +' + M.XP.quete + ' m d\'altitude. Les trois : +' + M.XP.trio + ' m de plus.') + '</div>';
  }

  /* ════════════ L'ENTRAÎNEMENT DU GARDIEN ════════════ */
  var entr = null;
  function themeDe(id) { return M.THEMES_QUESTION.filter(function (t) { return t.id === id; })[0]; }
  function ouvrirEntrainement() {
    entr = null;
    var cl = profil.classe || null;
    var h = '<div class="sur-titre">Révisions</div><h2>L\'entraînement du gardien</h2>' +
      '<div class="entr-intro"><div class="question-gardien">' + D.gardien() + '</div><p>' +
      typo('Dix questions sur la notion de ton choix, avec la correction à chaque fois. Chaque bonne réponse vaut <b>+' + M.XP.entrainement + ' m</b> d\'altitude, et les notions bien maîtrisées gagnent des étoiles.') + '</p></div>' +
      htmlChoixClasse(cl, 'entr-classe') +
      '<div class="rayon-titre">Choisis une notion</div><div class="entr-notions">' +
      '<button type="button" class="entr-notion melange" data-action="entr-lancer" data-theme=""><b>Mélange</b><small>Un peu de tout</small></button>' +
      M.themesDe(cl).map(function (t) {
        var s = profil.notions[t.id] || { vues: 0, justes: 0 };
        return '<button type="button" class="entr-notion" data-action="entr-lancer" data-theme="' + t.id + '"><b>' + t.notion + '</b><small>' +
          M.NOMS_CLASSES[t.classe] + (s.vues ? ' · ' + s.justes + '/' + s.vues + ' justes' : '') + '</small>' + htmlEtoiles(M.etoilesNotion(s.vues, s.justes)) + '</button>';
      }).join('') + '</div>' +
      '<div class="fenetre-pied"><button class="btn fantome" type="button" data-action="fermer">Fermer</button></div>';
    ouvrir(h, { large: true, garde: true });
  }
  function lancerEntrainement(theme) {
    entr = { theme: theme || null, i: 0, total: 10, justes: 0, gain: 0, etoiles: 0, vus: {}, q: null,
      rng: M.generateur((Date.now() ^ Math.floor(Math.random() * 4294967296)) >>> 0) };
    questionEntr();
  }
  function questionEntr() {
    var q, essais = 0;
    do { q = M.questionLibre(entr.theme, entr.rng, profil.classe || null); essais++; } while (entr.vus[q.enonce] && essais < 15);
    entr.vus[q.enonce] = 1; entr.q = q;
    afficherEntr();
  }
  function afficherEntr() {
    var q = entr.q, repondu = q.reponse != null, juste = repondu && q.reponse === q.bonne, fin = entr.i + 1 >= entr.total;
    var h = '<div class="sur-titre">Entraînement · ' + q.notion + '</div><h2>Question ' + (entr.i + 1) + ' sur ' + entr.total + '</h2>' +
      '<div class="entr-barre"><i style="width:' + Math.round(100 * (entr.i + (repondu ? 1 : 0)) / entr.total) + '%"></i></div>' +
      '<div class="question entr' + (repondu ? (juste ? ' juste' : ' faux') : '') + '"><div class="question-corps">' +
      '<div class="question-enonce">' + typo(q.enonce) + '</div><div class="reponses">';
    q.choix.forEach(function (c, i) {
      var cl = repondu ? (i === q.bonne ? ' bonne' : (i === q.reponse ? ' erreur' : ' eteinte')) : '';
      h += '<button class="reponse' + cl + '" type="button" data-action="entr-repondre" data-i="' + i + '"' + (repondu ? ' disabled' : '') + '>' + c + '</button>';
    });
    h += '</div>' + (repondu ? '<div class="question-suite">' + (juste ? '<b class="ok">Bravo !</b> ' : '<b class="ko">Pas tout à fait.</b> ') + typo(q.explication) + '</div>' : '') + '</div></div>' +
      '<div class="fenetre-pied"><span class="entr-score">' + pluriel(entr.justes, 'bonne') + ' ' + (entr.justes > 1 ? 'réponses' : 'réponse') + '</span>' +
      '<button class="btn fantome" type="button" data-action="entrainement">Arrêter</button>' +
      (repondu ? '<button class="btn" type="button" data-action="entr-suite">' + (fin ? 'Voir le résultat' : 'Question suivante') + '</button>' : '') + '</div>';
    ouvrir(h, { fixe: true });
  }
  function repondreEntr(i) {
    var q = entr && entr.q;
    if (!q || q.reponse != null || !(i >= 0 && i < q.choix.length)) return;
    q.reponse = i;
    var juste = i === q.bonne;
    entr.etoiles += Math.max(0, noterNotion(q.theme, juste));
    if (juste) { entr.justes++; entr.gain += M.XP.entrainement; gagnerXp(M.XP.entrainement); }
    son(juste ? 'bonne' : 'mauvaise');
    evenement({ t: 'question', juste: juste });
    afficherEntr();
  }
  function suiteEntr() {
    if (!entr || !entr.q || entr.q.reponse == null) return;
    entr.i++;
    if (entr.i >= entr.total) finEntr(); else questionEntr();
  }
  function finEntr() {
    var n = entr.justes, t = entr.theme && themeDe(entr.theme), s = t && profil.notions[t.id];
    evenement({ t: 'entrainement', note: n });
    var mot = n === entr.total ? 'Sans faute !' : n >= 8 ? 'Très solide.' : n >= 5 ? 'C\'est en bonne voie.' : 'Encore un peu d\'entraînement…';
    var phrase = n >= 8 ? 'Cette notion est bien installée. Tu peux en essayer une autre, ou viser le sans-faute.' :
      n >= 5 ? 'Relis les corrections des questions ratées : la prochaine série sera meilleure.' :
        'Pas d\'inquiétude : c\'est en se trompant qu\'on apprend. Lis bien chaque correction, puis recommence.';
    if (n >= 8) { confettis(n === entr.total ? 70 : 35); son('victoire'); }
    var h = '<div class="sur-titre">Entraînement · ' + (t ? t.notion : 'Mélange') + '</div><h2>' + mot + '</h2>' +
      '<div class="entr-note"><b>' + n + '</b><span>/ ' + entr.total + '</span></div>' +
      '<p>' + typo(phrase) + '</p>' +
      (s ? '<div class="lignes"><div><span>Ta maîtrise de la notion (' + s.justes + ' justes sur ' + s.vues + ')</span>' + htmlEtoiles(M.etoilesNotion(s.vues, s.justes)) + '</div></div>' : '') +
      (entr.etoiles ? '<div class="encart sac">' + D.icone('etoile') + ' ' + typo(entr.etoiles > 1 ? 'Tu as gagné ' + entr.etoiles + ' étoiles de maîtrise !' : 'Tu as gagné une étoile de maîtrise !') + '</div>' : '') +
      '<div class="altitude">' + (entr.gain ? '<b class="gain-alt">+' + entr.gain + ' m d\'altitude</b>' : '') + '<div class="rang">' + htmlRang() + '</div></div>' +
      '<div class="fenetre-pied"><button class="btn fantome" type="button" data-action="fermer">Fermer</button>' +
      '<button class="btn second" type="button" data-action="entrainement">Autre notion</button>' +
      '<button class="btn" type="button" data-action="entr-lancer" data-theme="' + (entr.theme || '') + '">Recommencer</button></div>';
    entr.q = null;
    ouvrir(h, { fixe: true });
    majTitre();
  }

  /* Onglet « Mes progrès » du carnet */
  function htmlProgres() {
    var h = '<div class="progres-rang"><div class="rang grand">' + htmlRang() + '</div><p>' +
      typo('Ton <b>altitude</b> monte à chaque étape franchie, à chaque bonne réponse au gardien et à chaque quête réussie. Elle ne redescend jamais.') + '</p></div>';
    h += '<div class="quetes dans-carnet">' + htmlQuetes() + '</div>';
    h += '<h3>Les notions</h3><p>' + typo('Une étoile : 5 réponses et 60 % de réussite. Deux : 10 réponses et 75 %. Trois : 20 réponses et 90 %.') + '</p><div class="progres-notions">';
    M.CLASSES.forEach(function (cl) {
      var themes = M.THEMES_QUESTION.filter(function (t) { return t.classe === cl; });
      if (!themes.length) return;
      h += '<div class="progres-classe">' + M.NOMS_CLASSES[cl] + '</div>';
      themes.forEach(function (t) {
        var s = profil.notions[t.id] || { vues: 0, justes: 0 };
        h += '<div class="progres-notion"><span class="pn-nom">' + t.notion + '</span>' + htmlEtoiles(M.etoilesNotion(s.vues, s.justes)) +
          '<span class="pn-score">' + (s.vues ? s.justes + ' / ' + s.vues : 'pas encore vue') + '</span>' +
          '<button class="btn fin second" type="button" data-action="entr-lancer" data-theme="' + t.id + '">S\'entraîner</button></div>';
      });
    });
    h += '</div>';
    var puces = M.ORDRE_COMBOS.filter(function (c) { return c !== 'solo' && profil.combos[c]; }).map(function (c) {
      return '<span class="puce">' + M.COMBOS[c].nom + ' × ' + profil.combos[c] + '</span>';
    });
    if (puces.length) h += '<h3>Tes cordées, toutes parties confondues</h3><div class="bilan-puces">' + puces.join('') + '</div>';
    var r = profil.record;
    h += '<h3>Tes records</h3><div class="lignes">' +
      '<div><span>Meilleure ascension</span><b>' + (r.parties ? 'étape ' + Math.min(r.etape, M.NB_ETAPES) + ' / ' + M.NB_ETAPES : '—') + '</b></div>' +
      '<div><span>Toit des Nombres atteint</span><b>' + (r.victoires || 0) + ' fois</b></div>' +
      '<div><span>Meilleure cordée</span><b>' + (r.meilleure ? nb(r.meilleure) + ' points' : '—') + '</b></div>' +
      '<div><span>Rivaux battus</span><b>' + Object.keys(profil.rivaux).length + ' / ' + Object.keys(M.RIVAUX).length + '</b></div>' +
      '<div><span>Mathématiciens recrutés</span><b>' + profil.recrutes.length + ' / ' + Object.keys(M.COMPAGNONS).length + '</b></div>' +
      '<div><span>Succès</span><b>' + Object.keys(profil.trophees).length + ' / ' + M.SUCCES.length + '</b></div></div>';
    return h;
  }
  var calme = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function pause(ms) {
    var k = (profil.vite ? 0.55 : 1) * (accelere ? 0.3 : 1) * (calme ? 0.4 : 1);
    return new Promise(function (r) { setTimeout(r, ms * k); });
  }

  /* ════════════ SONS (petit synthétiseur, aucun fichier) ════════════
     Chaque son est fait de quelques « voix » : oscillateur → filtre → enveloppe.
     Tout passe par un compresseur (jamais de saturation) et une réverbération
     légère, pour un rendu doux même sur les haut-parleurs d'une tablette. */
  var audio = null, sortie = null;
  function brancher(ctx) {
    var maitre = ctx.createGain(), comp = ctx.createDynamicsCompressor(), echo = ctx.createGain();
    maitre.gain.value = 2.3;
    comp.threshold.value = -14; comp.knee.value = 14; comp.ratio.value = 8; comp.attack.value = 0.004; comp.release.value = 0.22;
    var n = Math.floor(ctx.sampleRate * 1.3), salle = ctx.createBuffer(2, n, ctx.sampleRate);
    for (var c = 0; c < 2; c++) {
      var d = salle.getChannelData(c);
      for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3.4);
    }
    var rev = ctx.createConvolver(); rev.buffer = salle;
    echo.gain.value = 0.14;
    maitre.connect(comp); maitre.connect(rev); rev.connect(echo); echo.connect(comp); comp.connect(ctx.destination);
    var nbr = Math.floor(ctx.sampleRate * 0.6), bruit = ctx.createBuffer(1, nbr, ctx.sampleRate), db = bruit.getChannelData(0);
    for (var j = 0; j < nbr; j++) db[j] = Math.random() * 2 - 1;
    return { ctx: ctx, entree: maitre, bruit: bruit };
  }
  /* Une voix : o = { f, dur, vol, quand, type, att, filtre, glisse } */
  function voix(s, o) {
    if (o.f > 11000) return;
    var ctx = s.ctx, t = ctx.currentTime + (o.quand || 0) + 0.006, dur = o.dur || 0.15, vol = o.vol || 0.1;
    var osc = ctx.createOscillator(), g = ctx.createGain();
    osc.type = o.type || 'sine';
    osc.frequency.setValueAtTime(o.f, t);
    if (o.glisse) osc.frequency.exponentialRampToValueAtTime(o.f * o.glisse, t + dur);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + (o.att || 0.006));
    g.gain.exponentialRampToValueAtTime(0.0006, t + dur);
    g.gain.linearRampToValueAtTime(0, t + dur + 0.02);
    if (o.filtre) {
      var fl = ctx.createBiquadFilter();
      fl.type = 'lowpass'; fl.Q.value = 0.7;
      fl.frequency.setValueAtTime(o.filtre, t);
      fl.frequency.exponentialRampToValueAtTime(Math.max(180, o.filtre * 0.35), t + dur);
      osc.connect(fl); fl.connect(g);
    } else osc.connect(g);
    g.connect(s.entree);
    osc.start(t); osc.stop(t + dur + 0.05);
  }
  /* Un souffle : bruit filtré (cartes qui glissent, vent) */
  function souffle(s, o) {
    var ctx = s.ctx, t = ctx.currentTime + (o.quand || 0) + 0.006, dur = o.dur || 0.08, f = o.f || 2400;
    var src = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain();
    src.buffer = s.bruit; src.loop = true;
    fl.type = 'bandpass'; fl.Q.value = o.q || 0.8;
    fl.frequency.setValueAtTime(f, t);
    if (o.glisse) fl.frequency.exponentialRampToValueAtTime(f * o.glisse, t + dur);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(o.vol || 0.08, t + (o.att || 0.01));
    g.gain.exponentialRampToValueAtTime(0.0006, t + dur);
    src.connect(fl); fl.connect(g); g.connect(s.entree);
    src.start(t, Math.random() * 0.4); src.stop(t + dur + 0.04);
  }
  /* Trois timbres : lame de marimba, clochette, cuivre doux */
  function maillet(s, f, quand, vol, dur) {
    vol = vol || 0.16;
    voix(s, { f: f, dur: dur || 0.28, vol: vol, quand: quand, att: 0.004 });
    voix(s, { f: f * 4, dur: 0.07, vol: vol * 0.25, quand: quand, att: 0.002 });
  }
  function cloche(s, f, quand, vol, dur) {
    vol = vol || 0.09; dur = dur || 0.5;
    voix(s, { f: f, dur: dur, vol: vol, quand: quand });
    voix(s, { f: f * 2.76, dur: dur * 0.55, vol: vol * 0.3, quand: quand });
    voix(s, { f: f * 5.4, dur: dur * 0.3, vol: vol * 0.12, quand: quand });
  }
  function cuivre(s, f, quand, vol, dur) {
    vol = vol || 0.07; dur = dur || 0.3;
    voix(s, { f: f, dur: dur, vol: vol, quand: quand, type: 'sawtooth', filtre: 2600, att: 0.018 });
    voix(s, { f: f * 1.006, dur: dur, vol: vol * 0.7, quand: quand, type: 'triangle', att: 0.018 });
  }
  var GAMME = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26, 28, 31];
  function hauteur(i) { return Math.pow(2, GAMME[Math.min(i || 0, GAMME.length - 1)] / 12); }
  var DO = 523.25, RE = 587.33, MI = 659.25, SOL = 783.99, LA = 880, DO2 = 1046.5;

  function jouerSon(s, nom, i) {
    var h = 392 * hauteur(i);
    switch (nom) {
      case 'select': maillet(s, SOL, 0, 0.1, 0.13); break;
      case 'deselect': maillet(s, DO, 0, 0.08, 0.11); break;
      case 'clic': voix(s, { f: 1250, dur: 0.05, vol: 0.09 }); break;
      case 'pose': souffle(s, { f: 2000, dur: 0.09, vol: 0.1, glisse: 0.45 }); voix(s, { f: 150, dur: 0.07, vol: 0.07, glisse: 0.6 }); break;
      case 'base': voix(s, { f: 196, dur: 0.34, vol: 0.14, type: 'triangle', filtre: 900 }); voix(s, { f: 392, dur: 0.24, vol: 0.06 }); break;
      case 'carte': maillet(s, h, 0, 0.17); break;
      case 'coef': cloche(s, h * 2, 0, 0.075, 0.42); break;
      case 'fois': cuivre(s, h, 0, 0.07, 0.2); cuivre(s, h * 1.5, 0.08, 0.08, 0.34); cloche(s, h * 3, 0.08, 0.04, 0.4); break;
      case 'neutre': voix(s, { f: 135, dur: 0.17, vol: 0.14, type: 'triangle', glisse: 0.6, filtre: 520 }); break;
      case 'total': [DO, MI, SOL].forEach(function (f, k) { maillet(s, f, k * 0.07, 0.15, 0.42); }); cloche(s, DO2, 0.21, 0.07, 0.8); break;
      case 'gros':
        voix(s, { f: 110, dur: 0.55, vol: 0.2, glisse: 0.5 }); souffle(s, { f: 500, dur: 0.4, vol: 0.06, glisse: 0.3, q: 0.5 });
        [DO, MI, SOL, DO2].forEach(function (f, k) { maillet(s, f, k * 0.06, 0.15, 0.5); }); cloche(s, DO2 * 1.5, 0.24, 0.07, 1); break;
      case 'victoire':
        [DO, MI, SOL, DO2].forEach(function (f, k) { maillet(s, f, k * 0.1, 0.15, 0.45); cuivre(s, f / 2, k * 0.1, 0.035, 0.22); });
        [DO, MI, SOL, DO2].forEach(function (f) { cloche(s, f, 0.44, 0.045, 1.1); }); break;
      case 'sommet':
        [DO, MI, SOL, DO2, SOL, DO2, MI * 2, SOL * 2].forEach(function (f, k) { maillet(s, f, k * 0.11, 0.15, 0.5); cuivre(s, f / 2, k * 0.11, 0.04, 0.24); });
        [DO, MI, SOL, DO2, MI * 2].forEach(function (f) { cloche(s, f, 0.95, 0.045, 1.6); cuivre(s, f / 2, 0.95, 0.03, 1.1); }); break;
      case 'defaite': [LA / 2, 349.23, 293.66, 220].forEach(function (f, k) { voix(s, { f: f, dur: 0.5, vol: 0.12, quand: k * 0.2, type: 'triangle', filtre: 1100, att: 0.02 }); }); break;
      case 'piece': voix(s, { f: 1975.5, dur: 0.09, vol: 0.07 }); voix(s, { f: 2637, dur: 0.34, vol: 0.075, quand: 0.07 }); break;
      case 'achat': souffle(s, { f: 1400, dur: 0.1, vol: 0.07, glisse: 2 }); maillet(s, DO / 2, 0.02, 0.13, 0.2); voix(s, { f: 1975.5, dur: 0.09, vol: 0.06, quand: 0.1 }); voix(s, { f: 2637, dur: 0.36, vol: 0.07, quand: 0.17 }); break;
      case 'echange': souffle(s, { f: 2600, dur: 0.11, vol: 0.1, glisse: 0.5 }); souffle(s, { f: 1700, dur: 0.14, vol: 0.09, glisse: 1.9, quand: 0.11 }); break;
      case 'erreur': voix(s, { f: 196, dur: 0.1, vol: 0.11, type: 'triangle', filtre: 700 }); voix(s, { f: 155.56, dur: 0.16, vol: 0.11, type: 'triangle', filtre: 700, quand: 0.1 }); break;
      case 'indice': [MI * 2, SOL * 2, DO2 * 2].forEach(function (f, k) { cloche(s, f, k * 0.07, 0.05, 0.45); }); break;
      case 'bonne': maillet(s, MI, 0, 0.14, 0.2); maillet(s, LA, 0.09, 0.14, 0.2); maillet(s, DO2 * 1.26, 0.18, 0.15, 0.5); cloche(s, DO2 * 2.52, 0.18, 0.04, 0.6); break;
      case 'mauvaise': voix(s, { f: 311.13, dur: 0.22, vol: 0.11, type: 'triangle', filtre: 900 }); voix(s, { f: 233.08, dur: 0.34, vol: 0.11, type: 'triangle', filtre: 900, quand: 0.16 }); break;
      case 'debloque': [SOL, DO2, MI * 2, SOL * 2, DO2 * 2].forEach(function (f, k) { cloche(s, f, k * 0.06, 0.055, 0.7); }); break;
      case 'rival':
        voix(s, { f: 73.42, dur: 1.1, vol: 0.17, type: 'sawtooth', filtre: 700, att: 0.03 }); voix(s, { f: 110, dur: 1.1, vol: 0.08, type: 'triangle', att: 0.03 });
        voix(s, { f: 69.3, dur: 1.2, vol: 0.17, type: 'sawtooth', filtre: 700, att: 0.03, quand: 0.5 }); voix(s, { f: 103.83, dur: 1.2, vol: 0.08, type: 'triangle', att: 0.03, quand: 0.5 });
        voix(s, { f: 90, dur: 0.4, vol: 0.2, glisse: 0.5 }); voix(s, { f: 90, dur: 0.4, vol: 0.2, glisse: 0.5, quand: 0.5 });
        cloche(s, RE / 2, 1, 0.06, 1.2); break;
    }
  }
  function son(nom, i) {
    if (!profil.son) return;
    try {
      if (!audio) { audio = new (window.AudioContext || window.webkitAudioContext)(); sortie = brancher(audio); }
      if (audio.state === 'suspended') audio.resume();
      jouerSon(sortie, nom, i);
    } catch (e) {}
  }
  /* Pour les essais : calcule un son hors ligne et mesure son niveau */
  function mesurerSon(nom, i) {
    var Hors = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    var ctx = new Hors(2, 44100 * 3, 44100);
    jouerSon(brancher(ctx), nom, i);
    return ctx.startRendering().then(function (tampon) {
      var d = tampon.getChannelData(0), pic = 0, carre = 0, fin = 0;
      for (var k = 0; k < d.length; k++) { var a = Math.abs(d[k]); if (a > pic) pic = a; carre += a * a; if (a > 0.002) fin = k; }
      return { pic: pic, rms: Math.sqrt(carre / Math.max(1, fin)), duree: fin / 44100 };
    });
  }

  /* ════════════ BRIQUES D'AFFICHAGE ════════════ */
  var GEMMES = { renforcee: D.icone('renfort'), brillante: D.icone('polissage'), cristal: D.icone('cristal'), doree: D.icone('piece') };
  var NOMS_COURTS = {
    germain: 'Germain', noether: 'Noether', lovelace: 'Lovelace', johnson: 'Johnson', chatelet: 'Du Châtelet', khwarizmi: 'Khwârizmî',
    bernoulli: 'J. Bernoulli', kovalevskaia: 'Kovalevskaïa', agnesi: 'Agnesi', hopper: 'Hopper', lucas: 'É. Lucas', khayyam: 'Khayyâm',
    franklin: 'R. Franklin', curie: 'Marie Curie',
    zuchongzhi: 'Zu Chongzhi', nightingale: 'Nightingale', vaughan: 'D. Vaughan', rice: 'M. Rice', wangzhenyi: 'Wang Zhenyi',
    robinson: 'J. Robinson', somerville: 'Somerville', devi: 'S. Devi', vonneumann: 'Von Neumann', lobatchevski: 'Lobatchevski',
    chen: 'Chen Jingrun', wu: 'C.-S. Wu', carver: 'G. W. Carver', chandrasekhar: 'Chandrasekhar', alhazen: 'Alhazen',
    hodgkin: 'D. Hodgkin', mcclintock: 'McClintock', payne: 'C. Payne', meitner: 'L. Meitner', maathai: 'W. Maathai'
  };
  function trait(d) {
    return '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';
  }
  /* Finitions des compagnons : la petite gemme posée sur leur carte */
  var GEMMES_FIN = {
    renforcee: GEMMES.renforcee, brillante: GEMMES.brillante, cristal: GEMMES.cristal, doree: GEMMES.doree,
    plume: trait('<path d="M20 4C12 4 7 8 6 15l-2 5"/><path d="M20 4c0 8-4 12-11 12"/><path d="M6 15l7-7"/>')
  };
  var NUAGE = '<path d="M7 17h10a3.5 3.5 0 0 0 .4-7A5 5 0 0 0 8 9.2 3.9 3.9 0 0 0 7 17z"/>';
  var ICONES_METEO = {
    soleil: trait('<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"/>'),
    eclaircie: trait('<circle cx="8" cy="8" r="3"/><path d="M8 2.5v1.3M2.5 8h1.3M4.1 4.1l.9.9M11.9 4.1l-.9.9"/><path d="M9 19h8.5a3 3 0 0 0 .3-6 4.3 4.3 0 0 0-8.1-.6A3.4 3.4 0 0 0 9 19z"/>'),
    brouillard: trait('<path d="M3 8c3-2 5 2 8 0s5-2 8 0M3 13c3-2 5 2 8 0s5-2 8 0M5 18c2.500-1.700 4.500 1.700 7 0s4.500-1.700 7 0"/>'),
    vent: trait('<path d="M3 9h10a2.500 2.500 0 1 0-2.500-2.500M3 13h15a2.500 2.500 0 1 1-2.500 2.500M3 17h7"/>'),
    verglas: trait('<path d="M12 3l7 9-7 9-7-9z"/><path d="M5 12h14M12 3l-2.500 9 2.500 9M12 3l2.500 9-2.500 9"/>'),
    neige: trait('<path d="M12 2.500v19M3.800 7.250l16.400 9.500M20.200 7.250l-16.400 9.500M9.500 4.500L12 7l2.500-2.500M9.500 19.500L12 17l2.500 2.500"/>'),
    orage: trait('<path d="M7 15.500a3.800 3.800 0 0 1 1-7.400 5 5 0 0 1 9.400.900 3.400 3.400 0 0 1 .600 6.500"/><path d="M12.500 11.500l-3 5h4l-2.500 5"/>'),
    rafales: trait('<path d="M3 8h9a3 3 0 1 0-3-3M3 12h14a3 3 0 1 1-3 3M3 16h6a2 2 0 1 1-2 2"/>')
  };
  function iconeMeteo(id) { return ICONES_METEO[id] || trait(NUAGE); }
  function guideActif() { return !!(run && profil.guide && M.DIFFICULTES[run.difficulte].guide); }

  /* Repère affiché sur les cartes en mode Randonnée */
  function etiquette(n) {
    if (M.estCarre(n)) return { t: Math.round(Math.sqrt(n)) + '²', c: 'carre', nom: 'carré parfait' };
    if (M.estPremier(n)) return { t: 'P', c: 'premier', nom: 'nombre premier' };
    if (M.CUBES.indexOf(n) >= 0) return { t: Math.round(Math.cbrt(n)) + '³', c: 'cube', nom: 'cube parfait' };
    return null;
  }
  function cartesAnnotees() { return !!(run && M.DIFFICULTES[run.difficulte].annote && !(run.manche && run.phase === 'jeu' && M.rivalActif(run).aveugle)); }

  function htmlCarte(c, classes, balise, annote) {
    var b = c.bonus ? M.BONUS_CARTE[c.bonus] : null, e = annote ? etiquette(c.n) : null;
    balise = balise || 'button';
    return '<' + balise + (balise === 'button' ? ' type="button"' : '') +
      ' class="carte' + (c.bonus ? ' b-' + c.bonus : '') + (classes ? ' ' + classes : '') + '"' +
      (c.uid ? ' data-uid="' + c.uid + '"' : '') + ' data-n="' + c.n + '"' +
      ' aria-label="Carte ' + c.n + (b ? ', ' + b.nom.toLowerCase() : '') + (e ? ', ' + e.nom : '') + '">' +
      '<span class="coin">' + c.n + '</span><span class="num">' + c.n + '</span><span class="coin bas">' + c.n + '</span>' +
      (b ? '<span class="gemme">' + GEMMES[c.bonus] + '</span>' : '') +
      (e ? '<span class="etiq e-' + e.c + '">' + e.t + '</span>' : '') +
      '</' + balise + '>';
  }

  function htmlCompagnon(id, o) {
    o = o || {};
    var d = M.COMPAGNONS[id], fin = o.fin && M.FINITIONS[o.fin] ? o.fin : null;
    return '<button type="button" class="compagnon r-' + d.rarete + (fin ? ' f-' + fin : '') + (o.classe ? ' ' + o.classe : '') + '" data-comp="' + id + '"' +
      (o.slot != null ? ' data-slot="' + o.slot + '"' : '') + (o.offre != null ? ' data-offre="' + o.offre + '"' : '') +
      ' aria-label="' + d.nom + (fin ? ', ' + M.nomFinition(id, fin).toLowerCase() : '') + '">' +
      D.portrait(id) + '<span class="cnom">' + (NOMS_COURTS[id] || d.nom) + '</span>' +
      (fin ? '<span class="finition">' + GEMMES_FIN[fin] + '</span>' : '') + '</button>';
  }
  function htmlFinition(id, fin) {
    var d = M.FINITIONS[fin];
    return d ? '<span class="puce-fin f-' + fin + '">' + GEMMES_FIN[fin] + ' ' + M.nomFinition(id, fin) + '</span> ' + typo(d.effet) + '.' : '';
  }

  function htmlRival(id, o) {
    o = o || {};
    var r = M.RIVAUX[id];
    return '<button type="button" class="compagnon rival' + (o.classe ? ' ' + o.classe : '') + '" data-rival="' + id + '" aria-label="' + r.nom + '">' +
      D.portrait(id) + '<span class="cnom">' + (NOMS_COURTS[id] || r.nom) + '</span>' +
      (o.battu ? '<i class="battu" title="Déjà battu">' + D.icone('drapeau') + '</i>' : '') + '</button>';
  }
  function htmlDiscipline(r) { return '<span class="discipline">' + D.icone(r.discipline) + ' ' + M.DISCIPLINES[r.discipline] + '</span>'; }

  /* Petit bandeau d'annonce en haut de l'écran */
  /* Bandeaux d'annonce : trois à l'écran au plus, les suivants attendent leur tour */
  var fileAnnonces = [];
  function annoncer(html) {
    var zone = $('annonces');
    if (zone.children.length >= 3) { fileAnnonces.push(html); return; }
    var t = document.createElement('div');
    t.className = 'annonce';
    t.innerHTML = html;
    zone.appendChild(t);
    setTimeout(function () { t.classList.add('part'); }, 3600);
    setTimeout(function () { t.remove(); if (fileAnnonces.length) annoncer(fileAnnonces.shift()); }, 4100);
  }
  function verifierDeblocages() {
    var p = resumeProfil(), neufs = [];
    M.ORDRE_PAQUETS.forEach(function (id) {
      if (M.PAQUETS[id].deblocage && profil.debloques.indexOf(id) < 0 && M.paquetDebloque(id, p)) { profil.debloques.push(id); neufs.push(id); }
    });
    if (!neufs.length) return;
    sauverProfil();
    neufs.forEach(function (id, k) {
      setTimeout(function () { annoncer(D.icone('etoile') + ' Nouveau paquet de départ : <b>' + M.PAQUETS[id].nom + '</b>'); son('debloque'); }, 900 + k * 700);
    });
  }

  function rejouerAnim(el, classe) {
    if (!el) return;
    el.classList.remove(classe);
    void el.offsetWidth;
    el.classList.add(classe);
  }

  function flotter(el, texte, classe, rang) {
    if (!el) return;
    var r = el.getBoundingClientRect(), d = document.createElement('div');
    d.className = 'flot ' + classe;
    d.innerHTML = texte;
    d.style.left = (r.left + r.width / 2) + 'px';
    var haut = el.classList.contains('compagnon') ? r.top + r.height * 0.62 : r.top;
    d.style.top = Math.max(70, haut - (rang || 0) * 24) + 'px';
    $('flottants').appendChild(d);
    setTimeout(function () { d.remove(); }, 900);
  }

  function rects(selecteur) {
    var r = {};
    document.querySelectorAll(selecteur).forEach(function (el) { r[el.dataset.uid] = el.getBoundingClientRect(); });
    return r;
  }
  /* Glissement des cartes de leur ancienne place vers la nouvelle */
  function glisser(avant, selecteur) {
    document.querySelectorAll(selecteur).forEach(function (el) {
      var a = avant[el.dataset.uid];
      if (!a) return;
      var b = el.getBoundingClientRect(), dx = a.left - b.left, dy = a.top - b.top;
      if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return;
      el.style.transition = 'none';
      el.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
      void el.offsetWidth;
      el.style.transition = 'transform .34s cubic-bezier(.2,.8,.2,1)';
      el.style.transform = '';
      setTimeout(function () { el.style.transition = ''; }, 360);
    });
  }

  function compter(el, de, a, ms) {
    return new Promise(function (fin) {
      var t0 = null;
      function pas(t) {
        if (t0 === null) t0 = t;
        var p = Math.min(1, (t - t0) / ms);
        el.textContent = nb(de + (a - de) * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(pas); else fin();
      }
      requestAnimationFrame(pas);
    });
  }

  function confettis(nombre) {
    if (calme) return;
    var z = document.createElement('div'), couleurs = ['#ffd77a', '#58d6bd', '#ff7d6e', '#b58bf0', '#fff'];
    z.className = 'confettis';
    for (var i = 0; i < nombre; i++) {
      var c = document.createElement('i');
      c.style.left = (Math.random() * 100) + '%';
      c.style.background = couleurs[i % couleurs.length];
      c.style.animationDuration = (1.6 + Math.random() * 1.6) + 's';
      c.style.animationDelay = (Math.random() * 0.5) + 's';
      z.appendChild(c);
    }
    document.body.appendChild(z);
    setTimeout(function () { z.remove(); }, 4000);
  }

  /* ════════════ FENÊTRES ════════════ */
  function ouvrir(html, o) {
    o = o || {};
    var f = $('fenetre'), haut = o.garde ? f.scrollTop : 0;
    f.className = 'fenetre' + (o.large ? ' large' : '') + (o.classe ? ' ' + o.classe : '');
    f.innerHTML = (o.fixe ? '' : '<button class="fermer" type="button" data-action="fermer" aria-label="Fermer">✕</button>') + html;
    $('modale').dataset.fixe = o.fixe ? '1' : '';
    $('modale').hidden = false;
    f.scrollTop = haut;
    var b = f.querySelector('.btn:not(.fantome):not(.second)');
    if (b && !o.garde) b.focus({ preventScroll: true });
  }
  function fermer() { $('modale').hidden = true; $('fenetre').innerHTML = ''; choix = null; entr = null; }
  function ouvrirFiche(html) {
    $('fenetreLoupe').innerHTML = '<button class="fermer" type="button" data-action="fermer-fiche" aria-label="Fermer">✕</button>' + html;
    $('loupe').hidden = false;
  }
  function fermerFiche() { $('loupe').hidden = true; $('fenetreLoupe').innerHTML = ''; }

  /* ── La loupe : fiche d'identité d'un nombre ── */
  function ouvrirLoupe(n, uid) {
    var id = M.identite(n), c = (uid && run && M.carte(run, uid)) || { n: n, bonus: null };
    var b = c.bonus ? M.BONUS_CARTE[c.bonus] : null;
    var tables = id.tables.length
      ? 'Il est dans ' + (id.tables.length > 1 ? 'les tables de ' : 'la table de ') + (id.tables.length > 1 ? id.tables.slice(0, -1).join(', ') + ' et ' + id.tables[id.tables.length - 1] : id.tables[0]) + '.'
      : 'Il n\'est dans aucune table (à part celle de 1).';
    ouvrirFiche(
      '<div class="sur-titre">Fiche d\'identité</div><h2>Le nombre ' + n + '</h2>' +
      '<div class="identite">' + htmlCarte({ n: n, bonus: c.bonus }, '', 'div') + '<dl>' +
      '<dt>Nature</dt><dd>' + id.proprietes.join(' · ') + '</dd>' +
      '<dt>Décomposition</dt><dd>' + id.decomposition + '</dd>' +
      '<dt>' + pluriel(id.diviseurs.length, 'diviseur') + '</dt><dd>' + id.diviseurs.join(', ') + '</dd>' +
      '<dt>Tables</dt><dd>' + tables + '</dd>' +
      (b ? '<dt>Carte ' + b.nom.toLowerCase() + '</dt><dd>' + b.effet + '</dd>' : '') +
      '</dl></div>' +
      (n === 1 ? '<div class="encart">' + typo('Attention : 1 n\'est pas un nombre premier. Il n\'a qu\'un seul diviseur, alors qu\'un nombre premier en a exactement deux.') + '</div>' : '')
    );
    son('clic');
  }

  /* ── Détail d'un compagnon ── */
  function ouvrirCompagnon(id, o) {
    o = o || {};
    var d = M.COMPAGNONS[id], h = '';
    var fin = o.slot != null ? run.compagnons[o.slot].fin : (o.offre != null && run.refuge && run.refuge.fins ? run.refuge.fins[o.offre] : null);
    h += '<div class="sur-titre" style="color:var(--' + d.rarete + ')">Compagnon · ' + M.RARETES[d.rarete].nom + '</div><h2>' + d.nom + '</h2>';
    h += '<div class="identite grand-portrait">' + htmlCompagnon(id, { classe: 'vitrine', fin: fin }) + '<dl><dt>Effet</dt><dd>' + typo(d.effet) + '</dd>';
    if (fin) h += '<dt>Finition</dt><dd>' + htmlFinition(id, fin) + '</dd>';
    if (o.slot === 0 && run.phase === 'jeu' && run.manche && M.rivalActif(run).endort) h += '<dd class="alerte-ligne" style="margin-top:4px">Endormi pendant ce duel : il ne marque pas.</dd>';
    if (o.slot != null && d.effetDynamique) h += '<dd style="margin-top:4px">' + typo(d.effetDynamique(run.compagnons[o.slot])) + '</dd>';
    if (o.slot != null && d.copie) {
      var e = M.effectif(run.compagnons, o.slot);
      h += '<dd style="margin-top:4px">' + (e ? 'Il copie en ce moment <b>' + e.def.nom + '</b>.' : 'Personne à sa droite : il ne copie rien pour l\'instant.') + '</dd>';
    }
    if (d.notion) h += '<dt>Côté maths</dt><dd>' + typo(texteConseil(id)) + '.</dd>';
    h += '</dl></div><div class="encart histoire">' + typo(d.histoire) + '</div>';
    h += '<div class="fenetre-pied">';
    if (o.slot != null && !occupe) {
      h += '<button class="btn fin fantome" type="button" data-action="gauche" data-slot="' + o.slot + '"' + (o.slot === 0 ? ' disabled' : '') + '>◀ Déplacer</button>';
      h += '<button class="btn fin fantome" type="button" data-action="droite" data-slot="' + o.slot + '"' + (o.slot >= run.compagnons.length - 1 ? ' disabled' : '') + '>Déplacer ▶</button>';
      h += '<button class="btn fin second" type="button" data-action="vendre" data-slot="' + o.slot + '">Se séparer · +' + M.prixRevente(id, fin) + ' ' + P + '</button>';
    }
    if (o.offre != null) {
      var prix = M.prixCompagnon(run, o.offre), plein = fin !== 'plume' && M.placesPrises(run) >= M.MAX_COMPAGNONS, pauvre = run.pieces < prix;
      h += '<button class="btn fin" type="button" data-action="recruter" data-idx="' + o.offre + '"' + (plein || pauvre ? ' disabled' : '') + '>' +
        (plein ? 'Équipe complète' : 'Recruter · ' + prix + ' ' + P) + '</button>';
    }
    if (o.slot != null && !occupe && run.compagnons.length > 1) h += '<p class="astuce-ligne" style="flex-basis:100%;text-align:center;margin:0">Tu peux aussi faire glisser tes compagnons pour les ranger.</p>';
    h += '</div>';
    ouvrirFiche(h);
    son('clic');
  }

  /* ── Détail d'un rival ── */
  function ouvrirRival(id) {
    var r = M.RIVAUX[id], n = profil.rivaux[id] || 0;
    ouvrirFiche('<div class="sur-titre rival-titre">Rival · ' + M.DISCIPLINES[r.discipline] + '</div><h2>' + r.nom + '</h2>' +
      '<div class="identite grand-portrait">' + htmlRival(id, { classe: 'vitrine' }) + '<dl><dt>Son défi</dt><dd><b>' + r.defi + '</b></dd><dd>' + typo(r.desc) + '</dd>' +
      '<dt>Tes duels</dt><dd>' + (n ? 'Battu' + (r.femme ? 'e ' : ' ') + n + ' fois' : 'Pas encore battu' + (r.femme ? 'e' : '')) + '</dd></dl></div>' +
      '<div class="bulle">' + typo('« ' + r.replique + ' »') + '</div>' +
      '<div class="encart histoire">' + (n ? typo(r.histoire) : typo('Gagne ce duel pour découvrir son histoire.')) + '</div>');
    son('clic');
  }

  /* ════════════ ÉCRANS ════════════ */
  function ecran(nom) {
    $('ecranTitre').hidden = nom !== 'titre';
    $('ecranJeu').hidden = nom !== 'jeu';
    document.body.classList.toggle('en-jeu', nom === 'jeu');
    if (nom === 'titre') { document.body.dataset.massif = 0; majTitre(); }
  }
  function vue(nom) {
    $('vueJeu').style.display = nom === 'jeu' ? 'flex' : 'none';
    $('vueRefuge').hidden = nom !== 'refuge';
  }

  function texteEtape(index) {
    var info = M.infoEtape(index);
    return info.nomMassif + ' · ' + info.nomEtape;
  }

  function partieGardee() {
    var s = lire(CLE_PARTIE);
    return s && s.v === 2 && s.paquet && s.phase && M.DIFFICULTES[s.difficulte] && M.PAQUETS[s.depart] ? M.migrer(s) : null;
  }
  function dateDuJour() {
    try { return new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' }); } catch (e) { return ''; }
  }
  function majTitre() {
    var s = partieGardee();
    $('btnReprendre').hidden = !s;
    if (s) $('reprendreInfo').textContent = texteEtape(s.etape) + ' · ' + M.DIFFICULTES[s.difficulte].nom + ' · ' + s.pieces + ' pièces';
    $('btnNouvelle').className = s ? 'btn second' : 'btn';
    var jour = profil.jour[M.codeDuJour()];
    $('btnDefi').innerHTML = '<span>' + D.icone('calendrier') + ' Défi du jour</span><small>' +
      (jour ? 'Ton résultat : ' + pluriel(jour.etapes, 'étape') : 'La même partie pour tous') + '</small>';
    $('btnEntr').innerHTML = '<span>' + D.icone('question') + ' Entraînement</span><small>10 questions' + (profil.classe ? ' de ' + M.NOMS_CLASSES[profil.classe] : ' de révision') + '</small>';
    $('titreRang').innerHTML = htmlRang();
    $('quetes').innerHTML = htmlQuetes();
    var r = profil.record, t = [];
    if (r.parties) {
      t.push('Meilleure ascension : étape ' + Math.min(r.etape, M.NB_ETAPES) + '/' + M.NB_ETAPES + (r.etape > M.NB_ETAPES ? ' (+' + (r.etape - M.NB_ETAPES) + ' au-delà)' : ''));
      if (r.victoires) t.push('Toit des Nombres atteint ' + r.victoires + ' fois');
      if (r.meilleure) t.push('Meilleure cordée : ' + nb(r.meilleure) + ' points');
      var battus = Object.keys(profil.rivaux).length;
      if (battus) t.push('Rivaux battus : ' + battus + '/' + Object.keys(M.RIVAUX).length);
    }
    $('records').innerHTML = t.join('<br>');
  }

  /* ── Panneau de gauche ── */
  function majCompteurs() {
    var m = run.manche;
    $('nbCordees').textContent = m ? m.cordees : '–';
    $('nbEchanges').textContent = m ? m.echanges : '–';
    $('nbPieces').textContent = piecesVues;
    $('nbPioche').textContent = m ? m.pioche.length : run.paquet.length;
  }
  function majScore(v) {
    var m = run.manche, obj = m ? m.objectif : M.objectifDe(run, run.etape);
    $('scoreVal').textContent = nb(v);
    $('objectifVal').textContent = nb(obj);
    $('jauge').firstElementChild.style.width = Math.min(100, 100 * v / obj) + '%';
    $('jauge').classList.toggle('plein', v >= obj);
  }
  /* Le rival du sommet : son défi pendant le duel, un simple rappel avant */
  function majRival() {
    var m = run.manche, info = M.infoEtape(run.etape), el = $('etapeRival');
    var id = m ? m.rival : M.rivalDe(run, run.etape), avenir = false;
    var meteo = id ? null : (m ? m.meteo : M.meteoDe(run, run.etape));
    if (meteo) {
      var w = M.METEOS[meteo];
      el.hidden = false;
      el.className = 'etape-rival meteo';
      el.dataset.rival = '';
      el.setAttribute('aria-label', 'Météo de la paroi : ' + w.nom);
      el.innerHTML = '<span class="medaillon meteo">' + iconeMeteo(meteo) + '</span><span class="rival-texte"><small>Météo de la paroi</small><b>' + w.nom + '</b>' +
        '<span class="rival-desc">' + typo(w.desc) + '</span></span>';
      return;
    }
    if (!id && !info.infini) { id = run.rivaux[info.massif]; avenir = true; }
    el.hidden = !id;
    if (!id) return;
    var r = M.RIVAUX[id], note = !avenir && m && r.note ? r.note(m) : '';
    el.className = 'etape-rival' + (avenir ? ' apercu' : '') + (note ? ' avec-note' : '');
    el.dataset.rival = id;
    el.setAttribute('aria-label', 'Voir la fiche de ' + r.nom);
    el.innerHTML = '<span class="medaillon rival">' + D.portrait(id) + '</span><span class="rival-texte">' +
      (avenir ? '<small>Au sommet</small><b>' + r.nom + '</b><span class="rival-desc">' + typo(r.desc) + '</span>'
        : '<small>Duel · ' + r.defi + '</small><b>' + r.nom + '</b><span class="rival-desc">' + typo(r.desc) + '</span>' +
          (note ? '<span class="rival-note">' + typo(note) + '</span>' : '')) + '</span>';
  }

  function majPanneau() {
    var info = M.infoEtape(run.etape), m = run.manche;
    document.body.dataset.massif = Math.min(4, info.massif);
    document.body.classList.toggle('duel-en-cours', !!(info.sommet && run.phase !== 'refuge' && run.phase !== 'bilan'));
    $('etapeMassif').textContent = info.nomMassif;
    $('etapeNom').textContent = info.nomEtape + (info.infini ? ' · étape ' + (run.etape + 1) : ' · ' + (run.etape + 1) + '/' + M.NB_ETAPES);
    majRival();
    var h = '';
    if (!info.infini) {
      for (var g = 0; g < 4; g++) {
        h += '<span class="grp">';
        for (var e = 0; e < 3; e++) {
          var i = g * 3 + e;
          h += '<i class="' + (e === 2 ? 'som ' : '') + (i < run.etape ? 'fait' : (i === run.etape ? 'ici' : '')) + '"></i>';
        }
        h += '</span>';
      }
    }
    $('parcours').innerHTML = h;
    majScore(m ? m.score : 0);
    piecesVues = run.pieces;
    majCompteurs();
  }

  function majEquipe() {
    var h = '', n = Math.max(M.MAX_COMPAGNONS, run.compagnons.length);
    var dort = run.phase === 'jeu' && run.manche && M.rivalActif(run).endort;
    for (var i = 0; i < n; i++) {
      var c = run.compagnons[i];
      h += c ? htmlCompagnon(c.id, { slot: i, fin: c.fin, classe: dort && i === 0 ? 'endormi' : '' }) : '<div class="compagnon vide">' + D.icone('sommet') + '</div>';
    }
    $('equipe').innerHTML = h;
    $('equipe').classList.toggle('six', n > M.MAX_COMPAGNONS);
  }

  function poserCalcul(points, coef, bougePts, bougeCoef) {
    $('calcPts').textContent = nb(points);
    $('calcCoef').textContent = fr(coef);
    if (bougePts) rejouerAnim($('calcPts').parentNode, 'pulse');
    if (bougeCoef) rejouerAnim($('calcCoef').parentNode, 'pulse');
  }

  /* ── La main ── */
  function ajusterMain() {
    var z = $('main'), n = z.children.length;
    if (!n) return;
    var cw = z.children[0].offsetWidth, largeur = z.parentNode.clientWidth - 6;
    var pas = n > 1 ? Math.min(cw + 8, (largeur - cw) / (n - 1)) : cw;
    z.style.setProperty('--chev', (cw - pas) + 'px');
    z.style.setProperty('--vis', Math.min(cw, pas) + 'px');
    z.classList.toggle('serree', pas < cw - 4);
  }
  function dessinerMain(nouvelles) {
    var k = 0, annote = cartesAnnotees();
    $('main').innerHTML = mainAffichee.map(function (u) {
      var c = M.carte(run, u), cl = [];
      if (sel.indexOf(u) >= 0) cl.push('sel');
      if (M.estNeutralisee(run, c)) cl.push('neutre');
      var h = htmlCarte(c, cl.join(' '), 'button', annote);
      if (nouvelles && nouvelles.indexOf(u) >= 0) {
        h = h.replace('class="carte', 'style="animation-delay:' + (k++ * 55) + 'ms" class="carte arrive');
      }
      return h;
    }).join('');
    $('legende').hidden = !annote;
    var m = run.manche, o = $('ordre');
    o.hidden = !m || run.phase !== 'jeu' || mainAffichee.length < 2;
    if (!o.hidden) {
      o.innerHTML = '<span>' + D.icone('echange') + ' Tes cartes marquent <b>de gauche à droite</b><span class="ordre-long"> : fais-les glisser pour changer l\'ordre</span>.</span>' +
        (m.tri === false ? '<button class="btn-trier" type="button" data-action="trier">Trier</button>' : '');
    }
    ajusterMain();
  }

  /* Les cartes choisies, dans l'ordre de la main : c'est l'ordre dans lequel elles marqueront */
  function selOrdonnee() {
    return mainAffichee.filter(function (u) { return sel.indexOf(u) >= 0; });
  }

  var ASTUCES = [
    'Choisis de 1 à 5 cartes qui ont un point commun, puis joue ta cordée.',
    'Astuce : 3 cartes d\'une même table de multiplication forment une cordée « Table ».',
    'Astuce : plus le PGCD d\'une Table est grand, plus le coef est grand. 10, 20, 30 rapporte bien plus que 2, 4, 6 !',
    'Astuce : un échange remplace les cartes qui ne te servent pas, sans dépenser de cordée.',
    'Astuce : active la Loupe ' + D.icone('loupe') + ' puis touche une carte pour voir tous ses diviseurs.',
    'Astuce : le Carnet ' + D.icone('carnet') + ' montre toutes les cordées possibles, et ce qu\'elles rapportent.',
    'Astuce : plus une cordée est difficile à trouver, plus elle rapporte. Une Chaîne ou des Carrés valent trois petites Tables : sers-toi de tes échanges pour les chercher !',
    'Astuce : bloqué ? Le bouton Indice ' + D.icone('indice') + ' te montre la meilleure cordée de ta main.',
    'Astuce : tes cartes marquent de gauche à droite. Fais-les glisser pour choisir l\'ordre : d\'abord celles qui ajoutent, ensuite celles qui multiplient !',
    'Astuce : il y a 16 sortes de cordées. Une Somme (8 + 15 = 23) ou une Progression (4, 11, 18) se cachent dans presque toutes les mains.'
  ];

  function majIndice() {
    var m = run.manche, b = $('btnIndice'), prevus = M.DIFFICULTES[run.difficulte].indices;
    b.hidden = !m || prevus === 0;
    if (b.hidden) return;
    b.disabled = occupe || m.indices <= 0;
    b.innerHTML = D.icone('indice') + ' <span>Indice</span>' + (m.indices >= 99 ? '' : ' <small>' + m.indices + '</small>');
  }

  function raisonRefus(refus) {
    var a = M.rivalActif(run);
    if (refus === 'parite') return a.parite === 'impair' ? 'Il faut jouer <b>1, 3 ou 5 cartes</b>.' : 'Il faut jouer <b>2 ou 4 cartes</b>.';
    if (refus === 'peu') return 'Il faut jouer <b>exactement ' + a.minCartes + ' cartes</b>.';
    if (refus === 'trop') return 'Trop de cartes pour cette étape.';
    return '';
  }
  function consigne() {
    var m = run.manche, a = M.rivalActif(run);
    if (a.minCartes) return 'Choisis exactement ' + a.minCartes + ' cartes.';
    if (a.parite) return a.parite === 'impair' ? 'Choisis 1, 3 ou 5 cartes.' : 'Choisis 2 ou 4 cartes.';
    return 'Choisis de 1 à ' + m.maxCartes + ' cartes.';
  }

  function majApercu(message) {
    var m = run.manche, noir = !!M.rivalActif(run).aveugle, ordre = selOrdonnee();
    var best = ordre.length ? M.meilleure(run, ordre) : null;
    var refus = M.refusDeJouer(run, ordre);
    var dans = best && !noir ? best.cand.cartes.map(function (c) { return c.uid; }) : ordre;
    document.querySelectorAll('#main .carte').forEach(function (el) {
      var u = +el.dataset.uid, choisie = sel.indexOf(u) >= 0;
      el.classList.toggle('sel', choisie);
      el.classList.toggle('hors-cordee', choisie && dans.indexOf(u) < 0);
      el.classList.remove('indique');
      el.setAttribute('aria-pressed', choisie ? 'true' : 'false');
    });
    var texte;
    if (best && noir) {
      $('calcNom').textContent = '?';
      poserCalcul(0, 0);
      texte = '<span class="astuce">' + D.icone('loupe') + ' Chambre noire : pas d\'aperçu. Fie-toi à ce que tu sais des nombres !</span>';
      if (raisonRefus(refus)) texte += ' <span class="alerte-ligne">' + raisonRefus(refus) + '</span>';
    } else if (best) {
      $('calcNom').innerHTML = best.nom + ' <small>niv. ' + best.niveau + '</small>';
      poserCalcul(best.res.base.points, best.res.base.coef);
      var hors = sel.filter(function (u) { return dans.indexOf(u) < 0; }).map(function (u) { return M.carte(run, u).n; }).sort(function (a, b) { return a - b; });
      if (best.cand.combo === 'solo' && sel.length > 1) {
        texte = 'Pas de cordée dans ces cartes : seule la carte <b>' + best.cand.cartes[0].n + '</b> marquerait.';
      } else {
        texte = '<b>' + best.nom + '</b> — ' + best.explication;
        if (hors.length) texte += ' <span class="astuce">(Hors cordée : ' + hors.join(', ') + '.)</span>';
      }
      if (run.compagnons.some(function (c) { return c.id === 'ramanujan' || c.id === 'sunzi'; })) {
        var somme = best.cand.cartes.reduce(function (s, c) { return s + c.n; }, 0);
        texte += ' <span class="astuce">Somme : ' + somme + '.</span>';
      }
      if (best.cand.cartes.length > 1 && guideActif() && M.meilleure(run, ordre, null, {}).res.total > best.res.total) {
        texte += ' <span class="astuce ordre-astuce">' + D.icone('echange') + ' Dans un autre ordre, ces cartes rapporteraient plus : fais-les glisser !</span>';
      }
      if (raisonRefus(refus)) texte += ' <span class="alerte-ligne">' + raisonRefus(refus) + '</span>';
    } else {
      $('calcNom').textContent = '—';
      poserCalcul(0, 0);
      texte = '<span class="astuce">' + (run.etape < 3 && !m.rival ? ASTUCES[(run.etape * 2 + m.numero) % ASTUCES.length] : consigne()) + '</span>';
    }
    $('explication').innerHTML = typo(message || texte);
    $('btnJouer').disabled = occupe || !!refus;
    $('btnEchanger').disabled = occupe || !sel.length || m.echanges <= 0;
    $('btnEchanger').innerHTML = D.icone('echange') + (m.echanges > 0 ? ' Échanger <small>(' + m.echanges + ')</small>' : ' Plus d\'échange');
    majIndice();
  }

  /* L'indice : montre la meilleure cordée de la main et la sélectionne */
  function donnerIndice() {
    if (occupe || !run || run.phase !== 'jeu' || !run.manche) return;
    var top = M.utiliserIndice(run);
    if (!top) { refuser($('btnIndice')); return; }
    var avant = rects('#main .carte'), range = M.rangerMain(run, top.uids);
    sauver();
    if (range) { mainAffichee = run.manche.main.slice(); dessinerMain(); glisser(avant, '#main .carte'); }
    sel = top.uids.slice();
    indiceMain = true;
    son('indice');
    var ns = top.best.cand.ordre.map(function (c) { return c.n; });
    majApercu('<span class="guide">' + D.icone('indice') + ' Indice :</span> le mieux, ici, c\'est <b>' + top.best.nom + '</b> (' + ns.join(', ') + '). ' + top.best.explication +
      (range ? ' J\'ai rangé tes cartes dans le meilleur ordre.' : '') +
      (top.best.res.total ? ' <span class="astuce">Environ ' + nb(top.best.res.total) + ' points.</span>' : ''));
    document.querySelectorAll('#main .carte.sel').forEach(function (el) { rejouerAnim(el, 'indique'); });
    $('btnJouer').focus({ preventScroll: true });   // Entrée joue la cordée proposée
  }

  var ZONE_VIDE = '<div class="corde" id="corde"></div><div class="repere">' + D.icone('corde') + '<span>Ta cordée se formera ici</span></div>';
  function viderZone() { $('jouees').innerHTML = ZONE_VIDE; }

  function afficherManche(nouvelles) {
    vue('jeu');
    sel = [];
    mainAffichee = run.manche.main.slice();
    viderZone();
    $('calcTotal').classList.remove('vu');
    majPanneau(); majEquipe();
    dessinerMain(nouvelles ? mainAffichee : null);
    majApercu();
  }

  /* ════════════ JOUER UNE CORDÉE ════════════ */
  async function animerCalcul(best) {
    var et = best.res.etapes, d = et.length > 16 ? 200 : (et.length > 9 ? 270 : 350), ton = 0;
    for (var i = 0; i < et.length; i++) {
      var e = et[i], avant = et[i - 1] || { points: 0, coef: 0 };
      var elCarte = e.uid != null ? document.querySelector((e.t === 'main' ? '#main' : '#jouees') + ' .carte[data-uid="' + e.uid + '"]') : null;
      if (e.t === 'base') {
        poserCalcul(e.points, e.coef, true, true); son('base');
      } else if (e.t === 'neutre') {
        rejouerAnim(elCarte, 'secoue'); son('neutre');
      } else if (e.t === 'carte') {
        rejouerAnim(elCarte, 'marque-coup');
        var rang = 0;
        flotter(elCarte, '+' + e.dp, 'pts', rang++);
        if (e.dc) flotter(elCarte, '+' + fr(e.dc) + ' coef', 'coef', rang++);
        if (e.xc) flotter(elCarte, '×' + fr(e.xc), 'fois', rang++);
        if (e.pieces) { flotter(elCarte, '+' + e.pieces + ' ' + P, 'pieces', rang++); gagnerPieces(e.pieces); }
        son('carte', ton++);
      } else if (e.t === 'comp' || e.t === 'main') {
        var elC = $('equipe').children[e.i], r2 = 0;
        if (e.fin) rejouerAnim(elC.querySelector('.finition'), 'pulse');
        rejouerAnim(elC, 'agit');
        if (elCarte) rejouerAnim(elCarte, 'pulse');
        if (e.dp) flotter(elC, '+' + e.dp, 'pts', r2++);
        if (e.dc) flotter(elC, '+' + fr(e.dc) + ' coef', 'coef', r2++);
        if (e.xc) flotter(elC, '×' + fr(e.xc), 'fois', r2++);
        if (e.pieces) { flotter(elC, '+' + e.pieces + ' ' + P, 'pieces', r2++); gagnerPieces(e.pieces); }
        son(e.xc ? 'fois' : (e.pieces && !e.dc && !e.dp ? 'piece' : 'coef'), ton++);
      }
      if (e.t !== 'base') poserCalcul(e.points, e.coef, e.points !== avant.points, e.coef !== avant.coef);
      await pause(e.t === 'neutre' ? d * 0.7 : d);
    }
  }
  function gagnerPieces(n) {
    piecesVues += n;
    $('nbPieces').textContent = piecesVues;
    rejouerAnim($('nbPieces'), 'pulse');
  }

  function tendreCorde() {
    var marque = document.querySelectorAll('#jouees .carte.encordee'), corde = $('corde');
    if (marque.length < 2 || !corde) return;
    var z = $('jouees').getBoundingClientRect();
    var a = marque[0].getBoundingClientRect(), b = marque[marque.length - 1].getBoundingClientRect();
    corde.style.left = (a.left - z.left + a.width / 2) + 'px';
    corde.style.right = (z.right - b.right + b.width / 2) + 'px';
    corde.classList.add('tendue');
  }

  async function jouerSelection() {
    if (occupe || !sel.length || M.refusDeJouer(run, sel)) return;
    occupe = true; accelere = false;
    var uids = selOrdonnee(), m = run.manche, scoreAvant = m.score;
    var top = M.meilleureMain(run);          // ce que la main permettait de mieux (pour le guide)
    sel = [];
    var avant = rects('#main .carte');
    piecesVues = run.pieces;
    var best = M.jouer(run, uids);
    if (!best) { occupe = false; majApercu(); return; }
    profil.combos[best.cand.combo] = (profil.combos[best.cand.combo] || 0) + 1;
    var parfaite = !top || best.res.total >= top.best.res.total;
    if (parfaite) run.stats.parfaites = (run.stats.parfaites || 0) + 1;
    var sansAide = parfaite && !indiceMain && best.cand.combo !== 'solo';
    if (sansAide) profil.parfaites = (profil.parfaites || 0) + 1;
    evenement({ t: 'cordee', combo: best.cand.combo, total: best.res.total, parfaite: sansAide,
      cartes: best.cand.cartes.map(function (c) { return c.n; }), diviseur: best.cand.info && best.cand.info.n, gainOrdre: best.gainOrdre });
    indiceMain = false;
    sauver();
    var dans = best.cand.cartes.map(function (c) { return c.uid; });
    var neutres = best.res.etapes.filter(function (e) { return e.t === 'neutre'; }).map(function (e) { return e.uid; });
    // Les cartes de la cordée d'abord (reliées par la corde), les autres à l'écart
    var jouees = best.cand.ordre.concat(uids.filter(function (u) { return dans.indexOf(u) < 0; })
      .map(function (u) { return M.carte(run, u); }).sort(function (a, b) { return a.n - b.n || a.uid - b.uid; }));
    $('jouees').innerHTML = '<div class="corde" id="corde"></div>' + jouees.map(function (c, i) {
      var cl = dans.indexOf(c.uid) >= 0 ? 'encordee' : 'hors' + (i === dans.length ? ' premiere-hors' : '');
      return htmlCarte(c, cl + (neutres.indexOf(c.uid) >= 0 ? ' neutre' : ''), 'div');
    }).join('');
    mainAffichee = mainAffichee.filter(function (u) { return uids.indexOf(u) < 0; });
    dessinerMain();
    glisser(avant, '#jouees .carte'); glisser(avant, '#main .carte');
    son('pose');
    $('calcNom').innerHTML = best.nom + ' <small>niv. ' + best.niveau + '</small>';
    $('explication').innerHTML = typo('<b>' + best.nom + '</b> — ' + best.explication);
    $('btnJouer').disabled = true; $('btnEchanger').disabled = true; $('btnIndice').disabled = true;
    $('nbCordees').textContent = m.cordees;
    $('nbPioche').textContent = m.pioche.length;
    poserCalcul(0, 0);
    await pause(420);
    tendreCorde();
    await animerCalcul(best);
    await pause(200);
    var gros = best.res.total >= m.objectif * 0.45 && best.res.total >= 200;
    $('calcTotal').textContent = '= ' + nb(best.res.total) + ' points';
    $('calcTotal').classList.add('vu');
    $('calcTotal').classList.toggle('gros', gros);
    if (gros && !calme) rejouerAnim($('zoneJeu'), 'tremble');
    son(gros ? 'gros' : 'total');
    await pause(480);
    await compter($('scoreVal'), scoreAvant, m.score, calme ? 50 : 520);
    majScore(m.score);
    await pause(520);
    document.querySelectorAll('#jouees .carte').forEach(function (el) { el.classList.add('sort'); });
    await pause(280);
    viderZone();
    $('calcTotal').classList.remove('vu');
    accelere = false;
    majRecordCordee(best.res.total);
    verifierDeblocages();

    var etat = M.etatManche(run);
    if (etat === 'gagne') { await etapeGagnee(); return; }
    if (etat === 'perdu') { occupe = false; finDePartie(); return; }
    var nouvelles = m.main.filter(function (u) { return mainAffichee.indexOf(u) < 0; });
    mainAffichee = m.main.slice();
    occupe = false;
    piecesVues = run.pieces;
    majCompteurs();
    majRival();
    dessinerMain(nouvelles);
    // Le guide signale une occasion manquée (sans donner tort : on apprend en regardant)
    var conseil = null;
    var memesCartes = top && top.best.cand.combo === best.cand.combo && top.best.cand.cartes.length === best.cand.cartes.length &&
      top.best.cand.cartes.every(function (c, i) { return c.uid === best.cand.cartes[i].uid; });
    if (guideActif() && memesCartes && top.best.res.total > best.res.total) {
      conseil = '<span class="guide">' + D.icone('boussole') + ' Le guide :</span> les bonnes cartes ! Mais jouées dans l\'ordre <b>' +
        top.best.cand.ordre.map(function (c) { return c.n; }).join(', ') + '</b>, elles auraient rapporté <b>' + nb(top.best.res.total) + ' points</b>. Les cartes marquent de gauche à droite : l\'ordre compte.';
    } else if (profil.guide && M.DIFFICULTES[run.difficulte].guide && top && top.best.res.total >= best.res.total * 1.4 && top.best.res.total - best.res.total >= 15) {
      conseil = '<span class="guide">' + D.icone('boussole') + ' Le guide :</span> tu avais aussi <b>' + top.best.nom + '</b> (' +
        top.best.cand.cartes.map(function (c) { return c.n; }).join(', ') + '), pour environ <b>' + nb(top.best.res.total) + ' points</b>. ' + top.best.explication;
    } else if (parfaite && best.cand.combo !== 'solo' && profil.guide && M.DIFFICULTES[run.difficulte].guide) {
      conseil = '<span class="guide">' + D.icone('boussole') + ' Le guide :</span> bien vu, c\'était la meilleure cordée de ta main !' +
        (best.gainOrdre > 0 ? ' Et ton ordre t\'a rapporté <b>' + nb(best.gainOrdre) + ' points</b> de plus.' : '');
    }
    majApercu(conseil);
  }

  async function echangerSelection() {
    var m = run.manche;
    if (occupe || !sel.length || m.echanges <= 0) return;
    occupe = true;
    var uids = sel.slice();
    sel = [];
    document.querySelectorAll('#main .carte').forEach(function (el) {
      if (uids.indexOf(+el.dataset.uid) >= 0) el.classList.add('part');
    });
    son('echange');
    M.echanger(run, uids);
    sauver();
    await pause(250);
    var gardees = mainAffichee.filter(function (u) { return uids.indexOf(u) < 0; });
    var avant = rects('#main .carte');
    mainAffichee = m.main.slice();
    dessinerMain(mainAffichee.filter(function (u) { return gardees.indexOf(u) < 0; }));
    glisser(avant, '#main .carte:not(.arrive)');
    occupe = false;
    majCompteurs();
    majApercu();
    if (M.etatManche(run) === 'perdu') finDePartie();
  }

  /* ════════════ DÉROULEMENT ════════════ */
  var TEXTES_MASSIF = [
    'Une mise en jambes : les objectifs sont modestes. Profites-en pour découvrir les cordées.',
    'Le sentier monte. Sans compagnons bien choisis, tu n\'iras pas beaucoup plus haut.',
    'L\'air se fait rare. Il va falloir des cordées de plus en plus fortes.',
    'Le dernier massif. Tout ce que tu as construit va servir ici.'
  ];

  function htmlDuel(id) {
    var r = M.RIVAUX[id];
    return '<div class="duel"><div class="duel-portrait">' + htmlRival(id, { classe: 'vitrine' }) + '</div><div class="duel-texte">' +
      htmlDiscipline(r) + '<div class="bulle">' + typo('« ' + r.replique + ' »') + '</div></div></div>' +
      '<div class="encart alerte">' + D.icone('duel') + ' <b>' + r.defi + '</b> — ' + typo(r.desc) + '</div>';
  }

  function ouvrirIntro() {
    var info = M.infoEtape(run.etape), rivalId = M.rivalDe(run, run.etape), r = rivalId && M.RIVAUX[rivalId];
    sauver();
    ecran('jeu'); vue('jeu');
    $('main').innerHTML = ''; viderZone();
    $('explication').innerHTML = '';
    $('legende').hidden = true;
    $('calcNom').textContent = '—'; poserCalcul(0, 0);
    $('btnJouer').disabled = true; $('btnEchanger').disabled = true; $('btnIndice').hidden = true;
    majPanneau(); majEquipe();
    var objectif = '<div class="objectif-intro"><span>Objectif à atteindre</span><div class="grand-nombre">' + nb(M.objectifDe(run, run.etape)) + '<small>points</small></div></div>';
    var h = '<div class="sur-titre' + (r ? ' rival-titre' : '') + '">' + info.nomMassif + (info.infini ? '' : ' · étape ' + (run.etape + 1) + ' sur ' + M.NB_ETAPES) + (r ? ' · duel au sommet' : '') + '</div>';
    if (r) {
      if (profil.rivauxVus.indexOf(rivalId) < 0) { profil.rivauxVus.push(rivalId); sauverProfil(); }
      h += '<h2>' + r.nom + ' te défie !</h2>' + htmlDuel(rivalId) + objectif;
    } else {
      h += '<h2>' + info.nomEtape + '</h2>' + (info.infini ? '' : D.carteParcours(run.etape, run.rivaux)) + objectif;
      if (info.type === 0 && !info.infini) h += '<div class="encart">' + typo(TEXTES_MASSIF[info.massif]) + '</div>';
      var met = M.meteoDe(run, run.etape);
      if (met) {
        var w = M.METEOS[met];
        h += '<div class="encart meteo-encart">' + iconeMeteo(met) + ' <b>Météo : ' + w.nom + '</b> — ' + typo(w.desc) +
          (w.prime ? ' <span class="prime">Prime de mauvais temps : +' + w.prime + ' ' + P + '</span>' : '') + '</div>';
      }
      if (run.etape === 0) {
        var d = M.DIFFICULTES[run.difficulte], q = M.PAQUETS[run.depart];
        h += '<div class="encart sac">' + D.icone(run.difficulte) + ' <b>' + d.nom + '</b> · ' + q.nom + (run.defi === 'jour' ? ' · défi du jour' : '') + '</div>';
      }
    }
    if (info.infini && info.type === 0 && run.etape === M.NB_ETAPES) h += '<div class="encart">' + typo('Mode sans fin : les objectifs grimpent sans s\'arrêter. Jusqu\'où iras-tu ?') + '</div>';
    h += '<div class="fenetre-pied"><button class="btn" type="button" data-action="commencer">' + (r ? 'Relever le défi' : 'C\'est parti !') + '</button></div>';
    ouvrir(h, { fixe: true, classe: r ? 'fenetre-duel' : '' });
    if (r) son('rival');
  }

  function commencerEtape() {
    fermer();
    M.demarrerEtape(run);
    sauver();
    afficherManche(true);
    son('echange');
  }

  function majRecordCordee(total) {
    if (total > (profil.record.meilleure || 0)) { profil.record.meilleure = total; sauverProfil(); }
  }

  /* Ce que le joueur a travaillé pendant la partie (pour lui… et pour son professeur) */
  function htmlBilanMaths() {
    var st = run.stats, puces = [];
    M.ORDRE_COMBOS.forEach(function (c) {
      if (c !== 'solo' && st.joues[c]) puces.push('<span class="puce">' + M.COMBOS[c].nom + ' × ' + st.joues[c] + '</span>');
    });
    var lignes = '';
    if (st.cordees) lignes += '<div><span>Cordées jouées, dont la meilleure possible</span><b>' + (st.parfaites || 0) + ' / ' + st.cordees + '</b></div>';
    if (st.questions) lignes += '<div><span>Questions du gardien réussies</span><b>' + st.bonnes + ' / ' + st.questions + '</b></div>';
    if (st.indices) lignes += '<div><span>Indices demandés</span><b>' + st.indices + '</b></div>';
    if (!puces.length && !lignes) return '';
    return '<h3>Ce que tu as travaillé</h3>' + (puces.length ? '<div class="bilan-puces">' + puces.join('') + '</div>' : '') +
      (lignes ? '<div class="lignes">' + lignes + '</div>' : '');
  }

  function noterDefiDuJour() {
    if (run.defi !== 'jour') return '';
    var faites = run.etape + (run.phase === 'bilan' ? 1 : 0), avant = profil.jour[run.code];
    if (!avant || faites > avant.etapes) { profil.jour[run.code] = { etapes: faites }; sauverProfil(); }
    return '<div class="encart sac">' + D.icone('calendrier') + ' <b>Défi du jour</b> — ' + pluriel(faites, 'étape') + ' franchie' + (faites > 1 ? 's' : '') +
      '. ' + typo('Tout le monde a reçu les mêmes cartes : compare avec tes camarades !') + '</div>';
  }

  async function etapeGagnee() {
    var info = M.infoEtape(run.etape), m = run.manche, dernier = run.etape === M.NB_ETAPES - 1;
    var scoreFinal = m.score, objectif = m.objectif, rivalId = m.rival, r = rivalId && M.RIVAUX[rivalId];
    son(dernier ? 'sommet' : 'victoire');
    confettis(dernier ? 140 : (info.sommet ? 70 : 30));
    var rec = M.terminerEtape(run);
    sauver();
    profil.record.etape = Math.max(profil.record.etape, run.etape + 1);
    if (rivalId) profil.rivaux[rivalId] = (profil.rivaux[rivalId] || 0) + 1;
    if (m.meteo && profil.meteos.indexOf(m.meteo) < 0) profil.meteos.push(m.meteo);
    if (dernier) {
      profil.record.victoires = (profil.record.victoires || 0) + 1;
      profil.succes[run.depart + '|' + run.difficulte] = true;
    }
    sauverProfil();
    verifierDeblocages();
    dernierGain = M.XP.etape[run.difficulte] + (rivalId ? M.XP.rival : 0) + (dernier ? M.XP.victoire : 0);
    gagnerXp(dernierGain);
    evenement({ t: 'etape', indices: m.indicesPris || 0 });
    if (rivalId) evenement({ t: 'rival' });
    if (dernier) evenement({ t: 'victoire', difficulte: run.difficulte, indices: run.stats.indices });
    var defi = noterDefiDuJour();
    await pause(650);
    occupe = false;
    var lignes = rec.lignes.map(function (l) { return '<div><span>' + typo(l.label) + '</span><b>+' + l.pieces + ' ' + P + '</b></div>'; }).join('') +
      '<div class="total"><span>Pièces gagnées</span><b>+' + rec.total + ' ' + P + '</b></div>';
    var notes = (rec.notes || []).map(function (n) { return '<div class="encart">' + typo(n) + '</div>'; }).join('');
    var histoire = r ? '<div class="histoire-rival"><span class="medaillon rival">' + D.portrait(rivalId) + '</span><div class="encart histoire">' + typo(r.histoire) + '</div></div>' : '';
    var h;
    if (dernier) {
      var st = run.stats;
      h = '<div class="sur-titre">Ascension réussie · ' + M.DIFFICULTES[run.difficulte].nom + '</div><h2>Tu es sur le Toit des Nombres !</h2>' + D.carteParcours(12, run.rivaux) +
        '<p>' + typo('Douze étapes, quatre massifs, quatre rivaux battus… et toi tout en haut. Bravo : il fallait reconnaître beaucoup de nombres pour arriver là.') + '</p>' +
        histoire +
        '<div class="lignes">' +
        '<div><span>Dernier score</span><b>' + nb(scoreFinal) + ' / ' + nb(objectif) + '</b></div>' +
        (st.meilleure ? '<div><span>Meilleure cordée : ' + st.meilleure.nom + ' (' + st.meilleure.cartes.join(', ') + ')</span><b>' + nb(st.meilleure.total) + '</b></div>' : '') +
        '</div>' + htmlBilanMaths() + defi + htmlAltitude() +
        '<div class="fenetre-pied"><button class="btn fantome" type="button" data-action="titre">Retour au titre</button>' +
        '<button class="btn" type="button" data-action="refuge">Continuer en mode sans fin</button></div>';
    } else {
      h = '<div class="sur-titre">' + info.nomMassif + '</div><h2>' + (r ? r.nom + ' est battu' + (r.femme ? 'e' : '') + ' !' : info.nomEtape + (info.type === 1 ? ' franchie !' : ' franchi !')) + '</h2>' +
        '<p>' + nb(scoreFinal) + ' points pour un objectif de ' + nb(objectif) + '.</p>' + histoire +
        '<div class="lignes">' + lignes + '</div>' + notes + htmlAltitude() +
        '<div class="fenetre-pied"><button class="btn" type="button" data-action="refuge">Entrer au refuge</button></div>';
    }
    ouvrir(h, { fixe: true });
  }

  function finDePartie() {
    var info = M.infoEtape(run.etape), m = run.manche, st = run.stats, r = m.rival && M.RIVAUX[m.rival];
    son('defaite');
    dernierGain = 0;
    profil.record.etape = Math.max(profil.record.etape, run.etape);
    sauverProfil();
    var defi = noterDefiDuJour();
    oublier(CLE_PARTIE);
    var ou = r ? 'face à ' + r.nom : ['sur le sentier', 'sur la paroi', 'au sommet'][info.type];
    var h = '<div class="sur-titre">Fin de l\'ascension</div><h2>La cordée fait demi-tour</h2>' +
      '<p>' + typo('Il te manquait ' + nb(m.objectif - m.score) + ' ' + (m.objectif - m.score > 1 ? 'points' : 'point') + ' ' + ou + ' (' + info.nomMassif + ').') + '</p>' +
      '<div class="lignes">' +
      '<div><span>Étapes franchies</span><b>' + run.etape + (info.infini ? '' : ' / ' + M.NB_ETAPES) + '</b></div>' +
      (st.meilleure ? '<div><span>Meilleure cordée : ' + st.meilleure.nom + ' (' + st.meilleure.cartes.join(', ') + ')</span><b>' + nb(st.meilleure.total) + '</b></div>' : '') +
      '</div>' + htmlBilanMaths() + defi + htmlAltitude() +
      '<div class="encart">' + typo(conseilDeFin()) + '</div>' +
      '<div class="fenetre-pied"><button class="btn fantome" type="button" data-action="titre">Retour au titre</button>' +
      '<button class="btn" type="button" data-action="nouvelle">Nouvelle ascension</button></div>';
    ouvrir(h, { fixe: true });
  }
  function conseilDeFin() {
    var st = run.stats;
    if (st.cordees >= 4 && (st.parfaites || 0) < st.cordees / 2 && M.DIFFICULTES[run.difficulte].indices) return 'Conseil : avant de jouer, cherche s\'il n\'y a pas une cordée plus forte dans ta main. Le bouton Indice peut t\'aider à en repérer.';
    if (run.compagnons.length < 2) return 'Conseil : au refuge, recrute des compagnons dès que tu peux. Ce sont eux qui font exploser le coef.';
    if (run.etape < 6) return 'Conseil : choisis des compagnons qui vont bien ensemble, puis joue surtout les cordées qu\'ils récompensent.';
    return 'Conseil : les fiches font monter le niveau de ta cordée préférée. À haute altitude, chaque niveau compte.';
  }

  /* ════════════ LE REFUGE ════════════ */
  function entrerRefuge() {
    fermer();
    run.phase = 'refuge';
    afficherRefuge();
    sauver();
  }

  function htmlQuestion(q) {
    if (!q) return '';
    var repondu = q.reponse != null, juste = repondu && q.reponse === q.bonne;
    var h = '<div class="question' + (repondu ? (juste ? ' juste' : ' faux') : '') + '"><div class="question-gardien">' + D.gardien() + '</div><div class="question-corps">' +
      '<div class="rayon-titre">La question du gardien · ' + q.notion + '</div>' +
      '<div class="question-enonce">' + typo(q.enonce) + (repondu ? '' : ' <span class="gain">+' + M.GAIN_QUESTION + ' ' + P + '</span>') + '</div><div class="reponses">';
    q.choix.forEach(function (c, i) {
      var cl = repondu ? (i === q.bonne ? ' bonne' : (i === q.reponse ? ' erreur' : ' eteinte')) : '';
      h += '<button class="reponse' + cl + '" type="button" data-action="repondre" data-i="' + i + '"' + (repondu ? ' disabled' : '') + '>' + c + '</button>';
    });
    h += '</div>';
    if (repondu) h += '<div class="question-suite">' + (juste ? '<b class="ok">Bravo ! +' + M.GAIN_QUESTION + ' ' + P + '</b> ' : '<b class="ko">Pas tout à fait.</b> ') + typo(q.explication) + '</div>';
    return h + '</div></div>';
  }

  function afficherRefuge() {
    ecran('jeu'); vue('refuge');
    majPanneau(); majEquipe();
    $('calcNom').textContent = '—'; poserCalcul(0, 0);
    var r = run.refuge, h = '';
    var suivante = M.infoEtape(run.etape + 1), rivalId = M.rivalDe(run, run.etape + 1), a = rivalId && M.RIVAUX[rivalId];
    var meteoSuite = rivalId ? null : M.meteoDe(run, run.etape + 1), relance = M.prixRelance(run), fins = r.fins || [];
    r.compagnons.forEach(function (id) { if (id && profil.vus.indexOf(id) < 0) profil.vus.push(id); });
    sauverProfil();

    h += '<div class="refuge-tete">' + D.refuge() + '<div class="refuge-titre"><h2>Le refuge</h2><p>' + typo('Dépense tes pièces pour préparer la suite de l\'ascension.') + '</p></div>' +
      '<div class="bourse">' + P + ' ' + run.pieces + '</div></div>';

    h += htmlQuestion(r.question);

    h += '<div class="rayon-titre">Compagnons à recruter · ton équipe : ' + M.placesPrises(run) + '/' + M.MAX_COMPAGNONS + '</div><div class="rayon">';
    r.compagnons.forEach(function (id, i) {
      if (!id) { h += '<div class="offre vendu"><div class="offre-effet">Recruté !</div></div>'; return; }
      var d = M.COMPAGNONS[id], fin = fins[i] || null, prix = M.prixCompagnon(run, i);
      var plein = fin !== 'plume' && M.placesPrises(run) >= M.MAX_COMPAGNONS, pauvre = run.pieces < prix;
      h += '<div class="offre' + (fin ? ' offre-fin' : '') + '"><div class="offre-tete">' + htmlCompagnon(id, { offre: i, fin: fin }) +
        '<div><div class="offre-nom">' + d.nom + '</div><div class="offre-genre r-' + d.rarete + '">' + M.RARETES[d.rarete].nom + '</div>' +
        (M.conseille(id, run.classe) ? '<div class="conseil">' + D.icone('etoile') + ' Conseillé en ' + M.NOMS_CLASSES[run.classe] + '</div>' : '') + '</div></div>' +
        '<div class="offre-effet">' + typo(d.effet) + (fin ? '<small class="offre-finition">' + htmlFinition(id, fin) + '</small>' : '') +
        (d.notion ? '<small class="offre-notion">Fait travailler ' + d.notion + '.</small>' : '') + '</div>' +
        '<button class="btn fin" type="button" data-action="recruter" data-idx="' + i + '"' + (plein || pauvre ? ' disabled' : '') + '>' +
        (plein ? 'Équipe complète' : 'Recruter · ' + prix + ' ' + P) + '</button></div>';
    });
    h += '</div>';

    var prixFiche = M.prixFiche(run);
    h += '<div class="rayon-titre">Fiches de révision et outils</div><div class="rayon deux">';
    r.fiches.forEach(function (combo, i) {
      if (!combo) { h += '<div class="offre vendu"><div class="offre-effet">Révisée !</div></div>'; return; }
      var c = M.COMBOS[combo], niv = run.niveaux[combo];
      h += '<div class="offre"><div class="offre-tete"><div class="offre-icone fiche">' + D.icone('fiche') + '</div>' +
        '<div><div class="offre-nom">' + typo('Fiche « ' + c.nom + ' »') + '</div><div class="offre-genre">Niveau ' + niv + ' → ' + (niv + 1) + '</div></div></div>' +
        '<div class="offre-effet">' + typo('Tes cordées <b>' + c.nom + '</b> gagnent pour toujours <b>+' + c.niv[0] + ' points</b>' + (c.niv[1] ? ' et <b>+' + c.niv[1] + ' coef</b>.' : ' (le coef reste le PGCD).')) + '</div>' +
        '<button class="btn fin" type="button" data-action="fiche" data-idx="' + i + '"' + (run.pieces < prixFiche ? ' disabled' : '') + '>Réviser · ' + prixFiche + ' ' + P + '</button></div>';
    });
    r.outils.forEach(function (id, i) {
      if (!id) { h += '<div class="offre vendu"><div class="offre-effet">Utilisé !</div></div>'; return; }
      var o = M.OUTILS[id];
      h += '<div class="offre"><div class="offre-tete"><div class="offre-icone outil">' + D.icone(id) + '</div>' +
        '<div><div class="offre-nom">' + o.nom + '</div><div class="offre-genre">Outil</div></div></div>' +
        '<div class="offre-effet">' + typo(o.effet) + (o.effetCompagnon ? '<small class="offre-notion">' + typo(o.effetCompagnon) + '</small>' : '') + '</div>' +
        '<button class="btn fin" type="button" data-action="outil" data-idx="' + i + '"' + (run.pieces < o.prix ? ' disabled' : '') + '>Utiliser · ' + o.prix + ' ' + P + '</button></div>';
    });
    h += '</div>';

    h += '<div class="refuge-pied"><div class="suite-info">' + (a ? '<span class="medaillon rival">' + D.portrait(rivalId) + '</span>' : '') + '<span>Ensuite : <b>' +
      (a ? 'duel contre ' + a.nom : suivante.nomEtape) + '</b> (' + suivante.nomMassif + '), objectif <b>' +
      nb(M.objectifDe(run, run.etape + 1)) + '</b>' + (a ? '<br><b>' + a.defi + '</b> — ' + typo(a.desc) : '') +
      (meteoSuite ? '<br>' + iconeMeteo(meteoSuite) + ' <b>Météo : ' + M.METEOS[meteoSuite].nom + '</b> — ' + typo(M.METEOS[meteoSuite].desc) : '') + '</span></div>' +
      '<div style="display:flex;gap:10px;flex-wrap:wrap">' +
      '<button class="btn second fin" type="button" data-action="relancer"' + (run.pieces < relance ? ' disabled' : '') + '>' + D.icone('de') + ' Nouvelles offres · ' + (relance ? relance + ' ' + P : 'offert') + '</button>' +
      '<button class="btn" type="button" data-action="suivant">Reprendre l\'ascension ' + D.icone('fleche') + '</button></div></div>';
    $('vueRefuge').innerHTML = h;
  }

  function ouvrirChoixCarte(idx) {
    var id = run.refuge.outils[idx], o = M.OUTILS[id];
    choix = { idx: idx, uid: null, slot: null };
    var cartes = run.paquet.slice().sort(function (a, b) { return a.n - b.n || a.uid - b.uid; });
    var cibles = o.compagnon ? run.compagnons.map(function (c, i) {
      var ok = c.fin !== 'plume' && c.fin !== o.bonus && run.pieces >= M.prixOutil(id, true);
      return htmlCompagnon(c.id, { fin: c.fin, classe: 'cible-comp' + (ok ? '' : ' exclue') }).replace('data-comp="' + c.id + '"', 'data-cible="' + i + '"' + (ok ? '' : ' disabled'));
    }).join('') : '';
    ouvrir('<div class="sur-titre">Outil · ' + o.prix + ' ' + P + '</div><h2>' + D.icone(id) + ' ' + o.nom + '</h2><p>' + typo(o.effet) + (cibles ? ' ' + typo(o.effetCompagnon) : '') + '</p>' +
      (cibles ? '<div class="rayon-titre">Sur un compagnon · ' + M.prixOutil(id, true) + ' ' + P + '</div><div class="cibles-comp">' + cibles + '</div><div class="rayon-titre">Ou sur une carte · ' + o.prix + ' ' + P + '</div>' : '<p class="astuce-ligne">Choisis la carte.</p>') +
      '<div class="grille-paquet">' + cartes.map(function (c) { return htmlCarte(c); }).join('') + '</div>' +
      '<div class="fenetre-pied"><button class="btn fantome" type="button" data-action="fermer">Annuler</button>' +
      '<button class="btn" type="button" id="btnAppliquer" data-action="appliquer" disabled>' + (cibles ? 'Choisis une carte ou un compagnon' : 'Choisis une carte') + '</button></div>', { large: true });
  }

  /* ════════════ CARNET, RÈGLES, PAQUET, MENU ════════════ */
  function htmlBareme(combo, niveau) {
    var c = M.COMBOS[combo];
    return '<div class="bareme">' + Object.keys(c.tailles).map(function (k) {
      var b = M.baseCombo(combo, +k, niveau, { n: 0 });
      var coef = c.coefPgcd ? 'PGCD' + (niveau > 1 && c.niv[1] ? ' + ' + (niveau - 1) * c.niv[1] : '') : fr(b.coef);
      return '<span>' + pluriel(+k, 'carte') + ' : <i>' + b.points + ' pts</i> × <u>' + coef + '</u></span>';
    }).join('') + '</div>';
  }

  function ouvrirCarnet(onglet) {
    onglet = onglet || 'cordees';
    var niveaux = run ? run.niveaux : {}, joues = run ? run.stats.joues : {};
    var h = '<div class="sur-titre">Carnet d\'ascension</div><h2>Le carnet</h2><div class="onglets">' +
      [['cordees', 'Cordées'], ['compagnons', 'Compagnons'], ['rivaux', 'Rivaux'], ['progres', 'Mes progrès'], ['succes', 'Succès'], ['regles', 'Règles']].map(function (o) {
        return '<button class="onglet' + (o[0] === onglet ? ' actif' : '') + '" type="button" data-action="onglet" data-onglet="' + o[0] + '">' + o[1] + '</button>';
      }).join('') + '</div>';
    if (onglet === 'cordees') {
      h += '<p>' + typo('Une cordée, ce sont des cartes qui ont un point commun. Le jeu choisit toujours la meilleure cordée cachée dans les cartes que tu joues.') + '</p>';
      M.ORDRE_COMBOS.slice().reverse().forEach(function (combo) {
        var c = M.COMBOS[combo], niv = niveaux[combo] || 1;
        h += '<div class="fiche-combo"><div class="fiche-combo-tete"><h3>' + c.nom + '</h3><span class="puce niv">niveau ' + niv + '</span>' +
          (c.classe ? '<span class="puce">vu en ' + M.NOMS_CLASSES[c.classe] + '</span>' : '') +
          (joues[combo] ? '<span class="puce">jouée ' + joues[combo] + ' fois</span>' : '') + '</div>' +
          '<div class="fiche-combo-corps"><div class="mini-cartes">' + c.exemple.map(function (n) { return htmlCarte({ n: n }, '', 'div'); }).join('') + '</div>' +
          '<p style="flex:1;min-width:180px">' + typo(c.regle) + '</p></div>' + htmlBareme(combo, niv) + '</div>';
      });
    } else if (onglet === 'compagnons') {
      var ids = Object.keys(M.COMPAGNONS), vus = ids.filter(function (id) { return profil.vus.indexOf(id) >= 0; }).length;
      h += '<p>' + typo('De vrais mathématiciens et mathématiciennes. Tu en as rencontré <b>' + vus + ' sur ' + ids.length + '</b> : touche une carte pour lire son histoire.' + (profil.classe ? ' L\'étoile signale ceux qui sont conseillés en ' + M.NOMS_CLASSES[profil.classe] + '.' : '')) + '</p><div class="collection">';
      ids.forEach(function (id) {
        h += profil.vus.indexOf(id) >= 0 ? htmlCompagnon(id, { classe: M.conseille(id, profil.classe) ? 'conseille' : '' }) :
          '<div class="compagnon inconnu r-' + M.COMPAGNONS[id].rarete + '">' + D.portrait(id) + '<span class="cnom">?</span></div>';
      });
      h += '</div>';
    } else if (onglet === 'rivaux') {
      var rid = Object.keys(M.RIVAUX), battus = rid.filter(function (id) { return profil.rivaux[id]; }).length;
      h += '<p>' + typo('Physiciens, chimistes, biologistes, astronomes : à chaque sommet, l\'un d\'eux te lance un défi. Tu en as battu <b>' + battus + ' sur ' + rid.length + '</b>. Gagne un duel pour découvrir l\'histoire de ton rival.') + '</p><div class="collection">';
      rid.forEach(function (id) {
        h += profil.rivauxVus.indexOf(id) >= 0 ? htmlRival(id, { battu: profil.rivaux[id] }) :
          '<div class="compagnon rival inconnu">' + D.portrait(id) + '<span class="cnom">?</span></div>';
      });
      h += '</div>';
    } else if (onglet === 'progres') {
      h += htmlProgres();
    } else if (onglet === 'succes') {
      h += htmlSucces();
    } else {
      h += htmlRegles();
    }
    ouvrir(h, { large: true });
  }

  function htmlRegles() {
    return '<h3>Le but</h3><p>' + typo('À chaque étape, atteins l\'objectif de points avant d\'avoir épuisé tes cordées. Il y a 12 étapes, réparties sur 4 massifs. La dernière étape de chaque massif est un <b>duel au sommet</b> : un scientifique rival t\'impose son défi, annoncé à l\'avance.') + '</p>' +
      '<h3>Ton tour</h3><p>' + typo('Tu as 8 cartes en main. Choisis-en de 1 à 5, puis : <b>joue la cordée</b> (4 par étape) pour marquer des points, ou <b>échange</b> (3 par étape) pour remplacer des cartes sans marquer.') + '</p>' +
      '<h3>Le score</h3><p>' + typo('Score d\'une cordée = <b style="color:var(--pts)">Points</b> × <b style="color:var(--coef)">Coef</b>. Chaque carte de la cordée ajoute son nombre aux points. Tes compagnons ajoutent des points, du coef, ou multiplient le coef : ils agissent de gauche à droite, donc leur ordre compte.') + '</p>' +
      '<h3>Facile ou rare ?</h3><p>' + typo('Plus une cordée est <b>difficile à trouver</b>, plus elle rapporte. Une Table, une Somme ou des Diviseurs dépannent presque toujours, mais une Suite, une Chaîne, des Carrés ou un Triplet de Pythagore valent deux à trois fois plus. Garde les cartes prometteuses et <b>échange</b> les autres pour compléter une belle cordée.') + '</p>' +
      '<h3>L\'ordre compte</h3><p>' + typo('Tes cartes marquent <b>de gauche à droite</b>, dans l\'ordre de ta main : fais-les glisser pour les ranger (le bouton <b>Trier</b> les remet dans l\'ordre croissant). Même chose pour tes compagnons. En général, mieux vaut ajouter d\'abord et multiplier ensuite : (10 + 4) × 2 = 28, alors que 10 × 2 + 4 = 24.') + '</p>' +
      '<h3>Les finitions</h3><p>' + typo('Une carte ou un compagnon peut recevoir une finition : <b>Renforcé</b>, <b>Brillant</b>, <b>Cristal</b> ou <b>Doré</b>. On les pose au refuge avec un outil (deux fois plus cher sur un compagnon, car sa finition sert à chaque cordée), et certains compagnons arrivent déjà équipés. Un compagnon <b>Poids plume</b> ne prend pas de place dans l\'équipe.') + '</p>' +
      '<h3>La météo</h3><p>' + typo('À partir du deuxième massif, chaque <b>paroi</b> a sa météo : brouillard, vent, neige, grand soleil… Elle change un peu les règles de l\'étape, et le mauvais temps rapporte une prime.') + '</p>' +
      '<h3>Le refuge</h3><p>' + typo('Entre deux étapes, dépense tes pièces : recrute des <b>compagnons</b> (5 au plus), révise une <b>fiche</b> pour monter le niveau d\'une cordée, ou utilise un <b>outil</b> pour transformer ton paquet de cartes. Garder des pièces rapporte des intérêts. Le gardien pose aussi une <b>question</b> : une bonne réponse rapporte ' + M.GAIN_QUESTION + ' pièces.') + '</p>' +
      '<h3>Les aides</h3><p>' + typo('L\'<b>Indice</b> ' + D.icone('indice') + ' montre la meilleure cordée de ta main. La <b>Loupe</b> ' + D.icone('loupe') + ' (ou un appui long sur une carte) affiche les diviseurs d\'un nombre et sa décomposition en facteurs premiers. Après chaque cordée, le <b>guide</b> ' + D.icone('boussole') + ' te signale si tu pouvais faire mieux.') + '</p>' +
      '<h3>Niveaux et paquets</h3><p>' + typo('Trois niveaux : <b>Randonnée</b> (pour découvrir), <b>Ascension</b> (le jeu normal) et <b>Expédition</b> (pour les experts). Tu choisis aussi ton paquet de départ ; de nouveaux paquets se débloquent en jouant.') + '</p>' +
      '<h3>Jouer la même partie à plusieurs</h3><p>' + typo('Chaque partie a un <b>code</b> (visible dans le menu). Avec le même code, le même niveau et le même paquet, tout le monde reçoit les mêmes cartes et les mêmes rivaux. Le <b>défi du jour</b> fonctionne ainsi : une seule partie par jour, la même pour tous.') + '</p>' +
      '<h3>Au clavier</h3><p>' + typo('Touches <b>1</b> à <b>9</b> : choisir une carte · <b>Entrée</b> : jouer · <b>E</b> : échanger · <b>I</b> : indice · <b>L</b> : loupe · <b>Maj + flèche</b> : déplacer la carte ou le compagnon sélectionné.') + '</p>';
  }

  var pasTuto = 0;
  function ouvrirTuto(lancerEnsuite) {
    pasTuto = 0;
    function demo(ns) { return '<div class="tuto-demo">' + ns.map(function (n) { return htmlCarte({ n: n }, '', 'div'); }).join('') + '</div>'; }
    var pages = [
      '<h2>Bienvenue dans Cordée !</h2><p>' + typo('Tu pars à l\'assaut de quatre massifs. À chaque étape, il faut atteindre un <b>objectif de points</b> en jouant des cartes-nombres.') + '</p>' + demo([6, 12, 18]) +
      '<p>' + typo('Ces trois cartes ont un point commun : elles sont toutes dans la <b>table de 6</b>. Ensemble, elles forment une <b>cordée</b>.') + '</p>',
      '<h2>Chercher le point commun</h2><p>' + typo('Il existe plusieurs sortes de cordées. Par exemple :') + '</p>' + demo([7, 11, 13]) +
      '<p>' + typo('<b>Premiers</b> : des nombres qui ont exactement deux diviseurs : 1 et eux-mêmes.') + '</p>' + demo([2, 7, 14, 28]) +
      '<p>' + typo('<b>Diviseurs</b> : 2, 7 et 14 sont tous des diviseurs de 28. Il existe ' + (M.ORDRE_COMBOS.length - 1) + ' sortes de cordées, à découvrir dans le Carnet ' + D.icone('carnet') + '.') + '</p>',
      '<h2>Points × Coef</h2><p>' + typo('Une cordée rapporte ses <b>points</b> multipliés par son <b>coef</b>. Les nombres des cartes s\'ajoutent aux points.') + '</p>' +
      '<div class="tuto-calc"><div class="calc-case pts"><span>41</span><small>points</small></div><span class="fois">×</span><div class="calc-case coef"><span>6</span><small>coef</small></div><span class="egal">= 246</span></div>' +
      '<p>' + typo('Pour une <b>Table</b>, le coef est le <b>PGCD</b> des cartes. 6, 12 et 18 : PGCD 6, donc coef 6. Plus les nombres ont un grand diviseur commun, mieux c\'est !') + '</p>',
      '<h2>Le refuge et les compagnons</h2><p>' + typo('Après chaque étape, tu gagnes des pièces à dépenser au refuge. Tu peux y recruter des <b>compagnons</b> : de grands mathématiciens qui boostent certaines cartes.') + '</p>' +
      '<div class="tuto-demo" style="--kw:78px;--kh:104px">' + htmlCompagnon('eratosthene', { classe: 'vitrine' }) + htmlCompagnon('germain', { classe: 'vitrine' }) + htmlCompagnon('euler', { classe: 'vitrine' }) + '</div>' +
      '<p>' + typo('Ératosthène, par exemple, ajoute du coef pour chaque nombre premier. À toi de construire la meilleure équipe.') + '</p>',
      '<h2>L\'ordre compte</h2><p>' + typo('Tes cartes marquent <b>de gauche à droite</b>, puis tes compagnons agissent dans l\'ordre de ton équipe.') + '</p>' + demo([16, 12, 8, 4]) +
      '<p>' + typo('<b>Fais glisser</b> une carte ou un compagnon, à la souris ou au doigt, pour changer sa place. Un bonus qui multiplie rapporte plus s\'il passe <b>en dernier</b> !') + '</p>',
      '<h2>Les rivaux des sommets</h2><p>' + typo('En haut de chaque massif, un scientifique d\'une autre discipline t\'attend pour un <b>duel</b>, avec un défi bien à lui.') + '</p>' +
      '<div class="tuto-demo" style="--kw:78px;--kh:104px">' + htmlRival('galilee', { classe: 'vitrine' }) + htmlRival('tesla', { classe: 'vitrine' }) + htmlRival('curie', { classe: 'vitrine' }) + '</div>' +
      '<p>' + typo('Bloqué ? Le bouton <b>Indice</b> ' + D.icone('indice') + ' te montre la meilleure cordée de ta main, et la <b>Loupe</b> ' + D.icone('loupe') + ' les diviseurs d\'un nombre. Bonne ascension !') + '</p>'
    ];
    var h = pages.map(function (p, i) { return '<div class="tuto-pas' + (i === 0 ? ' vu' : '') + '">' + p + '</div>'; }).join('') +
      '<div class="tuto-points">' + pages.map(function (p, i) { return '<i' + (i === 0 ? ' class="vu"' : '') + '></i>'; }).join('') + '</div>' +
      '<div class="fenetre-pied"><button class="btn fantome fin" type="button" data-action="tuto-prec" id="tutoPrec" disabled>← Retour</button>' +
      '<button class="btn" type="button" data-action="tuto-suiv" id="tutoSuiv" data-lancer="' + (lancerEnsuite ? 1 : '') + '">Suivant →</button></div>';
    ouvrir(h, { fixe: !!lancerEnsuite });
  }
  function allerTuto(sens, bouton) {
    var pas = $('fenetre').querySelectorAll('.tuto-pas'), pts = $('fenetre').querySelectorAll('.tuto-points i');
    if (sens > 0 && pasTuto === pas.length - 1) {
      profil.tuto = true; sauverProfil();
      var lancer = bouton.dataset.lancer;
      fermer();
      if (lancer) ouvrirNouvelle();
      return;
    }
    pasTuto = Math.max(0, Math.min(pas.length - 1, pasTuto + sens));
    pas.forEach(function (p, i) { p.classList.toggle('vu', i === pasTuto); });
    pts.forEach(function (p, i) { p.classList.toggle('vu', i <= pasTuto); });
    $('tutoPrec').disabled = pasTuto === 0;
    $('tutoSuiv').textContent = pasTuto === pas.length - 1 ? (bouton.dataset.lancer || $('tutoSuiv').dataset.lancer ? 'Commencer l\'ascension' : 'J\'ai compris') : 'Suivant →';
    $('fenetre').scrollTop = 0;
    son('clic');
  }

  function ouvrirPaquet() {
    if (!run) return;
    var m = run.manche, enPioche = m ? m.pioche : run.paquet.map(function (c) { return c.uid; });
    var cartes = run.paquet.slice().sort(function (a, b) { return a.n - b.n || a.uid - b.uid; });
    ouvrir('<div class="sur-titre">Ton paquet · ' + pluriel(run.paquet.length, 'carte') + '</div><h2>Le paquet</h2>' +
      '<p>' + typo(m ? 'Il reste <b>' + pluriel(enPioche.length, 'carte') + '</b> dans la pioche. Les cartes grisées sont déjà sorties pour cette étape. Touche une carte pour voir sa fiche d\'identité.' : 'Touche une carte pour voir sa fiche d\'identité.') + '</p>' +
      '<div class="grille-paquet" data-loupe="1">' + cartes.map(function (c) { return htmlCarte(c, enPioche.indexOf(c.uid) < 0 ? 'sortie' : ''); }).join('') + '</div>', { large: true });
  }

  function optionLigne(texte, action, actif) {
    return '<div class="option-ligne"><span>' + texte + '</span><button class="pastille-btn' + (actif ? ' actif' : '') + '" type="button" data-action="' + action + '" aria-pressed="' + (actif ? 'true' : 'false') + '">' + (actif ? 'Oui' : 'Non') + '</button></div>';
  }
  function ouvrirMenu() {
    var enJeu = run && !$('ecranJeu').hidden;
    var h = '<div class="sur-titre">Cordée</div><h2>Menu</h2>' +
      optionLigne('Son', 'son', profil.son) +
      optionLigne('Animations rapides', 'vitesse', profil.vite) +
      optionLigne('Conseils du guide après chaque cordée', 'guide', profil.guide);
    if (enJeu) {
      h += '<div class="encart sac">' + D.icone(run.difficulte) + ' <b>' + M.DIFFICULTES[run.difficulte].nom + '</b> · ' + M.PAQUETS[run.depart].nom + (run.classe ? ' · ' + M.NOMS_CLASSES[run.classe] : '') +
        '<br>' + (run.defi === 'jour' ? 'Défi du jour : la même partie pour tout le monde.' :
          'Code de cette partie : <b class="code">' + run.code + '</b><br><small>' + typo('Donne ce code à un camarade : avec la même classe, le même niveau et le même paquet, il recevra les mêmes cartes que toi.') + '</small>') + '</div>';
    }
    h += '<div class="fenetre-pied" style="justify-content:stretch;flex-direction:column">' +
      '<button class="btn second" type="button" data-action="regles">Comment jouer ?</button>';
    if (enJeu) {
      h += '<button class="btn second" type="button" data-action="titre">Retour au titre (partie gardée)</button>' +
        '<button class="btn fantome" type="button" data-action="abandonner">Abandonner cette ascension</button>';
    }
    h += '</div>';
    ouvrir(h);
  }

  /* ════════════ LANCER / REPRENDRE ════════════ */
  var prepa = null;   // choix en cours dans la fenêtre « Nouvelle ascension »

  function ouvrirNouvelle(garde) {
    if (!prepa) {
      prepa = { difficulte: profil.choix.difficulte, depart: profil.choix.depart, code: '', classe: profil.classe };
      if (!M.PAQUETS[prepa.depart] || !M.paquetDebloque(prepa.depart, resumeProfil())) prepa.depart = 'classique';
    }
    if (prepa.classe === undefined) prepa.classe = profil.classe;
    if (!M.DIFFICULTES[prepa.difficulte]) prepa.difficulte = 'ascension';
    if (!M.PAQUETS[prepa.depart]) prepa.depart = 'classique';
    var p = resumeProfil(), s = partieGardee();
    var q = M.PAQUETS[prepa.depart], ouvert = M.paquetDebloque(prepa.depart, p);
    var h = '<div class="sur-titre">Nouvelle ascension</div><h2>Prépare ton sac</h2>' + htmlChoixClasse(prepa.classe, 'choisir-classe') +
      '<div class="rayon-titre">Niveau</div><div class="choix-niveaux">' + M.ORDRE_DIFFICULTES.map(function (id) {
        var d = M.DIFFICULTES[id], actif = id === prepa.difficulte;
        return '<button type="button" class="choix-niveau n-' + id + (actif ? ' actif' : '') + '" data-action="choisir-niveau" data-id="' + id + '" aria-pressed="' + actif + '">' +
          D.icone(id) + '<b>' + d.nom + '</b><small>' + d.sous + '</small></button>';
      }).join('') + '</div><p class="choix-desc">' + typo(M.DIFFICULTES[prepa.difficulte].desc) + '</p>' +
      '<div class="rayon-titre">Paquet de départ</div><div class="choix-paquets">' + M.ORDRE_PAQUETS.map(function (id) {
        var x = M.PAQUETS[id], ok = M.paquetDebloque(id, p), actif = id === prepa.depart;
        return '<button type="button" class="choix-paquet' + (actif ? ' actif' : '') + (ok ? '' : ' verrou') + '" data-action="choisir-paquet" data-id="' + id + '" aria-pressed="' + actif + '"' +
          ' aria-label="' + x.nom + (ok ? '' : ' (verrouillé)') + '">' + D.paquetArt(id) + '<span>' + x.nom + '</span>' +
          (ok ? (profil.succes[id + '|' + prepa.difficulte] ? '<i class="pastille gagne" title="Sommet final atteint avec ce paquet">' + D.icone('etoile') + '</i>' : '') : '<i class="pastille">' + D.icone('cadenas') + '</i>') + '</button>';
      }).join('') + '</div><p class="choix-desc"><b>' + q.nom + '</b> — ' + typo(q.desc) +
      (ouvert ? '' : '<br><span class="alerte-ligne">' + D.icone('cadenas') + ' Pour le débloquer : ' + typo(q.deblocage.texte) + '</span>') + '</p>' +
      '<details class="code-zone"' + (prepa.code ? ' open' : '') + '><summary>Jouer avec un code de partie</summary><p>' +
      typo('Avec le même code, la même classe, le même niveau et le même paquet, tout le monde reçoit les mêmes cartes et les mêmes rivaux : pratique pour se mesurer à toute la classe. Laisse vide pour une partie au hasard.') +
      '</p><input id="champCode" type="text" maxlength="12" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="Exemple : SOMMET" value="' + prepa.code + '" aria-label="Code de partie"></details>' +
      (s ? '<p class="astuce-ligne">' + typo('Ton ascension en cours (' + texteEtape(s.etape) + ') sera remplacée.') + '</p>' : '') +
      '<div class="fenetre-pied"><button class="btn fantome" type="button" data-action="fermer">Annuler</button>' +
      '<button class="btn" type="button" data-action="lancer"' + (ouvert ? '' : ' disabled') + '>' + (ouvert ? 'C\'est parti !' : 'Paquet verrouillé') + '</button></div>';
    ouvrir(h, { garde: !!garde });
  }
  function lireCode() { var c = $('champCode'); if (c && prepa) prepa.code = M.normaliserCode(c.value); }

  function demarrerNouvelle(options) {
    oublier(CLE_PARTIE);
    run = M.nouvellePartie(options);
    profil.record.parties = (profil.record.parties || 0) + 1;
    sauverProfil();
    sel = []; occupe = false;
    ouvrirIntro();
  }
  function nouvelle() {
    if (!profil.tuto) { ouvrirTuto(true); return; }
    ouvrirNouvelle();
  }
  function ouvrirDefi() {
    if (!profil.tuto) { profil.tuto = true; sauverProfil(); }
    var s = partieGardee(), deja = profil.jour[M.codeDuJour()];
    ouvrir('<div class="sur-titre">' + dateDuJour() + '</div><h2>' + D.icone('calendrier') + ' Le défi du jour</h2>' +
      '<p>' + typo('Aujourd\'hui, tout le monde joue <b>la même partie</b> : mêmes cartes, mêmes rivaux, même refuge. Niveau Ascension, paquet Classique. Qui ira le plus haut ?') + '</p>' +
      (deja ? '<div class="encart sac">Ton meilleur résultat du jour : <b>' + pluriel(deja.etapes, 'étape') + '</b>. Tu peux réessayer autant que tu veux.</div>' : '') +
      (s ? '<p class="astuce-ligne">' + typo('Ton ascension en cours (' + texteEtape(s.etape) + ') sera remplacée.') + '</p>' : '') +
      '<div class="fenetre-pied"><button class="btn fantome" type="button" data-action="fermer">Annuler</button>' +
      '<button class="btn" type="button" data-action="lancer-defi">Relever le défi</button></div>');
  }
  function reprendre() {
    var s = partieGardee();
    if (!s) { majTitre(); return; }
    run = s; sel = []; occupe = false;
    ecran('jeu');
    if (run.phase === 'jeu' && run.manche) {
      var etat = M.etatManche(run);
      if (etat === 'gagne') { afficherManche(); occupe = true; etapeGagnee(); }
      else if (etat === 'perdu') { afficherManche(); finDePartie(); }
      else afficherManche(true);
    } else if ((run.phase === 'bilan' || run.phase === 'refuge') && run.refuge) {
      run.phase = 'refuge';
      afficherRefuge();
    } else {
      run.phase = 'intro';
      ouvrirIntro();
    }
  }

  /* ════════════ ACTIONS ════════════ */
  function refuser(bouton) { son('erreur'); rejouerAnim(bouton, 'secoue'); }

  var ACTIONS = {
    'fermer': function () { fermer(); },
    'fermer-fiche': function () { fermerFiche(); },
    'commencer': function () { commencerEtape(); },
    'refuge': function () { entrerRefuge(); },
    'titre': function () { fermer(); ecran('titre'); },
    'nouvelle': function () { fermer(); ecran('titre'); ouvrirNouvelle(); },
    'choisir-classe': function (b) { lireCode(); prepa.classe = b.dataset.id || null; son('clic'); ouvrirNouvelle(true); },
    'choisir-niveau': function (b) { lireCode(); prepa.difficulte = b.dataset.id; son('clic'); ouvrirNouvelle(true); },
    'choisir-paquet': function (b) { lireCode(); prepa.depart = b.dataset.id; son(b.classList.contains('verrou') ? 'erreur' : 'clic'); ouvrirNouvelle(true); },
    'lancer': function () {
      lireCode();
      if (!M.paquetDebloque(prepa.depart, resumeProfil())) return;
      profil.choix = { difficulte: prepa.difficulte, depart: prepa.depart };
      profil.classe = prepa.classe || null;
      var o = { difficulte: prepa.difficulte, depart: prepa.depart, code: prepa.code, classe: profil.classe };
      prepa.code = '';
      fermer(); demarrerNouvelle(o);
    },
    'lancer-defi': function () { fermer(); demarrerNouvelle({ difficulte: 'ascension', depart: 'classique', code: M.codeDuJour(), defi: 'jour', classe: profil.classe }); },
    'entrainement': function () { if (!profil.tuto) { profil.tuto = true; sauverProfil(); } son('clic'); ouvrirEntrainement(); },
    'entr-classe': function (b) { profil.classe = b.dataset.id || null; if (prepa) prepa.classe = profil.classe; sauverProfil(); son('clic'); ouvrirEntrainement(); majTitre(); },
    'entr-lancer': function (b) { son('clic'); lancerEntrainement(b.dataset.theme || null); },
    'entr-repondre': function (b) { repondreEntr(+b.dataset.i); },
    'entr-suite': function () { suiteEntr(); },
    'progres': function () { son('clic'); ouvrirCarnet('progres'); },
    'guide': function () { profil.guide = !profil.guide; sauverProfil(); ouvrirMenu(); },
    'repondre': function (b) {
      var res = M.repondreQuestion(run, +b.dataset.i);
      if (!res) return;
      noterNotion(run.refuge.question.theme, res.juste);
      if (res.juste) gagnerXp(M.XP.question);
      evenement({ t: 'question', juste: res.juste });
      son(res.juste ? 'bonne' : 'mauvaise'); sauver(); afficherRefuge();
      if (res.juste) { confettis(18); rejouerAnim(document.querySelector('.bourse'), 'pulse'); }
    },
    'regles': function () { ouvrirTuto(false); },
    'abandonner': function () {
      ouvrir('<h2>Abandonner l\'ascension ?</h2><p>' + typo('Ta partie en cours sera effacée. Tes records et ton carnet sont gardés.') + '</p>' +
        '<div class="fenetre-pied"><button class="btn fantome" type="button" data-action="fermer">Continuer à jouer</button>' +
        '<button class="btn" type="button" data-action="abandonner-oui">Abandonner</button></div>');
    },
    'abandonner-oui': function () {
      profil.record.etape = Math.max(profil.record.etape, run.etape); sauverProfil();
      oublier(CLE_PARTIE); run = null; fermer(); ecran('titre');
    },
    'vitesse': function () { profil.vite = !profil.vite; sauverProfil(); ouvrirMenu(); },
    'son': function () { basculerSon(); ouvrirMenu(); },
    'onglet': function (b) { ouvrirCarnet(b.dataset.onglet); },
    'tuto-suiv': function (b) { allerTuto(1, b); },
    'tuto-prec': function (b) { allerTuto(-1, b); },
    'recruter': function (b) {
      var res = M.acheterCompagnon(run, +b.dataset.idx);
      if (res !== 'ok') { refuser(b); return; }
      var recrue = run.compagnons[run.compagnons.length - 1].id;
      if (profil.recrutes.indexOf(recrue) < 0) { profil.recrutes.push(recrue); sauverProfil(); verifierDeblocages(); }
      evenement({ t: 'recrue' });
      son('achat'); fermerFiche(); sauver(); afficherRefuge();
      rejouerAnim($('equipe').children[run.compagnons.length - 1], 'agit');
    },
    'fiche': function (b) {
      if (M.acheterFiche(run, +b.dataset.idx) !== 'ok') { refuser(b); return; }
      son('achat'); sauver(); afficherRefuge();
    },
    'outil': function (b) { ouvrirChoixCarte(+b.dataset.idx); },
    'appliquer': function (b) {
      if (!choix || (choix.uid == null && choix.slot == null)) return;
      var slot = choix.slot, res = M.acheterOutil(run, choix.idx, choix.uid, slot);
      if (res === 'minimum') { b.textContent = 'Il te faut au moins 12 cartes'; refuser(b); return; }
      if (res !== 'ok') { refuser(b); return; }
      if (slot != null) evenement({ t: 'finition' });
      son('achat'); fermer(); sauver(); afficherRefuge();
      if (slot != null) rejouerAnim($('equipe').children[slot], 'agit');
    },
    'relancer': function (b) {
      if (!M.relancer(run)) { refuser(b); return; }
      son('echange'); sauver(); afficherRefuge();
    },
    'suivant': function () {
      M.etapeSuivante(run);
      ouvrirIntro();
    },
    'vendre': function (b) {
      M.vendreCompagnon(run, +b.dataset.slot);
      son('piece'); fermerFiche(); sauver();
      if (run.phase === 'refuge') afficherRefuge(); else { majEquipe(); piecesVues = run.pieces; majCompteurs(); if (run.manche) majApercu(); }
    },
    'trier': function () {
      if (occupe || !run || !run.manche) return;
      var avant = rects('#main .carte');
      M.trierMain(run); sauver(); son('echange');
      mainAffichee = run.manche.main.slice();
      dessinerMain(); glisser(avant, '#main .carte'); majApercu();
    },
    'gauche': function (b) { deplacer(+b.dataset.slot, -1); },
    'droite': function (b) { deplacer(+b.dataset.slot, 1); }
  };
  function deplacer(slot, sens) {
    if (!M.deplacerCompagnon(run, slot, sens)) return;
    son('clic'); sauver(); majEquipe();
    ouvrirCompagnon(run.compagnons[slot + sens].id, { slot: slot + sens });
    if (run.phase === 'jeu' && run.manche && !occupe) majApercu();
  }

  function basculerSon() {
    profil.son = !profil.son; sauverProfil();
    $('btnSon').innerHTML = D.icone(profil.son ? 'son' : 'muet');
    if (profil.son) son('clic');
  }

  document.addEventListener('click', function (e) {
    if (vientDeGlisser) { e.preventDefault(); e.stopPropagation(); return; }
    var cible = e.target.closest('#fenetre .compagnon[data-cible]');
    if (cible && choix) {
      if (cible.disabled) return;
      choix.slot = +cible.dataset.cible; choix.uid = null;
      $('fenetre').querySelectorAll('.choisie').forEach(function (x) { x.classList.remove('choisie'); });
      cible.classList.add('choisie');
      var outil = M.OUTILS[run.refuge.outils[choix.idx]], bt = $('btnAppliquer');
      bt.disabled = false;
      bt.innerHTML = outil.nom + ' sur ' + M.COMPAGNONS[run.compagnons[choix.slot].id].nom + ' · ' + M.prixOutil(run.refuge.outils[choix.idx], true) + ' ' + P;
      son('select');
      return;
    }
    var b = e.target.closest('[data-action]');
    if (b) {
      if (b.disabled) return;
      var f = ACTIONS[b.dataset.action];
      if (f) { f(b); return; }
    }
    // Rival : sa fiche (panneau, carnet)
    var rival = e.target.closest('[data-rival]');
    if (rival && !rival.classList.contains('vitrine') && rival.dataset.rival) { ouvrirRival(rival.dataset.rival); return; }
    // Carte de compagnon : ouvre sa fiche (équipe, refuge ou carnet)
    var comp = e.target.closest('.compagnon[data-comp]');
    if (comp && !comp.classList.contains('vitrine')) {
      ouvrirCompagnon(comp.dataset.comp, {
        slot: comp.dataset.slot != null ? +comp.dataset.slot : null,
        offre: comp.dataset.offre != null ? +comp.dataset.offre : null
      });
      return;
    }
    // Cartes dans une fenêtre : choix pour un outil, ou loupe
    var carte = e.target.closest('#fenetre .grille-paquet .carte');
    if (carte) {
      if (avalerClic) { avalerClic = false; return; }
      if (choix) {
        choix.uid = +carte.dataset.uid; choix.slot = null;
        $('fenetre').querySelectorAll('.choisie').forEach(function (x) { x.classList.remove('choisie'); });
        carte.classList.add('choisie');
        var o = M.OUTILS[run.refuge.outils[choix.idx]], bouton = $('btnAppliquer');
        bouton.disabled = false;
        bouton.innerHTML = o.nom + ' sur le ' + carte.dataset.n + ' · ' + o.prix + ' ' + P;
        son('select');
      } else {
        ouvrirLoupe(+carte.dataset.n, +carte.dataset.uid);
      }
      return;
    }
    // Clic sur le voile : ferme
    if (e.target === $('loupe')) { fermerFiche(); return; }
    if (e.target === $('modale') && !$('modale').dataset.fixe) fermer();
  });

  $('main').addEventListener('click', function (e) {
    var el = e.target.closest('.carte');
    if (!el || occupe || !run || !run.manche || vientDeGlisser) return;
    if (avalerClic) { avalerClic = false; return; }
    var uid = +el.dataset.uid;
    if (loupeActive) { ouvrirLoupe(+el.dataset.n, uid); return; }
    var i = sel.indexOf(uid);
    if (i >= 0) { sel.splice(i, 1); son('deselect'); majApercu(); return; }
    if (sel.length >= run.manche.maxCartes) {
      son('erreur'); rejouerAnim(el, 'secoue');
      majApercu('<span class="astuce">Tu ne peux jouer que ' + run.manche.maxCartes + ' cartes à la fois.</span>');
      return;
    }
    sel.push(uid); son('select');
    majApercu();
  });

  /* ════════════ GLISSER-DÉPOSER (souris, doigt, stylet) ════════════
     Les compagnons agissent et les cartes marquent de gauche à droite :
     on les range en les faisant glisser. Un simple clic garde son rôle habituel. */
  var glisse = null, vientDeGlisser = false;
  function cibleGlisse(e) {
    if (!run || occupe || e.button || !$('modale').hidden || !$('loupe').hidden) return null;
    var comp = e.target.closest('#equipe .compagnon[data-slot]');
    if (comp && run.compagnons.length > 1 && (run.phase === 'jeu' || run.phase === 'refuge')) return { el: comp, zone: $('equipe'), type: 'comp' };
    var carte = e.target.closest('#main .carte');
    if (carte && run.phase === 'jeu' && run.manche && !loupeActive && run.manche.main.length > 1) return { el: carte, zone: $('main'), type: 'carte' };
    return null;
  }
  function freresDe(g) {
    return Array.prototype.filter.call(g.zone.children, function (c) { return c !== g.el && (g.type === 'carte' || c.dataset.slot != null); });
  }
  function commencerGlisse(e) {
    var g = glisse, el = g.el, r = el.getBoundingClientRect(), st = getComputedStyle(el);
    clearTimeout(minuterie);
    g.actif = true;
    g.depart = Array.prototype.indexOf.call(g.zone.children, el);
    var f = el.cloneNode(true);
    f.classList.remove('sel', 'arrive', 'hors-cordee'); f.classList.add('fantome-glisse');
    f.removeAttribute('data-slot'); f.removeAttribute('data-uid');
    ['--cw', '--ch', '--kw', '--kh'].forEach(function (v) { f.style.setProperty(v, st.getPropertyValue(v)); });
    f.style.left = r.left + 'px'; f.style.top = r.top + 'px'; f.style.width = r.width + 'px'; f.style.height = r.height + 'px';
    document.body.appendChild(f);
    g.fantome = f; g.dx0 = r.left - g.x0; g.dy0 = r.top - g.y0;
    el.classList.add('en-glisse');
    document.body.classList.add('glisse-en-cours');
    try { el.setPointerCapture(e.pointerId); } catch (err) {}
    son('select');
  }
  /* Déplace la place vide là où pointe le doigt ; les voisines s'écartent en douceur */
  function replacer(x) {
    var g = glisse, el = g.el, freres = freresDe(g);
    var origine = el.getBoundingClientRect().left - el.offsetLeft;
    var gauches = freres.map(function (c) { return origine + c.offsetLeft; });
    var avantQui = null;
    for (var i = 0; i < freres.length; i++) {
      var fin = i + 1 < freres.length ? Math.min(gauches[i + 1], gauches[i] + freres[i].offsetWidth) : gauches[i] + freres[i].offsetWidth;
      if (x < (gauches[i] + fin) / 2) { avantQui = freres[i]; break; }
    }
    if (!avantQui && g.type === 'comp') avantQui = g.zone.querySelector('.compagnon.vide');
    if (el.nextElementSibling === avantQui) return;
    g.zone.insertBefore(el, avantQui);
    var origine2 = el.getBoundingClientRect().left - el.offsetLeft;
    freres.forEach(function (c, k) {
      var d = gauches[k] - (origine2 + c.offsetLeft);
      if (Math.abs(d) < 1) return;
      var haut = c.classList.contains('sel') ? ',-24px' : ',0';
      c.style.transition = 'none';
      c.style.transform = 'translate(' + d + 'px' + haut + ')';
      void c.offsetWidth;
      c.style.transition = 'transform .2s cubic-bezier(.2,.8,.2,1)';
      c.style.transform = '';
      setTimeout(function () { c.style.transition = ''; }, 220);
    });
  }
  function finirGlisse(annule) {
    var g = glisse;
    glisse = null;
    if (!g || !g.actif) return;
    g.fantome.remove();
    g.el.classList.remove('en-glisse');
    document.body.classList.remove('glisse-en-cours');
    vientDeGlisser = true;
    setTimeout(function () { vientDeGlisser = false; }, 320);
    if (!run) return;
    var arrivee = annule ? g.depart : Array.prototype.indexOf.call(g.zone.children, g.el);
    if (g.type === 'comp') {
      if (arrivee !== g.depart && M.placerCompagnon(run, g.depart, arrivee)) { son('pose'); sauver(); }
      majEquipe();
      if (run.phase === 'jeu' && run.manche && !occupe) majApercu();
    } else if (run.manche) {
      if (arrivee !== g.depart && !occupe && M.placerCarte(run, g.depart, arrivee)) { son('pose'); sauver(); }
      if (!occupe) { mainAffichee = run.manche.main.slice(); dessinerMain(); majApercu(); }
    }
  }
  document.addEventListener('pointerdown', function (e) {
    if (glisse) return;
    var c = cibleGlisse(e);
    if (c) glisse = { el: c.el, zone: c.zone, type: c.type, id: e.pointerId, x0: e.clientX, y0: e.clientY, actif: false, tactile: e.pointerType === 'touch' };
  });
  document.addEventListener('pointermove', function (e) {
    var g = glisse;
    if (!g || e.pointerId !== g.id) return;
    var dx = e.clientX - g.x0, dy = e.clientY - g.y0;
    if (!g.actif) {
      if (Math.abs(dx) < 9 && Math.abs(dy) < 9) return;
      if (occupe || (g.tactile && Math.abs(dy) > Math.abs(dx) * 1.5)) { glisse = null; return; }   // geste vertical : la page défile
      commencerGlisse(e);
    }
    e.preventDefault();
    g.fantome.style.transform = 'translate(' + dx + 'px,' + dy + 'px) scale(1.07) rotate(' + Math.max(-7, Math.min(7, dx / 16)) + 'deg)';
    replacer(e.clientX);
  }, { passive: false });
  document.addEventListener('pointerup', function (e) { if (glisse && e.pointerId === glisse.id) finirGlisse(false); });
  document.addEventListener('pointercancel', function (e) { if (glisse && e.pointerId === glisse.id) finirGlisse(true); });
  window.addEventListener('blur', function () { if (glisse) finirGlisse(true); });

  /* Loupe : clic droit ou appui long sur n'importe quelle carte-nombre */
  document.addEventListener('contextmenu', function (e) {
    var el = e.target.closest('.carte[data-n]');
    if (!el) return;
    e.preventDefault();
    ouvrirLoupe(+el.dataset.n, +el.dataset.uid || 0);
  });
  var minuterie = null;
  document.addEventListener('pointerdown', function (e) {
    var el = e.target.closest('.carte[data-n]');
    if (!el || e.button) return;
    clearTimeout(minuterie);
    minuterie = setTimeout(function () {
      avalerClic = true;
      setTimeout(function () { avalerClic = false; }, 700);
      ouvrirLoupe(+el.dataset.n, +el.dataset.uid || 0);
    }, 520);
  });
  ['pointerup', 'pointercancel', 'pointermove', 'scroll'].forEach(function (ev) {
    document.addEventListener(ev, function (e) {
      if (ev === 'pointermove' && Math.abs(e.movementX) + Math.abs(e.movementY) < 6) return;
      clearTimeout(minuterie);
    }, true);
  });

  $('btnJouer').addEventListener('click', jouerSelection);
  $('btnEchanger').addEventListener('click', echangerSelection);
  $('btnIndice').addEventListener('click', donnerIndice);
  $('btnDefi').addEventListener('click', ouvrirDefi);
  $('btnEntr').addEventListener('click', function () { ACTIONS.entrainement(); });
  $('titreRang').addEventListener('click', function () { ACTIONS.progres(); });
  $('zoneJeu').addEventListener('click', function () { if (occupe) accelere = true; });
  $('btnPioche').addEventListener('click', ouvrirPaquet);
  $('btnPaquet').addEventListener('click', ouvrirPaquet);
  $('btnLoupe').addEventListener('click', function () {
    loupeActive = !loupeActive;
    $('btnLoupe').classList.toggle('actif', loupeActive);
    son('clic');
    if (run && run.manche && !occupe && run.phase === 'jeu') {
      majApercu(loupeActive ? '<span class="astuce">Loupe activée : touche une carte pour voir sa fiche d\'identité. Touche encore la loupe pour revenir au jeu.</span>' : null);
    }
  });
  $('btnCarnet').addEventListener('click', function () { ouvrirCarnet(); });
  $('btnSon').addEventListener('click', basculerSon);
  $('btnMenu').addEventListener('click', ouvrirMenu);
  $('btnNouvelle').addEventListener('click', nouvelle);
  $('btnReprendre').addEventListener('click', reprendre);
  $('btnRegles').addEventListener('click', function () { ouvrirTuto(false); });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      if (!$('loupe').hidden) fermerFiche();
      else if (!$('modale').hidden && !$('modale').dataset.fixe) fermer();
      return;
    }
    // Raccourcis pendant une étape : 1-9 (cartes), Entrée (jouer), E, I, L
    var c = e.target, champ = c && (c.tagName === 'INPUT' || c.tagName === 'TEXTAREA');
    if (champ || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.shiftKey && (e.key === 'ArrowLeft' || e.key === 'ArrowRight') && run && !occupe && $('modale').hidden && $('loupe').hidden && c && c.closest) {
      var sens = e.key === 'ArrowLeft' ? -1 : 1, elC = c.closest('#main .carte'), elK = c.closest('#equipe .compagnon[data-slot]');
      if (elC && run.manche && run.phase === 'jeu') {
        var pos = Array.prototype.indexOf.call($('main').children, elC);
        if (M.placerCarte(run, pos, pos + sens)) { sauver(); mainAffichee = run.manche.main.slice(); dessinerMain(); majApercu(); $('main').children[pos + sens].focus(); }
        e.preventDefault(); return;
      }
      if (elK) {
        var sl = +elK.dataset.slot;
        if (M.placerCompagnon(run, sl, sl + sens)) { sauver(); majEquipe(); if (run.phase === 'jeu' && run.manche) majApercu(); $('equipe').children[sl + sens].focus(); }
        e.preventDefault(); return;
      }
    }
    if (entr && entr.q && !$('modale').hidden && $('loupe').hidden) {
      if (/^[1-4]$/.test(e.key) && entr.q.reponse == null) { repondreEntr(+e.key - 1); e.preventDefault(); }
      return;
    }
    if (!$('modale').hidden || !$('loupe').hidden || $('ecranJeu').hidden || !run || run.phase !== 'jeu' || !run.manche || occupe) return;
    var k = e.key.toLowerCase();
    if (/^[0-9]$/.test(k)) {
      var el = $('main').children[k === '0' ? 9 : +k - 1];
      if (el) el.click();
      e.preventDefault();
    } else if (k === 'enter') {
      if (c && c.tagName === 'BUTTON' && !c.closest('#main')) return;   // un bouton a le focus : il fait son travail
      e.preventDefault(); jouerSelection();
    } else if (k === 'e') echangerSelection();
    else if (k === 'i') donnerIndice();
    else if (k === 'l') $('btnLoupe').click();
  });
  window.addEventListener('resize', ajusterMain);

  /* ════════════ DÉMARRAGE ════════════ */
  $('btnSon').innerHTML = D.icone(profil.son ? 'son' : 'muet');
  $('btnCarnet').innerHTML = D.icone('carnet') + ' <span>Carnet</span>';
  $('btnMenu').innerHTML = D.icone('menu');
  $('btnPaquet').innerHTML = D.icone('paquet') + ' <span>Paquet</span>';
  $('btnLoupe').innerHTML = D.icone('loupe') + ' <span>Loupe</span>';
  $('btnJouer').innerHTML = D.icone('corde') + ' Jouer la cordée';
  $('btnEchanger').innerHTML = D.icone('echange') + ' Échanger';
  $('icoCordees').innerHTML = D.icone('corde');
  $('icoEchanges').innerHTML = D.icone('echange');
  $('icoPieces').innerHTML = P;
  // Une petite cordée de grimpeurs sur la crête du décor
  $('cordeeDecor').innerHTML = D.decorCordee();
  $('btnIndice').innerHTML = D.icone('indice') + ' <span>Indice</span>';
  $('legende').innerHTML = 'Repères : <span class="etiq e-premier">P</span> nombre premier · <span class="etiq e-carre">5²</span> carré parfait · <span class="etiq e-cube">2³</span> cube';
  // Sur l'écran titre : quelques compagnons tirés au hasard
  (function () {
    var ids = Object.keys(M.COMPAGNONS).sort(function () { return Math.random() - 0.5; }).slice(0, 5);
    $('apercuEquipe').innerHTML = ids.map(function (id) {
      return '<span class="medaillon r-' + M.COMPAGNONS[id].rarete + '">' + D.portrait(id) + '</span>';
    }).join('') + '<span class="apercu-texte">' + Object.keys(M.COMPAGNONS).length + ' mathématiciens à recruter<br>' + Object.keys(M.RIVAUX).length + ' rivaux à défier aux sommets</span>';
  })();
  ecran('titre');

  // Pour les essais automatiques
  window.__cordee = { run: function () { return run; }, profil: profil, mesurerSon: mesurerSon, quetes: quetes, evenement: evenement, occupe: function () { return occupe; }, sel: function () { return sel.slice(); },
    rafraichir: function () { if (run.phase === 'refuge') afficherRefuge(); else if (run.manche) afficherManche(); },
    intro: function () { fermer(); fermerFiche(); occupe = false; run.manche = null; run.refuge = null; run.phase = 'intro'; ouvrirIntro(); } };
})();
