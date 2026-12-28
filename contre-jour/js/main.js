// Déroulement du jeu : écrans, boucle, événements du combat, affichage tête haute.
import { Combat, T } from './moteur.js';
import { IA, NIVEAUX } from './ia.js';
import { COMBATTANTS, MEMBRES } from './donnees.js';
import { Scene, LIEUX } from './scene.js';
import { Sons, elan, choc } from './sons.js';
import { Entrees } from './entrees.js';

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], BASE = './assets/', PAS = 1 / 60;
const lireR = () => { try { return JSON.parse(localStorage.getItem('contre-jour') || '{}'); } catch { return {}; } };
const R = { musique: .6, effets: .8, secousses: true, aide: true, niveau: 2, lieu: 'toit', perso: 'kael', ...lireR() }, garder = () => { try { localStorage.setItem('contre-jour', JSON.stringify(R)); } catch { /* sans mémoire, le jeu marche quand même */ } };
const scene = new Scene($('#toile'), BASE, R), sons = new Sons(BASE, R), entrees = new Entrees();
let mode = 'solo', ecran = 'charge', avantEcran = 'menu', combat = null, ia = null, pause = false, ralenti = 1, tRalenti = 0, tSel = 0, plan = null, defi = null, zoom = 0, attente = [];
const params = new URLSearchParams(location.search), tactile = matchMedia('(pointer:coarse)').matches || params.has('tactile');
const autre = id => id === 'kael' ? 'nyx' : 'kael', persos = () => combat ? combat.j.map(p => scene.persos[p.id]) : [];

function montrer(n) { avantEcran = ['commandes', 'options'].includes(n) ? ecran : avantEcran; ecran = n; $$('.ecran').forEach(e => e.classList.toggle('vu', e.id === n)); entrees.enJeu = n === 'jeu'; $('#hud').classList.toggle('vu', ['jeu', 'pause'].includes(n) || combat && ['commandes', 'options'].includes(n)); $('#bPause').classList.toggle('vu', n === 'jeu'); $('#tactile').classList.toggle('vu', n === 'jeu' && tactile); document.body.classList.toggle('doigt', tactile);
  if (entrees.dernier !== 'tactile' && !tactile) $(`#${n} .b`)?.focus({ preventScroll: true }); }
const rideau = f => { $('#voile').classList.remove('ouvert'); setTimeout(async () => { await f(); requestAnimationFrame(() => $('#voile').classList.add('ouvert')); }, 340); };

// ---------- Chargement ----------
async function demarrer() {
  let fait = 0, tot = 1; const s = (n = 1) => { fait += n; $('#charge .barre i').style.setProperty('--v', Math.min(100, fait / tot * 100) + '%'); }; s.total = n => { tot = n; };
  try { await scene.charger(s); } catch (e) { console.error(e); $('#etatCharge').textContent = 'Le chargement a échoué. Vérifie la connexion, puis recharge la page.'; return; }
  $('#voile').classList.add('ouvert'); montrer('titre'); requestAnimationFrame(boucle); window.pret = true;
}
$('#entrer').onclick = async () => { $('#entrer').textContent = 'Un instant'; await sons.charger(); sons.reveiller(); sons.musique('m_menu'); sons.jouer('valide'); montrer('menu'); $('#entrer').textContent = 'Entrer'; };

// ---------- Menus ----------
document.addEventListener('pointerover', e => e.target.closest?.('.b,.carte') && e.pointerType === 'mouse' && sons.jouer('survol', { v: .3 }));
document.addEventListener('click', e => { const b = e.target.closest('.b,.carte'); if (!b) return; if (b.id !== 'entrer') sons.jouer(b.classList.contains('gris') ? 'retour' : 'clic', { v: .7 }); sons.reveiller();
  if (b.dataset.va) montrer(b.dataset.va === 'retour' ? avantEcran : b.dataset.va);
  if (b.dataset.mode) { mode = b.dataset.mode; remplirChoix(); montrer('choix'); sons.voix('choose_your_character'); } });
