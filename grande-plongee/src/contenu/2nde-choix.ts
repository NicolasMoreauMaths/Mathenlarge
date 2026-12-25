// Façon de répondre aux questions de 2nde. La page propose beaucoup de QCM : ici, un exposant, un vecteur, une écriture scientifique,
// des solutions ou des quartiles se remplissent case par case. Restent en QCM les intervalles, les ensembles et les phrases.
// Clé : numéro du Starter puis de la question (« 2de-01-q6 » s'écrit "1.6").
import type { Adaptation, Choix } from "../moteur/questions.ts";
import { associer, boite, boiteAlire, carres, cases, cocher, colonne, deux, dessinIntervalle, division, effectifs, extremum, images, lisse, lues, pente, puissance, python, quartiles, racine, ranger, reference, repere, scientifique, variations, vecteur } from "./2nde-outils.ts";
import starters from "./2nde.json" with { type: "json" };
import { fr, identifiants } from "./variantes-outils.ts";

const PAGE = Object.fromEntries((starters as { n: number; questions: { id: string; e: string; a: string; rep?: string[] }[] }[]).flatMap((s) => s.questions.map((q) => [`${s.n}.${q.id.split("-q")[1]}`, q])));
export const CHOIX: Record<string, Choix> = {};
const L: Record<string, Adaptation> = {};
const change = (cle: string, a: Adaptation) => { L[cle] = { ...L[cle], ...a }; };
const F = (t: string) => { const [a, b] = t.split("/").map(Number) as [number, number?]; return b ? fr(a, b) : String(a); }, R = (t: string) => `\\sqrt{${t}}`;
/** La bonne proposition d'abord, puis les autres. */
const qcm = (bon: string, ...autres: string[]): Adaptation => ({ qcm: [{ text: bon, correct: true }, ...autres.map((text) => ({ text }))] });

