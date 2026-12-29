/* jeu.js — Guide le robot : l'accueil, l'éditeur de blocs, l'exécution et les messages.
   La page choisit la classe avec <html data-classe="5e">, "4e" ou "3e". */
import { NIVEAUX } from './niveaux.js';
import { N5 } from './niveaux5.js';
import { FICHES } from './fiches.js';
import { lireTerrain, neuf, executer, jouer, copie, visiter, compter, trous, erreurClassique, labyrinthe } from './moteur.js';
import { h, ico, dessinerProgramme, dessinerBloc, dessinerValeur, estCondition, estInstruction, CONDITIONS, nombre } from './blocs.js';

const ICI = new URL('.', import.meta.url).href;
const CLASSE = document.documentElement.dataset.classe || '4e', CHAPITRES = CLASSE === '5e' ? N5 : NIVEAUX[CLASSE];
const TOUS = CHAPITRES.flatMap((ch, i) => ch.niveaux.map(n => Object.assign(n, { ch, nch: i })));
const racine = document.getElementById('jeu');

/* ═════════ Sauvegarde ═════════ */
const CLE = 'mel-guide-robot3-' + CLASSE;
let sv = { fait: {}, prog: {}, vus: {}, offre: {}, son: true, vite: 1, dernier: null };
try { sv = Object.assign(sv, JSON.parse(localStorage.getItem(CLE) || '{}')); } catch (e) { /* départ à neuf */ }
const garder = () => { try { localStorage.setItem(CLE, JSON.stringify(sv)); } catch (e) { /* navigation privée */ } };
const ouverts = () => { const s = new Set(); let k = 0; for (const n of TOUS) { if (sv.fait[n.id]) s.add(n.id); else if (k++ < 2) s.add(n.id); } return s; };

/* ═════════ Sons ═════════ */
const sons = {};
function son(n, v = 1) { if (!sv.son) return; const a = sons[n] || (sons[n] = new Audio(ICI + 'sons/' + n + '.mp3')); try { a.currentTime = 0; a.volume = v; const p = a.play(); p && p.catch(() => {}); } catch (e) { /* pas de son */ } }
const boutonSon = () => { const b = h('button', { class: 'outil', 'aria-label': 'Son', onclick: () => { sv.son = !sv.son; garder(); b.replaceChildren(ico(sv.son ? 'son' : 'muet')); b.setAttribute('aria-pressed', sv.son); son('prend'); } }, ico(sv.son ? 'son' : 'muet')); return b; };
const bouton = (nom, icone, f, cl = 'outil') => h('button', { class: cl, 'aria-label': nom, title: nom, onclick: f }, ico(icone));

/* ═════════ Accueil ═════════ */
const accueil = h('main', { class: 'accueil' }), jeu = h('main', { class: 'jeu', hidden: true });
racine.append(accueil, jeu);
function afficherAccueil() {
  arreter(); fermerFiche(); fermerChoix(); scene && scene.vivre(false); jeu.hidden = true; accueil.hidden = false; L = null;
  const ok = ouverts(), nb = TOUS.filter(n => sv.fait[n.id]).length, reprise = TOUS.find(n => n.id === sv.dernier && !sv.fait[n.id]) || TOUS.find(n => !sv.fait[n.id]);
  accueil.replaceChildren(
    h('header', { class: 'affiche' },
      h('img', { src: ICI + 'images/affiche.webp', alt: '', width: 1600, height: 640 }),
      h('div', { class: 'coins' }, h('a', { class: 'pilule', href: 'index.html' }, ico('retour'), 'Mathenlarge'), boutonSon()),
      h('div', { class: 'titre' }, h('h1', null, 'Guide le robot'), h('p', null, 'Programmation en ' + CLASSE),
        reprise && h('button', { class: 'gros', onclick: () => aller(reprise.id) }, nb ? 'Continuer' : 'Commencer', ico('suite')))),
    ...CHAPITRES.map(ch => {
      const f = ch.niveaux.filter(n => sv.fait[n.id]).length;
      return h('section', { class: 'chapitre' }, h('h2', null, ch.titre, h('span', { class: 'jauge', role: 'img', 'aria-label': `${f} niveaux réussis sur ${ch.niveaux.length}` }, h('i', { style: `width:${100 * f / ch.niveaux.length}%` }))),
        h('div', { class: 'grille' }, ch.niveaux.map(n => {
          const libre = ok.has(n.id), fait = sv.fait[n.id];
          return h('button', { class: 'carte' + (libre ? '' : ' ferme') + (fait ? ' fait' : ''), disabled: !libre, onclick: () => aller(n.id) },
            h('img', { src: ICI + `images/${n.id}.webp`, alt: '', loading: 'lazy', width: 400, height: 260 }),
            h('span', { class: 'num' }, libre ? (fait ? ico('ok') : String(TOUS.indexOf(n) + 1)) : ico('cadenas')), h('span', { class: 'nom' }, n.titre));
        })));
    }));
  if (positionAccueil) scrollTo(0, positionAccueil);
}
let positionAccueil = 0;
const aller = id => { positionAccueil = scrollY; son('prend'); location.hash = id; };
addEventListener('hashchange', router);
function router() { const n = TOUS.find(x => x.id === location.hash.slice(1)); if (n && ouverts().has(n.id)) ouvrir(n); else afficherAccueil(); }

/* ═════════ Écran de jeu ═════════ */
let scene = null, attenteScene = null;
let L = null, P = [], historique = [], curseur = null, choisi = null, caseChoisie = null; // niveau, programme, gestes, point d'insertion, bloc choisi, case choisie
let terrains = [], tt = 0, reussis = new Set(), course = null, echecs = 0, sale = false, manche = null, points = 0, reponse = null, seq = 1;
const M = {};
function batir() {
  M.titre = h('h1'); M.consigne = h('p', { class: 'consigne' }); M.calcul = h('ol', { class: 'calcul', 'aria-label': 'Programme de calcul' });
  M.vue = h('div', { class: 'vue' }, M.attente = h('div', { class: 'attente' }, h('span')), M.boites = h('div', { class: 'boites' }), M.onglets = h('div', { class: 'onglets' }), M.bulle = h('div', { class: 'bulle', hidden: true }),
    M.dessus = bouton('Vue de dessus', 'carte', () => { const v = M.dessus.getAttribute('aria-pressed') !== 'true'; M.dessus.setAttribute('aria-pressed', v); scene.vue(v); }, 'outil dessus'));
  M.lance = h('button', { class: 'lance', 'aria-label': 'Lancer le programme', onclick: () => lancer(false) }, ico('lance'), h('span', null, 'Lancer'));
  M.stop = bouton('Arrêter', 'arret', () => { arreter(); replacer(); }, 'stop'); M.pas = h('button', { class: 'pas', onclick: () => lancer(true) }, ico('pas'), h('span', null, 'Pas à pas'));
  M.vite = h('button', { class: 'vite', 'aria-label': 'Vitesse', onclick: () => { sv.vite = (sv.vite + 1) % 4; garder(); vitesse(); } }, ico('vite'), h('span'));
  M.commandes = h('div', { class: 'commandes' }, M.lance, M.stop, M.pas, M.vite); M.message = h('div', { class: 'message', 'aria-live': 'polite', hidden: true });
  M.compte = h('span', { class: 'compte' });
  M.outils = h('div', { class: 'outils' }, M.annule = bouton('Annuler', 'annule', annuler), M.neuf = bouton('Recommencer', 'neuf', recommencer), h('i', { class: 'vide' }),
    M.haut = bouton('Monter le bloc', 'haut', () => bouger(-1)), M.bas = bouton('Descendre le bloc', 'bas', () => bouger(1)), M.double = bouton('Copier le bloc', 'double', dupliquer), M.jette = bouton('Enlever le bloc', 'jette', enlever), M.compte);
  M.atelier = h('div', { class: 'atelier' }); M.palette = h('div', { class: 'palette' }); M.lecture = h('div', { class: 'lecture' });
  M.editeur = h('section', { class: 'editeur' }, M.palette, h('div', { class: 'feuille' }, M.outils, M.atelier));
  jeu.append(h('header', { class: 'barre' }, h('button', { class: 'outil', 'aria-label': 'Tous les niveaux', onclick: () => { location.hash = ''; } }, ico('retour')), M.titre, bouton('Indice', 'indice', indice), boutonSon()),
    h('section', { class: 'gauche' }, M.consigne, M.calcul, M.vue, M.commandes, M.message), M.editeur, M.lecture);
  M.atelier.addEventListener('pointerdown', saisir); M.palette.addEventListener('pointerdown', saisir);
  M.palette.addEventListener('click', e => { if (e.detail === 0) { const b = e.target.closest('[data-type]'); b && toucherPalette(b.dataset.type); } });
  M.atelier.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target._libre) { e.preventDefault(); choisirCase(e.target); } });
  M.vue.addEventListener('pointerup', toucherPlateau);
  addEventListener('keydown', clavier); addEventListener('resize', () => fermerChoix());
}
const VITESSES = [.72, .38, .15, .06], vitesse = () => { M.vite.lastChild.textContent = '×' + [1, 2, 4, 8][sv.vite]; M.vite.setAttribute('aria-label', 'Vitesse ' + [1, 2, 4, 8][sv.vite]); };
const duree = () => VITESSES[sv.vite];