function remplirChoix() {
  $('#titreChoix').textContent = mode === 'duo' ? 'Joueur 1, choisis' : 'Choisis ton combattant'; $('#rangNiveau').classList.toggle('cache', mode !== 'solo');
  $('#cartes').innerHTML = Object.entries(COMBATTANTS).map(([id, c]) => `<button class="carte ${id === R.perso ? 'choisi' : ''}" data-p="${id}" style="--c:${c.css}"><span class="qui">${id === R.perso ? (mode === 'duo' ? 'Joueur 1' : 'Toi') : mode === 'duo' ? 'Joueur 2' : 'Adversaire'}</span><b>${c.nom}</b><em>${c.titre}</em><p>${c.style}</p></button>`).join('');
  $$('.carte').forEach(b => b.onclick = () => { R.perso = b.dataset.p; garder(); remplirChoix(); tSel = 0; });
  const rang = (el, L, cle, f) => { el.querySelectorAll('.b').forEach(b => b.remove()); for (const [k, o] of Object.entries(L)) { const b = document.createElement('button'); b.className = 'b gris' + (String(R[cle]) === k ? ' choisi' : ''); b.textContent = o.nom; b.onclick = () => { R[cle] = k; garder(); remplirChoix(); f?.(k); }; el.append(b); } };
  rang($('#rangLieu'), LIEUX, 'lieu', k => scene.eclairer(k)); rang($('#rangNiveau'), NIVEAUX, 'niveau');
}
// Rappel des touches, au bas de l'écran pendant le combat.
function remplirAide() { const m = entrees.dernier === 'manette' ? 1 : 0; $('#aide').innerHTML = [['P', 'Léger'], ['K', 'Moyen'], ['L', 'Lourd'], ['S', 'Spécial'], ['X', 'Ultime'], ['U', 'Saisie'], ['G', 'Garde']].map(([k, n]) => `<div data-k="${k}">${img(touches[k][m])}<span>${n}</span></div>`).join(''); }
const montrerAide = () => { remplirAide(); $('#aide').classList.toggle('vu', R.aide && !tactile && mode !== 'duo'); };
const img = n => `<img src="assets/ui/${n}.webp" alt="${n.slice(2)}">`;
const touches = { P: ['t_j', 'm_x'], K: ['t_k', 'm_a'], L: ['t_l', 'm_y'], U: ['t_u', 'm_lb'], S: ['t_i', 'm_b'], X: ['t_o', 'm_rt'], G: ['t_space', 'm_rb'], bas: ['t_s'], av: ['t_d'], haut: ['t_z'] };
const t1 = k => img(touches[k][0]);
function remplirCommandes() {
  const l = (g, d) => `<div class="l"><span>${g}</span><span>${d}</span></div>`, plus = '<i>+</i>', puis = '<i>puis</i>';
  $('#listeCommandes').innerHTML = `<h3>Au clavier, seul. Main gauche : bouger. Main droite : frapper.</h3>`
    + l(img('t_q') + img('t_d'), 'Se déplacer. Deux fois vite : ruée ou esquive') + l(img('t_z') + img('t_s'), 'Sauter, s’accroupir')
    + l(t1('P'), 'Léger. Martelé : cinq coups d’affilée') + l(t1('K'), 'Moyen. Martelé : enchaînement aérien') + l(t1('L'), 'Lourd. Martelé : envoie contre le mur') + l(t1('P') + puis + t1('K') + puis + t1('L'), 'Les coups s’enchaînent entre eux') + l(t1('G'), 'Garde. Au dernier moment : parade')
    + l(t1('U'), 'Saisie, passe la garde') + l(t1('bas') + plus + t1('K'), 'Balayage, à garder accroupi') + l(t1('bas') + plus + t1('L'), 'Coup montant, puis moyen pour suivre en l’air') + l(t1('S'), 'Spécial à distance')
    + l(t1('av') + plus + t1('S'), 'Spécial vers l’avant') + l(t1('bas') + plus + t1('S'), 'Spécial vers le bas') + l(t1('X'), 'Ultime, énergie pleine') + l(t1('X'), 'Touché, moitié d’énergie : rupture')
    + `<h3>À deux sur le même clavier</h3>` + l('Joueur 1', 'ZQSD, F léger, G moyen, H lourd, R spécial, T ultime, E saisie, Espace garde') + l('Joueur 2', 'Flèches, K léger, L moyen, M lourd, I spécial, O ultime, J saisie, N garde')
    + `<h3>À la manette</h3>` + l(img('m_x') + img('m_a') + img('m_y'), 'Léger, moyen, lourd') + l(img('m_b') + img('m_rt'), 'Spécial, ultime') + l(img('m_rb') + img('m_lb'), 'Garde, saisie');
}
for (const [id, k] of [['#oMusique', 'musique'], ['#oEffets', 'effets']]) { $(id).value = R[k]; $(id).oninput = e => { R[k] = +e.target.value; sons.volume(); garder(); }; } $('#oAide').checked = R.aide; $('#oAide').onchange = e => { R.aide = e.target.checked; garder(); montrerAide(); }; $('#oSecousses').checked = R.secousses; $('#oSecousses').onchange = e => { R.secousses = e.target.checked; garder(); };
entrees.touche = e => {
  if (e.code === 'Escape') { if (ecran === 'jeu') mettrePause(); else if (ecran === 'pause') reprendre(); else if (['commandes', 'options'].includes(ecran)) montrer(avantEcran); else if (ecran === 'choix') montrer('menu'); return; }
  if (ecran === 'jeu') return; const d = { ArrowDown: 1, ArrowRight: 1, KeyS: 1, KeyD: 1, ArrowUp: -1, ArrowLeft: -1, KeyW: -1, KeyA: -1 }[e.code]; if (d) { naviguer(d); e.preventDefault(); }
};
function naviguer(d) { const L = $$(`#${ecran} .b,#${ecran} .carte`).filter(b => b.offsetParent), i = L.indexOf(document.activeElement); L[(i + d + L.length) % L.length]?.focus(); sons.jouer('survol', { v: .4 }); }
let mPrec = 0; function manetteMenu() { const m = entrees.manette(0), n = m & ~mPrec; mPrec = m; if (n & (T.B | T.D)) naviguer(1); if (n & (T.H | T.G)) naviguer(-1); if (n & T.K) document.activeElement?.click?.(); if (n & T.S && ['commandes', 'options', 'choix'].includes(ecran)) montrer(ecran === 'choix' ? 'menu' : avantEcran); }

