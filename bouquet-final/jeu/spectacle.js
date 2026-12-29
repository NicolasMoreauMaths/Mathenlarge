// Le bouquet final : cinq commandes à composer, puis le spectacle, en musique, sans rien à l'écran.
import { canonique, factorisee, sommet, racines, texCan, texFac, nb, val } from './maths.js';
import { bateau, lanterne, mAlpha, mBeta, mFac, mA } from './missions.js';
import { MUSIQUES } from './son.js';
import { $, bouton, tex } from './ui.js';
import { gagnees } from './etat.js';
import { icone } from './icones.js';

const LA = [-1, -.5, -.4, -.25, -.2, -.1], COUL = [['rouge', 'or'], ['bleu', 'blanc'], ['vert', 'or'], ['violet', 'rose'], ['or', 'turquoise']];
const C = {
  eclat: { cons: '<b>1.</b> Un éclat à <b>30 m</b>, juste au-dessus du bateau de Maud.', pose: j => bateau(j, -12, 7), juge: f => { const [x, y] = sommet(f); return x !== -12 ? `Elle culmine en $x=${nb(x)}$. Le bateau n\u2019est pas là.` : y !== 30 ? `Bien placée, mais elle culmine à $${nb(y)}$ m.` : ''; }, indice: 'On te donne un sommet. Quelle écriture montre le sommet ?', type: 1 },
  comete: { cons: '<b>2.</b> Une comète de $x=-16$ jusqu\u2019à $x=4$. Plus haut que les mâts (<b>10 m</b>), mais jamais au-dessus de <b>25 m</b>.', comete: 1, pose: j => { lanterne(j, -16, 1); lanterne(j, 4, 0); for (const y of [10, 25]) j.trait(-6, y, 24, .1, [2.6, .5, .35], .6); }, juge: f => ligne(f, -16, 4) || haut(f, 10, 25), indice: 'On te donne le départ et l\u2019arrivée. Pour la hauteur, calcule $f$ au milieu des deux.' },
  jumelle: { cons: '<b>3.</b> La jumelle de $-0{,}5(x-9)^2+20$, de l\u2019autre côté de la bouée zéro, comme dans un miroir.', juge: f => { const [x, y] = sommet(f); return x === 9 ? 'C\u2019est la même fusée, pas son reflet : elle culmine encore à droite.' : x !== -9 ? `Le reflet de $9$ dans le miroir, ce n\u2019est pas $${nb(x)}$.` : y !== 20 ? `Une jumelle monte à la même hauteur. La tienne culmine à $${nb(y)}$ m.` : f.a !== -.5 ? 'Même sommet, mais pas la même ouverture : ce n\u2019est pas tout à fait sa jumelle.' : ''; }, indice: 'Où culmine la fusée donnée ? Dans un miroir placé en $0$, que devient ce nombre ?', type: 1, pose: j => { j.sprite({ nom: 'balise', x: 0, y: 0, e: .7 }); } },
  depart: { cons: '<b>4.</b> Une fusée qui part de $x=2$ et culmine à <b>32 m</b> en $x=10$. <span class="tag">1ère</span>', pose: j => { j.lueur(2, .6, [3, 1.5, .4], 5, 0); j.cible(10, 32); }, juge: f => { const [x, y] = sommet(f), r = racines(f); return x !== 10 || y !== 32 ? `Elle culmine en $x=${nb(x)}$, à $${nb(y)}$ m. Ce n\u2019est pas le sommet demandé.` : Math.abs(r[0] - 2) > .01 ? `Le sommet est bon. Mais en $x=2$, ta formule donne $${nb(val(f, 2))}$ m au lieu de $0$ : elle ne part pas de là.` : ''; }, indice: 'Le sommet te donne deux nombres. Pour le troisième, écris que la hauteur vaut $0$ en $x=2$.', type: 1 },
  saut: { cons: '<b>4.</b> Une comète qui part de $x=-3$ et retombe <b>10 m plus à droite</b>, sans dépasser <b>20 m</b>.', comete: 1, pose: j => { lanterne(j, -3, 1); j.trait(2, 20, 16, .1, [2.6, .5, .35], .6); }, juge: f => ligne(f, -3, 7) || haut(f, 0, 20), indice: 'Trouve le point de chute, puis calcule la hauteur au milieu.' },
  signature: { cons: '<b>5.</b> Ta signature. Tout est libre, tant qu\u2019elle part et retombe entre $-20$ et $20$, et culmine entre <b>25 m</b> et <b>38 m</b>.', pose: j => { for (const y of [25, 38]) j.trait(0, y, 41, .1, [2.6, .5, .35], .6); }, juge: f => { const r = racines(f), [, y] = sommet(f); return !r.length ? 'Elle ne touche jamais l\u2019eau : elle n\u2019a pas de départ.' : r[0] < -20 || r[1] > 20 ? `Elle va de $${nb(+r[0].toFixed(1))}$ à $${nb(+r[1].toFixed(1))}$ : trop large pour le port.` : y < 25 || y > 38 ? `Elle culmine à $${nb(+y.toFixed(1))}$ m.` : ''; }, indice: 'Plus le nombre $a$ est loin de $0$, plus la fusée est serrée.', type: 1 },
};
function ligne(f, d, e) { const r = racines(f); if (!r.length || r[0] === r[1]) return 'Elle ne décolle pas : il faut deux points différents au ras de l\u2019eau.'; return r[0] === d && r[1] === e ? '' : `Elle va de $${nb(+r[0].toFixed(2))}$ à $${nb(+r[1].toFixed(2))}$ au ras de l\u2019eau. Relis la commande.`; }
function haut(f, m, M) { const y = sommet(f)[1]; return y < m ? `Bon départ, bonne arrivée. Mais elle ne monte qu\u2019à $${nb(+y.toFixed(1))}$ m.` : y > M ? `Bon départ, bonne arrivée. Mais elle monte à $${nb(+y.toFixed(1))}$ m : trop haut.` : ''; }
export const COMMANDES = x => ['eclat', 'comete', 'jumelle', x.classe === '2nde' ? 'saut' : 'depart', 'signature'];

