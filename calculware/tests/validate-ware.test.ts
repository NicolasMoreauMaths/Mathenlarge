// Le vérificateur doit laisser passer le vrai contenu et refuser chaque erreur qu'on y glisse.

import assert from "node:assert/strict";
import { test } from "node:test";
import { readRawContent } from "../src/content/load-node.ts";
import { checkRelations } from "../src/content/relations.ts";
import { validateContent } from "../src/content/validate.ts";
import { FormulaError, evaluate } from "../src/engine/math/expr.ts";
import { parseQuantity } from "../src/engine/math/quantity.ts";
import { fill } from "../src/engine/math/template.ts";

const RAW = readRawContent();
type Any = any; // eslint-disable-line -- on abîme volontairement les données

/** Abîme une copie du contenu et renvoie les erreurs trouvées, en texte. */
function errorsAfter(damage: (raw: Any) => void): string {
  const raw = structuredClone(RAW) as Any;
  damage(raw);
  return validateContent(raw).issues.filter((i) => i.level === "error").map((i) => `${i.file} ${i.where} ${i.message}`).join("\n");
}
const preset = (raw: Any, id: string) => raw.presets.flatMap((f: Any) => f.data.presets).find((p: Any) => p.id === id);
const microgame = (raw: Any, id: string) => raw.microgames.microgames.find((m: Any) => m.id === id);

test("le contenu livré est valide", () => {
  assert.equal(errorsAfter(() => {}), "");
});

