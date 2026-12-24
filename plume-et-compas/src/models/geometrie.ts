// Modèles « Géométrie » : angles, longueurs, aires, volumes, conversions, Pythagore, Thalès, agrandissements.
// Les figures sur lesquelles on répond directement sont dans figures.ts.

import { define, n, qcm, r, TRIPLES } from "./kit.ts";
import type { Dice } from "./kit.ts";

const { models, add } = define("geometrie");
export const geometrie = models;

/** Trois lettres de points qui ne se confondent pas avec celles des formules */
const TRI = [["A", "B", "C"], ["R", "S", "T"], ["D", "E", "F"], ["K", "L", "M"], ["I", "J", "K"], ["M", "N", "P"]] as const;
const triple = (d: Dice, max = 26): [number, number, number] => { for (;;) { const [a, b, c] = d.pick(TRIPLES); if (c <= max) return d.chance(0.5) ? [a, b, c] : [b, a, c]; } };

// ───────────── Angles ─────────────

add("angle-triangle", ["angles-triangle"], { "5e": 1, "4e": 1 }, (d) => {
  const a = d.int(4, 20) * 5, b = d.int(4, 20) * 5, c = 180 - a - b;
  if (c < 15) return null;
  return {
    type: "numeric", prompt: `Dans un triangle, deux angles mesurent ${a}° et ${b}°. Combien mesure le troisième ?`, answer: c, unit: "°",
    hint: "Que vaut la somme des trois angles d'un triangle ? Enlève ceux que tu connais.",
    solution_steps: ["La somme des angles d'un triangle est 180°.", `$${a} + ${b} = ${a + b}$ et $180 - ${a + b} = ${c}$ : le troisième angle mesure ${c}°.`],
  };
});

add("angle-rectangle", ["angles-triangle", "angles"], { "5e": 2, "3e": 1 }, (d) => {
  const a = d.int(12, 78);
  if (a === 45) return null;
  return {
    ...qcm(`${90 - a}°`, [`${180 - a}°`, `${90 + a}°`, `${a}°`]), prompt: `Un triangle rectangle a un angle de ${a}°. Combien mesure son autre angle aigu ?`,
    hint: "L'angle droit compte aussi. Combien reste-t-il pour les deux autres angles ?",
    solution_steps: ["Il y a déjà un angle de 90° : les deux autres font 90° à eux deux.", `$90 - ${a} = ${90 - a}$ : l'autre angle mesure ${90 - a}°.`],
  };
});

add("angle-isocele", ["angles-triangle"], { "5e": 3 }, (d) => {
  const top = d.int(2, 14) * 10, base = (180 - top) / 2, ask = d.chance(0.6);
  return ask ? {
    type: "numeric", prompt: `Un triangle isocèle a un angle au sommet principal de ${top}°. Combien mesure chacun des angles à la base ?`, answer: base, unit: "°",
    hint: "Dans un triangle isocèle, les deux angles à la base sont égaux. Que reste-t-il pour eux deux ?",
    solution_steps: [`Pour les deux angles à la base, il reste $180 - ${top} = ${180 - top}$°.`, `Ils sont égaux : $${180 - top} : 2 = ${base}$°.`],
  } : {
    type: "numeric", prompt: `Les angles à la base d'un triangle isocèle mesurent ${base}° chacun. Combien mesure l'angle au sommet principal ?`, answer: top, unit: "°",
    hint: "Compte bien les deux angles à la base, puis complète.",
    solution_steps: [`Les deux angles à la base : $2 * ${base} = ${2 * base}$°.`, `$180 - ${2 * base} = ${top}$ : l'angle au sommet mesure ${top}°.`],
  };
});

add("angle-parallelogramme", ["parallelogramme"], { "5e": 3 }, (d) => {
  const a = d.int(25, 88) + (d.chance(0.5) ? 67 : 0), opp = d.chance(0.4);
  if (a === 90) return null;
  return {
    type: "numeric", prompt: `Dans le parallélogramme ABCD, l'angle de sommet A mesure ${a}°. Combien mesure l'angle de sommet ${opp ? "C" : "B"} ?`, answer: opp ? a : 180 - a, unit: "°",
    hint: opp ? "A et C sont deux sommets opposés. Que sais-tu des angles opposés d'un parallélogramme ?" : "A et B se suivent sur le contour. Que font leurs deux angles réunis ?",
    solution_steps: opp ? ["Dans un parallélogramme, les angles opposés ont la même mesure.", `L'angle de sommet C mesure ${a}°.`] : ["Dans un parallélogramme, deux angles qui se suivent ont pour somme 180°.", `$180 - ${a} = ${180 - a}$ : l'angle de sommet B mesure ${180 - a}°.`],
  };
});

add("angles-doubles", ["angles-triangle"], { "5e": 5 }, (d) => {
  const [k, w] = d.pick([[2, "le double de"], [3, "le triple de"], [4, "quatre fois"], [5, "cinq fois"], [8, "huit fois"], [9, "neuf fois"]] as const), right = d.chance(0.6), tot = right ? 90 : 180, rest = right ? 0 : d.pick([60, 45, 30, 72, 80, 90]);
  const x = (tot - rest) / (k + 1);
  if (!Number.isInteger(x)) return null;
  return {
    type: "numeric", prompt: right ? `Dans un triangle rectangle, un angle aigu vaut ${w} l'autre. Combien mesure le plus petit ?` : `Dans un triangle, un angle mesure ${rest}°. Des deux autres, l'un vaut ${w} l'autre. Combien mesure le plus petit de ces deux-là ?`, answer: x, unit: "°",
    hint: "Compte en parts égales : le petit angle vaut une part. Combien de parts vaut l'autre ?",
    solution_steps: [`Les deux angles font ensemble ${tot - rest}°.`, `Le petit vaut 1 part et l'autre ${k} parts : ${k + 1} parts en tout.`, `$${tot - rest} : ${k + 1} = ${x}$ : le plus petit mesure ${x}°.`],
  };
});

