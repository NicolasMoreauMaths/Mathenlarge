// Modèles « Calcul littéral » : réduire, développer, factoriser, substituer, équations.
// Équations : la même opération aux deux membres, un terme supprimé à la fois
// (la méthode des flèches des leçons de 4e et 3e).

import { define, lin, m, mono, n, p, plus, poly, qcm, t } from "./kit.ts";
import type { Dice } from "./kit.ts";

const { models, add } = define("litteral");
export const litteral = models;

const LETTERS = ["x", "a", "y", "n", "t"] as const;
const opp = (x: number): string => (x > 0 ? `on enlève ${n(x)} aux deux membres` : `on ajoute ${n(-x)} aux deux membres`);
/** « + 7 » ou « − 7 », tel qu'on l'entoure dans l'équation */
const circled = (x: number, letter = ""): string => `« ${x < 0 ? "−" : "+"} ${Math.abs(x) === 1 && letter ? "" : n(Math.abs(x))}${letter} »`;
/** Dernière étape : ax = c → x = c : a */
const divide = (a: number, c: number): string => `$${mono(a)} = ${n(c)}$ : on divise les deux membres par ${t(a)}.`;

// ───────────── Écriture, réduction ─────────────

add("ecriture", ["conventions"], { "5e": 1 }, (d) => {
  const x = d.pick(LETTERS), [a, b] = [d.int(2, 9), d.int(2, 9)];
  const [ask, right, wrongs] = d.pick([
    [`${a} * ${x}`, `${a}${x}`, [`${a} + ${x}`, `${x}^${a}`, `${x}/${a}`]],
    [`${x} * ${a}`, `${a}${x}`, [`${x}^${a}`, `${a} + ${x}`, `${x} - ${a}`]],
    [`${a} * ${x} * ${b}`, `${a * b}${x}`, [`${a + b}${x}`, `${a * b} + ${x}`, `${a}${x} + ${b}`]],
    [`${a} * (${x} + ${b})`, `${a}(${x} + ${b})`, [`${a}${x} + ${b}`, `${a + b}${x}`, `${x} + ${a * b}`]],
    [`${x} * ${x}`, `${x}^2`, [`2${x}`, `${x} + 2`, `2 + ${x}`]],
  ] as const);
  return {
    ...qcm(m(right), wrongs.map(m)), prompt: `Comment écrit-on plus simplement $${ask}$ ?`,
    hint: "On peut supprimer le signe « × » devant une lettre ou une parenthèse. Attention à ne pas confondre avec une addition.",
    solution_steps: [`$${ask} = ${right}$.`],
  };
});

add("reduire-deux", ["reduire"], { "5e": 1, "4e": 1 }, (d) => {
  const x = d.pick(LETTERS), a = d.int(2, 9), b = d.int(1, 9), minus = d.chance(0.5);
  if (minus && a <= b) return null;
  const res = minus ? a - b : a + b, op = minus ? "-" : "+";
  return {
    type: "expression", prompt: `Réduis : $${mono(a, x)} ${op} ${mono(b, x)}$`, answer: mono(res, x), answer_form: "expanded",
    hint: b === 1 ? `Quand la lettre ${x} n'a pas de nombre devant elle, cela en fait combien ?` : `Les deux termes ont la même lettre. En tout, cela fait combien de ${x} ?`,
    solution_steps: [...(b === 1 ? [`$${x}$ tout seul, c'est $1${x}$.`] : []), `$${mono(a, x)} ${op} ${b}${x} = (${a} ${op} ${b})${x} = ${mono(res, x)}$.`],
  };
});

add("reduire-nombres", ["reduire"], { "5e": 3, "4e": 2, "3e": 1 }, (d, level) => {
  const x = d.pick(LETTERS), a = d.int(2, 9), b = level === "5e" ? d.int(1, 6) : d.signed(1, 8), u = d.int(1, 12), v = level === "5e" ? d.int(1, 9) : d.signed(1, 12);
  if (a + b === 0 || u + v === 0) return null;
  return {
    type: "expression", prompt: `Réduis : $${poly([a, x], [u, ""], [b, x], [v, ""])}$`, answer: poly([a + b, x], [u + v, ""]), answer_form: "expanded",
    hint: `Regroupe les termes en ${x} d'un côté, et les nombres seuls de l'autre. On ne les mélange pas.`,
    solution_steps: [`Les termes en $${x}$ : $${poly([a, x], [b, x])} = ${mono(a + b, x)}$.`, `Les nombres : $${u} ${plus(v)} = ${n(u + v)}$.`, `Le résultat est $${poly([a + b, x], [u + v, ""])}$.`],
  };
});

add("reduire-deux-lettres", ["reduire"], { "4e": 3 }, (d) => {
  const [x, y] = d.pick([["a", "b"], ["x", "y"]] as const), [a, c, e, f] = [d.int(3, 9), d.int(1, 9), d.signed(1, 6), d.int(1, 9)];
  if (a + e <= 0) return null;
  return {
    type: "expression", prompt: `Réduis : $${poly([a, x], [c, y], [e, x], [f, y])}$`, answer: poly([a + e, x], [c + f, y]), answer_form: "expanded",
    hint: `Un terme en ${x} et un terme en ${y} ne se regroupent pas. Traite chaque lettre à part.`,
    solution_steps: [`Les $${x}$ : $${poly([a, x], [e, x])} = ${mono(a + e, x)}$.`, `Les $${y}$ : $${poly([c, y], [f, y])} = ${mono(c + f, y)}$.`, `Le résultat est $${poly([a + e, x], [c + f, y])}$.`],
  };
});

