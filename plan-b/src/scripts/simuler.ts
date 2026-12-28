/** Le joueur automatique joue chaque mission : pourcentage de réussite avec 100 %, 75 % et 50 % de prévisions justes.
 *   node src/scripts/simuler.ts [filtre] [parties] */
import { MISSIONS, equipeFixe, monter } from "../moteur/missions.ts";
import { type Robot, hasard } from "../moteur/regles.ts";
import { jouerMission } from "../moteur/robot-joueur.ts";
const filtre = new RegExp(process.argv[2] ?? "."), N = Number(process.argv[3] ?? 6);
for (const m of MISSIONS) {
  if (!filtre.test(m.id) || m.casse || m.calme) continue; const l: string[] = []; const t = Date.now();
  const dispo = (["vecto", "miro", "pivo", "compa", "zoom", "rayo"] as Robot[]).slice(0, m.q <= 4 ? 4 : m.q);
  const equipes = equipeFixe(m) ? [equipeFixe(m)!] : [[...(m.force ?? []), ...dispo.filter((r) => !m.force?.includes(r))].slice(0, 3), [...(m.force ?? []), ...dispo.filter((r) => !m.force?.includes(r)).reverse()].slice(0, 3)];
  for (const eq of equipes) for (const adresse of [1, .75, .5]) { const g = { graine: 7 }; let ok = 0, res = 0, tours = 0; const n = adresse === 1 ? 1 : N; for (let i = 0; i < n; i++) { const f = jouerMission(monter(m, eq), adresse, () => hasard(g), eq.length < 3); if (f.fini === "gagne") ok++; res += f.reseau; tours += f.tour; } l.push(`${Math.round(ok / n * 100)}% (rés ${(res / n).toFixed(1)}, t ${(tours / n).toFixed(1)})`); }
  console.log(m.id.padEnd(5), m.genre.padEnd(10), l.join("  "), `${Date.now() - t}ms`);
}
