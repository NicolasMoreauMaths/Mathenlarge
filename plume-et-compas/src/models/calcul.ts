// Modèles « Nombres et calculs » : relatifs, priorités, arithmétique, puissances, racines carrées.

import { define, divisors, isPrime, listEt, m, n, near, p, plus, PRIMES, primeFactors, qcm, r, s, sum, t, TRIPLES } from "./kit.ts";

const { models, add } = define("calcul");
export const calcul = models;

/** 12 → « 2^2 * 3 » (écriture avec puissances, comme dans les leçons de 4e et 3e) */
const factored = (x: number): string => {
  const f = primeFactors(x);
  return [...new Set(f)].map((q) => { const k = f.filter((y) => y === q).length; return k > 1 ? `${q}^${k}` : `${q}`; }).join(" * ");
};
/** a × 10^e écrit en décimal, sans erreur d'arrondi */
const dec = (a: number, e: number): number => Number(`${a}e${e}`);
/** 45 000 → [4,5 ; 4] */
const sci = (x: number): [number, number] => { const e = Math.floor(Math.log10(Math.abs(x)) + 1e-12); return [r(dec(x, -e)), e]; };

// ───────────── Relatifs : additions et soustractions ─────────────

add("somme-relatifs", ["relatifs", "addition"], { "5e": 1 }, (d) => {
  const a = -d.int(2, 12), b = d.int(2, 15);
  if (a + b === 0) return null;
  const [x, y] = d.chance(0.5) ? [a, b] : [b, a];
  const big = Math.max(-a, b), small = Math.min(-a, b);
  return {
    type: "numeric", prompt: `Calcule : $${p(x)} + ${p(y)}$`, answer: a + b,
    hint: "Les deux nombres sont de signes contraires. Lequel a la plus grande distance à zéro ?",
    solution_steps: [
      `Signes contraires : les distances à zéro sont ${-a} et ${b}.`,
      `La plus grande est ${big} : le résultat est ${a + b > 0 ? "positif" : "négatif"}.`,
      `${m(`${big} - ${small} = ${big - small}`)}, donc le résultat est ${m(a + b)}.`,
    ],
  };
});

add("somme-negatifs", ["relatifs", "addition"], { "5e": 2 }, (d) => {
  const a = d.int(3, 18), b = d.int(3, 18);
  return {
    type: "numeric", prompt: `Calcule : $(-${a}) + (-${b})$`, answer: -(a + b),
    hint: "Les deux nombres ont le même signe : le résultat garde ce signe. Que fais-tu des distances à zéro ?",
    solution_steps: ["Les deux nombres sont négatifs : la somme est négative.", `Distance à zéro : $${a} + ${b} = ${a + b}$, donc le résultat est $-${a + b}$.`],
  };
});

add("difference-relatifs", ["relatifs", "soustraction"], { "5e": 3 }, (d) => {
  const a = d.signed(2, 12), b = d.chance(0.7) ? -d.int(2, 14) : d.int(2, 14);
  if (a > 0 && b > 0 && a > b) return null;
  return {
    type: "numeric", prompt: `Calcule : $${p(a)} - ${p(b)}$`, answer: a - b,
    hint: "Soustraire un nombre, c'est ajouter son opposé. Transforme d'abord la soustraction en addition.",
    solution_steps: [`L'opposé de $${n(b)}$ est $${n(-b)}$.`, `$${p(a)} - ${p(b)} = ${p(a)} + ${p(-b)}$.`, `Le résultat est $${n(a - b)}$.`],
  };
});

add("oppose", ["relatifs"], { "5e": 1 }, (d) => {
  const x = d.chance(0.5) ? d.signed(2, 60) : (d.chance(0.5) ? 1 : -1) * d.dec(1, 9);
  return {
    type: "numeric", prompt: `Quel est l'opposé de $${n(x)}$ ?`, answer: -x,
    hint: "Un nombre et son opposé sont à la même distance de zéro. Que devient le signe ?",
    solution_steps: ["Pour trouver l'opposé d'un nombre, on change son signe.", `L'opposé de $${n(x)}$ est $${n(-x)}$ : leur somme est égale à zéro.`],
  };
});

add("comparer-relatifs", ["relatifs", "comparaison"], { "5e": 1 }, (d) => {
  const small = d.chance(0.5);
  const l = d.mix([-d.int(8, 15), -d.int(2, 7), d.int(0, 1), d.int(2, 12)]);
  const sorted = [...l].sort((a, b) => a - b), right = small ? sorted[0]! : sorted[3]!;
  return {
    ...qcm(m(right), l.map(m)), prompt: `Quel est le plus ${small ? "petit" : "grand"} de ces nombres ?`,
    hint: "Imagine ces nombres sur une droite graduée. Lequel est le plus à " + (small ? "gauche ?" : "droite ?"),
    solution_steps: [`Dans l'ordre croissant : $${sorted.map(n).join(" < ")}$.`, `Le plus ${small ? "petit" : "grand"} est ${m(right)}.`],
  };
});

add("comparer-decimaux-relatifs", ["relatifs", "comparaison", "decimaux"], { "5e": 3 }, (d) => {
  const a = d.int(2, 8), k = d.int(1, 8), x = r(-a - k / 10);
  const l = [x, -a, r(-a - 1), r(-a + 0.5)];
  const sorted = [...l].sort((u, v) => u - v);
  const row = (o: number[]) => `$${o.map(n).join(" < ")}$`;
  return {
    ...qcm(row(sorted), [row([...sorted].reverse()), row([sorted[1]!, sorted[0]!, sorted[2]!, sorted[3]!]), row([sorted[0]!, sorted[2]!, sorted[1]!, sorted[3]!])]),
    prompt: "Quel rangement dans l'ordre croissant est correct ?",
    hint: "Deux nombres négatifs : le plus petit est celui qui est le plus loin de zéro.",
    solution_steps: ["Tous ces nombres sont négatifs : plus la distance à zéro est grande, plus le nombre est petit.", `${row(sorted)}.`],
  };
});

add("somme-algebrique", ["relatifs", "somme-algebrique"], { "5e": 4 }, (d) => {
  const [a, b, c, e] = [-d.int(2, 12), d.int(2, 15), -d.int(2, 9), d.int(3, 15)];
  const pos = [b, -c].filter((x) => x > 0), res = a + b - c - e;
  return {
    type: "numeric", prompt: `Calcule : $${p(a)} + ${b} - ${p(c)} - ${e}$`, answer: res,
    hint: "Transforme les soustractions en additions. Regroupe ensuite les positifs d'un côté, les négatifs de l'autre.",
    solution_steps: [
      `Soustractions → additions : $${p(a)} + ${b} + ${-c} + (-${e})$.`,
      `Les positifs : $${pos.join(" + ")} = ${sum(pos)}$. Les négatifs : $${p(a)} + (-${e}) = ${n(a - e)}$.`,
      `$${sum(pos)} - ${e - a} = ${n(res)}$.`,
    ],
  };
});