add("reduire-carres", ["reduire", "reduction"], { "4e": 4, "3e": 2 }, (d) => {
  const [a, b, c, e] = [d.int(2, 7), d.int(2, 9), d.signed(1, 5), d.signed(1, 8)];
  if (a + c <= 0 || b + e === 0) return null;
  return {
    type: "expression", prompt: `Réduis : $${poly([a, "x^2"], [b, "x"], [c, "x^2"], [e, "x"])}$`, answer: poly([a + c, "x^2"], [b + e, "x"]), answer_form: "expanded",
    hint: "x² et x sont deux familles différentes. Regroupe chaque famille à part.",
    solution_steps: [`Les $x^2$ : $${poly([a, "x^2"], [c, "x^2"])} = ${mono(a + c, "x^2")}$.`, `Les $x$ : $${poly([b, "x"], [e, "x"])} = ${mono(b + e)}$.`, `Le résultat est $${poly([a + c, "x^2"], [b + e, "x"])}$.`],
  };
});

add("produit-monomes", ["reduire", "produit"], { "4e": 2, "3e": 2 }, (d) => {
  const a = d.int(2, 9), b = d.int(2, 9);
  return {
    ...qcm(`$${a * b}x^2$`, [`$${a * b}x$`, `$${a + b}x$`, `$${a + b}x^2$`]), prompt: `Quelle expression est égale à $${a}x * ${b}x$ ?`,
    hint: "C'est une multiplication, pas une addition. Regroupe les nombres, puis les lettres.",
    solution_steps: [`Les nombres : $${a} * ${b} = ${a * b}$.`, "Les lettres : $x * x = x^2$.", `Le résultat est $${a * b}x^2$.`],
  };
});

// ───────────── Substituer, tester ─────────────

add("substituer", ["substitution"], { "5e": 2, "4e": 1, "3e": 1 }, (d, level) => {
  const x = d.pick(LETTERS), a = d.int(2, 9), b = d.signed(1, 9), v = level === "3e" ? -d.int(1, 6) : d.int(2, 10), res = a * v + b;
  if (level === "5e" && res < 0) return null;
  return {
    type: "numeric", prompt: `Calcule $${lin(a, b, x)}$ pour $${x} = ${n(v)}$.`, answer: res,
    hint: `Remplace la lettre par le nombre. Quel signe se cache entre ${a} et ${x} ?`,
    solution_steps: [`$${a} * ${p(v)} ${plus(b)}$.`, `La multiplication d'abord : $${n(a * v)} ${plus(b)} = ${n(res)}$.`],
  };
});

add("substituer-carre", ["substitution", "carre"], { "5e": 3, "4e": 2, "3e": 1 }, (d, level) => {
  const v = level === "5e" ? d.int(2, 9) : -d.int(2, 8), b = d.signed(1, 9), res = v * v + b;
  if (res < 0) return null;
  return {
    type: "numeric", prompt: `Calcule $${poly([1, "x^2"], [b, ""])}$ pour $x = ${n(v)}$.`, answer: res,
    hint: `Le carré d'un nombre n'est pas son double. ${v < 0 ? "Garde le nombre négatif entre parenthèses." : "Calcule le carré en premier."}`,
    solution_steps: [`$${p(v)}^2 = ${p(v)} * ${p(v)} = ${v * v}$.`, `$${v * v} ${plus(b)} = ${res}$.`],
  };
});

add("substituer-parenthese", ["substitution"], { "5e": 4, "4e": 3 }, (d, level) => {
  const a = d.int(2, 6), b = d.signed(1, 6), c = d.int(1, 6), v = level === "5e" ? d.int(3, 9) : d.signed(2, 6), res = a * (v + b) + c * v;
  if (level === "5e" && v + b < 0) return null;
  return {
    type: "numeric", prompt: `Calcule $${a}(${lin(1, b)}) ${plus(c)}x$ pour $x = ${n(v)}$.`.replace("+ 1x", "+ x"), answer: res,
    hint: "Remplace la lettre partout où elle est écrite. Commence ensuite par la parenthèse.",
    solution_steps: [`La parenthèse : $${n(v)} ${plus(b)} = ${n(v + b)}$.`, `$${a} * ${p(v + b)} + ${c} * ${p(v)} = ${n(a * (v + b))} + ${p(c * v)}$.`, `Le résultat est ${m(res)}.`],
  };
});

add("substituer-deux", ["substitution"], { "5e": 3 }, (d) => {
  const [a, b, u, v] = [d.int(2, 6), d.int(2, 6), d.int(2, 8), d.int(2, 8)];
  return {
    type: "numeric", prompt: `Calcule $${a}a + ${b}b$ pour $a = ${u}$ et $b = ${v}$.`, answer: a * u + b * v,
    hint: "Chaque lettre a sa valeur. Les multiplications sont cachées mais elles passent en premier.",
    solution_steps: [`$${a} * ${u} + ${b} * ${v}$.`, `$${a * u} + ${b * v} = ${a * u + b * v}$.`],
  };
});

add("tester-solution", ["tester-egalite", "equation"], { "5e": 3, "4e": 1 }, (d) => {
  const sol = d.int(1, 9), a = d.int(3, 8), c = d.int(1, a - 1), b = d.int(1, 9), e = (a - c) * sol - b;
  // ax - b = cx + e
  if (e <= 0) return null;
  const others = d.some([1, 2, 3, 4, 5, 6, 7, 8, 9, 10].filter((x) => x !== sol), 3), wrong = others[0]!;
  return {
    ...qcm(`$x = ${sol}$`, others.map((x) => `$x = ${x}$`)), prompt: `Laquelle de ces valeurs rend vraie l'égalité $${lin(a, -b)} = ${lin(c, e)}$ ?`,
    hint: "Remplace x par chaque valeur et calcule les deux membres séparément. Quand sont-ils égaux ?",
    solution_steps: [`Pour $x = ${sol}$ : $${a} * ${sol} - ${b} = ${a * sol - b}$ et $${c} * ${sol} + ${e} = ${c * sol + e}$. L'égalité est vraie.`, `Pour $x = ${wrong}$ : $${n(a * wrong - b)}$ et $${n(c * wrong + e)}$. Elle est fausse.`],
  };
});

