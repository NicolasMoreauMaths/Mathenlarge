/* modes.js — Le train du jour : ce que l'élève fait dans chaque voyage.
   Chaque voyage donne : regle (trois phrases), plaque, poser(), accueil(), pret(), partir(), indice(n), solution(), bilan().
   J : ce que le jeu met à disposition (maquette, sons, messages), voir jeu.js. */
import { L, H, parcourir, voisines } from './moteur.js';
import { rencontre, reduire, enTexte, peut } from './voyages.js';
import { ICONES as I } from './icones.js';

export const fr = (a, b) => `<span class="fr"><u>${a}</u><s>${b}</s></span>`, nb = x => String(Math.round(x * 1000) / 1000).replace('.', ',').replace('-', '−');
const heure = m => { const k = Math.floor(m + 1e-6); return `${8 + Math.floor(k / 60)} h ${String(k % 60).padStart(2, '0')}`; }, pause = d => new Promise(r => setTimeout(r, d * 1000));
const pl = (n, s) => `${nb(n)} ${s}${n > 1 ? 's' : ''}`;

export function etiquette(g) {
  if (g.k === '+') return [`+${g.n}`, 'montent']; if (g.k === '-') return [`−${g.n}`, 'descendent']; if (g.k === '*') return [`× ${g.n}`, g.n === 2 ? 'le double' : g.n === 3 ? 'le triple' : 'quatre fois plus'];
  if (g.k === 'd') return [fr(g.a, g.b), g.a > 1 ? 'descendent' : 'descend']; if (g.k === 'p') return [`${g.n} %`, 'descendent']; if (g.k === 'cache') return ['?', 'gare cachée']; return [`${g.n > 0 ? '+' : '−'}${Math.abs(g.n)} %`, 'de voyageurs'];
}
function calcul(h) { // le calcul posé, comme on l'écrirait au cahier
  const { g, avant: v, apres: w } = h; if (g.k === '+') return [`${v} + ${g.n}`, w]; if (g.k === '-') return [`${v} − ${g.n}`, h.rate ? null : w]; if (g.k === '*') return [`${v} × ${g.n}`, w];
  const p = g.k === 'd' ? v * g.a / g.b : v * Math.abs(g.n) / 100, dit = g.k === 'd' ? `${fr(g.a, g.b)} de ${v}` : `${Math.abs(g.n)} % de ${v}`, ent = Math.abs(p - Math.round(p)) < 1e-9, q = Math.round(p * 100) / 100;
  return ent ? [`${v} ${g.k === 'e' && g.n > 0 ? '+' : '−'} ${nb(p)}`, w, `${dit} = ${nb(p)}`] : ['', null, `${dit} ${Math.abs(p - q) < 1e-9 ? '=' : '≈'} ${nb(q)}`];
}
const ligneCalcul = (J, h) => { const [a, r, d] = calcul(h); J.ligne((d ? `<small>${d}</small>` : '') + (a ? `<b>${a}${r === null ? '' : ' = ' + r}</b>` : '')); };
const suite = (E, R) => `<div class="calcul"><span>${E.depart}</span>${R.map(h => { const [a] = etiquette(h.g); return `<em>${a}${h.g.k === 'd' || h.g.k === 'p' ? '&nbsp;en moins' : ''}</em><i>${I.fleche}</i><span>${h.apres}</span>`; }).join('')}</div>`;

/* Le train roule sur la maquette et s'arrête à chaque gare */
async function rouler(J, chemin, H) {
  const { sc, Son } = J; sc.remettre(); Son.jouer('sifflet', .5); let bruit = Son.jouer('vapeur', .6, true); await sc.attendre(.35);
  const fin = await sc.rouler(chemin, { gare: async (i, c) => {
    const h = H[i]; bruit && bruit.stop(); J.ici(c, true); J.journal(); if (h.ligne) J.ligne(h.ligne); else ligneCalcul(J, h);
    if (h.rate) { Son.jouer('faux', .8); await sc.attendre(.5); return false; }
    await sc.bouger(c, h.apres > h.avant); J.compte(h.apres); Son.jouer('juste', .35); await sc.attendre(.25); J.ici(c, false); bruit = Son.jouer('vapeur', .6, true); return true; } });
  bruit && bruit.stop(); return fin;
}