add("relatifs-decimaux", ["relatifs", "decimaux", "somme-algebrique"], { "5e": 5 }, (d) => {
  const h = () => d.int(1, 7) + 0.5;
  const [a, b, c, e] = [-h(), d.int(2, 9), -h(), d.int(2, 12)];
  const res = r(a + b - c - e);
  return {
    type: "numeric", prompt: `Calcule : $${p(a)} + ${b} - ${p(c)} - ${e}$`, answer: res,
    hint: "Commence par transformer les soustractions en additions. Puis additionne les positifs entre eux et les négatifs entre eux.",
    solution_steps: [
      `$${p(a)} + ${b} + ${n(-c)} + (-${e})$.`,
      `Les positifs : $${b} + ${n(-c)} = ${n(b - c)}$. Les négatifs : $${p(a)} + (-${e}) = ${n(a - e)}$.`,
      `$${n(b - c)} - ${n(e - a)} = ${n(res)}$.`,
    ],
  };
});

add("relatif-manquant", ["relatifs", "somme-algebrique"], { "5e": 5 }, (d) => {
  const a = -d.int(3, 12), x = d.signed(2, 12), b = a + x;
  if (b === 0) return null;
  return {
    type: "numeric", prompt: `Quel nombre faut-il écrire à la place du « ? » : $${p(a)} + ? = ${n(b)}$`, answer: x,
    hint: "Place les deux nombres sur une droite graduée. De combien te déplaces-tu, et de quel côté ?",
    solution_steps: [`Le nombre cherché est la différence $${n(b)} - ${p(a)}$.`, `Soustraire, c'est ajouter l'opposé : $${n(b)} + ${-a} = ${n(x)}$.`, `Vérification : $${p(a)} + ${p(x)} = ${n(b)}$.`],
  };
});

add("temperature", ["relatifs", "probleme"], { "5e": 4 }, (d) => {
  const a = -d.int(1, 8), up = d.int(4, 12), down = d.int(5, 15), res = a + up - down;
  return {
    ...qcm(`${t(res)} °C`, [...[a + up + down, a - up - down, -res].filter((x) => x !== res), ...near(res)].map((x) => `${t(x)} °C`)),
    prompt: `Il fait ${t(a)} °C le matin. La température monte de ${up} °C, puis baisse de ${down} °C. Quelle température fait-il le soir ?`,
    hint: "Suis la température sur un thermomètre : une montée, puis une descente.",
    solution_steps: [`$${p(a)} + ${up} = ${n(a + up)}$.`, `$${n(a + up)} - ${down} = ${n(res)}$ : il fait ${t(res)} °C le soir.`],
  };
});

add("distance-droite", ["relatifs", "reperage"], { "5e": 4 }, (d) => {
  const a = -d.int(2, 15), b = d.chance(0.6) ? d.int(2, 15) : -d.int(1, 14);
  if (b <= a) return null;
  return {
    type: "numeric", prompt: `Sur une droite graduée, quelle est la distance entre les points d'abscisses $${n(a)}$ et $${n(b)}$ ?`, answer: b - a,
    hint: b > 0 ? "Pars du premier point et va jusqu'à zéro. Puis continue jusqu'au second point." : "Les deux points sont du même côté de zéro. Compte les graduations de l'un à l'autre.",
    solution_steps: b > 0
      ? [`Du premier point à zéro : ${-a} unités. De zéro au second point : ${b} unités.`, `$${-a} + ${b} = ${b - a}$.`]
      : [`Distances à zéro : ${-a} et ${-b}, du même côté de zéro.`, `$${-a} - ${-b} = ${b - a}$.`],
  };
});

// ───────────── Priorités ─────────────

add("produit-prioritaire", ["priorites"], { "5e": 1 }, (d) => {
  const [a, b, c] = [d.int(2, 15), d.int(2, 9), d.int(2, 9)];
  return {
    type: "numeric", prompt: `Calcule : $${a} + ${b} * ${c}$`, answer: a + b * c,
    hint: "Il y a une addition et une multiplication. Laquelle est prioritaire ?",
    solution_steps: ["La multiplication est prioritaire sur l'addition.", `$${b} * ${c} = ${b * c}$, puis $${a} + ${b * c} = ${a + b * c}$.`],
  };
});

add("difference-prioritaire", ["priorites"], { "5e": 2 }, (d) => {
  const div = d.chance(0.4), b = d.int(2, 9), c = d.int(2, 6);
  const mid = div ? b : b * c, a = mid + d.int(3, 20);
  const op = div ? `${b * c} : ${c}` : `${b} * ${c}`;
  return {
    type: "numeric", prompt: `Calcule : $${a} - ${op}$`, answer: a - mid,
    hint: `Ne calcule pas de gauche à droite tout de suite. Quelle opération passe avant la soustraction ?`,
    solution_steps: [`La ${div ? "division" : "multiplication"} est prioritaire : $${op} = ${mid}$.`, `$${a} - ${mid} = ${a - mid}$.`],
  };
});

add("parentheses", ["priorites", "parentheses"], { "5e": 3 }, (d) => {
  const a = d.int(2, 7), b = d.int(6, 12), c = d.int(2, 5), e = d.int(2, 15);
  return {
    type: "numeric", prompt: `Calcule : $${a} * (${b} - ${c}) + ${e}$`, answer: a * (b - c) + e,
    hint: "On effectue en premier ce qui est entre parenthèses. Ensuite, quelle opération est prioritaire ?",
    solution_steps: [`Les parenthèses d'abord : $${b} - ${c} = ${b - c}$.`, `Puis la multiplication : $${a} * ${b - c} = ${a * (b - c)}$.`, `$${a * (b - c)} + ${e} = ${a * (b - c) + e}$.`],
  };
});

add("parentheses-qcm", ["priorites", "parentheses"], { "5e": 3 }, (d) => {
  const [b, c, k] = [d.int(2, 6), d.int(2, 6), d.int(2, 4)], a = (b + c) * k + d.int(2, 12), right = a - (b + c) * k;
  return {
    ...qcm(m(right), [(a - (b + c)) * k, a - b + c * k, a - (b + c * k), ...near(right)].map(m)),
    prompt: `Calcule : $${a} - (${b} + ${c}) * ${k}$`,
    hint: "Trois étapes, dans l'ordre : les parenthèses, la multiplication, puis la soustraction.",
    solution_steps: [`$${b} + ${c} = ${b + c}$.`, `$${b + c} * ${k} = ${(b + c) * k}$.`, `$${a} - ${(b + c) * k} = ${right}$.`],
  };
});

add("division-puis-produit", ["priorites", "parentheses"], { "5e": 4 }, (d) => {
  const [b, c, q, k] = [d.int(2, 5), d.int(1, 5), d.int(2, 6), d.int(2, 5)], a = (b + c) * q;
  return {
    type: "numeric", prompt: `Calcule : $${a} : (${b} + ${c}) * ${k}$`, answer: q * k,
    hint: "Après les parenthèses, il reste une division et une multiplication. Dans quel sens les effectues-tu ?",
    solution_steps: [`Les parenthèses : $${b} + ${c} = ${b + c}$.`, `Puis de gauche à droite : $${a} : ${b + c} = ${q}$.`, `$${q} * ${k} = ${q * k}$.`],
  };
});