// ───────────── Traduire une situation ─────────────

add("traduire", ["formule", "mise-en-equation"], { "5e": 2 }, (d) => {
  const x = d.pick(LETTERS), b = d.int(2, 9), [w, k] = d.pick([["le double", 2], ["le triple", 3]] as const), minus = d.chance(0.5), after = d.chance(0.6);
  const op = minus ? "-" : "+", right = after ? `${k}${x} ${op} ${b}` : `${k}(${x} ${op} ${b})`;
  const words = after ? `${w} de $${x}$, ${minus ? "diminué" : "augmenté"} de ${b}` : `${w} de la ${minus ? "différence" : "somme"} de $${x}$ et de ${b}`;
  return {
    ...qcm(m(right), [after ? `${k}(${x} ${op} ${b})` : `${k}${x} ${op} ${b}`, `${x} + ${k} ${op} ${b}`, `${x}^${k} ${op} ${b}`].map(m)), prompt: `Quelle expression traduit « ${words} » ?`,
    hint: after ? "Lis dans l'ordre : que fait-on en premier au nombre ? Que fait-on ensuite ?" : "Que calcule-t-on en premier ? Il faut parfois des parenthèses pour le montrer.",
    solution_steps: after ? [`${w[0]!.toUpperCase()}${w.slice(1)} de $${x}$ : $${k}${x}$.`, `Puis on ${minus ? "enlève" : "ajoute"} ${b} : $${right}$.`] : [`La ${minus ? "différence" : "somme"} : $${x} ${op} ${b}$. On la met entre parenthèses.`, `${w[0]!.toUpperCase()}${w.slice(1)} : $${right}$.`],
  };
});

add("programme", ["programme-de-calcul"], { "5e": 4, "4e": 3, "3e": 3 }, (d) => {
  const a = d.int(2, 7), b = d.signed(1, 9), first = d.chance(0.5), v = b < 0 ? `soustraire ${-b}` : `ajouter ${b}`;
  const right = first ? `${a}(${lin(1, b, "n")})` : lin(a, b, "n");
  return {
    type: "expression", prompt: first ? `Programme : choisir un nombre $n$, lui ${v}, puis multiplier le résultat par ${a}. Écris le résultat en fonction de $n$.` : `Programme : choisir un nombre $n$, le multiplier par ${a}, puis ${v}. Écris le résultat en fonction de $n$.`, answer: right,
    hint: "Écris une étape à la fois. Faut-il des parenthèses pour garder l'ordre du programme ?",
    solution_steps: first ? [`Première étape : $${lin(1, b, "n")}$.`, `Puis on multiplie tout le résultat par ${a} : $${right}$, c'est-à-dire $${lin(a, a * b, "n")}$.`] : [`Première étape : $${a}n$.`, `Puis on ${b < 0 ? "soustrait" : "ajoute"} ${Math.abs(b)} : $${right}$.`],
  };
});

add("programme-nombre", ["programme-de-calcul", "equation"], { "4e": 4, "3e": 2 }, (d, level) => {
  const a = d.int(2, 6), b = d.int(2, 9), x = level === "4e" ? d.int(3, 12) : d.signed(2, 9), first = d.chance(0.5), res = first ? a * (x + b) : a * x + b;
  return {
    type: "numeric", prompt: first ? `Programme : choisir un nombre, lui ajouter ${b}, puis multiplier par ${a}. On obtient ${n(res).replace("-", "−")}. Quel nombre a-t-on choisi ?` : `Je pense à un nombre. Je le multiplie par ${a}, j'ajoute ${b} et j'obtiens ${n(res).replace("-", "−")}. Quel est ce nombre ?`, answer: x,
    hint: "Remonte le programme à l'envers, en partant du résultat. Quelle est l'opération contraire de la dernière étape ?",
    solution_steps: first ? [`On remonte : $${n(res)} : ${a} = ${n(x + b)}$.`, `$${n(x + b)} - ${b} = ${n(x)}$.`, `Vérification : $${a} * (${n(x)} + ${b}) = ${n(res)}$.`] : [`On remonte : $${n(res)} - ${b} = ${n(a * x)}$.`, `$${n(a * x)} : ${a} = ${n(x)}$.`, `Vérification : $${a} * ${p(x)} + ${b} = ${n(res)}$.`],
  };
});

add("perimetre", ["formule", "perimetre"], { "5e": 5, "4e": 3 }, (d) => {
  const b = d.int(1, 9), shape = d.int(0, 2);
  const [text, ans, steps] = shape === 0
    ? [`Un rectangle a pour largeur $x$ et pour longueur $x + ${b}$.`, lin(4, 2 * b), [`Les quatre côtés : $x + (x + ${b}) + x + (x + ${b})$.`]]
    : shape === 1 ? [`Le côté d'un carré mesure $x + ${b}$.`, lin(4, 4 * b), [`Quatre côtés égaux : $4(x + ${b})$.`]]
      : [`Un triangle a deux côtés de longueur $x$ et un côté de longueur $x + ${b}$.`, lin(3, b), [`Les trois côtés : $x + x + (x + ${b})$.`]];
  return {
    type: "expression", prompt: `${text} Exprime son périmètre sous forme développée et réduite.`, answer: ans, answer_form: "expanded",
    hint: "Le périmètre est la longueur du contour. Additionne tous les côtés, puis réduis.",
    solution_steps: [...steps, `En réduisant : $${ans}$.`],
  };
});