// ---------- Combat ----------
$('#combattre').onclick = () => lancer();
function lancer() {
  rideau(async () => {
    await scene.eclairer(R.lieu); const b = autre(R.perso); combat = new Combat(R.perso, b, { entrainement: mode === 'entrainement' }); ia = mode === 'solo' ? new IA(+R.niveau) : null; pause = false; ralenti = 1; attente = []; plan = null; scene.noir = 0; scene.fx.vider();
    $$('.camp').forEach((e, i) => { const c = COMBATTANTS[combat.j[i].id]; e.style.setProperty('--c', c.css); e.style.setProperty('--f', i ? '#2a2160' : '#5a2030'); e.querySelector('.tete').src = `assets/ui/tete_${combat.j[i].id}.webp`; e.querySelector('.nom').textContent = c.nom; e.querySelector('.manches').innerHTML = mode === 'entrainement' ? '' : '<img src="assets/ui/etoile.webp" alt=""><img src="assets/ui/etoile.webp" alt="">'; });
    $('#temps').textContent = mode === 'entrainement' ? '∞' : '90'; persos().forEach((p, i) => { p.yaw = null; p.ombres.cacher(); p.cle = ''; p.vrm.springBoneManager?.reset(); }); scene.cam.position.set(-3.2, .7, 3.4); scene.vise.set(0, 1.2, 0);
    preparerDefis(); montrerAide(); montrer('jeu'); sons.musique(LIEUX[R.lieu].musique);
  });
}
const mettrePause = () => { if (ecran !== 'jeu') return; pause = true; montrer('pause'); }, reprendre = () => { pause = false; montrer('jeu'); };
$('#bPause').onclick = mettrePause; $('#reprendre').onclick = reprendre; entrees.pause = () => ecran === 'jeu' ? mettrePause() : ecran === 'pause' && reprendre();
const versMenu = va => rideau(() => { combat = null; plan = null; annoncer(''); $('#ultime').className = ''; scene.fx.vider(); scene.noir = 0; montrer(va); sons.musique('m_menu'); if (va === 'choix') remplirChoix(); });
$('#quitter').onclick = $('#versMenu').onclick = () => versMenu('menu'); $('#changer').onclick = () => versMenu('choix'); $('#revanche').onclick = lancer;
document.addEventListener('visibilitychange', () => { if (document.hidden) mettrePause(); sons.silence(document.hidden); });

let finAnnonce; function annoncer(t, s = '', ms = 900, petit = false) { clearTimeout(finAnnonce); const a = $('#annonce'); a.className = petit ? 'petit' : ''; a.innerHTML = t ? `<div>${t}</div>${s ? `<small>${s}</small>` : ''}` : ''; if (t) finAnnonce = setTimeout(() => a.innerHTML = '', ms); }
const secoue = v => { if (R.secousses) scene.secousse = Math.min(1.5, Math.max(scene.secousse, v)); };

