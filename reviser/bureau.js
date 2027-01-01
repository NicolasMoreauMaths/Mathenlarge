/* ═══════════════════════════════════════════════════════════════
   reviser/bureau.js — Mathenlarge, accueil de « Réviser » (reviser.html)
   Le bureau : chaque objet de l'image est une entrée. La feuille du jour
   rassemble ce qui est à faire aujourd'hui (plans de contrôle, questions
   ratées, fiches à redire, notions fragiles).
   ═══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var S = window.MelSuivi, $ = function (i) { return document.getElementById(i); };

  /* Deux situations d'élève, deux outils dans chacune. Le nom est le même ici et sur l'intercalaire (onglets-reviser.js). */
  var SITUATIONS = [
    ['J\'ai bientôt un contrôle', [
      { cle: 'controle', img: 'reveil', href: '#controle', nom: 'Mon plan', sous: 'Quoi faire, jour par jour' },
      { cle: 'fiche', img: 'carnet', href: 'editeur-fiches.html', nom: 'Ma fiche', sous: 'Sur papier, au stylo' }]],
    ['Je veux m\'en souvenir', [
      { cle: 'cartes', img: 'cartes', href: 'cartes-memoire.html', nom: 'Mes cartes', sous: 'Cinq minutes par jour' },       // cartes mémoire : retirer cette ligne suffit
      { cle: 'refaire', img: 'notes', href: 'retravailler.html', nom: 'À refaire', sous: 'Exercices ratés, QR code' }]]
  ];
  /* « Suis-je prêt ? » sert à la fin de l'année et l'été, avant de changer de classe : du 1er juin au 15 septembre
     il passe en tête ; le reste du temps il reste visible, à part, sous les deux situations. */
  var PRET = ['Je prépare l\'année prochaine', [
    { cle: 'pret', img: 'loupe', href: 'suis-je-pret.html', nom: 'Suis-je prêt ?', sous: 'Un test sur tout le programme, pour la fin de l\'année et l\'été' }]];
  function situations() { var d = new Date(), j = (d.getMonth() + 1) * 100 + d.getDate(); return j >= 601 && j <= 915 ? [PRET].concat(SITUATIONS) : SITUATIONS.concat([PRET]); }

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
    function ligne(debut, lien) { if (n >= 3) return; n++; var li = el('li'), d = el('div', 'tache'); d.appendChild(debut); d.appendChild(lien); li.appendChild(d); ul.appendChild(li); }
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
    dixMinutes(z);
  }

  /* ═════ Dix minutes, sur le chapitre de son choix ═════
     Rien n'est imposé : l'élève choisit dans la liste de sa classe, rangée par thème, sans quitter la page.
     Dessous, deux raccourcis au plus : un chapitre à reprendre (mel-seances) et les derniers ouverts sur le site
     (mel-ouverts, navigation-fiches.js ; mathenlarge_last_chap, l'accueil).
     mel-reveil : { niv, faits: { "4eme:Chapitre": "jour" } } */
  // La séance de dix minutes : des questions, puis des exemples à faire (dix-minutes.html). Il faut une leçon de cours.
  function seance(cle) { var d = window.dataChapitres[cle]; return d && (d.lecon || []).some(function (l) { return window.MelFiche.fichable(l.url); }) ? 'dix-minutes.html#' + encodeURIComponent(cle) : ''; }
  // Ouverts ces deux dernières semaines, le plus récent d'abord. F : ce qui a déjà été revu, et quel jour.
  var RECENT = 14;
  function ouverts(niv, F) {
    var o = S.lire('mel-ouverts', {}), d = S.lire('mathenlarge_last_chap', null), l = [];
    function bon(k, t) {
      var x = window.dataChapitres[k]; if (!x || /starter/i.test(k) || (niv && k.indexOf(niv + ':') !== 0) || !((x.lecon || []).length || (x.exerciseurs || []).length || (x.exercices || []).length)) return;
      var j = -Math.round((Date.now() - t) / 864e5), dj = S.jour(j); if (j < -RECENT || (F[k] || '') >= dj || l.some(function (y) { return y.cle === k; })) return; l.push({ cle: k, t: t, jour: dj });
    }
    Object.keys(o).forEach(function (k) { if (o[k] > 0) bon(k, o[k]); });
    l.sort(function (a, b) { return b.t - a.t; });
    if (d && d.level && d.chap) bon(d.level + ':' + d.chap, d.le || Date.now() - 864e5);      // simplement déplié sur l'accueil : après ceux qu'il a vraiment travaillés
    return l;
  }
  // La classe choisie une fois vaut pour tout Réviser : plan, fiches et cartes.
  function classeConnue() { try { var c = localStorage.getItem('mel-fiches-niveau') || sessionStorage.getItem('mathenlarge_classe'); return window.niveaux[c] && window.MelFiche.chapitres(c).length ? c : null; } catch (e) { return null; } }
  function court(n) { return window.niveaux[n].label.split(/\s+[—–]\s+/)[0].replace('ème', 'e').replace('1ère', '1re').replace('Tronc commun', 'tronc commun').replace('Spécialité', 'spécialité'); }
  var demander = false;      // « changer » de classe
  function dixMinutes(z) {
    var R = S.lire('mel-reveil', {}), F = R.faits || {}, auj = S.jour(0), der = ouverts(null, F)[0], niv = demander ? null : classeConnue() || R.niv || (der && der.cle.split(':')[0]) || null;
    var d = el('div', 'dix'); z.appendChild(d); d.appendChild(el('h3', '', 'Dix minutes sur un chapitre'));
    if (!niv) {
      d.appendChild(el('p', '', 'Tu es en quelle classe ?'));
      var c = el('div', 'classes'); Object.keys(window.niveaux).filter(function (n) { return window.MelFiche.chapitres(n).length; }).forEach(function (n) {
        var b = el('button', '', court(n)); b.type = 'button'; b.onclick = function () { demander = false; R.niv = n; R.faits = F; try { localStorage.setItem('mel-reveil', JSON.stringify(R)); localStorage.setItem('mel-fiches-niveau', n); sessionStorage.setItem('mathenlarge_classe', n); } catch (e) {} choisirClasse(n); jour(); $('dixChap').focus(); }; c.appendChild(b);
      }); d.appendChild(c); return;
    }
    var fait = Object.keys(F).filter(function (k) { return F[k] === auj && k.indexOf(niv + ':') === 0; })[0]; if (fait) d.appendChild(el('p', 'fait', 'Fait aujourd\'hui : ' + nomChap(fait) + '.'));
    var f = el('form'), l = el('label', '', 'Lequel veux-tu réviser ?'), s = el('select'), b = el('button', 'btn', 'Commencer'); l.htmlFor = s.id = 'dixChap'; b.type = 'submit'; b.disabled = true;
    s.appendChild(new Option('Choisis un chapitre', ''));
    window.MelFiche.themes(niv).forEach(function (t) { var g = el('optgroup'); g.label = t.nom; t.chaps.forEach(function (x) { g.appendChild(new Option(x.nom, niv + ':' + x.nom)); }); s.appendChild(g); });
    s.onchange = function () { b.disabled = !s.value; }; f.onsubmit = function (e) { e.preventDefault(); if (s.value) ouvrir(seance(s.value)); };
    f.appendChild(l); f.appendChild(s); f.appendChild(b); d.appendChild(f);
    var M = S.lire('mel-seances', {}), rac = Object.keys(M).filter(function (k) { return k.indexOf(niv + ':') === 0 && seance(k) && M[k].du && S.ecart(M[k].du) <= 0 && F[k] !== auj; }).sort(function (x, y) { return M[x].du < M[y].du ? -1 : 1; }).slice(0, 1).map(function (k) { return [k, 'À reprendre']; });
    ouverts(niv, F).forEach(function (x) { if (rac.length < 2 && seance(x.cle) && !rac.some(function (y) { return y[0] === x.cle; })) rac.push([x.cle, 'Ouvert ' + quandOuvert(x)]); });
    if (rac.length) { var ul = el('ul'); rac.forEach(function (x) { var li = el('li'), t = el('div', 'tache'); t.appendChild(lienTache(seance(x[0]), nomChap(x[0]), x[1])); li.appendChild(t); ul.appendChild(li); }); d.appendChild(el('p', 'ou', 'Ou directement :')); d.appendChild(ul); }
    var p = el('button', 'petit', 'Classe de ' + court(niv) + ', changer'); p.type = 'button'; p.onclick = function () { demander = true; jour(); }; d.appendChild(p);
  }
  function quandOuvert(r) { var n = S.ecart(r.jour); return n === 0 ? 'aujourd\'hui' : n === -1 ? 'hier' : n > -7 ? S.date(r.jour).toLocaleDateString('fr-FR', { weekday: 'long' }) : 'dernièrement'; }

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
    situations().forEach(function (c) {
      var d = el('div', c === PRET ? 'cas seul' : 'cas'); d.appendChild(el('h2', '', c[0]));
      c[1].forEach(function (o) {
        var a = el('a', 'objet'), i = el('img'), b = el('b', '', o.nom); a.href = o.href;
        i.src = 'reviser/objet-' + o.img + '.webp'; i.alt = ''; i.decoding = 'async'; a.appendChild(i);
        b.appendChild(el('small', '', o.sous)); a.appendChild(b);
        if (o.cle === 'refaire' && q) { var n = el('i', '', q); n.title = pluriel(q, 'question') + ' à refaire'; a.appendChild(n); }
        if (o.cle === 'controle') a.onclick = function (e) { e.preventDefault(); history.replaceState(null, '', '#controle'); ouvrirControle(); };
        d.appendChild(a);
      });
      z.appendChild(d);
    });
  }

  /* ═════ Les outils s'ouvrent ici, sur le bureau ═════
     Chaque outil garde sa page (elle marche aussi seule), mais depuis le bureau il se pose par-dessus, sans quitter
     Réviser : le bouton retour, du site ou du téléphone, ramène au bureau tel qu'on l'a laissé.
     Un lien vers une leçon ou une feuille d'exercices, lui, quitte Réviser comme avant. */
  var OUTILS = { 'dix-minutes.html': ['dix', 'Dix minutes'], 'editeur-fiches.html': ['fiche', 'Ma fiche'], 'cartes-memoire.html': ['cartes', 'Mes cartes'], 'retravailler.html': ['refaire', 'À refaire'], 'r.html': ['refaire', 'Mon étiquette'], 'suis-je-pret.html': ['pret', 'Suis-je prêt ?'] };
  var cadre = null, titre0 = document.title;
  function fichier(u) { return u.pathname.split('/').pop(); }
  function outilDe(a) { var u = new URL(a.href, location.href); return u.origin === location.origin && OUTILS[fichier(u)] ? u.href : null; }
  function nommer(u) {
    var o = OUTILS[fichier(u)]; $('outilNom').textContent = o[1]; document.title = o[1] + ' | Mathenlarge';
  }
  function ouvrir(href, retour) {
    var u = new URL(href, location.href), f = el('iframe'); if (cadre) cadre.remove(); cadre = f;
    if (!retour) history[$('outil').hidden ? 'pushState' : 'replaceState']({ outil: u.href }, '', '#' + OUTILS[fichier(u)][0]);
    f.title = OUTILS[fichier(u)][1]; f.allow = 'camera'; f.src = u.href; nommer(u); $('outil').hidden = false; document.documentElement.classList.add('outil-ouvert'); document.querySelector('main').inert = true;
    $('outil').appendChild(f); guetter(f); $('outilRetour').focus({ preventScroll: true });
  }
  // dès que la page de l'outil est lisible : on retire son en-tête, qui ferait double emploi, et on suit ses liens
  function guetter(f) {
    f.classList.remove('pret');
    (function voir() {
      if (f !== cadre) return; var d = f.contentDocument, w = f.contentWindow;
      if (!d || !d.body || d.readyState === 'loading' || w.location.href === 'about:blank' || d.melPose) { setTimeout(voir, 30); return; }
      var u = new URL(w.location.href); if (!OUTILS[fichier(u)]) { location.href = u.href; return; }
      d.melPose = true; var st = d.createElement('style'); st.textContent = 'nav[data-onglets],a.menu-lien[href="index.html"],a.menu-lien[href="reviser.html"]{display:none!important}.haut:not(:has(>:not(nav[data-onglets],a.menu-lien))){display:none!important}'; d.head.appendChild(st);
      nommer(u); f.classList.add('pret'); w.addEventListener('pagehide', function () { if (f === cadre) guetter(f); });
      d.addEventListener('click', function (e) {
        var a = e.target.closest && e.target.closest('a[href]'); if (!a || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || a.target === '_blank' || a.hasAttribute('download')) return;
        var v = new URL(a.href); if (v.origin !== location.origin || !/^(https?|file):$/.test(v.protocol)) { if (/^https?:$/.test(v.protocol)) { e.preventDefault(); location.href = v.href; } return; }
        if (fichier(v) === 'reviser.html') { e.preventDefault(); fermer(); if (v.hash === '#controle') ouvrirControle(); }
        else if (!OUTILS[fichier(v)]) { e.preventDefault(); location.href = v.href; }
      });
    })();
  }
  function fermer(retour) {
    if ($('outil').hidden) return; var qui = history.state && history.state.outil; if (cadre) cadre.remove(); cadre = null; $('outil').hidden = true; document.documentElement.classList.remove('outil-ouvert'); document.querySelector('main').inert = false; document.title = titre0;
    if (!retour) history.replaceState(null, '', location.pathname + location.search);
    tout(); var a = qui && Array.prototype.filter.call($('objets').querySelectorAll('a'), function (x) { return x.href === qui; })[0]; if (a) a.focus({ preventScroll: true });
  }
  function installerOutils() {
    $('outilRetour').onclick = function () { fermer(); };
    document.addEventListener('click', function (e) {
      var a = e.target.closest('a[href]'); if (!a || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey) return;
      var h = outilDe(a); if (h) { e.preventDefault(); ouvrir(h); }
    });
    addEventListener('popstate', function (e) { var o = e.state && e.state.outil; if (o) ouvrir(o, true); else fermer(true); });
    var cle = location.hash.slice(1), o = history.state && history.state.outil; if (!o) for (var p in OUTILS) if (OUTILS[p][0] === cle) { o = p; break; }
    if (o) { var h = new URL(o, location.href).href; history.replaceState({ outil: h }, ''); ouvrir(h, true); }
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
    var z = $('controle'); z.hidden = false; if (form || !S.controles().length) montrerForm();
    z.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); z.focus({ preventScroll: true });
  }
  function montrerForm() { $('nouveau').hidden = false; $('cAnnule').hidden = !S.controles().length; }
  function presser(z, v) { z.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.v === v); }); }
  function etat() { $('fChap').hidden = !choix.niv; $('fDate').hidden = !choix.cle; $('cOk').disabled = !(choix.cle && choix.date); }
  function choisirClasse(n) {
    choix.niv = n; choix.cle = null; presser($('cClasse'), n);
    var s = $('cChap'); s.textContent = ''; s.appendChild(new Option('Choisis le chapitre', ''));
    chapitres(n).forEach(function (c) { s.appendChild(new Option(c, n + ':' + c)); });
    try { sessionStorage.setItem('mathenlarge_classe', n); localStorage.setItem('mel-fiches-niveau', n); } catch (e) {}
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
    if (l) { e.lecon = { quoi: 'Dix minutes de questions', nom: 'Sans la leçon, pour voir ce que tu sais déjà', url: seance(cle) || l.url }; e.fiche = { quoi: 'Faire ma fiche sur papier', nom: '15 minutes', url: 'editeur-fiches.html#/' + l.url }; }
    if (q) e.quiz = { quoi: 'M\'entraîner : ' + q.n.replace(/^exerciseur\s*[–—:-]?\s*/i, '').replace(/\s*[–—-]\s*exerciseur\s*$/i, ''), nom: 'Une série de questions', url: q.url };
    if (ex[0]) e.ex = { quoi: 'Exercices : ' + ex[0].n, nom: 'Deux ou trois exercices, sur une feuille', url: ex[0].url };
    if (dur && dur !== ex[0]) e.dur = { quoi: 'Exercices : ' + dur.n, nom: 'Sans regarder ta fiche', url: dur.url };
    e.veille = seance(cle) ? { quoi: 'Refaire ce qui a coincé, préparer mes affaires', nom: 'Dix minutes sans ta fiche, puis on dort bien', url: seance(cle) } : { quoi: 'Refaire une question ratée, préparer mes affaires', nom: 'Pas de nouveauté la veille : on dort bien', url: 'retravailler.html' };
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

  function tout() { jour(); objets(); plans(); if (S.controles().length) $('controle').hidden = false; }      // pas de contrôle prévu : rien sous le bureau
  // plans faits avant la séance de dix minutes : leur première étape demandait de relire la leçon
  (function () { var l = S.controles(), n = 0; l.forEach(function (c) { c.plan.forEach(function (p) { if (/^Relire la leçon/.test(p.quoi) && seance(c.cle)) { n++; p.quoi = 'Dix minutes de questions'; p.nom = 'Sans la leçon, pour voir ce que tu sais déjà'; p.url = seance(c.cle); } }); }); if (n) S.garder(l); })();
  preparerForm(); tout(); installerOutils();
  addEventListener('hashchange', function () { if (location.hash === '#controle') ouvrirControle(); });
  if (location.hash === '#controle') setTimeout(ouvrirControle, 300);
  addEventListener('pageshow', function (e) { if (e.persisted) tout(); });
})();
