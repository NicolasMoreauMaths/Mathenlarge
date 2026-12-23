// Sauvegarde dans le navigateur. Une sauvegarde abîmée ou un stockage interdit ne doit jamais empêcher de jouer.
import type * as z from "zod/mini";
import type { Case } from "../schemas/case.ts";
import { CaseState, GuideState, Progress, Settings } from "../schemas/save.ts";
import { newState } from "./investigation.ts";
import { newProgress } from "./progress.ts";

export type Store = Pick<Storage, "getItem" | "setItem" | "removeItem">;
const PREFIX = "dossier404.v1.";
const pick = <T>(o: Record<string, T>, keep: (k: string) => boolean) => Object.fromEntries(Object.entries(o).filter(([k]) => keep(k)));

export class Save {
  readonly #store: Store | null;
  readonly #memory = new Map<string, string>();
  /** Faux si rien ne sera retrouvé à la prochaine visite (navigation privée, stockage plein) */
  persistent = true;

  constructor(store: Store | null) { this.#store = store; this.persistent = store !== null; }

  #read<T extends z.ZodMiniType>(key: string, schema: T): z.infer<T> | null {
    let text = this.#memory.get(key) ?? null;
    try { text ??= this.#store?.getItem(PREFIX + key) ?? null; } catch { this.persistent = false; }
    if (text === null) return null;
    try { const r = schema.safeParse(JSON.parse(text)); return r.success ? r.data : null; } catch { return null; }
  }
  /** La copie en mémoire ne sert que si le navigateur refuse d'écrire */
  #write(key: string, data: unknown): void {
    const text = JSON.stringify(data);
    try {
      if (!this.#store) throw new Error("pas de stockage");
      this.#store.setItem(PREFIX + key, text);
      this.#memory.delete(key);
      this.persistent = true;
    } catch { this.#memory.set(key, text); this.persistent = false; }
  }
  #remove(key: string): void { this.#memory.delete(key); try { this.#store?.removeItem(PREFIX + key); } catch { this.persistent = false; } }

  settings(defaults: Settings): Settings { return this.#read("settings", Settings) ?? { ...defaults }; }
  writeSettings(s: Settings): void { this.#write("settings", s); }
  progress(): Progress { return this.#read("progress", Progress) ?? newProgress(); }
  writeProgress(p: Progress): void { this.#write("progress", p); }

  guide(): GuideState { return this.#read("guide", GuideState) ?? { seen: [], off: false }; }
  writeGuide(g: GuideState): void { this.#write("guide", g); }

  /** L'affaire en cours, débarrassée de ce qui n'existe plus si l'enquête a été modifiée depuis */
  case(c: Case): CaseState | null {
    const s = this.#read("case." + c.id, CaseState);
    if (!s || s.case_id !== c.id) return null;
    const ids = (l: { id: string }[]) => new Set(l.map((x) => x.id));
    const rooms = ids(c.rooms), objects = ids(c.rooms.flatMap((r) => r.objects)), evidence = ids([...c.clues, ...c.items]), suspects = ids(c.suspects), statements = ids(c.suspects.flatMap((x) => x.statements));
    const cards = new Set([...evidence, ...suspects, ...statements]), start = newState(c);
    return {
      ...s, // (la position du joueur est vérifiée par Scene)
      rooms: [...new Set([...start.rooms, ...s.rooms.filter((x) => rooms.has(x))])], inspected: s.inspected.filter((x) => objects.has(x)), evidence: s.evidence.filter((x) => evidence.has(x)),
      met: s.met.filter((x) => suspects.has(x)), heard: s.heard.filter((x) => statements.has(x)),
      hints: pick(s.hints, (k) => statements.has(k)), judged: pick(s.judged, (k) => statements.has(k)), wrong_values: pick(s.wrong_values, (k) => statements.has(k)),
      board: { positions: pick(s.board.positions, (k) => cards.has(k)), links: s.board.links.filter((l) => cards.has(l.from) && cards.has(l.to)) },
    };
  }
  writeCase(s: CaseState): void { this.#write("case." + s.case_id, s); }
  removeCase(id: string): void { this.#remove("case." + id); }
  /** Efface la progression et les affaires ; les réglages restent */
  reset(cases: Case[]): void { this.#remove("progress"); this.#remove("guide"); for (const c of cases) this.removeCase(c.id); }
}
