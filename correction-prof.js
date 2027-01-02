/* ══════════════════════════════════════════════════════════════════════
   CORRIGER UN TEST : correction-prof.html (onglet « Outils » de Mon espace)
   Une copie à la fois : une couleur par compétence (rouge, jaune, vert, bleu), puis des remarques écrites une seule fois.
   On en tire : le tableau de la classe, les erreurs à reprendre au tableau, des groupes pour l'AP,
   un petit mot par copie, et les fiches à refaire, envoyées à l'outil Étiquettes.

   VIE PRIVÉE. Rien n'est envoyé en ligne. Tout est rangé dans ce navigateur (IndexedDB « mel-corrections »).
   Jamais localStorage : « Changer d'appareil » (transfert.js) le copie sur Internet.
   Lus sans jamais être modifiés : les classes de Mon espace (espace-cadre.js) et les tests de « Créer un test » (IndexedDB « mel-tests »).
   Étiquettes : un paquet est déposé à part (clé « recu » de « mel_etiquettes »), et c'est etiquettes-prof.html qui le range.
   ══════════════════════════════════════════════════════════════════════ */
(function () {
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], ic = window.icone;
const esc = t => String(t ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const norm = t => String(t ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/œ/g, 'oe').replace(/[^a-z0-9]+/g, ' ').trim();
const ident = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7), copier = x => JSON.parse(JSON.stringify(x)), pl = n => n > 1 ? 's' : '';
const COUL = { r: 'Rouge', j: 'Jaune', v: 'Vert', b: 'Bleu' }, ORDRE = 'rjvb', fragile = c => c === 'r' || c === 'j';
const carre = (c, mini) => `<i class="k${mini ? ' mini' : ''}${c ? ' c-' + c : ''}" style="font-style:normal" title="${COUL[c] || 'Pas encore de couleur'}">${c ? c.toUpperCase() : ''}</i>`;
const boite = $('#boite'), vueEl = $('#vue');
let finDire; const dire = (t, ms = 2600) => { const z = $('#toast'); z.textContent = t; z.classList.add('vu'); clearTimeout(finDire); finDire = setTimeout(() => z.classList.remove('vu'), ms); };

/* ═══ Les fiches du site (data.js) et leur code court, le même que sur les étiquettes ═══ */
const FICHES = (() => {
  const DC = window.dataChapitres || {}, L = [], vus = new Set();
  Object.keys(window.niveaux || {}).forEach(n => window.niveaux[n].chaps.forEach(c => { const d = DC[n + ':' + c]; if (d) [['exercices', 'Exercices'], ['exerciseurs', 'Exerciseur'], ['lecon', 'Leçon']].forEach(([t, type]) => (d[t] || []).forEach(f => { const k = n + f.url; if (!f.url || /^[a-z]+:/i.test(f.url) || vus.has(k)) return; vus.add(k); L.push({ n: f.n, url: f.url, niv: n, chap: c, type }); })); }));
  return L;
})();
const fiche = u => FICHES.find(f => f.url === u), court = n => n.replace(/^(Exercices?|Leçon|Activité|Feuille n°\d+|Chapitre n°\d+)\s*[–—:-]\s*/i, '').replace(/\s*[–—-]\s*Exerciseur.*$/i, '');
const nomF = u => { const f = fiche(u); return f ? court(f.n) : ''; };
function codeF(url) {
  let m = /^(6eme|5eme|4eme|3eme|2nde|1ere)_ch(\d+)_(exercice|exerciseur|lecon)(\d+)\.html$/.exec(url); const N = { '6eme': 6, '5eme': 5, '4eme': 4, '3eme': 3, '2nde': 2, '1ere': 1 };
  if (m) return N[m[1]] + m[2] + { exercice: 'E', exerciseur: 'X', lecon: 'L' }[m[3]] + m[4];
  if ((m = /^(6eme|5eme|4eme|3eme|2nde|1ere)lestarter(\d+)\.html$/.exec(url))) return N[m[1]] + 'S' + m[2];
  let h = 2166136261, s = 'Z'; for (const c of url) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  const A = '23456789ABCDEFGHJKMNPQRSTUVWXYZ'; for (let i = 0; i < 4; i++) { s += A[h % A.length]; h = Math.floor(h / A.length); } return s;
}
const NIVEAUX = Object.entries(window.niveaux || {}).map(([k, v]) => [k, (v.title || v.label || k).split(' — ')[0]]), nomNiv = k => (NIVEAUX.find(n => n[0] === k) || ['', ''])[1];
const nivDe = nom => { const m = /^\s*([3-6])/.exec(nom || ''); return m ? m[1] + 'eme' : ''; };

/* ═══ Mémoire ═══ */
const attendre = r => new Promise((ok, non) => { r.onsuccess = () => ok(r.result); r.onerror = () => non(r.error); });
const fin = t => new Promise((ok, non) => { t.oncomplete = () => ok(); t.onerror = t.onabort = () => non(t.error); });
const BD = new Promise((ok, non) => { const r = indexedDB.open('mel-corrections', 1); r.onupgradeneeded = () => { r.result.createObjectStore('docs', { keyPath: 'id' }); r.result.createObjectStore('reglages'); }; r.onsuccess = () => ok(r.result); r.onerror = () => non(r.error); });
BD.catch(() => {});
/* La base d'un autre outil : ouverte pour lire, jamais créée, refermée aussitôt. */
async function ailleurs(nom, f) {
  const b = await new Promise(ok => { const r = indexedDB.open(nom); let neuve = false; r.onupgradeneeded = () => { neuve = true; r.transaction.abort(); }; r.onsuccess = () => neuve ? ok(null) : ok(r.result); r.onerror = e => { e.preventDefault(); ok(null); }; r.onblocked = () => ok(null); });
  if (!b) return null; try { return await f(b); } catch (e) { return null; } finally { b.close(); }
}
const canal = typeof BroadcastChannel === 'function' ? new BroadcastChannel('mel-corrections') : null;
let souciM = false;
const souciMemoire = () => { if (!souciM) { souciM = true; dire('Ce navigateur refuse d’enregistrer (navigation privée ?). Votre correction serait perdue à la fermeture.', 9000); } };
const tousDocs = async () => attendre((await BD).transaction('docs').objectStore('docs').getAll());
async function poserDoc(d) { const t = (await BD).transaction('docs', 'readwrite'); t.objectStore('docs').put(copier(d)); return fin(t); }
const reglage = async k => attendre((await BD).transaction('reglages').objectStore('reglages').get(k));
async function poserReglage(k, v) { const t = (await BD).transaction('reglages', 'readwrite'); t.objectStore('reglages').put(v, k); return fin(t); }
function garder() { D.maj = Date.now(); poserDoc(D).then(() => { if (canal) canal.postMessage({ id: D.id }); recopier(); }, souciMemoire); }

/* ── Recopie automatique dans le dossier choisi à l'onglet Sauvegarde de Mon espace (espace-prof-secours.js), à côté de la liste des noms.
   Ce qu'un autre ordinateur y a écrit est repris d'abord ; entre deux versions, la plus récente gagne. ── */
const FICHIER = 'espace-prof-corrections.json'; let minuteur, dossier = '';
const recopier = () => { clearTimeout(minuteur); minuteur = setTimeout(() => synchroniser().catch(e => console.warn('Recopie des corrections', e)), 2500); };
const dansFichier = async () => JSON.stringify({ corrections: 1, docs: (await tousDocs()).filter(d => !d.ex), supprimes: await reglage('supprimes') || {}, classes: CLASSES });
async function synchroniser() {
  const R = await ailleurs('mel_espace_prof', b => attendre(b.transaction('reglages').objectStore('reglages').get('auto'))), h = R && R.h; dossier = '';
  if (!h || !h.queryPermission || await h.queryPermission({ mode: 'readwrite' }) !== 'granted') return false;
  const faire = async () => {
    let t = ''; try { t = await (await (await h.getFileHandle(FICHIER)).getFile()).text(); } catch (e) { if (e.name !== 'NotFoundError') throw e; }
    if (t) { let o = null; try { o = JSON.parse(t); } catch (e) {} if (o) await reprendre(o, false); }
    const n = await dansFichier(); if (n !== t && (JSON.parse(n).docs.length || t)) { const f = await (await h.getFileHandle(FICHIER, { create: true })).createWritable(); await f.write(n); await f.close(); }
    dossier = R.nom || 'choisi'; return true;
  };
  return navigator.locks ? navigator.locks.request('mel_corrections_fichier', faire) : faire();
}
const T = (x, n = 200) => String(x ?? '').replace(/[\u0000-\u0009\u000b-\u001f]/g, ' ').slice(0, n), I = x => String(x ?? '').replace(/[^\w-]/g, '').slice(0, 40);
function propre(d) {
  const o = { id: I(d.id), v: 1, cl: { id: I(d.cl && d.cl.id), nom: T(d.cl && d.cl.nom, 40) }, test: { src: I(d.test && d.test.src), nom: T(d.test && d.test.nom, 90), niv: I(d.test && d.test.niv), sugg: ((d.test || {}).sugg || []).map(String).filter(fiche) }, comps: (d.comps || []).map(c => ({ id: I(c.id), n: T(c.n, 70), p: T(c.p, 20) })), rem: (d.rem || []).map(r => ({ id: I(r.id), t: T(r.t), c: I(r.c), u: fiche(r.u) ? r.u : '', bien: !!r.bien })), ids: (d.ids || []).map(e => ({ id: I(e.id), nom: T(e.nom, 40) })), cop: {}, grp: null, ordre: d.ordre === 'pile' ? 'pile' : 'liste', cree: +d.cree || Date.now(), maj: +d.maj || 0 };
  Object.entries(d.cop || {}).forEach(([k, c]) => { const x = { k: {}, r: (c.r || []).map(I).filter(i => o.rem.some(r => r.id === i)), e: c.e === 'abs' || c.e === 'nr' ? c.e : '', m: T(c.m, 400) }; o.comps.forEach(q => { const v = (c.k || {})[q.id]; if (COUL[v]) x.k[q.id] = v; }); if (Array.isArray(c.fi)) x.fi = c.fi.map(String).filter(fiche).slice(0, 2); o.cop[I(k)] = x; });
  if (d.grp && Array.isArray(d.grp.g)) o.grp = { n: Math.min(4, Math.max(2, +d.grp.n || 3)), g: d.grp.g.slice(0, 4).map(g => ({ t: T(g.t, 90), c: I(g.c), u: (g.u || []).map(String).filter(fiche).slice(0, 4) })), a: Object.fromEntries(Object.entries(d.grp.a || {}).map(([k, v]) => [I(k), +v]).filter(x => x[1] >= 0 && x[1] < 4)) };
  return o;
}
async function reprendre(o, main) {
  if (!o || o.corrections !== 1 || !Array.isArray(o.docs)) throw new Error('Ce fichier n’est pas une sauvegarde de « Corriger un test ».');
  const ici = await tousDocs(), S = await reglage('supprimes') || {}; let n = 0, moi = false;
  for (const d of o.docs.map(propre)) { const a = ici.find(x => x.id === d.id); if (!d.id || !d.comps.length || (a && a.maj >= d.maj) || (!main && S[d.id])) continue; delete S[d.id]; await poserDoc(d); n++; if (D && D.id === d.id) { D = d; moi = true; } }
  if (!main) for (const [id, le] of Object.entries(o.supprimes || {})) { const a = ici.find(x => x.id === id); S[I(id)] = +le; if (a && a.maj < +le && !(D && D.id === id)) { const t = (await BD).transaction('docs', 'readwrite'); t.objectStore('docs').delete(id); await fin(t); n++; } }
  await poserReglage('supprimes', S);
  const avant = CLASSES.length; (o.classes || []).forEach(c => { if (c && I(c.id) && !CLASSES.some(x => x.id === c.id)) CLASSES.push({ id: I(c.id), nom: T(c.nom, 20), eleves: (c.eleves || []).map(e => ({ id: I(e.id), nom: T(e.nom, 40) })) }); }); if (CLASSES.length > avant) await poserReglage('classes', CLASSES);
  if (n && (moi || !D)) { if (!D) await chargerAccueil(); rendre(); } return n;
}

/* ═══ Les classes : celles de Mon espace, sinon celles collées à la main (ici ou dans Étiquettes) ═══ */
const HOTE = window.MelCadre && window.MelCadre.listes ? window.MelCadre : null;
let DEHORS = null, OUVERTE = '', CLASSES = [], ETIQ = [];
const lesClasses = () => { const A = DEHORS || [], B = [...CLASSES, ...ETIQ.filter(c => !CLASSES.some(x => x.id === c.id))]; return [...A, ...B.filter(c => !A.some(d => norm(d.nom) === norm(c.nom)))]; };
/* « Adam D. », comme dans Étiquettes : c'est ce nom court qui est gardé et imprimé. */
function recevoir(C, ouverte) {
  const avant = JSON.stringify(DEHORS); OUVERTE = ouverte || '';
  DEHORS = C && C.map(c => { const V = new Map(); let sans = 0; return { id: c.id, nom: c.nom, eleves: c.eleves.map(e => { let n = (e.prenom ? e.prenom + (e.nom ? ' ' + e.nom[0].toUpperCase() + '.' : '') : e.nom || 'Élève sans nom ' + ++sans).slice(0, 30); const k = (V.get(n) || 0) + 1; V.set(n, k); return { id: e.id, nom: k > 1 ? n + ' ' + k : n, long: e.nom && e.prenom ? e.nom.toUpperCase() + ' ' + e.prenom : n }; }) }; });
  if (!pret || JSON.stringify(DEHORS) === avant) return; if (D) { rattacher(); if (!eleves().some(e => e.id === qui)) qui = premier(); } if (!/^(INPUT|TEXTAREA)$/.test((document.activeElement || {}).tagName)) rendre();
}
function lireNoms(t) {
  const V = new Map();
  return t.split(/\r?\n/).map(l => l.replace(/[\t;]+/g, ' ').replace(/^\s*\d+[.)\s-]+/, '').replace(/\s+/g, ' ').trim()).filter(Boolean).map(l => {
    const M0 = l.split(' '), M = M0.length > 1 ? M0.filter(m => m.length > 1) : M0, maj = M.filter(m => m.length > 1 && m === m.toUpperCase() && /[A-ZÀ-Þ]/.test(m)), pre = M.filter(m => !maj.includes(m));
    const n = (maj.length && pre.length ? pre.join(' ') + ' ' + maj[0][0] + '.' : l).slice(0, 30), k = (V.get(n) || 0) + 1; V.set(n, k); return k > 1 ? n + ' ' + k : n;
  });
}

