// Énigmes à code (cadenas des rencontres) : quelques indices à croiser, un code
// à deux, trois ou quatre chiffres. Comme les autres modèles, leurs nombres
// changent à chaque partie et suivent la classe ; elles ne sortent jamais en
// combat (champ `lock` : seule une rencontre peut les demander).
// Dans un texte, :nom-du-dessin: montre une petite icône du jeu.

import type { Level } from "../schemas/common.ts";
import { Reroll } from "../engine/models.ts";
import type { Dice, Draft, Model } from "../engine/models.ts";
import { gcd, lin, m, n, sum } from "./kit.ts";

export const enigmes: Model[] = [];
type Riddle = Omit<Draft, "type" | "answer"> & { answer: string };
const LEVELS: Record<Level, number> = { "5e": 2, "4e": 3, "3e": 3 };
function lock(slug: string, theme: string, tags: string[], make: (d: Dice, level: Level) => Riddle | null): void {
  for (const [level, difficulty] of Object.entries(LEVELS) as [Level, number][]) {
    enigmes.push({ id: `${theme}-${level}-m-${slug}`, theme, level, difficulty, tags, lock: slug, make: (d) => { const x = make(d, level); return x && { type: "code", ...x }; } });
  }
}
const RANKS = ["Premier chiffre", "Deuxième chiffre", "Troisième chiffre"];
const opened = (code: string): string => `Le code est ${[...code].join(" - ")}.`;

// ───────────── Le casier : un nombre mystère ─────────────

lock("casier", "calcul", ["divisibilite", "probleme"], (d, level) => {
  const unit = d.pick(level === "5e"
    ? [{ v: 5, say: "Mon nombre est un multiple de 5, mais il est impair.", why: "Un multiple de 5 finit par 0 ou 5. Il est impair, donc il finit par 5." },
       { v: 0, say: "Mon nombre est un multiple de 10.", why: "Un multiple de 10 finit toujours par 0." }]
    : [{ v: 5, say: "Mon nombre est un multiple de 5, mais il est impair.", why: "Un multiple de 5 finit par 0 ou 5. Il est impair, donc il finit par 5." },
       { v: 2, say: "Mon chiffre des unités est le seul nombre premier pair.", why: "Le seul nombre premier pair est 2 : le nombre finit par 2." },
       { v: 9, say: "Mon chiffre des unités est le carré de 3.", why: "$3^2 = 9$ : le nombre finit par 9." },
       { v: 7, say: "Mon chiffre des unités a pour carré 49.", why: "$7^2 = 49$ : le nombre finit par 7." }]);
  const links: { say: string; ok: (c: number, x: number) => boolean }[] = [
    { say: "Mon chiffre des dizaines est le double de mon chiffre des centaines.", ok: (c, x) => x === 2 * c },
    { say: "Mon chiffre des centaines est le double de mon chiffre des dizaines.", ok: (c, x) => c === 2 * x },
    { say: "Mon chiffre des dizaines est le triple de mon chiffre des centaines.", ok: (c, x) => x === 3 * c },
    { say: "Mon chiffre des centaines a 5 de plus que mon chiffre des dizaines.", ok: (c, x) => c === x + 5 },
    { say: "Mon chiffre des dizaines a 5 de plus que mon chiffre des centaines.", ok: (c, x) => x === c + 5 },
  ];
  const link = d.pick(links);
  const left = Array.from({ length: 90 }, (_, i) => 100 + 10 * i + unit.v).filter((x) => link.ok(Math.floor(x / 100), Math.floor(x / 10) % 10));
  const total = (x: number) => sum([...String(x)].map(Number));
  const code = d.pick(left), s = total(code), nine = s % 9 === 0 && d.chance(0.7);
  if (left.filter((x) => (nine ? total(x) % 9 === 0 : total(x) === s)).length !== 1) return null;
  return {
    prompt: "Un mot est collé sur le casier : « Mon code est un nombre à trois chiffres. À toi de le trouver ! »",
    clues: [{ text: unit.say }, { text: link.say }, { text: nine ? "Mon nombre est un multiple de 9." : `La somme de mes trois chiffres est ${s}.` }],
    answer: String(code),
    hint: "Commence par le chiffre des unités. Écris ensuite tous les nombres qui respectent aussi le deuxième indice.",
    solution_steps: [
      unit.why,
      `Avec le deuxième indice, il reste : ${left.join(" ; ")}.`,
      nine ? "Un nombre est un multiple de 9 quand la somme de ses chiffres est un multiple de 9." : "On calcule la somme des chiffres de chacun.",
      `Seul ${code} convient : $${[...String(code)].join(" + ")} = ${s}$.`,
    ],
  };
});

