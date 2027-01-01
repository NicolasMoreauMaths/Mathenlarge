/* jeu.js — Le train du jour : le déroulement. Une énigme par jour et par classe, trois départs. */
import { creerScene, TRAINS } from './scene.js';
import { enigme, parcourir, voisines, CLASSES } from './moteur.js';
import { ICONES as I } from './icones.js';

const $ = s => document.querySelector(s), CLE = 'mel-train', DEPARTS = 3, pause = d => new Promise(r => setTimeout(r, d * 1000));
const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'], SEM = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`, le = s => new Date(s + 'T12:00:00');
const aujourdhui = () => iso(new Date()), DEBUT = '2027-01-01';
const enClair = s => { const d = le(s); return `${SEM[d.getDay()]} ${d.getDate() === 1 ? '1er' : d.getDate()} ${MOIS[d.getMonth()]}`; };

/* ── mémoire ── */
let M = {}; try { M = JSON.parse(localStorage.getItem(CLE)) || {}; } catch (e) {} M.jours = M.jours || {};
const garder = () => { try { localStorage.setItem(CLE, JSON.stringify(M)); } catch (e) {} };
if (!CLASSES.includes(M.classe)) { let c = ''; try { c = localStorage.getItem('mathenlarge_classe') || ''; } catch (e) {} M.classe = { '6eme': '6e', '5eme': '5e', '4eme': '4e', '3eme': '3e' }[c] || '6e'; M.aChoisir = !c; }
const fiche = (d = jour, c = M.classe) => M.jours[d + c] || (M.jours[d + c] = { e: 0 });
const reussis = () => new Set(Object.keys(M.jours).filter(k => M.jours[k].r).map(k => k.slice(0, 10))).size;

/* ── son ── */
const Son = { b: {}, on: M.son !== 0,
  demarrer() { if (!Son.c) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; const c = Son.c = new A(); Son.g = c.createGain(); Son.g.connect(c.destination); Son.g.gain.value = Son.on ? 1 : 0; ['musique', 'pose', 'prend', 'faux', 'juste', 'gagne', 'perdu', 'sifflet', 'vapeur'].forEach(n => fetch(`sons/${n}.mp3`).then(r => r.arrayBuffer()).then(b => c.decodeAudioData(b)).then(b => { Son.b[n] = b; if (n === 'musique') Son.jouer(n, .32, true); }).catch(() => {})); document.addEventListener('visibilitychange', () => document.hidden ? c.suspend() : c.resume()); } if (Son.c.state === 'suspended' && !document.hidden) Son.c.resume().catch(() => {}); },
  jouer(n, v = 1, boucle) { if (!Son.c || !Son.b[n]) return null; const s = Son.c.createBufferSource(), g = Son.c.createGain(); s.buffer = Son.b[n]; s.loop = !!boucle; g.gain.value = v; s.connect(g).connect(Son.g); s.start(); return { stop: () => { g.gain.setTargetAtTime(0, Son.c.currentTime, .08); s.stop(Son.c.currentTime + .5); } }; },
  regler() { M.son = Son.on ? 1 : 0; garder(); if (Son.g) Son.g.gain.setTargetAtTime(Son.on ? 1 : 0, Son.c.currentTime, .05); $('#b-son').innerHTML = Son.on ? I.son : I.muet; $('#b-son').setAttribute('aria-label', Son.on ? 'Couper le son' : 'Remettre le son'); } };
window.mlSonAuLancement && window.mlSonAuLancement(() => Son.demarrer()); ['pointerdown', 'keydown'].forEach(t => addEventListener(t, () => Son.demarrer()));

