/* jeu.js — Le train du jour : le déroulement. Un voyage par jour et par classe, trois départs.
   Ce que l'on fait dans chaque voyage est dans modes.js. */
import { creerScene, TRAINS } from './scene.js';
import { CLASSES } from './moteur.js';
import { voyage, typeDuJour, NOMS, NOTIONS, SEMAINE_TYPES } from './voyages.js';
import { MODES } from './modes.js';
import { ICONES as I } from './icones.js';

const $ = s => document.querySelector(s), CLE = 'mel-train', DEPARTS = 3;
const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'], SEM = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`, le = s => new Date(s + 'T12:00:00');
const aujourdhui = () => iso(new Date()), DEBUT = '2027-01-01';
const enClair = s => { const d = le(s); return `${SEM[d.getDay()]} ${d.getDate() === 1 ? '1er' : d.getDate()} ${MOIS[d.getMonth()]}`; };

/* ── mémoire ── */
let M = {}; try { M = JSON.parse(localStorage.getItem(CLE)) || {}; } catch (e) {} M.jours = M.jours || {}; M.connus = M.connus || {};
const garder = () => { try { localStorage.setItem(CLE, JSON.stringify(M)); } catch (e) {} };
if (!CLASSES.includes(M.classe)) { let c = ''; try { c = sessionStorage.getItem('mathenlarge_classe') || ''; } catch (e) {} M.classe = { '6eme': '6e', '5eme': '5e', '4eme': '4e', '3eme': '3e' }[c] || '6e'; M.aChoisir = !c; }
let sc, E, G, jour = aujourdhui(), type = '', etat = 'trace', nIndice = 0;
const libreChoix = d => typeDuJour(d) === 'choix', cleDe = (c = M.classe) => jour + c + (libreChoix(jour) ? type : ''); // le dimanche, chaque voyage a sa case
const fiche = c => M.jours[cleDe(c)] || { e: 0 }, noter = f => { M.jours[cleDe()] = f; garder(); };
const reussis = () => new Set(Object.keys(M.jours).filter(k => M.jours[k].r).map(k => k.slice(0, 10))).size;
const libre = () => { const f = fiche(); return !!(f.r || f.vu); };

/* ── son ── */
const Son = { b: {}, on: M.son !== 0,
  demarrer() { if (!Son.c) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; const c = Son.c = new A(); Son.g = c.createGain(); Son.g.connect(c.destination); Son.g.gain.value = Son.on ? 1 : 0; ['musique', 'pose', 'prend', 'faux', 'juste', 'gagne', 'perdu', 'sifflet', 'vapeur'].forEach(n => fetch(`sons/${n}.mp3`).then(r => r.arrayBuffer()).then(b => c.decodeAudioData(b)).then(b => { Son.b[n] = b; if (n === 'musique') Son.jouer(n, .32, true); }).catch(() => {})); document.addEventListener('visibilitychange', () => document.hidden ? c.suspend() : c.resume()); } if (Son.c.state === 'suspended' && !document.hidden) Son.c.resume().catch(() => {}); },
  jouer(n, v = 1, boucle) { if (!Son.c || !Son.b[n]) return null; const s = Son.c.createBufferSource(), g = Son.c.createGain(); s.buffer = Son.b[n]; s.loop = !!boucle; g.gain.value = v; s.connect(g).connect(Son.g); s.start(); return { stop: () => { g.gain.setTargetAtTime(0, Son.c.currentTime, .08); s.stop(Son.c.currentTime + .5); } }; },
  regler() { M.son = Son.on ? 1 : 0; garder(); if (Son.g) Son.g.gain.setTargetAtTime(Son.on ? 1 : 0, Son.c.currentTime, .05); $('#b-son').innerHTML = Son.on ? I.son : I.muet; $('#b-son').setAttribute('aria-label', Son.on ? 'Couper le son' : 'Remettre le son'); } };
window.mlSonAuLancement && window.mlSonAuLancement(() => Son.demarrer()); ['pointerdown', 'keydown'].forEach(t => addEventListener(t, () => Son.demarrer()));