async function ouvrir(n) {
  arreter(); fermerFiche(); fermerChoix(); if (!jeu.firstChild) batir();
  L = n; sv.dernier = n.id; garder(); accueil.hidden = true; jeu.hidden = false; scrollTo(0, 0);
  jeu.dataset.mode = n.mode; const lecture = !!n.manche; jeu.classList.toggle('lit', lecture);
  M.titre.replaceChildren(h('b', null, TOUS.indexOf(n) + 1), insecable(n.titre)); M.consigne.textContent = insecable(n.texte); calcul(n.calcul); M.editeur.hidden = lecture; M.lecture.hidden = !lecture; dire(null); vitesse();
  curseur = choisi = caseChoisie = null; historique = []; echecs = 0; reussis = new Set(); points = 0; reponse = null; tt = 0; M.dessus.setAttribute('aria-pressed', 'false'); M.bulle.hidden = true;
  M.attente.hidden = !!scene;
  if (!lecture) {
    terrains = (n.hasard ? Array.from({ length: n.hasard.nombre }, () => labyrinthe(n.hasard.taille)) : n.terrains).map(lireTerrain);
    P = depart(); if (sv.prog[n.id]) { try { P = numeroter(copie(sv.prog[n.id])); } catch (e) { /* on repart du début */ } }
    curseur = { liste: P, i: P.length }; dessinerPalette(); dessiner();
  } else { M.lecture.replaceChildren(); terrains = []; }
  M.commandes.hidden = lecture; boites({}); onglets();
  if (n.neuf && !sv.vus[n.neuf]) fiche(n.neuf);
  if (!scene) {
    attenteScene = attenteScene || import('./scene.js').then(s => s.creerScene(M.vue, { damier: CLASSE === '5e' })).then(s => { scene = s; s.chaque(suivreBulle); });
    try { await attenteScene; } catch (e) { M.attente.replaceChildren(h('p', null, 'Le plateau en 3D ne s\'affiche pas sur cet appareil. Essaie avec un autre navigateur, ou mets celui-ci à jour.')); throw e; }
    M.attente.hidden = true; if (L !== n) return;
  }
  scene.vivre(true); const haut = !!(terrains[0] && terrains[0].repere) || n.mode === 'coordonnees'; M.dessus.setAttribute('aria-pressed', haut); scene.vue(haut); // un repère se lit vu de dessus
  scene.marge(n.boites || terrains.length > 1 || (terrains[0] && terrains[0].cases.some(l => l.some(k => k && k.n))) ? 46 : 0);
  if (lecture) nouvelleManche(); else montrerTerrain(0);
}
const insecable = t => t.replace(/ ([?!:;»])/g, '\u00a0$1').replace(/(; |« )/g, x => x[0] + '\u00a0');
const calcul = l => { M.calcul.hidden = !l; if (l) M.calcul.replaceChildren(...l.map(t => h('li', null, t))); };
const numeroter = p => { visiter(p, b => { b.id = 'b' + seq++; }); return p; };
function depart() {
  const p = numeroter(copie(L.depart || []));
  if (L.mode === 'completer') { const lib = x => { if (!x || typeof x !== 'object') return; x.libre = ['n', 'c', 'x', 'a', 'b'].filter(k => k in x && x[k] === null); ['n', 'c', 'x', 'a', 'b'].forEach(k => lib(x[k])); }; visiter(p, lib); }
  return p;
}
const libre = (porteur, cle) => L.mode !== 'completer' || (porteur.libre || []).includes(cle) || !!porteur.ajoute || !!porteur.pris;
const blocs = () => [...(L.blocs || []), ...(sv.offre[L.id] ? L.offre : [])];

/* ═════════ Plateau ═════════ */
function montrerTerrain(i) { tt = i; solVu = null; boites({}); M.bulle.hidden = true; scene.monter(terrains[i], L.ch.monde, L.id + i); onglets(); }
function onglets() {
  M.onglets.replaceChildren(...(terrains.length > 1 ? terrains.map((t, i) => h('button', { class: 'onglet' + (i === tt ? ' ici' : '') + (reussis.has(i) ? ' ok' : ''), 'aria-label': `Terrain ${i + 1}` + (reussis.has(i) ? ' réussi' : ''), onclick: () => { if (course) return; son('prend'); montrerTerrain(i); } }, reussis.has(i) ? ico('ok') : String(i + 1))) : []));
}
let solVu = null; // nombre écrit sous le robot, caché par ses pieds : un compteur l'affiche
function boites(v, change) {
  const t = L && (L.manche ? manche && manche.m : terrains[tt]), nombres = t && t.cases.some(l => l.some(k => k && k.n)); if (!v) v = boites.v || {}; boites.v = v;
  const p = course && solVu ? solVu : t && t.depart, n = nombres && p ? t.cases[p.r][p.c].n : 0;
  M.boites.replaceChildren(...(nombres ? [h('div', { class: 'moniteur sol' }, 'au sol', h('b', null, nombre(n)))] : []), ...((L && L.boites) || []).map(n => h('div', { class: 'moniteur' + (n === change ? ' change' : '') }, n, h('b', null, v[n] === undefined ? (['boite', 'tableau'].includes(L.mode) && !course ? '?' : '0') : nombre(v[n])))));
}
function suivreBulle() { if (M.bulle.hidden) return; const [x, y] = scene.tete(), w = M.vue.clientWidth, b = M.bulle.offsetWidth; M.bulle.style.transform = `translate(${Math.max(6, Math.min(w - b - 6, x + 6))}px,${Math.max(6, y - M.bulle.offsetHeight - 8)}px)`; }
function replacer() { if (!scene) return; scene.replacer(); boites({}); M.bulle.hidden = true; sale = false; illuminer(null); }