function evenement(e) {
  const c = combat, fx = scene.fx, F = i => c.j[i].fiche, P = i => scene.persos[c.j[i].id];
  switch (e.type) {
    case 'manche': if (mode === 'entrainement') break; annoncer(e.finale ? 'Dernière' : `Manche ${e.n}`, e.finale ? 'manche' : '', 1150); sons.voix(e.finale ? 'final_round' : 'round_' + Math.min(2, e.n)); persos().forEach(p => p.cle = ''); ralenti = 1; plan = null; break;
    case 'combat': if (mode === 'entrainement') break; annoncer('Combat', '', 620); sons.voix('fight'); break;
    case 'rebond': fx.chute(e.x); fx.poser('circle_03', { x: e.x, y: .04, z: 0, taille: [.4, 3.4], vie: .35, couleur: 0xffffff, sol: 1, force: 1.2 }); choc(sons, 3, e.x); secoue(.9); break;
    case 'elan': elan(sons, e.force, c.j[e.p].x); break;
    case 'touche': {
      const f = F(e.p), feu = e.special ? (c.j[e.p].id === 'kael' ? 'feu' : 'foudre') : 0; let y = e.y, x = e.x; const A = e.tir || !c.j[e.p].coup ? null : P(e.p).arc(c.j[e.p]); if (A) { P(e.p).rubans[A.membre].arc(A.points); const q = c.j[1 - e.p]; y = A.fin.y * .9 + y * .1; x = A.fin.x * .6 + (q.x - c.j[e.p].face * .15) * .4; }
      fx.impact(x, y, e.dir || c.j[e.p].face, e.force, f.couleur, f.couleur2, feu); choc(sons, e.force, x); if (feu === 'feu') sons.jouer('feu', { v: .5, x }); else if (feu) sons.jouer('foudre1', { v: .3, duree: .7, h: 1.2, x, debut: .05 });
      P(1 - e.p).touchee(e.force); P(1 - e.p).flash(e.force > 2 ? 1.6 : .9); secoue([0, 0, .3, .85][e.force] + (e.final ? .6 : 0)); scene.pousser((e.dir || c.j[e.p].face) * [0, .035, .08, .17][e.force]); if (e.force > 2) { scene.encre = 3; P(1 - e.p).flash(4); if (!e.tir) P(e.p).flash(4); } if (e.contre && e.force > 1 || e.mur) { ralenti = .4; tRalenti = .3; zoom = Math.max(zoom, .35); } if (e.final) { zoom = .5; if (c.j[e.p].id === 'nyx') for (let i = -2; i < 3; i++) setTimeout(() => fx.foudre(x + i * .8, f.couleur, f.couleur2), Math.abs(i) * 50); else fx.eruption(x - e.dir * 1.2, e.dir, f.couleur, f.couleur2); sons.jouer('fracas', { v: 1, h: .7 }); }
      if (e.coup === 'bH' || e.coup === 'H') fx.poser('twirl_02', { x, y, taille: [1, 2.6], vie: .3, couleur: f.couleur, rot: Math.random() * 6, vrot: -9 * c.j[e.p].face, force: 1.3 });
      combo(e.p); break;
    }
    case 'contre': annoncer('', ''); petit(e.p, 'Contre'); break;
    case 'garde': fx.garde(e.x, e.y, c.j[e.p].face * -1, 0); sons.jouer('garde', { v: .35, h: 1.3 - e.force * .12, x: e.x }); secoue(.15 + e.force * .07); break;
    case 'parade': fx.parade(e.x, e.y); sons.jouer('parade', { v: .9, h: 1.2, x: e.x }); sons.jouer('garde', { v: .4, h: 1.7 }); ralenti = .35; tRalenti = .16; if (e.p >= 0) petit(e.p, 'Parade'); break;
    case 'brise': fx.parade(e.x, e.y); choc(sons, 3, e.x); sons.jouer('surcharge', { v: .4, duree: .8 }); secoue(1); petit(1 - e.p, 'Garde brisée'); break;
    case 'rupture': fx.poser('circle_02', { x: e.x, y: e.y, taille: [.3, 6], vie: .5, couleur: F(e.p).couleur2, force: 2 }); fx.poser('scorch_03', { x: e.x, y: e.y, taille: [1, 4], vie: .35, couleur: F(e.p).couleur, force: 1.6 }); sons.voix('combo_breaker'); choc(sons, 3, e.x); secoue(1.1); petit(e.p, 'Rupture'); break;
    case 'special': if (e.coup === 'S') sons.jouer(c.j[e.p].id === 'kael' ? 'feu' : 'foudre2', { v: .3, duree: .7, h: 1.4 }); break;
    case 'tir': fx.poser(c.j[e.p].id === 'kael' ? 'muzzle_04' : 'spark_02', { x: e.x, y: e.y, taille: [.5, 1.5], vie: .2, couleur: F(e.p).couleur, rot: -c.j[e.p].face * Math.PI / 2, force: 2 }); sons.jouer(c.j[e.p].id === 'kael' ? 'feu' : 'foudre1', { v: .5, duree: .8, x: e.x }); break;
    case 'finTir': case 'annule': fx.poser('scorch_02', { x: e.x, y: e.y, taille: [.4, 1.6], vie: .22, couleur: e.p === undefined ? 0xffffff : F(e.p).couleur, force: 1.5 }); if (e.type === 'annule') choc(sons, 2, e.x); break;
    case 'frappe': { const p = c.j[e.p], A = p.coup?.zone && P(e.p).arc(p); if (A) { const f = F(e.p); A.pied || e.force > 2 ? fx.croissant(A.points, f.couleur, f.couleur2, e.force, p.face) : fx.percee(A.points, f.couleur, f.couleur2, e.force, p.face); if (e.force > 2) { P(e.p).ombres.poser(.3, .6); if (p.y < .05) fx.poussiere(p.x - p.face * .2, 4); } } }
      if (e.sol) { fx.eruption(c.j[e.p].x, c.j[e.p].face, F(e.p).couleur, F(e.p).couleur2); sons.jouer('fracas', { v: .7, h: .8 }); sons.jouer('feu', { v: .6 }); secoue(.7); } break;
    case 'chute': fx.chute(e.x); sons.jouer('chute', { v: .9, h: .85, x: e.x }); secoue(.4); break;
    case 'mur': fx.poser('circle_03', { x: e.x, y: e.y, taille: [.3, 2.6], vie: .3, couleur: 0xffffff, etire: .5, force: 1.2 }); choc(sons, 3, e.x); secoue(.9); break;
    case 'dash': P(e.p).ombres.poser(.3, .6); fx.poussiere(c.j[e.p].x, 4); sons.jouer('air5', { v: .3, h: .8 }); break;
    case 'saut': fx.poussiere(c.j[e.p].x, 3); break; case 'atterri': fx.poussiere(e.x, 3); break;
    case 'finCombo': { const d = $(`.combo.${e.p ? 'd' : 'g'}`); d.classList.add('vu'); setTimeout(() => !c.j[e.p].combo && d.classList.remove('vu'), 1000); break; }
    case 'ultime': { const u = $('#ultime'), p = c.j[e.p]; u.style.setProperty('--c', p.fiche.css); u.querySelector('b').textContent = e.nom; u.className = 'vu ' + (p.face > 0 ? '' : 'd'); sons.jouer('surcharge', { v: .6 }); sons.jouer(p.id === 'kael' ? 'feu' : 'foudre2', { v: .7, duree: 1.2, h: .7 }); break; }
    case 'ko': ralenti = .22; tRalenti = 1.5; zoom = 1.6; break;
    case 'finManche': { const g = e.gagnant; attente.push([1500, () => { if (g < 0) { annoncer('Égalité', '', 1300); sons.voix('its_a_tie'); } else { annoncer(e.parfait ? 'Parfait' : 'K.O.', e.parfait ? 'sans une égratignure' : '', 1400); if (e.parfait) sons.voix('flawless_victory'); else if (mode === 'solo') sons.voix(g ? 'you_lose' : 'you_win'); else sons.voix(g ? 'player_2' : 'player_1'); } }]); break; }
    case 'temps': annoncer('Temps', '', 1300); sons.voix('time'); break;
    case 'fin': attente.push([500, () => finir(e.gagnant)]); break;
  }
}
const petit = (i, t) => { const d = document.createElement('div'); d.textContent = t; annoncer('', ''); $('#annonce').className = 'petit'; $('#annonce').append(d); d.style.color = COMBATTANTS[combat.j[i].id].css; clearTimeout(finAnnonce); finAnnonce = setTimeout(() => $('#annonce').innerHTML = '', 650); };
function combo(i) { const n = combat.j[i].combo; if (n < 2) return; const d = $(`.combo.${i ? 'd' : 'g'}`); d.innerHTML = `<b>${n}</b>coups<br>${combat.j[i].comboDeg} dégâts`; d.classList.remove('saute'); void d.offsetWidth; d.classList.add('vu', 'saute'); }
function finir(g) {
  if (!combat) return; const e = g < 0 ? null : combat.j[g]; $('#finTitre').textContent = !e ? 'Égalité' : mode === 'solo' ? (g ? 'Défaite' : 'Victoire') : `${e.fiche.nom} gagne`;
  $('#finTexte').textContent = !e ? 'Personne ne lâche. On remet ça ?' : mode === 'solo' && g ? `${e.fiche.nom} l’emporte. Pare au dernier moment pour reprendre la main.` : `Meilleur enchaînement : ${e.compte.combo || 0} coup${e.compte.combo > 1 ? 's' : ''}. Parades : ${e.compte.parade || 0}.`; montrer('fin');
}

