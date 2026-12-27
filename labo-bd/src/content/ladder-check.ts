// L'échelle d'une notion : on la lit, on la complète, et seulement ensuite on l'écrit seul. Une notion, ce n'est pas qu'un bloc : c'est aussi un geste
// (glisser un bloc rond dans une case) ou une idée (une boîte qui change dans une boucle). Les blocs se comptaient déjà ; les gestes passaient au travers.
import { stepsOf } from "../engine/sketches.ts";
import { isNode } from "../schemas/ast.ts";
import type { Arc, Ast, Expr, Sketch, Stmt } from "../schemas/index.ts";
import type { Content, Say } from "./types.ts";

/** Ici, l'élève écrit lui-même. */
export const WRITES = new Set(["programmer", "imiter", "duo", "dessiner", "inventer", "duel"]);
/** Ici, le script est presque fait : on le complète, on le règle, on le corrige. */
export const COMPLETES = new Set(["compléter", "régler", "dépanner", "réparer", "assembler", "plier", "fabriquer", "intrus", "câbler"]);
const VALUE = new Set(["answer", "variable", "letter_of"]), CALC = new Set(["add", "subtract", "multiply", "divide"]), TEST = new Set(["greater", "less", "equals", "touching"]), LOGIC = new Set(["and", "or", "not"]), LOOPS = new Set(["repeat", "repeat_until", "forever"]), IFS = new Set(["if", "if_else"]);
const FAMILY: Record<string, string> = { if: "le « si »", if_else: "le « si »", set_variable: "la boîte", change_variable: "la boîte", variable: "la boîte", repeat: "la boucle", repeat_until: "« répéter jusqu'à »", ask: "« demander »", broadcast: "les messages", define_block: "un bloc à soi", turn_left: "le virage", turn_right: "le virage" };
export const VALUE_IN = "un bloc rond glissé dans une case", CALC_IN = "un calcul glissé dans une case", TEST_IN = "une condition glissée dans un bloc", BOTH = "deux conditions réunies", BOX_LOOP = "une boîte qui change dans une boucle", IF_LOOP = "un « si » dans une boucle", LOOP_LOOP = "une boucle dans une boucle", IF_IF = "un « si » dans un « si »", SCRIPTS = "deux scripts à la fois", STORE = "un calcul rangé dans une boîte";
/** Ce qu'un bloc connu d'avance (`basics`) ou amené par un niveau en étapes apporte avec lui. */
const COMES_WITH: Record<string, string[]> = { answer: [VALUE_IN], variable: [VALUE_IN], if: [TEST_IN], if_else: [TEST_IN], repeat_until: [TEST_IN], add: [CALC_IN], subtract: [CALC_IN], multiply: [CALC_IN], divide: [CALC_IN], equals: [TEST_IN], greater: [TEST_IN], less: [TEST_IN], touching: [TEST_IN] };
const withBlock = (ops: Iterable<string>): string[] => [...ops].flatMap((op) => [FAMILY[op], ...(COMES_WITH[op] ?? [])].filter((x): x is string => !!x));

