// Modèles « Proportionnalité et fonctions ». Les corrections passent par un
// tableau de proportionnalité (règles de calcul sur les colonnes, ou coefficient),
// jamais par une formule à retenir.

import { define, gcd, lin, m, mono, n, p, plus, qcm, r, t } from "./kit.ts";
import type { Dice } from "./kit.ts";

const { models, add } = define("proportionnalite");
export const proportionnalite = models;

const PERSON = ["Léa", "Tom", "Inès", "Noé", "Jade", "Sami", "Lina", "Adam"] as const;
/** [singulier, pluriel, complément] */
const THINGS = [["stylo", "stylos"], ["cahier", "cahiers"], ["croissant", "croissants"], ["ticket", "tickets"], ["bracelet", "bracelets"], ["mug", "mugs"]] as const;
const FOODS = ["pommes", "cerises", "tomates", "fraises", "abricots", "noix"] as const;
/** Durée en minutes → « 1 h 30 min » */
const time = (min: number): string => { const h = Math.floor(min / 60), k = min % 60; return [h ? `${h} h` : "", k ? `${k} min` : ""].filter(Boolean).join(" "); };
const VEHICLES: readonly (readonly [string, number, number, number])[] = [["Une voiture", 50, 130, 10], ["Un train", 80, 200, 20], ["Un cycliste", 12, 30, 2], ["Un bateau", 20, 50, 10], ["Un bus", 30, 80, 10]];
const vehicle = (d: Dice): [string, number] => { const [w, a, b, k] = d.pick(VEHICLES); return [w, d.int(a / k, b / k) * k]; };

// ───────────── Tableaux, quatrième proportionnelle ─────────────

add("prix-multiple", ["quatrieme-proportionnelle"], { "5e": 1, "4e": 1 }, (d) => {
  const [, many] = d.pick(THINGS), a = d.int(2, 6), k = d.int(2, 5), price = d.pick([3, 4, 5, 6, 7, 8, 9, 4.5, 2.5, 7.5]);
  return {
    type: "numeric", prompt: `${a} ${many} identiques coûtent ${n(price)} €. Combien coûtent ${a * k} ${many} ?`, answer: r(price * k), unit: "€",
    hint: `Combien de fois plus de ${many} achète-t-on ? Le prix suit la même règle.`,
    solution_table: [[many[0]!.toUpperCase() + many.slice(1), `${a}`, `${a * k}`], ["Prix (€)", n(price), "?"]],
    solution_steps: [`On passe de ${a} à ${a * k} ${many} en multipliant par ${k}.`, `Le prix est aussi multiplié par ${k} : $${n(price)} * ${k} = ${n(price * k)}$ €.`],
  };
});

add("prix-kilo", ["quatrieme-proportionnelle", "coefficient"], { "5e": 2, "4e": 1 }, (d) => {
  const f = d.pick(FOODS), u = d.pick([2, 3, 4, 5, 1.5, 2.5, 3.5]), [a, b] = d.ints(2, 2, 9) as [number, number];
  if (b % a === 0) return null;
  return {
    type: "numeric", prompt: `${a} kg de ${f} coûtent ${n(a * u)} €. Le prix est proportionnel à la masse. Combien coûtent ${b} kg ?`, answer: r(b * u), unit: "€",
    hint: "Cherche d'abord le prix d'un seul kilogramme.",
    solution_table: [["Masse (kg)", `${a}`, "1", `${b}`], ["Prix (€)", n(a * u), n(u), "?"]],
    solution_steps: [`Pour 1 kg : $${n(a * u)} : ${a} = ${n(u)}$ €.`, `Pour ${b} kg : $${b} * ${n(u)} = ${n(b * u)}$ €.`],
  };
});

add("linearite", ["quatrieme-proportionnelle"], { "5e": 3, "4e": 2 }, (d) => {
  const u = d.pick([1.2, 1.5, 0.8, 2.4, 0.6, 1.4, 2.5, 3.2]), a = d.int(2, 5), b = d.int(3, 8), f = d.pick(FOODS);
  if (a === b || (a + b) % a === 0 || (a + b) % b === 0) return null;
  return {
    type: "numeric", prompt: `Au marché, ${a} kg de ${f} coûtent ${n(a * u)} € et ${b} kg coûtent ${n(b * u)} €. Combien coûtent ${a + b} kg ?`, answer: r((a + b) * u), unit: "€",
    hint: "Regarde les masses que tu connais. Comment obtenir la masse demandée à partir de ces deux-là ?",
    solution_table: [["Masse (kg)", `${a}`, `${b}`, `${a + b}`], ["Prix (€)", n(a * u), n(b * u), "?"]],
    solution_steps: [`$${a} + ${b} = ${a + b}$ : on additionne les deux colonnes.`, `$${n(a * u)} + ${n(b * u)} = ${n((a + b) * u)}$ €.`],
  };
});

add("tableau", ["quatrieme-proportionnelle", "tableau"], { "5e": 2, "4e": 2 }, (d, level) => {
  const k = level === "5e" ? d.pick([1.5, 2.5, 3, 4, 5, 6]) : d.pick([1.5, 2.5, 0.5, 3.5, 7, 8, 1.2]), [a, b] = d.ints(2, 2, 12) as [number, number], down = d.chance(0.35);
  if (b % a === 0) return null;
  return {
    type: "numeric", prompt: "Ce tableau est un tableau de proportionnalité. Quel nombre manque-t-il ?", answer: down ? b : r(b * k),
    table: down ? [[`${a}`, "?"], [n(a * k), n(b * k)]] : [[`${a}`, `${b}`], [n(a * k), "?"]],
    hint: "Cherche par quel nombre on multiplie la première ligne pour obtenir la seconde.",
    solution_steps: [`Coefficient de proportionnalité : $${n(a * k)} : ${a} = ${n(k)}$.`, down ? `On remonte : $${n(b * k)} : ${n(k)} = ${b}$.` : `$${b} * ${n(k)} = ${n(b * k)}$.`],
  };
});

add("coefficient", ["coefficient", "tableau"], { "5e": 1 }, (d) => {
  const k = d.pick([2, 3, 4, 5, 6, 7, 1.5, 2.5, 0.5]), l = d.ints(3, 2, 12).sort((a, b) => a - b);
  return {
    type: "numeric", prompt: "Quel est le coefficient de proportionnalité de ce tableau, de la première ligne vers la seconde ?", answer: k,
    table: [l.map((x) => `${x}`), l.map((x) => n(x * k))],
    hint: "Dans chaque colonne, on multiplie toujours par le même nombre. Lequel ?",
    solution_steps: [`$${n(l[0]! * k)} : ${l[0]} = ${n(k)}$ et $${n(l[1]! * k)} : ${l[1]} = ${n(k)}$.`, `Les quotients sont égaux : le coefficient est ${m(k)}.`],
  };
});