// ---------- Entraînement ----------
const DEFIS = [
  { t: 'Martèle léger', d: 'Approche, puis appuie sans t’arrêter : cinq coups partent.', k: () => t1('P').repeat(3), ok: p => p.compte.P4 },
  { t: 'Martèle moyen', d: 'Le coup montant part tout seul, tu suis en l’air.', k: () => t1('K').repeat(3), ok: p => p.compte.aH },
  { t: 'Léger, moyen, lourd', d: 'Change de touche dès que le coup touche.', k: () => t1('P') + t1('K') + t1('L'), ok: p => p.compte.P && p.compte.H && p.compte.combo >= 3 },
  { t: 'Finir au spécial', d: 'Après un coup qui touche, avance et lance le spécial.', k: () => t1('L') + '<i>puis</i>' + t1('av') + '<i>+</i>' + t1('S'), ok: p => p.compte.aS && p.compte.combo >= 2 },
  { t: 'Balayage', d: 'Il passe sous la garde debout.', k: () => t1('bas') + '<i>+</i>' + t1('K'), ok: p => p.compte.bK },
  { t: 'Parade', d: 'Appuie sur la garde juste avant de prendre le coup.', k: () => t1('G'), ok: p => p.compte.parade, attaque: 1 },
  { t: 'Saisie', d: 'Tout près, contre un adversaire qui se protège.', k: () => t1('U'), ok: p => p.compte.proj, garde: 1 },
  { t: 'Ultime', d: 'L’énergie est pleine : lâche tout.', k: () => t1('X'), ok: p => p.compte.X, plein: 1 },
];
function preparerDefis() { defi = mode === 'entrainement' ? { i: 0, t: 0 } : null; $('#defis').classList.toggle('vu', !!defi); if (defi) afficherDefi(); }
function afficherDefi() { const d = DEFIS[defi.i]; $('#defis').innerHTML = d ? `<h3>${defi.i + 1} / ${DEFIS.length}. ${d.t}</h3><div>${d.d}</div><div class="t">${tactile ? '' : d.k()}</div>` : '<h3>Tout est acquis</h3><div>Entraîne-toi librement, ou lance un vrai combat depuis la pause.</div>'; }
function pantin() { // le partenaire d'entraînement
  const [p, o] = combat.j, d = defi && DEFIS[defi.i]; if (!d) { p.energie = 100; return 0; } defi.t++; if (d.plein) p.energie = 100; if (d.ok(p)) { sons.jouer('valide'); petit(0, 'Réussi'); p.compte = {}; defi.i++; defi.t = 0; afficherDefi(); return 0; }
  if (d.garde) return T.GARDE; if (d.attaque) { const e = Math.abs(p.x - o.x); return e > 1.15 ? (p.x < o.x ? T.G : T.D) : defi.t % 80 < 3 ? T.K : 0; } return 0;
}