// ───────────── Le coffre aux dessins : chaque dessin cache un nombre ─────────────

const DRAWINGS = [["card-gomme", "gomme"], ["supply-craie", "craie"], ["supply-gouter", "croissant"], ["supply-parapluie", "parapluie"], ["supply-loupe", "loupe"], ["relic-cartable", "cartable"], ["card-tortue", "tortue"]] as const;

lock("coffre", "litteral", ["equations", "mise-en-equation", "probleme"], (d, level) => {
  const [A, B, C] = d.some(DRAWINGS, 3).map((x) => `:${x[0]}:`) as [string, string, string];
  const [a, b, c] = d.ints(3, 1, 9) as [number, number, number];
  const order = d.mix([[A, a], [B, b], [C, c]] as [string, number][]);
  const common = {
    prompt: `Chaque dessin cache un chiffre, toujours le même. Les roues du coffre portent, dans l'ordre : ${order.map((o) => o[0]).join(" ")}`,
    answer: order.map((o) => o[1]).join(""),
  };
  const end = `Dans l'ordre des roues : ${order.map((o) => `${o[0]} ${o[1]}`).join(", ")}.`;
  if (level === "5e") {
    if (a < 2 || b < 2) return null;
    return {
      ...common, clues: [{ text: `${A} + ${A} + ${A} = ${3 * a}` }, { text: `${A} + ${B} = ${a + b}` }, { text: `${B} + ${C} + ${C} = ${b + 2 * c}` }],
      hint: "Cherche la ligne où il n'y a qu'un seul dessin différent. Que vaut-il ?",
      solution_steps: [`Trois ${A} font ${3 * a} : $${3 * a} : 3 = ${a}$, donc ${A} vaut ${a}.`, `$${a + b} - ${a} = ${b}$, donc ${B} vaut ${b}.`, `Deux ${C} font $${b + 2 * c} - ${b} = ${2 * c}$, donc ${C} vaut ${c}.`, end],
    };
  }
  if (level === "4e") {
    const k = d.int(2, 4), q = d.int(2, 9);
    if (a < 2 || b < 2) return null;
    return {
      ...common, clues: [{ text: `${k} × ${A} + ${q} = ${k * a + q}` }, { text: `${A} × ${B} = ${a * b}` }, { text: `${A} + ${B} - ${C} = ${a + b - c}`.replace("= -", "= −").replace(" - ", " − ") }],
      hint: "Cherche la ligne où il n'y a qu'un seul dessin. Remonte le calcul à l'envers, une opération à la fois.",
      solution_steps: [`On enlève ${q} : $${k * a + q} - ${q} = ${k * a}$. Puis $${k * a} : ${k} = ${a}$ : ${A} vaut ${a}.`, `$${a * b} : ${a} = ${b}$ : ${B} vaut ${b}.`, `$${a} + ${b} = ${a + b}$. Il faut enlever ${c} pour arriver à ${n(a + b - c).replace("-", "−")} : ${C} vaut ${c}.`, end],
    };
  }
  if (a <= b) return null;
  const k = d.int(2, 4);
  return {
    ...common, clues: [{ text: `${A} + ${B} = ${a + b}` }, { text: `${A} − ${B} = ${a - b}` }, { text: `${k} × ${C} + ${B} = ${k * c + b}` }],
    hint: "Compare les deux premières lignes. Que se passe-t-il si tu les additionnes ?",
    solution_steps: [`On additionne les deux premières lignes : les ${B} s'annulent, et deux ${A} font $${a + b} + ${a - b} = ${2 * a}$.`, `$${2 * a} : 2 = ${a}$ : ${A} vaut ${a}.`, `$${a + b} - ${a} = ${b}$ : ${B} vaut ${b}.`, `$${k * c + b} - ${b} = ${k * c}$, puis $${k * c} : ${k} = ${c}$ : ${C} vaut ${c}.`, end],
  };
});