add("inegalite-triangulaire", ["inegalite-triangulaire"], { "5e": 3 }, (d) => {
  const ok = (l: number[]) => { const [a, b, c] = [...l].sort((x, y) => x - y) as [number, number, number]; return c < a + b; };
  const good = d.ints(3, 3, 12), bad: number[][] = [];
  if (!ok(good)) return null;
  for (let i = 0; i < 40 && bad.length < 3; i++) { const l = d.ints(3, 2, 15); const s = [...l].sort((x, y) => x - y); if (s[2]! > s[0]! + s[1]!) bad.push(l); }
  if (bad.length < 3) return null;
  const w = (l: number[]) => l.map((x) => `${x} cm`).join(", "), [a, b, c] = [...good].sort((x, y) => x - y) as [number, number, number], s = [...bad[0]!].sort((x, y) => x - y);
  return {
    ...qcm(w(good), bad.map(w)), prompt: "Avec lesquelles de ces longueurs peut-on construire un triangle ?",
    hint: "Prends le plus grand côté. Les deux autres, mis bout à bout, sont-ils plus longs que lui ?",
    solution_steps: [`$${a} + ${b} = ${a + b}$ et $${a + b} > ${c}$ : le triangle est possible avec ${w(good)}.`, `Pour ${w(bad[0]!)} : $${s[0]} + ${s[1]} = ${s[0]! + s[1]!}$, plus court que ${s[2]}. C'est impossible.`],
  };
});

// ───────────── Périmètres et aires ─────────────

add("rectangle", ["aire", "aires", "perimetre"], { "5e": 1, "4e": 1 }, (d) => {
  const [l, w] = d.ints(2, 2, 12).sort((a, b) => b - a) as [number, number], area = d.chance(0.5);
  return {
    type: "numeric", prompt: `Quel${area ? "le est l'aire" : " est le périmètre"} d'un rectangle de longueur ${l} cm et de largeur ${w} cm ?`, answer: area ? l * w : 2 * (l + w), unit: area ? "cm²" : "cm",
    hint: area ? "L'aire, c'est le nombre de carreaux d'un centimètre de côté qui remplissent la figure." : "Le périmètre, c'est la longueur du contour. Combien de côtés faut-il compter ?",
    solution_steps: area ? [`$${l} * ${w} = ${l * w}$ : l'aire est de ${l * w} cm².`] : [`Une longueur et une largeur : $${l} + ${w} = ${l + w}$ cm.`, `Le contour en compte deux de chaque : $2 * ${l + w} = ${2 * (l + w)}$ cm.`],
  };
});

add("aire-triangle", ["aire"], { "5e": 2 }, (d) => {
  const b = d.int(3, 14), h = d.int(2, 12), back = d.chance(0.35);
  if ((b * h) % 2) return null;
  const A = (b * h) / 2;
  return back ? {
    type: "numeric", prompt: `Un triangle a une aire de ${A} cm² et une base de ${b} cm. Quelle est la hauteur correspondante ?`, answer: h, unit: "cm",
    hint: "Ce triangle est la moitié d'un rectangle. Quelle est l'aire de ce rectangle ?",
    solution_steps: [`Le rectangle correspondant a une aire deux fois plus grande : $2 * ${A} = ${2 * A}$ cm².`, `$${2 * A} : ${b} = ${h}$ cm.`],
  } : {
    type: "numeric", prompt: `Quelle est l'aire d'un triangle de base ${b} cm et de hauteur ${h} cm ?`, answer: A, unit: "cm²",
    hint: "Imagine le rectangle qui a la même base et la même hauteur. Quelle part en occupe le triangle ?",
    solution_steps: [`Le rectangle : $${b} * ${h} = ${b * h}$ cm².`, `Le triangle en occupe la moitié : $${b * h} : 2 = ${A}$ cm².`],
  };
});

add("aire-parallelogramme", ["aire", "parallelogramme"], { "5e": 2 }, (d) => {
  const b = d.int(4, 14), h = d.int(2, 9), side = h + d.int(1, 3);
  return {
    type: "numeric", prompt: `Un parallélogramme a une base de ${b} cm, un autre côté de ${side} cm et une hauteur de ${h} cm. Quelle est son aire ?`, answer: b * h, unit: "cm²",
    hint: "Une des trois longueurs ne sert pas. La hauteur est perpendiculaire à la base.",
    solution_steps: [`On multiplie la base par la hauteur : $${b} * ${h} = ${b * h}$ cm².`, `Le côté de ${side} cm est penché : il ne sert pas pour l'aire.`],
  };
});

add("perimetre-vers-aire", ["aire", "perimetre"], { "5e": 4 }, (d) => {
  const [l, w] = d.ints(2, 2, 12).sort((a, b) => b - a) as [number, number], P = 2 * (l + w);
  return {
    type: "numeric", prompt: `Un rectangle a un périmètre de ${P} cm et une longueur de ${l} cm. Quelle est son aire ?`, answer: l * w, unit: "cm²",
    hint: "Trouve d'abord la largeur. Une longueur et une largeur font la moitié du contour.",
    solution_steps: [`Demi-périmètre : $${P} : 2 = ${l + w}$ cm.`, `Largeur : $${l + w} - ${l} = ${w}$ cm.`, `Aire : $${l} * ${w} = ${l * w}$ cm².`],
  };
});

