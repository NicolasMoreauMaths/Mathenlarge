// Mission 5, La sécurité : résoudre f(x) > k (ou f(x) < k). Un voilier doit rester sous la trajectoire sans que son mât la touche :
// sa pointe glisse sur la droite y = k, et la limite est là où cette droite coupe la courbe.
import { val, sommet, racines, nb, nt } from './maths.js';
import { PLANCHES } from './planches.js';

const m = v => `$${nb(v)}$ m`, VERT = [.4, 2.6, 1.1], ROUGE = [3.4, .4, .25];
const DE = { voilier: 'La pointe du mât', drone: 'Le drone' };

/** Un voilier vu presque de face, voiles repliées : la pointe de son grand mât est exactement en (x, k). */
export function voilier(j, x, k) {
  const p = PLANCHES.navire2, e = k / 30.46, s = .42, o = j.m.port.poser({ uv: p.slice(1, 5), dim: [p[5] * s + .94 * s, p[6], p[7] * s, p[8]], x, y: 0, z: -.4, e, teinte: [3.8, 3.3, 2.8], roulis: 0 }), feu = j.lueur(x, k, VERT, 4.4, 0), mat = j.trait(x, k / 2 + .4, .2, k - .8, [1.5, 1.15, .75], .9);
  j.choses.push(() => j.m.port.oter(o)); return { x, va(X) { this.x = o.x = feu.x = mat.x = X; j.m.port.sale = j.m.lueurs.sale = j.m.enseignes.sale = true; }, ton(c) { feu.c = c; j.m.lueurs.sale = true; } };
}
function drone(j, x, k) {
  const o = j.sprite({ nom: 'camera', x, y: k - .4, z: -.2, e: 17, roulis: 0, teinte: [2.6, 2.5, 2.4] }), L = [-1.5, 1.5].map(d => j.lueur(x + d, k + 1.4, VERT, 2.4, 0)), t = j.trait(x, k + 1.4, 3, .1, [1.4, 1.5, 1.8], .8);
  return { x, va(X) { this.x = o.x = t.x = X; L[0].x = X - 1.5; L[1].x = X + 1.5; j.m.port.sale = j.m.lueurs.sale = j.m.enseignes.sale = true; }, ton(c) { L.forEach(l => { l.c = c; }); j.m.lueurs.sale = true; } };
}
/** Une bougie flottante par mètre ; seules celles qui sont entre les deux pinces sont posées. */
function bougies(j) { const L = []; for (let x = -19; x < 19; x++) L.push(j.lueur(x + .5, .45, [2.4, 1.3, .4], 2.6, .1)); return { x: 0, va() {}, ton() {}, L, zone(p, q) { L.forEach(l => { l.on = l.x > p && l.x < q ? 1 : 0; l.c = [2.4, 1.3, .4]; }); j.m.lueurs.sale = true; } }; }

/** Une fois pour toutes, sur un exemple : le mât touche en deux points, et ces deux points sont sur la droite y = k. */
async function demonstration(j, f, k) {
  const [A, B] = racines(f, k), al = sommet(f)[0], n = j.choses.length, v = voilier(j, al, k), b = j.bulle('', al, k / 2);
  j.trait(0, k, 41, .1, [2.6, 1.9, .7], .6); j.bulle(`$y=${nb(k)}$`, -17.5, k + 1.6, 'haut'); j.ordre(`Regarde d\u2019abord. Ce voilier a un mât de <b>${k} m</b>. Où touche-t-il la trajectoire ?`); $cache();
  const dit = () => b.ecrire(`fusée : ${nt(Math.round(val(f, v.x)))} m<br>mât : ${k} m`), glisse = (x1, d) => { const x0 = v.x; let t = 0; return j.p(ok => j.m.animer(dt => { t = Math.min(1, t + dt / d); v.va(x0 + (x1 - x0) * (1 - (1 - t) ** 2)); b.x = v.x; dit(); if (t >= 1) { ok(); return false; } })); };
  dit(); await j.att(1.2);
  for (const x of [A, B]) { v.ton(VERT); await glisse(x, 2.6); v.ton(ROUGE); j.m.feux.eclater('ratee', x, k); j.son.fx('faux', { v: .4 }); j.trait(x, k / 2, .08, k, [3, .6, .4], .8); j.bulle(`$x=${nb(x)}$`, x, -3.3, 'pos'); await j.att(1.1); }
  await glisse(al, 1.4); v.ton(VERT);
  await j.dire('salome', 'parle', `La pointe du mât reste à $${k}$ m : elle glisse sur la droite $y=${k}$. Cette droite coupe la courbe en deux points, $x=${nb(A)}$ et $x=${nb(B)}$. Entre les deux, la fusée passe au-dessus du mât : $f(x)>${k}$.`);
  j.choses.splice(n).forEach(g => g());
}
const $cache = () => { for (const s of ['#pupitre', '#parole']) document.querySelector(s).hidden = true; };

