// Modèles « Statistiques et probabilités ». Fractions acceptées pour toute probabilité.

import { define, frac, gcd, isPrime, list, listEt, n, qcm, r, rank, rawFrac, sum, t } from "./kit.ts";
import type { Dice } from "./kit.ts";

const { models, add } = define("donnees");
export const donnees = models;

const PERSON = ["Léa", "Tom", "Inès", "Noé", "Jade", "Sami", "Lina", "Adam"] as const;
const sorted = (l: readonly number[]): number[] => [...l].sort((a, b) => a - b);
const COLORS = ["rouges", "bleues", "vertes", "jaunes", "noires", "blanches"] as const;
const one = (c: string): string => (c === "blanches" ? "blanche" : c.replace(/s$/, ""));
/** « 3/12 = 1/4 » ou « 5/12 » */
const chain = (a: number, b: number): string => (frac(a, b) === rawFrac(a, b) ? `${a}/${b}` : `${a}/${b} = ${frac(a, b)}`);
const PROBA_HINT = "Compte les issues qui conviennent, puis toutes les issues possibles.";

// ───────────── Moyenne, étendue, médiane ─────────────

/** Une série de `k` notes dont la moyenne est entière (ou demi-entière) */
function series(d: Dice, k: number, lo: number, hi: number, half = false): number[] | null {
  const l = Array.from({ length: k }, () => d.int(lo, hi)), avg = sum(l) / k;
  return Number.isInteger(half ? avg * 2 : avg) && new Set(l).size > 1 ? l : null;
}

add("moyenne", ["moyenne"], { "5e": 2, "4e": 1 }, (d, level) => {
  const k = level === "5e" ? d.int(3, 4) : d.int(4, 5), l = series(d, k, 6, 19), who = d.pick(PERSON);
  if (!l) return null;
  return {
    type: "numeric", prompt: `${who} a obtenu les notes ${listEt(l)}. Quelle est sa moyenne ?`, answer: sum(l) / k,
    hint: "Imagine que l'on partage le total des points de façon égale entre toutes les notes.",
    solution_steps: [`Le total : $${l.join(" + ")} = ${sum(l)}$.`, `Il y a ${k} notes : $${sum(l)} : ${k} = ${sum(l) / k}$.`],
  };
});

add("moyenne-contexte", ["moyenne", "probleme"], { "5e": 3, "4e": 2 }, (d) => {
  const k = d.int(4, 5), [what, unit, lo, hi] = d.pick([["Températures relevées à midi", "°C", 8, 26], ["Buts marqués à chaque match", "buts", 0, 6], ["Pages lues chaque soir", "pages", 10, 40], ["Kilomètres parcourus chaque jour", "km", 3, 25]] as const), l = series(d, k, lo, hi, unit !== "buts");
  if (!l) return null;
  return {
    type: "numeric", prompt: `${what} : ${list(l)}. Quelle est la moyenne ?`, answer: r(sum(l) / k), unit,
    hint: "Additionne toutes les valeurs. Par quel nombre faut-il ensuite diviser ?",
    solution_steps: [`$${l.join(" + ")} = ${sum(l)}$.`, `Il y a ${k} valeurs : $${sum(l)} : ${k} = ${n(sum(l) / k)}$.`],
  };
});

add("note-manquante", ["moyenne", "probleme"], { "5e": 5, "4e": 4, "3e": 4 }, (d) => {
  const l = [d.int(8, 16), d.int(8, 16), d.int(8, 16)], goal = d.int(10, 15), x = goal * 4 - sum(l), who = d.pick(PERSON);
  if (x < 5 || x > 20) return null;
  return {
    type: "numeric", prompt: `${who} a obtenu ${listEt(l)} à trois contrôles. Quelle note lui faut-il au quatrième pour avoir exactement ${goal} de moyenne ?`, answer: x,
    hint: "Combien de points faut-il en tout pour atteindre cette moyenne avec quatre notes ?",
    solution_steps: [`Il faut un total de $4 * ${goal} = ${4 * goal}$ points.`, `Les trois premières notes donnent $${l.join(" + ")} = ${sum(l)}$ points.`, `$${4 * goal} - ${sum(l)} = ${x}$.`],
  };
});

