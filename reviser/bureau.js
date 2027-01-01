/* ═══════════════════════════════════════════════════════════════
   reviser/bureau.js — Mathenlarge, accueil de « Réviser » (reviser.html)
   Le bureau : chaque objet de l'image est une entrée. La feuille du jour
   rassemble ce qui est à faire aujourd'hui (plans de contrôle, questions
   ratées, fiches à redire, notions fragiles).
   ═══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var S = window.MelSuivi, $ = function (i) { return document.getElementById(i); };

  /* Les objets : place sur l'image, en % (pc : x, y, largeur, hauteur ; mob : la même chose sur l'image du téléphone).
     « leve » : l'objet soulevé, affiché au survol (place en % de l'image). */
  var OBJETS = [
    { cle: 'controle', href: '#controle', nom: 'J\'ai un contrôle', sous: 'Mon plan, jour par jour', pc: [34.2, 14, 19, 37], mob: [1, 6, 49, 29.3] },
    { cle: 'fiche', href: 'editeur-fiches.html', nom: 'Faire ma fiche', sous: 'Sur papier, au stylo', pc: [54.5, 14, 20.5, 37], mob: [50, 6, 49, 29.3] },
    { cle: 'cartes', href: 'cartes-memoire.html', nom: 'Mes cartes', sous: 'Cinq minutes par jour', pc: [77, 14, 19, 37], mob: [1, 36.5, 49, 26.3] },       // cartes mémoire : retirer cette ligne suffit
    { cle: 'pret', href: 'suis-je-pret.html', nom: 'Vérifier où j\'en suis', sous: 'Un test sur tout le programme', pc: [34.2, 58.5, 19, 38], mob: [50, 36.5, 49, 26.3] },
    { cle: 'bloque', href: 'carte-notions.html', nom: 'Je bloque', sous: 'Retrouver la notion d\'avant', pc: [55, 58.5, 20, 38], mob: [1, 66.5, 49, 27.6] },
    { cle: 'refaire', href: 'retravailler.html', nom: 'Mes questions à refaire', sous: 'Celles que j\'ai ratées', pc: [77.3, 58.5, 20.3, 38], mob: [50, 66.5, 49, 27.6] }
  ];
  var LEVES = /*LEVES*/{"controle": [34.14, 9.67, 19.22], "fiche": [50.5, 12.02, 28.38], "cartes": [74.13, 9.76, 24.85], "pret": [34.04, 55.22, 19.41], "bloque": [56.49, 53.43, 16.42], "refaire": [75.52, 55.34, 23.73]}/*FIN*/;

  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function pluriel(n, m) { return n + ' ' + m + (n > 1 ? 's' : ''); }
  function nomChap(cle) { return cle.slice(cle.indexOf(':') + 1); }

  function questions() {
    var d = S.lire('mel-retravailler', {}), n = 0;
    Object.keys(d).forEach(function (p) { var q = (d[p] && d[p].q) || {}; Object.keys(q).forEach(function (k) { if (!q[k].du || Date.now() >= q[k].du) n++; }); });
    return n;
  }
  function notions() {      // suis-je-pret.html : ce qui reste à revoir après un test
    var d = S.lire('mel-pret', {}), n = 0;
    Object.keys(d).forEach(function (k) { var x = d[k]; if (x && Array.isArray(x.revoir)) x.revoir.forEach(function (r) { if (!(x.fait && x.fait[typeof r === 'string' ? r : r && r.id])) n++; }); });
    return n;
  }
  function nomLecon(url) { for (var c in window.dataChapitres) if ((window.dataChapitres[c].lecon || []).some(function (l) { return l.url === url; })) return nomChap(c); return 'ma leçon'; }

  function coche(fait, nom, f) {
    var b = el('button', 'coche'); b.type = 'button'; b.setAttribute('role', 'checkbox'); b.setAttribute('aria-checked', !!fait); b.setAttribute('aria-label', 'Fait : ' + nom);
    b.innerHTML = '<svg viewBox="0 0 28 28" aria-hidden="true"><rect x="3" y="3" width="22" height="22" rx="4"/><path d="M8 14l5 6L25 3"/></svg>';
    b.onclick = function () { b.setAttribute('aria-checked', b.getAttribute('aria-checked') !== 'true'); setTimeout(f, 260); };
    return b;
  }
  function lienTache(url, nom, sous) { var a = el('a', '', nom); a.href = url; if (sous) a.appendChild(el('small', '', sous)); return a; }
  function cocherEtape(id, k) {
    var l = S.controles(); l.forEach(function (c) { if (c.id === id && c.plan[k]) c.plan[k].fait = !c.plan[k].fait; }); S.garder(l); tout();
  }

  /* ═════ La feuille du jour ═════ */
  function jour() {
    var z = $('jour'), ul = el('ul'), n = 0; z.textContent = '';
    function ligne(debut, lien) { if (n >= 5) return; n++; var li = el('li'), d = el('div', 'tache'); d.appendChild(debut); d.appendChild(lien); li.appendChild(d); ul.appendChild(li); }
    var cs = S.controles(), faits = 0;
    cs.forEach(function (c) {
      var pris = 0;
      c.plan.forEach(function (p, k) {
        var e = S.ecart(p.jour); if (p.fait) { if (e === 0) faits++; return; }
        if (e > 0 || pris >= 2) return; pris++;
        ligne(coche(false, p.quoi, function () { cocherEtape(c.id, k); }), lienTache(p.url, p.quoi, nomChap(c.cle) + (e < 0 ? ', à rattraper' : '')));
      });
    });
    S.aRedire().slice(0, 2).forEach(function (u) { var nom = nomLecon(u); ligne(coche(false, 'redire ma fiche ' + nom, function () { S.ficheDite(u); tout(); }), lienTache('editeur-fiches.html#/' + u, 'Redire ma fiche sans la regarder', nom)); });
    var q = questions(), r = notions();
    if (q) ligne(el('span', 'nombre', q), lienTache('retravailler.html', (q > 1 ? 'Questions' : 'Question') + ' à refaire', 'Une minute chacune'));
    if (r) ligne(el('span', 'nombre', r), lienTache('suis-je-pret.html', (r > 1 ? 'Notions' : 'Notion') + ' à revoir', 'D\'après ton dernier test'));
    if (n) { z.appendChild(ul); }
    var pr = cs[0];
    if (pr) { var p = el('p'), a = el('a', '', 'Contrôle ' + S.enClair(pr.date)); a.href = '#controle'; p.appendChild(a); p.appendChild(document.createTextNode(' : ' + nomChap(pr.cle) + '.')); if (n) z.appendChild(p); else { z.appendChild(el('p', '', faits ? 'C\'est fait pour aujourd\'hui. Ferme le cahier, tu l\'as mérité.' : 'Rien de prévu aujourd\'hui dans ton plan.')); z.appendChild(p); } }
    if (!n && !pr) {
      if (reveil(z)) return;
      z.appendChild(el('p', '', 'Rien d\'obligé. Si tu as :'));
      [['5 minutes', 'suis-je-pret.html', 'vérifie où tu en es'], ['15 minutes', 'editeur-fiches.html', 'fais une fiche au stylo'], ['un contrôle bientôt', '#controle', 'prépare ton plan']].forEach(function (x) {
        var li = el('li'), d = el('div', 'tache'); d.appendChild(lienTache(x[1], x[0].charAt(0).toUpperCase() + x[0].slice(1), x[2])); li.appendChild(d); ul.appendChild(li);
      });
      z.appendChild(ul);
    }
  }

  /* ═════ Le chapitre du soir ═════
     Rien de prévu : on réveille un chapitre déjà vu en classe, un différent chaque soir, le plus ancien d'abord.
     Les chapitres vus viennent de la progression du professeur (progression-college.js) ; en 6e, de l'ordre du menu.
     mel-reveil : { niv, faits: { "4eme:Chapitre": "jour" } } */
  function periode() { var m = new Date().getMonth() + 1, j = new Date().getDate(); return m >= 9 && m <= 10 ? 1 : m >= 11 ? 2 : m <= 2 ? 3 : m === 3 || (m === 4 && j < 19) ? 4 : m <= 7 ? 5 : 0; }
  function dejaVus(niv) {
    var p = periode(), P = (window.PROGRESSION_COLLEGE || {})[niv], l = [];
    function ajouter(c) { var k = niv + ':' + c, d = window.dataChapitres[k]; if (d && l.indexOf(k) < 0 && (d.lecon || []).length) l.push(k); }
    if (P) P.forEach(function (x) { if (!x.e && x.p < p) (x.site || []).forEach(ajouter); });
    else if (niv === '6eme') { var c = chapitres(niv); c.slice(0, Math.floor(c.length * (p - 1) / 5)).forEach(ajouter); }
    return l;
  }
  function reveil(z) {
    var R = S.lire('mel-reveil', {}), F = R.faits || {}, niv = R.niv, auj = S.jour(0);
    function garderR() { try { localStorage.setItem('mel-reveil', JSON.stringify({ niv: niv, faits: F })); } catch (e) {} }
    if (!periode()) return false;
    if (!niv) {
      z.appendChild(el('p', '', 'Dix minutes ce soir ? Dis-moi ta classe, je choisis un chapitre à revoir.'));
      var c = el('div', 'classes'); ['6eme', '5eme', '4eme', '3eme'].forEach(function (n) { var b = el('button', '', n.replace('eme', 'e')); b.type = 'button'; b.onclick = function () { niv = n; garderR(); jour(); }; c.appendChild(b); });
      z.appendChild(c); return true;
    }
    var l = dejaVus(niv); if (!l.length) return false;
    var fait = l.filter(function (k) { return F[k] === auj; })[0];
    if (fait) { z.appendChild(el('p', '', 'C\'est fait : « ' + nomChap(fait) + ' » est réveillé.')); z.appendChild(el('p', '', 'Un autre chapitre t\'attend demain.')); pied(); return true; }
    l.sort(function (a, b) { return (F[a] || '') < (F[b] || '') ? -1 : (F[a] || '') > (F[b] || '') ? 1 : 0; });
    var cle = l[0], d = window.dataChapitres[cle], le = d.lecon.filter(function (x) { return !/activité/i.test(x.n); })[0] || d.lecon[0], ex = (d.exerciseurs || [])[0] || (d.exercices || [])[0], ul = el('ul');
    z.appendChild(el('p', '', 'Dix minutes pour réveiller un chapitre :')); z.appendChild(el('p', 'chapitre', nomChap(cle)));
    [[le.url, 'Relire la leçon', 'puis toucher « Interroge-moi »'], ex && [ex.url, 'Faire une série', 'sans regarder la leçon']].filter(Boolean).forEach(function (x) { var li = el('li'), t = el('div', 'tache'); t.appendChild(lienTache(x[0], x[1], x[2])); li.appendChild(t); ul.appendChild(li); });
    var li = el('li'), t = el('div', 'tache'); t.appendChild(coche(false, 'chapitre ' + nomChap(cle), function () { F[cle] = auj; garderR(); jour(); })); t.appendChild(el('span', '', 'C\'est fait')); li.appendChild(t); ul.appendChild(li); z.appendChild(ul); pied(); return true;
    function pied() { var b = el('button', 'petit', 'Classe de ' + niv.replace('eme', 'e') + ', changer'); b.type = 'button'; b.onclick = function () { niv = null; garderR(); jour(); }; z.appendChild(b); }
  }

  /* ═════ Les rappels dans l'agenda du téléphone ═════ */
  function rappels(c) {
    var d = el('details', 'rappels'), s = el('summary', '', 'Me le rappeler sur mon téléphone'), h = 18; d.appendChild(s);
    var reste = function () { return c.plan.filter(function (p) { var e = S.ecart(p.jour); return !p.fait && (e > 0 || (e === 0 && new Date().getHours() < h)); }); };
    d.appendChild(el('p', '', 'À quelle heure es-tu tranquille ?')); var z = el('div', 'choix');
    [17, 18, 19, 20].forEach(function (x) { var b = el('button', '', x + ' h'); b.type = 'button'; b.dataset.v = String(x); b.setAttribute('aria-pressed', x === h); b.onclick = function () { h = x; presser(z, String(x)); }; z.appendChild(b); }); d.appendChild(z);
    var f = el('p', 'fin'), a = el('button', 'btn', 'Android'), i = el('button', 'btn', 'iPhone ou ordinateur'), dit = el('p', 'dit'); a.type = i.type = 'button'; dit.setAttribute('role', 'status');
    var deux = function (n) { return ('0' + n).slice(-2); }, quand = function (j, H, M) { return j.replace(/-/g, '') + 'T' + deux(H) + deux(M) + '00'; }, vide = function () { if (reste().length) return false; dit.textContent = 'Il ne reste plus d\'étape à rappeler.'; return true; };
    a.onclick = function () {       // Google Agenda : un rendez-vous chaque soir, de la première à la dernière étape
      if (vide()) return; var R = reste(), j = R[0].jour, fin = R[R.length - 1].jour, q = new URLSearchParams({ action: 'TEMPLATE', text: 'Maths : ' + nomChap(c.cle), dates: quand(j, h, 0) + '/' + quand(j, h, 20), details: R.map(function (p) { return S.date(p.jour).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric' }) + ' : ' + p.quoi; }).join('\n') + '\n' + new URL('reviser.html#controle', location.href).href });
      if (fin !== j) q.set('recur', 'RRULE:FREQ=DAILY;UNTIL=' + fin.replace(/-/g, '') + 'T235959Z');
      window.open('https://calendar.google.com/calendar/render?' + q, '_blank', 'noopener'); dit.textContent = 'Google Agenda s\'ouvre : touche « Enregistrer ».';
    };
    i.onclick = function () {       // fichier d'agenda : une alerte par étape, à l'heure choisie
      if (vide()) return; var net = function (t) { return t.replace(/\\/g, '\\\\').replace(/([,;])/g, '\\$1').replace(/\n/g, '\\n'); }, L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Mathenlarge//Reviser//FR', 'CALSCALE:GREGORIAN'], tampon = new Date().toISOString().replace(/[-:]|\.\d+/g, '');
      reste().forEach(function (p, k) { L.push('BEGIN:VEVENT', 'UID:' + c.id + '-' + k + '-' + p.jour + '@mathenlarge.fr', 'DTSTAMP:' + tampon, 'DTSTART:' + quand(p.jour, h, 0), 'DTEND:' + quand(p.jour, h, 20), 'SUMMARY:' + net('Maths : ' + p.quoi), 'DESCRIPTION:' + net(nomChap(c.cle) + '. ' + p.nom + '.\n' + new URL(p.url, location.href).href), 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + net('Maths : ' + p.quoi), 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT'); });
      L.push('END:VCALENDAR'); var plie = L.map(function (x) { var o = '', n = 0; Array.from(x).forEach(function (ch) { var t = new Blob([ch]).size; if (n + t > 73) { o += '\r\n '; n = 1; } o += ch; n += t; }); return o; }).join('\r\n') + '\r\n';
      var u = URL.createObjectURL(new Blob([plie], { type: 'text/calendar' })), l = el('a'); l.href = u; l.download = 'plan-maths.ics'; document.body.appendChild(l); l.click(); l.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 5000); dit.textContent = 'Ouvre le fichier « plan-maths », puis touche « Tout ajouter ».';
    };
    f.appendChild(a); f.appendChild(i); d.appendChild(f); d.appendChild(dit); return d;
  }

  /* ═════ Les objets ═════ */
  function objets() {
    var z = $('objets'), q = questions(); z.textContent = '';
    OBJETS.forEach(function (o) {
      var a = el('a', 'objet'), s = a.style, L = LEVES[o.cle]; a.href = o.href;
      ['x', 'y', 'l', 'h'].forEach(function (k, i) { s.setProperty('--' + k, o.pc[i] + '%'); s.setProperty('--m' + k, o.mob[i] + '%'); });
      if (L && matchMedia('(hover:hover) and (min-width:761px)').matches) {
        var i = el('img'); i.alt = ''; i.decoding = 'async';
        i.style.cssText = 'left:' + (L[0] - o.pc[0]) / o.pc[2] * 100 + '%;top:' + (L[1] - o.pc[1]) / o.pc[3] * 100 + '%;width:' + L[2] / o.pc[2] * 100 + '%';
        i.onload = function () { i.className = 'la'; };
        setTimeout(function () { i.src = 'reviser/leve-' + o.cle + '.webp'; }, 900);
        a.appendChild(i);
      }
      var b = el('b', '', o.nom); b.appendChild(el('small', '', o.sous)); a.appendChild(b);
      if (o.cle === 'refaire' && q) { var n = el('i', '', q); n.title = pluriel(q, 'question') + ' à refaire'; a.appendChild(n); }
      if (o.cle === 'controle') a.onclick = function (e) { e.preventDefault(); history.replaceState(null, '', '#controle'); ouvrirControle(); };
      z.appendChild(a);
    });
  }

  /* ═════ J'ai un contrôle ═════ */
  var choix = { niv: null, cle: null, date: null };
  function classes() { return Object.keys(window.niveaux).filter(function (n) { return chapitres(n).length; }); }
  function chapitres(n) {
    return window.niveaux[n].chaps.map(function (x) { return typeof x === 'string' ? x : x.nom || x.n; }).filter(function (c) {
      var d = window.dataChapitres[n + ':' + c]; return d && !/starter/i.test(c) && ((d.lecon || []).length || (d.exerciseurs || []).length);
    });
  }
  function ouvrirControle(form) {
    var z = $('controle'); if (form || !S.controles().length) montrerForm();
    z.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); z.focus({ preventScroll: true });
  }
  function montrerForm() { $('nouveau').hidden = false; $('cAnnule').hidden = !S.controles().length; }
  function presser(z, v) { z.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.v === v); }); }
  function etat() { $('fChap').hidden = !choix.niv; $('fDate').hidden = !choix.cle; $('cOk').disabled = !(choix.cle && choix.date); }
  function choisirClasse(n) {
    choix.niv = n; choix.cle = null; presser($('cClasse'), n);
    var s = $('cChap'); s.textContent = ''; s.appendChild(new Option('Choisis le chapitre', ''));
    chapitres(n).forEach(function (c) { s.appendChild(new Option(c, n + ':' + c)); });
    try { sessionStorage.setItem('mathenlarge_classe', n); } catch (e) {}
    etat();
  }
  function choisirDate(d, champ) { choix.date = d; presser($('cJours'), d); if (!champ) $('cDate').value = ''; etat(); }
  function preparerForm() {
    classes().forEach(function (n) { var b = el('button', '', window.niveaux[n].label.split(/\s+[—–]\s+/)[0]); b.type = 'button'; b.dataset.v = n; b.setAttribute('aria-pressed', 'false'); b.onclick = function () { choisirClasse(n); }; $('cClasse').appendChild(b); });
    for (var i = 0; i < 8; i++) (function (d) {
      var x = S.date(d), b = el('button', '', i === 0 ? 'Aujourd\'hui' : i === 1 ? 'Demain' : x.toLocaleDateString('fr-FR', { weekday: 'long' })); b.type = 'button'; b.dataset.v = d; b.setAttribute('aria-pressed', 'false');
      b.appendChild(el('small', '', x.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }))); b.onclick = function () { choisirDate(d); }; $('cJours').appendChild(b);
    })(S.jour(i));
    $('cDate').min = S.jour(0); $('cDate').max = S.jour(90);
    $('cDate').onchange = function () { choisirDate(this.value && S.ecart(this.value) >= 0 && S.ecart(this.value) < 120 ? this.value : null, true); };
    $('cChap').onchange = function () { choix.cle = this.value || null; etat(); };
    $('cAnnule').onclick = function () { $('nouveau').hidden = true; };
    $('nouveau').onsubmit = function (e) {
      e.preventDefault(); if (!choix.cle || !choix.date) return;
      var l = S.controles().filter(function (c) { return c.cle !== choix.cle; });
      l.push({ id: 'c' + Date.now().toString(36), cle: choix.cle, date: choix.date, plan: plan(choix.cle, choix.date) });
      S.garder(l); $('nouveau').hidden = true; choix.cle = null; $('cChap').value = ''; etat(); tout(); $('controle').scrollIntoView();
    };
    var c = null; try { c = sessionStorage.getItem('mathenlarge_classe') || localStorage.getItem('mel-fiches-niveau'); } catch (x) {}
    if (c && classes().indexOf(c) >= 0) choisirClasse(c); etat();
  }

  // Le plan : cinq étapes au plus, réparties jusqu'à la veille. Peu de choses chaque jour.
  function plan(cle, date) {
    var d = window.dataChapitres[cle], l = (d.lecon || []).filter(function (x) { return !/activité/i.test(x.n); })[0], q = (d.exerciseurs || [])[0];
    var ex = (d.exercices || []).filter(function (x) { return !/plongée|jeu|starter|escape|enquête|défi|puzzle|duel|corrig/i.test(x.n + ' ' + x.url); });
    var dur = ex.filter(function (x) { return /contrôle|évaluation|bilan|synthèse|problème|brevet/i.test(x.n); })[0] || ex[1];
    var N = S.ecart(date), e = {};
    if (l) { e.lecon = { quoi: 'Relire la leçon, puis toucher « Interroge-moi »', nom: '10 minutes', url: l.url }; e.fiche = { quoi: 'Faire ma fiche sur papier', nom: '15 minutes', url: 'editeur-fiches.html#/' + l.url }; }
    if (q) e.quiz = { quoi: 'M\'entraîner : ' + q.n.replace(/^exerciseur\s*[–—:-]?\s*/i, '').replace(/\s*[–—-]\s*exerciseur\s*$/i, ''), nom: 'Une série de questions', url: q.url };
    if (ex[0]) e.ex = { quoi: 'Exercices : ' + ex[0].n, nom: 'Deux ou trois exercices, sur une feuille', url: ex[0].url };
    if (dur && dur !== ex[0]) e.dur = { quoi: 'Exercices : ' + dur.n, nom: 'Sans regarder ta fiche', url: dur.url };
    e.veille = l ? { quoi: 'Dire ma fiche sans la regarder, préparer mes affaires', nom: 'Pas de nouveauté la veille : on dort bien', url: 'editeur-fiches.html#/' + l.url } : { quoi: 'Refaire une question ratée, préparer mes affaires', nom: 'Pas de nouveauté la veille : on dort bien', url: 'retravailler.html' };
    var jours = N <= 0 ? [['fiche', 'quiz']] : N === 1 ? [['fiche', 'quiz', 'veille']] : N === 2 ? [['lecon', 'fiche'], ['quiz', 'veille']] : N === 3 ? [['lecon', 'fiche'], ['quiz', 'ex'], ['veille']]
      : N === 4 ? [['lecon', 'fiche'], ['quiz'], ['ex'], ['veille']] : N === 5 ? [['lecon'], ['fiche'], ['quiz'], ['ex'], ['veille']] : [['lecon'], ['fiche'], ['quiz'], ['ex'], ['dur'], ['veille']];
    jours = jours.map(function (j) { return j.filter(function (k) { return e[k]; }); }).filter(function (j) { return j.length; });
    var out = [], m = jours.length, fin = Math.max(0, N - 1), debut = Math.max(0, fin - 13);      // au plus deux semaines avant
    jours.forEach(function (j, i) { var dj = m < 2 ? fin : Math.round(debut + i * (fin - debut) / (m - 1)); j.forEach(function (k) { out.push({ jour: S.jour(dj), quoi: e[k].quoi, nom: e[k].nom, url: e[k].url, fait: false }); }); });
    return out;
  }

  function plans() {
    var z = $('plans'), l = S.controles(); z.textContent = '';
    l.forEach(function (c) {
      var a = el('article', 'plan'), h = el('header'), t = el('div'), n = S.ecart(c.date), f = c.plan.filter(function (p) { return p.fait; }).length;
      t.appendChild(el('h3', '', nomChap(c.cle))); t.appendChild(el('p', '', (n === 0 ? 'C\'est aujourd\'hui. Respire, tu es prêt.' : n === 1 ? 'C\'est demain.' : 'Dans ' + n + ' jours.') + ' ' + (f ? f + ' étape' + (f > 1 ? 's' : '') + ' sur ' + c.plan.length + ' : ' + (f === c.plan.length ? 'tout est fait !' : 'continue.') : pluriel(c.plan.length, 'étape') + ' courte' + (c.plan.length > 1 ? 's' : '') + '.')));
      var x = el('button', 'lien', 'Retirer'); x.type = 'button'; x.setAttribute('aria-label', 'Retirer le contrôle ' + nomChap(c.cle));
      x.onclick = function () { if (x.dataset.sur) { S.garder(S.controles().filter(function (y) { return y.id !== c.id; })); tout(); } else { x.dataset.sur = 1; x.textContent = 'Retirer ce plan ?'; } };
      h.appendChild(t); h.appendChild(x); a.appendChild(h);
      var ol = el('ol', 'jalons'), jours = {};
      c.plan.forEach(function (p, k) {
        var li = jours[p.jour];
        if (!li) { li = jours[p.jour] = el('li', p.jour === S.jour(0) ? 'la' : ''); var ti = el('time', '', S.enClair(p.jour, true)); ti.dateTime = p.jour; li.appendChild(ti); li.appendChild(el('div')); ol.appendChild(li); }
        var d = el('div', 'tache' + (p.fait ? ' faite' : '')); d.appendChild(coche(p.fait, p.quoi, function () { cocherEtape(c.id, k); })); d.appendChild(lienTache(p.url, p.quoi, p.nom)); li.lastChild.appendChild(d);
      });
      var last = el('li'), tt = el('time', '', S.enClair(c.date, true)); last.appendChild(tt); last.appendChild(el('div', 'but', 'Le contrôle')); ol.appendChild(last);
      a.appendChild(ol); if (c.plan.some(function (p) { return !p.fait && S.ecart(p.jour) >= 0; })) a.appendChild(rappels(c)); z.appendChild(a);
    });
    if (l.length) { var b = el('button', 'lien', 'Ajouter un autre contrôle'); b.type = 'button'; b.onclick = function () { ouvrirControle(true); $('nouveau').scrollIntoView({ block: 'center' }); }; z.appendChild(b); $('nouveau').hidden = true; }
    else montrerForm();
  }

  function tout() { jour(); objets(); plans(); }
  preparerForm(); tout();
  addEventListener('hashchange', function () { if (location.hash === '#controle') ouvrirControle(); });
  if (location.hash === '#controle') setTimeout(ouvrirControle, 300);
  addEventListener('pageshow', function (e) { if (e.persisted) tout(); });
})();
