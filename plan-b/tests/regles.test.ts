import test from "node:test"; import assert from "node:assert/strict";
import { AXES, ROTS, droite, frac, fracEgal, homothetie, image, lireFrac, nb, p, surDroite } from "../src/moteur/geo.ts";
import { agir, casesVisees, ciblables, illisible, donnerElan, finirTour, force, machines, trouverRobot, unite } from "../src/moteur/regles.ts";
import { MISSIONS, mancheDe, monter, monterPlan, nbManches, type Plan } from "../src/moteur/missions.ts";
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
  finir(); assert.equal(superieure(x), "4e"); monterEnClasse(x); assert.equal(suivante(x)!.id, "1-1"); finir(); assert.ok(PARCOURS["4e"].every((q) => HISTOIRE[q]!.every((id) => x.etoiles[id]))); assert.equal(superieure(x), "3e"); monterEnClasse(x); assert.equal(suivante(x)!.id, "z1"); finir(); assert.ok(x.etoiles["p1"] && x.etoiles["5-7"]); assert.equal(superieure(x), null);
});
test("en 4e : symétries, translation, Pythagore, et pas de rotation avant la 3e", async () => {
  const { PARCOURS, casseDuJour, neuve, parcoursDe, quartierOuvert, quartiersDe, quarts, suivante, superieure, HISTOIRE } = await import("../src/moteur/progres.ts"); assert.deepEqual(PARCOURS["4e"], [1, 2, 8, 4]); const x = neuve(); x.classe = "4e"; for (const q of [1, 2, 8, 4]) for (const id of HISTOIRE[q]!) x.etoiles[id] = 3;
  assert.ok(!quarts(x) && !quartierOuvert(x, 3) && !quartierOuvert(x, 5)); assert.equal(superieure(x), "3e"); for (let i = 0; i < 60; i++) assert.ok(!casseDuJour(x, new Date(2027, 0, 1 + i, 12))!.robots.some((r) => r[0] === "pivo"));
  // Une partie entrée dans l'ancien parcours le termine : rien ne se ferme, rien ne se perd
  const y = neuve(); y.classe = "4e"; for (const q of [1, 2, 3]) for (const id of HISTOIRE[q]!) y.etoiles[id] = 3; assert.deepEqual(parcoursDe(y), [1, 2, 3, 4, 5, 6]); assert.deepEqual(quartiersDe(y), [1, 2, 3, 4, 5, 6]); assert.equal(suivante(y)!.id, "c1"); for (const id of ["c1", "3-1", "3-4"]) y.etoiles[id] = 3; assert.equal(suivante(y)!.id, "c2"); y.etoiles["3-8"] = 3; assert.equal(suivante(y)!.id, "z1"); assert.ok(quartierOuvert(y, 5)); for (const q of [5, 6]) for (const id of HISTOIRE[q]!) y.etoiles[id] = 3; assert.equal(superieure(y), null);
});
test("le triangle à calculer : tout tient sur le quai, et chaque erreur est expliquée", async () => {
  const { arrivee, expliquerTir, monterReleve, tirer } = await import("../src/moteur/triangle.ts"), { surPlaque, dist } = await import("../src/moteur/libre.ts"); let n = 0, chutes = 0, ajouts = 0;
  for (const m of MISSIONS) for (let i = 0; i < nbManches(m); i++) { const r = mancheDe(m, i).releve; if (!r) continue; r.l.forEach((_, k) => { n++; const t = tirer(r, k), nom = `${m.id} ${i} ${k}`; for (const q of [t.D, t.M, t.T, t.bat]) assert.ok(surPlaque(r.forme ?? "carre", 3.4, q, .3), nom); for (const q of [t.D, t.M, t.T]) assert.ok(dist(q, t.bat) > 1, nom);
    const cote = r.cherche === "cote", C = cote ? t.D : t.T, A = cote ? t.T : t.D; assert.ok(Math.abs((A.x - C.x) * (t.M.x - C.x) + (A.y - C.y) * (t.M.y - C.y)) < 1e-9, `${nom} : angle droit`); assert.ok(Math.abs(dist(t.D, t.M) - Math.sqrt(t.n) * t.u) < 1e-9, nom); assert.ok(dist(arrivee(t, t.n).q, t.M) < .03 && !arrivee(t, t.n).dehors, nom);
    assert.match(expliquerTir(t, Math.abs(t.a ** 2 + (cote ? 1 : -1) * t.b ** 2)), cote ? /additionné.*soustrait/s : /soustrait.*additionne/s); assert.match(expliquerTir(t, 1), new RegExp(`\\*\\*${t.n}\\*\\*`)); if (Number.isInteger(Math.sqrt(t.n))) assert.match(expliquerTir(t, Math.sqrt(t.n)), /sous la racine/i);
    if (cote && r.arme === "caisse") { ajouts++; if (arrivee(t, t.a ** 2 + t.b ** 2).dehors) chutes++; } assert.equal(monterReleve(t).unites.filter((u) => u.genre === "bat").length, 1); }); }
  assert.ok(n >= 24); assert.ok(chutes > ajouts / 2, `${chutes} chutes sur ${ajouts}`);
});
test("Rayo : chaque droite des missions guidées se lit (b sur l'axe, a entier)", () => { for (const id of ["r1", "5-1"]) { const m = MISSIONS.find((k) => k.id === id)!; for (let i = 0; i < nbManches(m); i++) { const e = monter(m, ["rayo"], {}, i), u = trouverRobot(e, "rayo")!; assert.equal(ciblables(e, "rayo").length, machines(e).length, `${id}, plan ${i + 1}`); for (const k of machines(e)) assert.equal(illisible(e.r, u, k), ""); } } });