const DAMAGES: [string, (raw: Any) => void, RegExp][] = [
  ["identifiant en double", (r) => { r.characters.characters[1].id = "tata-tartine"; }, /identifiant en double/],
  ["personnage inconnu", (r) => { microgame(r, "lou-cap").character_id = "wario"; }, /personnage inconnu « wario »/],
  ["boss d'un autre personnage", (r) => { r.characters.characters[0].boss_microgame_id = "lou-tempete"; }, /n'est pas un boss de ce personnage/],
  ["micro-jeu inconnu dans un lot", (r) => { preset(r, "lou-cap-01").microgame_id = "fantome"; }, /micro-jeu inconnu « fantome »/],
  ["champ en trop", (r) => { preset(r, "lou-cap-01").params.bonus = 1; }, /lou-cap-01/],
  ["réponse numérique fausse", (r) => { preset(r, "nitro-klaxon-01").expected = 54; }, /le calcul donne 56/],
  ["réponse à choix fausse", (r) => { preset(r, "nitro-bolide-01").expected = ["0,75"]; }, /le calcul donne 0,8/],
  ["ordre faux", (r) => { preset(r, "tartine-fournee-01").expected.reverse(); }, /le calcul donne 1\/4, 2\/4, 3\/4/],
  ["tri faux", (r) => { preset(r, "lou-famille-01").expected = [["90°"], ["30°"], ["120°"]]; }, /le calcul donne/],
  ["fraction de dénominateur nul", (r) => { preset(r, "tartine-baguette-01").params.f = "1/0"; }, /tartine-baguette-01/],
  ["division par zéro dans une étiquette", (r) => { preset(r, "tartine-fournee-01").params.choix[0] = "3 ÷ 0"; }, /division par zéro/],
  ["division par zéro dans une règle", (r) => { preset(r, "nitro-circuit-01").params.a = "0"; }, /division par zéro/],
  ["triangle impossible", (r) => { preset(r, "lou-voile-01").params.b = 150; }, /moins de 180°/],
  ["paramètre hors bornes", (r) => { preset(r, "lou-cap-01").params.angle = "400°"; }, /hors des bornes/],
  ["correction qui ment", (r) => { preset(r, "tartine-baguette-01").correction.answer = "1/2 = 3/4"; }, /fausse : « 1\/2 = 3\/4 »/],
  ["correction sans la bonne valeur", (r) => { preset(r, "lou-voile-01").correction.answer = "Regarde mieux"; }, /n'apparaît pas/],
  ["tolérance qui accepte la graduation voisine", (r) => { preset(r, "lou-cap-01").tolerance = 12; }, /graduation voisine/],
  ["tolérance oubliée", (r) => { preset(r, "lou-cap-01").tolerance = null; }, /demande une tolérance/],
  ["deux bonnes réponses", (r) => { preset(r, "hector-etiquettes-01").params.choix[0] = "2,50 m"; }, /2 bonne\(s\) réponse\(s\)/],
  ["grandeurs mélangées", (r) => { preset(r, "hector-camion-01").params.choix[0] = "3 m"; }, /grandeurs différentes/],
  ["étiquettes déjà rangées", (r) => { preset(r, "tartine-fournee-01").params.choix.sort(); }, /déjà rangées/],
  ["formule illisible", (r) => { microgame(r, "lou-voile").validator_rule.expected = "180 - a -"; }, /formule incomplète/],
  ["nom inconnu dans une formule", (r) => { microgame(r, "lou-voile").validator_rule.expected = "180 - a - c"; }, /nom inconnu/],
  ["consigne avec un trou inconnu", (r) => { microgame(r, "lou-cap").prompt = "Ouvre {angl}"; }, /ne correspond à aucun paramètre/],
  ["règle impossible avec le geste", (r) => { microgame(r, "lou-cap").validator_rule = { check: "exact_number", expected: "angle" }; }, /règle impossible/],
  ["durée trop courte", (r) => { microgame(r, "nitro-klaxon").base_duration_sec = 3; }, /nitro-klaxon durée trop courte/],
  ["boss trop court", (r) => { microgame(r, "tartine-piece-montee").base_duration_sec = 3; }, /tartine-piece-montee durée trop courte/],
  ["combat interminable", (r) => { r.rules.boss.guest_time = 1.2; r.rules.playability.max_clock_sec.boss = 40; }, /combat trop long/],
  ["modificateur inconnu", (r) => { microgame(r, "lou-tempete").tempo_cap_modifier_id = "nimporte"; }, /modificateur inconnu/],
  ["combinaison qui ne laisse aucune vie", (r) => { r.modifiers.modifiers.find((m: Any) => m.id === "funambule").extra_lives = -4; }, /ne laisse aucune vie/],
  ["incompatibilité à sens unique", (r) => { r.modifiers.modifiers[0].incompatible_with = []; }, /doit aussi déclarer/],
  ["bibelot introuvable", (r) => { r.collectibles.collectibles[0].capsule_weight = 0.01; }, /presque introuvable/],
  ["catégorie inconnue", (r) => { r.collectibles.collectibles[0].category = "grenier"; }, /catégorie inconnue/],
  ["succès impossible", (r) => { r.achievements.achievements[0].condition.mult = 3; }, /impossible : le tempo/],
  ["tic-tac interminable", (r) => { r.rules.tempo.last_seconds = 6; }, /tic-tac/],
  ["efforts dans le désordre", (r) => { r.rules.difficulties[0].questions.tier_from_round = [2, 1, 7]; }, /tier_from_round/],
  ["part de temps trop précise", (r) => { r.achievements.achievements.find((a: Any) => a.condition.type === "fast_answers").condition.time_left_ratio = 0.55; }, /par dixièmes/],
  ["boucle musicale bancale", (r) => { r.audio.themes[0].drums.kick += "x"; }, /« kick » a 257 pas/],
  ["règle de la maison en double", (r) => { r.characters.characters[1].house_rule = r.characters.characters[0].house_rule; }, /sert à deux personnages/],
  ["trou inconnu dans une règle", (r) => { r.characters.characters[0].house_rule.description = "Gagne {secondes}"; }, /trou inconnu/],
  ["boss qui invite des épreuves sans leur laisser le temps", (r) => { r.rules.boss.guest_time = 0.5; r.rules.boss.guest_min_sec = 2; }, /n'a pas le temps d'être jouée/],
  ["rafale chez un autre personnage", (r) => { microgame(r, "lou-carre").phases = 2; }, /vont avec la règle « burst »/],
  ["coup de cœur impossible à offrir", (r) => { r.characters.characters[0].friend.loves[0] = "trophee-tata-tartine-normal"; }, /impossible à offrir/],
  ["confidence oubliée", (r) => { r.characters.characters[0].friend.secrets.pop(); }, /4 confidence\(s\) pour 5 niveaux/],
  ["tenue impossible à gagner", (r) => { r.characters.characters[0].friend.outfits[0].level = 6; }, /tenue impossible à gagner/],
  ["amitié interminable", (r) => { r.rules.friendship.levels[4].points = 900; }, /meilleur ami de tout le monde/],
  ["avatar d'un ami inconnu", (r) => { r.avatars.avatars.find((a: Any) => a.condition?.type === "friend_of").condition.character_id = "wario"; }, /personnage ou niveau d'amitié inconnu/],
  ["cadenas trop court pour la réponse", (r) => { microgame(r, "lou-antivol").param_schema.fields.p.max = 400; preset(r, "lou-antivol-01").params.p = 400; preset(r, "lou-antivol-01").expected = 100; }, /ne s'écrit pas avec 2 chiffres/],
  ["manivelle à tourner sans fin", (r) => { microgame(r, "lou-treuil").param_schema.fields.s.min = 1; preset(r, "lou-treuil-01").params.s = 1; }, /30 quarts de tour/],
  ["bonds qui ne tombent pas juste", (r) => { microgame(r, "sacha-bonds").view.jumps = [20, -20]; }, /impossible bonds/],
  ["toboggan avec un côté vide", (r) => { const p = preset(r, "tartine-toboggan-01"); p.params.choix = ["6/3", "8/2", "9/3"]; p.expected = [["6/3", "8/2", "9/3"], []]; }, /tartine-toboggan-01/],
  ["moment sans son", (r) => { delete r.audio.cues.round_win; }, /round_win/],
];
for (const [name, damage, expected] of DAMAGES) test(`refuse : ${name}`, () => assert.match(errorsAfter(damage), expected));

test("une question trop lourde pour un jeu de rapidité est refusée, la même en plus simple est acceptée", () => {
  const panels = (list: string[], right: string[], answer: string) => (r: Any) => { const p = preset(r, "lou-recifs-05"); p.params.panneaux = list; p.expected = right; p.correction.answer = answer; };
  assert.match(errorsAfter(panels(["135 + 45", "135 + 55", "68 + 122", "68 + 112", "107 + 73", "107 + 83"], ["135 + 45", "68 + 112", "107 + 73"], "135 + 45 = 180 ; 68 + 112 = 180 ; 107 + 73 = 180")), /question trop lourde/);
  assert.equal(errorsAfter(panels(["90 + 90", "90 + 80", "60 + 110", "60 + 120", "100 + 80", "100 + 90"], ["90 + 90", "60 + 120", "100 + 80"], "90 + 90 = 180 ; 60 + 120 = 180 ; 100 + 80 = 180")), "");
});

test("lecture des écritures mathématiques", () => {
  const value = (s: string) => parseQuantity(s)?.value;
  assert.equal(value("3/4"), 0.75);
  assert.equal(value("2 + 3 × 4"), 14);
  assert.equal(value("20 − 12 ÷ 4"), 17);
  assert.equal(value("(−2) × (−6)"), 12);
  assert.equal(value("12 ÷ 3/4"), 16);
  assert.equal(value("2³ × 5"), 40);
  assert.equal(value("√81"), 9);
  assert.equal(value("25 % de 40"), 10);
  assert.equal(value("1 h 20 min"), 80);
  assert.equal(value("4 000 g"), 4000);
  assert.equal(value("95 000 cm"), 950);
  for (const bad of ["1/0", "3 ÷ 0", "2 m + 3 kg", "abc", "", "3 +", "(2"]) assert.equal(parseQuantity(bad), null, bad);
});

test("formules et textes à trous", () => {
  assert.equal(evaluate("if(total > 180, 360, 180)", { total: 90 }), 180);
  assert.equal(evaluate("lookup(p, 3)", { p: [{ x: 2, y: 10 }, { x: 4, y: 20 }] }), 15);
  assert.throws(() => evaluate("1 / a", { a: 0 }), FormulaError);
  assert.throws(() => evaluate("constructor(1)", {}), FormulaError);
  assert.equal(fill("{a|part|parts} pour {b|part|parts}", { a: 1, b: 3 }), "1\u00A0part pour 3\u00A0parts");
});

test("relecture des égalités", () => {
  assert.equal(checkRelations("1 + 3 = 4 parts, donc 1/4 de sirop").checked, 1);
  assert.deepEqual(checkRelations("12 ÷ 3 × 5 = 21 cL").wrong, ["12 ÷ 3 × 5 = 21 cL"]);
  assert.deepEqual(checkRelations("50 cL < 0,4 L").wrong, ["50 cL < 0,4 L"]);
});
