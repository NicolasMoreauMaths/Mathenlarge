// Façon de répondre aux questions de 1ère. Des solutions, un point moyen, une écriture scientifique se remplissent case par case ;
// un tableau de signes ou de variations se choisit parmi quatre dessins. Restent en QCM les phrases et les relations de récurrence.
// Clé : numéro du Starter puis de la question (« 1ere-01-q6 » s'écrit "1.6").
import type { Adaptation, Choix } from "../moteur/questions.ts";
import { arbre, camembert, carres, cases, coefficients, depasse, deux, extremum, nuage, puissance, repete, scientifique, signes, variations } from "./1ere-outils.ts";
import starters from "./1ere.json" with { type: "json" };
import { fr, identifiants } from "./variantes-outils.ts";

const PAGE = Object.fromEntries((starters as { n: number; questions: { id: string; e: string; a: string; rep?: string[] }[] }[]).flatMap((s) => s.questions.map((q) => [`${s.n}.${q.id.split("-q")[1]}`, q])));
const L: Record<string, Adaptation> = {};
const change = (cle: string, a: Adaptation) => { L[cle] = { ...L[cle], ...a }; };
/** La bonne proposition d'abord, puis les autres. */
const qcm = (bon: string, ...autres: string[]): Adaptation => ({ qcm: [{ text: bon, correct: true }, ...autres.map((text) => ({ text }))] });

// ─── Comparer : on choisit le signe ───
const SIGNES: Choix = { selon: ["$<$", "$=$", "$>$"] }, COMPARER: [cle: string, comment: string, a: string, b: string, rep: string][] = [["2.1", " par différence", fr(5, 6), fr(7, 9), ">"], ["11.10", " par différence", fr(7, 9), fr(5, 6), "<"], ["7.10", " par quotient", fr(4, 5), fr(5, 6), "<"], ["23.10", " par produit en croix", fr(9, 11), fr(7, 9), ">"], ["30.1", " par produit en croix", fr(3, 5), fr(4, 7), ">"], ["16.1", "", fr(5, 8), "0{,}6", ">"]];
for (const [c, comment, a, b, rep] of COMPARER) change(c, { e: `Comparer${comment} :<br><br>$$${a} \\;\\ldots\\; ${b}$$`, rep: [rep] });
export const CHOIX: Record<string, Choix> = identifiants("1ere", Object.fromEntries(COMPARER.map(([c]) => [c, SIGNES])));

// ─── Ce que l'on remplit à la place du QCM de la page ───
for (const [c, a] of Object.entries<Adaptation>({
  "4.2": carres(7), "14.2": carres(4), "25.2": carres(10), "30.4": carres(11), "17.2": deux(.5, -.5),
  "5.10": deux(2, -5), "11.3": deux(2, -3), "14.8": deux(-2, 6), "19.7": deux(3, -4), "22.2": deux(4, -9), "27.2": deux(-6, 1), "29.4": deux(3, -8), "32.6": deux(6, -2),
  "4.10": scientifique(4.5, 4), "12.10": scientifique(3.2, 3), "16.10": scientifique(6, 6), "17.3": repete(1.05, 3), "17.5": puissance(5, 5),
  "9.4": coefficients(2, -5, 3), "20.8": extremum("maximum", 9, 2), "13.8": depasse(20), "16.6": depasse(30), "27.5": depasse(20),
  "2.6": { rep: ["(2.5;0)"] }, "3.10": { rep: ["2h15"] },
})) change(c, a);
// Le signe de l'inégalité fait partie de la réponse : on choisit entre quatre écritures.
for (const [c, bon, ...autres] of [["5.8", "x < 2", "x > 2", "x < -2", "x < 1{,}5"], ["6.10", "x < 1", "x > 1", "x < -1", "x > -1"], ["11.8", "x \\geqslant 4", "x \\leqslant 4", "x \\geqslant 1", "x > 4"], ["20.2", "x < -1", "x > -1", "x < 1", "x > 1"], ["31.7", "x \\geqslant 3", "x \\leqslant 3", "x \\geqslant -3", "x \\leqslant -3"]] as [string, string, ...string[]][]) change(c, qcm(`$${bon}$`, ...autres.map((x) => `$${x}$`)));
change("5.7", qcm("$g$", "$f$", "Elles croissent à la même vitesse"));
change("31.3", qcm("$\\ell = \\dfrac{A}{L}$", "$\\ell = \\dfrac{L}{A}$", "$\\ell = A \\times L$", "$\\ell = A - L$"));
change("12.3", qcm("$x < -1$ ou $x > 2$", "$-1 < x < 2$", "$x < -2$ ou $x > 1$", "$-2 < x < 1$"));