// ─── Ce que l'on remplit à la place du QCM de la page ───
for (const [c, a] of Object.entries<Adaptation>({
  "2.1": puissance(3, 3), "2.2": puissance(5, 6), "12.9": puissance(2, 6), "15.9": puissance(2, 2), "19.9": puissance(3, 6), "24.9": puissance(4, 0), "30.10": puissance(7, 3),
  "2.4": scientifique(3.7, -3), "2.5": scientifique(5.43, 4), "7.9": scientifique(7.2, -4), "15.10": scientifique(6.2, -3), "20.10": scientifique(3.85, 5),
  "2.7": racine(5, 2), "4.7": racine(5, 3), "5.8": racine(4, 3), "7.8": racine(6, 2), "16.9": racine(3, 2), "24.10": racine(3, 5), "30.1": racine(4, 2),
  "2.9": { rep: ["2x2x3x5"] }, "4.10": { rep: ["2x2x3x7"] },
  "7.3": deux(2, -5), "13.7": deux(3, -4), "15.7": deux(-3, 4), "19.7": deux(-6, 4), "13.6": deux(1, -3, "et"),
  "8.3": carres(7), "12.4": carres(5), "21.8": carres(6), "22.3": carres(4), "25.4": carres(2), "30.7": carres(3), "32.7": carres(5),
  "9.3": { rep: ["(5;2)"] }, "9.4": { rep: ["(1;4)"] }, "28.9": { rep: ["(4;2)"] }, "18.5": { rep: ["(7;2)"] }, "20.3": { rep: ["(2;5)"] },
  "15.1": colonne("\\overrightarrow{AB}", 4, -6), "15.2": colonne("\\overrightarrow{CD}", 4, 5), "15.3": colonne("\\overrightarrow{u} + \\overrightarrow{v}", 2, 7), "15.4": colonne("3\\overrightarrow{u}", -6, 12), "17.4": colonne("\\overrightarrow{AB}", -7, 4), "25.7": colonne("\\overrightarrow{AB}", 5, -4), "30.5": colonne("\\overrightarrow{AB}", 4, 2),
  "16.1": vecteur("AD", "ABCD"), "16.2": vecteur("MN", "AMN"), "18.4": vecteur("BC", "ABC"),
  "17.3": pente(7, -3), "18.2": pente(2, -1), "20.1": pente(-1, 3), "22.6": pente(-2, 5),
  "12.1": images(3, 5, -2, 0), "19.5": images(0, 5, 3, -1), "23.2": cases('<span class="bloc">$f(2) =$ {0}</span> <span class="bloc">$f(-1) =$ {1}</span> <span class="bloc">$f\\!\\left(\\frac{1}{2}\\right) =$ {2}</span>', ["1/2", "-1", "2"], { tuiles: ["-1", "2", "1/2", "-2"], dessin: { "1/2": fr(1, 2), "-1": "-1", "2": "2", "-2": "-2" } }),
  "22.2": ranger(["(-1)²", "3²", "(-5)²"], ["(-5)²", "3²", "(-1)²"], (x) => x.replace("²", "^2")), "23.3": ranger(["1/10", "1/5", "1/2"], ["1/2", "1/5", "1/10"], F), "25.5": ranger(["1/7", "1/3", "1/1"], ["1/3", "1/7", "1/1"], F), "29.8": ranger(["1/9", "1/4", "1/2"], ["1/4", "1/2", "1/9"], F), "31.7": ranger(["1/5", "1/3", "1/2"], ["1/3", "1/5", "1/2"], F), "24.2": ranger(["2", "5", "8"], ["5", "2", "8"], R),
  "22.5": extremum("maximum", 5, 1), "23.4": extremum("minimum", -2, 3), "26.2": quartiles(7, 15), "32.8": quartiles(5, 14), "26.3": boiteAlire([5, 10, 15, 22, 30]), "29.2": division(17, 5), "24.3": associer(["carre", "racine", "inverse"]),
  "27.1": cocher([0, 1, 2, 3, 4, 5, 6, 7], [1, 2, 3, 4, 5, 6], "toutes les issues possibles", 4), "27.2": cocher([1, 2, 3, 4, 5, 6], [2, 4, 6], "toutes les issues qui conviennent"),
  "11.2": lues(-2, 5, [1, 3], "tous les antécédents"), "11.3": lues(-2, 5, [0, 4], "toutes les solutions"),
  // Les identités remarquables : quelques QCM au début, puis on écrit la réponse.
  "8.7": { rep: ["(x-3)^2", "(x-3)(x-3)"] }, "13.8": { rep: ["(x-6)^2", "(x-6)(x-6)"] }, "18.7": { rep: ["(x+1)^2", "(x+1)(x+1)"] }, "21.9": { rep: ["(x+3)^2", "(x+3)(x+3)"] }, "26.8": { rep: ["(x+2)^2", "(x+2)(x+2)"] }, "32.2": { rep: ["(3x-4)^2", "(3x-4)(3x-4)"] },
  "10.8": { rep: ["x^2+6x+9"] }, "12.7": { rep: ["x^2-12x+36"] }, "16.8": { rep: ["4x^2+12x+9"] }, "20.8": { rep: ["9x^2-6x+1"] }, "27.10": { rep: ["4x^2-20x+25"] },
})) change(c, a);

// ─── Ce qui est déjà écrit devant le champ ───
for (const c of "18.3 19.1 19.2 20.2 21.4 24.6 26.4 26.5 27.7 29.9 30.6 32.6".split(" ")) change(c, { avant: "$y =$", rep: PAGE[c]!.rep!.filter((x) => !x.includes("=")) });
change("18.1", { avant: "$f(x) =$", rep: ["3x+4"] }); change("26.6", { avant: "$f(x) =$", rep: ["3x-2"] });
// « x = » donnerait la réponse : tout l'intérêt est de voir que l'équation commence par x.
change("19.3", qcm("$x = 5$", "$y = 5$", "$y = 5x$", "$x = 0$"));

