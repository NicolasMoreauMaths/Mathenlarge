// Modèles de questions avec une figure. Presque toujours, on répond en
// touchant le dessin (poser un point, faire tourner un côté, régler une
// barre…) ; sinon on y lit ce qu'il faut. Le tracé est dans ui/figure.ts.

import type { Figure, FigureOf } from "../schemas/figure.ts";
import { define, frac, gcd, lin, list, m, n, p, plus, qcm, r, rawFrac, s, sum, t, TRIPLES } from "./kit.ts";
import type { Dice } from "./kit.ts";

const calcul = define("calcul", true), fractions = define("fractions", true), litteral = define("litteral", true);
const geometrie = define("geometrie", true), proportionnalite = define("proportionnalite", true), donnees = define("donnees", true);

type XY = readonly [number, number];
const on = <F extends Figure>(figure: F, answer: string | number): { type: "figure"; figure: F; answer: string | number } => ({ type: "figure", figure, answer });
const axis = (from: number, to: number, step: number, labels: number[], more: Partial<FigureOf<"axis">> = {}): FigureOf<"axis"> =>
  ({ kind: "axis", from, to, step, labels: labels.map((at) => ({ at, text: t(at) })), ...more });
const plane = (x: [number, number], y: [number, number], more: Partial<FigureOf<"plane">> = {}): FigureOf<"plane"> => ({ kind: "plane", x, y, ...more });
/** « (3 ; −2) » dans une phrase, « 3 ; -2 » comme réponse */
const xy = ([x, y]: XY): string => `(${t(x)} ;\u00a0${t(y)})`;
const pt = ([x, y]: XY): string => `${x} ; ${y}`;
const named = (name: string, [x, y]: XY) => ({ name, x, y });
const inside = ([x, y]: XY, w: number, h = w): boolean => Math.abs(x) <= w && Math.abs(y) <= h;
const LETTERS = ["A", "B", "C", "D", "E", "F", "G", "H", "K", "M"] as const;

// ───────────── Nombres sur une droite graduée ─────────────

calcul.add("fig-relatif", ["relatifs", "droite-graduee"], { "5e": 1 }, (d) => {
  const x = d.signed(1, 6), side = x < 0 ? "à gauche" : "à droite";
  return {
    ...on(axis(-7, 7, 1, [0, 1], { ask: "place" }), x), prompt: `Place le nombre ${m(x)} sur la droite graduée.`,
    hint: "Pars de zéro. De quel côté se trouvent les nombres négatifs ?",
    solution_steps: [`${m(x)} est ${x < 0 ? "négatif" : "positif"} : on part ${side} de zéro.`, `On compte ${Math.abs(x)} graduation${s(x)} ${side} de zéro.`],
  };
});

calcul.add("fig-oppose", ["relatifs", "droite-graduee", "oppose"], { "5e": 2 }, (d) => {
  const x = d.signed(1, 6), name = d.pick(LETTERS);
  return {
    ...on(axis(-7, 7, 1, [0, 1], { points: [{ name, at: x }], ask: "place" }), -x), prompt: `Place le nombre opposé à celui du point ${name}.`,
    hint: "Deux nombres opposés sont à la même distance de zéro, mais pas du même côté.",
    solution_steps: [`Le point ${name} correspond au nombre ${m(x)}.`, `Son opposé est ${m(-x)}, de l'autre côté de zéro, à la même distance.`],
  };
});

calcul.add("fig-abscisse-decimale", ["decimaux", "droite-graduee"], { "5e": 2, "4e": 1 }, (d) => {
  const k = d.pick([2, 4, 5, 10]), lo = d.int(0, 6), i = d.int(1, 2 * k - 1), x = r(lo + i / k);
  if (i % k === 0) return null;
  return {
    ...on(axis(lo, lo + 2, r(1 / k), [lo, lo + 1, lo + 2], { ask: "place" }), x), prompt: `Place le nombre ${m(x)} sur la droite graduée.`,
    hint: "En combien de parties est partagée une unité ? Combien vaut alors une petite graduation ?",
    solution_steps: [`Entre ${lo} et ${lo + 1}, il y a ${k} graduations : chacune vaut $1 : ${k} = ${n(r(1 / k))}$.`, `Depuis ${lo}, on avance de ${i} graduation${s(i)} : $${lo} + ${i} * ${n(r(1 / k))} = ${n(x)}$.`],
  };
});

calcul.add("fig-lire-abscisse", ["relatifs", "decimaux", "droite-graduee"], { "5e": 3, "4e": 2 }, (d) => {
  const k = d.pick([2, 4, 5]), lo = -d.int(1, 3), i = d.int(1, 3 * k - 1), x = r(lo + i / k), name = d.pick(LETTERS);
  if (i % k === 0 || x > 0) return null;
  return {
    type: "numeric", figure: axis(lo, lo + 3, r(1 / k), [lo, 0].concat(lo + 3 > 0 ? [1] : []), { points: [{ name, at: x }] }), prompt: `Quel nombre correspond au point ${name} ?`, answer: x,
    hint: "Cherche d'abord combien vaut une petite graduation, puis compte à partir de zéro.",
    solution_steps: [`Une unité est partagée en ${k} : une graduation vaut $1 : ${k} = ${n(r(1 / k))}$.`, `Le point est ${Math.round(-x * k)} graduation${s(Math.round(-x * k))} à gauche de zéro : $-${Math.round(-x * k)} * ${n(r(1 / k))} = ${n(x)}$.`],
  };
});

calcul.add("fig-ascenseur", ["relatifs", "somme", "probleme", "droite-graduee"], { "5e": 3, "4e": 1 }, (d) => {
  const a = d.signed(1, 7), b = d.int(3, 10), c = d.int(2, 8), x = a + b - c;
  if (Math.abs(x) > 8 || a + b > 9) return null;
  const [what, start, up, down] = d.pick([
    ["Un thermomètre indique", `${t(a)} °C`, `La température monte de ${b} °C`, `baisse de ${c} °C`],
    ["Un ascenseur part de l'étage", t(a), `Il monte de ${b} étages`, `redescend de ${c} étages`],
  ] as const);
  return {
    ...on(axis(-9, 9, 1, [0, 1], { ask: "place" }), x), prompt: `${what} ${start}. ${up}, puis ${down}. Place le nombre obtenu à la fin.`,
    hint: "Pose ton doigt sur le nombre de départ, puis suis les deux déplacements l'un après l'autre.",
    solution_steps: [`$${n(a)} + ${b} = ${n(a + b)}$.`, `$${n(a + b)} - ${c} = ${n(x)}$.`],
  };
});

calcul.add("fig-somme-relatifs", ["relatifs", "somme", "droite-graduee"], { "5e": 4, "4e": 2 }, (d) => {
  const a = d.signed(2, 9), b = d.signed(2, 9), minus = d.chance(0.5), x = minus ? a - b : a + b;
  if (Math.abs(x) > 9 || (a > 0 && b > 0 && !minus)) return null;
  return {
    ...on(axis(-10, 10, 1, [0, 5].concat(-5), { ask: "place" }), x), prompt: `Place sur la droite le résultat de $${p(a)} ${minus ? "-" : "+"} ${p(b)}$.`,
    hint: minus ? "Soustraire un nombre, c'est ajouter son opposé." : "Pars du premier nombre. Ajouter un négatif, dans quel sens cela fait-il avancer ?",
    solution_steps: minus ? [`On ajoute l'opposé : $${p(a)} - ${p(b)} = ${p(a)} + ${p(-b)}$.`, `$${p(a)} + ${p(-b)} = ${n(x)}$.`] : [`On part de ${m(a)} et on se déplace de ${Math.abs(b)} vers la ${b < 0 ? "gauche" : "droite"}.`, `$${p(a)} + ${p(b)} = ${n(x)}$.`],
  };
});

calcul.add("fig-produit-relatifs", ["relatifs", "produit", "priorites", "droite-graduee"], { "4e": 3, "3e": 2 }, (d) => {
  const a = d.signed(2, 5), b = d.signed(2, 5), c = d.signed(2, 9), x = a * b + c;
  if (Math.abs(x) > 9) return null;
  return {
    ...on(axis(-10, 10, 1, [-5, 0, 5], { ask: "place" }), x), prompt: `Place sur la droite le résultat de $${p(a)} * ${p(b)} ${plus(c)}$.`,
    hint: "Quelle opération est prioritaire ? Cherche d'abord le signe du produit.",
    solution_steps: [`Le produit d'abord : $${p(a)} * ${p(b)} = ${n(a * b)}$.`, `$${n(a * b)} ${plus(c)} = ${n(x)}$.`],
  };
});

calcul.add("fig-racine", ["racine-carree", "carre", "droite-graduee"], { "4e": 2, "3e": 1 }, (d) => {
  const x = d.int(2, 12);
  return {
    ...on(axis(0, 13, 1, [0, 5, 10], { ask: "place" }), x), prompt: `Place le nombre $sqrt(${x * x})$ sur la droite graduée.`,
    hint: "Quel nombre positif, multiplié par lui-même, donne le nombre sous la racine ?",
    solution_steps: [`$${x} * ${x} = ${x * x}$.`, `Donc $sqrt(${x * x}) = ${x}$.`],
  };
});