add("parentheses-emboitees", ["priorites", "parentheses"], { "5e": 5 }, (d) => {
  const [k, b, c, e, f] = [d.int(2, 4), d.int(2, 6), d.int(2, 5), d.int(2, 6), d.int(2, 12)];
  const inside = b + c * e, a = k * inside + d.int(1, 20), res = a - k * inside + f;
  return {
    type: "numeric", prompt: `Calcule : $${a} - ${k} * (${b} + ${c} * ${e}) + ${f}$`, answer: res,
    hint: "Commence dans les parenthèses, et là aussi respecte les priorités.",
    solution_steps: [`Dans les parenthèses : $${b} + ${c} * ${e} = ${b} + ${c * e} = ${inside}$.`, `$${k} * ${inside} = ${k * inside}$.`, `De gauche à droite : $${a} - ${k * inside} + ${f} = ${res}$.`],
  };
});

add("decimaux-calcul", ["decimaux", "calcul-mental"], { "5e": 1 }, (d) => {
  const a = d.dec(1, 9), b = d.dec(1, 9);
  return {
    type: "numeric", prompt: `Calcule : $${n(a)} + ${n(b)}$`, answer: r(a + b),
    hint: "Additionne les dixièmes entre eux. Que se passe-t-il quand tu dépasses dix dixièmes ?",
    solution_steps: [`Les unités : $${Math.floor(a)} + ${Math.floor(b)} = ${Math.floor(a) + Math.floor(b)}$.`, `Les dixièmes : $${n(a - Math.floor(a))} + ${n(b - Math.floor(b))} = ${n(a - Math.floor(a) + b - Math.floor(b))}$.`, `En tout : $${n(a + b)}$.`],
  };
});

add("decimaux-soustraction", ["decimaux"], { "5e": 2 }, (d) => {
  const b = d.dec(1, 8), a = r(b + d.dec(2, 9));
  return {
    type: "numeric", prompt: `Calcule : $${n(a)} - ${n(b)}$`, answer: r(a - b),
    hint: "Aligne bien les virgules. Tu peux aussi chercher ce qu'il faut ajouter au plus petit pour atteindre le plus grand.",
    solution_steps: [`On enlève d'abord ${Math.floor(b)} : $${n(a)} - ${Math.floor(b)} = ${n(a - Math.floor(b))}$.`, `Puis ${n(b - Math.floor(b))} : $${n(a - Math.floor(b))} - ${n(b - Math.floor(b))} = ${n(a - b)}$.`],
  };
});

// ───────────── Divisibilité, nombres premiers ─────────────

add("reste-division", ["division-euclidienne"], { "5e": 2 }, (d) => {
  const b = d.int(3, 9), q = d.int(3, 12), rest = d.int(1, b - 1), a = b * q + rest, quotient = d.chance(0.5);
  return {
    type: "numeric", prompt: `Quel est le ${quotient ? "quotient" : "reste"} de la division euclidienne de ${a} par ${b} ?`, answer: quotient ? q : rest,
    hint: `Récite la table de ${b}. Quel est le plus grand résultat qui ne dépasse pas ${a} ?`,
    solution_steps: [`$${b} * ${q} = ${b * q}$ et $${b} * ${q + 1} = ${b * (q + 1)}$, qui dépasse ${a}.`, `$${a} = ${b} * ${q} + ${rest}$, avec $${rest} < ${b}$.`, `Le ${quotient ? `quotient est ${q}` : `reste est ${rest}`}.`],
  };
});

add("dividende", ["division-euclidienne"], { "5e": 4 }, (d) => {
  const b = d.int(4, 12), q = d.int(6, 15), rest = d.int(1, b - 1);
  return {
    type: "numeric", prompt: `Dans une division euclidienne, le diviseur est ${b}, le quotient est ${q} et le reste est ${rest}. Quel est le dividende ?`, answer: b * q + rest,
    hint: "Remonte la division à l'envers : reforme d'abord les parts complètes. Que manque-t-il encore ?",
    solution_steps: [`$${b} * ${q} = ${b * q}$.`, `On ajoute le reste : $${b * q} + ${rest} = ${b * q + rest}$.`],
  };
});

add("boites", ["division-euclidienne", "probleme"], { "5e": 3 }, (d) => {
  const [b, what, box] = d.pick([[6, "œufs", "boîtes"], [8, "macarons", "coffrets"], [5, "balles", "tubes"], [12, "crayons", "pochettes"], [4, "yaourts", "packs"]] as const);
  const q = d.int(4, 12), rest = d.int(1, b - 1), a = b * q + rest;
  return {
    type: "numeric", prompt: `On range ${a} ${what} dans des ${box} de ${b}. Combien de ${box} faut-il pour tout ranger ?`, answer: q + 1,
    hint: `Cherche d'abord combien de ${box} tu remplis entièrement. Que fais-tu de ce qui reste ?`,
    solution_steps: [`$${a} = ${b} * ${q} + ${rest}$ : on remplit ${q} ${box}.`, `Il reste ${rest} ${rest > 1 ? what : what.replace(/s$/, "")} : il faut en prendre une de plus.`.replace("une de plus", box === "boîtes" || box === "pochettes" ? "une de plus" : "un de plus"), `Il faut ${q + 1} ${box}.`],
  };
});

add("multiple", ["divisibilite", "criteres"], { "5e": 2 }, (d) => {
  const k = d.pick([3, 5, 9]), right = k * d.int(12, 60);
  if (k === 5 && right % 10 === 0) return null;
  const wrongs = d.mix(Array.from({ length: 40 }, (_, i) => right - 20 + i).filter((x) => x % k !== 0 && x > 20));
  const digits = String(right).split("");
  return {
    ...qcm(m(right), wrongs.map(m)), prompt: `Lequel de ces nombres est divisible par ${k} ?`,
    hint: k === 5 ? "Regarde seulement le chiffre des unités." : "Additionne les chiffres de chaque nombre. Que cherches-tu dans cette somme ?",
    solution_steps: k === 5
      ? ["Un nombre est divisible par 5 quand son chiffre des unités est 0 ou 5.", `C'est le cas de ${right} : $${right} = 5 * ${right / 5}$.`]
      : [`Un nombre est divisible par ${k} quand la somme de ses chiffres est un multiple de ${k}.`, `$${digits.join(" + ")} = ${sum(digits.map(Number))}$, donc ${right} est divisible par ${k}.`],
  };
});

add("premier", ["nombres-premiers"], { "5e": 2, "4e": 1, "3e": 1 }, (d, level) => {
  const max = level === "5e" ? 30 : level === "4e" ? 50 : 99;
  const right = d.pick(PRIMES.filter((q) => q > 6 && q <= max));
  const wrongs = d.some(Array.from({ length: max }, (_, i) => i + 1).filter((x) => x > 8 && x % 2 === 1 && !isPrime(x)), 3);
  if (wrongs.length < 3) return null;
  return {
    ...qcm(m(right), wrongs.map(m)), prompt: "Lequel de ces nombres est premier ?",
    hint: "Un nombre premier a exactement deux diviseurs. Barre ceux qui sont dans une table de multiplication.",
    solution_steps: [`${wrongs.map((w) => { const f = primeFactors(w)[0]!; return `$${w} = ${f} * ${w / f}$`; }).join(", ")} : ils ne sont pas premiers.`, `${right} n'a que deux diviseurs, 1 et lui-même : il est premier.`],
  };
});