add("cercle", ["perimetre", "disque"], { "5e": 3 }, (d) => {
  const R = d.pick([2, 3, 4, 5, 6, 10, 15, 20, 50]), dia = d.chance(0.5), P = r(2 * 3.14 * R);
  return {
    type: "numeric", prompt: `Un cercle a pour ${dia ? "diamètre" : "rayon"} ${dia ? 2 * R : R} cm. En prenant π ≈ 3,14, calcule sa longueur.`, answer: P, unit: "cm",
    hint: "La longueur d'un cercle vaut un peu plus de trois diamètres. Quel est le diamètre ici ?",
    solution_steps: [...(dia ? [] : [`Le diamètre est $2 * ${R} = ${2 * R}$ cm.`]), `$3,14 * ${2 * R} = ${n(P)}$ cm.`],
  };
});

add("disque", ["aire", "disque"], { "5e": 4 }, (d) => {
  const R = d.pick([1, 2, 3, 5, 10, 20, 100]), dia = d.chance(0.4), A = r(3.14 * R * R);
  return {
    ...qcm(`${n(A)} cm²`, [r(2 * 3.14 * R), r(3.14 * 4 * R * R), r(3.14 * R), r(6.28 * R * R)].map((x) => `${n(x)} cm²`)), prompt: `Un disque a pour ${dia ? "diamètre" : "rayon"} ${dia ? 2 * R : R} cm. En prenant π ≈ 3,14, quelle est son aire ?`,
    hint: "Pour l'aire, on multiplie le rayon par lui-même, puis par π. Attention à bien utiliser le rayon.",
    solution_steps: [...(dia ? [`Le rayon est $${2 * R} : 2 = ${R}$ cm.`] : []), `$${R} * ${R} = ${n(R * R)}$.`, `$3,14 * ${n(R * R)} = ${n(A)}$ cm².`],
  };
});

add("figure-composee", ["aire", "probleme"], { "5e": 5 }, (d) => {
  const c = d.int(3, 10), h = d.int(2, 8);
  if ((c * h) % 2) return null;
  return {
    type: "numeric", prompt: `Une façade a la forme d'un carré de côté ${c} m surmonté d'un triangle de base ${c} m et de hauteur ${h} m. Quelle est son aire ?`, answer: c * c + (c * h) / 2, unit: "m²",
    hint: "Découpe la façade en deux figures que tu connais. Calcule chaque aire, puis réunis-les.",
    solution_steps: [`Le carré : $${c} * ${c} = ${c * c}$ m².`, `Le triangle : $${c} * ${h} : 2 = ${(c * h) / 2}$ m².`, `En tout : $${c * c} + ${(c * h) / 2} = ${c * c + (c * h) / 2}$ m².`],
  };
});

// ───────────── Conversions ─────────────

const UNITS = {
  l: ["km", "hm", "dam", "m", "dm", "cm", "mm"],
  a: ["km²", "hm²", "dam²", "m²", "dm²", "cm²", "mm²"],
  v: ["m³", "dm³", "cm³", "mm³"],
} as const;

add("conversion-longueur", ["conversions"], { "5e": 1, "4e": 1 }, (d) => {
  const i = d.pick([0, 3, 3, 3, 4, 5]), j = i === 0 ? 3 : d.int(i + 1, 6), k = 10 ** (j - i), up = d.chance(0.5), x = d.chance(0.5) ? d.dec(1, 9) : d.int(2, 40);
  const [from, to, v, res] = up ? [UNITS.l[i]!, UNITS.l[j]!, x, r(x * k)] : [UNITS.l[j]!, UNITS.l[i]!, r(x * k), x];
  return {
    type: "numeric", prompt: `Convertis ${n(v)} ${from} en ${to}.`, answer: res, unit: to,
    hint: `Lequel est le plus grand : 1 ${from} ou 1 ${to} ? Le nombre va-t-il augmenter ou diminuer ?`,
    solution_steps: [`1 ${UNITS.l[i]} = ${n(k)} ${UNITS.l[j]}.`, up ? `$${n(v)} * ${n(k)} = ${n(res)}$ ${to}.` : `$${n(v)} : ${n(k)} = ${n(res)}$ ${to}.`],
  };
});

add("conversion-aire", ["conversions", "aires"], { "5e": 3, "4e": 2 }, (d, level) => {
  const i = d.pick([3, 4, 5, 3]), j = i === 3 && level === "4e" ? d.pick([4, 5]) : i + 1, k = 100 ** (j - i), up = level === "5e" || d.chance(0.5), x = d.chance(0.5) ? d.dec(1, 9) : d.int(2, 30);
  const [from, to, v, res] = up ? [UNITS.a[i]!, UNITS.a[j]!, x, r(x * k)] : [UNITS.a[j]!, UNITS.a[i]!, r(x * k), x];
  return {
    type: "numeric", prompt: `Convertis ${n(v)} ${from} en ${to}.`, answer: res, unit: to,
    hint: `Dans un carré de 1 ${UNITS.l[i]} de côté, combien peux-tu ranger de carrés de 1 ${UNITS.l[j]} de côté ?`,
    solution_steps: [`1 ${UNITS.a[i]} = ${n(k)} ${UNITS.a[j]}${j - i === 1 ? " (10 rangées de 10)" : ""}.`, up ? `$${n(v)} * ${n(k)} = ${n(res)}$ ${to}.` : `$${n(v)} : ${n(k)} = ${n(res)}$ ${to}.`],
  };
});

add("conversion-volume", ["conversions", "volumes", "volume"], { "5e": 4, "4e": 3 }, (d) => {
  const [from, to, k] = d.pick([["L", "cm³", 1000], ["m³", "L", 1000], ["m³", "dm³", 1000], ["dm³", "cm³", 1000], ["cm³", "L", 0.001], ["L", "m³", 0.001], ["L", "dm³", 1]] as const);
  const base = d.chance(0.5) ? d.dec(1, 9) : d.int(2, 30), v = k < 1 ? r(base * 1000) : base, res = r(v * k);
  return {
    type: "numeric", prompt: `Convertis ${n(v)} ${from} en ${to}.`, answer: res, unit: to,
    hint: "Souviens-toi : un litre remplit exactement un cube d'un décimètre de côté.",
    solution_steps: [`1 L = 1 dm³ = 1 000 cm³, et 1 m³ = 1 000 L.`, k === 1 ? `Donc ${n(v)} L = ${n(res)} dm³.` : k > 1 ? `$${n(v)} * 1 000 = ${n(res)}$ ${to}.` : `$${n(v)} : 1 000 = ${n(res)}$ ${to}.`],
  };
});