calcul.add("fig-puissance-negative", ["puissances", "droite-graduee"], { "4e": 4, "3e": 2 }, (d) => {
  const k = d.int(1, 9), big = d.chance(0.5), x = big ? r(k / 10) : r(k / 100);
  return {
    ...on(axis(0, big ? 1 : 0.1, big ? 0.1 : 0.01, big ? [0, 1] : [0, 0.1], { ask: "place" }), x), prompt: `Place le nombre $${k} * 10^(${big ? -1 : -2})$ sur la droite graduée.`,
    hint: "Une puissance de 10 à exposant négatif donne un nombre plus petit que 1. Écris-la d'abord en écriture décimale.",
    solution_steps: [`$10^(${big ? -1 : -2}) = ${big ? "0,1" : "0,01"}$.`, `$${k} * ${big ? "0,1" : "0,01"} = ${n(x)}$ : c'est la ${k === 1 ? "première" : `${k}e`} graduation après zéro.`],
  };
});

// ───────────── Fractions ─────────────

fractions.add("fig-placer", ["droite-graduee", "fraction"], { "5e": 1, "4e": 1 }, (d) => {
  const b = d.int(3, 9), a = d.int(1, 2 * b - 1);
  if (gcd(a, b) !== 1) return null;
  return {
    ...on(axis(0, 2, 1 / b, [0, 1, 2], { ask: "place" }), rawFrac(a, b)), prompt: `Place la fraction $${a}/${b}$ sur la droite graduée.`,
    hint: "En combien de parts égales chaque unité est-elle partagée ? Compte les parts depuis zéro.",
    solution_steps: [`Chaque unité est partagée en ${b} : une graduation vaut $1/${b}$.`, `$${a}/${b}$, c'est ${a} graduation${s(a)} depuis zéro.`],
  };
});

fractions.add("fig-placer-equivalente", ["droite-graduee", "fraction", "egalite"], { "5e": 3, "4e": 2, "3e": 1 }, (d) => {
  const b = d.int(2, 5), k = d.int(2, 4), a = d.int(1, 2 * b - 1);
  if (gcd(a, b) !== 1 || b * k > 12) return null;
  return {
    ...on(axis(0, 2, 1 / (b * k), [0, 1, 2], { ask: "place" }), rawFrac(a, b)), prompt: `Place la fraction $${a}/${b}$ sur cette droite. Attention à la graduation !`,
    hint: "Compte en combien de parts est partagée une unité, puis écris la fraction avec ce dénominateur.",
    solution_steps: [`Chaque unité est partagée en ${b * k} parts.`, `$${a}/${b} = ${a * k}/${b * k}$ : on compte ${a * k} graduations depuis zéro.`],
  };
});

fractions.add("fig-negative", ["droite-graduee", "fraction", "relatifs"], { "4e": 3, "3e": 2 }, (d) => {
  const b = d.int(3, 6), a = d.int(1, 2 * b - 1);
  if (gcd(a, b) !== 1) return null;
  return {
    ...on(axis(-2, 1, 1 / b, [-2, -1, 0, 1], { ask: "place" }), `-${a}/${b}`), prompt: `Place le nombre $-${a}/${b}$ sur la droite graduée.`,
    hint: "La fraction est négative : de quel côté de zéro faut-il compter les parts ?",
    solution_steps: [`Chaque unité est partagée en ${b} : une graduation vaut $1/${b}$.`, `On compte ${a} graduation${s(a)} vers la gauche depuis zéro.`],
  };
});

fractions.add("fig-somme", ["droite-graduee", "addition", "somme"], { "5e": 4, "4e": 3, "3e": 2 }, (d) => {
  const b = d.int(2, 4), k = d.int(2, 3), a = d.int(1, b), c = d.int(1, b * k - 1), minus = d.chance(0.4), D = b * k, num = minus ? a * k - c : a * k + c;
  if (gcd(a, b) !== 1 || gcd(c, D) !== 1 || num <= 0 || num >= 2 * D || num % D === 0) return null;
  return {
    ...on(axis(0, 2, 1 / D, [0, 1, 2], { ask: "place" }), rawFrac(num, D)), prompt: `Place sur la droite le résultat de $${a}/${b} ${minus ? "-" : "+"} ${c}/${D}$.`,
    hint: "Regarde en combien de parts est partagée l'unité : c'est le dénominateur commun qu'il te faut.",
    solution_steps: [`On met au même dénominateur : $${a}/${b} = ${a * k}/${D}$.`, `$${a * k}/${D} ${minus ? "-" : "+"} ${c}/${D} = ${num}/${D}$ : ${num} graduation${s(num)} depuis zéro.`],
  };
});

fractions.add("fig-produit", ["droite-graduee", "produit"], { "4e": 4, "3e": 3 }, (d) => {
  const [a, b, c, e] = [d.int(1, 5), d.int(2, 4), d.int(1, 5), d.int(2, 3)], num = a * c, D = b * e;
  if (gcd(a, b) !== 1 || gcd(c, e) !== 1 || num >= 2 * D || num % D === 0) return null;
  return {
    ...on(axis(0, 2, 1 / D, [0, 1, 2], { ask: "place" }), rawFrac(num, D)), prompt: `Place sur la droite le résultat de $${a}/${b} * ${c}/${e}$.`,
    hint: "Pour un produit, pas besoin de dénominateur commun. Que fait-on des numérateurs entre eux ?",
    solution_steps: [`$${a}/${b} * ${c}/${e} = (${a} * ${c})/(${b} * ${e}) = ${num}/${D}$.`, `Chaque unité est partagée en ${D} : on compte ${num} graduation${s(num)} depuis zéro.`],
  };
});

fractions.add("fig-colorier", ["fraction", "partage"], { "5e": 1 }, (d) => {
  const b = d.int(3, 10), a = d.int(1, b - 1), disk = d.chance(0.6);
  return {
    ...on({ kind: "parts", shape: disk ? "disk" : "strip", count: b, colored: 0, ask: "color" }, a), prompt: `Colorie $${a}/${b}$ de la figure.`,
    hint: "Le nombre du bas dit en combien de parts égales on partage. Que dit celui du haut ?",
    solution_steps: [`La figure est partagée en ${b} parts égales.`, `$${a}/${b}$, c'est ${a} part${s(a)} sur ${b}.`],
  };
});

fractions.add("fig-colorier-equivalente", ["fraction", "partage", "egalite"], { "5e": 2, "4e": 1 }, (d) => {
  const b = d.int(2, 6), k = d.int(2, 5), a = d.int(1, b - 1), N = b * k;
  if (gcd(a, b) !== 1 || N > 20 || N < 6) return null;
  const rows = N > 10 ? 2 : 1;
  if (N % rows !== 0) return null;
  return {
    ...on({ kind: "parts", shape: "strip", count: N, ...(rows > 1 ? { rows } : {}), colored: 0, ask: "color" }, a * k), prompt: `Colorie $${a}/${b}$ de la bande.`,
    hint: "Compte les cases, puis partage-les en autant de groupes que l'indique le dénominateur.",
    solution_steps: [`Il y a ${N} cases. Un groupe, c'est $${N} : ${b} = ${k}$ cases.`, `On en prend ${a} : $${a} * ${k} = ${a * k}$ cases.`],
  };
});

fractions.add("fig-lire", ["fraction", "partage", "simplifier"], { "5e": 2 }, (d) => {
  const b = d.int(4, 12), a = d.int(1, b - 1), disk = b <= 10 && d.chance(0.6), g = gcd(a, b);
  return {
    type: "numeric", figure: { kind: "parts", shape: disk ? "disk" : "strip", count: b, colored: a }, prompt: "Quelle fraction de la figure est coloriée ?", answer: rawFrac(a, b),
    hint: "Compte toutes les parts, puis seulement celles qui sont coloriées.",
    solution_steps: [`Il y a ${a} part${s(a)} coloriée${s(a)} sur ${b} : $${a}/${b}$.`, ...(g > 1 ? [`On peut simplifier : $${a}/${b} = ${frac(a, b)}$.`] : [])],
  };
});

