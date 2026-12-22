/*
 * starter-chrono.js — le chrono des fiches « Le Starter », pensé pour la classe.
 *
 * À placer juste après le <script> de la fiche (il s'appuie sur ses variables
 * globales : left, timer, paint, start, stop, tick, togglePlay…) et avant
 * starter-classe.js quand la fiche l'utilise.
 *   - chrono calé sur l'heure réelle (pas de retard quand la fenêtre est
 *     réduite, cachée ou en arrière-plan) ;
 *   - « chrono en grand » qui reste affiché quand on quitte le plein écran :
 *     la fenêtre peut alors être réduite ou rangée sur un côté de l'écran,
 *     le chrono s'adapte à sa taille ;
 *   - petit chrono dans une fenêtre qui reste au-dessus des autres ;
 *   - carillon doux, une seule fois, à la fin (désactivable).
 * Les boutons ajoutés portent la classe mel-save-ui : sauvegarde.js les ignore.
 */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var vue = $('fsView');
  if (window.__starterChrono || typeof togglePlay !== 'function' || !vue || !$('chrono') || !$('fs') || !$('fsQuit')) return;
  window.__starterChrono = true;

  var racine = document.documentElement;

  function lire(cle, defaut) { try { return localStorage.getItem(cle) || defaut; } catch (e) { return defaut; } }
  function noter(cle, v) { try { localStorage.setItem(cle, v); } catch (e) {} }

  function bouton(id, texte, titre, classe) {
    var b = document.createElement('button');
    b.type = 'button'; b.id = id; b.textContent = texte;
    b.className = 'btn mel-save-ui ' + (classe || '');
    if (titre) { b.title = titre; b.setAttribute('aria-label', titre); }
    return b;
  }

  /* ---------- Style ---------- */
  var st = document.createElement('style');
  st.textContent = [
    /* chrono en grand : il remplit la fenêtre, plein écran ou non, et suit sa taille */
    'html.st-grand{overflow:hidden}',
    'html.st-grand #fsView{display:flex;z-index:2147483000;overflow:hidden;gap:min(30px,3.4vh);padding:min(24px,3vh) 16px}',
    'html.st-grand #fsTime{font-size:min(27vw,44vh,24rem)}',
    '#fsView .fshint{max-width:44em;line-height:1.5;text-wrap:balance}',
    '#fsView .fshint:empty{display:none}',
    '@media (max-width:620px){html.st-grand .fsbtns{gap:8px}html.st-grand .fsbtns .btn{font-size:.9rem;padding:9px 13px;border-radius:11px}}',
    '@media (max-height:640px){html.st-grand #fsView .fshint{display:none}}',
    '@media (max-height:520px){html.st-grand #fsView .fshead{display:none}html.st-grand #fsTime{font-size:min(27vw,48vh)}}',
    '@media (max-height:400px){html.st-grand #fsView .fspiste{display:none}html.st-grand #fsView{gap:12px}html.st-grand #fsTime{font-size:min(27vw,52vh)}' +
      'html.st-grand .fsbtns{gap:8px}html.st-grand .fsbtns .btn{font-size:.85rem;padding:7px 11px;border-radius:10px}}',
    /* fenêtre très basse : l'heure à gauche, les boutons en colonne à droite */
    '@media (max-height:250px){html.st-grand #fsView{flex-direction:row;gap:4vw;padding:6px 10px}html.st-grand #fsTime{font-size:min(21vw,74vh)}' +
      'html.st-grand .fsbtns{flex-direction:column;flex-wrap:nowrap;gap:5px}html.st-grand .fsbtns .btn{font-size:.78rem;padding:4px 9px;white-space:nowrap}' +
      'html.st-grand #fsRewind{display:none}}',
    '@media (max-height:130px){html.st-grand #stEcran{display:none}}'
  ].join('\n');
  document.head.appendChild(st);

  /* ---------- Carillon de fin ---------- */
  var son = lire('starter-son', 'oui') === 'oui', audio = null;
  function reveillerAudio() {                       // le navigateur exige un clic avant tout son
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      if (audio.state === 'suspended') audio.resume();
    } catch (e) {}
  }
  function carillon() {
    if (!son || !audio) return;
    [[523.25, 0], [659.25, 0.45]].forEach(function (note) {   // do – mi, volume faible, fondu lent
      var t = audio.currentTime + 0.05 + note[1];
      var o = audio.createOscillator(), g = audio.createGain();
      o.type = 'sine'; o.frequency.value = note[0];
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.12, t + 0.04);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 1.4);
      o.connect(g); g.connect(audio.destination);
      o.start(t); o.stop(t + 1.5);
    });
  }

  /* ---------- Chrono calé sur l'heure réelle ----------
     Le battement vient d'un « worker », que le navigateur ne ralentit pas
     quand l'onglet est en arrière-plan ou la fenêtre réduite. */
  var arrivee = 0, battement = null;
  try {
    var url = URL.createObjectURL(new Blob(['setInterval(function(){postMessage(0)},250)'], { type: 'text/javascript' }));
    battement = new Worker(url);
    battement.onmessage = function () { if (timer) tick(); };
  } catch (e) {}

  tick = function () {
    var n = Math.max(0, Math.ceil((arrivee - Date.now()) / 1000));
    if (n !== left) { left = n; paint(); }
    if (n === 0) { stop(); carillon(); }
  };
  start = function () {
    if (timer || left <= 0) return;
    arrivee = Date.now() + left * 1000;
    timer = setInterval(function () { if (timer) tick(); }, 500);
    setPlayIcons(true);
  };
  ['play', 'fsPlay'].forEach(function (id) { if ($(id)) $(id).addEventListener('click', reveillerAudio); });

  /* ---------- Petit chrono ---------- */
  var mini = null, titre = document.title;
  var peindre = paint, icones = setPlayIcons;
  function majMini() {
    document.title = timer ? $('chrono').textContent + ' · ' + titre : titre;
    if (!mini || mini.closed) return;
    var d = mini.document, t = d.getElementById('t');
    if (!t) return;
    t.textContent = $('chrono').textContent;
    t.className = left === 0 ? 'fin' : '';
    d.getElementById('p').textContent = timer ? '⏸' : '▶';
  }
  paint = function () { peindre(); majMini(); };
  setPlayIcons = function (r) { icones(r); majMini(); };

  /* L'heure et le bouton sont agrandis jusqu'à remplir la fenêtre, quelles que soient
     sa taille et ses proportions : rien n'est coupé, aucune barre de défilement. */
  function ajusterMini() {
    if (!mini || mini.closed) return;
    var d = mini.document, b = d.getElementById('b'), t = d.getElementById('t'), e = d.documentElement;
    if (!b || !t || !e.clientWidth || !e.clientHeight) return;
    d.body.className = e.clientWidth < 1.7 * e.clientHeight ? 'col' : '';   // fenêtre haute : bouton sous l'heure
    var texte = t.textContent;
    t.textContent = '00:00';                         // mesure sur la plus large des heures
    b.style.fontSize = '100px';
    var k = Math.min(0.92 * e.clientWidth / b.offsetWidth, 0.9 * e.clientHeight / b.offsetHeight);
    b.style.fontSize = Math.max(8, Math.floor(100 * k)) + 'px';
    t.textContent = texte;
  }
  function remplirMini(w) {
    mini = w;
    var v = getComputedStyle(racine), d = w.document;
    function c(n) { return v.getPropertyValue(n).trim(); }
    d.title = 'Chrono';
    d.head.innerHTML = '<meta name="viewport" content="width=device-width,initial-scale=1">' +
      '<style>html,body{height:100%;margin:0;overflow:hidden}body{display:flex;align-items:center;justify-content:center;' +
      'background:' + c('--paper') + ';color:' + c('--ink') + ';font-family:"Fraunces",Georgia,serif}' +
      '#b{display:inline-flex;align-items:center;gap:.16em;white-space:nowrap;font-size:40px}.col #b{flex-direction:column;gap:.1em}' +
      '#t{font-weight:600;line-height:.9;letter-spacing:.02em;font-variant-numeric:tabular-nums lining-nums}#t.fin{color:' + c('--brique') + '}' +
      '#p{font:inherit;font-size:.3em;line-height:1;width:2em;height:2em;padding:0;border-radius:.45em;cursor:pointer;border:1px solid ' + c('--line') +
      ';background:' + c('--card') + ';color:' + c('--ink') + '}.col #p{font-size:.24em;width:4em;height:1.7em}</style>';
    /* même police que le chrono de la fiche */
    [].forEach.call(document.querySelectorAll('link[rel="stylesheet"][href*="polices/"]'), function (l) {
      var copie = d.createElement('link');
      copie.rel = 'stylesheet'; copie.href = l.href;
      copie.onload = function () { if (d.fonts && d.fonts.load) d.fonts.load('600 40px Fraunces').then(ajusterMini, ajusterMini); };
      d.head.appendChild(copie);
    });
    d.body.innerHTML = '<div id="b"><div id="t"></div><button id="p" title="Démarrer / mettre en pause" aria-label="Démarrer ou mettre en pause"></button></div>';
    d.getElementById('p').addEventListener('click', function () { reveillerAudio(); togglePlay(); });
    w.addEventListener('resize', ajusterMini);
    majMini(); ajusterMini();
    setTimeout(ajusterMini, 300);                    // la fenêtre n'a pas toujours sa taille définitive tout de suite
  }
  function ouvrirMini() {
    if (mini && !mini.closed) { mini.close(); mini = null; return; }
    reveillerAudio();
    function secours() {
      var w = window.open('', 'starterChrono', 'popup,width=320,height=150');
      if (w) remplirMini(w);
    }
    if (window.documentPictureInPicture) {
      documentPictureInPicture.requestWindow({ width: 320, height: 150 }).then(remplirMini, secours);
    } else secours();
  }
  window.addEventListener('pagehide', function () { if (mini && !mini.closed) mini.close(); });

  /* ---------- Chrono en grand, plein écran ou dans la fenêtre ----------
     Le script de la fiche ouvre la vue en plein écran et la referme dès que
     le plein écran s'arrête. Ici, la classe st-grand la garde affichée : on
     sort du plein écran (Échap), le chrono reste, et la fenêtre peut être
     rangée sur un côté de l'écran pour ouvrir d'autres fichiers à côté. */
  var bQuit = $('fsQuit'), aide = vue.querySelector('.fshint');
  var souris = !window.matchMedia || window.matchMedia('(hover:hover) and (pointer:fine)').matches;
  var bEcran = bouton('stEcran', '', '', '');
  bQuit.textContent = 'Revenir aux questions';
  if (vue.requestFullscreen) bQuit.parentNode.insertBefore(bEcran, bQuit);
  var sortie = 0;                                    // instant de la dernière sortie du plein écran

  function majGrand() {
    var actif = racine.classList.contains('st-grand'), plein = !!document.fullscreenElement;
    vue.setAttribute('aria-hidden', actif ? 'false' : 'true');
    bEcran.textContent = plein ? 'Réduire en fenêtre' : '⛶ Plein écran';
    bEcran.title = plein ? 'Quitter le plein écran : le chrono reste affiché dans la fenêtre' : 'Afficher le chrono sur tout l\'écran';
    if (aide) {
      aide.textContent = !souris ? '' : plein
        ? 'Touche Échap : le chrono repasse dans la fenêtre et reste affiché.'
        : 'Vous pouvez réduire cette fenêtre ou la ranger sur un côté de l\'écran (sous Windows : touche ⊞ + ← ou →), puis ouvrir vos fichiers à côté : le chrono continue. Touche Échap pour revenir aux questions.';
    }
  }
  function grand(actif) {
    racine.classList.toggle('st-grand', actif);
    majGrand();
  }
  $('fs').addEventListener('click', function () { grand(true); });
  bQuit.addEventListener('click', function () { grand(false); });
  bEcran.addEventListener('click', function () {
    if (document.fullscreenElement) document.exitFullscreen().catch(function () {});
    else vue.requestFullscreen().catch(function () {});
  });
  document.addEventListener('fullscreenchange', function () {
    if (!document.fullscreenElement) sortie = Date.now();
    majGrand();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape' || !racine.classList.contains('st-grand')) return;
    if (document.fullscreenElement || Date.now() - sortie < 400) return;   // cet Échap-là vient de quitter le plein écran
    e.stopImmediatePropagation();                    // ne ferme que le chrono, pas la vue « Question par question »
    grand(false);
  });
  $('fs').title = 'Chrono en grand (plein écran, ou fenêtre à ranger sur le côté)';
  $('fs').setAttribute('aria-label', 'Afficher le chrono en grand');
  majGrand();

  /* ---------- Boutons de la console ---------- */
  var bMini = bouton('stMini', 'Petit chrono', window.documentPictureInPicture
    ? 'Chrono dans une petite fenêtre qui reste au-dessus des autres'
    : 'Chrono dans une petite fenêtre à part', 'ghost');
  bMini.addEventListener('click', ouvrirMini);
  $('fs').insertAdjacentElement('afterend', bMini);

  var bSon = bouton('stSon', '', '', 'icon ghost');
  function majSon() {
    bSon.textContent = son ? '🔔' : '🔕';
    bSon.title = son ? 'Carillon de fin activé (cliquer pour le couper)' : 'Carillon de fin coupé (cliquer pour l\'activer)';
    bSon.setAttribute('aria-label', bSon.title);
  }
  bSon.addEventListener('click', function () {
    son = !son; noter('starter-son', son ? 'oui' : 'non'); majSon();
    if (son) { reveillerAudio(); carillon(); }      // petit aperçu
  });
  majSon();
  bMini.insertAdjacentElement('afterend', bSon);
})();
