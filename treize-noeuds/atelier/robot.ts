// Preuve de franchissement : de feu en feu, le robot joue tout le chemin. Aux grands lancers, il essaie toutes les
// longueurs : seule la bonne doit passer, et le trou doit rester infranchissable sans la corde.
//   npm run robot            tout le chemin            npm run robot -- pitons brume    seulement ces morceaux
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { contentOrThrow } from "../src/engine/load-node.ts";
import { throwRope } from "../src/engine/physics.ts";
import { buildWorld, setLayout, spawn } from "../src/engine/world.ts";
import { search } from "./recherche.ts";

const c = contentOrThrow(), { world: w, placed } = buildWorld(c.physics, c.sections), only = process.argv.slice(2);
const out: { from: string; to: string; frames: number; keys: string; ring: number; path: number[] }[] = []; let bad = 0;
const pack = (k: { h: number; v: number; jump: boolean; dash: boolean; grab: boolean; rope: boolean }[]) => k.map((i) => String.fromCharCode(48 + (i.h + 1) + 3 * (i.v + 1) + 9 * (Number(i.jump) + 2 * Number(i.dash) + 4 * Number(i.grab) + 8 * Number(i.rope)))).join("");
for (let i = 0; i + 1 < w.fires.length; i++) {
  const a = w.fires[i]!, b = w.fires[i + 1]!, where = placed.find((p) => a.x >= p.col * 8 && a.x < (p.col + p.section.largeur) * 8)!.section.id;
  if (only.length && !only.includes(where)) continue;
  if (a.ring < 0) {
    const f = search(w, spawn(w, a.x, a.y), b, { budget: 200000 }), noRope = f.ok && search(w, spawn(w, a.x, a.y), b, { rope: false, budget: 12000 }).ok, noDash = f.ok && search(w, spawn(w, a.x, a.y), b, { dash: false, budget: 12000 }).ok;
    console.log(`${f.ok ? "ok " : "NON"} ${where} : ${a.id} → ${b.id} ${(f.frames / 60).toFixed(1)} s, ${f.nodes} essais, dash ${f.dirs.join(" ") || "aucun"}${noRope ? "" : ", corde utile"}${noDash ? "" : ", dash utile"}`);
    if (!f.ok) bad++; out.push({ from: a.id, to: b.id, frames: f.frames, keys: pack(f.keys), ring: -1, path: f.path.filter((_, k) => k % 3 === 0).flatMap((q) => [q.x, q.y]) });
    continue;
  }
  const r = w.rings[a.ring]!, free = search(w, spawn(w, a.x, a.y), b, { budget: 15000 });
  if (free.ok) { bad++; console.log(`NON ${a.id} : le trou se passe sans la corde`); }
  for (let k = 0; k < r.layouts.length; k++) {
    setLayout(w, r, k); const l = r.layouts[k]!, good = l.marks[l.good]!, cells: string[] = [];
    for (let n = 1; n <= r.data.corde; n++) {
      if (r.data.genre === "anneau" && n !== r.data.corde) continue;
      const s = spawn(w, a.x, a.y); if (!throwRope(w, s, r, l.good, n)) { cells.push(`${n} court`); continue; }
      const f = search(w, s, b, { budget: n === l.length ? 60000 : 9000 }), right = n === l.length;
      cells.push(`${n} ${f.ok ? `PASSE ${(f.frames / 60).toFixed(1)} s` : "ronces"}`); if (f.ok !== right) { bad++; cells.push("← ANOMALIE"); }
      if (right && k === 0) out.push({ from: a.id, to: b.id, frames: f.frames, keys: pack(f.keys), ring: a.ring, path: f.path.filter((_, q) => q % 3 === 0).flatMap((q) => [q.x, q.y]) });
    }
    if (r.data.genre === "anneau") l.marks.forEach((m, j) => { const s = spawn(w, a.x, a.y), ok = throwRope(w, s, r, j, l.length); if (ok !== (j === l.good)) { bad++; cells.push("← ANOMALIE"); } });
    console.log(`    ${a.id} : ${good.dx} à droite, ${good.dy} en haut → ${l.length} m   [${cells.join(" · ")}]`);
  }
  setLayout(w, r, 0);
}
mkdirSync(join(import.meta.dirname, "../.tmp"), { recursive: true });
writeFileSync(join(import.meta.dirname, `../.tmp/robot${only.length ? `-${only.join("-")}` : ""}.json`), JSON.stringify(out));
console.log(bad ? `${bad} problème(s)` : "Tout passe, et seule la bonne longueur passe.");
process.exitCode = bad ? 1 : 0;
