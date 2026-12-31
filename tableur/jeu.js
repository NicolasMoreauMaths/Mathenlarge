/* jeu.js — Tableur : l'accueil, le déroulement des missions, les messages.
   La page choisit la classe avec <html data-classe="5e">, "4e" ou "3e". */
import { afficher, plage, lire, nom, estFormule, saisie, net, nombre } from './formules.js';
import { verifier, verifierPrevision, modeleComplet } from './controle.js';
import { expliquer } from './messages.js';
import { creerFeuille, creerClavier, tactile, colorer, propre } from './feuille.js';
import { creerScene } from './scene.js';
import { FICHES } from './fiches.js';
import { creerGuide } from './guide.js';
import { melange } from './etapes.js';
import { h, ico, phrase } from './outils.js';

const ICI = new URL('.', import.meta.url).href, CLASSE = document.documentElement.dataset.classe || '5e';
const { CHAPITRES } = await import(`./missions-${CLASSE}.js`);
const TOUS = CHAPITRES.flatMap(ch => ch.missions.map(m => Object.assign(m, { ch })));
const racine = document.getElementById('jeu');

/* ═════════ Sauvegarde ═════════ */
const CLE = 'mel-ex-' + ({ '5e': '5eme_ch20', '4e': '4eme_ch22', '3e': '3eme_ch19' })[CLASSE] + '_exerciseur2';
let sv = { fait: {}, vus: {}, son: true, dernier: null };
try { const o = JSON.parse(localStorage.getItem(CLE) || '{}'); if (o && typeof o === 'object') sv = Object.assign(sv, o); } catch (e) { /* départ à neuf */ }
const garder = () => { try { localStorage.setItem(CLE, JSON.stringify(sv)); } catch (e) { /* navigation privée */ } };
/* une partie commencée avant l'ajout des premières marches : tout ce qui était ouvert (les anciens numéros 5a1, 5a2… dans l'ordre) le reste */
if (!sv.libres) { let k = 0; const vieux = TOUS.map(n => n.id).filter(i => /^\d[a-e]\d$/.test(i)).sort(); sv.libres = vieux.some(i => sv.fait[i]) ? vieux.filter(i => !sv.fait[i] && k++ < 2) : []; }
const ouverts = () => { const s = new Set(sv.libres); let k = 0; for (const n of TOUS) { if (sv.fait[n.id]) s.add(n.id); else if (k++ < 2) s.add(n.id); } return s; };

const sons = {};
function son(n, v = 1) { if (!sv.son) return; const a = sons[n] || (sons[n] = new Audio(ICI + 'sons/' + n + '.mp3')); try { a.currentTime = 0; a.volume = v; const p = a.play(); p && p.catch(() => {}); } catch (e) { /* pas de son */ } }
const boutonSon = () => { const b = h('button', { class: 'outil', 'aria-label': 'Son', 'aria-pressed': String(sv.son), onclick: () => { sv.son = !sv.son; garder(); b.replaceChildren(ico(sv.son ? 'son' : 'muet')); b.setAttribute('aria-pressed', sv.son); son('prend'); } }, ico(sv.son ? 'son' : 'muet')); return b; };

/* ═════════ Accueil ═════════ */
const accueil = h('main', { class: 'accueil' }), jeu = h('main', { class: 'jeu', hidden: true }); racine.append(accueil, jeu);
let position = 0;
function afficherAccueil() {
  fermerFiche(); clearTimeout(attente); vue && vue.vivre(false); jeu.hidden = true; accueil.hidden = false; L = null; document.title = 'Tableur — Programmation ' + CLASSE.replace('e', 'ème') + ' | Mathenlarge';
  const ok = ouverts(), nb = TOUS.filter(n => sv.fait[n.id]).length, reprise = TOUS.find(n => n.id === sv.dernier && !sv.fait[n.id] && ok.has(n.id)) || TOUS.find(n => !sv.fait[n.id]);
  accueil.replaceChildren(
    h('header', { class: 'affiche' }, h('img', { src: ICI + 'images/affiche.webp', alt: '', width: 1600, height: 640 }),
      h('div', { class: 'coins' }, h('a', { class: 'pilule', href: 'index.html' }, ico('retour'), 'Mathenlarge'), boutonSon()),
      h('div', { class: 'titre-jeu' }, h('h1', null, 'Tableur'), h('p', null, 'Tu changes une donnée, tout suit.'), reprise && h('button', { class: 'gros', onclick: () => aller(reprise.id) }, nb ? 'Continuer' : 'Commencer', ico('suite')))),
    ...CHAPITRES.map(ch => {
      const f = ch.missions.filter(n => sv.fait[n.id]).length;
      return h('section', { class: 'chapitre' }, h('h2', null, ch.titre, h('span', { class: 'jauge', role: 'img', 'aria-label': `${f} missions réussies sur ${ch.missions.length}` }, h('i', { style: `width:${100 * f / ch.missions.length}%` }))),
        h('div', { class: 'grille-cartes' }, ch.missions.map(n => {
          const libre = ok.has(n.id), fait = sv.fait[n.id];
          return h('button', { class: 'carte' + (libre ? '' : ' ferme') + (fait ? ' fait' : ''), disabled: !libre, onclick: () => aller(n.id) }, h('img', { src: ICI + `images/${n.id}.webp`, alt: '', loading: 'lazy', width: 400, height: 240 }), h('span', { class: 'num' }, libre ? (fait ? ico('ok') : String(TOUS.indexOf(n) + 1)) : ico('cadenas')), h('span', { class: 'nom' }, ico(n.genre || 'ecrire'), n.titre));
        })));
    }));
  scrollTo(0, position);
}
const aller = id => { if (!accueil.hidden) position = scrollY; son('prend'); location.hash = id; };
function router() { const n = TOUS.find(x => x.id === location.hash.slice(1)); if (n && ouverts().has(n.id)) ouvrir(n); else { if (location.hash.length > 1) history.replaceState(null, '', location.pathname); afficherAccueil(); } }
addEventListener('hashchange', router);

