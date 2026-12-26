// Vérifie les esquisses : une nouveauté à la fois, des objets déjà dessinés, et surtout des niveaux vraiment différents les uns des autres.
import { isRemote, sketchScene, without } from "../engine/sketches.ts";
import type { Arc, Ast, Scene, Sketch, Zone } from "../schemas/index.ts";
import { countBlocks, listOps, ownScripts } from "./ast-tools.ts";
import { drawnZones, TOOLS, zoneArt } from "./look.ts";
import { givenAway } from "./mission-check.ts";
import { checkScene } from "./scene-check.ts";
import type { Content, Say } from "./types.ts";

const MAX_BLOCKS = 8, MAX_GIVEN = 2, MIN_GAMES = 0.5;
const opsOf = (ast: Ast): string[] => [...new Set(listOps(ownScripts(ast)).map((o) => o.op))].filter((op) => op !== "when_flag");
const same = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b);
/** Ce script est écrit d'avance, parce que c'est lui qu'on lit, qu'on répare ou qu'on règle. */
const WRITTEN = new Set(["réparer", "régler", "intrus", "piège"]);

export function checkSketches(arc: Arc, c: Content, say: Say): void {
  if (!arc.scenes.some((s) => s.sketches.length)) return;
  const known = new Set<string>(), met = (ast: Ast): string[] => opsOf(ast).filter((op) => !known.has(op)), places = new Map<string, string>(), plays = new Map<string, string>(), all = arc.scenes.flatMap((s) => s.sketches); let before: Sketch | null = null;
  const drawn = new Map<string, Zone>(c.arcs.flatMap((a) => a.scenes).flatMap((s) => drawnZones(s).map((z) => [`${s.id}/${z.id}`, z] as const)));
  for (const s of arc.scenes) {
    if (new Set(s.sketches.map((k) => k.id)).size !== s.sketches.length) say(`${s.id} › sketches`, "identifiant d'esquisse en double");
    for (const k of s.sketches) {
      const at = `${s.id} › sketches › ${k.id}`, play: Scene = sketchScene(s, k), fresh = met(k.solution_ast), g = k.game;
      // Dans un piège, le script est donné : c'est l'objet qui n'est pas à sa place.
      checkScene(play, c, (where, message, level) => { if (g.type === "piège" && where === "starter_ast") return; say(`${at} › ${where}`, message, level); });

      // Deux niveaux ne se ressemblent jamais.
      const twin = places.get(k.stage.backdrop); if (twin) say(at, `même lieu que « ${twin} » : change de décor`); places.set(k.stage.backdrop, k.title);
      if (before?.game.type === g.type) say(at, `même façon de jouer que juste avant (« ${before.title} »)`); before = k;
      const recipe = `${g.type}:${opsOf(k.solution_ast).sort().join()}`, copy = plays.get(recipe); if (copy) say(at, `se joue comme « ${copy} », avec les mêmes blocs`); plays.set(recipe, k.title);

      // Une seule nouveauté à la fois. À la télécommande, on essaie sans rien assembler : ces blocs restent à apprendre.
      if (!isRemote(k)) {
        if (fresh.length > 1) say(at, `${fresh.length} blocs nouveaux d'un coup (${fresh.join(", ")}) : un seul par esquisse`);
        if (fresh.length && k.new_block !== fresh[0]) say(at, `« ${fresh[0]} » est nouveau ici : annonce-le dans \`new_block\``);
        if (k.new_block && !fresh.includes(k.new_block)) say(at, `« ${k.new_block} » n'est pas nouveau, ou ne sert pas`);
        for (const op of opsOf(k.solution_ast)) known.add(op);
      } else if (k.new_block) say(at, "une télécommande ne présente pas de bloc nouveau");
      if (!isRemote(k) && countBlocks(k.solution_ast) > MAX_BLOCKS) say(at, `plus de ${MAX_BLOCKS} blocs : une esquisse reste courte`);
      const given = givenAway(k.mission, k.solution_ast); if (given.length > MAX_GIVEN) say(at, `la mission dicte la solution (${given.join(", ")})`);
      if (WRITTEN.has(g.type) !== ownScripts(k.starter_ast).some((x) => x.body.length)) say(at, WRITTEN.has(g.type) ? "il manque le script à lire" : "un bout du programme est déjà écrit");

      // Chaque façon de jouer tient ses promesses.
      if (!(c.rules.sketches.games[g.type] && (TOOLS as readonly string[]).includes(c.rules.sketches.games[g.type].art))) say(at, `dessin inconnu pour « ${g.type} »`);
      const body = (a: Ast) => ownScripts(a)[0]!.body, mold = (a: Ast) => ownScripts(a).map((x) => x.body.map((b) => b.op));
      if (g.type === "intrus" && !same(without(k.starter_ast, g.at), k.solution_ast)) say(at, "le script sans l'intrus n'est pas la solution");
      if (g.type === "régler" && !same(mold(k.starter_ast), mold(k.solution_ast))) say(at, "régler ne change que des nombres");
      if (g.type === "réparer" && !same([...body(k.starter_ast)].map((x) => JSON.stringify(x)).sort(), [...body(k.solution_ast)].map((x) => JSON.stringify(x)).sort())) say(at, "réparer ne demande que de changer l'ordre");
      if (g.type === "duo" && ownScripts(k.solution_ast).length !== 2) say(at, "un duo demande deux scripts");
      if (g.type === "imiter" && !(k.solution_ast.scripts.some((x) => x.locked && x.actor === g.model) && k.validation_rules.cases[0]!.goals.some((x) => x.type === "mirrors"))) say(at, "il manque le script du modèle, ou le but « mirrors »");
      if ((g.type === "piloter" || g.type === "poursuivre") && (body(k.solution_ast).some((x) => !g.keys.some((y) => same(x, y))) || body(k.solution_ast).length > (g.most ?? 60))) say(at, "la solution ne se joue pas avec cette télécommande");
      if (g.type === "détective" && (!same(g.scripts[g.answer], k.solution_ast) || new Set(g.scripts.map((x) => JSON.stringify(x))).size < 3)) say(at, "il faut trois scripts différents, dont la solution");
      if (g.type === "détective" && g.clue === "traces" && !k.validation_rules.cases[0]!.goals.some((x) => x.type === "path")) say(at, "des traces demandent un but « path »");
      for (const id of [g.type === "piège" ? g.zone : null, k.night]) if (id && !k.stage.zones.some((z) => z.id === id)) say(at, `zone absente : « ${id} »`);
      if (k.punchline && !(c.gags.some((x) => x.id === k.punchline!.gag) && k.stage.actors.some((a) => a.id === k.punchline!.on))) say(at, "chute inconnue");
      for (const z of k.stage.zones) { const own = drawn.get(z.art ?? `${s.id}/${zoneArt(z.id)}`); if (!own) say(at, `« ${z.id} » n'est dessiné nulle part`); else if (own.w !== z.w || own.h !== z.h) say(at, `« ${z.id} » doit garder la taille de son dessin (${own.w} × ${own.h})`); }
    }
    const jump = met(s.solution_ast);
    if (jump.length) say(`${s.id} › sketches`, `la grande scène demande un bloc jamais vu : ${jump.join(", ")}`);
    for (const op of opsOf(s.solution_ast)) known.add(op);
  }
  const games = new Set(all.map((k) => k.game.type)).size; if (games < all.length * MIN_GAMES) say("sketches", `${games} façons de jouer pour ${all.length} esquisses : les élèves vont se lasser`);
}