/* ── ce qui est écrit sur les gares ── */
const fr = (a, b) => `<span class="fr"><u>${a}</u><s>${b}</s></span>`;
function etiquette(g) {
  if (g.k === '+') return [`+${g.n}`, 'montent']; if (g.k === '-') return [`−${g.n}`, 'descendent']; if (g.k === '*') return [`× ${g.n}`, g.n === 2 ? 'le double' : g.n === 3 ? 'le triple' : 'quatre fois plus'];
  if (g.k === 'd') return [fr(g.a, g.b), g.a > 1 ? 'descendent' : 'descend']; if (g.k === 'p') return [`${g.n} %`, 'descendent']; return [`${g.n > 0 ? '+' : '−'}${Math.abs(g.n)} %`, g.n > 0 ? 'de voyageurs' : 'de voyageurs'];
}
const nb = x => String(Math.round(x * 100) / 100).replace('.', ',');
function calcul(h) { // le calcul posé, comme on l'écrirait au cahier
  const { g, avant: v, apres: w } = h; if (g.k === '+') return [`${v} + ${g.n}`, w]; if (g.k === '-') return [`${v} − ${g.n}`, h.rate ? null : w]; if (g.k === '*') return [`${v} × ${g.n}`, w];
  const p = g.k === 'd' ? v * g.a / g.b : v * Math.abs(g.n) / 100, dit = g.k === 'd' ? `${fr(g.a, g.b)} de ${v}` : `${Math.abs(g.n)} % de ${v}`, ent = Math.abs(p - Math.round(p)) < 1e-9;
  return ent ? [`${v} ${g.k === 'e' && g.n > 0 ? '+' : '−'} ${nb(p)}`, w, `${dit} = ${nb(p)}`] : ['', null, `${dit} ${Math.abs(p * 100 - Math.round(p * 100)) < 1e-6 ? '=' : '≈'} ${nb(p)}`];
}

