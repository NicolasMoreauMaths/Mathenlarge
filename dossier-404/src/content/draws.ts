// Les tirages : la même enquête avec d'autres nombres, quand on la rejoue.
// Le tirage 0 est l'enquête telle qu'elle est écrite ; les suivants sont dans src/data/replays/.
import type { Case } from "../schemas/case.ts";
import type { Change, Replay } from "../schemas/replay.ts";

type Json = string | number | boolean | null | undefined | Json[] | { [k: string]: Json };
type Table = { [k: string]: Json };
/** Ces champs ne sont jamais lus par le joueur : on n'y touche pas */
const FIXED = /^(?:id|type|style|from|to|figure|icon|voice|.*_ids?|statements)$/;
const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Remplace tout d'un seul coup : un nombre déjà changé ne l'est pas une deuxième fois. « used » reçoit ce qui a servi. */
export function swapper(swap: Record<string, string>, used: Set<string> = new Set()): (v: Json) => Json {
  const keys = Object.keys(swap).sort((a, b) => b.length - a.length);
  const find = new RegExp(keys.map((k) => escape(k) + (/\d$/.test(k) ? "(?![\\d_]|[.,]\\d| \\d{3}(?!\\d))" : "")).join("|") || "(?!)", "gu");
  /** Un nombre n'est jamais pris au milieu d'un autre : « 5 » ne touche ni « 15 », ni « 1,5 », ni « −5 », ni « 7 500 » */
  const inside = (before: string, k: string) => /^\d/.test(k) && (/(?:[\p{L}\d_−-]|\d[.,])$/u.test(before) || (/^\d{3}(?!\d)/.test(k) && /\d $/.test(before)));
  const run = (v: Json): Json => {
    if (typeof v === "string") return v.replace(find, (k, at: number) => { if (inside(v.slice(0, at), k)) return k; used.add(k); return swap[k]!; });
    if (typeof v === "number" && Object.hasOwn(swap, String(v))) { used.add(String(v)); return Number(swap[String(v)]); }
    if (Array.isArray(v)) return v.map(run);
    if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, FIXED.test(k) ? x : run(x)]));
    return v;
  };
  return run;
}

/** Les éléments de l'enquête que l'on peut changer, par identifiant */
function parts(c: Case): Map<string, Table> {
  const all = [...c.clues, ...c.items, ...c.suspects, ...c.suspects.flatMap((s) => s.statements)] as unknown as (Table & { id: string })[];
  return new Map<string, Table>([...all.map((x) => [x.id, x] as const), ["solution", c.solution as unknown as Table]]);
}

/** Applique un tirage à une copie de l'enquête ; « problem » reçoit ce qui ne va pas */
export function applyDraw(base: Case, changes: Change[], problem: (where: string, message: string) => void = () => {}): Case {
  const c = structuredClone(base), all = parts(c), seen = new Set<string>();
  for (const { in: ids, swap = {}, set = {} } of changes) {
    const used = new Set<string>();
    for (const id of ids) {
      const part = all.get(id);
      if (!part) { problem(id, "élément introuvable dans l'enquête"); continue; }
      if (seen.has(id)) problem(id, "changé deux fois dans le même tirage : tout mettre ensemble");
      seen.add(id);
      // Les déclarations d'un suspect sont des éléments à part : elles sont protégées par FIXED
      Object.assign(part, swapper(swap, used)(part));
      for (const [path, value] of Object.entries(set)) {
        const keys = path.split("."), last = keys.pop()!, at = keys.reduce<Json>((o, k) => (o as Table | undefined)?.[k], part) as Table | undefined;
        if (at?.[last] === undefined) problem(id, `chemin « ${path} » introuvable`); else at[last] = value as Json;
      }
    }
    for (const k of Object.keys(swap)) if (!used.has(k)) problem(ids.join(", "), `« ${k} » ne s'y trouve pas`);
  }
  return c;
}

/** Combien de tirages pour cette enquête, celui d'origine compris */
export const drawCount = (replays: Replay[], id: string): number => 1 + (replays.find((r) => r.case_id === id)?.draws.length ?? 0);
export function drawnCase(c: Case, replays: Replay[], draw: number): Case {
  const changes = replays.find((r) => r.case_id === c.id)?.draws[draw - 1];
  return changes ? applyDraw(c, changes) : c;
}
