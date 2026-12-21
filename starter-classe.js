/*
 * starter-classe.js — confort de projection pour les fiches « Le Starter ».
 *
 * À placer juste après le <script> de la fiche (il s'appuie sur ses variables
 * globales : cards, toggle, left, timer, paint, start, tick…).
 *   - texte plus grand, réglable avec A− / A+ (mémorisé sur l'ordinateur) ;
 *   - grille sans trous, quel que soit le nombre de cartes larges ;
 *   - vue « Question par question » ;
 *   - petit chrono dans une fenêtre qui reste au-dessus des autres ;
 *   - chrono calé sur l'heure réelle (pas de retard en arrière-plan) ;
 *   - liens vers le Starter précédent et le suivant ;
 *   - carillon doux, une seule fois, à la fin (désactivable).
 * Les boutons ajoutés portent la classe mel-save-ui : sauvegarde.js les ignore.
 */
(function () {
  'use strict';
  if (window.__starterClasse || typeof cards === 'undefined') return;
  window.__starterClasse = true;

  var $ = function (id) { return document.getElementById(id); };
  var racine = document.documentElement;
  var grille = $('grid');

  function lire(cle, defaut) { try { return localStorage.getItem(cle) || defaut; } catch (e) { return defaut; } }
  function noter(cle, v) { try { localStorage.setItem(cle, v); } catch (e) {} }

  /* ---------- Style ---------- */
  var st = document.createElement('style');
  st.textContent = [
    '.wrap{max-width:1760px}',
    '@media (min-width:821px){.wrap{padding:0 78px}}',        // le bouton 🏠 ne recouvre plus les cartes
    'header{padding:16px 0 4px}',
    '.sub{margin-top:6px;max-width:none}',
    '.console{margin-top:10px}',
    '#grid{grid-template-columns:repeat(60,minmax(0,1fr));gap:14px}',
    '#grid .card{grid-column:span var(--st-span,60);zoom:var(--st-taille,1);min-width:0}',
    '#grid .enonce{margin-top:auto;margin-bottom:auto}',
    '#grid .card:has(.fig) .enonce{margin-top:2px}',
    '#grid .foot{margin-top:0}',
    '#grid .answer{line-height:1.9}#grid .answer .katex .base{margin-top:.16em;margin-bottom:.16em}', // les fractions ne se touchent plus d\'une ligne à l\'autre
    '#grid .katex-display{margin:.6em 0}',
    '@media (min-width:821px){#grid .fig svg{height:190px}#grid .fig.fig-lg svg{height:250px}#grid .fig.fig-lg img{max-height:280px}}',
    '.st-liens{margin-left:auto;display:flex;gap:8px}.st-liens a{text-decoration:none}',
    '.st-groupe{display:inline-flex;gap:4px}',
    /* vue « question par question » */
    'html.st-seule header,html.st-seule footer,html.st-seule .piste,html.st-seule .console-row + .console-row,html.st-seule .mel-save-bas,html.st-seule .count{display:none!important}',
    'html.st-seule body{padding-bottom:0}',
    'html.st-seule .console{margin:8px 0}',
    'html.st-seule #grid{display:block;margin:0;padding-bottom:78px}',
    'html.st-seule #grid .card{display:none;zoom:var(--st-zoom,2)}',
    'html.st-seule #grid .card.st-vue{display:flex;min-height:var(--st-haut,0)}',
    'html.st-seule #grid .enonce{text-align:center}',
    /* écran large : réponse à droite de l\'énoncé, pour garder un texte très grand */
    '@media (min-width:821px){html.st-seule #grid .card.st-vue:not(.done) .foot{display:none}html.st-seule #grid .card.st-vue.done{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);grid-template-rows:auto auto auto;column-gap:22px;align-content:center}' +
      'html.st-seule #grid .done .top{grid-column:1/-1}html.st-seule #grid .done .enonce,html.st-seule #grid .done .fig{grid-column:1;margin-top:0;margin-bottom:0}' +
      'html.st-seule #grid .done .foot{grid-column:2;grid-row:2/4;align-self:center;padding:0}html.st-seule #grid .done .reveal{border-top:0;border-left:1px dashed var(--line);margin:0;padding:0 0 0 20px}}',
    '.st-nav{position:fixed;left:0;right:0;bottom:0;z-index:30;display:none;justify-content:center;align-items:center;gap:10px;padding:12px 80px;background:var(--paper);border-top:1px solid var(--line)}',
    'html.st-seule .st-nav{display:flex}',
    '.st-nav .st-num{font-weight:600;min-width:7.5em;text-align:center;font-variant-numeric:tabular-nums}',
    '.st-nav .btn{padding:11px 18px;font-size:1rem}',
    '.st-nav .btn:disabled{opacity:.35;cursor:default}',
    '@media (max-width:600px){.st-nav{padding:10px 8px 10px 76px;gap:5px}.st-nav .btn{padding:10px;font-size:.85rem}.st-nav .st-num{min-width:0;font-size:.85rem}}'
  ].join('\n');
  document.head.appendChild(st);

  function bouton(id, texte, titre, classe) {
    var b = document.createElement('button');
    b.type = 'button'; b.id = id; b.textContent = texte;
    b.className = 'btn mel-save-ui ' + (classe || '');
    b.title = titre; b.setAttribute('aria-label', titre);
    return b;
  }

  /* ---------- Taille du texte ---------- */
  var MIN = 0.8, MAX = 2.4;
  var taille = parseFloat(lire('starter-taille', ''));
  if (!(taille >= MIN && taille <= MAX)) taille = window.innerWidth < 700 ? 1 : window.innerWidth < 1600 ? 1.35 : 1.7;

  function changerTaille(d) {
    taille = Math.round(Math.min(MAX, Math.max(MIN, taille + d)) * 100) / 100;
    noter('starter-taille', taille);
    ranger();
  }

  /* ---------- Grille sans trous ----------
     Une carte compte pour 1, une carte large pour 1,5 (dès 3 colonnes). On cherche le découpage
     en lignes (ordre conservé) le moins haut, puis chaque ligne est étirée. */
  function ranger() {
    racine.style.setProperty('--st-taille', taille);
    var cols = Math.max(1, Math.min(4, Math.floor(grille.clientWidth / (290 * taille))));
    var u = cards.map(function (c) { return Math.min(cols, cols > 2 && c.classList.contains('card-wide') ? 1.5 : 1); });
    var h = cards.map(function (c) { return c.querySelector('.fig,table,img,svg.fig') ? 2.2 : 1; });
    var n = cards.length, cout = [0], prec = [0], i, j;
    for (i = 1; i <= n; i++) {
      cout[i] = Infinity;
      var somme = 0, haut = 0;
      for (j = i; j >= 1; j--) {
        somme += u[j - 1]; haut = Math.max(haut, h[j - 1]);
        if (somme > cols && j < i) break;
        var vide = Math.max(0, cols - somme) / cols;
        var c = cout[j - 1] + haut + 0.4 * vide * vide;
        if (c < cout[i] - 1e-9) { cout[i] = c; prec[i] = j - 1; }
      }
    }
    for (i = n; i > 0; i = prec[i]) {
      var total = 0, reste = 60;
      for (j = prec[i]; j < i; j++) total += u[j];
      for (j = prec[i]; j < i; j++) {
        var s = j === i - 1 ? reste : Math.round(60 * u[j] / total);
        reste -= s;
        cards[j].style.setProperty('--st-span', s);
      }
    }
  }

  /* ---------- Question par question ---------- */
  var vue = -1;
  var nav = document.createElement('div');
  nav.className = 'st-nav mel-save-ui';
  nav.setAttribute('role', 'region');
  nav.setAttribute('aria-label', 'Question par question');
  var bPrec = bouton('stPrec', '◀', 'Question précédente');
  var num = document.createElement('span'); num.className = 'st-num';
  var bSuiv = bouton('stSuiv', '▶', 'Question suivante');
  var bRep = bouton('stRep', 'Voir la réponse', 'Afficher ou cacher la réponse', 'primary');
  var bFin = bouton('stFin', 'Toutes les questions', 'Revenir à toutes les questions', 'ghost');
  [bPrec, num, bSuiv, bRep, bFin].forEach(function (e) { nav.appendChild(e); });
  document.body.appendChild(nav);

  function depasse(c) {
    if (racine.scrollHeight > window.innerHeight + 1) return true;
    return [].some.call(c.querySelectorAll('.enonce,.answer,.katex-display,.arrow-method,.reveal'), function (e) {
      return e.scrollWidth > e.clientWidth + 2 && e.clientWidth > 0;
    });
  }
  /* Plus grand texte pour lequel la question ET sa réponse tiennent à l'écran :
     la taille ne change donc pas au moment où l'on dévoile. */
  function ajuster() {
    if (vue < 0) return;
    var c = cards[vue], fait = c.classList.contains('done');
    racine.style.setProperty('--st-haut', '0');
    var bas = 1, haut = 4.5;
    for (var k = 0; k < 8; k++) {
      var m = (bas + haut) / 2;
      racine.style.setProperty('--st-zoom', m);
      c.classList.remove('done');
      var trop = depasse(c);
      c.classList.add('done');
      if (trop || depasse(c)) haut = m; else bas = m;
    }
    bas = Math.max(1, bas * 0.97);                  // marge : une ligne ne bascule pas au pixel près
    racine.style.setProperty('--st-zoom', bas);
    c.classList.toggle('done', fait);
    var dispo = window.innerHeight - 78 - document.querySelector('.console').offsetHeight - 18;
    racine.style.setProperty('--st-haut', Math.max(0, dispo / bas) + 'px');
  }
  function majNav() {
    if (vue < 0) return;
    num.textContent = 'Question ' + (vue + 1) + ' / ' + cards.length;
    bPrec.disabled = vue === 0;
    bSuiv.disabled = vue === cards.length - 1;
    bRep.textContent = cards[vue].classList.contains('done') ? 'Cacher la réponse' : 'Voir la réponse';
  }
  function montrer(i) {
    if (i < 0 || i >= cards.length) return;
    if (vue >= 0) cards[vue].classList.remove('st-vue');
    vue = i;
    cards[i].classList.add('st-vue');
    racine.classList.add('st-seule');
    window.scrollTo(0, 0);
    ajuster(); majNav();
  }
  function quitter() {
    if (vue < 0) return;
    var c = cards[vue];
    c.classList.remove('st-vue'); vue = -1;
    racine.classList.remove('st-seule');
    c.scrollIntoView({ block: 'center' });
  }
  bPrec.addEventListener('click', function () { montrer(vue - 1); });
  bSuiv.addEventListener('click', function () { montrer(vue + 1); });
  bRep.addEventListener('click', function () { toggle(vue); });
  bFin.addEventListener('click', quitter);
  new MutationObserver(majNav).observe(grille, { subtree: true, attributes: true, attributeFilter: ['class'] });

  document.addEventListener('keydown', function (e) {
    if (vue < 0 || e.ctrlKey || e.altKey || e.metaKey || $('fsView').classList.contains('active')) return;
    if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); montrer(vue + 1); }
    else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); montrer(vue - 1); }
    else if (e.key === 'Escape') quitter();
    else if ((e.key === ' ' || e.key === 'Enter') && !e.target.closest('button,a,.card')) { e.preventDefault(); toggle(vue); }
  });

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
     quand l'onglet est en arrière-plan. */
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
  ['play', 'fsPlay'].forEach(function (id) { $(id).addEventListener('click', reveillerAudio); });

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

  function remplirMini(w) {
    mini = w;
    var v = getComputedStyle(racine), d = w.document;
    function c(n) { return v.getPropertyValue(n).trim(); }
    d.title = 'Chrono';
    d.head.innerHTML = '<style>html,body{height:100%;margin:0}body{display:flex;align-items:center;justify-content:center;gap:4vw;' +
      'background:' + c('--paper') + ';color:' + c('--ink') + ';font-family:Georgia,serif}' +
      '#t{font-size:min(30vw,70vh);font-weight:700;line-height:1;font-variant-numeric:tabular-nums}#t.fin{color:' + c('--brique') + '}' +
      '#p{font-size:min(10vw,30vh);line-height:1;padding:.4em .5em;border-radius:.4em;cursor:pointer;border:1px solid ' + c('--line') +
      ';background:' + c('--card') + ';color:' + c('--ink') + '}</style>';
    d.body.innerHTML = '<div id="t"></div><button id="p" title="Démarrer / mettre en pause" aria-label="Démarrer ou mettre en pause"></button>';
    d.getElementById('p').addEventListener('click', function () { reveillerAudio(); togglePlay(); });
    majMini();
  }
  function ouvrirMini() {
    if (mini && !mini.closed) { mini.close(); mini = null; return; }
    reveillerAudio();
    function secours() {
      var w = window.open('', 'starterChrono', 'popup,width=300,height=130');
      if (w) remplirMini(w);
    }
    if (window.documentPictureInPicture) {
      documentPictureInPicture.requestWindow({ width: 300, height: 130 }).then(remplirMini, secours);
    } else secours();
  }
  window.addEventListener('pagehide', function () { if (mini && !mini.closed) mini.close(); });

  /* ---------- Boutons ---------- */
  var bMini = bouton('stMini', 'Petit chrono', 'Chrono dans une petite fenêtre qui reste au-dessus des autres', 'ghost');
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

  var ligne2 = $('next').parentElement;
  var bSeule = bouton('stSeule', 'Question par question', 'Afficher une seule question, en très grand');
  bSeule.addEventListener('click', function () {
    var i = cards.findIndex(function (c) { return !c.classList.contains('done'); });
    montrer(i < 0 ? 0 : i);
  });
  ligne2.appendChild(bSeule);
  var esp = document.createElement('span'); esp.className = 'spacer'; ligne2.appendChild(esp);
  var grp = document.createElement('span'); grp.className = 'st-groupe mel-save-ui';
  var moins = bouton('stMoins', 'A−', 'Texte plus petit', 'ghost'), plus = bouton('stPlus', 'A+', 'Texte plus grand', 'ghost');
  moins.addEventListener('click', function () { changerTaille(-0.15); });
  plus.addEventListener('click', function () { changerTaille(0.15); });
  grp.appendChild(moins); grp.appendChild(plus); ligne2.appendChild(grp);

  /* ---------- Starter précédent / suivant ---------- */
  var ici = location.pathname.split('/').pop().match(/^(\w+?)lestar(?:t?)er(\d+)(?:\.html)?$/);
  if (ici) {      // (pas encore d'exerciseur final en 6e)
    var DERNIER = 32, no = +ici[2];
    var adresse = function (n) {
      if (n > DERNIER) return ici[1] + 'lestarterfinal.html';
      return ici[1] + (ici[1] === '1ere' && n === 12 ? 'lestarer' : 'lestarter') + n + '.html';   // nom réel du fichier 12 de 1re
    };
    var liens = document.createElement('nav');
    liens.className = 'st-liens mel-save-ui';
    liens.setAttribute('aria-label', 'Autres Starters');
    var lien = function (n, texte) {
      var a = document.createElement('a');
      a.className = 'btn ghost'; a.href = adresse(n); a.textContent = texte;
      liens.appendChild(a);
    };
    if (no > 1) lien(no - 1, '← n°' + (no - 1));
    if (no < DERNIER || ici[1] !== '6eme') lien(no + 1, no < DERNIER ? 'n°' + (no + 1) + ' →' : 'Exerciseur final →');
    document.querySelector('.headrow').appendChild(liens);
  }

  ranger();
  var attente = null;
  window.addEventListener('resize', function () {
    clearTimeout(attente);
    attente = setTimeout(function () { ranger(); ajuster(); }, 120);
  });
})();