add("nombre-diviseurs", ["divisibilite", "diviseurs"], { "5e": 3 }, (d) => {
  const x = d.pick([12, 15, 16, 18, 20, 21, 27, 28, 30, 32, 35, 40, 42, 45, 50]), l = divisors(x);
  const pairs = l.filter((k) => k * k <= x).map((k) => `$${k} * ${x / k}$`);
  return {
    type: "numeric", prompt: `Combien le nombre ${x} a-t-il de diviseurs ?`, answer: l.length,
    hint: "Cherche les diviseurs par deux : quand tu en trouves un, sa multiplication t'en donne un autre.",
    solution_steps: [`${x} s'écrit ${pairs.join(" ; ")}.`, `Ses diviseurs sont ${listEt(l)}.`, `Il y en a ${l.length}.`],
  };
});

add("chiffre-cache", ["divisibilite", "criteres"], { "5e": 4 }, (d) => {
  const [a, c, k] = [d.int(1, 9), d.int(0, 9), 9];
  const need = (k - ((a + c) % k)) % k;
  if (need === 0) return null;
  return {
    type: "numeric", prompt: `Un nombre s'écrit ${a}, puis un chiffre caché, puis ${c}. Quel est ce chiffre, si le nombre est divisible par 9 ?`, answer: need,
    hint: "Additionne les deux chiffres que tu connais. Que doit-on ajouter pour atteindre un multiple de 9 ?",
    solution_steps: ["La somme des chiffres doit être un multiple de 9.", `$${a} + ${c} = ${a + c}$ et $${a + c} + ${need} = ${a + c + need}$, qui est un multiple de 9.`, `Le nombre est ${a}${need}${c}.`],
  };
});

add("billes", ["divisibilite", "multiples", "probleme"], { "5e": 5 }, (d) => {
  const [u, v] = d.pick([[5, 3], [4, 3], [5, 4], [7, 3], [6, 5]] as const), ru = d.int(1, u - 1);
  const lo = d.int(2, 6) * 10, ok = Array.from({ length: 9 }, (_, i) => lo + 1 + i).filter((x) => x % u === ru && x % v === 0);
  if (ok.length !== 1) return null;
  const x = ok[0]!, multiples = Array.from({ length: 9 }, (_, i) => lo + 1 + i).filter((y) => y % v === 0);
  if (multiples.length < 2) return null;
  const who = d.pick(["Léa", "Sami", "Jade", "Noé", "Inès"]);
  return {
    type: "numeric", prompt: `${who} a entre ${lo} et ${lo + 10} billes. Par paquets de ${v}, il n'en reste aucune ; par paquets de ${u}, il en reste ${ru}. Combien de billes a ${who} ?`, answer: x,
    hint: `Écris d'abord les nombres possibles qui sont dans la table de ${v}. Essaie ensuite des paquets de ${u}.`,
    solution_steps: [`Multiples de ${v} entre ${lo} et ${lo + 10} : ${listEt(multiples)}.`, ...multiples.slice(0, 4).map((y) => `$${y} = ${u} * ${Math.floor(y / u)} + ${y % u}$${y === x ? " : c'est lui." : "."}`)],
  };
});

add("decomposition", ["nombres-premiers", "facteurs-premiers"], { "4e": 3, "3e": 2 }, (d, level) => {
  const pool = level === "4e" ? [2, 2, 3, 3, 5, 7] : [2, 2, 2, 3, 3, 5, 7, 11], f = d.some(pool, level === "4e" ? 3 : 4).sort((a, b) => a - b);
  const x = f.reduce((a, b) => a * b, 1);
  if (x > (level === "4e" ? 260 : 700) || new Set(f).size < 2) return null;
  const [a, b, ...rest] = f as [number, number, ...number[]];
  const biggest = f[f.length - 1]!, rem = x / biggest;
  const merged = [a * b, ...rest].join(" * ");
  const bad = [merged, `${rem} * ${biggest}`, `${x / 2 === Math.floor(x / 2) ? `2 * ${x / 2}` : `3 * ${x / 3}`}`, `1 * ${f.slice(0, -1).join(" * ")}`, factored(x + f[0]!)];
  const steps: string[] = []; let y = x;
  for (const q of f) { steps.push(`$${y} : ${q} = ${y / q}$`); y /= q; }
  return {
    ...qcm(`$${factored(x)}$`, bad.filter((w) => w !== factored(x)).map((w) => `$${w}$`)), prompt: `Quelle est la décomposition de ${x} en produit de facteurs premiers ?`,
    hint: "Divise par le plus petit nombre premier possible, et recommence avec le quotient. Tous les facteurs doivent être premiers.",
    solution_steps: [`${steps.join(", ")}.`, `$${x} = ${f.join(" * ")}$, c'est-à-dire $${factored(x)}$.`],
  };
});

add("diviseur-commun", ["pgcd", "diviseurs"], { "3e": 3 }, (d) => {
  const g = d.pick([4, 6, 8, 9, 10, 12, 14, 15]), [a, b] = d.pick([[2, 3], [3, 4], [2, 5], [3, 5], [4, 5]] as const);
  const x = g * a, y = g * b;
  return {
    type: "numeric", prompt: `Quel est le plus grand diviseur commun à ${x} et ${y} ?`, answer: g,
    hint: "Écris la liste des diviseurs de chaque nombre. Lesquels sont dans les deux listes ?",
    solution_steps: [`Diviseurs de ${x} : ${listEt(divisors(x))}.`, `Diviseurs de ${y} : ${listEt(divisors(y))}.`, `Le plus grand qui est dans les deux listes est ${g}.`],
  };
});

add("partage-egal", ["pgcd", "probleme"], { "3e": 4 }, (d) => {
  const g = d.int(4, 15), [a, b] = d.pick([[2, 3], [3, 5], [3, 4], [2, 7], [4, 5], [5, 7]] as const);
  const [u, v, box] = d.pick([["sucettes", "bonbons", "sachets"], ["roses", "tulipes", "bouquets"], ["stylos", "cahiers", "colis"], ["billes", "toupies", "lots"]] as const);
  const x = g * a, y = g * b;
  return {
    type: "numeric", prompt: `On répartit ${x} ${u} et ${y} ${v} dans des ${box} tous identiques, sans aucun reste. Combien de ${box} peut-on faire au maximum ?`, answer: g,
    hint: `Le nombre de ${box} doit diviser les deux quantités. On veut le plus grand possible.`,
    solution_steps: [`Le nombre de ${box} est un diviseur commun à ${x} et ${y}.`, `$${x} = ${factored(x)}$ et $${y} = ${factored(y)}$.`, `Le plus grand diviseur commun est ${g} : ${g} ${box}, avec ${a} ${u} et ${b} ${v} dans chacun.`],
  };
});

add("carre-parfait", ["facteurs-premiers", "carres-parfaits"], { "3e": 5 }, (d) => {
  const k = d.pick([2, 3, 5, 6, 7]), q = d.pick([2, 3, 4, 5, 6]), x = k * q * q;
  if (x > 200) return null;
  return {
    type: "numeric", prompt: `Quel est le plus petit entier positif par lequel il faut multiplier ${x} pour obtenir un carré parfait ?`, answer: k,
    hint: "Décompose ce nombre en facteurs premiers. Dans un carré parfait, chaque facteur peut se ranger par paires.",
    solution_steps: [`$${x} = ${primeFactors(x).join(" * ")}$.`, `Il manque ${primeFactors(k).length > 1 ? "les facteurs" : "un facteur"} ${listEt(primeFactors(k))} pour n'avoir que des paires.`, `$${x} * ${k} = ${x * k} = ${k * q}^2$.`],
  };
});

