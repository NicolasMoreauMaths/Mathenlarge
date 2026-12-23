/* Premier salaire — moteur commun : état, sauvegarde, cagnotte, glisser-déposer, curseurs.
   Tout reste dans le navigateur de l'élève (localStorage), rien n'est envoyé. */
'use strict';
/* « Objectif passeport » réutilise ce moteur : REGLAGES donne sa sauvegarde, ses personnages et ses images. */
const REGL = window.REGLAGES || {}, CLE = REGL.cle || 'mathenlarge_premier_salaire', IMG = 'premier-salaire/images/';
const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
const img = (n, alt = '') => `<img src="${(REGL.images || []).includes(n) ? REGL.dossier : IMG}${n}.webp" alt="${alt}" draggable="false">`;
const nb = n => (Math.round(n * 100) / 100).toLocaleString('fr-FR').replace(/[\u202f\u00a0 ]/g, '\u00a0').replace('-', '−');
const eur = n => nb(n) + '\u00a0€';
const melange = t => { t = t.slice(); for (let i = t.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [t[i], t[j]] = [t[j], t[i]]; } return t; };
const calme = () => matchMedia('(prefers-reduced-motion:reduce)').matches || document.documentElement.hasAttribute('data-cf-calme');
const dire = t => { const a = $('#annonce'); a.textContent = ''; setTimeout(() => a.textContent = t.replace(/<[^>]+>/g, ' '), 50); };

/* ── Les trois personnages : salaires de début de carrière, arrondis ── */
const HEROS = REGL.heros || {
  awa:  { nom: 'Awa',  metier: 'électricienne', brut: 2000, img: 'worker',   loyer: 500, courses: 280, assur: 25 },
  malo: { nom: 'Malo', metier: 'infirmier',     brut: 2500, img: 'male-e',   loyer: 620, courses: 320, assur: 25 },
  lou:  { nom: 'Lou',  metier: 'développeuse',  brut: 3000, img: 'female-f', loyer: 750, courses: 360, assur: 25 }
};
/* Barème 2026 arrondi à la centaine (vrais seuils : 11 600, 29 579, 84 577 €) */
const TRANCHES = [{ de: 0, a: 11600, t: 0 }, { de: 11600, a: 29600, t: 11 }, { de: 29600, a: 84600, t: 30 }];
function impotBrut(rev) { return TRANCHES.reduce((s, k) => s + Math.max(0, Math.min(rev, k.a) - k.de) * k.t / 100, 0); }
function fiche(h) {
  const net = h.brut * 78 / 100, imposable = Math.round(net * 12 * 0.9), brut = Math.round(impotBrut(imposable));
  const decote = Math.min(brut, Math.max(0, Math.round(897 - 0.4525 * brut))), impot = brut - decote;
  return { net, imposable, impotBrut: brut, decote, impot, mois: Math.round(impot / 12), verse: net - Math.round(impot / 12) };
}

/* ── État ── */
const vierge = () => ({ v: 1, heros: null, ep: {}, cagnotte: 0, paris: {}, cours: {}, mots: [], neufs: [], vus: [] });
/* Un état relu (navigateur, ou code de l'élève) : complété, et remis à zéro s'il est illisible */
function etatPropre(o) {
  let s = Object.assign(vierge(), o || {}); if (!HEROS[s.heros]) s = vierge();
  delete s.libre; /* ancien réglage « tout ouvrir », retiré */
  /* Une partie en cours par activité : en commencer une autre n'efface pas la première */
  if (!s.cours || typeof s.cours !== 'object') s.cours = {}; else if (s.cours.id) s.cours = { [s.cours.id]: s.cours };
  return s;
}
const surPlace = () => { try { return JSON.parse(localStorage.getItem(CLE) || 'null'); } catch (e) { return null; } };
let S = etatPropre(REGL.lire && REGL.lire() || surPlace());
const enCours = ep => { const c = S.cours[ep.id]; return c && c.n > 0 && c.n <= ep.etapes.length ? c : null; };
/* REGL.sauver : la partie est rangée sous le code de l'élève (compte-eleve.js), pas dans ce navigateur */
const sauver = () => { if (REGL.sauver && REGL.sauver()) return; try { localStorage.setItem(CLE, JSON.stringify(S)); } catch (e) {} };
const moi = () => HEROS[S.heros];
const PERMIS = 1500;

