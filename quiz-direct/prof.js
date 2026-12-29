/* Quiz en direct : la préparation. Choisir des questions (Starter, chapitre, série gardée, questions à soi), régler, lancer. */
(function () {
  'use strict';
  var C = window.QuizCommun, J = window.QuizJuger, L = window.QuizLiaison, S = window.QuizSeries, B = window.QuizTableau, N = window.MelNotions, $ = C.$, $$ = C.$$, ico = C.ico, esc = C.esc, V = $('#vue');
  var CLE_R = 'mel-quiz-reglages', REG = { temps: 'auto', vitesse: 20, enonce: true, classement: 'fin', auto: true, son: true, niv: '4e' }, serie = null;
  try { Object.assign(REG, JSON.parse(localStorage.getItem(CLE_R)) || {}); } catch (e) {}
  function garderR() { try { localStorage.setItem(CLE_R, JSON.stringify(REG)); } catch (e) {} }
  var nb = function (n, m) { return n + ' ' + m + (n > 1 ? 's' : ''); };
  function dire(t) { $('#dit').textContent = t; $('#dit').classList.add('la'); clearTimeout(dire.t); dire.t = setTimeout(function () { $('#dit').classList.remove('la'); }, 3200); }
  function page(nom, titre, html) { V.hidden = false; V.className = 'p-' + nom; V.innerHTML = '<header class="p-h">' + (nom === 'accueil' ? '<a class="mon-espace pan sombre" href="espace-prof.html">' + ico('arrow-left') + 'Mon espace</a>' : '<button type="button" class="pan sombre" data-v="' + (nom === 'serie' || !serie ? 'accueil' : 'serie') + '">' + ico('arrow-left') + 'Retour</button>') + '<h1>' + titre + '</h1></header>' + html; window.scrollTo(0, 0); }

  /* ── Accueil ── */
  function accueil() {
    serie = null; var p = B.gardee(), n = S.lire().length;
    page('accueil', 'Le quiz en direct', (p ? '<div class="papier reprise"><p>Une partie est en cours : <b>' + esc(p.titre) + '</b></p><button type="button" class="pan vert" data-v="reprendre">' + ico('play') + 'Reprendre</button></div>' : '') +
      '<div class="portes"><button type="button" class="pan pa" data-v="starter">' + ico('list-numbers') + '<b>Un Starter</b><span>Ses questions, dans l’ordre</span></button><button type="button" class="pan pb" data-v="chapitre">' + ico('book-open') + '<b>Un chapitre</b><span>Une série prête</span></button><button type="button" class="pan pd" data-v="nouvelle">' + ico('pencil-simple') + '<b>Créer</b><span>Des notions, mes questions</span></button><button type="button" class="pan pc" data-v="rangees"' + (n ? '' : ' disabled') + '>' + ico('folder-open') + '<b>Mes séries</b><span>' + (n ? nb(n, 'série') + ' gardée' + (n > 1 ? 's' : '') : 'Aucune pour l’instant') + '</span></button></div>');
  }
  var niveaux = function () { return '<div class="niv" role="group" aria-label="Niveau">' + S.NIVEAUX.map(function (x) { return '<button type="button" data-niv="' + x[0] + '" aria-pressed="' + (x[0] === REG.niv) + '">' + x[1] + '</button>'; }).join('') + '</div>'; };
  function starter() { var h = ''; for (var i = 1; i <= 32; i++) h += '<button type="button" class="pan clair" data-st="' + i + '">' + i + '</button>'; page('starter', 'Quel Starter ?', niveaux() + '<div class="cubes">' + h + '</div>'); }
  function chapitre() { page('chapitre', 'Quel chapitre ?', niveaux() + '<div class="chaps">' + S.chapitres(REG.niv).map(function (c, i) { return '<button type="button" class="pan bois" data-ch="' + i + '">' + esc(c.nom) + '</button>'; }).join('') + '</div>'); }
  function rangees() {
    var l = S.lire(); if (!l.length) return accueil(); page('rangees', 'Mes séries', '<ul class="papier rg">' + l.map(function (s, i) { return '<li><button type="button" class="nom" data-ra="' + i + '"><b>' + esc(s.titre) + '</b><span>' + nb(s.q.length, 'question') + '</span></button><button type="button" class="outil" data-rx="' + i + '" aria-label="Supprimer ' + esc(s.titre) + '">' + ico('trash') + '</button></li>'; }).join('') + '</ul>');
  }

  /* ── La série choisie ── */
  function vueSerie() {
    page('serie', '' + esc(serie.titre) + '', '<div class="deux-c"><section><ol class="ql">' + serie.q.map(function (q, i) {
      return '<li class="papier"><b class="no">' + (i + 1) + '</b><div class="q-m">' + C.enonce(q) + '<p class="rb">' + ico('check-fat') + '<span>' + J.bonne(q) + '</span></p></div><div class="outils">' + (i ? '<button type="button" class="outil" data-mo="' + i + '" aria-label="Monter la question ' + (i + 1) + '">' + ico('caret-up') + '</button>' : '') + (q.no ? '<button type="button" class="outil" data-tir="' + i + '" aria-label="Tirer une autre question" title="Autres nombres">' + ico('shuffle') + '</button>' : '') + (q.moi ? '<button type="button" class="outil" data-ed="' + i + '" aria-label="Modifier la question ' + (i + 1) + '">' + ico('pencil-simple') + '</button>' : '') + '<button type="button" class="outil" data-ot="' + i + '" aria-label="Enlever la question ' + (i + 1) + '">' + ico('trash') + '</button></div></li>';
    }).join('') + '</ol>' + (serie.q.length ? '' : '<p class="vide">Ajoute une première question.</p>') + '<div class="aj"><button type="button" class="pan bois" data-v="notions">' + ico('plus') + 'Une notion</button><button type="button" class="pan bois" data-v="ecrire">' + ico('pencil-simple') + 'Ma question</button></div></section>' +
      '<aside class="papier lanc"><h2>' + nb(serie.q.length, 'question') + '</h2>' + reglage('Temps par question', 'temps', [['auto', 'Large'], ['30', '30 s'], ['60', '1 min'], ['120', '2 min'], ['0', 'Sans']]) + reglage('Points pour la vitesse', 'vitesse', [[0, 'Aucun'], [20, 'Un peu'], [50, 'Plus']]) + reglage('Classement', 'classement', [['fin', 'À la fin'], ['chaque', 'À chaque question']]) + reglage('Question sur les téléphones', 'enonce', [[true, 'Oui'], [false, 'Non']]) + reglage('Musique', 'son', [[true, 'Oui'], [false, 'Non']]) +
      '<button type="button" class="pan vert gros" data-l="tel"' + (serie.q.length ? '' : ' disabled') + '>' + ico('device-mobile') + 'Lancer avec les téléphones</button><div class="rang-b"><button type="button" class="pan sombre" data-l="sans"' + (serie.q.length ? '' : ' disabled') + '>' + ico('chalkboard-teacher') + 'Sans téléphone</button><button type="button" class="pan sombre" data-l="demo"' + (serie.q.length ? '' : ' disabled') + '>' + ico('monitor-play') + 'Essayer seul</button></div>' + (serie.q.length ? '<button type="button" class="lien" data-v="garder">' + ico('floppy-disk') + 'Garder cette série</button>' : '') + '</aside></div>'); C.maths(V);
  }
  function reglage(t, k, l) { return '<fieldset><legend>' + t + '</legend><div class="seg">' + l.map(function (x) { return '<button type="button" data-r="' + k + '" data-x="' + x[0] + '" aria-pressed="' + (String(REG[k]) === String(x[0])) + '">' + x[1] + '</button>'; }).join('') + '</div></fieldset>'; }
  async function lancer(mode) {
    if (mode === 'tel') { var ok = false; dire('Ouverture de la salle…'); try { ok = await L.connecte(); } catch (e) { return sansNet(); } if (!ok) return connexion(); }
    try { V.hidden = true; await B.ouvrir(serie, mode, Object.assign({}, REG), function () { V.hidden = false; vueSerie(); }); $('#dit').classList.remove('la'); }
    catch (e) { V.hidden = false; if (e && e.code === 'permission-denied') C.boite('<h2>La salle n’a pas pu s’ouvrir</h2><p>Les règles du quiz ne sont pas encore publiées dans Firebase, ou ce compte n’est pas celui du professeur. Le bloc à coller est dans le fichier quiz-direct-firestore.rules.</p><div class="rang-b"><button type="button" class="pan sombre" data-ferme>Fermer</button></div>'); else sansNet(); }
  }
  function sansNet() { C.boite('<h2>Pas de connexion</h2><p>Sans Internet, le quiz se joue au tableau, à main levée.</p><div class="rang-b"><button type="button" class="pan sombre" data-ferme>Fermer</button><button type="button" class="pan vert" data-ferme id="sans">Jouer sans téléphone</button></div>'); $('#sans').onclick = function () { setTimeout(function () { lancer('sans'); }); }; }
  function connexion() {
    var D = C.boite('<form id="cx"><h2>Ton espace professeur</h2><p>Connecte-toi comme dans « Mon espace ».</p><label>Adresse mail<input type="email" id="cm" autocomplete="username" required></label><label>Mot de passe<input type="password" id="cp" autocomplete="current-password" required></label><p class="faute" id="cf" role="alert"></p><div class="rang-b"><button type="button" class="pan sombre" data-ferme>Annuler</button><button class="pan vert">Me connecter</button></div></form>');
    $('#cx').onsubmit = async function (e) { e.preventDefault(); $('#cf').textContent = ''; try { await L.connexion($('#cm').value.trim(), $('#cp').value); D.close(); lancer('tel'); } catch (x) { $('#cf').textContent = /network|hors-ligne/.test(String(x.code || x.message)) ? 'Pas de connexion à Internet.' : 'Adresse ou mot de passe incorrect.'; } };
  }

  /* ── Ajouter : une notion ── */
  function notions() {
    var p = S.chapitres(REG.niv), vus = {}; page('notions', 'Ajouter des notions', niveaux() + '<div class="nots">' + p.map(function (c) { var l = c.ids.filter(function (i) { return !vus[i] && (vus[i] = 1); }); return l.length ? '<section><h2>' + esc(c.nom) + '</h2>' + l.map(function (id) { var k = serie.q.filter(function (q) { return q.no === id; }).length; return '<button type="button" data-no="' + id + '">' + esc(N.liste[id].nom) + (k ? '<b>' + k + '</b>' : '') + '</button>'; }).join('') + '</section>' : ''; }).join('') + '</div>');
  }
  /* ── Ajouter : une question à soi. Le professeur écrit, l'élève n'a que des boutons et des cases. ── */
  function ecrire(i) {
    var q = i >= 0 ? serie.q[i] : null, type = q ? (q.r.k === 'qcm' && q.r.fixe && q.r.c[0].t === 'Vrai' ? 'vf' : q.r.k) : 'qcm', img = q && q.img || '', brut = q && q.brut || {};
    page('ecrire', q ? 'Modifier la question' : 'Ma question', '<div class="deux-c"><form class="papier form" id="fq"><label for="fe">La question</label><div class="pal">' + [['\\dfrac{3}{4}', '\\dfrac{a}{b}'], ['x^2', 'x^2'], ['\\sqrt{2}', '\\sqrt{x}'], ['\\times', '\\times'], ['\\div', '\\div']].map(function (x) { return '<button type="button" data-pal="' + esc(x[0]) + '">$' + x[1] + '$</button>'; }).join('') + '<label class="img-b">' + ico('image') + 'Figure<input type="file" accept="image/*" id="fi"></label></div><textarea id="fe" rows="3" maxlength="600" required>' + esc(brut.e || '') + '</textarea>' +
      '<div class="seg types" role="group" aria-label="Type de réponse">' + [['qcm', 'Choix'], ['vf', 'Vrai ou faux'], ['nb', 'Un nombre'], ['fr', 'Une fraction']].map(function (x) { return '<button type="button" data-ty="' + x[0] + '" aria-pressed="' + (x[0] === type) + '">' + x[1] + '</button>'; }).join('') + '</div><div id="fr"></div><label for="fa">La correction <small>facultative</small></label><textarea id="fa" rows="2" maxlength="600">' + esc(brut.a || '') + '</textarea><p class="faute" id="ff" role="alert"></p><button class="pan vert gros">' + ico('check-fat') + (q ? 'Enregistrer' : 'Ajouter') + '</button></form><aside class="papier apercu"><h2>Aperçu</h2><div id="ap"></div></aside></div>'); C.maths($('.pal'));
    var dernier = $('#fe');
    var champ = function (id, v, l, x) { return '<label class="li">' + l + '<input id="' + id + '" maxlength="120" value="' + esc(v || '') + '" ' + (x || '') + '></label>'; };
    function formeR() {
      var c = brut.c || []; $('#fr').innerHTML = type === 'qcm' ? champ('c0', c[0], '<b class="ok">' + ico('check-fat') + '</b>', 'placeholder="La bonne réponse"') + [1, 2, 3].map(function (k) { return champ('c' + k, c[k], '<b class="ko">' + ico('x') + '</b>', 'placeholder="Une erreur' + (k > 1 ? ' (facultatif)' : '') + '"'); }).join('') : type === 'vf' ? '<div class="seg"><button type="button" data-vf="1" aria-pressed="' + (brut.vf !== 0) + '">Vrai</button><button type="button" data-vf="0" aria-pressed="' + (brut.vf === 0) + '">Faux</button></div>' : type === 'nb' ? '<div class="cote-c">' + champ('nv', brut.n, 'La réponse', 'inputmode="decimal" placeholder="12,5"') + champ('nu', brut.u, 'Son unité', 'maxlength="12" placeholder="cm"') + '</div>' : '<div class="cote-c">' + champ('f1', brut.f1, 'Numérateur', 'inputmode="numeric"') + champ('f2', brut.f2, 'Dénominateur', 'inputmode="numeric"') + '</div><label class="coch"><input type="checkbox" id="fs"' + (brut.s ? ' checked' : '') + '>Il faut la simplifier au maximum</label>';
    }
    var tx = function (t) { return esc(t).replace(/\n/g, '<br>'); }, v = function (id) { var e = $('#' + id); return e ? e.value.trim() : ''; };
    function lire() {
      brut.e = v('fe'); brut.a = v('fa'); var r, f = ''; if (!brut.e) f = 'Il manque la question.';
      if (type === 'qcm') { brut.c = [0, 1, 2, 3].map(function (k) { return v('c' + k); }); var l = brut.c.filter(Boolean); if (!brut.c[0]) f = f || 'Il manque la bonne réponse.'; else if (l.length < 2) f = f || 'Il manque une mauvaise réponse.'; else if (l.some(function (x, k) { return l.indexOf(x) !== k; })) f = f || 'Deux réponses sont identiques.'; r = { k: 'qcm', c: brut.c.map(function (x, k) { return x && (k ? { t: tx(x) } : { t: tx(x), ok: 1 }); }).filter(Boolean) }; }
      else if (type === 'vf') r = { k: 'qcm', fixe: 1, c: brut.vf === 0 ? [{ t: 'Vrai' }, { t: 'Faux', ok: 1 }] : [{ t: 'Vrai', ok: 1 }, { t: 'Faux' }] };
      else if (type === 'nb') { brut.n = v('nv'); brut.u = v('nu'); var n = brut.n.replace(/\s/g, '').replace('−', '-').replace('.', ','); if (!/^-?\d{1,8}(,\d{1,6})?$/.test(n)) f = f || 'La réponse doit être un nombre.'; r = { k: 'nb', j: n || '0' }; if (brut.u) r.u = esc(brut.u); }
      else { brut.f1 = v('f1').replace('−', '-'); brut.f2 = v('f2'); brut.s = $('#fs').checked; if (!/^-?\d{1,6}$/.test(brut.f1) || !/^\d{1,6}$/.test(brut.f2) || Number(brut.f2) === 0) f = f || 'Écris deux nombres entiers.'; r = { k: 'fr', j: [brut.f1 || '1', brut.f2 || '2'] }; if (brut.s) r.strict = 1; }
      return { f: f, q: { moi: 1, brut: brut, img: img, e: tx(brut.e), f: img ? '<img src="' + img + '" alt="">' : undefined, a: tx(brut.a), r: r } };
    }
    function apercu() { var x = lire(); $('#ap').innerHTML = x.q.e || img ? C.enonce(x.q) + '<p class="rb">' + (x.f ? '' : ico('check-fat') + '<span>' + J.bonne(x.q) + '</span>') + '</p>' : '<p class="muet">Ta question s’affichera ici.</p>'; C.maths($('#ap')); }
    formeR(); apercu(); var F = $('#fq');
    F.oninput = apercu; F.addEventListener('focusin', function (e) { if (e.target.matches('textarea,#c0,#c1,#c2,#c3')) dernier = e.target; });
    F.onclick = function (e) { var b = e.target.closest('button'); if (!b) return; if (b.dataset.ty) { lire(); type = b.dataset.ty; $$('[data-ty]', F).forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); formeR(); apercu(); } else if (b.dataset.vf) { brut.vf = Number(b.dataset.vf); formeR(); apercu(); } else if (b.dataset.pal) { var d = dernier.isConnected ? dernier : $('#fe'), a = d.selectionStart, t = d.value, dans = (t.slice(0, a).split('$').length - 1) % 2; d.value = t.slice(0, a) + (dans ? b.dataset.pal + ' ' : '$' + b.dataset.pal + '$') + t.slice(d.selectionEnd); d.focus(); apercu(); } };
    $('#fi').onchange = function () { var f = this.files[0]; if (!f) return; var u = URL.createObjectURL(f), m = new Image(); m.onload = function () { var k = Math.min(1, 900 / Math.max(m.width, m.height)), c = document.createElement('canvas'), z = .85; c.width = m.width * k; c.height = m.height * k; var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(m, 0, 0, c.width, c.height); do { img = c.toDataURL('image/webp', z); z -= .15; } while (img.length > 110000 && z > .2); URL.revokeObjectURL(u); if (img.length > 150000) { img = ''; dire('Cette image est trop lourde.'); } apercu(); }; m.onerror = function () { dire('Cette image ne s’ouvre pas.'); }; m.src = u; };
    F.onsubmit = function (e) { e.preventDefault(); var x = lire(); if (x.f) { $('#ff').textContent = x.f; return; } if (q) serie.q[i] = x.q; else serie.q.push(x.q); vueSerie(); };
  }
  function garder() {
    var D = C.boite('<form id="ga"><h2>Garder cette série</h2><label>Son nom<input id="gn" maxlength="60" required value="' + esc(serie.titre) + '"></label><p class="muet">Sur cet ordinateur : les questions seulement, jamais les réponses des élèves.</p><div class="rang-b"><button type="button" class="pan sombre" data-ferme>Annuler</button><button class="pan vert">Garder</button></div></form>');
    $('#ga').onsubmit = function (e) { e.preventDefault(); var n = $('#gn').value.trim(); if (!n) return; serie.titre = n; var l = S.lire().filter(function (s) { return s.titre !== n; }); l.unshift(JSON.parse(JSON.stringify(serie))); D.close(); dire(S.garder(l) ? 'Série gardée.' : 'La mémoire de ce navigateur est pleine.'); vueSerie(); };
  }
  async function reprendre() { dire('On retrouve la partie…'); try { if (!(await L.connecte())) return connexion(); V.hidden = true; if (!(await B.reprendre(function () { V.hidden = false; accueil(); }))) { V.hidden = false; dire('Cette partie n’existe plus.'); accueil(); } } catch (e) { V.hidden = false; sansNet(); } }

  var VUES = { accueil: accueil, starter: starter, chapitre: chapitre, rangees: rangees, notions: notions, serie: function () { vueSerie(); }, ecrire: function () { ecrire(-1); }, garder: garder, reprendre: reprendre, nouvelle: function () { serie = { titre: 'Ma série', q: [] }; vueSerie(); } };
  V.addEventListener('click', async function (e) {
    var b = e.target.closest('button'); if (!b) return; var d = b.dataset; C.Sons.eveil();
    if (d.v) return VUES[d.v]();
    if (d.niv) { REG.niv = d.niv; garderR(); return VUES[V.className.slice(2)](); }
    if (d.st) { try { serie = await S.starter(REG.niv, Number(d.st)); vueSerie(); } catch (x) { dire('Ce Starter ne se charge pas : vérifie Internet.'); } }
    else if (d.ch) { serie = S.chapitre(REG.niv, Number(d.ch)); vueSerie(); }
    else if (d.ra) { serie = JSON.parse(JSON.stringify(S.lire()[Number(d.ra)])); vueSerie(); }
    else if (d.rx) { var l = S.lire(), n = Number(d.rx), D = C.boite('<h2>Supprimer « ' + esc(l[n].titre) + ' » ?</h2><div class="rang-b"><button type="button" class="pan sombre" data-ferme>Non</button><button type="button" class="pan rouge" id="ok">Supprimer</button></div>'); $('#ok').onclick = function () { l.splice(n, 1); S.garder(l); D.close(); rangees(); }; }
    else if (d.no) { var q = S.notion(d.no, serie.q); if (q) { serie.q.push(q); var y = window.scrollY; notions(); window.scrollTo(0, y); dire('Question ajoutée : ' + serie.q.length + ' en tout.'); } }
    else if (d.r) { REG[d.r] = d.x === 'true' ? true : d.x === 'false' ? false : /^\d+$/.test(d.x) && d.r === 'vitesse' ? Number(d.x) : d.x; garderR(); $$('[data-r=' + d.r + ']', V).forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); }
    else if (d.l) lancer(d.l);
    else if (d.mo || d.ot || d.tir) { var i = Number(d.mo || d.ot || d.tir), h = window.scrollY; if (d.mo) serie.q.splice(i - 1, 0, serie.q.splice(i, 1)[0]); else if (d.ot) serie.q.splice(i, 1); else serie.q[i] = S.notion(serie.q[i].no, serie.q) || serie.q[i]; vueSerie(); window.scrollTo(0, h); }
    else if (d.ed) ecrire(Number(d.ed));
  });
  S.reprendreCartes(); accueil();
})();
