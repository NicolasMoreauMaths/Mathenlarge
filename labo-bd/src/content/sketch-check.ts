// Vérifie les esquisses : une nouveauté à la fois, des objets déjà dessinés, et une grande scène qui n'en demande pas plus.
import { sketchScene } from "../engine/sketches.ts";
import type { Arc, Ast, Scene } from "../schemas/index.ts";
import { countBlocks, listOps, ownScripts } from "./ast-tools.ts";
import { drawnZones, zoneArt } from "./look.ts";
import { givenAway } from "./mission-check.ts";
import { checkScene } from "./scene-check.ts";
import type { Content, Say } from "./types.ts";

const MAX_BLOCKS = 5, MAX_GIVEN = 2;
const opsOf = (ast: Ast): Set<string> => new Set(listOps(ownScripts(ast)).map((o) => o.op));

export function checkSketches(arc: Arc, c: Content, say: Say): void {
  if (!arc.scenes.some((s) => s.sketches.length)) return;
  const known = new Set(["when_flag"]);
  const met = (ast: Ast): string[] => [...opsOf(ast)].filter((op) => !known.has(op));
  for (const s of arc.scenes) {
    if (new Set(s.sketches.map((k) => k.id)).size !== s.sketches.length) say(`${s.id} › sketches`, "identifiant d'esquisse en double");
    for (const [i, k] of s.sketches.entries()) {
      const at = `${s.id} › sketches › ${k.id}`, play: Scene = sketchScene(s, k), fresh = met(k.solution_ast);
      checkScene(play, c, (where, message, level) => say(`${at} › ${where}`, message, level));
      if (fresh.length > 1) say(at, `${fresh.length} blocs nouveaux d'un coup (${fresh.join(", ")}) : un seul par esquisse`);
      if (fresh.length && k.new_block !== fresh[0]) say(at, `« ${fresh[0]} » est nouveau ici : annonce-le dans \`new_block\``);
      if (k.new_block && !fresh.includes(k.new_block)) say(at, `« ${k.new_block} » n'est pas nouveau, ou ne sert pas`);
      if (k.new_block && k.kind !== "découvrir") say(at, "un bloc nouveau se découvre, il ne se refait pas");
      if (k.kind === "refaire" && s.sketches[i - 1]?.kind !== "découvrir") say(at, "« refaire » suit toujours une découverte");
      if (countBlocks(k.solution_ast) > MAX_BLOCKS) say(at, `plus de ${MAX_BLOCKS} blocs : une esquisse reste courte`);
      const given = givenAway(k.mission, k.solution_ast); if (given.length > MAX_GIVEN) say(at, `la mission dicte la solution (${given.join(", ")})`);
      if (ownScripts(k.starter_ast).some((x) => x.body.length) && !/répare|range|remets/i.test(k.mission)) say(at, "un bout du programme est déjà écrit, mais il n'y a rien à réparer");
      const art = new Map(drawnZones(s).map((z) => [z.id, z]));
      for (const z of k.stage.zones) { const own = art.get(zoneArt(z.id)); if (!own) say(at, `« ${z.id} » n'est pas dessiné dans la grande scène`); else if (own.w !== z.w || own.h !== z.h || own.kind !== z.kind) say(at, `« ${z.id} » doit garder la taille et le genre de la grande scène`); }
      for (const op of opsOf(k.solution_ast)) known.add(op);
    }
    const jump = met(s.solution_ast);
    if (jump.length) say(`${s.id} › sketches`, `la grande scène demande un bloc jamais vu : ${jump.join(", ")}`);
    for (const op of opsOf(s.solution_ast)) known.add(op);
  }
}