// ───────────── Relatifs : produits et quotients ─────────────

const minusCount = (l: number[]) => l.filter((x) => x < 0).length;
const signRule = (l: number[]): string => {
  const k = minusCount(l);
  return `On compte les signes « − » : il y en a ${k}, un nombre ${k % 2 ? "impair" : "pair"}, donc le résultat est ${k % 2 ? "négatif" : "positif"}.`;
};

add("produit-relatifs", ["relatifs", "multiplication", "regle-des-signes"], { "4e": 1 }, (d) => {
  const a = d.signed(2, 9), b = a < 0 ? d.signed(2, 9) : -d.int(2, 9);
  return {
    type: "numeric", prompt: `Calcule : $${p(a)} * ${p(b)}$`, answer: a * b,
    hint: "Trouve d'abord le signe : combien y a-t-il de signes « moins » ?",
    solution_steps: [signRule([a, b]), `$${Math.abs(a)} * ${Math.abs(b)} = ${Math.abs(a * b)}$, donc le résultat est ${m(a * b)}.`],
  };
});

add("quotient-relatifs", ["relatifs", "division", "regle-des-signes"], { "4e": 2 }, (d) => {
  const q = d.signed(2, 9), b = q < 0 && d.chance(0.5) ? d.int(2, 9) : -d.int(2, 9), a = q * b;
  return {
    type: "numeric", prompt: `Calcule : $${p(a)} : ${p(b)}$`, answer: q,
    hint: "La règle des signes est la même que pour une multiplication. Compte les signes « moins ».",
    solution_steps: [signRule([a, b]), `$${Math.abs(a)} : ${Math.abs(b)} = ${Math.abs(q)}$, donc le résultat est ${m(q)}.`],
  };
});

add("produit-trois-facteurs", ["relatifs", "multiplication", "regle-des-signes"], { "4e": 2 }, (d) => {
  const l = [d.signed(2, 5), d.signed(2, 5), d.signed(2, 6)];
  if (minusCount(l) === 0) return null;
  const right = l.reduce((a, b) => a * b, 1), abs = l.map(Math.abs);
  return {
    ...qcm(m(right), [-right, sum(l), -sum(l), right + l[2]!, right * 2].map(m)), prompt: `Calcule : $${l.map(p).join(" * ")}$`,
    hint: "Compte les signes « moins » pour trouver le signe du produit. Multiplie ensuite les nombres sans leur signe.",
    solution_steps: [signRule(l), `$${abs.join(" * ")} = ${Math.abs(right)}$, donc le résultat est ${m(right)}.`],
  };
});

add("facteur-manquant", ["relatifs", "multiplication"], { "4e": 3 }, (d) => {
  const a = d.signed(2, 9), x = d.signed(2, 12);
  if (a > 0 && x > 0) return null;
  return {
    type: "numeric", prompt: `Quel nombre remplace le « ? » : $${p(a)} * ? = ${n(a * x)}$`, answer: x,
    hint: "Cherche d'abord le nombre sans son signe. Ensuite, quel signe faut-il pour obtenir ce résultat ?",
    solution_steps: [`Le nombre cherché est $${n(a * x)} : ${p(a)}$.`, `$${Math.abs(a * x)} : ${Math.abs(a)} = ${Math.abs(x)}$, et le signe est ${x < 0 ? "négatif" : "positif"} : c'est ${m(x)}.`, `Vérification : $${p(a)} * ${p(x)} = ${n(a * x)}$.`],
  };
});

add("priorites-relatifs", ["relatifs", "priorites"], { "4e": 3, "3e": 1 }, (d) => {
  const a = -d.int(2, 7), b = d.int(2, 7), c = d.signed(2, 12), res = a * b + c;
  return {
    type: "numeric", prompt: `Calcule : $${p(a)} * ${b} ${plus(c)}$`, answer: res,
    hint: "Quelle opération passe en premier ? Pense ensuite à la règle des signes.",
    solution_steps: [`La multiplication est prioritaire : $${p(a)} * ${b} = ${n(a * b)}$.`, `$${n(a * b)} ${plus(c)} = ${n(res)}$.`],
  };
});

add("soustraire-produit", ["relatifs", "priorites"], { "4e": 3, "3e": 2 }, (d) => {
  const a = d.signed(2, 12), b = d.int(2, 6), c = -d.int(2, 7), res = a - b * c;
  return {
    type: "numeric", prompt: `Calcule : $${n(a)} - ${b} * ${p(c)}$`, answer: res,
    hint: "La multiplication est prioritaire. Attention ensuite : que veut dire soustraire un nombre négatif ?",
    solution_steps: [`$${b} * ${p(c)} = ${n(b * c)}$.`, `$${n(a)} - ${p(b * c)} = ${n(a)} + ${-b * c}$ : soustraire, c'est ajouter l'opposé.`, `Le résultat est ${m(res)}.`],
  };
});

add("deux-produits", ["relatifs", "priorites"], { "4e": 4 }, (d) => {
  const [a, b, c, e] = [-d.int(2, 7), d.signed(2, 6), d.int(2, 6), d.int(2, 6)], res = a * b - c * e;
  return {
    type: "numeric", prompt: `Calcule : $${p(a)} * ${p(b)} - ${c} * ${e}$`, answer: res,
    hint: "Il y a deux multiplications : effectue-les toutes les deux avant de soustraire.",
    solution_steps: [`$${p(a)} * ${p(b)} = ${n(a * b)}$ et $${c} * ${e} = ${c * e}$.`, `$${n(a * b)} - ${c * e} = ${n(res)}$.`],
  };
});

add("quotient-et-produit", ["relatifs", "priorites"], { "4e": 4 }, (d) => {
  const q = -d.int(2, 7), b = d.int(2, 6), c = -d.int(2, 6), e = d.int(2, 6), res = q - c * e;
  return {
    type: "numeric", prompt: `Calcule : $${p(q * b)} : ${b} - ${p(c)} * ${e}$`, answer: res,
    hint: "Divisions et multiplications d'abord. Garde la soustraction pour la fin.",
    solution_steps: [`$${p(q * b)} : ${b} = ${n(q)}$ et $${p(c)} * ${e} = ${n(c * e)}$.`, `$${n(q)} - ${p(c * e)} = ${n(q)} + ${-c * e}$.`, `Le résultat est ${m(res)}.`],
  };
});

add("parenthese-et-carre", ["relatifs", "priorites", "puissances"], { "4e": 5 }, (d) => {
  const e = d.pick([2, 3]), sq = e * e, b = d.int(2, 6), c = d.int(2, 6), q = d.signed(2, 5), a = q * sq + b * c;
  if (a <= 0) return null;
  return {
    type: "numeric", prompt: `Calcule : $(${a} - ${b} * ${c}) : (-${e})^2$`, answer: q,
    hint: "Occupe-toi d'abord des parenthèses, puis du carré. La division vient en dernier.",
    solution_steps: [`$${a} - ${b} * ${c} = ${a} - ${b * c} = ${n(q * sq)}$.`, `$(-${e})^2 = (-${e}) * (-${e}) = ${sq}$.`, `$${p(q * sq)} : ${sq} = ${n(q)}$.`],
  };
});