add("moyenne-evolue", ["moyenne", "probleme"], { "5e": 4, "4e": 5, "3e": 3 }, (d) => {
  const k = d.int(3, 4), a = d.int(8, 15), x = d.int(5, 20), res = (k * a + x) / (k + 1), who = d.pick(PERSON);
  if (!Number.isInteger(res) || x === a) return null;
  return {
    type: "numeric", prompt: `Après ${k} contrôles, ${who} a ${a} de moyenne, puis obtient ${x} au contrôle suivant. Quelle est sa nouvelle moyenne ?`, answer: res,
    hint: "Retrouve d'abord le total des points avant le dernier contrôle.",
    solution_steps: [`Avant : $${k} * ${a} = ${k * a}$ points.`, `Après : $${k * a} + ${x} = ${k * a + x}$ points pour ${k + 1} contrôles.`, `$${k * a + x} : ${k + 1} = ${res}$.`],
  };
});

add("moyenne-ponderee", ["moyenne-ponderee", "moyenne"], { "4e": 3, "3e": 2 }, (d) => {
  const k = d.int(2, 3), v = d.ints(k, 6, 18), c = Array.from({ length: k }, () => d.int(1, 4)), C = sum(c), S = sum(v.map((x, i) => x * c[i]!)), res = S / C;
  if (!Number.isInteger(res * 2) || new Set(c).size < 2) return null;
  return {
    type: "numeric", prompt: "Calcule la moyenne pondérée de ces notes.", answer: r(res), table: [["Note", ...v.map(String)], ["Coefficient", ...c.map(String)]],
    hint: "Une note de coefficient 2 compte deux fois. Combien de notes comptes-tu en tout ?",
    solution_steps: [`$${v.map((x, i) => `${x} * ${c[i]}`).join(" + ")} = ${S}$.`, `Somme des coefficients : $${c.join(" + ")} = ${C}$.`, `$${S} : ${C} = ${n(res)}$.`],
  };
});

add("moyenne-groupes", ["moyenne-ponderee", "moyenne", "probleme"], { "4e": 5, "3e": 5 }, (d) => {
  const [a, b] = [d.int(8, 15), d.int(8, 15)], [p, q] = [d.int(1, 3) * 5, d.int(1, 4) * 5], res = (a * p + b * q) / (p + q);
  if (!Number.isInteger(res) || a === b || p === q) return null;
  return {
    type: "numeric", prompt: `Un groupe de ${p} élèves a ${a} de moyenne, un autre groupe de ${q} élèves a ${b} de moyenne. Quelle est la moyenne de tous les élèves réunis ?`, answer: res,
    hint: "Les deux groupes n'ont pas le même nombre d'élèves. Cherche le total des points de chacun.",
    solution_steps: [`$${p} * ${a} = ${p * a}$ points et $${q} * ${b} = ${q * b}$ points.`, `$${p * a} + ${q * b} = ${p * a + q * b}$ points pour ${p + q} élèves.`, `$${p * a + q * b} : ${p + q} = ${res}$.`],
  };
});

add("etendue", ["etendue"], { "4e": 1, "3e": 1 }, (d) => {
  const neg = d.chance(0.35), l = d.ints(d.int(5, 6), neg ? -8 : 2, neg ? 12 : 30), a = Math.min(...l), b = Math.max(...l);
  if (neg && a >= 0) return null;
  return {
    type: "numeric", prompt: `Quelle est l'étendue de cette série${neg ? " de températures" : ""} : ${list(l)} ?`, answer: b - a,
    hint: "L'étendue mesure l'écart entre les deux extrêmes. Lesquels sont-ils ?",
    solution_steps: [`Plus grande valeur : ${t(b)}. Plus petite valeur : ${t(a)}.`, `$${n(b)} - ${a < 0 ? `(${n(a)})` : a} = ${b - a}$.`],
  };
});