fractions.add("fig-reste", ["fraction", "partage", "probleme"], { "5e": 5, "4e": 5, "3e": 4 }, (d) => {
  const N = d.pick([12, 15, 16, 18, 20]), [a, b] = d.pick([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5]] as const), [c, e] = d.pick([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4]] as const), first = (N * a) / b, left = N - first, second = (left * c) / e, rest = left - second;
  if (![first, second].every(Number.isInteger) || N % 2 !== 0 && N !== 15 || rest === first) return null;
  const rows = N === 15 ? 3 : 2;
  return {
    ...on({ kind: "parts", shape: "strip", count: N, rows, colored: 0, ask: "color" }, rest), prompt: `Une tablette de chocolat a ${N} carrés. Zoé en mange $${a}/${b}$, puis Tom mange $${c}/${e}$ de ce qui reste. Colorie autant de carrés qu'il en reste à la fin.`,
    hint: "Fais-le en deux temps. Tom ne prend pas une part de toute la tablette, seulement de ce que Zoé a laissé.",
    solution_steps: [`Zoé mange $${a}/${b} * ${N} = ${first}$ carrés : il en reste $${N} - ${first} = ${left}$.`, `Tom mange $${c}/${e} * ${left} = ${second}$ carré${s(second)}.`, `$${left} - ${second} = ${rest}$.`],
  };
});

// ───────────── Calcul littéral ─────────────

litteral.add("fig-substituer", ["substitution", "droite-graduee"], { "5e": 1, "4e": 1 }, (d, level) => {
  const a = d.int(2, 5), b = d.signed(1, 9), v = level === "5e" ? d.int(1, 5) : d.signed(1, 4), x = a * v + b;
  if (Math.abs(x) > 14 || (level === "5e" && x < 0)) return null;
  return {
    ...on(axis(level === "5e" ? 0 : -15, 15, 1, level === "5e" ? [0, 5, 10] : [-10, -5, 0, 5, 10], { ask: "place" }), x), prompt: `Place sur la droite la valeur de $${lin(a, b)}$ quand $x = ${n(v)}$.`,
    hint: "Remplace la lettre par le nombre. Entre un nombre et une lettre, quelle opération est cachée ?",
    solution_steps: [`On remplace : $${a} * ${p(v)} ${plus(b)}$.`, `$${n(a * v)} ${plus(b)} = ${n(x)}$.`],
  };
});

litteral.add("fig-equation", ["equations", "equation", "droite-graduee"], { "4e": 2, "3e": 1 }, (d) => {
  const x = d.signed(1, 8), a = d.int(2, 6), b = d.signed(1, 9), c = a * x + b;
  return {
    ...on(axis(-9, 9, 1, [-5, 0, 5], { ask: "place" }), x), prompt: `Résous $${lin(a, b)} = ${n(c)}$, puis place la solution sur la droite.`,
    hint: "Défais les opérations une par une, en faisant la même chose des deux côtés. Laquelle enlèves-tu d'abord ?",
    solution_steps: [`On ${b > 0 ? `soustrait ${b}` : `ajoute ${-b}`} des deux côtés : $${a}x = ${n(c - b)}$.`, `On divise les deux côtés par ${a} : $x = ${n(x)}$.`, `Vérification : $${a} * ${p(x)} ${plus(b)} = ${n(c)}$.`],
  };
});

litteral.add("fig-equation-balance", ["equations", "equation", "droite-graduee"], { "4e": 4, "3e": 3 }, (d) => {
  const x = d.signed(1, 8), a = d.int(3, 7), c = d.int(1, a - 1), b = d.signed(1, 9), e = (a - c) * x + b;
  if (e === 0 || Math.abs(e) > 30 || a - c === 1) return null;
  return {
    ...on(axis(-9, 9, 1, [-5, 0, 5], { ask: "place" }), x), prompt: `Résous $${lin(a, b)} = ${lin(c, e)}$, puis place la solution sur la droite.`,
    hint: "Commence par n'avoir des $x$ que d'un seul côté, en faisant la même opération des deux côtés.",
    solution_steps: [`On soustrait $${c === 1 ? "x" : `${c}x`}$ des deux côtés : $${lin(a - c, b)} = ${n(e)}$.`, `On ${b > 0 ? `soustrait ${b}` : `ajoute ${-b}`} des deux côtés : $${a - c}x = ${n(e - b)}$.`, `On divise par ${a - c} : $x = ${n(x)}$.`],
  };
});

// ───────────── Repère du plan ─────────────

geometrie.add("fig-placer-point", ["repere", "coordonnees"], { "5e": 1 }, (d) => {
  const P: XY = [d.signed(1, 5), d.signed(1, 4)], name = d.pick(LETTERS);
  if (P[0] === P[1]) return null;
  return {
    ...on(plane([-5, 5], [-4, 4], { ask: "point" }), pt(P)), prompt: `Place le point ${name} de coordonnées ${xy(P)}.`,
    hint: "Le premier nombre se lit sur l'axe couché, le second sur l'axe debout. Pars de l'origine.",
    solution_steps: [`Depuis l'origine, on va à ${t(P[0])} sur l'axe des abscisses (horizontal).`, `Puis on ${P[1] > 0 ? "monte" : "descend"} jusqu'à ${t(P[1])} sur l'axe des ordonnées (vertical).`],
  };
});

geometrie.add("fig-trouver-point", ["repere", "coordonnees"], { "5e": 1, "4e": 1 }, (d) => {
  const a = d.signed(1, 4), b = d.signed(1, 4);
  if (Math.abs(a) === Math.abs(b)) return null;
  const spots = d.mix([[a, b], [b, a], [-a, b], [a, -b]] as XY[]), names = d.some(LETTERS, 4), good = spots.findIndex(([x, y]) => x === a && y === b);
  return {
    ...on(plane([-5, 5], [-5, 5], { points: spots.map((P, i) => named(names[i]!, P)), ask: "pick" }), names[good]!), prompt: `Touche le point de coordonnées ${xy([a, b])}.`,
    hint: "Commence par le premier nombre, sur l'axe horizontal. Ensuite seulement, monte ou descends.",
    solution_steps: [`L'abscisse est ${t(a)} : on se place à ${t(a)} sur l'axe horizontal.`, `L'ordonnée est ${t(b)} : on ${b > 0 ? "monte" : "descend"}. C'est le point ${names[good]}.`],
  };
});

geometrie.add("fig-lire-coordonnees", ["repere", "coordonnees"], { "5e": 2 }, (d) => {
  const P: XY = [d.signed(1, 5), d.signed(1, 4)], name = d.pick(LETTERS);
  if (Math.abs(P[0]) === Math.abs(P[1])) return null;
  return {
    ...qcm(xy(P), d.mix([xy([P[1], P[0]]), xy([-P[0], P[1]]), xy([P[0], -P[1]])])), figure: plane([-5, 5], [-5, 5], { points: [named(name, P)] }), prompt: `Quelles sont les coordonnées du point ${name} ?`,
    hint: "On donne toujours l'abscisse en premier. Sur quel axe se lit-elle ?",
    solution_steps: [`À la verticale du point, on lit l'abscisse : ${t(P[0])}.`, `À l'horizontale, on lit l'ordonnée : ${t(P[1])}. Les coordonnées sont ${xy(P)}.`],
  };
});

geometrie.add("fig-symetrie-centrale", ["symetrie", "symetrie-centrale", "transformations"], { "5e": 3, "4e": 1 }, (d) => {
  const O: XY = [d.int(-2, 2), d.int(-1, 1)], v: XY = [d.signed(1, 3), d.int(-3, 3)], A: XY = [O[0] - v[0], O[1] - v[1]], B: XY = [O[0] + v[0], O[1] + v[1]];
  if (!inside(A, 5, 4) || !inside(B, 5, 4)) return null;
  return {
    ...on(plane([-5, 5], [-4, 4], { points: [named("A", A), named("I", O)], ask: "point" }), pt(B)), prompt: "Place le symétrique du point A par rapport au point I.",
    hint: "On fait un demi-tour autour de I. Où se trouve I par rapport au point A et à son symétrique ?",
    solution_steps: ["I est le milieu du segment qui joint A et son symétrique.", `On refait depuis I le chemin qui mène de A à I : on arrive en ${xy(B)}.`],
  };
});

geometrie.add("fig-symetrie-axiale", ["symetrie", "symetrie-axiale", "transformations"], { "5e": 2 }, (d) => {
  const vertical = d.chance(0.5), k = d.int(-1, 1), A: XY = [d.int(-4, 4), d.int(-4, 4)], B: XY = vertical ? [2 * k - A[0], A[1]] : [A[0], 2 * k - A[1]];
  if (!inside(B, 5, 5) || pt(A) === pt(B)) return null;
  const seg: [[number, number], [number, number]] = vertical ? [[k, -5], [k, 5]] : [[-5, k], [5, k]], far = vertical ? Math.abs(A[0] - k) : Math.abs(A[1] - k);
  return {
    ...on(plane([-5, 5], [-5, 5], { points: [named("A", A)], segments: [seg], ask: "point" }), pt(B)), prompt: "Place le symétrique du point A par rapport à la droite violette.",
    hint: "Imagine que tu plies la feuille le long de la droite. À quelle distance de la droite arrive le point ?",
    solution_steps: [`A est à ${far} carreau${far > 1 ? "x" : ""} de la droite.`, `Son symétrique est à la même distance, de l'autre côté, en face de A : en ${xy(B)}.`],
  };
});

