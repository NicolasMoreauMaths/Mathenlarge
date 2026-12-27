/* ═══════════════════════════════════════════════════════════════
   musique-ateliers/musique.js — Mathenlarge
   La musique d'ouverture du Cube, des Échecs, de La Pause Maths et de
   l'Atelier de géométrie. Au Cube et en géométrie, elle démarre à l'ouverture si le navigateur le
   permet (son-au-lancement.js), sinon au premier geste, tourne en boucle,
   se tait quand l'onglet est caché, et se coupe avec un bouton.

   Dans <head>, après son-au-lancement.js :
     <script src="musique-ateliers/musique.js" data-atelier="cube"></script>
   La Pause Maths et les Échecs ajoutent  data-depart="coupee"  : là, rien ne joue à l'arrivée,
   c'est l'élève qui allume la musique s'il en veut (son choix est ensuite gardé d'une visite à l'autre).
   Un bouton pour la couper, autant qu'on veut :
     <button type="button" data-musique></button>
     (créé plus tard par un script : mlMusique.lier(bouton))
   Le choix de l'élève est gardé dans localStorage (mathenlarge_musique_<atelier>).
   mlMusique.suspendre(oui) : la page a besoin du silence (le mode rythme du Cube).
   mlMusique.muet(oui, remettre) : le son général de la page est coupé ; remettre() est appelée
     si l'élève rallume la musique avec le bouton, pour que la page rallume son propre son.

   Morceaux et licences : licences.txt
   ═══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  /* f : le fichier ; d : la durée exacte de la boucle, en secondes. Chaque fichier commence par la
     dernière demi-seconde de la boucle et finit par la suite de son début : la boucle tombe donc
     juste, quel que soit le silence que le mp3 ajoute à ses bouts. */
  var MORCEAUX = {
    'cube':        { f: 'cube.mp3', d: 54.90939 },
    'echecs':      { f: 'echecs.mp3', d: 108.56701 },
    'geometrie':   { f: 'geometrie.mp3', d: 64 },
    'pause-maths': { f: 'pause-maths.mp3', d: 108 }
  };
  var MARGE = 0.5, VOLUME = 0.25;   // le même volume partout : les fichiers ont tous le même niveau sonore
  var script = document.currentScript, nom = script.dataset.atelier, M = MORCEAUX[nom];
  var AC = window.AudioContext || window.webkitAudioContext;
  if (!M || !AC) return;
  var CLE = 'mathenlarge_musique_' + nom, CLE_POS = 'mathenlarge_musique_position_' + nom;
  var dossier = script.src.replace(/[^\/]*$/, '');
  var active = true, suspendue = false, partie = false, muette = false, remettre = null;
  var ctx = null, sortie = null, son = null, octets = null, t0 = -1, depart = 0, minuterie = 0, boutons = [];
  var coupee = script.dataset.depart === 'coupee';   // muette tant que l'élève ne l'a pas demandée
  active = !coupee;
  try { var choix = localStorage.getItem(CLE); if (choix !== null) active = choix !== '0'; } catch (e) {}

  function telecharger() {
    if (!octets) octets = fetch(dossier + M.f).then(function (r) { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
      .catch(function () { octets = null; return null; });   // hors connexion : on réessaiera au geste suivant
    return octets;
  }
  function voulue() { return active && !muette && !suspendue && !partie && !document.hidden; }
  function joue() { return !!(son && t0 >= 0 && ctx && ctx.state === 'running' && voulue()); }

  function demarrer() {
    if (!voulue()) return;
    if (!ctx) {
      try { ctx = new AC(); } catch (e) { return; }
      sortie = ctx.createGain(); sortie.gain.value = 0; sortie.connect(ctx.destination);
      ctx.onstatechange = dessiner;
    }
    ajuster();
    if (son) return;
    var o = telecharger(); if (!o) return;
    o.then(function (b) {
      if (!b || son) return;
      octets = null;   // decodeAudioData vide le tableau : une nouvelle demande le retéléchargerait
      son = ctx.createBufferSource();
      ctx.decodeAudioData(b, function (tampon) {
        son.buffer = tampon; son.loop = true; son.loopStart = MARGE; son.loopEnd = MARGE + M.d;
        son.connect(sortie);
        try { depart = parseFloat(sessionStorage.getItem(CLE_POS)) || 0; } catch (e) {}
        depart = depart >= 0 && depart < M.d ? depart : 0;
        t0 = ctx.currentTime; son.start(0, MARGE + depart); ajuster(); dessiner();
      }, function () { son = null; });
    });
  }
  /* monte ou baisse en douceur, puis arrête le moteur quand il ne sert plus */
  function ajuster() {
    if (!ctx) return;
    clearTimeout(minuterie);
    var v = voulue(), t = ctx.currentTime;
    if (v && ctx.state !== 'running') { var p = ctx.resume(); if (p && p.catch) p.catch(function () {}); }
    sortie.gain.setTargetAtTime(v ? VOLUME : 0, t, v ? 0.5 : 0.06);
    if (!v) {
      if (partie) ctx.suspend();
      else minuterie = setTimeout(function () { if (!voulue()) ctx.suspend(); }, 500);
    }
  }
  function retenir() {
    if (son && t0 >= 0) try { sessionStorage.setItem(CLE_POS, ((ctx.currentTime - t0 + depart) % M.d).toFixed(2)); } catch (e) {}
  }

  var NOTE = '<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>';
  function dessiner() {
    var allumee = active && !muette, texte = !allumee ? (coupee ? 'Musique coupée : appuie pour l\'écouter' : 'Remettre la musique') : joue() ? 'Couper la musique' : 'Lancer la musique';
    boutons.forEach(function (b) {
      if (b.title === texte) return;
      b.setAttribute('aria-label', texte); b.title = texte;
      b.classList.toggle('musique-coupee', !allumee);
      b.innerHTML = '<svg class="ml-note" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        NOTE + (allumee ? '' : '<path d="M3 3l18 18"/>') + '</svg>' + (b.dataset.musique ? '<span class="l">' + b.dataset.musique + (coupee ? allumee ? ' en marche' : ' coupée' : '') + '</span>' : '');
    });
  }
  function choisir(oui) {
    active = !!oui;
    try { localStorage.setItem(CLE, active ? '1' : '0'); } catch (e) {}
    if (active) demarrer(); else ajuster();
    dessiner();
  }
  function lier(b) {
    if (!b || boutons.indexOf(b) >= 0) return;
    boutons.push(b); dessiner();
    b.addEventListener('click', function () {
      if (muette) { if (remettre) remettre(); choisir(true); return; }
      // le navigateur attendait un geste : le premier appui sur le bouton lance la musique au lieu de la couper
      if (active && !suspendue && !joue()) { demarrer(); return; }
      choisir(!active);
    });
  }

  window.mlMusique = {
    muet: function (oui, f) { muette = !!oui; remettre = f || null; if (muette) ajuster(); else if (ctx) demarrer(); dessiner(); },
    lier: lier, choisir: choisir, active: function () { return active; }, joue: joue,
    suspendre: function (oui) { oui = !!oui; if (oui === suspendue) return; suspendue = oui; if (oui) ajuster(); else if (ctx) demarrer(); }
  };

  /* Au premier geste, si le navigateur a refusé (ou si un appel a coupé le son) */
  ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'].forEach(function (g) {
    document.addEventListener(g, function (e) {
      if (joue() || (e.target.closest && e.target.closest('[data-musique]'))) return;
      demarrer();
    }, { capture: true, passive: true });
  });
  document.addEventListener('visibilitychange', function () { if (document.hidden) retenir(); if (ctx) { if (voulue()) demarrer(); else ajuster(); } });
  window.addEventListener('pagehide', function () { retenir(); partie = true; ajuster(); });
  window.addEventListener('pageshow', function (e) { partie = false; if (e.persisted && ctx) demarrer(); });
  document.addEventListener('DOMContentLoaded', function () {
    Array.prototype.forEach.call(document.querySelectorAll('[data-musique]'), lier);
    if (active) telecharger();
    if (window.mlSonAuLancement) window.mlSonAuLancement(demarrer);
  });
})();