add("etendue-inverse", ["etendue"], { "4e": 4 }, (d) => {
  const a = d.int(2, 20), e = d.int(5, 30), top = d.chance(0.5);
  return {
    type: "numeric", prompt: `Une série a pour étendue ${e}. Sa plus ${top ? "petite" : "grande"} valeur est ${top ? a : a + e}. Quelle est sa plus ${top ? "grande" : "petite"} valeur ?`, answer: top ? a + e : a,
    hint: "L'étendue est l'écart entre la plus petite et la plus grande valeur. Dans quel sens te déplaces-tu ?",
    solution_steps: [top ? `$${a} + ${e} = ${a + e}$.` : `$${a + e} - ${e} = ${a}$.`, `Vérification : $${a + e} - ${a} = ${e}$.`],
  };
});

add("mediane-impaire", ["mediane"], { "4e": 2, "3e": 1 }, (d) => {
  const k = d.pick([5, 7]), l = d.ints(k, 2, 25), o = sorted(l), mid = (k - 1) / 2;
  if (l[mid] === o[mid]) return null; // sinon la réponse saute aux yeux sans ranger la série
  return {
    type: "numeric", prompt: `Quelle est la médiane de la série : ${list(l)} ?`, answer: o[mid]!,
    hint: "La série est en désordre : que faut-il faire avant de chercher la valeur du milieu ?",
    solution_steps: [`On range : ${list(o)}.`, `Il y a ${k} valeurs : celle du milieu est la ${rank(mid + 1)}.`, `La médiane est ${o[mid]}.`],
  };
});

add("mediane-paire", ["mediane"], { "4e": 3, "3e": 2 }, (d, level) => {
  const k = d.pick([4, 6, 8]), l = d.ints(k, 2, 24), o = sorted(l), a = o[k / 2 - 1]!, b = o[k / 2]!;
  if (level === "4e" && k === 8) return null;
  return {
    type: "numeric", prompt: `Quelle est la médiane de la série : ${list(l)} ?`, answer: (a + b) / 2,
    hint: "Range la série, puis compte les valeurs. Quand leur nombre est pair, deux valeurs se partagent le milieu.",
    solution_steps: [`On range : ${list(o)}.`, `Il y a ${k} valeurs : les deux valeurs centrales sont ${a} et ${b}.`, `$(${a} + ${b}) : 2 = ${n((a + b) / 2)}$.`],
  };
});

add("mediane-effectifs", ["mediane", "effectifs"], { "3e": 4 }, (d) => {
  const v = d.ints(4, 6, 18).sort((a, b) => a - b), e = v.map(() => d.int(2, 9)), N = sum(e);
  if (N % 2 === 0) return null;
  const pos = (N + 1) / 2, cum = e.map((_, i) => sum(e.slice(0, i + 1))), i = cum.findIndex((c) => c >= pos);
  return {
    type: "numeric", prompt: "Quelle est la note médiane de cette classe ?", answer: v[i]!, table: [["Note", ...v.map(String)], ["Effectif", ...e.map(String)]],
    hint: "Imagine tous les élèves rangés du plus petit résultat au plus grand. Quel rang occupe celui du milieu ?",
    solution_steps: [`Effectif total : $${e.join(" + ")} = ${N}$. La valeur du milieu est la ${rank(pos)}.`, `Effectifs cumulés croissants : ${cum.join(" ; ")}.`, `La ${rank(pos)} note est ${v[i]} : c'est la médiane.`],
  };
});

add("quartile", ["mediane", "quartile"], { "3e": 5 }, (d) => {
  const N = d.pick([9, 10, 11, 12, 13, 14, 15]), l = sorted(Array.from({ length: N }, () => d.int(2, 20))), third = d.chance(0.5);
  const rk = Math.ceil((third ? 3 : 1) * N / 4), v = l[rk - 1]!;
  if (l[rk] === v || l[rk - 2] === v) return null;
  return {
    type: "numeric", prompt: `Voici une série rangée : ${list(l)}. Quel est son ${third ? "troisième" : "premier"} quartile ?`, answer: v,
    hint: `C'est la plus petite valeur telle qu'au moins ${third ? "les trois quarts" : "un quart"} des données lui soient inférieures ou égales. Compte d'abord les données.`,
    solution_steps: [`Il y a ${N} valeurs : $${third ? "3/4" : "1/4"} * ${N} = ${n((third ? 3 : 1) * N / 4)}$.`, Number.isInteger((third ? 3 : 1) * N / 4) ? `On prend la ${rank(rk)} valeur.` : `On prend l'entier juste au-dessus : la ${rank(rk)} valeur.`, `Le ${third ? "troisième" : "premier"} quartile est ${v}.`],
  };
});