// ───────────── Volumes ─────────────

add("pave", ["volume", "volumes"], { "5e": 1, "4e": 1 }, (d) => {
  const [a, b, c] = [d.int(2, 9), d.int(2, 6), d.int(2, 10)];
  return {
    type: "numeric", prompt: `Quel est le volume d'un pavé droit de dimensions ${a} cm, ${b} cm et ${c} cm ?`, answer: a * b * c, unit: "cm³",
    hint: "Imagine une couche de petits cubes au fond de la boîte. Combien de couches faut-il pour la remplir ?",
    solution_steps: [`Une couche : $${a} * ${b} = ${a * b}$ cubes de 1 cm³.`, `${c} couches : $${a * b} * ${c} = ${a * b * c}$ cm³.`],
  };
});

add("prisme-cylindre", ["volume"], { "5e": 3 }, (d) => {
  const B = d.int(4, 30), h = d.pick([2, 3, 4, 5, 6, 8, 10, 2.5, 7.5, 1.5]), w = d.pick(["prisme droit", "cylindre"]), back = d.chance(0.35), V = r(B * h);
  return back ? {
    type: "numeric", prompt: `Un ${w} a un volume de ${n(V)} cm³ et une base d'aire ${B} cm². Quelle est sa hauteur ?`, answer: h, unit: "cm",
    hint: "Le volume, c'est la base répétée sur toute la hauteur. Quelle opération permet de revenir en arrière ?",
    solution_steps: ["Le volume est le produit de l'aire de la base par la hauteur.", `$${n(V)} : ${B} = ${n(h)}$ cm.`],
  } : {
    type: "numeric", prompt: `Un ${w} a une base d'aire ${B} cm² et une hauteur de ${n(h)} cm. Quel est son volume ?`, answer: V, unit: "cm³",
    hint: "On empile la base sur toute la hauteur. Quelle opération cela traduit-il ?",
    solution_steps: [`$${B} * ${n(h)} = ${n(V)}$ cm³.`],
  };
});

add("aquarium", ["volume", "conversions", "probleme"], { "5e": 5, "4e": 4 }, (d) => {
  const [a, b, c] = [d.int(3, 10) * 10, d.int(2, 5) * 10, d.int(2, 6) * 10], V = (a * b * c) / 1000;
  return {
    type: "numeric", prompt: `Un aquarium en forme de pavé droit mesure ${a} cm sur ${b} cm sur ${c} cm. Quel est son volume, en litres ?`, answer: V, unit: "L",
    hint: "Convertis les trois dimensions en décimètres avant de multiplier : un décimètre cube, c'est un litre.",
    solution_steps: [`En décimètres : ${a / 10} dm, ${b / 10} dm et ${c / 10} dm.`, `$${a / 10} * ${b / 10} * ${c / 10} = ${V}$ dm³, c'est-à-dire ${V} L.`],
  };
});

add("piscine", ["volume", "probleme"], { "5e": 5 }, (d) => {
  const [a, b, h] = [d.int(5, 25), d.int(3, 10), d.pick([1.2, 1.5, 2, 1.4, 1.8, 2.5])], V = r(a * b * h);
  return {
    type: "numeric", prompt: `Une piscine en forme de pavé droit mesure ${a} m sur ${b} m. On y verse ${n(V)} m³ d'eau. Quelle est la hauteur de l'eau ?`, answer: h, unit: "m",
    hint: "Quelle est l'aire du fond ? Un mètre de hauteur d'eau représente alors combien de mètres cubes ?",
    solution_steps: [`Le fond : $${a} * ${b} = ${a * b}$ m².`, `$${n(V)} : ${a * b} = ${n(h)}$ m.`],
  };
});

add("pyramide", ["volumes", "volume", "pyramide"], { "4e": 2, "3e": 2 }, (d) => {
  const B = d.int(3, 30), h = d.int(3, 15), V = (B * h) / 3, w = d.pick(["Une pyramide", "Un cône"]);
  if (!Number.isInteger(V)) return null;
  return {
    type: "numeric", prompt: `${w} a une base d'aire ${B} cm² et une hauteur de ${h} cm. Calcule son volume.`, answer: V, unit: "cm³",
    hint: "Imagine d'abord la boîte de même base et de même hauteur. Le solide pointu n'en occupe que le tiers.",
    solution_steps: [`Base et hauteur : $${B} * ${h} = ${B * h}$.`, `On prend le tiers : $${B * h} : 3 = ${V}$ cm³.`],
  };
});

add("pyramide-carree", ["volumes", "volume", "pyramide"], { "4e": 3, "3e": 3 }, (d) => {
  const c = d.int(2, 10), h = d.int(3, 15), V = (c * c * h) / 3;
  if (!Number.isInteger(V)) return null;
  return {
    type: "numeric", prompt: `Une pyramide a pour base un carré de côté ${c} cm et pour hauteur ${h} cm. Calcule son volume.`, answer: V, unit: "cm³",
    hint: "Commence par l'aire de la base carrée. N'oublie pas que le solide est pointu.",
    solution_steps: [`Aire de la base : $${c} * ${c} = ${c * c}$ cm².`, `$${c * c} * ${h} = ${c * c * h}$, et on prend le tiers : $${c * c * h} : 3 = ${V}$ cm³.`],
  };
});