geometrie.add("fig-milieu", ["repere", "milieu"], { "5e": 2 }, (d) => {
  const M: XY = [d.int(-2, 2), d.int(-2, 2)], v: XY = [d.int(1, 3), d.int(-2, 2)], A: XY = [M[0] - v[0], M[1] - v[1]], B: XY = [M[0] + v[0], M[1] + v[1]];
  return {
    ...on(plane([-5, 5], [-4, 4], { points: [named("A", A), named("B", B)], segments: [[[...A], [...B]]], ask: "point" }), pt(M)), prompt: "Place le milieu du segment [AB].",
    hint: "Le milieu est sur le segment, à la même distance des deux bouts. Compte les carreaux pour aller de A à B.",
    solution_steps: [`De A à B, on avance de ${2 * v[0]} carreaux${v[1] ? ` et on ${v[1] > 0 ? "monte" : "descend"} de ${2 * Math.abs(v[1])}` : ""}.`, `Le milieu est à la moitié du chemin : en ${xy(M)}.`],
  };
});

geometrie.add("fig-parallelogramme", ["parallelogramme", "repere"], { "5e": 4, "4e": 3 }, (d) => {
  const A: XY = [d.int(-5, 1), d.int(-4, 1)], u: XY = [d.int(2, 5), d.int(-1, 2)], v: XY = [d.int(-1, 3), d.int(2, 4)], B: XY = [A[0] + u[0], A[1] + u[1]], C: XY = [B[0] + v[0], B[1] + v[1]], D: XY = [A[0] + v[0], A[1] + v[1]];
  if (![A, B, C, D].every((P) => inside(P, 5, 4))) return null;
  return {
    ...on(plane([-5, 5], [-4, 4], { points: [named("A", A), named("B", B), named("C", C)], segments: [[[...A], [...B]], [[...B], [...C]]], ask: "point" }), pt(D)), prompt: "Place le point D pour que ABCD soit un parallélogramme.",
    hint: "Les côtés opposés sont parallèles et de même longueur. Le chemin de B à C doit se retrouver ailleurs : lequel ?",
    solution_steps: ["Dans ABCD, le côté [AD] est parallèle à [BC] et de même longueur.", `On refait depuis A le chemin qui mène de B à C : on arrive en ${xy(D)}.`],
  };
});

geometrie.add("fig-translation", ["translation", "transformations"], { "4e": 2, "3e": 1 }, (d) => {
  const E: XY = [d.int(-5, 3), d.int(-4, 3)], v: XY = [d.signed(1, 5), d.int(-4, 4)], F: XY = [E[0] + v[0], E[1] + v[1]], A: XY = [d.int(-5, 5), d.int(-4, 4)], B: XY = [A[0] + v[0], A[1] + v[1]];
  if (![F, B].every((P) => inside(P, 5, 4)) || new Set([E, F, A, B].map(pt)).size < 4) return null;
  return {
    ...on(plane([-5, 5], [-4, 4], { points: [named("E", E), named("F", F), named("A", A)], ask: "point" }), pt(B)), prompt: "Place l'image du point A par la translation qui transforme E en F.",
    hint: "Compte les carreaux pour aller de E à F. Une translation fait glisser tous les points de la même façon.",
    solution_steps: [`Pour aller de E à F : ${Math.abs(v[0])} vers la ${v[0] > 0 ? "droite" : "gauche"}${v[1] ? ` et ${Math.abs(v[1])} vers le ${v[1] > 0 ? "haut" : "bas"}` : ""}.`, `On fait le même déplacement depuis A : on arrive en ${xy(B)}.`],
  };
});

geometrie.add("fig-rotation", ["rotation", "transformations"], { "4e": 4, "3e": 3 }, (d) => {
  const A: XY = [d.int(-4, 4), d.int(-4, 4)], clock = d.chance(0.5), B: XY = clock ? [A[1], -A[0]] : [-A[1], A[0]];
  if (A[0] === 0 && A[1] === 0) return null;
  return {
    ...on(plane([-5, 5], [-5, 5], { points: [named("A", A), named("O", [0, 0])], ask: "point" }), pt([B[0] || 0, B[1] || 0])), prompt: `Place l'image du point A par la rotation de centre O et d'angle 90°, dans le sens ${clock ? "" : "inverse "}des aiguilles d'une montre.`,
    hint: "Fais un quart de tour. Un chemin horizontal devient vertical, et un chemin vertical devient horizontal.",
    solution_steps: ["L'image est à la même distance de O que A, un quart de tour plus loin.", `En comptant les carreaux depuis O, on arrive en ${xy([B[0] || 0, B[1] || 0])}.`],
  };
});

geometrie.add("fig-homothetie", ["homothetie", "agrandissement-reduction", "transformations"], { "3e": 3 }, (d) => {
  const A: XY = [d.int(-3, 3), d.int(-3, 3)], k = d.pick([2, 3, -1, -2, 0.5, -0.5]), B: XY = [r(A[0] * k), r(A[1] * k)];
  if ((A[0] === 0 && A[1] === 0) || !inside(B, 6, 5) || !B.every(Number.isInteger)) return null;
  return {
    ...on(plane([-6, 6], [-5, 5], { points: [named("A", A), named("O", [0, 0])], ask: "point" }), pt(B)), prompt: `Place l'image du point A par l'homothétie de centre O et de rapport ${m(k)}.`,
    hint: "L'image reste sur la droite (OA). Le rapport dit à quelle distance de O, et son signe dit de quel côté.",
    solution_steps: [`Rapport ${k > 0 ? "positif : l'image est du même côté de O que A" : "négatif : l'image est de l'autre côté de O"}.`, `On multiplie le chemin depuis O par ${m(Math.abs(k))} : on arrive en ${xy(B)}.`],
  };
});

geometrie.add("fig-aire-quadrillage", ["aire", "aires"], { "5e": 3, "4e": 2 }, (d) => {
  const b = d.int(3, 8), h = d.int(2, 6), k = d.int(0, b), O: [number, number] = [0, 0], B: [number, number] = [b, 0], C: [number, number] = [k, h];
  if ((b * h) % 2 !== 0) return null;
  return {
    type: "numeric", figure: plane([0, 8], [0, 6], { segments: [[O, B], [B, C], [C, O]] }), prompt: "Un carreau a une aire de 1 cm². Quelle est l'aire du triangle violet ?", answer: (b * h) / 2, unit: "cm²",
    hint: "Choisis le côté horizontal comme base. Quelle est la hauteur qui va avec ? Le triangle est la moitié d'un rectangle.",
    solution_steps: [`La base mesure ${b} carreaux et la hauteur ${h} carreaux.`, `$${b} * ${h} : 2 = ${(b * h) / 2}$ : l'aire est ${(b * h) / 2} cm².`],
  };
});

// ───────────── Angles ─────────────

const SOMMETS = [["B", "A", "C"], ["M", "O", "N"], ["E", "F", "G"], ["R", "S", "T"], ["x", "O", "y"]] as const;
const nature = (a: number): string => (a < 90 ? "aigu" : a > 90 ? "obtus" : "droit");

geometrie.add("fig-lire-angle", ["angles", "rapporteur"], { "5e": 1 }, (d) => {
  const a = d.int(2, 34) * 5, mirror = d.chance(0.5), names = d.pick(SOMMETS);
  if (Math.abs(a - 90) < 10) return null;
  return {
    type: "numeric", figure: { kind: "angle", size: a, names: [...names], protractor: true, ...(mirror ? { mirror } : {}) }, prompt: `Combien mesure l'angle de sommet ${names[1]} ?`, answer: a, unit: "°",
    hint: `Le rapporteur a deux graduations. Suis celle qui commence à zéro sur le côté [${names[1]}${names[0]}${names[0] === "x" ? ")" : "]"}.`,
    solution_steps: [`Le côté qui passe par ${names[0]} est posé sur la ligne de base, à ${mirror ? "gauche : on lit la graduation extérieure" : "droite : on lit la graduation intérieure"}.`, `L'autre côté passe sur ${a} : l'angle mesure ${a}°. Il est bien ${nature(a)}.`],
  };
});

geometrie.add("fig-tracer-angle", ["angles", "rapporteur"], { "5e": 1 }, (d) => {
  const a = d.int(2, 34) * 5, mirror = d.chance(0.5), names = d.pick(SOMMETS);
  if (Math.abs(a - 90) < 10) return null;
  return {
    ...on({ kind: "angle", size: 90, names: [...names], protractor: true, ...(mirror ? { mirror } : {}), ask: "turn" }, a), prompt: `Construis un angle de ${a}° : fais tourner le côté rouge.`,
    hint: "Le rapporteur a deux graduations : prends celle qui part de zéro sur le côté fixe. Ton angle doit-il être aigu ou obtus ?",
    solution_steps: [`Le côté fixe est à ${mirror ? "gauche : on suit la graduation extérieure" : "droite : on suit la graduation intérieure"}, qui commence à zéro de ce côté.`, `On s'arrête à ${a}. L'angle est ${nature(a)}, c'est cohérent.`],
  };
});