/* ── Sons (coupés au départ) ── */
let audio = null, son = false;
function bip(...notes) {
  if (!son) return;
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    notes.forEach((f, i) => { const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + i * .09; o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(.13, t); g.gain.exponentialRampToValueAtTime(.001, t + .22); o.connect(g).connect(audio.destination); o.start(t); o.stop(t + .24); });
  } catch (e) {}
}
$('#b-son').onclick = e => { son = !son; e.currentTarget.textContent = son ? '🔊' : '🔈'; e.currentTarget.setAttribute('aria-pressed', son); e.currentTarget.setAttribute('aria-label', son ? 'Couper les sons' : 'Activer les sons'); bip(660, 880); };

/* ── Cagnotte ── */
function majCagnotte() { $('#cagnotte').hidden = !S.heros; $('#cagnotte').style.display = S.heros ? '' : 'none'; $('#cag-n').textContent = eur(S.cagnotte); }
/* Score de l'épisode en cours : la cagnotte n'est créditée qu'une fois par épisode (rejouer peut l'améliorer, jamais la doubler). */
let score = null;
function gagner(points, max, el) {
  bien();
  score.pts += points; score.max += max;
  const e = S.ep[score.id] = S.ep[score.id] || {}; e.prime = Math.max(e.prime || 0, score.pts);
  if (points > 0) { bip(880, 1175); volePieces(el, Math.min(5, Math.ceil(points / 10))); }
  const cible = Object.values(S.ep).reduce((t, x) => t + (x.prime || 0), 0), monte = cible > S.cagnotte; S.cagnotte = cible; sauver();
  if (monte) setTimeout(() => { majCagnotte(); const c = $('#cagnotte'); c.classList.remove('saute'); void c.offsetWidth; c.classList.add('saute'); }, calme() ? 0 : 650);
}
function volePieces(el, n) {
  if (calme() || !el || !el.getBoundingClientRect) return;
  const a = el.getBoundingClientRect(), b = $('#cagnotte').getBoundingClientRect();
  for (let i = 0; i < n; i++) {
    const p = document.createElement('img'); p.src = IMG + 'objet-piece.webp'; p.alt = ''; p.className = 'piece-vole';
    p.style.left = a.left + a.width / 2 - 17 + (i - n / 2) * 22 + 'px'; p.style.top = a.top + Math.min(a.height / 2, 200) + 'px';
    document.body.append(p);
    setTimeout(() => { p.style.transform = `translate(${b.left - parseFloat(p.style.left)}px,${b.top - parseFloat(p.style.top)}px) scale(.7)`; p.style.opacity = '.2'; }, 30 + i * 70);
    setTimeout(() => p.remove(), 900 + i * 70);
  }
}
/* Barème d'une réponse : 1er essai, 2e essai, ensuite */
const prime = (essais, max = 40) => essais <= 0 ? max : essais === 1 ? max / 2 : max / 4;

/* ── Frein aux réponses au hasard (seulement si REGLAGES.frein) : deux erreurs de suite, et les réponses se bloquent le temps de relire l'indice ── */
let serie = 0;
const bien = () => { serie = 0; };
function faute(z, vite) {
  if (!REGL.frein || (++serie < 2 && !vite)) return; serie = 1; /* tant qu'il n'y a pas de bonne réponse, chaque nouvelle erreur redonne une pause */
  const r = $('.retour', z), bloc = z.closest('.carte') || z, LIBRE = '.retour,.pause,.pastilles,.libre', ACTIF = 'button:not(:disabled):not(.ecoute),input:not(:disabled),[data-cible]:not(:disabled)', gele = [], avant = document.activeElement; if (!r) return;
  const bloque = e => [...e.children].forEach(x => { if (x.matches(LIBRE) || /^(H2|H3|P)$/.test(x.tagName)) return; if (x.querySelector(LIBRE)) return bloque(x); if (!x.matches(ACTIF) && !x.querySelector(ACTIF)) return; /* rien à toucher ici : une correction, par exemple, reste bien lisible */ x.inert = true; x.classList.add('gele'); gele.push(x); });
  let n = REGL.frein; const p = document.createElement('div'); p.className = 'pause'; p.innerHTML = `<b>⏸️ Petite pause</b><span>Relis l’indice, puis réfléchis. Tu pourras répondre dans <span class="nb"><strong>${n}</strong> s</span>.</span><i style="animation-duration:${n}s"></i>`;
  $$('.pause', bloc).forEach(x => x.remove()); r.after(p); bloque(bloc); setTimeout(() => dire(`Petite pause de ${n} secondes. Relis l’indice, puis réfléchis.`), 1200);
  const b = p.getBoundingClientRect(); if (b.bottom > innerHeight) p.scrollIntoView({ block: 'end', behavior: calme() ? 'auto' : 'smooth' });
  const t = setInterval(() => {
    if (!p.isConnected) return clearInterval(t); if (--n > 0) return void ($('strong', p).textContent = n);
    clearInterval(t); p.remove(); gele.forEach(x => { x.inert = false; x.classList.remove('gele'); }); if (document.activeElement === document.body && avant && avant.isConnected && !avant.disabled) avant.focus({ preventScroll: true });
  }, 1000);
}

