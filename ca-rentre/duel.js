// Le duel : trois ballons en main, des paniers à conquérir, un adversaire qui joue lui aussi, et qui bluffe.
import { NOMBRES, UNI, NOMS, dedans, nombre, carre, oppose } from './donnees.js';
import { medaillon } from './dessin.js';
import { ecrit, texteIv } from './epreuves.js';
const alea = l => l[Math.random() * l.length | 0], ent = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), poids = p => { let r = Math.random(), i = 0; while (i < p.length - 1 && (r -= p[i]) > 0) i++; return i; };
export const VALEURS = [50, 40, 30, 20, 10], MOI = '#3dff8a', LUI = '#ff3d62', NEUTRE = '#9a93ad';
// Les coups : [clé, signe, nom, prix, qui l'apporte, explication]
export const COUPS = [
  ['oppose', '−x', 'Opposé', 1, null, 'Choisis un ballon, puis ce coup : son nombre change de signe. −4 devient 4.'],
  ['main', '↻', 'Échange', 1, null, 'Tu rends tes trois ballons et tu en reçois trois autres.'],
  ['mur', '▦', 'Mur', 2, 'malik', 'Malik se met devant : ton adversaire ne tire pas à ce tour.'],
  ['double', '×2', 'Doublé', 2, 'lya', 'Lya récupère le ballon : tu tires deux fois dans ce tour.'],
  ['carre', 'x²', 'Au carré', 1, 'noor', 'Choisis un ballon, puis ce coup : son nombre est multiplié par lui-même. √3 devient 3.']
];
const VAL = [...Array(11).keys()].map(i => ecrit(i - 5)), DEC = ['2,9', '3,1', '−2,5', '0,5', '−0,1', '1,5', '√2', '√3', 'π', '1/2', '−1/2', '7/2', '−√2', '4/3', '√9', '√16', '−√4', '√5', '−3/2'];