export async function composer(j, i) {
  const k = C[COMMANDES(j.x)[i]]; k.pose?.(j); j.ordre(k.cons); let form = null, v = { a: -1, al: 0, be: 20, r: 0, s: 5 }, f, ecrit;
  for (;;) {
    if (form === null) form = await j.choisir({ note: 'Quelle écriture t\u2019arrange ?', options: ['<span>$a(x-\\alpha)^2+\\beta$<small>le sommet se lit</small></span>', '<span>$a(x-x_1)(x-x_2)$<small>le départ et la chute se lisent</small></span>'], indice: k.indice });
    v = { ...v, ...await j.regler({ lignes: [{ pieces: form ? [mA(v.a, 'a', LA), mFac(v.r, 'r'), mFac(v.s, 's')] : [mA(v.a, 'a', LA), mAlpha(v.al), '{}^2', mBeta(v.be)] }], indice: k.indice }) };
    f = form ? factorisee(v.a, v.r, v.s) : canonique(v.a, v.al, v.be); ecrit = form ? texFac(v.a, v.r, v.s) : texCan(v.a, v.al, v.be); const pb = k.juge(f), R = racines(f), c = j.C[COUL[i][0]], c2 = j.C[COUL[i][1]];
    if (R.length && R[0] !== R[1]) { if (k.comete) { const d = Math.max(-26, R[0]); await j.tirComete(f, d, Math.min(27, R[1]), { c }); if (!pb) { j.m.feux.gerbe(R[1], 1, c, 60, 12); } } else await j.tirSommet(f, { type: 'pivoine', c, c2 }); } else { await j.radeau(R[0] ?? 0); await j.rate(); }
    if (!pb) break; j.faute(); j.son.fx('faux', { v: .6 }); await j.att(.7); if (await j.dire('salome', 'pense', pb, { options: ['Je corrige mes nombres', 'Je change d\u2019écriture'] })) form = null;
  }
  await j.reussi(); let type = k.comete ? 'comete' : 'pivoine'; if (k.type) { const L = gagnees(j.x); if (L.length > 1) j.ordre(''), type = L[await j.choisir({ note: 'Quelle fusée charges-tu ?', options: L.map(p => p[1]), court: 1 })][0]; await j.tirSommet(f, { type, c: j.C[COUL[i][0]], c2: j.C[COUL[i][1]], trace: false }); await j.att(.5); }
  j.x.spectacle[i] = { f, tex: ecrit, type, c: COUL[i] };
}

