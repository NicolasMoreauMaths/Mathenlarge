// Vérifie une scène : planche, décor, réactions, essais, structure du script, rappels.
import { HERO_COSTUMES, isNode, knownAt, type Bubble, type ComicPanel, type Goal, type Scene } from "../schemas/index.ts";
import { checkAst } from "./ast-check.ts";
import { countBlocks, ownScripts, unmetConstraints, walkBody } from "./ast-tools.ts";
import { checkClues } from "./clue-check.ts";
import { checkLoops } from "./loop-check.ts";
import type { Content, Say } from "./types.ts";

const PAR_MARGIN = 2;

export function checkPanels(panels: readonly ComicPanel[], where: string, c: Content, say: Say): void {
  const cast = new Set(["hero", ...c.casting.cast.map((m) => m.id)]), backdrops = new Set(c.rules.backdrops.map((b) => b.id));
  if (new Set(panels.map((p) => p.id)).size !== panels.length) say(where, "identifiant de case en double");
  for (const p of panels) {
    const at = `${where} › ${p.id}`, here = new Set(p.actors.map((a) => a.who));
    if (!backdrops.has(p.backdrop)) say(at, `décor inconnu : « ${p.backdrop} »`);
    for (const who of here) if (!cast.has(who)) say(at, `personnage inconnu : « ${who} »`);
    checkBubbles(p.bubbles, at, c, say);
    // On peut entendre quelqu'un à la radio sans le voir. Pour le reste, celui qui parle est dans la case.
    for (const b of p.bubbles) if (b.who && b.kind !== "radio" && !here.has(b.who)) say(at, `« ${b.who} » parle sans être dessiné dans la case`);
  }
}
export function checkBubbles(bubbles: readonly Bubble[], at: string, c: Content, say: Say): void {
  for (const b of bubbles) if (b.who && b.who !== "hero" && !c.casting.cast.some((m) => m.id === b.who)) say(at, `personnage inconnu : « ${b.who} »`);
}