/* ── Lundi : tracer la voie · Samedi : le train bondé ── */
function voie(J) {
  const { E, sc, Son } = J, max = E.type === 'record'; let C = [E.a], tire = null, mur = 0, best = 0;
  const fini = () => C[C.length - 1] === E.b;
  function change(N) {
    if (N.length === C.length && N.every((c, i) => c === C[i])) return; const plus = N.length > C.length, avantG = C.some(c => E.gares[c]), avantF = fini(); C = N; sc.tracer(C); Son.jouer(plus ? 'pose' : 'prend', .55); J.compte(E.depart, true); J.bouge();
    if (J.libre()) return; const g = C.find(c => E.gares[c]), f = fini();
    if (f && !avantF) J.dire(max ? `Calcule avant de partir : ton train arrivera-t-il avec <b>${E.seuil} voyageurs ou plus</b> ?` : J.connu ? 'Calcule avant de partir : combien de voyageurs à l’arrivée ?' : `Calcule, dans l’ordre des gares, combien de voyageurs arriveront. Il en faut <b>exactement ${E.arrivee}</b>.`);
    else if (!f && avantF) J.dire(M.accueil()); else if (!J.connu && g !== undefined && !avantG) { const x = E.gares[g]; J.dire(({ '+': `À cette gare, <b>${x.n} voyageurs montent</b>.`, '-': `À cette gare, <b>${x.n} voyageurs descendent</b>.`, '*': `À cette gare, le nombre de voyageurs est <b>multiplié par ${x.n}</b>.`, d: `À cette gare, <b>${x.a === 1 && x.b === 2 ? 'la moitié' : `${x.a}/${x.b}`} des voyageurs ${x.a > 1 ? 'descendent' : 'descend'}</b>.`, p: `À cette gare, <b>${x.n} % des voyageurs descendent</b>.`, e: `À cette gare, le nombre de voyageurs <b>${x.n > 0 ? 'augmente' : 'diminue'} de ${Math.abs(x.n)} %</b>.` })[x.k] + ' Une gare à côté de la voie ne compte pas.'); }
  }
  function vers(c) { // prolonger, ou revenir en arrière
    if (c < 0) return; const i = C.indexOf(c), der = C[C.length - 1]; if (i >= 0) { if (i < C.length - 1) change(C.slice(0, i + 1)); return; }
    if (der === E.b || !voisines(der, c)) return; if (E.obstacles.some(o => o.c === c)) { if (Date.now() - mur > 400) { mur = Date.now(); Son.jouer('faux', .35); } return; } change([...C, c]);
  }
  const M = {
    regle: max ? ['Trace la voie jusqu’à l’arrivée.', 'L’ordre des gares change tout.', `Arrive avec ${E.seuil} voyageurs ou plus.`] : ['Trace la voie jusqu’à l’arrivée.', 'Chaque gare traversée change le nombre de voyageurs.', 'Arrive avec le nombre exact.'],
    plaque: `<div><small>Au départ</small><b>${E.depart}</b></div><i>${I.fleche}</i><div><small>${max ? 'À battre' : 'À l’arrivée'}</small><b>${max ? E.seuil : E.arrivee}</b></div>`,
    dit: `Le train part avec ${E.depart} voyageurs. Il doit arriver avec ${max ? `${E.seuil} voyageurs ou plus` : `${E.arrivee} voyageurs`}.`,
    poser() { Object.keys(E.gares).forEach(k => { const [a, b] = etiquette(E.gares[k]); J.poserEt(k, `<b>${a}</b>${b}`, '', () => sc.ecran(+k, .42)); }); J.poserEt(E.b, max ? '<b>arrivée</b>' : `<b>${E.arrivee}</b>à l’arrivée`, 'bout', () => sc.ecran(E.b, .42)); J.compte(E.depart, true); sc.tracer(C); },
    accueil: () => J.connu ? (max ? `Trace une voie pour arriver avec <b>${E.seuil} voyageurs ou plus</b>.` : `Trace une voie pour arriver avec <b>${E.arrivee} voyageurs</b>.`) : 'Pose le doigt sur la case du train et <b>trace la voie</b> jusqu’à l’arrivée.',
    encore: max ? 'Tu peux encore chercher mieux.' : 'Tu peux encore chercher un autre trajet.',
    pret: fini, sur: () => new Set(C), peutEffacer: () => C.length > 1, effacer() { change([E.a]); },
    bas(e) { tire = [e.clientX, e.clientY]; const c = sc.viser(...tire); if (c === -1) return; if (C.includes(c)) { if (c !== C[C.length - 1] && !(c === E.a && C.length > 1 && fini())) vers(c); } else vers(c); },
    glisse(e) { if (!tire) return; const [x, y] = tire, n = Math.max(1, Math.ceil(Math.hypot(e.clientX - x, e.clientY - y) / 7)); for (let i = 1; i <= n; i++) vers(sc.viser(x + (e.clientX - x) * i / n, y + (e.clientY - y) * i / n)); tire = [e.clientX, e.clientY]; },
    leve() { tire = null; },
    touche(k) { const D = sc.debout() ? { ArrowDown: 1, ArrowUp: -1, ArrowLeft: L, ArrowRight: -L } : { ArrowRight: 1, ArrowLeft: -1, ArrowDown: L, ArrowUp: -L }; if (D[k]) { const der = C[C.length - 1], c = der + D[k]; if (c >= 0 && c < L * H && voisines(der, c)) vers(c); return true; } if (k === 'Backspace' && C.length > 1) { change(C.slice(0, -1)); return true; } },
    async partir() {
      const R = parcourir(E, C), fin = await rouler(J, C, R.H); if (fin === 'stop') return null; const h = R.H[R.H.length - 1];
      if (fin === 'arrive' && (max ? R.v >= E.seuil : R.v === E.arrivee)) { best = R.v; return { ok: true, fete: E.b, texte: max ? R.v === E.max ? `${R.v} voyageurs : on ne peut pas faire mieux !` : `${R.v} voyageurs : objectif atteint !` : `${R.v} voyageurs à l’arrivée : c’est le bon nombre !`, dire: max ? R.v === E.max ? 'C’est le meilleur trajet possible.' : 'Il existe un trajet encore meilleur.' : 'Ce trajet marche aussi.' }; }
      let t; if (R.rate === 'partage') { const p = h.g.k === 'd' ? h.avant * h.g.a / h.g.b : h.avant * Math.abs(h.g.n) / 100; t = `On ne peut pas faire ${h.g.k === 'e' && h.g.n > 0 ? 'monter' : 'descendre'} ${nb(Math.round(p * 100) / 100)} voyageurs : il faut un nombre entier. Le train reste à quai.`; }
      else if (R.rate === 'vide') t = `${h.g.n} voyageurs doivent descendre, mais il n’y en a que ${h.avant}. Le train reste à quai.`;
      else if (max) t = `${pl(R.v, 'voyageur')} à l’arrivée. Il en fallait au moins ${E.seuil}.`; else t = `${pl(R.v, 'voyageur')} à l’arrivée. Il en fallait ${E.arrivee} : ${Math.abs(R.v - E.arrivee)} de ${R.v > E.arrivee ? 'trop' : 'moins'}.`;
      const de = R.H.find((x, i) => x.g.k === 'e' && R.H.some((y, j) => j > i && y.g.k === 'e' && y.g.n === -x.g.n)); if (de && !R.rate) t += ` Attention : −${Math.abs(de.g.n)} % puis +${Math.abs(de.g.n)} % ne ramène pas au nombre de départ, car le 2e pourcentage se calcule sur un autre nombre.`;
      return { ok: false, texte: t, dire: R.H.length ? 'Regarde les calculs, puis change la voie.' : 'Aucune gare sur ta voie : le nombre de voyageurs n’a pas changé.' };
    },
    ranger() { sc.garer(); sc.remettre(); },
    indice(n) { const G = E.solution.filter(c => E.gares[c]); if (n === 1) return [max ? `Le meilleur trajet passe par <b>${G.length} gares</b>. Une gare qui multiplie rapporte plus quand le train est déjà plein.` : `Un trajet juste passe par <b>${G.length} gares</b>.`]; const k = Math.min(n - 2, G.length - 2), c = G[Math.max(0, k)]; J.montrer(c); const [a] = etiquette(E.gares[c]); return [k > 0 ? `La ${k + 1}e gare est <b>${a}</b>.` : `La première gare est <b>${a}</b>.`, k >= G.length - 2]; },
    async solution() { C = [E.a]; sc.tracer(C); for (let i = 2; i <= E.solution.length; i++) { C = E.solution.slice(0, i); sc.tracer(C); Son.jouer('pose', .5); await pause(.09); } J.bouge(); const R = parcourir(E, C), fin = await rouler(J, C, R.H); return fin === 'stop' ? null : `${R.v} voyageurs à l’arrivée.`; },
    bilan: () => suite(E, parcourir(E, C).H) + (max && best < E.max ? '<p>Il existe un trajet encore meilleur. Sauras-tu le trouver ?</p>' : ''), change, get C() { return C; }, resoudre() { change(E.solution); }
  };
  return M;
}