/* ── Retour (juste / à revoir) et suite ── */
function retour(z, type, titre, texte) {
  let r = $('.retour', z); if (!r) { r = document.createElement('div'); r.className = 'retour'; z.append(r); }
  r.className = 'retour vu ' + type; r.innerHTML = `<b class="t">${titre}</b><div>${texte || ''}</div>`;
  dire(titre + '. ' + (texte || '')); if (type === 'ko') bip(220, 175);
  return r;
}
function boutonSuite(z, suite, txt = 'Continuer') {
  $$('.pied', z).forEach(p => p.remove());
  const p = document.createElement('div'); p.className = 'pied'; p.innerHTML = `<button class="btn" type="button">${txt} →</button>`;
  z.append(p); const b = $('button', p); b.onclick = suite; b.focus({ preventScroll: true });
  const r = p.getBoundingClientRect(); if (r.bottom > innerHeight) p.scrollIntoView({ block: 'end', behavior: calme() ? 'auto' : 'smooth' });
}

/* ── Glisser-déposer : souris, doigt, ou choisir puis toucher la case ; au clavier avec Entrée ── */
function glissable(carte, racine, depot) {
  carte.classList.add('carte-gl'); let x0, y0, f = null, dx, dy, bouge = false, vu = null;
  const relache = () => { $$('.choisie', racine).forEach(c => c.classList.remove('choisie')); racine.classList.remove('pret'); racine._choix = null; };
  const sous = (x, y) => { const e = document.elementFromPoint(x, y); const c = e && e.closest('[data-cible]'); return c && racine.contains(c) ? c : null; };
  carte.addEventListener('pointerdown', e => {
    if (e.button || carte.disabled) return; x0 = e.clientX; y0 = e.clientY; bouge = false; const b = carte.getBoundingClientRect(); dx = x0 - b.left; dy = y0 - b.top;
    try { carte.setPointerCapture(e.pointerId); } catch (_) {}
    const mv = v => {
      if (!bouge && Math.hypot(v.clientX - x0, v.clientY - y0) < 7) return;
      if (!bouge) { bouge = true; relache(); f = carte.cloneNode(true); f.classList.add('fantome'); f.removeAttribute('id'); f.style.width = b.width + 'px'; document.body.append(f); carte.classList.add('source'); racine.classList.add('pret'); }
      f.style.left = v.clientX - dx + 'px'; f.style.top = v.clientY - dy + 'px';
      const c = sous(v.clientX, v.clientY); if (c !== vu) { vu && vu.classList.remove('survol'); c && c.classList.add('survol'); vu = c; }
      if (v.clientY > innerHeight - 60) scrollBy(0, 12); else if (v.clientY < 90) scrollBy(0, -12);
    };
    const fin = v => {
      carte.removeEventListener('pointermove', mv); carte.removeEventListener('pointerup', fin); carte.removeEventListener('pointercancel', fin);
      vu && vu.classList.remove('survol'); vu = null; if (!bouge) return;
      f.remove(); carte.classList.remove('source'); racine.classList.remove('pret'); carte._glisse = Date.now();
      const c = v.type === 'pointerup' && sous(v.clientX, v.clientY); if (c) depot(c, carte);
    };
    carte.addEventListener('pointermove', mv); carte.addEventListener('pointerup', fin); carte.addEventListener('pointercancel', fin);
  });
  carte.addEventListener('click', () => {
    if (Date.now() - (carte._glisse || 0) < 120) return; const deja = carte.classList.contains('choisie'); relache();
    if (!deja) { carte.classList.add('choisie'); racine.classList.add('pret'); racine._choix = { carte, depot }; dire('Carte choisie. Choisis maintenant la case.'); }
  });
  if (!racine._ecoute) {
    racine._ecoute = true;
    racine.addEventListener('click', e => { const c = e.target.closest('[data-cible]'); if (c && racine._choix) { const k = racine._choix; relache(); k.depot(c, k.carte); } });
    racine.addEventListener('keydown', e => { const c = e.target.closest('[data-cible]'); if (c && racine._choix && (e.key === 'Enter' || e.key === ' ') && c.tagName !== 'BUTTON') { e.preventDefault(); const k = racine._choix; relache(); k.depot(c, k.carte); } });
  }
}
const secoue = e => { e.classList.remove('secoue'); void e.offsetWidth; e.classList.add('secoue'); };

