/* ═══ La maison de Basile — déroulé, schémas et sauvegarde ═══
   Questions : chantiers.js. Images : maison-NN.webp (vue d'ensemble), scene-NN.webp (vue de près) et points.js. */
(function () {
'use strict';
const { PLANS, MOTS, SAISONS, chantiers, fr } = window.CHANTIERS, IC = window.ICONES, POINTS = window.POINTS || {};
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const nn = n => String(n).padStart(2, '0'), img = (t, n) => `chantier-maison/${t}-${nn(n)}.webp`;
const doux = !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
const CLE = 'chantier-maison';
/* ─── partie en cours ─── clous[n] : pour chaque question du chantier n, 1 = trouvée du premier coup, 0 = après une erreur */
const neuve = plan => ({ v:3, plan, fini:0, n:0, k:0, clous:{}, pose:[] });
let P;
try { P = JSON.parse(localStorage.getItem(CLE)); } catch (e) {}
if (P && (P.v === 1 || P.v === 2)) Object.assign(P, { v:3, k:0, pose:[] });   // avant les questions de rédaction : on reprend au début du chantier en cours
if (!P || P.v !== 3 || !PLANS[P.plan] || !Array.isArray(P.pose)) P = neuve(Math.floor(Math.random() * PLANS.length));
const garde = () => { try { localStorage.setItem(CLE, JSON.stringify(P)); } catch (e) {} };
let CH = chantiers(P.plan);
const total = CH.reduce((s, c) => s + c.q.length, 0);
let cur = null;            // chantier ouvert : { n, k, essais, clous, relit }

/* ─── thème, mots expliqués, fenêtres ─── */
const theme = $('#theme'), peint = () => { theme.innerHTML = document.documentElement.dataset.theme === 'dark' ? IC.sun : IC.moon; };
theme.onclick = () => { const t = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; document.documentElement.dataset.theme = t; try { localStorage.setItem('mathenlarge-theme', t); } catch (e) {} peint(); };
peint();
$$('[data-ic]').forEach(e => { e.innerHTML = IC[e.dataset.ic] + e.innerHTML; });
let bulle = null;
document.addEventListener('click', e => {
  const b = e.target.closest('.mot');
  if (bulle && !e.target.closest('.def')) { bulle.remove(); bulle = null; }
  if (!b) return;
  bulle = document.createElement('div'); bulle.className = 'def'; bulle.setAttribute('role', 'status'); bulle.innerHTML = MOTS[b.dataset.mot]; document.body.appendChild(bulle);
  const r = b.getBoundingClientRect(), w = bulle.offsetWidth, h = bulle.offsetHeight;
  bulle.style.left = Math.max(10, Math.min(innerWidth - w - 10, r.left + r.width / 2 - w / 2)) + 'px';
  bulle.style.top = (r.bottom + h + 14 > innerHeight ? r.top - h - 8 : r.bottom + 8) + 'px';
});
addEventListener('scroll', () => { if (bulle) { bulle.remove(); bulle = null; } }, { passive:true });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && bulle) { bulle.remove(); bulle = null; } });

function ecran(id) {
  $$('.ecran').forEach(s => s.classList.toggle('on', s.id === id)); $('#retour').hidden = id === 'accueil';
  document.body.dataset.ecran = id; scrollTo(0, 0);
}
const saison = n => { document.body.dataset.saison = Math.min(3, Math.floor(n / 3)); };