add("prix", ["mise-en-equation", "mise-en-expression"], { "4e": 4, "3e": 2 }, (d) => {
  const k = d.int(2, 6), b = d.int(2, 9), [u, v] = d.pick([["Une pizza", "une boisson"], ["Un livre", "un marque-page"], ["Une entrée au cinéma", "un pop-corn"], ["Un ticket", "un jus de fruits"]] as const);
  const who = d.pick(["menus", "lots"]);
  return {
    type: "expression", prompt: `${u} coûte $x$ € et ${v} ${b} €. Exprime, sous forme développée, le prix de ${k} ${who} « ${u.replace(/^Une? /, "")} + ${v.replace(/^une? /, "")} ».`, answer: lin(k, k * b), answer_form: "expanded",
    hint: "Quel est le prix d'un seul lot ? Multiplie ensuite les deux parties de ce prix.",
    solution_steps: [`Un lot coûte $x + ${b}$ €.`, `$${k}(x + ${b}) = ${k} * x + ${k} * ${b} = ${lin(k, k * b)}$.`],
  };
});

// ───────────── Développer, factoriser ─────────────

add("developper", ["developper", "developpement", "distributivite"], { "5e": 4, "4e": 1, "3e": 1 }, (d, level) => {
  const x = d.pick(LETTERS), k = d.int(2, 9), a = level === "5e" ? 1 : d.int(1, 5), b = level === "5e" ? d.int(1, 9) : d.signed(1, 9);
  return {
    type: "expression", prompt: `Développe : $${k}(${lin(a, b, x)})$`, answer: lin(k * a, k * b, x), answer_form: "expanded",
    hint: `Le nombre ${k} multiplie les deux termes de la parenthèse, pas seulement le premier.`,
    solution_steps: [`$${k} * ${mono(a, x)} ${b < 0 ? "-" : "+"} ${k} * ${Math.abs(b)}$.`, `Le résultat est $${lin(k * a, k * b, x)}$.`],
  };
});

add("developper-qcm", ["developper", "distributivite"], { "5e": 5, "4e": 2 }, (d) => {
  const x = d.pick(LETTERS), [k, a, b] = [d.int(2, 9), d.int(2, 6), d.signed(2, 9)];
  return {
    ...qcm(m(lin(k * a, k * b, x)), [lin(k * a, b, x), lin(a, k * b, x), lin(k * a, k + b, x), lin(k * a, -k * b, x)].map(m)), prompt: `Quelle est la forme développée de $${k}(${lin(a, b, x)})$ ?`,
    hint: "Multiplie chaque terme de la parenthèse par le nombre placé devant.",
    solution_steps: [`$${k} * ${a}${x} = ${k * a}${x}$ et $${k} * ${p(b)} = ${n(k * b)}$.`, `Le résultat est $${lin(k * a, k * b, x)}$.`],
  };
});

add("developper-negatif", ["developper", "developpement", "relatifs"], { "4e": 3, "3e": 2 }, (d) => {
  const [k, a, b] = [-d.int(2, 7), d.int(1, 5), d.signed(1, 9)];
  return {
    type: "expression", prompt: `Développe : $${k}(${lin(a, b)})$`, answer: lin(k * a, k * b), answer_form: "expanded",
    hint: "Le signe « moins » fait partie du nombre qui multiplie. Applique la règle des signes à chaque terme.",
    solution_steps: [`$(${k}) * ${mono(a)} = ${mono(k * a)}$ et $(${k}) * ${p(b)} = ${n(k * b)}$.`, `Le résultat est $${lin(k * a, k * b)}$.`],
  };
});

add("moins-parenthese", ["parentheses", "reduire", "relatifs"], { "4e": 4, "3e": 3 }, (d) => {
  const [c, a, b, e] = [d.int(2, 12), d.int(2, 7), d.signed(1, 9), d.int(0, 7)];
  if (e - a === 0 || c - b === 0) return null;
  return {
    type: "expression", prompt: `Supprime les parenthèses, puis réduis : $${poly([e, "x"], [c, ""])} - (${lin(a, b)})$`, answer: lin(e - a, c - b), answer_form: "expanded",
    hint: "Un signe « moins » devant une parenthèse change le signe de chaque terme qu'elle contient.",
    solution_steps: [`$${poly([e, "x"], [c, ""])} ${poly([-a, "x"]).replace("-", "- ")} ${plus(-b)}$.`, `Les $x$ : $${mono(e - a)}$. Les nombres : $${c} ${plus(-b)} = ${n(c - b)}$.`, `Le résultat est $${lin(e - a, c - b)}$.`],
  };
});

add("developper-deux", ["developper", "developpement", "reduire", "reduction"], { "4e": 5, "3e": 4 }, (d) => {
  const [k, b, l, e] = [d.int(2, 6), d.signed(1, 6), d.signed(2, 6), d.signed(1, 6)], A = k + l, B = k * b + l * e;
  if (A === 0 || B === 0) return null;
  return {
    type: "expression", prompt: `Développe et réduis : $${k}(${lin(1, b)}) ${plus(l)}(${lin(1, e)})$`, answer: lin(A, B), answer_form: "expanded",
    hint: l < 0 ? "Développe chaque parenthèse. Attention au signe « moins » devant la deuxième." : "Développe chaque parenthèse séparément, puis regroupe les termes semblables.",
    solution_steps: [`$${k}(${lin(1, b)}) = ${lin(k, k * b)}$ et $${l}(${lin(1, e)}) = ${lin(l, l * e)}$.`, `Les $x$ : $${mono(A)}$. Les nombres : $${n(k * b)} ${plus(l * e)} = ${n(B)}$.`, `Le résultat est $${lin(A, B)}$.`],
  };
});