add("pyramide-hauteur", ["volumes", "volume", "pyramide"], { "4e": 5, "3e": 4 }, (d) => {
  const B = d.int(4, 30), h = d.int(3, 15), V = (B * h) / 3, w = d.pick(["Une pyramide", "Un cône"]);
  if (!Number.isInteger(V)) return null;
  return {
    type: "numeric", prompt: `${w} a un volume de ${V} cm³ et une base d'aire ${B} cm². Calcule sa hauteur.`, answer: h, unit: "cm",
    hint: "Ce volume est le tiers de celui de la boîte de même base et de même hauteur. Quel est le volume de la boîte ?",
    solution_steps: [`La boîte correspondante : $3 * ${V} = ${3 * V}$ cm³.`, `$${3 * V} : ${B} = ${h}$ cm.`],
  };
});

add("cone", ["volumes", "volume", "cone"], { "4e": 4, "3e": 3 }, (d) => {
  const R = d.int(2, 6), h = d.int(2, 12), V = (R * R * h) / 3, dia = d.chance(0.4);
  if (!Number.isInteger(V)) return null;
  return {
    ...qcm(`$${V}π$ cm³`, [`$${R * R * h}π$ cm³`, `$${4 * V}π$ cm³`, `$${r((R * h) / 3) === (R * h) / 3 ? (R * h) / 3 : 2 * R * h}π$ cm³`, `$${V + R}π$ cm³`]), prompt: `Un cône a un ${dia ? "diamètre" : "rayon"} de ${dia ? 2 * R : R} cm et une hauteur de ${h} cm. Quel est son volume exact ?`,
    hint: `${dia ? "Trouve d'abord le rayon. " : "Commence par l'aire du disque de base. "}Un cône remplit le tiers du cylindre de même base et de même hauteur.`,
    solution_steps: [`${dia ? `Rayon : ${R} cm. ` : ""}Aire de la base : $π * ${R}^2 = ${R * R}π$ cm².`, `Cylindre : $${R * R}π * ${h} = ${R * R * h}π$ cm³.`, `Le cône en est le tiers : $${V}π$ cm³.`],
  };
});

add("boule", ["volume", "boule"], { "3e": 4 }, (d) => {
  const R = d.pick([3, 6, 9, 12, 30]), dia = d.chance(0.5), V = (4 * R ** 3) / 3;
  return {
    ...qcm(`$${n(V)}π$ cm³`, [`$${n(4 * R * R)}π$ cm³`, `$${n(4 * R ** 3)}π$ cm³`, `$${n(8 * V)}π$ cm³`]), prompt: `Quel est le volume exact d'une boule de ${dia ? "diamètre" : "rayon"} ${dia ? 2 * R : R} cm ?`,
    hint: "On multiplie quatre tiers par π et par le cube du rayon. Quel est le rayon ici ?",
    solution_steps: [`$${R}^3 = ${n(R ** 3)}$.`, `$4/3 * ${n(R ** 3)} = ${n(V)}$ : le volume est $${n(V)}π$ cm³.`],
  };
});

// ───────────── Pythagore ─────────────

add("pythagore-hypotenuse", ["pythagore"], { "4e": 2, "3e": 1 }, (d) => {
  const [a, b, c] = triple(d), [A, B, C] = d.pick(TRI);
  return {
    type: "numeric", prompt: `Le triangle ${A}${B}${C} est rectangle en ${A}, avec ${A}${B} = ${a} cm et ${A}${C} = ${b} cm. Calcule ${B}${C}.`, answer: c, unit: "cm",
    hint: `Le côté cherché est-il l'hypoténuse ? Que dit alors le théorème de Pythagore ?`,
    solution_steps: [`Le triangle est rectangle en ${A} : l'hypoténuse est [${B}${C}]. D'après le théorème de Pythagore :`, `${B}${C}² = ${A}${B}² + ${A}${C}² = $${a * a} + ${b * b} = ${c * c}$.`, `${B}${C} = $sqrt(${c * c}) = ${c}$ cm.`],
  };
});

add("pythagore-cote", ["pythagore"], { "4e": 3, "3e": 2 }, (d) => {
  const [a, b, c] = triple(d), [A, B, C] = d.pick(TRI);
  return {
    type: "numeric", prompt: `Le triangle ${A}${B}${C} est rectangle en ${A}, avec ${B}${C} = ${c} cm et ${A}${B} = ${a} cm. Calcule ${A}${C}.`, answer: b, unit: "cm",
    hint: "On connaît déjà l'hypoténuse. Le côté cherché est plus court qu'elle : que fais-tu des carrés ?",
    solution_steps: [`L'hypoténuse est [${B}${C}]. D'après le théorème de Pythagore : ${B}${C}² = ${A}${B}² + ${A}${C}².`, `${c * c} = ${a * a} + ${A}${C}², donc ${A}${C}² = $${c * c} - ${a * a} = ${b * b}$.`, `${A}${C} = $sqrt(${b * b}) = ${b}$ cm.`],
  };
});

add("pythagore-exact", ["pythagore", "racine-carree"], { "4e": 4, "3e": 3 }, (d) => {
  const [a, b] = d.ints(2, 1, 9) as [number, number], s2 = a * a + b * b;
  if (Number.isInteger(Math.sqrt(s2))) return null;
  return {
    ...qcm(`$sqrt(${s2})$ cm`, [`${a + b} cm`, `${s2} cm`, `$sqrt(${a + b})$ cm`]), prompt: `Les côtés de l'angle droit d'un triangle rectangle mesurent ${a} cm et ${b} cm. Quelle est la longueur exacte de l'hypoténuse ?`,
    hint: "Additionne les carrés des deux côtés. Ce résultat est-il déjà la longueur cherchée ?",
    solution_steps: [`Le carré de l'hypoténuse : $${a}^2 + ${b}^2 = ${a * a} + ${b * b} = ${s2}$.`, `L'hypoténuse mesure exactement $sqrt(${s2})$ cm (${s2} n'est pas un carré parfait).`],
  };
});

