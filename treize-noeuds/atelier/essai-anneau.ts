// Réglage : pour chaque mesure, chaque longueur de corde et chaque largeur de trou, le robot passe-t-il ?
import { readFileSync } from "node:fs";
import { Physics, Section } from "../src/schemas/world.ts";
import { throwRope } from "../src/engine/physics.ts";
import { buildWorld, needed, spawn } from "../src/engine/world.ts";
import { search } from "./recherche.ts";
const physics = Physics.parse(JSON.parse(readFileSync(new URL("../src/data/physics.json", import.meta.url), "utf8")));
const list = process.argv.slice(2).map((a) => a.split(",").map(Number)); // dx,dy,trou
for (const [dx, dy, gap] of list as [number, number, number][]) {
  const s = Section.parse({ id: "e", zone: "e", largeur: 40 + gap, sol: [[0, 20]], anneaux: [{ genre: "longueur", id: "a", x: 12, trou: [15, 15 + gap], mesures: [[dx, dy]], aide: "nombres", corde: 13 }] });
  const { world: w } = buildWorld(physics, [s]), r = w.rings[0]!, goal = { x: (15 + gap + 4) * 8, y: r.y }, L = needed({ dx, dy }), out: string[] = [];
  const free = search(w, spawn(w, r.x, r.y), goal, { budget: 25000 }); out.push(`sans corde ${free.ok ? "PASSE" : "non"}`);
  for (let n = L; n <= L + 2; n++) { const st = spawn(w, r.x, r.y); throwRope(w, st, r, 0, n); const f = search(w, st, goal, { budget: 25000 }); out.push(`${n} m ${f.ok ? `ok ${(f.frames / 60).toFixed(1)} s (${f.nodes})` : "non"}`); }
  console.log(`${dx} droite, ${dy} haut, trou ${gap} : ${out.join(" · ")}`);
}