/** `beyond` : un hors-série, qui a le droit de dépasser le programme de la classe. */
export function checkScene(scene: Scene, c: Content, say: Say, beyond = false): void {
  const { stage, validation_rules: rules } = scene, { view } = stage;
  const actors = new Map(stage.actors.map((a) => [a.id, a])), zones = new Map(stage.zones.map((z) => [z.id, z]));
  const boxes = new Set(stage.variables.map((v) => v.name)), lists = new Set(stage.lists.map((l) => l.name)), messages = new Set(stage.messages);
  const limits = c.rules.numbers.find((n) => n.level === scene.level)!;
  const need = {
    actor: (id: string, at: string) => actors.has(id) || say(at, `personnage absent de la scène : « ${id} »`),
    zone: (id: string, at: string) => zones.has(id) || say(at, `zone absente de la scène : « ${id} »`),
    box: (n: string, at: string) => boxes.has(n) || say(at, `boîte absente de la scène : « ${n} »`),
    list: (n: string, at: string) => lists.has(n) || say(at, `liste absente de la scène : « ${n} »`),
    message: (m: string, at: string) => messages.has(m) || say(at, `message absent de la scène : « ${m} »`),
    costume: (id: string, k: string, at: string) => actors.get(id)?.costumes.includes(k) || say(at, `« ${id} » n'a pas le costume « ${k} »`),
  };
  // « demander » : on doit voir d'où vient la réponse. Quelqu'un de la scène, ou une voix nommée.
  for (const id of [stage.reply?.by ?? []].flat()) need.actor(id, "stage › reply");
  const asking = scene.available_blocks.includes("ask") || JSON.stringify([scene.starter_ast, scene.solution_ast]).includes('"op":"ask"');
  if (asking && !stage.reply?.voice && !stage.reply?.by && stage.actors.filter((a) => a.visible).length < 2) say("stage › reply", "la scène pose une question, mais personne n'est là pour répondre : ajoute `reply` (un personnage, une machine ou une voix)");

  checkPanels(scene.comic_panels, "comic_panels", c, say);
  for (const [k, v] of Object.entries(scene.verdicts)) checkBubbles(v.bubbles, `verdicts › ${k}`, c, say);
  checkClues(scene, say);
  for (const { id, interaction: i } of scene.escape_clues) if (i.type === "compare") {
    if (!c.rules.backdrops.some((b) => b.id === i.backdrop)) say(`escape_clues › ${id}`, `décor inconnu : « ${i.backdrop} »`);
    for (const { picture: q } of i.items) if (q.type === "cast" && !(q.who === "hero" ? [...HERO_COSTUMES] as string[] : c.casting.cast.find((m) => m.id === q.who)?.costumes.map((k) => k.id) ?? []).includes(q.costume)) say(`escape_clues › ${id}`, `« ${q.who} » n'a pas le costume « ${q.costume} »`);
  }

  // Décor
  for (const b of [scene.search_backdrop, stage.backdrop]) if (!c.rules.backdrops.some((x) => x.id === b)) say("stage", `décor inconnu : « ${b} »`);
  for (const [name, list] of [["actors", stage.actors.map((a) => a.id)], ["zones", stage.zones.map((z) => z.id)], ["variables", [...stage.variables, ...stage.lists].map((v) => v.name)], ["messages", stage.messages], ["reactions", stage.reactions.map((r) => r.id)]] as const) {
    if (new Set(list).size !== list.length) say(`stage › ${name}`, "nom en double");
  }
  if (!actors.has("hero")) say("stage › actors", "le héros choisi doit être dans la scène");
  if (!stage.actors.some((a) => a.editable)) say("stage › actors", "aucun personnage à programmer");
  for (const a of stage.actors) {
    const at = `stage › actors › ${a.id}`;
    const wardrobe = a.sprite === "hero" ? [...HERO_COSTUMES] : c.casting.cast.find((m) => m.id === a.sprite)?.costumes.map((k) => k.id) ?? c.rules.props.find((p) => p.id === a.sprite)?.costumes;
    if (!wardrobe) say(at, `dessin inconnu : « ${a.sprite} »`);
    else for (const k of a.costumes) if (!wardrobe.includes(k)) say(at, `costume « ${k} » absent du casting`);
    if (!a.costumes.includes(a.costume)) say(at, "le costume de départ n'est pas dans sa liste");
    if (a.x < view.x_min || a.x > view.x_max || a.y < view.y_min || a.y > view.y_max) say(at, "départ hors du cadre");
  }
  for (const z of stage.zones) {
    const at = `stage › zones › ${z.id}`;
    if (z.x - z.w / 2 < view.x_min || z.x + z.w / 2 > view.x_max || z.y - z.h / 2 < view.y_min || z.y + z.h / 2 > view.y_max) say(at, "zone hors du cadre");
    if (z.cycle?.variable) need.box(z.cycle.variable, at);
    if (z.hazard && !z.cycle && z.state === "on") for (const a of stage.actors) if (a.editable && Math.abs(a.x - z.x) <= z.w / 2 && Math.abs(a.y - z.y) <= z.h / 2) say(at, `« ${a.id} » commence dans une zone dangereuse`);
  }
  if (!limits.negative && (view.x_min < 0 || view.y_min < 0)) say("stage › view", `pas de nombre négatif en ${scene.level} : l'origine doit être dans le coin`);

  // Réactions
  const doors = (t: { type: string }) => JSON.stringify(t);
  const always = new Set<string>();
  for (const r of stage.reactions) {
    const at = `stage › reactions › ${r.id}`, w = r.when;
    if ("actor" in w) need.actor(w.actor, at);
    if (w.type === "message") need.message(w.message, at);
    if (w.type === "touch") need.zone(w.zone, at);
    if (w.type === "costume") need.costume(w.actor, w.costume, at);
    for (const g of r.given ?? []) {
      if (g.type === "costume") need.costume(g.actor, g.costume, at);
      if (g.type === "zone" || g.type === "in_zone") need.zone(g.zone, at);
      if (g.type === "in_zone") need.actor(g.actor, at);
      if (g.type === "variable") need.box(g.name, at);
    }
    for (const e of r.do) {
      if (e.type === "say") need.actor(e.actor, at);
      if (e.type === "zone") need.zone(e.zone, at);
      if (e.type === "variable") need.box(e.name, at);
      if (e.type === "costume") need.costume(e.actor, e.costume, at);
    }
    if (always.has(doors(w))) say(at, "jamais jouée : une réaction sans condition au même évènement passe avant elle");
    if (!r.given?.length) always.add(doors(w));
  }

  // Blocs proposés
  if (new Set(scene.available_blocks).size !== scene.available_blocks.length) say("available_blocks", "bloc proposé deux fois");
  for (const op of scene.available_blocks) {
    const def = c.palette.blocks.find((b) => b.op === op);
    if (!def) say("available_blocks", `bloc inconnu : « ${op} »`);
    else if (!beyond && !knownAt(def.level, scene.level)) say("available_blocks", `« ${op} » n'est vu qu'en ${def.level}`);
    else if (!beyond && def.bonus) say("available_blocks", `« ${op} » est hors programme : réserve-le à un hors-série`);
  }

  // Scripts
  const at = beyond ? { stage, available_blocks: scene.available_blocks } : scene;
  checkAst(scene.starter_ast, "starter_ast", { palette: c.palette, scene: at, allowHoles: true }, say);
  checkAst(scene.solution_ast, "solution_ast", { palette: c.palette, scene: at, allowHoles: false }, say);
  checkLoops(scene.starter_ast, "starter_ast", scene, say);
  checkLoops(scene.solution_ast, "solution_ast", scene, say);
  const locked = (ast: Scene["starter_ast"]) => JSON.stringify(ast.scripts.filter((s) => s.locked));
  if (locked(scene.starter_ast) !== locked(scene.solution_ast)) say("solution_ast", "les scripts verrouillés ne sont pas les mêmes au départ et à l'arrivée");
  const own = (ast: Scene["starter_ast"]) => JSON.stringify(ownScripts(ast).map(({ id: _, ...s }) => s));
  if (own(scene.starter_ast) === own(scene.solution_ast)) say("starter_ast", "le script de départ est déjà la solution");
  for (const s of scene.solution_ast.scripts) {
    const check = (e: unknown) => { if (typeof e === "number" && ((!limits.negative && e < 0) || (!limits.decimal && !Number.isInteger(e)))) say(`solution_ast › ${s.id}`, `le nombre ${e} n'est pas au programme de ${scene.level}`); };
    walkBody(s.body, { expr: check });
  }
  const sent = new Set<string>();
  for (const s of scene.solution_ast.scripts) walkBody(s.body, { stmt: (x) => { if (x.op.startsWith("broadcast") && !isNode(x.args?.message)) sent.add(String(x.args?.message)); } });
  for (const cs of rules.cases) for (const e of cs.setup.events ?? []) sent.add(e.message);
  for (const s of scene.solution_ast.scripts) if (s.hat.op === "when_receive" && !sent.has(String(s.hat.args?.message))) say(`solution_ast › ${s.id}`, `personne n'envoie le message « ${String(s.hat.args?.message)} »`);

  // Sabotage
  const starterSize = countBlocks(scene.starter_ast);
  if ((scene.kind === "sabotage") !== scene.sabotages.length > 0) say("sabotages", "une scène de sabotage, et elle seule, décrit ce qui a été déréglé");
  if (scene.kind === "sabotage" && starterSize < 3) say("starter_ast", "un script saboté doit contenir de vrais blocs à réparer");

  // Validation
  if (new Set(rules.cases.map((k) => k.id)).size !== rules.cases.length) say("validation_rules", "identifiant d'essai en double");
  for (const k of rules.cases) {
    const at = `validation_rules › ${k.id}`, s = k.setup;
    for (const n of Object.keys(s.variables ?? {})) need.box(n, at);
    for (const n of Object.keys(s.lists ?? {})) need.list(n, at);
    for (const n of Object.keys(s.zones ?? {})) need.zone(n, at);
    for (const e of s.events ?? []) { need.message(e.message, at); if (e.at >= rules.time_limit) say(at, "évènement après la fin de l'essai"); }
    for (const g of k.goals) checkGoal(g, at);
  }
  for (const u of unmetConstraints(scene.solution_ast, rules.structure)) say("solution_ast", `la solution ne respecte pas la règle : ${u.feedback}`);
  for (const r of rules.structure) for (const op of r.type === "requires" || r.type === "nested" ? r.any_of : r.type === "forbids" ? r.ops : []) {
    if (!c.palette.blocks.some((b) => b.op === op)) say("validation_rules › structure", `bloc inconnu : « ${op} »`);
  }
  // Une scène réussie à coup sûr sans rien faire n'aurait pas de sens.
  const shape = rules.structure.filter((r) => r.type !== "max_blocks"); // Un script vide n'est jamais trop long.
  if (shape.length && unmetConstraints(scene.starter_ast, shape).length === 0 && ownScripts(scene.starter_ast).every((s) => !s.body.length)) say("starter_ast", "le script de départ respecte déjà toute la structure demandée", "warning");

  function checkGoal(g: Goal, at: string): void {
    if ("actor" in g) need.actor(g.actor, at);
    if (g.type === "mirrors") need.actor(g.model, at);
    if (g.type === "meets") need.actor(g.other, at);
    if (g.type === "dialogue") for (const a of g.actors) need.actor(a, at);
    if (g.type === "in_zone" || g.type === "zone") need.zone(g.zone, at);
    if (g.type === "touched_in_order") for (const z of g.zones) need.zone(z, at);
    if (g.type === "said_in_order") for (const l of g.lines) need.actor(l.actor, at);
    if (g.type === "costume") need.costume(g.actor, g.costume, at);
    if (g.type === "variable") need.box(g.name, at);
    if (g.type === "list") need.list(g.name, at);
    if (g.type === "message_count") need.message(g.message, at);
    if (g.type === "messages_in_order") for (const m of g.messages) need.message(m, at);
  }

  // Rappels et rang
  const hints = scene.graduated_hints;
  hints.forEach((h, i) => {
    if (h.tier !== i + 1) say("graduated_hints", "les rappels doivent être numérotés 1, 2, 3…");
    if (i > 0 && h.cost <= hints[i - 1]!.cost) say(`graduated_hints › ${h.tier}`, "chaque rappel coûte plus que le précédent");
  });
  if (hints[0]!.cost !== 0) say("graduated_hints › 1", "le premier rappel est gratuit");
  const size = countBlocks(scene.solution_ast);
  if (size > scene.par_block_count) say("par_block_count", `la solution compte ${size} blocs, plus que les ${scene.par_block_count} du rang de propreté`);
  if (scene.par_block_count > size + PAR_MARGIN) say("par_block_count", `${scene.par_block_count} blocs, alors que la solution en compte ${size} : trop généreux`);
}