/* ═══ Les tests de « Créer un test » ═══ */
const COMP = ['Chercher', 'Modéliser', 'Représenter', 'Raisonner', 'Calculer', 'Communiquer', 'Calculer sans calculatrice'];
const texteDe = j => !j ? '' : j.text || (j.content || []).map(texteDe).join('');
function lireTest(d) {
  const C = d.A && d.A.content || [], comps = [], notions = [], noms = [], starters = []; let titre = '';
  const bande = C[0] && C[0].type === 'bande';
  (function va(L, part) { L.forEach(j => {
    if (!titre && /^(exo|heading|paragraph)$/.test(j.type)) titre = texteDe(j).trim();
    if (j.type === 'comp') ((j.attrs || {}).l || ['Raisonner']).forEach(n => { if (!comps.some(c => c.n === n && c.p === part)) comps.push({ n, p: part }); });
    if (j.type === 'question' && j.attrs) { if (j.attrs.notion) notions.push(j.attrs.notion); const m = /^Fiche : (.+)$/.exec(j.attrs.src || ''); if (m) noms.push(m[1]); }
    const s = /Starter n°\s*(\d+)/i.exec(j.type === 'exo' ? texteDe(j) : (j.attrs || {}).src || ''); if (s) starters.push(s[1]);
    va(j.content || [], j.type === 'bande' ? 'partie 1' : part);
  }); })(C, bande ? 'partie 2' : '');
  const nom = titre.replace(/\s*\(calculatrice.*$/, '').replace(/\s*:\s*partie \d+$/, '') || 'Sans titre', niv = d.classe || '';
  if (new Set(comps.map(c => c.n)).size === comps.length && comps.length < 2) comps.forEach(c => { c.p = ''; });
  return { id: d.id, nom, niv, maj: d.maj, comps, notions, noms, starters };
}
/* Les fiches qui vont avec le test : d'après ses questions, puis son titre */
function suggestions(t) {
  const U = [], plus = u => { if (u && fiche(u) && !U.includes(u)) U.push(u); }, N = window.MelNotions;
  (t.notions || []).forEach(id => { if (!N || !N.liste[id]) return; const L = N.liens(id), x = L.find(l => l.fiches.some(f => (fiche(f.url) || {}).niv === t.niv)) || L[0]; if (x) x.fiches.forEach(f => plus(f.url)); });
  (t.noms || []).forEach(n => { const f = FICHES.find(f => f.n === n && f.niv === t.niv) || FICHES.find(f => f.n === n); if (f) plus(f.url); });
  const mots = norm(t.nom).split(' ').filter(m => m.length > 4 && !/^(test|controle|partie|theoreme|evaluation|interrogation)$/.test(m)), R = m => m.replace(/(s|x|e|es)$/, '');
  if (mots.length) { const C = [...new Set(FICHES.filter(f => f.niv === t.niv).map(f => f.chap))].filter(c => mots.some(m => norm(c).split(' ').some(k => R(k) === R(m)))); C.slice(0, 2).forEach(c => FICHES.filter(f => f.niv === t.niv && f.chap === c && f.type !== 'Leçon' && /_ex/.test(f.url)).forEach(f => plus(f.url))); }
  (t.starters || []).forEach(n => plus(t.niv + 'lestarter' + n + '.html'));
  return U.slice(0, 9);
}
const redaction = () => 'laredaction.html', enonce = niv => (FICHES.find(f => f.niv === niv && /^decoder-un-enonce/.test(f.url)) || {}).url || '';
const TOUTES_PRETES = niv => [['Conclus par une phrase réponse.', redaction(), 0, 'Communiquer'], ['Dis ce que tu fais avant de calculer.', redaction(), 0, 'Communiquer'], ['Relis l’énoncé : ce n’est pas ce qui est demandé.', enonce(niv), 0, 'Chercher'], ['N’oublie pas l’unité.', '', 0, 'Communiquer'], ['Erreur de calcul : vérifie à la fin.', '', 0, 'Calculer'], ['Très belle rédaction.', '', 1, 'Communiquer'], ['Raisonnement clair et complet.', '', 1, 'Raisonner']];

/* ═══ La correction ouverte ═══ */
let D = null, V = 'accueil', qui = '', viseC = '', pile = [], DOCS = [], TESTS = [], N = null, pret = false, lier = '', tri = '', voirQui = false, pris = '', opt = { coul: true, fiches: false };
const vierge = () => ({ k: {}, r: [], e: '', m: '' }), cop = id => D.cop[id] || { k: {}, r: [], e: '', m: '' }, modif = id => D.cop[id] || (D.cop[id] = vierge());
const rem = id => D.rem.find(r => r.id === id), comp = id => D.comps.find(c => c.id === id);
const nomC = c => esc(c.n) + (c.p && D.comps.some(x => x !== c && x.n === c.n) ? ` <small>(${esc(c.p)})</small>` : ''), nomCt = c => c.n + (c.p && D.comps.some(x => x !== c && x.n === c.n) ? ` (${c.p})` : '');
const etat = id => { const c = D.cop[id]; if (!c) return ''; if (c.e) return c.e; const n = D.comps.filter(q => c.k[q.id]).length; return n === D.comps.length ? 'ok' : n || c.r.length || c.m ? 'encours' : ''; };
const faite = id => /^(ok|abs|nr)$/.test(etat(id));
const live = () => lesClasses().find(c => c.id === D.cl.id);
function eleves() { const L = !D.ex && live(); if (!L) return D.ids; const s = new Set(L.eleves.map(e => e.id)); return [...L.eleves, ...D.ids.filter(e => !s.has(e.id) && etat(e.id))]; }
/* La liste a changé depuis : nom corrigé, ou nouveau code donné à un élève (sa copie le suit). */
function rattacher() {
  const L = !D.ex && live(); if (!L) return; const s = new Set(L.eleves.map(e => e.id)); let ch = false;
  D.ids.filter(e => !s.has(e.id) && D.cop[e.id]).forEach(e => { const m = L.eleves.filter(x => x.nom === e.nom && !D.ids.some(y => y.id === x.id)); if (m.length !== 1) return; D.cop[m[0].id] = D.cop[e.id]; delete D.cop[e.id]; if (D.grp && e.id in D.grp.a) { D.grp.a[m[0].id] = D.grp.a[e.id]; delete D.grp.a[e.id]; } ch = true; });
  const ids = eleves().map(e => ({ id: e.id, nom: e.nom })); if (ch || JSON.stringify(ids) !== JSON.stringify(D.ids) || D.cl.nom !== L.nom) { D.ids = ids; D.cl.nom = L.nom; garder(); }
}
const long = e => e.long || e.nom;
const premier = () => { const E = eleves(); return (E.find(e => !faite(e.id)) || E[0] || {}).id || ''; };
const corriges = () => eleves().filter(e => etat(e.id) === 'ok' || etat(e.id) === 'encours');
const prochaine = id => (D.comps.find(c => !cop(id).k[c.id]) || {}).id || '';
function ouvrir(d, v) { D = d; pile = []; lier = ''; tri = ''; pris = ''; rattacher(); qui = premier(); viseC = prochaine(qui); V = v || 'corriger'; rendre(); scrollTo(0, 0); }

/* ═══ Accueil ═══ */
async function chargerAccueil() {
  DOCS = (await tousDocs().catch(() => { souciMemoire(); return []; })).sort((a, b) => b.maj - a.maj);
  TESTS = (await ailleurs('mel-tests', b => attendre(b.transaction('docs').objectStore('docs').getAll())) || []).sort((a, b) => b.maj - a.maj).map(d => { try { return lireTest(d); } catch (e) { return null; } }).filter(t => t && t.comps.length);
  ETIQ = ((await ailleurs('mel_etiquettes', b => attendre(b.transaction('etat').objectStore('etat').get('tout')))) || {}).classes || [];
}
function neuf() {
  const C = lesClasses(), der = TESTS[0] && !DOCS.some(d => d.test.src === TESTS[0].id) ? TESTS[0].niv : '', ou = C.find(c => c.id === OUVERTE), cl = ou && (!der || nivDe(ou.nom) === der) ? ou : C.find(c => der && nivDe(c.nom) === der) || ou || C[0]; N = { cl: cl ? cl.id : '', t: '', nom: '', comps: [], rem: '', tous: false };
  const niv = cl ? nivDe(cl.nom) : '', t = TESTS.find(t => t.niv === niv) || TESTS[0]; choisirTest(t ? t.id : 'autre');
}
function choisirTest(id) { const t = TESTS.find(x => x.id === id); N.t = t ? t.id : 'autre'; N.comps = t ? copier(t.comps) : []; const d = DOCS.find(d => t && d.test.src === t.id && d.rem.length && !d.ex); N.rem = d ? d.id : ''; }
function vueAccueil() {
  if (!N) neuf();
  const L = DOCS, C = lesClasses(), plus = C.length && L.length;
  const carteDoc = d => { const n = d.ids.length, f = d.ids.filter(e => { const c = d.cop[e.id]; return c && (c.e || d.comps.every(q => c.k[q.id])); }).length; return `<div class="test"><button class="va" data-a="ouvrir" data-k="${d.id}"><b>${esc(d.cl.nom)} · ${esc(d.test.nom)}</b><span>${f === n && n ? 'Toutes les copies sont corrigées' : `${f} copie${pl(f)} sur ${n}`}</span><i class="jauge"><i style="width:${n ? 100 * f / n : 0}%"></i></i></button><button class="rond" data-a="supprimer" data-k="${d.id}" aria-label="Supprimer la correction ${esc(d.cl.nom)}, ${esc(d.test.nom)}" title="Supprimer">${ic('trash')}</button></div>`; };
  const V5 = N.tous ? TESTS : TESTS.slice(0, 5); if (N.t !== 'autre' && !V5.some(t => t.id === N.t)) { const t = TESTS.find(t => t.id === N.t); if (t) V5.push(t); }
  const reste = [...COMP].filter(k => !N.comps.some(c => c.n === k)), vieux = DOCS.filter(d => d.rem.length && !d.ex).slice(0, 4);
  return `<div class="accueil${L.length ? '' : ' une'}">${L.length ? `<section><h2>Mes corrections</h2><div class="encours">${L.map(carteDoc).join('')}</div>${garde()}</section>` : ''}
  <section class="carte"><h2>${L.length ? 'Corriger un autre test' : 'Quel test corrigez-vous ?'}</h2>
    ${HOTE && !DEHORS ? '<p class="doux">Chargement de vos classes…</p>' : `<div class="etape" style="margin-top:0"><h3>La classe</h3><div class="choix">${C.map(c => `<button class="puce" data-a="ncl" data-k="${c.id}" aria-pressed="${N.cl === c.id}">${esc(c.nom)}</button>`).join('')}${HOTE ? '' : `<button class="puce vide" data-a="nclasse">${ic('plus')}${C.length ? 'Autre classe' : 'Ajouter une classe'}</button>`}</div>${HOTE && !C.length ? '<p class="doux">Créez d’abord votre classe dans l’onglet Élèves : elle apparaîtra ici.</p>' : ''}</div>
    <div class="etape"><h3>Le test</h3><div class="tests">${V5.map(t => `<button class="opt" data-a="ntest" data-k="${t.id}" aria-pressed="${N.t === t.id}"><b>${esc(t.nom)}</b><span>${esc(nomNiv(t.niv))}</span></button>`).join('')}<button class="opt" data-a="ntest" data-k="autre" aria-pressed="${N.t === 'autre'}"><b>${TESTS.length ? 'Un autre test' : 'Écrire son titre'}</b>${TESTS.length ? '<span>fait ailleurs</span>' : ''}</button></div>${!N.tous && TESTS.length > V5.length ? `<button class="lien" data-a="ntous">Voir mes ${TESTS.length} tests</button>` : ''}${N.t === 'autre' ? `<div class="saisie"><label class="sr" for="ntitre">Titre du test</label><input class="champ" id="ntitre" maxlength="70" placeholder="ex. Test Pythagore n°2" value="${esc(N.nom)}"></div>` : ''}</div>
    <div class="etape"><h3>Les compétences, dans l’ordre de la copie</h3><div class="choix">${N.comps.map((c, i) => `<button class="puce" aria-pressed="true" data-a="noter" data-k="${i}" aria-label="Enlever ${esc(c.n)}">${esc(c.n)}${c.p ? `, ${esc(c.p)}` : ''} ${ic('x')}</button>`).join('')}${reste.map(k => `<button class="puce vide" data-a="nplus" data-k="${esc(k)}">${ic('plus')}${esc(k)}</button>`).join('')}</div><form class="saisie" data-f="ncomp"><label class="sr" for="ncomp">Autre compétence</label><input class="champ" id="ncomp" maxlength="70" placeholder="Une autre compétence"><button class="btn clair">Ajouter</button></form></div>
    ${vieux.length ? `<div class="etape"><h3>Reprendre les remarques de…</h3><div class="choix">${vieux.map(d => `<button class="puce" data-a="nrem" data-k="${d.id}" aria-pressed="${N.rem === d.id}">${esc(d.cl.nom)} · ${esc(d.test.nom)} (${d.rem.length})</button>`).join('')}</div></div>` : ''}
    <div class="fin"><button class="btn" data-a="commencer" ${N.cl && N.comps.length ? '' : 'disabled'}>Commencer ${ic('arrow-right')}</button>${L.some(d => d.ex) ? '' : '<button class="lien" data-a="exemple">Essayer avec une classe inventée</button>'}</div>`}${L.length ? '' : garde()}</section></div>`;
}
const garde = () => `<div class="garde"><p>Tout reste sur cet ordinateur.${dossier ? ` Recopié tout seul dans votre dossier « ${esc(dossier)} ».` : ''}</p>${DOCS.some(d => !d.ex) ? '<button class="lien" data-a="sauver">Télécharger une sauvegarde</button>' : ''}<button class="lien" data-a="restaurer">Ouvrir une sauvegarde</button></div>`;
function commencer() {
  const c = lesClasses().find(c => c.id === N.cl), t = TESTS.find(t => t.id === N.t), nom = t ? t.nom : N.nom.trim(); if (!nom) { dire('Écrivez le titre du test.'); return $('#ntitre').focus(); }
  const niv = (t && t.niv) || nivDe(c.nom), comps = N.comps.map(c => ({ id: ident(), n: c.n, p: c.p || '' })), v = DOCS.find(d => d.id === N.rem);
  const r = v ? v.rem.map(r => { const a = v.comps.find(c => c.id === r.c), b = a && (comps.find(c => c.n === a.n && c.p === a.p) || comps.find(c => c.n === a.n)); return { ...r, id: ident(), c: b ? b.id : '' }; }) : [];
  const d = { id: ident(), v: 1, cl: { id: c.id, nom: c.nom }, test: { src: t ? t.id : '', nom, niv, sugg: suggestions(t ? { ...t, niv } : { nom, niv }) }, comps, rem: r, ids: c.eleves.map(e => ({ id: e.id, nom: e.nom })), cop: {}, grp: null, ordre: 'liste', cree: Date.now(), maj: 0 };
  N = null; ouvrir(d); garder(); if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
}

/* ═══ Corriger : une copie à la fois ═══ */
const empiler = () => { pile.push({ qui, c: D.cop[qui] ? copier(D.cop[qui]) : null, viseC }); if (pile.length > 80) pile.shift(); };
function annuler() { const p = pile.pop(); if (!p) return dire('Rien à annuler.'); qui = p.qui; if (p.c) D.cop[qui] = { ...p.c, r: p.c.r.filter(rem) }; else delete D.cop[qui]; viseC = p.viseC; garder(); rendre(); }
function colorer(k, cid, tout) {
  cid = cid || viseC; if (!cid) return dire('Toutes les couleurs sont mises. Retour arrière pour en changer une.');
  empiler(); const c = modif(qui); c.e = ''; if (tout) D.comps.forEach(q => { if (!c.k[q.id]) c.k[q.id] = k; }); else if (c.k[cid] === k && !viseC) delete c.k[cid]; else c.k[cid] = k;
  viseC = prochaine(qui); garder(); rendre();
}
function effacer() { const c = cop(qui), L = D.comps.filter(q => c.k[q.id]); if (!L.length) return; empiler(); const q = viseC && c.k[viseC] ? viseC : L[L.length - 1].id; delete modif(qui).k[q]; viseC = q; garder(); rendre(); }
function cocher(id) { empiler(); const c = modif(qui), i = c.r.indexOf(id); c.e = ''; if (i < 0) c.r.push(id); else c.r.splice(i, 1); delete c.fi; garder(); rendre(); }
function aller(id) { if (!id) return; qui = id; viseC = prochaine(id); lier = ''; rendre(); if (innerWidth <= 760) scrollTo(0, 0); }
function voisin(k) { const E = eleves(), i = E.findIndex(e => e.id === qui); aller((E[i + k] || {}).id); }
function suivante() {
  const E = eleves(), i = E.findIndex(e => e.id === qui); if (E.every(e => faite(e.id))) { V = 'classe'; return rendre(); }
  if (etat(qui) === 'encours') { const q = D.comps.filter(c => !cop(qui).k[c.id]); if (q.length) dire(`${E[i].nom} : il reste ${q.map(c => c.n).join(', ')}.`); }
  const n = [...E.slice(i + 1), ...E.slice(0, i)].find(e => !faite(e.id)); if (!n) return etat(qui) === 'encours' ? null : rendre();
  if (D.ordre === 'pile') { lier = ''; rendre(); return chercherEleve(true); } aller(n.id);
}
function sans(e) { empiler(); const c = modif(qui); if (c.e === e) { c.e = ''; garder(); return rendre(); } c.e = e; garder(); const E = eleves(), nom = E.find(x => x.id === qui).nom; if (E.every(x => faite(x.id))) rendre(); else suivante(); dire(`${nom} : ${e === 'abs' ? 'absent' : 'copie non rendue'}.`); }
const ligneE = e => { const s = etat(e.id), c = cop(e.id); return s === 'abs' ? 'absent' : s === 'nr' ? 'non rendue' : D.comps.some(q => c.k[q.id]) ? D.comps.map(q => `<i class="${c.k[q.id] ? 'c-' + c.k[q.id] : ''}"></i>`).join('') : ''; };
/* Trouver une copie : quelques lettres suffisent ; dès qu'il ne reste qu'un nom, sa copie s'ouvre. */
let sourd = 0;
function chercherEleve(reste) {
  const E = eleves(); dlg(`<h2>${reste ? 'À qui est la copie suivante ?' : 'Quelle copie ?'}</h2><label class="sr" for="qe">Premières lettres du nom</label><input class="champ" id="qe" autocomplete="off" placeholder="Premières lettres du nom ou du prénom"><div class="res" id="re"></div>`);
  const q = $('#qe'), voir = () => { const m = norm(q.value), L = E.filter(e => (!reste || m || !faite(e.id)) && (!m || norm(long(e)).split(' ').some((_, i, M) => M.slice(i).join(' ').startsWith(m)))), R = reste ? [...L.filter(e => !faite(e.id)), ...L.filter(e => faite(e.id))] : L; $('#re').innerHTML = R.map(e => `<button class="nom" style="min-height:42px;font-size:16px" data-e="${e.id}"><span class="n">${esc(long(e))}</span><span class="e">${ligneE(e)}</span></button>`).join('') || '<p class="doux">Personne ne correspond.</p>'; return R; };
  const va = id => { boite.close(); aller(id); };
  q.oninput = () => { const R = voir(); if (q.value.trim() && R.length === 1) { sourd = Date.now() + 500; va(R[0].id); } };
  q.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); const R = voir(); if (R[0]) va(R[0].id); } };
  $('#re').onclick = e => { const b = e.target.closest('[data-e]'); if (b) va(b.dataset.e); }; voir(); q.focus();
}
function vueCorriger() {
  const E = eleves(), e = E.find(x => x.id === qui); if (!e) return '<p class="doux">Cette classe n’a pas encore d’élève.</p>';
  const c = cop(qui), n = E.filter(x => faite(x.id)).length, i = E.indexOf(e), fini = n === E.length, compte = id => Object.values(D.cop).filter(x => !x.e && x.r.includes(id)).length;
  const R = D.rem.map((r, j) => { const l = [r.c && comp(r.c) ? nomC(comp(r.c)) : '', r.u ? ic('clipboard-text') + ' ' + esc(nomF(r.u)) : ''].filter(Boolean).join(' · '), nb = compte(r.id), la = c.r.includes(r.id);
    return `<div class="r${la ? ' la' : ''}${r.bien ? ' bien' : ''}"><button class="t" data-a="cocher" data-k="${r.id}" aria-pressed="${la}">${j < 10 ? `<kbd>${(j + 1) % 10}</kbd>` : '<span class="pt">•</span>'}<b>${r.bien ? ic('check') : ''}${esc(r.t)}</b>${l ? `<small>${l}</small>` : ''}</button><span class="nb" title="Nombre de copies">${nb || ''}</span><button class="rond" data-a="modrem" data-k="${r.id}" aria-label="Modifier cette remarque" title="Modifier">${ic('gear-six')}</button></div>${lier === r.id ? panneau(r) : ''}`; }).join('');
  const P = TOUTES_PRETES(D.test.niv).filter(p => !D.rem.some(r => norm(r.t) === norm(p[0])));
  return `<div class="corr"><aside class="liste"><div class="compte"><b>${n} sur ${E.length}</b><button class="petit" data-a="chercher">Chercher <kbd>C</kbd></button></div><i class="jauge"><i style="width:${100 * n / E.length}%"></i></i><div class="noms" id="noms">${E.map(x => `<button class="nom" data-a="aller" data-k="${x.id}" aria-current="${x.id === qui}"><span class="n">${esc(long(x))}</span><span class="e">${ligneE(x)}</span></button>`).join('')}</div></aside>
  <section class="carte copie">${fini ? `<div class="fini">Toutes les copies sont corrigées.<button class="btn" data-a="vue" data-k="classe">Voir la classe</button></div>` : ''}<div class="qui"><button class="rond avant" data-a="voisin" data-k="-1" aria-label="Copie précédente" ${i ? '' : 'disabled'}>${ic('arrow-right')}</button><button class="nomc" data-a="chercher" title="Choisir une autre copie">${esc(long(e))}</button><button class="rond" data-a="voisin" data-k="1" aria-label="Copie d’après" ${i < E.length - 1 ? '' : 'disabled'}>${ic('arrow-right')}</button></div>
    <div class="${c.e ? 'hors' : ''}">${D.comps.map(q => `<div class="comp${q.id === viseC && !c.e ? ' ici' : ''}" data-c="${q.id}"><b>${esc(q.n)}${q.p ? `<small>${esc(q.p)}</small>` : ''}</b><div class="coul${c.k[q.id] ? ' un' : ''}" role="group" aria-label="${esc(nomCt(q))}">${[...ORDRE].map(k => `<button class="c-${k}" data-a="coul" data-k="${k}" data-c="${q.id}" aria-pressed="${c.k[q.id] === k}" aria-label="${COUL[k]}">${k.toUpperCase()}</button>`).join('')}</div></div>`).join('')}</div>
    <div class="sans"><button class="puce" data-a="sans" data-k="abs" aria-pressed="${c.e === 'abs'}">Absent</button><button class="puce" data-a="sans" data-k="nr" aria-pressed="${c.e === 'nr'}">Copie non rendue</button></div>
    <div class="mot${c.e ? ' hors' : ''}"><label for="mot"><span>Un mot pour cette copie seulement</span><kbd>M</kbd></label><textarea class="champ" id="mot" maxlength="400" rows="2">${esc(c.m)}</textarea></div>
    <button class="btn suite" data-a="suivante">${fini ? 'Voir la classe' : 'Copie suivante'} <kbd>Entrée</kbd></button>
    <div class="touches"><span><kbd>R</kbd> <kbd>J</kbd> <kbd>V</kbd> <kbd>B</kbd> une couleur</span> <span><kbd>Maj</kbd> + lettre : toutes celles qui restent</span> <span><kbd>1</kbd> à <kbd>0</kbd> une remarque</span> <span><kbd>A</kbd> absent</span> <span><kbd>N</kbd> non rendue</span> <span><kbd>←</kbd> <kbd>→</kbd> autre copie</span> <span><kbd>Retour arrière</kbd> effacer une couleur</span> <span><kbd>Ctrl</kbd> + <kbd>Z</kbd> annuler</span></div>
    <label class="coche" style="font-size:15px;margin-top:4px"><input type="checkbox" data-a="ordre" ${D.ordre === 'pile' ? 'checked' : ''}> Ma pile n’est pas dans l’ordre de la liste</label></section>
  <section class="carte rem${c.e ? ' hors' : ''}"><h2>Remarques</h2><div class="ecrire"><label class="sr" for="ecr">Écrire une remarque</label><input class="champ" id="ecr" maxlength="160" autocomplete="off" placeholder="Écrire une remarque, ou en retrouver une"><kbd>E</kbd><div class="props" id="props" hidden></div></div>${R || '<p class="doux" style="margin:0 4px">Écrite une fois, une remarque se remet ensuite d’une touche.</p>'}
    ${P.length && D.rem.length < 10 ? `<div class="toutes"><h3>Toutes prêtes</h3><div class="choix">${P.map(p => `<button class="puce vide mince" data-a="prete" data-k="${esc(p[0])}">${p[2] ? ic('check') : ''}${esc(p[0])}</button>`).join('')}</div></div>` : ''}</section></div>`;
}
/* Après l'écriture d'une remarque : la relier, si on veut. Rien n'oblige à s'y arrêter. */
function panneau(r) {
  const S = [...new Set([r.u, ...D.test.sugg.slice(0, 3), redaction(), enonce(D.test.niv)])].filter(u => u && fiche(u));
  return `<div class="lier">${D.comps.length > 1 ? `<div class="l"><span>Compétence</span>${D.comps.map(q => `<button class="puce mince" data-a="lc" data-k="${q.id}" aria-pressed="${r.c === q.id}">${nomC(q)}</button>`).join('')}</div>` : ''}<div class="l"><span>À refaire</span>${S.map(u => `<button class="puce mince" data-a="lu" data-k="${esc(u)}" aria-pressed="${r.u === u}">${esc(nomF(u))}</button>`).join('')}<button class="puce vide mince" data-a="lf">Autre fiche…</button></div><div class="l"><span>C’est</span><button class="puce mince" data-a="lb" data-k="" aria-pressed="${!r.bien}">à reprendre</button><button class="puce mince" data-a="lb" data-k="1" aria-pressed="${!!r.bien}">réussi</button><button class="petit" style="margin-left:auto" data-a="lfin">Fermer</button></div></div>`;
}
function ajouterRem(t, u = '', bien = false) {
  const c = cop(qui), F = D.comps.filter(q => fragile(c.k[q.id])), r = { id: ident(), t, c: D.comps.length === 1 ? D.comps[0].id : !bien && F.length === 1 ? F[0].id : '', u: u && fiche(u) ? u : '', bien: !!bien }; D.rem.push(r); empiler(); const m = modif(qui); m.e = ''; m.r.push(r.id); delete m.fi; return r;
}
let viseP = 0, PROPS = [];
function proposer() {
  const z = $('#ecr'), p = $('#props'), t = z.value.trim(), M = norm(t).split(' ').filter(Boolean); if (!t) { p.hidden = true; PROPS = []; return; }
  PROPS = D.rem.filter(r => M.every(m => (' ' + norm(r.t)).includes(' ' + m))).slice(0, 5).map(r => ({ r })); if (!D.rem.some(r => norm(r.t) === norm(t))) PROPS.push({ t: t[0].toUpperCase() + t.slice(1) });
  viseP = Math.min(viseP, PROPS.length - 1); p.hidden = false; p.innerHTML = PROPS.map((x, i) => `<button type="button" class="${i === viseP ? 'vise' : ''}" data-a="prop" data-k="${i}">${x.r ? esc(x.r.t) : `<small>Nouvelle</small>${esc(x.t)}`}</button>`).join('');
}
function prendre(i) { const x = PROPS[i]; if (!x) return; if (x.r) { lier = ''; if (!cop(qui).r.includes(x.r.id)) cocher(x.r.id); else rendre(); } else { lier = ajouterRem(x.t).id; garder(); rendre(); } }
function dlgRem(r) {
  const nb = Object.values(D.cop).filter(c => c.r.includes(r.id)).length;
  dlg(`<h2>Modifier la remarque</h2><label class="l" for="rt">Son texte</label><textarea class="champ" id="rt" maxlength="160">${esc(r.t)}</textarea><div id="rl"></div><div class="pied"><button class="btn clair gauche" id="rs">${ic('trash')} Supprimer</button><button class="btn" id="ro">Terminé</button></div>`);
  const voir = () => { lier = r.id; $('#rl').innerHTML = panneau(r).replace('class="lier"', 'class="lier" style="margin:12px 0 0;border-top:1.5px solid #cdbfe2;border-radius:13px;padding-top:12px"'); const f = $('[data-a=lfin]', boite); if (f) f.remove(); }; voir(); enDlg = voir;
  $('#ro').onclick = () => boite.close(); $('#rs').onclick = () => { if (nb && !confirm(`Cette remarque est sur ${nb} copie${pl(nb)}. L’enlever partout ?`)) return; D.rem = D.rem.filter(x => x !== r); Object.values(D.cop).forEach(c => { c.r = c.r.filter(i => i !== r.id); }); boite.close(); };
  boite.addEventListener('close', () => { const t = $('#rt').value.trim(); if (t) r.t = t; lier = ''; enDlg = null; garder(); rendre(); }, { once: true });
}
let enDlg = null;