/* ═════════ Écran de jeu ═════════ */
let L = null, ie = 0, E = null, manche = 0, spec = null, fini = false, saisies = 0, erreurs = 0, graph = null, selG = {}, actifG = 'noms', attente = 0, trouvees = new Set(), vue = null, F, K, cible = null, essaiEnCours = null, contexte = null, GU = null, avantSaisie = {}, teteChoisie = null;
const M = {};
function batir() {
  M.titre = h('h1'); M.consigne = h('div', { class: 'consigne', 'aria-live': 'polite' }); M.scene = h('div', { class: 'scene' }); M.reponse = h('div', { class: 'reponse', hidden: true }); M.message = h('div', { class: 'message', 'aria-live': 'polite', hidden: true });
  M.relance = h('button', { class: 'outil relance', 'aria-label': 'Relancer les tirages', title: 'Relancer les tirages', hidden: true, onclick: () => { son('question', .5); F.retirer(); majScene(); } }, ico('des')); M.scene.append(M.relance);
  F = creerFeuille({ frappe: () => conseiller(), tete: teteCliquee, change: changement, selection: choisie, refus, zone: zoneChoisie, clic: cliquee, son, edition: oui => { jeu.classList.toggle('tape', oui || document.activeElement === M.rep); if (oui) { cible = null; dire(null); } conseiller(); } });
  K = creerClavier(touche); M.signes = h('div', { class: 'signes' });
  F.barre.after(M.signes);
  jeu.append(h('header', { class: 'barre' }, h('button', { class: 'outil', 'aria-label': 'Toutes les missions', onclick: () => { location.hash = ''; } }, ico('retour')), M.titre, M.indice = h('button', { class: 'outil', 'aria-label': 'Indice', title: 'Indice', onclick: indice }, ico('indice')), h('button', { class: 'outil', 'aria-label': 'Recommencer', title: 'Recommencer', onclick: () => ouvrir(L) }, ico('neuf')), boutonSon()),
    h('section', { class: 'gauche' }, M.consigne, M.scene, M.reponse, M.message), h('section', { class: 'droite' }, F.el, K.el));
  K.el.hidden = true; GU = creerGuide({ F, K, doigt, champ: () => cible }); M.consigne.after(GU.aide); vue = creerScene(M.scene);
}
const doigt = () => tactile(), conseiller = () => GU && GU.conseil(E, fini || attente || !M.message.hidden && M.message.classList.contains('oui'));
/* une touche du clavier de formules va dans la feuille, ou dans la case de réponse */
function touche(k) {
  son('prend', .25);
  if (cible) { const c = cible; if (k === 'OK') { M.valider && M.valider(); return; } if (k === 'EFF') { const a = c.selectionStart, b = c.selectionEnd; c.setRangeText('', a === b ? Math.max(0, a - 1) : a, b, 'end'); } else c.setRangeText(k, c.selectionStart, c.selectionEnd, 'end'); c.dispatchEvent(new Event('input')); return; }
  if (k === 'OK') return F.valider(); F.inserer(k);
}
const FN = { '5e': ['SOMME', 'MOYENNE'], '4e': ['SOMME', 'MOYENNE', 'MAX', 'MIN', 'MEDIANE'], '3e': ['SOMME', 'MOYENNE', 'MEDIANE', 'MAX', 'MIN'] }[CLASSE];
function clavier(mode) {
  const fonctions = L.fn || (L.sansFn ? [] : FN), mots = L.mots || []; K.regler({ mode: mode === 'formule' && L.signes === '' ? 'nombre' : mode, signes: L.signes, simple: CLASSE === '5e' || L.signes !== undefined, fonctions: mode === 'nombre' ? [] : fonctions, mots: mode === 'nombre' ? [] : mots });
  const cache = L.signes === '' || !!E && E.t !== 'formule'; if (cache !== M.signes.hidden) { M.signes.hidden = cache; F.taille(); } /* les signes ne servent que pour écrire une formule */ M.signes.replaceChildren(...['=', '+', '-', '*', '/', '(', ')', ':', ...(CLASSE === '5e' || L.signes !== undefined ? [] : ['$'])].filter(k => L.signes === undefined || L.signes.includes(k)).concat(fonctions.some(f => /SI|ALEA/.test(f)) ? [';', '<', '>'] : []).map(k => h('button', { type: 'button', 'aria-label': k, onpointerdown: e => { e.preventDefault(); cible = null; F.inserer(k); }, onclick: e => e.detail === 0 && F.inserer(k) }, k === '-' ? '−' : k)), ...fonctions.map(f => h('button', { type: 'button', class: 'fn', onpointerdown: e => { e.preventDefault(); cible = null; F.inserer(f + '('); }, onclick: e => e.detail === 0 && F.inserer(f + '(') }, f)));
}
const g = r => F.val(r);
Object.defineProperty(g, 'zone', { get: () => F.zone() });
g.n = (r, d = 0) => { const v = F.val(r); return typeof v === 'number' && isFinite(v) ? v : d; };
g.est = r => typeof F.val(r) === 'number'; g.s = z => plage(z).map(r => F.val(r)); g.t = r => { const v = F.val(r); return v === '' ? '' : afficher(v, F.fmt(r)); };
g.brut = r => F.cellules()[r]; Object.defineProperties(g, { repere: { get: () => spec && spec.repere }, fini: { get: () => fini }, sel: { get: () => F.selection() }, graph: { get: () => graph }, tete: { get: () => teteChoisie }, trouvees: { get: () => trouvees }, etape: { get: () => ie } });
const majScene = vite => vue.maj(g, vite);

