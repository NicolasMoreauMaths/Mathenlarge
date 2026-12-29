// Le direct : les commandes tombent sur le rythme de la musique. Aussi le mode libre, la nuit blanche.
import { canonique, factorisee, racines, sommet, texCan, texFac, nb, nt } from './maths.js';
import { MUSIQUES } from './son.js';
import { $, el, tex } from './ui.js';
import { icone } from './icones.js';
import { gagnees, garder, crediter } from './etat.js';

const de = (a, b) => a + (Math.random() * (b - a + 1) | 0), pris = L => L[Math.random() * L.length | 0], melange = L => { L = [...L]; for (let i = L.length - 1; i > 0; i--) { const k = Math.random() * (i + 1) | 0; [L[i], L[k]] = [L[k], L[i]]; } return L; };
/** Horloge calée sur la musique (ou sur l'image si le son est coupé). */
class Tempo {
  constructor(j, nom) { this.j = j; this.b = 60 / MUSIQUES[nom].bpm; this.t0 = MUSIQUES[nom].t0; this.t = -.4; this.d = 0; this.vivant = true; j.m.animer(dt => { if (!this.vivant) return false; const s = window.j ? null : j.son.temps(); if (s !== null && j.son.mus?.n === nom) { const n = s - this.t0 + this.d; if (n > this.t) this.t = n; else this.d += this.t - n; } else this.t += dt; }); }
  prochain(min = 0) { return Math.ceil((this.t + min) / this.b - .02) * this.b; }
  quand(t) { return this.j.p(ok => this.j.m.animer(() => { if (this.t >= t) { ok(); return false; } })); }
}
/** Une commande : { genre, bonne, options: [{ f, tex, vise }], montre } */
export function commande(genre) {
  const al = pris([-1, 1]) * de(genre === 'ciel' ? 5 : 2, 13), be = pris([15, 18, 20, 22, 25, 28, 30]);
  if (genre === 'place' || genre === 'ciel' || genre === 'hauteur') {
    const a = -.5; let P; if (genre === 'place') { const d = pris([-1, 1]) * de(3, 6); let o = al + d; if (Math.abs(o) > 14 || o === -al || !o) o = al - d; if (Math.abs(o) > 14 || o === -al || !o) o = -al + 2; P = [[al, be], [-al, be], [o || 1, be]]; } else { const o = be > 23 ? be - pris([7, 10]) : be + pris([7, 10]); P = [[al, be], [-al, be], [genre === 'ciel' ? -al : al, o]]; }
    return { genre, bonne: P[0], options: melange(P).map(p => ({ f: canonique(a, ...p), tex: texCan(a, ...p), p, bon: p === P[0] })) };
  }
  const r = de(2, 8) * pris([-1, 1]), s = r > 0 ? -de(3, 10) : de(3, 10), S = s === -r ? s + Math.sign(s) : s, a = -.2, Q = [[r, S], [-r, -S], [r, -S]]; return { genre: 'chute', bonne: Q[0], options: melange(Q).map(q => ({ f: factorisee(a, ...q), tex: texFac(a, ...q), p: q, bon: q === Q[0] })) };
}
/** Pourquoi c'est faux, en une phrase. */
export function explique(q, o) {
  if (q.genre === 'chute') return `$${o.tex}$ touche l\u2019eau en $${nb(o.p[0])}$ et en $${nb(o.p[1])}$ : là où un facteur vaut $0$. On voulait $${nb(q.bonne[0])}$ et $${nb(q.bonne[1])}$.`;
  if (o.p[0] !== q.bonne[0]) return `$${o.tex}$ culmine en $x=${nb(o.p[0])}$, là où le carré vaut $0$. On voulait $x=${nb(q.bonne[0])}$.`;
  return `$${o.tex}$ culmine à $${nb(o.p[1])}$ m. On voulait $${nb(q.bonne[1])}$ m.`;
}
const PHRASE = { place: 'Quelle fusée éclatera <b>dans le faisceau</b> ?', hauteur: 'Quelle fusée éclatera <b>dans l\u2019anneau</b> ?', ciel: 'Où cette fusée éclatera-t-elle ? Touche <b>le bon numéro</b>.', chute: 'Quelle fusée ira <b>d\u2019une lanterne à l\u2019autre</b> ?' };