/* ═══ La classe ═══ */
const score = (id, c) => ORDRE.indexOf(cop(id).k[c] || '') < 0 ? 9 : ORDRE.indexOf(cop(id).k[c]);
function bilan() { const E = eleves(), n = f => E.filter(e => f(etat(e.id))).length, k = n(s => s === 'ok' || s === 'encours'), a = n(s => s === 'abs'), r = n(s => s === 'nr'), x = n(s => !s); return [`${k} copie${pl(k)}`, a && `${a} absent${pl(a)}`, r && `${r} non rendue${pl(r)}`, x && `${x} à corriger`].filter(Boolean).join(', '); }
function tableClasse(papier) {
  let E = [...eleves()]; if (tri) E.sort((a, b) => (/^(abs|nr|)$/.test(etat(a.id)) - /^(abs|nr|)$/.test(etat(b.id))) || score(a.id, tri) - score(b.id, tri));
  const tete = papier ? q => nomC(q) : q => `<button data-a="tri" data-k="${q.id}" aria-pressed="${tri === q.id}" title="Ranger par couleur">${nomC(q)}</button>`;
  return `<table class="tab"><thead><tr><th>${papier ? 'Élève' : `<button data-a="tri" data-k="" aria-pressed="${!tri}">Élève</button>`}</th>${D.comps.map(q => `<th>${tete(q)}</th>`).join('')}<th class="rq" style="text-align:left;padding-left:14px">Remarques</th></tr></thead><tbody>${E.map(e => { const s = etat(e.id), c = cop(e.id); return `<tr><td>${papier ? esc(long(e)) : `<button class="nomt" data-a="copie" data-k="${e.id}">${esc(long(e))}</button>`}</td>${s === 'abs' || s === 'nr' || !s ? `<td colspan="${D.comps.length}" class="doux">${s === 'abs' ? 'absent' : s === 'nr' ? 'non rendue' : 'à corriger'}</td>` : D.comps.map(q => `<td>${carre(c.k[q.id])}</td>`).join('')}<td class="rq">${s === 'abs' || s === 'nr' ? '' : c.r.map(i => esc(rem(i).t)).join(' ')}</td></tr>`; }).join('')}</tbody><tfoot><tr><td>Combien</td>${D.comps.map(q => `<td><span class="rep">${[...ORDRE].map(k => `<span>${carre(k, 1)}${corriges().filter(e => cop(e.id).k[q.id] === k).length}</span>`).join('')}</span></td>`).join('')}<td class="rq"></td></tr></tfoot></table>`;
}
const vueClasse = () => `<div class="tete"><h2>La classe <small>${bilan()}</small></h2><button class="btn clair" data-a="impclasse">Imprimer</button></div><div class="carte defile">${tableClasse()}</div>`;