add("signe-produit", ["relatifs", "regle-des-signes"], { "4e": 5 }, (d) => {
  const total = d.int(15, 40), pos = d.int(5, total - 5), neg = total - pos;
  return {
    ...qcm(neg % 2 ? "Négatif" : "Positif", [neg % 2 ? "Positif" : "Négatif", "Le produit est nul", "On ne peut pas savoir"]),
    prompt: `Un produit comporte ${total} facteurs non nuls, dont ${pos} sont positifs. Quel est son signe ?`,
    hint: "Combien y a-t-il de facteurs négatifs ? Ce nombre est-il pair ou impair ?",
    solution_steps: [`Facteurs négatifs : $${total} - ${pos} = ${neg}$.`, `${neg} est ${neg % 2 ? "impair : le produit est négatif" : "pair : le produit est positif"}.`],
  };
});

// ───────────── Carrés, racines, puissances ─────────────

add("carre-relatif", ["puissances", "relatifs", "carres"], { "4e": 2, "3e": 1 }, (d) => {
  const a = d.int(2, 12);
  return {
    ...qcm(m(a * a), [-a * a, 2 * a, -2 * a, a * a + a].map(m)), prompt: `Calcule : $(-${a})^2$`,
    hint: "Un carré, c'est un nombre multiplié par lui-même. Écris les deux facteurs, avec leur signe.",
    solution_steps: [`$(-${a})^2 = (-${a}) * (-${a})$.`, `Deux signes « − » : le résultat est positif, c'est ${m(a * a)}.`],
  };
});

add("moins-carre", ["puissances", "relatifs", "carres"], { "4e": 3 }, (d) => {
  const a = d.int(2, 12);
  return {
    ...qcm(m(-a * a), [a * a, 2 * a, -2 * a, -a * a - a].map(m)), prompt: `Calcule : $-${a}^2$`,
    hint: "Il n'y a pas de parenthèses. Le carré porte-t-il sur le signe « moins » ?",
    solution_steps: [`Sans parenthèses, le carré porte seulement sur ${a} : $${a}^2 = ${a * a}$.`, `On garde le signe « − » devant : ${m(-a * a)}.`],
  };
});

add("cube", ["puissances", "cubes"], { "4e": 2, "3e": 1 }, (d, level) => {
  const [a, e] = d.pick<readonly [number, number]>(level === "4e" ? [[2, 3], [3, 3], [4, 3], [5, 3], [2, 4], [10, 3], [1, 6], [2, 5]] : [[2, 5], [2, 4], [3, 3], [3, 4], [4, 3], [5, 3], [2, 6], [10, 4]]);
  const res = a ** e, l = Array(e).fill(a) as number[];
  return {
    type: "numeric", prompt: `Calcule : $${a}^${e}$`, answer: res,
    hint: "L'exposant indique combien de fois on écrit le nombre dans la multiplication.",
    solution_steps: [`$${a}^${e} = ${l.join(" * ")}$ : on multiplie, on n'additionne pas.`, `Le résultat est ${m(res)}.`],
  };
});

add("puissance-negatif", ["puissances", "relatifs"], { "4e": 4, "3e": 2 }, (d) => {
  const [a, e] = d.pick([[2, 3], [3, 3], [2, 4], [2, 5], [1, 7], [1, 8], [4, 3], [10, 3], [5, 3], [3, 4]] as const), res = (-a) ** e;
  return {
    type: "numeric", prompt: `Calcule : $(-${a})^${e}$`, answer: res,
    hint: "Écris tous les facteurs, puis compte les signes « moins ».",
    solution_steps: [`Le facteur $(-${a})$ est écrit ${e} fois : il y a ${e} signes « − », donc le résultat est ${e % 2 ? "négatif" : "positif"}.`, `$${a}^${e} = ${a ** e}$, donc le résultat est ${m(res)}.`],
  };
});

add("carre", ["puissances", "carres"], { "4e": 1 }, (d) => {
  const a = d.int(4, 12);
  return {
    ...qcm(m(a * a), [2 * a, a * a + a, a * a - a, a + 2].map(m)), prompt: `Combien vaut $${a}^2$ ?`,
    hint: "Le carré d'un nombre, c'est ce nombre multiplié par lui-même.",
    solution_steps: [`$${a}^2 = ${a} * ${a} = ${a * a}$.`],
  };
});

add("racine", ["racine-carree"], { "4e": 1, "3e": 1 }, (d) => {
  const a = d.int(3, 12);
  return {
    type: "numeric", prompt: `Calcule : $sqrt(${a * a})$`, answer: a,
    hint: "Quel nombre positif, multiplié par lui-même, donne le nombre sous la racine ?",
    solution_steps: [`$${a}^2 = ${a} * ${a} = ${a * a}$.`, `Donc $sqrt(${a * a}) = ${a}$.`],
  };
});

add("somme-racines", ["racine-carree", "priorites"], { "4e": 3, "3e": 2 }, (d) => {
  const a = d.int(3, 12), b = d.int(2, 11), minus = d.chance(0.4) && a > b, res = minus ? a - b : a + b;
  if (a === b) return null;
  const op = minus ? "-" : "+";
  return {
    type: "numeric", prompt: `Calcule : $sqrt(${a * a}) ${op} sqrt(${b * b})$`, answer: res,
    hint: "Calcule chaque racine carrée séparément. Tu ne peux pas tout regrouper sous une seule racine.",
    solution_steps: [`$sqrt(${a * a}) = ${a}$ et $sqrt(${b * b}) = ${b}$.`, `$${a} ${op} ${b} = ${res}$.`],
  };
});

add("racine-somme-carres", ["racine-carree", "puissances", "priorites"], { "4e": 5, "3e": 4 }, (d) => {
  const [a, b, c] = d.pick(TRIPLES), minus = d.chance(0.4);
  return minus ? {
    type: "numeric", prompt: `Calcule : $sqrt(${c}^2 - ${a}^2)$`, answer: b,
    hint: "Termine tout le calcul sous la racine avant de t'occuper d'elle.",
    solution_steps: [`$${c}^2 - ${a}^2 = ${c * c} - ${a * a} = ${b * b}$.`, `$sqrt(${b * b}) = ${b}$ car $${b} * ${b} = ${b * b}$.`],
  } : {
    type: "numeric", prompt: `Calcule : $sqrt(${a}^2 + ${b}^2)$`, answer: c,
    hint: "Termine tout le calcul sous la racine avant de t'occuper d'elle.",
    solution_steps: [`$${a}^2 + ${b}^2 = ${a * a} + ${b * b} = ${c * c}$.`, `$sqrt(${c * c}) = ${c}$ car $${c} * ${c} = ${c * c}$.`, `Attention : ce n'est pas $${a} + ${b}$.`],
  };
});

add("encadrer-racine", ["racine-carree", "encadrement"], { "4e": 4, "3e": 3 }, (d) => {
  const a = d.int(3, 11), x = d.int(a * a + 1, (a + 1) * (a + 1) - 1);
  return {
    type: "numeric", prompt: `$sqrt(${x})$ est compris entre deux entiers consécutifs. Quel est le plus petit des deux ?`, answer: a,
    hint: "Récite les carrés parfaits. Entre lesquels se trouve le nombre sous la racine ?",
    solution_steps: [`$${a}^2 = ${a * a}$ et $${a + 1}^2 = ${(a + 1) ** 2}$.`, `$${a * a} < ${x} < ${(a + 1) ** 2}$, donc $${a} < sqrt(${x}) < ${a + 1}$.`],
  };
});

