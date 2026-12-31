/* ══════════════════════════════════════════════════════════════════════
   APPRÉCIATION GÉNÉRALE DU PROFESSEUR PRINCIPAL : appreciations-prof.html
   On colle la capture du bulletin ; les appréciations sont lues sur l'appareil ; une synthèse est proposée,
   que l'on réécrit d'un clic (tournures, synonymes, ton, longueur).

   appreciations/lecture.js    lire l'image (Tesseract, rangé dans le dépôt)
   appreciations/analyse.js    comprendre chaque appréciation
   appreciations/redaction.js  écrire et réécrire
   Ici : la page.

   VIE PRIVÉE. Rien n'est envoyé. L'élève en cours (image, bulletin, texte) n'existe que dans cette page ouverte :
   il disparaît à « Élève suivant ». Seuls les réglages, les tournures et les synonymes du professeur sont gardés
   (IndexedDB « mel_appreciation_generale »).
   ══════════════════════════════════════════════════════════════════════ */
(function () {
'use strict';
const A = window.APG, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], ic = window.icone;
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const vue = $('#vue'), boite = $('#boite'), MAC = /Mac|iP/.test(navigator.platform), CTRL = MAC ? '⌘' : 'Ctrl';
let finDire; const dire = (t, ms = 2300) => { const z = $('#toast'); z.textContent = t; z.classList.add('vu'); clearTimeout(finDire); finDire = setTimeout(() => z.classList.remove('vu'), ms); };

/* ── Réglages ── */
let R = { periode: 't1', limite: 450, longueur: 2, nommer: true, mentions: true, ajout: true, tournures: [], synonymes: {} };
const BD = new Promise((ok, non) => { const r = indexedDB.open('mel_appreciation_generale', 1); r.onupgradeneeded = () => r.result.createObjectStore('etat'); r.onsuccess = () => ok(r.result); r.onerror = () => non(r.error); });
const garder = () => BD.then(b => new Promise((ok, non) => { const t = b.transaction('etat', 'readwrite'); t.objectStore('etat').put(JSON.parse(JSON.stringify(R)), 'reglages'); t.oncomplete = ok; t.onerror = () => non(t.error); })).catch(() => dire('Ce navigateur refuse d’enregistrer vos réglages.', 4000));
const lire = () => BD.then(b => new Promise(ok => { const q = b.transaction('etat').objectStore('etat').get('reglages'); q.onsuccess = () => ok(q.result); q.onerror = () => ok(null); })).catch(() => null);

/* ── L'élève en cours : seulement en mémoire ── */
let E = null, dernier = null, faits = 0, jeton = 0, file = Promise.resolve(); const memoire = A.creerMemoire();
const vierge = () => ({ lignes: [], images: [], ph: [], accord: 'n', choisi: false, genre: 'n', prenom: '', vus: [], ton: '', longueur: R.longueur, graine: Math.floor(Math.random() * 1e9), sel: -1, vise: -1, mot: null, pile: [], copie: false, mention: '', gardes: [], otees: [], coul: false, plan: null, eviter: [], lit: 0 });
const alea = g => () => { g = (g + 0x6D2B79F5) | 0; let t = Math.imul(g ^ g >>> 15, 1 | g); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const finTexte = () => R.mentions && R.ajout ? A.finMention(E.mention, E.gardes) : '';
const corps = () => E.ph.map(p => p.s).join(' '), place = () => { const f = finTexte(); return Math.max(60, R.limite - (f ? f.length + 1 : 0)); };
const opts = (x = {}) => ({ accord: E.accord, prenom: R.nommer ? E.prenom.trim() : '', per: R.periode[0] === 's' ? 'semestre' : 'trimestre', periode: R.periode, limite: place(), gardes: R.mentions ? E.gardes : [], longueur: E.longueur, ton: E.ton, perso: R.tournures, memoire, essai: true, hasard: alea(E.graine), eviter: E.eviter, gardees: E.ph.filter(p => p.main), ...x });
const texte = () => [corps(), finTexte()].filter(Boolean).join(' ');

/* ═══ Entrer un bulletin ═══ */
function recevoir(L) {
  if (!L.length) return false;
  L.forEach(l => { const r = A.sansPrenom(l.texte, E.prenom); if (!R.nommer) l.texte = r.t; E.vus.push(...r.prenoms); l.ouvert = !!((l.doutes || []).length || l.moyDoute || l.nomDoute || l.coulDoute) && !!l.img; });
  if (E.prenom) E.genre = A.genrePrenom(E.prenom);
  const g = {}; E.vus.forEach(v => { g[v] = (g[v] || 0) + 1; }); const p = Object.keys(g).sort((a, b) => g[b] - g[a])[0]; if (p && !E.prenom) { E.prenom = p; E.genre = A.genrePrenom(p); }
  E.lignes = A.fusionner(E.lignes, L); accorder(); return true;
}
function accorder() { if (E.choisi) return; const a = A.accord(E.lignes.map(l => l.texte)); E.accord = a !== 'n' ? a : E.genre; }
function commencer() { if (E.copie) suivant(true); }
async function image(src) {
  commencer(); const moi = jeton; E.lit++; if (!E.lignes.length) ecranLecture(src); else bandeau(0, 'Je lis la capture suivante');
  file = file.then(async () => {
    if (moi !== jeton) return; let r;
    try { r = await A.lireImage(src, (p, t) => { if (moi === jeton) avancer(p, t); }); } catch (e) { console.warn(e); if (moi === jeton) { E.lit--; rendre(); dire('La lecture n’a pas marché. Vous pouvez coller le texte à la place.', 5000); } return; }
    if (moi !== jeton) return; E.lit--; const n = E.images.push(r.image) - 1; r.lignes.forEach(l => { if (l.zone) l.img = { n, z: l.zone }; });
    E.flou = !r.tableau; if (r.eleve && !E.prenom) E.prenom = r.eleve; const ok = recevoir(r.lignes); if (ok) ecrire(); rendre();
    if (!ok) dire('Je n’ai pas trouvé d’appréciations sur cette image. Essayez une capture plus grande du tableau.', 6000);
  });
  return file;
}
async function fichier(f) { if (!/^image\//.test(f.type)) return dire('Il faut une image (ou du texte collé).'); try { const b = await createImageBitmap(f, { imageOrientation: 'from-image' }); if (b.width < 120 || b.height < 40) return dire('Cette image est trop petite.'); await image(b); } catch (e) { dire('Cette image ne s’ouvre pas. Essayez une capture d’écran.', 4500); } }
function duTexte(t) { commencer(); const L = A.lireTexte(t); if (!E.prenom) E.prenom = A.prenomDesTextes(L.map(l => l.texte)); if (!recevoir(L)) { dire('Je n’ai pas reconnu de discipline dans ce texte.', 4000); return false; } ecrire(); rendre(); return true; }
document.addEventListener('paste', ev => {
  const d = ev.clipboardData, im = [...d.items].filter(i => /^image\//.test(i.type)).map(i => i.getAsFile()).filter(Boolean), champ = ev.target.closest && ev.target.closest('input,textarea,[contenteditable]'), t = d.getData('text/plain');
  if (im.length && !(champ && t)) { ev.preventDefault(); if (boite.open) boite.close(); im.forEach(fichier); return; }
  if (champ) return; const h = d.getData('text/html'), tab = h ? A.htmlEnTexte(h) : ''; if (!t && !tab) return; ev.preventDefault(); if (boite.open) return; if (tab && A.lireTexte(tab).length > 1) duTexte(tab); else duTexte(t);
});
let survol = 0; addEventListener('dragenter', e => { if ([...e.dataTransfer.types].includes('Files')) { survol++; $('#depose').hidden = false; } }); addEventListener('dragleave', () => { if (--survol <= 0) { survol = 0; $('#depose').hidden = true; } }); addEventListener('dragover', e => e.preventDefault());
addEventListener('drop', e => { e.preventDefault(); survol = 0; $('#depose').hidden = true; [...e.dataTransfer.files].forEach(fichier); });
['#fImage', '#fPhoto'].forEach(s => { $(s).onchange = ev => { [...ev.target.files].forEach(fichier); ev.target.value = ''; }; });

/* ═══ Écrire ═══ */
const empiler = () => { E.pile.push({ ph: [...E.ph], longueur: E.longueur, ton: E.ton, graine: E.graine, mention: E.mention, gardes: [...E.gardes], otees: [...E.otees] }); if (E.pile.length > 60) E.pile.shift(); };
function ecrire(x) { const u = E.lignes.filter(l => l.texte || l.moyenne != null || l.couleur); E.otees = []; E.plan = u.length ? A.composer(u, opts(x)) : null; if (E.plan) { E.plan.phrases.forEach(p => { p.sources = (p.sources || []).map(s => ({ ...s, l: u[s.i] })); }); E.ph = E.plan.phrases; } else E.ph = []; E.sel = -1; E.vise = -1; E.mot = null; E.copie = false; }
function annuler() { const p = E.pile.pop(); if (!p) return; Object.assign(E, p, { sel: -1, mot: null }); feuille(); }
function autre() { empiler(); E.eviter = E.ph.filter(p => !p.main).flatMap(p => [p.g, p.s]); E.graine = Math.floor(Math.random() * 1e9); ecrire(); feuille(); }
function longueur(k) {
  const av = texte().length, dep = { longueur: E.longueur, ph: E.ph, otees: E.otees }; empiler(); let ok = false;
  for (let i = E.longueur + k; i >= 0 && i <= 4 && !ok; i += k) { E.longueur = i; for (let e = 0; e < 5 && !ok; e++) { ecrire({ hasard: alea(E.graine + e * 7919) }); const n = texte().length; ok = k < 0 ? n < av - 12 : n > av + 12; } }
  if (!ok) { Object.assign(E, dep); E.pile.pop(); dire(k < 0 ? 'C’est déjà la version la plus courte.' : R.limite - av < 60 ? 'La limite de caractères est atteinte (Réglages).' : 'Tout ce que disent les appréciations y est déjà.', 3200); } feuille();
}
function ton(t) { empiler(); E.ton = E.ton === t ? '' : t; ecrire(); feuille(); }
/* Mention et mises en garde : le clic du professeur. Les phrases qui contredisent ou répètent s'effacent, et reviennent si l'on change d'avis. */
function mentionner(k, garde) {
  empiler(); if (garde) { const on = E.gardes.includes(k), duo = ['absences', 'retards']; E.gardes = on ? E.gardes.filter(x => x !== k) : [...E.gardes.filter(x => k === 'assiduite' ? !duo.includes(x) : !(duo.includes(k) && x === 'assiduite')), k]; } else E.mention = E.mention === k ? '' : k;
  const sel = E.ph[E.sel]; [...E.otees].reverse().forEach(o => { if (o.neuve) { const i = E.ph.indexOf(o.neuve); if (i >= 0) E.ph[i] = o.p; } else E.ph.splice(Math.min(o.i, E.ph.length), 0, o.p); }); E.otees = [];
  const oter = p => { const i = E.ph.indexOf(p); if (i < 0) return; let neuve = null; if (p.cle.startsWith('ouv')) { const u = E.lignes.filter(l => l.texte || l.moyenne != null || l.couleur), c = A.composer(u, opts({ gardees: [] })); neuve = c.phrases.find(x => x.cle.startsWith('ouv')); if (neuve) neuve.sources.forEach(s => { s.l = u[s.i]; }); } E.otees.push({ p, i, neuve }); if (neuve) E.ph[i] = neuve; else E.ph.splice(i, 1); };
  E.ph.filter(p => !p.main && p.p && A.deTrop(p.p, E.gardes)).forEach(oter);
  while (R.ajout && texte().length > R.limite) { const L = E.ph.filter(p => !p.main && !p.cle.startsWith('ouv')).sort((a, b) => a.p.prio - b.p.prio); if (!L.length || E.ph.length < 3) break; oter(L[0]); }
  E.sel = E.ph.indexOf(sel); if (E.sel < 0) E.mot = null; E.copie = false; const v = document.activeElement && document.activeElement.dataset ? { ...document.activeElement.dataset } : {}; feuille(); const b = $(v.men ? `[data-men="${v.men}"]` : v.gar ? `[data-gar="${v.gar}"]` : '#rien'); if (b) b.focus({ preventScroll: true });
}
/* où est chaque phrase dans le texte */
const bornes = () => { let i = 0; return E.ph.map(p => { const a = i, b = a + p.s.length; i = b + 1; return [a, b]; }); };
const phraseA = pos => bornes().findIndex(([a, b]) => pos >= a && pos <= b);
/* Le professeur tape : on retrouve la phrase touchée, elle devient la sienne. */
function saisie(t) {
  const v = texte(); if (t === v) return; if (!E.tape) { empiler(); E.tape = 1; } clearTimeout(saisie.t); saisie.t = setTimeout(() => { if (E) E.tape = 0; }, 900);
  const m = finTexte(); if (m) { if (t.endsWith(' ' + m)) t = t.slice(0, -m.length - 1); else if (t === m) t = ''; else { E.mention = ''; E.gardes = []; } }
  E.otees = []; const w = corps(), B = bornes(); let a = 0; while (a < w.length && a < t.length && w[a] === t[a]) a++; let z = 0; while (z < w.length - a && z < t.length - a && w[w.length - 1 - z] === t[t.length - 1 - z]) z++;
  const fin = w.length - z, dl = t.length - w.length; let i = B.findIndex(([, b]) => a <= b), j = B.length - 1; if (i < 0) i = Math.max(0, B.length - 1); while (j > i && B[j][0] >= fin && !(B[j][0] === fin && a >= B[j][0])) j--;
  if (!E.ph.length) { E.ph = t ? [{ cle: 'libre', p: { kind: 'fin', vars: {}, prio: 0 }, s: t, g: '', sources: [], main: 1 }] : []; return; }
  const neuf = t.slice(B[i][0], B[j][1] + dl), src = E.ph.slice(i, j + 1).flatMap(p => p.sources || []);
  if (neuf.trim()) E.ph.splice(i, j - i + 1, { ...E.ph[i], s: neuf, sources: [...new Map(src.map(s => [s.i, s])).values()], main: 1 }); else { E.ph.splice(i, j - i + 1); const manque = t.length - E.ph.map(p => p.s).join(' ').length, blanc = manque > 0 ? ' '.repeat(manque) : '', k = Math.max(0, i - 1); if (blanc && E.ph[k]) E.ph[k] = { ...E.ph[k], s: i ? E.ph[k].s + blanc : blanc + E.ph[k].s }; }
  E.copie = false; E.sel = Math.min(i, E.ph.length - 1); E.mot = null;
}
async function copier(suite) {
  if (E.lit) return dire('Encore un instant : la lecture n’est pas finie.'); const t = texte().replace(/ {2,}/g, ' ').trim(); if (!t) return; let ok = false; try { await navigator.clipboard.writeText(t); ok = true; } catch (e) { const z = $('#texte'); if (z) { z.focus(); z.select(); try { ok = document.execCommand('copy'); } catch (x) {} } }
  if (!ok) return dire('La copie est bloquée : le texte est sélectionné, faites ' + CTRL + '+C.', 4500); if (!E.copie) { E.copie = true; E.compte || faits++; E.compte = 1; E.ph.forEach(p => { if (p.g && !p.main) memoire.use(p.g); }); } if (suite) { suivant(); dire('Copié. Collez la capture de l’élève suivant.'); } else { feuille(); dire('Copié. ' + CTRL + '+V pour l’élève suivant.'); }
}
function suivant(muet) { jeton++; if (E && E.ph.length) { dernier = E; } E = vierge(); if (!muet) rendre(); }
function precedent() { if (!dernier) return; const d = dernier; dernier = E.ph.length ? E : null; jeton++; E = d; rendre(); }

/* ═══ Afficher ═══ */
function rendre() {
  $('#faits').hidden = !faits; $('#faits').textContent = faits + (faits > 1 ? ' élèves faits' : ' élève fait'); $('#bAvant').hidden = !dernier;
  if (!E.lignes.length && !E.ph.length) { if (!E.lit) accueil(); return; }
  vue.innerHTML = `<div class="travail"><section aria-label="Bulletin lu"><div id="bandeau"></div><div class="tete"><h2>Bulletin lu</h2></div><div id="releve"></div></section><section class="feuille" aria-label="Appréciation générale"></section></div>`; releve(); feuille(); if (E.lit) bandeau(0, 'Je lis la capture suivante'); if (innerWidth <= 1080) scrollTo(0, 0);
}
function accueil() {
  const tactile = matchMedia('(pointer:coarse)').matches;
  vue.innerHTML = `<div class="accueil"><div class="zone"><div class="touches" aria-hidden="true"><b>${CTRL}</b>+<b>V</b></div><h2>${faits ? 'Élève suivant : collez son bulletin' : 'Collez la capture du bulletin'}</h2><p>Toutes les disciplines, avec leurs appréciations. Deux captures si le bulletin est long.</p><div class="choix">${tactile ? `<button class="btn" id="bPhoto">${ic('camera')}Prendre une photo</button>` : ''}<button class="btn${tactile ? ' clair' : ''}" id="bImage">${ic('image-square')}Choisir une image</button><button class="btn clair" id="bTexte">${ic('clipboard-text')}Coller du texte</button></div></div><p class="prive">${ic('lock-simple')}Tout se passe sur cet appareil. Rien n’est envoyé, l’image n’est pas gardée.</p>${faits ? '' : '<button class="exemple" id="bEx">Voir avec un exemple</button>'}</div>`;
  if ($('#bPhoto')) $('#bPhoto').onclick = () => $('#fPhoto').click(); $('#bImage').onclick = () => $('#fImage').click(); $('#bTexte').onclick = dlgTexte; if ($('#bEx')) $('#bEx').onclick = () => { duTexte(EXEMPLE); dire('Un bulletin inventé, pour essayer.'); };
}
function ecranLecture(src) { vue.innerHTML = `<div class="lecture"><div class="img"></div><b id="lit">Je cherche le tableau</b><div class="jauge"><i></i></div></div>`; const c = document.createElement('canvas'), k = Math.min(1, 1100 / src.width); c.width = src.width * k; c.height = src.height * k; c.getContext('2d').drawImage(src, 0, 0, c.width, c.height); $('.img', vue).append(c); }
function bandeau(p, t) { const b = $('#bandeau'); if (b) b.innerHTML = `<div class="bandeau"><span id="lit">${esc(t)}</span><div class="jauge"><i style="width:${p * 100}%"></i></div></div>`; }
function avancer(p, t) { const j = $('.jauge i', vue); if (j) j.style.width = Math.round(p * 100) + '%'; if (t && $('#lit')) $('#lit').textContent = t; }
const fr = v => v == null ? '' : String(Math.round(v * 100) / 100).replace('.', ',');

function releve() {
  const n = E.lignes.filter(l => (l.doutes || []).length || l.moyDoute || l.nomDoute || l.coulDoute).length, coul = E.coul || E.lignes.some(l => l.couleur), deux = E.lignes.filter(l => l.autres && l.autres[0] != null).length >= 2;
  $('.travail .tete').innerHTML = `<h2>Bulletin lu</h2>${deux ? `<button class="petit" id="bEch" title="Si les moyennes affichées sont celles de la classe">${ic('arrows-left-right')}Autre colonne de moyennes</button>` : ''}${coul ? '' : `<button class="petit" id="bCoul" title="Ajouter les couleurs de positionnement"><i class="trio" aria-hidden="true"></i>Couleurs</button>`}${E.images.length ? `<button class="petit" id="bVoir">${ic('eye')}Voir la capture</button>` : ''}`;
  $('#releve').innerHTML = `${E.flou ? `<p class="avis">${ic('warning-circle')}<span>Je n’ai pas reconnu le tableau : j’ai lu la page comme un texte. Vérifiez bien, ou recommencez avec une capture plus serrée.</span></p>` : n ? `<p class="avis">${ic('warning-circle')}<span>${n > 1 ? n + ' lignes sont à vérifier' : 'Une ligne est à vérifier'} : ce qui est en jaune est peut-être mal lu.</span></p>` : ''}<div class="lignes${coul ? ' avec-coul' : ''}">${E.lignes.map((l, i) => `<div class="l" data-i="${i}"><input class="nom${l.nomDoute ? ' doute' : ''}" aria-label="Discipline" list="disc" value="${esc(l.nom)}" title="${esc(l.nom)}">${coul ? pastille(l) : ''}<input class="moy${l.moyDoute ? ' doute' : ''}" aria-label="Moyenne" inputmode="decimal" value="${fr(l.moyenne)}" placeholder="–"><div class="app" contenteditable="true" role="textbox" spellcheck="true" aria-label="Appréciation de ${esc(l.nom || 'cette discipline')}" data-vide="Pas d’appréciation">${marques(l)}</div><button class="x" title="Retirer cette ligne" aria-label="Retirer ${esc(l.nom)}">${ic('x')}</button>${compris(l) ? '' : '<p class="rien">Rien de net à retenir dans cette appréciation.</p>'}</div>`).join('')}<div class="ajouter"><button class="petit" id="bPlus">${ic('plus')}Une discipline</button><button class="petit" id="bEnc">${ic('image-square')}Une autre capture</button></div></div><datalist id="disc">${A.DISCIPLINES.map(d => `<option value="${esc(d.nom)}">`).join('')}</datalist>`;
  $$('.l', vue).forEach(z => { const l = E.lignes[+z.dataset.i]; if (l.ouvert) bout(z, l);
    $('.nom', z).onchange = e => { l.nom = e.target.value.trim(); l.d = A.trouverDiscipline(l.nom); l.nomDoute = !l.d && !l.nom; e.target.classList.toggle('doute', l.nomDoute); change(); };
    const b = $('.past', z); if (b) { b.onclick = () => choisirCouleur(b, l); b.onkeydown = e => { const k = e.key.toLowerCase(), c = 'rjvb'.includes(k) && k.length === 1 ? k : /^[1-4]$/.test(k) ? 'rjvb'[k - 1] : /^(0|delete|backspace)$/.test(k) ? '' : null; if (c == null || e.ctrlKey || e.metaKey || e.altKey) return; e.preventDefault(); e.stopPropagation(); colorer(l, c, true); }; }
    $('.moy', z).onchange = e => { const v = parseFloat(e.target.value.replace(',', '.')); l.moyenne = v >= 0 && v <= 20 ? v : null; l.moyDoute = false; e.target.value = fr(l.moyenne); e.target.classList.remove('doute'); change(); };
    const a = $('.app', z); a.oninput = () => { l.texte = a.innerText.replace(/\s+/g, ' ').trim(); l.doutes = (l.doutes || []).filter(d => l.texte.includes(d) && !(a.contains(getSelection().anchorNode) && getSelection().anchorNode.parentNode.nodeName === 'MARK' && getSelection().anchorNode.parentNode.textContent !== d)); clearTimeout(change.t); change.t = setTimeout(change, 700); };
    a.onpaste = e => { const t = e.clipboardData.getData('text/plain'); if (!t) return; e.preventDefault(); document.execCommand('insertText', false, t.replace(/\s+/g, ' ')); }; a.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); a.blur(); } }; a.onblur = () => { a.innerHTML = marques(l); };
    z.addEventListener('focusin', () => bout(z, l)); $('.x', z).onclick = () => { E.lignes.splice(E.lignes.indexOf(l), 1); if (!E.lignes.length) { suivant(); return; } change(); releve(); }; });
  $('#bPlus').onclick = () => { E.lignes.push({ nom: '', d: null, moyenne: null, texte: '', doutes: [] }); releve(); $$('.l .nom', vue).pop().focus(); }; $('#bEnc').onclick = () => $('#fImage').click();
  if ($('#bCoul')) $('#bCoul').onclick = () => { E.coul = true; releve(); const b = $('.past', vue); if (b) b.focus(); };
  if ($('#bVoir')) $('#bVoir').onclick = () => { boite.className = 'large'; ouvrir(`<h2>La capture</h2><p class="doux">Elle est oubliée dès l’élève suivant.</p><div id="caps"></div><div class="pied"><button class="btn" data-ferme>Fermer</button></div>`); E.images.forEach(i => { const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; c.getContext('2d').drawImage(i, 0, 0); $('#caps').append(c); }); };
  if ($('#bEch')) $('#bEch').onclick = () => { E.lignes.forEach(l => { if (l.autres && l.autres.length) { const v = [...l.autres, l.moyenne]; l.moyenne = v.shift(); l.autres = v; l.moyDoute = false; } }); change(); releve(); };
}
/* ── La pastille d'une discipline ── R, J, V, B au clavier : elle se pose et on passe à la suivante */
const vieSco = l => l.d && l.d.pole === 'vie';
const pastille = l => vieSco(l) ? '<span></span>' : `<button type="button" class="past ${l.couleur ? 'c-' + l.couleur : ''}${l.coulDoute ? ' doute' : ''}" aria-haspopup="true" title="${l.couleur ? A.COULEURS[l.couleur] : 'Positionnement'}" aria-label="Positionnement en ${esc(l.nom || 'cette discipline')} : ${l.couleur ? A.COULEURS[l.couleur].toLowerCase() : 'aucun'}${l.coulDoute ? ', à vérifier' : ''}"><i>${l.couleur ? l.couleur.toUpperCase() : ''}</i></button>`;
function colorer(l, c, suite) { fermerCouleurs(); l.couleur = c || null; l.coulDoute = false; const i = E.lignes.indexOf(l); if (!E.lignes.some(x => x.couleur)) E.coul = true; change(); releve(); const B = $$('.l', vue).map(z => $('.past', z)), n = suite ? B.find((b, k) => b && k > i) || B[i] : B[i]; if (n) n.focus({ preventScroll: true }); }
const fermerCouleurs = () => { const m = $('.palette'); if (m) m.remove(); };
function choisirCouleur(b, l) {
  if (b.nextElementSibling && b.nextElementSibling.classList.contains('palette')) return fermerCouleurs(); fermerCouleurs(); const m = document.createElement('div'); m.className = 'palette'; m.setAttribute('role', 'group'); m.setAttribute('aria-label', 'Positionnement');
  m.innerHTML = [...Object.entries(A.COULEURS), ['', 'Aucune']].map(([k, t]) => `<button type="button" data-c="${k}" aria-pressed="${(l.couleur || '') === k}"><span class="rond ${k ? 'c-' + k : ''}"><i>${k.toUpperCase()}</i></span>${t}</button>`).join(''); b.after(m); if (m.getBoundingClientRect().bottom > innerHeight - 8) m.classList.add('haut-p');
  const L = $$('button', m); L.forEach(x => { x.onclick = () => colorer(l, x.dataset.c); }); (L.find(x => x.getAttribute('aria-pressed') === 'true') || L[0]).focus({ preventScroll: true });
  m.onkeydown = e => { const i = L.indexOf(document.activeElement), k = e.key.toLowerCase(); if (/^arrow(right|down)$/.test(k)) L[(i + 1) % 5].focus(); else if (/^arrow(left|up)$/.test(k)) L[(i + 4) % 5].focus(); else if (k === 'escape') { fermerCouleurs(); b.focus(); } else if (k.length === 1 && 'rjvb'.includes(k)) colorer(l, k); else return; e.preventDefault(); e.stopPropagation(); };
}
document.addEventListener('pointerdown', e => { if (!e.target.closest('.palette,.past')) fermerCouleurs(); }); document.addEventListener('focusin', e => { if (!e.target.closest('.palette,.past')) fermerCouleurs(); });
const compris = l => !l.texte || l.texte.length < 9 || A.analyser(l.texte, l.d).faits.length > 0;
function marques(l) {      // mots douteux en jaune, passages de la phrase choisie en violet
  let t = l.texte || '', ex = []; const p = E.ph[E.sel]; if (p) (p.sources || []).forEach(s => { if (s.l === l && s.e) ex.push(...s.e.split(' ; ')); }); const M = []; ex.forEach(x => { const k = t.indexOf(x); if (k >= 0) M.push([k, k + x.length, 'u']); }); (l.doutes || []).forEach(d => { const k = d.length > 1 || /\W/.test(d) ? t.indexOf(d) : t.search(new RegExp('(^|\\s)' + d.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(\\s|$)')); if (k >= 0) M.push([k, k + d.length + (t[k] === ' ' && d[0] !== ' ' ? 1 : 0), 'mark']); });
  const pts = [...new Set([0, t.length, ...M.flatMap(m => [m[0], m[1]])])].sort((a, b) => a - b); return pts.slice(0, -1).map((a, i) => { let s = esc(t.slice(a, pts[i + 1])); M.forEach(m => { if (m[0] <= a && m[1] >= pts[i + 1]) s = `<${m[2]}>${s}</${m[2]}>`; }); return s; }).join('');
}
function bout(z, l) { if (!l.img || $('.vue', z)) return; const im = E.images[l.img.n]; if (!im) return; const q = l.img.z, y0 = Math.max(0, Math.floor(q.y0) - 2), h = Math.min(im.height - y0, Math.ceil(q.y1 - q.y0) + 4), c = document.createElement('canvas'); if (h < 5) return; c.width = im.width; c.height = h; c.getContext('2d').drawImage(im, 0, y0, im.width, h, 0, 0, im.width, h); const d = document.createElement('div'); d.className = 'vue'; d.append(c); $('.app', z).after(d); }
function change() { clearTimeout(change.t); accorder(); ecrire(); feuille(); $$('.l', vue).forEach(z => { const l = E.lignes[+z.dataset.i], r = $('.rien', z); if (l && r) r.hidden = compris(l); }); }

/* ── Le texte ── */
const puce = (d, k, t, on, r) => `<button type="button" class="puce${r ? ' propose' : ''}" data-${d}="${k}" aria-pressed="${on}"${r ? ` title="Proposé : ${esc(r)}"` : ''}>${esc(t)}</button>`;
function feuille() {
  const z = $('.feuille', vue); if (!z) return; const P = E.plan, pm = P && P.mention, pg = P ? P.gardes : [];
  z.innerHTML = `<div class="haut"><h2>Appréciation générale</h2>${R.nommer ? `<input class="prenom" id="prenom" aria-label="Prénom" placeholder="Prénom" value="${esc(E.prenom)}" autocomplete="off">` : ''}<div class="seg" role="group" aria-label="Accord">${[['m', 'Il'], ['f', 'Elle'], ['n', 'Neutre']].map(([k, t]) => `<button data-acc="${k}" aria-pressed="${E.accord === k}">${t}</button>`).join('')}</div></div>
  <div class="papier"><div class="miroir" aria-hidden="true"></div><textarea id="texte" spellcheck="true" aria-label="Appréciation générale, modifiable"></textarea></div>
  <div class="ligne-c"><span class="dapres"></span><span class="compte"></span><button class="petit" id="bAnn" title="Annuler (${CTRL}+Z)" aria-label="Annuler" ${E.pile.length ? '' : 'disabled hidden'}>${ic('arrow-u-up-left')}</button></div>
  ${R.mentions ? `<div class="mentions"><div role="group" aria-label="Mention"><b>Mention</b><span>${Object.entries(A.MENTIONS).map(([k, t]) => puce('men', k, t, E.mention === k, pm && pm.k === k && pm.r)).join('')}</span></div><div role="group" aria-label="Mise en garde"><b>Mise en garde</b><span>${Object.entries(A.GARDES).map(([k, t]) => puce('gar', k, t[0], E.gardes.includes(k), (pg.find(g => g.k === k) || {}).r)).join('')}</span></div>${pm || pg.length ? `<p>${ic('lightbulb')}<span>${[pm && `<b>${A.MENTIONS[pm.k]}</b> : ${esc(pm.r)}`, ...pg.map(g => esc(g.r))].filter(Boolean).join(' &nbsp;·&nbsp; ')}</span></p>` : ''}</div>` : ''}
  <div class="boutons"><button class="b" id="bAutre">${ic('arrows-clockwise')}Autre version</button><button class="b" id="bCourt">${ic('arrows-in-line-horizontal')}Plus court</button><button class="b" id="bLong">${ic('arrows-out-line-horizontal')}Plus long</button><button class="b" id="bFerme" aria-pressed="${E.ton === 'f'}">${ic('megaphone-simple')}Plus ferme</button><button class="b" id="bEncou" aria-pressed="${E.ton === 'e'}">${ic('hand-heart')}Plus encourageant</button></div>
  <div class="finir"><button class="btn grand" id="bSuite">${ic('copy')}Copier, élève suivant <kbd>${CTRL} ↵</kbd></button><button class="btn clair" id="bCopie">${ic(E.copie ? 'check' : 'copy')}${E.copie ? 'Copié' : 'Copier'}</button></div>
  <div id="phrase"></div>`;
  const t = $('#texte'); t.value = texte(); taille(); miroir(); panneau(); relire();
  t.oninput = () => { saisie(t.value); if (texte() !== t.value) { E.ph = [{ cle: 'libre', p: { kind: 'ouv', vars: {}, prio: 10 }, s: t.value, g: '', sources: [], main: 1 }]; E.mention = ''; E.gardes = []; } taille(); miroir(); clearTimeout(t.p); t.p = setTimeout(panneau, 500); const b = $('#bCopie'); if (b.textContent !== 'Copier') b.innerHTML = ic('copy') + 'Copier'; $('#bAnn').hidden = $('#bAnn').disabled = false; };
  t.onclick = () => { if (t.selectionStart !== t.selectionEnd) return; choisir(t.selectionStart); }; t.onkeyup = e => { if (/^(Arrow|Home|End)/.test(e.key) && t.selectionStart === t.selectionEnd) choisir(t.selectionStart); };
  t.onmousemove = e => { const i = $$('.miroir > span', z).findIndex(s => [...s.getClientRects()].some(r => e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom)); if (i !== E.vise) { E.vise = i; viser(); } }; t.onmouseleave = () => { if (E.vise >= 0) { E.vise = -1; viser(); } };
  $$('[data-acc]', z).forEach(b => { b.onclick = () => { if (E.accord === b.dataset.acc) return; empiler(); E.accord = b.dataset.acc; E.choisi = true; ecrire(); feuille(); }; }); $$('[data-men]', z).forEach(b => { b.onclick = () => mentionner(b.dataset.men); }); $$('[data-gar]', z).forEach(b => { b.onclick = () => mentionner(b.dataset.gar, true); });
  if ($('#prenom')) $('#prenom').onchange = e => { E.prenom = e.target.value.trim(); ecrire(); feuille(); };
  $('#bAnn').onclick = annuler; $('#bAutre').onclick = autre; $('#bCourt').onclick = () => longueur(-1); $('#bLong').onclick = () => longueur(1); $('#bFerme').onclick = () => ton('f'); $('#bEncou').onclick = () => ton('e'); $('#bCopie').onclick = () => copier(false); $('#bSuite').onclick = () => copier(true);
}
function taille() { const t = $('#texte'); if (!t) return; t.style.height = '0'; t.style.height = Math.max(150, t.scrollHeight) + 'px'; const n = t.value.length, c = $('.compte', vue); c.textContent = n + ' / ' + R.limite; c.classList.toggle('trop', n > R.limite); }
addEventListener('resize', taille); if (document.fonts) document.fonts.ready.then(taille);
function miroir() {
  const m = $('.miroir', vue); if (!m) return; m.innerHTML = E.ph.map((p, i) => { let s = esc(p.s); if (i === E.sel && E.mot) s = esc(p.s.slice(0, E.mot.a)) + '<i>' + esc(p.s.slice(E.mot.a, E.mot.b)) + '</i>' + esc(p.s.slice(E.mot.b)); return `<span class="${i === E.sel ? 'pris' : ''}">${s}</span>`; }).join(' '); viser();
}
function viser() {
  const i = E.vise >= 0 ? E.vise : E.sel, p = E.ph[i], S = p ? (p.sources || []).filter(s => s.l) : []; $$('.miroir > span', vue).forEach((s, k) => s.classList.toggle('vise', k === E.vise && k !== E.sel));
  $$('.l', vue).forEach(z => z.classList.toggle('src', S.some(s => s.l === E.lignes[+z.dataset.i]))); const d = $('.dapres', vue); if (d) { const noms = [...new Set(S.map(s => s.l.nom || s.d))]; d.textContent = !p ? '' : noms.length ? 'D’après : ' + noms.join(', ') : p.main && !p.g ? 'Votre phrase' : 'Formule de conclusion'; d.title = d.textContent; }
}
function choisir(pos) { const i = phraseA(pos); if (i < 0) { E.sel = -1; E.mot = null; } else { const a = bornes()[i][0], m = A.synonymes(E.ph[i].s, pos - a, R.synonymes); E.sel = i; E.mot = m && m.mot.length > 2 ? m : null; } miroir(); panneau(); relire(); }
const relire = () => $$('.l', vue).forEach(z => { const l = E.lignes[+z.dataset.i], a = $('.app', z); if (l && document.activeElement !== a) a.innerHTML = marques(l); });
function panneau() {
  const z = $('#phrase'); if (!z) return; const p = E.ph[E.sel]; $('.feuille', vue).classList.toggle('choix-p', !!p);
  if (!p) { z.innerHTML = `<p class="aide">Cliquez sur une phrase pour la dire autrement, ou sur un mot pour ses synonymes. Vous pouvez aussi écrire directement.</p><p class="touches-l"><kbd>A</kbd> autre version &nbsp; <kbd>C</kbd> plus court &nbsp; <kbd>L</kbd> plus long &nbsp; <kbd>F</kbd> plus ferme &nbsp; <kbd>E</kbd> plus encourageant &nbsp; <kbd>←</kbd> <kbd>→</kbd> choisir une phrase</p>`; return; }
  const autres = E.ph.filter(x => x !== p).map(x => x.s), V = p.p && p.cle !== 'libre' && p.p.kind ? A.variantes(p.p, opts({ hasard: alea(E.graine + (p.tour || 0) * 101 + 5) }), autres, alea(E.graine + (p.tour || 0) * 77 + 9), 5, p.s) : []; E.V = V;
  const S = (p.sources || []).filter(s => s.l), M = E.mot;
  z.innerHTML = `<div class="phrase">${M ? `<h3>À la place de « ${esc(M.mot)} »</h3><div class="syn">${M.L.map((s, i) => `<button data-syn="${i}">${esc(s)}</button>`).join('') || '<span class="doux">Pas de synonyme sûr.</span>'}<form><input aria-label="Votre mot" placeholder="Votre mot" autocomplete="off"><button class="petit" title="Remplacer, et le proposer les prochaines fois">${ic('plus')}</button></form></div>` : ''}
  <h3>La même phrase, autrement<button class="petit" id="bEncore">${ic('arrows-clockwise')}D’autres</button></h3><div class="tours">${V.map((v, i) => `<button class="tour" data-v="${i}"><kbd>${i + 1}</kbd><span>${esc(v.s)}</span></button>`).join('') || '<p class="doux">Cette phrase est la vôtre.</p>'}</div>
  ${S.length ? `<ul class="sources">${S.slice(0, 7).map(s => `<li><b>${esc(s.l.nom || s.d)}${s.m != null ? ' (' + fr(s.m) + ')' : ''}</b>${s.e ? ' : ' + esc(s.e) : s.c && s.m == null ? ' : positionnement ' + A.COULEURS[s.c].toLowerCase() : ''}</li>`).join('')}${S.length > 7 ? `<li>et ${S.length - 7} autre${S.length > 8 ? 's' : ''} discipline${S.length > 8 ? 's' : ''}, à gauche</li>` : ''}</ul>` : ''}
  <div class="tete" style="margin:8px 0 0"><button class="petit" id="bOte">${ic('trash')}Retirer la phrase</button>${p.main && p.cle !== 'libre' ? `<button class="petit" id="bGarde">${ic('push-pin')}Garder ma tournure</button>` : ''}</div></div>`;
  if ($('#bEncore')) $('#bEncore').onclick = () => { p.tour = (p.tour || 0) + 1; panneau(); }; $$('[data-v]', z).forEach(b => { b.onclick = () => variante(+b.dataset.v); }); $$('[data-syn]', z).forEach(b => { b.onclick = () => mot(M.L[+b.dataset.syn]); });
  const f = $('form', z); if (f) f.onsubmit = e => { e.preventDefault(); const v = $('input', f).value.trim(); if (!v) return; const k = M.mot.toLowerCase(); R.synonymes[k] = [...new Set([v, ...(R.synonymes[k] || [])])].slice(0, 8); garder(); mot(v); };
  $('#bOte').onclick = () => { empiler(); E.ph.splice(E.sel, 1); E.sel = -1; E.mot = null; E.copie = false; feuille(); relire(); };
  if ($('#bGarde')) $('#bGarde').onclick = () => { let t = p.s; const v = p.p.vars; [['F', v.F], ['W', v.W], ['per', v.per]].forEach(([k, x]) => { if (x && !/[(/]/.test(x)) t = t.split(x).join('{' + k + '}'); }); if (!R.tournures.some(x => x.cle === p.cle && x.t === t)) R.tournures.push({ cle: p.cle, t, g: /\b(il|elle|lui|présente?|concentrée?|attentive?f?|fière?)\b/i.test(t.replace(/\bil (ne )?faut|\bil est (important|nécessaire|encore)/gi, '')) ? E.accord : 'n' }); garder(); dire('Gardée : elle sera proposée pour les prochains élèves.'); };
}
function variante(i) { const v = E.V && E.V[i], p = E.ph[E.sel]; if (!v || !p) return; empiler(); E.ph[E.sel] = { ...p, s: v.s, g: v.g, main: 0 }; E.mot = null; E.copie = false; const s = E.sel; feuille(); E.sel = s; miroir(); panneau(); relire(); }
function mot(s) { const p = E.ph[E.sel]; if (!p || !E.mot) return; empiler(); const n = A.remplacerMot(p.s, E.mot, s); E.ph[E.sel] = { ...p, s: n, main: 1 }; E.copie = false; const sel = E.sel; E.mot = null; feuille(); E.sel = sel; miroir(); panneau(); }

/* ═══ Boîtes ═══ */
function ouvrir(h) { boite.innerHTML = h; $$('[data-ferme]', boite).forEach(b => { b.onclick = () => boite.close(); }); if (!boite.open) boite.showModal(); boite.scrollTop = 0; }
boite.addEventListener('close', () => { boite.className = ''; });
function dlgTexte() { ouvrir(`<h2>Coller du texte</h2><p class="doux">Chaque discipline, puis son appréciation. Par exemple : « Mathématiques : 12,5 Bon trimestre. »</p><textarea id="zt" aria-label="Texte du bulletin"></textarea><div class="pied"><button class="btn clair" data-ferme>Fermer</button><button class="btn" id="zo">Lire ce texte</button></div>`); $('#zt').focus(); $('#zo').onclick = () => { if (duTexte($('#zt').value)) boite.close(); }; }
function dlgReglages() {
  const syn = Object.entries(R.synonymes);
  ouvrir(`<h2>Réglages</h2><label class="reg"><span>Limite de caractères<small>Celle de votre logiciel de bulletins.</small></span><input type="number" id="rL" min="120" max="1500" step="10" value="${R.limite}"></label>
  <label class="reg"><span>Longueur de départ</span><select id="rG" style="height:44px;border-radius:10px;padding:0 10px;background:#fff;border:1px solid #a59db1">${['Très courte', 'Courte', 'Moyenne', 'Longue', 'Complète'].map((t, i) => `<option value="${i}"${i === R.longueur ? ' selected' : ''}>${t}</option>`).join('')}</select></label>
  <label class="reg"><span>Utiliser le prénom<small>Sinon : « il », « elle », ou une phrase sans pronom. Le prénom n’est jamais gardé.</small></span><input type="checkbox" id="rP" ${R.nommer ? 'checked' : ''}></label>
  <label class="reg"><span>Mentions et mises en garde<small>Proposées sous le texte. Vous seul les choisissez.</small></span><input type="checkbox" id="rM" ${R.mentions ? 'checked' : ''}></label>
  <label class="reg"><span>Les ajouter au texte copié<small>À décocher si votre logiciel les demande à part.</small></span><input type="checkbox" id="rA" ${R.ajout ? 'checked' : ''}></label>
  <h3>Mes tournures</h3>${R.tournures.map((x, i) => `<div class="item"><span>${esc(x.t.replace(/\{F\}|\{W\}/g, '(disciplines)').replace(/\{per\}/g, 'trimestre'))}</span><button class="petit" data-ot="${i}" aria-label="Supprimer">${ic('trash')}</button></div>`).join('') || '<p class="doux">Modifiez une phrase, puis « Garder ma tournure » : elle sera proposée pour les autres élèves.</p>'}
  ${syn.length ? `<h3>Mes synonymes</h3>${syn.map(([k, v]) => `<div class="item"><span>${esc(k)} : ${esc(v.join(', '))}</span><button class="petit" data-os="${esc(k)}" aria-label="Supprimer">${ic('trash')}</button></div>`).join('')}` : ''}
  <div class="pied"><button class="btn" data-ferme>C’est bon</button></div>`);
  const appliquer = () => { garder(); if (E.lignes.length) { ecrire(); feuille(); } };
  $('#rL').onchange = e => { R.limite = Math.max(120, Math.min(1500, +e.target.value || 450)); e.target.value = R.limite; appliquer(); }; $('#rG').onchange = e => { R.longueur = E.longueur = +e.target.value; appliquer(); }; $('#rP').onchange = e => { R.nommer = e.target.checked; appliquer(); }; $('#rM').onchange = e => { R.mentions = e.target.checked; if (!R.mentions) { E.mention = ''; E.gardes = []; } appliquer(); }; $('#rA').onchange = e => { R.ajout = e.target.checked; appliquer(); };
  $$('[data-ot]', boite).forEach(b => { b.onclick = () => { R.tournures.splice(+b.dataset.ot, 1); garder(); dlgReglages(); }; }); $$('[data-os]', boite).forEach(b => { b.onclick = () => { delete R.synonymes[b.dataset.os]; garder(); dlgReglages(); }; });
}

/* ═══ Clavier ═══ */
addEventListener('keydown', ev => {
  if (boite.open) return; const c = ev.target.closest && ev.target.closest('input,textarea,select,[contenteditable]'), k = ev.key.toLowerCase(), cmd = ev.ctrlKey || ev.metaKey, go = f => { ev.preventDefault(); f(); }; if (!E.ph.length) return;
  if (cmd && ev.key === 'Enter') return go(() => copier(true)); if (cmd && k === 'z' && !ev.shiftKey && (!c || c.id === 'texte')) return go(annuler); if (ev.key === 'Escape') { if (c) c.blur(); else { E.sel = -1; E.mot = null; miroir(); panneau(); relire(); } return; }
  if (c || cmd || ev.altKey) return; if (k === 'a') go(autre); else if (k === 'c') go(() => longueur(-1)); else if (k === 'l') go(() => longueur(1)); else if (k === 'f') go(() => ton('f')); else if (k === 'e') go(() => ton('e'));
  else if (k === 'arrowright' || k === 'arrowleft') go(() => { const n = E.ph.length; E.sel = (E.sel + (k === 'arrowright' ? 1 : -1) + (E.sel < 0 && k === 'arrowleft' ? 1 : 0) + n) % n; E.mot = null; miroir(); panneau(); relire(); }); else if (/^[1-5]$/.test(k) && E.sel >= 0) go(() => variante(+k - 1));
});

const EXEMPLE = `Mathématiques : 9,1 Des difficultés, mais une vraie volonté de progresser. Il faut poursuivre les efforts.
Français : 14,8 Très bon trimestre. Élève sérieuse, belle participation.
Histoire-géographie : 14,2 Bon travail, participation active.
Anglais : 13,9 Bon trimestre. Attention aux bavardages.
Espagnol : 14,5 Très bon travail, élève dynamique.
Physique-chimie : 10,4 Ensemble moyen. Le travail doit être plus régulier.
SVT : 12,6 Bon trimestre malgré quelques bavardages.
Technologie : 13,5 Bon travail.
Arts plastiques : 16 Travail soigné et créatif.
EPS : 13 Bon trimestre, élève volontaire.`;

$('#bReg').innerHTML = ic('gear-six') + '<span>Réglages</span>'; $('#bAvant').innerHTML = ic('arrow-u-up-left') + '<span>Élève précédent</span>'; $('#bReg').setAttribute('aria-label', 'Réglages'); $('#bAvant').setAttribute('aria-label', 'Élève précédent'); $('#bReg').onclick = dlgReglages; $('#bAvant').onclick = precedent;
$('#sPer').onchange = e => { R.periode = e.target.value; garder(); if (E.lignes.length) { ecrire(); feuille(); } };
lire().then(r => { if (r) Object.assign(R, r); $('#sPer').value = R.periode; E = vierge(); rendre(); });
})();