/* ═════════ Dessin de l'éditeur ═════════ */
function dessiner() {
  const pos = [M.atelier.scrollLeft, M.atelier.scrollTop], prog = dessinerProgramme(P, { caseLibre: libre }); M.atelier.replaceChildren(prog); [M.atelier.scrollLeft, M.atelier.scrollTop] = pos;
  if (choisi) { const e = dom(choisi); e ? e.classList.add('choisi') : choisi = null; }
  if (curseur && L.mode !== 'completer' && blocs().length) { const p = [...M.atelier.querySelectorAll('.pile')].find(x => x._liste === curseur.liste); if (p) { curseur.i = Math.min(curseur.i, p.children.length); p.insertBefore(h('div', { class: 'curseur' }), p.children[curseur.i] || null); } }
  if (caseChoisie) { const e = casesDom().find(x => x._porteur === caseChoisie.porteur && x._cle === caseChoisie.cle); e ? e.classList.add('visee') : caseChoisie = null; }
  const n = compter(P), g = historique.length, fixe = L.mode === 'completer';
  M.compte.textContent = L.mode === 'corriger' ? `${g} / ${L.gestes} geste${L.gestes > 1 ? 's' : ''}` : L.max ? `${n} / ${L.max} blocs` : `${n} bloc${n > 1 ? 's' : ''}`; M.compte.classList.toggle('trop', !!L.max && n > L.max && !fixe); M.compte.hidden = fixe;
  M.annule.disabled = !historique.length; M.neuf.disabled = !historique.length && JSON.stringify(P, sansId) === JSON.stringify(depart(), sansId);
  [M.haut, M.bas, M.double, M.jette].forEach(b => { b.hidden = fixe; b.disabled = !choisi; }); M.double.hidden = fixe || L.mode === 'corriger';
}
const sansId = (k, v) => (k === 'id' ? undefined : v);
const dom = id => M.atelier.querySelector(`[data-id="${id}"]`), casesDom = () => [...M.atelier.querySelectorAll('.case.libre')], trouver = id => { let r = null; visiter(P, (b, l, i) => { if (b.id === id) r = { b, liste: l, i }; }); return r; };
function neufBloc(t) {
  const b = { t, id: 'b' + seq++ }, v = (L.boites || [])[0];
  if (t === 'rep') Object.assign(b, { n: null, body: [] }); if (t === 'jusqu' || t === 'si') Object.assign(b, { c: null, body: [] }); if (t === 'sinon') Object.assign(b, { c: null, body: [], sinon: [] });
  if (t === 'avn') b.n = null; if (t === 'met') Object.assign(b, { v, x: 0 }); if (t === 'aj') Object.assign(b, { v, x: 1 }); if (t === 'dire') b.x = null; return b;
}
const neuveValeur = t => (t in CONDITIONS || t === 'sol' ? { t } : '+-*<>='.includes(t) ? { t, a: null, b: null, ajoute: true } : { t: 'var', v: t });
function dessinerPalette() {
  const l = blocs(), ordre = t => (estInstruction(t) ? 0 : 1);
  M.palette.replaceChildren(h('div', { class: 'rang' }, l.slice().sort((a, b) => ordre(a) - ordre(b)).map(t => { const e = h('button', { class: 'item', 'data-type': t }, estInstruction(t) ? dessinerBloc(neufBloc(t), { fixe: true }) : dessinerValeur(neuveValeur(t), { fixe: true })); return e; })), h('div', { class: 'poubelle' }, ico('jette'), 'Lâche ici pour enlever'));
  M.palette.classList.toggle('rien', !l.length);
}

/* ═════════ Modifier le programme ═════════ */
const peut = () => { if (course) { arreter(); replacer(); } if (L.mode === 'corriger' && historique.length >= L.gestes) { dire('Tu as utilisé tous tes gestes. Annule le dernier ou recommence.', 'non'); son('faux'); return false; } return true; };
let fusion = null; // plusieurs flèches de suite sur le même bloc : un seul geste
function modifier(f, cle) {
  const suite = cle && cle === fusion; if (!suite && !peut()) return false; if (suite && course) { arreter(); replacer(); }
  const avant = JSON.stringify(P); f(); const apres = JSON.stringify(P); if (avant === apres) return false;
  if (!suite) historique.push(avant); else if (historique[historique.length - 1] === apres) { historique.pop(); cle = null; }
  fusion = cle || null; apresModif(); return true;
}
function apresModif() { sv.prog[L.id] = P; garder(); reussis.clear(); onglets(); if (sale) replacer(); dire(null); illuminer(null); dessiner(); }
function annuler() { if (!historique.length) return; if (course) { arreter(); replacer(); } fermerChoix(); P = JSON.parse(historique.pop()); fusion = null; choisi = null; caseChoisie = null; curseur = { liste: P, i: P.length }; son('jette'); apresModif(); }
function recommencer() { if (course) { arreter(); replacer(); } fermerChoix(); if (L.mode === 'corriger') { P = depart(); historique = []; } else { historique.push(JSON.stringify(P)); P = depart(); } fusion = null; choisi = caseChoisie = null; curseur = { liste: P, i: P.length }; son('jette'); apresModif(); }
function enlever() { if (!choisi || L.mode === 'completer') return; const { liste, i } = trouver(choisi); if (modifier(() => { liste.splice(i, 1); curseur = { liste, i }; choisi = null; })) son('jette'); }
function dupliquer() { if (!choisi) return; const { b, liste, i } = trouver(choisi); modifier(() => { const c = numeroter([copie(b)])[0]; liste.splice(i + 1, 0, c); choisi = c.id; curseur = { liste, i: i + 2 }; }); son('pose'); montrerBloc(choisi); }
function places(sauf) { const R = [], f = l => { R.push([l, 0]); let k = 0; l.forEach(b => { if (b === sauf) return; if (b.body) f(b.body); if (b.sinon) f(b.sinon); R.push([l, ++k]); }); }; f(P); return R; }
function bouger(sens) {
  if (!choisi) return; const { b, liste, i } = trouver(choisi), G = places(b), k = G.findIndex(([l, j]) => l === liste && j === i) + sens; if (!G[k]) return;
  modifier(() => { liste.splice(i, 1); G[k][0].splice(G[k][1], 0, b); curseur = { liste: G[k][0], i: G[k][1] + 1 }; }, 'bouge' + b.id); son('prend'); montrerBloc(b.id);
}
function poser(b, liste, i) { liste.splice(i, 0, b); curseur = b.body ? { liste: b.body, i: b.body.length } : { liste, i: i + 1 }; choisi = null; }
const montrerBloc = id => { const e = dom(id); e && (e.querySelector(':scope>.tete') || e).scrollIntoView({ block: 'nearest', inline: 'nearest' }); };

/* un bloc de la palette est touché : il va au curseur, ou dans la case choisie */
function toucherPalette(t) {
  if (estInstruction(t)) {
    if (L.mode === 'completer') { const e = M.atelier.querySelector('.trou.visee') || M.atelier.querySelector('.trou') || M.atelier.querySelector('.rempli'); if (e) remplirTrou(e._bloc, t); return; }
    const b = neufBloc(t), { liste, i } = curseur || { liste: P, i: P.length }; if (!modifier(() => poser(b, liste, i))) return;
    son('pose'); montrerBloc(b.id); const vide = dom(b.id).querySelector(':scope>.tete>.case.vide'); if (vide) choisirCase(vide);
  } else {
    const x = neuveValeur(t), va = e => e._cond === estCondition(x), e = casesDom().find(z => z.classList.contains('visee') && va(z)) || casesDom().filter(z => va(z) && z._porteur[z._cle] == null).pop();
    if (!e) { dire(estCondition(x) ? 'Une condition se range dans une case à six côtés : pose d\'abord un bloc qui en a une.' : 'Ce bloc rond se range dans une case ronde. Touche d\'abord la case à remplir.', 'info'); return; }
    remplir(e, x);
  }
}
function remplirTrou(b, t) { if (modifier(() => { b.t = t; b.pris = true; })) son('pose'); }
function viderTrou(b) { modifier(() => { b.t = 'trou'; delete b.pris; }); }
function remplir(e, x) {
  const p = e._porteur, k = e._cle; if (!modifier(() => { p[k] = x; })) { fermerChoix(); return; } son('pose'); fermerChoix(); caseChoisie = null; dessiner();
  if (x && typeof x === 'object' && x.a === null) { const s = casesDom().find(z => z._porteur === x && z._cle === 'a'); s && choisirCase(s); }
}

