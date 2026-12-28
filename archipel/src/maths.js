// Les six problèmes de l'île : nombres tirés au hasard, bonne réponse, erreurs prévues, pistes et rédaction.
// Rien n'est affiché ici : on peut tout vérifier avec « npm test ».
export function hasard(graine) {
  let s = graine >>> 0;
  return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export const arr = (x, n = 1) => { const p = 10 ** n; return Math.round((x + Number.EPSILON * Math.sign(x)) * p) / p; };
// Un nombre écrit à la française : 1 250,5 et un vrai signe moins
export const f = (x, n = 4) => { const [e, d] = String(Math.abs(arr(x, n))).split('.'); return (arr(x, n) < 0 ? '−' : '') + e.replace(/\B(?=(\d{3})+$)/g, '\u202f') + (d ? ',' + d : ''); };
const deg = Math.PI / 180, R = Math.sqrt;
const env = (x, n = 1) => (Math.abs(x - arr(x, n)) < 1e-9 ? '= ' : '≈ ') + f(x, n);
const frac = (a, b) => `<span class="fr"><i>${a}</i><i>${b}</i></span>`;
export const TAILLE = 1.6, OEIL = 1.5, MOI = 45, POIDS = [5, 2, 2, 1], CAISSES = 6;

// ── Les mesures de l'île ───────────────────────────────────────────────────
export function tirer(niv, graine) {
  const r = hasard(graine * 97 + niv), un = L => L[Math.floor(r() * L.length)]; for (let k = 0; k < 5; k++) r();
  const T = { niv, graine };
  // L'échelle : h la hauteur de la falaise, d la mare au pied (4e), a l'inclinaison des échelles (3e)
  if (niv == 4) { const [h, d, L] = un([[6, 2.5, 6.5], [6, 3.2, 6.8], [5.6, 3.3, 6.5], [5.6, 4.2, 7], [6.4, 4.8, 8], [6, 4.5, 7.5], [6.3, 1.6, 6.5]]); Object.assign(T, { h, d, L }); }
  else { T.h = un([5.6, 6, 6.2, 6.4]); T.a = un([65, 70, 75]); T.L = T.h / Math.sin(T.a * deg); T.d = T.h / Math.tan(T.a * deg); }
  // La rivière : W sa largeur. 4e : un mât de hauteur m et un filin tendu c. 3e : visée, O entre B et D.
  if (niv == 4) { const [m, W, c] = un([[5, 12, 13], [3.5, 12, 12.5], [4, 9.6, 10.4], [5.5, 13.2, 14.3], [6, 8, 10], [4.5, 10.8, 11.7]]); Object.assign(T, { m, W, c }); }
  else { const [ob, od, de] = un([[9, 3, 4], [10, 4, 4], [12, 4, 3], [10.5, 3.5, 3.5], [9, 3, 3.5], [10, 4, 5]]); Object.assign(T, { ob, od, de, W: ob * de / od }); }
  // Le géant : H sa hauteur. 4e : les ombres (e l'ombre de l'élève). 3e : le sextant.
  if (niv == 4) { const [e, S] = un([[2, 9], [2, 10], [2, 11], [2, 12], [2.5, 12.5], [2.4, 12], [2.4, 10.8]]); Object.assign(T, { e, S, H: TAILLE * S / e }); } else { T.e = 2; T.H = un([7.2, 7.8, 8.2, 8.8, 9.6]); }
  // Le bassin : r la montée du radeau. 4e : un pavé droit. 3e : un cylindre de diamètre D, rempli à q litres par seconde.
  T.r = un([1.5, 2, 2.5]); if (niv == 4) { T.lo = un([6, 7, 8]); T.la = un([4, 4.5, 5]); T.V = T.lo * T.la * T.r; } else { T.D = un([5, 6, 7]); T.q = un([400, 500, 800]); T.V = Math.PI * (T.D / 2) ** 2 * T.r; T.t = T.V * 1000 / T.q; }
  // Le monte-charge : x la masse d'une caisse. 4e : a x + b = c x + d. 3e : a(x + b) = c x + d.
  { const x = un([9, 11, 12, 13, 14]); T.x = x; if (niv == 4) { const c = un([1, 2]), a = c + un([1, 2]), b = un([2, 4, 5]); Object.assign(T, { ea: a, eb: b, ec: c, ed: (a - c) * x + b }); } else { const c = un([1, 2]), a = c + un([1, 2]), b = un([2, 3]); Object.assign(T, { ea: a, eb: b, ec: c, ed: a * (x + b) - c * x }); }
    const L = []; for (let c = 14; c < 56; c++) { const n = Math.floor((MOI + c) / x), w = MOI + c - n * x; if (n >= 4 && n <= CAISSES && w >= 1 && w <= 9) L.push(c); } T.cab = un(L); T.N = MOI + T.cab; }
  // Le phare. 4e : quand allumer (distance, vitesse). 3e : l'angle du faisceau.
  if (niv == 4) { const [k, dist, t] = un([[14.4, 240, 60], [18, 300, 60], [16.2, 225, 50], [10.8, 180, 60], [7.2, 150, 75], [18, 200, 40]]); Object.assign(T, { kmh: k, dist, t, cm: dist / 50, ech: 50 }); } else { T.cm = un([3.2, 3.6, 4.4, 4.8]); T.ech = 25; T.dist = T.cm * 25; }
  T.SH = arr(1.6 + T.h + .2 + T.r + 7.5 + 7.2, 1); if (niv == 3) T.ang = Math.atan(T.SH / T.dist) / deg;   // la lampe au-dessus de la mer
  return T;
}

// ── Les problèmes ──────────────────────────────────────────────────────────
// rep : la réponse, tol : l'écart accepté, u : l'unité, pieges : [réponses fausses prévues, ce que dit Ernest], red : la rédaction, ex : la méthode avec d'autres nombres
export function problemes(T) {
  const q = T.niv == 4, P = {};
  P.echelle = q ? {
    nom: "L'échelle", rep: T.L, tol: .06, u: 'm',
    pieges: [[[T.h + T.d], "Croaa ! Tu as ajouté les deux longueurs. Une échelle coupe au plus court, elle ne passe pas par le coin !"], [[T.h], "Croaa ! Ça, c'est la hauteur de la falaise. Mais le pied de l'échelle ne peut pas toucher la paroi : il y a la mare !"], [[R(T.h ** 2 - T.d ** 2)], "Croaa ! Ton échelle est plus courte que la falaise est haute. Bizarre, non ? Quel est le plus long côté ?"], [[T.h ** 2 + T.d ** 2], "Croaa ! Une échelle grande comme trois baleines ? Il te reste une étape après l'addition des carrés."], [[6], "Croaa ! « Environ six mètres », c'est le capitaine qui parle. Moi, je ne monte pas sur ses échelles."]],
    piste: "La paroi est droite, le sol est plat. Imagine l'échelle posée : quelle figure forment la paroi, le sol et l'échelle ?", coup: "Tu connais deux côtés d'un triangle rectangle, et tu cherches le plus long.",
    red: ['La falaise est verticale et le sol est horizontal : le triangle ABC est rectangle en B.', "D'après le théorème de Pythagore :", 'AC² = AB² + BC²', `AC² = ${f(T.d)}² + ${f(T.h)}² = ${f(T.d ** 2 + T.h ** 2)}`, `AC = √${f(T.d ** 2 + T.h ** 2)} ${env(T.L)}`, `L'échelle doit mesurer ${f(T.L, 1)} m.`],
    ex: ['Sur une autre falaise : 4 m de haut, et le pied à 3 m du mur.', 'Le triangle est rectangle au pied du mur, donc :', 'échelle² = 3² + 4² = 9 + 16 = 25', 'échelle = √25 = 5 m']
  } : {
    nom: "L'échelle", rep: T.L, tol: .06, u: 'm',
    pieges: [[[T.h * Math.sin(T.a * deg)], "Croaa ! Ton échelle est plus courte que la falaise est haute. Relis ton égalité : le côté cherché est en bas de la fraction."], [[T.h / Math.cos(T.a * deg), T.h * Math.cos(T.a * deg)], "Croaa ! Regarde encore : la falaise est en face de l'angle, pas à côté."], [[T.h / Math.tan(T.a * deg)], "Croaa ! Ça, c'est la place du pied sur le sol. On veut la longueur de l'échelle."], [[T.h], "Croaa ! Ça, c'est la hauteur de la falaise. L'échelle est penchée !"], [[6], "Croaa ! « Environ six mètres », c'est le capitaine qui parle. Moi, je ne monte pas sur ses échelles."]],
    piste: 'Imagine l\'échelle posée. Quelle figure forment la paroi, le sol et l\'échelle ? Où est l\'angle dont parle Rabot ?', coup: "Dans ce triangle rectangle, tu connais un angle et le côté en face. Tu cherches le plus long côté.",
    red: ['La falaise est verticale et le sol est horizontal : le triangle ABC est rectangle en B.', `sin(BAC) = ${frac('BC', 'AC')}`, `sin(${T.a}°) = ${frac(f(T.h), 'AC')}`, `AC = ${frac(f(T.h), `sin(${T.a}°)`)} ${env(T.L)}`, `L'échelle doit mesurer environ ${f(T.L, 1)} m.`],
    ex: ['Sur une autre falaise : 4 m de haut, avec un angle de 50°.', `sin(50°) = ${frac('4', 'échelle')}`, `échelle = ${frac('4', 'sin(50°)')} ≈ 5,2 m`]
  };
  P.pont = q ? {
    nom: 'La passerelle', rep: T.W, tol: .06, u: 'm',
    pieges: [[[T.c - T.m], "Croaa ! Tu as enlevé la hauteur du mât à la longueur du filin. Avec les triangles, ça ne marche pas comme ça."], [[T.c], "Croaa ! Ça, c'est le filin. Il descend du haut du mât : il est plus long que la rivière est large."], [[R(T.c ** 2 + T.m ** 2)], "Croaa ! Ta passerelle serait plus longue que le filin. Quel est le plus long côté du triangle ?"], [[T.c ** 2 - T.m ** 2], "Croaa ! Une passerelle jusqu'au continent ? Il te reste une étape après la soustraction des carrés."], [[10], "Croaa ! « Une dizaine de mètres », encore une mesure du capitaine…"]],
    piste: 'Regarde le mât, la rivière et le filin tendu. Quelle figure forment-ils ? Lequel est le plus long côté ?', coup: "Le mât est vertical : le triangle est rectangle. Cette fois, tu connais le plus long côté.",
    red: ['Le mât est vertical et la rive est horizontale : le triangle ABM est rectangle en B.', "D'après le théorème de Pythagore :", 'AM² = AB² + BM²', `${f(T.c)}² = AB² + ${f(T.m)}²`, `AB² = ${f(T.c ** 2)} − ${f(T.m ** 2)} = ${f(T.c ** 2 - T.m ** 2)}`, `AB = √${f(T.c ** 2 - T.m ** 2)} ${env(T.W)}`, `La passerelle doit mesurer ${f(T.W, 1)} m.`],
    ex: ['Une autre rivière : un mât de 6 m et un filin de 7,5 m.', '7,5² = largeur² + 6²', 'largeur² = 56,25 − 36 = 20,25', 'largeur = √20,25 = 4,5 m']
  } : {
    nom: 'La passerelle', rep: T.W, tol: .06, u: 'm',
    pieges: [[[T.od * T.de / T.ob, T.ob * T.od / T.de], "Croaa ! Tes fractions sont mélangées. Dans chaque fraction, prends deux longueurs qui vont ensemble : une du petit triangle, une du grand."], [[T.de], "Croaa ! Ça, c'est ta distance à la rive. La rivière est plus large que ça !"], [[T.de + T.ob - T.od], "Croaa ! Ajouter ou enlever la même longueur, ça ne garde pas la forme du triangle."], [[10], T.W == 10 ? '' : "Croaa ! « Une dizaine de mètres », encore une mesure du capitaine…"]],
    piste: "Ta ligne de visée croise la rive au poteau O. Vu du ciel, combien de triangles vois-tu ?", coup: "Un petit triangle de ton côté, un grand au-dessus de l'eau. Ils ont le sommet O en commun et la même forme.",
    red: ['(AB) et (DE) sont perpendiculaires à la rive, donc parallèles.', 'Les droites (AE) et (BD) se coupent en O.', "D'après le théorème de Thalès :", `${frac('OB', 'OD')} = ${frac('OA', 'OE')} = ${frac('AB', 'DE')}`, `${frac(f(T.ob), f(T.od))} = ${frac('AB', f(T.de))}`, `AB = ${frac(f(T.ob) + ' × ' + f(T.de), f(T.od))} ${env(T.W)}`, `La passerelle doit mesurer ${f(T.W, 1)} m.`],
    ex: ['Une autre rivière : OB = 6 m, OD = 2 m, DE = 2,5 m.', `${frac('6', '2')} = ${frac('AB', '2,5')}`, `AB = ${frac('6 × 2,5', '2')} = 7,5 m`]
  };
  P.geant = q ? {
    nom: 'Le géant', rep: T.H, tol: .06, u: 'm',
    pieges: [[[T.S], "Croaa ! Ça, c'est la longueur de l'ombre. L'ombre et le géant n'ont pas la même taille : regarde la tienne !"], [[T.S - T.e + TAILLE, T.S - (T.e - TAILLE)], "Croaa ! Tu as enlevé la même longueur aux deux. Les ombres, ça se multiplie, ça ne se soustrait pas."], [[T.S * T.e / TAILLE], "Croaa ! Ton géant serait plus haut que son ombre est longue. Et toi, ton ombre est plus longue ou plus courte que toi ?"], [[TAILLE * (T.S - T.e) / T.e], "Croaa ! Tu as pris le morceau entre le géant et toi. Le grand triangle va du pied du géant jusqu'au bout de l'ombre."], [[5], "Croaa ! « Environ cinq mètres »… Le capitaine était modeste, ce jour-là."]],
    piste: "Ton ombre et celle du géant s'arrêtent au même point. Dessine les deux de profil, avec le rayon de soleil : combien de triangles ?", coup: "Un petit triangle avec toi, un grand avec le géant. Le grand est un agrandissement du petit.",
    red: ['Le géant et moi sommes verticaux : (PT) et (GH) sont parallèles.', "D'après le théorème de Thalès dans le triangle OGH :", `${frac('OP', 'OG')} = ${frac('PT', 'GH')}`, `${frac(f(T.e), f(T.S))} = ${frac(f(TAILLE), 'GH')}`, `GH = ${frac(f(TAILLE) + ' × ' + f(T.S), f(T.e))} ${env(T.H)}`, `Le géant mesure ${f(T.H, 1)} m.`],
    ex: ['Un autre géant : ton ombre fait 4 m, la sienne 15 m, et tu mesures 1,60 m.', `${frac('4', '15')} = ${frac('1,6', 'géant')}`, `géant = ${frac('1,6 × 15', '4')} = 6 m`]
  } : {
    nom: 'Le géant', rep: T.H, tol: .13, u: 'm',
    pieges: [],   // la distance est choisie par l'élève : voir piegesGeant
    piste: "Ton rayon visuel part de ton œil et monte jusqu'en haut du chapeau. Quel triangle dessine-t-il avec le géant ?", coup: "Tu connais un angle et le côté qui le touche. Tu cherches le côté d'en face. Et ton œil n'est pas au ras du sol !",
    red: [], ex: ['Un autre géant : tu es à 10 m, tu vises le haut sous un angle de 40°.', `tan(40°) = ${frac('hauteur au-dessus de ton œil', '10')}`, 'hauteur au-dessus de ton œil = 10 × tan(40°) ≈ 8,4 m', 'hauteur totale ≈ 8,4 + 1,5 = 9,9 m']
  };
  P.bassin = q ? {
    nom: 'Le bassin', rep: T.V * 1000, tol: 60, u: 'L',
    pieges: [[[T.V], "Croaa ! Un verre d'eau ! Tu as compté en mètres cubes, mais la pompe compte en litres."], [[T.V * 100, T.V * 10, T.V * 10000], "Croaa ! Presque ! Combien de litres dans un mètre cube, déjà ?"], [[T.lo * T.la * 1000, T.lo * T.la], "Croaa ! Tu as l'aire du fond. Il manque la hauteur dont l'eau doit monter."], [[(T.lo + T.la + T.r) * 1000, 2 * (T.lo + T.la) * T.r * 1000], "Croaa ! Tu as ajouté des longueurs. Pour remplir un bassin, on cherche un volume."], [[50000], "Croaa ! « Cinquante mille litres, environ »… et c'est moi qui finirai mouillé."]].filter(p => p[0].every(v => Math.abs(v - T.V * 1000) > 200)),
    piste: "L'eau à ajouter prend toute la place du radeau jusqu'au rebord. Quelle forme a ce bloc d'eau ?", coup: "C'est un pavé droit : tu connais ses trois dimensions. Et 1 m³, c'est 1 000 L.",
    red: ["L'eau à ajouter a la forme d'un pavé droit.", 'V = Longueur × largeur × hauteur', `V = ${f(T.lo)} × ${f(T.la)} × ${f(T.r)} = ${f(T.V)} m³`, `Or 1 m³ = 1 000 L, donc V = ${f(T.V * 1000)} L.`, `Il faut verser ${f(T.V * 1000)} L.`],
    ex: ['Un autre bassin : 5 m sur 3 m, et l\'eau doit monter de 2 m.', 'V = 5 × 3 × 2 = 30 m³', '30 m³ = 30 000 L']
  } : {
    nom: 'La cuve', rep: T.t, tol: T.t * .012 + .5, u: 's',
    pieges: [[[Math.PI * T.D ** 2 * T.r * 1000 / T.q], "Croaa ! Tu as pris le diamètre à la place du rayon !"], [[T.V / T.q, T.V], "Croaa ! Ta cuve est en mètres cubes, mais la pompe compte en litres."], [[T.V * 1000], "Croaa ! Ça, c'est le nombre de litres. Gustave veut savoir combien de temps pomper."], [[T.q / T.V, T.V * T.q], "Croaa ! Chaque seconde, la pompe verse le même nombre de litres. Combien de fois faut-il recommencer ?"], [[2 * Math.PI * (T.D / 2) * T.r * 1000 / T.q, Math.PI * T.D * T.r * 1000 / T.q], "Croaa ! Tu as utilisé le tour du disque, pas son aire."]],
    piste: "L'eau à ajouter prend toute la place du radeau jusqu'au rebord. Quelle forme a ce bloc d'eau ?", coup: "C'est un cylindre. Cherche son volume, passe en litres, puis demande-toi combien de secondes il faut.",
    red: ["L'eau à ajouter a la forme d'un cylindre.", 'V = π × rayon² × hauteur', `V = π × ${f(T.D / 2)}² × ${f(T.r)} ≈ ${f(T.V, 2)} m³, soit environ ${f(Math.round(T.V * 1000))} L.`, `La pompe verse ${f(T.q)} L par seconde.`, `Durée : ${frac(f(Math.round(T.V * 1000)), f(T.q))} ≈ ${f(Math.round(T.t))} s.`, `Il faut pomper pendant environ ${f(Math.round(T.t))} s.`],
    ex: ['Une autre cuve : 4 m de diamètre, l\'eau doit monter de 3 m, à 600 L par seconde.', 'V = π × 2² × 3 ≈ 37,7 m³, soit 37 700 L', 'durée ≈ 37 700 ÷ 600 ≈ 63 s']
  };
  const g = q ? `${T.ea}x + ${T.eb}` : `${T.ea}(x + ${T.eb})`, dr = `${T.ec == 1 ? '' : T.ec}x + ${T.ed}`, b = q ? T.eb : T.ea * T.eb, dif = T.ea - T.ec;
  P.lift = {
    nom: 'Le monte-charge', rep: T.N, tol: .4, u: 'kg', pieges: [],
    piste: "La balance est en équilibre. Si tu enlèves la même chose des deux côtés, est-ce qu'elle bouge ?", coup: "Appelle x la masse d'une caisse, et écris ce qu'il y a de chaque côté de la balance. Ensuite, le contrepoids doit peser autant que toi et la cabine.",
    red: ["J'appelle x la masse d'une caisse, en kg.", `${g} = ${dr}`, ...(q ? [] : [`${T.ea}x + ${b} = ${dr}`]), `${dif == 1 ? '' : dif}x = ${T.ed - b}`, ...(dif == 1 ? [] : [`x = ${T.x}`]), `Une caisse pèse ${T.x} kg.`, `La cabine et moi : ${T.cab} + ${MOI} = ${T.N} kg.`, `${Math.floor(T.N / T.x)} caisses font ${Math.floor(T.N / T.x) * T.x} kg ; il reste ${T.N - Math.floor(T.N / T.x) * T.x} kg à compléter avec les poids.`],
    ex: q ? ['Une autre balance : 4x + 3 = 2x + 23', '2x + 3 = 23', '2x = 20', 'x = 10 : une caisse pèse 10 kg.'] : ['Une autre balance : 3(x + 4) = x + 32', '3x + 12 = x + 32', '2x = 20', 'x = 10 : une caisse pèse 10 kg.']
  };
  P.phare = q ? {
    nom: 'La dernière lampe', rep: T.t, tol: 1.05, u: 's',
    pieges: [[[T.dist / T.kmh], "Croaa ! Des mètres avec des kilomètres par heure ! Mets d'abord tout dans les mêmes unités."], [[T.dist * T.kmh, T.dist * T.kmh / 3.6], "Croaa ! À ce rythme, on sera tous des squelettes ! Combien de mètres le bateau parcourt-il en une seconde ?"], [[T.dist / (T.kmh * 3.6)], "Croaa ! Ta conversion part dans le mauvais sens. Une heure, c'est 3 600 secondes."], [[T.cm / T.kmh, T.cm], "Croaa ! Ça, ce sont des centimètres sur la carte. En vrai, la mer est un peu plus grande."]],
    piste: "Le bateau avance toujours à la même vitesse. Quelle distance doit-il parcourir en vrai, pas sur la carte ?", coup: "Trouve combien de mètres il parcourt en une seconde. Ensuite, compte les secondes.",
    red: [`Sur la carte, 1 cm représente ${T.ech} m : ${f(T.cm)} cm représentent ${f(T.cm)} × ${T.ech} = ${f(T.dist)} m.`, `${f(T.kmh)} km/h, c'est ${f(T.kmh * 1000)} m en 3 600 s, donc ${f(T.kmh / 3.6)} m par seconde.`, `t = ${frac(f(T.dist), f(T.kmh / 3.6))} ${env(T.t)}`, `Il faut allumer au bout de ${f(T.t)} s.`],
    ex: ['Un autre bateau : 500 m à parcourir à 36 km/h.', '36 km/h, c\'est 36 000 m en 3 600 s, donc 10 m par seconde.', '500 ÷ 10 = 50 s']
  } : {
    nom: 'La dernière lampe', rep: T.ang, tol: .6, u: '°',
    pieges: [[[90 - T.ang], "Croaa ! Tu as l'autre angle du triangle. La lampe part à plat, et tu l'inclines vers la mer."], [[Math.atan(T.SH / T.cm) / deg, Math.atan(T.cm / T.SH) / deg], "Croaa ! Ça, ce sont des centimètres sur la carte. En vrai, la mer est un peu plus grande."], [[T.SH / T.dist, T.dist / T.SH], "Croaa ! Ça, c'est la tangente de l'angle, pas encore l'angle."], [[Math.asin(Math.min(1, T.SH / T.dist)) / deg, Math.acos(Math.min(1, T.SH / T.dist)) / deg], "Croaa ! Tu connais la hauteur et la distance sur l'eau. Le faisceau, lui, tu ne connais pas sa longueur."]].filter(p => p[0].every(v => Math.abs(v - T.ang) > .65)),
    piste: "La lampe est tout en haut, la passe est loin sur l'eau. Dessine de profil la falaise, la mer et le faisceau.", coup: "Tu connais les deux petits côtés d'un triangle rectangle. Quelle touche de la calculatrice donne un angle ?",
    red: [`Sur la carte, 1 cm représente ${T.ech} m : ${f(T.cm)} cm représentent ${f(T.dist)} m.`, `tan(angle) = ${frac('hauteur de la lampe', 'distance sur la mer')} = ${frac(f(T.SH), f(T.dist))}`, `angle ≈ ${f(T.ang, 1)}°`, `Il faut incliner la lampe de ${f(T.ang, 1)}° environ.`],
    ex: ['Un autre phare : 20 m de haut, et une bouée à 50 m.', `tan(angle) = ${frac('20', '50')} = 0,4`, 'angle ≈ 21,8°']
  };
  for (const k in P) { const p = P[k]; p.id = k; p.juste = v => Math.abs(v - p.rep) <= p.tol; p.pieges = p.pieges.flatMap(([L, m]) => L.map(v => ({ v, m }))).filter(x => x.m && isFinite(x.v) && !p.juste(x.v)); p.dit = v => (p.pieges.find(x => Math.abs(v - x.v) <= Math.max(.006 * Math.abs(x.v), .051 * Math.min(1, Math.abs(x.v)))) || {}).m || null; }
  return P;
}
// 3e, le géant : l'élève choisit d'où il vise, donc les erreurs dépendent de sa distance d
export function piegesGeant(T, d) { const a = arr(Math.atan((T.H - OEIL) / d) / deg, 1), t = d * Math.tan(a * deg); return [[t, "Croaa ! Tu as oublié quelque chose : ton œil n'est pas au ras du sol."], [d / Math.tan(a * deg) + OEIL, "Croaa ! Ta fraction est à l'envers. Le côté en face de l'angle va en haut."], [d * Math.sin(a * deg) + OEIL, "Croaa ! Tu ne connais pas la longueur de ton rayon visuel : le sinus ne t'aidera pas."], [d, "Croaa ! Ça, c'est ta distance au géant."], [5, "Croaa ! « Environ cinq mètres »… Le capitaine était modeste, ce jour-là."]].filter(x => Math.abs(x[0] - T.H) > .15); }
export function redGeant(T, d) { const a = arr(Math.atan((T.H - OEIL) / d) / deg, 1), t = d * Math.tan(a * deg); return ['Mon œil est au point O. Le triangle OKH est rectangle en K.', `tan(KOH) = ${frac('HK', 'OK')}`, `HK = ${f(d, 1)} × tan(${f(a)}°) ≈ ${f(t, 2)} m`, `Mon œil est à ${f(OEIL)} m du sol : ${f(t, 2)} + ${f(OEIL)} ≈ ${f(t + OEIL, 1)} m.`, `Le géant mesure environ ${f(t + OEIL, 1)} m.`]; }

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

// ── Les chantiers : de petits problèmes qui reconstruisent l'île, chacun devient une activité ──
export function chantiers(T, graine) {
  const q = T.niv == 4, r = hasard(graine * 31 + T.niv + 500), un = L => L[Math.floor(r() * L.length)], C = {}; for (let k = 0; k < 5; k++) r();
  { const [L, l] = un([[3.6, 2.4], [4.2, 2.8], [3.8, 2.6], [4.4, 3]]), p = 2 * (L + l), n = Math.round(p / .2);
    C.trampoline = { nom: 'Le trampoline', apres: 'echelle', qui: 'olive', L, l, rep: n, tol: .4, u: 'ressorts', q: 'Combien de ressorts faut-il ?', fini: 'Un trampoline ! Reste dessus : tu rebondis de plus en plus haut.',
      dit: ["J'ai retrouvé une vieille voile. On pourrait en faire un trampoline !", `Elle est rectangulaire : <b>${f(L)} m</b> sur <b>${f(l)} m</b>. Il faut accrocher un ressort tous les <b>20 cm</b>, sur tout le tour.`], pieges: [[arr(L * l / .2), "Tu as pris la surface de la voile. Les ressorts, eux, sont sur le bord."], [arr((L + l) / .2), 'Il manque la moitié du tour !'], [arr(p / 20), 'Des mètres avec des centimètres…']], piste: 'Trouve la longueur du bord de la voile. Combien de fois 20 cm dedans ?', red: [`Tour de la voile : 2 × (${f(L)} + ${f(l)}) = ${f(p)} m, soit ${f(p * 100)} cm.`, `${f(p * 100)} ÷ 20 = ${n} ressorts.`] }; }
  { const m = un([2, 3]), j = un([4, 5, 6]), k = un([.5, 1.5, 2]), m2 = un([4, 5, 6]), j2 = un([7, 10, 14]), t = m * j * k, rep = m2 * j2 * k;
    C.alpagas = { nom: 'Le relais des alpagas', apres: 'echelle', qui: 'osselet', rep, tol: .05, u: 'kg', q: 'Quelle masse de foin faut-il prévoir ?', fini: 'Les alpagas sont prêts. Tu peux monter dessus !',
      dit: ["Ces alpagas adoreraient porter des gens ! Mais il leur faut un abri, avec du foin.", `Le mois dernier, <b>${m} alpagas</b> ont mangé <b>${f(t)} kg</b> de foin en <b>${j} jours</b>. Combien en faut-il pour <b>${m2} alpagas</b> pendant <b>${j2} jours</b> ?`], pieges: [[arr(t * m2 / m), 'Tu as pensé aux alpagas, mais pas aux jours.'], [arr(t * j2 / j), 'Tu as pensé aux jours, mais pas au nombre d\'alpagas.']], piste: 'Commence par un seul alpaga, pendant un seul jour.', red: [`Un alpaga mange ${f(t)} ÷ ${m} ÷ ${j} = ${f(k)} kg par jour.`, `${m2} × ${j2} × ${f(k)} = ${f(rep)} kg.`] }; }
  { const a = un([5, 6, 7]), b = un([3, 4]), n = un([6, 7, 8]), d = a + b * n;
    C.lance = { nom: 'Le lance-noix', apres: 'pont', qui: 'rabot', a, b, rep: n, tol: .05, u: 'tours', q: 'Combien de tours de manivelle ?', fini: 'Le lance-noix marche ! À toi de viser les bouées.',
      dit: ["J'ai fabriqué un lance-noix de coco. Il me manque juste le bon réglage.", `Sans tourner la manivelle, la noix tombe à <b>${a} m</b>. Chaque tour l'envoie <b>${b} m</b> plus loin. Combien de tours pour toucher une bouée à <b>${d} m</b> ?`], pieges: [[arr(d / b), 'N\'oublie pas : même sans tourner, la noix va déjà quelque part.'], [arr((d + a) / b), 'Les premiers mètres sont gratuits : il faut les enlever, pas les ajouter.']], piste: `Appelle x le nombre de tours. Écris la distance avec x.`, red: q ? [`J'appelle x le nombre de tours : ${b}x + ${a} = ${d}`, `${b}x = ${d - a}`, `x = ${n}`] : [`La distance est donnée par f(x) = ${b}x + ${a}.`, `On cherche l'antécédent de ${d} : ${b}x + ${a} = ${d}`, `x = ${d - a} ÷ ${b} = ${n}`] }; }
  { const R = un([4.5, 5, 5.5]), p = 2 * Math.PI * R;
    C.roue = { nom: 'La grande roue', apres: 'pont', qui: 'dentelle', R, rep: p, tol: .16, u: 'm', q: 'Quelle longueur de guirlande ?', fini: 'La grande roue tourne ! Monte, la vue est magnifique.',
      dit: ["Une île sans grande roue, c'est comme une bouche sans dents.", `Le rayon de la roue mesure <b>${f(R)} m</b>. Je veux une guirlande qui en fasse exactement le tour. Quelle longueur ? Arrondis au dixième.`], pieges: [[Math.PI * R * R, "Ça, c'est l'aire du disque. La guirlande suit le bord."], [Math.PI * R, 'Attention : rayon ou diamètre ?'], [4 * Math.PI * R, 'Attention : rayon ou diamètre ?']], piste: 'La guirlande suit un cercle. Quelle formule donne sa longueur ?', red: ['Longueur du cercle : 2 × π × rayon', `2 × π × ${f(R)} ≈ ${f(p, 1)} m`] }; }
  { const [a, b, m] = un([[8, 12, 24], [12, 18, 36], [10, 15, 30], [9, 12, 36], [15, 20, 60], [14, 21, 42]]);
    C.kiosque = { nom: 'Le kiosque à musique', apres: 'geant', qui: 'dob', rep: m, tol: .05, u: 's', q: 'Dans combien de secondes ?', fini: 'Le kiosque est ouvert. Sauras-tu rejouer la mélodie ?',
      dit: ["Il me faut un kiosque ! Et une ouverture grandiose.", `Le tambour frappe toutes les <b>${a} secondes</b>, la cloche sonne toutes les <b>${b} secondes</b>. Ils viennent de jouer ensemble. Dans combien de secondes joueront-ils de nouveau ensemble ? C'est là que j'entre en scène.`], pieges: [[a * b, 'À ce moment-là, ils jouent bien ensemble. Mais ce n\'est pas la première fois !'], [a + b, 'Écris les moments où le tambour frappe, puis ceux de la cloche.']].filter(x => x[0] != m), piste: 'Écris les moments où le tambour frappe, puis ceux où la cloche sonne. Lequel est commun ?', red: [`Multiples de ${a} : ${[1, 2, 3, 4].map(k => k * a).filter(x => x <= m).join(', ')}…`, `Multiples de ${b} : ${[1, 2, 3, 4].map(k => k * b).filter(x => x <= m).join(', ')}…`, `Le plus petit multiple commun est ${m}.`] }; }
  { const [n, tot] = un([[14, 40], [18, 40], [13, 50], [9, 20], [21, 60]]), pc = 100 * n / tot, N = un([160, 200, 240]), pr = un([.05, .15, .25, .35]);
    C.peche = { nom: 'Le coin pêche', apres: 'bassin', qui: 'dentelle', ...(q ? { rep: pc, tol: .06, u: '%' } : { rep: N * pr, tol: .05, u: 'poissons' }), q: q ? 'Quel pourcentage ?' : 'Combien de poissons dorés ?', fini: 'Le coin pêche est ouvert, au bout du ponton.',
      dit: q ? ["Mes cousins les poissons ! Ne t'inquiète pas : ici, on les pêche, on les salue, et on les relâche.", `Hier, sur <b>${tot} poissons</b> salués, <b>${n}</b> étaient rayés. Je veux l'écrire sur la pancarte, en pourcentage.`] : ["Mes cousins les poissons ! Ne t'inquiète pas : ici, on les pêche, on les salue, et on les relâche.", `La probabilité de tomber sur un poisson doré est de <b>${f(pr)}</b>. Si on en pêche <b>${N}</b>, à combien de dorés peut-on s'attendre ?`], pieges: q ? [[100 * (tot - n) / tot, "Ça, ce sont ceux qui n'ont pas de rayures."], [arr(100 * tot / n, 1), 'Ta fraction est à l\'envers.'], [n, 'Sur 100 poissons, il y en aurait combien ?']] : [[N / pr, 'Plus de poissons dorés que de poissons ? Vérifie ton opération.'], [N * (1 - pr), 'Ça, ce sont tous les autres poissons.']], piste: q ? `S'il y avait 100 poissons au lieu de ${tot}, combien seraient rayés ?` : 'Une probabilité de 0,5, ce serait à peu près un poisson sur deux.', red: q ? [`${n} ÷ ${tot} = ${f(n / tot)}`, `${f(pc)} % des poissons sont rayés.`] : [`${N} × ${f(pr)} = ${f(N * pr)}`, `On peut s'attendre à environ ${f(N * pr)} poissons dorés.`] }; }
  { const D = un(T.jumeau ? [45, 50, 60, 90] : [72, 75]), H = 18, pc = 100 * H / D, an = Math.atan(H / D) / deg;
    C.tyrolienne = { nom: 'La tyrolienne', apres: 'lift', qui: 'sanssouci', D, H, ...(q ? { rep: pc, tol: .3, u: '%' } : { rep: an, tol: .3, u: '°' }), q: q ? 'Quelle est la pente du câble ?' : 'Quel angle fait le câble avec l\'horizontale ?', fini: 'La tyrolienne descend jusqu\'à la plage. Accroche-toi !',
      dit: ["(On te montre le vide, la plage, puis un énorme sourire.)", `Sur le plan, le câble descend de <b>${H} m</b>, et il avance de <b>${D} m</b> à l'horizontale. ${q ? 'Il faut régler le frein de la poulie sur la pente du câble, en pourcentage.' : 'Il faut régler le frein de la poulie sur l\'angle du câble avec l\'horizontale. Arrondis au dixième.'}`], pieges: q ? [[arr(100 * D / H, 1), 'Une pente de plus de 100 %, ce serait presque un mur !'], [H, 'Pour 100 m à l\'horizontale, de combien descendrait-on ?']] : [[90 - an, "Ça, c'est l'angle avec la verticale."], [arr(H / D, 2), "Ça, c'est la tangente. Il reste à retrouver l'angle."]], piste: q ? `Si le câble avançait de 100 m au lieu de ${D} m, de combien descendrait-il ?` : 'Dessine le triangle rectangle : le côté en face de l\'angle, et le côté qui le touche.', red: q ? [`${H} ÷ ${D} = ${f(H / D)}`, `La pente est de ${f(pc)} %.`] : [`tan(angle) = ${H} ÷ ${D} = ${f(H / D)}`, `angle ≈ ${f(an, 1)}°`] }; }
  { const b = un([3, 4, 5]), e = b == 3 ? un([4, 5]) : un([3, 4]), k = un([3, 4, 5]), g = un([5, 8, 10]);
    C.feux = { nom: "L'atelier des feux d'artifice", apres: 'phare', qui: 'capitaine', ...(q ? { rep: b ** e, tol: .4, u: 'étoiles' } : { rep: g * k ** 3, tol: .4, u: 'g' }), q: q ? "Combien d'étoiles à la fin ?" : 'Combien de poudre dans la grande fusée ?', fini: "L'atelier est prêt : fais tomber la nuit, et allume le ciel !",
      dit: q ? ["Pour fêter ça, il faut un feu d'artifice ! Un vrai, avec un vrai nombre !", `La fusée éclate en <b>${b} étoiles</b>. Chaque étoile éclate en ${b} nouvelles étoiles, et ainsi de suite. En tout, ça éclate <b>${e} fois</b>. Combien d'étoiles à la fin ?`] : ["Pour fêter ça, il faut un feu d'artifice ! Un vrai, avec un vrai nombre !", `Ma petite fusée contient <b>${g} g</b> de poudre. Je veux exactement la même, mais avec toutes les longueurs multipliées par <b>${k}</b>. Il faut combien de poudre pour la remplir ?`], pieges: q ? [[b * e, `Ça ne s'ajoute pas : à chaque éclat, le nombre d'étoiles est multiplié par ${b}.`], [b ** (e - 1), 'Il manque un éclat !'], [e ** b, 'Quel nombre est répété ? Lequel compte les répétitions ?']] : [[g * k, 'Elle est plus longue, mais aussi plus large et plus épaisse !'], [g * k * k, 'Longueur, largeur… il manque une dimension.']], piste: q ? `Après 1 éclat : ${b}. Après 2 éclats : chacune des ${b} étoiles en donne ${b}…` : `Imagine un petit cube. Combien en faut-il pour en faire un ${k} fois plus long, ${k} fois plus large et ${k} fois plus haut ?`, red: q ? [`${Array(e).fill(b).join(' × ')} = ${b}<sup>${e}</sup> = ${b ** e}`] : [`Si les longueurs sont multipliées par ${k}, les volumes sont multipliés par ${k}³ = ${k ** 3}.`, `${g} × ${k ** 3} = ${g * k ** 3} g`] }; }
  for (const k in C) { const c = C[k]; c.id = k; c.juste = v => Math.abs(v - c.rep) <= c.tol; c.pieges = c.pieges.filter(x => !c.juste(x[0])); c.erreur = v => (c.pieges.find(x => Math.abs(x[0] - v) < Math.max(.06, .006 * x[0])) || [])[1] || null; } return C;
}

// ── Les jumeaux : la même question avec d'autres nombres ───────────────────
// Après deux essais ratés, il faut en réussir un pour avoir le droit de réessayer. On ne peut donc pas trouver en encadrant au hasard.
// l : un des six problèmes, ou un chantier. Rend { t: énoncé, u, rep, juste, red, T, mes, infos } ; T, mes et infos servent au croquis.
export function jumeau(l, niv, T0, essai) {
  const q = niv == 4; for (let g = 1; ; g++) {
    const gr = 7919 + essai * 131 + g * 17, T = tirer(niv, gr), C = chantiers(T0 && ['echelle', 'pont', 'geant', 'bassin', 'lift', 'phare'].includes(l) ? T : { ...T0, jumeau: 1 }, gr);
    if (C[l]) { const c = C[l], r0 = chantiers(T0, T0.graine)[l].rep; if (Math.abs(c.rep - r0) < .06 * r0 && g < 200) continue; return { t: `${c.dit[1]} ${c.q}`, u: c.u, rep: c.rep, juste: c.juste, erreur: c.erreur, red: c.red }; }
    const P = problemes(T)[l], r0 = l == 'lift' ? T0.x : problemes(T0)[l].rep; let J = { u: P.u, rep: P.rep, juste: P.juste, erreur: P.dit, red: P.red, T };
    if (l == 'echelle') Object.assign(J, q ? { t: `Une autre falaise fait ${f(T.h)} m de haut. Le pied de l'échelle est à ${f(T.d)} m de la paroi. Quelle longueur d'échelle ?`, infos: ['h'], mes: { AB: T.d } } : { t: `Une autre falaise fait ${f(T.h)} m de haut. L'échelle fait un angle de ${T.a}° avec le sol. Quelle longueur d'échelle ?`, infos: ['h', 'angle'], mes: {} });
    if (l == 'pont') Object.assign(J, q ? { t: `Au bord d'une autre rivière, un mât de ${f(T.m)} m. Le filin tendu jusqu'à l'autre rive mesure ${f(T.c)} m. Quelle est la largeur de la rivière ?`, infos: ['filin'], mes: {} } : { t: `Une autre rivière, et la même visée : OB = ${f(T.ob)} m, OD = ${f(T.od)} m et DE = ${f(T.de)} m. Quelle est la largeur AB de la rivière ?`, infos: [], mes: { BO: T.ob, DO: T.od, DE: T.de } });
    if (l == 'geant') { const d = 10 + gr % 4, a = arr(Math.atan((T.H - OEIL) / d) / deg, 1); Object.assign(J, q ? { t: `Un autre géant, un autre jour : son ombre mesure ${f(T.S)} m. La tienne mesure ${f(T.e)} m, et toi ${f(TAILLE)} m. Quelle est la hauteur du géant ?`, infos: ['taille'], mes: { OP: T.e, GO: T.S } } : { t: `Un autre géant : tu es à ${d} m de lui, et tu vises le haut sous un angle de ${f(a)}°. Tes yeux sont à ${f(OEIL)} m du sol. Quelle est sa hauteur ?`, infos: ['oeil'], mes: { '^': a, GV: d }, red: redGeant(T, d), erreur: v => (piegesGeant(T, d).find(x => Math.abs(x[0] - v) < .12) || [])[1] }); }
    if (l == 'bassin') Object.assign(J, q ? { t: `Un autre bassin : ${f(T.lo)} m de long, ${f(T.la)} m de large. L'eau doit monter de ${f(T.r)} m. Combien de litres faut-il ?`, infos: ['rebord'], mes: { AB: T.lo, BC: T.la } } : { t: `Une autre cuve : ${f(T.D)} m de diamètre. L'eau doit monter de ${f(T.r)} m, et la pompe verse ${f(T.q)} L par seconde. Combien de secondes ?`, infos: ['rebord'], mes: { AB: T.D } });
    if (l == 'lift') Object.assign(J, { t: q ? `Une autre balance en équilibre. À gauche : ${T.ea} caisses et ${T.eb} kg. À droite : ${T.ec > 1 ? T.ec + ' caisses' : '1 caisse'} et ${T.ed} kg. Combien pèse une caisse ?` : `Une autre balance en équilibre. À gauche : ${T.ea} filets, avec dans chacun 1 caisse et ${T.eb} kg. À droite : ${T.ec > 1 ? T.ec + ' caisses' : '1 caisse'} et ${T.ed} kg. Combien pèse une caisse ?`, infos: ['balance'], mes: {}, rep: T.x, juste: v => Math.abs(v - T.x) < .05, erreur: () => null, red: P.red.slice(0, P.red.findIndex(x => x.startsWith('Une caisse')) + 1) });
    if (l == 'phare') Object.assign(J, q ? { t: `Un autre bateau avance à ${f(T.kmh)} km/h. La passe est à ${f(T.cm)} cm de lui sur la carte, où 1 cm représente ${T.ech} m. Dans combien de secondes y sera-t-il ?`, infos: ['carte', 'vitesse'], mes: {} } : { t: `Un autre phare : sa lampe est à ${f(T.SH)} m au-dessus de la mer. La passe est à ${f(T.cm)} cm sur la carte, où 1 cm représente ${T.ech} m. De quel angle faut-il incliner la lampe ?`, infos: ['carte', 'hautPhare'], mes: {} });
    if ((Math.abs(J.rep - r0) < .05 * r0 || l != 'lift' && problemes(T0)[l].juste(J.rep)) && g < 200) continue; return J;
  }
}