/* ── Mardi : le croisement ── */
function croisement(J) {
  const { E, sc, Son } = J, t3 = E.p !== undefined, mn = v => v[1] === 60 ? `${v[0]} km/h` : `${v[0]} km en ${v[1]} min`, max = t3 ? E.D - 1 : 90; let x = t3 ? Math.round(E.D / 2) : 0, bouge = false, tire = false;
  const evite = () => { if (t3) { sc.poserEvitement(x); J.placer(); } };
  function regler(v, son = true) { v = Math.max(t3 ? Math.ceil(.16 * E.D) : 0, Math.min(t3 ? Math.floor(.84 * E.D) : max, v)); if (v === x && bouge) return; x = v; bouge = true; evite(); sc.placerDeux(0, E.D); if (son) Son.jouer('pose', .4); ecrire(); J.bouge(); if (!J.libre()) J.dire(t3 ? 'Où les deux trains se croiseront-ils ? <b>Calcule avant de partir.</b>' : 'À cette heure-là, où croiseras-tu l’autre train ? <b>Calcule avant de partir.</b>'); }
  const ecrire = () => { const o = J.outils.querySelector('output'); if (o) o.innerHTML = t3 ? `km ${x}` : heure(x); const e = J.et.evite; if (e) e.firstChild.textContent = `km ${x}`; };
  const lignes = (r, tA) => { const l = []; if (t3) { l.push(`<small>À ${heure(E.t)}, ton train a roulé ${E.t - E.tA} min</small><b>${E.A[0]} × ${E.t - E.tA} ÷ 60 = ${E.p} km</b>`, `<small>L’autre a roulé ${E.t - E.tB} min</small><b>${E.B[0]} × ${E.t - E.tB} ÷ 60 = ${E.D - E.p} km</b>`, `<small>Ensemble, ils ont couvert la ligne</small><b>${E.p} + ${E.D - E.p} = ${E.D} km</b>`); } else { const k = E.loops[E.bon], a = k * E.A[1] / E.A[0], b = (E.D - k) * E.B[1] / E.B[0]; l.push(`<small>L’autre train fait ${E.D - k} km en ${nb(b)} min</small><b>Il est au km ${k} à ${heure(E.tB + b)}</b>`, `<small>Ton train fait ${k} km en ${nb(a)} min</small><b>Départ à ${heure(E.dep)}</b>`, `<small>${E.D} km en ${nb(E.D * E.A[1] / E.A[0])} min</small><b>Arrivée à ${heure(E.dep + E.D * E.A[1] / E.A[0])}</b>`); } return l; };
  async function aller() { const tA = t3 ? E.tA : x, r = rencontre(E, x); J.compte(heure(0), true); Son.jouer('sifflet', .5); const b = Son.jouer('vapeur', .6, true); const fin = await sc.croiser(r, tA, m => J.compte(heure(m), true)); b && b.stop(); return [r, fin]; }
  return {
    regle: t3 ? ['Il n’y a qu’une seule voie pour deux trains.', 'Place la voie d’évitement là où ils se croisent.', 'Chaque train garde la même vitesse.'] : ['Il n’y a qu’une seule voie pour deux trains.', 'Choisis ton heure de départ pour croiser l’autre sur une voie d’évitement.', `Arrive à ${heure(E.lim)} au plus tard.`],
    plaque: t3 ? `<div><small>Longueur de la ligne</small><b>${E.D} km</b></div>` : `<div><small>Ligne</small><b>${E.D} km</b></div><div><small>Arriver au plus tard</small><b>${heure(E.lim)}</b></div>`,
    dit: `La ligne fait ${E.D} km. Ton train : ${mn(E.A)}${t3 ? `, il part à ${heure(E.tA)}` : ''}. L’autre train : ${mn(E.B)}, il part à ${heure(E.tB)}.`,
    outils: `<div class="regler"><button type="button" data-d="-5" aria-label="5 de moins">−5</button><button type="button" data-d="-1" aria-label="1 de moins">−1</button><div><small>${t3 ? 'Voie d’évitement' : 'Départ de ton train'}</small><output></output></div><button type="button" data-d="1" aria-label="1 de plus">+1</button><button type="button" data-d="5" aria-label="5 de plus">+5</button></div>`,
    poser() {
      J.poserEt('moi', `<b>${mn(E.A)}</b>ton train${t3 ? `, ${heure(E.tA)}` : ''}`, 'sur fixe', () => sc.ecranXZ(-3.2, .5, -.75)); J.poserEt('lui', `<b>${mn(E.B)}</b>départ à ${heure(E.tB)}`, 'bout', () => sc.ecranXZ(3.2, .5, -.75));
      (t3 ? [0] : E.loops).forEach(k => J.poserEt(t3 ? 'evite' : 'k' + k, `<b>km ${t3 ? x : k}</b>évitement`, '', () => sc.ecranXZ(sc.xDe(t3 ? x : k), .1, 1.25))); evite(); sc.placerDeux(0, E.D); J.compte('', true); ecrire();
    },
    compteA: () => sc.ecranXZ(0, .1, -1.15),
    accueil: () => t3 ? 'Fais glisser la <b>voie d’évitement</b> là où les trains se croiseront.' : 'Une seule voie : les trains ne peuvent se croiser que sur une <b>voie d’évitement</b>. À quelle heure pars-tu ?',
    encore: 'Tu peux encore essayer d’autres réglages.', pret: () => bouge, peutEffacer: () => bouge && x !== 0, effacer() { bouge = false; x = t3 ? Math.round(E.D / 2) : 0; evite(); sc.placerDeux(0, E.D); J.compte('', true); ecrire(); J.bouge(); J.dire(this.accueil()); },
    clicOutil(b) { if (b.dataset.d) regler(x + +b.dataset.d); },
    bas(e) { if (!t3) return; const p = sc.viser(e.clientX, e.clientY, true); if (Math.abs(p[1]) < 1.6) { tire = true; regler(Math.round(sc.kmDe(p[0])), false); } }, glisse(e) { if (tire) regler(Math.round(sc.kmDe(sc.viser(e.clientX, e.clientY, true)[0])), false); }, leve() { if (tire) Son.jouer('pose', .4); tire = false; },
    touche(k) { const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 5, PageDown: -5 }[k]; if (d) { regler(x + d); return true; } },
    async partir() {
      const [r] = await aller(), tA = t3 ? E.tA : x, k = Math.round(r.km * 10) / 10;
      if (r.ok) { lignes().forEach(J.ligne); return { ok: true, texte: t3 ? `Croisement parfait au km ${E.p}, à ${heure(E.t)} !` : `Croisement parfait au km ${E.loops[r.i]}, à ${heure(r.t)} !`, dire: 'Les deux trains sont passés.' }; }
      if (r.tard) return { ok: false, texte: `Le croisement se passe bien, mais ton train arrive à ${heure(r.arr)}. Il fallait arriver à ${heure(E.lim)} au plus tard.`, dire: 'Essaie l’autre voie d’évitement.' };
      if (!t3 && r.km === 0) return { ok: false, texte: `L’autre train est arrivé à ta gare à ${heure(r.t)}, avant ton départ. Tu arriverais trop tard.`, dire: 'Pars plus tôt.' };
      return { ok: false, texte: `Nez à nez ! Les trains se rencontrent vers ${heure(r.t)}, près du km ${nb(Math.round(k))}, sur la voie unique.`, dire: t3 ? 'Calcule la distance de chaque train à une même heure.' : 'Choisis une voie d’évitement, puis calcule à quelle heure l’autre train y passe.' };
    },
    ranger() { sc.placerDeux(0, E.D); J.compte('', true); },
    indice(n) { if (t3) return n === 1 ? ['Appelle <b>t</b> le temps en minutes depuis 8 h. Les deux distances parcourues font ensemble la longueur de la ligne.'] : [`Ils se croisent à <b>${heure(E.t)}</b>.`, true]; const k = E.loops[E.bon]; if (n === 1) { J.montrer('k' + k); return [`Vise la voie d’évitement du <b>km ${k}</b> : avec l’autre, tu ${E.autre < 0 ? 'devrais partir avant 8 h' : 'arriverais trop tard'}.`]; } return [`L’autre train y passe à <b>${heure(E.tB + (E.D - k) * E.B[1] / E.B[0])}</b>.`, true]; },
    async solution() { x = t3 ? E.p : E.dep; bouge = true; evite(); sc.placerDeux(0, E.D); ecrire(); await aller(); J.journal(); lignes().forEach(J.ligne); return t3 ? `Ils se croisent au km ${E.p}.` : `Il fallait partir à ${heure(E.dep)}.`; },
    bilan: () => `<ul class="lignes">${lignes().map(l => `<li>${l}</li>`).join('')}</ul>`, resoudre() { regler(t3 ? E.p : E.dep); }, rater() { regler(t3 ? E.p + 6 : E.dep + 4); }
  };
}