function pourquoi({ f, k, objet, A, B, R, S }, p, q) {
  const dehors = objet === 'drone', h = x => val(f, x), ou = x => h(x) < 0 ? 'sous l\u2019eau' : `à ${m(h(x))}`, qui = DE[objet];
  if (p === q) return ['salome', 'Tes deux pinces sont au même endroit. Il en faut une à chaque bout.'];
  if (k && Math.abs(p - R) < 1 && Math.abs(q - S) < 1) return ['salome', `Tu as pris les endroits où la fusée touche l\u2019eau, là où $f(x)=0$. Ici, il faut comparer à $${nb(k)}$, pas à $0$ : ${objet === 'drone' ? 'le drone vole' : 'la pointe du mât est'} à $${nb(k)}$ m.`];
  if (p === -B && q === -A) return ['salome', `Les deux signes sont inversés. Vérifie : en $x=${nb(p)}$, la fusée est ${ou(p)}. Tu cherches $f(x)=${nb(k)}$.`];
  if (!k) { const x = h(p) !== 0 ? p : q; return ['maud', `En $x=${nb(x)}$, $f(x)=${nb(h(x))}$ : la fusée est ${h(x) < 0 ? 'déjà retombée, et des bougies brûlent pour rien' : 'encore en l\u2019air, et il manque des bougies'}. Pour quelles valeurs de $x$ un facteur vaut-il $0$ ?`]; }
  const mal = x => dehors ? h(x) > k : h(x) < k, x = mal(p) ? p : mal(q) ? q : h(p) !== k ? p : q, juste = p === A ? A : q === B ? B : null, debut = juste !== null ? `La limite $x=${nb(juste)}$ est juste. ` : '';
  if (dehors) return ['elio', debut + (mal(x) ? `En $x=${nb(x)}$, la fusée est à ${m(h(x))} : elle passe au-dessus de mon drone, je ne filme plus rien.` : `En $x=${nb(x)}$, la fusée est ${ou(x)}, encore sous mon drone : je peux filmer plus longtemps.`)];
  if (mal(x)) return ['maud', debut + (h(x) < 0 ? `En $x=${nb(x)}$, le voilier n\u2019est même plus sous la fusée : elle a déjà touché l\u2019eau.` : `En $x=${nb(x)}$, la fusée est ${ou(x)} et la pointe du mât à ${m(k)} : le mât dépasse. Aïe.`)];
  return ['maud', debut + `Rien n\u2019est touché, mais mon voilier peut aller plus loin. En $x=${nb(x)}$, la fusée est encore ${ou(x)}, et le mât ne fait que ${m(k)}.`];
}

