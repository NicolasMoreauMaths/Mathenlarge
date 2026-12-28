import test from "node:test"; import assert from "node:assert/strict";
import { MISSIONS, mancheDe, monter, nbManches } from "../src/moteur/missions.ts";
import { coupsDe, coupsMinimum, jouerCoup, resoudre } from "../src/moteur/robot-joueur.ts";
import { type Robot, robots, agir, boss, casesRobot, copie, deplacer, finirTour, imageDe, machines, proposer } from "../src/moteur/regles.ts";
import { type Defi, expliquerLibre, imageT, indiceLibre, juger, monterLibre, rayonDe, reglageInitial, surPlaque } from "../src/moteur/libre.ts";
import { defiAuHasard } from "../src/moteur/outils.ts";
import { retourner } from "../src/moteur/libre.ts";
test("chaque manche calme se gagne, en peu de coups", () => { for (const m of MISSIONS.filter((x) => x.calme)) for (let i = 0; i < nbManches(m); i++) { const k = mancheDe(m, i); if (k.libre || k.releve || k.objectif!.sorte === "prevoir" || m.id === "x6") continue; const e = monter(m, m.robots!, {}, i); assert.ok(machines(e).every((x) => !x.att), m.id); const n = coupsMinimum(e, 3); if (process.env["VOIR"]) console.log(m.id, i, n); assert.ok(n > 0 && n <= (e.ensemble ? 1 : Math.max(1, machines(e).length)), `${m.id} manche ${i} : ${n}`); } });
test("deux machines, deux coups : l'ordre n'a pas d'importance", () => {
  for (const m of MISSIONS.filter((x) => x.calme && x.id !== "x6")) for (let i = 0; i < nbManches(m); i++) { const k = mancheDe(m, i); if (k.libre || k.releve || k.objectif!.sorte !== "vider") continue; const e = monter(m, m.robots!, {}, i), l = machines(e); if (l.length < 2 || e.ensemble || e.objectif.tours > 20) continue; assert.ok(e.objectif.tours >= l.length, `${m.id} ${i} : moins de coups que de machines`); for (const u of l) { const ok = coupsDe(e, robots(e)[0]!.type as Robot).some((c) => { if (!c.action || !("cible" in c.action) || c.action.cible !== u.id) return false; const h = copie(e); jouerCoup(h, c); if (h.fini) return false; finirTour(h); return machines(h).length < l.length && coupsMinimum(h, l.length - 1) > 0; }); assert.ok(ok, `${m.id} ${i} : une des machines ne peut pas partir en premier`); } }
});
test("un robot déplacé peut l'être encore, tant qu'il n'a pas agi", () => { const e = monter(MISSIONS.find((m) => m.id === "m7")!, ["miro"]), r = e.unites.find((u) => u.genre === "robot")!, a = [...casesRobot(e, r).keys()][2]!.split(",").map(Number) as [number, number]; deplacer(e, r.id, { x: a[0], y: a[1] }); assert.ok(casesRobot(e, e.unites.find((u) => u.id === r.id)!).size > 1); });
test("sans quadrillage : la bonne réponse est acceptée, le départ et le hasard sont refusés", () => {
  const tous: [string, Defi][] = MISSIONS.flatMap((m) => Array.from({ length: nbManches(m) }, (_, i) => mancheDe(m, i).libre).flatMap((d, i) => (d ? [[`${m.id} ${i}`, d] as [string, Defi]] : []))); for (let g = 0; g < 60; g++) tous.push([`axe ${g}`, defiAuHasard(g, "axe")], [`centre ${g}`, defiAuHasard(g, "centre")]); assert.ok(tous.length > 140);
  for (const [nom, d0] of tous) for (const n of d0.geste === "poser" ? [0, 1, 2, 3] : [0]) { const d = retourner(d0, n), im = d.m.map((q) => imageT(d.t, q)), e = monterLibre(d, "gomme"); assert.equal(machines(e).length, d.m.length, nom); assert.ok(e.unites.some((u) => u.genre === "bat"), nom); assert.ok(juger(d, d.t, im).every(Boolean), nom); for (const k of im) assert.ok(surPlaque(d.forme, rayonDe(d), k, .25), `${nom} ${n} : arrivée hors du plan`);
    if (d.geste === "regler") assert.ok(!juger(d, reglageInitial(d), []).every(Boolean), `${nom} : déjà réglé`); else assert.ok(!juger(d, d.t, d.m).every(Boolean) || d.m.every((q, i) => Math.hypot(q.x - im[i]!.x, q.y - im[i]!.y) < .6), `${nom} : rien à faire`); assert.ok(indiceLibre(d).length > 10, nom); assert.ok(expliquerLibre(d, d.geste === "regler" ? reglageInitial(d) : d.t, d.m).length > 10, nom); }
});
test("chaque transformation a son mini-boss, qui efface le quadrillage en plein combat", () => { for (const q of [1, 2, 3, 5, 7, 8]) { const l = MISSIONS.filter((m) => m.q === q && m.boss); assert.equal(l.length, 1, String(q)); const m = l[0]!; assert.ok(m.manches!.some((k) => k.gomme), m.id); assert.ok(m.manches!.some((k) => k.libre), m.id); for (let i = 0; i < nbManches(m); i++) assert.ok(boss(monter(m, m.robots!, {}, i)), `${m.id} ${i}`); } });
test("les missions à lire proposent toujours une image dans le plan, juste ou fausse", () => { for (const m of MISSIONS.filter((x) => x.calme)) for (let i = 0; i < nbManches(m); i++) { const k = mancheDe(m, i); if (k.libre || k.releve || k.objectif!.sorte !== "prevoir") continue; const e = monter(m, m.robots!, {}, i), vus: string[] = []; for (let n = 0; n < 40; n++) { const q = proposer(e, vus); assert.ok(q && imageDe(e, q.a), `${m.id} ${i} ${n}`); agir(e, q.a, false); assert.ok(machines(e).length === 1); assert.equal(e.fini, ""); finirTour(e); } } });
test("« À deux » se gagne en un tour, et seulement à deux", () => { const m = MISSIONS.find((x) => x.id === "m3")!; for (let i = 0; i < nbManches(m); i++) { const l = resoudre(monter(m, m.robots!, {}, i), (f) => f.fini === "gagne" && f.reseau === f.reseauMax).gagnants; assert.ok(l.length > (i === 2 ? 3 : 0)); assert.ok(l.every((c) => c.filter((k) => k.action).length === 2)); } });
test("les plateaux ont des formes variées, d'un seul tenant, et chaque unité est posée dessus", async () => {
  const { connexe } = await import("../src/moteur/formes.ts"); const { dedans } = await import("../src/moteur/regles.ts"); let formes = 0, plans = 0;
  for (const m of MISSIONS) for (let i = 0; i < nbManches(m); i++) { if (!mancheDe(m, i).plan) continue; const g = mancheDe(m, i).plan!.map((l) => [...l]); assert.ok(connexe(g), `${m.id} ${i}`); plans++; if (g.flat().includes("~")) formes++; for (const [x, y] of (mancheDe(m, i).effondre ?? []).flat()) assert.ok(dedans(monter(m, m.robots ?? ["vecto", "miro", "pivo"], {}, i), { x, y }), m.id); }
  assert.ok(formes > plans * .85);
});
test("« Livraison fragile » se finit dans le nombre de coups annoncé", () => {
  const m = MISSIONS.find((x) => x.id === "x6")!, e = monter(m, m.robots!, {}, 0); for (const [vers, cible, axe] of [[{ x: 1, y: -2 }, 4, "a"], [{ x: 1, y: 1 }, 1, "d"], [null, 3, "h"], [{ x: -1, y: 3 }, 3, "d"]] as const) { jouerCoup(e, { robot: "miro", vers, action: { robot: "miro", cible, axe } }); if (!e.fini) finirTour(e); } assert.equal(e.fini, "gagne");
});
test("prévoir : chaque question montre une machine à une nouvelle place", async () => {
  const { proposer, machines: ms, imageDe } = await import("../src/moteur/regles.ts"); let n = 0;
  for (const m of MISSIONS) for (let i = 0; i < nbManches(m); i++) { const k = mancheDe(m, i); if (k.libre || k.releve || k.objectif?.sorte !== "prevoir") continue; n++;
    const e = monter(m, m.robots!, {}, i), vues: string[] = [], places: string[] = []; const nb = (k.objectif as { nombre: number }).nombre;
    for (let q = 0; q < nb; q++) { const x = proposer(e, vues); assert.ok(x, `${m.id} ${i} : plus de question`); const c = ms(e)[0]!, g = imageDe(e, x.a)!; places.push(`${c.x},${c.y}`); if (m.robots![0] !== "vecto") { c.x = g.x; c.y = g.y; } }
    if (m.robots![0] !== "vecto") assert.equal(new Set(places).size, nb, `${m.id} ${i} : ${places.join(" ")}`); }
  assert.equal(n, 12);
});
test("l'indice de Pivo ne parle de quart de tour que si l'angle choisi en est un", async () => {
  const { indice } = await import("../src/moteur/explications.ts"); assert.doesNotMatch(indice("pivo", { angle: 180 }), /quart/); assert.doesNotMatch(indice("pivo", {}), /quart/); assert.match(indice("pivo", { angle: 90 }), /quart de tour/);
});