/* ── ce que le jeu met à disposition de chaque voyage ── */
const calque = $('#calque'), outils = $('#outils'), et = {}, ou = {}; let compte;
const dire = t => { $('#aide').innerHTML = t; };
function jeuPour() {
  return { E, sc, Son, et, outils, dire, libre, placer: placerEt, get connu() { return !!M.connus[type]; },
    poserEt(k, h, cl, f) { const e = document.createElement('div'); e.className = 'et ' + cl; e.innerHTML = h; calque.append(e); et[k] = e; ou[k] = f; },
    compte(t, calme) { compte.textContent = t; compte.hidden = t === ''; if (!calme) { compte.classList.remove('bouge'); void compte.offsetWidth; compte.classList.add('bouge'); } },
    ligne(h) { const li = document.createElement('li'); li.innerHTML = h; $('#journal ol').append(li); li.scrollIntoView({ block: 'nearest' }); }, journal() { $('#journal').hidden = false; },
    ici(c, oui) { et[c] && et[c].classList.toggle('ici', oui); }, cacherEt(oui) { calque.classList.toggle('sans', oui); },
    montrer(k) { const e = et[k]; if (!e) return; e.classList.remove('aide'); void e.offsetWidth; e.classList.add('aide'); },
    bouge() { if (etat === 'trace') $('#journal').hidden = true; maj(); } };
}

/* ── partie ── */
function charger(d, c, t) {
  jour = d; M.classe = c; garder(); type = typeDuJour(d); const choix = type === 'choix'; if (choix) type = t || (M.dimanche && MODES[M.dimanche] ? M.dimanche : 'voie');
  E = voyage(d, c, type); etat = 'trace'; nIndice = 0; calque.innerHTML = ''; calque.classList.remove('sans'); [et, ou].forEach(o => Object.keys(o).forEach(k => delete o[k])); compte = document.createElement('div'); compte.className = 'compte'; calque.append(compte);
  sc.monter(E); sc.remettre(); G = MODES[type](jeuPour()); outils.innerHTML = G.outils || ''; outils.hidden = !G.outils; document.body.dataset.voyage = type;
  $('#nom').textContent = NOMS[type]; $('#jour').innerHTML = d === aujourdhui() ? `Aujourd’hui<span>, ${enClair(d)}</span>` : enClair(d); $('#journal').hidden = true; $('#journal').innerHTML = '<h2>Le voyage</h2><ol></ol>';
  $('#plaque').innerHTML = G.plaque; $('#plaque').className = G.classePlaque || ''; $('#plaque').setAttribute('aria-label', G.dit); $('#b-efface span').textContent = G.nomEffacer || 'Effacer';
  $('#regle').innerHTML = `<h2>${NOMS[type]}</h2><ol>${G.regle.map(r => `<li>${r}</li>`).join('')}</ol><p>Au programme de ${c} : ${NOTIONS[type][c]}.</p>${choix ? '<button type="button" class="bt clair" data-a="choisir">Changer de voyage</button>' : ''}`;
  document.querySelectorAll('#classes button').forEach(b => b.setAttribute('aria-pressed', b.textContent === c)); G.poser(); placerEt(); maj(); placee = ''; place();
  const f = fiche(); if (f.r) dire(`Réussi ${rangDep(f.r)}. ${G.encore}`); else if (f.vu) dire('Tu as vu la solution. Le prochain voyage arrive demain.'); else if (f.e >= DEPARTS) perdu(); else dire(G.accueil());
}
const rangDep = n => n === 1 ? 'dès le 1er départ' : `au ${n}e départ`, petit = () => getComputedStyle($('#regle')).display === 'none';
function maj() {
  const f = fiche(), reste = DEPARTS - f.e, l = libre(), sur = G.sur && G.sur();
  if (sur) Object.keys(et).forEach(k => et[k].classList.toggle('sur', sur.has(+k) && !et[k].classList.contains('bout')));
  $('#b-partir').disabled = etat !== 'trace' || !G.pret() || (!l && reste <= 0); $('#b-efface').disabled = etat !== 'trace' || !G.peutEffacer(); $('#b-indice').disabled = etat !== 'trace' || l || nIndice < 0; outils.querySelectorAll('button,input').forEach(b => { b.disabled = etat !== 'trace'; });
  $('#billets').innerHTML = l ? '' : Array.from({ length: DEPARTS }, (_, i) => `<u class="${i < reste ? '' : 'non'}"></u>`).join(''); $('#b-partir').setAttribute('aria-label', l ? 'Partir' : `Partir. Il reste ${reste} départ${reste > 1 ? 's' : ''}.`);
}
const vue = $('#vue');
vue.addEventListener('pointerdown', e => { if (etat !== 'trace' || !G || !G.bas || e.target.closest('button')) return; if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); vue.setPointerCapture(e.pointerId); G.bas(e); });
vue.addEventListener('pointermove', e => { if (etat === 'trace' && G && G.glisse) G.glisse(e); });
['pointerup', 'pointercancel'].forEach(t => vue.addEventListener(t, e => { if (G && G.leve) G.leve(e); }));
outils.addEventListener('click', e => { const b = e.target.closest('button'); if (b && etat === 'trace' && G.clicOutil) G.clicOutil(b); });
addEventListener('keydown', e => {
  if (!$('#panneau').hidden) { if (e.key === 'Escape') fermer(); return; } if (etat !== 'trace' || !G || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === 'Enter' && (e.target === document.body || e.target.tagName === 'INPUT')) { if (!$('#b-partir').disabled) partir(); return; } if (e.target.tagName === 'INPUT') return; if (G.touche && G.touche(e.key)) e.preventDefault();
});