// ─── Ce qui est déjà écrit autour du champ ───
for (const c of "2.7 7.4 13.10 23.8 31.8".split(" ")) change(c, { avant: "$y =$", rep: PAGE[c]!.rep!.filter((x) => !x.includes("=")) });
change("1.8", { avant: "$f(x) =$" }); change("2.10", { avant: "$x =$" }); change("15.10", { avant: "$t =$" });
for (const [c, u] of Object.entries({ "5.4": "€", "16.3": "€", "6.9": "cm²", "19.10": "m/s", "31.1": "min", "11.9": "élèves", "28.10": "élèves" })) change(c, { apres: u });

// ─── Les tableaux de signes et de variations : on les reconnaît parmi quatre dessins ───
const quatre = (bon: string, ...autres: string[]) => qcm(bon, ...autres), SIGNE = (ex: string) => `On donne $f(x) = ${ex}$.<br>Quel est le tableau de signes de $f$ ?`;
const affine = (c: string, ex: string, x: number, s: "+-" | "-+") => { const o = s === "+-" ? "-+" : "+-"; change(c, { e: SIGNE(ex), ...quatre(signes([x], s), signes([x], o), signes([-x], s), signes([-x], o)) }); };
affine("3.9", "2x - 6", 3, "-+"); affine("9.9", "5 - 2x", 2.5, "+-"); affine("10.6", "3x - 6", 2, "-+"); affine("25.9", "6 - 3x", 2, "+-");
const second = (c: string, ex: string, a: number, b: number, s: "+-+" | "-+-") => { const o = s === "+-+" ? "-+-" : "+-+"; change(c, { e: SIGNE(ex), ...quatre(signes([a, b], s), signes([a, b], o), signes([-b, -a], s), signes([-b, -a], o)) }); };
second("11.4", "2(x - 1)(x + 4)", -4, 1, "+-+"); second("13.6", "-(x - 3)(x + 1)", -1, 3, "-+-"); second("21.8", "(4 - x)(x + 2)", -2, 4, "-+-"); second("27.6", "(x - 5)(2 - x)", 2, 5, "-+-"); second("31.4", "(x + 3)(4 - x)", -3, 4, "-+-");
const sommet = (c: string, ex: string, x: number, y: number, bas: boolean) => {
  const T = (X: number, Y: number, b: boolean) => variations(["-∞", String(X), "+∞"], b ? [1, 0, 1] : [0, 1, 0], false, ["", String(Y).replace("-", "−"), ""]), v = x || x !== y ? [y, x] as const : [y, y] as const;
  change(c, { e: `On donne $f(x) = ${ex}$.<br>Sa courbe a pour sommet $S(${x}\\,;\\,${y})$.<br>Quel est le tableau de variations de $f$ ?`, ...quatre(T(x, y, bas), T(x, y, !bas), T(v[0], v[1], bas), T(v[0], v[1], !bas)) });
};
sommet("10.5", "x^2 - 4x + 1", 2, -3, true); sommet("17.7", "-2x^2 + 3", 0, 3, false); sommet("24.7", "3x^2 - 6", 0, -6, true); sommet("29.3", "2x^2 - 8", 0, -8, true);

// ─── Les figures ───
const ligne = (nom: string, l: (number | string)[]) => `<tr><th>${nom}</th>${l.map((x) => `<td>${x}</td>`).join("")}</tr>`, table = (y: number[]) => `<table class="val-table">${ligne("$x$", y.map((_, i) => i + 1))}${ligne("$y$", y)}</table>`;
change("6.5", { e: "Un magasin relève ses ventes $y$ (en centaines d'euros) pendant $5$ mois. $x$ est le numéro du mois.<br>Quelle tendance se dégage de ce nuage de points ?", ...qcm("Tendance croissante", "Tendance décroissante", "Pas de tendance visible", "Tendance constante"), f: nuage([1, 2, 3, 4, 5], [2, 4, 6, 8, 10], 2) });
change("9.7", { e: "On relève la dépense $y$ (en euros) selon le nombre $x$ d'articles achetés.<br>Quelle tendance se dégage de ce nuage de points ?", ...qcm("Tendance croissante", "Tendance décroissante", "Pas de tendance visible", "Tendance constante"), f: nuage([1, 2, 3, 4], [4, 9, 13, 17], 4) });
change("23.3", { e: "Dans cet arbre pondéré, $P(A)=0{,}6$ et $P_A(B)=0{,}3$.<br>Calculer $P_A(\\overline{B})$.", f: arbre(["0.6", "", "0.3", "?", "", ""]) });
change("23.4", { e: "On donne $P(A)=0{,}6$ et $P_A(B)=0{,}3$.<br>Calculer $P(A\\cap B)$.", f: arbre(["0.6", "", "0.3", "", "", ""]) });
change("28.6", { e: "On donne $P(A)=0{,}7$ et $P_A(B)=0{,}4$.<br>Calculer $P(A\\cap B)$.", f: arbre(["0.7", "", "0.4", "", "", ""]) });
change("8.4", { e: "On a demandé à des personnes si elles préfèrent le thé ou le café. Voici leurs réponses.<br>Quel pourcentage préfère le café ?", f: camembert(65, ["thé", "café"], ["65 %", "?"]) });

