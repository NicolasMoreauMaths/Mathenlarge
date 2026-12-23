// npm run validate : vérifie toutes les enquêtes et les succès, et explique ce qui ne va pas.
// npm run validate -- --plan : dessine en plus le plan de chaque enquête.
import { draw } from "../content/grid.ts";
import { loadContent } from "../content/load.ts";
import { validateContent } from "../content/validate.ts";

try {
  const { ok, problems, cases, achievements } = validateContent(loadContent());
  for (const c of cases) {
    const statements = c.suspects.flatMap((s) => s.statements), patrols = c.suspects.filter((s) => s.movement_mode === "patrol").length;
    console.log(`\n${"★".repeat(c.stars)}${"☆".repeat(4 - c.stars)}  ${c.level_label} — ${c.title}  (${c.id}.json)`);
    console.log(`   ${c.rooms.length} pièces, ${c.suspects.length} suspects (dont ${patrols} en patrouille), ${c.clues.length} preuves, ${c.items.length} objets`);
    console.log(`   ${statements.length} déclarations, dont ${statements.filter((s) => s.is_contradictory).length} contradictoires`);
    console.log(`   Notions : ${c.notions.join(" · ")}`);
    if (process.argv.includes("--plan")) console.log("\n" + draw(c).replace(/^/gm, "   ") + "\n   " + c.suspects.map((s, i) => `${i + 1} ${s.name}`).join(", "));
  }
  console.log(`\n${achievements.length} succès\n`);
  for (const p of problems) console.log(`${p.level === "error" ? "✗" : "⚠"} ${p.file} — ${p.where} : ${p.message}`);
  const errors = problems.filter((p) => p.level === "error").length;
  console.log(ok ? `✓ Contenu valable (${problems.length} avertissement(s))` : `✗ ${errors} erreur(s), ${problems.length - errors} avertissement(s)`);
  process.exitCode = ok ? 0 : 1;
} catch (e) {
  console.error("✗ " + (e as Error).message);
  process.exitCode = 1;
}