add("factoriser", ["factoriser", "factorisation", "facteur-commun"], { "4e": 3, "3e": 1 }, (d) => {
  const k = d.int(2, 9), a = d.int(1, 5), b = d.signed(1, 9);
  if (a !== 1 && Math.abs(b) !== 1 && [2, 3, 5].some((q) => a % q === 0 && b % q === 0)) return null;
  return {
    type: "expression", prompt: `Factorise : $${lin(k * a, k * b)}$`, answer: `${k}(${lin(a, b)})`, answer_form: "factored",
    hint: `Quel nombre se cache à la fois dans ${k * a} et dans ${Math.abs(k * b)} ? Prends le plus grand.`,
    solution_steps: [`$${mono(k * a)} = ${k} * ${mono(a)}$ et $${Math.abs(k * b)} = ${k} * ${Math.abs(b)}$.`, `Le facteur commun est ${k} : $${k}(${lin(a, b)})$.`],
  };
});

add("factoriser-x", ["factoriser", "factorisation", "facteur-commun"], { "4e": 5, "3e": 2 }, (d) => {
  const a = d.int(1, 5), b = d.signed(2, 9);
  if ([2, 3, 5].some((q) => a % q === 0 && b % q === 0)) return null;
  return {
    type: "expression", prompt: `Factorise : $${poly([a, "x^2"], [b, "x"])}$`, answer: `x(${lin(a, b)})`, answer_form: "factored",
    hint: "La lettre x est présente dans les deux termes. Que reste-t-il de chacun quand on la met devant ?",
    solution_steps: [`$${mono(a, "x^2")} = x * ${mono(a)}$ et $${Math.abs(b)}x = x * ${Math.abs(b)}$.`, `Le facteur commun est $x$ : $x(${lin(a, b)})$.`],
  };
});

add("factoriser-complet", ["factorisation", "facteur-commun"], { "3e": 3 }, (d) => {
  const [k, a, b] = [d.int(2, 5), d.int(1, 4), d.signed(1, 7)];
  if ([2, 3, 5].some((q) => a % q === 0 && b % q === 0)) return null;
  return {
    type: "expression", prompt: `Factorise le plus possible : $${poly([k * a, "x^2"], [k * b, "x"])}$`, answer: `${k}x(${lin(a, b)})`, answer_form: "factored",
    hint: "Cherche le facteur commun des nombres, puis celui des lettres. Mets les deux devant la parenthèse.",
    solution_steps: [`Facteur commun : $${k}x$.`, `$${mono(k * a, "x^2")} = ${k}x * ${mono(a)}$ et $${Math.abs(k * b)}x = ${k}x * ${Math.abs(b)}$.`, `Le résultat est $${k}x(${lin(a, b)})$.`],
  };
});

add("double-distributivite", ["developpement", "double-distributivite"], { "3e": 3 }, (d) => {
  const [a, b, c, e] = [d.int(1, 3), d.signed(1, 7), d.int(1, 3), d.signed(1, 7)], mid = a * e + b * c;
  if (mid === 0) return null;
  const right = poly([a * c, "x^2"], [mid, "x"], [b * e, ""]);
  return {
    type: "expression", prompt: `Développe et réduis : $(${lin(a, b)})(${lin(c, e)})$`, answer: right, answer_form: "expanded",
    hint: "Chaque terme de la première parenthèse multiplie chaque terme de la seconde : cela fait quatre produits.",
    solution_steps: [`Les quatre produits : $${mono(a * c, "x^2")}$ ; $${mono(a * e)}$ ; $${mono(b * c)}$ ; $${n(b * e)}$.`, `On regroupe les termes en $x$ : $${poly([a * e, "x"], [b * c, "x"])} = ${mono(mid)}$.`, `Le résultat est $${right}$.`],
  };
});

add("carre-somme", ["developpement", "identite-remarquable", "double-distributivite"], { "3e": 4 }, (d) => {
  const a = d.int(1, 3), b = d.signed(1, 9), right = poly([a * a, "x^2"], [2 * a * b, "x"], [b * b, ""]);
  return {
    type: "expression", prompt: `Développe et réduis : $(${lin(a, b)})^2$`, answer: right, answer_form: "expanded",
    hint: "Le carré d'une parenthèse, c'est cette parenthèse multipliée par elle-même. Combien de produits obtiens-tu ?",
    solution_steps: [`$(${lin(a, b)})^2 = (${lin(a, b)})(${lin(a, b)})$.`, `$${poly([a * a, "x^2"], [a * b, "x"], [a * b, "x"], [b * b, ""])}$.`, `Le résultat est $${right}$.`],
  };
});

add("difference-carres", ["factorisation", "identite-remarquable"], { "3e": 4 }, (d) => {
  const a = d.int(1, 4), b = d.int(2, 9);
  if (b % a === 0 && a > 1) return null;
  const A = mono(a);
  return {
    type: "expression", prompt: `Factorise : $${poly([a * a, "x^2"], [-b * b, ""])}$`, answer: `(${A} - ${b})(${A} + ${b})`, answer_form: "factored",
    hint: "C'est la différence de deux carrés. De quels nombres sont-ils les carrés ?",
    solution_steps: [`$${mono(a * a, "x^2")}$ est le carré de $${A}$, et $${b * b}$ est le carré de $${b}$.`, `$${poly([a * a, "x^2"], [-b * b, ""])} = (${A} - ${b})(${A} + ${b})$.`],
  };
});