// ─── Les énoncés que l'on précise ───
const dit = (cle: string, avant: string, apres: string): void => { const e = L[cle]?.e ?? PAGE[cle]!.e; if (!e.includes(avant)) throw new Error(`${cle} : « ${avant} » introuvable`); change(cle, { e: e.replace(avant, apres) }); };
for (const c of "14.2 14.3 14.4 15.5 16.5 17.6 18.6 20.4 24.7 26.7 28.7 31.4 32.4".split(" ")) dit(c, "CM", "coefficient multiplicateur");
for (const c of ["16.5", "18.6"]) dit(c, "Quel est le CM réciproque ?", "Quel est le coefficient multiplicateur réciproque ?");
dit("31.4", "coefficient multiplicateur global", "Coefficient multiplicateur global");
for (const c of "2.7 4.7 5.8 7.8 16.9 24.10 30.1".split(" ")) change(c, { e: PAGE[c]!.e.replace(/^Quelle est la forme simplifiée de (\$[^$]+\$) \?$/, "Écrire $1 sous la forme $a\\sqrt{b}$, avec $b$ entier le plus petit possible.") });
change("27.3", { e: "On lance un dé équilibré à $6$ faces.<br>Quelle est la probabilité de l'évènement $A$ : « obtenir un nombre pair » ?" });
change("8.4", { e: "Quelles sont les solutions de $x^2 = -4$ ?" });
change("28.4", { e: "Calculer la moyenne de cette série :" , f: '<table class="val-table"><tr><th>Valeur</th><td>10</td><td>15</td><td>20</td></tr><tr><th>Effectif</th><td>5</td><td>3</td><td>2</td></tr></table>' });
change("31.8", { e: "Calculer la moyenne pondérée de ces notes :", f: '<table class="val-table"><tr><th>Note</th><td>6</td><td>10</td><td>14</td></tr><tr><th>Coefficient</th><td>2</td><td>3</td><td>5</td></tr></table>' });
change("28.5", { e: "Soit $f(x) = x^2$. Comparer $f(-5)$ et $f(3)$." });
for (const c of ["15.3", "15.4"]) change(c, { e: PAGE[c]!.e.replaceAll("\\\\\\\\", "\\\\") });
// Le tableau donne l'effectif : à l'élève d'aller le chercher.
change("30.9", { e: "On choisit au hasard un de ces $50$ élèves.<br>Quelle est la probabilité que ce soit une fille qui fait du foot ?", f: effectifs(["Foot", "Basket"], ["Garçons", "Filles"], [[12, 8], [6, 24]]) });
change("31.5", { e: "On choisit au hasard un de ces $50$ élèves.<br>Quelle est la probabilité que ce soit un élève de 3<sup>e</sup> qui vient à vélo ?", f: effectifs(["Bus", "Vélo"], ["6<sup>e</sup>", "3<sup>e</sup>"], [[15, 5], [10, 20]]) });

// ─── Les programmes ───
change("29.1", { e: `Quelle est la valeur de <code>x</code> à la fin de ce programme ?${python(["x = 5", "x = x + 3"])}` });
change("29.3", { e: `Qu'affiche ce programme ?${python(["x = 7", "if x > 10:", '    print("grand")', "else:", '    print("petit")'])}`, ...qcm("<code>petit</code>", "<code>grand</code>", "<code>7</code>", "<code>petit</code> puis <code>grand</code>") });
change("29.4", { e: `Qu'affiche ce programme ?${python(["for i in range(4):", "    print(i)"])}` });
change("29.5", { e: `Qu'affiche ce programme ?${python(["for i in range(1, 4):", "    print(i * i)"])}` });