// ───────────── La porte aux trois pancartes : calculer, puis ranger ─────────────

/** Un calcul de la classe dont le résultat est `v`, et sa dernière étape. */
function sign(d: Dice, level: Level, v: number): [string, string] {
  const kinds: (() => [string, string] | null)[] = level === "5e" ? [
    () => { const b = d.int(2, 5), c = d.int(2, 4); return [`${v + b * c} - ${b} * ${c}`, `${v + b * c} - ${b * c}`]; },
    () => { const b = d.int(2, 4), c = d.int(2, 4); return v > b * c ? [`${v - b * c} + ${b} * ${c}`, `${v - b * c} + ${b * c}`] : null; },
    () => { const k = d.int(2, 4), c = d.int(2, 6); return v % k === 0 ? [`(${v / k + c} - ${c}) * ${k}`, `${v / k} * ${k}`] : null; },
  ] : level === "4e" ? [
    () => { const b = d.int(2, 5), c = d.int(2, 5); return v === b * c ? null : [`${v - b * c < 0 ? "-" : ""}${Math.abs(v - b * c)} + (-${b}) * (-${c})`, `${v - b * c} + ${b * c}`]; },
    () => { const b = d.int(2, 9); return [`-${b} + ${v + b}`, ""]; },
    () => { const k = d.int(2, 4); return v % k === 0 && v > k ? [`(-${k}) * (-${v / k})`, ""] : null; },
    () => { const k = d.int(2, 4); return k ** 2 > v ? [`${k}^2 - ${k ** 2 - v}`, `${k ** 2} - ${k ** 2 - v}`] : null; },
  ] : [
    () => (v > 1 ? [`sqrt(${v * v})`, ""] : null),
    () => { const a = d.int(2, 5), x = d.int(2, 5); return a * x > v ? [`${a} * ${x} - ${a * x - v}`, `${a * x} - ${a * x - v}`] : null; },
    () => { const k = d.int(3, 6); return k ** 2 > v ? [`(-${k})^2 - ${k ** 2 - v}`, `${k ** 2} - ${k ** 2 - v}`] : null; },
    () => { const e = Math.log2(v), k = d.int(2, 4); return Number.isInteger(e) && e > 0 ? [`2^${e + k} / 2^${k}`, `2^${e}`] : null; },
  ];
  for (const make of d.mix(kinds)) { const x = make(); if (x) return x; }
  throw new Reroll("aucun calcul ne donne ce résultat");
}

lock("pancartes", "calcul", ["priorites", "relatifs", "puissances"], (d, level) => {
  const values = d.ints(3, 1, 9), up = d.chance(0.5), code = [...values].sort((a, b) => (up ? a - b : b - a)).join("");
  if (values.join("") === code) return null;
  const signs = values.map((v) => sign(d, level, v)), names = ["rouge", "verte", "bleue"];
  return {
    prompt: `Trois pancartes, trois calculs. En dessous, une flèche : « ${up ? "Du plus petit au plus grand" : "Du plus grand au plus petit"}. »`,
    clues: signs.map(([x], i) => ({ title: `Pancarte ${names[i]}`, text: m(x) })),
    answer: code,
    hint: "Fais les trois calculs avant de toucher aux roues. Relis ensuite ce que dit la flèche.",
    solution_steps: [...signs.map(([x, mid], i) => `Pancarte ${names[i]} : $${x}${mid ? ` = ${mid}` : ""} = ${values[i]}$.`), `${up ? "Du plus petit au plus grand" : "Du plus grand au plus petit"} : ${[...code].join(" ; ")}.`],
  };
});