// ───────────── Effectifs, fréquences ─────────────

const TOPICS = [["Sport préféré", ["Foot", "Danse", "Basket", "Judo"]], ["Animal préféré", ["Chat", "Chien", "Lapin", "Tortue"]], ["Goûter préféré", ["Crêpe", "Fruit", "Pain", "Yaourt"]], ["Transport", ["Bus", "Vélo", "À pied", "Voiture"]]] as const;

add("effectif-total", ["effectifs", "tableau"], { "5e": 1 }, (d) => {
  const [title, v] = d.pick(TOPICS), e = v.map(() => d.int(2, 14)), hole = d.chance(0.5), i = d.int(0, 3), N = sum(e);
  return {
    type: "numeric", prompt: hole ? `On a interrogé ${N} élèves. Quel effectif manque dans ce tableau ?` : "Combien d'élèves a-t-on interrogés en tout ?", answer: hole ? e[i]! : N, table: [[title, ...v], ["Effectif", ...e.map((x, j) => (hole && j === i ? "?" : String(x)))]],
    hint: hole ? "Additionne les effectifs que tu connais. Que manque-t-il pour arriver au total ?" : "L'effectif de chaque colonne est un nombre d'élèves. Que faut-il en faire ?",
    solution_steps: hole ? [`$${e.filter((_, j) => j !== i).join(" + ")} = ${N - e[i]!}$.`, `$${N} - ${N - e[i]!} = ${e[i]}$.`] : [`$${e.join(" + ")} = ${N}$.`],
  };
});

add("frequence", ["frequences", "frequence"], { "5e": 2, "4e": 1, "3e": 1 }, (d) => {
  const N = d.pick([20, 25, 30, 40, 50, 24, 28]), k = d.int(2, N - 2), what = d.pick(["portent des lunettes", "jouent d'un instrument", "sont demi-pensionnaires", "ont un frère ou une sœur"]);
  if (gcd(k, N) === 1) return null;
  return {
    type: "numeric", prompt: `Sur ${N} élèves, ${k} ${what}. Quelle est la fréquence de ces élèves ? Réponds par une fraction ou un nombre décimal.`, answer: frac(k, N), ...(Number.isInteger((k / N) * 10000) ? { accept: [r(k / N)] } : {}),
    hint: "La fréquence compare une partie au groupe entier. Quel nombre écris-tu en bas ?",
    solution_steps: [`On divise l'effectif par l'effectif total : $${chain(k, N)}$.`, "Une fréquence est toujours comprise entre 0 et 1."],
  };
});

add("frequence-pourcentage", ["frequences", "frequence", "tableau"], { "5e": 3, "4e": 2, "3e": 2 }, (d) => {
  const [title, v] = d.pick(TOPICS), N = d.pick([20, 25, 50, 40]), i = d.int(0, 3), cuts = d.ints(3, 2, N - 2).sort((a, b) => a - b), e = [cuts[0]!, cuts[1]! - cuts[0]!, cuts[2]! - cuts[1]!, N - cuts[2]!];
  const q = (100 * e[i]!) / N;
  if (!Number.isInteger(q) || e[i]! < 2) return null;
  return {
    type: "numeric", prompt: `Quelle est la fréquence de « ${v[i]} », en pourcentage ?`, answer: q, unit: "%", table: [[title, ...v], ["Effectif", ...e.map(String)]],
    hint: "Commence par l'effectif total. Combien cela ferait-il pour 100 personnes ?",
    solution_steps: [`Effectif total : $${e.join(" + ")} = ${N}$.`, `Fréquence : $${e[i]}/${N} = ${q}/100$, soit ${q} %.`],
  };
});