const SECOURS = [[canonique(-.4, -12, 30), texCan(-.4, -12, 30), 'pivoine'], [factorisee(-.2, -16, 4), texFac(-.2, -16, 4), 'comete'], [canonique(-.5, -9, 20), texCan(-.5, -9, 20), 'anneau'], [canonique(-.5, 10, 32), texCan(-.5, 10, 32), 'palmier'], [canonique(-.2, 0, 35), texCan(-.2, 0, 35), 'coeur']];
export async function spectacle(j) {
  const S = SECOURS.map((s, i) => j.x.spectacle[i] || { f: s[0], tex: s[1], type: s[2], c: COUL[i] }), F = j.m.feux, K = Object.values(j.C), P = L => L[Math.random() * L.length | 0], types = gagnees(j.x).map(p => p[0]);
  j.menage(); j.ordre(''); $('#pupitre').hidden = $('#parole').hidden = true; j.m.effacerRepere(); j.m.bouee.alpha = 0; j.m.port.sale = true; j.plein = true; document.body.classList.add('cinema'); const large = j.couche ? [-40, 46, -9, 40] : [-23, 23, -14, 46], pres = j.couche ? [-30, 34, -6, 42] : [-19, 19, -10, 44]; j.zone = large; j.cadre(2.5); j.m.soiree(1); await j.radeau(0);
  const leg = document.createElement('div'); leg.id = 'legende'; leg.style.opacity = 0; document.body.append(leg); let t = -.3, vivant = true, sauter = false; const pas = bouton('Passer' + icone('suite'), 'sombre', () => { sauter = true; }); pas.id = 'passer'; document.body.append(pas);
  const b = 60 / MUSIQUES.final.bpm, bar = 4 * b, E = [], a = (q, f) => E.push([q, f]), dit = s => { leg.innerHTML = s ? tex('f(x)=' + s) : ''; leg.style.opacity = s ? 1 : 0; }, dep = f => { const r = racines(f); return r.length ? Math.max(-30, r[0]) : sommet(f)[0] - 6; };
  const miroir = f => ({ a: f.a, b: -f.b, c: f.c }), boum = (type, x, y, c, c2, g = 1) => { F.eclater(type === 'comete' ? 'saule' : type, x, y, c, c2, g); j.son.eclat(x, y, .9); j.joie(.35); };
  /** Tire la fusée s pour qu'elle éclate juste à l'instant q. */
  const tirer = (q, s, f = s.f, d = 1.5, c = s.c) => { const [x, y] = sommet(f), c1 = j.C[c[0]], c2 = j.C[c[1]]; if (s.type === 'comete') { const r = racines(f); a(q - d, () => F.voler(f, r[0], r[1], { c: c1, duree: d * 1.6, epais: 1.3 })); a(q, () => boum('saule', x, y, c1, c2, .8)); } else { a(q - d, () => F.voler(f, dep(f), x, { c: c1, duree: d })); a(q, () => boum(s.type, x, y, c1, c2)); } };
  const rideau = (q, x, c) => a(q, () => { F.gerbe(x, 1, c, 46, 17); j.son.fx('depart', { v: .35, pan: j.son.pan(x) }); });
  a(.1, () => j.annonce('Réglé par toi', 'Bouquet final', 3));
  S.forEach((s, i) => { const q = bar * (2 + 2 * i); tirer(q, s); a(q - 1.6, () => dit(s.tex)); a(q + 1.6, () => dit('')); });
  a(bar * 10.6, () => { j.zone = pres; j.cadre(5); }); for (let i = 0; i < 8; i++) { const s = S[i % 5], q = bar * (11.5 + i); tirer(q, s, s.f, 1.2); tirer(q + (i % 2 ? b : 0), s, miroir(s.f), 1.2, [s.c[1], s.c[0]]); for (let k = 0; k < 4; k++) rideau(q + k * b, (k * 9 + i * 5) % 34 - 17, K[(i + k) % 9]); }
  a(bar * 19.3, () => { j.zone = large; j.cadre(6); }); for (let i = 0; i < 2; i++) S.forEach((s, k) => tirer(bar * (20.5 + i * 1.5) + k * b * .5, s, i ? miroir(s.f) : s.f, 1.1));
  for (let i = 0; i < 4; i++) { const x = [-14, 12, -4, 5][i], y = [30, 28, 35, 31][i]; tirer(bar * (24 + i * .75), { type: 'saule', c: ['or', 'or'] }, canonique(-.3, x, y), 1.4); }
  for (let i = 0; i < 20; i++) { const q = bar * 27.5 + i * b * (i < 10 ? 1 : .5), x = (Math.random() - .5) * (j.couche ? 56 : 34), y = 17 + Math.random() * 19; a(q, () => boum(P(types), x, y, P(K), P(K), .85 + Math.random() * .25)); if (i % 2) rideau(q, x * .7, P(K)); }
  const fin = bar * 31.5; for (let i = 0; i < 5; i++) { const x = (i - 2) * (j.couche ? 12 : 8); a(fin - 1.2, () => F.voler(canonique(-.8, x, 33 - Math.abs(i - 2) * 3), x - 6, x, { c: j.C.or, duree: 1.2 })); a(fin + i * .03, () => boum(i === 2 ? S[4].type : 'saule', x, 33 - Math.abs(i - 2) * 3, j.C.or, j.C.blanc, 1.2)); } a(fin + .3, () => { j.son.fx('ooh', { v: .9 }); j.joie(1); }); a(fin + 1.6, () => j.son.fx('bravo', { v: 1 })); a(fin + 2.2, () => j.annonce('Le port t\u2019applaudit', 'Bravo', 3.4)); a(fin + 5.6, () => { sauter = true; });
  E.sort((p, q) => p[0] - q[0]); const L = E.map(([q, f]) => [q + MUSIQUES.final.t0, f]); while (L[0][0] < 0) L[0][0] = 0, L.sort((p, q) => p[0] - q[0]);
  try { await j.suivre(Promise.resolve(j.son.musique('final', { boucle: false, fondu: 0 }))); await j.p(ok => j.m.animer(dt => { if (!vivant) return false; t += dt; const s = window.j ? null : j.son.mus?.n === 'final' ? j.son.temps() : null; if (s !== null && s > 0 && Math.abs(s - t) > .04) t = s; while (L.length && L[0][0] <= t) L.shift()[1](); if (sauter) { ok(); return false; } })); } finally { vivant = false; leg.remove(); pas.remove(); document.body.classList.remove('cinema'); j.plein = false; j.zone = null; }
  j.son.musique('soiree', { fondu: 3 }); j.cadre(1);
}