/* ── la petite fenêtre d'une case : nombre au clavier, ou valeurs de la palette ── */
let choixOuvert = null; const etroit = () => matchMedia('(max-width:700px),(max-width:900px) and (orientation:portrait),(max-height:480px)').matches;
function fermerChoix(garde) { if (!choixOuvert) return; const c = choixOuvert; choixOuvert = null; c.el.remove(); if (garde && c.valider) c.valider(); if (L && !jeu.hidden && !L.manche) { caseChoisie = null; dessiner(); } }
function choisirCase(e) {
  fermerChoix(true); e = casesDom().find(z => z._porteur === e._porteur && z._cle === e._cle); if (!e) return; if (course) { arreter(); replacer(); }
  caseChoisie = { porteur: e._porteur, cle: e._cle }; choisi = null; dessiner(); const vis = M.atelier.querySelector('.case.visee'), actuel = e._porteur[e._cle];
  const valeurs = blocs().filter(t => !estInstruction(t)).map(neuveValeur).filter(x => estCondition(x) === e._cond);
  const rangee = h('div', { class: 'propose' }, valeurs.map(x => h('button', { class: 'item', onclick: () => { choixOuvert.valider = null; remplir(e, x); } }, dessinerValeur(x, { fixe: true }))));
  let el, valider = null;
  if (e._cond) { if (!valeurs.length) { caseChoisie = null; dessiner(); return; } el = h('div', { class: 'choix' }, rangee); }
  else {
    let txt = typeof actuel === 'number' ? String(actuel) : '', neufTxt = true; const ecran = h('output', null, txt ? nombre(txt) : ' ');
    const voir = () => { ecran.textContent = txt ? nombre(txt) : ' '; };
    const taper = k => { if (k === 'ok') return fermerChoix(true); son('prend', .6); if (k === '⌫') txt = neufTxt ? '' : txt.slice(0, -1); else if (k === '±') txt = txt[0] === '-' ? txt.slice(1) : '-' + txt; else if (txt.replace('-', '').length < 3 || neufTxt) txt = (neufTxt ? '' : txt) + k; neufTxt = false; voir(); };
    valider = () => { const v = /^-?\d+$/.test(txt) ? parseInt(txt, 10) : null; if (v !== null && v !== actuel) { if (modifier(() => { e._porteur[e._cle] = v; })) son('pose'); } };
    el = h('div', { class: 'choix' }, valeurs.length ? rangee : null, h('div', { class: 'pave' }, ecran, (etroit() ? ['1', '2', '3', '4', '5', '6', '7', '8', '9', '±', '0', '⌫'] : ['7', '8', '9', '4', '5', '6', '1', '2', '3', '±', '0', '⌫']).map(k => h('button', { 'aria-label': k === '⌫' ? 'effacer' : k === '±' ? 'changer de signe' : k, onclick: () => taper(k) }, k === '⌫' ? ico('efface') : k)), h('button', { class: 'ok', onclick: () => taper('ok') }, 'OK')));
    el._taper = taper;
  }
  document.body.append(el); choixOuvert = { el, valider };
  el.style.pointerEvents = 'none'; setTimeout(() => { el.style.pointerEvents = ''; }, 280); // le toucher qui ouvre la fenêtre ne doit rien y choisir
  const r = vis.getBoundingClientRect(), w = el.offsetWidth, H = el.offsetHeight; let x = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2)), y = r.bottom + 10; if (y + H > innerHeight - 8) { y = r.top - H - 10; if (y < 8) x = r.right + 14 + w < innerWidth ? r.right + 14 : Math.max(8, r.left - w - 14); } y = Math.max(8, Math.min(innerHeight - H - 8, y)); el.style.left = x + 'px'; el.style.top = y + 'px';
  const cache = r.bottom + 12 - el.getBoundingClientRect().top; if (etroit() && cache > 0) M.atelier.scrollTop += cache;
}
document.addEventListener('pointerdown', e => { if (choixOuvert && !choixOuvert.el.contains(e.target) && !e.target.closest('.palette')) fermerChoix(true); }, true);
function clavier(e) {
  if (jeu.hidden || e.ctrlKey && e.key !== 'z' || e.metaKey) return; const o = pave || (choixOuvert && choixOuvert.el._taper);
  if (e.key === 'Escape') { fermerChoix(); fermerFiche(); return; }
  if (o) { const k = /^\d$/.test(e.key) ? e.key : e.key === 'Backspace' ? '⌫' : e.key === '-' ? '±' : e.key === 'Enter' ? 'ok' : null; if (k) { e.preventDefault(); o(k); } return; }
  if (L.manche) return; if (e.key === 'Delete' || e.key === 'Backspace') enlever(); else if (e.key === 'z' && e.ctrlKey) { e.preventDefault(); annuler(); }
}

