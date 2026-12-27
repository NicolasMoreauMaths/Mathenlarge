// Les esquisses : des niveaux courts qui mènent à une grande scène. Chacune a sa façon de jouer, mais le verdict est celui de n'importe quelle scène.
import { isNode, type Ast, type Expr, type Scene, type Script, type Sketch, type Stmt } from "../schemas/index.ts";
import { isDone, type Profile } from "./profile.ts";

/** Le « ~ » relie l'esquisse à sa scène, comme pour un défi. */
export const sketchId = (of: Pick<Scene, "id">, k: Pick<Sketch, "id">): string => `${of.id}~esquisse-${k.id}`;
/** Un niveau en étapes compte ses échauffements, puis lui-même. */
export const stepsOf = (k: Pick<Sketch, "warmups">): number => (k.warmups?.length ?? 0) + 1;
/** La scène d'une esquisse. `step` : une de ses étapes ; sans lui, la dernière, qui est le niveau lui-même. */
export function sketchScene(of: Scene, k: Sketch, step: number = stepsOf(k) - 1): Scene {
  const w = k.warmups?.[step], solution = w?.solution_ast ?? k.solution_ast, rules = w?.validation_rules ?? k.validation_rules;
  return {
    ...of, id: sketchId(of, k), title: k.title, kind: "création", sabotages: [], new_words: [], sketches: [], challenges: [], gags: of.gags,
    // Pendant l'échauffement, le bloc nouveau n'est pas encore là : il arrive à la dernière étape.
    stage: structuredClone(k.stage), available_blocks: w ? k.available_blocks.filter((b) => b !== k.new_block && !k.late?.includes(b)) : k.available_blocks, starter_ast: k.starter_ast, solution_ast: solution, slips: w ? undefined : k.slips, unlock: { ...of.unlock, mission: w?.mission ?? k.mission },
    // À la télécommande, le temps ne passe que pendant un appui.
    validation_rules: { ...structuredClone(rules), ...(isRemote(k) ? { stops_with_player: true } : {}) }, par_block_count: k.par_block_count,
    graduated_hints: (w?.hints ?? k.hints).map((text, i) => ({ tier: i + 1, about: "méthode", text, cost: i })),
    verdicts: { success: k.verdicts.success, blocked: k.verdicts.missed, logic_gap: k.verdicts.missed },
  };
}
/** Combien de blocs comptés sont déjà posés. `key` : un bloc, ou le nom d'un bloc fabriqué. */
export function used(ast: Ast, key: string): number { const count = (body: readonly Stmt[]): number => body.reduce((n, x) => n + (x.op === key || x.op === "call_block" && x.args?.block === key ? 1 : 0) + count(x.body ?? []) + count(x.else ?? []), 0); return ast.scripts.filter((x) => !x.locked).reduce((n, x) => n + count(x.body), 0); }
export const isRemote = (k: Pick<Sketch, "game">): boolean => ["piloter", "poursuivre", "viser"].includes(k.game.type);
/** Pose l'objet d'un piège quelque part. Modifie la scène, qui n'appartient qu'à ce niveau. */
export function putTrap(scene: Scene, zone: string, x: number, y: number): void { Object.assign(scene.stage.zones.find((z) => z.id === zone)!, { x, y }); }
/** Ce que l'élève répond aux questions d'un script. Modifie la scène, comme `putTrap`. */
export function putAnswers(scene: Scene, answers: readonly (string | number)[]): void { for (const c of scene.validation_rules.cases) c.setup.answers = [...answers]; }
/** La même scène, l'objet déjà à la bonne place, ou les bonnes réponses déjà données. */
export function solvedScene(of: Scene, k: Sketch): Scene { const s = sketchScene(of, k); if (k.game.type === "piège") putTrap(s, k.game.zone, k.game.x, k.game.y); if (k.game.type === "crocheter") putAnswers(s, k.game.answers); return s; }

const mine = (ast: Ast): Script => ast.scripts.find((s) => !s.locked)!;
const withBody = (ast: Ast, body: Script["body"]): Ast => ({ scripts: ast.scripts.map((s) => (s === mine(ast) ? { ...s, body } : s)) });
/** Le script de l'élève sans son bloc numéro `at`. */
export const without = (ast: Ast, at: number | null): Ast => (at === null ? ast : withBody(ast, mine(ast).body.filter((_, i) => i !== at)));
/** Un appui de plus sur la télécommande. */
export const pressed = (ast: Ast, key: Script["body"][number]): Ast => withBody(ast, [...mine(ast).body, structuredClone(key)]);

