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
 *   - petit chrono dans une fenêtre qui reste au-dessus des autres (fenêtre
 *     de document sous Chrome et Edge, incrustation vidéo sous Opera et Safari) ;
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
    /* « Rép. » déjà écrit par la carte : on ne le répète pas */
    '.answer>.lab+span>.lab-block:first-child,.answer>.lab+span>:first-child>.lab-block:first-child{display:none}',
    /* téléphone : les boutons passent à la ligne (sinon, grille trop étroite en 1re, boutons hors de l'écran en 5e et 6e) */
    '@media (max-width:520px){.console .console-row:first-child{display:flex;flex-wrap:wrap}}',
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
    dessinerIncr();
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
  /* ---------- Petit chrono en incrustation vidéo ----------
     Là où la fenêtre de document n'existe pas ou ne reste pas au premier plan
     (Opera, Safari), le chrono est dessiné sur une toile, diffusée comme une
     vidéo que le navigateur sait détacher dans un coin de l'écran, au-dessus
     de tout, comme une vidéo en ligne. La toile n'est pas dans la page : ses
     images partent donc même quand l'onglet est caché. */
  var incr = null;                                   // { toile, ctx, video }
  function dessinerIncr() {
    if (!incr) return;
    var v = getComputedStyle(racine), x = incr.ctx, L = incr.toile.width, H = incr.toile.height;
    function c(n, defaut) { return v.getPropertyValue(n).trim() || defaut; }
    var texte = $('chrono').textContent, police = 'px Fraunces, Georgia, serif', i;
    x.fillStyle = c('--paper', '#f6f2e8'); x.fillRect(0, 0, L, H);
    /* chiffres de largeur fixe, pour que l'heure ne tremble pas d'une seconde à l'autre */
    x.font = '600 100' + police;
    var chiffre = 0;
    for (i = 0; i < 10; i++) chiffre = Math.max(chiffre, x.measureText(String(i)).width);
    var points = x.measureText(':').width * 1.25;
    var largeurs = texte.split('').map(function (k) { return k === ':' ? points : chiffre; });
    var total = largeurs.reduce(function (a, k) { return a + k; }, 0);
    var haut = x.measureText('0').actualBoundingBoxAscent || 70;
    var t = 100 * Math.min(0.9 * L / total, 0.58 * H / haut);
    x.font = '600 ' + t + police;
    x.textAlign = 'center'; x.textBaseline = 'alphabetic';
    x.fillStyle = left === 0 ? c('--brique', '#b3402e') : c('--ink', '#2b2a28');
    var gauche = (L - total * t / 100) / 2, bas = 0.44 * H + haut * t / 200;
    texte.split('').forEach(function (k, n) {
      var l = largeurs[n] * t / 100;
      x.fillText(k, gauche + l / 2, bas);
      gauche += l;
    });
    if (!timer && left > 0) {                        // à l'arrêt : on le dit, l'image seule ne le montre pas
      x.font = '500 ' + Math.round(0.1 * H) + 'px "DM Sans", Arial, sans-serif';
      x.fillStyle = c('--muted', '#7a756b');
      x.fillText('⏸  en pause', L / 2, 0.92 * H);
    }
    try { navigator.mediaSession.playbackState = timer ? 'playing' : 'paused'; } catch (e) {}
    caler();
  }
  /* La vidéo suit le chrono : en lecture quand il tourne, figée quand il est à
     l'arrêt. Le bouton lecture / pause de la fenêtre flottante montre ainsi le
     bon état, et il commande le chrono, que le navigateur passe par les
     actions « play » / « pause » ou qu'il agisse directement sur la vidéo. */
  function caler() {
    var i = incr;
    if (!i || !i.pret) return;
    clearTimeout(i.gel);
    i.voulu = true;                                  // ce que nous demandons à la vidéo
    if (i.video.paused) i.video.play().catch(function () {});
    if (timer) return;
    i.gel = setTimeout(function () {                 // à l'arrêt : l'image dessinée passe, puis on fige
      if (incr !== i || timer) return;
      i.voulu = false;
      i.video.pause();
    }, 350);
  }
  function depuisLaFenetre(lecture) {                // l'utilisateur a cliqué lecture ou pause dans la fenêtre
    if (lecture ? !timer && left > 0 : !!timer) togglePlay();
    else caler();
  }
  function fermerIncr() {
    if (!incr) return;
    var i = incr; incr = null;
    clearTimeout(i.gel);
    try { i.video.srcObject.getTracks().forEach(function (p) { p.stop(); }); } catch (e) {}
    i.video.remove();
    ['play', 'pause'].forEach(function (a) { try { navigator.mediaSession.setActionHandler(a, null); } catch (e) {} });
    try { navigator.mediaSession.playbackState = 'none'; navigator.mediaSession.metadata = null; } catch (e) {}
  }
  function ouvrirIncr() {
    var toile = document.createElement('canvas'), video = document.createElement('video');
    toile.width = 960; toile.height = 420;
    video.muted = true; video.playsInline = true;
    video.className = 'mel-save-ui';
    video.style.cssText = 'position:fixed;left:0;bottom:0;width:1px;height:1px;opacity:0;pointer-events:none';
    var i = incr = { toile: toile, ctx: toile.getContext('2d'), video: video, voulu: true, pret: false, gel: 0 };
    dessinerIncr();
    if (document.fonts && document.fonts.load) document.fonts.load('600 100px Fraunces').then(dessinerIncr, function () {});
    video.srcObject = toile.captureStream();
    document.body.appendChild(video);
    video.addEventListener('leavepictureinpicture', fermerIncr);
    /* Lecture ou pause que nous n'avons pas demandée : elle vient de la fenêtre flottante. */
    video.addEventListener('pause', function () {
      if (incr !== i || !i.voulu) return;
      setTimeout(function () {
        if (incr !== i || !i.voulu || !video.paused || document.pictureInPictureElement !== video) return;   // fenêtre refermée, ou déjà recalé
        depuisLaFenetre(false);
      }, 150);
    });
    video.addEventListener('play', function () {
      if (incr === i && !i.voulu) depuisLaFenetre(true);
    });
    try {
      navigator.mediaSession.setActionHandler('play', function () { depuisLaFenetre(true); });
      navigator.mediaSession.setActionHandler('pause', function () { depuisLaFenetre(false); });
      navigator.mediaSession.metadata = new MediaMetadata({ title: 'Chrono', artist: titre });
    } catch (e) {}
    return video.play().then(function () { return video.requestPictureInPicture(); })
      .then(function () { i.pret = true; dessinerIncr(); }, function (e) { fermerIncr(); throw e; });
  }
  var incrPossible = !!(document.pictureInPictureEnabled && HTMLVideoElement.prototype.requestPictureInPicture &&
    HTMLCanvasElement.prototype.captureStream);
  /* Sous Opera, la fenêtre de document s'ouvre comme une fenêtre ordinaire, qui
     passe derrière les autres : on y préfère l'incrustation vidéo. */
  var docPossible = !!window.documentPictureInPicture && !/\bOPR\//.test(navigator.userAgent);

  function ouvrirMini() {
    if (incr) {
      if (document.pictureInPictureElement === incr.video) document.exitPictureInPicture().catch(function () {});
      fermerIncr();
      return;
    }
    if (mini && !mini.closed) { mini.close(); mini = null; return; }
    reveillerAudio();
    function fenetre() {
      var w = window.open('', 'starterChrono', 'popup,width=320,height=150');
      if (w) remplirMini(w);
    }
    function incrustation() {
      if (incrPossible) ouvrirIncr().catch(fenetre); else fenetre();
    }
    if (docPossible) documentPictureInPicture.requestWindow({ width: 320, height: 150 }).then(remplirMini, incrustation);
    else incrustation();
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
  var bMini = bouton('stMini', 'Petit chrono', docPossible || incrPossible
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

  /* « Je m'entraîne seul » : score et questions à revoir (invisible tant que l'élève ne l'active pas) */
  var seul = document.createElement('script');
  seul.src = 'starter-seul.js'; seul.async = false;
  document.body.appendChild(seul);
})();