/* ── partie ── */
let sc, E, jour = aujourdhui(), C = [], etat = 'trace', nIndice = 0, parle = '';
const calque = $('#calque'), et = {}; let compte;
function dire(t) { parle = t; $('#aide').innerHTML = t; }
function charger(d, c) {
  jour = d; M.classe = c; garder(); E = enigme(d, c); C = [E.a]; etat = 'trace'; nIndice = 0; sc.monter(E); sc.remettre(); sc.tracer(C);
  calque.innerHTML = ''; Object.keys(et).forEach(k => delete et[k]);
  const poser = (k, h, cl) => { const e = document.createElement('div'); e.className = 'et ' + cl; e.innerHTML = h; calque.append(e); et[k] = e; };
  Object.keys(E.gares).forEach(k => { const [a, b] = etiquette(E.gares[k]); poser(k, `<b>${a}</b>${b}`, ''); }); poser(E.b, `<b>${E.arrivee}</b>à l’arrivée`, 'bout');
  compte = document.createElement('div'); compte.className = 'compte'; compte.textContent = E.depart; calque.append(compte);
  $('#jour').innerHTML = d === aujourdhui() ? `Aujourd’hui<span>, ${enClair(d)}</span>` : enClair(d); $('#journal').hidden = true;
  $('#plaque').innerHTML = `<div><small>Au départ</small><b>${E.depart}</b></div><i>${I.fleche}</i><div><small>À l’arrivée</small><b>${E.arrivee}</b></div>`; $('#plaque').setAttribute('aria-label', `Le train part avec ${E.depart} voyageurs. Il doit arriver avec ${E.arrivee} voyageurs.`);
  document.querySelectorAll('#classes button').forEach(b => b.setAttribute('aria-pressed', b.textContent === c)); placerEt(); maj();
  const f = fiche(); if (f.r) dire(`Énigme réussie ${rangDep(f.r)}. Tu peux encore chercher un autre trajet.`); else if (f.vu) dire('Tu as vu la solution. La prochaine énigme arrive demain.'); else accueil();
}
const rangDep = n => n === 1 ? 'dès le 1er départ' : `au ${n}e départ`;
function accueil() { dire(M.vu ? `Trace une voie pour arriver avec <b>${E.arrivee} voyageurs</b>.` : 'Pose le doigt sur la case du train et <b>trace la voie</b> jusqu’à l’arrivée.'); }
function maj() {
  const f = fiche(), fini = C[C.length - 1] === E.b, reste = DEPARTS - f.e, libre = f.r || f.vu;
  Object.keys(et).forEach(k => { const i = C.indexOf(+k); et[k].classList.toggle('sur', i >= 0 && !et[k].classList.contains('bout')); et[k].classList.remove('ici'); });
  $('#b-partir').disabled = etat !== 'trace' || !fini || (!libre && reste <= 0); $('#b-efface').disabled = etat !== 'trace' || C.length < 2; $('#b-indice').disabled = etat !== 'trace' || !!libre;
  $('#billets').innerHTML = libre ? '' : Array.from({ length: DEPARTS }, (_, i) => `<u class="${i < reste ? '' : 'non'}"></u>`).join(''); $('#b-partir').setAttribute('aria-label', libre ? 'Partir' : `Partir. Il reste ${reste} départ${reste > 1 ? 's' : ''}.`);
}
function change(N) { // la voie a bougé
  if (N.length === C.length && N.every((c, i) => c === C[i])) return; const plus = N.length > C.length, avantG = C.some(c => E.gares[c]), avantF = C[C.length - 1] === E.b; C = N; sc.tracer(C); Son.jouer(plus ? 'pose' : 'prend', .55); $('#journal').hidden = true; compte.textContent = E.depart; maj();
  if (fiche().r || fiche().vu) return; const g = C.find(c => E.gares[c]), f = C[C.length - 1] === E.b;
  if (f && !avantF) { dire(M.vu ? 'Calcule avant de partir : combien de voyageurs à l’arrivée ?' : `Calcule, dans l’ordre des gares, combien de voyageurs arriveront. Il en faut <b>exactement ${E.arrivee}</b>. Tu as ${DEPARTS} départs par jour.`); }
  else if (!f && avantF) accueil(); else if (!M.vu && g !== undefined && !avantG) { const x = E.gares[g]; dire(({ '+': `À cette gare, <b>${x.n} voyageurs montent</b>.`, '-': `À cette gare, <b>${x.n} voyageurs descendent</b>.`, '*': `À cette gare, le nombre de voyageurs est <b>multiplié par ${x.n}</b>.`, d: `À cette gare, <b>${x.a === 1 && x.b === 2 ? 'la moitié' : `${x.a}/${x.b}`} des voyageurs ${x.a > 1 ? 'descendent' : 'descend'}</b>.`, p: `À cette gare, <b>${x.n} % des voyageurs descendent</b>.`, e: `À cette gare, le nombre de voyageurs <b>${x.n > 0 ? 'augmente' : 'diminue'} de ${Math.abs(x.n)} %</b>.` })[x.k] + ' Une gare à côté de la voie ne compte pas.'); }
}
function vers(c) { // prolonger, ou revenir en arrière
  if (c < 0 || etat !== 'trace') return; const i = C.indexOf(c), der = C[C.length - 1]; if (i >= 0) { if (i < C.length - 1) change(C.slice(0, i + 1)); return; }
  if (der === E.b || !voisines(der, c)) return; if (E.obstacles.some(o => o.c === c)) { if (Date.now() - dernierMur > 400) { dernierMur = Date.now(); Son.jouer('faux', .35); } return; } change([...C, c]);
}
let dernierMur = 0, tire = null;
const vue = $('#vue');
vue.addEventListener('pointerdown', e => { if (etat !== 'trace' || e.target.closest('button')) return; tire = [e.clientX, e.clientY]; vue.setPointerCapture(e.pointerId); const c = sc.viser(e.clientX, e.clientY); if (c === -1) return; if (C.includes(c)) { if (c !== C[C.length - 1] && !(c === E.a && C.length > 1 && C[C.length - 1] === E.b)) vers(c); } else vers(c); });
vue.addEventListener('pointermove', e => { if (!tire || etat !== 'trace') return; const [x, y] = tire, n = Math.max(1, Math.ceil(Math.hypot(e.clientX - x, e.clientY - y) / 7)); for (let i = 1; i <= n; i++) vers(sc.viser(x + (e.clientX - x) * i / n, y + (e.clientY - y) * i / n)); tire = [e.clientX, e.clientY]; });
['pointerup', 'pointercancel'].forEach(t => vue.addEventListener(t, () => { tire = null; }));
addEventListener('keydown', e => {
  if (!$('#panneau').hidden) { if (e.key === 'Escape') fermer(); return; } if (etat !== 'trace' || e.ctrlKey || e.metaKey) return; const D = sc.debout() ? { ArrowDown: 1, ArrowUp: -1, ArrowLeft: 7, ArrowRight: -7 } : { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 7, ArrowUp: -7 };
  if (D[e.key]) { e.preventDefault(); const der = C[C.length - 1], c = der + D[e.key]; if (c >= 0 && c < 35 && voisines(der, c)) vers(c); } else if (e.key === 'Backspace' && C.length > 1) { e.preventDefault(); change(C.slice(0, -1)); } else if (e.key === 'Enter' && e.target === document.body && !$('#b-partir').disabled) partir();
});