add("somme-difference", ["developpement", "identite-remarquable"], { "3e": 3 }, (d) => {
  const a = d.int(1, 5), b = d.int(2, 9), A = mono(a), right = poly([a * a, "x^2"], [-b * b, ""]);
  return {
    ...qcm(m(right), [poly([a * a, "x^2"], [b * b, ""]), poly([a * a, "x^2"], [2 * a * b, "x"], [-b * b, ""]), poly([2 * a, "x"]), poly([a * a, "x^2"], [-2 * b, ""])].map(m)), prompt: `Développe et réduis : $(${A} + ${b})(${A} - ${b})$`,
    hint: "Écris les quatre produits. Que se passe-t-il pour les deux termes en x ?",
    solution_steps: [`$${poly([a * a, "x^2"], [-a * b, "x"], [a * b, "x"], [-b * b, ""])}$.`, `Les termes en $x$ s'annulent : il reste $${right}$.`],
  };
});

add("calcul-astucieux", ["calcul-astucieux", "identite-remarquable"], { "3e": 5 }, (d) => {
  const c = d.pick([20, 30, 40, 50, 60, 80, 100, 200]), e = d.int(1, 3), res = c * c - e * e;
  return {
    type: "numeric", prompt: `Calcule sans poser l'opération : $${c + e} * ${c - e}$`, answer: res,
    hint: `Les deux nombres sont à la même distance de ${c}. Écris l'un comme une somme, l'autre comme une différence.`,
    solution_steps: [`$${c + e} * ${c - e} = (${c} + ${e})(${c} - ${e})$.`, `$${c}^2 - ${e}^2 = ${n(c * c)} - ${e * e} = ${n(res)}$.`],
  };
});

add("developper-reduire-long", ["developpement", "reduction", "identite-remarquable"], { "3e": 5 }, (d) => {
  const a = d.int(1, 6), b = d.int(1, 6), A = 2 * a, B = a * a + b * b;
  return {
    type: "expression", prompt: `Développe et réduis : $(x + ${a})^2 - (x - ${b})(x + ${b})$`, answer: lin(A, B), answer_form: "expanded",
    hint: "Développe les deux morceaux séparément. Garde le second entre parenthèses, à cause du signe « moins » devant.",
    solution_steps: [`$(x + ${a})^2 = ${poly([1, "x^2"], [2 * a, "x"], [a * a, ""])}$ et $(x - ${b})(x + ${b}) = x^2 - ${b * b}$.`, `$${poly([1, "x^2"], [2 * a, "x"], [a * a, ""])} - (x^2 - ${b * b}) = ${poly([1, "x^2"], [2 * a, "x"], [a * a, ""], [-1, "x^2"], [b * b, ""])}$.`, `Il reste $${lin(A, B)}$.`],
  };
});

// ───────────── Équations (la même opération aux deux membres) ─────────────

const solution = (d: Dice, wide = false): number => (wide ? d.signed(1, 12) : d.signed(1, 9));

add("equation-somme", ["equations", "equation"], { "4e": 1, "3e": 1 }, (d) => {
  const b = d.signed(2, 15), x = solution(d, true), c = x + b;
  return {
    type: "numeric", prompt: `Résous l'équation : $x ${plus(b)} = ${n(c)}$`, answer: x,
    hint: `Tu veux garder x tout seul. Quel terme dois-tu faire disparaître, et avec quelle opération ?`,
    solution_steps: [`Le terme à supprimer est ${circled(b)} : ${opp(b)}.`, `$x = ${n(c)} ${plus(-b)}$, donc $x = ${n(x)}$.`, `Vérification : $${n(x)} ${plus(b)} = ${n(c)}$.`],
  };
});

add("equation-produit", ["equations", "equation"], { "4e": 1, "3e": 1 }, (d) => {
  const a = d.signed(2, 9), x = solution(d);
  if (a > 0 && x > 0 && a > 7) return null;
  return {
    type: "numeric", prompt: `Résous l'équation : $${mono(a)} = ${n(a * x)}$`, answer: x,
    hint: "x est multiplié par un nombre. Quelle est l'opération contraire d'une multiplication ?",
    solution_steps: [divide(a, a * x), `$x = ${n(a * x)} : ${p(a)}$, donc $x = ${n(x)}$.`],
  };
});

add("equation-quotient", ["equations", "equation"], { "4e": 2, "3e": 2 }, (d) => {
  const a = d.int(2, 9), q = solution(d);
  return {
    type: "numeric", prompt: `Résous l'équation : $x/${a} = ${n(q)}$`, answer: a * q,
    hint: `x est divisé par ${a}. Quelle opération annule une division ?`,
    solution_steps: [`On multiplie les deux membres par ${a}.`, `$x = ${n(q)} * ${a}$, donc $x = ${n(a * q)}$.`],
  };
});

add("equation-deux-etapes", ["equations", "equation"], { "4e": 2, "3e": 2 }, (d) => {
  const a = d.int(2, 9), b = d.signed(1, 15), x = d.int(1, 9), c = a * x + b;
  return {
    type: "numeric", prompt: `Résous l'équation : $${lin(a, b)} = ${n(c)}$`, answer: x,
    hint: "Commence par supprimer le nombre seul du côté de x. Il restera une division à faire.",
    solution_steps: [`On supprime ${circled(b)} : ${opp(b)}.`, divide(a, c - b), `$x = ${n(x)}$. Vérification : $${a} * ${p(x)} ${plus(b)} = ${n(c)}$.`],
  };
});

add("equation-deux-etapes-negatif", ["equations", "equation", "relatifs"], { "4e": 3, "3e": 3 }, (d) => {
  const a = d.signed(2, 9), b = d.signed(1, 15), x = a > 0 ? -d.int(1, 9) : d.signed(1, 9), c = a * x + b;
  return {
    type: "numeric", prompt: `Résous l'équation : $${a < 0 && b > 0 && d.chance(0.5) ? poly([b, ""], [a, "x"]) : lin(a, b)} = ${n(c)}$`, answer: x,
    hint: "Une étape à la fois : d'abord le nombre seul, ensuite le nombre qui multiplie x. Garde bien les signes.",
    solution_steps: [`On supprime ${circled(b)} : ${opp(b)}.`, divide(a, c - b), `$x = ${n(x)}$. Vérification : $${n(a)} * ${p(x)} ${plus(b)} = ${n(c)}$.`],
  };
});