/* ═══ Les erreurs les plus fréquentes ═══ */
function frequentes(bien) { const C = corriges(); return D.rem.filter(r => !!r.bien === bien).map(r => ({ r, e: C.filter(e => cop(e.id).r.includes(r.id)) })).filter(x => x.e.length).sort((a, b) => b.e.length - a.e.length); }
function listeErr(papier) {
  const n = corriges().length || 1, L = frequentes(false), B = frequentes(true), ligne = x => `<div class="err"><div class="q">${x.e.length}<small>copie${pl(x.e.length)}</small></div><div><b>${esc(x.r.t)}</b><i class="jauge" ${papier ? 'hidden' : ''}><i style="width:${100 * x.e.length / n}%"></i></i><p>${[x.r.c && comp(x.r.c) ? nomC(comp(x.r.c)) : '', x.r.u ? esc(nomF(x.r.u)) : ''].filter(Boolean).join(' · ')}</p>${voirQui ? `<p>${x.e.map(e => esc(e.nom)).join(', ')}</p>` : ''}</div></div>`;
  return { L, h: `${L.map(ligne).join('')}${B.length ? `<h3 style="margin:22px 0 4px">Ce qui est réussi</h3>${B.map(ligne).join('')}` : ''}` };
}
const vueTableau = () => { const x = listeErr(); return `<div class="etroit"><div class="tete"><h2>À reprendre au tableau <small>sur ${corriges().length} copie${pl(corriges().length)}</small></h2><label class="coche"><input type="checkbox" data-a="voirqui" ${voirQui ? 'checked' : ''}> Avec les prénoms</label><button class="btn clair" data-a="imperr" ${x.L.length ? '' : 'disabled'}>Imprimer</button></div><div class="carte">${x.h || '<p class="doux">Les remarques cochées pendant la correction arriveront ici, de la plus fréquente à la plus rare.</p>'}</div></div>`; };