add("frequence-manquante", ["frequences", "frequence"], { "5e": 3, "4e": 2 }, (d) => {
  const [title, v] = d.pick(TOPICS), a = d.int(5, 40), b = d.int(5, 35), c = 100 - a - b;
  if (c < 5 || a % 5 || b % 5) return null;
  return {
    type: "numeric", prompt: "Quelle fréquence manque dans ce tableau ?", answer: r(c / 100), answer_form: "decimal", table: [[title, v[0], v[1], v[2]], ["Fréquence", n(a / 100), n(b / 100), "?"]],
    hint: "Toutes les fréquences réunies représentent le groupe entier. Quelle est leur somme ?",
    solution_steps: ["La somme de toutes les fréquences est égale à 1.", `$${n(a / 100)} + ${n(b / 100)} = ${n((a + b) / 100)}$ et $1 - ${n((a + b) / 100)} = ${n(c / 100)}$.`],
  };
});

add("effectif-depuis-frequence", ["frequences", "frequence", "probleme"], { "5e": 4, "4e": 4 }, (d) => {
  const N = d.pick([200, 300, 400, 500, 120, 80, 60]), f = d.pick([0.25, 0.75, 0.1, 0.2, 0.3, 0.4, 0.6, 0.15, 0.35, 0.45]), k = r(N * f);
  if (!Number.isInteger(k)) return null;
  const what = d.pick(["demi-pensionnaires", "élèves qui viennent en bus", "élèves inscrits à un club"]);
  return {
    type: "numeric", prompt: `Dans un collège de ${N} élèves, la fréquence des ${what} est ${n(f)}. Combien d'élèves cela représente-t-il ?`, answer: k,
    hint: "Écris cette fréquence sous forme de pourcentage. Prends ensuite ce pourcentage du nombre d'élèves.",
    solution_steps: [`La fréquence ${n(f)} correspond à ${n(f * 100)} %.`, `$${n(f)} * ${N} = ${k}$ élèves.`],
  };
});

add("total-depuis-frequence", ["frequences", "probleme"], { "4e": 5, "5e": 5 }, (d) => {
  const [a, b] = d.pick([[45, 30], [40, 35], [50, 30], [35, 45], [60, 15], [30, 20], [55, 25], [25, 25]] as const), c = 100 - a - b, N = d.pick([40, 80, 100, 120, 200, 400, 60]), k = (c * N) / 100;
  if (!Number.isInteger(k)) return null;
  return {
    type: "numeric", prompt: `Sondage : ${a} % des élèves préfèrent le foot, ${b} % le basket et les ${k} élèves restants la danse. Combien d'élèves ont répondu ?`, answer: N,
    hint: "Quel pourcentage représentent les élèves qui restent ? Remonte ensuite à 100 %.",
    solution_table: [["Pourcentage", `${c}`, "100"], ["Élèves", `${k}`, "?"]],
    solution_steps: [`Il reste $100 - ${a} - ${b} = ${c}$ %, soit ${k} élèves.`, `Produit en croix : $100 * ${k} : ${c} = ${N}$ élèves.`],
  };
});

// ───────────── Probabilités ─────────────

add("sac", ["probabilites", "probabilite", "equiprobabilite"], { "5e": 2, "4e": 2, "3e": 1 }, (d) => {
  const c = d.some(COLORS, d.int(2, 3)), e = c.map(() => d.int(2, 8)), N = sum(e), i = d.int(0, c.length - 1), not = c.length === 3 && d.chance(0.5), k = not ? N - e[i]! : e[i]!;
  if (e[i]! * 2 === N) return null;
  return {
    type: "numeric", prompt: `Un sac contient ${listEt2(e.map((x, j) => `${x} billes ${c[j]}`))}. On tire une bille au hasard. Quelle est la probabilité ${not ? "de ne pas tirer" : "de tirer"} une bille ${one(c[i]!)} ?`, answer: frac(k, N),
    hint: not ? "Quelles billes conviennent ? Compte-les, puis compte toutes les billes du sac." : PROBA_HINT.replace("les issues qui conviennent", "les billes qui conviennent").replace("toutes les issues possibles", "toutes les billes du sac"),
    solution_steps: [`Il y a $${e.join(" + ")} = ${N}$ billes en tout.`, `${k} billes ${not ? `ne sont pas ${c[i]}` : `sont ${c[i]}`} : la probabilité est $${chain(k, N)}$.`],
  };
});
function listEt2(l: string[]): string { return `${l.slice(0, -1).join(", ")} et ${l[l.length - 1]}`; }