// ---------- Affichage tête haute ----------
const vues = [{}, {}]; function hud(dt) {
  const c = combat; if (mode !== 'entrainement') { const t = Math.ceil(c.temps / 60); if (vues.t !== t) $('#temps').textContent = vues.t = t; }
  c.j.forEach((p, i) => { const v = vues[i], e = $$('.camp')[i], n = $$('.energie')[i], pv = p.pv / p.pvMax * 100; if (mode === 'entrainement' && !['touche', 'air', 'tenu', 'sol'].includes(p.etat)) p.pv = Math.min(p.pvMax, p.pv + 12);
    v.perte = ['libre', 'sol', 'releve', 'victoire'].includes(p.etat) || (v.perte ?? 100) < pv ? Math.max(pv, (v.perte ?? 100) - dt * 60) : v.perte; const vie = e.querySelector('.vie'); vie.querySelector('.plein').style.setProperty('--v', pv + '%'); vie.querySelector('.perte').style.setProperty('--v', v.perte + '%'); vie.classList.toggle('bas', pv < 25);
    e.querySelector('.bouclier .plein').style.setProperty('--v', p.bouclier + '%'); n.querySelector('.plein').style.setProperty('--v', p.energie + '%'); n.classList.toggle('pret', p.energie >= 100); const tx = p.energie >= 100 ? 'Ultime prêt' : p.energie >= 50 ? 'Rupture prête' : 'Énergie'; if (v.tx !== tx) n.querySelector('span').textContent = v.tx = tx;
    e.querySelectorAll('.manches img').forEach((m, k) => m.classList.toggle('ok', k < p.victoires)); });
}