// ─── Les figures, redessinées pour être lues sans hésiter ───
const parabole = repere({ x: [-2, 5], y: [-1, 5], courbes: [{ f: (x) => 4 * x - x * x, de: -.12, a: 4.3, nom: "f", ou: [3.75, 2.5] }] });
for (const c of ["11.1", "11.2", "11.3"]) change(c, { f: parabole });
change("18.2", { f: repere({ x: [-2, 4], y: [-2, 4], courbes: [{ f: (x) => 2 * x - 1, de: -.65, a: 2.65, nom: "<tspan style=\"font-family:KaTeX_Math;font-style:italic;font-weight:400;font-size:21px\">d</tspan>", ou: [2.95, 3.5] }] }) });
change("20.1", { f: repere({ x: [-2, 4], y: [-2, 4], courbes: [{ f: (x) => 3 - x, de: -1.3, a: 4.3, nom: "<tspan style=\"font-family:KaTeX_Math;font-style:italic;font-weight:400;font-size:21px\">d</tspan>", ou: [3.7, -1.35] }] }) });
const X1 = [-3, -1, 2, 5], X6 = [-2, 1, 4], T = (x: number[], sens: string) => variations(x.map(String), [...sens].reduce((l, s) => [...l, l.at(-1)! + (s === "+" ? 1 : -1)], [0]), true);
const CHOISIR = "Quel est le tableau de variations de $f$, dont voici la courbe $\\mathcal{C}_f$ ?";
change("21.3", { e: CHOISIR, f: repere({ x: [-3, 5], y: [-1, 4], courbes: [{ f: lisse(X1, [4, 0, 3, -1]), de: -3, a: 5, nom: "f", ou: [3.95, 2.1] }] }), ...qcm(T(X1, "-+-"), T(X1, "+-+"), T([-3, -1, 5], "-+"), T([-3, 2, 5], "+-")) });
change("31.6", { e: CHOISIR, f: repere({ x: [-2, 4], y: [-2, 3], courbes: [{ f: lisse(X6, [-1, 3, -2]), de: -2, a: 4, nom: "f", ou: [2.95, 1.9] }] }), ...qcm(T(X6, "+-"), T(X6, "-+"), T([-2, 4], "+"), T([-1, 3, -2], "+-")) });
change("24.3", { e: "Voici les courbes de $x^2$, $\\dfrac{1}{x}$ et $\\sqrt{x}$ pour $x > 0$.<br>Associer chaque courbe à sa fonction.", f: reference(["carre", "racine", "inverse"]) });
change("26.3", { f: boite([5, 10, 15, 22, 30], 32) });
change("22.5", { e: "D'après ce tableau de variations, quel est le maximum de $f$, et pour quelle valeur de $x$ est-il atteint ?", f: variations(["-2", "1", "4"], [-3, 5, -1]) });
change("23.4", { e: "D'après ce tableau de variations, quel est le minimum de $f$, et pour quelle valeur de $x$ est-il atteint ?", f: variations(["0", "3", "6"], [7, -2, 4]) });
change("25.6", { e: "D'après ce tableau de variations, quel est le maximum de $f$ ?", f: variations(["-1", "3", "7"], [-4, 6, 1]) });
const TROIS = ["-∞", "0", "+∞"];
change("22.1", { e: "Quel est le tableau de variations de la fonction carré, $f(x) = x^2$ ?", ...qcm(variations(TROIS, [1, 0, 1], true), variations(TROIS, [0, 1, 0], true), variations(["-∞", "+∞"], [0, 1], true), variations(["-∞", "+∞"], [1, 0], true)) });
change("24.5", { e: "Quel est le tableau de variations de la fonction racine carrée, $f(x) = \\sqrt{x}$ ?", ...qcm(variations(["0", "+∞"], [0, 1], true), variations(["0", "+∞"], [1, 0], true), variations(TROIS, [1, 0, 1], true), variations(["-∞", "+∞"], [0, 1], true)) });
change("4.2", qcm(dessinIntervalle(-2, 4, [false, true]), dessinIntervalle(-2, 4, [true, false]), dessinIntervalle(-2, 4, [true, true]), dessinIntervalle(-2, 4, [false, false])));

