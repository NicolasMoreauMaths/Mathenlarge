import test from "node:test"; import assert from "node:assert/strict";
import { MISSIONS, mancheDe, monter, nbManches } from "../src/moteur/missions.ts";
import { coupsMinimum, resoudre } from "../src/moteur/robot-joueur.ts";
import { agir, finirTour, imageDe, machines, proposer } from "../src/moteur/regles.ts";
test("chaque manche calme se gagne, en peu de coups", () => { for (const m of MISSIONS.filter((x) => x.calme)) for (let i = 0; i < nbManches(m); i++) { const k = mancheDe(m, i), e = monter(m, m.robots!, {}, i); if (k.objectif!.sorte === "prevoir") continue; assert.ok(machines(e).every((x) => !x.att), m.id); const n = coupsMinimum(e, 3); if (process.env["VOIR"]) console.log(m.id, i, n); assert.ok(n > 0 && n <= Math.max(1, machines(e).length), `${m.id} manche ${i} : ${n}`); } });
test("les missions à lire proposent toujours une image dans le plan, juste ou fausse", () => { for (const m of MISSIONS.filter((x) => x.calme)) for (let i = 0; i < nbManches(m); i++) { const k = mancheDe(m, i); if (k.objectif!.sorte !== "prevoir") continue; const e = monter(m, m.robots!, {}, i), vus: string[] = []; for (let n = 0; n < 40; n++) { const q = proposer(e, vus); assert.ok(q && imageDe(e, q.a), `${m.id} ${i} ${n}`); agir(e, q.a, false); assert.ok(machines(e).length === 1); assert.equal(e.fini, ""); finirTour(e); } } });
test("« À deux » se gagne en un tour, et seulement à deux", () => { const m = MISSIONS.find((x) => x.id === "m3")!; for (let i = 0; i < nbManches(m); i++) { const l = resoudre(monter(m, m.robots!, {}, i), (f) => f.fini === "gagne" && f.reseau === f.reseauMax).gagnants; assert.ok(l.length > 3); assert.ok(l.every((c) => c.filter((k) => k.action).length === 2)); } });
test("les plateaux ont des formes variées, d'un seul tenant, et chaque unité est posée dessus", async () => {
  const { connexe } = await import("../src/moteur/formes.ts"); const { dedans } = await import("../src/moteur/regles.ts"); let formes = 0, plans = 0;
  for (const m of MISSIONS.filter((x) => x.plan)) for (let i = 0; i < nbManches(m); i++) { const g = mancheDe(m, i).plan!.map((l) => [...l]); assert.ok(connexe(g), `${m.id} ${i}`); plans++; if (g.flat().includes("~")) formes++; for (const [x, y] of (mancheDe(m, i).effondre ?? []).flat()) assert.ok(dedans(monter(m, m.robots ?? ["vecto", "miro", "pivo"], {}, i), { x, y }), m.id); }
  assert.ok(formes > plans * .85);
});