add("reconnaitre", ["reconnaitre", "tableau"], { "5e": 2, "4e": 3 }, (d) => {
  const k = d.pick([2, 3, 4, 1.5, 2.5]), l = d.ints(3, 2, 10).sort((a, b) => a - b), yes = d.chance(0.45), bad = d.int(1, 2);
  const v = l.map((x, i) => r(x * k + (!yes && i === bad ? d.pick([1, 2, -1]) : 0))), q = v.map((x, i) => r(x / l[i]!));
  const right = yes ? "Oui : les quotients sont tous égaux" : "Non : les quotients ne sont pas tous égaux";
  return {
    ...qcm(right, [yes ? "Non : les quotients ne sont pas tous égaux" : "Oui : les quotients sont tous égaux", "Oui : les nombres augmentent", "Non : il manque la colonne du 1"]), prompt: "Est-ce un tableau de proportionnalité ?",
    table: [l.map((x) => `${x}`), v.map(n)],
    hint: "Dans chaque colonne, divise le nombre du bas par celui du haut. Compare les résultats.",
    solution_steps: [`${l.map((x, i) => `$${n(v[i]!)} : ${x} ${Math.abs(q[i]! * 100 - Math.round(q[i]! * 100)) < 1e-6 ? "=" : "≈"} ${n(Math.round(q[i]! * 100) / 100)}$`).join(" ; ")}.`, yes ? `Les quotients sont égaux : c'est un tableau de proportionnalité, de coefficient ${n(k)}.` : "Les quotients ne sont pas tous égaux : ce n'est pas un tableau de proportionnalité."],
  };
});

add("recette", ["quatrieme-proportionnelle", "probleme"], { "5e": 3, "4e": 3 }, (d) => {
  const [what, u] = d.pick([["farine", 50], ["sucre", 25], ["beurre", 20], ["chocolat", 30], ["riz", 60]] as const), [a, b] = d.pick([[4, 6], [4, 10], [6, 9], [6, 10], [8, 12], [4, 7], [6, 4], [8, 6], [10, 4]] as const);
  const q = gcd(a, b);
  return {
    type: "numeric", prompt: `Une recette pour ${a} personnes demande ${a * u} g de ${what}. Quelle masse de ${what} faut-il pour ${b} personnes ?`, answer: b * u, unit: "g",
    hint: q > 1 ? `Passe par une quantité plus facile : ${q} personnes, par exemple.` : "Passe par la quantité pour une seule personne.",
    solution_table: [["Personnes", `${a}`, `${q}`, `${b}`], [`${what[0]!.toUpperCase()}${what.slice(1)} (g)`, `${a * u}`, `${q * u}`, "?"]],
    solution_steps: [`Pour ${q} personne${q > 1 ? "s" : ""} : $${a * u} : ${a / q} = ${q * u}$ g.`, `Pour ${b} personnes : $${q * u} * ${b / q} = ${b * u}$ g.`],
  };
});

add("debit", ["quatrieme-proportionnelle", "debit"], { "5e": 4, "4e": 4 }, (d, level) => {
  const u = d.pick([2, 3, 4, 5, 6, 2.5]), a = d.int(3, 8), hours = level === "4e", b = hours ? 60 : d.int(9, 20);
  if (b % a === 0 && !hours) return null;
  return {
    type: "numeric", prompt: `Un robinet débite ${n(a * u)} L d'eau en ${a} min, à débit constant. Combien de litres débite-t-il en ${hours ? "1 h" : `${b} min`} ?`, answer: r(b * u), unit: "L",
    hint: hours ? "Écris d'abord les deux durées dans la même unité. Cherche ensuite pour une minute." : "Combien de litres coulent en une minute ?",
    solution_table: [["Durée (min)", `${a}`, "1", `${b}`], ["Volume (L)", n(a * u), n(u), "?"]],
    solution_steps: [...(hours ? ["$1$ h = $60$ min."] : []), `En 1 min : $${n(a * u)} : ${a} = ${n(u)}$ L.`, `En ${b} min : $${b} * ${n(u)} = ${n(b * u)}$ L.`],
  };
});

add("mieux-paye", ["coefficient", "comparaison", "probleme"], { "5e": 4 }, (d) => {
  const [, many] = d.pick(THINGS), qs = d.mix([3, 4, 5, 6, 8, 10]).slice(0, 4), us = d.mix([0.7, 0.75, 0.8, 0.9]);
  const w = (i: number) => `${qs[i]} ${many} pour ${n(qs[i]! * us[i]!)} €`, best = us.indexOf(0.7);
  return {
    ...qcm(w(best), [0, 1, 2, 3].filter((i) => i !== best).map(w)), prompt: `Quelle offre donne le ${many.slice(0, -1)} le moins cher à l'unité ?`,
    hint: "Calcule le prix d'un seul objet dans chaque offre.",
    solution_steps: [`Prix d'un seul : ${[0, 1, 2, 3].map((i) => `$${n(qs[i]! * us[i]!)} : ${qs[i]} = ${n(us[i]!)}$ €`).join(" ; ")}.`, `Le moins cher est à ${n(0.7)} € : « ${w(best)} ».`],
  };
});

// ───────────── Pourcentages ─────────────

add("pourcentage-simple", ["pourcentages", "pourcentage"], { "5e": 1, "4e": 1, "3e": 1 }, (d) => {
  const q = d.pick([10, 50, 25, 20, 1, 100, 75]), base = d.pick([20, 40, 60, 80, 120, 160, 200, 240, 300, 360, 400, 500, 600, 800]), res = r((q * base) / 100);
  if (q === 100) return null;
  const word: Record<number, string> = { 10: "un dixième", 50: "la moitié", 25: "un quart", 20: "un cinquième", 1: "un centième", 75: "trois quarts" };
  const div: Record<number, number> = { 10: 10, 50: 2, 25: 4, 20: 5, 1: 100, 75: 4 };
  return {
    type: "numeric", prompt: `Calcule ${q} % de ${base}.`, answer: res,
    hint: "Ce pourcentage correspond à une fraction simple. Laquelle ?",
    solution_steps: [`${q} %, c'est ${word[q]}.`, q === 75 ? `$${base} : 4 = ${n(base / 4)}$, puis $3 * ${n(base / 4)} = ${n(res)}$.` : `$${base} : ${div[q]} = ${n(res)}$.`],
  };
});

add("pourcentage", ["pourcentages", "pourcentage"], { "5e": 2, "4e": 2, "3e": 2 }, (d) => {
  const q = d.pick([5, 15, 20, 30, 35, 40, 60, 70, 80, 90]), base = d.int(2, 40) * 10, res = (q * base) / 100;
  if (!Number.isInteger(res)) return null;
  return {
    type: "numeric", prompt: `Calcule ${q} % de ${base}.`, answer: res,
    hint: "Commence par trouver 10 %. Comment obtenir ensuite le pourcentage demandé ?",
    solution_table: [["Pourcentage", "100 %", "10 %", `${q} %`], ["Valeur", `${base}`, n(base / 10), "?"]],
    solution_steps: [`10 % de ${base} : $${base} : 10 = ${n(base / 10)}$.`, `$${q} = 10 * ${n(q / 10)}$, donc ${q} % : $${n(base / 10)} * ${n(q / 10)} = ${n(res)}$.`],
  };
});