/* ── le voyage ── */
const fin = (t, ok) => { const p = document.createElement('p'); p.className = 'fin' + (ok ? ' ok' : ''); p.innerHTML = t; $('#journal').hidden = false; $('#journal').append(p); p.scrollIntoView({ block: 'nearest' }); };
const neuf = () => { $('#journal').innerHTML = '<h2>Le voyage</h2><ol></ol>'; $('#journal').hidden = true; dire(''); };
async function partir() {
  const f = { ...fiche() }, l = libre(), moi = G; etat = 'roule'; M.connus[type] = 1; if (!l) f.e++; noter(f); maj(); neuf(); const R = await G.partir(); if (!R || moi !== G) return;
  fin(R.texte, R.ok); const nouveau = R.ok && !l;
  if (R.ok) { sc.feter(); Son.jouer('gagne', .9); const avant = reussis(); let xp = 0; if (nouveau) { f.r = f.e; noter(f); if (window.mlXpAteliers) xp = window.mlXpAteliers.crediter('train-du-jour', { [jour]: 5 }); } await sc.attendre(1.5); if (moi !== G) return; G.ranger(); etat = 'trace'; maj(); if (nouveau) gagne(avant, xp); else dire(R.dire); return; }
  const reste = DEPARTS - f.e; Son.jouer(reste || l ? 'faux' : 'perdu', .8); await sc.attendre(.9); if (moi !== G) return; G.ranger(); etat = 'trace'; maj();
  if (l) dire(R.dire); else if (reste) dire(`${R.dire} Il te reste <b>${reste} départ${reste > 1 ? 's' : ''}</b>.`); else { dire(''); perdu(); }
}
function indice() { const [t, dernier] = G.indice(++nIndice); dire(t); if (dernier) { nIndice = -1; maj(); } }