/* ═══ Les groupes pour l'AP ═══
   Un groupe approfondit (aucune compétence fragile) ; les autres reprennent chacun la compétence qui manque au plus grand nombre. */
function grouper(n) {
  const C = corriges().filter(e => etat(e.id) === 'ok'), W = new Map(C.map(e => [e.id, D.comps.filter(q => fragile(cop(e.id).k[q.id])).map(q => q.id)])), a = {}, G = [];
  let haut = C.filter(e => !W.get(e.id).length); const reste = C.filter(e => W.get(e.id).length); let bas = reste;
  if (!haut.length) { const s = e => D.comps.reduce((t, q) => t + score(e.id, q.id), 0), sr = reste.filter(e => D.comps.every(q => score(e.id, q.id) > 0)), m = Math.max(...sr.map(s)); haut = sr.filter(e => s(e) === m).slice(0, 6); bas = reste.filter(e => !haut.includes(e)); }
  const choisis = []; let non = [...bas];
  while (choisis.length < n - 1) { const P = D.comps.filter(q => !choisis.includes(q.id)).map(q => ({ id: q.id, n: non.reduce((t, e) => t + (W.get(e.id).includes(q.id) ? 2 - score(e.id, q.id) : 0), 0), m: bas.filter(e => W.get(e.id).includes(q.id)).length })).filter(x => x.m).sort((x, y) => y.n - x.n || y.m - x.m)[0]; if (!P) break; choisis.push(P.id); non = non.filter(e => !W.get(e.id).includes(P.id)); }
  choisis.sort((x, y) => D.comps.findIndex(q => q.id === x) - D.comps.findIndex(q => q.id === y));
  const taille = choisis.map(() => 0), cible = Math.max(1, bas.length / Math.max(1, choisis.length)), nb = e => choisis.filter(c => W.get(e.id).includes(c)).length;
  [...bas].sort((x, y) => nb(x) - nb(y)).forEach(e => { let m = 0, v = 99; choisis.forEach((c, i) => { const k = (W.get(e.id).includes(c) ? score(e.id, c) : 3 + score(e.id, c)) + 1.1 * taille[i] / cible; if (k < v) { v = k; m = i; } }); if (choisis.length) { a[e.id] = m; taille[m]++; } });
  choisis.forEach(c => G.push({ t: 'À reprendre : ' + nomCt(comp(c)), c, u: [] }));
  /* Moins de compétences fragiles que de groupes demandés : le plus grand groupe se partage, les plus en difficulté avancent pas à pas. */
  while (G.length < n - 1) { const k = G.map((_, i) => bas.filter(e => a[e.id] === i)), i = k.findIndex(x => x.length === Math.max(...k.map(y => y.length))), L = i < 0 ? [] : k[i]; if (L.length < 4) break; L.sort((x, y) => score(x.id, G[i].c) - score(y.id, G[i].c) || D.comps.reduce((t, q) => t + score(x.id, q.id) - score(y.id, q.id), 0)); L.slice(0, Math.ceil(L.length / 2)).forEach(e => { a[e.id] = G.length; }); G.push({ t: G[i].t + ', pas à pas', c: G[i].c, u: [] }); }
  haut.forEach(e => { a[e.id] = G.length; }); G.push({ t: 'Pour aller plus loin', c: '', u: [] });
  D.grp = { n, g: G, a }; G.forEach((g, i) => { g.u = fichesGroupe(i); });
}
function fichesGroupe(i) {
  const g = D.grp.g[i], S = D.test.sugg;
  if (!g.c) { const C = [...new Set(S.map(u => fiche(u)).filter(f => f && f.niv === D.test.niv).map(f => f.chap))].slice(0, 2), L = FICHES.filter(f => f.niv === D.test.niv && C.includes(f.chap) && f.type === 'Exercices'); return [...L.filter(f => /défi/i.test(f.n)), ...L.filter(f => /problème|brevet/i.test(f.n)), ...L.slice(-1)].map(f => f.url).filter((u, k, A) => A.indexOf(u) === k).slice(0, 2); }
  const P = {}; eleves().filter(e => D.grp.a[e.id] === i).forEach(e => cop(e.id).r.forEach(id => { const r = rem(id); if (r && r.u && !r.bien) P[r.u] = (P[r.u] || 0) + (r.c === g.c ? 3 : r.c ? .4 : 1); }));
  const L = Object.keys(P).filter(u => P[u] >= 1).sort((x, y) => P[y] - P[x]).slice(0, 2); const u = S.find(u => !/défi|problème/i.test(fiche(u).n)); if (u && !L.some(x => S.includes(x))) { L.length = Math.min(L.length, 1); L.push(u); } return L;
}
const puceE = e => `<button class="el" data-el="${e.id}" aria-pressed="${pris === e.id}">${esc(e.nom)}<span>${etat(e.id) === 'ok' || etat(e.id) === 'encours' ? D.comps.map(q => cop(e.id).k[q.id] ? carre(cop(e.id).k[q.id], 1) : '').join('') : ''}</span></button>`;
function vueGroupes() {
  if (!corriges().some(e => etat(e.id) === 'ok')) return '<div class="etroit"><div class="carte"><h2>Groupes d’AP</h2><p class="doux" style="margin-top:8px">Corrigez quelques copies : les groupes seront proposés ici.</p></div></div>';
  if (!D.grp) { grouper(D.comps.length > 1 ? 3 : 2); garder(); }
  const G = D.grp, E = eleves(), R = E.filter(e => !(G.a[e.id] < G.g.length)), ou = pris ? G.a[pris] ?? -1 : null, ici = i => pris && ou !== i ? `<button class="btn ici-b" data-a="poser" data-k="${i}">Mettre ici</button>` : '';
  return `<div class="tete"><h2>Groupes d’AP <small>${pris ? 'Choisissez son groupe' : matchMedia('(pointer:coarse)').matches ? 'Touchez un élève, puis son nouveau groupe' : 'Glissez un élève pour le changer de groupe'}</small></h2><div class="seg" role="group" aria-label="Nombre de groupes">${[2, 3, 4].map(k => `<button data-a="ngr" data-k="${k}" aria-pressed="${G.n === k}">${k} groupes</button>`).join('')}</div><button class="btn clair" data-a="regrouper">${ic('arrows-clockwise')} Proposer à nouveau</button><button class="btn" data-a="impgr">Imprimer</button></div>
  <div class="groupes" style="--n:${G.g.length}">${G.g.map((g, i) => { const M = E.filter(e => G.a[e.id] === i); return `<section class="groupe" data-g="${i}"><label class="sr" for="g${i}">Titre du groupe</label><textarea id="g${i}" rows="1" maxlength="90" data-titre="${i}">${esc(g.t)}</textarea><p class="combien">${M.length} élève${pl(M.length)}</p>${ici(i)}<div class="membres">${M.map(puceE).join('')}</div><div class="fiches"><h3>Ses fiches</h3>${g.u.map(u => `<div class="fi"><a href="${esc(u)}" target="_blank" rel="noopener">${esc(nomF(u))}</a><button class="rond" data-a="gmoins" data-g="${i}" data-k="${esc(u)}" aria-label="Enlever ${esc(nomF(u))}">${ic('x')}</button></div>`).join('')}${g.u.length < 4 ? `<button class="petit" data-a="gplus" data-k="${i}">${ic('plus')} Ajouter une fiche</button>` : ''}</div></section>`; }).join('')}
  ${R.length ? `<section class="groupe reste" data-g="-1"><p class="combien" style="padding:0 2px">Sans groupe : absents, copies non rendues ou pas encore corrigées</p>${ici(-1)}<div class="membres">${R.map(puceE).join('')}</div></section>` : ''}</div>`;
}
function changer(id, i) { pris = ''; if (i < 0) delete D.grp.a[id]; else D.grp.a[id] = i; garder(); rendre(); }
const grandir = () => $$('textarea[data-titre]').forEach(t => { t.style.height = 'auto'; t.style.height = t.scrollHeight + 'px'; });
/* Glisser à la souris ou au doigt ; un simple appui choisit l'élève, un second le pose. */
let glisse = null, lache = 0;
vueEl.addEventListener('pointerdown', e => { const b = e.target.closest('.el'); if (b && !e.button) glisse = { b, id: b.dataset.el, x: e.clientX, y: e.clientY, p: e.pointerId, c: null }; });
addEventListener('pointermove', e => {
  const g = glisse; if (!g || e.pointerId !== g.p) return;
  if (!g.c) { if (Math.hypot(e.clientX - g.x, e.clientY - g.y) < 7) return; const r = g.b.getBoundingClientRect(); g.dx = g.x - r.left; g.dy = g.y - r.top; g.c = g.b.cloneNode(true); g.c.classList.add('vole'); document.body.append(g.c); g.b.classList.add('parti'); try { g.b.setPointerCapture(g.p); } catch (x) {} }
  g.c.style.left = e.clientX - g.dx + 'px'; g.c.style.top = e.clientY - g.dy + 'px'; const z = (document.elementFromPoint(e.clientX, e.clientY) || document.body).closest('.groupe'); $$('.groupe').forEach(x => x.classList.toggle('sur', x === z)); g.z = z;
  if (e.clientY > innerHeight - 50) scrollBy(0, 12); else if (e.clientY < 50) scrollBy(0, -12);
});
const finGlisse = e => { const g = glisse; if (!g || e.pointerId !== g.p) return; glisse = null; if (!g.c) return; g.c.remove(); g.b.classList.remove('parti'); $$('.groupe.sur').forEach(x => x.classList.remove('sur')); lache = Date.now(); if (e.type === 'pointerup' && g.z) changer(g.id, +g.z.dataset.g); };
addEventListener('pointerup', finGlisse); addEventListener('pointercancel', finGlisse);