/* ── Étiquettes à placer dans des cases. trous : {id: {rep, aide}} ; les cases sont les [data-cible] déjà dans z ── */
function etiquettes(z, { trous, cartes, max = 40, fini }) {
  const main = document.createElement('div'); main.className = 'main'; z.append(main); let err = 0, reste = Object.keys(trous).length;
  $$('.trou', z).forEach(t => { t.tabIndex = 0; t.setAttribute('role', 'button'); t.setAttribute('aria-label', 'Case à remplir'); });
  melange(cartes).forEach(c => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'carte-g'; b.textContent = c; b.dataset.v = c; main.append(b);
    glissable(b, z, (cible, carte) => {
      const t = trous[cible.dataset.cible]; if (!t || cible.classList.contains('plein')) return;
      if (carte.dataset.v === t.rep) {
        cible.classList.add('plein'); cible.textContent = t.rep; cible.setAttribute('aria-label', t.rep); carte.remove(); reste--; bien(); bip(660);
        const r = $('.retour', z); r && r.classList.remove('vu');
        if (!reste) { main.remove(); gagner(prime(err, max), max, cible); fini(err); }
      } else { err++; secoue(cible); retour(z, 'ko', 'Pas ici', typeof t.aide === 'function' ? t.aide(carte.dataset.v) : t.aide); faute(z); }
    });
  });
}