/* ─── accueil ─── */
function accueil() {
  cur = null; saison(P.fini); P.fini === 12 && saison(11);
  $('#maison').src = img('maison', P.fini);
  $('#maison').alt = P.fini ? `Le chantier : ${CH[P.fini - 1].piece.toLowerCase()}` : 'Le terrain vide, au printemps';
  $('#visage').innerHTML = BASILE[P.fini === 12 ? 'ravi' : 'content'];
  const enCours = P.fini < 12 && (P.fini || P.k);
  $('#parole').innerHTML = P.fini === 12 ? `La maison est finie, et c'est aussi la tienne ! Tu peux refaire un chantier, ou construire une nouvelle maison avec d'autres mesures.`
    : enCours ? `Te revoilà ! On en était à : <b>${CH[P.fini].nom.toLowerCase()}</b>. On s'y remet ?`
    : `Salut ! Moi, c'est Basile, charpentier. Cette année, je construis une maison pour Inès et Karim, et je te prends en apprentissage. Moi, je tiens le marteau. Toi, tu fais les calculs : si tu te trompes, rien ne tient debout !`;
  $('#go').hidden = P.fini === 12;
  $('#go').innerHTML = (enCours ? 'Reprendre le chantier' : 'Commencer le chantier') + IC['arrow-right'];
  $('#neuf').hidden = !(P.fini || P.k); $('#sur').hidden = true;
  $('#saisons').innerHTML = SAISONS.map((s, i) => `<section class="saison" data-s="${i}"><h3>${IC[s.ic]}${s.nom}<small>${s.txt}</small></h3><ol>${[0, 1, 2].map(j => {
    const n = i * 3 + j, c = CH[n], etat = n < P.fini ? 'fait' : n === P.fini ? 'ici' : 'ferme', cl = P.clous[n];
    return `<li><button class="etape ${etat}" data-n="${n}" ${etat === 'ferme' ? 'disabled' : ''}><span class="num">${etat === 'fait' ? IC.check : etat === 'ferme' ? IC.lock : n + 1}</span><span class="nom">${c.nom}</span>${cl ? `<span class="cl" title="Trouvées du premier coup">${cl.filter(Boolean).length} / ${c.q.length}</span>` : ''}</button></li>`; }).join('')}</ol></section>`).join('');
  $$('.etape').forEach(b => b.onclick = () => ouvre(+b.dataset.n));
  const cl = Object.values(P.clous).flat().filter(Boolean).length;
  $('#bilan').textContent = cl ? `${cl} question${cl > 1 ? 's' : ''} sur ${total} trouvée${cl > 1 ? 's' : ''} du premier coup` : '';
  ecran('accueil');
}
$('#go').onclick = () => ouvre(P.fini);
$('#retour').onclick = accueil;
$('#neuf').onclick = () => { $('#sur').hidden = false; $('#sur').scrollIntoView({ block:'nearest' }); };
$('#non').onclick = () => { $('#sur').hidden = true; };
$('#oui').onclick = () => { P = neuve((P.plan + 1) % PLANS.length); garde(); CH = chantiers(P.plan); accueil(); };

/* ─── le dessin posé sur la vue 3D ─── */
function calque(n) {
  const pts = POINTS[nn(n + 1)], c = CH[n]; if (!pts) return '';
  const W = 1200, H = 792, q = k => [pts[k][0] * W, pts[k][1] * H], ks = Object.keys(pts), g = ks.reduce((s, k) => [s[0] + q(k)[0] / ks.length, s[1] + q(k)[1] / ks.length], [0, 0]);
  let s = '';
  for (const t of c.scene) { const [a, b] = [q(t[0]), q(t[1])], j = t.endsWith('*'); s += `<line class="h" x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"/><line class="${j ? 'j' : 't'}" x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"/>`; }
  for (const k of ks) { const [x, y] = q(k), dx = x - g[0], dy = y - g[1], d = Math.hypot(dx, dy) || 1, X = Math.max(30, Math.min(W - 30, x + dx / d * 36)), Y = Math.max(30, Math.min(H - 30, y + dy / d * 36)); s += `<circle cx="${x}" cy="${y}" r="7"/><text x="${X}" y="${Y}">${k}</text>`; }
  return `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true">${s}</svg>`;
}