/* ── Mercredi : le pont ── */
function pont(J) {
  const { E, sc, Son } = J, frac = E.classe === '5e' || E.classe === '4e', r = E.releve; let P = [];
  const val = n => { if (!frac) return nb(n / E.u); const [a, b] = reduire(n, E.u); return b === 1 ? String(a) : fr(a, b); }, meme = n => fr(n, E.u), somme = () => P.reduce((s, j) => s + E.P[j], 0);
  const figure = () => { // le relevé : un vrai schéma de géométrie, à l'échelle libre
    return `<figure class="releve"><svg viewBox="-16 0 234 150" role="img" aria-label="O est sur la rive. A, O, C sont alignés. B, O, D aussi. AB et CD sont parallèles. OA = ${nb(r.OA)} m, OC = ${nb(r.OC)} m, CD = ${nb(r.CD)} m."><path class="eau" d="M178 8h40v134h-40z"/><path d="M178 8L36 104V62.8L178 142z"/><path class="fort" d="M178 8v134M36 62.8V104"/><g><text x="186" y="18">A</text><text x="186" y="142">B</text><text x="88" y="68">O</text><text x="22" y="110">C</text><text x="22" y="62">D</text></g><g class="v"><text x="112" y="36">${nb(r.OA)}</text><text x="52" y="110">${nb(r.OC)}</text><text x="20" y="87" text-anchor="end">${nb(r.CD)}</text><text x="186" y="80">?</text></g></svg></figure>`; };
  const maj = () => { J.outils.querySelectorAll('[data-p]').forEach(b => b.setAttribute('aria-pressed', P.includes(+b.dataset.p))); };
  const prendre = j => { const i = P.indexOf(j); if (i >= 0) { P.splice(i, 1); Son.jouer('prend', .5); } else { P.push(j); Son.jouer('pose', .5); } sc.retirer(); maj(); J.bouge(); if (!J.libre()) J.dire(P.length ? 'Additionne les poutres choisies : <b>la somme fait-elle la largeur ?</b>' : M.accueil()); };
  const total = () => P.map(j => val(E.P[j])).join(' + ');
  async function construire() { let s = 0; J.journal(); await sc.poutres(P.map(j => E.P[j] / E.G), i => { s += E.P[P[i]]; Son.jouer('pose', .8); J.ligne(i ? `<b>${val(s - E.P[P[i]])} + ${val(E.P[P[i]])} = ${val(s)}</b>` : `<b>${val(s)}</b>`); }); return s; }
  const passe = async () => { const c = []; for (let k = E.a; k <= E.b; k++) c.push(k); return rouler(J, c, []); };
  const egalite = () => (r ? `<li><small>Thalès : AB ÷ CD = OA ÷ OC</small><b>AB = ${nb(r.CD)} × ${nb(r.OA)} ÷ ${nb(r.OC)} = ${nb(E.G / 10)} m</b></li>` : '') + `<li>${frac ? `<small>${E.sol.map(j => meme(E.P[j])).join(' + ')} = ${meme(E.G)}</small>` : ''}<b>${E.sol.map(j => val(E.P[j])).join(' + ')} = ${val(E.G)}</b></li>`;
  const M = {
    regle: [r ? 'Calcule la largeur de la rivière avec le relevé : (AB) et (CD) sont parallèles.' : 'Le pont est cassé : il faut le refaire.', 'Choisis des poutres à mettre bout à bout.', 'Leur somme doit faire exactement la largeur.'],
    plaque: `<div><small>Largeur de la rivière</small><b>${r ? 'AB = ?' : val(E.G) + ' m'}</b></div>`, dit: r ? `Largeur de la rivière à calculer avec Thalès : OA ${nb(r.OA)}, OC ${nb(r.OC)}, CD ${nb(r.CD)}.` : `La rivière a une largeur de ${frac ? reduire(E.G, E.u).join(' sur ') : nb(E.G / E.u)} mètres.`,
    outils: (r ? figure() : '') + `<div class="poutres" role="group" aria-label="Les poutres, en mètres">${E.P.map((n, j) => `<button type="button" data-p="${j}" aria-pressed="false" aria-label="Poutre de ${frac ? reduire(n, E.u).join(' sur ') : nb(n / E.u)} mètres"><b>${val(n)}</b>m</button>`).join('')}</div>`,
    poser() { J.compte('', true); J.poserEt('large', r ? '<b>AB</b>' : `<b>${val(E.G)}</b>mètres`, 'bout', () => sc.ecranXZ(0, 0, -1.1)); }, compteA: () => null,
    accueil: () => r ? 'Calcule <b>AB</b>, la largeur de la rivière, puis choisis les poutres qui font cette longueur.' : 'Choisis les poutres qui, <b>mises bout à bout</b>, font exactement la largeur de la rivière.',
    encore: 'Tu peux encore essayer d’autres poutres.', pret: () => P.length > 0, peutEffacer: () => P.length > 0, effacer() { P = []; sc.retirer(); maj(); J.bouge(); },
    clicOutil(b) { if (b.dataset.p) prendre(+b.dataset.p); },
    async partir() {
      const s = await construire(); if (s === E.G) { await passe(); return { ok: true, texte: `${val(E.G)} m : le pont tient et le train passe !`, dire: 'Le pont est réparé.' }; }
      Son.jouer('faux', .8); const e = Math.abs(s - E.G); return { ok: false, texte: r ? `Le pont est trop ${s > E.G ? 'long' : 'court'}.` : `Le pont est trop ${s > E.G ? 'long' : 'court'} de ${val(e)} m.`, dire: s > E.G ? 'La dernière poutre ne rentre pas.' : 'Le train ne peut pas passer.' };
    },
    ranger() { sc.garer(); },
    indice(n) { if (r) return n === 1 ? ['Les droites (AC) et (BD) se coupent en O. Le théorème de Thalès donne <b>AB ÷ CD = OA ÷ OC</b>.'] : [`La largeur est <b>${nb(E.G / 10)} m</b>.`, true]; if (n === 1) return [frac ? `Mets toutes les fractions sur <b>${E.u}</b>.` : `Il faut <b>${E.sol.length} poutres</b>.`]; if (n === 2) return [`La poutre de <b>${val(E.P[E.sol[0]])}</b> m sert.`, true]; return ['', true]; },
    async solution() { P = E.sol.slice(); maj(); await construire(); await passe(); return r ? `AB = ${nb(r.CD)} × ${nb(r.OA)} ÷ ${nb(r.OC)} = ${nb(E.G / 10)} m.` : `${total()} = ${val(E.G)}`; },
    bilan: () => `<ul class="lignes">${egalite()}</ul>`, resoudre() { P = E.sol.slice(); maj(); J.bouge(); }, rater() { P = [0, 1]; maj(); J.bouge(); }
  };
  return M;
}

