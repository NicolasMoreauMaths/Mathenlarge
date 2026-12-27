// Modèles « Fractions » : égalités, simplification, opérations, fraction d'une quantité.

import { define, frac, gcd, lcm, m, n, qcm, r, rawFrac } from "./kit.ts";
import type { Dice } from "./kit.ts";

const { models, add } = define("fractions");
export const fractions = models;

/** Fraction irréductible tirée au hasard, strictement comprise entre 0 et `max`, avec un dénominateur de la liste. */
function proper(d: Dice, dens: readonly number[], max = 1): [number, number] {
  for (;;) {
    const b = d.pick(dens), a = d.int(1, Math.max(1, Math.ceil(b * max) - 1));
    if (gcd(a, b) === 1 && a < b * max) return [a, b];
  }
}
const SMALL = [2, 3, 4, 5, 6, 7, 8, 9] as const;
/** Écriture d'une fraction signée dans un calcul : 3/4 ou (-3/4) */
const pf = (a: number, b: number): string => (a < 0 ? `(${rawFrac(a, b)})` : rawFrac(a, b));
const PERSON = ["Léa", "Tom", "Inès", "Noé", "Jade", "Sami", "Lina", "Adam"] as const;
/** « irréductible » n'est demandé que si la fraction obtenue peut se simplifier : sinon l'énoncé donnerait un faux indice */
const IRR = "sous forme de fraction irréductible";

// ───────────── Égalités, simplification ─────────────

add("fraction-egale", ["egalite", "fraction-quotient"], { "5e": 1 }, (d) => {
  const [a, b] = proper(d, [2, 3, 4, 5, 6, 7]), k = d.int(2, 9), top = d.chance(0.5);
  return {
    type: "numeric", prompt: top ? `Quel nombre remplace le « ? » : $${a}/${b} = ?/${b * k}$` : `Quel nombre remplace le « ? » : $${a}/${b} = ${a * k}/?$`, answer: top ? a * k : b * k,
    hint: `Compare les deux ${top ? "dénominateurs" : "numérateurs"} : par combien a-t-on multiplié ? On fait la même chose de l'autre côté de la barre.`,
    solution_steps: [`${top ? `$${b} * ${k} = ${b * k}$` : `$${a} * ${k} = ${a * k}$`} : on a multiplié par ${k}.`, `On multiplie aussi le ${top ? "numérateur" : "dénominateur"} par ${k} : $${top ? a : b} * ${k} = ${top ? a * k : b * k}$.`],
  };
});

add("fraction-egale-qcm", ["egalite"], { "5e": 2 }, (d) => {
  const [a, b] = proper(d, [3, 4, 5, 6, 7, 8]), k = d.int(2, 6);
  return {
    ...qcm(m(rawFrac(a * k, b * k)), [rawFrac(a + k, b + k), rawFrac(a * k, b), rawFrac(a * k, b * (k + 1)), rawFrac(b * k, a * k)].map(m)), prompt: `Quelle fraction est égale à $${a}/${b}$ ?`,
    hint: "Une fraction ne change pas si on multiplie son numérateur et son dénominateur par le même nombre.",
    solution_steps: [`On multiplie en haut et en bas par ${k}.`, `$${a}/${b} = (${a} * ${k})/(${b} * ${k}) = ${a * k}/${b * k}$.`],
  };
});

add("simplifier", ["simplification"], { "5e": 3, "4e": 2, "3e": 1 }, (d, level) => {
  const [a, b] = proper(d, SMALL), k = level === "5e" ? d.pick([2, 3, 4, 5, 6, 10, 12]) : d.pick([4, 6, 9, 10, 12, 14, 15]);
  if (a * k < 6) return null;
  return {
    type: "numeric", prompt: `Écris $${a * k}/${b * k}$ ${IRR}.`, answer: frac(a, b), answer_form: "irreducible",
    hint: "Cherche un nombre qui divise à la fois le numérateur et le dénominateur. Recommence tant que c'est possible.",
    solution_steps: [`${a * k} et ${b * k} sont tous les deux divisibles par ${k}.`, `$${a * k}/${b * k} = (${a * k} : ${k})/(${b * k} : ${k}) = ${a}/${b}$.`, `${a} et ${b} n'ont pas de diviseur commun autre que 1 : la fraction est irréductible.`],
  };
});