/* ── Tri dans des bacs. items : {html, bac, ok, ko, mini} ── */
function tri(z, { bacs, items, un, max = 10, fini, suivant = 'Courrier suivant', dernier = 'La pile est vide' }) {
  const zone = document.createElement('div'); zone.className = un ? 'courrier' : 'produits';
  const pile = document.createElement('div'); pile.className = un ? 'pile' : 'main'; const B = document.createElement('div'); B.className = 'bacs';
  B.innerHTML = bacs.map((b, i) => `<button type="button" class="bac" data-cible="${i}"><span class="ti">${b.t}</span><small>${b.s || ''}</small><div class="dedans"></div></button>`).join('');
  if (REGL.frein) items = [...items]; /* une carte ratée change de place dans la pile */
  zone.append(pile, B); z.append(zone); let n = 0, fautes = 0; const essais = new Map();
  const place = (it, el, c) => {
    const i = +c.dataset.cible, e = essais.get(it) || 0; if (!un) $$('.carte-g', pile).forEach(x => { x.disabled = false; }); /* les cartes en attente reviennent dès qu'on en a joué une autre */
    if (i === it.bac) {
      $('.dedans', c).insertAdjacentHTML('beforeend', it.mini); const p = prime(e, max); gagner(p, max, c); n++;
      if (un) { montreIndice(el); $$('.bac', B).forEach(b => b.disabled = true); el.disabled = true; retour(z, 'ok', it.titreOk || 'Bien vu !', it.ok); boutonSuite(z, () => { $('.retour', z).classList.remove('vu'); $$('.pied', z).forEach(p => p.remove()); $$('.bac', B).forEach(b => b.disabled = false); n < items.length ? montre() : fini(fautes); }, n < items.length ? suivant : dernier); }
      else { el.remove(); it.ok ? retour(z, 'ok', 'Oui !', it.ok) : ($('.retour', z) || { classList: { remove() {} } }).classList.remove('vu'); if (n === items.length) fini(fautes); }
    } else { fautes++; essais.set(it, e + 1); secoue(el); retour(z, 'ko', 'Regarde mieux', typeof it.ko === 'function' ? it.ko(i) : it.ko); if (REGL.frein) plusTard(it, el); }
  };
  /* Carte ratée : pas de deuxième essai immédiat, elle repart à la fin. S'il n'en reste qu'une, on fait une pause. */
  const plusTard = (it, el) => {
    if (un && n < items.length - 1) { items.push(items.splice(n, 1)[0]); $$('.bac', B).forEach(b => b.disabled = true); el.disabled = true; mot('On y reviendra à la fin.'); boutonSuite(z, () => { $('.retour', z).classList.remove('vu'); $$('.pied', z).forEach(p => p.remove()); $$('.bac', B).forEach(b => b.disabled = false); montre(); }, suivant); return faute(z); }
    if (!un && $$('.carte-g', pile).length > 1) { pile.append(el); el.disabled = true; mot('Cette carte attend : range d’abord une autre carte.'); return faute(z); }
    faute(z, true);
  };
  const mot = t => $('.retour', z).insertAdjacentHTML('beforeend', `<p class="tard">↪️ ${t}</p>`);
  const montreIndice = el => $$('[data-indice]', el).forEach(s => { const m = document.createElement('mark'); if (s.dataset.indice === 'v') m.className = 'v'; m.innerHTML = s.innerHTML; s.replaceWith(m); });
  const montre = () => { const it = items[n]; pile.innerHTML = ''; const b = document.createElement('button'); b.type = 'button'; b.className = 'lettre ' + (it.classe || ''); b.innerHTML = it.html; pile.append(b); glissable(b, z, (c, el) => place(it, el, c)); };
  if (un) montre(); else items.forEach(it => { const b = document.createElement('button'); b.type = 'button'; b.className = 'carte-g'; b.innerHTML = it.html; pile.append(b); glissable(b, z, (c, el) => place(it, el, c)); });
}