add("proportion", ["pourcentages", "pourcentage"], { "5e": 2, "4e": 2, "3e": 2 }, (d) => {
  const tot = d.pick([20, 25, 50, 200, 400, 40]), q = d.pick([5, 10, 15, 20, 24, 30, 35, 40, 45, 60, 65, 70, 80]), k = (q * tot) / 100;
  if (!Number.isInteger(k)) return null;
  const [who, what] = d.pick([["élèves", "sont gauchers"], ["personnes interrogées", "portent des lunettes"], ["passagers", "voyagent sans bagage"], ["tirs", "sont réussis"]] as const);
  return {
    type: "numeric", prompt: `Sur ${tot} ${who}, ${k} ${what}. Quel pourcentage cela représente-t-il ?`, answer: q, unit: "%",
    hint: `Imagine 100 ${who.split(" ")[0]} au lieu de ${tot}. Que devient alors le nombre ${k} ?`,
    solution_table: [["Effectif", `${tot}`, `${k}`], ["Pourcentage", "100", "?"]],
    solution_steps: [tot < 100 ? `On passe de ${tot} à 100 en multipliant par ${n(100 / tot)}.` : `On passe de ${tot} à 100 en divisant par ${n(tot / 100)}.`, `$${k} ${tot < 100 ? `* ${n(100 / tot)}` : `: ${n(tot / 100)}`} = ${q}$ : cela représente ${q} %.`],
  };
});

const SALES = ["Un pull", "Un jean", "Un casque audio", "Un jeu vidéo", "Un sac à dos", "Une montre", "Des baskets", "Une trottinette"] as const;
const many = (x: string) => x.startsWith("Des");

add("reduction", ["pourcentages", "pourcentage", "reduction"], { "5e": 4, "4e": 3, "3e": 3 }, (d) => {
  const x = d.pick(SALES), q = d.pick([10, 15, 20, 25, 30, 40, 50]), base = d.int(4, 40) * 5, cut = r((q * base) / 100), up = d.chance(0.3);
  if (!Number.isInteger(cut * 2)) return null;
  const res = up ? base + cut : base - cut;
  return {
    type: "numeric", prompt: `${x} coûte${many(x) ? "nt" : ""} ${base} €. ${many(x) ? "Leur" : "Son"} prix ${up ? "augmente" : "baisse"} de ${q} %. Quel est le nouveau prix ?`, answer: r(res), unit: "€",
    hint: `Calcule d'abord ${up ? "l'augmentation" : "la réduction"} en euros. Ce n'est pas encore la réponse.`,
    solution_table: [["Pourcentage", "100 %", `${q} %`], ["Valeur (€)", `${base}`, n(cut)]],
    solution_steps: [`${up ? "L'augmentation" : "La réduction"} : ${q} % de ${base} €, c'est ${n(cut)} €.`, `$${base} ${up ? "+" : "-"} ${n(cut)} = ${n(res)}$ €.`],
  };
});

add("coefficient-evolution", ["pourcentage", "coefficient-multiplicateur", "evolution"], { "3e": 1 }, (d) => {
  const q = d.pick([5, 10, 12, 15, 20, 25, 30, 40, 50, 60]), up = d.chance(0.5), right = r(up ? 1 + q / 100 : 1 - q / 100);
  return {
    ...qcm(m(right), [up ? r(1 - q / 100) : r(1 + q / 100), r(q / 100), up ? q : r(-q / 100), r(1 + q / 10)].map(m)), prompt: `${up ? "Augmenter" : "Diminuer"} un prix de ${q} %, c'est le multiplier par…`,
    hint: `Le prix de départ, c'est 100 %. Quel pourcentage as-tu après ${up ? "la hausse" : "la baisse"} ?`,
    solution_steps: [`$100 ${up ? "+" : "-"} ${q} = ${up ? 100 + q : 100 - q}$ : le nouveau prix représente ${up ? 100 + q : 100 - q} % du prix de départ.`, `$${up ? 100 + q : 100 - q} : 100 = ${n(right)}$.`],
  };
});

add("taux-evolution", ["pourcentages", "pourcentage", "evolution", "reduction"], { "4e": 4, "3e": 3 }, (d) => {
  const base = d.pick([20, 40, 50, 60, 80, 120, 150, 200, 250]), q = d.pick([5, 10, 15, 20, 25, 30, 40, 50]), diff = (base * q) / 100, up = d.chance(0.5);
  if (!Number.isInteger(diff)) return null;
  return {
    type: "numeric", prompt: `Un prix passe de ${base} € à ${up ? base + diff : base - diff} €. Quel est le pourcentage ${up ? "d'augmentation" : "de réduction"} ?`, answer: q, unit: "%",
    hint: "De combien d'euros le prix a-t-il changé ? Compare ce changement au prix de départ.",
    solution_table: [["Valeur (€)", `${base}`, `${diff}`], ["Pourcentage", "100", "?"]],
    solution_steps: [`Le prix a changé de ${diff} €.`, `$${diff}/${base} = ${q}/100$ : c'est ${q} %.`],
  };
});

add("prix-avant", ["pourcentage", "evolution", "evolution-reciproque"], { "3e": 4 }, (d) => {
  const q = d.pick([10, 20, 25, 30, 40, 50]), up = d.chance(0.5), c = up ? 100 + q : 100 - q, base = d.int(2, 20) * 10, end = r((base * c) / 100);
  if (!Number.isInteger(end)) return null;
  return {
    type: "numeric", prompt: `Après une ${up ? "hausse" : "remise"} de ${q} %, un article coûte ${end} €. Quel était son prix avant la ${up ? "hausse" : "remise"} ?`, answer: base, unit: "€",
    hint: `Le prix de départ, c'est 100 %. Quel pourcentage correspond au prix final ?`,
    solution_table: [["Pourcentage", `${c}`, "100"], ["Prix (€)", `${end}`, "?"]],
    solution_steps: [`Le prix final représente ${c} % du prix de départ.`, `Produit en croix : $100 * ${end} : ${c} = ${base}$ €.`],
  };
});

add("deux-evolutions", ["pourcentage", "evolutions-successives", "reduction", "augmentation"], { "4e": 5, "3e": 4 }, (d) => {
  const base = d.pick([50, 100, 200, 400, 80, 40]), q1 = d.pick([10, 20, 50, 25]), q2 = d.pick([10, 20, 50]), up = d.chance(0.5), a = base * (1 + (up ? q1 : -q1) / 100), b = r(a * (1 + (up ? -q2 : q2) / 100));
  if (!Number.isInteger(a) || !Number.isInteger(b)) return null;
  return {
    type: "numeric", prompt: `Un prix de ${base} € ${up ? "augmente" : "baisse"} de ${q1} %, puis le nouveau prix ${up ? "baisse" : "augmente"} de ${q2} %. Quel est le prix final ?`, answer: b, unit: "€",
    hint: "Attention : le second pourcentage se calcule sur le nouveau prix, pas sur celui du départ.",
    solution_steps: [`${q1} % de ${base} €, c'est ${n(Math.abs(a - base))} € : le prix devient ${n(a)} €.`, `${q2} % de ${n(a)} €, c'est ${n(Math.abs(b - a))} €.`, `$${n(a)} ${up ? "-" : "+"} ${n(Math.abs(b - a))} = ${n(b)}$ €.`],
  };
});

