// Le bac à sable calcule vite : une suite de blocs y tient en un dixième de seconde. Ici on étire l'enregistrement pour que chaque bloc
// se voie, sans changer l'ordre ni le résultat. Les attentes écrites par l'élève gardent leur durée.
import type { SceneEvent } from "./events.ts";
import type { Recording } from "./playback.ts";

/** Durée d'un bloc à l'écran, pas parcourus par seconde, et durée ajoutée au plus à une scène. */
export interface Pace { block: number; steps: number; most: number; /** Une question se lit, puis sa réponse : le bloc « demander » reste plus longtemps. */ ask: number }
export const PACE: Pace = { block: 0.5, steps: 240, most: 26, ask: 1.9 };

export function pace(tape: Recording, p: Pace = PACE): Recording {
  const stretch = (factor: number): { events: SceneEvent[]; added: number } => {
    let shift = 0; const seen = new Map<string, number>(), since = new Map<string, { at: number; dwell: number }>(), at = structuredClone(tape.opening.actors), out: SceneEvent[] = [], own = new Map<string, string>(), asks = new Map<string, number>();
    for (const e of tape.events) {
      if (e.type === "block" || e.type === "script_end") { // Le bloc précédent de ce script a-t-il été vu assez longtemps ?
        const last = since.get(e.script); if (last) shift += Math.max(0, last.at + last.dwell - (e.at + shift)); since.delete(e.script);
      } else if (e.type === "end") for (const last of since.values()) shift += Math.max(0, last.at + last.dwell - (e.at + shift));
      // La question reste le temps de la lire, puis d'entendre la réponse ; dans une boucle, les suivantes vont plus vite.
      if (e.type === "ask") { const script = own.get(e.actor), last = script === undefined ? undefined : since.get(script), n = asks.get(e.actor) ?? 0; asks.set(e.actor, n + 1); const dwell = (p.ask * factor) / (1 + n * 0.22); if (last) last.dwell = Math.max(last.dwell, dwell); out.push({ ...e, at: e.at + shift, until: e.at + shift + dwell }); continue; }
      out.push({ ...e, at: e.at + shift });
      // Une boucle s'emballe : ses premiers tours se lisent, les suivants filent.
      if (e.type === "block") { own.set(e.actor, e.script); const n = seen.get(e.ref) ?? 0; seen.set(e.ref, n + 1); since.set(e.script, { at: e.at + shift, dwell: (p.block * factor) / (1 + n * 0.35) }); }
      if (e.type === "move") { const a = at[e.actor]!, d = Math.hypot(e.x - a.x, e.y - a.y); if (e.how !== "glide" && d > 4) shift += (e.how === "jump" ? Math.min(0.45, d / 500) : d / p.steps) * factor; a.x = e.x; a.y = e.y; }
    }
    return { events: out, added: shift };
  };
  let r = stretch(1); if (r.added > p.most) r = stretch(p.most / r.added);
  // Les bulles à durée limitée suivent le nouveau temps.
  const old = tape.events, later = (u: number): number => { let i = old.length - 1; while (i > 0 && old[i]!.at > u + 1e-6) i--; return r.events[i]!.at + (u - old[i]!.at); };
  return { opening: tape.opening, events: r.events.map((e) => (e.type === "say" && e.until !== null ? { ...e, until: Math.max(e.at + (e.until - old[r.events.indexOf(e)]!.at), later(e.until)) } : e)) };
}