add("equation-deux-membres", ["equations", "equation"], { "4e": 4, "3e": 3 }, (d) => {
  const c = d.int(1, 6), a = c + d.int(2, 6), b = d.signed(1, 12), x = d.signed(1, 8), e = (a - c) * x + b;
  if (e === 0) return null;
  return {
    type: "numeric", prompt: `Résous l'équation : $${lin(a, b)} = ${lin(c, e)}$`, answer: x,
    hint: "Il y a des x des deux côtés. Range d'abord toutes les lettres dans le même membre.",
    solution_steps: [`On supprime ${circled(c, "x")} à droite : on enlève $${mono(c)}$ aux deux membres. $${lin(a - c, b)} = ${n(e)}$.`, `On supprime ${circled(b)} : ${opp(b)}.`, divide(a - c, e - b), `$x = ${n(x)}$. Vérification : les deux membres valent ${m(a * x + b)}.`],
  };
});

add("equation-deux-membres-b", ["equations", "equation", "relatifs"], { "4e": 5, "3e": 4 }, (d) => {
  const a = d.int(1, 6), c = a + d.int(2, 5), b = d.signed(1, 12), x = d.signed(1, 9), e = (a - c) * x + b;
  if (e === 0) return null;
  // ax + b = cx + e avec c > a : on garde les x à droite
  return {
    type: "numeric", prompt: `Résous l'équation : $${lin(a, b)} = ${lin(c, e)}$`, answer: x,
    hint: "Dans quel membre y a-t-il le plus de x ? Garde les lettres de ce côté-là, les calculs seront plus simples.",
    solution_steps: [`On enlève $${mono(a)}$ aux deux membres : $${n(b)} = ${lin(c - a, e)}$.`, `On supprime ${circled(e)} : ${opp(e)}. $${n(b - e)} = ${mono(c - a)}$.`, `On divise les deux membres par ${c - a} : $x = ${n(x)}$.`, `Vérification : les deux membres valent ${m(a * x + b)}.`],
  };
});

add("equation-parenthese", ["equations", "equation", "developper"], { "4e": 5, "3e": 3 }, (d) => {
  const k = d.int(2, 6), b = d.signed(1, 8), x = d.signed(1, 9), c = k * (x + b);
  if (c === 0) return null;
  return {
    type: "numeric", prompt: `Résous l'équation : $${k}(${lin(1, b)}) = ${n(c)}$`, answer: x,
    hint: "Développe d'abord le membre de gauche. Tu retrouves ensuite une équation que tu connais.",
    solution_steps: [`On développe : $${lin(k, k * b)} = ${n(c)}$.`, `On supprime ${circled(k * b)} : ${opp(k * b)}.`, divide(k, k * x), `$x = ${n(x)}$.`],
  };
});

add("equation-parenthese-double", ["equations", "equation", "developper"], { "3e": 4 }, (d) => {
  const k = d.int(2, 6), c = d.int(1, 7), b = d.signed(1, 8), x = d.signed(1, 9), e = (k - c) * x + k * b;
  if (k <= c || e === 0) return null;
  return {
    type: "numeric", prompt: `Résous l'équation : $${k}(${lin(1, b)}) = ${lin(c, e)}$`, answer: x,
    hint: "Commence par développer. Range ensuite les lettres d'un côté et les nombres de l'autre.",
    solution_steps: [`On développe : $${lin(k, k * b)} = ${lin(c, e)}$.`, `On enlève $${mono(c)}$ aux deux membres : $${lin(k - c, k * b)} = ${n(e)}$.`, ...(k - c === 1 ? [`On supprime ${circled(k * b)} : $x = ${n(x)}$.`] : [`On supprime ${circled(k * b)} : $${mono(k - c)} = ${n(e - k * b)}$.`, `On divise les deux membres par ${k - c} : $x = ${n(x)}$.`])],
  };
});

add("equation-carre", ["equation", "carre"], { "3e": 2 }, (d) => {
  const a = d.int(3, 12);
  return {
    ...qcm(`$${a}$ et $-${a}$`, [`$${a}$ seulement`, `$${(a * a) / 2}$`.replace(".", ","), `$${a * a}$ et $-${a * a}$`]), prompt: `Quelles sont les solutions de l'équation $x^2 = ${a * a}$ ?`,
    hint: "Quels nombres, multipliés par eux-mêmes, donnent ce résultat ? Pense aussi aux nombres négatifs.",
    solution_steps: [`$${a}^2 = ${a * a}$ et $(-${a})^2 = ${a * a}$.`, `L'équation a deux solutions : $${a}$ et $-${a}$.`],
  };
});

add("equation-produit-nul", ["equation-produit", "equation"], { "3e": 4 }, (d) => {
  const a = d.int(2, 4), x1 = d.signed(1, 7), x2 = d.signed(1, 9);
  if (x1 === x2 || x1 === -x2) return null;
  const w = (u: number, v: number) => `$${n(u)}$ et $${n(v)}$`;
  return {
    ...qcm(w(x1, x2), [w(-x1, -x2), w(-a * x1, -x2), w(x1, -x2), w(-x1, x2)]), prompt: `Quelles sont les solutions de l'équation $(${lin(a, -a * x1)})(${lin(1, -x2)}) = 0$ ?`,
    hint: "Un produit est nul quand l'un de ses facteurs est nul. Tu as donc deux petites équations à résoudre.",
    solution_steps: [`$${lin(a, -a * x1)} = 0$ donne $${mono(a)} = ${n(a * x1)}$, donc $x = ${n(x1)}$.`, `$${lin(1, -x2)} = 0$ donne $x = ${n(x2)}$.`],
  };
});

