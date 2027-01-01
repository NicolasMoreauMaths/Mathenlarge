// Vérifie les esquisses : une nouveauté à la fois, des objets déjà dessinés, et surtout des niveaux vraiment différents les uns des autres.
import { changes, fold, isRemote, pieces, sketchScene, stepsOf, unfold, used, without } from "../engine/sketches.ts";
import { blockAt } from "../engine/blocks/refs.ts";
import { showOf } from "../engine/reveal.ts";
import { playCase } from "../engine/judge.ts";
import { filmed } from "../engine/tables.ts";
import type { Arc, Ast, Scene, Sketch, Zone } from "../schemas/index.ts";
import { countBlocks, listOps, ownScripts } from "./ast-tools.ts";
import { drawnZones, TOOLS, zoneArt } from "./look.ts";
import { givenAway } from "./mission-check.ts";
import { checkScene } from "./scene-check.ts";
import type { Content, Say } from "./types.ts";

const MAX_BLOCKS = 8, MAX_GIVEN = 2, MIN_GAMES = 0.45;
/** Le rythme d'un album : un pouvoir, puis au moins `BREATH` niveaux pour s'en servir avant le suivant. Un décor ne revient que `FAR` niveaux plus loin, et `VISITS` fois au plus. */
const BREATH = 2, FAR = 8, VISITS = 2;
/** Ici, l'élève pose lui-même les blocs, un par un : c'est là qu'un bloc s'apprend vraiment. */
const HANDS = new Set(["programmer", "imiter", "duo", "dessiner", "inventer", "duel"]);
const opsOf = (ast: Ast): string[] => [...new Set(listOps(ownScripts(ast)).map((o) => o.op))].filter((op) => op !== "when_flag");
const same = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b);
/** Ce script est écrit d'avance, parce que c'est lui qu'on lit, qu'on répare ou qu'on règle. */
const WRITTEN = new Set(["réparer", "régler", "intrus", "piège", "plier", "fabriquer", "crocheter", "dépanner", "compléter", "ranger", "calculer", "repérer", "aiguiller", "câbler"]);
/** Le script donné est déjà le bon : c'est ce qu'on en fait qui compte. */
const GIVEN = new Set(["piège", "crocheter", "ranger", "calculer", "repérer", "aiguiller"]);
/** Ces blocs n'ont aucun sens l'un sans l'autre : ensemble, ils ne font qu'une nouveauté. Le premier donne son nom à la fiche. */
const TESTS = ["equals", "greater", "less"], KIN = [TESTS, ["add", "subtract", "multiply", "divide"], ["turn_left", "turn_right"], ["or", "and"]], TEAMS = [["ask", "answer"], ["if", ...TESTS], ["if_else", ...TESTS], ["repeat_until", "touching", ...TESTS], ["when_receive", "broadcast"], ["set_variable", "variable", "change_variable"], ["change_variable", "variable"], ["define_block", "call_block"]];

/** Les blocs de la même famille se posent et se lisent pareil : en connaître un, c'est les connaître tous (« = », « > », « < » ; « + », « − », « × » ; les deux virages ; « ou » et « et »). */
const kin = (set: Set<string>): void => { for (const f of KIN) if (f.some((op) => set.has(op))) for (const op of f) set.add(op); /* Qui connaît « si … sinon » connaît « si » : c'est le même bloc, avec un creux de moins. */ if (set.has("if_else")) set.add("if"); };
/** Les blocs que l'élève doit poser lui-même : ceux de la solution qui ne sont pas déjà dans le script de départ. */
function toWrite(solution: Ast, starter: Ast): string[] {
  const n = new Map<string, number>(); for (const { op } of listOps(ownScripts(solution))) n.set(op, (n.get(op) ?? 0) + 1); for (const { op } of listOps(ownScripts(starter))) n.set(op, (n.get(op) ?? 0) - 1);
  return [...n].filter(([op, k]) => k > 0 && op !== "when_flag").map(([op]) => op);
}