/* ═══ Un petit mot par copie ═══ */
function petitMot(e) {
  const c = cop(e.id), R = c.r.map(rem).filter(Boolean), bien = R.filter(r => r.bien), a = R.filter(r => !r.bien), ok = D.comps.filter(q => /[vb]/.test(c.k[q.id] || '')), F = opt.fiches ? fichesDe(e.id).slice(0, 2) : [];
  /* Une couleur fragile sans remarque : on nomme au moins la compétence */
  const fr = D.comps.filter(q => 'rj'.includes(c.k[q.id] || '-'));
  return `<div class="pm"><div class="h"><b>${esc(e.nom)}</b><span>${esc(D.cl.nom)} · ${esc(D.test.nom)}</span></div>${opt.coul ? `<div class="cs">${D.comps.filter(q => c.k[q.id]).map(q => `<span>${carre(c.k[q.id])}${nomC(q)}</span>`).join('')}</div>` : ''}${ok.length || bien.length ? `<p><b>Réussi :</b> ${[ok.length === D.comps.length && ok.length > 1 ? 'toutes les compétences.' : ok.length ? esc(ok.map(nomCt).join(', ')) + '.' : '', ...bien.map(r => esc(r.t))].filter(Boolean).join(' ')}</p>` : ''}${a.length ? `<p style="margin-bottom:.4mm"><b>À reprendre :</b></p><ul>${a.map(r => `<li>${esc(r.t)}</li>`).join('')}</ul>` : fr.length ? `<p><b>À reprendre :</b> ${esc(fr.map(nomCt).join(', '))}.</p>` : ''}${F.length ? `<p style="margin-top:1.2mm"><b>À refaire sur mathenlarge.fr :</b> ${F.map(u => esc(nomF(u))).join(' ; ')}.</p>` : ''}${c.m.trim() ? `<p class="mp">${esc(c.m.trim())}</p>` : ''}</div>`;
}
const avecMot = () => corriges().filter(e => D.comps.some(q => cop(e.id).k[q.id]) || cop(e.id).r.length || cop(e.id).m.trim());
function pagesMots() {
  const E = avecMot(), z = $('#mesure'), R = []; for (let i = 0; i < E.length; i += 2) R.push(`<div class="rangee">${petitMot(E[i])}${E[i + 1] ? petitMot(E[i + 1]) : '<div></div>'}</div>`);
  z.innerHTML = `<div class="page" style="height:auto">${R.join('')}</div>`; const H = $$('.rangee', z).map(x => x.getBoundingClientRect().height), max = 280 * 96 / 25.4, P = []; let h = max + 1;
  R.forEach((r, i) => { if (h + H[i] > max) { P.push([]); h = 0; } P[P.length - 1].push(r); h += H[i]; }); z.innerHTML = ''; return P.map(p => `<div class="page">${p.join('')}</div>`);
}
function vueMots() {
  const n = avecMot().length, P = n ? pagesMots() : []; return `<div class="etroit"><div class="tete"><h2>Un petit mot par copie <small>${n} élève${pl(n)}, ${P.length} page${pl(P.length)} à découper</small></h2><label class="coche"><input type="checkbox" data-a="ocoul" ${opt.coul ? 'checked' : ''}> Les couleurs</label><label class="coche"><input type="checkbox" data-a="ofiches" ${opt.fiches ? 'checked' : ''}> Les fiches à refaire</label><button class="btn" data-a="impmots" ${n ? '' : 'disabled'}>Imprimer</button></div><div id="apercu">${P.join('') || '<p class="doux">Rien à imprimer pour l’instant.</p>'}</div></div>`;
}