add("pythagore-reciproque", ["reciproque-pythagore", "pythagore", "reciproque"], { "4e": 3, "3e": 2 }, (d) => {
  const [a, b, c0] = triple(d), yes = d.chance(0.5), c = yes ? c0 : c0 + d.pick([1, -1]);
  if (c <= Math.max(a, b) || c >= a + b) return null;
  const S2 = a * a + b * b, yesTxt = `Oui, car $${a}^2 + ${b}^2 = ${c}^2$`, noTxt = `Non, car $${a}^2 + ${b}^2 ≠ ${c}^2$`;
  return {
    ...qcm(yes ? yesTxt : noTxt, [yes ? noTxt : yesTxt, `Oui, car $${a} + ${b} > ${c}$`, `Non, car $${a} + ${b} ≠ ${c}$`]), prompt: `Un triangle a pour côtés ${a} cm, ${b} cm et ${c} cm. Est-il rectangle ?`,
    hint: "Calcule d'un côté le carré du plus grand côté, de l'autre la somme des deux autres carrés. Compare.",
    solution_steps: [`Le plus grand côté : $${c}^2 = ${c * c}$.`, `Les deux autres : $${a}^2 + ${b}^2 = ${a * a} + ${b * b} = ${S2}$.`, yes ? "L'égalité de Pythagore est vraie : le triangle est rectangle." : "L'égalité de Pythagore n'est pas vérifiée : le triangle n'est pas rectangle."],
  };
});

add("echelle", ["pythagore", "probleme"], { "4e": 4, "3e": 3 }, (d) => {
  const [a, b, c] = d.pick([[3, 4, 5], [1.5, 2, 2.5], [5, 12, 13], [0.7, 2.4, 2.5], [6, 8, 10], [1.8, 2.4, 3], [2.5, 6, 6.5]] as const);
  return d.chance(0.5) ? {
    type: "numeric", prompt: `Une échelle de ${n(c)} m est appuyée contre un mur vertical. Son pied est à ${n(a)} m du mur. À quelle hauteur touche-t-elle le mur ?`, answer: b, unit: "m",
    hint: "Le mur et le sol forment un angle droit. Quel côté du triangle est l'échelle ?",
    solution_steps: [`L'échelle est l'hypoténuse : hauteur² = $${n(c)}^2 - ${n(a)}^2 = ${n(c * c)} - ${n(a * a)} = ${n(b * b)}$.`, `$sqrt(${n(b * b)}) = ${n(b)}$ : elle touche le mur à ${n(b)} m.`],
  } : {
    type: "numeric", prompt: `Un drone part tout droit au-dessus du sol jusqu'à ${n(b)} m de haut, puis avance de ${n(a)} m à l'horizontale. À quelle distance de son point de départ se trouve-t-il ?`, answer: c, unit: "m",
    hint: "Fais un dessin : la montée et l'avancée forment un angle droit. Que cherche-t-on dans ce triangle ?",
    solution_steps: [`On cherche l'hypoténuse : $${n(b)}^2 + ${n(a)}^2 = ${n(b * b)} + ${n(a * a)} = ${n(c * c)}$.`, `$sqrt(${n(c * c)}) = ${n(c)}$ : le drone est à ${n(c)} m.`],
  };
});

add("losange-rectangle", ["pythagore", "aires", "probleme"], { "4e": 5, "3e": 5 }, (d) => {
  const [a, b, c] = triple(d, 17);
  return d.chance(0.5) ? {
    type: "numeric", prompt: `Les diagonales d'un losange mesurent ${2 * a} cm et ${2 * b} cm. Calcule la longueur d'un côté.`, answer: c, unit: "cm",
    hint: "Les diagonales se coupent en leur milieu, à angle droit. Regarde un des quatre petits triangles.",
    solution_steps: [`Dans un petit triangle rectangle, les côtés de l'angle droit mesurent ${a} cm et ${b} cm.`, `$${a}^2 + ${b}^2 = ${a * a} + ${b * b} = ${c * c}$, et $sqrt(${c * c}) = ${c}$.`, `Un côté mesure ${c} cm.`],
  } : {
    type: "numeric", prompt: `Un rectangle a une longueur de ${Math.max(a, b)} cm et une diagonale de ${c} cm. Quelle est son aire ?`, answer: a * b, unit: "cm²",
    hint: "La diagonale partage le rectangle en deux triangles rectangles. Trouve d'abord la largeur.",
    solution_steps: [`Largeur² = $${c}^2 - ${Math.max(a, b)}^2 = ${c * c - Math.max(a, b) ** 2}$, donc la largeur est ${Math.min(a, b)} cm.`, `Aire : $${Math.max(a, b)} * ${Math.min(a, b)} = ${a * b}$ cm².`],
  };
});

add("pythagore-lettre", ["pythagore"], { "4e": 5 }, (d) => {
  const a = d.int(2, 12);
  return {
    type: "expression", prompt: `Les côtés de l'angle droit d'un triangle rectangle mesurent $x$ cm et ${a} cm. Exprime le carré de l'hypoténuse en fonction de $x$.`, answer: `x^2 + ${a * a}`, answer_form: "expanded",
    hint: "Le théorème de Pythagore marche aussi avec une lettre. On demande le carré, pas la longueur.",
    solution_steps: ["Le carré de l'hypoténuse est la somme des carrés des deux autres côtés.", `$x^2 + ${a}^2 = x^2 + ${a * a}$.`],
  };
});

// ───────────── Thalès, agrandissements ─────────────