/* ─── le schéma à plat (feuille de plan) ─── */
function plan(f) {
  const W = 420, H = 270, mg = 46; let pts = {}; const T = f.tourne ? ([x, y]) => [y, x] : v => v;
  for (const k in f.pts) pts[k] = T(f.pts[k]);
  const xs = Object.values(pts).map(p => p[0]), ys = Object.values(pts).map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const bas = f.cote ? 26 : 12, e = Math.min((W - 2 * mg - 40) / (x1 - x0), (H - 2 * mg - bas + 14) / (y1 - y0)), ox = (W - (x1 - x0) * e) / 2, oy = (H - bas + (y1 - y0) * e) / 2;
  const S = ([x, y]) => [ox + (x - x0) * e, oy - (y - y0) * e], q = {}; for (const k in pts) q[k] = S(pts[k]);
  const ks = Object.keys(q), g = [(Math.min(...ks.map(k => q[k][0])) + Math.max(...ks.map(k => q[k][0]))) / 2, (Math.min(...ks.map(k => q[k][1])) + Math.max(...ks.map(k => q[k][1]))) / 2];
  const cg = f.plein[0].split('').reduce((s, k, _, t) => [s[0] + q[k][0] / t.length, s[1] + q[k][1] / t.length], [0, 0]);
  let s = `<polygon class="plein" points="${f.plein[0].split('').map(k => q[k].join()).join(' ')}"/>`, txt = '';
  for (const [x, y, w, h] of f.trous || []) { const a = S([x, y + h]); s += `<rect class="trou" x="${a[0]}" y="${a[1]}" width="${w * e}" height="${h * e}"/>`; }
  const etiq = (a, b, t, cls, pos = .5) => { let nx = b[1] - a[1], ny = a[0] - b[0]; const d = Math.hypot(nx, ny) || 1, mx = a[0] + (b[0] - a[0]) * pos, my = a[1] + (b[1] - a[1]) * pos; nx /= d; ny /= d; if ((mx + nx - cg[0]) * nx + (my + ny - cg[1]) * ny < 0) { nx = -nx; ny = -ny; } const l = (d < 85 && Math.abs(ny) > .8 ? 31 : 13) + Math.abs(nx) * t.length * 3.6; return `<text class="lg ${cls || ''}" x="${mx + nx * l}" y="${my + ny * l}">${t}</text>`; };
  const angle = (k, doute) => { // côtés tracés qui partent de k
    const v = f.seg.filter(z => z[0].includes(k) && z[2] !== 'jaune').map(z => q[z[0].replace(k, '')]).map(p => { const dx = p[0] - q[k][0], dy = p[1] - q[k][1], d = Math.hypot(dx, dy); return [dx / d, dy / d]; });
    let u = v[0], w = v.find(z => Math.abs(z[0] * u[0] + z[1] * u[1]) < .2); if (!w) return ''; const r = 14, o = q[k];
    return doute ? `<text class="dt" x="${o[0] + (u[0] + w[0]) * 19}" y="${o[1] + (u[1] + w[1]) * 17}">?</text>` : `<path class="dr" d="M${o[0] + u[0] * r},${o[1] + u[1] * r}l${w[0] * r},${w[1] * r}l${-u[0] * r},${-u[1] * r}"/>`; };
  for (const [c, t, cls, pos] of f.seg) { const a = q[c[0]], b = q[c[1]]; s += `<line class="sg ${cls || ''}" x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" data-c="${c}"/>`; if (t) txt += etiq(a, b, t, cls === 'jaune' ? 'jaune' : '', pos); }
  if (f.haut) { const a = S([f.haut[0], f.haut[1]]), b = S([f.haut[0], f.haut[2]]); s += `<line class="sg tiret" x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"/>`; txt += `<text class="lg" x="${a[0] + 26}" y="${(a[1] + b[1]) / 2 + 8}">${f.haut[3]}</text>`; }
  if (f.cote) { const a = q[f.cote[0][0]], b = q[f.cote[0][1]], y = a[1] + 44; s += `<path class="co" d="M${a[0]},${y}H${b[0]}M${a[0]},${y - 6}v12M${b[0]},${y - 6}v12"/>`; txt += `<text class="lg fond" x="${(a[0] + b[0]) / 2}" y="${y}">${f.cote[1]}</text>`; }
  for (const k of f.droit || []) s += angle(k); for (const k of f.doute || []) txt += angle(k, true);
  for (const k of ks) { if ((f.sans || []).includes(k)) continue; const dx = q[k][0] - g[0], dy = q[k][1] - g[1], d = Math.hypot(dx, dy) || 1; txt += `<text class="pt" x="${q[k][0] + dx / d * 17}" y="${q[k][1] + dy / d * 17}">${k}</text>`; }
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Schéma du chantier avec ses mesures">${s}${txt}</svg>`;
}