add("difference-carres", ["puissances", "priorites"], { "4e": 4, "3e": 2 }, (d, level) => {
  const a = d.int(4, 11), b = d.int(2, a - 1), plusSign = level === "3e" && d.chance(0.5), res = plusSign ? a * a + b * b : a * a - b * b;
  const op = plusSign ? "+" : "-";
  return {
    type: "numeric", prompt: `Calcule : $${a}^2 ${op} ${b}^2$`, answer: res,
    hint: "Les puissances passent avant les additions et les soustractions. Calcule chaque carré.",
    solution_steps: [`$${a}^2 = ${a * a}$ et $${b}^2 = ${b * b}$.`, `$${a * a} ${op} ${b * b} = ${res}$.`],
  };
});

add("somme-avec-carre-negatif", ["puissances", "relatifs", "priorites"], { "4e": 5, "3e": 3 }, (d) => {
  const a = d.int(2, 20), b = d.int(2, 4), c = d.int(2, 5), res = a - b * c * c;
  return {
    type: "numeric", prompt: `Calcule : $${a} - ${b} * (-${c})^2$`, answer: res,
    hint: "L'ordre des priorités : la puissance, puis la multiplication, puis la soustraction.",
    solution_steps: [`$(-${c})^2 = ${c * c}$.`, `$${b} * ${c * c} = ${b * c * c}$.`, `$${a} - ${b * c * c} = ${n(res)}$.`],
  };
});

add("nombre-au-carre", ["racine-carree", "relatifs"], { "4e": 5 }, (d) => {
  const a = d.int(5, 15);
  return {
    type: "numeric", prompt: `Je suis un nombre négatif et mon carré vaut ${a * a}. Qui suis-je ?`, answer: -a,
    hint: "Deux nombres ont ce carré. Lequel est négatif ?",
    solution_steps: [`$${a}^2 = ${a * a}$ et $(-${a})^2 = ${a * a}$.`, `Le nombre cherché est négatif : c'est ${m(-a)}.`],
  };
});

add("priorites-puissances", ["puissances", "priorites", "relatifs"], { "3e": 5 }, (d) => {
  const [a, b, c, e, f] = [d.pick([2, 3]), d.int(2, 5), d.int(2, 4), d.int(2, 5), d.int(6, 9)], k = d.pick([2, 3]);
  const x = a ** k * b, y = (e - f) ** 2, res = x - c * y;
  return {
    type: "numeric", prompt: `Calcule : $${a}^${k} * ${b} - ${c} * (${e} - ${f})^2$`, answer: res,
    hint: "Commence par la parenthèse, puis les puissances. Les multiplications viennent ensuite.",
    solution_steps: [`$${e} - ${f} = ${e - f}$ et $(${e - f})^2 = ${y}$.`, `$${a}^${k} * ${b} = ${a ** k} * ${b} = ${x}$ et $${c} * ${y} = ${c * y}$.`, `$${x} - ${c * y} = ${n(res)}$.`],
  };
});

// ───────────── Puissances de 10, notation scientifique ─────────────

add("puissance-dix-decimal", ["puissances-de-10", "exposant-negatif"], { "4e": 2, "3e": 1 }, (d) => {
  const e = d.int(1, 5), neg = d.chance(0.6), right = n(dec(1, neg ? -e : e));
  return {
    ...qcm(m(right), [n(dec(1, neg ? e : -e)), n(dec(1, neg ? -e - 1 : e + 1)), n(neg ? -10 * e : 10 * e), n(dec(1, neg ? -e + 1 : e - 1))].map(m)),
    prompt: `Quelle est l'écriture décimale de $10^${neg ? -e : e}$ ?`,
    hint: neg ? "Un exposant négatif ne donne pas un nombre négatif. À quel rang se place le chiffre 1 ?" : "L'exposant indique le nombre de zéros après le 1.",
    solution_steps: neg ? [`$10^-${e} = 1/10^${e} = 1/${n(10 ** e)}$.`, `C'est ${m(right)} : le 1 est au ${rankDec(e)} rang après la virgule.`] : [`$10^${e}$ s'écrit avec un 1 suivi de ${e} zéro${s(e)}.`, `C'est ${m(right)}.`],
  };
});
function rankDec(e: number): string { return e === 1 ? "premier" : `${e}e`; }

add("ecriture-decimale", ["puissances-de-10", "notation-scientifique"], { "4e": 3, "3e": 3 }, (d) => {
  const a = d.dec(1, 9), e = d.chance(0.5) ? d.int(2, 5) : -d.int(1, 4), res = dec(a, e);
  return {
    type: "numeric", prompt: `Donne l'écriture décimale de $${n(a)} * 10^${e}$.`, answer: r(res),
    hint: e > 0 ? "Multiplier par une puissance de 10 rend le nombre plus grand. De combien de rangs chaque chiffre avance-t-il ?" : "L'exposant est négatif : le nombre devient plus petit. De combien de rangs ?",
    solution_steps: e > 0 ? [`$10^${e} = ${n(10 ** e)}$.`, `$${n(a)} * ${n(10 ** e)} = ${n(res)}$.`] : [`$10^${e} = 1/${n(10 ** -e)}$ : on divise par ${n(10 ** -e)}.`, `$${n(a)} : ${n(10 ** -e)} = ${n(res)}$.`],
  };
});

add("scientifique-grand", ["puissances-de-10", "notation-scientifique"], { "4e": 3, "3e": 3 }, (d) => {
  const a = d.dec(1, 9), e = d.int(3, 7), x = dec(a, e);
  const w = (u: number, k: number) => `$${n(u)} * 10^${k}$`;
  return {
    ...qcm(w(a, e), [w(r(a * 10), e - 1), w(a, e - 1), w(a, e + 1), w(r(a / 10), e + 1)]), prompt: `Quelle est la notation scientifique de ${n(x)} ?`,
    hint: "Le premier nombre doit avoir un seul chiffre avant la virgule, et ce n'est pas zéro.",
    solution_steps: [`Le nombre compris entre 1 et 10 est $${n(a)}$.`, `$${n(x)} = ${n(a)} * ${n(10 ** e)} = ${n(a)} * 10^${e}$.`],
  };
});

add("scientifique-petit", ["puissances-de-10", "notation-scientifique", "exposant-negatif"], { "4e": 4, "3e": 4 }, (d) => {
  const a = d.dec(1, 9), e = d.int(2, 5), x = dec(a, -e);
  const w = (u: number, k: number) => `$${n(u)} * 10^${k}$`;
  return {
    ...qcm(w(a, -e), [w(a, e), w(r(a * 10), -e - 1), w(a, -e - 1), w(a, -e + 1)]), prompt: `Quelle est la notation scientifique de ${n(x)} ?`,
    hint: "Ce nombre est plus petit que 1 : que peux-tu dire de l'exposant ? Garde un seul chiffre non nul avant la virgule.",
    solution_steps: [`Le nombre compris entre 1 et 10 est $${n(a)}$.`, `$${n(x)} = ${n(a)} : ${n(10 ** e)}$, donc $${n(x)} = ${n(a)} * 10^-${e}$.`],
  };
});

