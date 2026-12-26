// Les esquisses : des niveaux courts qui mènent à une grande scène. Chacune a sa façon de jouer, mais le verdict est celui de n'importe quelle scène.
import type { Ast, Scene, Script, Sketch } from "../schemas/index.ts";
import { isDone, type Profile } from "./profile.ts";

/** Le « ~ » relie l'esquisse à sa scène, comme pour un défi. */
export const sketchId = (of: Pick<Scene, "id">, k: Pick<Sketch, "id">): string => `${of.id}~esquisse-${k.id}`;
export function sketchScene(of: Scene, k: Sketch): Scene {
  return {
    ...of, id: sketchId(of, k), title: k.title, kind: "création", sabotages: [], new_words: [], sketches: [], challenges: [], gags: of.gags,
    stage: structuredClone(k.stage), available_blocks: k.available_blocks, starter_ast: k.starter_ast, solution_ast: k.solution_ast, unlock: { ...of.unlock, mission: k.mission },
    // À la télécommande, le temps ne passe que pendant un appui.
    validation_rules: isRemote(k) ? { ...k.validation_rules, stops_with_player: true } : k.validation_rules, par_block_count: k.par_block_count,
    graduated_hints: k.hints.map((text, i) => ({ tier: i + 1, about: "méthode", text, cost: i })),
    verdicts: { success: k.verdicts.success, blocked: k.verdicts.missed, logic_gap: k.verdicts.missed },
  };
}
export const isRemote = (k: Pick<Sketch, "game">): boolean => k.game.type === "piloter" || k.game.type === "poursuivre";
/** Pose l'objet d'un piège quelque part. Modifie la scène, qui n'appartient qu'à ce niveau. */
export function putTrap(scene: Scene, zone: string, x: number, y: number): void { Object.assign(scene.stage.zones.find((z) => z.id === zone)!, { x, y }); }
/** La même scène, l'objet déjà à la bonne place. */
export function solvedScene(of: Scene, k: Sketch): Scene { const s = sketchScene(of, k); if (k.game.type === "piège") putTrap(s, k.game.zone, k.game.x, k.game.y); return s; }

const mine = (ast: Ast): Script => ast.scripts.find((s) => !s.locked)!;
const withBody = (ast: Ast, body: Script["body"]): Ast => ({ scripts: ast.scripts.map((s) => (s === mine(ast) ? { ...s, body } : s)) });
/** Le script de l'élève sans son bloc numéro `at`. */
export const without = (ast: Ast, at: number | null): Ast => (at === null ? ast : withBody(ast, mine(ast).body.filter((_, i) => i !== at)));
/** Un appui de plus sur la télécommande. */
export const pressed = (ast: Ast, key: Script["body"][number]): Ast => withBody(ast, [...mine(ast).body, structuredClone(key)]);

export const isSketched = (p: Profile, of: Scene, k: Sketch): boolean => (p.sketches[sketchId(of, k)]?.wins ?? 0) > 0;
/** La prochaine esquisse à faire, ou `null` quand la grande scène est prête à jouer. */
export const nextSketch = (p: Profile, of: Scene): Sketch | null =>
  // Une scène réussie ou commencée avant l'arrivée des esquisses reste ouverte.
  isDone(p, of.id) || p.drafts[of.id] !== undefined ? null : of.sketches.find((k) => !isSketched(p, of, k)) ?? null;
/** Une esquisse s'ouvre quand celles d'avant sont faites ; toutes restent rejouables. */
export function isSketchOpen(p: Profile, of: Scene, k: Sketch): boolean {
  const next = nextSketch(p, of);
  return next === null || of.sketches.indexOf(k) <= of.sketches.indexOf(next);
}