add("total-pourcentage", ["pourcentages", "probleme"], { "5e": 5, "4e": 4 }, (d) => {
  const q = d.pick([5, 10, 20, 25, 30, 40]), tot = d.int(2, 20) * 10, k = (q * tot) / 100;
  if (!Number.isInteger(k) || k < 2) return null;
  const [place, who] = d.pick([["Dans un club", "membres sont gauchers"], ["Dans un collège", "élèves viennent en trottinette"], ["Dans une chorale", "chanteurs ont moins de 12 ans"]] as const);
  return {
    type: "numeric", prompt: `${place}, ${q} % des ${who}, ce qui fait ${k} personnes. Combien y a-t-il de personnes en tout ?`, answer: tot,
    hint: `${q} % correspond à ${k} personnes. À combien correspond la totalité, c'est-à-dire 100 % ?`,
    solution_table: [["Pourcentage", `${q}`, "100"], ["Personnes", `${k}`, "?"]],
    // 100 : 30 ne tombe pas juste : on passe par 10 %
    solution_steps: q === 30 ? [`10 %, c'est trois fois moins que 30 % : $${k} : 3 = ${k / 3}$ personnes.`, `100 %, c'est dix fois plus que 10 % : $${k / 3} * 10 = ${tot}$ personnes.`] : [`On passe de ${q} à 100 en multipliant par ${n(100 / q)}.`, `$${k} * ${n(100 / q)} = ${tot}$ personnes.`],
  };
});

add("pourcentage-lettre", ["pourcentages", "pourcentage", "mise-en-expression"], { "4e": 5, "3e": 4 }, (d, level) => {
  const q = d.pick([5, 10, 15, 20, 25, 30, 40, 50]), up = d.chance(0.5), k = r(1 + (up ? q : -q) / 100), x = level === "4e" ? "p" : "x";
  return {
    type: "expression", prompt: `Un article coûte $${x}$ €. Son prix ${up ? "augmente" : "baisse"} de ${q} %. Exprime le nouveau prix en fonction de $${x}$.`, answer: mono(k, x), answer_form: "expanded",
    hint: `Quel pourcentage du prix de départ reste-t-il à payer après ${up ? "la hausse" : "la baisse"} ?`,
    solution_steps: [`Le nouveau prix représente ${up ? 100 + q : 100 - q} % du prix de départ.`, `${up ? 100 + q : 100 - q} %, c'est ${m(k)} : le nouveau prix est $${mono(k, x)}$ €.`],
  };
});

// ───────────── Échelles, agrandissements, ratios ─────────────

add("carte", ["echelles"], { "5e": 1 }, (d) => {
  const u = d.int(2, 9), a = d.int(3, 9);
  return {
    type: "numeric", prompt: `Sur une carte, 1 cm représente ${u} km. Deux villes sont séparées de ${a} cm sur la carte. Quelle est la distance réelle ?`, answer: a * u, unit: "km",
    hint: "Chaque centimètre de la carte vaut la même distance. Combien de centimètres y a-t-il ?",
    solution_table: [["Carte (cm)", "1", `${a}`], ["Réalité (km)", `${u}`, "?"]],
    solution_steps: [`$${a} * ${u} = ${a * u}$ km.`],
  };
});

add("carte-coefficient", ["echelles", "quatrieme-proportionnelle"], { "5e": 5 }, (d) => {
  const a = d.int(2, 5), u = d.pick([2, 3, 4, 5, 6]), b = d.dec(5, 9);
  if (!Number.isInteger(b * u * 2)) return null;
  return {
    type: "numeric", prompt: `Sur une carte, ${a} cm représentent ${a * u} km. Quelle distance réelle représentent ${n(b)} cm ?`, answer: r(b * u), unit: "km",
    hint: "Cherche la distance réelle pour un seul centimètre.",
    solution_table: [["Carte (cm)", `${a}`, "1", n(b)], ["Réalité (km)", `${a * u}`, `${u}`, "?"]],
    solution_steps: [`1 cm représente $${a * u} : ${a} = ${u}$ km.`, `$${n(b)} * ${u} = ${n(b * u)}$ km.`],
  };
});

add("plan", ["echelles", "conversions"], { "5e": 4 }, (d) => {
  const e = d.pick([50, 100, 200, 500]), a = d.pick([2, 3, 4, 5, 6, 2.5, 3.5, 4.5, 7, 8]), res = r((a * e) / 100), back = d.chance(0.4);
  const what = d.pick(["une pièce", "un couloir", "un mur", "une terrasse"]);
  return back ? {
    type: "numeric", prompt: `Sur un plan à l'échelle $1/${e}$, on dessine ${what} de ${n(res)} m de long. Quelle est sa longueur sur le plan, en cm ?`, answer: a, unit: "cm",
    hint: "Convertis d'abord la longueur réelle en centimètres. Sur le plan, elle devient plus petite.",
    solution_table: [["Plan (cm)", "1", "?"], ["Réalité (cm)", `${e}`, n(res * 100)]],
    solution_steps: [`${n(res)} m = ${n(res * 100)} cm.`, `$${n(res * 100)} : ${e} = ${n(a)}$ cm.`],
  } : {
    type: "numeric", prompt: `Sur un plan à l'échelle $1/${e}$, ${what} mesure ${n(a)} cm. Quelle est sa longueur réelle, en mètres ?`, answer: res, unit: "m",
    hint: `L'échelle dit que 1 cm sur le plan représente ${e} cm en vrai. Pense à convertir à la fin.`,
    solution_table: [["Plan (cm)", "1", n(a)], ["Réalité (cm)", `${e}`, "?"]],
    solution_steps: [`$${n(a)} * ${e} = ${n(a * e)}$ cm.`, `${n(a * e)} cm = ${n(res)} m.`],
  };
});

add("agrandir", ["agrandissement-reduction"], { "4e": 1 }, (d) => {
  const k = d.pick([2, 3, 4, 5, 1.5, 2.5, 0.5]), a = d.int(2, 12);
  return {
    type: "numeric", prompt: `Une figure est ${k > 1 ? "agrandie" : "réduite"} dans le rapport ${n(k)}. Un de ses côtés mesure ${a} cm. Combien mesure-t-il ensuite ?`, answer: r(a * k), unit: "cm",
    hint: "Toutes les longueurs sont multipliées par le même nombre. Lequel ?",
    solution_steps: [`Le rapport multiplie chaque longueur : $${a} * ${n(k)} = ${n(a * k)}$ cm.`],
  };
});

