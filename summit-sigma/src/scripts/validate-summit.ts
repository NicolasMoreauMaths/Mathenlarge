// Vérifie tout le contenu de Summit Σ.
//
//   node src/scripts/validate-summit.ts             rapport lisible
//   node src/scripts/validate-summit.ts --details   ajoute chaque salle, chaque fraise et chaque succès
//   node src/scripts/validate-summit.ts --json      rapport en JSON
//   node src/scripts/validate-summit.ts --data <dossier>
//
// Code de sortie : 0 si tout va bien, 1 s'il y a au moins une erreur.

import { DATA_DIR, readRawContent } from "../content/load-node.ts";
import type { Issue, Report } from "../content/types.ts";
import { validateContent } from "../content/validate.ts";
import { MECHANICS } from "../schemas/common.ts";

const args = process.argv.slice(2);
const json = args.includes("--json"), details = args.includes("--details");
const dataDir = args.includes("--data") ? args[args.indexOf("--data") + 1] : DATA_DIR;

const paint = (code: string) => (s: string) => (process.stdout.isTTY && !json ? `\x1b[${code}m${s}\x1b[0m` : s);
const red = paint("31"), yellow = paint("33"), green = paint("32"), bold = paint("1");
const sec = (n: number) => n.toFixed(1).replace(".", ",") + " s";

function printIssues(title: string, list: Issue[], tint: (s: string) => string): void {
  if (!list.length) return;
  console.log("\n" + bold(tint(`${title} (${list.length})`)));
  for (const file of new Set(list.map((i) => i.file))) {
    console.log("  " + bold(file));
    for (const i of list.filter((x) => x.file === file)) console.log(`    • ${i.where} : ${i.message}`);
  }
}

function printStats(r: Report): void {
  const c = r.content;
  if (!c) return;
  const rooms = c.chapters.flatMap((x) => x.faces.flatMap((f) => f.rooms)), kinds = (k: string) => c.collectibles.filter((b) => b.kind === k).length;
  console.log(`  ${c.chapters.length} chapitres · ${c.chapters.length * 2} faces · ${rooms.length} salles · ${rooms.reduce((n, x) => n + x.variants.length, 0)} tirages`);
  console.log(`  ${kinds("fraise")} fraises, ${kinds("fraise-ailee")} fraises ailées, ${kinds("cristal")} cristaux · ${c.achievements.length} succès (${c.achievements.reduce((n, a) => n + a.site_xp, 0)} XP) · ${c.mechanics.length} pages de carnet`);
  console.log(`  ${r.checks} vérifications`);
  for (const ch of c.chapters) {
    console.log(`\n${bold(`${ch.order}. ${ch.name}`)}  ${ch.altitude.from} → ${ch.altitude.to} m`);
    for (const f of ch.faces) {
      const time = f.rooms.map((x) => Math.max(0, ...(r.robot?.rooms[x.id]?.variants.map((v) => v.frames ?? 0) ?? [])) / 60);
      console.log(`  face ${f.id.toUpperCase()}  ${String(f.rooms.length).padStart(2)} salles   difficulté ${f.rooms.map((x) => x.difficulty).join(" ")}   robot : ${sec(time.reduce((a, b) => a + b, 0))}   trouvailles : ${c.collectibles.filter((b) => f.rooms.some((x) => x.id === b.room)).length}`);
      if (details) f.rooms.forEach((x, i) => {
        const m = r.robot?.rooms[x.id];
        console.log(`    ${x.id}  ${x.name.padEnd(24)} ${x.mechanics.join("+").padEnd(24)} ${x.variants.length} tirages  ${sec(time[i]!).padStart(6)}  Σ ${sec(x.medals.sigma)}  mêmes touches ailleurs : ${m ? `${m.replays.ok}/${m.replays.total}` : "?"}`);
      });
    }
  }
  console.log("\n" + bold("Mécaniques") + "  " + MECHANICS.map((m) => `${m} ${rooms.filter((x) => x.mechanics.includes(m)).length}`).join(" · "));
  if (details) {
    console.log("\n" + bold("Trouvailles"));
    for (const b of c.collectibles) { const t = r.robot?.collectibles[b.id]?.variants.map((v) => (v.frames === null ? "–" : sec(v.frames / 60))).join(" "); console.log(`  ${b.room}  ${b.kind.padEnd(13)} ${b.name.padEnd(24)} ${b.treasure.number.padEnd(12)} ${t ?? "?"}`); }
    console.log("\n" + bold("Succès"));
    for (const a of c.achievements) console.log(`  ${a.name.padEnd(28)} ${String(a.site_xp).padStart(2)} XP  ${a.description}`);
  }
}

let report: Report;
try {
  report = validateContent(readRawContent(dataDir));
} catch (e) {
  console.error(red("Lecture impossible : " + (e as Error).message));
  process.exit(1);
}
const errors = report.issues.filter((i) => i.level === "error"), warnings = report.issues.filter((i) => i.level === "warning");
if (json) {
  console.log(JSON.stringify({ ok: report.ok, checks: report.checks, errors, warnings }, null, 2));
} else {
  console.log(bold("Summit Σ — vérification du contenu"));
  printStats(report);
  printIssues("Erreurs", errors, red);
  printIssues("Avertissements", warnings, yellow);
  console.log("");
  if (!report.ok) console.log(red(bold(`✗ Contenu invalide : ${errors.length} erreur(s), ${warnings.length} avertissement(s).`)));
  else console.log(green(bold(`✓ Contenu valide : aucune erreur, ${warnings.length} avertissement(s).`)));
}
process.exit(report.ok ? 0 : 1);