// ─── Les énoncés que l'on précise : dans le jeu, chaque question arrive seule ───
change("6.6", { e: `Voici les données d'un nuage de points :<br>${table([2, 4, 6, 8, 10])}Quelles sont les coordonnées du point moyen $G(\\bar x\\,;\\,\\bar y)$ ?`, rep: ["(3;6)"] });
change("24.6", { e: `Voici les données d'un nuage de points :<br>${table([4, 6, 8, 10, 12])}Quelles sont les coordonnées du point moyen $G(\\bar x\\,;\\,\\bar y)$ ?`, rep: ["(3;8)"] });
change("22.6", { e: 'Voici un tableau croisé sur $100$ personnes :<br><table class="val-table"><tr><th></th><th>Malade</th><th>Total</th></tr><tr><th>Fumeur</th><td>12</td><td>40</td></tr><tr><th>Non-fumeur</th><td>8</td><td>60</td></tr><tr><th>Total</th><td>20</td><td>100</td></tr></table>Calculer $P_{\\text{Malade}}(\\text{Fumeur})$.' });
change("14.4", { e: "Voici les premiers termes d'une suite géométrique :<br><br>$$3 \\;;\\; 6 \\;;\\; 12 \\;;\\; 24$$<br>Quelle est sa raison $q$ ?" });
change("17.5", { e: "Écrire sous la forme $5^n$ :<br><br>$$5^3\\times5^2$$" });
change("6.3", { e: "Dans une classe de $32$ élèves, $12$ pratiquent un sport en club.<br>Quelle fraction de la classe cela représente-t-il ?", a: "$\\dfrac{12}{32} = \\boldsymbol{\\dfrac{3}{8}}$, c'est-à-dire $37{,}5\\,\\%$", rep: ["3/8"] });
change("7.2", { e: "Une évolution a pour coefficient multiplicateur $0{,}92$.<br>Quel est le taux d'évolution (en %) ?", a: "$0{,}92 - 1 = -0{,}08$<br>$\\boldsymbol{-8\\,\\%}$ : c'est une baisse.", rep: ["-8", "-8%"] });
change("7.5", { e: PAGE["7.5"]!.e.replace("quelle est la fréquence de celles qui viennent en bus ?", "quel pourcentage vient en bus ?"), rep: ["45", "45%"] });
change("21.7", { e: "Dans un lycée, $30$ élèves sur $75$ sont des filles.<br>Quel pourcentage cela représente-t-il ?" });
change("17.8", { e: "Sur un diagramme circulaire, une catégorie représente $50\\,\\%$ des effectifs.<br>Quel est l'angle de cette part ?" });
// « Négatif » peut vouloir dire « négatif ou nul », et le terme de rang 12 est nul.
change("16.5", { e: "Une suite arithmétique a pour premier terme $u_0=84$ et pour raison $r=-7$.<br>À partir de quel rang $n$ a-t-on $u_n < 0$ ?" });
for (const [c, s] of [["20.6", "$u_n>100$"], ["26.6", "$u_n>60$"], ["32.3", "$u_n>70$"]] as const) change(c, { e: PAGE[c]!.e.replace(`À partir de quel rang ${s} ?`, `À partir de quel rang $n$ a-t-on ${s} ?`) });
// 18.9 : la page proposait à la fois « 0 compris » et « 0 exclu », deux réponses que l'on peut défendre.
change("18.9", qcm("$]-\\infty\\,;\\,0]$", "$[0\\,;\\,+\\infty[$", "$[-2\\,;\\,3]$", "$\\mathbb{R}$"));
change("26.5", { e: PAGE["26.5"]!.e.replace("<td>112</td>", "<td>112,5</td>"), a: PAGE["26.5"]!.a.replace("112", "112{,}5") });
change("11.1", { a: "$\\left(-\\dfrac{1}{2}\\right) \\times \\left(-\\dfrac{1}{2}\\right) \\times \\left(-\\dfrac{1}{2}\\right) = \\boldsymbol{-\\dfrac{1}{8}}$" });
change("24.4", { e: "$A$ et $B$ sont indépendants, avec $P(A)=0{,}4$ et $P(B)=0{,}5$.<br>Calculer $P(A\\cap B)$, sans arbre ni tableau." });
change("16.6", { e: "Un tarif dégressif suit $f(x)=200-5x$, où $x$ est la quantité achetée.<br>À partir de quelle quantité $x$ le tarif passe-t-il sous $50$ € ?" });
change("11.5", { e: "La forme factorisée $3(x-5)^2$ possède combien de racines distinctes ?" });
change("31.4", { t: "Second degré" });
change("13.9", { e: "Série A : médiane $12$, écart interquartile $5$.<br>Série B : médiane $12$, écart interquartile $9$.<br>Laquelle est la plus dispersée ?" });
change("24.8", { e: "Série C : médiane $20$, écart interquartile $3$.<br>Série D : médiane $20$, écart interquartile $12$.<br>Laquelle est la plus dispersée ?" });
change("17.6", { a: "$f(0) = 3$, et $f(x) = 3$ donne $x^2 - 8x = 0$.<br>$x(x - 8) = 0$ : $x = 0$ ou $x = 8$.<br>L'axe passe au milieu : $x = \\boldsymbol{4}$" });
change("20.5", { a: "$f(0) = -1$, et $f(x) = -1$ donne $x^2 + 6x = 0$.<br>$x(x + 6) = 0$ : $x = 0$ ou $x = -6$.<br>L'axe passe au milieu : $x = \\boldsymbol{-3}$" });
change("19.5", { t: "Exponentielle", e: "Deux modèles partent de $10$. L'un ajoute $50$ à chaque étape. L'autre double à chaque étape.<br>Lequel dépassera $1\\,000$ en premier ?", a: "Celui qui ajoute $50$ a besoin de $20$ étapes : $10 + 20 \\times 50 = 1\\,010$.<br>Celui qui double : $10 \\times 2^7 = 1\\,280$, il suffit de $7$ étapes.", ...qcm("Le modèle qui double", "Le modèle qui ajoute $50$", "Les deux en même temps", "Aucun des deux") });

