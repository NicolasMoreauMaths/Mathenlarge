// npm run simulate [-- rush 60] : un seul scénario, 60 parties par joueur. Fait jouer des joueurs automatiques et montre ce qu'ils obtiennent, pour régler les rangs.
import { loadContent } from "../content/load.ts";
import { validateContent } from "../content/validate.ts";
import { createEngine } from "../engine/engine.ts";
import { BOTS, playRun } from "./bots.ts";

const { content } = validateContent(loadContent());
if (!content) throw new Error("Banques non valables : lancer d'abord « npm run validate ».");
const engine = createEngine(content), only = process.argv[2], GAMES = Number(process.argv[3] ?? 60);
for (const sc of content.scenarios.filter((s) => !only || s.id === only)) {
  const seen: Record<string, number> = {};
  console.log(`\n${sc.title} — S ≥ ${sc.ranks.S.min_net_profit} €, A ≥ ${sc.ranks.A.min_net_profit} €, B ≥ ${sc.ranks.B.min_net_profit} €`);
  for (const bot of BOTS) {
    const runs = Array.from({ length: GAMES }, (_, i) => playRun(engine, sc.id, `essai-${i}`, bot)), ok = runs.map((r) => r.summary);
    for (const a of runs.flatMap((r) => r.state.audits)) seen[a.audit_id] = (seen[a.audit_id] ?? 0) + 1;
    const profits = ok.map((r) => r.netProfit).sort((a, b) => a - b), at = (q: number) => Math.round(profits[Math.floor(q * (GAMES - 1))]!), mean = (f: (r: (typeof ok)[number]) => number) => Math.round(ok.reduce((t, r) => t + f(r), 0) / GAMES);
    const ranks = ["S", "A", "B", "C"].map((k) => `${k} ${Math.round((ok.filter((r) => r.rank === k).length * 100) / GAMES)}%`).join(" ");
    console.log(`  ${bot.name.padEnd(28)} bénéfice ${at(0.1)} / ${at(0.5)} / ${at(0.9)} €  satisfaction ${mean((r) => r.satisfactionPercent)} %  gaspillage ${mean((r) => r.wastePercent)} %  réputation ${mean((r) => r.reputation)}  audits ${mean((r) => r.auditsRight + r.auditsWrong)}  faillites ${Math.round((runs.filter((r) => r.state.status === "bankrupt").length * 100) / GAMES)} %  ${ranks}`);
  }
  console.log("  Audits posés par partie : " + sc.audits.map((id) => `${id} ${((seen[id] ?? 0) / (GAMES * BOTS.length)).toFixed(2)}`).join(", "));
}