/* ═══ Vers les étiquettes ═══ */
/* Les fiches d'un élève : celles de ses remarques, en commençant par sa compétence la plus fragile */
function fichesDe(id) { const c = cop(id), U = c.r.map(rem).filter(r => r && r.u && !r.bien).sort((a, b) => (a.c ? score(id, a.c) : 2.5) - (b.c ? score(id, b.c) : 2.5)).map(r => r.u); return [...new Set(c.fi ? [...c.fi, ...U] : U)]; }
const retenues = id => cop(id).fi || fichesDe(id).slice(0, 2);
function vueEtiquettes() {
  const C = corriges(), avec = C.filter(e => fichesDe(e.id).length), n = C.filter(e => retenues(e.id).length).length;
  return `<div class="etroit"><div class="tete"><h2>Fiches à refaire <small>deux au plus par étiquette</small></h2><button class="btn" data-a="envoyer" ${n ? '' : 'disabled'}>Envoyer dans Étiquettes (${n})</button></div><div class="carte">${C.length ? `${avec.map(e => { const A = retenues(e.id); return `<div class="le"><b>${esc(e.nom)}</b><div class="choix">${fichesDe(e.id).map(u => `<button class="puce mince" data-a="efi" data-e="${e.id}" data-k="${esc(u)}" aria-pressed="${A.includes(u)}">${esc(nomF(u))}</button>`).join('')}</div><button class="rond" data-a="eplus" data-k="${e.id}" aria-label="Ajouter une fiche à ${esc(e.nom)}" title="Ajouter une fiche">${ic('plus')}</button></div>`; }).join('')}${C.length > avec.length ? `<h3 style="margin:18px 0 8px">Sans fiche à refaire</h3><div class="choix">${C.filter(e => !avec.includes(e)).map(e => `<button class="puce vide mince" data-a="eplus" data-k="${e.id}" title="Ajouter une fiche">${ic('plus')}${esc(e.nom)}</button>`).join('')}</div>` : ''}` : '<p class="doux">Corrigez d’abord quelques copies.</p>'}</div></div>`;
}
function basculerFi(id, u) { const c = modif(id), A = [...retenues(id)], T = fichesDe(id), i = A.indexOf(u); if (i >= 0) A.splice(i, 1); else { if (A.length > 1) A.shift(); A.push(u); } c.fi = A; if (!T.includes(u)) T.push(u); garder(); rendre(); }
async function envoyer() {
  if (D.ex) return dire('C’est une classe inventée : rien n’est envoyé. Avec une vraie classe, les étiquettes se préparent toutes seules.', 5000);
  const nomL = u => { let n = nomF(u); if (n.length > 44) { n = n.slice(0, 45).replace(/\s+\S*$/, ''); while (/(\s(avec|des|de|du|et|ou|à|au|aux|la|le|les|un|une|par|sur|dans|pour)|[\s,;:·–(-])$/i.test(n)) n = n.replace(/(\s\S+|[\s,;:·–(-]+)$/, ''); } return n; }, P = {}, U = {}; corriges().forEach(e => { P[e.id] = { nom: e.nom, f: retenues(e.id).map(u => ({ nom: nomL(u), url: u })) }; retenues(e.id).forEach(u => { U[u] = (U[u] || 0) + 1; }); });
  const paquet = { v: 1, classe: { id: D.cl.id, nom: D.cl.nom, eleves: eleves().map(e => ({ id: e.id, nom: e.nom })) }, test: { id: 'c' + D.id, nom: D.test.nom.slice(0, 50), lacunes: Object.keys(U).sort((a, b) => U[b] - U[a]).slice(0, 9).map(u => ({ nom: nomL(u), url: u })) }, eleves: P };
  try {
    const b = await new Promise((ok, non) => { const r = indexedDB.open('mel_etiquettes', 1); r.onupgradeneeded = () => r.result.createObjectStore('etat'); r.onsuccess = () => ok(r.result); r.onerror = () => non(r.error); });
    const t = b.transaction('etat', 'readwrite'); t.objectStore('etat').put(paquet, 'recu'); await fin(t); b.close();
    if (typeof BroadcastChannel === 'function') { const c = new BroadcastChannel('mel_etiquettes'); c.postMessage('recu'); setTimeout(() => c.close(), 500); }
  } catch (e) { return dire('Les étiquettes n’ont pas pu être envoyées. La liste reste ici.', 5000); }
  if (HOTE && HOTE.suivre('etiquettes-prof.html')) return; location.href = 'etiquettes-prof.html';
}

/* ═══ Choisir une fiche du site ═══ */
function choisirFiche(fait) {
  let niv = D.test.niv; dlg(`<h2>Choisir une fiche</h2><div class="deux"><div><label class="sr" for="fq">Chercher</label><input class="champ" id="fq" autocomplete="off" placeholder="Chercher, ex. fractions"></div><div><label class="sr" for="fn">Niveau</label><select class="champ" id="fn"><option value="">Tous</option>${NIVEAUX.map(([k, v]) => `<option value="${k}">${esc(v)}</option>`).join('')}</select></div></div><div class="res" id="rf"></div>`);
  const voir = () => { const M = norm($('#fq').value).split(' ').filter(Boolean), S = [...new Set([...D.test.sugg, redaction(), enonce(D.test.niv)])].map(u => u && fiche(u)).filter(Boolean), L = M.length ? FICHES.filter(f => (!niv || f.niv === niv) && M.every(m => norm(f.n + ' ' + f.chap + ' ' + f.type).includes(m))).slice(0, 40) : S; $('#rf').innerHTML = (M.length ? '' : '<h3>Pour ce test</h3>') + (L.map(f => `<button class="opt" data-u="${esc(f.url)}"><b>${esc(f.n)}<small>${esc(nomNiv(f.niv))} · ${esc(f.chap)} · ${f.type}</small></b></button>`).join('') || '<p class="doux">Aucune fiche trouvée.</p>'); };
  $('#fn').value = niv; $('#fq').oninput = voir; $('#fn').onchange = e => { niv = e.target.value; voir(); }; $('#rf').onclick = e => { const b = e.target.closest('[data-u]'); if (b) { boite.close(); fait(b.dataset.u); } }; voir(); $('#fq').focus();
}
function dlg(h) { if (boite.open) boite.close(); boite.innerHTML = h; boite.showModal(); }
boite.addEventListener('click', e => { if (e.target === boite) boite.close(); });

/* ═══ Imprimer ═══ */
async function imprimer(h, page) {
  let s = $('#pagine'); if (!s) { s = document.createElement('style'); s.id = 'pagine'; s.media = 'print'; document.head.append(s); } s.textContent = `@page{${page}}`;
  $('#impression').innerHTML = h; await Promise.all($$('#impression img').map(i => i.decode().catch(() => {}))); try { await document.fonts.ready; } catch (e) {} print();
}
const titreP = t => `<h1>${esc(t)}</h1><p class="s">${esc(D.cl.nom)} · ${esc(D.test.nom)}</p>`;
function feuilleGroupes() {
  const E = eleves(), qr = U => { const q = qrcode(0, 'M'); q.addData('https://mathenlarge.fr/r#' + U.map(codeF).join('-')); q.make(); return q.createDataURL(8, 8); };
  return `<div class="pc">${titreP('Accompagnement personnalisé')}<div class="gs" style="--n:${D.grp.g.filter((_, i) => E.some(e => D.grp.a[e.id] === i)).length === 3 ? 3 : 2}">${D.grp.g.map((g, i) => { const M = E.filter(e => D.grp.a[e.id] === i); return M.length ? `<div class="ge"><h2>${esc(g.t)}</h2><ul>${M.map(e => `<li>${esc(e.nom)}</li>`).join('')}</ul>${g.u.length ? `<div class="f"><img src="${qr(g.u)}" alt=""><div>${g.u.map(u => `<p>${esc(nomF(u))} <small>(${codeF(u)})</small></p>`).join('')}<small>mathenlarge.fr/r</small></div></div>` : ''}</div>` : ''; }).join('')}</div></div>`;
}
function telecharger(t, nom) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([t], { type: 'application/json' })); a.download = nom; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }

/* ═══ Une classe inventée, pour essayer ═══ */
function exemple() {
  const P = ['Adam B.', 'Aïcha D.', 'Alexis M.', 'Amélie R.', 'Anaïs T.', 'Bilal K.', 'Camille G.', 'Chloé P.', 'Clément F.', 'Dylan S.', 'Élise V.', 'Enzo L.', 'Fatou N.', 'Gabriel H.', 'Hugo C.', 'Inès A.', 'Jade M.', 'Karim Z.', 'Léa D.', 'Lina B.', 'Louis J.', 'Maëlle Q.', 'Malik T.', 'Nathan O.', 'Nour E.', 'Rayan W.', 'Sofia I.', 'Yanis U.'];
  const comps = ['Calculer sans calculatrice', 'Raisonner', 'Calculer', 'Communiquer'].map((n, i) => ({ id: 'k' + i, n, p: i ? 'partie 2' : 'partie 1' })), X = [['Nomme les deux grandeurs.', 'k1', '4eme_ch2_exercice1.html'], ['Calcule les quotients toujours dans le même ordre.', 'k1', '4eme_ch2_exercice1.html'], ['Écris la méthode que tu utilises.', 'k3', redaction()], ['Conclus par une phrase réponse.', 'k3', redaction()], ['Erreur de calcul : vérifie à la fin.', 'k2', '4eme_ch2_exercice2.html'], ['N’oublie pas l’unité.', 'k3', ''], ['Simplifie la fraction au maximum.', 'k0', '4eme_ch7_exercice1.html'], ['Très belle rédaction.', 'k3', '', true]].map((r, i) => ({ id: 'r' + i, t: r[0], c: r[1], u: fiche(r[2]) ? r[2] : '', bien: !!r[3] }));
  let g = 20270102; const h = () => (g = (g * 48271) % 2147483647) / 2147483647, cop = {};
  P.forEach((_, i) => { if (i > 24) return; if (i === 9) { cop.x9 = { k: {}, r: [], e: 'abs', m: '' }; return; } const f = h(), k = {}, r = []; comps.forEach((c, j) => { const v = f * 1.25 + h() * .95 - [.3, .36, .2, .42][j]; k[c.id] = v < .2 ? 'r' : v < .55 ? 'j' : v < 1.05 ? 'v' : 'b'; }); X.forEach(x => { if (x.bien ? k.k3 === 'b' : fragile(k[x.c]) && h() < .62) r.push(x.id); }); cop['x' + i] = { k, r, e: '', m: i === 4 ? 'Bravo, tes efforts se voient.' : '' }; });
  const t = { nom: 'Test proportionnalité n°1', niv: '4eme' }; return { id: 'exemple', v: 1, ex: true, cl: { id: 'exemple', nom: 'Classe inventée' }, test: { src: '', ...t, sugg: suggestions(t) }, comps, rem: X, ids: P.map((nom, i) => ({ id: 'x' + i, nom })), cop, grp: null, ordre: 'liste', cree: Date.now(), maj: 0 };
}