// ─── Des corrections écrites pour le jeu : une étape par ligne ───
change("3.9", { a: "$2x - 6 = 0$ donne $x = 3$.<br>$2$ est positif : $f$ est négative, puis positive." });
change("9.9", { a: "$5 - 2x = 0$ donne $x = 2{,}5$.<br>$-2$ est négatif : $f$ est positive, puis négative." });
change("10.6", { a: "$3x - 6 = 0$ donne $x = 2$.<br>$3$ est positif : $f$ est négative, puis positive." });
change("25.9", { a: "$6 - 3x = 0$ donne $x = 2$.<br>$-3$ est négatif : $f$ est positive, puis négative." });
for (const [c, r1, r2, k] of [["11.4", "1", "-4", "Le nombre devant $x^2$ est positif"], ["13.6", "3", "-1", "Le nombre devant $x^2$ est négatif"], ["21.8", "4", "-2", "Le nombre devant $x^2$ est négatif"], ["27.6", "5", "2", "Le nombre devant $x^2$ est négatif"], ["31.4", "-3", "4", "Le nombre devant $x^2$ est négatif"]] as const) change(c, { a: `$f$ s'annule en $${r1}$ et en $${r2}$.<br>${k} : $f$ est ${k.includes("positif") ? "négative" : "positive"} entre ces deux valeurs, ${k.includes("positif") ? "positive" : "négative"} ailleurs.` });
for (const [c, a, x, y] of [["10.5", "1", "2", "-3"], ["24.7", "3", "0", "-6"], ["29.3", "2", "0", "-8"]] as const) change(c, { a: `$a = ${a}$ est positif : la courbe descend jusqu'au sommet, puis remonte.<br>Le minimum est $${y}$, atteint en $x = ${x}$.` });
change("17.7", { a: "$a = -2$ est négatif : la courbe monte jusqu'au sommet, puis redescend.<br>Le maximum est $3$, atteint en $x = 0$." });
change("11.2", { ...qcm("$x^3 - x$", "$x^3 + x$", "$x^2 - x$", "$x^3 - 1$") });
export const ADAPTATIONS: Record<string, Adaptation> = identifiants("1ere", L);