/* ── Jeudi : le triage ── */
function triage(J) {
  const { E, sc, Son } = J, n = E.W.length, debut = () => [E.W.map((_, i) => i), [], [], []], sens = E.baisse ? ['grand', 'petit'] : ['petit', 'grand']; let S = debut(), passe = [], choisi = null, occupe = false;
  const ecrit = w => w.f ? (w.f[0] < 0 ? '−' : '') + fr(Math.abs(w.f[0]), w.f[1]) : w.r ? `√<span class="rac">${w.r}</span>` : w.m !== undefined ? `${nb(w.m)} × 10<sup>${nb(w.e)}</sup>` : enTexte(w);
  const LIEU = ['arrivee', 'garage1', 'garage2', 'depart'], RANGEES = [0, 1, 2, 4], voieDe = (x, y) => { const k = RANGEES.indexOf(y); return k === 1 || k === 2 ? (x >= 3 ? k : -1) : k; };
  function marque() { E.W.forEach((_, w) => { const k = S.findIndex(v => v.includes(w)), e = J.et['w' + w]; e.classList.toggle('sur', k === choisi && S[k][S[k].length - 1] === w); e.classList.toggle('passif', S[k][S[k].length - 1] !== w && k !== 3); e.classList.toggle('mis', k === 3); }); [1, 2, 3].forEach(k => J.et[LIEU[k]].classList.toggle('cible', choisi !== null && peut(E, S, choisi, k))); }
  async function aller(de, a) { if (!peut(E, S, de, a) || occupe) return false; occupe = true; choisi = null; passe.push(S.map(v => v.slice())); const w = S[de].pop(), i = S[de].length; S[a].push(w); marque(); Son.jouer('prend', .5); J.bouge(); await sc.manoeuvre(w, de, i, a, S[a].length - 1); Son.jouer('pose', .6); occupe = false; J.bouge(); if (!J.libre()) J.dire(S[3].length === n ? 'Relis ton train wagon par wagon, puis fais-le partir.' : S[0].length + S[1].length + S[2].length === n && !J.connu ? 'Un wagon garé bloque celui qui est derrière lui.' : a === 3 ? `Wagon ${S[3].length} sur ${n} accroché.` : 'Wagon garé.'); return true; }
  const clic = k => { if (occupe || k < 0) return; if (choisi === null || k === choisi) { if (k === 3) return; choisi = choisi === k ? null : S[k].length ? k : null; if (choisi !== null) { Son.jouer('prend', .4); J.dire('Touche la voie où tu veux l’envoyer.'); } marque(); } else if (peut(E, S, choisi, k)) aller(choisi, k); else if (k !== 3 && S[k].length) { choisi = k; marque(); } else Son.jouer('faux', .4); };
  const juste = () => E.rang.map((r, w) => [r, w]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  const file = () => `<div class="calcul">${juste().map((w, i) => `${i ? `<i class="op">${E.baisse ? '&gt;' : '&lt;'}</i>` : ''}<span>${ecrit(E.W[w])}</span>`).join('')}</div>`;
  let bas = null;
  return {
    regle: [`Range les wagons du plus ${sens[0]} au plus ${sens[1]}, en partant de la locomotive.`, 'On ne déplace que le wagon le plus proche du virage.', 'Chaque voie de garage a deux places.'],
    plaque: `<div><small>Derrière la locomotive</small><b><span>du plus ${sens[0]}</span> <span>au plus ${sens[1]}</span></b></div>`, dit: `Range les wagons du plus ${sens[0]} au plus ${sens[1]}. Wagons de gauche à droite : ${E.W.map(enTexte).join(' ; ')}.`, classePlaque: 'longue',
    nomEffacer: 'Annuler',
    poser() { J.compte('', true); E.W.forEach((w, i) => J.poserEt('w' + i, `<b>${ecrit(w)}</b>`, 'wagon', () => sc.ouWagon(i))); J.poserEt('garage1', 'garage', 'lieu', () => sc.ecranXZ(-.35, .1, -1)); J.poserEt('garage2', 'garage', 'lieu', () => sc.ecranXZ(-.35, .1, 0)); J.poserEt('depart', 'départ', 'lieu', () => sc.ecranXZ(-3.9, .1, 1.35)); sc.ranger(S); marque(); }, compteA: () => null,
    accueil: () => J.connu ? `Forme le train <b>du plus ${sens[0]} au plus ${sens[1]}</b>.` : `Touche le wagon le plus proche du virage, puis la voie où l’envoyer. Le <b>plus ${sens[0]}</b> se met juste derrière la locomotive.`,
    encore: 'Tu peux encore refaire le train.', pret: () => S[3].length === n && !occupe, peutEffacer: () => passe.length > 0 && !occupe, effacer() { S = passe.pop(); choisi = null; sc.ranger(S); marque(); J.bouge(); Son.jouer('prend', .5); },
    bas(e) { const p = sc.viser(e.clientX, e.clientY, true), x = Math.round(p[0] + 3), y = Math.round(p[1] + 2); bas = [x > 7 || x < -1 ? -1 : voieDe(x, y), e.clientX, e.clientY]; if (bas[0] === choisi && choisi !== null || bas[0] < 0) return; clic(bas[0]); },
    leve(e) { if (!bas || !e.clientX) { bas = null; return; } if (Math.hypot(e.clientX - bas[1], e.clientY - bas[2]) > 24 && choisi !== null && choisi === bas[0]) { const p = sc.viser(e.clientX, e.clientY, true), k = voieDe(Math.round(p[0] + 3), Math.round(p[1] + 2)); if (k >= 0 && k !== choisi) clic(k); } bas = null; }, glisse() {},
    touche(k) { const i = '1234'.indexOf(k); if (i >= 0 && k) { clic(i); return true; } if (k === 'Backspace' && this.peutEffacer()) { this.effacer(); return true; } },
    async partir() {
      choisi = null; marque(); const o = S[3].map(w => E.rang[w]), i = o.findIndex((r, k) => k && r < o[k - 1]); if (i < 0) { Son.jouer('sifflet', .5); const b = Son.jouer('vapeur', .6, true); J.cacherEt(true); await sc.convoiPart(S[3]); b && b.stop(); return { ok: true, texte: 'Tous les wagons sont dans l’ordre : le train part !', dire: 'Le train est parti dans l’ordre.' }; }
      const a = E.W[S[3][i - 1]], b = E.W[S[3][i]]; J.journal(); J.ligne(`<small>Derrière ${ecrit(a)}, tu as mis ${ecrit(b)}</small><b>${ecrit(a)} ${E.baisse ? '&lt;' : '&gt;'} ${ecrit(b)}</b>`); await sc.attendre(.6); return { ok: false, texte: `Ces deux wagons sont dans le mauvais ordre.`, dire: 'Compare encore les nombres, puis refais le train.' };
    },
    ranger() { J.cacherEt(false); S = debut(); passe = []; choisi = null; sc.ranger(S); marque(); },
    indice(k) { const w = juste(), dit = ['Le wagon de tête', 'Le 2e wagon', 'Le 3e wagon'][k - 1]; J.montrer('w' + w[k - 1]); return [`${dit} est <b>${ecrit(E.W[w[k - 1]])}</b>.`, k >= 3]; },
    async solution() { J.cacherEt(false); S = debut(); passe = []; sc.ranger(S); marque(); for (const [d, a] of E.sol) { await aller(d, a); await pause(.1); } await pause(.6); return `Du plus ${sens[0]} au plus ${sens[1]} : ${juste().map(w => ecrit(E.W[w])).join(' ; ')}`; },
    bilan: file, async resoudre() { for (const [d, a] of E.sol) await aller(d, a); }, async rater() { while (S[0].length) await aller(0, 3); }, clic, get S() { return S; }
  };
}

/* ── Vendredi : le tunnel ── */
function tunnel(J) {
  const { E, sc, Son } = J, c6 = E.classe === '6e', G = Object.keys(E.gares).map(Number).sort((a, b) => a - b); let x = null; const vus = E.vus.map(v => v.slice());
  const ecrire = () => { J.outils.querySelector('.vus').innerHTML = `<tr><th>entrés</th>${vus.map(v => `<td>${v[0]}</td>`).join('')}</tr><tr><th>sortis</th>${vus.map(v => `<td>${v[1] === null ? '–' : v[1]}</td>`).join('')}</tr>`; }, champ = () => J.outils.querySelector('input');
  const regler = (v, net = true) => { x = Number.isFinite(v) ? Math.max(1, Math.min(199, Math.round(v))) : null; if (net) champ().value = x === null ? '' : x; J.compte(x === null ? '?' : x, true); J.bouge(); if (!J.libre() && x !== null) J.dire(`Si ${pl(x, 'voyageur')} ${x > 1 ? 'partent' : 'part'}, combien sortiront du train à la fin ? <b>Calcule avant de partir.</b>`); };
  const op = () => E.m !== 1 ? (E.den > 1 ? `${E.classe === '3e' && E.p ? `f(x) = ${fr(Math.round(E.m * E.den), E.den)} x ${E.p > 0 ? '+' : '−'} ${Math.abs(E.p)}` : ''}` : E.p ? `le nombre est multiplié par ${E.m}, puis on ${E.p > 0 ? 'ajoute' : 'enlève'} ${Math.abs(E.p)}` : `le nombre est multiplié par ${E.m}`) : `${E.p} voyageurs montent`;
  const etapes = v => { const H = []; let q = v; G.forEach(c => { const g = E.gares[c], av = q; if (g.k === 'cache') { q = q * E.m + E.p; H.push({ c, g, avant: av, apres: Math.abs(q - Math.round(q)) < 1e-9 && q >= 0 ? Math.round(q) : '?', ligne: `<small>${nb(av)} voyageurs entrent dans le tunnel</small>`, rate: q < 0 || Math.abs(q - Math.round(q)) > 1e-9 ? 'non' : undefined }); } else { q += g.k === '+' ? g.n : -g.n; H.push({ c, g, avant: av, apres: Math.round(q), rate: q < 0 ? 'non' : undefined }); } }); return { H, v: q }; };
  const route = [...Array(L).keys()].map(k => 2 * L + k);
  const envers = () => { const l = [`<li><small>Le tunnel</small><b>${op()}</b></li>`]; let q = E.arrivee; if (E.ap) { l.push(`<li><small>Avant la dernière gare</small><b>${q} ${E.ap > 0 ? '−' : '+'} ${Math.abs(E.ap)} = ${q - E.ap}</b></li>`); q -= E.ap; } if (E.p) { l.push(`<li><b>${q} ${E.p > 0 ? '−' : '+'} ${Math.abs(E.p)} = ${q - E.p}</b></li>`); q -= E.p; } if (E.m !== 1) { const p = Math.round(q / E.m); l.push(`<li><b>${q} ÷ ${E.den > 1 ? fr(Math.round(E.m * E.den), E.den) : E.m} = ${p}</b></li>`); q = p; } if (E.av) l.push(`<li><small>Avant la première gare</small><b>${q} ${E.av > 0 ? '−' : '+'} ${Math.abs(E.av)} = ${q - E.av}</b></li>`); return l; };
  return {
    regle: ['Une gare est cachée dans le tunnel : elle fait toujours le même calcul.', 'Les trains d’hier t’aident à le retrouver.', `Combien de voyageurs au départ pour en avoir ${E.arrivee} à la sortie ?`],
    plaque: `<div><small>À la sortie, il en faut</small><b>${E.arrivee}</b></div>`, dit: `Il faut ${E.arrivee} voyageurs à la sortie. ${E.vus.map(v => `${v[0]} entrés, ${v[1]} sortis`).join('. ')}.`,
    outils: `<table class="vus" aria-label="Les trains déjà passés"></table><div class="regler nombre"><button type="button" data-d="-1" aria-label="1 de moins">−1</button><label><small>Au départ</small><input type="text" inputmode="numeric" maxlength="3" autocomplete="off" aria-label="Nombre de voyageurs au départ" placeholder="?"></label><button type="button" data-d="1" aria-label="1 de plus">+1</button></div>`,
    poser() { G.forEach(k => { const g = E.gares[k], [a, b] = etiquette(g); J.poserEt(k, `<b>${a}</b>${b}`, g.k === 'cache' ? 'cache' : '', () => g.k === 'cache' ? sc.ecranXZ(0, 1.2, 0) : sc.ecran(k, .42)); }); J.poserEt(E.b, `<b>${E.arrivee}</b>à la sortie`, 'bout', () => sc.ecranXZ(3.6, .5, -.7)); J.compte('?', true); ecrire(); const i = champ(); i.oninput = () => { i.value = i.value.replace(/\D/g, ''); regler(i.value ? +i.value : NaN, false); }; },
    accueil: () => `Regarde les trains d’hier. <b>Que fait la gare cachée ?</b>`,
    encore: 'Tu peux encore envoyer d’autres trains.', pret: () => x !== null, peutEffacer: () => x !== null, effacer() { regler(NaN); J.dire(this.accueil()); },
    clicOutil(b) { if (b.dataset.d) regler((x || 0) + +b.dataset.d); }, touche(k) { const d = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[k]; if (d) { regler((x || 0) + d); return true; } if (/^\d$/.test(k)) { champ().focus(); regler(+(String(x || '') + k).slice(0, 3)); return true; } },
    async partir() {
      const R = etapes(x), v = Math.round(R.v * 100) / 100, net = !R.H.some(h => h.rate); R.H.forEach(h => { if (h.g.k === 'cache' && !h.rate) h.ligne += `<b>${h.apres} en sortent</b>`; }); const f = await rouler(J, route, R.H); if (f === 'stop') return null;
      if (!vus.some(q => q[0] === x)) { vus.push([x, net ? v : null]); if (vus.length > 5) vus.splice(2, 1); ecrire(); }
      if (net && v === E.arrivee) return { ok: true, texte: `${v} voyageurs à la sortie : tu as percé le secret du tunnel !`, dire: 'Le secret du tunnel est percé.' };
      if (!net) return { ok: false, texte: 'Avec ce départ, le nombre ne tombe pas juste dans le tunnel. Le train reste bloqué.', dire: 'Regarde les nombres qui marchent : qu’ont-ils en commun ?' };
      return { ok: false, texte: `${pl(v, 'voyageur')} à la sortie. Il en fallait ${E.arrivee}.`, dire: 'Ce train est ajouté au tableau. Sers-t’en.' };
    },
    ranger() { sc.garer(); sc.remettre(); J.compte(x === null ? '?' : x, true); },
    indice(n) { const [[a, b], [c, d]] = E.vus; if (n === 1) return [`Quand on ajoute <b>${c - a}</b> ${c - a > 1 ? 'voyageurs' : 'voyageur'} au départ, il y en a <b>${d - b}</b> de plus à la sortie.`]; if (n === 2) return [E.m === 1 ? 'Dans le tunnel, des voyageurs <b>montent</b>, toujours le même nombre.' : `Dans le tunnel, le nombre est multiplié par <b>${E.den > 1 ? fr(Math.round(E.m * E.den), E.den) : E.m}</b>${E.p ? ', puis on ajoute ou on enlève un nombre fixe' : ''}.`]; return ['Pars du nombre à la sortie et <b>refais les calculs à l’envers</b>.', true]; },
    async solution() { regler(E.sol); const R = etapes(E.sol); R.H.forEach(h => { if (h.g.k === 'cache') h.ligne += `<b>${h.apres} en sortent</b>`; }); const f = await rouler(J, route, R.H); return f === 'stop' ? null : `Il fallait ${E.sol} voyageurs au départ. Dans le tunnel : ${op()}.`; },
    bilan: () => `<ul class="lignes">${envers().join('')}</ul>`, resoudre() { regler(E.sol); }, rater() { regler(E.sol - E.den * 2); }
  };
}

export const MODES = { voie, croisement, pont, triage, tunnel, record: voie };