/* ── La lame : on tranche une somme d'un geste. verif(v) → texte d'aide si faux ── */
function coupe(z, { total, pas, rep, depart = 0, gauche, droite, grad = 0, sommeADroite = true, verif, max = 40, bravo, suite, solution }) {
  const d = document.createElement('div'); let err = 0;
  d.innerHTML = `<div class="coupe"><div class="piste"><div class="part"></div></div>${grad ? `<div class="grad">${'<i></i>'.repeat(grad)}</div>` : ''}<div class="lame"></div><input type="range" min="0" max="${total}" step="${pas}" value="${depart}" aria-label="${gauche}"></div>
    <div class="reglage"><button type="button" aria-label="Moins">−</button><div class="coupe-val"><span class="a">${gauche}<span class="gd"></span></span><span class="b">${droite}<span class="gd"></span></span></div><button type="button" aria-label="Plus">+</button></div>
    <div class="pied"><button class="btn valide" type="button">Je tranche ici</button></div>`;
  z.append(d); const i = $('input', d);
  const maj = () => { const v = +i.value; $('.part', d).style.width = v / total * 100 + '%'; $('.lame', d).style.left = v / total * 100 + '%'; $('.a .gd', d).textContent = eur(v); $('.b .gd', d).textContent = eur(sommeADroite ? total - v : v); i.setAttribute('aria-valuetext', eur(v)); };
  i.oninput = maj; maj(); const [m, p] = $$('.reglage button', d); m.onclick = () => { i.value = +i.value - pas; maj(); }; p.onclick = () => { i.value = +i.value + pas; maj(); };
  const gagne = () => { [i, m, p].forEach(e => e.disabled = true); retour(z, 'ok', 'Bien tranché !', bravo); gagner(prime(err, max), max, d); boutonSuite(z, suite); };
  $('.valide', d).onclick = () => {
    const v = +i.value; if (v === rep) return gagne();
    err++; secoue($('.coupe', d)); const r = retour(z, 'ko', v > rep ? 'Un peu trop' : 'Pas assez', verif(v)); faute(z);
    if (err >= 3) { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn clair petit'; b.style.marginTop = '10px'; b.textContent = 'Montre-moi la méthode'; b.onclick = () => { i.value = rep; maj(); bravoAide(); }; r.append(b); }
  };
  const bravoAide = () => { [i, m, p].forEach(e => e.disabled = true); retour(z, 'info', 'La méthode', solution || bravo); gagner(0, max, d); boutonSuite(z, suite); };
}

/* ── Choix simple ── */
function choix(z, { options, max = 40, suite, txt, pari }) {
  const c = document.createElement('div'); c.className = 'choix'; let err = 0; z.append(c);
  options.forEach(o => { const b = document.createElement('button'); b.type = 'button'; b.innerHTML = o.t; c.append(b);
    b.onclick = () => {
      if (pari) { $$('button', c).forEach(x => x.disabled = true); b.classList.add('pris'); pari(o); return; }
      if (o.ok) { $$('button', c).forEach(x => x.disabled = true); b.classList.add('juste'); retour(z, 'ok', 'Exact !', o.r); gagner(prime(err, max), max, b); boutonSuite(z, suite, txt); }
      else { err++; b.disabled = true; b.classList.add('rate'); retour(z, 'ko', 'Pas tout à fait', o.r); faute(z); }
    }; });
}

/* Bouton « revenir » de la barre : visible partout sauf à l'accueil et sur l'écran principal */
const boutonRetour = () => { $('#b-retour').hidden = !!$('.hub,.hub2,.accueil', $('#scene')); };

/* Tableau de proportionnalité, comme dans les leçons */
const tprop = (l1, a, l2, b) => `<div class="tdef"><table class="tprop"><tr><th>${l1}</th>${a.map(x => `<td>${x}</td>`).join('')}</tr><tr><th>${l2}</th>${b.map((x, i) => `<td${i === b.length - 1 ? ' class="res"' : ''}>${x}</td>`).join('')}</tr></table></div>`;

/* ── Fenêtre ── */
function fenetre(titre, html) {
  const m = $('#modale'), avant = document.activeElement; m.innerHTML = `<div class="voile"><div class="boite" role="dialog" aria-modal="true" aria-label="${titre}"><div class="h"><h2>${titre}</h2><button class="btn clair petit" type="button">Fermer</button></div><div class="c">${html}</div></div></div>`;
  const ferme = () => { m.innerHTML = ''; document.removeEventListener('keydown', k); avant && avant.focus && avant.focus(); }, k = e => { if (e.key === 'Escape') ferme(); };
  document.addEventListener('keydown', k); $('.h button', m).onclick = ferme; $('.voile', m).onclick = e => { if (e.target.classList.contains('voile')) ferme(); }; $('.h button', m).focus(); return { boite: $('.c', m), ferme };
}
/* ── La ville : fond fixe + un calque par lieu, posés du plus loin au plus proche ── */
const LIEUX = {sante:{g:38.389,h:11.195,l:16.667,z:-6.74},ecole:{g:49.167,h:24.495,l:14.333,z:-4.79},appart:{g:23.278,h:21.801,l:18.778,z:-3.21},mairie:{g:62.833,h:23.653,l:16.944,z:-0.8},magasin:{g:33.833,h:39.731,l:13.778,z:-0.4},pompiers:{g:11.111,h:43.771,l:12.444,z:0.38},routes:{g:20.222,h:34.091,l:58.778,z:1.07},bus:{g:27.722,h:47.306,l:45.667,z:1.3},travail:{g:69.278,h:35.101,l:26.778,z:1.5},mediatheque:{g:23.5,h:51.263,l:11.5,z:3.15},banque:{g:48.667,h:49.663,l:12.389,z:3.27},impots:{g:59.167,h:55.556,l:15.056,z:5.95},parc:{g:33.556,h:59.764,l:16.167,z:6.6},piscine:{g:44.167,h:72.559,l:15.167,z:9.4}};
function villeHTML() {
  return `<img class="base" src="${IMG}ville-base.webp" alt="La ville de Valclair vue du ciel" width="1800" height="1188">` + Object.entries(LIEUX).sort((a, b) => a[1].z - b[1].z).map(([k, p]) => `<img class="lieu" data-lieu="${k}" src="${IMG}lieu-${k}.webp" alt="" style="left:${p.g}%;top:${p.h}%;width:${p.l}%">`).join('');
}
