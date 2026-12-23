// Les bulles qui accompagnent les premiers pas. Leur texte et leur ordre sont dans src/data/guide.json.
import type { Case } from "../schemas/case.ts";
import type { Deed, Guide, GuideStep, Place } from "../schemas/guide.ts";
import type { GuideState } from "../schemas/save.ts";
import type { Investigation } from "./investigation.ts";

/** Ce que l'enquête permet de savoir ; le reste (« noted ») est signalé par l'interface */
export function deeds(inv: Investigation, player: { x: number; y: number }, noted: ReadonlySet<Deed>): Set<Deed> {
  const { state } = inv, start: Case["player_start"] = inv.case.player_start, done = new Set(noted);
  if (Math.hypot(player.x - start.x - 0.5, player.y - start.y - 0.5) > 1.2) done.add("moved");
  if (state.evidence.length) done.add("found");
  if (state.heard.length) done.add("heard");
  if (Object.keys(state.judged).length) done.add("judged").add("answered").add("proof_chosen").add("confronting");
  if (inv.accusation().ready || state.closed) done.add("ready_to_accuse");
  return done;
}

/** La bulle à montrer ici, et celles qui n'ont plus à l'être */
export function nextStep(guide: Guide, state: GuideState, place: Place, done: ReadonlySet<Deed>): { step: GuideStep | null; over: string[] } {
  if (state.off) return { step: null, over: [] };
  const left = guide.filter((s) => !state.seen.includes(s.id)), over = left.filter((s) => done.has(s.until)).map((s) => s.id);
  return { step: left.find((s) => s.place === place && !done.has(s.until) && (!s.after || done.has(s.after))) ?? null, over };
}