// ─── Les coquilles de la page ───
// 11.8 : [2 ; 2] est aussi l'ensemble {2} ; il y avait deux bonnes réponses.
change("11.8", qcm("$\\{2\\}$", "$\\emptyset$", "$[0\\,;\\,2]$", "$\\mathbb{R}$"));
change("18.6", { a: "$\\dfrac{1}{1{,}5} = \\dfrac{10}{15} = \\boldsymbol{\\dfrac{2}{3}}$, soit environ $0{,}67$" });
change("22.6", { e: "Quels sont le coefficient directeur $a$ et l'ordonnée à l'origine $b$ de la droite d'équation $y = -2x + 5$ ?" });
change("31.9", { e: "Deux classes ont la même moyenne. L'écart-type de la classe A est $\\sigma = 2$, celui de la classe B est $\\sigma = 6$.<br>Quelle classe a les notes les plus dispersées ?" });
change("32.9", { e: "On lance un dé à $6$ faces.<br>$A$ : « pair » et $B$ : « multiple de $3$ ».<br>Quelle est $P(A \\cup B)$ ?" });
// Des corrections un peu plus parlantes que celles de la page : chaque abréviation est écrite en entier, chaque lecture est expliquée.
change("13.2", { a: "$1 + 0{,}2 = \\boldsymbol{1{,}2}$" }); change("13.3", { a: "$1 - 0{,}3 = \\boldsymbol{0{,}7}$" }); change("15.5", { a: "$1 - 0{,}25 = \\boldsymbol{0{,}75}$" });
change("14.2", { d: "Hausse de $100\\,\\%$ : on multiplie par $2$.<br>Baisse de $50\\,\\%$ : on multiplie par $0{,}5$." });
change("16.6", { a: "Le prix a été multiplié par $2$.<br>Pour revenir : $\\dfrac{1}{2} = 0{,}5$, soit une baisse de $\\boldsymbol{50\\,\\%}$." });
change("8.8", { d: "$-2$ est compris : le crochet est fermé en $-2$." }); change("14.10", { d: "$7$ est exclu : le crochet est ouvert en $7$." }); change("21.10", { d: "$-5$ est exclu, $2$ est compris." });
change("17.4", { d: "Arrivée moins départ : $-2 - 5 = -7$ et $3 - (-1) = 4$." }); change("25.7", { d: "Arrivée moins départ : $3 - (-2) = 5$ et $1 - 5 = -4$." }); change("30.5", { d: "Arrivée moins départ : $6 - 2 = 4$ et $3 - 1 = 2$." });
change("26.2", { d: "Il y a $9$ valeurs.<br>$9 \\div 4 = 2{,}25$ : $Q_1$ est la $3^{\\text{e}}$ valeur.<br>$3 \\times 9 \\div 4 = 6{,}75$ : $Q_3$ est la $7^{\\text{e}}$ valeur." }); change("32.8", { d: "Il y a $8$ valeurs.<br>$8 \\div 4 = 2$ : $Q_1$ est la $2^{\\text{e}}$ valeur.<br>$3 \\times 8 \\div 4 = 6$ : $Q_3$ est la $6^{\\text{e}}$ valeur." });
change("28.1", { a: "$3$ boules rouges sur $3 + 5 = 8$ boules.<br>$\\boldsymbol{\\dfrac{3}{8}}$" });
change("29.3", { a: "$7 > 10$ est faux : le programme suit <code>else</code>.<br>Il affiche <b>petit</b>." }); change("29.4", { a: "<code>range(4)</code> compte $4$ nombres en partant de $0$.<br>Il affiche <b>0, 1, 2, 3</b>." });
change("13.7", { a: "$3x - 9 = 0$ ou $x + 4 = 0$<br>$x = \\boldsymbol{3}$ ou $x = \\boldsymbol{-4}$" });
change("15.7", { a: "$x + 3 = 0$ ou $2x - 8 = 0$<br>$x = \\boldsymbol{-3}$ ou $x = \\boldsymbol{4}$" });
change("24.9", { a: "En haut : $4^{3 + (-1)} = 4^2$.<br>$\\dfrac{4^2}{4^2} = 4^{2-2} = \\boldsymbol{4^0}$, c'est-à-dire $1$." });
for (const c of ["15.1", "15.2", "15.3", "15.4"]) change(c, { a: PAGE[c]!.a.replaceAll("\\\\\\\\", "\\\\") });
export const ADAPTATIONS: Record<string, Adaptation> = identifiants("2de", L);