add("mise-en-equation", ["mise-en-equation"], { "4e": 3, "3e": 2 }, (d) => {
  const k = d.int(2, 6), b = d.int(2, 9), x = d.int(1, 9), tot = k * x + b, [u, us, v] = d.pick([["stylo", "stylos", "un cahier"], ["croissant", "croissants", "un jus"], ["ticket", "tickets", "un plan"], ["bracelet", "bracelets", "une bague"]] as const);
  const eq = (a: string) => `$${a}$`;
  return {
    ...qcm(eq(`${k}x + ${b} = ${tot}`), [eq(`${k}(x + ${b}) = ${tot}`), eq(`x + ${k} + ${b} = ${tot}`), eq(`${k}x = ${tot} + ${b}`)]), prompt: `Un ${u} coûte $x$ €. On achète ${k} ${us} et ${v} à ${b} €, pour ${tot} € en tout. Quelle équation traduit cette situation ?`,
    hint: `Écris d'abord le prix des ${k} ${us}. Qu'ajoutes-tu ensuite ?`,
    solution_steps: [`Les ${us} coûtent $${k}x$ €.`, `Avec ${v}, on paie $${k}x + ${b}$ € : l'équation est $${k}x + ${b} = ${tot}$.`],
  };
});

add("probleme-age", ["mise-en-equation", "probleme", "equations"], { "4e": 5, "3e": 4 }, (d) => {
  const k = d.int(2, 4), x = d.int(8, 15), tot = (k + 1) * x, [w, who] = d.pick([["le double", "Sa cousine"], ["le triple", "Sa mère"], ["le quadruple", "Sa grand-mère"]].map((v, i) => [v[0]!, v[1]!, i + 2] as const).filter((v) => v[2] === k)) as readonly [string, string, number];
  const name = d.pick(["Léa", "Inès", "Jade", "Zoé"]);
  return {
    type: "numeric", prompt: `${name} a $x$ ans. ${who} a ${w} de son âge. À elles deux, elles ont ${tot} ans. Quel âge a ${name} ?`, answer: x, unit: "ans",
    hint: "Écris les deux âges avec la lettre x. Que vaut leur somme ?",
    solution_steps: [`Les deux âges sont $x$ et $${k}x$ : $x + ${k}x = ${tot}$.`, `$${k + 1}x = ${tot}$ : on divise les deux membres par ${k + 1}.`, `$x = ${x}$ : ${name} a ${x} ans.`],
  };
});

add("probleme-rectangle", ["mise-en-equation", "probleme", "perimetre"], { "4e": 5, "3e": 5 }, (d) => {
  const x = d.int(3, 14), b = d.int(2, 9), P = 4 * x + 2 * b;
  return {
    type: "numeric", prompt: `Un rectangle a pour largeur $x$ cm et pour longueur $x + ${b}$ cm. Son périmètre vaut ${P} cm. Combien vaut $x$ ?`, answer: x,
    hint: "Exprime le contour complet du rectangle avec x. Tu obtiens une équation.",
    solution_steps: [`Le périmètre est $${lin(4, 2 * b)}$, donc $${lin(4, 2 * b)} = ${P}$.`, `On supprime ${circled(2 * b)} : $4x = ${P - 2 * b}$.`, `On divise les deux membres par 4 : $x = ${x}$.`],
  };
});

add("consecutifs", ["mise-en-equation", "probleme"], { "3e": 4 }, (d) => {
  const k = d.int(5, 60), tot = 3 * k + 3;
  return {
    type: "numeric", prompt: `La somme de trois entiers consécutifs vaut ${tot}. Quel est le plus petit des trois ?`, answer: k,
    hint: "Appelle n le plus petit. Comment écris-tu les deux suivants ?",
    solution_steps: [`$n + (n + 1) + (n + 2) = ${tot}$, c'est-à-dire $3n + 3 = ${tot}$.`, `On supprime « + 3 » : $3n = ${3 * k}$. On divise par 3 : $n = ${k}$.`, `Vérification : $${k} + ${k + 1} + ${k + 2} = ${tot}$.`],
  };
});

add("deux-tarifs", ["mise-en-equation", "probleme"], { "3e": 5 }, (d) => {
  const a = d.int(2, 6), c = a + d.int(1, 4), x = d.int(3, 15), diff = (c - a) * x, e = d.int(0, 3) * 5, b = e + diff;
  const [place, unit] = d.pick([["salles d'escalade", "séances"], ["piscines", "entrées"], ["cinémas", "séances"], ["salles de jeux", "parties"]] as const);
  return {
    type: "numeric", prompt: `Deux ${place} : la première demande ${b} € d'inscription puis ${a} € par ${unit.slice(0, -1)} ; la seconde ${e ? `${e} € d'inscription puis` : ""} ${c} € par ${unit.slice(0, -1)}. Pour combien ${/^[aeéiou]/.test(unit) ? "d'" : "de "}${unit} paie-t-on le même prix ?`.replace(/ {2,}/g, " ").replace("la seconde " + c, "la seconde seulement " + c), answer: x,
    hint: `Appelle x le nombre ${/^[aeéiou]/.test(unit) ? "d'" : "de "}${unit}. Écris les deux prix, puis cherche quand ils sont égaux.`,
    solution_steps: [`$${lin(a, b)} = ${lin(c, e)}$.`, `On enlève $${mono(a)}$ aux deux membres : $${b} = ${lin(c - a, e)}$.`, ...(e ? [`On supprime ${circled(e)} : $${diff} = ${mono(c - a)}$.`] : []), `$x = ${x}$ : le prix est le même pour ${x} ${unit}, soit ${a * x + b} €.`],
  };
});
