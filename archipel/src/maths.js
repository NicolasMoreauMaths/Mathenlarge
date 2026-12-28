// Les 27 relevés de L'Archipel effacé : les nombres, les mesures possibles, les réponses, les erreurs prévues,
// les indices et la rédaction. Aucun dessin ici : la scène (sites.js) lit les mêmes nombres.
//
// Un relevé : { ile, etape, q, u, rep:[…], tol:[…], pts:{A:[x,y,z]}, mes:{AB:4.5}, hauts:{D:'pourquoi'}, non:{AB:'pourquoi'},
//   angles:{O:{v:35, de:'A', a:'B'}}, faits:[…], fig:{…}, pieges:[{v:[…], m}], pistes:[piste, coup de pouce], red:[…], p:{…} }
//   p : les nombres dont la scène a besoin. fig.cachee : la figure n'est donnée qu'avec le premier indice.

export const ILES = [
  { id: 'port', nom: 'Port-Juste', hote: 'Philomène', theme: { 4: 'Échelles', 3: 'Échelles' }, lecon: { 4: '4eme_ch2_lecon1', 3: '3eme_ch7_lecon1' } },
  { id: 'falaises', nom: 'Les Deux-Falaises', hote: 'Firmin', theme: { 4: 'Théorème de Pythagore', 3: 'Théorème de Pythagore' }, lecon: { 4: '4eme_ch3_lecon1', 3: '3eme_ch5_lecon1' } },
  { id: 'geants', nom: "L'île aux Géants", hote: 'Léontine', theme: { 4: 'Théorème de Thalès', 3: 'Thalès et triangles semblables' }, lecon: { 4: '4eme_ch8_lecon1', 3: '3eme_ch18_lecon1' } },
  { id: 'phare', nom: 'Le Vieux Phare', hote: 'Ferdinand', theme: { 4: 'Réciproque et contraposée de Pythagore', 3: 'Trigonométrie' }, lecon: { 4: '4eme_ch11_lecon1', 3: '3eme_ch10_lecon1' } },
  { id: 'citernes', nom: "L'île aux Citernes", hote: 'Rosalba', theme: { 4: 'Volumes', 3: 'Volumes et agrandissement' }, lecon: { 4: '4eme_ch21_lecon1', 3: '3eme_ch17_lecon1' } },
  { id: 'marees', nom: 'Le Passage des Marées', hote: 'Gildas', theme: { 4: 'Vitesse', 3: 'Vitesse' }, lecon: { 4: '4eme_ch17_lecon1', 3: '3eme_ch7_lecon1' } },
  { id: 'balance', nom: 'Le Comptoir de la Balance', hote: 'Théodule', theme: { 4: 'Équations', 3: 'Équations et inéquations' }, lecon: { 4: '4eme_ch13_lecon1', 3: '3eme_ch11_lecon1' } },
  { id: 'feux', nom: "L'île aux Feux", hote: 'Ysaure', theme: { 4: 'Repérage et translation', 3: 'Fonctions affines' }, lecon: { 4: '4eme_ch12_lecon1', 3: '3eme_ch9_lecon1' } },
  { id: 'dernier', nom: 'Le Dernier Phare', hote: 'Aristide', theme: { 4: 'Tout ce que tu sais faire', 3: 'Tout ce que tu sais faire' }, lecon: {} }
];