export function duels(K) {
  const { $, S, V, son, pop, mots, nb, ecran, dire } = K; let D = null;
  const po = () => K.L / K.H < .8, nom = () => K.nomLui(), ligne = () => D.type === 'ligne';
  const place = () => po() ? V(1.2, 0, 2.3) : V(2.15, 0, 2.9);
  // --- tirages
  function tirage(evite = []) {
    if (ligne()) { const b = D.paniers.flatMap(p => [p.iv.a, p.iv.b]).filter(x => isFinite(x) && Math.abs(x) <= 5); let t; do t = Math.random() < .4 ? ecrit(alea(b)) : Math.random() < .45 ? alea(VAL) : alea(DEC); while (evite.includes(t)); return nombre(t); }
    const e = poids([.28, .2, .2, .16, .16]); let n; do n = alea(NOMBRES.filter(x => x.ens === e)); while (evite.includes(n.t)); return nombre(n.t);
  }
  function piocher() { const vus = D.main.filter(Boolean).map(n => n.t), r = D.revanche.find(r => r.quand <= D.n && !vus.includes(r.n.t)); if (r) { D.revanche.splice(D.revanche.indexOf(r), 1); return { ...r.n, revanche: 1 }; } return tirage([...vus, D.lui?.t]); }
  function completer() { for (let i = 0; i < 3; i++) D.main[i] ??= piocher(); if (ligne() ? !D.main.some(n => D.paniers.some((p, k) => dedans(n.v, p.iv) && D.a[k] !== 'moi')) : D.main.every(n => n.ens === 4)) { let n, g = 0; do n = tirage(D.main.map(n => n.t)); while (g++ < 60 && (ligne() ? !D.paniers.some((p, k) => dedans(n.v, p.iv) && D.a[k] !== 'moi') : n.ens > 2)); D.main[2] = n; } }
  const jumeau = n => { if (ligne()) return n; const f = t => /√/.test(t) ? 1 : /\//.test(t) ? 2 : /,/.test(t) ? 3 : 0, l = NOMBRES.filter(x => x.ens === n.ens && f(x.t) === f(n.t) && x.t !== n.t); return l.length ? nombre(alea(l).t) : n; };
  function intervalles() {
    for (;;) { const l = Array.from({ length: 4 }, () => { const a = ent(-5, 2), b = a + ent(2, 4), r = Math.random(), i = { a: r < .13 ? -Infinity : a, b: r > .87 ? Infinity : b }; i.fa = isFinite(i.a) && Math.random() < .5; i.fb = isFinite(i.b) && Math.random() < .5; i.texte = texteIv(i); return i; }); const g = Array.from({ length: 21 }, (_, i) => (i - 10) / 2).map(v => l.filter(i => dedans(v, i)).length);
      if (l.every(i => i.b <= 5 || i.b === Infinity) && new Set(l.map(i => i.a + '/' + i.b)).size === 4 && g.some(x => x === 3) && g.filter(x => x > 1).length >= 5 && !g.includes(4)) return l; }
  }
  // --- terrain
  function poser() {
    D.paniers = K.paniers; D.a = D.paniers.map(() => null); D.verrou = D.paniers.map(() => 0); D.val = ligne() ? [30, 30, 30, 30] : VALEURS;
    D.paniers.forEach((p, i) => { p.jeton = S.jeton(); if (ligne()) { p.base = .8; p.pan.position.set(Math.max(-1.35, Math.min(1.6, p.pan.position.x + .15)), -.39, .42); p.jeton.o.position.set(p.pan.position.x - .72, -.36, .42); p.jeton.o.scale.setScalar(.86); } else p.jeton.o.position.set(-S.TOUR.r[i] - .3, .02, .1); p.o.add(p.jeton.o); teinter(i); });
  }
  function teinter(i) { const p = D.paniers[i], q = D.a[i]; p.teindre(q === 'moi' ? MOI : q === 'lui' ? LUI : NEUTRE); const ph = q === 'moi' ? K.photoMoi() : q === 'lui' ? K.photoLui() : null; if (ph && !ph.complete) ph.addEventListener('load', () => D?.paniers[i] === p && teinter(i), { once: true }); p.jeton.dessiner(ph, q === 'moi' ? MOI : q === 'lui' ? LUI : NEUTRE, D.val[i], D.verrou[i]); }
  function prendre(i, qui, verrou) {
    const [x, y] = ecran(D.paniers[i].o.position), av = D.a[i], c = qui === 'moi' ? MOI : LUI;
    if (av && av !== qui && D.verrou[i]) { D.verrou[i] = 0; pop('Verrou cassé !', x, y - 30, c); } else { D.a[i] = qui; if (av === qui || verrou) { if (!D.verrou[i]) pop('Verrouillé !', x, y - 30, c); D.verrou[i] = 1; } else if (av) pop(qui === 'moi' ? 'Repris !' : 'Volé !', x, y - 30, c); }
    teinter(i); D.paniers[i].eclat = 1; if (qui === 'moi' && D.a.every(a => a === 'moi') && !D.chelem) { D.chelem = 1; K.gagner(200, ecran(V(0, 3.4, 0))); pop('Grand chelem !', K.L / 2, K.H * .3, '#ffd23f', 'grand'); K.succes('chelem'); }
  }
  // --- commandes
  const coups = () => COUPS.filter(c => !c[4] || K.equipe(c[4]));
  function barre() {
    const B = $('main'), moi = D && D.phase === 'moi'; B.hidden = !D; if (!D) return; B.classList.toggle('attend', !moi);
    $('consigne').innerHTML = !moi ? `Au tour de ${nom()}` : D.sel < 0 ? 'Choisis un ballon' : ligne() ? (D.dit.size ? 'Garde appuyé sur Tirer, relâche dans le vert' : 'Touche tous les paniers où il va rentrer') : 'Vise un panier, relâche dans le vert';
    $('ballons').innerHTML = ''; D.main.forEach((n, i) => { if (!n) return; const b = document.createElement('button'); b.className = (D.sel === i ? 'pris' : '') + (n.revanche ? ' rev' : ''); b.disabled = !moi || K.bloque(); b.setAttribute('aria-label', `Ballon ${n.t}${n.revanche ? ', revanche' : ''}`); const c = document.createElement('canvas'); c.width = c.height = 176; medaillon(c, n.t); b.append(c); if (n.revanche) b.insertAdjacentHTML('beforeend', '<em>Revanche</em>'); b.onclick = () => choisir(i); $('ballons').append(b); });
    $('energie').innerHTML = Array.from({ length: 4 }, (_, i) => `<i class="${i < D.en ? 'on' : ''}"></i>`).join(''); $('energie').setAttribute('aria-label', `Énergie : ${D.en} sur 4`);
    $('coups').innerHTML = ''; for (const [k, s, t, c] of coups()) { const b = document.createElement('button'); b.innerHTML = `<b>${s === '−x' ? '−<i>x</i>' : s === 'x²' ? '<i>x</i>²' : s}</b><span>${t}</span><small>${'●'.repeat(c)}</small>`; b.setAttribute('aria-label', `${t}, ${c} énergie`); b.disabled = !moi || K.bloque() || D.en < c || (k === 'double' && D.double) || (k === 'mur' && D.mur); b.onclick = () => coup(k, c); $('coups').append(b); }
    $('bAnnonce').hidden = !ligne(); $('bAnnonce').disabled = !moi || D.sel < 0 || !D.dit.size;
  }
  function choisir(i) { if (D.phase !== 'moi' || K.bloque() || K.occupe) return; D.sel = i; D.dit.clear(); K.prendreBallon(D.main[i]); son.jouer('clic', .4); viser(); barre(); }
  const viser = () => ligne() && D.paniers.forEach((p, i) => p.dit = D.dit.has(i));
  async function coup(k, c) {
    if (D.phase !== 'moi' || K.bloque() || K.occupe || D.en < c) return; const n = D.main[D.sel], x = K.L / 2, y = K.H * .5;
    if (!K.P().tuto['c_' + k]) { K.P().tuto['c_' + k] = 1; const d = COUPS.find(q => q[0] === k); await dire(d[5], 'D’accord', 'joie', d[4] || 'nadia'); if (!D) return; if ((k === 'oppose' || k === 'carre') && !n) return barre(); }
    if (k === 'oppose' || k === 'carre') { if (!n) return pop('Choisis d’abord un ballon', x, y, '#fff', 'phrase'); const m = k === 'carre' ? carre(n) : oppose(n); if (!m || m.t.length > 9) return pop('Pas avec ce ballon-là', x, y, '#fff', 'phrase'); D.main[D.sel] = { ...m, revanche: n.revanche }; pop(`${nb(k === 'carre' ? n.t : n.t)}${k === 'carre' ? '²' : ''} → ${nb(m.t)}`, x, y, '#ffd23f', 'maths'); D.dit.clear(); viser(); K.prendreBallon(D.main[D.sel]); }
    if (k === 'main') { K.jeterTenu(); D.sel = -1; D.dit.clear(); viser(); D.main = [null, null, null]; completer(); }
    if (k === 'mur') { D.mur = 1; pop('Malik fait le mur', x, y, '#ffb21f', 'phrase'); } if (k === 'double') { D.double = 1; pop('Deux tirs pour toi', x, y, '#ff4d8d', 'phrase'); }
    D.en -= c; son.jouer('feu', .5, 1.4); barre();
  }
  const energie = k => { D.en = Math.min(4, D.en + k); barre(); };

  // --- mon tour
  async function monTour() {
    D.phase = 'moi'; D.sel = -1; D.dit = new Set(); K.auPoste(); completer(); D.lui ??= meilleurLui(); annonceur(); barre(); const g = K.garde, T = K.P().tuto, h = async (k, t, b = 'D’accord', hum = 'neutre', q = K.guide()) => { if (T[k]) return true; T[k] = 1; K.garder(); await dire(t, b, hum, q); if (g !== K.garde) return false; barre(); return true; };
    if (!ligne()) {
      if (D.n === 1 && !T.d1) { T.d1 = 1; for (const t of ['Cinq paniers, un par ensemble de nombres. Quand ton ballon rentre dans celui que tu vises, ce panier est à toi.', 'À chaque tour, tes paniers te rapportent les points écrits à côté. Celui de ℕ rapporte le plus, mais très peu de nombres y rentrent.', 'Tu as trois ballons. Lequel vas-tu jouer, et où ? C’est toi qui décides.']) { await dire(t, 'Suite'); if (g !== K.garde) return; } barre(); return; }
      if (D.n === 2 && !await h('d2', `Regarde en haut : tu vois déjà le prochain ballon de ${nom()}. Dans quels paniers peut-il rentrer ? Pense à ceux que tu veux protéger.`)) return;
      if (D.n === 3 && !await h('d3', 'Relâche dans le vert : ton panier est verrouillé, il faudra deux tirs pour te le prendre. Et tu gagnes de l’énergie pour jouer un coup.')) return;
    } else {
      if (D.n === 1 && !T.d5) { T.d5 = 1; for (const t of ['Ici, ton ballon tombe tout droit, au-dessus de son nombre. Il traverse tous les paniers qui se trouvent là.', 'Choisis un ballon, puis touche tous les paniers qu’il va traverser. S’il y en a deux ou trois, tu les prends d’un seul coup.']) { await dire(t, 'Suite', 'neutre', 'noor'); if (g !== K.garde) return; } barre(); return; }
    }
    for (const c of coups()) if (c[4] && D.n > 1 && !T['v_' + c[0]]) { await h('v_' + c[0], `Nouveau coup, « ${c[2]} ». ${c[5]}`, 'Merci !', 'joie', c[4]); return; }
  }
  function annonceur() { const e = $('prochain'); e.hidden = !D?.lui || D.mur; if (e.hidden) return; $('prochainT').textContent = `Ballon de ${nom()}`; medaillon($('prochainC'), D.lui.t); }
  function apresMoi() { D.main[D.sel] = null; D.sel = -1; D.dit.clear(); viser(); D.phase = 'attend'; barre(); }
  const oublier = n => D.revanche.push({ n: jumeau(n), quand: D.n + 2 });
  // la tour : le ballon est rentré dans le panier visé
  function reussi(b) { const n = D.main[D.sel]; prendre(b.panier.i, 'moi', b.parfait || b.dunk); K.juste(b.dunk ? 100 : 0); if (b.parfait || b.dunk) energie(1); if (n?.revanche) revanche(b.panier.o.position); apresMoi(); }
  function revanche(p) { const [x, y] = ecran(p); setTimeout(() => D && pop('Revanche réussie !', x, y + 70, '#ffd23f', 'phrase'), 500); energie(1); K.gagner(50, [x, y + 20]); }
  function rate(b) { const n = D.main[D.sel]; oublier(n); apresMoi(); return () => K.video.ensemble(n, b.rate.i, false); }

  // la ligne : j'annonce, puis je tire
  function tirerLigne(relache) {
    if (!D || D.phase !== 'moi' || D.sel < 0 || !D.dit.size || !K.tenir) return; const n = D.main[D.sel], dit = new Set(D.dit); D.phase = 'attend'; barre();
    K.tirerVers(V(Math.max(-S.BOUT, Math.min(S.BOUT, n.v)) * S.PAS, 5.25, 0), b => { b.phase = 'chute'; b.v.set(0, -2.4, 0); let k = 0; b.croise = D.paniers.map((p, i) => ({ y: p.o.position.y, fn: () => { if (dedans(n.v, p.iv)) { p.touche(); son.jouer('filet', .75, 1 + k * .1); son.note(k++ * 2); } else { const w = n.v === p.iv.a ? 0 : n.v === p.iv.b ? 1 : -1; if (w >= 0) { p.bornes[w].choc = 1; son.jouer('arceau', .6); } } } })); K.attendre(1.25, () => bilanLigne(b, n, dit)); });
  }
  async function bilanLigne(b, n, dit) {
    const g = K.garde, vrais = D.paniers.map((p, i) => dedans(n.v, p.iv) ? i : -1).filter(i => i >= 0), faux = [...dit].filter(i => !vrais.includes(i)), oubli = vrais.filter(i => !dit.has(i)); D.dit.clear(); viser();
    if (faux.length) { K.erreur({ t: n.t, txt: `${nb(n.t)} ∉ ${D.paniers[faux[0]].iv.texte}` }); oublier(n); D.paniers[faux[0]].refus.material.opacity = .85; await K.pause_(500); if (g !== K.garde) return; const iv = D.paniers[faux[0]].iv; apresMoi(); await K.video.intervalle(n.t, n.v, iv); if (g !== K.garde) return; return K.suite(.15); }
    [...dit].forEach(i => prendre(i, 'moi', b.parfait)); if (dit.size > 1) { pop(dit.size > 2 ? 'Triplé !' : 'Doublé !', K.L / 2, K.H * .3, '#ffd23f', 'grand'); if (dit.size > 2) K.succes('triple'); } K.juste(0); if (b.parfait) energie(1); if (n.revanche) revanche(V(n.v * S.PAS, 3, 0));
    if (oubli.length) { const iv = D.paniers[oubli[0]].iv; oublier(n); apresMoi(); await dire(`Bien visé. Mais {${n.t}} traverse aussi ${iv.texte}, et tu ne l’avais pas touché : ce panier-là t’échappe.`, 'Compris', 'neutre', K.guide()); if (g !== K.garde) return; } else apresMoi(); K.suite(.5);
  }

  // --- son tour
  const possibles = n => D.paniers.map((p, i) => (ligne() ? dedans(n.v, p.iv) : p.i >= n.ens) ? i : -1).filter(i => i >= 0), prix = i => D.a[i] === 'lui' ? (D.verrou[i] ? 0 : D.val[i] * .6) : D.val[i] * (D.a[i] === 'moi' ? (D.verrou[i] ? .8 : 2) : 1);
  // plus on avance dans le tournoi, plus l'adversaire tire de bons ballons
  function meilleurLui() { const evite = D.main.map(n => n.t), l = Array.from({ length: K.force() }, () => tirage(evite)), note = n => possibles(n).reduce((s, i) => ligne() ? s + prix(i) : Math.max(s, prix(i)), 0); return l.sort((a, b) => note(b) - note(a))[0]; }
  function tourLui() {
    D.phase = 'lui'; barre(); const n = D.lui, l = possibles(n), niv = K.niveau(), g = K.garde; D.lui = null; let vise, ment = false;
    if (D.bluff && n.ens > 0 && Math.random() < (D.bluffs === 0 && D.n > 1 ? 1 : .42)) { const f = [0, 1, 2, 3].filter(i => i < n.ens && i >= n.ens - 2); vise = f.sort((a, b) => prix(b) - prix(a))[Math.random() < .7 ? 0 : f.length - 1]; ment = true; D.bluffs++; } else { const m = [...l].sort((a, b) => prix(b) - prix(a)); vise = Math.random() < { tranquille: .55, normal: .2, costaud: 0 }[niv] ? alea(l) : m[0]; }
    $('prochain').hidden = true; D.coup = { n, vise, ment, l, e: 'dribble', t: 0, garde: g, contre: null }; K.ballonLui(n); if (D.bluff) { D.coup.e = 'annonce'; K.enDefense(place()); annoncer(); }
  }
  async function annoncer() {
    const c = D.coup, g = K.garde, T = K.P().tuto; $('defi').hidden = false; $('defiQ').innerHTML = mots(`« Je mets {${c.n.t}} dans ${UNI[c.vise]} ! »`); $('defiN').textContent = nom();
    if (!T.d4) { T.d4 = 1; await dire(`${nom()} annonce son tir, mais ce n’est pas toujours possible ! S’il raconte des histoires, contre-le : 50 points pour toi. Mais si tu te trompes, les 50 points sont pour lui.`, 'Compris'); if (g !== K.garde) return; }
  }
  function repondre(contre) { const c = D?.coup; if (!c || c.e !== 'annonce' || K.bloque()) return; c.contre = contre; c.e = 'dribble'; c.t = .5; $('defi').hidden = true; son.jouer('clic', .5); }
  function maj(dt) {
    if (!D) return; const c = D.coup; if (!c || c.garde !== K.garde || K.bloque()) return; const o = K.adversaire(), J = K.J;
    if (c.e === 'dribble') { c.t += dt; if (c.t > .75) { c.e = 'arme'; o.jouer('tir', { fondu: .15, vitesse: 1.15 }); } }
    else if (c.e === 'arme' && o.t >= .58 && K.tenir) { const b = c.b = K.tenir; K.tenir = null; const but = ligne() ? V(Math.max(-S.BOUT, Math.min(S.BOUT, c.n.v)) * S.PAS, 5.25, 0) : K.arrivee(D.paniers[c.vise]); Object.assign(b, { a: b.o.position.clone(), b: but, h: .7, s: 0, phase: 'vol', age: 0, n: c.n, fin: () => finLui(b) }); b.rot.set(9, 0, 0); K.volants.push(b); son.jouer('tir', .55); c.e = 'vol'; }
    else if (c.e === 'vol' && c.contre) { const r = .42 - c.b.s; if (!c.saut && r < .36) { c.saut = 1; J.jouer('tir', { fondu: .09, debut: Math.max(.1, .6 - r * 1.15), vitesse: 1.15 }); } J.o.position.y = .42 * Math.min(1, Math.max(0, 1 - Math.abs(r) / .36)); if (c.b.s >= .42) bloquer(c); }
    else if (c.e === 'fin' && J.o.position.y > 0) J.o.position.y = Math.max(0, J.o.position.y - dt * 2.2);
  }
  async function bloquer(c) {
    const b = c.b, g = K.garde; c.e = 'fin'; b.phase = 'libre'; b.fin = null; b.v.set(-1.2, 1.6, 4.4); son.jouer('arceau', .9, .6); K.secouer(.3); const [x, y] = ecran(b.o.position);
    if (c.ment) { pop('Contré !', x, y - 40, MOI, 'grand'); K.gagner(50, [x, y + 20]); K.juste(0); energie(1); K.compter('contres', 10, 'mur10'); return K.suite(.95); }
    pop('Faute !', x, y - 40, LUI, 'grand'); K.erreur(c.n, 1); await K.pause_(900); if (g !== K.garde) return; await K.video.ensemble(c.n, c.vise, true); if (g !== K.garde) return; pop('Lancer franc : +50 pour lui', K.L / 2, K.H * .3, LUI, 'phrase'); K.encaisser(0, 50); prendre(c.vise, 'lui', true); oublier(c.n); K.suite(1);
  }
  async function finLui(b) {
    const c = D.coup, p = D.paniers[c.vise], g = K.garde; c.e = 'fin'; b.phase = 'chute'; b.v.set(0, -2.5, 0);
    if (ligne()) { b.croise = D.paniers.map((q, i) => ({ y: q.o.position.y, fn: () => { if (c.l.includes(i)) { q.touche(); son.jouer('filet', .6, .8); prendre(i, 'lui'); } } })); return K.suite(1.35); }
    if (!c.ment) { b.panier = p; b.filets = 0; prendre(c.vise, 'lui', Math.random() < .12 * K.force()); if (D.bluff) { const [x, y] = ecran(p.o.position); pop('Bien lu', x, y + 50, '#fff'); K.juste(0); } return K.suite(1); }
    // il mentait et on l'a laissé faire : le panier recrache, mais il profite de la surprise
    b.phase = 'libre'; b.v.set(1.4, 3.2, 1.6); p.refus.material.opacity = .85; son.jouer('arceau', .7, .8); K.erreur(c.n, 1); const [x, y] = ecran(p.o.position); pop('Il t’a eu !', x, y - 30, LUI, 'grand'); await K.pause_(1000); if (g !== K.garde) return; await K.video.ensemble(c.n, c.vise, false); if (g !== K.garde) return;
    const i = c.l.sort((u, v) => prix(v) - prix(u))[0]; pop(mots(`Il reprend son ballon et marque dans ${UNI[D.paniers[i].i]}`), K.L / 2, K.H * .32, LUI, 'phrase'); K.encaisser(0, 50); prendre(i, 'lui', true); oublier(c.n); K.suite(1.2);
  }
  // --- fin du tour : chacun encaisse ses paniers
  function bilan() {
    D.phase = 'bilan'; barre(); let moi = 0, lui = 0; D.a.forEach((a, i) => { if (!a) return; const [x, y] = ecran(D.paniers[i].jeton.o.getWorldPosition(V(0, 0, 0))); setTimeout(() => D && pop('+' + D.val[i], x, y, a === 'moi' ? MOI : LUI, 'maths'), i * 90); if (a === 'moi') moi += D.val[i]; else lui += D.val[i]; D.paniers[i].eclat = .5; }); K.encaisser(moi, lui); if (moi) son.note(3); K.suite(1.1);
  }
  function encore() {   // appelé après chaque action : vrai tant que le tour n'est pas fini
    if (!D) return false; if (D.phase === 'bilan') { if (ligne() && D.n === D.moitie) { D.redessine = 1; } return false; }
    if (D.phase === 'attend') { if (D.double) { D.double = 0; monTour(); return true; } if (D.mur) { D.mur = 0; pop(`${nom()} ne passe pas !`, K.L / 2, K.H * .3, '#ffb21f', 'phrase'); bilan(); return true; } tourLui(); return true; }
    bilan(); return true;
  }
  const jeu = type => ({
    places: () => ({ o: place(), b: V(0, 3, 0) }),
    entree() { D = { type, n: 0, main: [null, null, null], sel: -1, dit: new Set(), lui: null, en: 1, revanche: [], bluffs: 0, bluff: K.bluff(), moitie: Math.ceil(K.tours() / 2), phase: 'attend' }; if (type === 'ligne') couloirs(); poser(); },
    sortie() { D = null; for (const i of ['main', 'prochain', 'defi']) $(i).hidden = true; },
    async tour() { D.n++; if (D.redessine) { D.redessine = 0; const g = K.garde; await dire('J’efface tout, et je redessine mes paniers. Tout est à reprendre !', 'Encore !', 'joie', 'noor'); if (g !== K.garde) return; D.paniers.forEach(p => p.retirer()); couloirs(); poser(); D.lui = null; D.revanche = []; D.main = [null, null, null]; son.jouer('feu', .5, 1.4); } monTour(); },
    maj, encore, reussi, rate, repondre, tirer: tirerLigne, barre, get etat() { return D; }, get monTour() { return !!D && D.phase === 'moi' && D.sel >= 0; }, get lui() { return !!D && (D.phase === 'lui'); },
    peut: () => D && D.phase === 'moi' && D.sel >= 0 && !K.bloque(),
    appui(x, y) { if (!this.peut()) return false; const p = K.plusProche(x, y); if (p) this.annonce(D.paniers.indexOf(p)); return false; },
    annonce(i) { if (!this.peut() || !D.paniers[i] || K.occupe) return; D.dit.has(i) ? D.dit.delete(i) : D.dit.add(i); son.jouer('clic', .5, 1.2); viser(); barre(); }, glisse() {}, lache() {}, choisir
  });
  function couloirs() { K.paniers = intervalles().map((iv, k) => S.couloir(iv, [4.95, 4.14, 3.33, 2.52][k], NEUTRE)); }
  $('bLaisse').onclick = () => repondre(false); $('bContrer').onclick = () => repondre(true);
  return { 6: jeu('tour'), 7: jeu('ligne') };
}