/** Joue une commande ; rend { bon, q, o }. */
async function jouer(j, T, genre, temps, tete) {
  const q = commande(genre), C = Object.values(j.C), c = pris(C), c2 = pris(C), z = $('#pupitre'); j.menage(); $('#parole').hidden = true; z.hidden = false; z.classList.remove('entre'); z.innerHTML = ''; z.append(tete());
  const barre = el('div', 'tempo', '<i></i>'); z.append(barre); j.ordre(PHRASE[genre], true);
  if (genre === 'place') { j.trait(q.bonne[0], 20, 2.2, 40, [.7, 1, 1.5], .16); j.trait(q.bonne[0], 20, .16, 40, [1, 1.5, 2], .8); j.lueur(q.bonne[0], .8, [1.6, 2.2, 3], 6, 0); } else if (genre === 'hauteur') { j.cible(...q.bonne); j.pointilles(...q.bonne, undefined, 'x'); } else if (genre === 'chute') for (const x of q.bonne) { j.sprite({ nom: 'lanterne', x, y: -.1, e: 5.4, teinte: [1.6, 1.4, 1.2] }); j.lueur(x, 1.2, [3, 1.5, .4], 6, 0); j.trait(x, 2.6, .12, 5, [2, 1.1, .4], .7); }
  const t0 = T.prochain(0), t1 = t0 + temps * T.b, B = []; let choix = null, fini; const attente = j.p(ok => { fini = ok; });
  const prendre = i => { if (choix !== null) return; choix = i; j.son.fx('choix', { v: .6 }); fini(); };
  if (genre === 'ciel') { z.append(el('div', 'formule', `<span>${tex('f(x)=' + q.options.find(o => o.bon).tex)}</span>`)); const L = q.options.map((o, i) => { const b = el('button', 'cible-tir mortier', String(i + 1)); b.onpointerdown = e => { e.preventDefault(); prendre(i); }; b.onclick = () => prendre(i); $('#calque').append(b); B.push(b); return () => { b.style.left = j.m.ecranX(o.p[0]) + 'px'; b.style.top = j.m.ecranY(o.p[1]) + 'px'; }; }); j.colles = L; L.forEach(f => f()); j.choses.push(() => { B.forEach(b => b.remove()); j.colles = []; }); }
  else { const d = el('div', 'mortiers'); q.options.forEach((o, i) => { const b = el('button', 'bouton mortier', `<span class="t">${i + 1}</span>${tex(o.tex)}`); b.onpointerdown = e => { e.preventDefault(); prendre(i); }; b.onclick = () => prendre(i); d.append(b); B.push(b); }); z.append(d); }
  j.cadre(.3); const i = barre.firstChild; let actif = true; window.commande = q; j.m.animer(() => { if (!actif) return false; i.style.transform = `scaleX(${Math.max(0, Math.min(1, (t1 - T.t) / (t1 - t0)))})`; if (T.t >= t1) { fini(); return false; } }); await attente; actif = false;
  const o = choix === null ? null : q.options[choix], bon = !!o?.bon; B.forEach((b, k) => b.classList.add(q.options[k].bon ? 'bon' : 'faux')); if (!o) { j.son.fx('faux'); j.m.feux.eclater('ratee', 0, 2); await T.quand(T.prochain(1)); return { bon: false, q, o }; }
  const chute = genre === 'chute', R = racines(o.f), x0 = chute ? R[0] : j.depart(o.f), te = T.prochain(chute ? 1 : .75), d = Math.max(.35, te - T.t); j.radeau(Math.max(-23, Math.min(23, x0)), .15).catch(() => {}); const x1 = chute ? R[1] : sommet(o.f)[0]; if (!bon) j.courbe(o.f, x0, x1, [1.6, .5, .35], { a: .5, e: .12 });
  j.m.feux.voler(o.f, x0, x1, { c, duree: d }); await T.quand(te); if (chute) { if (bon) { j.m.feux.gerbe(x0, 1, c, 60, 13); j.m.feux.gerbe(x1, 1, c, 60, 13); const S = sommet(o.f); j.m.feux.eclater('saule', S[0], S[1], c, c2, .8); j.son.eclat(...S, .8); } else j.m.feux.eau(x1); } else { const [x, y] = sommet(o.f); if (bon) { j.m.feux.eclater(pris(gagnees(j.x))[0], x, y, c, c2); j.son.eclat(x, y); } else { j.m.feux.eclater('ratee', x, y); j.son.fx('eclat3', { v: .4 }); } }
  if (bon) j.joie(.55); else { j.son.fx('faux', { v: .7 }); if (!chute) j.ecrit(nt(o.p[0]), o.p[0], 1.9, 2, [1.8, .6, .4]); } await T.quand(te + T.b * (bon ? 1 : 2.5)); return { bon, q, o };
}
const PROG = ['place', 'place', 'place', 'ciel', 'hauteur', 'ciel', 'chute', 'chute', 'hauteur', 'ciel', 'chute', 'place'];

