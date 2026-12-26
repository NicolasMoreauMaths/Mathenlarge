// Le validateur doit accepter le contenu livré, et refuser chaque erreur qu'on y glisse exprès.
import assert from "node:assert/strict";
import { test } from "node:test";
import { countBlocks } from "../src/content/ast-tools.ts";
import { encode } from "../src/content/clue-check.ts";
import { validateContent } from "../src/content/validate.ts";
import { errorsAfter, raw, type Bank } from "./broken.ts";

test("le contenu livré est valide, sans avertissement", () => {
  const r = validateContent(raw);
  assert.deepEqual(r.issues, []);
  assert.deepEqual(r.content?.arcs.map((a) => a.level), ["6e", "5e", "4e", "3e"]);
});

test("identifiants en double et arc manquant", () => {
  assert.match(errorsAfter((b) => { b.scene("6e-02").id = b.scene("6e-01").id; }), /identifiant en double/);
  assert.match(errorsAfter((b) => { b.arcs.pop(); }), /3e : il faut un arc/);
});

test("demander : il faut quelqu'un pour répondre", () => {
  assert.match(errorsAfter((b) => { delete b.scene("3e-02").stage.reply; }), /personne n'est là pour répondre/);
  assert.match(errorsAfter((b) => { b.scene("4e-02").stage.reply.by = "fantome"; }), /personnage absent de la scène : « fantome »/);
  assert.match(errorsAfter((b) => { b.scene("4e-02").stage.reply.voice = "Une voix"; }), /`by` ou `voice`, pas les deux/);
});
test("champ inconnu ou manquant", () => {
  assert.match(errorsAfter((b) => { b.scene("5e-01").professeur = true; }), /Unrecognized key/);
  assert.match(errorsAfter((b) => { delete b.scene("5e-01").unlock; }), /unlock/);
});

test("enquête : réponse impossible à déduire, indices bloqués, code faux", () => {
  assert.match(errorsAfter((b) => { b.scene("5e-04").unlock.answer = 9; }), /mènent à « 8 »/);
  assert.match(errorsAfter((b) => { b.scene("6e-02").escape_clues.shift(); }), /introuvable dans les indices/);
  assert.match(errorsAfter((b) => { b.scene("6e-05").escape_clues[1].requires = ["plaque-croquis"]; }), /s'attendent l'un l'autre/);
  assert.match(errorsAfter((b) => { b.scene("4e-02").escape_clues[2].interaction.coded = "WRF WRG"; }), /code faux/);
  assert.match(errorsAfter((b) => { b.scene("6e-05").graduated_hints[0].text = "Le message est LAMPE."; }), /contient la réponse/);
  assert.match(errorsAfter((b) => { b.scene("5e-01").escape_clues[0].interaction.hidden_text = "Une marche : plein de pas."; }), /n'est pas écrit sur l'indice/);
});

test("scripts : bloc inconnu, trop avancé, mal emboîté, case vide, boîte inexistante", () => {
  const body = (b: { scene: (id: string) => Bank }, id: string) => b.scene(id).solution_ast.scripts.at(-1).body;
  assert.match(errorsAfter((b) => { body(b, "6e-01")[0].op = "chanter"; }), /n'existe pas dans la palette/);
  assert.match(errorsAfter((b) => { b.scene("6e-01").available_blocks.push("repeat"); }), /n'est vu qu'en 5e/);
  assert.match(errorsAfter((b) => { body(b, "4e-03")[0].args.condition = { op: "variable", args: { variable: "badge" } }; }), /attend un bloc pointu/);
  assert.match(errorsAfter((b) => { body(b, "5e-06")[0].args.times = null; }), /case vide/);
  assert.match(errorsAfter((b) => { b.scene("4e-04").solution_ast.scripts[1].body[0].args.variable = "bonbons"; }), /« bonbons » : inconnu/);
  assert.match(errorsAfter((b) => { delete body(b, "4e-03")[0].else; }), /il manque le creux « sinon »/);
});

test("la mission donne le but, pas la recette, et l'élève part d'un script vide", () => {
  const mission = (id: string, text: string) => errorsAfter((b) => { b.scene(id).unlock.mission = text; });
  assert.match(mission("4e-01", "Répète 4 fois : attendre 2 secondes, puis avancer de 80 pas."), /dicte la solution \(4, 2, 80\)/);
  assert.match(mission("4e-03", "Si le badge vaut 1, envoie OUVRIR. Sinon, dis « On attend »."), /dicte la solution/);
  assert.match(mission("6e-04", "Allume les trois lampes. ".repeat(6)), /les détails sont dans les indices/);
  assert.match(errorsAfter((b) => { const s = b.scene("5e-03"); s.starter_ast.scripts[0].body = [s.solution_ast.scripts[0].body[0]]; }), /un bout du programme est déjà écrit/);
});

test("boucles sans fin repérées dans les scripts sabotés", () => {
  const starter = (b: { scene: (id: string) => Bank }) => b.scene("4e-07").challenges.find((x: Bank) => x.id === "hors-serie").starter_ast.scripts[0].body[0];
  // De 3 en ajoutant 2, on saute par-dessus 10.
  assert.match(errorsAfter((b) => { starter(b).args.condition.op = "equals"; }), /en partant de 3/);
  assert.match(errorsAfter((b) => { starter(b).body = []; }), /ne peut jamais changer/);
  assert.match(errorsAfter((b) => { const s = b.scene("6e-06").challenges.find((x: Bank) => x.id === "hors-serie").starter_ast.scripts[1]; s.body[1].args.message = "QUESTION"; }), /se renvoyer lui-même/);
});

test("règles, rang, couleurs et succès", () => {
  assert.match(errorsAfter((b) => { b.scene("5e-01").par_block_count = 3; }), /rang de propreté/);
  assert.match(errorsAfter((b) => { b.scene("5e-01").validation_rules.structure[0].min = 9; }), /ne respecte pas la règle/);
  assert.match(errorsAfter((b) => { b.scene("5e-01").graduated_hints[0].cost = 2; }), /premier rappel est gratuit/);
  assert.match(errorsAfter((b) => { b.palette.families[0].color = "#1B4F9C"; }), /contraste/);
  assert.match(errorsAfter((b) => { b.achievements.achievements.find((a: Bank) => a.id === "anti-sabotage").condition.count = 40; }), /impossible à obtenir/);
  assert.match(errorsAfter((b) => { b.scene("6e-02").solution_ast.scripts[0].body[0].args.steps = -120; }), /pas au programme de 6e/);
});

test("comptage des blocs et chiffrements", () => {
  const block = { op: "wait", args: { seconds: 1 } };
  assert.equal(countBlocks({ scripts: [{ id: "a", actor: "hero", hat: { op: "when_flag" }, body: [{ op: "repeat", args: { times: 2 }, body: [block, block] }] }, { id: "b", actor: "x", hat: { op: "when_flag" }, body: [block], locked: true }] }), 4);
  assert.equal(encode("TOC TOC", { type: "caesar", shift: 3 }), "WRF WRF");
  assert.equal(encode("GOMME", { type: "letter_numbers", shift: 3 }), "10-18-16-16-8");
});

test("chaque scène est vraiment jouée : solution fausse, départ gagnant", () => {
  assert.match(errorsAfter((b) => { b.scene("6e-02").solution_ast.scripts[0].body[0].args.steps = 160; }), /la solution échoue/);
  assert.match(errorsAfter((b) => { const s = b.scene("5e-04"); s.validation_rules.cases[0].goals = [{ type: "not_said", actor: "hero", text: "zut", feedback: "…" }]; s.stage.zones.find((z: Bank) => z.id === "broyeur").hazard = false; s.stage.reactions = []; s.validation_rules.structure = [{ type: "requires", any_of: ["repeat"], min: 1, feedback: "…" }]; }), /réussit déjà la scène/);
});

test("sons : manquant, inconnu, ou voix trop courte", () => {
  assert.match(errorsAfter((b) => { b.audio.cues.block_snap.id = "ploc"; }), /« ploc » n'existe pas/);
  assert.match(errorsAfter((b) => { delete b.audio.backdrops.cave; }), /backdrops › cave : son manquant/);
  assert.match(errorsAfter((b) => { b.audio.themes[0].voices.bass.notes = "E2 . . ."; }), /4 pas au lieu de 256/);
});
