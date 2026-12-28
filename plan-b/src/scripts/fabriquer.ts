/** Fabrique des casse-tête : on tire des positions au hasard, le solveur garde celles qui ont peu de solutions et demandent plusieurs robots.
 *   node src/scripts/fabriquer.ts graine secondes sortie.jsonl [4e|3e] */
import { appendFileSync } from "node:fs";
import { type CasseTete, monterCasseTete, reussi } from "../moteur/casse-tete.ts";
import { AXES, ROTS, IDENTITE, appliquer, p } from "../moteur/geo.ts";
import { type Machine, type Robot, copie, hasard, phaseAttaques } from "../moteur/regles.ts";
import { resoudre } from "../moteur/robot-joueur.ts";
const [graine, secondes, sortie] = [Number(process.argv[2]), Number(process.argv[3]), process.argv[4]!]; const h = { graine: graine * 7919 }; const n = (k: number): number => Math.floor(hasard(h) * k);
const EQUIPES: Robot[][] = [["vecto", "miro"], ["miro", "pivo"], ["vecto", "pivo"], ["compa", "pivo"], ["compa", "miro"], ["compa", "vecto"], ["zoom", "miro"], ["zoom", "compa"], ["zoom", "pivo"], ["rayo", "vecto"], ["rayo", "pivo"], ["rayo", "zoom"], ["rayo", "miro"]];
const TRIOS: Robot[][] = [["vecto", "miro", "pivo"], ["compa", "miro", "pivo"], ["vecto", "compa", "pivo"], ["zoom", "miro", "pivo"], ["rayo", "miro", "pivo"], ["rayo", "zoom", "compa"], ["zoom", "vecto", "rayo"]];
const niveau = process.argv[5], ok = (q: Robot[]): boolean => !niveau || (niveau === "3e") === q.some((x) => x === "zoom" || x === "rayo"), DUOS = EQUIPES.filter(ok), TROIS = TRIOS.filter(ok);
const FORMES: Partial<Record<Machine, [number[], "cases" | "ligne", number][]>> = { rampant: [[[1, 0], "cases", 1]], mortier: [[[2, 1], "cases", 1], [[2, 2], "cases", 1], [[3, 1], "cases", 1]], tireur: [[[1, 0], "ligne", 2]], drone: [[[1, 0, 1, 1], "cases", 1]], blinde: [[[1, 0], "cases", 2]] };
const FORCE = process.argv[6]?.split("+") as Robot[] | undefined;
const fin = Date.now() + secondes * 1000; let faits = 0, vus = 0;
while (Date.now() < fin) {
  vus++; const fige = FORCE ? true : hasard(h) < .3, equipe = FORCE ?? (fige ? TROIS[n(TROIS.length)]! : DUOS[n(DUOS.length)]!), r = 3, but = hasard(h) < .6 ? "vider" as const : "sauver" as const;
  const libres: [number, number][] = []; for (let x = -r; x <= r; x++) for (let y = -r; y <= r; y++) libres.push([x, y]); const tirer = (): [number, number] => libres.splice(n(libres.length), 1)[0]!;
  const c: CasseTete = { r, but, ...(fige ? { fige: 1 as const } : {}), robots: equipe.map((t) => [t, ...tirer()]), machines: [], bats: [], trous: [] };
  const nm = 2 + n(but === "vider" ? 2 : 3); for (let i = 0; i < 3; i++) c.bats.push(tirer()); for (let i = n(3); i > 0; i--) c.trous.push(tirer());
  for (let i = 0; i < nm; i++) {
    const t = (["rampant", "mortier", "mortier", "tireur", "tireur", "drone", "blinde"] as const)[n(7)]!, [v, mode, deg] = FORMES[t]![n(FORMES[t]!.length)]!; const l = [IDENTITE, ROTS["90"]!, ROTS["180"]!, ROTS["-90"]!][n(4)]!, g = hasard(h) < .5 ? AXES.v : IDENTITE; const w: number[] = [];
    for (let k = 0; k < v.length; k += 2) { const z = appliquer(l, appliquer(g, p(v[k]!, v[k + 1]!))); w.push(z.x, z.y); } const [x, y] = tirer(); c.machines.push([t, x, y, w, mode, deg]);
  }
  // Sans rien faire, au moins un immeuble doit tomber
  const e = monterCasseTete(c), z = copie(e); phaseAttaques(z); if (z.reseau > (but === "sauver" ? 1 : 2)) continue;
  const { gagnants, essais } = resoudre(e, (f) => reussi(c, f), but === "vider" ? 40 : 120); if (!gagnants.length || gagnants.length >= (but === "vider" ? 40 : 120)) continue;
  // Au moins deux robots doivent agir dans toutes les solutions
  if (gagnants.some((g) => g.filter((k) => k.action).length < Math.min(2, equipe.length))) continue;
  if (gagnants.length / essais > .004) continue;
  appendFileSync(sortie, JSON.stringify({ ...c, sol: gagnants.length, tot: essais }) + "\n"); faits++;
}
console.log(graine, "positions", vus, "gardées", faits);