export function hasard(graine) {
  let s = graine >>> 0;
  return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export const arr = (x, n = 1) => { const p = 10 ** n; return Math.round((x + Number.EPSILON * Math.sign(x)) * p) / p; };
// Un nombre écrit à la française : 1 250,5 et un vrai signe moins
export const f = (x, n = 4) => { const [e, d] = String(Math.abs(arr(x, n))).split('.'); return (arr(x, n) < 0 ? '−' : '') + e.replace(/\B(?=(\d{3})+$)/g, '\u202f') + (d ? ',' + d : ''); };
const env = (x, n = 1) => (Math.abs(x - arr(x, n)) < 1e-9 ? '= ' : '≈ ') + f(x, n);   // « = 5 » ou « ≈ 5,4 »
const mesure = (x, n = 1) => (Math.abs(x - arr(x, n)) < 1e-9 ? 'mesure ' : 'mesure environ ') + f(x, n);
const deg = Math.PI / 180;
export const cle = (a, b) => [a, b].sort().join('');
const frac = (a, b) => `<span class="fr"><i>${a}</i><i>${b}</i></span>`;
const sg = x => (x < 0 ? '− ' : '+ ') + f(Math.abs(x));
const DIXIEME = 'Arrondis au dixième si besoin.';

const G = {
  // ── Port-Juste : l'échelle ───────────────────────────────────────────────
  port(e, n, r, i, un) {
    const m = [n == 4 ? 400 : 250, 500, n == 4 ? 200 : 400][e - 1], parCm = m / 100;
    let c = e == 1 ? i(26, 44) / 10 : e == 2 ? i(23, 41) / 10 : (n == 4 ? i(70, 105) / 10 : i(33, 54) / 10);
    if (c * 10 % 10 == 0) c += 0.2; c = arr(c);
    const d = arr(c * parCm, 3), base = { pts: { Q: [-10, 1.4, 0], B: [-10 + d, 1.4, 0] }, p: { d, c, m, parCm, e } };
    if (e < 3) return { ...base, u: 'm', rep: [d], tol: [0.03],
      q: `De quelle longueur faut-il dérouler le ponton, du quai Q jusqu'à la balise B ?`,
      hauts: { B: "La balise est au large. Impossible de tendre une corde jusque-là : c'est la carte qui va t'aider." }, mes: {}, carte: { cm: c, echelle: e == 1 ? `1 cm sur la carte représente ${f(parCm)} m` : `Échelle 1/${m}` },
      faits: ['Mesure sur la carte avec la règle graduée, puis reviens dans le vrai monde.'],
      pieges: [{ v: [c], m: "Ça, c'est la longueur sur la carte, en centimètres. Le ponton, lui, est dans le vrai monde." }, { v: [c * m], m: "C'est la bonne longueur, mais en centimètres. Il me la faut en mètres." }, { v: [c / parCm], m: 'Le vrai ponton est plus grand que son dessin. Là, il est plus petit.' }, { v: [c + parCm], m: 'Une échelle multiplie toutes les longueurs. Elle ne les augmente pas toutes du même nombre.' }],
      pistes: ['Combien de centimètres lis-tu sur la règle, entre Q et B ? Et un centimètre de carte, combien de mètres en vrai ?', e == 1 ? "Range tes nombres dans un tableau de proportionnalité : une ligne pour la carte, une ligne pour la réalité." : `L'échelle dit qu'un centimètre de carte représente ${m} centimètres en vrai. Convertis d'abord ce nombre en mètres.`],
      red: [e == 1 ? `1 cm sur la carte représente ${f(parCm)} m.` : `Échelle 1/${m} : 1 cm sur la carte représente ${m} cm, donc ${f(parCm)} m.`, `Sur la carte, QB = ${f(c)} cm.`, `En réalité : ${f(c)} × ${f(parCm)} = ${f(d)} m.`, `Le ponton doit mesurer ${f(d)} m.`] };
    return { ...base, u: 'cm', rep: [c], tol: [0.03],
      q: `La balise B a disparu de la carte. À combien de centimètres du quai Q faut-il la dessiner ?`,
      mes: { BQ: d }, hauts: {}, carte: { cm: null, echelle: `Échelle 1/${m}`, max: c * 1.6 }, faits: ['La vraie balise flotte toujours : tends ta corde.'],
      pieges: [{ v: [d], m: 'Ça, ce sont les mètres du vrai monde. Sur la carte, on mesure en centimètres.' }, { v: [d * parCm], m: 'La carte serait plus grande que le port ! Un dessin est plus petit que la réalité.' }, { v: [d / m], m: 'Presque : ce nombre est en mètres. Je le veux en centimètres.' }],
      pistes: ['Quelle est la vraie distance ? Et un centimètre de carte, combien de mètres en vrai ?', `Un centimètre de carte représente ${m} centimètres en vrai. Mets les deux distances dans la même unité avant de calculer.`],
      red: [`La corde donne QB = ${f(d)} m, soit ${f(d * 100)} cm.`, `Échelle 1/${m} : les longueurs de la carte sont ${m} fois plus petites.`, `Sur la carte : ${f(d * 100)} ÷ ${m} = ${f(c)} cm.`, `Je dessine la balise à ${f(c)} cm du quai.`] };
  },

  // ── Les Deux-Falaises : Pythagore ────────────────────────────────────────
  falaises(e, n, r, i, un) {
    if (e == 1) {
      const [a, b] = n == 4 ? un([[3.6, 4.8], [4.5, 6], [2.5, 6], [3, 7.2]]) : [i(28, 48) / 10, i(52, 78) / 10], L = Math.hypot(a, b);
      return { u: 'm', rep: [L], tol: [0.06], pts: { A: [-a / 2, 0, 0], B: [a / 2, 0, 0], C: [a / 2, b, 0] }, p: { a, b, L },
        q: `Quelle longueur d'échelle faut-il, du pied A jusqu'à la corniche C ? ${n == 4 ? '' : DIXIEME}`,
        mes: { AB: a, BC: b }, hauts: {}, non: { AC: "C'est justement là que doit aller l'échelle. Rien pour tenir la corde : il va falloir calculer." }, faits: ['Le mur est vertical, le sol est horizontal.'],
        fig: { segs: ['AB', 'BC', 'AC'], droits: ['ABC'], cible: 'AC' },
        pieges: [{ v: [a + b], m: "Tu as fait le tour par le coin. L'échelle coupe tout droit, elle est plus courte." }, { v: [a * a + b * b], m: "Ça, c'est le carré de la longueur. Il manque une étape." }, { v: [Math.sqrt(b * b - a * a)], m: "L'échelle est le plus long côté du triangle. Elle ne peut pas être plus courte que le mur." }, { v: [2 * a + 2 * b, Math.sqrt(2 * a + 2 * b)], m: "Le carré d'un nombre, c'est ce nombre multiplié par lui-même. Pas par deux." }],
        pistes: ['Dans quel triangle se trouve l\'échelle ? Où est son angle droit ?', "L'échelle est en face de l'angle droit : c'est l'hypoténuse. Calcule d'abord les carrés des deux longueurs que tu as mesurées."],
        red: ['Le triangle ABC est rectangle en B.', "D'après le théorème de Pythagore :", 'AC² = AB² + BC²', `AC² = ${f(a)}² + ${f(b)}² = ${f(a * a + b * b)}`, `AC = √${f(a * a + b * b)} ${env(L)}`, `L'échelle doit ${mesure(L).replace('mesure', 'mesurer')} m.`] };
    }
    if (e == 2) {
      let L, h; if (n == 4) [L, h] = un([[6.5, 6], [7.5, 7.2], [7.5, 6], [5, 4.8], [6.5, 5.2]]); else { h = i(50, 70) / 10; L = arr(h + i(6, 20) / 10); }
      const a = Math.sqrt(L * L - h * h);
      return { u: 'm', rep: [a], tol: [0.06], pts: { A: [-a / 2 - 1, 0, 0], B: [a / 2 + 1, 0, 0], C: [a / 2 + 1, h, 0] }, p: { L, h, a },
        q: `L'échelle de Firmin mesure ${f(L)} m, pas un centimètre de plus. À quelle distance du mur poser son pied pour qu'elle arrive juste à la corniche C ? ${n == 4 ? '' : DIXIEME}`,
        mes: { BC: h }, non: { AB: "Le pied de l'échelle n'est pas encore posé. C'est toi qui vas décider où.", AC: `L'échelle mesurera ${f(L)} m, Firmin te l'a dit.` }, hauts: {}, faits: [`Échelle : ${f(L)} m`], connus: { AC: L },
        fig: { segs: ['AB', 'BC', 'AC'], droits: ['ABC'], cible: 'AB' },
        pieges: [{ v: [L - h], m: "Tu as soustrait les longueurs. Avec Pythagore, on soustrait les carrés." }, { v: [Math.hypot(L, h)], m: "Le pied serait plus loin que la longueur de l'échelle ! Quel est le plus long côté du triangle ?" }, { v: [L * L - h * h], m: "Ça, c'est le carré de la distance. Il manque une étape." }],
        pistes: ["Cette fois, tu connais l'échelle. Est-ce l'hypoténuse, ou un côté de l'angle droit ?", "L'échelle est l'hypoténuse. Écris l'égalité de Pythagore, puis isole le côté que tu cherches."],
        red: ['Le triangle ABC est rectangle en B.', "D'après le théorème de Pythagore :", 'AC² = AB² + BC²', `${f(L)}² = AB² + ${f(h)}²`, `AB² = ${f(L * L)} − ${f(h * h)} = ${f(L * L - h * h)}`, `AB = √${f(L * L - h * h)} ${env(a)}`, `Le pied de l'échelle doit être à ${Math.abs(a - arr(a)) < 1e-9 ? '' : 'environ '}${f(a, 1)} m du mur.`] };
    }
    const k = n == 4 ? un([[8, 6], [12, 5], [12, 3.5], [7.2, 3]]) : [i(90, 140) / 10, i(28, 45) / 10], [d, dif] = k, h2 = i(25, 35) / 10, t = n == 3 ? i(6, 12) / 10 : 0, h1 = arr(h2 + t + dif), L = Math.hypot(d, dif);
    return { u: 'm', rep: [L], tol: [0.06], pts: { A: [-d / 2, 0, 0], B: [-d / 2, h1, 0], C: [d / 2, t, 0], D: [d / 2, h2 + t, 0], ...(t ? { E: [d / 2, 0, 0] } : {}) }, p: { d, h1, h2, t, L, dif },
      q: `Quelle longueur de câble pour la tyrolienne, du haut du mât B au haut du mât D ? ${n == 4 ? '' : DIXIEME}`,
      mes: { AB: h1, CD: h2, ...(t ? { AE: d, CE: t, DE: arr(h2 + t) } : { AC: d }) }, non: { BD: 'Pas de câble, pas de mesure. Tout le reste, tu peux.' }, hauts: {}, faits: ['Les deux mâts sont verticaux.', ...(t ? ["Attention : le deuxième mât est posé sur un rocher."] : [])],
      fig: { segs: ['AB', 'CD', ...(t ? ['AE', 'CE'] : ['AC']), 'BD'], droits: [], cible: 'BD', cachee: n == 3 },
      pieges: [{ v: [Math.hypot(d, h1)], m: "Dans ton triangle, le mât de gauche compte en entier. Mais le câble ne descend pas jusqu'au sol." }, { v: [Math.hypot(d, h2)], m: 'Le câble ne descend pas de toute la hauteur du petit mât.' }, ...(t ? [{ v: [Math.hypot(d, h1 - h2)], m: 'Tu as oublié le rocher sous le deuxième mât.' }] : []), { v: [d], m: 'Le câble est en pente : il est plus long que la distance au sol.' }, { v: [d + dif], m: 'Tu as additionné les deux côtés. Le câble coupe tout droit.' }, { v: [L * L], m: "Ça, c'est le carré de la longueur. Il manque une étape." }],
      pistes: ["Il n'y a pas encore de triangle rectangle. Où pourrais-tu en faire apparaître un ?", `Imagine une ligne horizontale qui part du haut du petit mât, jusqu'au grand. De combien le câble descend-il ?`],
      red: [`Je trace l'horizontale passant par D. Elle coupe (AB) en H.`, `BH = ${f(h1)} − ${f(h2 + t)} = ${f(dif)} m et HD = ${f(d)} m.`, 'Le triangle BHD est rectangle en H.', "D'après le théorème de Pythagore :", 'BD² = BH² + HD²', `BD² = ${f(dif)}² + ${f(d)}² = ${f(L * L)}`, `BD = √${f(L * L)} ${env(L)}`, `Le câble doit ${mesure(L).replace('mesure', 'mesurer')} m.`] };
  },

  // ── L'île aux Géants : Thalès ────────────────────────────────────────────
  geants(e, n, r, i, un) {
    if (e == 1) {
      let b, s, k; do { b = i(12, 20) / 10; s = i(16, 28) / 10; k = un([2.5, 3, 3.5, 4, 4.5]); } while (b * k < 4.5 || b * k > 8 || s * k > 11);
      const S = arr(s * k, 3), H = b * k, x0 = S / 2;
      return { u: 'm', rep: [H], tol: [0.06], pts: { O: [x0, 0, 0], A: [x0 - s, 0, 0], B: [x0 - s, b, 0], C: [x0 - S, 0, 0], D: [x0 - S, H, 0] }, p: { b, s, S, H },
        q: `Quelle est la hauteur CD du géant ? Je dois monter mon échafaudage pile à cette hauteur pour lui poser son chapeau.`,
        mes: { AO: s, AB: b, CO: S, AC: arr(S - s, 3) }, hauts: { D: "Le haut du géant est hors de portée de ta corde. Son ombre, elle, est au sol." }, faits: ["Le bâton et le géant sont verticaux. Le soir, leurs ombres s'arrêtent au même point O."],
        fig: { segs: ['OC', 'AB', 'CD', 'OD'], droits: ['OAB', 'OCD'], cible: 'CD' },
        pieges: [{ v: [b * (S - s) / s], m: "Attention : l'ombre du géant part de son pied C, et va jusqu'à O. Pas jusqu'au bâton." }, { v: [b * s / S], m: 'Le géant serait plus petit que le bâton ! Vérifie quel triangle est le grand.' }, { v: [b + S - s], m: "Quand l'ombre grandit, la hauteur est multipliée. On ne lui ajoute pas la même longueur." }, { v: [S * s / b], m: 'Tu as échangé le bâton et son ombre.' }],
        pistes: ['Vois-tu les deux triangles, un petit et un grand, qui partent tous les deux du point O ?', "Le bâton et le géant sont parallèles. Écris les quotients : grand triangle en haut, petit triangle en bas."],
        red: ['Les points O, A, C sont alignés, les points O, B, D aussi.', '(AB) et (CD) sont perpendiculaires au sol, donc (AB) // (CD).', "D'après le théorème de Thalès :", `${frac('OC', 'OA')} = ${frac('OD', 'OB')} = ${frac('CD', 'AB')}`, `${frac(f(S), f(s))} = ${frac('CD', f(b))}`, `CD = ${f(S)} × ${f(b)} ÷ ${f(s)} = ${f(H)}`, `Le géant mesure ${f(H)} m.`] };
    }
    if (e == 2) {
      let od, de, k, w; do { od = i(16, 30) / 10; de = i(14, 28) / 10; k = un([2, 2.5, 3]); w = de * k; } while (w < 4.5 || w > 7.6 || od * k > 7.6);
      const ob = arr(od * k, 3), x0 = (ob - od) / 2;
      return { u: 'm', rep: [w], tol: [0.06], pts: { O: [x0, 0, 1], B: [x0 - ob, 0, 1], A: [x0 - ob, 0, 1 - w], D: [x0 + od, 0, 1], E: [x0 + od, 0, 1 + de] }, p: { ob, od, de, w }, vue: 'haut',
        q: `Quelle est la largeur AB de la rivière ? La passerelle partira de B pour arriver en A.`,
        mes: { BO: ob, DO: od, DE: de, BD: arr(ob + od, 3) }, hauts: { A: "Le point A est de l'autre côté de l'eau. Reste sur ta rive : tout ce qu'il faut y est." }, faits: ['(AB) et (DE) sont perpendiculaires à la berge (BD).', "De E, on voit A pile derrière O : A, O et E sont alignés."],
        fig: { plan: 'xz', segs: ['AB', 'BD', 'DE', 'AE'], droits: ['ABO', 'ODE'], cible: 'AB' },
        pieges: [{ v: [de * od / ob], m: 'La rivière serait plus étroite que DE. Pourtant, le triangle ABO est le plus grand des deux.' }, { v: [ob * od / de], m: 'Tu as mélangé les côtés : AB correspond à DE, OB correspond à OD.' }, { v: [de * (ob + od) / od], m: "BD, c'est toute la berge. Le côté du grand triangle s'arrête en O." }, { v: [de + ob - od], m: "D'un triangle à l'autre, les longueurs sont multipliées. On n'ajoute pas." }],
        pistes: ['Deux triangles se touchent par un sommet, comme un papillon. Lesquels ?', "Les triangles OAB et OED forment un papillon. Quel côté de l'un correspond à AB dans l'autre ?"],
        red: ['Les points A, O, E sont alignés, les points B, O, D aussi.', '(AB) et (DE) sont perpendiculaires à (BD), donc (AB) // (DE).', "D'après le théorème de Thalès :", `${frac('OB', 'OD')} = ${frac('OA', 'OE')} = ${frac('AB', 'DE')}`, `${frac(f(ob), f(od))} = ${frac('AB', f(de))}`, `AB = ${f(ob)} × ${f(de)} ÷ ${f(od)} = ${f(w)}`, `La rivière mesure ${f(w)} m de large.`] };
    }
    if (n == 4) {
      let a, c, b, H, t; do { a = i(20, 34) / 10; c = i(40, 80) / 10; b = i(14, 26) / 10; t = arr(a + c); H = b * t / a; } while (H < 5 || H > 8.4 || Math.abs(H - arr(H)) < 0.02);
      const x0 = t / 2;
      return { u: 'm', rep: [H], tol: [0.06], pts: { O: [x0, 0, 0], A: [x0 - a, 0, 0], B: [x0 - a, b, 0], C: [x0 - t, 0, 0], D: [x0 - t, H, 0] }, p: { b, s: a, S: t, H },
        q: `Ce géant-là tient à son chapeau. Quelle est sa hauteur CD ? ${DIXIEME}`,
        mes: { AO: a, AB: b, AC: c }, non: { CO: 'Un rocher gêne : ta corde ne va que de O à A, ou de A à C.' }, hauts: { D: 'Le haut du géant est hors de portée de ta corde.' }, faits: ["Le bâton et le géant sont verticaux. Leurs ombres s'arrêtent au même point O."],
        fig: { segs: ['OC', 'AB', 'CD', 'OD'], droits: ['OAB', 'OCD'], cible: 'CD', cachee: true },
        pieges: [{ v: [b * c / a], m: "AC n'est pas un côté du grand triangle : il part de O, pas de A." }, { v: [b * a / t], m: 'Le géant serait plus petit que le bâton !' }, { v: [b + c], m: "D'un triangle à l'autre, les longueurs sont multipliées. On n'ajoute pas." }],
        pistes: ["Dessine les deux triangles qui partent de O. As-tu mesuré les bons côtés ?", "Il te manque la longueur de toute l'ombre, de O jusqu'à C. Tu as mesuré ses deux morceaux."],
        red: [`OC = OA + AC = ${f(a)} + ${f(c)} = ${f(t)} m.`, 'Les points O, A, C sont alignés, les points O, B, D aussi, et (AB) // (CD).', "D'après le théorème de Thalès :", `${frac('OC', 'OA')} = ${frac('OD', 'OB')} = ${frac('CD', 'AB')}`, `${frac(f(t), f(a))} = ${frac('CD', f(b))}`, `CD = ${f(t)} × ${f(b)} ÷ ${f(a)} ${env(H)}`, `Le géant ${mesure(H)} m.`] };
    }
    let eye, b, l, L, dif, H; do { eye = i(12, 15) / 10; b = i(20, 28) / 10; l = i(20, 34) / 10; L = i(80, 120) / 10; dif = arr(b - eye); H = eye + dif * L / l; } while (H < 5 || H > 8.4 || Math.abs(H - arr(H)) < 0.02);
    const x0 = L / 2;
    return { u: 'm', rep: [H], tol: [0.06], pts: { P: [x0, 0, 0], O: [x0, eye, 0], A: [x0 - l, 0, 0], B: [x0 - l, b, 0], C: [x0 - L, 0, 0], D: [x0 - L, H, 0] }, p: { eye, b, l, L, H, s: l, S: L },
      q: `Pas de soleil aujourd'hui. Depuis ton œil O, le haut du bâton B cache pile le haut du géant D. Quelle est sa hauteur CD ? ${DIXIEME}`,
      mes: { OP: eye, AB: b, AP: l, CP: L, AC: arr(L - l) }, hauts: { D: 'Le haut du géant est hors de portée de ta corde.' }, faits: ['Ton œil O est à la verticale de P.', 'Les points O, B et D sont alignés.'],
      fig: { segs: ['PC', 'OP', 'AB', 'CD', 'OD'], droits: [], cible: 'CD', cachee: true },
      pieges: [{ v: [b * L / l], m: "Ton œil n'est pas au ras du sol. Le petit triangle ne descend pas jusqu'à A." }, { v: [dif * L / l], m: 'Tu y es presque : ça, c\'est la hauteur du géant au-dessus de ton œil.' }, { v: [eye + dif * (L - l) / l], m: "La distance jusqu'au géant se compte depuis toi, pas depuis le bâton." }, { v: [dif * L / l + b], m: "Le triangle commence à la hauteur de l'œil, pas à celle du bâton." }],
      pistes: ["Trace une ligne horizontale à la hauteur de ton œil. Quels triangles apparaissent au-dessus ?", "Au-dessus de cette ligne, le bâton ne dépasse que d'un morceau. Calcule ce morceau, puis pense à ce qu'il faudra ajouter à la fin."],
      red: ["Je trace l'horizontale passant par O. Elle coupe (AB) en M et (CD) en N.", `MB = ${f(b)} − ${f(eye)} = ${f(dif)} m, OM = ${f(l)} m et ON = ${f(L)} m.`, 'Les triangles OMB et OND ont un angle commun en O et un angle droit : ils sont semblables.', `${frac('ON', 'OM')} = ${frac('ND', 'MB')}`, `ND = ${f(L)} × ${f(dif)} ÷ ${f(l)} ${env(dif * L / l, 2)}`, `CD = CN + ND = ${f(eye)} + ${f(dif * L / l, 2)} ≈ ${f(H, 1)}`, `Le géant ${mesure(H)} m.`] };
  },

  // ── Le Vieux Phare : d'équerre (4e), trigonométrie (3e) ──────────────────
  phare(e, n, r, i, un) {
    if (n == 4) {
      if (e == 2) {
        const [a, b] = un([[3, 4], [4.5, 6], [2.5, 6], [3.6, 4.8]]), L = Math.hypot(a, b);
        return { u: 'm', rep: [L], tol: [0.03], pts: { A: [-a / 2, 0, 0], B: [a / 2, 0, 0], C: [a / 2, b, 0] }, p: { a, b, L, equerre: true },
          q: `Le nouveau mât penche au bout de sa corde. Quelle longueur de corde AC faut-il pour qu'il soit parfaitement vertical ?`,
          mes: { AB: a, BC: b }, non: { AC: 'La corde est encore molle. À toi de décider sa longueur.' }, hauts: {}, faits: ['Le sol est horizontal. Le pied B du mât est fixé.'], fig: { segs: ['AB', 'BC', 'AC'], droits: [], cible: 'AC' },
          pieges: [{ v: [a + b], m: 'Avec cette longueur, le mât se couche par terre : A, B et C seraient alignés.' }, { v: [L * L], m: "Ça, c'est le carré de la longueur. Il manque une étape." }],
          pistes: ["Quel genre de triangle est ABC quand le mât est vertical ?", 'Si le mât est vertical, le triangle est rectangle en B. La corde est alors son hypoténuse.'],
          red: ['Le mât est vertical si le triangle ABC est rectangle en B.', "D'après la réciproque du théorème de Pythagore, il suffit que :", 'AC² = AB² + BC²', `AC² = ${f(a)}² + ${f(b)}² = ${f(L * L)}`, `AC = √${f(L * L)} = ${f(L)}`, `Avec ${f(L)} m de corde, le mât est vertical.`] };
      }
      const bons = e == 1 ? [[3, 4, 5], [5, 12, 13], [6, 8, 10], [8, 15, 17]] : [[2, 4.8, 5.2], [3.6, 7.7, 8.5], [2.8, 4.5, 5.3], [3.3, 5.6, 6.5]];
      const faux = e == 1 ? [[4, 6, 7], [5, 6, 8], [6, 7, 9], [4, 7, 8], [3, 6, 7]] : [[3, 5.2, 6.1], [2.4, 5, 5.6], [3.5, 5.5, 6.4], [4.1, 5.3, 6.8], [3.2, 6.1, 6.8]];
      const L3 = [un(bons)]; while (L3.length < 3) { const x = un(faux); if (!L3.includes(x)) L3.push(x); }
      for (let j = 2; j; j--) { const k = Math.floor(r() * (j + 1));[L3[j], L3[k]] = [L3[k], L3[j]]; }
      const ech = e == 1 ? 0.5 : 1, tri = L3.map(t => t.map(x => arr(x * (t[1] > 9 ? 0.4 : t[1] > 7.9 && e == 1 ? 0.5 : e == 1 ? 1 : ech), 2))), bon = L3.findIndex(t => Math.abs(t[0] ** 2 + t[1] ** 2 - t[2] ** 2) < 1e-9);
      const pts = {}, mes = {}, segs = [], N = [['A', 'B', 'C'], ['D', 'E', 'F'], ['G', 'H', 'I']];
      const lar = tri.reduce((s, t) => s + t[0], 0) + 5; let x = -lar / 2;
      const places = tri.map((t, j) => { const [a, b, c] = t, [P, Q, R] = N[j], cos = (a * a + b * b - c * c) / (2 * a * b), th = Math.acos(cos), x1 = x + a; pts[P] = [x, 0, 0]; pts[Q] = [x1, 0, 0]; pts[R] = [x1 - b * Math.cos(th), b * Math.sin(th), 0]; x = x1 + 2.5; mes[cle(P, Q)] = a; mes[cle(Q, R)] = b; mes[cle(P, R)] = c; segs.push(P + Q, Q + R, P + R); return { a, b, c, th }; });
      const t = tri[bon], [P, Q, R] = N[bon];
      return { choix: ['Mât 1', 'Mât 2', 'Mât 3'], u: '', rep: [bon], tol: [0.1], pts, p: { tri: places, bon }, mes, hauts: {}, faits: ['Le sol est horizontal. Un mât est vertical si son triangle est rectangle au pied du mât.'],
        q: `Un seul de ces mâts est bien vertical. Sur lequel accrocher la lampe ? À l'œil, on se trompe : mesure et calcule.`,
        fig: { segs, droits: [], cible: '' }, pieges: tri.map((u, j) => ({ v: [j], m: `Regarde les nombres : ${f(u[0])}² + ${f(u[1])}² = ${f(u[0] ** 2 + u[1] ** 2)}, mais ${f(u[2])}² = ${f(u[2] ** 2)}. Ce n'est pas égal.` })).filter((_, j) => j != bon),
        pistes: ['Quel côté serait l\'hypoténuse, si le mât était vertical ?', 'Pour chaque mât, calcule à part le carré du plus long côté, puis la somme des carrés des deux autres. Compare.'],
        red: [`Mât ${bon + 1} : le plus long côté est [${P}${R}].`, `${P}${R}² = ${f(t[2])}² = ${f(t[2] ** 2)}`, `${P}${Q}² + ${Q}${R}² = ${f(t[0])}² + ${f(t[1])}² = ${f(t[0] ** 2 + t[1] ** 2)}`, `Or ${P}${R}² = ${P}${Q}² + ${Q}${R}².`, `D'après la réciproque du théorème de Pythagore, le triangle ${P}${Q}${R} est rectangle en ${Q}.`, `Le mât ${bon + 1} est vertical. Pour les deux autres, l'égalité est fausse : d'après la contraposée, ils penchent.`] };
    }
    if (e == 3) {
      let a, b, th; do { a = i(60, 110) / 10; b = i(40, 80) / 10; th = Math.atan(b / a) / deg; } while (th < 28 || th > 50 || Math.abs(th % 1 - 0.5) < 0.08);
      return { u: '°', rep: [th], tol: [0.51], pts: { A: [-a / 2, 0, 0], B: [a / 2, 0, 0], C: [a / 2, b, 0] }, p: { a, b, th },
        q: `De quel angle faut-il lever le projecteur posé en A, pour éclairer le miroir C ? Arrondis au degré.`,
        mes: { AB: a, BC: b }, non: { AC: "C'est le trajet de la lumière. Impossible d'y tendre une corde." }, hauts: {}, faits: ['Le mur est vertical, le sol est horizontal.'], fig: { segs: ['AB', 'BC', 'AC'], droits: ['ABC'], cible: '^A', cachee: true },
        pieges: [{ v: [90 - th], m: "Ça, c'est l'angle en C. Lequel des côtés est en face de A ?" }, { v: [b / a], m: "Ça, c'est la tangente de l'angle. Il faut encore remonter à l'angle." }, { v: [Math.asin(b / a) / deg], m: "Avec le sinus, il faut l'hypoténuse. Tu ne la connais pas." }, { v: [Math.acos(Math.min(1, b / a)) / deg], m: "Avec le cosinus, il faut l'hypoténuse. Tu ne la connais pas." }, { v: [Math.atan(b / a)], m: 'Ta calculatrice est en radians ! Ici, on compte en degrés.' }],
        pistes: ["Tu cherches un angle, et tu connais deux longueurs. Pour l'angle en A, comment s'appellent-elles ?", "Tu connais le côté opposé et le côté adjacent. Quelle fonction de la leçon retrouve un angle avec eux ?"],
        red: ['Le triangle ABC est rectangle en B.', `tan(${ang('BAC')}) = ${frac('BC', 'AB')} = ${frac(f(b), f(a))}`, `${ang('BAC')} = arctan(${f(b)} ÷ ${f(a)})`, `${ang('BAC')} ≈ ${f(th, 0)}°`, `Il faut lever le projecteur d'environ ${f(th, 0)}°.`] };
    }
    let al, d, H; do { al = i(28, 52); if (e == 1) { d = i(60, 110) / 10; H = d * Math.tan(al * deg); } else { H = i(45, 80) / 10; d = H / Math.tan(al * deg); } } while (H < 4.5 || H > 8.5 || d > 12.5 || d < 4.5 || al == 45);
    const L = Math.hypot(d, H), pts = { A: [-d / 2, 0, 0], B: [d / 2, 0, 0], C: [d / 2, H, 0] }, angles = { A: { v: al, de: 'B', a: 'C' } };
    if (e == 1) return { u: 'm', rep: [H], tol: [0.06], pts, p: { d, H, al, tour: true }, mes: { AB: d }, angles, hauts: { C: 'Trop haut pour la corde. Mais ton sextant, lui, peut viser le sommet.' }, faits: ['Le phare est vertical, le sol est horizontal.'],
      q: `Quelle est la hauteur BC du phare ? La nacelle doit monter pile au niveau de la lampe. Arrondis au dixième.`, fig: { segs: ['AB', 'BC', 'AC'], droits: ['ABC'], cible: 'BC' },
      pieges: [{ v: [d * Math.sin(al * deg)], m: "Le sinus utilise l'hypoténuse. Tu as mesuré quel côté ?" }, { v: [d * Math.cos(al * deg)], m: "Le cosinus relie l'adjacent et l'hypoténuse. Toi, tu cherches l'opposé." }, { v: [d / Math.tan(al * deg)], m: "L'opposé est en haut dans la tangente. Reprends ton produit en croix." }, { v: [d * Math.tan(al), Math.abs(d * Math.tan(al))], m: 'Ta calculatrice est en radians ! Ici, on compte en degrés.' }],
      pistes: ["Pour l'angle que tu as mesuré, comment s'appellent le côté que tu connais et celui que tu cherches ?", "Tu connais l'adjacent, tu cherches l'opposé. Quelle égalité de la leçon utilise ces deux-là, sans l'hypoténuse ?"],
      red: ['Le triangle ABC est rectangle en B.', `tan(${ang('BAC')}) = ${frac('BC', 'AB')}`, `tan(${al}°) = ${frac('BC', f(d))}`, `BC = ${f(d)} × tan(${al}°) ≈ ${f(H, 1)}`, `Le phare mesure environ ${f(H, 1)} m.`] };
    return { u: 'm', rep: [L], tol: [0.06], pts, p: { d, H, al, L }, mes: { BC: H }, angles, non: { AC: "Le hauban n'est pas encore posé. Calcule sa longueur.", AB: "Des rochers gênent : la corde ne passe pas au sol." }, hauts: {}, faits: ['Le mât est vertical, le sol est horizontal.'],
      q: `Quelle longueur de hauban, de l'anneau A jusqu'au sommet C du mât ? Arrondis au dixième.`, fig: { segs: ['AB', 'BC', 'AC'], droits: ['ABC'], cible: 'AC' },
      pieges: [{ v: [H * Math.sin(al * deg)], m: 'Le hauban serait plus court que le mât. Impossible : reprends ton produit en croix.' }, { v: [H / Math.cos(al * deg)], m: "BC est-il à côté de l'angle A, ou en face ?" }, { v: [H / Math.tan(al * deg)], m: "Ça, c'est la distance au sol, AB." }, { v: [H * Math.tan(al * deg)], m: "La tangente n'utilise pas l'hypoténuse. Et c'est elle que tu cherches." }],
      pistes: ["Pour l'angle en A, comment s'appellent le mât et le hauban ?", "Tu connais l'opposé et tu cherches l'hypoténuse. Choisis l'égalité de la leçon, puis fais attention au produit en croix."],
      red: ['Le triangle ABC est rectangle en B.', `sin(${ang('BAC')}) = ${frac('BC', 'AC')}`, `sin(${al}°) = ${frac(f(H), 'AC')}`, `AC = ${f(H)} ÷ sin(${al}°) ≈ ${f(L, 1)}`, `Le hauban doit mesurer environ ${f(L, 1)} m.`] };
  },

  // ── L'île aux Citernes : volumes ─────────────────────────────────────────
  citernes(e, n, r, i, un) {
    const g = n == 4 ? ['pave', 'cyl', 'cone'][e - 1] : ['cyl', 'cone', 'k'][e - 1];
    const niveau = (h) => ({ M: [0, 0.6, 0], N: [0, 0.6 + h, 0] });
    if (g == 'pave') {
      const L = i(40, 70) / 10, l = i(20, 35) / 10, h = i(12, 26) / 10, V = L * l * h * 1000;
      return { u: 'L', rep: [V], tol: [Math.max(5, V * 0.002)], pts: { A: [-L / 2, 0.6 + h, l / 2], B: [L / 2, 0.6 + h, l / 2], C: [L / 2, 0.6 + h, -l / 2], M: [-L / 2, 0.6, l / 2] }, p: { g, L, l, h, V, aire: L * l },
        q: `Le radeau doit monter jusqu'au rebord du bassin. Combien de litres d'eau faut-il verser ?`, mes: { AB: L, BC: l, AM: h }, hauts: {}, faits: ["Le bassin est un pavé droit. Il est vide pour l'instant.", 'Rappel : 1 m³ = 1 000 L'], fig: { solide: 'pave' },
        pieges: [{ v: [L * l * h], m: 'Ça, ce sont des mètres cubes. Moi, je verse des litres.' }, { v: [L * l * 1000, L * l], m: "Tu as calculé l'aire du fond. Il manque la hauteur d'eau." }, { v: [(L + l + h) * 1000, L + l + h], m: 'Un volume, ce sont des longueurs multipliées, pas additionnées.' }, { v: [L * l * h * 100, L * l * h * 10], m: 'Dans un mètre cube, il y a mille litres.' }],
        pistes: ["Quelle est la forme de l'eau quand le bassin est plein ?", "L'eau prend la forme d'un pavé droit. Trouve ses trois dimensions, puis pense à convertir les mètres cubes en litres."],
        red: ["L'eau forme un pavé droit.", `V = L × l × h = ${f(L)} × ${f(l)} × ${f(h)} = ${f(L * l * h)} m³`, '1 m³ = 1 000 L', `V = ${f(V)} L`, `Il faut verser ${f(V)} litres.`] };
    }
    if (g == 'cyl') {
      const D = i(30, 56) / 10, h = i(14, 26) / 10, R = D / 2, V = Math.PI * R * R * h;
      return { u: 'm³', rep: [V], tol: [0.08], pts: { A: [-R, 0.6 + h, 0], B: [R, 0.6 + h, 0], M: [-R, 0.6, 0] }, p: { g, R, h, V, aire: Math.PI * R * R },
        q: `Cette citerne est ronde. Combien de mètres cubes d'eau pour que le radeau arrive au rebord ? Arrondis au dixième.`, mes: { AB: D, AM: h }, hauts: {}, faits: ['La citerne est un cylindre. [AB] passe par le centre.'], fig: { solide: 'cyl' },
        pieges: [{ v: [Math.PI * D * D * h], m: "AB, c'est le diamètre. La formule demande le rayon." }, { v: [2 * Math.PI * R * h], m: "Là, tu as calculé l'aire du tour. Pour le fond, le rayon est au carré." }, { v: [Math.PI * R * R], m: "Ça, c'est l'aire du fond. Il manque la hauteur." }, { v: [V * 1000], m: "Tu as converti en litres. Ici, je compte en mètres cubes." }, { v: [Math.PI * R * h], m: "Dans l'aire du disque, le rayon est au carré." }, { v: [V / 3], m: 'On divise par trois pour un cône. Ici, c\'est un cylindre.' }],
        pistes: ["Quelle est la forme de l'eau ? Et qu'as-tu mesuré au juste avec AB ?", "Commence par l'aire du disque du fond. Attention : AB traverse tout le disque."],
        red: [`Le rayon est ${f(D)} ÷ 2 = ${f(R)} m.`, 'V = π × r² × h', `V = π × ${f(R)}² × ${f(h)} ≈ ${f(V, 1)}`, `Il faut environ ${f(V, 1)} m³ d'eau.`] };
    }
    if (g == 'cone') {
      const [rc, hc, R, h, N] = un(n == 4 ? [[0.5, 0.6, 1.5, 1.6, 72], [0.5, 1.2, 2, 1.5, 60], [0.6, 1, 1.8, 2, 54], [0.8, 0.9, 1.6, 1.8, 24], [0.5, 1.5, 1.5, 2, 36]] : [[0.6, 1.2, 1.8, 2, 45], [0.5, 0.9, 1.5, 1.8, 54], [0.8, 1.5, 2, 1.6, 20], [0.4, 0.8, 1.2, 1.6, 54], [0.5, 1.2, 1.5, 1.6, 36], [0.6, 1, 1.5, 1.6, 30]]);
      const Vc = Math.PI * rc * rc * hc / 3, V = Math.PI * R * R * h, x = -3.2;
      return { u: 'seaux', rep: [N], tol: [0.4], pts: { A: [x - R + 1.6, 0.6 + h, 0], B: [x + R + 1.6, 0.6 + h, 0], M: [x - R + 1.6, 0.6, 0], S: [3.2, 0.3, 0], P: [3.2, 0.3 + hc, 0], Q: [3.2 + rc, 0.3 + hc, 0] }, p: { g, R, h, V, Vc, N, rc, hc, dx: x + 1.6, aire: Math.PI * R * R },
        q: `On ne peut remplir cette citerne qu'avec un seau en forme de cône. Combien de seaux bien pleins faut-il ?`, mes: { AB: 2 * R, AM: h, PQ: rc, PS: hc }, hauts: {}, faits: ['La citerne est un cylindre. [AB] passe par le centre.', 'Le seau est un cône : P est le centre du disque, S la pointe.'], fig: { solide: 'cone' },
        pieges: [{ v: [N / 3], m: "Tu as compté le seau comme un cylindre. Un cône contient trois fois moins." }, { v: [N * 4], m: 'AB est le diamètre de la citerne, pas son rayon.' }, { v: [N * 4 / 3], m: "Deux choses à revoir : AB est un diamètre, et le seau est un cône." }, { v: [V], m: "Ça, c'est le volume de la citerne. Combien de seaux y rentrent ?" }],
        pistes: ["Il y a deux solides ici. Lesquels, et que veux-tu savoir ?", "Calcule le volume de la citerne, puis celui d'un seau. Garde π dans tes calculs : tu verras, c'est plus précis."],
        red: [`Citerne : r = ${f(2 * R)} ÷ 2 = ${f(R)} m.`, `V = π × ${f(R)}² × ${f(h)} = ${f(R * R * h)}π ≈ ${f(V, 2)} m³`, `Seau : V = π × ${f(rc)}² × ${f(hc)} ÷ 3 = ${f(rc * rc * hc / 3, 3)}π ≈ ${f(Vc, 3)} m³`, `${f(R * R * h)}π ÷ (${f(rc * rc * hc / 3, 3)}π) = ${N}`, `Il faut ${N} seaux.`] };
    }
    const k = un([4, 5, 6]), v0 = un([80, 90, 110, 120, 150]), h0 = arr(un([1.4, 1.6, 1.8, 2, 2.2]) / k * (k % 2 ? 1 : 1), 3), hh = arr(Math.round(1.8 / k * 100) / 100, 2), H = arr(hh * k, 2), V = v0 * k ** 3, aire = V / 1000 / H, R = Math.sqrt(aire / Math.PI);
    return { u: 'L', rep: [V], tol: [Math.max(2, V * 0.002)], pts: { A: [-1.4 - R, 0.6 + H, 0], M: [-1.4 - R, 0.6, 0], C: [2.4 + R / k * 0 + 1.6, 0.3 + hh, 0], D: [2.4 + 1.6, 0.3, 0] }, p: { g: 'k', R, h: H, V, aire, k, v0, hh, dx: -1.4, e: h0 },
      q: `La petite citerne est la maquette exacte de la grande. Elle contient ${v0} L. Combien de litres pour remplir la grande ?`, mes: { AM: H, CD: hh }, hauts: {}, faits: [`Maquette : ${v0} L`, 'La grande citerne est un agrandissement de la maquette.'], fig: { solide: 'k' },
      pieges: [{ v: [v0 * k], m: "Les longueurs sont multipliées par ce nombre, oui. Mais les volumes ?" }, { v: [v0 * k * k], m: 'Ça, ce serait pour des aires. Un volume a trois dimensions.' }, { v: [v0 * 3 * k], m: 'Un cube, ce n\'est pas « fois trois » : on multiplie trois fois de suite.' }, { v: [k ** 3], m: 'C\'est par ce nombre que le volume est multiplié. Il manque le volume de la maquette.' }],
      pistes: ["Combien de fois la grande citerne est-elle plus haute que la petite ?", "Le coefficient d'agrandissement multiplie les longueurs. Que dit la leçon pour les volumes ?"],
      red: [`Le coefficient d'agrandissement est k = ${f(H)} ÷ ${f(hh)} = ${k}.`, 'Les longueurs sont multipliées par k, les volumes par k³.', `V = ${v0} × ${k}³ = ${v0} × ${k ** 3} = ${f(V)}`, `La grande citerne contient ${f(V)} litres.`] };
  },

  // ── Le Passage des Marées : vitesse ──────────────────────────────────────
  marees(e, n, r, i, un) {
    if (e == 3) {
      let vA, vB, tA, tB, d; do { vA = un([0.5, 0.8, 1]); vB = un([1.2, 1.5, 2, 2.5]); d = i(8, 12); tA = d / vA; tB = 0; var dB = i(6, 11); tB = dB / vB; } while (Math.abs(tA * 10 % 1) > 1e-9 && Math.abs(tA * 10 % 1 - 1) > 1e-9 || Math.abs(tB * 10 - Math.round(tB * 10)) > 1e-9 || tA - tB < 4 || tA - tB > 18);
      const t = arr(tA - tB, 3), kB = n == 3 ? arr(vB * 3.6, 2) : null;
      return { u: 's', rep: [t], tol: [0.11], pts: { A: [-d, 0.7, 0], P: [0, 0.7, 0], B: [dB, 0.7, 0] }, p: { dA: d, dB, vA, vB, t },
        q: `Deux radeaux doivent se croiser pile dans l'écluse P pour s'échanger le courrier. Le radeau A part tout de suite. Combien de secondes après lui le radeau B doit-il partir ?`,
        mes: { AP: d, BP: dB, AB: d + dB }, hauts: {}, faits: [`Radeau A : ${f(vA)} m/s`, `Radeau B : ${kB ? f(kB) + ' km/h' : f(vB) + ' m/s'}`], fig: { trajet: 'APB' },
        pieges: [{ v: [tA], m: "Ça, c'est la durée du trajet de A. Mais B met aussi du temps à arriver." }, { v: [tB], m: "Ça, c'est la durée du trajet de B. Quand doit-il partir ?" }, { v: [tA + tB], m: 'Ils arrivent en même temps : leurs durées ne se suivent pas, elles finissent ensemble.' }, ...(kB ? [{ v: [Math.abs(tA - dB / kB)], m: 'La vitesse de B est en km/h. Tes distances sont en mètres.' }] : [])],
        pistes: ['Combien de temps chaque radeau met-il pour atteindre P ?', "Calcule les deux durées séparément. Le plus rapide attend : combien de temps ?"],
        red: [`Radeau A : t = ${f(d)} ÷ ${f(vA)} = ${f(tA)} s`, ...(kB ? [`${f(kB)} km/h = ${f(kB * 1000)} m en 3 600 s, soit ${f(vB)} m/s.`] : []), `Radeau B : t = ${f(dB)} ÷ ${f(vB)} = ${f(tB)} s`, `Différence : ${f(tA)} − ${f(tB)} = ${f(t)} s`, `Le radeau B doit partir ${f(t)} secondes après A.`] };
    }
    if (n == 3 && e == 2) {
      let d, t, v; do { d = i(12, 20); t = un([6, 8, 9, 10, 12]); v = d / t * 3.6; } while (v < 4 || v > 9 || Math.abs(v * 10 - Math.round(v * 10)) > 1e-9);
      return { u: 'km/h', rep: [v], tol: [0.06], pts: { A: [-d / 2, 0.7, 0], P: [d / 2, 0.7, 0] }, p: { d, t, v: d / t, regle: 'v' }, mes: { AP: d }, hauts: {}, faits: [`La porte P s'ouvre ${t} secondes après le départ, et un court instant.`, 'Le moteur se règle en km/h.'], fig: { trajet: 'AP' },
        q: `À quelle vitesse régler le radeau, en km/h, pour arriver pile à l'ouverture de la porte ? ${DIXIEME}`,
        pieges: [{ v: [d / t], m: "C'est la bonne vitesse, mais en mètres par seconde. Le moteur est gradué en km/h." }, { v: [d / t / 3.6], m: 'Un mètre par seconde, ça fait plus d\'un kilomètre par heure. Reprends ta conversion.' }, { v: [t / d, t / d * 3.6], m: 'La vitesse, c\'est la distance divisée par la durée. Pas l\'inverse.' }, { v: [d * t], m: 'Pour une vitesse, on ne multiplie pas la distance par la durée.' }],
        pistes: ['Quelle distance le radeau doit-il parcourir, et en combien de temps ?', "Trouve d'abord combien de mètres il fait en une seconde. Ensuite, combien en une heure, donc en trois mille six cents secondes ?"],
        red: [`v = d ÷ t = ${d} ÷ ${t} ${env(d / t, 3)} m/s`, `En 3 600 s : ${d} ÷ ${t} × 3 600 = ${f(d / t * 3600)} m, soit ${f(v)} km.`, `Il faut régler le moteur sur ${f(v)} km/h.`] };
    }
    const kmh = n == 3 || e == 2; let v, d, t; do { v = kmh ? un([3.6, 4.5, 5.4, 7.2, 9]) / 3.6 : un([0.8, 1.2, 1.5, 1.6, 2]); d = i(12, 20); t = d / v; } while (Math.abs(t * 10 - Math.round(t * 10)) > 1e-9 || t < 6 || t > 17);
    return { u: 's', rep: [t], tol: [0.11], pts: { A: [-d / 2, 0.7, 0], P: [d / 2, 0.7, 0] }, p: { d, t, v, regle: 't' }, mes: { AP: d }, hauts: {}, faits: [`Radeau : ${kmh ? f(v * 3.6) + ' km/h' : f(v) + ' m/s'}`, "La porte ne s'ouvre qu'un court instant."], fig: { trajet: 'AP' },
      q: `Le radeau part de A à vitesse constante. Au bout de combien de secondes la porte P doit-elle s'ouvrir ?`,
      pieges: [{ v: [d * v], m: 'Avec un radeau plus rapide, tu trouverais une durée plus longue. Bizarre, non ?' }, { v: [v / d], m: 'Tu as divisé dans le mauvais sens.' }, ...(kmh ? [{ v: [d / (v * 3.6)], m: 'La vitesse est en km/h, mais ta distance est en mètres. Mets tout dans des unités qui vont ensemble.' }] : [])],
      pistes: ['Quelle distance le radeau doit-il parcourir ? Et que dit sa vitesse ?', kmh ? 'La vitesse donne des kilomètres et des heures. Combien de mètres fait-il en une seconde ?' : 'Sa vitesse te dit combien de mètres il fait en une seconde. Combien de secondes pour toute la distance ? Un tableau de proportionnalité peut aider.'],
      red: [...(kmh ? [`${f(v * 3.6)} km/h = ${f(v * 3600)} m en 3 600 s, soit ${f(v)} m/s.`] : []), `d = ${d} m`, `t = d ÷ v = ${d} ÷ ${f(v)} = ${f(t)} s`, `La porte doit s'ouvrir au bout de ${f(t)} secondes.`] };
  },

  // ── Le Comptoir de la Balance : équations ────────────────────────────────
  balance(e, n, r, i, un) {
    if (n == 3 && e == 3) {
      let m, b, M, k; do { m = i(12, 24); b = i(55, 90); k = i(5, 9); M = m * k + b + i(3, m - 2); } while (M % 5);
      return { u: 'caisses', rep: [k], tol: [0.01], pts: {}, p: { barge: true, m, b, M, k }, mes: {}, hauts: {}, faits: [`La barge porte au maximum ${M} kg.`, `Théodule pèse ${b} kg, et il monte à bord.`, `Chaque caisse pèse ${m} kg.`],
        q: `Combien de caisses peut-on charger au maximum, sans couler ?`, pieges: [{ v: [Math.floor(M / m)], m: "Et Théodule ? Il est à bord, lui aussi." }, { v: [k + 1], m: 'Une de trop. Quand on arrondit, il faut penser à la barge.' }, { v: [(M - b) / m], m: "Une caisse ne se coupe pas. Quel nombre entier convient ?" }],
        pistes: ["Appelle n le nombre de caisses. Quelle est la masse totale à bord ?", "Cette masse doit rester inférieure ou égale au maximum. Écris l'inéquation, puis résous-la comme une équation."],
        red: ['Soit n le nombre de caisses.', `${m}n + ${b} ≤ ${M}`, `${m}n ≤ ${M} − ${b}, soit ${m}n ≤ ${M - b}`, `n ≤ ${M - b} ÷ ${m} et ${M - b} ÷ ${m} ≈ ${f((M - b) / m, 2)}`, `n est un nombre entier : on peut charger ${k} caisses au maximum.`] };
    }
    let a, b, c, d, k, x;
    const forme = n == 4 ? ['ax+b=c', 'ax+b=cx+d', 'k(x+b)=cx+d'][e - 1] : ['ax+b=cx+d', 'k(x+b)=cx+d'][e - 1];
    do { x = e == 1 && n == 4 ? i(4, 12) : i(8, 30) / 2; k = i(2, 3); a = forme[0] == 'k' ? k : i(3, 5); b = i(2, 12); c = forme == 'ax+b=c' ? 0 : i(1, a - 1); d = forme[0] == 'k' ? k * (x + b) - c * x : a * x + b - c * x; } while (d <= b || d > 60 || d % 1 || (x % 1 && n == 4 && e < 3) || (forme[0] == 'k' && d <= k * b));
    const B = forme[0] == 'k' ? k * b : b, g = forme[0] == 'k' ? `${k}(x + ${b})` : `${a}x + ${b}`, dr = c ? `${c == 1 ? '' : c}x + ${d}` : `${d}`;
    return { u: 'kg', rep: [x], tol: [0.03], pts: {}, p: { a, b: B, c, d, k: forme[0] == 'k' ? k : 0, bs: b, x }, mes: {}, hauts: {}, manip: true, eq: `${g} = ${dr}`,
      faits: [forme[0] == 'k' ? `À gauche : ${k} filets. Dans chacun, une caisse et ${b} kg.` : `À gauche : ${a} caisses et ${b} kg.`, c ? `À droite : ${c} caisse${c > 1 ? 's' : ''} et ${d} kg.` : `À droite : ${d} kg.`, 'La balance est en équilibre.'],
      q: `Toutes ces caisses ont la même masse, x. Combien pèse une caisse ?`,
      pieges: [{ v: [(d + B) / (a - c)], m: 'Quand on retire des kilos à gauche, on les retire aussi à droite. On ne les ajoute pas.' }, { v: [d / (a - c)], m: 'Il reste des poids à gauche avec les caisses. Tu les as oubliés.' }, { v: [d - B], m: `Ça, c'est la masse de ${a - c} caisses.` }, ...(c ? [{ v: [(d - B) / (a + c)], m: "Il y a des caisses des deux côtés. En retirer à droite, c'est en retirer à gauche aussi." }, { v: [(d - B) / a], m: 'Et les caisses de droite ? Elles pèsent aussi.' }] : []), ...(k && forme[0] == 'k' ? [{ v: [(d - b) / (a - c)], m: 'Le poids est dans chaque filet. Tu ne l\'as compté qu\'une fois.' }] : [])],
      pistes: ["Que peux-tu retirer des deux côtés sans casser l'équilibre ?", "Retire d'abord les caisses qui sont des deux côtés, puis les kilos. Quand il ne reste que des caisses d'un côté, partage."],
      red: ["Soit x la masse d'une caisse, en kg.", `${g} = ${dr}`, ...(forme[0] == 'k' ? [`${k}x + ${B} = ${dr}`] : []), ...(c ? [`${a}x − ${c == 1 ? '' : c}x + ${B} = ${d}`, `${a - c == 1 ? '' : a - c}x + ${B} = ${d}`] : []), `${a - c == 1 ? '' : a - c}x = ${d} − ${B} = ${d - B}`, ...(a - c > 1 ? [`x = ${d - B} ÷ ${a - c} = ${f(x)}`] : []), `Une caisse pèse ${f(x)} kg.`] };
  },

  // ── L'île aux Feux : repérage et translation (4e), fonctions affines (3e) ─
  feux(e, n, r, i, un) {
    const V = (x, y) => [x, 0.12, -y];
    if (n == 4) {
      const c = () => [i(-6, 6), i(-4, 4)], bon = P => P.every(([x, y]) => Math.abs(x) <= 6 && Math.abs(y) <= 4 && (x || y)) && new Set(P.map(String)).size == P.length;
      if (e == 1) {
        let D; do D = [-i(2, 6), i(-4, 4)]; while (!D[1] || D[0] == D[1]);
        return { deux: true, u: '', lab: ['x', 'y'], rep: D, tol: [0.01, 0.01], pts: { D: V(...D) }, p: { grille: true, D, montre: ['D'] }, mes: {}, hauts: {}, vue: 'haut', faits: ['Une dalle mesure 1 unité. O est l\'origine du repère.'],
          q: `Ma fusée tombe où on lui dit. Quelles sont les coordonnées de la vasque D ?`, pieges: [{ v: [D[1], D[0]], m: "Tu as échangé les deux. L'abscisse se lit d'abord, sur l'axe horizontal." }, { v: [-D[0], D[1]], m: "D est à gauche de l'origine. Quel est le signe de son abscisse ?" }, { v: [D[0], -D[1]], m: "Regarde si D est au-dessus ou en dessous de l'origine." }, { v: [-D[0], -D[1]], m: 'Les deux signes sont à revoir.' }],
          pistes: ['Dans un repère, quel nombre écrit-on en premier ?', "Pars de O. De combien de dalles vas-tu vers la gauche ou la droite ? Et ensuite, vers le haut ou le bas ?"], red: [`D a pour abscisse ${f(D[0])} et pour ordonnée ${f(D[1])}.`, `D(${f(D[0])} ; ${f(D[1])})`] };
      }
      if (e == 2) {
        let A, B, C, D; do { A = c(); B = c(); C = c(); D = [C[0] + B[0] - A[0], C[1] + B[1] - A[1]]; } while (!bon([A, B, C, D]) || Math.abs(B[0] - A[0]) < 2 || Math.abs(B[1] - A[1]) < 2 || B[0] - A[0] == B[1] - A[1]);
        const vx = B[0] - A[0], vy = B[1] - A[1];
        return { deux: true, u: '', lab: ['x', 'y'], rep: D, tol: [0.01, 0.01], pts: { A: V(...A), B: V(...B), C: V(...C) }, p: { grille: true, D, montre: ['A', 'B', 'C'], fleche: ['A', 'B'], pt: { A, B, C } }, mes: {}, hauts: {}, vue: 'haut', faits: ['La translation qui transforme A en B transforme aussi C en D.'],
          q: `La vasque D a disparu dans la brume. Quelles sont ses coordonnées ?`, pieges: [{ v: [C[0] - vx, C[1] - vy], m: 'Tu as fait glisser C dans le mauvais sens. La flèche va de A vers B.' }, { v: [B[0] + C[0] - 0, B[1] + C[1]], m: "Ce qu'on reporte, c'est le déplacement de A à B, pas la position de B." }, { v: [D[1], D[0]], m: "Tu as échangé les deux. L'abscisse d'abord." }, { v: [C[0] + vx, C[1] - vy], m: 'Le déplacement horizontal est bon. Vérifie le vertical.' }, { v: [C[0] - vx, C[1] + vy], m: "Le déplacement vertical est bon. Vérifie l'horizontal." }],
          pistes: ['Pour aller de A à B, de combien de dalles faut-il glisser ?', 'Une translation fait glisser sans tourner. Reporte exactement le même glissement en partant de C.'],
          red: [`De A à B : ${Math.abs(vx)} dalles vers la ${vx > 0 ? 'droite' : 'gauche'}, ${Math.abs(vy)} vers le ${vy > 0 ? 'haut' : 'bas'}.`, 'La translation fait le même glissement à partir de C.', `Abscisse de D : ${f(C[0])} ${sg(vx)} = ${f(D[0])}`, `Ordonnée de D : ${f(C[1])} ${sg(vy)} = ${f(D[1])}`, `D(${f(D[0])} ; ${f(D[1])})`] };
      }
      let I, C, D; do { I = [i(-2, 2), i(-1, 1)]; C = c(); D = [2 * I[0] - C[0], 2 * I[1] - C[1]]; } while (!bon([C, D]) || !I[0] || !I[1] || Math.abs(C[0] - I[0]) < 2 || C[1] == I[1] || String(D) == String([-C[0], -C[1]]));
      return { deux: true, u: '', lab: ['x', 'y'], rep: D, tol: [0.01, 0.01], pts: { C: V(...C), I: V(...I) }, p: { grille: true, D, montre: ['C', 'I'], pt: { C, I } }, mes: {}, hauts: {}, vue: 'haut', faits: ['D est le symétrique de C par rapport au point I.'],
        q: `Dernier feu : la vasque D est le symétrique de C par rapport à I. Quelles sont ses coordonnées ?`, pieges: [{ v: [-C[0], -C[1]], m: "Ça, c'est le symétrique par rapport à l'origine O. Le centre, ici, c'est I." }, { v: [2 * I[0] - C[0], C[1]], m: 'Tu as fait un reflet, comme dans un miroir. Ici, on fait un demi-tour.' }, { v: [C[0], 2 * I[1] - C[1]], m: 'Tu as fait un reflet, comme dans un miroir. Ici, on fait un demi-tour.' }, { v: [D[1], D[0]], m: "Tu as échangé les deux. L'abscisse d'abord." }, { v: [...I], m: "Ça, c'est I. Il faut continuer d'autant de l'autre côté." }],
        pistes: ["Que représente I pour le segment qui relie C à D ?", "I est le milieu de [CD]. Compte le chemin de C jusqu'à I, puis refais le même à partir de I."],
        red: ['I est le milieu de [CD].', `De C à I : ${f(I[0] - C[0])} en abscisse et ${f(I[1] - C[1])} en ordonnée.`, 'Je refais le même chemin à partir de I.', `Abscisse de D : ${f(I[0])} ${sg(I[0] - C[0])} = ${f(D[0])}`, `Ordonnée de D : ${f(I[1])} ${sg(I[1] - C[1])} = ${f(D[1])}`, `D(${f(D[0])} ; ${f(D[1])})`] };
    }
    const F = (a, b, x) => a * x + b, ex = (a, b) => `${a == 1 ? '' : a == -1 ? '−' : f(a)}x${b ? ' ' + sg(b) : ''}`, dans = y => y >= 1 && y <= 9;
    if (e == 1) {
      let a, b, x, y; do { a = un([0.5, 1.5, 2, -1, -0.5, -1.5]); b = i(1, 8); x = i(3, 9); y = F(a, b, x); } while (!dans(y) || y == b || !dans(F(a, b, 1)));
      return { u: 'm', rep: [y], tol: [0.01], pts: {}, p: { mur: true, droites: [[a, b]], anneau: [x, y], cache: true, x }, mes: {}, hauts: {}, faits: [`Le rayon suit la droite de la fonction f(x) = ${ex(a, b)}.`, `L'anneau est accroché à l'abscisse ${x}.`],
        q: `À quelle hauteur placer l'anneau pour que le rayon passe dedans ?`, pieges: [{ v: [a * x], m: "Tu as oublié d'ajouter l'ordonnée à l'origine." }, { v: [(a + b) * x], m: 'On multiplie x d\'abord. L\'addition vient après.' }, { v: [x], m: "Ça, c'est l'abscisse de l'anneau. Je cherche sa hauteur." }, { v: [a * x - b], m: 'Vérifie le signe du nombre ajouté.' }, { v: [b - a * x], m: "Vérifie le signe du coefficient directeur." }],
        pistes: ["L'anneau est sur la droite. Que représente sa hauteur, pour la fonction f ?", "La hauteur est l'image de l'abscisse. Remplace x dans l'expression de la fonction."], red: [`La hauteur cherchée est l'image de ${x} par f.`, `f(${x}) = ${f(a)} × ${x} ${sg(b)}`, `f(${x}) = ${f(y)}`, `L'anneau doit être à ${f(y)} m de haut.`] };
    }
    if (e == 2) {
      let a, b, x1, x2, y1, y2; do { a = un([0.5, 1.5, 1, 2, -0.5, -1, -1.5]); b = i(1, 9); x1 = i(1, 4); x2 = i(5, 10); y1 = F(a, b, x1); y2 = F(a, b, x2); } while (!dans(y1) || !dans(y2) || y1 % 1 || y2 % 1 || a == b);
      return { deux: true, u: '', lab: ['a', 'b'], rep: [a, b], tol: [0.01, 0.01], pts: {}, p: { mur: true, droites: [], anneaux: [[x1, y1], [x2, y2]], regle: true }, mes: {}, hauts: {}, faits: [`Premier anneau : (${x1} ; ${f(y1)})`, `Second anneau : (${x2} ; ${f(y2)})`, 'Le rayon suit la droite de f(x) = ax + b.'],
        q: `Règle le rayon pour qu'il traverse les deux anneaux. Que valent a et b ?`, pieges: [{ v: [b, a], m: 'Tu as échangé a et b. Le coefficient directeur a multiplie x.' }, { v: [a, y1], m: "La pente est bonne ! Mais b se lit quand x vaut 0, pas au premier anneau." }, { v: [-a, b], m: 'Quand on va du premier anneau au second, est-ce que ça monte ou est-ce que ça descend ?' }],
        pistes: ['Du premier anneau au second : de combien avances-tu ? De combien montes-tu, ou descends-tu ?', "Le coefficient directeur, c'est ce que gagne la hauteur quand on avance de 1. Pour b, remplace ensuite x et la hauteur par ceux d'un anneau."],
        red: [`a = ${frac(`${f(y2)} − ${f(y1)}`, `${x2} − ${x1}`)} = ${frac(f(y2 - y1), x2 - x1)} = ${f(a)}`, `f(${x1}) = ${f(y1)}, donc ${f(a)} × ${x1} + b = ${f(y1)}`, `b = ${f(y1)} − ${a < 0 ? '(' + f(a * x1) + ')' : f(a * x1)} = ${f(b)}`, `f(x) = ${ex(a, b)}`] };
    }
    let a, b, c, d, x, y; do { a = un([0.5, 1, 1.5, 2]); b = i(0, 4); c = un([-0.5, -1, -1.5]); d = i(5, 9); x = (d - b) / (a - c); y = F(a, b, x); } while (Math.abs(x * 2 - Math.round(x * 2)) > 1e-9 || Math.abs(y * 100 - Math.round(y * 100)) > 1e-9 || x < 1.5 || x > 8 || !dans(y) || x == y);
    return { deux: true, u: '', lab: ['x', 'y'], rep: [x, y], tol: [0.02, 0.02], pts: {}, p: { mur: true, droites: [[a, b], [c, d]], cache: true, croise: [x, y] }, mes: {}, hauts: {}, faits: [`Rayon bleu : f(x) = ${ex(a, b)}`, `Rayon rouge : g(x) = ${ex(c, d)}`],
      q: `La lanterne s'allume là où les deux rayons se croisent. Quelles sont ses coordonnées ?`, pieges: [{ v: [y, x], m: "Tu as échangé les deux. L'abscisse d'abord." }, { v: [x, null], m: 'L\'abscisse est bonne ! Remplace-la dans f ou dans g pour trouver la hauteur.' }],
      pistes: ['Au point où les rayons se croisent, que peut-on dire des hauteurs f(x) et g(x) ?', "Elles sont égales. Écris cette égalité avec les deux expressions, puis résous l'équation. Ensuite, calcule la hauteur avec l'une des deux fonctions."],
      red: ['Au croisement, f(x) = g(x) :', `${ex(a, b)} = ${ex(c, d)}`, `${a == 1 ? '' : f(a)}x + ${c == -1 ? '' : f(-c)}x = ${d}${b ? ' − ' + b : ''}`, ...(a - c == 1 ? [`x = ${d - b}`] : [`${f(a - c)}x = ${d - b}`, `x = ${d - b} ÷ ${f(a - c)} = ${f(x)}`]), `f(${f(x)}) = ${f(a)} × ${f(x)} ${sg(b)} = ${f(y)}`, `Les rayons se croisent en (${f(x)} ; ${f(y)}).`] };
  },

  // ── Le Dernier Phare : personne ne dit quel outil prendre ────────────────
  dernier(e, n, r, i, un, graine) {
    const g = hasard(graine * 7 + 13), j = (a, b) => a + Math.floor(g() * (b - a + 1));   // une seule tour pour les trois relevés
    let b, s, S, H, d; do { b = j(14, 20) / 10; s = j(12, 22) / 10; S = j(48, 80) / 10; H = arr(b * S / s, 6); d = j(40, 70) / 10; } while (H < 7 || H > 10 || b == s || Math.abs(H * 10 - Math.round(H * 10)) > 1e-6);
    const al = Math.atan(H / S) / deg, x0 = S * 0.6, base = { hauts: {}, p: { b, s, S, H, d, dernier: e } };
    if (e == 1) return { ...base, u: 'm', rep: [H], tol: [0.12], pts: { O: [x0, 0, 0], A: [x0 - s, 0, 0], B: [x0 - s, b, 0], C: [x0 - S, 0, 0], D: [x0 - S, H, 0] }, mes: { AO: s, AB: b, CO: S, AC: arr(S - s) }, hauts: { D: "Le sommet est trop haut." }, angles: n == 3 ? { O: { v: arr(al, 1), de: 'C', a: 'D' } } : {},
      q: `Quelle est la hauteur de la tour ? ${DIXIEME}`, faits: ['La tour et ton bâton sont verticaux.', 'Leurs ombres s\'arrêtent au même point O.'], fig: { segs: ['OC', 'AB', 'CD', 'OD'], droits: ['OAB', 'OCD'], cible: 'CD', cachee: true },
      pieges: [{ v: [b * (S - s) / s], m: "L'ombre de la tour va de C jusqu'à O." }, { v: [b * s / S], m: 'La tour serait plus petite que ton bâton.' }], pistes: ["Une hauteur qu'on ne peut pas mesurer, des ombres… Où as-tu déjà vu ça ?", n == 4 ? 'Deux triangles partent du point O. Le bâton et la tour sont parallèles.' : 'Plusieurs chemins marchent : les deux triangles qui partent de O, ou bien ton sextant.'],
      red: ['Les points O, A, C sont alignés, les points O, B, D aussi, et (AB) // (CD).', "D'après le théorème de Thalès :", `${frac('OC', 'OA')} = ${frac('CD', 'AB')}`, `CD = ${f(S)} × ${f(b)} ÷ ${f(s)} = ${f(H)}`, `La tour mesure ${f(H)} m.`, ...(n == 3 ? [`Autre chemin : CD = OC × tan(${f(al, 1)}°).`] : [])] };
    if (e == 2) { const L = Math.hypot(H, d); return { ...base, u: 'm', rep: [L], tol: [0.12], pts: { C: [x0 - S, 0, 0], D: [x0 - S, H, 0], E: [x0 - S + d, 0, 0] }, mes: { CE: d, CD: H }, non: { DE: "Le câble n'est pas posé." }, connus: { CD: H },
      q: `Un câble doit hisser la lampe, de l'anneau E jusqu'au sommet D. Quelle longueur ? Arrondis au dixième.`, faits: [`La tour mesure ${f(H)} m de haut.`], fig: { segs: ['CE', 'CD', 'DE'], droits: ['DCE'], cible: 'DE', cachee: true },
      pieges: [{ v: [H + d], m: 'Le câble coupe tout droit.' }, { v: [L * L], m: "Ça, c'est le carré de la longueur." }, { v: [Math.sqrt(H * H - d * d)], m: 'Le câble est le plus long côté du triangle.' }], pistes: ['Quel triangle le câble forme-t-il avec la tour et le sol ?', "Ce triangle a un angle droit, au pied de la tour. Le câble est en face."],
      red: ['La tour est verticale : le triangle DCE est rectangle en C.', "D'après le théorème de Pythagore :", 'DE² = CD² + CE²', `DE² = ${f(H)}² + ${f(d)}² = ${f(L * L)}`, `DE = √${f(L * L)} ${env(L)}`, `Le câble ${mesure(L)} m.`] }; }
    const D = j(8, 14) / 10, h = j(10, 18) / 10, R = D / 2, V = Math.PI * R * R * h * 1000, q = un([15, 18, 20, 24]), t = V / q, hx = x0 - S + 4;
    return { ...base, p: { ...base.p, R, h, V, t, hx }, u: 'h', rep: [t], tol: [Math.max(0.8, t * 0.006)], pts: { A: [hx - R, 0.1 + h, 0], B: [hx + R, 0.1 + h, 0], M: [hx - R, 0.1, 0] }, mes: { AB: D, AM: h },
      q: `Le réservoir est plein d'huile. Pendant combien d'heures la lampe pourra-t-elle briller ? Arrondis à l'unité.`, faits: [`La lampe brûle ${q} litres par heure.`, 'Le réservoir est un cylindre. [AB] passe par le centre.', 'Rappel : 1 m³ = 1 000 L'], fig: { solide: 'cyl', cachee: true },
      pieges: [{ v: [V / 1000 / q, V / 1000], m: "Ton volume est en mètres cubes. La lampe, elle, compte en litres." }, { v: [V], m: "Ça, c'est le nombre de litres. Combien d'heures vont-ils durer ?" }, { v: [4 * t], m: 'AB est le diamètre, pas le rayon.' }, { v: [V * q], m: 'Plus la lampe brûle vite, moins elle dure.' }], pistes: ["Combien d'huile y a-t-il là-dedans ?", 'Calcule le volume du cylindre, convertis-le en litres, puis pense à ce que la lampe brûle en une heure.'],
      red: [`Le rayon est ${f(D)} ÷ 2 = ${f(R)} m.`, `V = π × ${f(R)}² × ${f(h)} ≈ ${f(V / 1000, 3)} m³, soit environ ${f(V, 0)} L.`, `${f(V, 0)} ÷ ${q} ≈ ${f(t, 0)}`, `La lampe brillera environ ${f(t, 0)} heures.`] };
  }
};
function ang(t) { return `<span class="ang">${t}</span>`; }

export function releve(ile, etape, niveau, graine) {
  const num = ILES.findIndex(x => x.id == ile), r = hasard(graine * 97 + num * 1009 + etape * 131 + niveau), i = (a, b) => a + Math.floor(r() * (b - a + 1)), un = L => L[Math.floor(r() * L.length)];
  for (let k = 0; k < 5; k++) r();
  const R = G[ile](etape, niveau, r, i, un, graine);
  const juste = v => R.rep.every((x, k) => Math.abs(v[k] - x) <= R.tol[k]);
  // Une erreur prévue ne doit jamais ressembler à la bonne réponse
  R.pieges = R.pieges.flatMap(p => R.deux ? [p] : p.v.map(v => ({ v: [v], m: p.m }))).filter(p => p.v[0] != null && isFinite(p.v[0]) && !(p.v.every(x => x != null) && juste(p.v)));
  R.ile = ile; R.etape = etape; R.niveau = niveau; R.juste = juste;
  return R;
}
// Le mot à dire devant une réponse fausse (ou null si l'erreur n'est pas connue)
export function diagnostic(R, v) {
  const p = R.pieges.find(p => p.v.every((x, k) => x == null || Math.abs(v[k] - x) <= Math.max(0.006 * Math.abs(x), R.deux ? 0.01 : 0.051 * Math.min(1, Math.abs(x)))));
  if (p) return p.m;
  if (R.deux || R.choix) return null;
  const e = Math.abs(v[0] - R.rep[0]) / Math.abs(R.rep[0]);
  return e < 0.02 ? "Tu y es presque ! Garde plus de chiffres dans tes calculs, et n'arrondis qu'à la fin." : null;
}

// ── La calculatrice : une expression → un nombre (null si elle est mal écrite) ──
export function calcule(texte) {
  const s = texte.replace(/[\s\u202f]/g, '').replace(/,/g, '.').replace(/[−–]/g, '-').replace(/[×*]/g, '*').replace(/[÷:]/g, '/').replace(/π|pi/g, 'P').replace(/²/g, '^2').replace(/arccos/g, 'C').replace(/arcsin/g, 'S').replace(/arctan/g, 'T').replace(/cos/g, 'c').replace(/sin/g, 's').replace(/tan/g, 't').replace(/√|sqrt/g, 'R');
  let p = 0;
  const somme = () => { let v = produit(); while (s[p] == '+' || s[p] == '-') v = s[p++] == '+' ? v + produit() : v - produit(); return v; };
  const produit = () => { let v = signe(); for (; ;) { if (s[p] == '*') { p++; v *= signe(); } else if (s[p] == '/') { p++; v /= signe(); } else return v; } };
  const signe = () => s[p] == '-' ? (p++, -signe()) : s[p] == '+' ? (p++, signe()) : colles();
  const colles = () => { let v = puissance(); while (p < s.length && /[P(RcstCST]/.test(s[p])) v *= puissance(); return v; };   // 2π, 3(4 + 1) : passe avant ÷, comme sur la calculatrice du collège
  const puissance = () => { let v = atome(); while (s[p] == '^') { p++; v = v ** signe(); } return v; };
  const atome = () => {
    const c = s[p];
    if (c == '(') { p++; const v = somme(); if (s[p] == ')') p++; else if (p < s.length) throw 0; return v; }
    if (c == 'P') { p++; return Math.PI; }
    if (/[RcstCST]/.test(c || '')) { p++; const v = atome(); return { R: Math.sqrt, c: x => Math.cos(x * deg), s: x => Math.sin(x * deg), t: x => Math.tan(x * deg), C: x => Math.acos(x) / deg, S: x => Math.asin(x) / deg, T: x => Math.atan(x) / deg }[c](v); }
    const m = /^\d*\.?\d+|^\d+\.?/.exec(s.slice(p)); if (!m) throw 0; p += m[0].length; return parseFloat(m[0]);
  };
  try { if (!s) return null; const v = somme(); return p == s.length && isFinite(v) ? arr(v, 10) : null; } catch { return null; }
}