// ───────────── Le plan du gardien : lire un repère ─────────────

lock("plan", "geometrie", ["reperage", "symetrie-centrale", "translation", "fonction", "image"], (d, level) => {
  if (level === "3e") {
    const ys = d.ints(7, 1, 9).sort((a, b) => a - b), [x1, x2, x3] = d.ints(3, 0, 6) as [number, number, number];
    if (x2 === 0) return null;
    return {
      prompt: "Sur le plan, le gardien a tracé la courbe d'une fonction $f$. Ses trois notes donnent le code.",
      figure: { kind: "plane", x: [0, 7], y: [0, 10], curve: { through: ys.map((y, x): [number, number] => [x, y]), name: "f" } },
      clues: [{ title: RANKS[0]!, text: `l'image de ${x1} par $f$` }, { title: RANKS[1]!, text: `l'antécédent de ${ys[x2]} par $f$` }, { title: RANKS[2]!, text: `$f(${x3})$` }],
      answer: `${ys[x1]}${x2}${ys[x3]}`,
      hint: "Une image se lit sur l'axe vertical. Un antécédent se lit sur l'axe horizontal.",
      solution_steps: [`On part de ${x1} sur l'axe horizontal : la courbe est à la hauteur ${ys[x1]}.`, `On part de ${ys[x2]} sur l'axe vertical : on rejoint la courbe au-dessus de ${x2}.`, `$f(${x3}) = ${ys[x3]}$ : on part de ${x3} sur l'axe horizontal.`, opened(`${ys[x1]}${x2}${ys[x3]}`)],
    };
  }
  const names = d.some(["A", "B", "C", "D", "E", "K", "M", "R", "S", "T"], 4);
  const pts = names.map((name, i) => ({ name, x: i === 0 ? d.int(1, 5) : i === 2 && level === "5e" ? d.int(-5, -1) : d.nz(-5, 5), y: i === 1 ? d.int(1, 5) : i === 2 && level === "4e" ? d.int(-3, -1) : d.nz(-5, 5) }));
  if (pts.some((a, i) => pts.some((b, j) => i < j && Math.abs(a.x - b.x) + Math.abs(a.y - b.y) < 3))) return null;
  const [p, q, r] = pts as [(typeof pts)[0], (typeof pts)[0], (typeof pts)[0]];
  if (p.x === p.y || q.x === q.y) return null;
  const axis = (what: string) => (what === "abscisse" ? "l'axe horizontal" : "l'axe vertical");
  const clues = [{ title: RANKS[0]!, text: `l'abscisse de ${p.name}` }, { title: RANKS[1]!, text: `l'ordonnée de ${q.name}` }];
  const steps = [`Abscisse de ${p.name}, sur ${axis("abscisse")} : ${p.x}.`, `Ordonnée de ${q.name}, sur ${axis("ordonnée")} : ${q.y}.`];
  let third: number;
  if (level === "5e") {
    third = -r.x;
    clues.push({ title: RANKS[2]!, text: `l'abscisse du symétrique de ${r.name} par rapport à l'origine` });
    steps.push(`L'abscisse de ${r.name} est $${r.x}$. Son symétrique par rapport à l'origine a l'abscisse opposée : ${third}.`);
  } else {
    const up = d.int(1 - r.y, 7);
    third = r.y + up;
    clues.push({ title: RANKS[2]!, text: `l'ordonnée de ${r.name} après une translation de ${up} carreaux vers le haut` });
    steps.push(`L'ordonnée de ${r.name} est $${r.y}$. On monte de ${up} : $${r.y} + ${up} = ${third}$.`);
  }
  const code = `${p.x}${q.y}${third}`;
  return {
    prompt: "Regarde bien le plan, sous les indices. Chaque ligne donne un chiffre du code.",
    figure: { kind: "plane", x: [-6, 6], y: [-6, 6], points: pts }, clues, answer: code,
    hint: "L'abscisse se lit sur l'axe horizontal. L'ordonnée se lit sur l'axe vertical.",
    solution_steps: [...steps, opened(code)],
  };
});