/* ── le voyage ── */
function ligne(h) { const [a, r, d] = calcul(h), li = document.createElement('li'); li.innerHTML = (d ? `<small>${d}</small>` : '') + (a ? `<b>${a}${r === null ? '' : ' = ' + r}</b>` : ''); $('#journal ol').append(li); li.scrollIntoView({ block: 'nearest' }); }
async function voyage(chemin) {
  const R = parcourir(E, chemin), J = $('#journal'); J.innerHTML = '<h2>Le voyage</h2><ol></ol>'; J.hidden = true; compte.textContent = E.depart; sc.remettre(); dire(''); Son.jouer('sifflet', .5); let bruit = Son.jouer('vapeur', .6, true); await sc.attendre(.35);
  const fin = await sc.rouler(chemin, { gare: async (i, c) => {
    const h = R.H[i]; bruit && bruit.stop(); et[c].classList.add('ici'); J.hidden = false; ligne(h);
    if (h.rate) { Son.jouer('faux', .8); await sc.attendre(.5); return false; }
    await sc.bouger(c, h.apres > h.avant); compte.textContent = h.apres; compte.classList.remove('bouge'); void compte.offsetWidth; compte.classList.add('bouge'); Son.jouer('juste', .35); await sc.attendre(.25); et[c].classList.remove('ici'); bruit = Son.jouer('vapeur', .6, true); return true; } });
  bruit && bruit.stop(); return { R, fin };
}
async function partir() {
  const f = fiche(), libre = f.r || f.vu; etat = 'roule'; M.vu = 1; if (!libre) f.e++; garder(); maj(); const { R, fin } = await voyage(C); if (fin === 'stop') return;
  const J = $('#journal'), bilan = document.createElement('p'); bilan.className = 'fin'; J.hidden = false; J.append(bilan);
  if (fin === 'arrive' && R.v === E.arrivee) {
    bilan.classList.add('ok'); bilan.textContent = `${R.v} voyageurs à l’arrivée : c’est le bon nombre !`; sc.feter(); Son.jouer('gagne', .9); const neuf = !f.r && !f.vu, avant = reussis(); if (neuf) { f.r = f.e; garder(); } let xp = 0; if (neuf && window.mlXpAteliers) xp = window.mlXpAteliers.crediter('train-du-jour', { [jour]: 5 });
    await sc.attendre(1.5); etat = 'trace'; maj(); if (neuf) gagne(avant, xp); else dire('Ce trajet marche aussi.'); return;
  }
  const h = R.H[R.H.length - 1], reste = DEPARTS - f.e; Son.jouer(reste || libre ? 'faux' : 'perdu', .8);
  if (R.rate === 'partage') { const p = h.g.k === 'd' ? h.avant * h.g.a / h.g.b : h.avant * Math.abs(h.g.n) / 100; bilan.textContent = `On ne peut pas faire ${h.g.k === 'e' && h.g.n > 0 ? 'monter' : 'descendre'} ${nb(p)} voyageurs : il faut un nombre entier. Le train reste à quai.`; }
  else if (R.rate === 'vide') bilan.textContent = `${h.g.n} voyageurs doivent descendre, mais il n’y en a que ${h.avant}. Le train reste à quai.`;
  else bilan.textContent = `${R.v} voyageur${R.v > 1 ? 's' : ''} à l’arrivée. Il en fallait ${E.arrivee} : ${Math.abs(R.v - E.arrivee)} de ${R.v > E.arrivee ? 'trop' : 'moins'}.`;
  const de = R.H.find((x, i) => x.g.k === 'e' && R.H.some((y, j) => j > i && y.g.k === 'e' && y.g.n === -x.g.n)); if (de && !R.rate) bilan.textContent += ` Attention : −${Math.abs(de.g.n)} % puis +${Math.abs(de.g.n)} % ne ramène pas au nombre de départ, car le 2e pourcentage se calcule sur un autre nombre.`;
  await sc.attendre(.8); sc.garer(); sc.remettre(); etat = 'trace'; maj();
  if (libre) dire('Change la voie et repars.'); else if (reste) dire(`${R.H.length ? 'Regarde les calculs, puis change la voie.' : 'Aucune gare sur ta voie : le nombre de voyageurs n’a pas changé.'} Il te reste <b>${reste} départ${reste > 1 ? 's' : ''}</b>.`); else { $('#aide').innerHTML = ''; perdu(); }
}
function indice() {
  nIndice++; const G = E.solution.filter(c => E.gares[c]); if (nIndice === 1) return dire(`Un trajet juste passe par <b>${G.length} gares</b>.`);
  const k = Math.min(nIndice - 2, G.length - 2), c = G[k]; et[c].classList.remove('aide'); void et[c].offsetWidth; et[c].classList.add('aide'); const [a] = etiquette(E.gares[c]); dire(k ? `La ${k + 1}e gare est <b>${a}</b>.` : `La première gare est <b>${a}</b>.`); if (k === G.length - 2) $('#b-indice').disabled = true;
}