// ── Plier un script ──
const alike = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b);
/** Replie les blocs `a` à `b`, répétés `times` fois de suite, dans une boucle. `null` si la suite n'est pas la même. */
export function fold(body: readonly Stmt[], a: number, b: number, times: number): Stmt[] | null {
  const motif = body.slice(a, b + 1), L = motif.length; for (let k = 1; k < times; k++) if (!alike(body.slice(a + k * L, a + (k + 1) * L), motif)) return null;
  return times < 2 ? null : [...body.slice(0, a), { op: "repeat", args: { times }, body: structuredClone(motif) }, ...body.slice(a + times * L)];
}
/** Remet à plat la boucle numéro `at`. */
export const unfold = (body: readonly Stmt[], at: number): Stmt[] => body.flatMap((s, i) => (i === at && s.op === "repeat" ? Array.from({ length: Number(s.args?.times) }, () => structuredClone(s.body ?? [])).flat() : [s]));
/** Fait un bloc neuf avec les blocs `a` à `b`, et le met partout où ils reviennent. `null` s'ils ne reviennent pas. */
export function bundle(ast: Ast, a: number, b: number, block: string): Ast | null {
  const s = mine(ast), motif = s.body.slice(a, b + 1), L = motif.length, out: Stmt[] = []; let calls = 0;
  for (let i = 0; i < s.body.length; ) if (alike(s.body.slice(i, i + L), motif)) { out.push({ op: "call_block", args: { block } }); calls++; i += L; } else out.push(s.body[i++]!);
  return calls < 2 ? null : { scripts: [...withBody(ast, out).scripts, { id: `${s.actor}-${block}`, actor: s.actor, hat: { op: "define_block", args: { block } }, body: structuredClone(motif) }] };
}

// ── Un script en pièces détachées ──
const bare = (s: Stmt): Stmt => ({ ...structuredClone(s), ...(s.body ? { body: [] } : {}), ...(s.else ? { else: [] } : {}) });
const flat = (body: readonly Stmt[]): Stmt[] => body.flatMap((s) => [bare(s), ...flat(s.body ?? []), ...flat(s.else ?? [])]);
/** Toutes les pièces d'un script, sans leur place. */
export const pieces = (ast: Ast): Stmt[] => ast.scripts.filter((s) => !s.locked).flatMap((s) => flat(s.body));
/** Les pièces de la boîte qui ne sont pas encore posées. */
export function leftOver(kit: readonly Stmt[], ast: Ast): Stmt[] { const used = pieces(ast).map((s) => JSON.stringify(s)); return kit.filter((s) => { const i = used.indexOf(JSON.stringify(s)); if (i >= 0) used.splice(i, 1); return i < 0; }); }

/** Combien de cases ont une valeur différente d'un script à l'autre. `null` si les blocs eux-mêmes diffèrent. */
export function changes(a: Ast, b: Ast): number | null {
  let n = 0; const value = (x: Expr | undefined, y: Expr | undefined): boolean => { if (isNode(x ?? null) !== isNode(y ?? null)) return false; if (!isNode(x ?? null)) { if (x !== y) n++; return true; } const p = x as Stmt, q = y as Stmt; return p.op === q.op && args(p.args, q.args); };
  const args = (x: Record<string, Expr> = {}, y: Record<string, Expr> = {}): boolean => Object.keys(x).length === Object.keys(y).length && Object.keys(x).every((k) => value(x[k], y[k]));
  const pile = (x: readonly Stmt[] = [], y: readonly Stmt[] = []): boolean => x.length === y.length && x.every((s, i) => { const t = y[i]!; return s.op === t.op && args(s.args, t.args) && pile(s.body, t.body) && pile(s.else, t.else); });
  return a.scripts.length === b.scripts.length && a.scripts.every((s, i) => s.hat.op === b.scripts[i]!.hat.op && args(s.hat.args, b.scripts[i]!.hat.args) && pile(s.body, b.scripts[i]!.body)) ? n : null;
}

export const isSketched = (p: Profile, of: Scene, k: Sketch): boolean => (p.sketches[sketchId(of, k)]?.wins ?? 0) > 0;
/** La prochaine esquisse à faire, ou `null` quand la grande scène est prête à jouer. */
export const nextSketch = (p: Profile, of: Scene): Sketch | null =>
  // Une scène réussie ou commencée avant l'arrivée des esquisses reste ouverte. Et un niveau ajouté avant ceux qu'on a déjà réussis ne fait pas reculer : il est ouvert, mais on continue là où on en était.
  isDone(p, of.id) || p.drafts[of.id] !== undefined ? null : of.sketches[of.sketches.findLastIndex((k) => isSketched(p, of, k)) + 1] ?? null;
/** Une esquisse s'ouvre quand celles d'avant sont faites ; toutes restent rejouables, même celles qu'on avait réussies avant qu'un niveau soit ajouté plus haut. */
export function isSketchOpen(p: Profile, of: Scene, k: Sketch): boolean {
  const next = nextSketch(p, of);
  return next === null || isSketched(p, of, k) || of.sketches.indexOf(k) <= of.sketches.indexOf(next);
}