add("thales", ["thales"], { "4e": 3, "3e": 2 }, (d) => {
  const [A, B, C] = d.pick([["A", "B", "C"], ["R", "S", "T"], ["D", "E", "F"]] as const), [M, N] = ["M", "N"];
  const k = d.pick([2, 3, 4, 1.5, 2.5]), am = d.int(2, 8), other = d.int(2, 9), big = d.chance(0.5), bc = d.chance(0.5);
  const small = bc ? `${M}${N}` : `${A}${N}`, large = bc ? `${B}${C}` : `${A}${C}`;
  return {
    type: "numeric", prompt: `Dans le triangle ${A}${B}${C}, ${M} est sur [${A}${B}], ${N} est sur [${A}${C}] et (${M}${N}) est parallèle à (${B}${C}). ${A}${M} = ${am} cm, ${A}${B} = ${n(am * k)} cm et ${big ? small : large} = ${n(big ? other : other * k)} cm. Calcule ${big ? large : small}.`, answer: r(big ? other * k : other), unit: "cm",
    hint: "Les deux triangles ont la même forme. Par combien multiplie-t-on les côtés du petit pour obtenir ceux du grand ?",
    solution_table: [["Petit triangle", `${A}${M} = ${am}`, big ? `${small} = ${other}` : `${small} = ?`], ["Grand triangle", `${A}${B} = ${n(am * k)}`, big ? `${large} = ?` : `${large} = ${n(other * k)}`]],
    solution_steps: [`Les droites (${M}${N}) et (${B}${C}) sont parallèles : d'après le théorème de Thalès, les côtés des deux triangles sont proportionnels.`, `Du petit au grand : $${n(am * k)} : ${am} = ${n(k)}$.`, big ? `${large} = $${other} * ${n(k)} = ${n(other * k)}$ cm.` : `${small} = $${n(other * k)} : ${n(k)} = ${other}$ cm.`],
  };
});

add("thales-reste", ["thales"], { "4e": 5, "3e": 3 }, (d) => {
  const am = d.int(2, 8), mb = d.int(1, 8), ab = am + mb, q = d.pick([1, 1.5, 2, 0.5, 2.5]), an = r(am * q), ac = r(ab * q);
  if (an === am) return null;
  return {
    type: "numeric", prompt: `Dans le triangle ABC, M est sur [AB], N est sur [AC] et (MN) est parallèle à (BC). AM = ${am} cm, MB = ${mb} cm et AN = ${n(an)} cm. Calcule AC.`, answer: ac, unit: "cm",
    hint: "MB n'est pas un côté du grand triangle. Quelle longueur dois-tu d'abord calculer ?",
    solution_table: [["Petit triangle", `AM = ${am}`, `AN = ${n(an)}`], ["Grand triangle", `AB = ${ab}`, "AC = ?"]],
    solution_steps: [`AB = AM + MB = $${am} + ${mb} = ${ab}$ cm.`, `D'après le théorème de Thalès, les côtés des deux triangles sont proportionnels.`, `Produit en croix : AC = $${n(an)} * ${ab} : ${am} = ${n(ac)}$ cm.`],
  };
});

add("ombre", ["thales", "probleme"], { "3e": 4 }, (d) => {
  const h = d.pick([1, 1.5, 2, 1.2, 1.6]), s = d.pick([2, 3, 4, 2.5, 0.8]), k = d.int(3, 9), what = d.pick(["Un arbre", "Un lampadaire", "Une tour", "Un mât"]);
  return {
    type: "numeric", prompt: `${what} a une ombre de ${n(r(s * k))} m. Au même moment, un bâton vertical de ${n(h)} m a une ombre de ${n(s)} m. Quelle est la hauteur ${what.startsWith("Une") ? `de la ${what.slice(4)}` : what === "Un arbre" ? "de l'arbre" : `du ${what.slice(3)}`} ?`, answer: r(h * k), unit: "m",
    hint: "Les rayons du soleil sont parallèles : les deux triangles ont la même forme. Compare d'abord les ombres.",
    solution_table: [["Ombre (m)", n(s), n(s * k)], ["Hauteur (m)", n(h), "?"]],
    solution_steps: [`Les ombres : $${n(s * k)} : ${n(s)} = ${k}$, donc tout est ${k} fois plus grand.`, `$${n(h)} * ${k} = ${n(h * k)}$ m.`],
  };
});

add("thales-reciproque", ["thales", "reciproque"], { "3e": 4 }, (d) => {
  const [p0, q0] = d.pick([[1, 3], [2, 5], [1, 2], [2, 3], [3, 4], [3, 5]] as const), u = d.int(1, 3), v = d.int(1, 4), yes = d.chance(0.5), am = p0 * u, ab = q0 * u, an = p0 * v, ac = q0 * v + (yes ? 0 : 1);
  if (u === v) return null;
  const e = (x: string) => `$${am}/${ab} ${x} ${an}/${ac}$`;
  return {
    ...qcm(yes ? `Oui, car ${e("=")}` : `Non, car ${e("≠")}`, [yes ? `Non, car ${e("≠")}` : `Oui, car ${e("=")}`, "Oui, car M et N sont sur les côtés", "On ne peut pas savoir"]), prompt: `Dans le triangle ABC, M est sur [AB] et N est sur [AC]. AM = ${am}, AB = ${ab}, AN = ${an} et AC = ${ac}. Les droites (MN) et (BC) sont-elles parallèles ?`,
    hint: "Compare deux quotients : petite longueur sur grande longueur, sur chacun des deux côtés.",
    solution_steps: [`AM/AB = $${am}/${ab}$ et AN/AC = $${an}/${ac}$.`, `Produits en croix : $${am} * ${ac} = ${am * ac}$ et $${ab} * ${an} = ${ab * an}$.`, yes ? "Les quotients sont égaux : d'après la réciproque du théorème de Thalès, les droites sont parallèles." : "Les quotients ne sont pas égaux : les droites ne sont pas parallèles."],
  };
});