/* ═════════ Glisser-déposer (souris, doigt, stylet) ═════════ */
let prise = null;
document.addEventListener('touchmove', e => { if (prise && prise.actif) e.preventDefault(); }, { passive: false });
document.addEventListener('contextmenu', e => { if (prise && prise.doigt) e.preventDefault(); });
function saisir(ev) {
  if (ev.button || prise || !ev.isPrimary) return; const item = ev.target.closest('.palette .item'), dansAtelier = M.atelier.contains(ev.target); if (!item && !dansAtelier) return;
  const s = { x: ev.clientX, y: ev.clientY, id: ev.pointerId, doigt: ev.pointerType === 'touch', cible: ev.target, actif: false };
  if (item) { const t = item.dataset.type; s.type = t; s.el = item.firstChild; if (estInstruction(t)) s.bloc = () => neufBloc(t); else s.valeur = () => neuveValeur(t); s.neuf = true; }
  else {
    const c = ev.target.closest('.case'), v = ev.target.closest('.rond,.hexa'), b = ev.target.closest('.bloc');
    if (v && v._valeur && v.parentElement._libre) { s.el = v; s.valeur = () => v._valeur; s.origine = v.parentElement; }
    else if (b && (L.mode !== 'completer' || b._bloc.pris)) { s.el = b; s.id2 = b._bloc.id; s.bloc = () => b._bloc; }
    s.case = c;
  }
  prise = s; if (s.doigt && !s.neuf && s.el) s.minuterie = setTimeout(() => { if (prise === s) commencer(s); }, 190);
  addEventListener('pointermove', suivre); addEventListener('pointerup', lacher); addEventListener('pointercancel', abandon);
}
function commencer(s) {
  if (!s.el || (course && (arreter(), replacer(), false))) return; fermerChoix(true); if (!s.el.isConnected && s.id2) s.el = dom(s.id2) || s.el; if (!s.el.isConnected) return finPrise();
  if (L.mode === 'corriger' && historique.length >= L.gestes) { peut(); return finPrise(); }
  s.actif = true; const r = s.el.getBoundingClientRect(); s.dx = s.x - r.left; s.dy = s.y - r.top; s.fantome = h('div', { class: 'fantome' }, s.neuf ? (s.bloc ? dessinerBloc(s.bloc(), { fixe: true }) : dessinerValeur(s.valeur(), { fixe: true })) : s.el.cloneNode(true));
  document.body.append(s.fantome); if (!s.neuf) { s.el.classList.add('parti'); M.palette.classList.add('jeter'); } document.body.classList.add('glisse'); son('prend'); if (s.doigt && navigator.vibrate) try { navigator.vibrate(12); } catch (e) { /* rien */ } placer(s, s.x, s.y);
}
function placer(s, x, y) {
  const gx = x - s.dx, gy = y - s.dy; s.fantome.style.transform = `translate(${gx}px,${gy}px)`; const A = M.atelier.getBoundingClientRect(), dedans = x > A.left - 10 && x < A.right + 10 && y > A.top - 20 && y < A.bottom + 20;
  if (dedans) { const bord = Math.min(34, A.height * .12); if (y < A.top + bord) M.atelier.scrollTop -= 6; else if (y > A.bottom - bord) M.atelier.scrollTop += 6; }
  M.atelier.querySelectorAll('.repere').forEach(e => e.remove()); M.atelier.querySelectorAll('.accueille').forEach(e => e.classList.remove('accueille')); s.but = null; const R = M.palette.getBoundingClientRect(); s.jeter = !s.neuf && x > R.left && x < R.right && y > R.top && y < R.bottom; M.palette.classList.toggle('dessus', !!s.jeter);
  if (!dedans || s.jeter) return;
  if (s.valeur) {
    const cond = estCondition(s.valeur()); let d = 70; casesDom().forEach(c => { if (c._cond !== cond || (!s.neuf && s.el.contains(c))) return; const r = c.getBoundingClientRect(), q = Math.hypot(Math.max(r.left - x, 0, x - r.right), Math.max(r.top - y, 0, y - r.bottom)), g = Math.hypot(r.left - gx, r.top + r.height / 2 - gy - s.fantome.offsetHeight / 2), k = Math.min(q, g) + (c.querySelector('.case.libre') ? .5 : 0); if (k < d) { d = k; s.but = { case: c }; } });
    s.but && s.but.case.classList.add('accueille');
  } else if (L.mode === 'completer') {
    let d = 90; M.atelier.querySelectorAll('.trou,.rempli').forEach(c => { if (c === s.el) return; const r = c.getBoundingClientRect(), q = Math.hypot(Math.max(r.left - x, 0, x - r.right), Math.max(r.top - y, 0, y - r.bottom)); if (q < d) { d = q; s.but = { trou: c }; } }); s.but && s.but.trou.classList.add('accueille');
  } else {
    let d = 1e9; M.atelier.querySelectorAll('.pile').forEach(p => { if (!s.neuf && s.el.contains(p)) return; const E = [...p.children].filter(e => e._bloc), r = p.getBoundingClientRect(); for (let i = 0; i <= E.length; i++) { const yy = i < E.length ? E[i].getBoundingClientRect().top : E.length ? E[i - 1].getBoundingClientRect().bottom : r.top, q = Math.abs(yy - gy) + .45 * Math.abs(r.left - gx); if (q < d) { d = q; s.but = { liste: p._liste, i, x: r.left - A.left + M.atelier.scrollLeft, y: yy - A.top + M.atelier.scrollTop }; } } });
    if (s.but) M.atelier.append(h('div', { class: 'repere', style: `left:${s.but.x}px;top:${s.but.y - 3}px;width:${Math.min(220, s.fantome.offsetWidth)}px` }));
  }
}
function suivre(ev) {
  const s = prise; if (!s || ev.pointerId !== s.id) return; const d = Math.hypot(ev.clientX - s.x, ev.clientY - s.y);
  if (s.actif) return placer(s, ev.clientX, ev.clientY); if (d < 6) return; s.bouge = true;
  if (s.doigt && !s.neuf) { if (d > 9) finPrise(); return; } commencer(s); if (prise && s.actif) placer(s, ev.clientX, ev.clientY);
}
function finPrise() { const s = prise; prise = null; if (!s) return; clearTimeout(s.minuterie); s.fantome && s.fantome.remove(); s.el && s.el.classList.remove('parti'); M.palette.classList.remove('jeter', 'dessus'); document.body.classList.remove('glisse'); M.atelier.querySelectorAll('.repere').forEach(e => e.remove()); M.atelier.querySelectorAll('.accueille').forEach(e => e.classList.remove('accueille')); removeEventListener('pointermove', suivre); removeEventListener('pointerup', lacher); removeEventListener('pointercancel', abandon); }
const abandon = () => finPrise();
function lacher(ev) {
  const s = prise; if (!s || ev.pointerId !== s.id) return; const b = s.but; finPrise(); if (!s.actif) { if (!s.bouge) toucher(s); return; }
  if (s.jeter) { if (s.origine) modifier(() => { s.origine._porteur[s.origine._cle] = null; }); else if (L.mode === 'completer') viderTrou(s.bloc()); else { choisi = s.id2; enlever(); } son('jette'); return; }
  if (!b) return; son('pose');
  if (b.case) { const p = b.case._porteur, k = b.case._cle, x = s.valeur(); if (s.origine && s.origine._porteur === p && s.origine._cle === k) return; modifier(() => { if (s.origine) s.origine._porteur[s.origine._cle] = null; p[k] = x; }); return; }
  if (b.trou) { const t = s.bloc(), c = b.trou._bloc; modifier(() => { const y = c.t, etait = c.pris; c.t = t.t; c.pris = true; if (!s.neuf) { t.t = y; if (!etait) delete t.pris; } }); return; }
  const x = s.bloc(); if (s.neuf) { modifier(() => poser(x, b.liste, b.i)); montrerBloc(x.id); return; }
  const { liste, i } = trouver(x.id); if (liste === b.liste && (b.i === i || b.i === i + 1)) return; modifier(() => { liste.splice(i, 1); b.liste.splice(liste === b.liste && b.i > i ? b.i - 1 : b.i, 0, x); choisi = x.id; curseur = { liste: b.liste, i: b.liste.indexOf(x) + 1 }; });
}
/* un simple toucher : choisir une case, un bloc, ou l'endroit où écrire */
function toucher(s) {
  if (s.neuf) return toucherPalette(s.type); let c = s.cible.closest('.case'); while (c && !c._libre) c = c.parentElement.closest('.case'); if (c && !(c._cond && !blocs().some(t => !estInstruction(t)))) return choisirCase(c);
  const trou = s.cible.closest('.trou'); if (trou) { M.atelier.querySelectorAll('.trou.visee').forEach(e => e.classList.remove('visee')); trou.classList.add('visee'); return; }
  const b = s.cible.closest('.bloc'); if (L.mode === 'completer') { if (b && b._bloc.pris) viderTrou(b._bloc); return; }
  const m = s.cible.closest('.pile.bouche'); fusion = null; son('prend', .5);
  if (m && m._bloc === (b && b._bloc) && s.cible === m) { curseur = { liste: m._liste, i: m._liste.length }; choisi = null; }
  else if (b) { const x = b._bloc, { liste, i } = trouver(x.id), deja = choisi === x.id; choisi = deja ? null : x.id; curseur = x.body && s.cible.closest('.tete') ? { liste: x.body, i: 0 } : x.sinon && s.cible.closest('.milieu') ? { liste: x.sinon, i: 0 } : { liste, i: i + 1 }; }
  else { choisi = null; curseur = { liste: P, i: P.length }; }
  dessiner();
}