export async function direct(j) {
  j.ordre(''); await j.radeau(0);
  for (;;) {
    let e = 0; const but = 11, erreurs = []; await j.suivre(Promise.resolve(j.son.musique('direct', { fondu: 0 }))); const T = new Tempo(j, 'direct'), tete = () => el('div', 'rang', `${icone('public')}<div class="applau"><i style="width:${Math.max(3, e / but * 100)}%"></i></div>`);
    try { for (let n = 0; n < 26 && e < but; n++) { const k = Math.min(1, e / but), R = await jouer(j, T, n < PROG.length ? PROG[n] : pris(PROG), n < 3 ? 16 : k < .4 ? 14 : k < .75 ? 12 : 10, tete); if (R.bon) e++; else { e = Math.max(0, e - .5); j.faute(); if (R.o) erreurs.push(R); } } } finally { T.vivant = false; }
    j.menage(); $('#pupitre').hidden = true; j.ordre(''); const ok = e >= but; if (ok) { j.son.fx('bravo'); const K = Object.values(j.C); for (let k = 0; k < 8; k++) { const X = de(-16, 16), Y = de(18, 34); j.m.feux.eclater(pris(gagnees(j.x))[0], X, Y, pris(K), pris(K)); j.son.eclat(X, Y); j.joie(.5); await j.att(.43); } } j.son.musique('soiree', { fondu: 3 }); await j.att(.6);
    const vus = new Set(); for (const R of erreurs) { if (vus.has(R.q.genre) || vus.size > 1) continue; vus.add(R.q.genre); await j.dire('salome', 'pense', 'Une que tu as ratée : ' + explique(R.q, R.o)); } if (ok) return; await j.dire('elio', 'calme', 'On garde les meilleures images et on relance la séquence. Prends le temps de lire le signe.', { suite: 'On relance' });
  }
}

export async function nuitBlanche(j) {
  const x = j.x; j.zone = null; j.m.bouee.alpha = 1; j.m.tracerRepere({}); j.m.soiree(1);
  for (;;) {
    let vies = 3, pts = 0; const erreurs = []; await j.radeau(0); j.annonce('Le direct sans fin', 'Nuit blanche', 1.8); await j.suivre(Promise.resolve(j.son.musique('libre', { fondu: 0 }))); await j.att(1.4); const T = new Tempo(j, 'libre'), tete = () => el('div', 'rang', `<b style="font:400 32px/1 Limelight,serif;color:var(--or)">${pts}</b><span style="display:flex;gap:4px;color:#ff7a66">${icone('coeur').repeat(vies)}</span><span class="note">Record : ${Math.max(x.record, pts)}</span>`);
    try { while (vies) { const R = await jouer(j, T, pris(['place', 'hauteur', 'ciel', 'chute']), Math.max(5, 14 - (pts / 4 | 0)), tete); if (R.bon) { pts++; if (pts % 10 === 0) { j.son.fx('bravo'); j.annonce('', String(pts), 1.4); } } else { vies--; if (R.o) erreurs.push(R); } } } finally { T.vivant = false; }
    const rec = pts > x.record; if (rec) x.record = pts; crediter(x); garder(x); j.menage(); $('#pupitre').hidden = true; j.ordre(''); j.son.musique('soiree', { fondu: 2 }); if (rec && pts) { j.annonce('Nouveau record', String(pts), 3); j.son.fx('bravo'); await j.att(2.2); }
    const e = erreurs.pop(); if (e) await j.dire('salome', 'pense', 'La dernière : ' + explique(e.q, e.o)); const r = await j.dire('elio', pts > 9 ? 'joie' : 'calme', `${pts} fusée${pts > 1 ? 's' : ''} réussie${pts > 1 ? 's' : ''}. Record : ${x.record}. On remet ça ?`, { options: Object.assign(['Encore', 'Retour au port'], { court: 1 }) }); if (r) return;
  }
}