geometrie.add("fig-tracer-estime", ["angles"], { "5e": 2 }, (d) => {
  const [a, how] = d.pick([[90, "un angle droit"], [180, "un angle plat"], [45, "la moitié d'un angle droit"], [135, "un angle droit et sa moitié"], [60, "un angle d'un triangle équilatéral"], [30, "le tiers d'un angle droit"], [120, "le double d'un angle d'un triangle équilatéral"], [150, "un angle plat auquel on enlève le tiers d'un angle droit"]] as const), mirror = d.chance(0.5), names = d.pick(SOMMETS);
  return {
    ...on({ kind: "angle", size: a === 90 ? 45 : 90, names: [...names], protractor: true, ...(mirror ? { mirror } : {}), ask: "turn" }, a), prompt: `Construis ${how}.`,
    hint: "Cherche d'abord sa mesure en degrés. Combien mesure un angle droit ? Et chaque angle d'un triangle équilatéral ?",
    solution_steps: [`${how[0]!.toUpperCase()}${how.slice(1)} mesure ${a}°.`, `On suit la graduation qui commence à zéro sur le côté fixe, jusqu'à ${a}.`],
  };
});

geometrie.add("fig-troisieme-angle", ["angles", "angles-triangle"], { "5e": 3, "4e": 2 }, (d) => {
  const a = d.int(4, 20) * 5, b = d.int(4, 20) * 5, c = 180 - a - b, mirror = d.chance(0.5);
  if (c < 15 || c === 90) return null;
  return {
    ...on({ kind: "angle", size: 90, names: ["B", "A", "C"], protractor: true, ...(mirror ? { mirror } : {}), ask: "turn" }, c), prompt: `Dans le triangle ABC, les angles de sommets B et C mesurent ${a}° et ${b}°. Construis l'angle de sommet A.`,
    hint: "Combien font les trois angles d'un triangle réunis ? Calcule d'abord, puis fais tourner le côté.",
    solution_steps: [`$180 - ${a} - ${b} = ${c}$ : l'angle de sommet A mesure ${c}°.`, `On suit la graduation qui commence à zéro sur le côté fixe, jusqu'à ${c}.`],
  };
});

// ───────────── Triangles ─────────────

const NAMES = [["A", "B", "C"], ["E", "F", "G"], ["M", "N", "P"], ["R", "S", "T"], ["I", "J", "K"]] as const;
type Shape = FigureOf<"shape">;
const rad = (a: number): number => (a * Math.PI) / 180;
const turned = ([x, y]: XY, a: number): XY => [r(Math.round((x * Math.cos(rad(a)) - y * Math.sin(rad(a))) * 1000) / 1000), r(Math.round((x * Math.sin(rad(a)) + y * Math.cos(rad(a))) * 1000) / 1000)];
/** Trois sommets d'un triangle dont les deux premiers angles sont donnés, tourné d'un angle quelconque */
function corners(d: Dice, a: number, b: number): [XY, XY, XY] {
  const c = 180 - a - b, l = (6 * Math.sin(rad(b))) / Math.sin(rad(c)), w = d.pick([0, 0, 12, -15, 25, 180, 165]);
  return [turned([0, 0], w), turned([6, 0], w), turned([l * Math.cos(rad(a)), l * Math.sin(rad(a))], w)];
}
const seg = (a: string, b: string): string => `[${a}${b}]`;
const triangle = (names: readonly [string, string, string], c: [XY, XY, XY], more: Partial<Shape> = {}): Shape => {
  const [a, b, e] = names;
  return { kind: "shape", points: names.map((name, i) => named(name, c[i]!)), sides: ([[a, b], [b, e], [a, e]] as [string, string][]).map((between) => ({ between, name: seg(...between) })), fill: [[...names]], ...more };
};

geometrie.add("fig-toucher-angle", ["angles", "vocabulaire"], { "5e": 1 }, (d) => {
  const big = d.pick([90, 105, 110, 120, 130]), other = d.int(4, 9) * 5, last = 180 - big - other, want = big === 90 ? "droit" : "obtus";
  if (last < 15 || last > 60) return null;
  const order = d.mix([big, other, last]), names = d.pick(NAMES), c = corners(d, order[0]!, order[1]!), [a, b, e] = names, k = order.indexOf(big);
  return {
    ...on(triangle(names, c, { angles: [{ at: [b, a, e], name: "1" }, { at: [a, b, e], name: "2" }, { at: [a, e, b], name: "3" }], ask: "pick", among: "angles" }), String(k + 1)), prompt: `Touche l'angle ${want} de ce triangle.`,
    hint: want === "droit" ? "C'est l'angle formé par deux côtés perpendiculaires, comme le coin d'une feuille." : "Compare chaque angle au coin d'une feuille : lequel est plus ouvert ?",
    solution_steps: [want === "droit" ? "Un angle droit mesure 90°, comme le coin d'une feuille." : "Un angle obtus est plus ouvert qu'un angle droit : il mesure entre 90° et 180°.", `Ici, c'est l'angle ${k + 1}, de sommet ${names[k]}.`],
  };
});

geometrie.add("fig-cote-oppose", ["vocabulaire", "triangle"], { "5e": 2 }, (d) => {
  const names = d.pick(NAMES), a = d.int(8, 18) * 5, b = d.int(6, 14) * 5;
  if (180 - a - b < 30) return null;
  const k = d.int(0, 2), rest = names.filter((_, i) => i !== k) as [string, string];
  return {
    ...on(triangle(names, corners(d, a, b), { ask: "pick", among: "sides" }), seg(...rest)), prompt: `Touche le côté opposé au sommet ${names[k]}.`,
    hint: "« Opposé » veut dire « en face ». Quel côté ne touche pas ce sommet ?",
    solution_steps: [`Le côté opposé à ${names[k]} est celui qui ne passe pas par ${names[k]}.`, `C'est ${seg(...rest)}.`],
  };
});

geometrie.add("fig-hypotenuse", ["pythagore", "vocabulaire"], { "4e": 1, "3e": 1 }, (d) => {
  const names = d.pick(NAMES), a = d.int(5, 13) * 5, order = d.mix([90, a, 90 - a]), k = order.indexOf(90), rest = names.filter((_, i) => i !== k) as [string, string];
  return {
    ...on(triangle(names, corners(d, order[0]!, order[1]!), { angles: [{ at: [rest[0], names[k]!, rest[1]], square: true }], ask: "pick", among: "sides" }), seg(...rest)), prompt: `Touche l'hypoténuse du triangle ${names.join("")}.`,
    hint: "Repère d'abord l'angle droit. L'hypoténuse est le côté qui ne le touche pas.",
    solution_steps: [`Le petit carré montre l'angle droit : il est en ${names[k]}.`, `L'hypoténuse est le côté en face : ${seg(...rest)}. C'est aussi le plus long.`],
  };
});

geometrie.add("fig-hauteur", ["hauteur", "triangle", "vocabulaire"], { "5e": 3, "4e": 2 }, (d) => {
  const names = d.pick(NAMES), [a, b, c] = names, w = 8, x = d.pick([1.6, 2, 5.8, 6.2, 6.4]), h = d.pick([4, 4.5, 5]), free = ["H", "I", "J", "K", "L", "D"].filter((l) => !names.includes(l as never)), [P, Q, R] = d.some(free, 3) as [string, string, string];
  const foot = r(x), mid = w / 2, other = r(x < 4 ? 6 : 2.1), what = d.chance(0.5) ? "hauteur" : "médiane", ends = d.mix([[P, foot], [Q, mid], [R, other]] as [string, number][]);
  const right = ends.find(([, v]) => v === (what === "hauteur" ? foot : mid))![0];
  return {
    ...on({
      kind: "shape", points: [named(a, [0, 0]), named(b, [w, 0]), named(c, [x, h]), ...ends.map(([name, v]) => ({ ...named(name, [v, 0]), below: true }))],
      sides: [{ between: [a, b] }, { between: [b, c] }, { between: [a, c] }, ...ends.map(([name], i) => ({ between: [c, name] as [string, string], name: seg(c, name), color: (["red", "teal", "violet"] as const)[i]! }))],
      ask: "pick", among: "sides",
    } as Shape, seg(c, right)), prompt: `Touche la ${what} issue de ${c} dans le triangle ${names.join("")}.`,
    hint: what === "hauteur" ? "Une hauteur part d'un sommet et arrive perpendiculairement sur le côté opposé." : "Une médiane part d'un sommet et coupe le côté opposé en deux longueurs égales.",
    solution_steps: [what === "hauteur" ? `La hauteur issue de ${c} est perpendiculaire à ${seg(a, b)}.` : `La médiane issue de ${c} passe par le milieu de ${seg(a, b)}.`, `C'est ${seg(c, right)}.`],
  };
});