add("rapport-agrandissement", ["agrandissement-reduction", "coefficient"], { "4e": 3 }, (d) => {
  const k = d.pick([1.5, 2, 2.5, 3, 3.5, 0.5, 0.25, 0.2, 1.2]), a = d.int(2, 12) * 2, [obj, dim] = d.pick([["une photo", "largeur"], ["un logo", "hauteur"], ["un dessin", "longueur"]] as const);
  return {
    type: "numeric", prompt: `On ${k > 1 ? "agrandit" : "réduit"} ${obj} : sa ${dim} passe de ${a} cm à ${n(a * k)} cm. Quel est le rapport ${k > 1 ? "d'agrandissement" : "de réduction"} ?`, answer: k,
    hint: "Par quel nombre a-t-on multiplié la première longueur pour obtenir la seconde ?",
    solution_steps: [`$${n(a * k)} : ${a} = ${n(k)}$.`, `Le rapport est ${m(k)}${k < 1 ? " : il est plus petit que 1, c'est bien une réduction" : ""}.`],
  };
});

add("ratio-partage", ["ratio", "partage"], { "3e": 2 }, (d) => {
  const [a, b] = d.pick([[2, 3], [1, 4], [3, 5], [1, 2], [3, 4], [2, 5], [3, 7]] as const), u = d.int(3, 15), tot = (a + b) * u, big = d.chance(0.5);
  const [x, y] = d.some(PERSON, 2);
  return {
    type: "numeric", prompt: `${x} et ${y} se partagent ${tot} € dans le ratio ${a} : ${b}. Combien reçoit celui ou celle qui a la plus ${big ? "grande" : "petite"} part ?`, answer: (big ? b : a) * u, unit: "€",
    hint: "Compte le nombre total de parts égales. Quelle est la valeur d'une seule part ?",
    solution_steps: [`Il y a $${a} + ${b} = ${a + b}$ parts égales.`, `Une part : $${tot} : ${a + b} = ${u}$ €.`, `${big ? b : a} part${(big ? b : a) > 1 ? "s" : ""} : $${big ? b : a} * ${u} = ${(big ? b : a) * u}$ €.`],
  };
});

add("ratio-melange", ["ratio", "quatrieme-proportionnelle"], { "3e": 3 }, (d) => {
  const u = d.int(2, 12) * 10;
  const [x, y, w, ratios] = d.pick([
    ["la farine", "le sucre", "un gâteau", [[5, 2], [3, 2], [5, 3], [4, 3]]], ["le jus de citron", "l'eau", "une citronnade", [[1, 4], [1, 5], [1, 6], [2, 9]]],
    ["le ciment", "le sable", "un mortier", [[1, 3], [1, 4], [2, 7]]], ["le bleu", "le jaune", "une peinture verte", [[1, 2], [2, 3], [3, 4], [2, 5]]],
  ] as const);
  const [a, b] = d.pick<readonly [number, number]>(ratios);
  return {
    type: "numeric", prompt: `Pour ${w}, ${x} et ${y} sont dans le ratio ${a} : ${b}. On utilise ${a * u} g pour ${x}. Quelle masse faut-il pour ${y} ?`, answer: b * u, unit: "g",
    hint: `La première quantité correspond à ${a} part${a > 1 ? "s" : ""}. Combien pèse une part ?`,
    solution_table: [["Parts", `${a}`, "1", `${b}`], ["Masse (g)", `${a * u}`, `${u}`, "?"]],
    solution_steps: [`Une part : $${a * u} : ${a} = ${u}$ g.`, `${b} parts : $${b} * ${u} = ${b * u}$ g.`],
  };
});

add("ratio-trois", ["ratio", "partage"], { "3e": 4 }, (d) => {
  const l = d.pick([[1, 2, 3], [2, 3, 5], [1, 3, 4], [2, 2, 5], [1, 4, 5]] as const), u = d.int(4, 20), tot = (l[0] + l[1] + l[2]) * u, i = d.pick([0, 2]);
  return {
    type: "numeric", prompt: `Trois amis se partagent ${tot} billes dans le ratio ${l.join(" : ")}. Combien de billes reçoit celui qui en a le ${i ? "plus" : "moins"} ?`, answer: l[i]! * u,
    hint: "Le ratio donne le nombre de parts de chacun. Combien y a-t-il de parts en tout ?",
    solution_steps: [`$${l.join(" + ")} = ${l[0] + l[1] + l[2]}$ parts.`, `Une part : $${tot} : ${l[0] + l[1] + l[2]} = ${u}$ billes.`, `$${l[i]} * ${u} = ${l[i]! * u}$ billes.`],
  };
});

// ───────────── Vitesses et durées ─────────────

add("vitesse-distance", ["vitesse"], { "5e": 1, "4e": 1, "3e": 1 }, (d) => {
  const [w, v] = vehicle(d), h = d.int(2, 5);
  return {
    type: "numeric", prompt: `${w} avance à ${v} km/h. Quelle distance parcourt-${w.startsWith("Une") ? "elle" : "il"} en ${h} h ?`, answer: v * h, unit: "km",
    hint: "La vitesse donne la distance parcourue en une heure. Que se passe-t-il quand la durée est plus longue ?",
    solution_table: [["Durée (h)", "1", `${h}`], ["Distance (km)", `${v}`, "?"]],
    solution_steps: [`En 1 h : ${v} km.`, `En ${h} h, ${h} fois plus : $${v} * ${h} = ${v * h}$ km.`],
  };
});

add("vitesse-moyenne", ["vitesse"], { "5e": 2, "4e": 1, "3e": 2 }, (d) => {
  const [w, v] = vehicle(d), h = d.int(2, 6);
  return {
    type: "numeric", prompt: `${w} parcourt ${v * h} km en ${h} h à vitesse constante. Quelle est sa vitesse ?`, answer: v, unit: "km/h",
    hint: "La vitesse en km/h, c'est la distance parcourue en une heure.",
    solution_table: [["Durée (h)", `${h}`, "1"], ["Distance (km)", `${v * h}`, "?"]],
    solution_steps: [`En 1 h, on parcourt ${h} fois moins qu'en ${h} h.`, `$${v * h} : ${h} = ${v}$ : la vitesse est ${v} km/h.`],
  };
});