let tirageCourant = null;
/* la feuille d'une mission : l (lignes de valeurs), fmt, titres, lignes, cols, larg */
function poserFeuille(f, garde) {
  const c = {}; f.l.forEach((lg, i) => lg.forEach((v, j) => { if (v !== null && v !== '' && v !== undefined) c[nom(j + 1, i + 1)] = v; }));
  spec = { ...f, cols: f.cols || Math.max(...f.l.map(x => x.length)), lignes: f.lignes || f.l.length };
  const plein = { ...c }; for (const e of L.etapes) if (e.t === 'remplir') Object.assign(plein, e.en); else if (e.t === 'formule') Object.assign(plein, modeleComplet(e.en)); if (f.apercu) Object.assign(plein, f.apercu);
  F.regler({ libres: [], cachees: f.cachees || [], zone: false, clic: false, gele: false }); F.charger(spec, c, plein);
}
async function ouvrir(n) {
  clearTimeout(attente); attente = 0; fermerFiche(); if (!jeu.firstChild) batir(); L = n; sv.dernier = n.id; garder(); accueil.hidden = true; jeu.hidden = false; scrollTo(0, 0); document.title = n.titre + ' — Tableur | Mathenlarge';
  jeu.classList.toggle('doigt', doigt()); jeu.classList.toggle('nu', !!n.nu); jeu.classList.remove('tape'); K.el.hidden = !doigt(); fini = false; ie = 0; manche = 0; graph = null; essaiEnCours = null; dire(null); M.titre.replaceChildren(h('b', null, TOUS.indexOf(n) + 1), n.titre); M.relance.hidden = !n.hasard;
  if (n.feuille) poserFeuille(typeof n.feuille === 'function' ? (n._f = n.feuille()) : n.feuille); clavier('formule'); vue.vivre(true);
  tirageCourant = null; const e0 = n.etapes.find(x => x.t !== 'fiche'); if (e0.t === 'serie') preparerManche(e0);
  vue.poser(n.scene, g, true); commencer();
}