add("roue", ["probabilites", "probabilite", "equiprobabilite"], { "5e": 4, "4e": 3, "3e": 3 }, (d) => {
  const N = d.pick([8, 10, 12, 20]), all = Array.from({ length: N }, (_, i) => i + 1), t = d.int(2, N - 2);
  const [text, ok] = d.pick([
    ["un multiple de 3", all.filter((x) => x % 3 === 0)], ["un nombre premier", all.filter(isPrime)], ["un multiple de 4", all.filter((x) => x % 4 === 0)],
    [`un nombre strictement supérieur à ${t}`, all.filter((x) => x > t)], [`un diviseur de ${N}`, all.filter((x) => N % x === 0)], ["un multiple de 5", all.filter((x) => x % 5 === 0)],
  ] as [string, number[]][]);
  if (ok.length < 1 || ok.length * 2 === N) return null;
  return {
    type: "numeric", prompt: `Une roue est partagée en ${N} secteurs identiques numérotés de 1 à ${N}. Quelle est la probabilité d'obtenir ${text} ?`, answer: frac(ok.length, N),
    hint: "Écris la liste des numéros qui conviennent. Combien y en a-t-il ?",
    solution_steps: [`Les issues qui conviennent : ${listEt(ok)}. Il y en a ${ok.length}.`, `Il y a ${N} issues équiprobables : la probabilité est $${chain(ok.length, N)}$.`],
  };
});

add("contraire", ["probabilites", "probabilite", "evenement-contraire"], { "4e": 2, "3e": 1 }, (d) => {
  const dec = d.chance(0.5), k = d.int(1, 19) * 5, b = d.int(3, 12), a = d.int(1, b - 1), [yes, no] = d.pick([["de gagner", "de perdre"], ["qu'il pleuve", "qu'il ne pleuve pas"], ["de tirer un jeton rouge", "de ne pas tirer un jeton rouge"]] as const);
  if (!dec && gcd(a, b) > 1) return null;
  return {
    type: "numeric", prompt: `La probabilité ${yes} est $${dec ? n(k / 100) : `${a}/${b}`}$. Quelle est la probabilité ${no} ?`, answer: dec ? r(1 - k / 100) : rawFrac(b - a, b),
    hint: "Un évènement et son contraire couvrent tous les cas. Quelle est la somme de leurs probabilités ?",
    solution_steps: ["La somme des probabilités d'un évènement et de son contraire est 1.", dec ? `$1 - ${n(k / 100)} = ${n(1 - k / 100)}$.` : `$1 - ${a}/${b} = ${b - a}/${b}$.`],
  };
});

add("frequence-experience", ["probabilites", "probabilite", "frequence", "frequences"], { "4e": 3, "3e": 3 }, (d) => {
  const N = d.pick([50, 100, 200, 500, 1000, 400]), q = d.int(3, 18) * 5, k = (N * q) / 100, what = d.pick(["une punaise", "un bouchon", "un dé truqué", "un gobelet"]), side = what === "un dé truqué" ? "a donné 6" : what === "une punaise" ? "est retombée sur la tête" : "est retombé debout";
  if (!Number.isInteger(k)) return null;
  return {
    type: "numeric", prompt: `On a lancé ${what} ${n(N)} fois. ${what === "un dé truqué" ? `Le 6 est sorti ${k} fois.` : `${what === "une punaise" ? "Elle" : "Il"} ${side} ${k} fois.`} Quelle est la fréquence de ce résultat, en nombre décimal ?`, answer: r(q / 100), answer_form: "decimal",
    hint: "Compare le nombre de fois où c'est arrivé au nombre total de lancers.",
    solution_steps: [`$${k}/${n(N)} = ${n(q / 100)}$.`, "Après un très grand nombre de lancers, cette fréquence se rapproche de la probabilité."],
  };
});

