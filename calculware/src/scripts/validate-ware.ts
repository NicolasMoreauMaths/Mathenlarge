// Vérifie tout le contenu de CalculWare !
//
//   node src/scripts/validate-ware.ts             rapport lisible
//   node src/scripts/validate-ware.ts --details   ajoute le temps de chaque micro-jeu et les textes non relus
//   node src/scripts/validate-ware.ts --json      rapport en JSON
//   node src/scripts/validate-ware.ts --data <dossier>
//
// Code de sortie : 0 si tout va bien, 1 s'il y a au moins une erreur.

import { DATA_DIR, readRawContent } from "../content/load-node.ts";
import type { Issue, Report } from "../content/types.ts";
import { validateContent } from "../content/validate.ts";
import { LEVELS, MECHANICS, RARITIES } from "../schemas/common.ts";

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
  const bosses = c.microgames.filter((m) => m.is_boss);
  console.log(`  ${c.characters.length} personnages · ${c.microgames.length - bosses.length} micro-jeux + ${bosses.length} boss · ${c.presets.length} lots de paramètres`);
  console.log(`  ${c.modifiers.length} modificateurs · ${c.collectibles.length} bibelots · ${c.achievements.length} succès · ${c.avatars.length} avatars · ${c.audio.themes.length} thèmes, ${c.audio.jingles.length} jingles, ${c.audio.sfx.length} bruitages`);
  console.log(`  ${c.presets.length} réponses recalculées · ${r.relations.checked} égalités et comparaisons relues dans les corrections`);

  console.log("\n" + bold("Gestes"));
  for (const k of MECHANICS) {
    const own = c.microgames.filter((m) => m.mechanic_type === k);
    console.log(`  ${k.padEnd(14)} ${own.filter((m) => !m.is_boss).length} micro-jeux, ${own.filter((m) => m.is_boss).length} boss`);
  }
  console.log("\n" + bold("Lots jouables selon la classe (la classe choisie et celles d'avant)"));
  console.log("  " + "personnage".padEnd(18) + LEVELS.map((l) => l.padStart(5)).join(""));
  for (const ch of c.characters) {
    const ids = new Set(c.microgames.filter((m) => m.character_id === ch.id).map((m) => m.id));
    const counts = LEVELS.map((_, i) => c.presets.filter((p) => ids.has(p.microgame_id) && LEVELS.indexOf(p.level) <= i).length);
    console.log("  " + ch.name.padEnd(18) + counts.map((n) => String(n).padStart(5)).join(""));
  }
  const margin = [...r.timings].sort((a, b) => a.available / a.needed - b.available / b.needed);
  console.log("\n" + bold("Temps au tempo maximal") + (details ? "" : " (les 3 plus serrés ; --details pour tout voir)"));
  for (const t of details ? margin : margin.slice(0, 3)) {
    console.log(`  ${t.id.padEnd(22)} ${sec(t.base).padStart(7)} de base, ×${String(t.mult).replace(".", ",").padEnd(4)} → ${sec(t.available).padStart(7)} pour ${sec(t.needed).padStart(7)} nécessaires`);
  }
  if (r.capsules) {
    console.log("\n" + bold("Collection"));
    console.log("  " + RARITIES.map((x) => `${c.collectibles.filter((k) => k.rarity === x).length} ${x}`).join(" · "));
    console.log(`  tout réunir : environ ${r.capsules.average.toFixed(0)} capsules, soit ${r.capsules.runs.toFixed(0)} chapitres réussis (hors records et succès)`);
  }
  if (details && r.relations.unread.length) {
    console.log("\n" + bold(`Égalités non relues par la machine (${r.relations.unread.length})`));
    for (const u of r.relations.unread) console.log("  " + u);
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
  console.log(JSON.stringify({ ok: report.ok, errors, warnings, timings: report.timings, capsules: report.capsules, relations: report.relations }, null, 2));
} else {
  console.log(bold("CalculWare ! — vérification du contenu"));
  printStats(report);
  printIssues("Erreurs", errors, red);
  printIssues("Avertissements", warnings, yellow);
  console.log("");
  if (!report.ok) console.log(red(bold(`✗ Contenu invalide : ${errors.length} erreur(s), ${warnings.length} avertissement(s).`)));
  else console.log(green(bold(`✓ Contenu valide : aucune erreur, ${warnings.length} avertissement(s).`)));
}
process.exit(report.ok ? 0 : 1);
