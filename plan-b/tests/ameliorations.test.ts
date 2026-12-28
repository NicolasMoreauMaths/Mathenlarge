import test from "node:test"; import assert from "node:assert/strict";
import { MISSIONS, avecModules, mancheDe, monter, monterPlan, nbManches } from "../src/moteur/missions.ts";
import { type Etat, type Robot, agir, casesRobot, ciblables, copie, dedans, imageDe, machines, sauts, trouverRobot } from "../src/moteur/regles.ts";
import { MODULES, neuve, utiles } from "../src/moteur/progres.ts"; import { coupsDe, resoudre } from "../src/moteur/robot-joueur.ts";
const plan = (l: string[], r: Robot[], mod: Etat["modules"] = {}): Etat => monterPlan({ plan: l, objectif: { sorte: "tenir", tours: 9 }, att: [], reseau: 1 }, r, mod);
const deux = (r: Robot, id: string, l: string[]): [Etat, Etat] => [plan(l, [r]), plan(l, [r], { [r]: [id] })];
test("chaque amélioration de Vecto et de Miro change vraiment le jeu", () => {
  let [a, b] = deux("vecto", "saut", [".......", ".......", ".......", "1.r....", ".......", ".......", "......."]);
  assert.ok(sauts(b).length > sauts(a).length); assert.ok(sauts(b).some((s) => s.x === 2 && s.y === 0)); assert.ok(!sauts(a).some((s) => s.x === 2 && s.y === 0));
  const choc = [".......", ".......", ".......", "..1rr..", ".......", ".......", "......."]; [a, b] = deux("vecto", "choc", choc);
  for (const e of [a, b]) { const m = machines(e).find((x) => x.x === 0)!; agir(e, { robot: "vecto", cible: m.id, vers: { x: -1, y: 1 } }); assert.equal(machines(e).length, 2); }
  for (const e of [plan(choc, ["vecto"]), plan(choc, ["vecto"], { vecto: ["choc"] })]) { const m = machines(e).find((x) => x.x === 1)!, fort = !!e.modules.vecto; const u = trouverRobot(e, "vecto")!; u.x = 0; u.y = 1; agir(e, { robot: "vecto", cible: m.id, vers: { x: -1, y: 1 } }); assert.equal(machines(e).length, fort ? 0 : 2); }
  [a, b] = deux("vecto", "groupe", choc); for (const e of [a, b]) agir(e, { robot: "vecto", cible: machines(e).find((x) => x.x === 1)!.id, vers: { x: -1, y: 2 } });
  assert.equal(machines(a).filter((m) => m.y === 2).length, 1); assert.equal(machines(b).filter((m) => m.y === 2).length, 2);
  [a, b] = deux("miro", "portee", [".......", ".......", ".......", "1....r.", ".......", ".......", "......."]); assert.equal(ciblables(a, "miro").length, 0); assert.equal(ciblables(b, "miro").length, 1);
  for (const [id, voit] of [["eclat", (e: Etat) => machines(e).reduce((s, m) => s + m.pv, 0)], ["groupe", (e: Etat) => machines(e).filter((m) => m.x < 0).length]] as const) { const [c, d] = deux("miro", id, [".......", ".......", ".......", "...1rr.", ".......", ".......", "......."]); for (const e of [c, d]) agir(e, { robot: "miro", cible: machines(e).find((x) => x.x === 1)!.id, axe: "v" }); assert.notEqual(voit(c), voit(d), id); }
});
test("les améliorations arrivent bien dans les batailles, et le garage dit lesquelles", () => {
  for (const m of MISSIONS.filter((x) => avecModules(x) && x.robots)) for (const r of m.robots!) { const e = monter(m, m.robots!, { [r]: [MODULES[r][0]!.id] }); assert.deepEqual(e.modules[r], [MODULES[r][0]!.id], m.id); }
  const x = neuve(); x.classe = "4e"; for (const id of ["m1", "m2", "1-3", "m4", "m6", "m7", "g1", "b1", "1-1", "v3"]) x.etoiles[id] = 3; assert.ok(utiles(x, "vecto").some((m) => m.id === "1-5")); assert.ok(utiles(x, "miro").some((m) => m.id === "m7"));
});
test("les missions avec Vecto ou Miro se gagnent sans cogner une machine hors du plan", () => {
  let n = 0; for (const m of MISSIONS) for (let i = 0; i < nbManches(m); i++) { const k = mancheDe(m, i); if (!m.robots || k.libre || k.releve || k.calme || k.objectif?.tours !== 1 || !m.robots.every((r) => r === "vecto" || r === "miro")) continue; n++;
    const e = monter(m, m.robots, {}, i), g = resoudre(e, (f) => f.reseau === f.reseauMax && (f.fini === "gagne" || k.objectif!.sorte === "tenir" && f.fini !== "perdu"), 3000).gagnants;
    const propre = g.filter((s) => { const f = copie(e); for (const c of s) { if (c.vers) { const u = trouverRobot(f, c.robot)!; assert.ok(casesRobot(f, u).has(`${c.vers.x},${c.vers.y}`)); u.x = c.vers.x; u.y = c.vers.y; } if (c.action && !f.fini) { const v = imageDe(f, c.action); if (v && !dedans(f, v)) return false; agir(f, c.action); } } return true; });
    assert.ok(propre.length > 0, `${m.id} ${i} : aucune solution propre`); if (m.id === "m3") assert.equal(propre.length, g.length, `m3 ${i} : la ruse du bord marche encore`); }
  assert.ok(n >= 7);
});
test("en leçon, cogner le bord n'use pas la machine : deux erreurs ne font pas gagner", () => {
  for (const m of MISSIONS.filter((x) => x.calme && x.robots)) for (let i = 0; i < nbManches(m); i++) { const k = mancheDe(m, i); if (k.libre || k.releve || k.objectif?.sorte !== "vider") continue; const e = monter(m, m.robots!, {}, i); if (!e.trous.length) continue;
    for (const c of coupsDe(e, m.robots![0]!).filter((x) => x.action).slice(0, 400)) { const f = copie(e); if (c.vers) { const u = trouverRobot(f, c.robot)!; u.x = c.vers.x; u.y = c.vers.y; } const v = imageDe(f, c.action!); if (!v || dedans(f, v)) continue; const pv = machines(f).reduce((s, q) => s + q.pv, 0); agir(f, c.action!); if (!e.ensemble) assert.equal(machines(f).reduce((s, q) => s + q.pv, 0), pv, `${m.id} ${i}`); } }
});
test("« Alignés » : un seul tir suffit, et c'est le seul tour", () => {
  const m = MISSIONS.find((x) => x.id === "5-2")!, e = monter(m, m.robots!, {}, 0); assert.equal(e.objectif.tours, 1); assert.ok(resoudre(e, (f) => f.fini === "gagne", 1).gagnants.length > 0);
});
