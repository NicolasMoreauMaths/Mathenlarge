// Une enquête en cours : fouiller, écouter, demander un indice, confronter, accuser.
// Le moteur ne contient aucun texte : il renvoie des codes et des morceaux du fichier de l'enquête.
import { cluesIn, evaluate } from "../content/expression.ts";
import type { Case } from "../schemas/case.ts";
import type { Clue, Item } from "../schemas/evidence.ts";
import type { RoomObject } from "../schemas/room.ts";
import type { Rules, Tools } from "../schemas/rules.ts";
import type { CaseState } from "../schemas/save.ts";
import type { Statement } from "../schemas/statement.ts";
import type { Suspect } from "../schemas/suspect.ts";
import { isLike, isRight, parseAnswer } from "./answer.ts";
import { score } from "./scoring.ts";
import type { Score } from "./scoring.ts";

export type InspectOutcome = { code: "locked" | "found" | "seen"; object: RoomObject; evidence: (Clue | Item) | null; /** ce que le joueur lit */ text: string };
export type HintOutcome = { code: "hint"; index: number; text: string; paid: boolean } | { code: "no_more_hints" };
export type ConfrontOutcome =
  /** Rien n'est compté : la valeur est illisible, l'unité n'est pas la bonne, le même essai a déjà raté, ou c'est déjà réglé */
  | { code: "unreadable" | "wrong_unit" | "already_judged" }
  | { code: "already_tried"; tip?: string | null }
  /** Rien n'est compté : la preuve sert au calcul, mais ce n'est pas elle qui contredit */
  | { code: "partial_clue" }
  | { code: "wrong_clue"; reply: string; counted: true }
  /** is_claim : le joueur a donné le nombre du suspect ; tip : le mot qui aide, si l'erreur est courante */
  | { code: "wrong_value"; counted: boolean; is_claim: boolean; tip: string | null }
  | { code: "contradiction" | "verified"; explanation: string; reaction: string };
export type RevealOutcome = { code: "revealed"; explanation: string; reaction: string; is_contradictory: boolean } | { code: "hints_left" | "missing_evidence" | "already_judged" };
export type Accusation = { culprit_id: string; method_clue_id: string; statement_id: string };
export type AccuseOutcome =
  | { code: "not_ready" | "already_closed" }
  | { code: "wrong"; culprit_ok: boolean; method_ok: boolean; statement_ok: boolean; if_accused: string | null }
  | { code: "solved"; if_accused: string; final_explanation: string; score: Score };

export function newState(c: Case): CaseState {
  return {
    case_id: c.id, elapsed_seconds: 0, player: { x: c.player_start.x + 0.5, y: c.player_start.y + 0.5 }, rooms: [c.player_start.room_id], inspected: [], evidence: [], met: [], heard: [],
    hints: {}, judged: {}, wrong_values: {}, tried: [], errors: { confrontation: 0, accusation: 0 }, closed: null, notes: "", scratch: "", board: { positions: {}, links: [] },
  };
}

export class Investigation {
  readonly case: Case;
  readonly state: CaseState;
  readonly statements: Map<string, { statement: Statement; suspect: Suspect; clue: string; sources: string[]; exact: number; claim: number; mistakes: { value: number; tip: string }[] }>;
  readonly #rules: Rules;
  readonly #tools: Tools;
  readonly #objects: Map<string, RoomObject>;
  readonly #touched = new Map<string, number>();
  readonly #evidence: Map<string, Clue | Item>;

  constructor(c: Case, rules: Rules, tools: Tools, state = newState(c)) {
    this.case = c; this.state = state; this.#rules = rules; this.#tools = tools;
    this.#objects = new Map(c.rooms.flatMap((r) => r.objects).map((o) => [o.id, o]));
    this.#evidence = new Map([...c.clues, ...c.items].map((e) => [e.id, e]));
    const lookup = (id: string, key: string) => c.clues.find((x) => x.id === id)!.math_data[key]!.value;
    this.statements = new Map(c.suspects.flatMap((suspect) => suspect.statements.map((statement) => {
      const m = statement.math_check, sources = cluesIn(m.actual);
      return [statement.id, { statement, suspect, sources, clue: statement.contradicts_clue_id ?? sources[0]!, exact: evaluate(m.actual, lookup), claim: evaluate(m.claim, lookup), mistakes: statement.common_mistakes.map((x) => ({ value: evaluate(x.value, lookup), tip: x.tip })) }] as const;
    })));
  }