/* ═════════ Messages ═════════ */
function dire(txt, genre = 'info', ...actions) {
  if (!M.message) return; M.message.hidden = !txt; if (!txt) return; M.message.className = 'message ' + genre;
  M.message.replaceChildren(h('div', { class: 'dit' }, [].concat(txt).map(t => h('p', null, t))), actions.length ? h('div', { class: 'actions' }, actions) : bouton('Fermer', 'x', () => dire(null), 'fermer'));
}
function indice() { if (!L) return; dire(L.indice, 'info', L.neuf && h('button', { class: 'second', onclick: () => fiche(L.neuf) }, 'Revoir la fiche'), h('button', { class: 'second', onclick: () => dire(null) }, 'Fermer')); }
let ficheOuverte = null;
function fermerFiche() { if (ficheOuverte) { ficheOuverte.remove(); ficheOuverte = null; } }
function fiche(k) {
  fermerFiche(); const f = FICHES[k]; sv.vus[k] = 1; garder(); const ok = h('button', { class: 'gros', onclick: fermerFiche }, 'Compris');
  ficheOuverte = h('div', { class: 'voile', onclick: e => { if (e.target === ficheOuverte) fermerFiche(); } }, h('div', { class: 'fiche', role: 'dialog', 'aria-modal': 'true', 'aria-label': f.titre }, h('h2', null, f.titre), f.prog && h('div', { class: 'exemple' }, f.prog.map(b => dessinerBloc(b, { fixe: true }))), f.lignes.map(l => h('p', null, l)), ok));
  document.body.append(ficheOuverte); ok.focus({ preventScroll: true });
}

/* ═════════ Exécution ═════════ */
function illuminer(b, cl = 'encours') {
  jeu.querySelectorAll('.encours,.fautif').forEach(e => e.classList.remove('encours', 'fautif')); jeu.querySelectorAll('.verdict').forEach(e => e.remove()); if (!b || !b.id) return null;
  const e = jeu.querySelector(`.programme:not(.petit) [data-id="${b.id}"]`) || jeu.querySelector(`[data-id="${b.id}"]`); if (e) { e.classList.add(cl); (e.querySelector(':scope>.tete') || e).scrollIntoView({ block: 'nearest', inline: 'nearest' }); } return e;
}
function arreter() { if (!course) return; const c = course; course = null; c.stop = true; c.reveil && c.reveil(); scene && scene.arreter(); etatBoutons(); }
function etatBoutons() { if (!M.lance) return; jeu.classList.toggle('tourne', !!course && !course.pause); M.stop.disabled = !course && !sale; M.lance.disabled = !!course && !course.pause; }

/* joue un programme sur la scène ; renvoie l'état final, ou null si on l'arrête */
async function derouler(prog, terrain, c, trace) {
  const vrai = jouer(prog, terrain), sansFin = vrai.issue === 'boucle'; let n = 0; const s = neuf(terrain); solVu = null; const marque = () => trace && scene.marquer(scene.etat.r, scene.etat.c, 0x4c97ff); marque(); boites(s.boites); M.bulle.hidden = true;
  for (const ev of executer(prog, terrain, s)) {
    if (c.pause && !c.credit) { etatBoutons(); await new Promise(ok => { c.reveil = ok; }); c.reveil = null; } if (c.stop) return null; if (c.pause) c.credit = 0; etatBoutons();
    const d = c.pause ? Math.max(.32, duree()) : duree(), e = illuminer(ev.b); sale = true;
    if (ev.k === 'av' || ev.k === 'saut') { const j = scene.avancer(ev.k === 'av' ? 1 : 2, d); if (ev.k === 'saut') son('saut'); else if (d > .1) son('pas', .5); await j; if (c.stop) return null; marque(); solVu = { r: scene.etat.r, c: scene.etat.c }; boites(s.boites); if (ev.piece) son('piece'); }
    else if (ev.k === 'tourne') { if (d > .1) son('tourne', .5); await scene.tourner(ev.sens, d * .8); }
    else if (ev.k === 'rate') { e && (e.classList.remove('encours'), e.classList.add('fautif')); await scene.rater({ rate: ev.rate, saut: ev.b.t === 'saut', bruit: son }); }
    else {
      const tete = e && e.querySelector(':scope>.tete');
      if (tete && ev.k === 'tour') tete.append(h('span', { class: 'verdict tour' }, `${ev.i} / ${ev.n}`)); if (tete && ev.k === 'test') tete.append(h('span', { class: 'verdict ' + (ev.v ? 'oui' : 'non') }, ev.v ? 'oui' : 'non'));
      if (ev.k === 'boite') { boites(s.boites, ev.v); son('question', .35); } if (ev.k === 'dire') { M.bulle.textContent = nombre(ev.x); M.bulle.hidden = false; son('question'); }
      await scene.attendre(d * (ev.k === 'dire' ? 2 : .75));
    }
    if (c.stop) return null; if (sansFin && ++n > 28 && duree() > .1 || n > 90) break;
  }
  scene.humeur('Idle'); return Object.assign(s, sansFin ? { issue: 'boucle', bloc: vrai.bloc } : {});
}
async function lancer(pas) {
  if (!scene || !L || L.manche) return;
  if (course) { if (!course.pause && !pas) return; if (pas) { course.pause = true; course.credit = 1; } else course.pause = false; course.reveil && course.reveil(); etatBoutons(); return; }
  fermerChoix(true); dire(null); if (!P.length) { dire('Le programme est vide : glisse un premier bloc, ou touche-le.', 'info'); return; }
  if (trous(P)) { const e = M.atelier.querySelector('.case.vide,.trou'); e && (e.classList.add('manque'), e.scrollIntoView({ block: 'nearest', inline: 'nearest' }), setTimeout(() => e.classList.remove('manque'), 1600)); dire('Il reste une case vide dans ton programme.', 'non'); son('faux'); return; }
  const c = course = { pause: pas, credit: pas ? 1 : 0 }; choisi = null; dessiner(); if (reussis.size === terrains.length) reussis.clear(); etatBoutons();
  for (let k = 0; k < terrains.length; k++) {
    const i = (tt + (k ? 1 : 0)) % terrains.length; if (k || sale) { montrerTerrain(i); await scene.attendre(.25); if (c.stop) return; } else { boites({}); }
    const s = await derouler(P, terrains[i], c); if (!s || c.stop) return;
    if (s.issue !== 'gagne') { reussis.delete(i); onglets(); course = null; etatBoutons(); return rate(s, i); }
    reussis.add(i); onglets(); son('juste'); if (k < terrains.length - 1) { await scene.attendre(Math.max(.35, duree())); if (c.stop) return; }
  }
  course = null; etatBoutons(); illuminer(null); sale = true; scene.montrerDrapeau();
  if (L.max && L.mode === 'ecrire' && compter(P) > L.max) { dire(`Le robot y arrive ! Mais ton programme a ${compter(P)} blocs, et il en faut ${L.max} au plus.`, 'non'); offrir(); return; }
  gagner();
}
function rate(s, i) {
  echecs++; son('faux'); if (s.bloc) illuminer(s.bloc, 'fautif'); if (s.issue !== 'vide') scene.humeur('No');
  const T = { vide: 'Il n\'y a pas de case ici : le robot tombe à l\'eau.', choc: s.bloc && s.bloc.t === 'saut' ? 'Il y a encore une caisse derrière : impossible d\'atterrir.' : 'Une caisse bloque le passage.', rien: 'Il n\'y a pas de caisse à sauter devant le robot.', court: 'Le programme est fini, mais le robot n\'est pas sur le drapeau.', depasse: 'Le robot est passé par le drapeau, mais il ne s\'y est pas arrêté.', boucle: 'Ce programme ne s\'arrête jamais : la boucle tourne sans fin.', fin: 'Le programme est fini.',
    pieces: `Le robot ${terrains[i].retour ? 'est revenu au départ' : 'est au drapeau'}, mais il manque ${s.reste.size > 1 ? s.reste.size + ' pièces' : 'une pièce'}.`, dit: s.dit === undefined ? (terrains[i].arrivee ? 'Le robot est arrivé, mais il n\'a rien dit.' : 'Le programme est fini, mais le robot n\'a rien dit.') : `Le robot a dit ${nombre(s.dit)}, alors qu'on attendait ${terrains[i].dit}.` };
  const l = [(terrains.length > 1 ? `Terrain ${i + 1} : ` + T[s.issue][0].toLowerCase() + T[s.issue].slice(1) : T[s.issue])];
  const O = terrains[i].repere; if (O && terrains[i].cache && (s.issue === 'court' || s.issue === 'depasse')) { // drapeau caché : on dit où le robot s'est arrêté
    const x = s.c - O[1], y = O[0] - s.r, X = terrains[i].arrivee.c - O[1], Y = O[0] - terrains[i].arrivee.r; l[0] = `Pas de drapeau ici. Le robot s'est arrêté au point ${point(x, y)}.`; if (x === Y && y === X) l.push('Tu as inversé les deux nombres : le premier est l\'abscisse, sur l\'axe horizontal.'); }
  if (L.mode === 'ecrire' && echecs > 1) { const e = erreurClassique(P, terrains), X = { gauchedroite: 'La gauche et la droite sont celles du robot, pas les tiennes.', compte: 'Tout y est, sauf un nombre : compte les cases à parcourir, sans la case de départ.', remise: 'La boîte repart de zéro à chaque tour : regarde où se trouve « mettre ».' }; if (e) l.push(X[e]); }
  dire(l, 'non');
  if (s.issue === 'vide') setTimeout(() => { if (!course && L && sale) { scene.replacer(); } }, 500);
  offrir();
}
function offrir() { // un bloc nouveau arrive quand l'élève en a besoin
  if (L.offre && !sv.offre[L.id]) { sv.offre[L.id] = 1; garder(); setTimeout(() => { if (jeu.hidden) return; dessinerPalette(); dessiner(); fiche(L.offreFiche || 'jusqu'); }, 1100); }
}
const point = (x, y) => `(${nombre(x)} ; ${nombre(y)})`;
const suivant = () => { const n = TOUS[TOUS.indexOf(L) + 1]; return n && ouverts().has(n.id) ? n : null; };
function boutonsFin(rejouer) {
  const n = suivant(); return [h('button', { class: 'second', onclick: rejouer }, 'Rejouer'), n ? h('button', { class: 'gros', onclick: () => aller(n.id) }, n.ch === L.ch ? 'Niveau suivant' : 'Chapitre suivant', ico('suite')) : h('button', { class: 'gros', onclick: () => { location.hash = ''; } }, 'Tous les niveaux')];
}
function gagner() {
  const n = compter(P), a = sv.fait[L.id]; sv.fait[L.id] = { b: a && a.b ? Math.min(a.b, n) : n }; garder(); son('gagne'); scene.montrerDrapeau(); scene.feter();
  const l = ['Réussi !']; if (L.mode === 'ecrire' && L.court) l.push(n <= L.court ? `${n} blocs : on ne connaît pas de programme plus court.` : `${n} blocs. On peut le faire en ${L.court}.`); else if (terrains.length > 1) l.push('Le même programme réussit sur tous les terrains.');
  if (!a && !TOUS.some(x => !sv.fait[x.id])) l.push('Tous les niveaux sont réussis, bravo !'); dire(l, 'oui', boutonsFin(() => { dire(null); replacer(); }));
}