// ───────────── La pendule arrêtée : une heure à retrouver ─────────────

const two = (x: number): string => String(x).padStart(2, "0");
const clock = (min: number): string => `${Math.floor(min / 60)} h ${two(min % 60)}`;
const lasts = (min: number): string => (min < 60 ? `${min} min` : min % 60 === 0 ? `${min / 60} h` : `${Math.floor(min / 60)} h ${two(min % 60)} min`);

lock("pendule", "proportionnalite", ["durees", "vitesse", "quatrieme-proportionnelle"], (d, level) => {
  const start = d.int(14, 19) * 60 + 5 * d.int(1, 11);
  const prompt = "La pendule s'est arrêtée quand le gardien a fini sa soirée. Le code est cette heure-là : les heures, puis les minutes.";
  let clues: { title: string; text: string }[], steps: string[], end: number, hint: string, table: string[][] | undefined;
  if (level === "5e") {
    const a = 5 * d.int(4, 11), b = 5 * d.int(3, 11);
    if (a === b || (start % 60) + a < 60) return null;
    end = start + a + b;
    clues = [{ title: "Le début", text: `Il ferme le portail à ${clock(start)}.` }, { title: "La ronde", text: `Il marche ensuite pendant ${lasts(a)}.` }, { title: "Le rangement", text: `Il range les clés pendant ${lasts(b)}, puis s'en va.` }];
    hint = "Avance d'une étape à la fois. Combien de minutes manque-t-il pour arriver à l'heure pile ?";
    steps = [`${clock(start)} plus ${lasts(a)} : il est ${clock(start + a)}.`, `${clock(start + a)} plus ${lasts(b)} : il est ${clock(end)}.`];
  } else {
    const speed = d.pick([3, 4, 5, 6]), minutes = 15 * d.int(1, 7), metres = (speed * 1000 * minutes) / 60;
    if (minutes === 60 || !Number.isInteger(metres / 50)) return null;
    const pause = level === "3e" ? 5 * d.int(2, 7) : 0, laps = level === "3e" ? d.pick([2, 3]) : 1;
    if (metres % laps || !Number.isInteger(metres / laps / 50)) return null;
    end = start + minutes + pause;
    clues = [{ title: "Le début", text: `Il part faire sa ronde à ${clock(start)}.` }, { title: "La ronde", text: laps > 1 ? `Il fait ${laps} tours de ${n(metres / laps)} m, à ${speed} km/h.` : `Il parcourt ${n(metres / 1000)} km, à ${speed} km/h.` }];
    if (pause) clues.push({ title: "La fin", text: `Il boit un café pendant ${pause} min, puis s'en va.` });
    hint = `Cherche d'abord la durée de la ronde. En une heure, il parcourt ${speed} km.`;
    table = [["Distance (m)", n(speed * 1000), n(metres)], ["Durée (min)", "60", "?"]];
    steps = [...(laps > 1 ? [`La ronde mesure $${laps} * ${n(metres / laps)} = ${n(metres)}$ m.`] : []), `En 60 min, il parcourt ${n(speed * 1000)} m. Produit en croix : $${n(metres)} * 60 / ${n(speed * 1000)} = ${minutes}$ min.`, `${clock(start)} plus ${lasts(minutes)} : il est ${clock(start + minutes)}.`, ...(pause ? [`${clock(start + minutes)} plus ${pause} min : il est ${clock(end)}.`] : [])];
  }
  if (end >= 24 * 60) return null;
  const code = two(Math.floor(end / 60)) + two(end % 60);
  return { prompt, clues, answer: code, hint, ...(table ? { solution_table: table } : {}), solution_steps: [...steps, opened(code)] };
});

// ───────────── Le message codé : décaler les lettres ─────────────

const WORDS = ["", "UN", "DEUX", "TROIS", "", "CINQ", "SIX", "SEPT", "HUIT", "NEUF"];
const ABC = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const shift = (word: string, k: number): string => [...word].map((l) => ABC[(ABC.indexOf(l) + k) % 26]).join("");