/** vue : 'toute' la courbe, sa 'moitie' droite, ou rien. */
export function manZone({ f, k, ecrit, cons, note, indice, c = 'or', objet = 'voilier', vue = '', v0 = [-3, 3], demo, bravo }) {
  const [A, B] = racines(f, k), [R, S] = racines(f), al = sommet(f)[0], dehors = objet === 'drone';
  return async j => {
    j.avecPinces(); const voir = () => vue && j.courbe(f, vue === 'moitie' ? al : R, S, [.7, .85, 1.3], { a: .6 }); voir(); if (demo) await demonstration(j, f, demo);
    j.ordre(cons); if (k) { j.trait(0, k, 41, .1, [2.6, 1.9, .7], .6); j.bulle(`$y=${nb(k)}$`, -17.5, k + 1.6, 'haut'); }
    const o = objet === 'voilier' ? voilier(j, v0[0], k) : objet === 'drone' ? drone(j, v0[0], k) : bougies(j), gl = [0, 1].map(() => j.trait(0, dehors ? k : .1, .01, .3, [.6, 2.6, 1.3], .8)); let pa, pb;
    const poser = (g, u, w) => { g.x = (u + w) / 2; g.l = Math.max(.01, w - u); }, maj = v => { if (!pb) return; const p = Math.min(pa.v, pb.v), q = Math.max(pa.v, pb.v); if (dehors) { poser(gl[0], -20, p); poser(gl[1], q, 20); } else { poser(gl[0], p, q); o.zone?.(p, q); } j.m.enseignes.sale = true; if (v !== undefined) o.va(v); };
    const pince = v => j.poignee({ axe: 'x', v, fixe: -3.2, min: -19, max: 19, etiquette: x => `$${nb(x)}$`, change: maj }); pa = pince(v0[0]); pb = pince(v0[1]); maj(v0[0]); await 0;
    for (;;) {
      await j.regler({ lignes: [{ pieces: [`f(x)=${ecrit}`] }], note, indice }); const p = Math.min(pa.v, pb.v), q = Math.max(pa.v, pb.v), bon = x => dehors ? val(f, x) < k : val(f, x) > k, ok = p === A && q === B, n = j.choses.length;
      await j.tirComete(f, R, S, { c: j.C[c], duree: 1.6 }); j.m.feux.eau(S);
      const passe = async (x0, x1, d) => { let t = 0; await j.p(fin => j.m.animer(dt => { t = Math.min(1, t + dt / d); const x = x0 + (x1 - x0) * t; o.va(x); const g = bon(x); o.ton(g ? VERT : ROUGE); if (!g) { j.m.feux.eclater('ratee', x, k); fin(); return false; } if (t >= 1) { fin(); return false; } })); };
      if (objet === 'bougies') { o.L.forEach(l => { if (l.on) l.c = bon(l.x) ? VERT : ROUGE; }); j.m.lueurs.sale = true; await j.att(.5); }
      else if (dehors) { await passe(Math.min(R, p) - .3, p - .1, 1.1); await passe(q + .1, Math.max(S, q) + .3, 1.1); } else if (p < q) await passe(p + .1, q - .1, 2);
      if (ok) { j.m.feux.eclater('croisette', al, Math.min(37, sommet(f)[1] + 4), j.C[c], j.C.blanc); j.son.eclat(al, 30); await j.reussi(); await j.dire(...bravo); return; }
      j.faute(); j.son.fx('faux', { v: .7 }); const ecart = Math.abs(val(f, p) - val(f, q)) < 4 ? Math.max(0, 17 - Math.abs(p - q)) / 2 : 0; for (const x of [p, q]) { const y = val(f, x); if (y >= 0) { j.trait(x, y / 2, .07, y, [2.4, .7, .5], .7); j.bulle(`$f(${nb(x)})=${nb(y)}$`, x + (x === Math.min(p, q) ? -ecart : ecart), y + 2, 'mal'); } } await j.att(.9);
      const [qui, t] = pourquoi({ f, k, objet, A, B, R, S }, p, q); await j.dire(qui, qui === 'maud' ? 'inquiet' : 'pense', t, { suite: 'Je recommence' }); j.choses.splice(n).forEach(g => g()); j.oterTrace(); o.ton(VERT); maj(pa.v);
    }
  };
}