/* ═════════ Niveaux de lecture ═════════ */
let pave = null, saisie = null, active = 0; // cases à remplir (coordonnées, tableau) et case en cours
function nouvelleManche() {
  arreter(); manche = L.manche(); manche.m = lireTerrain(manche.terrain); if (manche.progs) { manche.progs = manche.progs.map(p => numeroter(copie(p))); manche.prog = manche.progs[manche.bon]; } else manche.prog = numeroter(copie(manche.prog)); reponse = L.mode === 'tracer' ? new Set() : null; saisie = manche.champs ? manche.champs.map(() => '') : null; active = 0; if (manche.calcul) calcul(manche.calcul); pave = null; dire(null); M.bulle.hidden = true;
  scene.monter(manche.m, L.ch.monde, L.id + Math.random()); boites({}); sale = false; dessinerLecture(); if (L.mode === 'choix' && !manche.calcul) revoir();
}
function dessinerLecture(fini) {
  const mode = L.mode, bilan = h('div', { class: 'bilan', role: 'img', 'aria-label': `${points} bonnes réponses sur ${L.bonnes}` }, Array.from({ length: L.bonnes }, (_, i) => h('i', { class: i < points ? 'plein' : '' })));
  let corps, pret = saisie ? saisie.every(t => /\d/.test(t)) : reponse !== null && (mode !== 'tracer' || reponse.size);
  if (mode === 'choix') corps = h('div', { class: 'quatre' }, manche.progs.map((p, i) => h('button', { class: 'option' + (reponse === i ? ' prise' : '') + (fini ? (i === manche.bon ? ' bonne' : i === reponse ? ' mauvaise' : '') : ''), disabled: !!fini, onclick: () => { reponse = i; son('prend'); dessinerLecture(); } }, dessinerProgramme(p, { fixe: true, petit: true }))));
  else if (mode === 'tableau' && typeof manche.lignes[0] === 'object') corps = h('div', { class: 'atelier lu suivi' }, h('div', { class: 'chapeau' }, 'quand', ico('lance'), 'est cliqué'), manche.lignes.map((b, i) => h('div', { class: 'ligne' }, dessinerBloc(b, { fixe: true }), champ(i, fini))));
  else corps = h('div', { class: 'atelier lu' }, dessinerProgramme(manche.prog, { fixe: true }));
  let zone = null; pave = null;
  if (saisie) {
    const table = mode === 'coordonnees' ? h('div', { class: 'couple' }, '(', champ(0, fini), ';', champ(1, fini), ')') : typeof manche.lignes[0] === 'string' ? h('div', { class: 'tableau' }, manche.lignes.map((t, i) => h('div', null, h('span', null, t), champ(i, fini)))) : null;
    if (!fini) pave = k => { if (k === 'ok') return avancerSaisie(); son('prend', .6); let t = saisie[active]; t = k === '⌫' ? t.slice(0, -1) : k === '±' ? (t[0] === '-' ? t.slice(1) : '-' + t) : t.replace('-', '').length < 3 ? t + k : t; saisie[active] = t; dessinerLecture(); };
    zone = h('div', { class: 'zone' }, table, !fini && h('div', { class: 'pave large sans' }, touches().map(k => touche(k, pave))));
  }
  if (mode === 'boite' && !fini) {
    let txt = reponse === null ? '' : String(reponse); const ecran = h('output', null, txt ? nombre(txt) : ' '), taper = k => { if (k === 'ok') return verifier(); son('prend', .6); if (k === '⌫') txt = txt.slice(0, -1); else if (k === '±') txt = txt[0] === '-' ? txt.slice(1) : '-' + txt; else if (txt.replace('-', '').length < 4) txt += k; ecran.textContent = txt ? nombre(txt) : ' '; reponse = /^-?\d+$/.test(txt) ? parseInt(txt, 10) : null; valide.disabled = reponse === null; };
    pave = taper; zone = h('div', { class: 'pave large' }, h('span', { class: 'rond c-var' }, manche.v), ecran, touches().map(k => touche(k, taper)));
  }
  const encore = saisie && !pret && /\d/.test(saisie[active]), valide = h('button', { class: 'gros', disabled: !pret && !encore, onclick: encore ? avancerSaisie : verifier }, encore ? 'Case suivante' : 'Vérifier');
  const defile = M.lecture.querySelector('.lu') && M.lecture.querySelector('.lu').scrollTop;
  M.lecture.replaceChildren(corps, ...(zone ? [zone] : []), h('div', { class: 'bas' }, bilan, !fini && mode === 'choix' && !manche.calcul && h('button', { class: 'second', onclick: revoir }, 'Revoir le trajet'), !fini && valide));
  M.lecture.classList.toggle('fini', !!fini); if (saisie && M.lecture.querySelector('.lu')) { M.lecture.querySelector('.lu').scrollTop = defile || 0; const e = M.lecture.querySelector('.lu .champ.ici'); e && e.scrollIntoView({ block: 'nearest' }); }
}
const touches = () => ['1', '2', '3', '4', '5', '6', '7', '8', '9', '±', '0', '⌫'].filter(k => k !== '±' || L.signe !== false);
const touche = (k, f) => h('button', { 'aria-label': k === '⌫' ? 'effacer' : k === '±' ? 'changer de signe' : k, onclick: () => f(k) }, k === '⌫' ? ico('efface') : k);
function champ(i, fini) { const juste = Number(saisie[i]) === manche.champs[i]; return h('button', { class: 'champ' + (fini ? (juste ? ' bon' : ' faux') : i === active ? ' ici' : ''), disabled: !!fini, 'aria-label': L.mode === 'coordonnees' ? (i ? 'ordonnée' : 'abscisse') : 'case ' + (i + 1), onclick: () => { active = i; son('prend', .5); dessinerLecture(); } }, saisie[i] === '' ? '\u00a0' : nombre(saisie[i]), fini && !juste && h('b', null, nombre(manche.champs[i]))); }
function avancerSaisie() { const n = saisie.length, k = [...Array(n).keys()].map(j => (active + 1 + j) % n).find(j => !/\d/.test(saisie[j])); if (k === undefined) return verifier(); active = k; dessinerLecture(); }
async function revoir() { arreter(); scene.replacer(); scene.effacerMarques(); const c = course = {}; const s = await derouler(manche.prog.map(sansSurligner), manche.m, c, true); if (s && !c.stop) { course = null; etatBoutons(); } }
const sansSurligner = b => { const c = copie(b); visiter([c], x => { delete x.id; }); return c; };
function toucherPlateau(ev) {
  if (!L || !L.manche || !manche || course || !['prevoir', 'tracer'].includes(L.mode) || M.lecture.classList.contains('fini') || ev.target.closest('button')) return; const q = scene.viser(ev.clientX, ev.clientY); if (!q) return; const k = q.join();
  if (L.mode === 'prevoir') { if (reponse) { const [r, c] = reponse.split(',').map(Number); scene.marquer(r, c, null); } reponse = k; scene.marquer(q[0], q[1], 0xff8c1a); }
  else { if (k === [manche.m.depart.r, manche.m.depart.c].join()) return; if (reponse.has(k)) { reponse.delete(k); scene.marquer(q[0], q[1], null); } else { reponse.add(k); scene.marquer(q[0], q[1], 0xff8c1a); } }
  son('prend'); dessinerLecture();
}
async function verifier() {
  if (course || (saisie ? !saisie.every(t => /\d/.test(t)) : reponse === null)) return; const s = jouer(manche.prog, manche.m), fin = s.r + ',' + s.c, mode = L.mode; let bon, txt; const vus = new Set(s.chemin.map(p => p.join())); vus.delete([manche.m.depart.r, manche.m.depart.c].join());
  if (mode === 'prevoir') { bon = reponse === fin; txt = 'Le robot ne s\'arrête pas là. Suis le programme ligne par ligne : à quel moment ton trajet et le sien se séparent-ils ?'; }
  if (mode === 'tracer') { bon = vus.size === reponse.size && [...vus].every(k => reponse.has(k)); const m = [...vus].filter(k => !reponse.has(k)).length, t = [...reponse].filter(k => !vus.has(k)).length; txt = [m && `${m > 1 ? m + ' cases oubliées' : 'une case oubliée'}`, t && `${t > 1 ? t + ' cases en trop' : 'une case en trop'}`].filter(Boolean).join(', '); txt = txt[0] && txt[0].toUpperCase() + txt.slice(1) + '.'; }
  if (mode === 'boite') { bon = reponse === s.boites[manche.v]; txt = `La boîte contient ${nombre(s.boites[manche.v])}, pas ${nombre(reponse)}. Compare chaque ligne avec ton calcul.`; }
  if (mode === 'coordonnees') { const [x, y] = manche.champs, a = saisie.map(Number); bon = a[0] === x && a[1] === y; txt = a[0] === y && a[1] === x ? `C'est ${point(x, y)} : tu as inversé. On lit l'abscisse en premier, sur l'axe horizontal.` : `Le robot s'arrête au point ${point(x, y)}, pas au point ${point(a[0], a[1])}.`; }
  if (mode === 'tableau') { const k = manche.champs.findIndex((x, i) => x !== Number(saisie[i])), decale = manche.champs.length > 2 && typeof manche.lignes[0] === 'string' && manche.champs.slice(1).every((x, i) => x === Number(saisie[i])); bon = k < 0; txt = decale ? 'Tu as noté la boîte après l\'ajout. Le robot avance d\'abord : note le nombre au moment du trait.' : `${k === 1 ? 'La première ligne est juste.' : `Les ${k} premières lignes sont justes.`} Refais le calcul de la ligne ${k + 1}.`; if (k === 0 && !decale) txt = 'Commence par la première ligne : quel nombre vient d\'être rangé dans la boîte ?'; }
  if (mode === 'choix') { bon = reponse === manche.bon; txt = 'Ce n\'est pas ce programme. Le bon est entouré en vert : compare-le à ta réponse.'; if (manche.calcul) txt = 'Ce n\'est pas ce programme. Compare le bon, entouré en vert, ligne par ligne avec le programme de calcul.'; }
  dessinerLecture(true); son(bon ? 'juste' : 'faux'); if (!bon) dire(txt, 'non', h('button', { class: 'gros', onclick: nouvelleManche }, 'Continuer', ico('suite')));
  if (bon) points++; else if (mode === 'choix') points = 0;
  if (mode !== 'choix') { // le robot fait le trajet pour de vrai, programme surligné
    const c = course = {}, r = await derouler(manche.prog, manche.m, c, mode !== 'boite' && manche.m.w * manche.m.h > 1); if (!r || c.stop) return; course = null; etatBoutons(); illuminer(null);
  }
  if (!bon) { dessinerLecture(true); return; } dessinerLecture(true); await scene.attendre(.3); if (jeu.hidden) return;
  if (points >= L.bonnes) { sv.fait[L.id] = sv.fait[L.id] || {}; garder(); son('gagne'); scene.feter(); dire(['Réussi !'], 'oui', boutonsFin(() => { points = 0; nouvelleManche(); })); }
  else { scene.humeur('ThumbsUp'); dire('Exact.', 'oui', h('button', { class: 'gros', onclick: nouvelleManche }, 'Continuer', ico('suite'))); }
}
window.guideRobot = { get scene() { return scene; }, get niveau() { return L; }, get programme() { return P; }, get manche() { return manche; }, get terrains() { return terrains; }, tous: TOUS };
router();