add("irreductible-qcm", ["simplification"], { "4e": 3, "3e": 1 }, (d) => {
  const good = proper(d, [7, 8, 9, 11, 13, 14, 15, 16, 21, 25, 28]);
  const bad = [2, 3, 5, 7].map((k): [number, number] => { const [a, b] = proper(d, [3, 4, 5, 6, 7]); return [a * k, b * k]; });
  const wrongs = d.mix(bad);
  const q = qcm(m(rawFrac(...good)), wrongs.map((x) => m(rawFrac(...x))));
  if (!q || good[0] < 3) return null;
  return {
    ...q, prompt: "Laquelle de ces fractions est irréductible ?",
    hint: "Pour chaque fraction, cherche un diviseur commun : 2, 3, 5 ou 7. Laquelle n'en a pas ?",
    solution_steps: [`${wrongs.slice(0, 3).map(([a, b]) => `$${a}/${b} = ${frac(a, b)}$`).join(", ")} : elles se simplifient.`, `${good[0]} et ${good[1]} n'ont pas de diviseur commun autre que 1 : $${rawFrac(...good)}$ est irréductible.`],
  };
});

add("ecriture-decimale", ["fraction-quotient", "ecriture-decimale"], { "5e": 1, "3e": 1 }, (d) => {
  const [a, b] = d.pick([[1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [7, 2], [9, 2], [5, 4], [7, 5], [3, 10], [7, 4], [3, 2], [6, 5], [11, 2], [9, 4]] as const), v = r(a / b);
  return {
    type: "numeric", prompt: `Quel nombre décimal est égal à $${a}/${b}$ ?`, answer: v, answer_form: "decimal",
    hint: "Une fraction est un quotient : c'est le résultat d'une division. Laquelle ?",
    solution_steps: [`$${a}/${b}$ est le quotient de ${a} par ${b}.`, `$${a} : ${b} = ${n(v)}$ car $${n(v)} * ${b} = ${a}$.`],
  };
});

add("quotient-manquant", ["fraction-quotient"], { "5e": 2 }, (d) => {
  const [a, b] = proper(d, [3, 4, 5, 6, 7, 8, 9], 2);
  if (a === 1) return null;
  return {
    type: "numeric", prompt: `Quel nombre, multiplié par ${b}, donne ${a} ? Réponds par une fraction.`, answer: rawFrac(a, b),
    hint: "C'est la définition d'un quotient. Quel nombre vas-tu écrire en haut, et lequel en bas ?",
    solution_steps: [`Le nombre qui, multiplié par ${b}, donne ${a} est le quotient de ${a} par ${b}.`, `On le note $${a}/${b}$ : $${a}/${b} * ${b} = ${a}$.`],
  };
});

add("comparer-a-un", ["comparaison"], { "5e": 2 }, (d) => {
  const [a, b] = proper(d, [4, 5, 6, 7, 8, 9], 2);
  if (a <= b) return null;
  const w = [proper(d, [5, 6, 7]), proper(d, [8, 9]), proper(d, [3, 4, 10, 11])].map((x) => m(rawFrac(...x)));
  return {
    ...qcm(m(rawFrac(a, b)), w), prompt: "Laquelle de ces fractions est supérieure à 1 ?",
    hint: "Compare le numérateur et le dénominateur de chaque fraction.",
    solution_steps: ["Une fraction est supérieure à 1 quand son numérateur est plus grand que son dénominateur.", `$${a} > ${b}$, donc $${a}/${b} > 1$.`],
  };
});

add("comparer", ["comparaison"], { "5e": 2, "3e": 3 }, (d, level) => {
  const b = d.pick([3, 4, 5, 6]), k = d.pick([2, 3, 4]), D = b * k, a = d.int(1, b - 1), c = d.int(1, D - 1);
  const diff = a * k - c;
  if (Math.abs(diff) > (level === "3e" ? 1 : 2) || gcd(a, b) > 1 || gcd(c, D) > 1) return null;
  const w = (o: string) => `$${a}/${b} ${o} ${c}/${D}$`;
  return {
    ...qcm(w(diff > 0 ? ">" : "<"), [w(diff > 0 ? "<" : ">"), w("="), "On ne peut pas les comparer"]), prompt: `Compare $${a}/${b}$ et $${c}/${D}$.`,
    hint: "Écris les deux fractions avec le même dénominateur. Ensuite, regarde les numérateurs.",
    solution_steps: [`$${a}/${b} = ${a * k}/${D}$.`, `$${a * k} ${diff > 0 ? ">" : "<"} ${c}$, donc ${w(diff > 0 ? ">" : "<")}.`],
  };
});

add("ranger", ["comparaison"], { "5e": 3 }, (d) => {
  const D = d.pick([8, 12, 10, 6]), nums = d.ints(3, 1, D - 1).sort((a, b) => a - b), f = nums.map((x) => frac(x, D));
  if (nums.filter((x) => gcd(x, D) > 1).length < 1) return null;
  const row = (o: number[]) => `$${o.map((i) => f[i]).join(" < ")}$`;
  return {
    ...qcm(row([0, 1, 2]), [row([2, 1, 0]), row([1, 0, 2]), row([0, 2, 1])]), prompt: `Range dans l'ordre croissant : ${d.mix(f).map((x) => `$${x}$`).join(" ; ")}.`,
    hint: `Écris les trois fractions avec le dénominateur ${D}.`,
    solution_steps: [`${nums.map((x, i) => (f[i] === rawFrac(x, D) ? `$${f[i]}$` : `$${f[i]} = ${x}/${D}$`)).join(" ; ")}.`, `$${nums.join(" < ")}$, donc ${row([0, 1, 2])}.`],
  };
});

// ───────────── Additions et soustractions ─────────────

add("somme-meme-denominateur", ["addition"], { "5e": 1 }, (d) => {
  const b = d.pick([5, 7, 9, 11, 13]), minus = d.chance(0.5), a = d.int(2, b + 3), c = d.int(1, b - 1), res = minus ? a - c : a + c;
  if (res <= 0 || gcd(res, b) > 1) return null;
  return {
    type: "numeric", prompt: `Calcule : $${a}/${b} ${minus ? "-" : "+"} ${c}/${b}$`, answer: rawFrac(res, b),
    hint: "Les deux fractions ont le même dénominateur : que devient-il ? Occupe-toi des numérateurs.",
    solution_steps: [`On garde le dénominateur ${b}.`, `$${a} ${minus ? "-" : "+"} ${c} = ${res}$, donc le résultat est $${res}/${b}$.`],
  };
});

add("somme-multiple", ["addition", "denominateur-commun"], { "5e": 3, "4e": 1, "3e": 1 }, (d) => {
  const [a, b] = proper(d, [2, 3, 4, 5]), k = d.pick([2, 3, 4]), D = b * k, c = d.int(1, D - 1), minus = d.chance(0.45);
  const res = minus ? a * k - c : a * k + c;
  if (gcd(c, D) > 1 || res <= 0 || D > 20) return null;
  const right = frac(res, D);
  return {
    type: "numeric", prompt: `Calcule${gcd(res, D) > 1 ? " et donne le résultat " + IRR : ""} : $${a}/${b} ${minus ? "-" : "+"} ${c}/${D}$`, answer: right, ...(gcd(res, D) > 1 ? { answer_form: "irreducible" as const } : {}),
    hint: `Il faut le même dénominateur : ${D} est un multiple de ${b}. Transforme la première fraction.`,
    solution_steps: [`$${a}/${b} = ${a * k}/${D}$.`, `$${a * k}/${D} ${minus ? "-" : "+"} ${c}/${D} = ${res}/${D}$.`, ...(right !== rawFrac(res, D) ? [`On simplifie : $${res}/${D} = ${right}$.`] : [])],
  };
});

add("somme", ["addition", "denominateur-commun"], { "4e": 3, "3e": 3 }, (d, level) => {
  const [a, b] = proper(d, [2, 3, 4, 5, 6]), [c, e] = proper(d, level === "4e" ? [3, 4, 5, 6] : [4, 6, 8, 9, 10, 15]), minus = d.chance(0.5), D = lcm(b, e);
  const x = a * (D / b), y = c * (D / e), res = minus ? x - y : x + y;
  if (b === e || D === b || D === e || D > 60 || res === 0) return null;
  return {
    type: "numeric", prompt: `Calcule et donne le résultat ${IRR} : $${a}/${b} ${minus ? "-" : "+"} ${c}/${e}$`, answer: frac(res, D), answer_form: "irreducible",
    hint: `Cherche un multiple commun à ${b} et ${e} : ce sera le dénominateur des deux fractions.`,
    solution_steps: [`Dénominateur commun : ${D}. $${a}/${b} = ${x}/${D}$ et $${c}/${e} = ${y}/${D}$.`, `$${x}/${D} ${minus ? "-" : "+"} ${y}/${D} = ${frac(res, D) === rawFrac(res, D) ? `${res}/${D}` : `${res}/${D} = ${frac(res, D)}`}$.`],
  };
});

add("somme-qcm", ["addition", "denominateur-commun"], { "4e": 2, "3e": 2 }, (d) => {
  const [a, b] = proper(d, [2, 3, 4, 5]), [c, e] = proper(d, [2, 3, 4, 5, 6]), minus = d.chance(0.4), D = lcm(b, e);
  const x = a * (D / b), y = c * (D / e), res = minus ? x - y : x + y;
  if (b === e || res <= 0) return null;
  const naive = minus ? (a - c > 0 && b - e > 0 ? rawFrac(a - c, b - e) : rawFrac(a * c, D)) : rawFrac(a + c, b + e);
  return {
    ...qcm(m(frac(res, D)), [naive, frac(a + c, D), frac(minus ? x + y : Math.abs(x - y) || 1, D), frac(res + 1, D), rawFrac(a * c, b * e)].map(m)), prompt: `Calcule : $${a}/${b} ${minus ? "-" : "+"} ${c}/${e}$`,
    hint: "On n'additionne jamais les dénominateurs. Écris d'abord les deux fractions avec le même.",
    solution_steps: [`Dénominateur commun : ${D}. $${a}/${b} = ${frac(x, D) === rawFrac(x, D) || b === D ? rawFrac(x, D) : rawFrac(x, D)}$ et $${c}/${e} = ${rawFrac(y, D)}$.`, `$${x}/${D} ${minus ? "-" : "+"} ${y}/${D} = ${res}/${D}$${frac(res, D) !== rawFrac(res, D) ? `, soit $${frac(res, D)}$` : ""}.`],
  };
});

add("entier-moins-fraction", ["soustraction"], { "5e": 4, "4e": 3, "3e": 2 }, (d) => {
  const k = d.int(1, 4), [a, b] = proper(d, SMALL, 2);
  const minus = d.chance(0.75), res = minus ? k * b - a : k * b + a;
  if (res <= 0) return null;
  return {
    type: "numeric", prompt: `Calcule et donne le résultat sous forme de fraction : $${k} ${minus ? "-" : "+"} ${a}/${b}$`, answer: frac(res, b),
    hint: `Écris l'entier ${k} comme une fraction de dénominateur ${b}.`,
    solution_steps: [`$${k} = ${k * b}/${b}$.`, `$${k * b}/${b} ${minus ? "-" : "+"} ${a}/${b} = ${res}/${b}$.`],
  };
});

add("trois-termes", ["addition", "soustraction"], { "5e": 5, "4e": 4 }, (d) => {
  const D = d.pick([6, 8, 12, 10]), ds = [2, 3, 4, 5, 6].filter((x) => D % x === 0), [a, b] = proper(d, ds), [c, e] = proper(d, ds), g = d.int(1, D - 1);
  const x = a * (D / b), y = c * (D / e), res = x + y - g;
  if (b === e || res <= 0 || gcd(g, D) > 1) return null;
  return {
    type: "numeric", prompt: `Calcule et donne le résultat ${IRR} : $${a}/${b} + ${c}/${e} - ${g}/${D}$`, answer: frac(res, D), answer_form: "irreducible",
    hint: `Écris les trois fractions avec le dénominateur ${D}, puis calcule de gauche à droite.`,
    solution_steps: [`$${a}/${b} = ${x}/${D}$ et $${c}/${e} = ${y}/${D}$.`, `$${x}/${D} + ${y}/${D} - ${g}/${D} = ${res}/${D}$.`, ...(frac(res, D) !== rawFrac(res, D) ? [`On simplifie : $${res}/${D} = ${frac(res, D)}$.`] : [])],
  };
});

add("terme-manquant", ["addition", "soustraction"], { "5e": 5, "3e": 5 }, (d, level) => {
  const [a, b] = proper(d, [2, 3, 4, 5]), [c, e] = proper(d, [4, 6, 8, 10, 12], 2), D = lcm(b, e), x = a * (D / b), y = c * (D / e), res = y - x;
  if (res <= 0 || b === e || D > 24 || (level === "5e" && D !== e)) return null;
  return {
    type: "numeric", prompt: `Quel nombre faut-il ajouter à $${a}/${b}$ pour obtenir $${c}/${e}$ ? Réponds par une fraction.`, answer: frac(res, D),
    hint: "Compare les deux fractions avec le même dénominateur. Combien manque-t-il à la première ?",
    solution_steps: [`On cherche $${c}/${e} - ${a}/${b}$.`, `Avec le dénominateur ${D} : $${y}/${D} - ${x}/${D} = ${res}/${D}$${frac(res, D) !== rawFrac(res, D) ? `, soit $${frac(res, D)}$` : ""}.`],
  };
});

// ───────────── Multiplications, inverses, divisions ─────────────

add("produit-simple", ["multiplication"], { "4e": 1, "3e": 1 }, (d) => {
  const [a, b] = proper(d, SMALL), [c, e] = proper(d, SMALL);
  if (gcd(a * c, b * e) > 1 || a * c === 1) return null;
  return {
    type: "numeric", prompt: `Calcule : $${a}/${b} * ${c}/${e}$`, answer: rawFrac(a * c, b * e),
    hint: "Pour multiplier, pas besoin du même dénominateur. Que fais-tu des numérateurs ? et des dénominateurs ?",
    solution_steps: ["On multiplie les numérateurs entre eux et les dénominateurs entre eux.", `$(${a} * ${c})/(${b} * ${e}) = ${a * c}/${b * e}$.`],
  };
});

add("produit-relatifs", ["multiplication", "relatifs"], { "4e": 3, "3e": 2 }, (d) => {
  const [a0, b] = proper(d, SMALL), [c0, e] = proper(d, SMALL), [u, v] = d.pick([[-1, 1], [1, -1], [-1, -1]] as const), a = a0 * u, c = c0 * v;
  if (gcd(a * c, b * e) === 1) return null;
  return {
    type: "numeric", prompt: `Calcule et donne le résultat ${IRR} : $${pf(a, b)} * ${pf(c, e)}$`, answer: frac(a * c, b * e), answer_form: "irreducible",
    hint: "Trouve d'abord le signe. Avant de multiplier, cherche ce qui peut se simplifier.",
    solution_steps: [`${u * v < 0 ? "Un seul signe « − » : le résultat est négatif" : "Deux signes « − » : le résultat est positif"}.`, `$(${a0} * ${c0})/(${b} * ${e}) = ${a0 * c0}/${b * e} = ${frac(a0 * c0, b * e)}$.`, `Le résultat est $${frac(a * c, b * e)}$.`],
  };
});

add("produit-simplifier", ["multiplication", "simplification"], { "4e": 4, "3e": 2 }, (d) => {
  const [a, b] = proper(d, [4, 5, 6, 7, 8, 9, 10], 2), [c, e] = proper(d, [3, 4, 6, 8, 9, 10, 14, 15], 2), g = gcd(a * c, b * e);
  if (g < 4 || frac(a * c, b * e).length < 3) return null;
  return {
    type: "numeric", prompt: `Calcule et donne le résultat ${IRR} : $${a}/${b} * ${c}/${e}$`, answer: frac(a * c, b * e), answer_form: "irreducible",
    hint: "Décompose les quatre nombres. Quels facteurs se trouvent à la fois en haut et en bas ?",
    solution_steps: [`$(${a} * ${c})/(${b} * ${e}) = ${a * c}/${b * e}$.`, `On simplifie par ${g} : $${a * c}/${b * e} = ${frac(a * c, b * e)}$.`],
  };
});

add("entier-fois-fraction", ["multiplication"], { "4e": 1, "3e": 1 }, (d) => {
  const k = d.int(2, 7), [a, b] = proper(d, [5, 7, 8, 9, 11]);
  if (gcd(k * a, b) > 1) return null;
  return {
    ...qcm(m(rawFrac(k * a, b)), [rawFrac(a, k * b), rawFrac(k * a, k * b), rawFrac(k + a, b), rawFrac(k, a * b)].map(m)), prompt: `Calcule : $${k} * ${a}/${b}$`,
    hint: `Tu prends ${k} fois ${a} parts. La taille des parts change-t-elle ?`,
    solution_steps: [`$${k} = ${k}/1$, donc $${k} * ${a}/${b} = (${k} * ${a})/(1 * ${b})$.`, `Le résultat est $${k * a}/${b}$.`],
  };
});

add("inverse", ["inverse"], { "4e": 1, "3e": 1 }, (d) => {
  const [a, b] = proper(d, SMALL, 2), sg = d.chance(0.3) ? -1 : 1, right = frac(sg * b, a);
  if (a === b) return null;
  return {
    ...qcm(m(right), [frac(-sg * a, b), frac(-sg * b, a), frac(sg * a, b), rawFrac(1, a * b)].map(m)), prompt: `Quel est l'inverse de $${frac(sg * a, b)}$ ?`,
    hint: "Un nombre multiplié par son inverse donne 1. Attention, l'inverse n'est pas l'opposé.",
    solution_steps: ["Pour trouver l'inverse d'une fraction, on échange le numérateur et le dénominateur. Le signe ne change pas.", `$${sg < 0 ? `(-${a}/${b}) * (${right})` : `${a}/${b} * ${b}/${a}`} = 1$ : l'inverse est $${right}$.`],
  };
});

add("diviser-revient", ["inverse", "division"], { "4e": 1 }, (d) => {
  const [a, b] = proper(d, SMALL);
  return {
    ...qcm(m(frac(b, a)), [rawFrac(a, b), frac(-a, b), rawFrac(1, b), `${b}/${a + b}`].map(m)), prompt: `Diviser par $${a}/${b}$ revient à multiplier par…`,
    hint: "Diviser par un nombre, c'est multiplier par son inverse.",
    solution_steps: [`L'inverse de $${a}/${b}$ est $${frac(b, a)}$.`, `Diviser par $${a}/${b}$, c'est donc multiplier par $${frac(b, a)}$.`],
  };
});

add("quotient", ["division", "inverse"], { "4e": 3, "3e": 2 }, (d) => {
  const [a, b] = proper(d, SMALL), [c, e] = proper(d, SMALL);
  if (gcd(a * e, b * c) > 1 || b * c === 1) return null;
  return {
    ...qcm(m(frac(a * e, b * c)), [rawFrac(a * c, b * e), rawFrac(b * c, a * e), rawFrac(a + e, b + c), rawFrac(b * e, a * c)].map(m)), prompt: `Calcule : $${a}/${b} : ${c}/${e}$`,
    hint: "Transforme la division en multiplication. Quelle fraction dois-tu retourner ?",
    solution_steps: [`Diviser par $${c}/${e}$, c'est multiplier par son inverse, $${frac(e, c)}$.`, `$${a}/${b} * ${e}/${c} = ${a * e}/${b * c}$.`],
  };
});

add("quotient-simplifier", ["division", "simplification"], { "4e": 4, "3e": 3 }, (d) => {
  const [a, b] = proper(d, [4, 5, 6, 8, 9, 10]), [c, e] = proper(d, [3, 4, 5, 6, 8, 9], 2), g = gcd(a * e, b * c);
  if (g < 2 || a * e === b * c) return null;
  return {
    type: "numeric", prompt: `Calcule et donne le résultat ${IRR} : $${a}/${b} : ${c}/${e}$`, answer: frac(a * e, b * c), answer_form: "irreducible",
    hint: "Multiplie par l'inverse de la deuxième fraction. Simplifie à la fin.",
    solution_steps: [`$${a}/${b} : ${c}/${e} = ${a}/${b} * ${e}/${c}$.`, `$(${a} * ${e})/(${b} * ${c}) = ${a * e}/${b * c} = ${frac(a * e, b * c)}$.`],
  };
});

add("fraction-divisee", ["division"], { "4e": 2 }, (d) => {
  const k = d.int(2, 6), [a, b] = proper(d, [2, 3, 4, 5, 7]), flip = d.chance(0.5);
  if (flip ? gcd(k * b, a) > 1 && a !== 1 : gcd(a, k) > 1) return null;
  const right = flip ? frac(k * b, a) : frac(a, b * k);
  return {
    type: "numeric", prompt: flip ? `Calcule : $${k} : ${a}/${b}$` : `Calcule : $${a}/${b} : ${k}$`, answer: right,
    hint: "Diviser par un nombre, c'est multiplier par son inverse. Quel est l'inverse du deuxième nombre ?",
    solution_steps: flip ? [`L'inverse de $${a}/${b}$ est $${frac(b, a)}$.`, `$${k} * ${frac(b, a)} = ${right}$.`] : [`L'inverse de ${k} est $1/${k}$.`, `$${a}/${b} * 1/${k} = ${right}$.`],
  };
});

add("priorites-fractions", ["priorites", "multiplication", "addition"], { "4e": 5, "3e": 4 }, (d) => {
  const [a, b] = proper(d, [2, 3, 4, 5, 6]), [c, e] = proper(d, [2, 3, 4, 5]), [f, g] = proper(d, [2, 3, 4, 5], 2), minus = d.chance(0.5);
  const P = c * f, Q = e * g, pr = frac(P, Q), D = lcm(b, Q), x = a * (D / b), y = P * (D / Q), res = minus ? x - y : x + y;
  if (D > 60 || res === 0 || !pr.includes("/")) return null;
  return {
    type: "numeric", prompt: `Calcule et donne le résultat ${IRR} : $${a}/${b} ${minus ? "-" : "+"} ${c}/${e} * ${f}/${g}$`, answer: frac(res, D), answer_form: "irreducible",
    hint: "Quelle opération est prioritaire ? Ce n'est pas la première écrite.",
    solution_steps: [`La multiplication d'abord : $${c}/${e} * ${f}/${g} = ${pr === rawFrac(P, Q) ? pr : `${P}/${Q} = ${pr}`}$.`, `$${a}/${b} ${minus ? "-" : "+"} ${pr}$ : dénominateur commun ${D}, soit $${x}/${D} ${minus ? "-" : "+"} ${y}/${D}$.`, `Le résultat est $${frac(res, D)}$.`],
  };
});

add("parenthese-fractions", ["priorites", "parentheses", "division"], { "4e": 5, "3e": 4 }, (d) => {
  const [a, b] = proper(d, [2, 3, 4]), [c, e] = proper(d, [2, 3, 4, 6]), [f, g] = proper(d, [2, 3, 4, 5, 6], 2), minus = d.chance(0.5), div = d.chance(0.5);
  const D = lcm(b, e), x = a * (D / b), y = c * (D / e), s0 = minus ? x - y : x + y;
  if (b === e || s0 <= 0) return null;
  const [N, M] = div ? [s0 * g, D * f] : [s0 * f, D * g];
  if (M / gcd(N, M) > 40) return null;
  return {
    type: "numeric", prompt: `Calcule et donne le résultat ${IRR} : $(${a}/${b} ${minus ? "-" : "+"} ${c}/${e}) ${div ? ":" : "*"} ${f}/${g}$`, answer: frac(N, M), answer_form: "irreducible",
    hint: `Les parenthèses d'abord : il te faut un dénominateur commun à ${b} et ${e}.`,
    solution_steps: [`$${a}/${b} ${minus ? "-" : "+"} ${c}/${e} = ${x}/${D} ${minus ? "-" : "+"} ${y}/${D} = ${s0}/${D}$.`, ...(div ? [`Diviser par $${f}/${g}$, c'est multiplier par $${frac(g, f)}$.`] : []), `$${s0}/${D} * ${div ? rawFrac(g, f) : rawFrac(f, g)} = ${N}/${M}$${frac(N, M) !== rawFrac(N, M) ? `, soit $${frac(N, M)}$` : ""}.`],
  };
});

add("carre-fraction", ["puissances", "multiplication"], { "4e": 4, "3e": 3 }, (d) => {
  const [a, b] = proper(d, [3, 4, 5, 6, 7, 8, 9, 10]), neg = d.chance(0.5), f = neg ? `-${a}/${b}` : `${a}/${b}`;
  if (a === 1) return null;
  return {
    ...qcm(m(rawFrac(a * a, b * b)), [rawFrac(neg ? -a * a : a * a, neg ? b * b : b), rawFrac(2 * a, 2 * b), rawFrac(a, b * b), rawFrac(2 * a, b)].map(m)), prompt: `Calcule : $(${f})^2$`,
    hint: "Mettre au carré, c'est multiplier par soi-même. Écris les deux fractions côte à côte.",
    solution_steps: [`$(${f})^2 = ${neg ? `(${f}) * (${f})` : `${f} * ${f}`}$.`, `$(${a} * ${a})/(${b} * ${b}) = ${a * a}/${b * b}$${neg ? ", positif car il y a deux signes « − »" : ""}.`],
  };
});

// ───────────── Fraction d'une quantité, problèmes ─────────────

add("fraction-de", ["fraction-quantite", "fraction-d-un-nombre"], { "5e": 2, "3e": 1 }, (d) => {
  const [a, b] = proper(d, [3, 4, 5, 6, 8, 10]), k = d.int(2, 12), q = b * k;
  if (a === 1) return null;
  const unit = d.pick([" €", " kg", " km", " élèves", " bonbons"]);
  return {
    type: "numeric", prompt: `Calcule les $${a}/${b}$ de ${q}${unit}.`, answer: a * k, unit: unit.trim().slice(0, 12),
    hint: `Partage d'abord en ${b} parts égales. Combien de parts dois-tu prendre ?`,
    solution_steps: [`Une part : $${q} : ${b} = ${k}$.`, `${a} parts : $${a} * ${k} = ${a * k}$.`],
  };
});

add("fraction-classe", ["fraction-quantite", "probleme"], { "5e": 3, "4e": 2, "3e": 2 }, (d) => {
  const [a, b] = proper(d, [3, 4, 5, 6, 7, 8]), k = d.int(3, 12), q = b * k, rest = d.chance(0.5);
  const [who, what, no] = d.pick([
    ["élèves", "font du sport en club", "ne font pas de sport en club"], ["adhérents", "viennent à vélo", "ne viennent pas à vélo"],
    ["spectateurs", "ont une place assise", "n'ont pas de place assise"], ["pages", "sont illustrées", "ne sont pas illustrées"],
  ] as const);
  if (a === 1) return null;
  return {
    type: "numeric", prompt: `Sur ${q} ${who}, les $${a}/${b}$ ${what}. Combien ${/^[aeéiou]/.test(who) ? "d'" : "de "}${who} ${rest ? no : what} ?`, answer: rest ? q - a * k : a * k,
    hint: `Partage les ${who} en ${b} groupes égaux.${rest ? " Quelle fraction reste-t-il ?" : " Combien de groupes prends-tu ?"}`,
    solution_steps: [`Un groupe : $${q} : ${b} = ${k}$.`, `$${a} * ${k} = ${a * k}$ ${who} ${what}.`, ...(rest ? [`Il en reste $${q} - ${a * k} = ${q - a * k}$.`] : [])],
  };
});

add("reste-pizza", ["probleme", "addition"], { "5e": 4, "4e": 4, "3e": 3 }, (d, level) => {
  const [a, b] = proper(d, [3, 4, 5, 6]), [c, e] = level === "5e" ? proper(d, [b * 2]) : proper(d, [3, 4, 5, 6, 8]), D = lcm(b, e), x = a * (D / b), y = c * (D / e), res = D - x - y;
  if (b === e || res <= 0 || D > 30) return null;
  const [u, v] = d.some(PERSON, 2), food = d.pick([["d'une pizza", "de la pizza"], ["d'un gâteau", "du gâteau"], ["d'une tarte", "de la tarte"]] as const);
  return {
    type: "numeric", prompt: `${u} mange $${a}/${b}$ ${food[0]} et ${v} en mange $${c}/${e}$. Quelle fraction ${food[1]} reste-t-il ?`, answer: frac(res, D),
    hint: "Trouve d'abord la fraction mangée à deux. Quelle fraction représente l'ensemble ?",
    solution_steps: [`Mangé : $${a}/${b} + ${c}/${e} = ${x}/${D} + ${y}/${D} = ${x + y}/${D}$.`, `Il reste $${D}/${D} - ${x + y}/${D} = ${res}/${D}$${frac(res, D) !== rawFrac(res, D) ? `, soit $${frac(res, D)}$` : ""}.`],
  };
});

add("fraction-de-fraction", ["multiplication", "fraction-d-une-fraction", "probleme"], { "4e": 3, "3e": 3 }, (d) => {
  const [a, b] = proper(d, [3, 4, 5, 6]), [c, e] = proper(d, [2, 3, 4, 5, 6]);
  const what = d.pick(["Une cuve est remplie aux", "Un réservoir est plein aux", "Une citerne est remplie aux"]);
  if (a === 1 || c === 1) return null;
  return {
    type: "numeric", prompt: `${what} $${a}/${b}$. On utilise les $${c}/${e}$ de son contenu. Quelle fraction du total a-t-on utilisée ?`, answer: frac(a * c, b * e),
    hint: "On prend une fraction d'une fraction. Quelle opération cela traduit-il ?",
    solution_steps: [`Prendre les $${c}/${e}$ de $${a}/${b}$, c'est multiplier.`, `$${c}/${e} * ${a}/${b} = ${a * c}/${b * e}$${frac(a * c, b * e) !== rawFrac(a * c, b * e) ? `, soit $${frac(a * c, b * e)}$` : ""}.`],
  };
});

add("verres", ["division", "probleme"], { "4e": 5, "3e": 4 }, (d) => {
  const b = d.pick([4, 5, 6, 8, 10]), k = d.int(4, 15), f = frac(k, b);
  if (!f.includes("/")) return null;
  const [box, glass] = d.pick([["Une bouteille", "verres"], ["Une carafe", "tasses"], ["Un bidon", "flacons"]] as const);
  return {
    type: "numeric", prompt: `${box} contient $${f}$ L. Combien de ${glass} de $1/${b}$ L peut-on remplir ?`, answer: k,
    hint: `Combien de fois $1/${b}$ L tient-il dans un litre ? Et dans la quantité totale ?`,
    solution_steps: [`On cherche $${f} : 1/${b}$, c'est-à-dire $${f} * ${b}$.`, `Le résultat est ${m(k)} : on remplit ${k} ${glass}.`],
  };
});

add("depenses", ["probleme", "fraction-quantite"], { "5e": 5, "4e": 5, "3e": 4 }, (d) => {
  const [a, b] = proper(d, [3, 4, 5]), e = d.pick([2, 3, 4]), k = d.int(1, 6), left1 = (b - a) * k * e, total = b * k * e, spent2 = left1 / e, left = left1 - spent2;
  const who = d.pick(PERSON), word = { 2: "la moitié", 3: "le tiers", 4: "le quart" }[e]!;
  if (total < 12 || total > 120) return null;
  return {
    type: "numeric", prompt: `${who} a ${total} €. Un livre lui coûte ${a === 1 ? "" : "les "}$${a}/${b}$ de cette somme, puis un goûter ${word} de ce qui reste. Quelle somme reste-t-il à la fin ?`, answer: left, unit: "€",
    hint: "Avance étape par étape. La deuxième dépense se calcule sur ce qui reste, pas sur la somme du départ.",
    solution_steps: [`Le livre : $${a}/${b} * ${total} = ${a * k * e}$ €. Il reste $${total} - ${a * k * e} = ${left1}$ €.`, `Le goûter : $${left1} : ${e} = ${spent2}$ €.`, `Il reste $${left1} - ${spent2} = ${left}$ €.`],
  };
});

add("trajet", ["probleme", "fraction-quantite"], { "5e": 5, "3e": 5 }, (d) => {
  const [a, b] = proper(d, [3, 4, 5, 6, 7, 8]), k = d.int(3, 15), left = (b - a) * k;
  if (a === 1 || b - a === 1) return null;
  return {
    type: "numeric", prompt: `Après avoir parcouru les $${a}/${b}$ d'un trajet, il reste ${left} km à faire. Quelle est la longueur totale du trajet ?`, answer: b * k, unit: "km",
    hint: "Quelle fraction du trajet reste-t-il ? Cherche ensuite la longueur d'une seule part.",
    solution_steps: [`Il reste $${b}/${b} - ${a}/${b} = ${b - a}/${b}$ du trajet, soit ${left} km.`, `Une part : $${left} : ${b - a} = ${k}$ km.`, `Le trajet entier : $${b} * ${k} = ${b * k}$ km.`],
  };
});
