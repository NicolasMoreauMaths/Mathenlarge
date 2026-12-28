/** Sans quadrillage : chaque plan se construit vraiment avec les instruments, et la précision vient d'eux. */
import { test } from "node:test"; import assert from "node:assert/strict";
import { MISSIONS } from "../src/moteur/missions.ts"; import { type Defi, dist, imageT, juger, reglageInitial, rayonDe, retourner, surPlaque } from "../src/moteur/libre.ts"; import { p } from "../src/moteur/geo.ts";
import { boutsMediatrice, croisements, defiAuHasard, essaiZoom, essais, executer, methode, ouvertureMax, reproche, resoudre, trousse } from "../src/moteur/outils.ts";
const tous = MISSIONS.flatMap((m) => [m.libre, ...(m.manches ?? []).map((k) => k.libre)].flatMap((d, i) => (d ? [{ nom: `${m.id}:${i}`, d: d as Defi }] : [])));
test("chaque plan lisse se construit avec les outils, dans tous les sens", () => {
  assert.ok(tous.length > 30); for (const { nom, d } of tous) for (const n of d.geste === "poser" ? [0, 1, 2, 3] : [0]) { const l = resoudre(retourner(d, n)); assert.ok(l, `${nom} retourné ${n}`); assert.ok(l.length <= 4 * d.m.length + 6, `${nom} : ${l.length} étapes`); for (const k of l) if (k.outil !== "main") assert.ok(trousse(d, []).includes(k.outil), `${nom} : ${k.outil} n'est pas dans la trousse de ${methode(d)}`); }
});
test("les coups du jour se construisent aussi", () => { for (let g = 1; g < 80; g++) for (const s of ["axe", "centre"] as const) assert.ok(resoudre(defiAuHasard(g, s)), `${g} ${s}`); });
test("un piège approximatif ne suffit plus, sauf quand on estime à l'œil", () => { for (const { nom, d } of tous) if (d.geste === "poser") assert.equal(juger(d, d.t, d.m.map((m) => { const i = imageT(d.t, m); return p(i.x + .3, i.y); })).every(Boolean), !!d.oeil, nom); });
test("aucun point important n'est collé à un autre", () => { for (const { nom, d } of tous) { const l = [...d.m, ...d.m.map((m) => imageT(d.t, m))]; l.forEach((a, i) => l.forEach((b, j) => assert.ok(j <= i || dist(a, b) < .02 || dist(a, b) > .45, nom))); } });
test("une flèche à reporter n'est jamais presque sur le trajet", () => { for (const { nom, d } of tous) if (d.t.s === "fleche") for (const m of d.m) { const f = d.t, h: number = Math.abs((m.x - f.c.x) * f.v.y - (m.y - f.c.y) * f.v.x) / Math.hypot(f.v.x, f.v.y); assert.ok(h > .4, `${nom} : ${h}`); } });
test("les leçons tiennent sur chaque plan, sans montrer la réponse", () => {
  for (const { nom, d } of tous) if (!d.oeil) for (const n of [0, 1, 2, 3]) {
    const e = retourner(d, d.geste === "poser" ? n : 0), k = boutsMediatrice(e); if (k) { const L = dist(k.a, k.b), m = ouvertureMax(e, k.a, k.b); assert.ok(m > L * .56, `${nom} : le compas ne s'ouvre pas assez`); assert.equal(croisements(k.a, k.b, m).length, 2, nom); assert.equal(croisements(k.a, k.b, L * .3).length, 0, nom); }
    if (e.t.s === "fleche" && e.geste === "poser") { const l = essais(e), v = e.t.v; for (const q of [...l, p(l[0].x + v.x, l[0].y + v.y), p(l[1].x + v.x, l[1].y + v.y), p(l[1].x - v.x, l[1].y - v.y)]) { assert.ok(Math.hypot(q.x, q.y) > 0 && surPlaque(e.forme, rayonDe(e), q, .3), `${nom} : hors du plan`); for (const z of [...e.m, ...e.m.map((x) => imageT(e.t, x))]) assert.ok(dist(q, z) > .5, `${nom} ${n} : essai trop près (${dist(q, z).toFixed(2)})`); } }
  }
});
test("un tracé de la méthode n'est jamais effacé, un tracé faux l'est toujours", () => {
  const l = [...tous.filter((x) => !x.d.oeil), ...Array.from({ length: 60 }, (_, g) => ({ nom: `jour ${g}`, d: defiAuHasard(g + 1, g % 2 ? "axe" : "centre") }))]; let faux = 0, essais = 0;
  for (const { nom, d } of l) for (const n of d.geste === "poser" ? [0, 1, 2, 3] : [0]) {
    const e = retourner(d, n), b: Parameters<typeof executer>[1] = { traits: [], ouverture: 0, rap: null, pieges: [], reglage: e.geste === "regler" ? reglageInitial(e) : e.t };
    for (const k of resoudre(e)!) { const nb = b.traits.length, avant = [...b.traits]; executer(e, b, k); if (b.traits.length > nb) assert.equal(reproche(e, avant, b.traits.at(-1)!), null, `${nom} ${n} : ${k.dit}`); }
    for (const t of [{ g: "cercle", c: p(2.9, .13), r: .37 }, { g: "cercle", c: e.m[0]!, r: .21 }, { g: "droite", a: p(-3.1, 2.77), b: p(-2.2, 3.05) }] as const) { essais++; if (reproche(e, [], t)) faux++; }
  }
  assert.ok(faux > essais * .97, `${faux} sur ${essais}`);
});
test("il y a la place d'essayer une homothétie", () => { for (const { nom, d } of tous) if (d.t.s === "rapport" && d.geste === "poser" && !d.oeil) for (const n of [0, 1, 2, 3]) { const e = retourner(d, n), z = essaiZoom(e), c = e.t.c; assert.ok(dist(c, z.e) > .9, nom); assert.equal(z.tri.length, 3, nom); assert.ok(z.tri.every((q) => dist(q, c) > 1), nom); } });
test("plusieurs machines : chaque étape dit laquelle, et avec quel trou", async () => {
  const { MISSIONS, mancheDe, nbManches } = await import("../src/moteur/missions.ts"), { resoudre } = await import("../src/moteur/outils.ts"); let n = 0;
  for (const m of MISSIONS) for (let i = 0; i < nbManches(m); i++) { const k = mancheDe(m, i), d = k.libre; if (!d || d.m.length < 2) continue; n++; assert.doesNotMatch(k.but, /de la machine/, `${m.id} ${i}`); if (d.oeil) continue;
    for (const e of resoudre(d) ?? []) { assert.doesNotMatch(e.dit, /machine(?! \*\*[A-F]\*\*)|(son|l'autre|le) trou(?! \*\*[A-F]′)/, `${m.id} ${i} : ${e.dit}`); } }
  assert.ok(n >= 10);
});