add("vitesse-minutes", ["vitesse", "durees"], { "5e": 3, "4e": 3, "3e": 3 }, (d) => {
  const [w, v] = vehicle(d), min = d.pick([30, 90, 150, 15, 45, 20, 40, 10]), res = (v * min) / 60;
  const part = gcd(min, 60);
  if (!Number.isInteger(res) || res === part) return null;
  return {
    type: "numeric", prompt: `${w} roule à ${v} km/h. Quelle distance parcourt-${w.startsWith("Une") ? "elle" : "il"} en ${time(min)} ?`.replace("Un bateau roule", "Un bateau avance"), answer: res, unit: "km",
    hint: part === min ? "La vitesse donne la distance parcourue en une heure. Combien de fois cette durée tient-elle dans une heure ?" : `Écris la durée en minutes. Combien de kilomètres en ${part} minutes ?`,
    solution_table: [["Durée (min)", "60", `${part}`, ...(part === min ? [] : [`${min}`])], ["Distance (km)", `${v}`, part === min ? "?" : n((v * part) / 60), ...(part === min ? [] : ["?"])]],
    solution_steps: [`En 60 min : ${v} km. En ${part} min, ${60 / part} fois moins : $${v} : ${60 / part} = ${n((v * part) / 60)}$ km.`, ...(part === min ? [] : [`En ${min} min : $${min / part} * ${n((v * part) / 60)} = ${res}$ km.`])],
  };
});

add("vitesse-depuis-minutes", ["vitesse", "durees"], { "5e": 4, "4e": 3, "3e": 4 }, (d) => {
  const min = d.pick([5, 10, 12, 15, 20, 30, 90, 45, 40]), v = d.int(2, 20) * 6, km = (v * min) / 60;
  if (!Number.isInteger(km)) return null;
  const who = v <= 18 ? "Une coureuse" : v <= 36 ? "Une cycliste" : "Une voiture", part = gcd(min, 60);
  return {
    type: "numeric", prompt: `${who} parcourt ${km} km en ${time(min)}. Quelle est sa vitesse moyenne ?`, answer: v, unit: "km/h",
    hint: "On cherche la distance parcourue en une heure. Par quelle durée plus simple peux-tu passer ?",
    solution_table: [["Durée (min)", `${min}`, ...(part === min ? [] : [`${part}`]), "60"], ["Distance (km)", `${km}`, ...(part === min ? [] : [n((v * part) / 60)]), "?"]],
    solution_steps: [...(part === min ? [] : [`En ${part} min : $${km} : ${min / part} = ${n((v * part) / 60)}$ km.`]), `$60 = ${60 / part} * ${part}$, donc en 1 h : $${60 / part} * ${n((v * part) / 60)} = ${v}$ km.`, `La vitesse moyenne est ${v} km/h.`],
  };
});

add("vitesse-duree", ["vitesse", "durees"], { "5e": 4, "4e": 5 }, (d) => {
  const [w, v] = vehicle(d), min = d.pick([10, 15, 20, 30, 40, 45, 90, 80, 50]), km = (v * min) / 60;
  if (!Number.isInteger(km) || km === v) return null;
  const g = gcd(km, v);
  return {
    type: "numeric", prompt: `${w} avance à ${v} km/h. Combien de minutes met-${w.startsWith("Une") ? "elle" : "il"} pour parcourir ${km} km ?`, answer: min, unit: "min",
    hint: `En une heure, c'est-à-dire 60 minutes, on parcourt ${v} km. Range ces nombres dans un tableau.`,
    solution_table: [["Distance (km)", `${v}`, ...(g === km ? [] : [`${g}`]), `${km}`], ["Durée (min)", "60", ...(g === km ? [] : [n((60 * g) / v)]), "?"]],
    solution_steps: [`Pour ${g} km : $60 : ${v / g} = ${n((60 * g) / v)}$ min.`, ...(g === km ? [] : [`Pour ${km} km : $${km / g} * ${n((60 * g) / v)} = ${min}$ min.`])],
  };
});

add("duree-decimale", ["durees", "conversions"], { "4e": 2, "5e": 3 }, (d) => {
  const h = d.int(1, 4), k = d.pick([15, 30, 45, 6, 12, 24, 36]), back = d.chance(0.5), v = r(h + k / 60);
  return back ? {
    type: "numeric", prompt: `Convertis ${n(v)} h en minutes.`, answer: r(v * 60), unit: "min",
    hint: "Combien de minutes y a-t-il dans une heure ? La partie après la virgule n'est pas un nombre de minutes.",
    solution_table: [["Heures", "1", n(v)], ["Minutes", "60", "?"]],
    solution_steps: [`$${n(v)} * 60 = ${n(v * 60)}$ min.`, `C'est aussi ${h} h ${k} min.`],
  } : {
    type: "numeric", prompt: `Écris ${h} h ${k} min en heures, sous forme décimale.`, answer: v, answer_form: "decimal", unit: "h",
    hint: `Les heures entières ne changent pas. Quelle part d'une heure représentent ${k} minutes ?`,
    solution_table: [["Minutes", "60", `${k}`], ["Heures", "1", "?"]],
    solution_steps: [`$${k} : 60 = ${n(k / 60)}$ h.`, `$${h} + ${n(k / 60)} = ${n(v)}$ h.`],
  };
});

add("convertir-vitesse", ["vitesse", "conversions", "conversion"], { "4e": 4, "3e": 4 }, (d) => {
  const ms = d.pick([5, 10, 15, 20, 25, 30, 2.5]), kmh = ms * 3.6, up = d.chance(0.5);
  return up ? {
    type: "numeric", prompt: `Convertis ${n(ms)} m/s en km/h.`, answer: r(kmh), unit: "km/h",
    hint: "Cherche d'abord combien de mètres on parcourt en une heure. Une heure, c'est combien de secondes ?",
    solution_table: [["Durée (s)", "1", "3 600"], ["Distance (m)", n(ms), "?"]],
    solution_steps: [`En 1 h, c'est-à-dire 3 600 s : $${n(ms)} * 3 600 = ${n(ms * 3600)}$ m.`, `${n(ms * 3600)} m = ${n(kmh)} km : la vitesse est ${n(kmh)} km/h.`],
  } : {
    type: "numeric", prompt: `Convertis ${n(kmh)} km/h en m/s.`, answer: ms, unit: "m/s",
    hint: "Écris la distance en mètres et l'heure en secondes. On cherche la distance en une seconde.",
    solution_table: [["Durée (s)", "3 600", "1"], ["Distance (m)", n(kmh * 1000), "?"]],
    solution_steps: [`En 1 h : ${n(kmh)} km = ${n(kmh * 1000)} m, parcourus en 3 600 s.`, `En 1 s : $${n(kmh * 1000)} : 3 600 = ${n(ms)}$ m.`],
  };
});

add("horaires", ["vitesse", "durees"], { "4e": 4 }, (d) => {
  const h0 = d.int(7, 14), m0 = d.pick([5, 10, 15, 20, 30, 40, 45]), half = d.int(3, 7), v = d.int(5, 15) * 10 * 2, dur = half * 30, end = h0 * 60 + m0 + dur, km = v * half / 2;
  if (half % 2 === 0) return null;
  return {
    type: "numeric", prompt: `Un train part à ${h0} h ${String(m0).padStart(2, "0")} et arrive à ${Math.floor(end / 60)} h ${String(end % 60).padStart(2, "0")} après avoir parcouru ${n(km)} km. Quelle est sa vitesse moyenne ?`, answer: v, unit: "km/h",
    hint: "Calcule d'abord la durée du trajet. Cherche ensuite la distance en une demi-heure.",
    solution_table: [["Durée (min)", `${dur}`, "30", "60"], ["Distance (km)", n(km), `${v / 2}`, "?"]],
    solution_steps: [`Le trajet dure ${time(dur)}, soit ${half} demi-heures.`, `En une demi-heure : $${n(km)} : ${half} = ${v / 2}$ km. En 1 h : ${v} km.`, `La vitesse moyenne est ${v} km/h.`],
  };
});

