/* ═══════════════════════════════════════════════════════════════
   cordee-interface.js — Mathenlarge
   Affichage et animations du jeu « Cordée » (jeu_cordee.html).
   Les règles sont dans cordee-moteur.js : ici, on ne fait que montrer.

   Sauvegarde (dans le navigateur) :
     cordee-partie-v1 : l'ascension en cours (reprise possible)
     cordee-profil-v1 : réglages, records, compagnons déjà rencontrés
   ═══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var M = window.CordeeMoteur, D = window.CordeeDessins;
  var P = D.icone('piece');   // la petite pièce d'or, utilisée partout
  var CLE_PARTIE = 'cordee-partie-v1', CLE_PROFIL = 'cordee-profil-v1';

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
  function sauverProfil() { ecrire(CLE_PROFIL, profil); }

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
  var calme = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function pause(ms) {
    var k = (profil.vite ? 0.55 : 1) * (accelere ? 0.3 : 1) * (calme ? 0.4 : 1);
    return new Promise(function (r) { setTimeout(r, ms * k); });
  }

  /* ════════════ SONS (petit synthétiseur, aucun fichier) ════════════ */
  var audio = null;
  function note(f, duree, type, vol, quand) {
    if (!profil.son) return;
    try {
      if (!audio) audio = new (window.AudioContext || window.webkitAudioContext)();
      if (audio.state === 'suspended') audio.resume();
      var t = audio.currentTime + (quand || 0), o = audio.createOscillator(), g = audio.createGain();
      o.type = type || 'triangle';
      o.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol || 0.07, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + duree);
      o.connect(g); g.connect(audio.destination);
      o.start(t); o.stop(t + duree + 0.03);
    } catch (e) {}
  }
  var GAMME = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26, 28, 31];
  function hauteur(i) { return Math.pow(2, GAMME[Math.min(i || 0, GAMME.length - 1)] / 12); }
  function son(nom, i) {
    switch (nom) {
      case 'select': note(620, 0.07, 'triangle', 0.05); break;
      case 'deselect': note(440, 0.06, 'triangle', 0.04); break;
      case 'base': note(330, 0.14, 'sine', 0.07); break;
      case 'carte': note(392 * hauteur(i), 0.13, 'triangle', 0.07); break;
      case 'coef': note(392 * hauteur(i), 0.15, 'square', 0.03); break;
      case 'fois': note(392 * hauteur(i), 0.1, 'sawtooth', 0.035); note(588 * hauteur(i), 0.16, 'sawtooth', 0.035, 0.07); break;
      case 'neutre': note(150, 0.13, 'square', 0.03); break;
      case 'total': [523, 659, 784].forEach(function (f, k) { note(f, 0.2, 'triangle', 0.07, k * 0.06); }); break;
      case 'victoire': [523, 659, 784, 1047].forEach(function (f, k) { note(f, 0.28, 'triangle', 0.08, k * 0.11); }); break;
      case 'sommet': [523, 659, 784, 1047, 1319, 1568].forEach(function (f, k) { note(f, 0.34, 'triangle', 0.08, k * 0.12); }); break;
      case 'defaite': [392, 330, 262, 196].forEach(function (f, k) { note(f, 0.3, 'sine', 0.07, k * 0.16); }); break;
      case 'piece': note(1320, 0.07, 'sine', 0.05); note(1760, 0.12, 'sine', 0.05, 0.06); break;
      case 'achat': note(330, 0.08, 'square', 0.035); note(495, 0.12, 'square', 0.035, 0.07); break;
      case 'echange': note(320, 0.09, 'sine', 0.05); note(250, 0.11, 'sine', 0.05, 0.06); break;
      case 'erreur': note(140, 0.16, 'sawtooth', 0.035); break;
      case 'clic': note(500, 0.05, 'triangle', 0.035); break;
    }
  }

  /* ════════════ BRIQUES D'AFFICHAGE ════════════ */
  var GEMMES = { renforcee: D.icone('renfort'), brillante: D.icone('polissage'), cristal: D.icone('cristal'), doree: D.icone('piece') };
  var NOMS_COURTS = { germain: 'Germain', noether: 'Noether', lovelace: 'Lovelace', johnson: 'Johnson', chatelet: 'Du Châtelet', khwarizmi: 'Khwârizmî' };

  function htmlCarte(c, classes, balise) {
    var b = c.bonus ? M.BONUS_CARTE[c.bonus] : null;
    balise = balise || 'button';
    return '<' + balise + (balise === 'button' ? ' type="button"' : '') +
      ' class="carte' + (c.bonus ? ' b-' + c.bonus : '') + (classes ? ' ' + classes : '') + '"' +
      (c.uid ? ' data-uid="' + c.uid + '"' : '') + ' data-n="' + c.n + '"' +
      ' aria-label="Carte ' + c.n + (b ? ', ' + b.nom.toLowerCase() : '') + '">' +
      '<span class="coin">' + c.n + '</span><span class="num">' + c.n + '</span><span class="coin bas">' + c.n + '</span>' +
      (b ? '<span class="gemme">' + GEMMES[c.bonus] + '</span>' : '') +
      '</' + balise + '>';
  }

  function htmlCompagnon(id, o) {
    o = o || {};
    var d = M.COMPAGNONS[id];
    return '<button type="button" class="compagnon r-' + d.rarete + (o.classe ? ' ' + o.classe : '') + '" data-comp="' + id + '"' +
      (o.slot != null ? ' data-slot="' + o.slot + '"' : '') + (o.offre != null ? ' data-offre="' + o.offre + '"' : '') +
      ' aria-label="' + d.nom + '">' +
      D.portrait(id) + '<span class="cnom">' + (NOMS_COURTS[id] || d.nom) + '</span></button>';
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
    var f = $('fenetre');
    f.className = 'fenetre' + (o.large ? ' large' : '');
    f.innerHTML = (o.fixe ? '' : '<button class="fermer" type="button" data-action="fermer" aria-label="Fermer">✕</button>') + html;
    $('modale').dataset.fixe = o.fixe ? '1' : '';
    $('modale').hidden = false;
    f.scrollTop = 0;
    var b = f.querySelector('.btn:not(.fantome):not(.second)');
    if (b) b.focus({ preventScroll: true });
  }
  function fermer() { $('modale').hidden = true; $('fenetre').innerHTML = ''; choix = null; }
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
    h += '<div class="sur-titre" style="color:var(--' + d.rarete + ')">Compagnon · ' + M.RARETES[d.rarete].nom + '</div><h2>' + d.nom + '</h2>';
    h += '<div class="identite grand-portrait">' + htmlCompagnon(id, { classe: 'vitrine' }) + '<dl><dt>Effet</dt><dd>' + typo(d.effet) + '</dd>';
    if (o.slot != null && d.effetDynamique) h += '<dd style="margin-top:4px">' + typo(d.effetDynamique(run.compagnons[o.slot])) + '</dd>';
    if (o.slot != null && d.copie) {
      var e = M.effectif(run.compagnons, o.slot);
      h += '<dd style="margin-top:4px">' + (e ? 'Il copie en ce moment <b>' + e.def.nom + '</b>.' : 'Personne à sa droite : il ne copie rien pour l\'instant.') + '</dd>';
    }
    h += '</dl></div><div class="encart histoire">' + typo(d.histoire) + '</div>';
    h += '<div class="fenetre-pied">';
    if (o.slot != null && !occupe) {
      h += '<button class="btn fin fantome" type="button" data-action="gauche" data-slot="' + o.slot + '"' + (o.slot === 0 ? ' disabled' : '') + '>◀ Déplacer</button>';
      h += '<button class="btn fin fantome" type="button" data-action="droite" data-slot="' + o.slot + '"' + (o.slot >= run.compagnons.length - 1 ? ' disabled' : '') + '>Déplacer ▶</button>';
      h += '<button class="btn fin second" type="button" data-action="vendre" data-slot="' + o.slot + '">Se séparer · +' + M.prixRevente(id) + ' ' + P + '</button>';
    }
    if (o.offre != null) {
      var plein = run.compagnons.length >= M.MAX_COMPAGNONS, pauvre = run.pieces < d.prix;
      h += '<button class="btn fin" type="button" data-action="recruter" data-idx="' + o.offre + '"' + (plein || pauvre ? ' disabled' : '') + '>' +
        (plein ? 'Équipe complète' : 'Recruter · ' + d.prix + ' ' + P) + '</button>';
    }
    h += '</div>';
    ouvrirFiche(h);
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

  function majTitre() {
    var s = lire(CLE_PARTIE), ok = s && s.v === 1 && s.paquet && s.phase;
    $('btnReprendre').hidden = !ok;
    if (ok) $('reprendreInfo').textContent = texteEtape(s.etape) + ' · ' + s.pieces + ' pièces';
    $('btnNouvelle').className = ok ? 'btn second' : 'btn';
    var r = profil.record, t = [];
    if (r.parties) {
      t.push('Meilleure ascension : étape ' + Math.min(r.etape, M.NB_ETAPES) + '/' + M.NB_ETAPES + (r.etape > M.NB_ETAPES ? ' (+' + (r.etape - M.NB_ETAPES) + ' au-delà)' : ''));
      if (r.victoires) t.push('Toit des Nombres atteint ' + r.victoires + ' fois');
      if (r.meilleure) t.push('Meilleure cordée : ' + nb(r.meilleure) + ' points');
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
    var m = run.manche, obj = m ? m.objectif : M.objectifDe(run.etape, M.aleaDe(run, run.etape));
    $('scoreVal').textContent = nb(v);
    $('objectifVal').textContent = nb(obj);
    $('jauge').firstElementChild.style.width = Math.min(100, 100 * v / obj) + '%';
    $('jauge').classList.toggle('plein', v >= obj);
  }
  function majPanneau() {
    var info = M.infoEtape(run.etape), m = run.manche;
    document.body.dataset.massif = Math.min(4, info.massif);
    $('etapeMassif').textContent = info.nomMassif;
    $('etapeNom').textContent = info.nomEtape + (info.infini ? ' · étape ' + (run.etape + 1) : ' · ' + (run.etape + 1) + '/' + M.NB_ETAPES);
    var aleaId = m ? m.alea : M.aleaDe(run, run.etape), a = aleaId && M.ALEAS[aleaId];
    $('etapeAlea').hidden = !a;
    if (a) $('etapeAlea').innerHTML = D.icone(aleaId) + ' <b>' + a.nom + '</b> — ' + typo(a.desc);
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
    var h = '';
    for (var i = 0; i < M.MAX_COMPAGNONS; i++) {
      var c = run.compagnons[i];
      h += c ? htmlCompagnon(c.id, { slot: i }) : '<div class="compagnon vide">' + D.icone('sommet') + '</div>';
    }
    $('equipe').innerHTML = h;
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
    var k = 0;
    $('main').innerHTML = mainAffichee.map(function (u) {
      var c = M.carte(run, u), cl = [];
      if (sel.indexOf(u) >= 0) cl.push('sel');
      if (M.estNeutralisee(run, c)) cl.push('neutre');
      var h = htmlCarte(c, cl.join(' '));
      if (nouvelles && nouvelles.indexOf(u) >= 0) {
        h = h.replace('class="carte', 'style="animation-delay:' + (k++ * 55) + 'ms" class="carte arrive');
      }
      return h;
    }).join('');
    ajusterMain();
  }

  var ASTUCES = [
    'Choisis de 1 à 5 cartes qui ont un point commun, puis joue ta cordée.',
    'Astuce : 3 cartes d\'une même table de multiplication forment une cordée « Table ».',
    'Astuce : plus le PGCD d\'une Table est grand, plus le coef est grand. 10, 20, 30 rapporte bien plus que 2, 4, 6 !',
    'Astuce : un échange remplace les cartes qui ne te servent pas, sans dépenser de cordée.',
    'Astuce : active la Loupe ' + D.icone('loupe') + ' puis touche une carte pour voir tous ses diviseurs.',
    'Astuce : le Carnet ' + D.icone('carnet') + ' montre toutes les cordées possibles, et ce qu\'elles rapportent.',
    'Astuce : les cordées rares (Carrés, Puissances, Pythagore) rapportent beaucoup. Garde l\'œil ouvert !'
  ];

  function majApercu(message) {
    var m = run.manche;
    var best = sel.length ? M.meilleure(run, sel) : null;
    var dans = best ? best.cand.cartes.map(function (c) { return c.uid; }) : [];
    document.querySelectorAll('#main .carte').forEach(function (el) {
      var u = +el.dataset.uid, choisie = sel.indexOf(u) >= 0;
      el.classList.toggle('sel', choisie);
      el.classList.toggle('hors-cordee', choisie && dans.indexOf(u) < 0);
      el.setAttribute('aria-pressed', choisie ? 'true' : 'false');
    });
    var texte;
    if (best) {
      $('calcNom').innerHTML = best.nom + ' <small>niv. ' + best.niveau + '</small>';
      poserCalcul(best.res.base.points, best.res.base.coef);
      var hors = sel.filter(function (u) { return dans.indexOf(u) < 0; }).map(function (u) { return M.carte(run, u).n; }).sort(function (a, b) { return a - b; });
      if (best.cand.combo === 'solo' && sel.length > 1) {
        texte = 'Pas de cordée dans ces cartes : seule la carte <b>' + best.cand.cartes[0].n + '</b> marquerait.';
      } else {
        texte = '<b>' + best.nom + '</b> — ' + best.explication;
        if (hors.length) texte += ' <span class="astuce">(Hors cordée : ' + hors.join(', ') + '.)</span>';
      }
      if (run.compagnons.some(function (c) { return c.id === 'ramanujan'; })) {
        var somme = best.cand.cartes.reduce(function (s, c) { return s + c.n; }, 0);
        texte += ' <span class="astuce">Somme : ' + somme + '.</span>';
      }
    } else {
      $('calcNom').textContent = '—';
      poserCalcul(0, 0);
      texte = '<span class="astuce">' + (run.etape < 3 ? ASTUCES[(run.etape * 2 + m.numero) % ASTUCES.length] : 'Choisis de 1 à ' + m.maxCartes + ' cartes.') + '</span>';
    }
    $('explication').innerHTML = typo(message || texte);
    $('btnJouer').disabled = occupe || !sel.length;
    $('btnEchanger').disabled = occupe || !sel.length || m.echanges <= 0;
    $('btnEchanger').innerHTML = D.icone('echange') + (m.echanges > 0 ? ' Échanger <small>(' + m.echanges + ')</small>' : ' Plus d\'échange');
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
      var elCarte = e.uid != null ? document.querySelector('#jouees .carte[data-uid="' + e.uid + '"]') : null;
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
      } else if (e.t === 'comp') {
        var elC = $('equipe').children[e.i], r2 = 0;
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
    if (occupe || !sel.length) return;
    occupe = true; accelere = false;
    var uids = sel.slice(), m = run.manche, scoreAvant = m.score;
    sel = [];
    var avant = rects('#main .carte');
    piecesVues = run.pieces;
    var best = M.jouer(run, uids);
    if (!best) { occupe = false; majApercu(); return; }
    sauver();
    var dans = best.cand.cartes.map(function (c) { return c.uid; });
    // Les cartes de la cordée d'abord (reliées par la corde), les autres à l'écart
    var jouees = best.cand.cartes.concat(uids.filter(function (u) { return dans.indexOf(u) < 0; })
      .map(function (u) { return M.carte(run, u); }).sort(function (a, b) { return a.n - b.n || a.uid - b.uid; }));
    $('jouees').innerHTML = '<div class="corde" id="corde"></div>' + jouees.map(function (c, i) {
      var cl = dans.indexOf(c.uid) >= 0 ? 'encordee' : 'hors' + (i === dans.length ? ' premiere-hors' : '');
      return htmlCarte(c, cl + (M.estNeutralisee(run, c) ? ' neutre' : ''), 'div');
    }).join('');
    mainAffichee = mainAffichee.filter(function (u) { return uids.indexOf(u) < 0; });
    dessinerMain();
    glisser(avant, '#jouees .carte'); glisser(avant, '#main .carte');
    $('calcNom').innerHTML = best.nom + ' <small>niv. ' + best.niveau + '</small>';
    $('explication').innerHTML = typo('<b>' + best.nom + '</b> — ' + best.explication);
    $('btnJouer').disabled = true; $('btnEchanger').disabled = true;
    $('nbCordees').textContent = m.cordees;
    $('nbPioche').textContent = m.pioche.length;
    poserCalcul(0, 0);
    await pause(420);
    tendreCorde();
    await animerCalcul(best);
    await pause(200);
    $('calcTotal').textContent = '= ' + nb(best.res.total) + ' points';
    $('calcTotal').classList.add('vu');
    son('total');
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

    var etat = M.etatManche(run);
    if (etat === 'gagne') { await etapeGagnee(); return; }
    if (etat === 'perdu') { occupe = false; finDePartie(); return; }
    var nouvelles = m.main.filter(function (u) { return mainAffichee.indexOf(u) < 0; });
    mainAffichee = m.main.slice();
    occupe = false;
    piecesVues = run.pieces;
    majCompteurs();
    dessinerMain(nouvelles);
    majApercu();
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

  function ouvrirIntro() {
    var info = M.infoEtape(run.etape), aleaId = M.aleaDe(run, run.etape), a = aleaId && M.ALEAS[aleaId];
    sauver();
    ecran('jeu'); vue('jeu');
    $('main').innerHTML = ''; viderZone();
    $('explication').innerHTML = '';
    $('calcNom').textContent = '—'; poserCalcul(0, 0);
    $('btnJouer').disabled = true; $('btnEchanger').disabled = true;
    majPanneau(); majEquipe();
    var h = '<div class="sur-titre">' + info.nomMassif + (info.infini ? '' : ' · étape ' + (run.etape + 1) + ' sur ' + M.NB_ETAPES) + '</div>' +
      '<h2>' + info.nomEtape + (info.sommet ? ' ' + D.icone('drapeau') : '') + '</h2>' +
      (info.infini ? '' : D.carteParcours(run.etape)) +
      '<p>Objectif à atteindre :</p><div class="grand-nombre">' + nb(M.objectifDe(run.etape, aleaId)) + '<small>points</small></div>';
    if (a) h += '<div class="encart alerte">' + D.icone(aleaId) + ' <b>' + a.nom + '</b> — ' + typo(a.desc) + '</div>';
    else if (info.type === 0 && !info.infini) h += '<div class="encart">' + typo(TEXTES_MASSIF[info.massif]) + '</div>';
    if (info.infini && info.type === 0 && run.etape === M.NB_ETAPES) h += '<div class="encart">' + typo('Mode sans fin : les objectifs grimpent sans s\'arrêter. Jusqu\'où iras-tu ?') + '</div>';
    h += '<div class="fenetre-pied"><button class="btn" type="button" data-action="commencer">C\'est parti !</button></div>';
    ouvrir(h, { fixe: true });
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

  async function etapeGagnee() {
    var info = M.infoEtape(run.etape), m = run.manche, dernier = run.etape === M.NB_ETAPES - 1;
    var scoreFinal = m.score, objectif = m.objectif;
    son(dernier ? 'sommet' : 'victoire');
    confettis(dernier ? 140 : (info.sommet ? 70 : 30));
    var rec = M.terminerEtape(run);
    sauver();
    profil.record.etape = Math.max(profil.record.etape, run.etape + 1);
    if (dernier) profil.record.victoires = (profil.record.victoires || 0) + 1;
    sauverProfil();
    await pause(650);
    occupe = false;
    var lignes = rec.lignes.map(function (l) { return '<div><span>' + typo(l.label) + '</span><b>+' + l.pieces + ' ' + P + '</b></div>'; }).join('') +
      '<div class="total"><span>Pièces gagnées</span><b>+' + rec.total + ' ' + P + '</b></div>';
    var h;
    if (dernier) {
      var st = run.stats;
      h = '<div class="sur-titre">Ascension réussie</div><h2>Tu es sur le Toit des Nombres !</h2>' + D.carteParcours(12) +
        '<p>' + typo('Douze étapes, quatre massifs, et toi tout en haut. Bravo : il fallait reconnaître beaucoup de nombres pour arriver là.') + '</p>' +
        '<div class="lignes">' +
        '<div><span>Dernier score</span><b>' + nb(scoreFinal) + ' / ' + nb(objectif) + '</b></div>' +
        (st.meilleure ? '<div><span>Meilleure cordée : ' + st.meilleure.nom + ' (' + st.meilleure.cartes.join(', ') + ')</span><b>' + nb(st.meilleure.total) + '</b></div>' : '') +
        '<div><span>Cordées jouées</span><b>' + st.cordees + '</b></div></div>' +
        '<div class="fenetre-pied"><button class="btn fantome" type="button" data-action="titre">Retour au titre</button>' +
        '<button class="btn" type="button" data-action="refuge">Continuer en mode sans fin</button></div>';
    } else {
      h = '<div class="sur-titre">' + info.nomMassif + '</div><h2>' + (info.sommet ? 'Sommet vaincu !' : info.nomEtape + (info.type === 1 ? ' franchie !' : ' franchi !')) + '</h2>' +
        '<p>' + nb(scoreFinal) + ' points pour un objectif de ' + nb(objectif) + '.</p>' +
        '<div class="lignes">' + lignes + '</div>' +
        '<div class="fenetre-pied"><button class="btn" type="button" data-action="refuge">Entrer au refuge</button></div>';
    }
    ouvrir(h, { fixe: true });
  }

  function finDePartie() {
    var info = M.infoEtape(run.etape), m = run.manche, st = run.stats;
    son('defaite');
    profil.record.etape = Math.max(profil.record.etape, run.etape);
    sauverProfil();
    oublier(CLE_PARTIE);
    var prefere = M.ORDRE_COMBOS.slice().sort(function (a, b) { return st.joues[b] - st.joues[a]; })[0];
    var h = '<div class="sur-titre">Fin de l\'ascension</div><h2>La cordée fait demi-tour</h2>' +
      '<p>' + typo('Il te manquait ' + nb(m.objectif - m.score) + ' ' + (m.objectif - m.score > 1 ? 'points' : 'point') + ' ' + ['sur le sentier', 'sur la paroi', 'au sommet'][info.type] + ' (' + info.nomMassif + ').') + '</p>' +
      '<div class="lignes">' +
      '<div><span>Étapes franchies</span><b>' + run.etape + (info.infini ? '' : ' / ' + M.NB_ETAPES) + '</b></div>' +
      (st.meilleure ? '<div><span>Meilleure cordée : ' + st.meilleure.nom + ' (' + st.meilleure.cartes.join(', ') + ')</span><b>' + nb(st.meilleure.total) + '</b></div>' : '') +
      (st.joues[prefere] ? '<div><span>Cordée préférée : ' + M.COMBOS[prefere].nom + '</span><b>' + st.joues[prefere] + ' fois</b></div>' : '') +
      '</div>' +
      '<div class="encart">' + typo(conseilDeFin()) + '</div>' +
      '<div class="fenetre-pied"><button class="btn fantome" type="button" data-action="titre">Retour au titre</button>' +
      '<button class="btn" type="button" data-action="nouvelle">Nouvelle ascension</button></div>';
    ouvrir(h, { fixe: true });
  }
  function conseilDeFin() {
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

  function afficherRefuge() {
    ecran('jeu'); vue('refuge');
    majPanneau(); majEquipe();
    $('calcNom').textContent = '—'; poserCalcul(0, 0);
    var r = run.refuge, h = '';
    var suivante = M.infoEtape(run.etape + 1), aleaId = M.aleaDe(run, run.etape + 1), a = aleaId && M.ALEAS[aleaId];
    r.compagnons.forEach(function (id) { if (id && profil.vus.indexOf(id) < 0) profil.vus.push(id); });
    sauverProfil();

    h += '<div class="refuge-tete">' + D.refuge() + '<div class="refuge-titre"><h2>Le refuge</h2><p>' + typo('Dépense tes pièces pour préparer la suite de l\'ascension.') + '</p></div>' +
      '<div class="bourse">' + P + ' ' + run.pieces + '</div></div>';

    h += '<div class="rayon-titre">Compagnons à recruter · ton équipe : ' + run.compagnons.length + '/' + M.MAX_COMPAGNONS + '</div><div class="rayon">';
    r.compagnons.forEach(function (id, i) {
      if (!id) { h += '<div class="offre vendu"><div class="offre-effet">Recruté !</div></div>'; return; }
      var d = M.COMPAGNONS[id], plein = run.compagnons.length >= M.MAX_COMPAGNONS, pauvre = run.pieces < d.prix;
      h += '<div class="offre"><div class="offre-tete">' + htmlCompagnon(id, { offre: i }) +
        '<div><div class="offre-nom">' + d.nom + '</div><div class="offre-genre r-' + d.rarete + '">' + M.RARETES[d.rarete].nom + '</div></div></div>' +
        '<div class="offre-effet">' + typo(d.effet) + '</div>' +
        '<button class="btn fin" type="button" data-action="recruter" data-idx="' + i + '"' + (plein || pauvre ? ' disabled' : '') + '>' +
        (plein ? 'Équipe complète' : 'Recruter · ' + d.prix + ' ' + P) + '</button></div>';
    });
    h += '</div>';

    h += '<div class="rayon-titre">Fiches de révision et outils</div><div class="rayon deux">';
    r.fiches.forEach(function (combo, i) {
      if (!combo) { h += '<div class="offre vendu"><div class="offre-effet">Révisée !</div></div>'; return; }
      var c = M.COMBOS[combo], niv = run.niveaux[combo];
      h += '<div class="offre"><div class="offre-tete"><div class="offre-icone fiche">' + D.icone('fiche') + '</div>' +
        '<div><div class="offre-nom">' + typo('Fiche « ' + c.nom + ' »') + '</div><div class="offre-genre">Niveau ' + niv + ' → ' + (niv + 1) + '</div></div></div>' +
        '<div class="offre-effet">' + typo('Tes cordées <b>' + c.nom + '</b> gagnent pour toujours <b>+' + c.niv[0] + ' points</b> et <b>+' + c.niv[1] + ' coef</b>.') + '</div>' +
        '<button class="btn fin" type="button" data-action="fiche" data-idx="' + i + '"' + (run.pieces < M.PRIX_FICHE ? ' disabled' : '') + '>Réviser · ' + M.PRIX_FICHE + ' ' + P + '</button></div>';
    });
    r.outils.forEach(function (id, i) {
      if (!id) { h += '<div class="offre vendu"><div class="offre-effet">Utilisé !</div></div>'; return; }
      var o = M.OUTILS[id];
      h += '<div class="offre"><div class="offre-tete"><div class="offre-icone outil">' + D.icone(id) + '</div>' +
        '<div><div class="offre-nom">' + o.nom + '</div><div class="offre-genre">Outil</div></div></div>' +
        '<div class="offre-effet">' + typo(o.effet) + '</div>' +
        '<button class="btn fin" type="button" data-action="outil" data-idx="' + i + '"' + (run.pieces < o.prix ? ' disabled' : '') + '>Utiliser · ' + o.prix + ' ' + P + '</button></div>';
    });
    h += '</div>';

    h += '<div class="refuge-pied"><div class="suite-info">Ensuite : <b>' + suivante.nomEtape + '</b> (' + suivante.nomMassif + '), objectif <b>' +
      nb(M.objectifDe(run.etape + 1, aleaId)) + '</b>' + (a ? '<br>' + D.icone(aleaId) + ' <b>' + a.nom + '</b> — ' + typo(a.desc) : '') + '</div>' +
      '<div style="display:flex;gap:10px;flex-wrap:wrap">' +
      '<button class="btn second fin" type="button" data-action="relancer"' + (run.pieces < r.relance ? ' disabled' : '') + '>' + D.icone('de') + ' Nouvelles offres · ' + r.relance + ' ' + P + '</button>' +
      '<button class="btn" type="button" data-action="suivant">Reprendre l\'ascension ' + D.icone('fleche') + '</button></div></div>';
    $('vueRefuge').innerHTML = h;
  }

  function ouvrirChoixCarte(idx) {
    var id = run.refuge.outils[idx], o = M.OUTILS[id];
    choix = { idx: idx, uid: null };
    var cartes = run.paquet.slice().sort(function (a, b) { return a.n - b.n || a.uid - b.uid; });
    ouvrir('<div class="sur-titre">Outil · ' + o.prix + ' ' + P + '</div><h2>' + D.icone(id) + ' ' + o.nom + '</h2><p>' + typo(o.effet) + ' Choisis la carte.</p>' +
      '<div class="grille-paquet">' + cartes.map(function (c) { return htmlCarte(c); }).join('') + '</div>' +
      '<div class="fenetre-pied"><button class="btn fantome" type="button" data-action="fermer">Annuler</button>' +
      '<button class="btn" type="button" id="btnAppliquer" data-action="appliquer" disabled>Choisis une carte</button></div>', { large: true });
  }

  /* ════════════ CARNET, RÈGLES, PAQUET, MENU ════════════ */
  function htmlBareme(combo, niveau) {
    var c = M.COMBOS[combo];
    return '<div class="bareme">' + Object.keys(c.tailles).map(function (k) {
      var b = M.baseCombo(combo, +k, niveau, { n: 0 });
      var coef = c.coefPgcd ? 'PGCD' + (niveau > 1 ? ' + ' + (niveau - 1) * c.niv[1] : '') : fr(b.coef);
      return '<span>' + pluriel(+k, 'carte') + ' : <i>' + b.points + ' pts</i> × <u>' + coef + '</u></span>';
    }).join('') + '</div>';
  }

  function ouvrirCarnet(onglet) {
    onglet = onglet || 'cordees';
    var niveaux = run ? run.niveaux : {}, joues = run ? run.stats.joues : {};
    var h = '<div class="sur-titre">Carnet d\'ascension</div><h2>Le carnet</h2><div class="onglets">' +
      [['cordees', 'Les cordées'], ['compagnons', 'Les compagnons'], ['regles', 'Les règles']].map(function (o) {
        return '<button class="onglet' + (o[0] === onglet ? ' actif' : '') + '" type="button" data-action="onglet" data-onglet="' + o[0] + '">' + o[1] + '</button>';
      }).join('') + '</div>';
    if (onglet === 'cordees') {
      h += '<p>' + typo('Une cordée, ce sont des cartes qui ont un point commun. Le jeu choisit toujours la meilleure cordée cachée dans les cartes que tu joues.') + '</p>';
      M.ORDRE_COMBOS.slice().reverse().forEach(function (combo) {
        var c = M.COMBOS[combo], niv = niveaux[combo] || 1;
        h += '<div class="fiche-combo"><div class="fiche-combo-tete"><h3>' + c.nom + '</h3><span class="puce niv">niveau ' + niv + '</span>' +
          (c.classe ? '<span class="puce">vu en ' + c.classe + '</span>' : '') +
          (joues[combo] ? '<span class="puce">jouée ' + joues[combo] + ' fois</span>' : '') + '</div>' +
          '<div class="fiche-combo-corps"><div class="mini-cartes">' + c.exemple.map(function (n) { return htmlCarte({ n: n }, '', 'div'); }).join('') + '</div>' +
          '<p style="flex:1;min-width:180px">' + typo(c.regle) + '</p></div>' + htmlBareme(combo, niv) + '</div>';
      });
    } else if (onglet === 'compagnons') {
      var ids = Object.keys(M.COMPAGNONS), vus = ids.filter(function (id) { return profil.vus.indexOf(id) >= 0; }).length;
      h += '<p>' + typo('De vrais mathématiciens et mathématiciennes. Tu en as rencontré <b>' + vus + ' sur ' + ids.length + '</b> : touche une carte pour lire son histoire.') + '</p><div class="collection">';
      ids.forEach(function (id) {
        h += profil.vus.indexOf(id) >= 0 ? htmlCompagnon(id) :
          '<div class="compagnon inconnu r-' + M.COMPAGNONS[id].rarete + '">' + D.portrait(id) + '<span class="cnom">?</span></div>';
      });
      h += '</div>';
    } else {
      h += htmlRegles();
    }
    ouvrir(h, { large: true });
  }

  function htmlRegles() {
    return '<h3>Le but</h3><p>' + typo('À chaque étape, atteins l\'objectif de points avant d\'avoir épuisé tes cordées. Il y a 12 étapes, réparties sur 4 massifs. La dernière étape de chaque massif est un sommet, avec un piège annoncé à l\'avance.') + '</p>' +
      '<h3>Ton tour</h3><p>' + typo('Tu as 8 cartes en main. Choisis-en de 1 à 5, puis : <b>joue la cordée</b> (4 par étape) pour marquer des points, ou <b>échange</b> (3 par étape) pour remplacer des cartes sans marquer.') + '</p>' +
      '<h3>Le score</h3><p>' + typo('Score d\'une cordée = <b style="color:var(--pts)">Points</b> × <b style="color:var(--coef)">Coef</b>. Chaque carte de la cordée ajoute son nombre aux points. Tes compagnons ajoutent des points, du coef, ou multiplient le coef : ils agissent de gauche à droite, donc leur ordre compte.') + '</p>' +
      '<h3>Le refuge</h3><p>' + typo('Entre deux étapes, dépense tes pièces : recrute des <b>compagnons</b> (5 au plus), révise une <b>fiche</b> pour monter le niveau d\'une cordée, ou utilise un <b>outil</b> pour transformer ton paquet de cartes. Garder des pièces rapporte des intérêts.') + '</p>' +
      '<h3>La loupe</h3><p>' + typo('Active la Loupe ' + D.icone('loupe') + ' et touche une carte (ou fais un appui long dessus) : tu verras ses diviseurs et sa décomposition en facteurs premiers.') + '</p>';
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
      '<p>' + typo('<b>Diviseurs</b> : 2, 7 et 14 sont tous des diviseurs de 28. Il y en a d\'autres à découvrir dans le Carnet ' + D.icone('carnet') + '.') + '</p>',
      '<h2>Points × Coef</h2><p>' + typo('Une cordée rapporte ses <b>points</b> multipliés par son <b>coef</b>. Les nombres des cartes s\'ajoutent aux points.') + '</p>' +
      '<div class="tuto-calc"><div class="calc-case pts"><span>46</span><small>points</small></div><span class="fois">×</span><div class="calc-case coef"><span>6</span><small>coef</small></div><span class="egal">= 276</span></div>' +
      '<p>' + typo('Pour une <b>Table</b>, le coef est le <b>PGCD</b> des cartes. 6, 12 et 18 : PGCD 6, donc coef 6. Plus les nombres ont un grand diviseur commun, mieux c\'est !') + '</p>',
      '<h2>Le refuge et les compagnons</h2><p>' + typo('Après chaque étape, tu gagnes des pièces à dépenser au refuge. Tu peux y recruter des <b>compagnons</b> : de grands mathématiciens qui boostent certaines cartes.') + '</p>' +
      '<div class="tuto-demo" style="--kw:78px;--kh:104px">' + htmlCompagnon('eratosthene', { classe: 'vitrine' }) + htmlCompagnon('germain', { classe: 'vitrine' }) + htmlCompagnon('euler', { classe: 'vitrine' }) + '</div>' +
      '<p>' + typo('Ératosthène, par exemple, ajoute du coef pour chaque nombre premier. À toi de construire la meilleure équipe. Bonne ascension !') + '</p>'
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
      if (lancer) demarrerNouvelle();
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

  function ouvrirMenu() {
    var h = '<div class="sur-titre">Cordée</div><h2>Menu</h2>' +
      '<div class="option-ligne"><span>Animations rapides</span><button class="pastille-btn' + (profil.vite ? ' actif' : '') + '" type="button" data-action="vitesse">' + (profil.vite ? 'Oui' : 'Non') + '</button></div>' +
      '<div class="option-ligne"><span>Son</span><button class="pastille-btn' + (profil.son ? ' actif' : '') + '" type="button" data-action="son">' + (profil.son ? 'Oui' : 'Non') + '</button></div>' +
      '<div class="fenetre-pied" style="justify-content:stretch;flex-direction:column">' +
      '<button class="btn second" type="button" data-action="regles">Comment jouer ?</button>';
    if (run && !$('ecranJeu').hidden) {
      h += '<button class="btn second" type="button" data-action="titre">Retour au titre (partie gardée)</button>' +
        '<button class="btn fantome" type="button" data-action="abandonner">Abandonner cette ascension</button>';
    }
    h += '</div>';
    ouvrir(h);
  }

  /* ════════════ LANCER / REPRENDRE ════════════ */
  function demarrerNouvelle() {
    oublier(CLE_PARTIE);
    run = M.nouvellePartie();
    profil.record.parties = (profil.record.parties || 0) + 1;
    sauverProfil();
    sel = []; occupe = false;
    ouvrirIntro();
  }
  function nouvelle() {
    if (!profil.tuto) { ouvrirTuto(true); return; }
    var s = lire(CLE_PARTIE);
    if (s && s.v === 1 && $('modale').hidden) {
      ouvrir('<h2>Recommencer à zéro ?</h2><p>' + typo('Tu as une ascension en cours (' + texteEtape(s.etape) + '). Elle sera effacée.') + '</p>' +
        '<div class="fenetre-pied"><button class="btn fantome" type="button" data-action="fermer">Annuler</button>' +
        '<button class="btn" type="button" data-action="nouvelle-oui">Nouvelle ascension</button></div>');
      return;
    }
    fermer();
    demarrerNouvelle();
  }
  function reprendre() {
    var s = lire(CLE_PARTIE);
    if (!s || s.v !== 1) { majTitre(); return; }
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
    'nouvelle': function () { fermer(); demarrerNouvelle(); },
    'nouvelle-oui': function () { fermer(); demarrerNouvelle(); },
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
      son('achat'); fermerFiche(); sauver(); afficherRefuge();
      rejouerAnim($('equipe').children[run.compagnons.length - 1], 'agit');
    },
    'fiche': function (b) {
      if (M.acheterFiche(run, +b.dataset.idx) !== 'ok') { refuser(b); return; }
      son('achat'); sauver(); afficherRefuge();
    },
    'outil': function (b) { ouvrirChoixCarte(+b.dataset.idx); },
    'appliquer': function (b) {
      if (!choix || choix.uid == null) return;
      var res = M.acheterOutil(run, choix.idx, choix.uid);
      if (res === 'minimum') { b.textContent = 'Il te faut au moins 12 cartes'; refuser(b); return; }
      if (res !== 'ok') { refuser(b); return; }
      son('achat'); fermer(); sauver(); afficherRefuge();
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
    var b = e.target.closest('[data-action]');
    if (b) {
      if (b.disabled) return;
      var f = ACTIONS[b.dataset.action];
      if (f) { f(b); return; }
    }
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
        choix.uid = +carte.dataset.uid;
        $('fenetre').querySelectorAll('.carte.choisie').forEach(function (x) { x.classList.remove('choisie'); });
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
    if (!el || occupe || !run || !run.manche) return;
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
    }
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
  $('cordeeDecor').innerHTML = '<path d="M362 343 L392 324 L422 305" fill="none" stroke="#e9c58f" stroke-width="1.8"/>' +
    D.grimpeur('#58d6bd', 362, 357, 1) + D.grimpeur('#ffd77a', 392, 338, 1) + D.grimpeur('#e2894f', 422, 319, 1);
  // Sur l'écran titre : quelques compagnons tirés au hasard
  (function () {
    var ids = Object.keys(M.COMPAGNONS).sort(function () { return Math.random() - 0.5; }).slice(0, 5);
    $('apercuEquipe').innerHTML = ids.map(function (id) {
      return '<span class="medaillon r-' + M.COMPAGNONS[id].rarete + '">' + D.portrait(id) + '</span>';
    }).join('') + '<span class="apercu-texte">' + Object.keys(M.COMPAGNONS).length + ' mathématiciens à recruter</span>';
  })();
  ecran('titre');

  // Pour les essais automatiques
  window.__cordee = { run: function () { return run; }, profil: profil };
})();