lock("message", "litteral", ["equations", "programme-de-calcul", "probleme"], (d, level) => {
  const digits = d.some([1, 2, 3, 5, 6, 7, 8, 9], 3), key = d.int(2, 6);
  const a = d.int(2, 5), b = d.int(1, 9);
  let say: string, steps: string[];
  if (level === "5e") {
    say = `Je pense à la clé. Je la multiplie par ${a}, j'ajoute ${b} et je trouve ${a * key + b}.`;
    steps = [`On remonte à l'envers : $${a * key + b} - ${b} = ${a * key}$, puis $${a * key} : ${a} = ${key}$. La clé est ${key}.`];
  } else if (level === "4e") {
    say = `La clé est la solution de $${lin(a, -b)} = ${n(a * key - b)}$.`;
    steps = [`On ajoute ${b} de chaque côté : $${a}x = ${a * key}$.`, `On divise par ${a} : $x = ${key}$. La clé est ${key}.`];
  } else {
    const c = d.int(1, a - 1), e = a * key + b - c * key, side = (k: number, q: number) => lin(k, q);
    say = `La clé est la solution de $${side(a, b)} = ${side(c, e)}$.`;
    const k = a - c;
    steps = [`On enlève $${lin(c, 0)}$ de chaque côté : $${lin(k, b)} = ${e}$.`, `On enlève ${b} : $${lin(k, 0)} = ${e - b}$${k > 1 ? `, puis on divise par ${k} : $x = ${key}$` : ""}. La clé est ${key}.`];
  }
  const words = digits.map((x) => WORDS[x]!);
  return {
    prompt: "Trois mots incompréhensibles sur un papier. Une fois décodés, ils donnent les trois chiffres du code.",
    clues: [
      { title: "Le papier", text: words.map((w) => shift(w, key)).join(" · ") },
      { title: "Au dos", text: "Chaque lettre a avancé dans l'alphabet. Le nombre de rangs, c'est la clé." },
      { title: "La clé", text: say },
      { title: "L'alphabet", text: [...ABC].join(" ") },
    ],
    answer: digits.join(""),
    hint: "Trouve d'abord la clé. Recule ensuite chaque lettre de ce nombre de rangs dans l'alphabet.",
    solution_steps: [...steps, `On recule chaque lettre de ${key} rangs : ${shift(words[0]!, key)[0]} redevient ${words[0]![0]}.`, `Le papier dit : ${words.join(" ")}.`, opened(digits.join(""))],
  };
});

// ───────────── Le bulletin déchiré : une petite série de notes ─────────────

lock("bulletin", "donnees", ["moyenne", "mediane", "etendue"], (d, level) => {
  const count = level === "5e" ? 5 : 7, notes = Array.from({ length: count }, () => d.int(1, 10));
  const sorted = [...notes].sort((a, b) => a - b), total = sum(notes), mean = total / count, median = sorted[(count - 1) / 2]!, range = sorted[count - 1]! - sorted[0]!;
  if (!Number.isInteger(mean) || mean > 9 || median > 9 || range > 9 || range < 1) return null;
  const least = sorted[0]!, twice = [...new Set(notes)].filter((x) => notes.filter((y) => y === x).length > 1);
  const asks: Record<string, [string, number, string]> = {
    mean: ["la moyenne des notes", mean, `Moyenne : $(${notes.join(" + ")}) / ${count} = ${total} / ${count} = ${mean}$.`],
    median: ["la médiane des notes", median, `Médiane : on range les notes, ${sorted.join(" ; ")}. Celle du milieu est ${median}.`],
    range: ["l'étendue des notes", range, `Étendue : $${sorted[count - 1]} - ${least} = ${range}$.`],
    count: ["le nombre de notes", count, `Il y a ${count} notes.`],
    twice: ["la seule note qui apparaît plusieurs fois", twice[0] ?? 0, `La seule note qui revient plusieurs fois est ${twice[0]}.`],
  };
  if (level === "5e" && (twice.length !== 1 || twice[0]! > 9)) return null;
  if (level !== "5e" && mean === median) return null;
  const list = d.mix(level === "5e" ? ["mean", "count", "twice"] : level === "4e" ? ["mean", "median", "count"] : ["mean", "median", "range"]).map((k) => asks[k]!);
  const code = list.map((x) => x[1]).join("");
  return {
    prompt: "Un bulletin déchiré est coincé dans la serrure. On y lit des notes sur 10, et trois lignes au crayon.",
    clues: [{ title: "Les notes", text: notes.join(" ; ") }, ...list.map(([say], i) => ({ title: RANKS[i]!, text: say }))],
    answer: code,
    hint: level === "5e" ? "Pour la moyenne, additionne toutes les notes. En combien de parts égales faut-il ensuite partager ?" : "Pour la médiane, range d'abord les notes dans l'ordre. Laquelle est juste au milieu ?",
    solution_steps: [...list.map((x) => x[2]), opened(code)],
  };
});