// ---------- Boucle ----------
let vuDernier = 'clavier'; const allume = {}, AIDE = [['P', T.P], ['K', T.K], ['L', T.L], ['S', T.S], ['X', T.X], ['U', T.U], ['G', T.GARDE]];
const tirs = new Map(), faux = (id, x, face, etat = 'libre') => ({ id, x, y: 0, vx: 0, vy: 0, face, etat, f: 0, m: 0, pv: 1, marche: 0 });
let avant = performance.now(), reste = 0, horloge = 0;
function boucle(t) { requestAnimationFrame(boucle); if (window.manuel) return; const dt = Math.min(.05, (t - avant) / 1000); avant = t; image(dt); }
function image(dt) {
  horloge += dt; if (ecran !== 'jeu') manetteMenu();
  if (combat) {
    if (!pause) {
      for (const a of attente) a[0] -= dt * 1000; const pr = attente.filter(a => a[0] <= 0); attente = attente.filter(a => a[0] > 0); pr.forEach(a => a[1]()); if (!combat) return;
      if (tRalenti > 0 && (tRalenti -= dt) <= 0) ralenti = 1; zoom = Math.max(0, zoom - dt);
      reste = Math.min(.1, reste + dt * ralenti); while (reste >= PAS) { reste -= PAS; const e = entrees.lire(mode === 'duo'); if (ia) e[1] = ia.jouer(combat, 1); if (mode === 'entrainement') e[1] = pantin(); if (window.robot) e[0] = window.robot.jouer(combat, 0); if (vuDernier !== entrees.dernier) { vuDernier = entrees.dernier; montrerAide(); } if (R.aide) for (const [k, b] of AIDE) { const on = !!(e[0] & b); if (allume[k] !== on) { allume[k] = on; $(`#aide [data-k=${k}]`)?.classList.toggle('on', on); } } combat.pas(e); const L = combat.ev; combat.ev = []; for (const x of L) evenement(x); }
      dessinerCombat(dt * ralenti, dt);
    }
    hud(dt);
  } else menu3D(dt);
  if (window.muetVisuel) scene.animer(dt * ralenti); else if (!pause) { scene.rendre(combat ? dt * ralenti : dt); } scene.surveiller(dt);
}
function dessinerCombat(dl, dt) {
  const c = combat, fx = scene.fx, noir = c.noir > 0, raf = c.j.find(p => p.rafale);
  c.j.forEach((p, i) => {
    const m = scene.persos[p.id]; m.racine.visible = true; let pose = null; if (noir && p.etat === 'attaque' && p.coup.ultime) { pose = ['power-up', .5 + Math.sin(horloge * 30) * .01, {}, 'u']; if (Math.random() < .7) fx.aura(p.x, 1, p.id === 'kael', p.fiche.couleur, p.fiche.couleur2); }
    if (c.phase === 'annonce' && mode !== 'entrainement') pose = p.id === 'kael' ? ['k_garde', horloge % .83, {}, 'i'] : ['levitate-idle', horloge % 1.9, { y0: 1.2 }, 'i'];
    const touche = ['touche', 'air', 'tenu', 'bloque'].includes(p.etat) && c.gel > 0, tr = touche ? (Math.floor(c.gel / 2) % 2 ? 1 : -1) * c.gel / c.gelMax * Math.min(.1, .025 + c.gelMax * .0035) * (p.etat === 'bloque' ? .4 : 1) : 0; m.mettre(p, noir && !pose ? 0 : c.gel > 0 && !noir ? dl * .1 : dl, { fige: c.gel > 0 && !noir, secousse: p.etat === 'air' ? [0, tr] : tr, pose });
    if (p.energie >= 100 && Math.random() < .12) fx.aura(p.x, p.y + .8, p.id === 'kael', p.fiche.couleur, p.fiche.couleur2);
    if (p.etat === 'attaque' && (p.coup.special || p.rafale) && Math.random() < .5 && !noir) { const v = m.os3(p.rafale ? MEMBRES[p.coup.rafale[Math.min(p.rafale.i, 7)][0]] : p.coup.membre || 'rightHand'); fx.aura(v.x, v.y, p.id === 'kael', p.fiche.couleur, p.fiche.couleur2); }
    m.racine.updateMatrixWorld(true);
    if (c.gel <= 0 && !noir) { // ce qui entoure le mouvement : silhouettes, charge, vitesse, sillage
      const at = p.etat === 'attaque', f = p.fiche, gros = at && (p.coup.force > 2 || p.coup.special || p.rafale), n = c.tPhase, vx = Math.abs(p.vx);
      if ((p.etat === 'dash' || p.etat === 'esquive' || gros && (p.f <= p.coup.d + p.coup.a || p.rafale)) && n % 4 === 0) m.ombres.poser(.26, p.etat === 'esquive' ? .3 : .45);
      if (at && !p.rafale && p.coup.force > 1 && p.coup.membre && p.f < p.coup.d - 1 && n % 2 === 0) fx.charge(m.os3(p.coup.membre), p.f / p.coup.d * (gros ? 1.5 : .8), f.couleur, f.couleur2);
      if (p.etat === 'dash' || p.etat === 'esquive' || at && vx > 5) { fx.vitesse(p.x, p.y + 1, Math.sign(p.vx), f.couleur2, 1); if (n % 4 === 0 && p.y < .05) fx.poussiere(p.x - Math.sign(p.vx) * .3, 1); }
      if (p.etat === 'air' && (vx > 4 || p.vy < -7 || p.vy > 6) && n % 2 === 0) { const g = c.j[1 - i].fiche; fx.poser('smoke_04', { x: p.x, y: p.y + .8, z: -.2, taille: [.5, 1.2], vie: .4, couleur: g.couleur, rot: Math.random() * 6, force: .35, ordre: 3 }); fx.poser('trace_01', { x: p.x - p.vx * .04, y: p.y + .4 + Math.random() * .9, taille: [.9, .4], etire: .4, vie: .2, couleur: g.couleur2, rot: Math.atan2(p.vy, p.vx) - Math.PI / 2, force: 1 }); if (n % 4 === 0) m.ombres.poser(.22, .3); }
      if (c.j[i].combo >= 4 && n % 5 === 0) fx.aura(p.x, p.y + .9, p.id === 'kael', f.couleur, f.couleur2);
    }
    const k = p.rafale ? MEMBRES[p.coup.rafale[Math.min(p.rafale.i, 7)][0]] : p.etat === 'attaque' && p.f > p.coup.d * .5 && p.f <= p.coup.d + p.coup.a + 2 ? p.coup.membre : null; for (const o in m.rubans) if (c.gel <= 0 && !noir) m.rubans[o].ajouter(m.os3(o.replace('Foot', 'Toes')), k === o);
  });
  for (const t of c.tirs) { // projectiles : couches d'images qui tournent et vibrent
    let g = tirs.get(t.id); const k = c.j[t.p].id === 'kael', f = c.j[t.p].fiche; if (!g) { g = [fx.poser('circle_05', { x: 0, y: 0, vie: 99, fige: 1, taille: [.9, .9], couleur: f.couleur, force: 2 }), fx.poser(k ? 'fire_01' : 'spark_02', { x: 0, y: 0, vie: 99, fige: 1, taille: [k ? 1.1 : 1, k ? 1.1 : 1], couleur: f.couleur2, vrot: k ? -9 : 14, force: 1.8 }), fx.poser(k ? 'twirl_03' : 'star_07', { x: 0, y: 0, vie: 99, fige: 1, taille: [1.1, 1.1], couleur: f.couleur, vrot: -16, force: 1.5 })]; tirs.set(t.id, g); }
    for (const s of g) { s.d.x = t.x; s.d.y = t.y; } g.vu = c; if (Math.random() < .8) fx.poser(k ? 'flame_02' : 'spark_03', { x: t.x - Math.sign(t.v) * .2, y: t.y, taille: [.7, .2], vie: .28, couleur: Math.random() < .5 ? f.couleur : f.couleur2, rot: Math.random() * 6, vx: -t.v * .1, force: 1.3 });
  }
  for (const [id, g] of tirs) if (g.vu !== c || !c.tirs.some(t => t.id === id)) { for (const s of g) if (s.d.vie === 99) s.d.t = 99; tirs.delete(id); }
  if (!noir && $('#ultime').classList.contains('vu')) $('#ultime').className = '';
  scene.noir = noir ? 1 : raf ? .85 : 0; plan = null; let k = 7; const m = (c.j[0].x + c.j[1].x) / 2;
  if (noir) { const p = c.j.find(q => q.coup?.ultime); plan = [p.x + p.face * .25, .8, 2.35, p.x - p.face * .42, 1.08, 0, 9]; } else if (raf) plan = [m - raf.face * .9, 1.05, 4.1, m + .1 * raf.face, 1.1, 0, 6];
  else if (zoom > 0) { const h = Math.max(c.j[0].y, c.j[1].y); plan = [m * .97, .9 + h * .3, 4.2 + h * 1.5, m, .92 + h * .6, 0, 6]; }
  else if (c.phase === 'ko' && c.tPhase > 150 && c.gagnant) plan = [c.gagnant.x + c.gagnant.face * 1.1, 1.2, 3.1, c.gagnant.x, 1.15, 0, 4]; else if (c.phase === 'annonce') k = 2.6;
  $('#hud').classList.toggle('efface', c.phase === 'fin' || c.phase === 'ko' && c.tPhase > 150 && c.j.some(q => q.etat === 'victoire'));
  if (c.phase === 'fin') plan = [(c.gagnant?.x ?? m) - .9, 1.2, 3.2, (c.gagnant?.x ?? m) - .75, 1.15, 0, 3];
  if (k !== 7) { const c0 = scene.cam, e = Math.abs(c.j[0].x - c.j[1].x); plan = [m, 1.22, Math.max(4.75, (e + 2.0) / (2 * Math.tan(c0.fov * Math.PI / 360) * c0.aspect) + .6), m, .87, 0, k]; }
  scene.camera(dt, c.j, plan);
}
function menu3D(dt) {
  tSel += dt; const ch = ecran === 'choix', a = scene.cam.aspect, ec = ch ? Math.min(.5, .29 * a) : .5, dx = ch ? 0 : Math.min(1.34, .75 * a);
  for (const id in scene.persos) {
    const m = scene.persos[id], g = id === 'kael', x = (g ? -1 : 1) * ec + dx; m.racine.visible = true; let pose = g ? ['idle-foldarms', horloge % 2.4, {}, '', .38] : ['levitate-idle', horloge % 1.9, { y0: 1.2 }, '', -.35];
    if (ch && R.perso === id) pose = g ? ['k_garde', horloge % .83, {}, 'c', .75] : ['n_garde', horloge % .83, {}, 'c', -.75]; if (ch && R.perso === id && tSel < .85) pose = g ? ['fente', .1 + tSel * .9, {}, 'x', .75] : ['mawashi_g', .15 + tSel, {}, 'x', -.75];
    m.mettre(faux(id, x, g ? 1 : -1), dt, { pose }); m.ombres.cacher(); for (const o in m.rubans) m.rubans[o].couper(); if ((ch ? R.perso === id : !g) && Math.random() < .2) scene.fx.aura(x, .9, g, COMBATTANTS[id].couleur, COMBATTANTS[id].couleur2);
  }
  scene.noir = 0; const s = Math.sin(horloge * .25) * .25; scene.camera(dt, null, ch ? [s * .5, 1.15, 5.2, 0, .98, 0, 4] : [s + .2, .95, 4.2, .25, 1.05, 0, 3]);
}
entrees.brancherTactile($('#manche'), $$('#boutons button')); addEventListener('contextmenu', e => e.preventDefault()); remplirCommandes();
window.jeu = { T, get defi() { return defi; }, get ecran() { return ecran; }, scene, R, IA, lancer: (m, o = {}) => { mode = m; Object.assign(R, o); lancer(); }, get combat() { return combat; }, image, sons };
demarrer();