/* ─── un chantier ─── */
function ouvre(n) {
  const reprise = n === P.fini && P.n === n && P.k > 0 && P.k < CH[n].q.length;
  cur = { n, k:reprise ? P.k : 0, clous:reprise ? P.pose.slice(0, P.k) : [], essais:0 };
  saison(n); const c = CH[n];
  $('#titre').innerHTML = `<small>Chantier ${n + 1} sur 12 · ${SAISONS[Math.floor(n / 3)].nom}</small>${c.nom}`;
  $('#vue').innerHTML = `<img src="${img('scene', n + 1)}" alt="" width="1200" height="792">${calque(n)}`;
  $('#histoire').innerHTML = c.histoire; $('#tete').innerHTML = BASILE.explique;
  $('#carnet').innerHTML = ''; for (let i = 0; i < cur.k; i++) note(i, true);
  ecran('chantier'); question();
}
function note(i, sec) {
  const d = document.createElement('div'); d.className = 'ligne' + (sec ? '' : ' neuve'); const z = CH[cur.n].q[i]; const av = i && CH[cur.n].q[i - 1].part;
  if (z.part && av && z.part !== 'd' && !(z.part === 'a' && av === 'd')) d.classList.add('colle'); if (z.part === 'd') d.classList.add('colle'); d.innerHTML = z.cor; $('#carnet').appendChild(d); $('#cahier').hidden = false;
}
const melange = (t, g) => t.map((o, i) => [((i + 1) * 7919 + g * 104729) % 1009, o]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
const lit = s => { s = (s || '').replace(/[\s\u202f]/g, '').replace(/€|m|²/g, '').replace(',', '.'); return /^\d+(\.\d*)?$|^\.\d+$/.test(s) ? parseFloat(s) : NaN; };
const pareil = (a, b) => Math.abs(a - b) < 1e-6;
const dit = (cls, h) => { const e = $('#avis'); e.className = 'avis ' + cls; e.innerHTML = h; e.hidden = !h; if (h) montre(e); };
const montre = e => requestAnimationFrame(() => { const r = e.getBoundingClientRect(); if (r.bottom > innerHeight - 12) scrollBy({ top:r.bottom - innerHeight + 24, behavior:doux ? 'smooth' : 'auto' }); });

function question() {
  const c = CH[cur.n], q = c.q[cur.k]; cur.essais = 0;
  if (!cur.k) $('#cahier').hidden = true;
  $('#schema').innerHTML = plan(c.fig(cur.k));
  $('#clous').innerHTML = c.q.map((_, i) => `<i class="${i < cur.k ? (cur.clous[i] ? 'or' : 'gris') : i === cur.k ? 'ici' : ''}"></i>`).join('');
  $('#clous').setAttribute('aria-label', `Question ${cur.k + 1} sur ${c.q.length}`);
  let h = `<p class="q">${q.q}</p>`; const place = q.t === 'place'; $('#schema').classList.toggle('libre', place && !(q.voir && innerHeight >= 700)); document.body.classList.toggle('redige', place);
  if (place) {
    h += `${cur.n < 2 && (!cur.k || c.q[cur.k - 1].t !== 'place') || P.fini <= cur.n && c.q.findIndex(z => z.t === 'place') === cur.k ? '<p class="arr">Touche une étiquette : elle va dans la case orange. Touche-la encore pour la reprendre.</p>' : ''}<div class="modele ${q.bloc ? 'bloc' : ''}">${q.modele.replace(/\{\{(\d+)\}\}([.,]?)/g, '<span class="nw"><span class="case" data-c="$1"></span>$2</span>')}</div><div class="banque ${q.bloc ? 'bloc' : ''}"></div><button type="button" class="bt plein" id="ok">Vérifier</button>`;
  } else if (q.t === 'choix') {
    q._o = q.ordre === false ? q.opts : melange(q.opts, cur.n * 5 + cur.k);
    h += `<div class="choix ${q.cotes ? 'cotes' : ''}">${q._o.map((o, i) => `<button type="button" data-i="${i}">${o[0]}</button>`).join('')}</div>`;
  } else {
    const champ = (f, i) => `<label class="champ">${f[0] ? `<span>${f[0]}</span>` : ''}<input data-i="${i}" inputmode="decimal" autocomplete="off" aria-label="${(f[0] || 'Réponse').replace(/<[^>]+>/g, '')}">${f[2] ? `<em>${f[2]}</em>` : ''}</label>`;
    if (q.t === 'tab') h += `<table class="prop"><tr><th>${q.l1}</th><td>${fr(q.a)}</td><td>${fr(q.c)}</td></tr><tr><th>${q.l2}</th><td>${q.f(q.b)}</td><td><input data-i="0" inputmode="decimal" autocomplete="off" aria-label="${q.l2}"></td></tr></table>`;
    else h += `<div class="champs">${q.champs.map(champ).join('')}</div>`;
    if (q.arr) h += `<p class="arr">${q.arr}</p>`;
    h += `<button type="button" class="bt plein" id="ok">Vérifier</button>`;
  }
  h += `<div id="avis" class="avis" role="status" hidden></div><div class="aides">${q.piste ? `<button type="button" class="aide" id="piste">${IC.lightbulb}Un coup de pouce ?</button>` : ''}<button type="button" class="aide" id="voir" hidden>${IC['book-open']}Voir la correction</button></div><p id="indice" class="indice" hidden></p>`;
  $('#carte').innerHTML = h;
  if ($('#piste')) $('#piste').onclick = () => { const e = $('#indice'); e.hidden = !e.hidden; e.innerHTML = q.piste; if (!e.hidden) montre(e); };
  $('#voir').onclick = () => reussi(true);
  if (place) etiquettes(q);
  else if (q.t === 'choix') {
    $$('#carte .choix button').forEach(b => b.onclick = () => repond(b, q._o[+b.dataset.i]));
    if (q.cotes) q.cotes.forEach((nom, i) => { // on peut aussi toucher le côté sur le schéma
      const l = [...$('#schema').querySelectorAll('.sg')].find(s => [...s.dataset.c].sort().join() === [...nom].sort().join()); if (!l) return;
      const z = l.cloneNode(); z.setAttribute('class', 'zone'); z.onclick = () => { const b = $(`#carte .choix button[data-i="${q._o.indexOf(q.opts[i])}"]`); if (b) b.click(); }; $('#schema svg').appendChild(z); });
  } else {
    const I = $$('#carte input');
    $('#ok').onclick = () => verifie(true);
    I.forEach((e, i) => { e.onkeydown = v => { if (v.key === 'Enter') { v.preventDefault(); const s = I.slice(i + 1).find(x => !x.value && !x.disabled); s ? s.focus() : verifie(true); } }; e.oninput = () => e.classList.remove('non'); e.onchange = () => verifie(false); });
    if (matchMedia('(pointer: fine)').matches) I[0].focus({ preventScroll:true });
  }
}
/* ─── la rédaction à compléter : des étiquettes à poser dans des cases, au toucher ou en glissant ─── */
function etiquettes(q) {
  const B = $('.banque'), C = $$('.case'); let vise = 0;
  const tout = melange(q.places.map(p => [p[0], '']).concat(q.intrus), cur.n * 3 + 1);
  tout.forEach(([t, m]) => { const e = document.createElement('button'); e.type = 'button'; e.className = 'etq'; e._t = t; e._m = m; e.innerHTML = `<span>${t}</span>${q.bloc ? '<i class="poignee" aria-hidden="true"></i>' : ''}`; B.appendChild(e); saisir(e); });
  const libre = i => { for (let k = 0; k < C.length; k++) { const j = (i + k) % C.length; if (!C[j].firstChild) return j; } return -1; };
  const haut = () => innerWidth > 900 ? 80 : $('#schema').classList.contains('libre') ? 70 : $('#schema').getBoundingClientRect().bottom + 6;
  // la case à remplir reste visible au-dessus des étiquettes
  const peins = suis => { C.forEach((c, i) => c.classList.toggle('ici', i === vise && !c.firstChild)); if (suis === 1 && C[vise]) requestAnimationFrame(() => { const z = C[vise].getBoundingClientRect(), bas = Math.min(innerHeight, B.getBoundingClientRect().top) - 12, d = z.bottom > bas ? z.bottom - bas + 30 : z.top < haut() ? z.top - haut() - 20 : 0; if (d) scrollBy({ top:d, behavior:doux ? 'smooth' : 'auto' }); }); };
  const pose = (e, i) => { const c = C[i]; if (c.firstChild && c.firstChild !== e) B.appendChild(c.firstChild); c.appendChild(e); e.classList.remove('non'); vise = libre(i); peins(1); };
  const reprend = e => { const i = C.indexOf(e.parentNode); B.appendChild(e); e.classList.remove('non'); vise = i; peins(); };
  const touche = e => { if (e.classList.contains('oui')) return; e.parentNode === B ? vise >= 0 && pose(e, vise) : reprend(e); };
  C.forEach((c, i) => { c.onclick = v => { if (v.target === c) { vise = i; peins(); } }; }); peins();
  function saisir(e) {
    let x, y, r, g, glisse = false;
    e.onclick = () => { if (glisse) { glisse = false; return; } touche(e); };
    e.onpointerdown = v => { if (v.button || e.disabled || e.classList.contains('oui')) return; if (v.pointerType !== 'mouse' && q.bloc && !v.target.closest('.poignee')) return;
      glisse = false; x = v.clientX; y = v.clientY; r = e.getBoundingClientRect(); g = null;
      const pres = (X, Y) => { let b = -1, d = 70; C.forEach((c, i) => { if (c.querySelector('.oui')) return; const z = c.getBoundingClientRect(), k = Math.hypot(Math.max(z.left - X, 0, X - z.right), Math.max(z.top - Y, 0, Y - z.bottom)); if (k < d) { d = k; b = i; } }); return b; };
      const va = w => { if (!g) { if (Math.hypot(w.clientX - x, w.clientY - y) < 7) return; glisse = true; g = e.cloneNode(true); g.classList.add('vole'); g.style.width = r.width + 'px'; document.body.appendChild(g); e.classList.add('part'); }
        w.preventDefault(); g.style.left = r.left + w.clientX - x + 'px'; g.style.top = r.top + w.clientY - y + 'px'; const i = pres(w.clientX, w.clientY); C.forEach((c, j) => c.classList.toggle('cible', j === i));
        if (w.clientY > innerHeight - 60) scrollBy(0, 9); else if (w.clientY < 120) scrollBy(0, -9); };
      const fin = w => { removeEventListener('pointermove', va); removeEventListener('pointerup', fin); removeEventListener('pointercancel', fin); if (!g) return; g.remove(); e.classList.remove('part'); C.forEach(c => c.classList.remove('cible'));
        if (w.type === 'pointerup') { const i = pres(w.clientX, w.clientY); if (i >= 0) pose(e, i); else if (e.parentNode !== B) reprend(e); } setTimeout(() => { glisse = false; }, 0); };
      addEventListener('pointermove', va, { passive:false }); addEventListener('pointerup', fin); addEventListener('pointercancel', fin); };
  }
  if (innerWidth <= 900) setTimeout(() => { const z = $('#carte').getBoundingClientRect(); scrollBy({ top:z.top - ($('#schema').classList.contains('libre') ? 68 : 68 + $('#schema').offsetHeight), behavior:doux ? 'smooth' : 'auto' }); }, 60);
  $('#ok').onclick = () => {
    if (C.some(c => !c.firstChild)) return dit('info', 'Il reste des cases vides.');
    let msg = '', faux = [];
    C.forEach((c, i) => { const e = c.firstChild, g = q.places[i][1], ok = q.places.some(p => p[1] === g && p[0] === e._t); if (ok) { e.classList.add('oui'); return; } faux.push(e); const m = e._m || (q.places.find(p => p[0] === e._t) || [])[2]; if (m && !msg) msg = m; });
    if (!faux.length) return reussi();
    faux.forEach(e => { B.appendChild(e); e.classList.add('non'); }); vise = libre(0); peins();
    rate(msg || (faux.length > 1 ? `Les étiquettes vertes sont bien placées. Les autres sont à changer de place : relis ta rédaction à voix haute.` : `Une seule étiquette ne va pas. Relis ta rédaction à voix haute.`));
  };
}
function rate(msg) {
  cur.essais++; if (cur.essais >= 3) $('#voir').hidden = false;
  $('#tete').innerHTML = BASILE.doute; dit('non', msg);
}
function repond(b, o) {
  if (o[1]) { b.classList.add('oui'); return reussi(); }
  b.classList.add('non'); b.disabled = true; rate(o[2]);
}
/* fort = clic sur « Vérifier » ; sinon l'élève a seulement quitté la case : on valide ce qui est juste, sans compter d'erreur */
function verifie(fort) {
  const q = CH[cur.n].q[cur.k], I = $$('#carte input'); if (cur.passe) return;
  let msg = '', vide = false, faux = false;
  I.forEach((e, i) => {
    if (e.disabled) return; const [, v, , errs, exact] = q.champs[i], x = lit(e.value);
    if (pareil(x, v)) { e.classList.remove('non'); e.classList.add('oui'); e.disabled = true; return; }
    if (!fort) return;
    if (!e.value.trim()) { vide = true; return; }
    e.classList.add('non'); faux = true; if (msg) return;
    if (isNaN(x)) msg = `Écris seulement un nombre, par exemple 12,5.`;
    else { const er = (errs || []).find(z => z[0] > 0 && pareil(z[0], x));
      msg = er ? er[1] : exact && Math.abs(x - exact) < .06 ? `Tu y es presque : ton calcul est bon, c'est l'arrondi qu'il faut revoir.` : i && I.length > 1 && I[0].disabled ? `La première réponse est bonne. Reprends la case en rouge.` : `Ce n'est pas ça. Relis la question et regarde bien le schéma.`; }
  });
  if (I.every(e => e.disabled)) return reussi();
  if (faux) rate(msg); else if (fort && vide) dit('info', I.length > 1 ? 'Il reste une case à remplir.' : 'Écris ta réponse dans la case.');
}
const BRAVO = ['Bien vu !', "C'est ça !", 'Exactement !', 'Beau travail !', 'Impeccable !'];
function reussi(donne) {
  if (cur.passe) return; cur.passe = true;
  const c = CH[cur.n], prem = !donne && !cur.essais; cur.clous[cur.k] = prem ? 1 : 0;
  const i = cur.k++; note(i);
  $('#tete').innerHTML = BASILE[donne ? 'explique' : 'content'];
  if (c.q[i].t === 'place') { $('.banque').remove(); if ($('#carte .arr')) $('#carte .arr').remove(); if (donne) $('.modele').remove(); }
  $$('#carte button, #carte input').forEach(e => { e.disabled = true; }); $('#carte .aides').remove(); $('#indice').hidden = true; if ($('#ok')) $('#ok').remove();
  if (!(cur.n < P.fini)) { P.n = cur.n; P.k = cur.k; P.pose = cur.clous.slice(); }
  const fin = cur.k === c.q.length;
  if (fin) { const av = P.clous[cur.n]; if (!av || cur.clous.reduce((a, b) => a + b, 0) > av.reduce((a, b) => a + b, 0)) P.clous[cur.n] = cur.clous.slice(); if (cur.n === P.fini) { P.fini++; P.k = 0; P.n = P.fini; P.pose = []; } }
  garde();
  $('#schema').innerHTML = plan(c.fig(cur.k));
  dit(donne ? 'info' : 'oui', `${donne ? 'Voici la correction. Lis-la bien dans le carnet, tu en auras encore besoin.' : `<b>${BRAVO[(cur.n + i) % 5]}</b> ${c.q[i].juste || "C'est noté dans le carnet."}`}`);
  const b = document.createElement('button'); b.type = 'button'; b.className = 'bt plein'; b.id = 'suite'; b.innerHTML = (fin ? 'Voir le chantier avancer' : 'Continuer') + IC['arrow-right'];
  b.onclick = () => { cur.passe = false; if (fin) avance(); else { $$('.ligne.neuve').forEach(e => e.classList.remove('neuve')); question(); const r = $('#carte').getBoundingClientRect(); const haut = innerWidth < 900 && !$('#schema').classList.contains('libre') ? $('#schema').getBoundingClientRect().height + 70 : 76; if (r.top < haut || r.top > innerHeight * .6) scrollBy({ top:r.top - haut, behavior:doux ? 'smooth' : 'auto' }); } };
  $('#carte').appendChild(b); b.focus({ preventScroll:true }); montre(b);
}

/* ─── la pièce se pose ─── */
function avance() {
  const n = cur.n, c = CH[n], or = cur.clous.filter(Boolean).length;
  $('#avant').src = img('maison', n); $('#apres').src = img('maison', n + 1); $('#apres').alt = `Le chantier avec : ${c.piece.toLowerCase()}`;
  $('#pose').classList.remove('la'); const va = () => setTimeout(() => $('#pose').classList.add('la'), doux ? 500 : 0);
  $('#apres').decode ? $('#apres').decode().then(va, va) : va();
  $('#piece').textContent = c.piece; $('#mot').innerHTML = c.fin; $('#joie').innerHTML = BASILE[or === c.q.length || n === 11 ? 'ravi' : 'content'];
  $('#score').innerHTML = `<span class="clous">${cur.clous.map(x => `<i class="${x ? 'or' : 'gris'}"></i>`).join('')}</span>${or} question${or > 1 ? 's' : ''} sur ${c.q.length} trouvée${or > 1 ? 's' : ''} du premier coup`;
  const s = $('#saison'), change = n % 3 === 2 && n < 11; s.hidden = !change;
  if (change) { const z = SAISONS[(n + 1) / 3]; s.innerHTML = `${IC[z.ic]}<span><b>${SAISONS[(n - 2) / 3].nom} terminé.</b> Tu peux faire une pause : ton chantier est gardé sur cet appareil.</span>`; }
  $('#apresok').innerHTML = (n === 11 ? 'Retour à la maison' : n + 1 < P.fini || P.fini > n ? `Chantier suivant : ${CH[n + 1].nom.toLowerCase()}` : '') + IC['arrow-right'];
  $('#apresok').onclick = () => n === 11 ? accueil() : ouvre(n + 1);
  $('#refaire').onclick = () => { cur = null; ouvre(n); };
  if (n < 11) { new Image().src = img('scene', n + 2); }
  ecran('resultat');
}
accueil();
})();