/* ── panneaux ── */
function ouvrir(h) { const p = $('#panneau'); p.innerHTML = `<div class="carte" role="dialog" aria-modal="true">${h}<button type="button" class="ferme" data-a="ferme" aria-label="Fermer">${I.x}</button></div>`; p.hidden = false; const b = p.querySelector('.fort') || p.querySelector('.ferme'); b.focus({ preventScroll: true }); p.scrollTop = 0; }
function fermer() { $('#panneau').hidden = true; }
const demain = () => { if (jour !== aujourdhui()) return 'Choisis un autre jour dans ton carnet.'; const d = le(jour); d.setDate(d.getDate() + 1); const t = typeDuJour(iso(d)); return t === 'choix' ? 'Demain, c’est toi qui choisis le voyage.' : `Demain : <b>${NOMS[t].toLowerCase()}</b>.`; };
function gagne(avant, xp) {
  const n = reussis(), T = TRAINS.find(t => t.a === n && n > avant), prochain = TRAINS.find(t => t.a > n), plus = CLASSES[CLASSES.indexOf(M.classe) + 1];
  ouvrir(`<h2>Bon voyage !</h2><p>Réussi ${rangDep(fiche().r)}.</p>${G.bilan()}${T ? `<h3>Nouveau train : ${T.nom}</h3><p><img src="images/train-${TRAINS.indexOf(T)}.webp" width="240" height="160" alt=""></p>` : `<p>${n} jour${n > 1 ? 's' : ''} de voyage dans ton carnet.${prochain ? ` ${prochain.nom} t’attend à ${prochain.a} jours.` : ''}</p>`}<p>${demain()}${xp ? ` Tu gagnes ${xp} XP.` : ''}</p><div class="rang">${T ? `<button type="button" class="bt fort" data-train="${TRAINS.indexOf(T)}">Le conduire</button>` : ''}${plus && !fiche(plus).r ? `<button type="button" class="bt clair" data-classe="${plus}">Essayer celui des ${plus}</button>` : ''}<button type="button" class="bt clair" data-a="carnet"><i>${I.carnet}</i>Mon carnet</button></div>`);
}
function perdu() { ouvrir('<h2>Plus de départ</h2><p>Tes trois trains sont partis. Regarde la solution, puis refais les calculs.</p><div class="rang"><button type="button" class="bt fort" data-a="solution">Voir la solution</button></div>'); }
async function solution() { fermer(); const moi = G; noter({ ...fiche(), vu: 1 }); etat = 'roule'; maj(); neuf(); const t = await G.solution(); if (!t || moi !== G) return; fin(t, true); etat = 'trace'; maj(); dire(demain()); }
function choisir() { ouvrir(`<h2>À toi de choisir</h2><p>Le dimanche, prends le voyage que tu veux.</p><div class="choix">${Object.keys(MODES).map(t => `<button type="button" data-voyage="${t}" aria-pressed="${t === type}"><img src="images/voyage-${t}.webp" width="240" height="160" alt="">${NOMS[t]}</button>`).join('')}</div>`); }
function regle() { ouvrir($('#regle').innerHTML + '<div class="rang"><button type="button" class="bt fort" data-a="ferme">C’est parti</button></div>'); }
let moisVu = null;
function carnet(m) {
  const auj = aujourdhui(), a = m || jour.slice(0, 7); moisVu = a; const [y, k] = a.split('-').map(Number), n = new Date(y, k, 0).getDate(), d1 = (new Date(y, k - 1, 1).getDay() + 6) % 7, J = [], r = reussis(), cles = Object.keys(M.jours);
  for (let i = 1; i <= n; i++) { const s = `${a}-${String(i).padStart(2, '0')}`, L = cles.filter(q => q.startsWith(s)).map(q => M.jours[q]), cl = L.some(x => x.r) ? 'ok' : L.some(x => x.vu) ? 'vu' : ''; J.push(`<button type="button" data-jour="${s}" class="${cl} ${s === jour ? 'ici' : ''}" ${s > auj || s < DEBUT ? 'disabled' : ''} aria-label="${enClair(s)}, ${NOMS[typeDuJour(s)]}${cl === 'ok' ? ', réussi' : ''}">${i}</button>`); }
  ouvrir(`<h2>Carnet de voyage</h2><p>${r ? `${r} jour${r > 1 ? 's' : ''} de voyage.` : 'Chaque voyage réussi poinçonne un billet.'} Un jour manqué se rattrape quand tu veux.</p><div class="mois"><button type="button" data-mois="-1" aria-label="Mois précédent" ${a <= DEBUT.slice(0, 7) ? 'disabled' : ''}>${I.gauche}</button><span>${MOIS[k - 1]} ${y}</span><button type="button" data-mois="1" aria-label="Mois suivant" ${a >= auj.slice(0, 7) ? 'disabled' : ''}>${I.droite}</button></div><div class="jours">${['L', 'M', 'M', 'J', 'V', 'S', 'D'].map(x => `<small>${x}</small>`).join('')}${'<span></span>'.repeat(d1)}${J.join('')}</div><h3>La semaine</h3><ul class="semaine">${[1, 2, 3, 4, 5, 6, 0].map(i => `<li class="${i === le(auj).getDay() ? 'auj' : ''}"><small>${SEM[i]}</small>${NOMS[SEMAINE_TYPES[i]]}</li>`).join('')}</ul><h3>Ton dépôt</h3><div class="depot">${TRAINS.map((t, i) => `<button type="button" data-train="${i}" class="${r >= t.a ? '' : 'non'}" ${r >= t.a ? '' : 'disabled'} aria-pressed="${(M.train || 0) === i}"><img src="images/train-${i}.webp" width="150" height="100" alt="">${r >= t.a ? t.nom : `${t.a} jour${t.a > 1 ? 's' : ''}`}</button>`).join('')}</div>`);
}
function premiere() { if (libreChoix(jour) && !M.dimanche) choisir(); else if (petit() && !M.connus[type] && !libre() && $('#panneau').hidden) regle(); }
function agir(e) {
  const b = e.target.closest('button'); if (!b) { if (e.target.id === 'panneau') fermer(); return; } const d = b.dataset;
  if (d.a === 'ferme') { fermer(); if (!libre() && fiche().e >= DEPARTS) dire('Plus de départ pour ce voyage.'); } else if (d.a === 'carnet') carnet(); else if (d.a === 'solution') solution(); else if (d.a === 'choisir') { if (etat === 'trace') choisir(); }
  else if (d.voyage) { fermer(); M.dimanche = d.voyage; charger(jour, M.classe, d.voyage); premiere(); } else if (d.classe) { fermer(); M.aChoisir = 0; charger(jour, d.classe, type); premiere(); } else if (d.jour) { fermer(); charger(d.jour, M.classe); premiere(); }
  else if (d.train) { M.train = +d.train; garder(); sc.atteler(M.train); fermer(); if (type === 'triage' || type === 'croisement') charger(jour, M.classe, type); } else if (d.mois) { const [y, k] = moisVu.split('-').map(Number), x = new Date(y, k - 1 + +d.mois, 1); carnet(iso(x).slice(0, 7)); }
}
$('#panneau').addEventListener('click', agir); $('#regle').addEventListener('click', agir);

