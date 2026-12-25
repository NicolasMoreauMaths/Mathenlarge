// Le robot grimpeur passe toutes les salles, avec tous leurs tirages, et va chercher chaque fraise.
//
//   npm run robot                 tout ce qui a changé depuis le dernier passage
//   npm run robot -- --tout       tout refaire
//   npm run robot -- c1-a3 taxi   seulement ces salles ou ces fraises
//   npm run robot -- --medailles  réécrit aussi les temps des médailles dans les chapitres, d'après les mesures
//
// Il écrit atelier/rapport-robot.json, que validate-summit.ts relit. Il ne juge pas le plaisir : seulement
// que chaque salle est franchissable, en combien de temps, et que les nombres y changent vraiment quelque chose.

import { execFile } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { availableParallelism } from "node:os";
import { join } from "node:path";
import { berryPrint, roomPrint } from "../src/content/fingerprint.ts";
import { DATA_DIR, readRawContent, ROBOT_FILE } from "../src/content/load-node.ts";
import { applyVariant } from "../src/content/resolve.ts";
import type { RobotBerry, RobotReport, RobotRoom } from "../src/content/types.ts";
import { Chapter, type Room } from "../src/schemas/chapters.ts";
import { CollectiblesFile } from "../src/schemas/collectibles.ts";
import { PhysicsFile } from "../src/schemas/physics.ts";
import type { World } from "../src/engine/types.ts";
import { world, without as remove } from "./monde.ts";
import { fetchBerry, replay, search, write } from "./recherche.ts";

const raw = readRawContent();
const chapters = raw.chapters.map((c) => ({ file: c.file, data: Chapter.parse(c.data) }));
const physics = PhysicsFile.parse(raw.physics).physics, berries = CollectiblesFile.parse(raw.collectibles).collectibles;
const rooms = new Map<string, { room: Room; beat: number }>();
for (const c of chapters) for (const f of c.data.faces) for (const room of f.rooms) rooms.set(room.id, { room, beat: c.data.audio.beat_frames });

/** D'abord avec toutes les prises, sinon sans grimper : moins de choix, donc une recherche plus profonde. */
const tryHard = (w: World) => { const r = search(w, { maxNodes: 700_000 }); if (r.found) return r; const q = search(w, { noGrab: true, maxNodes: 700_000 }); return q.found ? q : search(w, { noGrab: true, weight: 2.4 }); };
function measureRoom(id: string): RobotRoom {
  const { room, beat } = rooms.get(id)!, worlds = room.variants.map((v) => world(applyVariant(room, v), physics, beat));
  const best = worlds.map((w) => tryHard(w));
  const replays = { ok: 0, total: 0 };
  best.forEach((b, i) => { if (b.found) worlds.forEach((w, j) => { if (i !== j) { replays.total++; if (replay(w, b.keys)) replays.ok++; } }); });
  const without: RobotRoom["without"] = {};
  for (const m of room.mechanics) {
    const r = search(remove(worlds[0]!, m), { maxNodes: 220_000, weight: 1.6 });
    without[m] = r.found ? "crossed" : r.capped ? "unknown" : "blocked";
  }
  const no_dash = room.dashes === 0 || worlds.every((w) => search(w, { noDash: true, weight: 1.6, maxNodes: 60_000 }).found);
  return { print: roomPrint(room, physics, beat), variants: room.variants.map((v, i) => ({ id: v.id, frames: best[i]!.found ? best[i]!.frames : null, dashes: best[i]!.dashes, keys: write(best[i]!.keys) })), replays, without, no_dash };
}

function measureBerry(id: string): RobotBerry {
  const c = berries.find((b) => b.id === id)!, { room, beat } = rooms.get(c.room)!;
  const variants = room.variants.map((v) => {
    const w = world(applyVariant(room, v), physics, beat, c), opt = { noDash: c.kind === "fraise-ailee", weight: 1.6 };
    let r = search(w, { ...opt, maxNodes: 350_000 });
    if (!r.found) r = search(w, { ...opt, noGrab: true, maxNodes: 350_000 });
    if (!r.found) r = fetchBerry(w, { ...opt, maxNodes: 80_000 });
    if (!r.found) r = fetchBerry(w, { ...opt, noGrab: true, maxNodes: 400_000 });
    if (!r.found) r = search(w, { ...opt, weight: 2.4, noGrab: true, maxNodes: 900_000 });
    return { id: v.id, frames: r.found ? r.frames : null, keys: write(r.keys) };
  });
  return { print: berryPrint(c, roomPrint(room, physics, beat)), variants };
}