  has(id: string): boolean { return this.state.evidence.includes(id); }
  evidence(): (Clue | Item)[] { return this.state.evidence.map((id) => this.#evidence.get(id)!); }
  score(): Score { return score(this.state, this.#rules); }
  #open(): boolean { return this.state.closed === null; }
  #statement(id: string) {
    const s = this.statements.get(id);
    if (!s) throw new Error(`déclaration « ${id} » inconnue`);
    if (!this.state.heard.includes(id)) throw new Error(`déclaration « ${id} » pas encore entendue`);
    return s;
  }

  enterRoom(id: string): boolean { return add(this.state.rooms, id); }

  inspect(objectId: string): InspectOutcome {
    const object = this.#objects.get(objectId);
    if (!object) throw new Error(`objet « ${objectId} » inconnu`);
    if (object.required_item_id && !this.has(object.required_item_id)) return { code: "locked", object, evidence: null, text: object.locked_text! };
    add(this.state.inspected, objectId);
    const times = this.#touched.get(objectId) ?? 0, texts = [object.description, ...(object.reaction?.more ?? [])];
    this.#touched.set(objectId, times + 1);
    const id = object.clue_id ?? object.item_id, evidence = id ? this.#evidence.get(id)! : null;
    return { code: evidence && add(this.state.evidence, evidence.id) ? "found" : "seen", object, evidence, text: texts[times % texts.length]! };
  }
  /** Une lampe touchée un nombre impair de fois est éteinte. Rien n'est enregistré : tout est rallumé à la prochaine visite. */
  isOff(object: RoomObject): boolean { return object.reaction?.move === "toggle" && (this.#touched.get(object.id) ?? 0) % 2 === 1; }

  /** Les déclarations que le suspect fait maintenant ; « waiting » : il en garde une pour plus tard */
  talk(suspectId: string): { suspect: Suspect; statements: Statement[]; fresh: string[]; waiting: boolean } {
    const suspect = this.case.suspects.find((s) => s.id === suspectId);
    if (!suspect) throw new Error(`suspect « ${suspectId} » inconnu`);
    add(this.state.met, suspectId);
    const statements = suspect.statements.filter((s) => !s.required_item_id || this.has(s.required_item_id));
    return { suspect, statements, fresh: statements.map((s) => s.id).filter((id) => add(this.state.heard, id)), waiting: statements.length < suspect.statements.length };
  }

  /** Les indices déjà ouverts se relisent gratuitement */
  openedHints(id: string): string[] { return this.#statement(id).statement.graduated_hints.slice(0, this.state.hints[id] ?? 0); }
  hintsLeft(id: string): number { return this.#statement(id).statement.graduated_hints.length - (this.state.hints[id] ?? 0); }

  hint(id: string): HintOutcome {
    const { statement } = this.#statement(id), index = this.state.hints[id] ?? 0, text = statement.graduated_hints[index];
    if (text == null || !this.#open() || this.state.judged[id]) return { code: "no_more_hints" };
    this.state.hints[id] = index + 1;
    return { code: "hint", index, text, paid: index >= this.#rules.scoring.free_hints };
  }

  /** Présenter une preuve ET la valeur calculée face à une déclaration */
  confront(id: string, clueId: string, answer: string): ConfrontOutcome {
    const { statement, suspect, clue, sources, exact, claim, mistakes } = this.#statement(id), s = this.state, m = statement.math_check;
    if (!this.has(clueId)) throw new Error(`« ${clueId} » n'est pas dans l'inventaire`);
    if (s.judged[id] || !this.#open()) return { code: "already_judged" };
    const given = parseAnswer(answer, m.unit, this.#tools);
    if (!given.ok) return { code: given.why };
    if (clueId !== clue) {
      if (sources.includes(clueId)) return { code: "partial_clue" };
      if (!add(s.tried, `${id}|${clueId}`)) return { code: "already_tried" };
      const reply = suspect.wrong_proof_replies[s.errors.confrontation++ % suspect.wrong_proof_replies.length]!;
      return { code: "wrong_clue", reply, counted: true };
    }
    if (!isRight(given.value, exact, m.answer_decimals)) {
      const tip = (mistakes.find((x) => isRight(given.value, x.value)) ?? mistakes.find((x) => isLike(given.value, x.value)))?.tip ?? null;
      if (!add(s.tried, `${id}|=${given.value}`)) return { code: "already_tried", tip };
      const before = s.wrong_values[id] ?? 0, counted = before >= this.#rules.scoring.free_wrong_values;
      s.wrong_values[id] = before + 1;
      if (counted) s.errors.confrontation++;
      return { code: "wrong_value", counted, is_claim: isRight(given.value, claim), tip };
    }
    s.judged[id] = statement.is_contradictory ? "found" : "verified";
    return { code: statement.is_contradictory ? "contradiction" : "verified", explanation: statement.explanation, reaction: statement.reaction };
  }

  /** Dernier recours, une fois tous les indices lus : la solution, comptée dans le score. On ne reste donc jamais bloqué. */
  reveal(id: string): RevealOutcome {
    const { statement, sources } = this.#statement(id);
    if (this.state.judged[id] || !this.#open()) return { code: "already_judged" };
    if (this.hintsLeft(id) > 0) return { code: "hints_left" };
    if (!sources.every((x) => this.has(x))) return { code: "missing_evidence" };
    this.state.judged[id] = "revealed";
    return { code: "revealed", explanation: statement.explanation, reaction: statement.reaction, is_contradictory: statement.is_contradictory };
  }

  /** Les contradictions levées (ou révélées) et leur nombre total */
  contradictions(): { solved: string[]; found: string[]; total: number } {
    const all = [...this.statements.values()].filter((x) => x.statement.is_contradictory).map((x) => x.statement.id);
    return { solved: all.filter((id) => this.state.judged[id]), found: all.filter((id) => this.state.judged[id] === "found"), total: all.length };
  }
  /** On accuse avec une contradiction levée et une preuve : il faut avoir vérifié assez de déclarations. */
  accusation(): { ready: boolean; solved: number; needed: number } {
    const { solved, total } = this.contradictions(), needed = Math.max(1, Math.ceil(total * this.#rules.accusation.min_contradictions_share));
    return { ready: this.#open() && solved.length >= needed && this.state.evidence.some((id) => this.case.clues.some((c) => c.id === id)), solved: solved.length, needed };
  }
  accuse(a: Accusation): AccuseOutcome {
    if (!this.#open()) return { code: "already_closed" };
    if (!this.accusation().ready || !this.contradictions().solved.includes(a.statement_id) || !this.has(a.method_clue_id)) return { code: "not_ready" };
    const { solution } = this.case, accused = this.case.suspects.find((s) => s.id === a.culprit_id);
    if (!accused) throw new Error(`suspect « ${a.culprit_id} » inconnu`);
    const culprit_ok = a.culprit_id === solution.culprit_id, method_ok = a.method_clue_id === solution.method_clue_id, statement_ok = a.statement_id === solution.key_contradiction_statement_id;
    if (!culprit_ok || !method_ok || !statement_ok) {
      if (add(this.state.tried, `!${a.culprit_id}|${a.method_clue_id}|${a.statement_id}`)) this.state.errors.accusation++;
      // L'aveu du coupable n'est montré qu'avec une accusation complète
      return { code: "wrong", culprit_ok, method_ok, statement_ok, if_accused: culprit_ok ? null : accused.if_accused };
    }
    const result = this.score();
    this.state.closed = { rank: result.rank };
    return { code: "solved", if_accused: accused.if_accused, final_explanation: solution.final_explanation, score: result };
  }
}

/** Ajoute sans doublon ; vrai si c'est nouveau */
function add(list: string[], id: string): boolean { return !list.includes(id) && list.push(id) > 0; }