/* ── mise en place ── */
function place() { // la maquette se range entre la plaque et les commandes
  if (!sc) return; const H = innerHeight, p = $('#plaque').getBoundingClientRect(), b = (outils.hidden ? $('#actions') : outils).getBoundingClientRect(), bas = H < 520 && innerWidth > 700, n = { h: bas ? 62 : p.bottom + 12, b: bas ? 8 : H - b.top + (innerWidth < 701 ? 84 : 58), d: bas ? 250 : innerWidth > 900 ? 290 : 0 }, k = JSON.stringify(n); if (k !== placee) { placee = k; sc.marge(n); }
}
let placee = '';
function placerEt() {
  if (!E || !compte) return; const d = sc.debout(); Object.keys(et).forEach(k => { const e = et[k], [x, y] = ou[k](); e.style.transform = `translate(${Math.round(x)}px,${Math.round(y)}px) translate(-50%,${e.classList.contains('wagon') ? 45 : d ? -62 : -72}%)`; });
  const fixe = G && G.compteA; if (fixe && !G.compteA()) { compte.hidden = true; return; } const [x, y] = fixe ? G.compteA() : etat === 'roule' ? sc.tete(1.12) : sc.ecran(E.a, .62, -.75); compte.style.transform = `translate(${Math.round(x)}px,${Math.round(y)}px) translate(-50%,-100%)`; compte.style.zIndex = 2;
}
(async () => {
  $('#b-site').innerHTML = I.maison; $('#b-carnet').innerHTML = I.carnet; $('#b-regle').innerHTML = I.aide; $('#b-efface i').innerHTML = I.efface; $('#b-indice i').innerHTML = I.indice; $('#b-partir i').innerHTML = I.lance; $('#classes').innerHTML = CLASSES.map(c => `<button type="button">${c}</button>`).join(''); Son.regler();
  try { sc = await creerScene(vue); } catch (e) { console.error(e); $('#charge').innerHTML = '<b>Le train du jour</b><p>La maquette ne peut pas s’afficher sur cet appareil.</p><p><a href="../index.html" style="color:inherit">Retour au site</a></p>'; return; }
  sc.chaque(placerEt); sc.atteler(Math.min(M.train || 0, TRAINS.length - 1)); await (document.fonts ? document.fonts.ready : 0); const q = new URLSearchParams(location.search), dj = q.get('jour'), cj = q.get('classe'); if (CLASSES.includes(cj)) M.aChoisir = 0; charger(/^\d{4}-\d\d-\d\d$/.test(dj || '') && dj <= aujourdhui() && dj >= DEBUT ? dj : aujourdhui(), CLASSES.includes(cj) ? cj : M.classe); $('#charge').classList.add('fini'); setTimeout(() => $('#charge').remove(), 500);
  $('#classes').onclick = e => { const b = e.target.closest('button'); if (b && etat === 'trace') { M.aChoisir = 0; charger(jour, b.textContent, type); premiere(); } }; $('#b-son').onclick = () => { Son.on = !Son.on; Son.regler(); }; $('#b-carnet').onclick = () => { if (etat === 'trace') carnet(); }; $('#b-regle').onclick = () => { if (etat === 'trace') regle(); }; $('#b-efface').onclick = () => { G.effacer(); }; $('#b-partir').onclick = partir; $('#b-indice').onclick = indice; addEventListener('resize', () => { placee = ''; place(); });
  if (M.aChoisir && !cj) ouvrir(`<h2>En quelle classe <span style="white-space:nowrap">es-tu ?</span></h2><p>Un nouveau voyage chaque jour, le même pour toute ta classe.</p><div class="rang">${CLASSES.map(c => `<button type="button" class="bt fort" data-classe="${c}">${c}</button>`).join('')}</div>`); else premiere();
  window.__train = { sc, E: () => E, G: () => G, etat: () => etat, charger, M, maj };
})();