geometrie.add("fig-angle-manquant", ["angles-triangle", "angles"], { "5e": 2, "4e": 1 }, (d) => {
  const a = d.int(25, 100), b = d.int(25, 100), c = 180 - a - b, names = d.pick(NAMES), [A, B, C] = names;
  if (c < 25) return null;
  return {
    type: "numeric", figure: triangle(names, corners(d, a, b), { angles: [{ at: [B, A, C], text: `${a}°` }, { at: [A, B, C], text: `${b}°` }, { at: [A, C, B], text: "?", color: "red" }] }), prompt: "Combien mesure l'angle marqué d'un « ? » ?", answer: c, unit: "°",
    hint: "Que vaut la somme des trois angles d'un triangle ? Enlève ceux que tu connais.",
    solution_steps: ["La somme des angles d'un triangle est 180°.", `$180 - ${a} - ${b} = ${c}$ : l'angle mesure ${c}°.`],
  };
});

geometrie.add("fig-angle-isocele", ["angles-triangle", "angles"], { "5e": 4, "4e": 3, "3e": 2 }, (d) => {
  const base = d.int(26, 74), top = 180 - 2 * base, fromTop = d.chance(0.5), names = d.pick(NAMES), [A, B, C] = names;
  return {
    type: "numeric", figure: triangle(names, corners(d, base, base), { angles: [{ at: [B, A, C], text: fromTop ? "?" : `${base}°`, color: fromTop ? "red" : "teal" }, { at: [A, C, B], text: fromTop ? `${top}°` : "?", color: fromTop ? "teal" : "red" }] }),
    prompt: `Le triangle ${names.join("")} est isocèle en ${C}. Combien mesure l'angle marqué d'un « ? » ?`, answer: fromTop ? base : top, unit: "°",
    hint: "Un triangle isocèle a deux angles égaux. Où sont-ils placés par rapport au sommet principal ?",
    solution_steps: fromTop ? [`Les angles de sommets ${A} et ${B} sont égaux. À eux deux : $180 - ${top} = ${180 - top}$°.`, `$${180 - top} : 2 = ${base}$ : chacun mesure ${base}°.`] : [`Les angles de sommets ${A} et ${B} sont égaux : ${base}° chacun.`, `$180 - 2 * ${base} = ${top}$ : l'angle de sommet ${C} mesure ${top}°.`],
  };
});

geometrie.add("fig-pythagore", ["pythagore"], { "4e": 3, "3e": 2 }, (d) => {
  const [a, b, c] = d.pick(TRIPLES), names = d.pick(NAMES), [A, B, C] = names, hyp = d.chance(0.55), w = d.pick([0, 0, 90, 180, 14, -20]);
  const pts: [XY, XY, XY] = [turned([0, 0], w), turned([b, 0], w), turned([0, a], w)], base = triangle(names, pts, { angles: [{ at: [B, A, C], square: true }] });
  const text = [`${b} cm`, hyp ? "?" : `${c} cm`, hyp ? `${a} cm` : "?"];
  base.sides = base.sides.map((x, i) => ({ ...x, text: text[i]!, ...(text[i] === "?" ? { color: "red" as const } : {}) }));
  return {
    type: "numeric", figure: base, prompt: `Combien mesure le côté rouge ?`, answer: hyp ? c : a, unit: "cm",
    hint: hyp ? "Le côté cherché est-il l'hypoténuse ? Pense aux carrés des trois longueurs." : "Tu connais déjà l'hypoténuse. Faut-il ajouter ou soustraire les carrés ?",
    solution_steps: hyp ? [`Le côté rouge est l'hypoténuse : ${B}${C}² = $${b}^2 + ${a}^2 = ${b * b} + ${a * a} = ${c * c}$.`, `$sqrt(${c * c}) = ${c}$ : il mesure ${c} cm.`] : [`L'hypoténuse est ${seg(B, C)} : ${A}${C}² = $${c}^2 - ${b}^2 = ${c * c} - ${b * b} = ${a * a}$.`, `$sqrt(${a * a}) = ${a}$ : il mesure ${a} cm.`],
  };
});

geometrie.add("fig-thales", ["thales"], { "4e": 4, "3e": 3 }, (d) => {
  const k = d.int(2, 4), am = d.int(2, 6), an = d.int(2, 6), mn = d.int(2, 6);
  if (am === an || am + an <= mn || Math.abs(am - an) >= mn) return null;
  // triangle AMN à la vraie forme, agrandi k fois
  const ang = (Math.acos((am * am + an * an - mn * mn) / (2 * am * an)) * 180) / Math.PI;
  if (ang < 25 || ang > 110) return null;
  const at = (l: number, a: number): XY => turned([l, 0], a), pts = [named("A", [0, 0]), named("M", at(am, -90 - ang / 2)), named("N", at(an, -90 + ang / 2)), named("B", at(am * k, -90 - ang / 2)), named("C", at(an * k, -90 + ang / 2))];
  const askBC = d.chance(0.6);
  return {
    type: "numeric", figure: { kind: "shape", points: pts, sides: [{ between: ["A", "B"] }, { between: ["A", "C"] }, { between: ["M", "N"], color: "teal" }, { between: ["B", "C"], color: "teal" }], fill: [["A", "M", "N"]] },
    prompt: askBC ? `(MN) et (BC) sont parallèles. AM = ${am} cm, AB = ${am * k} cm et MN = ${mn} cm. Combien mesure [BC] ?` : `(MN) et (BC) sont parallèles. AN = ${an} cm, MN = ${mn} cm et BC = ${mn * k} cm. Combien mesure [AC] ?`, answer: askBC ? mn * k : an * k, unit: "cm",
    hint: "Le grand triangle est un agrandissement du petit. Par combien ses longueurs sont-elles multipliées ?",
    solution_steps: [`D'après le théorème de Thalès, les longueurs des triangles AMN et ABC sont proportionnelles.`, askBC ? `De AM à AB, on multiplie par $${am * k} : ${am} = ${k}$.` : `De MN à BC, on multiplie par $${mn * k} : ${mn} = ${k}$.`, askBC ? `BC = $${mn} * ${k} = ${mn * k}$ cm.` : `AC = $${an} * ${k} = ${an * k}$ cm.`],
  };
});

// ───────────── Proportionnalité et fonctions ─────────────

/** titres des axes, objet, phrase, question, unité, puis des [coefficient, pas vertical, hauteur, largeur] où l'on tombe juste sur les graduations */
const GOODS = [
  ["Masse (kg)", "Prix (€)", "kg de pommes", "coûtent", "Combien coûtent", "€", [[2, 2, 16, 8], [4, 2, 24, 6], [3, 1, 12, 4]]],
  ["Longueur (m)", "Prix (€)", "m de tissu", "coûtent", "Combien coûtent", "€", [[5, 5, 40, 8], [10, 10, 80, 8], [15, 5, 60, 4]]],
  ["Durée (h)", "Prix (€)", "heures de location", "coûtent", "Combien coûtent", "€", [[10, 10, 80, 8], [20, 10, 120, 6], [15, 5, 60, 4]]],
  ["Durée (h)", "Distance (km)", "heures de vélo", "font parcourir", "Quelle distance font parcourir", "km", [[15, 5, 60, 4], [20, 10, 120, 6], [10, 10, 80, 8]]],
  ["Durée (h)", "Distance (km)", "heures de marche", "font parcourir", "Quelle distance font parcourir", "km", [[4, 2, 24, 6], [5, 5, 40, 8]]],
] as const;

proportionnalite.add("fig-graphique-lire", ["graphique", "quatrieme-proportionnelle"], { "5e": 2, "4e": 1 }, (d) => {
  const [xl, yl, what, , ask, unit, rates] = d.pick(GOODS), [k, ystep, top, wide] = d.pick(rates as readonly (readonly [number, number, number, number])[]), x = d.int(2, wide - 1);
  return {
    type: "numeric", figure: plane([0, wide], [0, top], { ystep, xlabel: xl, ylabel: yl, curve: { through: [[0, 0], [top / k, top]] } }), prompt: `Lis sur le graphique : ${ask[0]!.toLowerCase()}${ask.slice(1)} ${x} ${what} ?`, answer: k * x, unit,
    hint: "Pars du nombre sur l'axe horizontal, monte jusqu'à la droite, puis va lire sur l'axe vertical.",
    solution_steps: [`On part de ${x} sur l'axe horizontal et on monte jusqu'à la droite.`, `En face, sur l'axe vertical, on lit ${k * x} ${unit}.`],
  };
});

proportionnalite.add("fig-graphique-placer", ["graphique", "quatrieme-proportionnelle", "tableau"], { "5e": 4, "4e": 3 }, (d) => {
  const [xl, yl, what, verb, , unit, rates] = d.pick(GOODS), [k, ystep, top, wide] = d.pick(rates as readonly (readonly [number, number, number, number])[]), a = d.int(1, wide), x = d.int(1, wide), max = Math.min(wide, top / k);
  if (a === x || x > max || a > max || a === 1) return null;
  const y = k * x;
  return {
    ...on(plane([0, wide], [0, top], { ystep, xlabel: xl, ylabel: yl, points: [named("A", [a, k * a])], ask: "point" }), pt([x, y])), prompt: `${a} ${what} ${verb} ${k * a} ${unit} : c'est le point A. La situation est proportionnelle. Place le point qui correspond à ${x} ${x === 1 ? what.replace("heures", "heure") : what}.`,
    solution_table: [[xl, n(a), n(x)], [yl, n(k * a), n(y)]],
    hint: "Fais un petit tableau de proportionnalité avec les deux nombres du point A.",
    solution_steps: [`On passe par 1 : $${k * a} : ${a} = ${k}$.`, `Pour ${x} : $${k} * ${x} = ${y}$. Le point a pour coordonnées ${xy([x, y])}.`],
  };
});

