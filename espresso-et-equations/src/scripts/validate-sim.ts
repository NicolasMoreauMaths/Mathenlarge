// npm run validate : vérifie toutes les banques, résume l'équilibre des scénarios et explique ce qui ne va pas.
// npm run validate -- --audits : montre en plus chaque audit rempli avec une journée type.
import { fillAudit } from "../content/audit-text.ts";
import { french } from "../content/calc.ts";
import { bestRatio, estimateDay, estimateRun, sampleFacts, worstStart } from "../content/estimate.ts";
import { shelfFor } from "../engine/economics.ts";
import { loadContent } from "../content/load.ts";
import { validateContent } from "../content/validate.ts";

try {
  const { content, shelf: catalog, problems } = validateContent(loadContent());
  if (content && catalog) {
    const c = content;
    console.log(`\n${c.ingredients.length} ingrédients, ${c.recipes.length} recettes, ${c.upgrades.length} améliorations, ${c.events.length} évènements, ${c.audits.length} audits, ${c.achievements.length} succès, ${c.glossary.length} mots au lexique`);
    for (const s of c.scenarios) {
      const shelf = shelfFor(catalog, s), d = estimateDay(s, shelf), last = estimateDay(s, shelf, s.duration_days), worst = worstStart(s, shelf), best = bestRatio(s, shelf);
      const e = (n: number, digits = 2) => french(n, digits) + " €";
      console.log(`\n${"★".repeat(s.level)}${"☆".repeat(3 - s.level)}  ${s.level_label} — ${s.title}  (${s.duration_days} jours, ${s.recipes.length} articles)`);
      console.log(`   Journée moyenne : ${french(d.customers, 0)} clients, ${french(d.sold, 0)} servis ; panier ${e(d.avgPrice)}, ingrédients ${e(d.avgCost)}, marge ${e(d.avgMargin)}`);
      console.log(`   Coûts fixes ${e(d.fixed)} → seuil de rentabilité ${Math.ceil(d.breakEven)} ventes ; bénéfice ${e(d.profit, 0)}/jour${s.cost_changes.length ? ` (${e(last.profit, 0)} après les hausses)` : ""}`);
      console.log(`   Élasticité ${french(s.price_elasticity.default, 1)} → meilleur niveau de prix : ${Math.round(best * 100)} % des prix habituels ; total ${e(estimateRun(s, shelf), 0)} sans rien changer, ${e(estimateRun(s, shelf, best), 0)} à ce niveau`);
      console.log(`   Créneaux : ${d.slots.map((x) => `${x.name} ${french(x.arrivals, 0)}/${french(x.capacity, 0)}`).join(" · ")} (clients/capacité)`);
      console.log(`   Trois jours sans aucun client : ${e(s.starting_cash)} − ${e(worst.fixed)} − ${e(worst.stock)} de stock = ${e(worst.left)}`);
      if (process.argv.includes("--audits")) for (const id of s.audits) {
        const audit = c.audits.find((a) => a.id === id)!, { facts, names } = sampleFacts(s, shelf, audit.focus), q = fillAudit(audit, facts, names);
        console.log(`\n   ▸ ${q.title} (${q.notion})\n     ${q.situation}\n     ${q.question}\n     → ${french(q.answer.value, q.answer.decimals)} ${q.answer.unit}\n     ${q.explanation.join("\n     ")}\n     Erreurs prévues : ${q.mistakes.map((m) => french(m.value, 2)).join(" ; ")}`);
      }
    }
    console.log();
  }
  for (const p of problems) console.log(`${p.level === "error" ? "✗" : "⚠"} ${p.file} — ${p.where} : ${p.message}`);
  const errors = problems.filter((p) => p.level === "error").length;
  console.log(content ? `✓ Contenu valable (${problems.length} avertissement(s))` : `✗ ${errors} erreur(s), ${problems.length - errors} avertissement(s)`);
  process.exitCode = content ? 0 : 1;
} catch (e) {
  console.error("✗ " + (e as Error).message);
  process.exitCode = 1;
}