add("vitesse-moyenne-piege", ["vitesse", "grandeurs-composees"], { "4e": 5, "3e": 5 }, (d) => {
  const [a, b, km] = d.pick([[60, 120, 60], [40, 120, 60], [30, 60, 60], [60, 30, 30], [20, 30, 60], [10, 15, 30], [90, 45, 90], [40, 60, 120], [12, 24, 24]] as const);
  const h = km / a + km / b, v = r((2 * km) / h);
  if (!Number.isInteger(v)) return null;
  return {
    type: "numeric", prompt: `Un trajet se fait en deux moitiés : ${km} km à ${a} km/h, puis ${km} km à ${b} km/h. Quelle est la vitesse moyenne sur tout le trajet ?`, answer: v, unit: "km/h",
    hint: "Ce n'est pas la moyenne des deux vitesses. Cherche la distance totale et la durée totale.",
    solution_steps: [`Durées : ${time(r((km / a) * 60))} puis ${time(r((km / b) * 60))}, soit ${time(r(h * 60))} en tout.`, `Distance totale : ${2 * km} km en ${n(r(h * 60))} min.`, `En 60 min : $${2 * km} * 60 : ${n(r(h * 60))} = ${v}$ km. La vitesse moyenne est ${v} km/h.`],
  };
});

add("consommation", ["grandeurs-composees", "probleme"], { "3e": 5 }, (d) => {
  const c = d.int(4, 8), km = d.int(2, 7) * 50, price = d.pick([1.5, 1.8, 2, 1.6]), L = (c * km) / 100, res = r(L * price);
  return {
    type: "numeric", prompt: `Une voiture consomme ${c} L d'essence aux 100 km. Le litre coûte ${n(price)} €. Combien coûte l'essence pour un trajet de ${km} km ?`, answer: res, unit: "€",
    hint: "Deux étapes : d'abord le nombre de litres pour ce trajet, puis leur prix.",
    solution_table: [["Distance (km)", "100", `${km}`], ["Essence (L)", `${c}`, n(L)]],
    solution_steps: [`Essence : $${n(km / 100)} * ${c} = ${n(L)}$ L.`, `Prix : $${n(L)} * ${n(price)} = ${n(res)}$ €.`],
  };
});

add("masse-volumique", ["grandeurs-composees"], { "3e": 3 }, (d) => {
  const [what, rho] = d.pick([["fer", 7.9], ["cuivre", 8.9], ["aluminium", 2.7], ["plomb", 11.3], ["zinc", 7.1]] as const), v = d.pick([10, 20, 50, 100, 200]);
  const de = what === "aluminium" ? "de l'aluminium" : `du ${what}`, d2 = what === "aluminium" ? "d'aluminium" : `de ${what}`;
  return {
    type: "numeric", prompt: `La masse volumique ${de} est de ${n(rho)} g/cm³. Quelle est la masse d'un bloc ${d2} de ${v} cm³ ?`, answer: r(rho * v), unit: "g",
    hint: "L'unité te renseigne : c'est la masse d'un seul centimètre cube.",
    solution_table: [["Volume (cm³)", "1", `${v}`], ["Masse (g)", n(rho), "?"]],
    solution_steps: [`1 cm³ pèse ${n(rho)} g.`, `$${n(rho)} * ${v} = ${n(rho * v)}$ g.`],
  };
});

// ───────────── Fonctions (3e) ─────────────

const F = ["f", "g", "h"] as const;

add("image", ["fonction", "image", "fonction-affine"], { "3e": 2 }, (d) => {
  const f = d.pick(F), a = d.signed(2, 7), b = d.signed(1, 9), x = d.signed(1, 6), res = a * x + b;
  return {
    type: "numeric", prompt: `Soit la fonction $${f}(x) = ${lin(a, b)}$. Calcule l'image de $${n(x)}$ par $${f}$.`, answer: res,
    hint: "Chercher une image, c'est remplacer x par le nombre donné.",
    solution_steps: [`$${f}(${n(x)}) = ${n(a)} * ${p(x)} ${plus(b)}$.`, `$${n(a * x)} ${plus(b)} = ${n(res)}$.`],
  };
});

add("image-lineaire", ["fonction-lineaire", "image"], { "3e": 1 }, (d) => {
  const f = d.pick(F), a = d.signed(2, 9), x = d.signed(1, 7);
  return {
    type: "numeric", prompt: `Soit la fonction linéaire $${f}(x) = ${mono(a)}$. Quelle est l'image de $${n(x)}$ ?`, answer: a * x,
    hint: "Remplace x par le nombre. Quelle opération y a-t-il entre le coefficient et x ?",
    solution_steps: [`$${f}(${n(x)}) = ${n(a)} * ${p(x)} = ${n(a * x)}$.`],
  };
});

add("image-carre", ["fonction", "image"], { "3e": 3 }, (d) => {
  const f = d.pick(F), b = d.signed(1, 9), x = -d.int(2, 6), k = d.pick([1, 1, 2, -1]), res = k * x * x + b;
  return {
    type: "numeric", prompt: `Soit la fonction $${f}(x) = ${mono(k, "x^2")} ${plus(b)}$. Calcule $${f}(${n(x)})$.`, answer: res,
    hint: "Garde le nombre négatif entre parenthèses quand tu le mets au carré.",
    solution_steps: [`$(${n(x)})^2 = ${x * x}$.`, ...(k !== 1 ? [`$${n(k)} * ${x * x} = ${n(k * x * x)}$.`] : []), `$${n(k * x * x)} ${plus(b)} = ${n(res)}$.`],
  };
});

add("antecedent", ["fonction-affine", "antecedent", "equation"], { "3e": 3 }, (d) => {
  const f = d.pick(F), a = d.signed(2, 7), b = d.signed(1, 9), x = d.signed(1, 8), y = a * x + b;
  return {
    type: "numeric", prompt: `Soit la fonction $${f}(x) = ${lin(a, b)}$. Quel est l'antécédent de $${n(y)}$ par $${f}$ ?`, answer: x,
    hint: "On connaît le résultat et on cherche le nombre de départ. Quelle équation dois-tu résoudre ?",
    solution_steps: [`On résout $${lin(a, b)} = ${n(y)}$.`, `On supprime le nombre seul : $${mono(a)} = ${n(a * x)}$.`, `On divise les deux membres par ${t(a)} : $x = ${n(x)}$.`],
  };
});