const args = process.argv.slice(2);
if (args[0] === "--un") {
  const id = args[2]!;
  process.stdout.write(JSON.stringify(args[1] === "salle" ? measureRoom(id) : measureBerry(id)));
} else {
  const names = args.filter((a) => !a.startsWith("--")), old = (raw.robot ?? { rooms: {}, collectibles: {} }) as RobotReport, all = args.includes("--tout");
  const report: RobotReport = { rooms: {}, collectibles: {} };
  const jobs: { kind: "salle" | "fraise"; id: string }[] = [];
  const wanted = (id: string, fresh: boolean) => (names.length ? names.includes(id) : all || !fresh);
  for (const [id, { room, beat }] of rooms) {
    const o = old.rooms[id];
    if (o) report.rooms[id] = o;
    if (wanted(id, o?.print === roomPrint(room, physics, beat))) jobs.push({ kind: "salle", id });
  }
  for (const c of berries) {
    const o = old.collectibles[c.id], at = rooms.get(c.room)!;
    if (o) report.collectibles[c.id] = o;
    if (wanted(c.id, o?.print === berryPrint(c, roomPrint(at.room, physics, at.beat)))) jobs.push({ kind: "fraise", id: c.id });
  }
  const sorted = <T>(o: Record<string, T>) => Object.keys(o).sort().map((k) => `    ${JSON.stringify(k)}: ${JSON.stringify(o[k])}`).join(",\n");
  /** Écrit après chaque mesure : un passage interrompu garde ce qu'il a déjà trouvé. */
  const save = () => writeFileSync(ROBOT_FILE, `{\n  "rooms": {\n${sorted(report.rooms)}\n  },\n  "collectibles": {\n${sorted(report.collectibles)}\n  }\n}\n`);
  const one = (job: (typeof jobs)[number]) => new Promise<void>((done) => {
    execFile(process.execPath, [import.meta.filename, "--un", job.kind, job.id], { maxBuffer: 1 << 24 }, (err, out) => {
      if (err) { console.log(`${job.id.padEnd(28)} ERREUR ${err.message}`); process.exitCode = 1; return done(); }
      const r = JSON.parse(out) as RobotRoom | RobotBerry;
      if (job.kind === "salle") report.rooms[job.id] = r as RobotRoom; else report.collectibles[job.id] = r;
      console.log(`${job.id.padEnd(28)} ${r.variants.map((v) => `${v.id} ${v.frames === null ? "ÉCHEC" : (v.frames / 60).toFixed(1).replace(".", ",") + " s"}`).join("   ")}`);
      save();
      done();
    });
  });
  const queue = [...jobs], worker = async () => { for (let j = queue.shift(); j; j = queue.shift()) await one(j); };
  await Promise.all(Array.from({ length: Math.min(4, availableParallelism()) }, worker));
  console.log(`${jobs.length} mesure(s) refaite(s).`);

  if (args.includes("--medailles")) for (const c of chapters) {
    let text = readFileSync(join(DATA_DIR, c.file), "utf8");
    for (const f of c.data.faces) for (const room of f.rooms) {
      const slow = Math.max(...report.rooms[room.id]!.variants.map((v) => v.frames ?? 0)) / 60, up = (x: number) => Math.ceil(x * 10) / 10;
      const medals = `"medals": {"argent": ${up(slow * 2.5)}, "or": ${up(slow * 1.7)}, "sigma": ${up(slow * 1.25)}}`;
      const at = text.indexOf(`"id": "${room.id}"`), from = text.indexOf(`"medals"`, at), to = text.indexOf("}", from) + 1;
      text = text.slice(0, from) + medals + text.slice(to);
    }
    writeFileSync(join(DATA_DIR, c.file), text);
  }
}