/** Les notions qu'un script met en jeu. `own` : seulement les scripts que l'élève écrit. */
export function notionsOf(ast: Ast | undefined, own = false): Set<string> {
  const out = new Set<string>(); if (!ast) return out;
  const expr = (e: Expr | undefined, host: string): void => {
    if (!isNode(e)) return; const op = e.op;
    if (FAMILY[op]) out.add(FAMILY[op]!);
    if (VALUE.has(op) && !CALC.has(host) && !TEST.has(host) && !LOGIC.has(host)) out.add(VALUE_IN);
    if (CALC.has(op)) out.add(CALC_IN);
    if ((TEST.has(op) || LOGIC.has(op)) && (IFS.has(host) || host === "repeat_until" || host === "wait_until")) out.add(TEST_IN);
    if (LOGIC.has(op)) out.add(BOTH);
    for (const v of Object.values(e.args ?? {})) expr(v, op);
  };
  const pile = (body: readonly Stmt[] | undefined): void => {
    for (const s of body ?? []) {
      if (FAMILY[s.op]) out.add(FAMILY[s.op]!);
      const kids = [...(s.body ?? []), ...(s.else ?? [])];
      if (LOOPS.has(s.op)) { if (kids.some((x) => LOOPS.has(x.op))) out.add(LOOP_LOOP); if (kids.some((x) => IFS.has(x.op))) out.add(IF_LOOP); if (kids.some((x) => x.op === "change_variable" || x.op === "set_variable")) out.add(BOX_LOOP); }
      if (IFS.has(s.op) && kids.some((x) => IFS.has(x.op))) out.add(IF_IF);
      // « mettre [résultat] à (réponse) * 3 » : la boîte garde le résultat d'une étape, comme dans un programme de calcul.
      const kept = s.op === "set_variable" ? s.args?.value : undefined; if (isNode(kept) && CALC.has(kept.op)) out.add(STORE);
      for (const v of Object.values(s.args ?? {})) expr(v, s.op); for (const v of s.call_args ?? []) expr(v, s.op);
      pile(s.body); pile(s.else);
    }
  };
  const scripts = ast.scripts.filter((s) => !own || !s.locked); for (const s of scripts) pile(s.body);
  if (scripts.filter((s) => s.body.length && s.hat.op !== "define_block").length > 1) out.add(SCRIPTS);
  return out;
}

/** Tous les scripts qu'un niveau montre : celui de départ, la solution, et ceux de sa table de jeu (machine, film, suspects). */
function shown(k: Sketch): Set<string> {
  const out = new Set<string>(), add = (a: Ast | undefined) => { for (const x of notionsOf(a)) out.add(x); }; add(k.starter_ast); add(k.solution_ast);
  const dig = (x: unknown): void => { if (Array.isArray(x)) x.forEach(dig); else if (x && typeof x === "object") { const sc = (x as { scripts?: unknown[] }).scripts; if (Array.isArray(sc) && sc.every((y) => y && typeof y === "object" && "hat" in y)) add(x as Ast); else Object.values(x).forEach(dig); } }; dig(k.game);
  return out;
}

export function checkLadder(arc: Arc, c: Content, say: Say): void {
  if (!arc.scenes.some((s) => s.sketches.length)) return;
  const basics = withBlock(c.rules.sketches.basics[arc.level] ?? []), read = new Set(basics), filled = new Set(basics), written = new Set(basics);
  for (const s of arc.scenes) {
    for (const k of s.sketches) {
      const at = `${s.id} › sketches › ${k.id}`, type = k.game.type, staged = stepsOf(k) > 1;
      if (WRITES.has(type)) {
        const mine = notionsOf(k.solution_ast, true), given = notionsOf(k.starter_ast, true), brought = new Set(staged ? withBlock([k.new_block, ...(k.late ?? [])].filter((x): x is string => !!x)) : []);
        const fresh = [...mine].filter((x) => !written.has(x) && !given.has(x) && !brought.has(x));
        for (const x of fresh) { const miss = [!read.has(x) && "lu", !filled.has(x) && !staged && "complété"].filter(Boolean); if (miss.length) say(at, `l'élève doit écrire seul ${x}, sans l'avoir ${miss.join(" ni ")} avant : fais-le d'abord lire (un script à suivre), puis compléter (une case, un réglage, une panne)`); }
        const alone = fresh.filter((x) => !(x === TEST_IN && fresh.some((y) => y === FAMILY.if || y === FAMILY.repeat_until)) && !(x === SCRIPTS && fresh.includes(FAMILY.broadcast!)));
        if (alone.length > 1 && !staged) say(at, `deux idées à écrire pour la première fois dans le même niveau : ${fresh.join(" ; ")}`);
        for (const x of mine) { written.add(x); read.add(x); filled.add(x); }
      } else { const all = shown(k); for (const x of all) { read.add(x); if (COMPLETES.has(type)) filled.add(x); } }
    }
    const jump = [...notionsOf(s.solution_ast, true)].filter((x) => !written.has(x) && !notionsOf(s.starter_ast, true).has(x));
    if (jump.length) say(`${s.id} › sketches`, `la grande scène demande d'écrire ce que l'élève n'a jamais écrit seul dans un niveau : ${jump.join(" ; ")}`);
    for (const x of notionsOf(s.solution_ast)) { written.add(x); read.add(x); filled.add(x); }
  }
}