add("produit-puissances-dix", ["puissances-de-10", "produit-de-puissances"], { "4e": 4, "3e": 2 }, (d) => {
  const a = d.int(2, 7), b = d.chance(0.5) ? -d.int(1, 6) : d.int(2, 5), q = d.chance(0.35), res = q ? a - b : a + b;
  if (res === 0) return null;
  const w = (k: number) => `$10^${k}$`;
  return {
    ...qcm(w(res), [w(q ? a + b : a - b), w(a * b), `$100^${res}$`, w(res + 1)]), prompt: `Écris $10^${a} ${q ? ":" : "*"} 10^${b}$ sous la forme d'une seule puissance de 10.`,
    hint: q ? "Imagine les facteurs 10 : certains se simplifient. Que fait-on avec les exposants ?" : "Compte tous les facteurs 10. Que fait-on avec les exposants ?",
    solution_steps: [q ? "Quand on divise deux puissances de 10, on soustrait les exposants." : "Quand on multiplie deux puissances de 10, on additionne les exposants.", `$${a} ${q ? "-" : "+"} ${p(b)} = ${n(res)}$, donc le résultat est ${w(res)}.`],
  };
});

add("produit-puissances-lettre", ["puissances", "produit-de-puissances"], { "3e": 3 }, (d) => {
  const x = d.pick(["a", "x", "b"]), a = d.int(2, 6), b = d.int(2, 5);
  return {
    type: "expression", prompt: `Écris sous la forme d'une seule puissance de $${x}$ : $${x}^${a} * ${x}^${b}$`, answer: `${x}^${a + b}`, answer_form: "expanded",
    hint: "Imagine que tu écris tous les facteurs les uns à la suite des autres. Combien y en a-t-il ?",
    solution_steps: [`Il y a ${a} facteurs $${x}$, puis encore ${b} facteurs $${x}$.`, `$${a} + ${b} = ${a + b}$, donc $${x}^${a} * ${x}^${b} = ${x}^${a + b}$.`],
  };
});

add("puissance-de-puissance", ["puissances"], { "3e": 4 }, (d) => {
  const x = d.pick(["a", "x", "b"]), a = d.int(2, 4), b = d.int(2, 3);
  return {
    type: "expression", prompt: `Écris sous la forme d'une seule puissance de $${x}$ : $(${x}^${a})^${b}$`, answer: `${x}^${a * b}`, answer_form: "expanded",
    hint: "La parenthèse est multipliée plusieurs fois par elle-même. Combien de facteurs y a-t-il en tout ?",
    solution_steps: [`$(${x}^${a})^${b} = ${Array(b).fill(`${x}^${a}`).join(" * ")}$.`, `$${Array(b).fill(a).join(" + ")} = ${a * b}$, donc le résultat est $${x}^${a * b}$.`],
  };
});

add("produit-scientifique", ["puissances-de-10", "notation-scientifique", "produit-de-puissances"], { "4e": 5, "3e": 4 }, (d) => {
  const a = d.int(2, 4), b = d.int(2, Math.floor(9 / a)), e = d.int(3, 8), f = -d.int(2, 6);
  if (e + f === 0) return null;
  const w = (u: number, k: number) => `$${n(u)} * 10^${k}$`;
  return {
    ...qcm(w(a * b, e + f), [w(a + b, e + f), w(a * b, e - f), w(a * b, e * f), w(a + b, e - f)]), prompt: `Donne la notation scientifique de $(${a} * 10^${e}) * (${b} * 10^${f})$.`,
    hint: "Regroupe les nombres d'un côté et les puissances de 10 de l'autre.",
    solution_steps: [`Les nombres : $${a} * ${b} = ${a * b}$.`, `Les puissances de 10 : $${e} + (${f}) = ${e + f}$, donc $10^${e} * 10^${f} = 10^${e + f}$.`, `Le résultat est ${w(a * b, e + f)}.`],
  };
});

add("quotient-scientifique", ["puissances-de-10", "quotient-de-puissances"], { "3e": 5 }, (d) => {
  const b = d.int(2, 4), q = d.int(2, Math.floor(9 / b)), f = d.int(2, 5), e = f + d.int(1, 4), res = q * 10 ** (e - f);
  return {
    type: "numeric", prompt: `Donne l'écriture décimale de $(${b * q} * 10^${e}) : (${b} * 10^${f})$.`, answer: res,
    hint: "Divise les nombres entre eux, puis les puissances de 10 entre elles.",
    solution_steps: [`$${b * q} : ${b} = ${q}$.`, `$10^${e} : 10^${f} = 10^${e - f}$ : on soustrait les exposants.`, `$${q} * 10^${e - f} = ${n(res)}$.`],
  };
});

add("comparer-scientifique", ["puissances-de-10", "notation-scientifique", "comparaison"], { "3e": 4 }, (d) => {
  const e = d.int(3, 6), [a, b, c] = [d.dec(1, 3), d.dec(5, 9), d.dec(7, 9)];
  const w = (u: number, k: number) => `$${n(u)} * 10^${k}$`;
  return {
    ...qcm(w(a, e + 1), [w(b, e), w(c, e - 1), w(9.9, -e)]), prompt: "Lequel de ces nombres est le plus grand ?",
    hint: "Ils sont tous en notation scientifique : regarde d'abord les puissances de 10.",
    solution_steps: ["En notation scientifique, le plus grand exposant donne le plus grand nombre.", `Ici, c'est $10^${e + 1}$ : le plus grand est ${w(a, e + 1)}, soit ${n(dec(a, e + 1))}.`],
  };
});

add("lumiere", ["puissances-de-10", "notation-scientifique", "probleme"], { "4e": 5, "3e": 5 }, (d) => {
  const time = d.pick([10, 20, 30, 50, 100, 200, 300, 500]), total = 3e5 * time, [a, e] = sci(total);
  const w = (u: number, k: number) => `$${n(u)} * 10^${k}$ km`;
  return {
    ...qcm(w(a, e), [w(a, e - 1), w(a, e + 1), w(r(a * 2), e), w(3, 5)]), prompt: `La lumière parcourt environ $3 * 10^5$ km par seconde. Quelle distance parcourt-elle en ${time} secondes ?`,
    hint: "La distance est proportionnelle à la durée. Écris aussi la durée avec une puissance de 10.",
    solution_steps: [`$3 * 10^5 * ${time} = ${n(total)}$.`, `En notation scientifique : ${w(a, e)}.`],
    solution_table: [["Durée (s)", "1", `${time}`], ["Distance (km)", "$3 * 10^5$", "?"]],
  };
});

add("nombre-mystere-carre", ["racine-carree", "facteurs-premiers"], { "3e": 5 }, (d) => {
  const [a, b] = d.pick([[2, 3], [2, 5], [3, 5], [2, 7]] as const), i = d.int(1, 2), x = a ** i * b;
  return {
    type: "numeric", prompt: `Je suis un entier positif et mon carré vaut $${a}^${2 * i} * ${b}^2$. Qui suis-je ?`, answer: x,
    hint: "Partage les facteurs en deux groupes identiques.",
    solution_steps: [`$${a}^${2 * i} * ${b}^2 = (${i > 1 ? `${a}^${i}` : a} * ${b}) * (${i > 1 ? `${a}^${i}` : a} * ${b})$.`, `Le nombre est $${i > 1 ? `${a}^${i}` : a} * ${b} = ${x}$.`, `Vérification : $${x}^2 = ${x * x}$.`],
  };
});