/* ═══ Affichage et commandes ═══ */
const VUES = [['corriger', 'Corriger'], ['classe', 'La classe'], ['tableau', 'Au tableau'], ['groupes', 'Groupes d’AP'], ['mots', 'Petits mots'], ['etiquettes', 'Étiquettes']];
function rendre() {
  const B = $('#barre'), h = $('#noms') ? $('#noms').scrollTop : null, hv = $('.vues') ? $('.vues').scrollLeft : 0; if (V !== 'groupes') pris = '';
  B.classList.toggle('nue', V === 'accueil'); B.innerHTML = V === 'accueil' ? '<h1 class="seul">Corriger un test</h1>' : `<button class="retour" data-a="accueil">${ic('arrow-right')}Mes corrections</button><span class="quoi">${esc(D.cl.nom)} · ${esc(D.test.nom)}</span><nav class="vues" aria-label="Étapes">${VUES.map(v => `<button class="onglet" data-a="vue" data-k="${v[0]}" aria-selected="${V === v[0]}">${v[1]}</button>`).join('')}</nav>`;
  vueEl.innerHTML = { accueil: vueAccueil, corriger: vueCorriger, classe: vueClasse, tableau: vueTableau, groupes: vueGroupes, mots: vueMots, etiquettes: vueEtiquettes }[V]();
  const nv = $('.vues'); if (nv) { nv.scrollLeft = hv; const o = $('[aria-selected=true]', nv); if (o.offsetLeft < nv.scrollLeft || o.offsetLeft + o.offsetWidth - nv.offsetLeft > nv.scrollLeft + nv.clientWidth) nv.scrollLeft = o.offsetLeft - nv.offsetLeft - 40; }
  const z = $('#noms'); if (z) { z.scrollTop = h || 0; const c = $('[aria-current=true]', z); if (c) { const y = c.offsetTop - z.offsetTop; if (y < z.scrollTop + 40) z.scrollTop = y - 40; else if (y + 40 > z.scrollTop + z.clientHeight - 40) z.scrollTop = y - z.clientHeight + 80; } }
  if (V === 'groupes') grandir(); if (V === 'mots') echelle();
  const m = $('#mot'); if (m) { let avant = null; m.onfocus = () => { empiler(); avant = m.value; }; m.oninput = () => { modif(qui).m = m.value; garder(); }; m.onblur = () => { if (m.value === avant) pile.pop(); }; m.onkeydown = e => { if (e.key === 'Escape' || e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); m.blur(); } }; }
  const z2 = $('#ecr'); if (z2) { z2.oninput = () => { viseP = 0; proposer(); }; z2.onblur = () => setTimeout(() => { const p = $('#props'); if (p && document.activeElement !== $('#ecr')) p.hidden = true; }, 200); z2.onfocus = proposer; z2.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); if (PROPS.length && z2.value.trim()) prendre(viseP); else z2.blur(); } else if (e.key === 'Escape') { z2.value = ''; z2.blur(); } else if (/^Arrow(Up|Down)$/.test(e.key) && PROPS.length) { e.preventDefault(); viseP = (viseP + (e.key === 'ArrowDown' ? 1 : PROPS.length - 1)) % PROPS.length; proposer(); } }; }
}
const echelle = () => { const a = $('#apercu'); if (a) a.style.zoom = Math.min(1, a.parentNode.clientWidth / 794); }; addEventListener('resize', () => { if (V === 'mots') echelle(); });
const remL = () => rem(lier), apresLien = () => { garder(); if (boite.open && enDlg) enDlg(); else rendre(); };
const ACT = {
  accueil: async () => { if (innerWidth) scrollTo(0, 0); D = null; N = null; V = 'accueil'; await chargerAccueil(); rendre(); },
  ouvrir: k => ouvrir(DOCS.find(d => d.id === k)),
  supprimer: async k => { const d = DOCS.find(x => x.id === k); if (!confirm(`Supprimer la correction « ${d.cl.nom} · ${d.test.nom} » ? Les couleurs et les remarques seront perdues.`)) return; const t = (await BD).transaction('docs', 'readwrite'); t.objectStore('docs').delete(k); await fin(t); if (!d.ex) { await poserReglage('supprimes', { ...await reglage('supprimes'), [k]: Date.now() }); recopier(); } N = null; await chargerAccueil(); rendre(); },
  ncl: k => { N.cl = k; const c = lesClasses().find(c => c.id === k), t = TESTS.find(t => t.id === N.t), u = TESTS.find(t => t.niv === nivDe(c.nom)); if (t && u && t.niv !== u.niv && nivDe(c.nom)) choisirTest(u.id); rendre(); },
  ntest: k => { choisirTest(k); rendre(); if (k === 'autre') $('#ntitre').focus(); }, ntous: () => { N.tous = true; rendre(); },
  noter: k => { N.comps.splice(+k, 1); rendre(); }, nplus: k => { N.comps.push({ n: k, p: '' }); rendre(); }, nrem: k => { N.rem = N.rem === k ? '' : k; rendre(); }, commencer, exemple: () => { const d = exemple(); N = null; ouvrir(d); garder(); },
  nclasse: () => { dlg('<h2>Nouvelle classe</h2><label class="l" for="cn">Nom de la classe</label><input class="champ" id="cn" maxlength="20" placeholder="ex. 4B"><label class="l" for="ce">Élèves, un par ligne</label><textarea class="champ" id="ce" rows="10" placeholder="Collez votre liste ici"></textarea><p class="doux" id="cp" style="margin-top:6px">« DUPONT Adam » deviendra « Adam D. ».</p><div class="pied"><button class="btn" id="co">Enregistrer</button></div>'); $('#ce').oninput = () => { const n = lireNoms($('#ce').value).length; $('#cp').textContent = `${n} élève${pl(n)}`; }; $('#co').onclick = () => { const nom = $('#cn').value.trim(), L = lireNoms($('#ce').value); if (!nom || !L.length) { $('#cp').textContent = nom ? 'Ajoutez au moins un élève.' : 'Donnez un nom à la classe.'; return; } const c = { id: ident(), nom, eleves: L.map(n => ({ id: ident(), nom: n })) }; CLASSES.push(c); poserReglage('classes', CLASSES).catch(souciMemoire); N.cl = c.id; boite.close(); rendre(); }; $('#cn').focus(); },
  sauver: async () => telecharger(await dansFichier(), `mes-corrections-${new Date().toISOString().slice(0, 10)}.json`), restaurer: () => $('#fichier').click(),
  vue: k => { V = k; lier = ''; if (k === 'corriger' && !eleves().some(e => e.id === qui)) qui = premier(); rendre(); scrollTo(0, 0); }, copie: k => { V = 'corriger'; aller(k); scrollTo(0, 0); },
  coul: (k, b) => colorer(k, b.dataset.c), cocher, aller, voisin: k => voisin(+k), chercher: () => chercherEleve(false), suivante, sans, modrem: k => dlgRem(rem(k)), prop: k => prendre(+k),
  prete: k => { const p = TOUTES_PRETES(D.test.niv).find(x => x[0] === k); const r = ajouterRem(p[0], p[1], p[2]), q = D.comps.find(c => c.n === p[3]); if (q) r.c = q.id; garder(); rendre(); },
  lc: k => { const r = remL(); r.c = r.c === k ? '' : k; apresLien(); }, lu: k => { const r = remL(); r.u = r.u === k ? '' : k; apresLien(); }, lb: k => { remL().bien = !!k; apresLien(); }, lfin: () => { lier = ''; rendre(); }, lf: () => { const r = remL(); choisirFiche(u => { r.u = u; garder(); lier = r.id; rendre(); }); },
  tri: k => { tri = k; rendre(); }, impclasse: () => imprimer(`<div class="pc">${titreP('La classe')}${tableClasse(true)}</div>`, 'size:A4;margin:11mm 12mm'), imperr: () => imprimer(`<div class="pc">${titreP('À reprendre au tableau')}${listeErr(true).h}</div>`, 'size:A4;margin:14mm'),
  ngr: k => { pris = ''; grouper(+k); garder(); rendre(); }, regrouper: () => { pris = ''; grouper(D.grp.n); garder(); rendre(); dire('Groupes proposés à partir des couleurs.'); }, poser: k => changer(pris, +k), impgr: () => imprimer(feuilleGroupes(), 'size:A4 landscape;margin:12mm'),
  gmoins: (k, b) => { const g = D.grp.g[+b.dataset.g]; g.u = g.u.filter(u => u !== k); garder(); rendre(); }, gplus: k => choisirFiche(u => { const g = D.grp.g[+k]; if (!g.u.includes(u)) g.u.push(u); garder(); rendre(); }),
  impmots: () => imprimer(pagesMots().join(''), 'size:A4;margin:0'), efi: (k, b) => basculerFi(b.dataset.e, k), eplus: k => choisirFiche(u => { if (!retenues(k).includes(u)) basculerFi(k, u); }), envoyer
};
document.addEventListener('click', e => {
  const el = e.target.closest('.el'); if (el) { if (Date.now() - lache < 250) return; pris = pris === el.dataset.el ? '' : el.dataset.el; rendre(); return; }
  const b = e.target.closest('button[data-a]'); if (b && !b.disabled) ACT[b.dataset.a](b.dataset.k, b);
});
document.addEventListener('change', e => { const a = e.target.dataset && e.target.dataset.a, v = e.target.checked; if (a === 'ordre') { D.ordre = v ? 'pile' : 'liste'; garder(); dire(v ? 'Après chaque copie, tapez le début du nom suivant.' : 'Les copies suivent l’ordre de la liste.', 3200); } if (a === 'voirqui') { voirQui = v; rendre(); } if (a === 'ocoul') { opt.coul = v; rendre(); } if (a === 'ofiches') { opt.fiches = v; rendre(); } if (e.target.id) { const z = document.getElementById(e.target.id); if (z && a) z.focus(); } });
document.addEventListener('input', e => { if (e.target.id === 'ntitre') N.nom = e.target.value; if (e.target.dataset.titre != null) { D.grp.g[+e.target.dataset.titre].t = e.target.value.replace(/\n/g, ' '); grandir(); garder(); } });
document.addEventListener('submit', e => { e.preventDefault(); const t = $('#ncomp').value.trim(); if (t) { N.comps.push({ n: t, p: '' }); rendre(); $('#ncomp').focus(); } });
document.addEventListener('keydown', e => {
  if (e.target.dataset && e.target.dataset.titre != null && e.key === 'Enter') { e.preventDefault(); e.target.blur(); return; }
  if (V === 'groupes' && e.key === 'Escape' && pris) { pris = ''; return rendre(); }
  if (V !== 'corriger' || boite.open || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) && e.target.type !== 'checkbox') return;
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); return annuler(); } if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
  /* On finit de taper un nom déjà trouvé : ces lettres ne sont pas des couleurs. */
  if (Date.now() < sourd && e.key.length === 1) { sourd = Date.now() + 500; e.preventDefault(); return; }
  const k = e.key.toLowerCase(), hors = cop(qui).e, ch = /^(?:Digit|Numpad)(\d)$/.exec(e.code), fait = f => { e.preventDefault(); f(); };
  if (e.key === 'Enter') { if (e.target.closest && e.target.closest('button') && e.target.matches(':focus-visible')) return; return fait(suivante); }
  if (COUL[k]) return fait(() => colorer(k, '', e.shiftKey && !hors)); if (ch && !/^Arrow|^Home|^End|^Page|^Insert|^Delete|^Clear/.test(e.key)) { const r = D.rem[(+ch[1] + 9) % 10]; return fait(() => r && cocher(r.id)); }
  if (k === 'a') fait(() => sans('abs')); else if (k === 'n') fait(() => sans('nr')); else if (k === 'c') fait(() => chercherEleve(false)); else if (k === 'e') fait(() => $('#ecr').focus()); else if (k === 'm') fait(() => { const m = $('#mot'); m.focus(); m.setSelectionRange(m.value.length, m.value.length); }); else if (k === 'backspace') fait(effacer); else if (k === 'arrowleft') fait(() => voisin(-1)); else if (k === 'arrowright') fait(() => voisin(1));
  else if (k === 'arrowup' || k === 'arrowdown') fait(() => { const i = D.comps.findIndex(c => c.id === viseC), n = D.comps.length; viseC = D.comps[i < 0 ? (k === 'arrowup' ? n - 1 : 0) : (i + (k === 'arrowdown' ? 1 : n - 1)) % n].id; rendre(); });
});
$('#fichier').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; let n; try { n = await reprendre(JSON.parse(await f.text()), true); } catch (x) { return dire(x instanceof SyntaxError ? 'Ce fichier ne peut pas être lu.' : x.message, 5000); } N = null; await chargerAccueil(); rendre(); recopier(); dire(n ? `${n} correction${pl(n)} reprise${pl(n)}.` : 'Tout ce que contient ce fichier est déjà ici.', 3500); };
/* La même correction ouverte ailleurs (autre onglet), ou un test créé entre-temps */
if (canal) canal.onmessage = async e => { const d = (await tousDocs()).find(x => x.id === e.data.id); if (D && d && d.id === D.id && d.maj > D.maj) { D = d; rendre(); } };
addEventListener('focus', async () => { if (!pret || V !== 'accueil' || boite.open || /^(INPUT|TEXTAREA)$/.test((document.activeElement || {}).tagName)) return; const a = JSON.stringify([TESTS, DOCS.map(d => d.maj)]); await chargerAccueil(); if (V === 'accueil' && JSON.stringify([TESTS, DOCS.map(d => d.maj)]) !== a) { if (N && N.t === 'autre' && !N.nom) N = null; rendre(); } });
(async () => {
  try { CLASSES = await reglage('classes') || []; } catch (e) { souciMemoire(); } await chargerAccueil(); pret = true; rendre();
  synchroniser().then(ok => { if (ok && V === 'accueil') rendre(); }).catch(e => console.warn('Recopie des corrections', e));
})();
if (HOTE) HOTE.listes(recevoir);
})();
