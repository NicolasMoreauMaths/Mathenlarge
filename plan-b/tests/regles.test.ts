import test from "node:test"; import assert from "node:assert/strict";
import { AXES, ROTS, droite, frac, fracEgal, homothetie, image, lireFrac, nb, p, surDroite } from "../src/moteur/geo.ts";
import { agir, casesVisees, ciblables, illisible, donnerElan, finirTour, force, machines, trouverRobot, unite } from "../src/moteur/regles.ts";
import { MISSIONS, monter, monterPlan, nbManches, type Plan } from "../src/moteur/missions.ts";
import { expliquer, expliquerCompa, expliquerRayo } from "../src/moteur/explications.ts";
const vide = (l: string[], att: Plan["att"]): Plan => ({ r: 3, plan: l, att, objectif: { sorte: "tenir", tours: 3 }, reseau: 1 });
const L = ".......";
test("les transformations envoient chaque point où il faut", () => {
  const c = p(1, 1), m = p(3, 2); assert.deepEqual(image(AXES.v, c, m), p(-1, 2)); assert.deepEqual(image(AXES.h, c, m), p(3, 0)); assert.deepEqual(image(AXES.d, c, m), p(2, 3)); assert.deepEqual(image(AXES.a, c, m), p(0, -1));
  assert.deepEqual(image(ROTS["90"]!, c, m), p(0, 3)); assert.deepEqual(image(ROTS["-90"]!, c, m), p(2, -1)); assert.deepEqual(image(ROTS["180"]!, c, m), p(-1, 0)); assert.deepEqual(image(homothetie(2), c, m), p(5, 3)); assert.deepEqual(image(homothetie(-1), c, m), p(-1, 0));
});
test("les droites et les nombres saisis", () => { const d = droite(p(-1, 0), p(1, 1))!; assert.ok(fracEgal(d.a, frac(1, 2)) && fracEgal(d.b, frac(1, 2))); assert.ok(surDroite(d.a, d.b, p(3, 2))); assert.equal(droite(p(1, 0), p(1, 3)), null); assert.ok(fracEgal(lireFrac("−1/2")!, frac(-1, 2))); assert.ok(fracEgal(lireFrac("0,5")!, frac(1, 2))); assert.equal(lireFrac("1/"), null); assert.equal(lireFrac("1/0"), null); assert.equal(nb(-1.5), "−1,5"); });
test("l'attaque subit la même transformation que la machine", () => {
  const e = monterPlan(vide([L, L, L, "1.t....", L, L, "B......"], [[[1, 0], "ligne", 2]]), ["pivo"]), t = machines(e)[0]!; agir(e, { robot: "pivo", cible: t.id, angle: 90 }, true); assert.deepEqual({ x: t.x, y: t.y }, p(-3, 2)); assert.deepEqual(t.att!.v, [p(0, 1)]); assert.deepEqual(casesVisees(e, t), [p(-3, 3)]);
});
test("trou, bord et collision", () => {
  const e = monterPlan(vide([L, L, L, "1.r.O..", L, L, "B......"], [[[1, 0], "cases", 1]]), ["vecto"]), r = machines(e)[0]!; agir(e, { robot: "vecto", cible: r.id, vers: p(-1, 0) }, null); assert.ok(unite(e, r.id), "une case occupée ne se vise pas"); agir(e, { robot: "vecto", cible: r.id, vers: p(-2, 0) }, null); assert.equal(r.x, 0);
  const f = monterPlan(vide([L, L, L, "1.r.O..", L, L, "B......"], [[[1, 0], "cases", 1]]), ["vecto"]), s = machines(f)[0]!; f.unites[0]!.y = 1; agir(f, { robot: "vecto", cible: s.id, vers: p(-1, 1) }, null); assert.equal(unite(f, s.id), undefined);
  const g = monterPlan(vide([L, L, L, "1.r.O..", L, L, "B......"], [[[1, 0], "cases", 1]]), ["miro"]), m = machines(g)[0]!; agir(g, { robot: "miro", cible: m.id, axe: "v" }, false); assert.equal(m.pv, 1); assert.equal(m.x, -1);
});
test("Zoom change la force jusqu'à la fin du tour", () => { const e = monterPlan(vide([L, L, L, "1.t....", L, L, "B......"], [[[1, 0], "ligne", 2]]), ["zoom"]), t = machines(e)[0]!; agir(e, { robot: "zoom", cible: t.id, k: .5 }, true); assert.equal(t.x, -2); assert.equal(force(t), 1); finirTour(e); assert.equal(t.echelle, 1); });
test("Compa touche exactement à la bonne distance, Rayo seulement s'il est sur la droite", () => {
  const e = monterPlan(vide([L, "...r...", L, ".1..r..", L, L, "B......"], [null, null]), ["compa"]), [a, b] = machines(e); agir(e, { robot: "compa", r2: 8 }, true); assert.equal(a!.pv, 1); assert.equal(b!.pv, 2);
  const f = monterPlan(vide([L, "...r...", L, ".1..r..", L, L, "B......"], [null, null]), ["rayo"]), c = machines(f)[0]!; agir(f, { robot: "rayo", a: frac(1, 1), b: frac(2, 1) }, true); assert.equal(unite(f, c.id), undefined); assert.ok(trouverRobot(f, "rayo")!.agi);
  const g = monterPlan(vide([L, "...r...", L, ".1..r..", L, L, "B......"], [null, null]), ["rayo"]); agir(g, { robot: "rayo", a: frac(0, 1), b: frac(2, 1) }, false); assert.equal(machines(g).length, 2);
});
test("quatre prévisions justes donnent un Élan, qui fait rejouer", () => { const e = monterPlan(vide([L, L, L, "1.r....", L, L, "B......"], [null]), ["pivo"]), r = machines(e)[0]!, u = trouverRobot(e, "pivo")!; for (let i = 0; i < 4; i++) { u.agi = false; agir(e, { robot: "pivo", cible: r.id, angle: i % 2 ? -90 : 90 }, true); } assert.equal(e.elan, 1); assert.ok(donnerElan(e, u.id)); assert.equal(u.agi, false); assert.equal(e.elan, 0); });
test("les erreurs classiques sont reconnues", () => {
  const e = monterPlan(vide([L, L, L, "1.r....", L, L, "B......"], [null]), ["pivo"]), r = machines(e)[0]!; assert.match(expliquer(e, { robot: "pivo", cible: r.id, angle: 90 }, p(-3, -2)), /mauvais sens/); assert.match(expliquer(e, { robot: "pivo", cible: r.id, angle: 90 }, p(1, 1)), /ne s'éloigne pas/);
  const f = monterPlan(vide([L, L, "...r...", "1......", L, L, "B......"], [null]), ["compa"]), m = machines(f)[0]!; assert.match(expliquerCompa(f, m, 16), /directement/); assert.match(expliquerCompa(f, m, 8), /pas 3 × 2/); assert.match(expliquerCompa(f, m, 5), /3 à l'horizontale, 1/);
  const g = monterPlan(vide([L, L, "...r...", "1......", L, L, "B......"], [null]), ["rayo"]), n = machines(g)[0]!; assert.equal(ciblables(g, "rayo").length, 0, "pente 1/3 : Rayo doit se déplacer"); assert.ok(n);
  const k = monterPlan(vide([".....r.", L, L, L, L, L, "..1...B"], [null]), ["rayo"]), c = machines(k)[0]!, dit = (a: number, b: number): string => expliquerRayo(k, c, frac(a, 1), frac(b, 1)); assert.equal(ciblables(k, "rayo").length, 1); assert.match(dit(-1, 2), /échangé/); assert.match(dit(-2, -1), /positif/); assert.match(dit(2, 1), /signe/); assert.match(dit(2, -3), /ma hauteur/); assert.match(dit(6, -1), /avancé de 1/); assert.match(dit(1, -1), /avance de 1/); assert.match(dit(1, 1), /Commence par b/);
  for (const [u, m, q] of [[p(0, 0), p(0, 2), "verticale"], [p(0, 0), p(2, 1), "pente"], [p(2, 0), p(3, 3), "dehors"], [p(-1, 1), p(2, 1), ""]] as const) assert.equal(illisible(3, u, m), q);
});
test("finir l'histoire de sa classe ouvre le niveau suivant, sans rien refaire", async () => {
  const { HISTOIRE, PARCOURS, monterEnClasse, neuve, quartierOuvert, suivante, superieure } = await import("../src/moteur/progres.ts"); const x = neuve(); x.classe = "6e"; assert.equal(superieure(x), null);
  const finir = (): void => { for (let n = 0; n < 60; n++) { const m = suivante(x); if (!m) break; x.etoiles[m.id] = 3; } };
  assert.equal(suivante(x)!.id, HISTOIRE[1]![0]); x.etoiles["m1"] = 3; monterEnClasse(x); assert.equal(x.classe, "6e"); finir(); assert.equal(superieure(x), "5e"); monterEnClasse(x); assert.equal(suivante(x)!.id, "s1"); assert.ok(quartierOuvert(x, 7));
  finir(); assert.equal(superieure(x), "4e"); monterEnClasse(x); assert.equal(suivante(x)!.id, "1-1"); finir(); assert.ok(PARCOURS["4e"].every((q) => HISTOIRE[q]!.every((id) => x.etoiles[id]))); assert.equal(superieure(x), null);
});
test("Rayo : chaque droite des missions guidées se lit (b sur l'axe, a entier)", () => { for (const id of ["r1", "5-1"]) { const m = MISSIONS.find((k) => k.id === id)!; for (let i = 0; i < nbManches(m); i++) { const e = monter(m, ["rayo"], {}, i), u = trouverRobot(e, "rayo")!; assert.equal(ciblables(e, "rayo").length, machines(e).length, `${id}, plan ${i + 1}`); for (const k of machines(e)) assert.equal(illisible(e.r, u, k), ""); } } });