/** Se servir d'un pouvoir, c'est poser son bloc, ou un de ceux qui vont avec lui (appeler un bloc qu'on a défini, envoyer le message qu'un chapeau attend). */
const uses = (ast: Ast, op: string): boolean => { const mates = new Set([op, ...TEAMS.filter((t) => t[0] === op).flat().filter((x) => !TESTS.includes(x))]); return opsOf(ast).some((x) => mates.has(x)); };

export function checkSketches(arc: Arc, c: Content, say: Say): void {
  if (!arc.scenes.some((s) => s.sketches.length)) return;
  for (const s of arc.scenes) if (s.sketches.length && !c.rules.sketches.erased.taunts[s.id]) say(s.id, "la case volée n'a pas sa moquerie dans `rules.sketches.erased.taunts`");
  if (!c.casting.cast.some((m) => m.id === c.rules.sketches.erased.who)) say("rules › sketches › erased", "ce personnage n'est pas au casting");
  const known = new Set<string>(c.rules.sketches.basics[arc.level] ?? []), met = (ast: Ast): string[] => opsOf(ast).filter((op) => !known.has(op)), places = new Map<string, { title: string; at: number; n: number }>(), plays = new Map<string, string>(), all = arc.scenes.flatMap((s) => s.sketches), written = new Set<string>(known), played = new Set<string>(known), axes = new Set<string>(); type Power = { op: string; title: string } | null; let before: Sketch | null = null, level = 0, breath = BREATH, power = null as Power, owed = null as Power;
  const drawn = new Map<string, Zone>(c.arcs.flatMap((a) => a.scenes).flatMap((s) => drawnZones(s).map((z) => [`${s.id}/${z.id}`, z] as const)));
  for (const s of arc.scenes) {
    if (new Set(s.sketches.map((k) => k.id)).size !== s.sketches.length) say(`${s.id} › sketches`, "identifiant d'esquisse en double");
    for (const k of s.sketches) {
      // Un bloc déjà fabriqué, dont on ne voit pas la définition, n'est pas un bloc à apprendre : c'est un geste du niveau.
      const staged = stepsOf(k) > 1, at = `${s.id} › sketches › ${k.id}`, play: Scene = sketchScene(s, k), fresh = met(k.solution_ast).filter((op) => !(staged && op === "call_block")), g = k.game;
      const relay: Say = (where, message, level) => { if (GIVEN.has(g.type) && where === "starter_ast") return; if (staged && /« (call|define)_block »/.test(message)) return; /* La boîte à rythmes règle elle-même ses demi-secondes. */ if (g.type === "rythmer" && message.includes("0.5")) return; /* Une esquisse n'a pas d'enquête : le verrou est celui de la grande scène. */ if (message.includes("la réponse du verrou")) return; say(`${at} › ${where}`, message, level); };
      checkScene(play, c, relay);
      // Les maths restent sous ce que l'élève sait déjà : pas de repère du plan avant de l'avoir appris, et des pistes qu'on peut lire.
      const lanes = k.stage.tracks ?? [], view = k.stage.view;
      // Un personnage posé trop près du bord est coupé en deux par le cadre (un sprite fait une soixantaine d'unités de large).
      for (const a of k.stage.actors) if (a.visible && (a.sprite === "hero" || c.casting.cast.some((m) => m.id === a.sprite)) && (a.x < view.x_min + 30 || a.x > view.x_max - 30)) say(`${at} › stage › actors › ${a.id}`, "personnage coupé par le bord de l'image : rentre-le d'au moins 30 unités");
      if (k.grid && arc.level === "6e") say(at, "pas de repère à deux axes en 6e : la distance se lit sur une piste graduée (`stage.tracks`)");
      if (k.grid && lanes.length) say(at, "un repère et des pistes graduées en même temps : garde l'un ou l'autre");
      if (k.grid && arc.level === "5e" && !(axes.has("x") && axes.has("y"))) say(at, "le repère du plan arrive après une droite graduée pour x, puis une pour y");
      for (const [i, t] of lanes.entries()) {
        const where = `${at} › stage › tracks › ${i}`, len = Math.abs(t.to - t.from), [lo, hi] = t.axis === "x" ? [view.x_min, view.x_max] : [view.y_min, view.y_max], [alo, ahi] = t.axis === "x" ? [view.y_min, view.y_max] : [view.x_min, view.x_max];
        if (!len || len % t.step) say(where, "la longueur d'une piste est un nombre entier de graduations");
        if (t.label % t.step || ((t.zero ?? t.from) - t.from) % t.step) say(where, "les nombres et le zéro d'une piste tombent sur une graduation");
        if (Math.min(t.from, t.to) < lo || Math.max(t.from, t.to) > hi || t.at < alo || t.at > ahi) say(where, "piste hors du cadre");
        if (arc.level === "6e" && (t.look === "droite" || (t.zero ?? t.from) !== t.from)) say(where, "en 6e, une piste part de zéro : pas de nombre négatif");
        for (const id of t.follow ?? []) if (!k.stage.actors.some((a) => a.id === id)) say(where, `personnage « ${id} » absent de la scène`);
        // Un personnage qui flotte un peu au-dessus de la piste : on ne sait plus s'il est dessus. (Quand on dessine, la règle est posée à côté du tracé.)
        if (t.axis === "x" && !k.validation_rules.cases[0]?.goals.some((x) => x.type === "path" && x.drawing)) for (const a of k.stage.actors) if (a.visible && !(k.reveal?.type === "départ" && k.reveal.train === a.id) && a.x >= Math.min(t.from, t.to) - 40 && a.x <= Math.max(t.from, t.to) + 40 && a.y - t.at > 12 && a.y - t.at <= 45) say(where, `« ${a.id} » flotte au-dessus de la piste : pose-le dessus (y = ${t.at}), ou nettement ailleurs`);
        if (t.look === "droite") axes.add(t.axis);
      }
      // Un niveau en étapes : chaque échauffement se réussit, sans le bloc nouveau, et la dernière étape tient dans le stock.
      k.warmups?.forEach((w, i) => { checkScene(sketchScene(s, k, i), c, (where, message, level) => { /* Le rang de propreté est celui de la dernière étape. */ if (!message.includes("trop généreux")) relay(`étape ${i + 1} › ${where}`, message, level); }); if (k.new_block && opsOf(w.solution_ast).includes(k.new_block)) say(at, `étape ${i + 1} : le bloc nouveau n'arrive qu'à la dernière étape`); });
      if (staged && (g.type !== "programmer" || !ownScripts(k.starter_ast).every((x) => !x.body.length))) say(at, "un niveau en étapes se programme, en partant d'un script vide");
      if ((k.twist || k.stock) && !staged) say(at, "`twist` et `stock` demandent des étapes (`warmups`)");
      if (k.late && (!staged || k.late.some((b) => !k.available_blocks.includes(b)))) say(at, "`late` nomme des blocs de la réserve, dans un niveau en étapes");
      if (k.twist && !c.casting.cast.some((m) => m.id === k.twist!.who)) say(at, `personnage inconnu : « ${k.twist.who} »`);
      for (const [key, n] of Object.entries(k.stock ?? {})) { const need = used(k.solution_ast, key); if (!need || need > n) say(at, `stock de « ${key} » : la solution en pose ${need}, il en reste ${n}`); }

      // Qui glisse vers la gauche avec « ajouter à x » regarde à droite : tourné vers la gauche, « ajouter 50 » se lirait « avancer de 50 ».
      for (const s of k.solution_ast.scripts) { const who = k.stage.actors.find((a) => a.id === s.actor); if (who?.visible && who.direction !== 90 && JSON.stringify(s.body).match(/"op":"change_x","args":\{"dx":-/)) say(at, `« ${who.name} » regarde vers la gauche et son script ajoute un nombre négatif à x : on croirait qu'un nombre positif le fait avancer. Tourne-le vers la droite`); }
      // Deux niveaux ne se ressemblent jamais.
      const twin = places.get(k.stage.backdrop); const draws = k.validation_rules.cases[0]?.goals.some((x) => x.type === "path" && x.drawing);
      if (draws && !c.rules.backdrops.find((b) => b.id === k.stage.backdrop)?.from_above) say(at, "on trace une figure en marchant sur un sol vu de haut (`from_above`) : dans un décor vu de côté, le personnage s'envolerait le long du mur");
      if (k.sequel) { if (!twin || level - twin.at !== 1) say(at, "`sequel` : la suite se joue dans le lieu du niveau juste avant"); places.set(k.stage.backdrop, { ...twin!, at: level }); }
      else if (twin && (level - twin.at < FAR || twin.n >= VISITS)) say(at, `même lieu que « ${twin.title} » : ${twin.n >= VISITS ? `ce décor a déjà servi ${VISITS} fois` : `un décor ne revient que ${FAR} niveaux plus loin`}`); if (!k.sequel) places.set(k.stage.backdrop, { title: k.title, at: level, n: (twin?.n ?? 0) + 1 });
      // Le rythme : jamais un pouvoir à chaque niveau, et le niveau d'après s'en sert tout de suite.
      if (owed && !uses(k.solution_ast, owed.op)) say(at, `« ${owed.title} » vient de donner « ${owed.op} » : ce niveau doit s'en servir`);
      if (k.new_block && power && breath < BREATH) say(at, `« ${power.title} » vient de donner un pouvoir : laisse au moins ${BREATH} niveaux pour s'en servir avant « ${k.new_block} »`);
      owed = k.new_block ? { op: k.new_block, title: k.title } : null; if (owed) { power = owed; breath = 0; } else breath++; level++;
      // On ne pose jamais deux nouveautés d'un coup : un bloc lu ou manipulé avant ne compte pas comme posé.
      if (HANDS.has(g.type)) { const first = toWrite(k.solution_ast, k.starter_ast).filter((op) => !written.has(op) && !(staged && op === "call_block")); if (first.length > 1 && !TEAMS.some((t) => first.every((op) => t.includes(op)))) say(at, `${first.length} blocs à poser pour la première fois (${first.join(", ")}) : un seul à la fois`); for (const op of first) written.add(op); kin(written); }
      if (before?.game.type === g.type) say(at, `même façon de jouer que juste avant (« ${before.title} »)`); before = k;
      const recipe = `${g.type}${g.type === "viser" && g.axis ? ` sur ${g.axis}` : ""}${k.validation_rules.cases[0]!.goals.some((x) => x.type === "meets") ? " qui bouge" : ""}:${opsOf(k.solution_ast).sort().join()}`, copy = plays.get(recipe); if (copy) say(at, `se joue comme « ${copy} », avec les mêmes blocs`); plays.set(recipe, k.title);

      // Une seule nouveauté à la fois. À la télécommande, on essaie sans rien assembler : ces blocs restent à apprendre.
      if (!isRemote(k)) {
        const team = TEAMS.find((t) => fresh.every((op) => t.includes(op)) && fresh.includes(t[0]!)), lead = fresh.length > 1 ? team?.[0] : fresh[0];
        if (fresh.length > 1 && !team) say(at, `${fresh.length} blocs nouveaux d'un coup (${fresh.join(", ")}) : un seul par esquisse`);
        if (lead && k.new_block !== lead) say(at, `« ${lead} » est nouveau ici : annonce-le dans \`new_block\``);
        if (k.new_block && !fresh.includes(k.new_block) && !(opsOf(k.solution_ast).includes(k.new_block) && !played.has(k.new_block))) say(at, `« ${k.new_block} » n'est pas nouveau, ou ne sert pas`);
        if (k.new_block && !c.rules.sketches.powers[k.new_block]) say(at, `« ${k.new_block} » arrive comme un pouvoir : il lui faut un nom et une phrase dans \`rules.sketches.powers\``);
        for (const op of opsOf(k.solution_ast)) if (!(staged && op === "call_block")) { known.add(op); played.add(op); }
        kin(known);
      } else if (k.new_block) say(at, "une télécommande ne présente pas de bloc nouveau");
      if (!isRemote(k) && !["câbler", "fabriquer", "inventer"].includes(g.type) && countBlocks(k.solution_ast) > MAX_BLOCKS) say(at, `plus de ${MAX_BLOCKS} blocs : une esquisse reste courte`);
      const given = givenAway(k.mission, k.solution_ast); if (given.length > MAX_GIVEN) say(at, `la mission dicte la solution (${given.join(", ")})`);
      if (g.type !== "stopper" && WRITTEN.has(g.type) !== ownScripts(k.starter_ast).some((x) => x.body.length)) say(at, WRITTEN.has(g.type) ? "il manque le script à lire" : "un bout du programme est déjà écrit");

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
      // Le coupable change d'une enquête à l'autre : chacun des trois scripts doit laisser un indice qu'on ne confond pas avec celui d'un autre.
      if (g.type === "détective") { const shown = g.scripts.map((a) => JSON.stringify(playCase({ ...play, starter_ast: a }, a, k.validation_rules.cases[0]!, c.rules).events.filter((e) => e.type !== "block" && e.type !== "test").map((e) => ({ ...e, ref: undefined, script: undefined })))); if (new Set(shown).size < g.scripts.length) say(at, "deux suspects laissent le même indice"); }
      if (g.type === "détective" && g.clue === "traces" && !k.validation_rules.cases[0]!.goals.some((x) => x.type === "path")) say(at, "des traces demandent un but « path »");
      const plan = k.validation_rules, one = plan.cases[0]!, most = plan.structure.find((x) => x.type === "max_blocks")?.count;
      if (g.type === "piloter" && g.film && !same(g.film, k.solution_ast)) say(at, "le film n'est pas la solution");
      if (g.type === "viser" && body(k.solution_ast).some((x) => x.op !== "go_to_xy" || Object.entries(x.args!).some(([key, n]) => (!g.axis || key === g.axis) && Number(n) % g.step))) say(at, `chaque tir tombe sur un multiple de ${g.step}`);
      if (g.type === "plier" || g.type === "fabriquer") { if (!most || countBlocks(k.starter_ast) <= most) say(at, "le script de départ doit dépasser `max_blocks`"); if (one.goals.length && playCase({ ...play, starter_ast: k.starter_ast }, k.starter_ast, one, c.rules).outcome !== "success") say(at, "le script long doit déjà marcher : il est seulement trop long"); }
      if (g.type === "plier") { const own = body(k.solution_ast), at0 = own.findIndex((x) => x.op === "repeat"), flatBody = unfold(own, at0), L = own[at0]?.body?.length ?? 0; if (!same(flatBody, body(k.starter_ast)) || !same(fold(flatBody, at0, at0 + L - 1, Number(own[at0]?.args?.times)), own)) say(at, "la solution n'est pas le script de départ replié"); }
      if (g.type === "rythmer" && !(k.solution_ast.scripts.some((x) => x.locked && x.actor === g.model) && one.goals.some((x) => x.type === "mirrors") && body(k.solution_ast)[0]?.body?.length === g.beats)) say(at, "il manque le script du modèle, le but « mirrors », ou un temps du motif");
      if (g.type === "interroger" && (!same(g.machine, k.solution_ast) || (g.scripts ? !g.scripts.some((x) => same(x, k.solution_ast)) : !g.steps) || plan.cases.length < 2)) say(at, "la machine doit être la solution, avec au moins deux essais cachés");
      if (g.type === "crocheter" && (!same(k.starter_ast, k.solution_ast) || g.answers.length !== listOps(ownScripts(k.solution_ast)).filter((x) => x.op === "ask").length)) say(at, "une réponse par question, et un script qui ne change pas");
      if (g.type === "dessiner" && !one.goals.some((x) => x.type === "path" && x.drawing && x.actor === g.pen)) say(at, "un dessin demande un but « path » avec `drawing` pour la plume");
      if (g.type === "dépanner" && changes(k.starter_ast, k.solution_ast) !== 1) say(at, "une seule case doit être fausse");
      if (g.type === "compléter") { let holes = 0; const fits = (x: unknown, y: unknown): boolean => x === null && y !== null ? (holes++, true) : typeof x !== "object" || x === null || typeof y !== "object" || y === null ? x === y : Object.keys(x).length === Object.keys(y).length && Object.entries(x).every(([key, v]) => fits(v, (y as Record<string, unknown>)[key])), ok = fits(k.starter_ast, k.solution_ast); if (!ok || !holes || holes > 3) say(at, "une à trois cases vides, et rien d'autre ne change entre le départ et la solution"); }
      const sorted = (x: readonly unknown[]) => x.map((y) => JSON.stringify(y)).sort();
      if ((g.type === "assembler") !== !!k.kit || k.kit && (!same(sorted(k.kit), sorted(pieces(k.solution_ast))) || same(k.kit, pieces(k.solution_ast)))) say(at, "`kit` contient les pièces de la solution, dans un autre ordre");
      if (g.type === "ranger") { const seen = filmed(play, k.starter_ast, g.frames, c.rules); if (new Set(seen).size !== g.frames.length) say(at, "deux images sont pareilles"); if (g.frames.some((x, i) => i > 0 && x <= g.frames[i - 1]!)) say(at, "les images se donnent dans l'ordre du script"); }
      if (g.type === "repérer") { for (const f of g.finds) for (const ref of f.at) if (!blockAt(k.starter_ast, ref)) say(at, `« ${ref} » ne désigne aucun bloc du script`); if (g.finds.some((f, i) => i > 0 && same(f.at, g.finds[i - 1]!.at))) say(at, "deux questions de suite ont la même réponse"); if (g.film && same(g.film, k.solution_ast)) say(at, "le film d'avant doit montrer un autre script"); }
      if (GIVEN.has(g.type) && !same(k.starter_ast, k.solution_ast)) say(at, "le script donné doit être la solution");
      if (g.type === "aiguiller") { const ends = plan.cases.map((x) => x.goals.find((y) => y.type === "in_zone" && y.actor === g.who && g.routes.includes(y.zone))); if (ends.some((x) => !x) || new Set(ends.map((x) => (x as { zone: string }).zone)).size !== g.routes.length) say(at, "chaque essai mène à une route, et chaque route sert"); }
      if (g.type === "câbler" && !ownScripts(k.starter_ast).some((x) => x.hat.op === "when_receive" && x.hat.args?.message === null)) say(at, "il manque des chapeaux à brancher");
      if (g.type === "duel" && plan.cases.length < 3) say(at, "un duel se joue en trois manches au moins");
      if (g.type === "stopper" && !same(g.scripts[g.answer], k.solution_ast)) say(at, "un des capteurs doit être la solution");
      for (const id of [g.type === "piège" ? g.zone : null, k.night]) if (id && !k.stage.zones.some((z) => z.id === id)) say(at, `zone absente : « ${id} »`);
      if (k.punchline && !(c.gags.some((x) => x.id === k.punchline!.gag) && k.stage.actors.some((a) => a.id === k.punchline!.on))) say(at, "chute inconnue");
      // Le dénouement : tout le monde est là, et avec la solution il montre un résultat juste à chaque essai.
      if (k.reveal) {
        const r = k.reveal, ids = k.stage.actors.map((a) => a.id), cast = r.type === "départ" ? [r.who, r.train] : r.type === "nuée" ? [r.count, r.on] : r.type === "montage" ? [r.count, r.rider] : [r.by], gone = cast.filter((id) => !ids.includes(id));
        if (gone.length || r.type === "départ" && !k.stage.zones.some((z) => z.id === r.door)) say(at, `dénouement : il manque quelqu'un ou la porte (${gone.join(", ")})`);
        else for (const t of plan.cases) { if (g.type === "inventer" || g.type === "crocheter") break; const end = showOf(r, play, playCase(play, k.solution_ast, t, c.rules)).ending; if (end !== "right" && end !== "quiet") say(at, `dénouement : la solution ne donne pas un résultat juste pour « ${t.id} »`); }
        if (k.punchline) say(at, "un dénouement tient lieu de chute : garde l'un ou l'autre");
        // Une mise en scène ne parle que de gens présents, d'objets déjà arrivés et de dessins qui existent.
        if (r.type === "gag") for (const [end, acts] of Object.entries(r.acts)) {
          const here = new Map<string, string | null>(ids.map((id) => [id, null])), look = (prop: string, kind?: string) => { for (const id of prop === "cas" ? Object.values(r.vary ?? {}) : [prop]) { const p = c.rules.props.find((x) => x.id === id); if (!p || kind && !p.costumes.includes(kind)) say(at, `dénouement (${end}) : objet sans dessin « ${id} ${kind ?? ""} »`); } };
          for (const a of (acts ?? []).flat()) {
            if ("prop" in a) look(a.prop, a.look); if (a.do === "pose") here.set(a.name, a.prop);
            for (const id of ["who" in a ? a.who : null, "at" in a ? a.at : null, "on" in a ? a.on : null, "from" in a && a.do === "lance" ? a.from : null, "to" in a ? a.to : null]) if (typeof id === "string" && !here.has(id)) say(at, `dénouement (${end}) : « ${id} » n'est pas dans la scène`);
            if (a.do === "change") { const prop = here.get(a.who); if (prop) look(prop, a.look); else if (!k.stage.actors.find((x) => x.id === a.who)?.costumes.includes(a.look)) say(at, `dénouement (${end}) : « ${a.who} » n'a pas le costume « ${a.look} »`); }
            if (a.do === "va" && !a.to === !a.by) say(at, `dénouement (${end}) : « va » demande « to » ou « by »`);
          }
        }
        if (r.type === "gag" && r.of === "mot" && !r.word) say(at, "dénouement : il manque le mot à guetter");
      }
      for (const z of k.stage.zones) { if (z.bare) continue; const own = drawn.get(z.art ?? `${s.id}/${zoneArt(z.id)}`); if (!own) say(at, `« ${z.id} » n'est dessiné nulle part`); else if (own.w !== z.w || own.h !== z.h) say(at, `« ${z.id} » doit garder la taille de son dessin (${own.w} × ${own.h})`); }
    }
    const jump = met(s.solution_ast);
    if (jump.length) say(`${s.id} › sketches`, `la grande scène demande un bloc jamais vu : ${jump.join(", ")}`);
    if (owed && !uses(s.solution_ast, owed.op)) say(`${s.id} › sketches`, `« ${owed.title} » vient de donner « ${owed.op} » : la grande scène doit s'en servir, ou un niveau avant elle`); owed = null; breath++; level++;
    const raw = toWrite(s.solution_ast, s.starter_ast).filter((op) => !written.has(op) && known.has(op));
    if (raw.length) say(`${s.id} › sketches`, `la grande scène fait poser un bloc que l'élève n'a jamais posé lui-même : ${raw.join(", ")}`);
    for (const op of opsOf(s.solution_ast)) { known.add(op); written.add(op); } kin(known); kin(written);
  }
  const games = new Set(all.map((k) => k.game.type)).size; if (games < all.length * MIN_GAMES) say("sketches", `${games} façons de jouer pour ${all.length} esquisses : les élèves vont se lasser`);
}
