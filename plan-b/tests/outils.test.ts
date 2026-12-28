/** Sans quadrillage : chaque plan se construit vraiment avec les instruments, et la précision vient d'eux. */
import { test } from "node:test"; import assert from "node:assert/strict";
import { MISSIONS } from "../src/moteur/missions.ts"; import { type Defi, dist, imageT, juger, retourner } from "../src/moteur/libre.ts"; import { p } from "../src/moteur/geo.ts";
import { defiAuHasard, methode, resoudre, trousse } from "../src/moteur/outils.ts";
const tous = MISSIONS.flatMap((m) => [m.libre, ...(m.manches ?? []).map((k) => k.libre)].flatMap((d, i) => (d ? [{ nom: `${m.id}:${i}`, d: d as Defi }] : [])));
test("chaque plan lisse se construit avec les outils, dans tous les sens", () => {
  assert.ok(tous.length > 30); for (const { nom, d } of tous) for (const n of d.geste === "poser" ? [0, 1, 2, 3] : [0]) { const l = resoudre(retourner(d, n)); assert.ok(l, `${nom} retourné ${n}`); assert.ok(l.length <= 4 * d.m.length + 6, `${nom} : ${l.length} étapes`); for (const k of l) if (k.outil !== "main") assert.ok(trousse(d, []).includes(k.outil), `${nom} : ${k.outil} n'est pas dans la trousse de ${methode(d)}`); }
});
test("les coups du jour se construisent aussi", () => { for (let g = 1; g < 80; g++) for (const s of ["axe", "centre"] as const) assert.ok(resoudre(defiAuHasard(g, s)), `${g} ${s}`); });
test("un piège approximatif ne suffit plus, sauf quand on estime à l'œil", () => { for (const { nom, d } of tous) if (d.geste === "poser") assert.equal(juger(d, d.t, d.m.map((m) => { const i = imageT(d.t, m); return p(i.x + .3, i.y); })).every(Boolean), !!d.oeil, nom); });
test("aucun point important n'est collé à un autre", () => { for (const { nom, d } of tous) { const l = [...d.m, ...d.m.map((m) => imageT(d.t, m))]; l.forEach((a, i) => l.forEach((b, j) => assert.ok(j <= i || dist(a, b) < .02 || dist(a, b) > .45, nom))); } });
test("une flèche à reporter n'est jamais presque sur le trajet", () => { for (const { nom, d } of tous) if (d.t.s === "fleche") for (const m of d.m) { const f = d.t, h: number = Math.abs((m.x - f.c.x) * f.v.y - (m.y - f.c.y) * f.v.x) / Math.hypot(f.v.x, f.v.y); assert.ok(h > .4, `${nom} : ${h}`); } });