function preparerManche(s) { tirageCourant = s.cree(manche); if (tirageCourant.feuille) poserFeuille(tirageCourant.feuille); }
function commencer() {
  const e = L.etapes[ie]; jeu.classList.remove('tape'); M.reponse.hidden = true; M.reponse.replaceChildren(); M.rep = M.valider = null; cible = null; saisies = 0; erreurs = 0; trouvees = new Set(); contexte = null; teteChoisie = null; E = null; F.eclairer(null); F.tracer(null); GU.cacher();
  if (e.t === 'fiche') { ie++; if (sv.vus[e.f]) return commencer(); F.regler({ libres: [], clic: false, zone: false }); fiche(e.f, () => commencer()); return; }
  if (e.t === 'serie') { if (!tirageCourant) preparerManche(e); E = tirageCourant.etape; } else E = e;
  if (E.vide) F.ecrire(Object.fromEntries(plage(E.vide).map(r => [r, ''])), true); if (E.depart) { F.ecrire(E.depart, true); majScene(); }
  const cib = ['formule', 'trous'].includes(E.t) ? Object.keys(modeleComplet(E.en)) : []; F.regler({ libres: [...(E.t === 'trous' ? [] : cib), ...[].concat(E.libre || []).flatMap(z => plage(z)), ...(E.t === 'donnee' ? E.cellules.flatMap(z => plage(z)) : [])], clic: E.t === 'clic' && !E.confirme, tete: E.t === 'tete', formules: !!E.formules, zone: ['plage', 'graphique'].includes(E.t), gele: false }); F.neuf(); avantSaisie = F.cellules();
  clavier(E.t === 'nombre' ? 'nombre' : E.t === 'prevoir' ? 'prevoir' : E.t === 'nom' ? 'nom' : E.mot || E.t === 'remplir' && Object.values(E.en).some(v => typeof v === 'string') ? 'mot' : 'formule'); consigne(); M.indice.hidden = !E.i;
  ({ nombre: poserNombre, choix: poserChoix, prevoir: poserPrevoir, graphique: poserGraphique, plage: poserPlage, formule: poserFormule, trous: poserTrous, nom: poserNom, clic: poserClic }[E.t] || (() => {}))();
  if (E.sel) F.choisir(E.sel, false, true); else if (E.t === 'donnee') F.choisir(plage(E.cellules[0])[0], false, true); else if (E.t === 'formule' && !E.depart && !E.glisse && cib.length) F.choisir(cib[0], false, true); else if (E.t !== 'formule') F.oublier();
  if (!doigt() && F.selection() && ['formule', 'donnee', 'remplir'].includes(E.t)) F.cadre.focus({ preventScroll: true }); /* on peut taper tout de suite */
  F.cadre.classList.toggle('appelle', !!E.appelle || !!E.glisse); majScene(); if (E.t === 'nom') F.marquer({ [E.r]: 'cible' }); if (E.eclaire) F.eclairer(E.eclaire); conseiller();
}
function consigne() {
  const e = L.etapes[ie], vraies = L.etapes.filter(x => x.t !== 'fiche'), k = vraies.indexOf(e), n = e.t === 'serie' ? e.n : vraies.length, i = e.t === 'serie' ? manche : k, melee = vraies.length > 1 && vraies.some(x => x.t === 'serie');
  const total = melee ? vraies.reduce((s, x) => s + (x.t === 'serie' ? x.n : 1), 0) : n, ici = melee ? vraies.slice(0, k).reduce((s, x) => s + (x.t === 'serie' ? x.n : 1), 0) + (e.t === 'serie' ? manche : 0) : i;
  M.consigne.replaceChildren(h('p', null, phrase(auDoigt(typeof E.q === 'function' ? E.q(g) : E.q))), total > 1 ? h('div', { class: 'pas-a-pas', role: 'img', 'aria-label': `étape ${ici + 1} sur ${total}` }, Array.from({ length: total }, (_, j) => h('i', { class: j < ici || fini ? 'fait' : j === ici ? 'ici' : '' }))) : '');
}
/* ── Messages ── */
const auDoigt = t => doigt() ? String(t).replace(/([Cc])lique sur/g, (_, c) => c === 'C' ? 'Touche' : 'touche') : t; /* au téléphone, on touche */
function dire(t, ton = 'info', boutons) { M.message.hidden = !t; if (!t) return; if (L && L.cases) t = [].concat(t).map(x => x && String(x).replace(/cellule/g, 'case')); M.message.className = 'message ' + ton; M.message.replaceChildren(h('div', { class: 'dit' }, [].concat(t).filter(Boolean).map(x => h('p', null, phrase(auDoigt(x))))), boutons && boutons.length ? h('div', { class: 'actions' }, boutons) : h('button', { class: 'fermer', 'aria-label': 'Fermer', onclick: () => dire(null) }, ico('x'))); }
function indice() { if (E && E.i && !fini) { F.edite() && F.valider(); M.rep && M.rep.blur(); son('question', .5); dire(E.i, 'info'); } }
function refus(r) { if (fini || !E) return; const v = F.cellules()[r]; if (v === undefined) { if (E.t === 'formule' || E.t === 'donnee') dire(`On n'a pas besoin de ${r} ici. Les cellules à remplir sont en jaune.`, 'info'); } else dire(estFormule(v) ? `${r} contient déjà une formule. Les cellules à modifier sont en jaune.` : `${r} est une donnée du problème. Les cellules à modifier sont en jaune.`, 'info'); }
const titreDe = r => { const p = lire(r), c = F.cellules(), t = c[nom(p.c, spec.titres === 0 ? 0 : 1)]; return p.l > 1 && typeof c[nom(1, p.l)] === 'string' && p.c > 1 && !estFormule(c[nom(1, p.l)]) ? c[nom(1, p.l)] : null; };
function echec(d) {
  erreurs++; son('faux'); const x = expliquer(d, { cellules: F.cellules(), val: r => F.val(r), titre: titreDe }), m = {}; if (d.cellule) m[d.cellule] = 'non'; if (x.montre && x.montre !== d.cellule) m[x.montre] = 'montre'; F.marquer(m);
  dire(x.textes, 'non', x.demo && F.cellules()[x.demo] !== undefined && typeof F.cellules()[x.demo] === 'number' ? [h('button', { class: 'second', onclick: () => demontrer(x.demo, d.cellule) }, ico('lire'), 'Regarde')] : null);
}
async function demontrer(r, c) { /* on change la donnée : la cellule de l'élève ne bouge pas */
  const v = F.cellules()[r], n = v + Math.max(1, Math.round(Math.abs(v) * .5)), av = L; F.regler({ gele: true }); F.ecrire({ [r]: n }); F.marquer({ [r]: 'montre', [c]: 'non' }); majScene(); dire([`${r} passe de ${nombre(v)} à ${nombre(n)}. Et ${c} ? Elle n'a pas bougé.`, 'Avec le nom de la cellule dans la formule, tout suivrait.'], 'non'); son('question', .5);
  await new Promise(f => setTimeout(f, 3400)); if (L !== av || F.cellules()[r] !== n) return; F.ecrire({ [r]: v }, true); F.regler({ gele: false }); F.marquer({ [c]: 'non' }); majScene();
}
/* ── Réactions de la feuille ── */
function changement(refs, cause) {
  majScene(); if (!E || jeu.hidden) return; if (fini) return;
  if (cause === 'annule' || cause === 'efface') { dire(null); compter(); if (E.t !== 'donnee') return; }
  if (cause === 'saisie') { saisies++; compter(); }
  if (E.t === 'remplir') return rempli(refs[0]);
  if (E.glisse && cause === 'saisie' && refs[0] !== E.source) { son('faux'); F.ecrire({ [refs[0]]: avantSaisie[refs[0]] }, true); F.neuf(); dire('Pas besoin d\'écrire : la formule existe déjà. Recopie-la avec le petit carré vert.', 'info'); majScene(); return; }
  if (E.t === 'formule') {
    const cel = F.cellules(), mod = E.depart && modeleComplet(E.en); if (E.depart) for (const [r, v] of Object.entries(E.depart)) if (cel[r] === v && v !== mod[r]) delete cel[r]; const d = verifier(cel, E);
    if (d.etat === 'ok') { if (E.max && saisies > E.max) { son('faux'); dire([`Tout est juste, mais tu as écrit ${saisies} formules. ${E.max > 1 ? E.max + ' suffisent' : 'Une seule suffit'} : recopie-la.`], 'non', [h('button', { class: 'second', onclick: () => { F.ecrire(Object.fromEntries(Object.keys(modeleComplet(E.en)).map(c => [c, ''])), true); if (E.depart) F.ecrire(E.depart, true); saisies = 0; compter(); dire(null); majScene(); F.neuf(); } }, 'Effacer et réessayer')]); return; } return reussir(); }
    if (d.etat === 'faux') return echec(d);
    const z = Object.keys(E.en).map(plage).find(p => p.includes(refs[0])) || [], reste = z.filter(c => d.vides.includes(c)); if (reste.length > 1) { dire(`C'est juste en ${refs[refs.length - 1]}. Il reste ${reste.length} cellules à remplir dans ${lire(z[0]).c === lire(z[z.length - 1]).c ? 'cette colonne' : lire(z[0]).l === lire(z[z.length - 1]).l ? 'cette ligne' : 'le tableau'}.`, 'info'); F.cadre.classList.add('appelle'); } else dire(null); return;
  }
  if (E.t === 'donnee') { const v = F.cellules()[refs[0]]; if (v !== undefined && typeof v !== 'number' && !E.texte) { dire('Dans cette cellule, on attend un nombre.', 'non'); return; } if (v === undefined) return; if (E.but(g)) reussir(); else { const t = E.dit && E.dit(g); dire(t || null, 'info'); } }
}
function choisie(a) { if (L && L.scene && L.scene.suit) majScene(); if (E && E.confirme && M.elue) M.elue.disabled = false; conseiller(); if (['plage', 'graphique'].includes(E && E.t) && !doigt()) zoneProvisoire(); }
function compter() { if (E.max && M.compte) { M.compte.textContent = `Formules écrites : ${saisies} / ${E.max}`; M.compte.classList.toggle('trop', saisies > E.max); } }
function poserFormule() { if (E.max) { M.reponse.hidden = false; M.reponse.replaceChildren(M.compte = h('span', { class: 'compte' })); compter(); } }
/* compléter une formule avec des étiquettes */
function poserTrous() {
  const n = E.trous.filter(x => x === '_').length, mis = Array(n).fill(null); let ici = 0; const cel = Object.keys(E.en)[0];
  const dessiner = () => { let k = 0; M.reponse.hidden = false; M.reponse.replaceChildren(h('div', { class: 'trous' }, h('span', { class: 'cel' }, cel), E.trous.map(x => { if (x !== '_') return h('b', null, x); const i = k++; return h('button', { class: 'trou' + (i === ici ? ' ici' : '') + (mis[i] ? ' plein' : ''), 'aria-label': mis[i] || 'case vide', onclick: () => { mis[i] = null; ici = i; dessiner(); } }, mis[i] || '\u00a0'); })), h('div', { class: 'etiquettes' }, E.etiquettes.map(t => h('button', { onclick: () => { son('prend', .5); mis[ici] = t; ici = mis.indexOf(null); dessiner(); if (ici < 0) tester(); } }, t)))); };
  const tester = () => { k0 = 0; const f = E.trous.map(x => x === '_' ? mis[k0++] : x).join(''); F.ecrire({ [cel]: f }); F.choisir(cel, false, true); majScene(); const d = verifier(F.cellules(), E); if (d.etat === 'ok' && !(E.exact && f !== Object.values(E.en)[0])) return reussir(); if (d.etat === 'ok') { erreurs++; son('faux'); F.marquer({ [cel]: 'non' }); dire(E.exact, 'non'); } else echec(d); ici = 0; }; let k0 = 0; dessiner();
}
/* l'élève écrit un nombre ou un mot dans une case */
const memeMot = (a, b) => typeof b === 'number' ? a === b : String(a).trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase() === String(b).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
function rempli(r) {
  const cel = F.cellules(), v = cel[r], av = avantSaisie[r]; if (v === undefined) { if (av !== undefined) { F.ecrire({ [r]: av }, true); F.neuf(); majScene(); } return; }
  const juste = c => cel[c] !== undefined && memeMot(cel[c], E.en[c]), reste = Object.keys(E.en).filter(c => !juste(c)), ok = Object.fromEntries(Object.keys(E.en).filter(juste).map(c => [c, 'ok']));
  if (E.en[r] !== undefined && juste(r)) { if (typeof E.en[r] === 'string') F.ecrire({ [r]: E.en[r] }, true); avantSaisie = F.cellules(); F.marquer(ok); if (!reste.length) return reussir(); son('juste', .6); dire(`Oui. Encore ${reste.length}.`, 'info'); conseiller(); return; }
  erreurs++; son('faux'); const ailleurs = reste.find(c => memeMot(v, E.en[c])), mot = typeof v === 'number' ? nombre(v) : `« ${v} »`, attendu = E.en[r];
  const t = (E.non && E.non(r, v, g)) || (ailleurs && ailleurs !== r ? `Tu as bien écrit ${mot}, mais pas dans la bonne case : tu l'as mis en ${r}.` : attendu === undefined ? `Rien à écrire en ${r} pour cette question. Relis la consigne.` : typeof attendu === 'number' && typeof v !== 'number' ? 'Dans cette case, on attend un nombre.' : typeof attendu === 'string' && typeof v === 'number' ? 'Dans cette case, on attend un mot.' : `Tu as écrit ${mot} en ${r}. Relis la consigne : que faut-il écrire ?`);
  F.ecrire({ [r]: av }, true); F.neuf(); F.oublier(); F.marquer({ ...ok, [r]: 'non' }); majScene(); dire(t, 'non'); conseiller();
}
/* la lettre d'une colonne, le numéro d'une ligne */
function teteCliquee(t) {
  if (fini || !E || E.t !== 'tete' || attente) return; const L1 = /\d/.test(E.bon); if (!t) { dire(L1 ? 'Ça, c\'est une case. Le numéro de la ligne est tout à gauche.' : 'Ça, c\'est une case. La lettre de la colonne est tout en haut.', 'info'); return; }
  teteChoisie = t; F.eclairer(t); majScene(); if (t === E.bon) return reussir(); erreurs++; son('faux'); const N1 = /\d/.test(t);
  dire((E.non && (typeof E.non === 'function' ? E.non(t, g) : E.non[t])) || (N1 && !L1 ? `${t}, c'est le numéro d'une ligne. Les colonnes ont une lettre.` : !N1 && L1 ? `${t}, c'est la lettre d'une colonne. Les lignes ont un numéro.` : N1 ? `La ligne ${t} s'est éclairée. Lis ce qu'il y a dedans : est-ce la bonne ?` : `La colonne ${t} s'est éclairée. Lis son titre : est-ce la bonne ?`), 'non'); if (L.etapes[ie].t === 'serie') retirer();
}
/* choisir librement une case, puis dire « c'est elle » */
function poserClic() { if (!E.confirme) return; M.reponse.hidden = false; M.reponse.replaceChildren(M.elue = h('button', { class: 'gros', disabled: true, onclick: () => { const r = F.selection(); if (r) cliquee(r); } }, 'C\'est elle')); }
function poserNom() {
  const c = champRep(false, null, 'nom'); c.setAttribute('aria-label', 'Le nom de la case entourée'); c.setAttribute('placeholder', '?'); c.setAttribute('maxlength', '4'); F.regler({ gele: true }); conseiller();
  M.valider = () => {
    const v = c.value.replace(/\s/g, '').toUpperCase(), p = lire(E.r); if (!v) return; if (v === E.r) { c.value = v; c.blur(); jeu.classList.remove('tape'); cible = null; return reussir(); }
    const q = /^[A-Z]\d+$/.test(v) && lire(v), t = /^\d+[A-Z]$/.test(v) ? 'La lettre s\'écrit en premier, le numéro ensuite.' : !q ? 'Le nom d\'une case, c\'est une lettre suivie d\'un numéro. Rien d\'autre.' : q.c === p.l && q.l === p.c ? 'Tu as mélangé les deux : la lettre se lit en haut, le numéro se lit à gauche.' : q.c === p.c ? 'La lettre est bonne. Pour le numéro, va tout droit vers la gauche.' : q.l === p.l ? 'Le numéro est bon. Pour la lettre, monte tout droit jusqu\'en haut.' : 'Suis le chemin éclairé : tout droit vers le haut, puis tout droit vers la gauche.';
    c.blur(); jeu.classList.remove('tape'); cible = null; erreurs++; son('faux'); F.tracer(E.r); F.marquer({ [E.r]: 'cible' }); dire(t, 'non'); if (L.etapes[ie].t === 'serie') retirer();
  };
}
function cliquee(r) {
  if (fini || !E || E.t !== 'clic' || attente === -1) return; if (E.lire && E.lire.includes(r)) { dire(`${r} contient ${g.brut(r)}`, 'info'); return; } if (E.bon.includes(r)) { trouvees.add(r); son('juste', .6); F.marquer(Object.fromEntries([...trouvees].map(c => [c, 'ok']))); if (trouvees.size === E.bon.length) return reussir(); dire(`Oui. Encore ${E.bon.length - trouvees.size}.`, 'info'); majScene(); return; }
  const p = lire(r), t = E.non && (typeof E.non === 'function' ? E.non(r, g) : E.non[r]); erreurs++; son('faux'); F.marquer({ ...Object.fromEntries([...trouvees].map(c => [c, 'ok'])), [r]: 'non' }); conseiller(); dire(t || `Tu as choisi ${r} : colonne ${nom(p.c, 1)[0]}, ligne ${p.l}.`, 'non'); if (L.etapes[ie].t === 'serie' && !E.bon.slice(1).length) retirer();
}
/* une erreur dans une série : on lit l'explication, puis une nouvelle question arrive */
function retirer() { attente = -1; F.regler({ clic: false }); M.reponse.querySelectorAll('button,input').forEach(b => { b.disabled = true; }); const t = M.message.querySelector('.fermer'); t && t.replaceWith(h('button', { class: 'gros', onclick: () => { attente = 0; dire(null); preparerManche(L.etapes[ie]); vue.maj(g, true); commencer(); } }, 'Une autre', ico('suite'))); }
function champRep(long, unite, mode) {
  const c = M.rep = h('input', { class: 'rep' + (long ? ' long' : ''), type: 'text', autocomplete: 'off', autocapitalize: 'off', autocorrect: 'off', spellcheck: 'false', 'aria-label': 'Ta réponse' }); if (matchMedia('(pointer:coarse)').matches) c.setAttribute('inputmode', 'none');
  c.addEventListener('focus', () => { F.edite() && F.valider(); cible = c; clavier(mode); jeu.classList.add('tape'); conseiller(); }); c.addEventListener('blur', () => { setTimeout(() => { if (document.activeElement !== c) { if (cible === c) cible = null; if (!F.edite()) jeu.classList.remove('tape'); } }, 80); }); c.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); M.valider(); } });
  M.reponse.hidden = false; M.reponse.replaceChildren(h('label', null, c, unite && h('span', null, unite)), h('button', { class: 'gros', onclick: () => M.valider() }, 'Vérifier')); if (!doigt()) setTimeout(() => M.rep === c && !M.rep.disabled && !document.querySelector('.voile') && c.focus({ preventScroll: true }), 60); return c;
}
function poserNombre() {
  const c = champRep(false, E.unite, 'nombre'); M.valider = () => {
    const v = saisie(c.value.replace(/[€%°C]|km|min/g, '')); if (v === '') return; if (typeof v !== 'number') { dire(/\d\.\d/.test(c.value) ? 'Écris une virgule, pas un point.' : 'On attend un nombre.', 'info'); return; } c.blur(); jeu.classList.remove('tape'); cible = null;
    const b = typeof E.rep === 'function' ? E.rep(g) : E.rep; if (Math.abs(v - b) <= (E.tol || 1e-6)) return reussir(); erreurs++; son('faux'); const t = (E.non || []).find(([x]) => Math.abs((typeof x === 'function' ? x(g) : x) - v) < 1e-6); dire(t ? t[1] : E.faux || 'Ce n\'est pas ce nombre. Regarde bien la feuille.', 'non'); if (L.etapes[ie].t === 'serie') retirer();
  };
}
function poserChoix() {
  const bon = E.choix[0], l = E.ordre ? E.choix : melange(E.choix); M.reponse.classList.toggle('trois', l.length === 3 && l.every(o => String(Array.isArray(o) ? o[0] : o).length < 15)); M.reponse.hidden = false; M.reponse.replaceChildren(...l.map(o => { const t = Array.isArray(o) ? o[0] : o; const b = h('button', { class: 'choix', onclick: () => { if (o === bon) { b.classList.add('bon'); M.reponse.querySelectorAll('button').forEach(x => { x.disabled = true; }); return reussir(); } b.classList.add('faux'); b.disabled = true; erreurs++; son('faux'); if (E.montre) F.tracer(E.montre); dire(o[1] || 'Non, regarde encore.', 'non'); if (L.etapes[ie].t === 'serie') retirer(); } }, phrase(t)); return b; }));
}
function poserPrevoir() {
  const c = champRep(true, null, 'prevoir'); c.setAttribute('placeholder', '='); M.valider = async () => {
    if (!c.value.trim()) return; c.blur(); jeu.classList.remove('tape'); cible = null; const d = verifierPrevision(c.value, F.cellules()[E.de], E.de, E.vers);
    if (!d.ok) { erreurs++; son('faux'); dire(expliquer({ ...d, cellule: E.vers }, { cellules: { ...F.cellules(), [E.vers]: propre(net(c.value)) }, val: g }).textes, 'non'); if (L.etapes[ie].t === 'serie') retirer(); return; }
    son('juste', .6); M.reponse.querySelectorAll('button,input').forEach(b => { b.disabled = true; }); const cop = plage(E.copie || E.vers); F.regler({ libres: cop }); F.choisir(E.de, false, true); const l = L; if (E.bloc) { const a = lire(E.de), b = lire(cop[cop.length - 1]); await F.remplir({ a, b: a }, { l: b.l }); if (L === l) await F.remplir({ a, b: { c: a.c, l: b.l } }, { c: b.c }); } else await F.remplir(E.de, cop[cop.length - 1]); if (L !== l) return; F.regler({ libres: [] }); F.choisir(E.vers, false, true); if (d.dollar) E._dit = `Le tableur garde le $ : il écrit ${d.bonne}.`; reussir();
  };
}
/* ── Plages et graphiques ── */
function zoneProvisoire() { zoneChoisie(F.zone(), true); }
function zoneChoisie(z, prov) {
  if (!E) return; if (E.t === 'plage') { M.plage && (M.plage.textContent = E.compte ? `${z.length} case${z.length > 1 ? 's' : ''}` : z.length > 1 ? z[0] + ':' + z[z.length - 1] : z[0] || ''); if (L.scene.suit) majScene(); conseiller(); return; }
  if (E.t !== 'graphique' || fini || !z.length) return; selG[actifG] = z.length > 1 ? z[0] + ':' + z[z.length - 1] : z[0]; dessinerZones();
}
function poserPlage() { M.reponse.hidden = false; M.reponse.replaceChildren(h('span', { class: 'compte' }, 'Ma sélection : ', M.plage = h('b', null, '')), h('button', { class: 'gros', onclick: () => { const z = F.zone(); if (!z.length) return; const b = plage(E.bon), s = z.join() === b.join(); if (s) return reussir(); erreurs++; son('faux'); const plus = z.find(r => !b.includes(r)), moins = b.find(r => !z.includes(r)); dire(plus && moins ? 'Ce ne sont pas les bonnes cellules.' : plus ? `Tu prends ${plus} en trop.` : `Il manque ${moins}. Fais glisser depuis la première cellule jusqu'à la dernière.`, 'non'); if (L.etapes[ie].t === 'serie') retirer(); } }, 'Vérifier')); }
function poserGraphique() { selG = { noms: '', valeurs: '', sorte: E.sortes && E.sortes.length > 1 ? '' : (E.sortes || [E.sorte])[0] }; actifG = 'noms'; M.reponse.hidden = false; dessinerZones(); }
function dessinerZones() {
  const Zn = (k, t) => h('button', { class: actifG === k ? 'ici' : '', onclick: () => { actifG = k; F.oublier(); dessinerZones(); } }, t, h('small', null, selG[k] || '…')), so = E.sortes || [E.sorte];
  M.reponse.replaceChildren(h('div', { class: 'zones' }, Zn('noms', 'Les noms'), Zn('valeurs', 'Les valeurs')), so.length > 1 ? h('div', { class: 'sortes' }, so.map(s => h('button', { class: selG.sorte === s ? 'ici' : '', 'aria-label': { barres: 'Diagramme en barres', circulaire: 'Diagramme circulaire', courbe: 'Courbe' }[s], title: { barres: 'Diagramme en barres', circulaire: 'Diagramme circulaire', courbe: 'Courbe' }[s], onclick: () => { selG.sorte = s; son('prend', .5); dessinerZones(); } }, ico(s)))) : '', h('button', { class: 'gros', disabled: !selG.noms || !selG.valeurs || !selG.sorte, onclick: tracer }, 'Tracer'));
}
function tracer() {
  graph = { ...selG }; majScene(); const n = plage(graph.noms), v = plage(graph.valeurs), bon = graph.noms === E.noms && graph.valeurs === E.valeurs; let t = null;
  if (n.length !== v.length) t = `Il y a ${n.length} noms et ${v.length} valeurs. Il en faut autant.`; else if (graph.noms === E.valeurs && graph.valeurs === E.noms) t = 'Tu as échangé les noms et les valeurs.'; else if (!bon && [...n, ...v].some(r => lire(r).l <= (spec.titres ?? 1))) t = 'Tu as pris la ligne des titres. Le tableur la dessine comme une donnée.'; else if (v.some(r => typeof F.val(r) !== 'number')) t = 'Les valeurs doivent être des nombres.'; else if (!bon) t = E.faux || 'Ce ne sont pas les bonnes cellules. Relis la question.'; else if (E.sortes && graph.sorte !== E.sorte) t = E.sorteFaux || 'Ce type de graphique ne répond pas bien à la question.';
  if (t) { erreurs++; son('faux'); dire(t, 'non'); } else { son('pose'); reussir(); }
}
/* ── Réussite ── */
function reussir() {
  if (E.apres) { F.ecrire(E.apres); majScene(); } GU.cacher(); F.regler({ gele: true, tete: false }); F.cadre.classList.remove('appelle'); M.reponse.querySelectorAll('button,input').forEach(b => { b.disabled = true; }); M.indice.hidden = true; const l = L, e = E, dernier = ie === L.etapes.length - 1 && (L.etapes[ie].t !== 'serie' || manche + 1 >= L.etapes[ie].n), dit = [e._dit, typeof e.d === 'function' ? e.d(g) : e.d].filter(Boolean); delete e._dit;
  if (e.t !== 'clic' && e.t !== 'choix' && e.t !== 'remplir' && e.t !== 'nom') F.marquer({}); if (e.t === 'nom') { F.tracer(e.r); F.marquer({ [e.r]: 'ok' }); } clearTimeout(attente); const suite = () => { if (L !== l) return; attente = 0; if (L.etapes[ie].t === 'serie' && ++manche < L.etapes[ie].n) { preparerManche(L.etapes[ie]); vue.maj(g, true); } else { ie++; manche = 0; tirageCourant = null; } if (ie >= L.etapes.length) return gagner(dit); dire(null); if (L.etapes[ie].t === 'serie' && !tirageCourant) preparerManche(L.etapes[ie]); commencer(); };
  if (dernier) { attente = setTimeout(suite, 900); return; } son('juste', .7);
  if (dit.length) dire(dit, 'oui', [h('button', { class: 'gros', onclick: suite }, 'Suite', ico('suite'))]); else { dire('Juste !', 'oui', [h('span')]); attente = setTimeout(suite, 1000); }
}
const suivante = () => { const n = TOUS[TOUS.indexOf(L) + 1]; return n && ouverts().has(n.id) ? n : null; };
function gagner(dit) {
  fini = true; F.regler({ formules: false }); ie = L.etapes.length - 1; const avant = sv.fait[L.id]; sv.fait[L.id] = 1; garder(); son('gagne'); consigne(); majScene();
  const donnees = Object.entries(F.cellules()).filter(([, v]) => typeof v === 'number').map(([r]) => r), aFormule = Object.values(F.cellules()).some(estFormule); F.regler({ gele: false, clic: false, zone: false, libres: aFormule && !(spec.cachees || []).length ? donnees : [] });
  const l = ['Mission réussie !', ...dit]; if (!avant && TOUS.every(x => sv.fait[x.id])) l.push('Toutes les missions sont réussies, bravo !'); boutonsFin(l);
}
function boutonsFin(l) {
  const s = L.essai, n = suivante(); dire(l, 'oui fin', [s && h('button', { class: 'second', onclick: essayer }, essaiEnCours ? 'Remettre' : phrase(s.t)), n ? h('button', { class: 'gros', onclick: () => aller(n.id) }, n.ch === L.ch ? 'Suivante' : 'Chapitre suivant', ico('suite')) : h('button', { class: 'gros', onclick: () => { location.hash = ''; } }, 'Toutes les missions')].filter(Boolean));
}
/* « Et si… ? » : une donnée change, la feuille et le décor suivent */
function essayer() {
  const s = L.essai; if (essaiEnCours) { F.ecrire(essaiEnCours); essaiEnCours = null; F.marquer({}); majScene(); boutonsFin(['Mission réussie !']); return; } const c = F.cellules(); essaiEnCours = Object.fromEntries(Object.keys(s.c).map(r => [r, c[r]])); son('pose'); F.ecrire(s.c); F.marquer(Object.fromEntries(Object.keys(s.c).map(r => [r, 'montre']))); majScene(); boutonsFin([typeof s.d === 'function' ? s.d(g) : s.d || 'Toutes les formules se sont recalculées.']);
}
/* ═════════ Fiche ═════════ */
let voile = null, apresFiche = null;
function fermerFiche() { if (voile) { voile.remove(); voile = null; } }
function fiche(id, suite) {
  fermerFiche(); const f = FICHES[id]; const ok = h('button', { class: 'gros', onclick: () => { sv.vus[id] = 1; garder(); fermerFiche(); son('prend'); suite && suite(); } }, 'Compris');
  let mini = null; if (f.ex) { const x = f.ex, p = lire(x.ici), nl = x.l.length, nt = x.titres ?? 1; mini = h('div', { class: 'mini' + (x.anime ? ' anime' : ''), style: `--long:${30 * (nl - p.l)}px` }, x.f && h('div', { class: 'f' }, colorer(x.f).bouts), h('table', null, h('tr', null, h('th'), x.l[0].map((_, j) => h('th', null, nom(j + 1, 1).replace('1', '')))), x.l.map((lg, i) => h('tr', null, h('th', null, i + 1), lg.map((v, j) => h('td', { class: [typeof v === 'string' && 'txt', nom(j + 1, i + 1) === x.ici && 'ici', x.anime && j + 1 === p.c && i + 1 > p.l && 'suit'].filter(Boolean).join(' '), style: i < nt ? 'background:#eef6f1' : '' }, typeof v === 'number' ? nombre(v) : v, nom(j + 1, i + 1) === x.ici && x.f && h('i'))))))); }
  voile = h('div', { class: 'voile', role: 'dialog', 'aria-modal': 'true', 'aria-label': f.titre }, h('div', { class: 'fiche' }, h('h2', null, f.titre), mini, f.lignes.map(t => h('p', null, phrase(t))), ok)); document.body.append(voile); ok.focus({ preventScroll: true }); son('question', .5);
}
let taille = 0; addEventListener('resize', () => { if (!L || jeu.hidden) return; jeu.classList.toggle('doigt', doigt()); K.el.hidden = !doigt(); clearTimeout(taille); taille = setTimeout(() => F.taille(), 160); });
/* pour les essais automatiques */
if (location.search.includes('essai')) window.__tableur = { TOUS, F: () => F, etat: () => ({ L, E, ie, fini, manche }), K: () => K, sv, garder, majScene, g, vue: () => vue, suivante, zone: zoneChoisie, tete: teteCliquee };
router();