// ───────────── Les bocaux du labo : des fractions ─────────────

lock("bocaux", "fractions", ["fraction-d-une-quantite", "addition", "probleme"], (d, level) => {
  const jars = ["rouge", "vert", "bleu"], order = d.mix([0, 1, 2]), values = d.ints(3, level === "5e" ? 2 : 1, 9);
  if (order.join("") === "012") return null;
  const made = values.map((v): [string, string] | null => {
    if (level === "5e") {
      const [p, q] = d.pick(([[1, 3], [1, 4], [1, 5], [2, 3], [3, 4], [2, 5], [3, 5], [4, 5]] as const).filter(([k]) => v % k === 0 && v > k));
      const all = (v / p) * q;
      return p === 1 ? [`Il y a ${all} billes. On en prend $1/${q}$.`, `$${all} : ${q} = ${v}$`] : [`Il y a ${all} billes. On en prend les $${p}/${q}$.`, `$${all} : ${q} = ${all / q}$, puis $${p} * ${all / q} = ${v}$`];
    }
    if (level === "4e") {
      const den = d.int(2, 5), k = d.int(2, 3), a = d.int(1, den * v - 1), b = (den * v - a) * k;
      return gcd(a, den) > 1 ? null : [`On verse $${a}/${den}$ de litre, puis $${b}/${den * k}$ de litre.`, `$${a}/${den} + ${b}/${den * k} = ${a * k}/${den * k} + ${b}/${den * k} = ${v * den * k}/${den * k} = ${v}$`];
    }
    const q = d.int(3, 5), p = d.int(2, q - 1), s = d.int(2, 4), left = v * s, all = (left / (q - p)) * q;
    if (gcd(p, q) > 1 || left % (q - p) || all > 60) return null;
    return [`Il y a ${all} billes. On en retire les $${p}/${q}$. On prend ensuite $1/${s}$ de ce qui reste.`, `il reste $${all} - ${p}/${q} * ${all} = ${left}$ billes, puis $1/${s} * ${left} = ${v}$`];
  });
  if (made.some((x) => !x)) return null;
  const code = order.map((i) => values[i]).join("");
  return {
    prompt: `${level === "4e" ? "Combien de litres y a-t-il dans chaque bocal ?" : "Trois bocaux, trois étiquettes."} Sur la porte du labo, trois pastilles : ${order.map((i) => jars[i]).join(", ")}.`,
    clues: made.map((x, i) => ({ title: `Bocal ${jars[i]}`, text: x![0] })),
    answer: code,
    hint: level === "4e" ? "Pour additionner deux fractions, il leur faut le même dénominateur. Regarde ensuite l'ordre des pastilles." : "Pour prendre une fraction d'un nombre, partage-le d'abord en parts égales. Regarde ensuite l'ordre des pastilles.",
    solution_steps: [...made.map((x, i) => `Bocal ${jars[i]} : ${x![1]}.`), `Dans l'ordre des pastilles : ${order.map((i) => `${jars[i]} ${values[i]}`).join(", ")}.`],
  };
});