proportionnalite.add("fig-trajet", ["graphique", "vitesse"], { "4e": 2, "3e": 1, "5e": 3 }, (d) => {
  const v = d.pick([20, 40, 60]), t1 = d.int(2, 3), stop = d.int(1, 2), w = d.pick([20, 40, 60]), t2 = d.int(2, 3), h = v * t1, top = h + w * t2, end = t1 + stop + t2;
  const after = d.chance(0.5), x = after ? t1 + stop + d.int(1, t2) : d.int(1, t1 - 1), y = after ? h + w * (x - t1 - stop) : v * x;
  if (top > 240) return null;
  return {
    ...on(plane([0, 8], [0, 240], { ystep: 20, xlabel: "Durée (h)", ylabel: "Distance (km)", curve: { through: [[0, 0], [t1, h], [t1 + stop, h], [end, top]] }, ask: "glide" }), x), prompt: `Voici le trajet d'un camion. Fais glisser le point jusqu'au moment où il a parcouru ${y} km.`,
    hint: "La distance se lit sur l'axe vertical. Pars de là, avance jusqu'à la ligne du trajet, puis descends.",
    solution_steps: [`On cherche ${y} km sur l'axe vertical, puis on rejoint la ligne du trajet.`, `En dessous, sur l'axe horizontal, on lit ${x} h.`],
  };
});

proportionnalite.add("fig-pourcentage", ["pourcentages", "pourcentage"], { "5e": 1, "4e": 1 }, (d) => {
  const N = d.pick([10, 20, 20]), k = d.int(1, N - 1), pct = (100 * k) / N;
  if (pct === 50 && d.chance(0.7)) return null;
  return {
    ...on({ kind: "parts", shape: "strip", count: N, ...(N > 10 ? { rows: 2 } : {}), colored: 0, ask: "color" }, k), prompt: `Colorie ${pct} % de la bande.`,
    hint: "Toute la bande, c'est 100 %. Quel pourcentage représente alors une seule case ?",
    solution_steps: [`Il y a ${N} cases : une case représente $100 : ${N} = ${100 / N}$ %.`, `$${pct} : ${100 / N} = ${k}$ : il faut ${k} case${s(k)}.`],
  };
});

proportionnalite.add("fig-ratio", ["ratio", "partage"], { "5e": 3, "4e": 2, "3e": 1 }, (d) => {
  const a = d.int(1, 5), b = d.int(1, 5), k = d.int(2, 4), N = (a + b) * k;
  if (a === b || gcd(a, b) !== 1 || N > 20 || (N > 10 && N % 2)) return null;
  return {
    ...on({ kind: "parts", shape: "strip", count: N, ...(N > 10 ? { rows: 2 } : {}), colored: 0, ask: "color" }, a * k), prompt: `Colorie des cases pour que les cases coloriées et les cases blanches soient dans le ratio ${a}:${b}.`,
    hint: `Fais des paquets : dans chacun, ${a} case${s(a)} coloriée${s(a)} pour ${b} blanche${s(b)}. Combien de paquets dans la bande ?`,
    solution_steps: [`Un paquet contient $${a} + ${b} = ${a + b}$ cases, et il y a $${N} : ${a + b} = ${k}$ paquets.`, `Cases coloriées : $${k} * ${a} = ${a * k}$.`],
  };
});

/** Courbe qui ne fait que monter (ou descendre), passant par des points à coordonnées entières */
function slope(d: Dice): { through: [number, number][]; x0: number } {
  const up = d.chance(0.5) ? 1 : -1, xs = [-4, -2, 0, 2, 4, 6];
  let y = up > 0 ? -4 : 5;
  const through = xs.map((x, i): [number, number] => { if (i) y += up * d.int(1, 2); return [x, y]; });
  return { through, x0: -4 };
}

proportionnalite.add("fig-image", ["fonction", "image", "graphique"], { "3e": 1 }, (d) => {
  const { through } = slope(d), [x, y] = d.pick(through);
  if (Math.abs(y) > 5 || x === y || x === 0) return null;
  return {
    type: "numeric", figure: plane([-4, 6], [-5, 6], { curve: { through, smooth: true, name: "f" } }), prompt: `La courbe représente une fonction $f$. Quelle est l'image de ${m(x)} par $f$ ?`, answer: y,
    hint: "On part toujours de l'axe horizontal pour une image. Rejoins la courbe, puis lis sur l'axe vertical.",
    solution_steps: [`On part de ${m(x)} sur l'axe des abscisses et on rejoint la courbe.`, `Sur l'axe des ordonnées, on lit ${m(y)} : l'image de ${m(x)} est ${m(y)}.`],
  };
});

proportionnalite.add("fig-antecedent", ["fonction", "antecedent", "graphique"], { "3e": 2 }, (d) => {
  const { through } = slope(d), [x, y] = d.pick(through);
  if (Math.abs(y) > 5 || x === y) return null;
  return {
    ...on(plane([-4, 6], [-5, 6], { curve: { through, smooth: true, name: "f" }, ask: "glide" }), x), prompt: `La courbe représente une fonction $f$. Fais glisser le point sur la courbe jusqu'à l'antécédent de ${m(y)}.`,
    hint: "Pour un antécédent, on fait le chemin à l'envers : on part de l'axe vertical.",
    solution_steps: [`On part de ${m(y)} sur l'axe des ordonnées et on rejoint la courbe.`, `Sur l'axe des abscisses, on lit ${m(x)} : l'antécédent de ${m(y)} est ${m(x)}.`],
  };
});

proportionnalite.add("fig-extremum", ["fonction", "graphique", "maximum"], { "3e": 2 }, (d) => {
  const top = d.chance(0.5) ? 1 : -1, x = d.int(-1, 3), h = d.int(3, 5), a = d.int(1, 3), b = d.int(1, 3), y = (v: number) => top * v;
  const through: [number, number][] = [[x - 4, y(h - a - b)], [x - 2, y(h - a)], [x, y(h)], [x + 2, y(h - a)], [x + 4, y(h - a - b)]], want = top > 0 ? "maximum" : "minimum";
  if (a > b + 1) return null;
  return {
    ...on(plane([-5, 7], [-5, 6], { curve: { through, smooth: true, name: "f" }, ask: "glide" }), x), prompt: `La courbe représente une fonction $f$. Fais glisser le point jusqu'à l'endroit où $f$ atteint son ${want}.`,
    hint: want === "maximum" ? "Le maximum est la plus grande valeur atteinte. Où la courbe est-elle la plus haute ?" : "Le minimum est la plus petite valeur atteinte. Où la courbe est-elle la plus basse ?",
    solution_steps: [`Le point le plus ${top > 0 ? "haut" : "bas"} de la courbe a pour coordonnées ${xy([x, y(h)])}.`, `Le ${want} est ${m(y(h))}, atteint pour $x = ${n(x)}$.`],
  };
});

proportionnalite.add("fig-point-affine", ["fonction-affine", "image", "graphique"], { "3e": 3 }, (d) => {
  const a = d.pick([-3, -2, -1, 1, 2, 3]), b = d.int(-3, 3), x = d.signed(1, 4), y = a * x + b;
  if (Math.abs(y) > 5) return null;
  return {
    ...on(plane([-5, 5], [-5, 5], { ask: "point" }), pt([x, y])), prompt: `Place le point de la courbe de $f(x) = ${lin(a, b)}$ qui a pour abscisse ${m(x)}.`,
    hint: "L'abscisse est donnée. Pour trouver l'ordonnée, calcule l'image de ce nombre.",
    solution_steps: [`$f(${n(x)}) = ${n(a)} * ${p(x)}${b ? ` ${plus(b)}` : ""} = ${n(y)}$.`, `Le point a pour coordonnées ${xy([x, y])}.`],
  };
});