add("composition-sac", ["probabilites", "probabilite", "probleme"], { "4e": 5, "3e": 4, "5e": 5 }, (d) => {
  const [a, b] = d.pick([[1, 4], [1, 5], [2, 5], [1, 3], [3, 10], [1, 6], [3, 8], [2, 7]] as const), k = d.int(2, 6), red = a * k, N = b * k, others = d.chance(0.5);
  return {
    type: "numeric", prompt: `Un sac contient ${red} jetons rouges et des jetons verts. La probabilité de tirer un jeton rouge est $${a}/${b}$. Combien y a-t-il de jetons ${others ? "verts" : "en tout"} ?`, answer: others ? N - red : N,
    hint: "Les jetons rouges occupent le numérateur. Écris une fraction égale qui montre le vrai nombre de jetons.",
    solution_steps: [`$${a}/${b} = ${red}/${N}$ : il y a ${N} jetons en tout.`, ...(others ? [`$${N} - ${red} = ${N - red}$ jetons verts.`] : [])],
  };
});

add("troisieme-secteur", ["probabilites", "probabilite", "evenement-contraire"], { "4e": 4, "3e": 4 }, (d) => {
  const [p, q] = d.pick([[[1, 2], [1, 3]], [[1, 4], [1, 2]], [[2, 5], [1, 2]], [[1, 3], [1, 4]], [[3, 8], [1, 4]], [[1, 6], [1, 2]], [[1, 5], [3, 10]], [[2, 9], [1, 3]], [[1, 6], [1, 3]]] as const);
  const D = (p[1] * q[1]) / gcd(p[1], q[1]), x = p[0] * (D / p[1]), y = q[0] * (D / q[1]), res = D - x - y, [a, b, c] = d.some(["rouge", "vert", "jaune", "bleu"], 3);
  return {
    type: "numeric", prompt: `Une roue a trois secteurs : ${a} (probabilité $${p[0]}/${p[1]}$), ${b} (probabilité $${q[0]}/${q[1]}$) et ${c}. Quelle est la probabilité d'obtenir ${c} ?`, answer: frac(res, D),
    hint: "Les trois probabilités réunies font 1. Mets d'abord les deux fractions au même dénominateur.",
    solution_steps: [`$${p[0]}/${p[1]} + ${q[0]}/${q[1]} = ${x}/${D} + ${y}/${D} = ${x + y}/${D}$.`, `$1 - ${x + y}/${D} = ${chain(res, D)}$.`],
  };
});

add("deux-pieces", ["probabilites", "probabilite", "deux-epreuves"], { "3e": 4 }, (d) => {
  const [r1, b1] = [d.int(1, 4), d.int(1, 5)], N = r1 + b1, same = d.pick(["rouges", "bleues"] as const), k = same === "rouges" ? r1 : b1;
  if (N < 3) return null;
  return {
    type: "numeric", prompt: `Un sac contient ${r1} boule${r1 > 1 ? "s" : ""} rouge${r1 > 1 ? "s" : ""} et ${b1} bleue${b1 > 1 ? "s" : ""}. On tire une boule, on la remet, puis on en tire une seconde. Quelle est la probabilité d'obtenir deux boules ${same} ?`, answer: frac(k * k, N * N),
    hint: "Imagine un arbre avec deux étapes. Le sac est le même aux deux tirages : que fais-tu des probabilités le long du chemin ?",
    solution_steps: [`À chaque tirage, la probabilité d'une boule ${one(same)} est $${chain(k, N)}$.`, `On multiplie le long du chemin : $${k}/${N} * ${k}/${N} = ${chain(k * k, N * N)}$.`],
  };
});

add("deux-des", ["probabilites", "probabilite", "deux-epreuves", "denombrement"], { "3e": 5 }, (d) => {
  const over = d.chance(0.5), t = d.int(3, 11), all = Array.from({ length: 36 }, (_, i) => [Math.floor(i / 6) + 1, (i % 6) + 1] as const), ok = all.filter(([a, b]) => (over ? a + b >= t : a + b === t));
  if (over && (t < 8 || t > 11)) return null;
  return {
    type: "numeric", prompt: `On lance deux dés équilibrés à 6 faces et on additionne les résultats. Quelle est la probabilité d'obtenir ${over ? `au moins ${t}` : `exactement ${t}`} ?`, answer: frac(ok.length, 36),
    hint: "Imagine un tableau à double entrée, avec un dé sur chaque côté. Combien a-t-il de cases ?",
    solution_steps: ["Il y a $6 * 6 = 36$ issues équiprobables.", ok.length <= 6 ? `Celles qui conviennent : ${ok.map(([a, b]) => `${a}+${b}`).join(", ")}. Il y en a ${ok.length}.` : `En comptant dans le tableau, ${ok.length} cases conviennent.`, `La probabilité est $${chain(ok.length, 36)}$.`],
  };
});