/* ── panneaux ── */
function ouvrir(h) { const p = $('#panneau'); p.innerHTML = `<div class="carte" role="dialog" aria-modal="true">${h}<button type="button" class="ferme" data-a="ferme" aria-label="Fermer">${I.x}</button></div>`; p.hidden = false; const b = p.querySelector('.fort') || p.querySelector('.ferme'); b.focus({ preventScroll: true }); }
function fermer() { $('#panneau').hidden = true; }
const suite = H => `<div class="calcul"><span>${E.depart}</span>${H.map(h => { const [a, b] = etiquette(h.g); return `<em>${a}${h.g.k === 'd' || h.g.k === 'p' ? '&nbsp;en moins' : ''}</em><i>${I.fleche}</i><span>${h.apres}</span>`; }).join('')}</div>`;
const demain = () => jour === aujourdhui() ? 'La prochaine énigme arrive demain.' : 'Choisis un autre jour dans ton carnet, ou reviens demain pour une nouvelle énigme.';
function gagne(avant, xp) {
  const n = reussis(), T = TRAINS.find(t => t.a === n && n > avant), prochain = TRAINS.find(t => t.a > n), i = CLASSES.indexOf(M.classe), plus = CLASSES[i + 1];
  ouvrir(`<h2>Bon voyage !</h2><p>Énigme réussie ${rangDep(fiche().r)}.</p>${suite(parcourir(E, C).H)}${T ? `<h3>Nouveau train : ${T.nom}</h3><p><img src="images/train-${TRAINS.indexOf(T)}.webp" width="240" height="160" alt=""></p>` : `<p>${n} jour${n > 1 ? 's' : ''} de voyage dans ton carnet.${prochain ? ` ${prochain.nom} t’attend à ${prochain.a} jours.` : ''}</p>`}<p>${demain()}${xp ? ` Tu gagnes ${xp} XP.` : ''}</p><div class="rang">${T ? `<button type="button" class="bt fort" data-train="${TRAINS.indexOf(T)}">Le conduire</button>` : ''}${plus && !fiche(jour, plus).r ? `<button type="button" class="bt clair" data-classe="${plus}">Essayer l’énigme des ${plus}</button>` : ''}<button type="button" class="bt clair" data-a="carnet"><i>${I.carnet}</i>Mon carnet</button></div>`);
}
function perdu() { ouvrir(`<h2>Plus de départ</h2><p>Tes trois départs sont partis. Regarde un trajet juste et refais les calculs de chaque gare.</p><div class="rang"><button type="button" class="bt fort" data-a="solution">Voir le trajet</button></div>`); }
async function solution() { fermer(); const f = fiche(); f.vu = 1; garder(); C = [E.a]; sc.tracer(C); etat = 'roule'; maj(); for (let i = 2; i <= E.solution.length; i++) { C = E.solution.slice(0, i); sc.tracer(C); Son.jouer('pose', .5); await pause(.09); } maj(); const { fin } = await voyage(C); if (fin === 'stop') return; const p = document.createElement('p'); p.className = 'fin ok'; p.textContent = `${E.arrivee} voyageurs à l’arrivée.`; $('#journal').append(p); etat = 'trace'; maj(); dire(demain()); }
let moisVu = null;
function carnet(m) {
  const auj = aujourdhui(), a = m || jour.slice(0, 7); moisVu = a; const [y, k] = a.split('-').map(Number), n = new Date(y, k, 0).getDate(), d1 = (new Date(y, k - 1, 1).getDay() + 6) % 7, J = [], r = reussis();
  for (let i = 1; i <= n; i++) { const s = `${a}-${String(i).padStart(2, '0')}`, L = CLASSES.map(c => M.jours[s + c]).filter(Boolean), cl = L.some(x => x.r) ? 'ok' : L.some(x => x.vu) ? 'vu' : ''; J.push(`<button type="button" data-jour="${s}" class="${cl} ${s === jour ? 'ici' : ''}" ${s > auj || s < DEBUT ? 'disabled' : ''} aria-label="${enClair(s)}${cl === 'ok' ? ', réussi' : ''}">${i}</button>`); }
  ouvrir(`<h2>Carnet de voyage</h2><p>${r ? `${r} jour${r > 1 ? 's' : ''} de voyage.` : 'Chaque énigme réussie poinçonne un billet.'} Un jour manqué se rattrape quand tu veux.</p><div class="mois"><button type="button" data-mois="-1" aria-label="Mois précédent" ${a <= DEBUT.slice(0, 7) ? 'disabled' : ''}>${I.gauche}</button><span>${MOIS[k - 1]} ${y}</span><button type="button" data-mois="1" aria-label="Mois suivant" ${a >= auj.slice(0, 7) ? 'disabled' : ''}>${I.droite}</button></div><div class="jours">${['L', 'M', 'M', 'J', 'V', 'S', 'D'].map(x => `<small>${x}</small>`).join('')}${'<span></span>'.repeat(d1)}${J.join('')}</div><h3>Ton dépôt</h3><div class="depot">${TRAINS.map((t, i) => `<button type="button" data-train="${i}" class="${r >= t.a ? '' : 'non'}" ${r >= t.a ? '' : 'disabled'} aria-pressed="${(M.train || 0) === i}"><img src="images/train-${i}.webp" width="150" height="100" alt="">${r >= t.a ? t.nom : `${t.a} jour${t.a > 1 ? 's' : ''}`}</button>`).join('')}</div>`);
}
$('#panneau').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) { if (e.target.id === 'panneau') fermer(); return; } const d = b.dataset;
  if (d.a === 'ferme') { fermer(); if (!fiche().r && !fiche().vu && fiche().e >= DEPARTS) dire('Plus de départ pour aujourd’hui.'); } else if (d.a === 'carnet') carnet(); else if (d.a === 'solution') solution(); else if (d.classe) { fermer(); M.aChoisir = 0; charger(jour, d.classe); } else if (d.jour) { fermer(); charger(d.jour, M.classe); } else if (d.train) { M.train = +d.train; garder(); sc.atteler(M.train); fermer(); } else if (d.mois) { const [y, k] = moisVu.split('-').map(Number), x = new Date(y, k - 1 + +d.mois, 1); carnet(iso(x).slice(0, 7)); }
});

