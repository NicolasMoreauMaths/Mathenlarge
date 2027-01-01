/* Mon AP : des groupes de besoin en quatre étapes (ap-prof.html, affichée dans Mon espace).
     1. un petit test de trois à cinq questions, tirées de la banque notions.js, d'abord les bases puis le chapitre ;
     2. le professeur marque les réponses fausses ;
     3. les groupes se font tout seuls : on reprend la première notion ratée, sans faute = aller plus loin ;
     4. une feuille et sa correction par groupe.
   Les classes viennent de l'onglet Élèves. Les noms ne quittent pas l'appareil : IndexedDB « mel_ap », jamais localStorage
   (transfert.js le copie en ligne). Seule la séance en cours de chaque classe est gardée. */
(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], N = window.MelNotions, L = N.liste;
  const esc = t => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const maths = e => { if (window.renderMathInElement) renderMathInElement(e, { delimiters: [{ left: '$', right: '$', display: false }], throwOnError: false }); };
  const LET = 'ABCD', COUL = ['#c2571a', '#1f6fb2', '#8a3ea8', '#1b7a40'], NIVT = { '6eme': '6e', '5eme': '5e', '4eme': '4e', '3eme': '3e' };
  let dit0; const dire = t => { $('#dit').textContent = t; clearTimeout(dit0); dit0 = setTimeout(() => { $('#dit').textContent = ''; }, 3500); };

  /* ── mémoire ── */
  let S = { classes: [], classe: '', seances: {} }, DEHORS = null, pret = false;
  const BD = new Promise((ok, non) => { try { const r = indexedDB.open('mel_ap', 1); r.onupgradeneeded = () => r.result.createObjectStore('etat'); r.onsuccess = () => ok(r.result); r.onerror = () => non(r.error); } catch (e) { non(e); } });
  const lireBD = () => BD.then(b => new Promise((ok, non) => { const q = b.transaction('etat').objectStore('etat').get('tout'); q.onsuccess = () => ok(q.result); q.onerror = () => non(q.error); }));
  let averti = false; const garder = () => BD.then(b => { b.transaction('etat', 'readwrite').objectStore('etat').put(JSON.parse(JSON.stringify(S)), 'tout'); }).catch(() => { if (!averti) { averti = true; dire('Ce navigateur refuse d’enregistrer : la séance sera perdue à la fermeture.'); } });

  /* ── classes ── */
  const lesClasses = () => [...(DEHORS || []), ...S.classes], laClasse = () => lesClasses().find(c => c.id === S.classe) || null, eleves = () => (laClasse() || { eleves: [] }).eleves;
  function recevoir(C, ouverte) {
    const av = JSON.stringify(DEHORS);
    DEHORS = C && C.map(c => { const V = {}; return { id: c.id, nom: c.nom, eleves: c.eleves.map((e, i) => { let n = e.prenom ? e.prenom + (e.nom ? ' ' + e.nom[0].toUpperCase() + '.' : '') : e.nom || 'Élève ' + (i + 1); V[n] = (V[n] || 0) + 1; if (V[n] > 1) n += ' ' + V[n]; return { id: e.id, nom: n }; }) }; });
    if (!DEHORS || JSON.stringify(DEHORS) === av) return; if (!laClasse()) S.classe = lesClasses().some(c => c.id === ouverte) ? ouverte : (lesClasses()[0] || {}).id || ''; if (pret) rendre();
  }
  const nivDe = c => { const m = /([3-6])/.exec(c ? c.nom : ''); return m ? m[1] + 'eme' : '4eme'; };

  /* ── notions d'un chapitre : d'abord ce qu'il faut savoir avant, puis le chapitre ── */
  const dedans = cle => Object.keys(L).filter(id => L[id].ou.some(o => o[0] === cle));
  const chapitres = n => window.niveaux[n].chaps.filter(c => dedans(n + ':' + c).length);
  function enCours(n) { const m = new Date().getMonth() + 1, p = m >= 9 && m <= 10 ? 1 : m >= 11 ? 2 : m <= 2 ? 3 : m <= 4 ? 4 : 5, O = chapitres(n), T = ((window.PROGRESSION_COLLEGE || {})[n] || []).filter(x => x.p === p).flatMap(x => x.site || []).filter(c => O.includes(c)); return T[0] || O[0]; }
  /* déjà vu : une classe d'avant, ou un chapitre d'avant dans l'année */
  const NN = ['6eme', '5eme', '4eme', '3eme'], vu = (id, cle) => { const [n, c] = cle.split(':'), V = window.niveaux[n].chaps; return L[id].ou.some(o => { const [m, d] = o[0].split(':'), i = NN.indexOf(m); return i >= 0 && (i < NN.indexOf(n) || i === NN.indexOf(n) && V.includes(d) && V.indexOf(d) <= V.indexOf(c)); }); };
  function choixNotions(cle) {
    const C = dedans(cle), P = []; C.forEach(id => L[id].avant.forEach(a => { if (L[a] && vu(a, cle) && !C.includes(a) && !P.includes(a)) P.push(a); })); const poids = a => C.filter(c => L[c].avant.includes(a)).length; P.sort((a, b) => poids(b) - poids(a));
    const rang = (id, v = []) => v.includes(id) ? 0 : 1 + Math.max(0, ...L[id].avant.filter(a => L[a]).map(a => rang(a, [...v, id]))); const c = C.slice().sort((a, b) => rang(a) - rang(b)).slice(0, 3); return [...P.slice(0, Math.max(1, 4 - c.length)).sort((a, b) => rang(a) - rang(b)), ...c].slice(0, 4);
  }
  const moule = t => t.replace(/<svg[\s\S]*$/, '').replace(/\$[^$]*\$|\d+/g, '').replace(/[A-ZÉÈ][\wéèïîçô]+/g, '').trim(); /* deux énoncés qui ne diffèrent que par les nombres et les prénoms ont le même moule */
  /* une question ; libre = posée sans proposer de réponses ; on évite un énoncé déjà pris */
  function tirer(id, o = {}) {
    const F = L[id].formes, pris = o.pris || new Set();
    let K = F.map((f, k) => k).filter(k => !o.genre || F[k].genre === o.genre); const lib = K.filter(k => F[k].libre || F[k].genre === 'figure' && /Combien|Calcule|Quelle est la (longueur|mesure|valeur)/.test(F[k].g()[0]));
    if (o.genre && !K.length) return null; if (o.libre && lib.length) K = lib; else if (o.genre && o.libre) return null;
    for (let t = 0; t < 60; t++) { const q = N.question(id, { forme: K[Math.floor(Math.random() * K.length)] }); if (!q || pris.has(q.q + q.fig)) continue; const mod = moule(q.q), nb = [...pris].filter(x => moule(x) === mod).length; if (t < 45 && nb >= (mod.length > 45 ? 1 : 3)) continue; pris.add(q.q + q.fig); return { ...q, id, montre: !(o.libre && lib.length) }; }
    return null;
  }

  /* ── la séance ── */
  const seance = () => S.seances[S.classe || '-'];
  function nouvelle(niv, chap) { const pris = new Set(); S.seances[S.classe || '-'] = { niv, chap, e: 1, Q: choixNotions(niv + ':' + chap).map(id => tirer(id, { pris })).filter(Boolean), faux: {}, abs: {}, G: null, F: null }; }
  function grouper() {
    const s = seance(), P = eleves().filter(e => !s.abs[e.id]), rates = e => s.Q.map((q, i) => i).filter(i => (s.faux[e.id] || [])[i]), nb = {};
    P.forEach(e => { const r = rates(e); if (r.length) { const k = s.Q[r[0]].id; nb[k] = (nb[k] || 0) + 1; } });
    const ordre = [...new Set(s.Q.map(q => q.id))], T = Object.keys(nb).sort((a, b) => nb[b] - nb[a]).slice(0, 3).sort((a, b) => ordre.indexOf(a) - ordre.indexOf(b)), G = T.map(id => ({ n: id, e: [] })), plus = { n: '+', e: [] };
    P.forEach(e => { const r = rates(e); if (!r.length) { plus.e.push(e.id); return; } const k = r.map(i => s.Q[i].id).find(x => T.includes(x)) || T.slice().sort((a, b) => nb[a] - nb[b])[0]; G.find(g => g.n === k).e.push(e.id); });
    s.G = [...G, plus]; s.F = null;
  }
  const nomG = g => g.n === '+' ? 'Aller plus loin' : L[g.n].nom;
  /* ce qui a été raté par chacun sert à vérifier d'un coup d'œil */
  function feuille(g) {
    const s = seance(), pris = new Set(s.Q.map(q => q.q + q.fig)), X = [], cle = s.niv + ':' + s.chap;
    if (g.n !== '+') { const ex = tirer(g.n, { libre: 1, pris, genre: 'calcul' }) || tirer(g.n, { libre: 1, pris }) || tirer(g.n, { pris }); ['calcul', 'calcul', 'sens', 'calcul', 'figure', 'situation', 'situation'].forEach(k => { if (X.length < 6) { const q = tirer(g.n, { libre: 1, genre: k, pris }); if (q) X.push(q); } }); for (let t = 0; X.length < 6 && t < 12; t++) { const q = tirer(g.n, { libre: 1, pris }); if (q) X.push(q); } for (let t = 0; X.length < 6 && t < 12; t++) { const q = tirer(g.n, { pris }); if (q) X.push(q); } const r = { calcul: 0, sens: 1, figure: 2, situation: 3 }; X.sort((a, b) => (r[a.genre] ?? 2) - (r[b.genre] ?? 2)); return { ex, X }; }
    const C = dedans(cle).sort(() => Math.random() - .5), long = C.concat(Object.keys(L).filter(id => !C.includes(id) && L[id].avant.some(a => C.includes(a)) && L[id].ou.some(o => o[0].startsWith(s.niv)) && vu(id, cle)));
    for (const id of [...C, ...C, ...C]) { if (X.length >= 3) break; const q = tirer(id, { libre: 1, genre: 'calcul', pris }); if (!q) continue; const f = q.choix.filter(c => !c.bon && c.pourquoi && !/^(Vérifie|Refais|Compare|Calcule|Relis|Regarde)/.test(c.pourquoi))[0]; if (f) X.push({ ...q, erreur: f }); }
    for (const id of [...long, ...long]) { if (X.length >= 5) break; const q = tirer(id, { libre: 1, genre: 'situation', pris }); if (q) X.push(q); }
    for (let t = 0; X.length < 5 && t < 15; t++) { const q = tirer(C[t % C.length], { libre: 1, pris }); if (q) X.push(q); }
    const d = X.length ? bon(X[X.length - 1]) : ''; return { ex: null, X, invente: /^\$?-?[\d{},\\]+\$?( (cm|m|km|€|kg|g|h|min|L))?$/.test(d) ? d : '' };
  }
  const bon = q => q.choix.find(c => c.bon).t;
  const choixT = q => q.choix.map((c, i) => `<span><b>${LET[i]}.</b> ${c.t}</span>`).join('');
  const surSite = id => { const s = seance(), O = N.liens(id), o = O.find(x => x.niv === (NIVT[s.niv] || '') || x.niv.startsWith(NIVT[s.niv])) || O.slice(-1)[0]; return o ? `Pour continuer chez toi, sur mathenlarge.fr : ${esc(o.niv)}, ${esc(nomC(o.chap))}${o.fiches[0] ? ', fiche « ' + esc(o.fiches[0].n) + ' »' : ''}.` : ''; };
  function page(g, f) {
    const loin = g.n === '+', s = seance();
    return `<article class="page"><div class="tete"><span>Prénom : ……………………………………</span><span>${esc(nomC(s.chap))}</span></div><h1>${esc(nomG(g))}</h1>${f.ex ? `<div class="ex"><b>Exemple</b>${f.ex.q}${f.ex.montre ? `<div class="ch">${choixT(f.ex)}</div>` : ''}<div><b>Réponse : ${bon(f.ex)}</b>. ${f.ex.ex}</div></div>` : ''}<ol>${f.X.map((q, i) => `<li><b>${i + 1}.</b><div>${q.q}${q.montre ? `<div class="ch">${choixT(q)}</div>` : ''}${q.erreur ? `<div><b>Un élève a répondu : ${q.erreur.t}.</b> Explique son erreur, puis donne la bonne réponse.</div>` : ''}</div>${q.fig || '<i></i>'}${q.montre ? '' : '<div class="lignes"></div>'}</li>`).join('')}${loin ? `<li><b>${f.X.length + 1}.</b><div>${f.invente ? `Invente un problème dont la réponse est ${f.invente}.` : `Invente une question qui ressemble à la question ${f.X.length}, et écris sa correction au dos.`} Échange avec ton voisin.</div><i></i><div class="lignes"></div></li>` : ''}</ol><p class="pied">${loin ? 'Ces questions sont plus difficiles : cherche, compare avec ton groupe, puis regarde la correction.' : surSite(g.n)}</p></article>`;
  }
  const corrige = (g, f) => `<article class="page corr"><div class="tete"><span>Correction</span><span>${esc(nomC(seance().chap))}</span></div><h1>${esc(nomG(g))}</h1><ol>${f.X.map((q, i) => `<li><b>${i + 1}. ${q.montre ? LET[q.choix.findIndex(c => c.bon)] + '. ' : ''}${bon(q)}</b>${/[.!?]$/.test(bon(q)) ? '' : '.'} ${q.erreur ? '<br>L’erreur : ' + q.erreur.pourquoi + '<br>' : ''}${q.ex || ''}</li>`).join('')}${f.invente ? `<li><b>${f.X.length + 1}.</b> Ton voisin doit trouver ${f.invente}.</li>` : ''}</ol></article>`;
  const nomC = c => c === 'Equations' ? 'Équations' : c === 'Equations et Inequations' ? 'Équations et inéquations' : c.replace(/^Ele/, 'Élé');
  const compte = n => n + (n > 1 ? ' élèves' : ' élève');

  /* ── l'écran ── */
  function rendre() {
    const c = laClasse(), cle = S.classe || '-'; if (!S.seances[cle]) { const n = nivDe(c); nouvelle(n, enCours(n)); } const s = seance();
    $('#sClasse').innerHTML = lesClasses().length ? lesClasses().map(x => `<option value="${esc(x.id)}"${x.id === S.classe ? ' selected' : ''}>${esc(x.nom)}</option>`).join('') : '<option value="">Aucune</option>'; $('#bListe').hidden = !!(DEHORS && DEHORS.length);
    $('#sNiv').value = s.niv; $('#sChap').innerHTML = chapitres(s.niv).map(x => `<option value="${esc(x)}"${x === s.chap ? ' selected' : ''}>${esc(nomC(x))}</option>`).join('');
    $('#etapes').innerHTML = ['Le test', 'Les réponses', 'Les groupes', 'Les feuilles'].map((t, i) => `<button type="button" data-e="${i + 1}"${s.e === i + 1 ? ' aria-current="step"' : ''}><b>${i + 1}</b>${t}</button>`).join('');
    const m = $('#main'); m.innerHTML = s.e === 1 ? vTest(s) : !eleves().length ? '<div class="vide"><h2>Il manque la classe</h2><p>Collez la liste des élèves, un prénom par ligne. Elle reste sur cet appareil.</p><button class="btn" data-a="liste">Coller une liste</button></div>' : s.e === 2 ? vRep(s) : s.e === 3 ? vGr(s) : vFe(s); maths(m); if (s.e === 4) { tenir(s); ajuster(); garder(); }
  }
  const optN = id => { const D = {}; Object.keys(L).forEach(k => { if (L[k].ou.some(o => /^[3-6]eme/.test(o[0]))) (D[L[k].dom] = D[L[k].dom] || []).push(k); }); return Object.keys(D).map(d => `<optgroup label="${esc(d)}">${D[d].map(k => `<option value="${k}"${k === id ? ' selected' : ''}>${esc(L[k].nom)}</option>`).join('')}</optgroup>`).join(''); };
  const vTest = s => `<h2>Cinq minutes pour savoir qui a besoin de quoi</h2><p>Les élèves écrivent ${['', '', 'deux', 'trois', 'quatre', 'cinq'][s.Q.length] || s.Q.length} lettres sur un bout de papier. Les premières questions portent sur les bases, les dernières sur le chapitre.</p><div class="qs">${s.Q.map((q, i) => `<section class="q"><header><b>${i + 1}</b><select data-n="${i}" aria-label="Notion de la question ${i + 1}">${optN(q.id)}</select></header><div class="en">${q.q}</div>${q.fig}<ol>${q.choix.map((c, k) => `<li class="${c.bon ? 'bon' : ''}"><i>${LET[k]}</i><span>${c.t}</span></li>`).join('')}</ol><footer><button type="button" class="lien" data-autre="${i}">Autre question</button>${s.Q.length > 2 ? `<button type="button" class="lien" data-oter="${i}">Retirer</button>` : ''}</footer></section>`).join('')}</div><div class="actions"><button class="btn" data-a="projeter">Projeter le test</button>${s.Q.length < 5 ? '<button class="btn clair" data-a="plus">Ajouter une question</button>' : ''}<button class="btn clair" data-e="2">Entrer les réponses</button></div>`;
  const vRep = s => `<h2>Touchez les réponses fausses</h2><p>Bonnes réponses : ${s.Q.map((q, i) => `<b>${i + 1}${LET[q.choix.findIndex(c => c.bon)]}</b>`).join(', ')}. Tout est juste au départ.</p><table class="grille"><thead><tr><th>Élève</th>${s.Q.map((q, i) => `<th>${i + 1}<span><br>${esc(L[q.id].nom)}</span></th>`).join('')}<th>Absent</th></tr></thead><tbody>${eleves().map(e => `<tr class="${s.abs[e.id] ? 'absent' : ''}"><td>${esc(e.nom)}</td>${s.Q.map((q, i) => { const f = !!(s.faux[e.id] || [])[i]; return `<td class="q-c"><button type="button" class="rep" data-f="${esc(e.id)}|${i}" aria-pressed="${f}" aria-label="${esc(e.nom)}, question ${i + 1}">${f ? 'Faux' : 'Juste'}</button></td>`; }).join('')}<td><button type="button" class="rep abs" data-abs="${esc(e.id)}" aria-pressed="${!!s.abs[e.id]}">Absent</button></td></tr>`).join('')}</tbody></table><div class="actions"><button class="btn" data-a="grouper">Faire les groupes</button></div>`;
  const vGr = s => { if (!s.G) grouper(); const nm = id => (eleves().find(e => e.id === id) || {}).nom; return `<h2>Les groupes</h2><p>Chacun reprend la première notion qui lui a posé problème. Vous pouvez déplacer un élève.</p><div class="groupes">${s.G.map((g, i) => `<section class="g" style="--c:${COUL[g.n === '+' ? 3 : i]}"><h3>${esc(nomG(g))}</h3><p>${compte(g.e.filter(nm).length)}</p><ul>${g.e.filter(nm).map(id => `<li>${esc(nm(id))}<select data-dep="${esc(id)}" aria-label="Déplacer ${esc(nm(id))}"><option value="">Déplacer</option>${s.G.map((h, k) => k === i ? '' : `<option value="${k}">${esc(nomG(h))}</option>`).join('')}</select></li>`).join('')}</ul></section>`).join('')}</div><div class="actions"><button class="btn" data-e="4">Préparer les feuilles</button><button class="btn clair" data-a="afficher">Afficher au tableau</button><button class="btn clair" data-a="regrouper">Refaire les groupes</button></div>`; };
  const actifs = s => s.G.filter(g => g.e.length);
  const vFe = s => { if (!s.G) grouper(); s.F = s.F || {}; actifs(s).forEach(g => { if (!s.F[g.n]) s.F[g.n] = feuille(g); }); garder(); return `<h2>Une feuille par groupe</h2><p>Imprimez une feuille par élève, et une correction par groupe à poser sur la table.</p><div class="feuilles">${actifs(s).map(g => `<div class="fe"><div class="mini">${page(g, s.F[g.n])}</div><button class="btn clair" data-refaire="${g.n}">Changer les exercices</button></div>`).join('')}</div><div class="actions"><button class="btn" data-a="impE">Imprimer pour toute la classe (${actifs(s).reduce((a, g) => a + g.e.length, 0)} feuilles)</button><button class="btn clair" data-a="imp1">Imprimer une feuille de chaque</button><button class="btn clair" data-a="impC">Imprimer les corrections</button></div>`; };
  const ajuster = () => $$('.mini').forEach(m => { const p = $('.page', m); p.style.transform = 'scale(' + m.clientWidth / p.offsetWidth + ')'; });
  /* une feuille tient sur une page : on retire un exercice tant qu'elle déborde (jamais moins de trois) */
  const tenir = s => $$('.mini').forEach((m, i) => { const g = actifs(s)[i], f = s.F[g.n]; for (let k = 0; k < 6; k++) { const p = $('.page', m), b = $('.pied', p); if (p.scrollHeight <= p.offsetHeight + 1 && b.offsetTop + b.offsetHeight <= p.offsetHeight - 20 || f.X.length <= 3) break; f.X.splice(f.X.length > 4 ? 1 : f.X.length - 1, 1); m.innerHTML = page(g, f); maths(m); } }); addEventListener('resize', ajuster);
  function imprimer(h) { const p = $('#papier'); p.innerHTML = h; maths(p); setTimeout(() => print(), 60); }

  /* ── au tableau ── */
  let T = null; function tableau() {
    const z = $('#ecran'), s = seance(); if (!T) { z.hidden = true; z.innerHTML = ''; if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); return; } z.hidden = false;
    if (T.g) { const nm = id => (eleves().find(e => e.id === id) || {}).nom; z.innerHTML = `<header><span>${esc(nomC(s.chap))}</span><button class="btn clair" data-t="fin">Fermer</button></header><div class="gs">${actifs(s).map(g => `<section style="--c:${COUL[g.n === '+' ? 3 : s.G.indexOf(g)]}"><h2>${esc(nomG(g))}</h2><ul>${g.e.map(nm).filter(Boolean).map(n => `<li>${esc(n)}</li>`).join('')}</ul></section>`).join('')}</div>`; }
    else { const q = s.Q[T.i]; z.innerHTML = `<header><span>Question ${T.i + 1} sur ${s.Q.length}</span><button class="btn clair" data-t="fin">Fermer</button></header><div class="en">${q.q}</div>${q.fig}<div class="ch">${q.choix.map((c, k) => `<div class="${T.r && c.bon ? 'bon' : ''}"><b>${LET[k]}</b><span>${c.t}</span></div>`).join('')}</div><footer>${T.i ? '<button class="btn clair" data-t="av">Précédente</button>' : ''}<button class="btn clair" data-t="rep">${T.r ? 'Cacher la réponse' : 'Montrer la réponse'}</button>${T.i < s.Q.length - 1 ? '<button class="btn" data-t="ap">Suivante</button>' : '<button class="btn" data-t="fini">Entrer les réponses</button>'}</footer>`; }
    maths(z); z.focus();
  }
  const bouge = d => { const n = seance().Q.length; if (!T || T.g) return; const i = Math.max(0, Math.min(n - 1, T.i + d)); if (i !== T.i) { T.i = i; if (!T.r0) T.r = false; tableau(); } };
  addEventListener('keydown', e => { if (!T) return; if (e.key === 'ArrowRight' || e.key === 'PageDown') bouge(1); else if (e.key === 'ArrowLeft' || e.key === 'PageUp') bouge(-1); else if (e.key === 'Escape') { T = null; tableau(); } });
  const ouvreT = t => { T = t; tableau(); const z = $('#ecran'); if (z.requestFullscreen) z.requestFullscreen().catch(() => {}); };
  document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && T) { T = null; tableau(); } });

  function collerListe() {
    const c = S.classes.find(x => x.id === S.classe), d = $('#dlg'); d.innerHTML = `<h2>La classe</h2><label for="ln">Nom</label><input id="ln" maxlength="20" value="${esc(c ? c.nom : '')}" placeholder="4e E"><label for="ll">Élèves, un par ligne</label><textarea id="ll" rows="10">${esc(c ? c.eleves.map(e => e.nom).join('\n') : '')}</textarea><div class="actions"><button class="btn" id="lo">Enregistrer</button><button class="btn clair" id="lx">Annuler</button></div>`; d.showModal(); $('#lx').onclick = () => d.close();
    $('#lo').onclick = () => { const nom = $('#ln').value.trim() || 'Ma classe', E = [...new Set($('#ll').value.split('\n').map(x => x.trim().slice(0, 30)).filter(Boolean))].map((n, i) => ({ id: 'e' + i + '-' + n, nom: n })); if (!E.length) return dire('Écrivez au moins un prénom.'); if (c) { c.nom = nom; c.eleves = E; } else { const k = { id: 'k' + Date.now(), nom, eleves: E }, s0 = S.seances['-']; S.classes.push(k); S.classe = k.id; if (s0) { S.seances[k.id] = s0; delete S.seances['-']; } } if (seance()) { seance().G = seance().F = null; } d.close(); garder(); rendre(); };
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset, s = seance();
    if (d.t) { if (d.t === 'fin') { T = null; tableau(); } else if (d.t === 'av') bouge(-1); else if (d.t === 'ap') bouge(1); else if (d.t === 'rep') { T.r = !T.r; tableau(); } else { T = null; tableau(); s.e = 2; garder(); rendre(); } return; }
    if (d.e) { s.e = +d.e; garder(); rendre(); scrollTo(0, 0); return; }
    const raz = () => { s.faux = {}; s.G = s.F = null; };
    if (d.autre) { const q = tirer(s.Q[d.autre].id, { pris: new Set(s.Q.map(q => q.q + q.fig)) }); if (q) { s.Q[d.autre] = q; raz(); } }
    else if (d.oter) { s.Q.splice(+d.oter, 1); raz(); }
    else if (d.f) { const k = d.f.lastIndexOf('|'), id = d.f.slice(0, k), i = +d.f.slice(k + 1), f = s.faux[id] = s.faux[id] || []; f[i] = f[i] ? 0 : 1; s.G = s.F = null; b.setAttribute('aria-pressed', !!f[i]); b.textContent = f[i] ? 'Faux' : 'Juste'; garder(); return; }
    else if (d.abs) { s.abs[d.abs] = !s.abs[d.abs]; s.G = s.F = null; b.setAttribute('aria-pressed', s.abs[d.abs]); b.closest('tr').classList.toggle('absent', s.abs[d.abs]); garder(); return; }
    else if (d.refaire) s.F[d.refaire] = feuille({ n: d.refaire });
    else if (d.a === 'plus') { const C = dedans(s.niv + ':' + s.chap), q = tirer(C.find(id => !s.Q.some(x => x.id === id)) || C[0], { pris: new Set(s.Q.map(q => q.q + q.fig)) }); if (q) { s.Q.push(q); raz(); } }
    else if (d.a === 'projeter') return ouvreT({ i: 0, r: false }); else if (d.a === 'afficher') return ouvreT({ g: 1 });
    else if (d.a === 'grouper' || d.a === 'regrouper') { grouper(); s.e = 3; scrollTo(0, 0); }
    else if (d.a === 'impE') return imprimer(actifs(s).map(g => page(g, s.F[g.n]).repeat(g.e.length)).join('')); else if (d.a === 'imp1') return imprimer(actifs(s).map(g => page(g, s.F[g.n])).join('')); else if (d.a === 'impC') return imprimer(actifs(s).map(g => corrige(g, s.F[g.n])).join(''));
    else if (b.id === 'bListe' || d.a === 'liste') return collerListe(); else return;
    garder(); rendre();
  });
  document.addEventListener('change', e => {
    const t = e.target, s = seance();
    if (t.id === 'sClasse') { S.classe = t.value; } else if (t.id === 'sNiv') nouvelle(t.value, enCours(t.value)); else if (t.id === 'sChap') nouvelle(s.niv, t.value);
    else if (t.dataset.n) { const q = tirer(t.value); if (q) { s.Q[t.dataset.n] = q; s.faux = {}; s.G = s.F = null; } }
    else if (t.dataset.dep && t.value !== '') { s.G.forEach(g => { g.e = g.e.filter(x => x !== t.dataset.dep); }); s.G[t.value].e.push(t.dataset.dep); } else return;
    garder(); rendre();
  });
  lireBD().catch(() => null).then(x => { if (x && x.seances) { const c = S.classe; S = x; if (!laClasse()) S.classe = c || (lesClasses()[0] || {}).id || ''; } pret = true; rendre(); });
  if (window.MelCadre && window.MelCadre.listes) window.MelCadre.listes(recevoir);
})();