add("agrandissement-longueur", ["agrandissement-reduction", "homothetie"], { "3e": 1 }, (d) => {
  const k = d.pick([2, 3, 4, 5, 0.5, 1.5, 2.5, 0.25]), a = d.int(2, 15) * (k < 1 ? 4 : 1);
  return {
    type: "numeric", prompt: `Une homothétie de rapport ${n(k)} transforme un segment de ${a} cm. Quelle est la longueur du segment image ?`, answer: r(a * k), unit: "cm",
    hint: "Le rapport multiplie toutes les longueurs. La figure devient-elle plus grande ou plus petite ?",
    solution_steps: [`Les longueurs sont multipliées par ${n(k)}.`, `$${a} * ${n(k)} = ${n(a * k)}$ cm.`],
  };
});

add("agrandissement-aire", ["agrandissement-reduction", "aires"], { "3e": 3 }, (d) => {
  const k = d.pick([2, 3, 4, 5, 10]), A = d.int(2, 12);
  return {
    ...qcm(`${n(A * k * k)} cm²`, [A * k, A * k * k * k, A * 2 * k, A + k * k].map((x) => `${n(x)} cm²`)), prompt: `Une figure d'aire ${A} cm² est agrandie avec le rapport ${k}. Quelle est l'aire de la figure agrandie ?`,
    hint: "La figure grandit dans les deux directions, en longueur et en largeur. Que se passe-t-il pour l'aire ?",
    solution_steps: [`Quand les longueurs sont multipliées par ${k}, les aires sont multipliées par $${k}^2 = ${k * k}$.`, `$${A} * ${k * k} = ${n(A * k * k)}$ cm².`],
  };
});

add("agrandissement-volume", ["agrandissement-reduction", "volume"], { "3e": 4 }, (d) => {
  const k = d.pick([2, 3, 4, 10]), V = d.int(2, 12), down = d.chance(0.4), big = V * k ** 3;
  return down ? {
    type: "numeric", prompt: `Une maquette est une réduction de rapport $1/${k}$. L'objet réel a un volume de ${n(big)} cm³. Quel est le volume de la maquette ?`, answer: V, unit: "cm³",
    hint: "La longueur, la largeur et la hauteur sont toutes les trois réduites. Combien de fois divise-t-on ?",
    solution_steps: [`Les longueurs sont divisées par ${k}, donc les volumes par $${k}^3 = ${n(k ** 3)}$.`, `$${n(big)} : ${n(k ** 3)} = ${V}$ cm³.`],
  } : {
    type: "numeric", prompt: `Un solide de volume ${V} cm³ est agrandi avec le rapport ${k}. Quel est le volume du solide agrandi ?`, answer: big, unit: "cm³",
    hint: "Le solide grandit dans trois directions. Combien de fois multiplie-t-on par le rapport ?",
    solution_steps: [`Quand les longueurs sont multipliées par ${k}, les volumes sont multipliés par $${k}^3 = ${n(k ** 3)}$.`, `$${V} * ${n(k ** 3)} = ${n(big)}$ cm³.`],
  };
});

add("agrandissement-lettre", ["agrandissement-reduction", "aires"], { "3e": 5 }, (d) => {
  const k = d.int(2, 6), vol = d.chance(0.5), e = vol ? 3 : 2;
  return {
    type: "expression", prompt: vol ? `Un cube d'arête $a$ est agrandi avec le rapport ${k}. Exprime le volume du cube agrandi en fonction de $a$.` : `Un carré de côté $a$ est agrandi avec le rapport ${k}. Exprime l'aire du carré agrandi en fonction de $a$.`, answer: `${k ** e}a^${e}`, answer_form: "expanded",
    hint: `Écris d'abord la nouvelle longueur ${vol ? "de l'arête" : "du côté"}. Calcule ensuite ${vol ? "le volume" : "l'aire"} avec cette longueur.`,
    solution_steps: [`${vol ? "La nouvelle arête" : "Le nouveau côté"} mesure $${k}a$.`, `${vol ? "Volume" : "Aire"} : $(${k}a)^${e} = ${k}^${e} * a^${e} = ${k ** e}a^${e}$.`],
  };
});

add("hauteur-relative", ["pythagore", "aires"], { "3e": 5 }, (d) => {
  const [a, b, c] = d.pick([[3, 4, 5], [6, 8, 10], [9, 12, 15], [12, 16, 20], [15, 20, 25], [4, 3, 5], [8, 6, 10], [12, 9, 15], [16, 12, 20], [20, 15, 25], [30, 40, 50]] as const), h = r((a * b) / c);
  return {
    type: "numeric", prompt: `Le triangle ABC est rectangle en A, avec AB = ${a} cm, AC = ${b} cm et BC = ${c} cm. Calcule la hauteur issue de A.`, answer: h, unit: "cm",
    hint: "Calcule l'aire de deux façons : une fois avec l'angle droit, une fois avec le côté [BC] comme base.",
    solution_steps: [`Avec l'angle droit : aire = $${a} * ${b} : 2 = ${(a * b) / 2}$ cm².`, `Avec la base [BC] : $${c} * h : 2 = ${(a * b) / 2}$, donc $${c} * h = ${a * b}$.`, `$h = ${a * b} : ${c} = ${n(h)}$ cm.`],
  };
});

add("perimetre-lettre", ["perimetre", "aire"], { "5e": 4 }, (d) => {
  const P = d.int(8, 24) * 2, a = d.int(3, P / 2 - 2), b = P / 2 - a;
  return {
    type: "numeric", prompt: `Le périmètre du parallélogramme ABCD est ${P} cm et AB = ${a} cm. Combien mesure BC ?`, answer: b, unit: "cm",
    hint: "Les côtés opposés ont la même longueur. Que représentent AB et BC réunis dans le contour ?",
    solution_steps: [`AB + BC est la moitié du périmètre : $${P} : 2 = ${P / 2}$ cm.`, `BC = $${P / 2} - ${a} = ${b}$ cm.`],
  };
});