add("evenement-mots", ["probabilites", "probabilite"], { "5e": 1, "4e": 1 }, (d) => {
  const N = d.pick([6, 8, 10, 12]), [text, ans] = d.pick([[`obtenir ${N + d.int(1, 5)}`, "impossible"], [`obtenir un nombre inférieur à ${N + 1}`, "certain"], [`obtenir un nombre négatif`, "impossible"], [`obtenir un nombre entier`, "certain"], [`obtenir ${d.int(1, N)}`, "possible, mais pas certain"], ["obtenir un nombre pair", "possible, mais pas certain"]] as const);
  return {
    ...qcm(ans, [...["impossible", "certain", "possible, mais pas certain"].filter((x) => x !== ans), "deux fois plus probable que son contraire"]), prompt: `On lance un dé équilibré à ${N} faces, numérotées de 1 à ${N}. L'évènement « ${text} » est…`,
    hint: "Passe en revue toutes les faces. Combien réalisent cet évènement : aucune, quelques-unes, toutes ?",
    solution_steps: [ans === "impossible" ? "Aucune face ne réalise cet évènement : il est impossible, sa probabilité est 0." : ans === "certain" ? "Toutes les faces réalisent cet évènement : il est certain, sa probabilité est 1." : "Certaines faces le réalisent, d'autres non : il est possible, mais pas certain."],
  };
});

add("lettre-mot", ["probabilites", "probabilite", "equiprobabilite"], { "5e": 3, "4e": 1, "3e": 2 }, (d) => {
  const word = d.pick(["COMPAS", "FRACTION", "LICORNE", "PLUME", "ENCRIER", "GOMME", "TRIANGLE", "GRIMOIRE", "DRAGON", "POTION", "CERCLE", "ÉQUERRE", "CAHIER"]), L = [...word], vow = L.filter((x) => "AEIOUYÉ".includes(x)), v = d.chance(0.5), k = v ? vow.length : L.length - vow.length;
  if (k * 2 === L.length) return null;
  return {
    type: "numeric", prompt: `On choisit au hasard une lettre du mot ${word}. Quelle est la probabilité de tirer une ${v ? "voyelle" : "consonne"} ?`, answer: frac(k, L.length),
    hint: "Compte toutes les lettres, même celles qui se répètent. Compte ensuite celles qui conviennent.",
    solution_steps: [`Le mot ${word} a ${L.length} lettres.`, `Les ${v ? "voyelles" : "consonnes"} : ${L.filter((x) => "AEIOUYÉ".includes(x) === v).join(", ")}. Il y en a ${k}.`, `La probabilité est $${chain(k, L.length)}$.`],
  };
});

add("comparer-moyenne-mediane", ["mediane", "moyenne"], { "3e": 3, "4e": 4 }, (d) => {
  const l = d.ints(4, 3, 12), out = d.int(40, 90), all = sorted([...l, out]), S = sum(all);
  if (S % 5) return null;
  return {
    ...qcm("La moyenne est plus grande que la médiane", ["La moyenne est plus petite que la médiane", "La moyenne et la médiane sont égales", "On ne peut pas les comparer"]), prompt: `On considère la série : ${list(all)}. Compare sa moyenne et sa médiane.`,
    hint: "Une valeur est très loin des autres. Laquelle des deux, moyenne ou médiane, se laisse entraîner ?",
    solution_steps: [`Médiane : la valeur du milieu, ${all[2]}.`, `Moyenne : $${S} : 5 = ${S / 5}$.`, `La grande valeur ${out} tire la moyenne vers le haut, mais pas la médiane.`],
  };
});