proportionnalite.add("fig-coefficient", ["fonction-affine", "coefficient-directeur", "graphique"], { "3e": 4 }, (d) => {
  const a = d.pick([-3, -2, -1, 1, 2, 3, 0.5, -0.5]), b = d.int(-3, 3), ends = [-5, 5].map((x) => a * x + b), clip = (y: number): [number, number] => { const v = Math.max(-5, Math.min(5, y)); return [r((v - b) / a), v]; }, [l, h] = ends.map(clip).sort((u, v) => u[0] - v[0]) as [[number, number], [number, number]];
  if (![l, h].every((q) => q.every((v) => Number.isFinite(v)))) return null;
  return {
    type: "numeric", figure: plane([-5, 5], [-5, 5], { curve: { through: [l, h], name: "d" } }), prompt: "La droite (d) représente une fonction affine. Quel est son coefficient directeur ?", answer: a,
    hint: "Pars d'un point de la droite où elle passe sur un nœud du quadrillage. Avance d'un carreau : de combien montes-tu ou descends-tu ?",
    solution_steps: [`La droite passe par ${xy([0, b])}${Number.isInteger(a) ? "" : ` et par ${xy([2, 2 * a + b])}`}.`, `Quand on avance de 1, on ${a > 0 ? "monte" : "descend"} de ${m(Math.abs(a))} : le coefficient directeur est ${m(a)}.`],
  };
});

// ───────────── Données ─────────────

const POLLS = [
  [["Foot", "Judo", "Danse", "Tennis", "Natation"], "Élèves", "sport", "élèves"], [["Chat", "Chien", "Lapin", "Poisson", "Tortue"], "Élèves", "animal", "élèves"],
  [["Lundi", "Mardi", "Jeudi", "Vendredi", "Samedi"], "Livres prêtés", "jour", "livres"], [["Rouge", "Bleu", "Vert", "Jaune", "Violet"], "Votes", "couleur", "votes"],
] as const;
/** Un diagramme en barres dont toutes les hauteurs sont différentes */
function poll(d: Dice, k: number, max = 20): { labels: string[]; values: number[]; ylabel: string; what: string; unit: string; step: number; top: number } {
  const [names, ylabel, what, unit] = d.pick(POLLS), step = max > 20 ? 5 : 1;
  const values = d.some(Array.from({ length: max / step - 1 }, (_, i) => (i + 2) * step), k);
  return { labels: names.slice(0, k), values: [...values], ylabel, what, unit, step, top: max };
}

donnees.add("fig-barre-lire", ["diagramme", "effectif"], { "5e": 1, "4e": 1 }, (d) => {
  const q = poll(d, 5, d.pick([20, 50])), k = d.int(0, 4);
  return {
    type: "numeric", figure: { kind: "bars", labels: q.labels, values: q.values, max: q.top, step: q.step, ylabel: q.ylabel }, prompt: `Combien de ${q.unit} pour « ${q.labels[k]} » ?`, answer: q.values[k]!,
    hint: "Repère la bonne barre, puis suis son sommet jusqu'à l'axe vertical.",
    solution_steps: [`On regarde le sommet de la barre « ${q.labels[k]} ».`, `En face, sur l'axe, on lit ${q.values[k]}.`],
  };
});

donnees.add("fig-barre-toucher", ["diagramme", "effectif"], { "5e": 1 }, (d) => {
  const q = poll(d, 5, d.pick([20, 50])), k = d.int(0, 4), v = q.values[k]!;
  return {
    ...on({ kind: "bars", labels: q.labels, values: q.values, max: q.top, step: q.step, ylabel: q.ylabel, ask: "pick" }, q.labels[k]!), prompt: `Touche la barre qui correspond à ${v} ${q.unit}.`,
    hint: "Pars de ce nombre sur l'axe vertical et avance bien à l'horizontale. Quelle barre s'arrête là ?",
    solution_steps: [`On part de ${v} sur l'axe vertical.`, `La barre qui s'arrête à cette hauteur est « ${q.labels[k]} ».`],
  };
});

donnees.add("fig-barre-manquante", ["diagramme", "effectif", "effectif-total"], { "5e": 2, "4e": 2 }, (d) => {
  const q = poll(d, 4), k = d.int(0, 3), total = sum(q.values), v = q.values[k]!, rest = q.values.filter((_, i) => i !== k);
  return {
    ...on({ kind: "bars", labels: q.labels, values: q.values.map((x, i) => (i === k ? 0 : x)), max: q.top, step: 1, ylabel: q.ylabel, ask: "raise", bar: k }, v), prompt: `En tout, il y a ${total} ${q.unit}. Règle la hauteur de la barre « ${q.labels[k]} ».`,
    hint: "Lis les barres déjà tracées et ajoute-les. Combien manque-t-il pour arriver au total ?",
    solution_steps: [`Les autres barres : $${rest.join(" + ")} = ${sum(rest)}$.`, `$${total} - ${sum(rest)} = ${v}$.`],
  };
});

donnees.add("fig-barre-moyenne", ["diagramme", "moyenne"], { "5e": 5, "4e": 4, "3e": 3 }, (d) => {
  const q = poll(d, 4), k = d.int(0, 3), total = sum(q.values), avg = total / 4, v = q.values[k]!, rest = q.values.filter((_, i) => i !== k);
  if (!Number.isInteger(avg) || v === avg) return null;
  return {
    ...on({ kind: "bars", labels: q.labels, values: q.values.map((x, i) => (i === k ? 0 : x)), max: q.top, step: 1, ylabel: q.ylabel, ask: "raise", bar: k }, v), prompt: `La moyenne des quatre barres doit être ${avg}. Règle la barre « ${q.labels[k]} ».`,
    hint: "Si la moyenne de quatre nombres est connue, tu peux retrouver leur total. Que manque-t-il alors ?",
    solution_steps: [`Le total doit être $4 * ${avg} = ${total}$.`, `Les autres barres : $${rest.join(" + ")} = ${sum(rest)}$.`, `$${total} - ${sum(rest)} = ${v}$.`],
  };
});

donnees.add("fig-mediane", ["diagramme", "mediane"], { "4e": 3, "3e": 2 }, (d) => {
  const q = poll(d, 5), l = [...q.values].sort((a, b) => a - b), med = l[2]!, k = q.values.indexOf(med);
  if (k === 2 && d.chance(0.7)) return null;
  return {
    ...on({ kind: "bars", labels: q.labels, values: q.values, max: q.top, step: 1, ylabel: q.ylabel, ask: "pick" }, q.labels[k]!), prompt: "Touche la barre dont la hauteur est la médiane de ces cinq valeurs.",
    hint: "La médiane partage la série en deux moitiés. Range d'abord les barres de la plus petite à la plus grande.",
    solution_steps: [`Dans l'ordre : ${list(l)}.`, `La valeur du milieu est ${med} : deux valeurs avant, deux après. C'est la barre « ${q.labels[k]} ».`],
  };
});

donnees.add("fig-etendue", ["diagramme", "etendue"], { "4e": 2, "3e": 1 }, (d) => {
  const q = poll(d, 5), hi = Math.max(...q.values), lo = Math.min(...q.values);
  if (q.values.includes(hi - lo)) return null;
  return {
    type: "numeric", figure: { kind: "bars", labels: q.labels, values: q.values, max: q.top, step: 1, ylabel: q.ylabel }, prompt: "Quelle est l'étendue de ces cinq valeurs ?", answer: hi - lo,
    hint: "L'étendue mesure l'écart entre deux barres bien précises. Lesquelles ?",
    solution_steps: [`La plus grande valeur est ${hi}, la plus petite est ${lo}.`, `$${hi} - ${lo} = ${hi - lo}$.`],
  };
});

donnees.add("fig-roue", ["probabilites", "probabilite"], { "5e": 3, "4e": 2, "3e": 1 }, (d) => {
  const N = d.pick([4, 5, 6, 8, 10, 12]), k = d.int(1, N - 1), f = frac(k, N);
  return {
    ...on({ kind: "parts", shape: "disk", count: N, colored: 0, ask: "color" }, k), prompt: `On fait tourner cette roue. Colorie des secteurs pour que la probabilité de tomber sur une part coloriée soit $${f}$.`,
    hint: "Compte tous les secteurs. Écris ensuite la probabilité avec ce nombre au dénominateur.",
    solution_steps: [`La roue a ${N} secteurs identiques : ce sont les ${N} issues.`, f === rawFrac(k, N) ? `$${k}/${N}$ : ${k} issue${s(k)} sur ${N}.` : `$${f} = ${k}/${N}$ : il faut colorier ${k} secteurs.`],
  };
});

donnees.add("fig-roue-contraire", ["probabilites", "probabilite", "evenement-contraire"], { "4e": 4, "3e": 3 }, (d) => {
  const N = d.pick([5, 8, 10]), k = d.int(1, N - 1), prob = r(1 - k / N);
  return {
    ...on({ kind: "parts", shape: "disk", count: N, colored: 0, ask: "color" }, k), prompt: `Une part coloriée fait gagner. Colorie la roue pour que la probabilité de perdre soit ${m(prob)}.`,
    hint: "Gagner et perdre sont deux évènements contraires. Combien font leurs probabilités réunies ?",
    solution_steps: [`Probabilité de gagner : $1 - ${n(prob)} = ${n(r(1 - prob))}$.`, `$${n(r(1 - prob))} * ${N} = ${k}$ : il faut colorier ${k} secteur${s(k)} sur ${N}.`],
  };
});

export const figures = [calcul, fractions, litteral, geometrie, proportionnalite, donnees].flatMap((x) => x.models);
