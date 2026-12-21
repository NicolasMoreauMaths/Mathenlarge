/* ============================================================
   brevet/brevet.js — Fonctionnement commun des sujets de brevet
   (repris du sujet DNB 2025 – Métropole, rendu générique).
   Utilisé par le modèle scripts/brevet_sujet_template.html.

   • Corrections : <button class="reveal-btn" data-target="ex1"> ouvre
     <div class="correction" id="ex1">. corrections.js les découpe
     ensuite question par question.
   • Progression : une pastille par correction, comptées toutes seules.
   • Chrono : <div class="chrono-bar" id="chronoBar" data-duree="7200">
     (durée en secondes ; 7200 = 2 h).
   ============================================================ */
(function () {
  'use strict';

  function init() {
    /* ═══ PROGRESSION ═══ */
    var corrections = [].slice.call(document.querySelectorAll('.exercise .correction[id]'));
    var TOTAL = corrections.length;
    var rang = {};
    corrections.forEach(function (c, i) { rang[c.id] = i + 1; });
    var vues = {}, ouvertes = {};
    var nomSujet = (document.querySelector('h1') || {}).textContent || 'ce sujet';

    var MESSAGES = [
      { min: 1, emoji: '\u{1F3C6}', etoiles: '\u2B50\u2B50\u2B50', titre: 'Parfait !', msg: 'Tu as revu toutes les corrections. Ce sujet n\u2019a plus de secrets pour toi !' },
      { min: 0.75, emoji: '\u{1F389}', etoiles: '\u2B50\u2B50\u2B50', titre: 'Excellent !', msg: 'La quasi-totalit\u00E9 des exercices est ma\u00EEtris\u00E9e. Tu es pr\u00EAt(e) !' },
      { min: 0.5, emoji: '\u{1F44D}', etoiles: '\u2B50\u2B50', titre: 'Bien !', msg: 'Bonne progression, continue de travailler les corrections restantes.' },
      { min: 0, emoji: '\u{1F4AA}', etoiles: '\u2B50', titre: 'C\u2019est un d\u00E9but !', msg: 'Ouvre les autres corrections pour progresser davantage.' }
    ];

    var pastilles = document.getElementById('progressDots');
    if (pastilles) {
      for (var i = 1; i <= TOTAL; i++) {
        var d = document.createElement('span');
        d.className = 'progress-dot';
        d.id = 'dot-ex' + i;
        pastilles.appendChild(d);
      }
    }

    function majProgression() {
      var faites = Object.keys(vues).length;
      var barre = document.getElementById('progressFill');
      var compteur = document.getElementById('progressCounter');
      if (barre) barre.style.width = (TOTAL ? faites / TOTAL * 100 : 0) + '%';
      if (compteur) compteur.textContent = faites + ' / ' + TOTAL;
      if (TOTAL && faites === TOTAL) afficherBilan(faites);
    }

    function afficherBilan(faites) {
      var carte = document.getElementById('scoreCard');
      if (!carte || carte.classList.contains('visible')) return;
      var ratio = faites / TOTAL, m = MESSAGES[MESSAGES.length - 1];
      for (var i = 0; i < MESSAGES.length; i++) if (ratio >= MESSAGES[i].min) { m = MESSAGES[i]; break; }
      var e;
      e = document.getElementById('scoreEmoji'); if (e) e.textContent = m.emoji;
      e = document.getElementById('scoreTitle'); if (e) e.textContent = m.titre;
      e = document.getElementById('scoreStars'); if (e) e.textContent = m.etoiles;
      e = document.getElementById('scoreMessage'); if (e) e.textContent = m.msg;
      e = document.getElementById('scoreBreakdown');
      if (e) {
        e.textContent = '';
        var b1 = document.createElement('span'); b1.className = 'score-badge teal'; b1.textContent = '\u2713 ' + faites + ' / ' + TOTAL + ' corrections vues';
        var b2 = document.createElement('span'); b2.className = 'score-badge gold'; b2.textContent = '\u{1F4DA} ' + nomSujet.trim();
        e.appendChild(b1); e.appendChild(b2);
      }
      carte.classList.add('visible');
    }

    /* ═══ CORRECTIONS ═══ */
    function basculerCorrection(id) {
      var correction = document.getElementById(id);
      if (!correction) return;
      var carte = correction.closest('.exercise');
      var bouton = carte ? carte.querySelector('.reveal-btn') : null;
      var pastille = document.getElementById('dot-ex' + (rang[id] || 1));
      if (ouvertes[id]) {
        correction.classList.remove('show');
        if (bouton) { bouton.classList.remove('active'); bouton.textContent = 'Voir la correction'; }
        delete ouvertes[id];
      } else {
        correction.classList.add('show');
        if (bouton) { bouton.classList.add('active'); bouton.textContent = 'Masquer la correction'; }
        ouvertes[id] = true;
        if (!vues[id]) {
          vues[id] = true;
          if (pastille) pastille.classList.add('done');
          if (carte) carte.classList.add('seen');
          majProgression();
        }
      }
    }
    window.toggleCorrection = basculerCorrection;
    [].forEach.call(document.querySelectorAll('.reveal-btn[data-target]'), function (b) {
      b.onclick = function () { basculerCorrection(b.getAttribute('data-target')); };
    });
    majProgression();

    /* ═══ CHRONO ═══ */
    var barreChrono = document.getElementById('chronoBar');
    var DUREE = parseInt(barreChrono && barreChrono.getAttribute('data-duree'), 10) || 7200;
    var reste = DUREE, minuterie = null, enMarche = false;

    function fmt(s) {
      var h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
      return h + ':' + (m < 10 ? '0' : '') + m + ':' + (sec < 10 ? '0' : '') + sec;
    }
    function el(id) { return document.getElementById(id); }
    function boutons(html) { var b = el('chronoBtns'); if (b) b.innerHTML = html; }
    function texte(t) { var l = el('chronoLabel'); if (l) l.textContent = t; }
    var B_DEMARRER = '<button class="chrono-btn chrono-btn-start" onclick="chronoStart()">\u25B6 D\u00E9marrer</button>';
    var B_EN_COURS = '<button class="chrono-btn chrono-btn-pause" onclick="chronoPause()">\u23F8 Pause</button>' +
                     '<button class="chrono-btn chrono-btn-stop" onclick="chronoStop()">\u23F9 Abandonner</button>';
    var B_PAUSE = '<button class="chrono-btn chrono-btn-start" onclick="chronoPause()">\u25B6 Reprendre</button>' +
                  '<button class="chrono-btn chrono-btn-stop" onclick="chronoStop()">\u23F9 Abandonner</button>';

    function tic() {
      if (reste > 0) reste--;
      var aff = el('chronoDisplay'), rempl = el('chronoFill');
      if (!aff) return;
      aff.textContent = fmt(reste);
      if (rempl) rempl.style.width = (reste / DUREE * 100) + '%';
      if (reste <= 600) aff.classList.add('warning');
      if (reste === 600) texte('\u26A0\uFE0F Plus que 10 minutes !');
      else if (reste === 1800) texte('\u23F3 Plus que 30 minutes');
      else if (reste === 3600) texte('\u23F3 Plus qu\u2019une heure');
      if (reste <= 0) {
        clearInterval(minuterie); enMarche = false;
        aff.classList.remove('warning'); aff.classList.add('chrono-finished');
        texte('\u23F0 Temps \u00E9coul\u00E9 ! Pose ton stylo.');
        boutons('<button class="chrono-btn chrono-btn-stop" onclick="chronoReset()">\u21BA Recommencer</button>');
      }
    }

    window.chronoStart = function () {
      if (enMarche) return;
      enMarche = true;
      texte('\u{1F3C3} Chrono en cours \u2014 bonne chance !');
      boutons(B_EN_COURS);
      minuterie = setInterval(tic, 1000);
    };
    window.chronoPause = function () {
      if (enMarche) {
        clearInterval(minuterie); enMarche = false;
        texte('\u23F8 En pause \u2014 reprends quand tu veux');
        boutons(B_PAUSE);
      } else {
        window.chronoStart();
      }
    };
    window.chronoStop = function () {
      if (!confirm('Abandonner le d\u00E9fi ? Le chrono sera r\u00E9initialis\u00E9.')) return;
      window.chronoReset();
    };
    window.chronoReset = function () {
      clearInterval(minuterie); enMarche = false; reste = DUREE;
      var aff = el('chronoDisplay'), rempl = el('chronoFill');
      if (aff) { aff.textContent = fmt(DUREE); aff.classList.remove('warning', 'chrono-finished'); }
      if (rempl) { rempl.style.width = '100%'; rempl.style.background = ''; }
      texte('Lance le chrono pour simuler les conditions d\u2019examen');
      boutons(B_DEMARRER);
    };
    var aff0 = el('chronoDisplay'); if (aff0) aff0.textContent = fmt(DUREE);
    boutons(B_DEMARRER);
  }

  // Comme le script d'origine : après les autres scripts « defer » (corrections.js, indices.js…).
  if (document.readyState === 'complete') init();
  else document.addEventListener('DOMContentLoaded', init);
})();