/* ── mise en place ── */
function place() { // la maquette se range entre la plaque et les boutons
  if (!sc) return; const H = innerHeight, p = $('#plaque').getBoundingClientRect(), b = $('#actions').getBoundingClientRect(), bas = H < 520 && innerWidth > 700, n = { h: bas ? 62 : p.bottom + 12, b: bas ? 8 : H - b.top + (innerWidth < 701 ? 84 : 58), d: bas ? 250 : innerWidth > 900 ? 290 : 0 }, k = JSON.stringify(n); if (k !== placee) { placee = k; sc.marge(n); }
}
let placee = '';
function placerEt() { if (!E) return; const d = sc.debout(); Object.keys(et).forEach(k => { const e = et[k], [x, y] = sc.ecran(+k, .42); e.style.transform = `translate(${Math.round(x)}px,${Math.round(y)}px) translate(-50%,-${d ? 62 : 72}%)`; }); if (compte) { const [x, y] = etat === 'roule' ? sc.tete(1.12) : sc.ecran(E.a, .62, -.75); compte.style.transform = `translate(${Math.round(x)}px,${Math.round(y)}px) translate(-50%,-100%)`; compte.style.zIndex = 2; } }
(async () => {
  $('#b-site').innerHTML = I.maison; $('#b-carnet').innerHTML = I.carnet; $('#b-efface i').innerHTML = I.efface; $('#b-indice i').innerHTML = I.indice; $('#b-partir i').innerHTML = I.lance; $('#classes').innerHTML = CLASSES.map(c => `<button type="button">${c}</button>`).join(''); Son.regler();
  try { sc = await creerScene(vue); } catch (e) { console.error(e); $('#charge').innerHTML = '<b>Le train du jour</b><p>La maquette ne peut pas s’afficher sur cet appareil.</p><p><a href="../index.html" style="color:inherit">Retour au site</a></p>'; return; }
  sc.chaque(placerEt); sc.atteler(Math.min(M.train || 0, TRAINS.length - 1)); await (document.fonts ? document.fonts.ready : 0); const q = new URLSearchParams(location.search), dj = q.get('jour'), cj = q.get('classe'); charger(/^\d{4}-\d\d-\d\d$/.test(dj || '') && dj <= aujourdhui() && dj >= DEBUT ? dj : aujourdhui(), CLASSES.includes(cj) ? cj : M.classe); place(); $('#charge').classList.add('fini'); setTimeout(() => $('#charge').remove(), 500);
  $('#classes').onclick = e => { const b = e.target.closest('button'); if (b && etat === 'trace') { M.aChoisir = 0; charger(jour, b.textContent); } }; $('#b-son').onclick = () => { Son.on = !Son.on; Son.regler(); }; $('#b-carnet').onclick = () => { if (etat === 'trace') carnet(); }; $('#b-efface').onclick = () => { change([E.a]); if (!fiche().r && !fiche().vu) accueil(); }; $('#b-partir').onclick = partir; $('#b-indice').onclick = indice; addEventListener('resize', () => { placee = ''; place(); });
  if (M.aChoisir && !cj) ouvrir(`<h2>En quelle classe es-tu ?</h2><p>Une nouvelle énigme de calcul chaque jour, la même pour toute ta classe.</p><div class="rang">${CLASSES.map(c => `<button type="button" class="bt fort" data-classe="${c}">${c}</button>`).join('')}</div>`);
  window.__train = { sc, E: () => E, C: () => C, etat: () => etat, change, M };
})();