add("notation-fonction", ["fonction", "vocabulaire"], { "3e": 1 }, (d) => {
  const f = d.pick(F), [a, b] = d.ints(2, -6, 12) as [number, number];
  return {
    ...qcm(`l'image de ${t(a)} est ${t(b)}`, [`l'image de ${t(b)} est ${t(a)}`, `${t(a)} multiplié par ${f} donne ${t(b)}`, `un antécédent de ${t(a)} est ${t(b)}`]), prompt: `Que signifie l'égalité $${f}(${n(a)}) = ${n(b)}$ ?`,
    hint: "Le nombre entre parenthèses est celui que l'on donne à la fonction.",
    solution_steps: [`À ${t(a)}, la fonction $${f}$ fait correspondre ${t(b)}.`, `L'image de ${t(a)} est donc ${t(b)}, et ${t(a)} est un antécédent de ${t(b)}.`],
  };
});

add("coefficients-affine", ["fonction-affine", "coefficient-directeur", "ordonnee-a-l-origine"], { "3e": 1 }, (d) => {
  const f = d.pick(F), a = d.signed(2, 9), b = d.signed(1, 9), slope = d.chance(0.5), swap = d.chance(0.4);
  if (Math.abs(a) === Math.abs(b)) return null;
  return {
    type: "numeric", prompt: `Quel${slope ? " est le coefficient directeur" : "le est l'ordonnée à l'origine"} de la fonction affine $${f}(x) = ${swap ? `${n(b)} ${a < 0 ? "-" : "+"} ${Math.abs(a)}x` : lin(a, b)}$ ?`, answer: slope ? a : b,
    hint: slope ? "C'est le nombre qui multiplie x. Garde bien son signe." : "C'est l'image de zéro. Que reste-t-il quand on remplace x par 0 ?",
    solution_steps: [`Le coefficient directeur est le nombre qui multiplie $x$ : ${m(a)}.`, `L'ordonnée à l'origine est $${f}(0)$ : ${m(b)}.`],
  };
});

add("coefficient-directeur", ["fonction-affine", "coefficient-directeur"], { "3e": 4 }, (d) => {
  const f = d.pick(F), a = d.signed(1, 6), b = d.signed(1, 9), x1 = d.int(0, 3), k = d.int(2, 5), x2 = x1 + k, y1 = a * x1 + b, y2 = a * x2 + b;
  return {
    type: "numeric", prompt: `$${f}$ est une fonction affine telle que $${f}(${x1}) = ${n(y1)}$ et $${f}(${x2}) = ${n(y2)}$. Quel est son coefficient directeur ?`, answer: a,
    hint: "De combien x augmente-t-il ? Et pendant ce temps, de combien l'image change-t-elle ?",
    solution_steps: [`Quand $x$ augmente de ${k}, l'image change de $${n(y2)} - ${p(y1)} = ${n(y2 - y1)}$.`, `Pour une augmentation de 1 : $${n(y2 - y1)} : ${k} = ${n(a)}$.`],
  };
});

add("expression-affine", ["fonction-affine", "expression"], { "3e": 5 }, (d) => {
  const f = d.pick(F), a = d.signed(2, 5), b = d.signed(1, 9), x1 = d.int(1, 3), k = d.int(1, 3), x2 = x1 + k, y1 = a * x1 + b, y2 = a * x2 + b;
  return {
    type: "expression", prompt: `$${f}$ est une fonction affine telle que $${f}(${x1}) = ${n(y1)}$ et $${f}(${x2}) = ${n(y2)}$. Donne l'expression de $${f}(x)$.`, answer: lin(a, b), answer_form: "expanded",
    hint: "Trouve d'abord le coefficient directeur. Utilise ensuite une des deux images pour trouver le nombre qui manque.",
    solution_steps: [`Coefficient directeur : $(${n(y2)} - ${p(y1)}) : (${x2} - ${x1}) = ${n(a)}$.`, `$${f}(x) = ${mono(a)} + b$, et $${f}(${x1}) = ${n(a * x1)} + b = ${n(y1)}$, donc $b = ${n(b)}$.`, `$${f}(x) = ${lin(a, b)}$.`],
  };
});

add("expression-lineaire", ["fonction-lineaire", "expression"], { "3e": 2 }, (d) => {
  const f = d.pick(F), a = d.signed(2, 8), x = d.int(2, 6);
  return {
    type: "expression", prompt: `$${f}$ est une fonction linéaire telle que $${f}(${x}) = ${n(a * x)}$. Donne l'expression de $${f}(x)$.`, answer: mono(a), answer_form: "expanded",
    hint: "Une fonction linéaire multiplie toujours par le même nombre. Lequel ?",
    solution_steps: [`$${n(a * x)} : ${x} = ${n(a)}$ : la fonction multiplie par ${t(a)}.`, `$${f}(x) = ${mono(a)}$.`],
  };
});

add("tarif", ["fonction-affine", "mise-en-expression"], { "3e": 3 }, (d) => {
  const b = d.int(2, 20), a = d.pick([2, 3, 4, 5, 1.5, 2.5, 0.5]);
  const [text, x] = d.pick([[`Un taxi facture ${b} € de prise en charge, puis ${n(a)} € par kilomètre. Exprime le prix de la course en fonction du nombre $x$ de kilomètres.`, "kilomètre"], [`Un club demande ${b} € d'inscription, puis ${n(a)} € par séance. Exprime le prix total en fonction du nombre $x$ de séances.`, "séance"], [`Louer un vélo coûte ${b} €, plus ${n(a)} € par heure. Exprime le prix total en fonction du nombre $x$ d'heures.`, "heure"]] as const);
  return {
    type: "expression", prompt: text, answer: lin(a, b), answer_form: "expanded",
    hint: `Une partie du prix ne change jamais. L'autre change : de quoi dépend-elle ?`,
    solution_steps: [`Pour $x$ ${x}s, on paie $${mono(a)}$ €.`, `On ajoute les ${b} € fixes : le prix est $${lin(a, b)}$ €.`],
  };
});

add("egalite-fonctions", ["fonction-affine", "equation"], { "3e": 5 }, (d) => {
  const a = d.int(2, 6), c = d.signed(1, 5), x = d.signed(1, 7), b = d.signed(1, 9), e = (a - c) * x + b;
  if (a <= c || e === 0) return null;
  return {
    type: "numeric", prompt: `On donne $f(x) = ${lin(a, b)}$ et $g(x) = ${lin(c, e)}$. Pour quelle valeur de $x$ a-t-on $f(x) = g(x)$ ?`, answer: x,
    hint: "Écris que les deux expressions sont égales : c'est une équation. Range les lettres d'un côté.",
    solution_steps: [`$${lin(a, b)} = ${lin(c, e)}$.`, `On regroupe les $x$ à gauche : $${lin(a - c, b)} = ${n(e)}$.`, `$${mono(a - c)} = ${n(e - b)}$, donc $x = ${n(x)}$.`],
  };
});
