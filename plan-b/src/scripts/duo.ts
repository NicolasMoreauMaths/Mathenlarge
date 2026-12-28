/** Cherche des petits plans « à deux » : gagnables en un tour, seulement en se servant des deux robots.  node src/scripts/duo.ts vecto miro [secondes] */
import { monterPlan } from "../moteur/missions.ts"; import { type Etat, type Robot } from "../moteur/regles.ts"; import { resoudre } from "../moteur/robot-joueur.ts";
const [a, b, n = "20", g0 = "5"] = process.argv.slice(2) as [Robot, Robot, string?, string?]; let s = Number(g0); const al = (k: number): number => (s = (s * 48271) % 2147483647) % k; const t0 = Date.now();
while (Date.now() - t0 < Number(n) * 1000) {
  const g = Array.from({ length: 7 }, () => Array<string>(7).fill(".")); const mettre = (c: string): void => { for (;;) { const x = al(7), y = al(7); if (g[y]![x] === ".") { g[y]![x] = c; return; } } }; ["1", "2", "r", "O", "B", "B"].forEach(mettre); const plan = g.map((l) => l.join(""));
  const e: Etat = monterPlan({ plan, att: [null], objectif: { sorte: "vider", tours: 1 }, reseau: 2 }, [a, b]); const l = resoudre(e, (f) => f.fini === "gagne" && f.reseau === 2, 60).gagnants; if (l.length < 3 || l.length >= 60) continue; if (l.some((c) => c.filter((k) => k.action).length < 2)) continue;
  console.log(l.length, JSON.stringify(l.reduce<Record<string, number>>((o, c) => { const k = c.map((x) => x.robot).join(">"); o[k] = (o[k] ?? 0) + 1; return o; }, {})), JSON.stringify(plan));
}
