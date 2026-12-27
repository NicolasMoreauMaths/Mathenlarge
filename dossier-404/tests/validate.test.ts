import assert from "node:assert/strict";
import { test } from "node:test";
import { cluesIn, evaluate, french, spokenNumbers } from "../src/content/expression.ts";
import { loadContent } from "../src/content/load.ts";
import { validateContent } from "../src/content/validate.ts";
import { mentions, readNumber } from "../src/content/views.ts";

const none = () => { throw new Error("aucune preuve ici"); };
const report = (change: (cases: any[], achievements: any[]) => void) => {
  const raw = structuredClone(loadContent());
  change(raw.cases.map((c) => c.data), raw.achievements as any[]);
  return validateContent(raw);
};
/** La validation doit refuser cette modification, avec un message qui dit où chercher */
function refuses(name: string, change: Parameters<typeof report>[0], expected: RegExp): void {
  test("la validation repère : " + name, () => {
    const { ok, problems } = report(change);
    assert.equal(ok, false);
    assert.match(problems.map((p) => `${p.file} ${p.where} ${p.message}`).join("\n"), expected);
  });
}
const by = (list: any[], id: string) => list.find((x) => x.id === id);
const statement = (c: any, id: string) => by(c.suspects.flatMap((s: any) => s.statements), id);

test("le contenu livré est valable, sans avertissement", () => assert.deepEqual(report(() => {}).problems, []));

refuses("un champ mal orthographié", ([c]) => { c.rooms[0].nom = "x"; }, /case-01.*rooms\.0/);
refuses("un identifiant en double", ([c]) => { c.items[0].id = c.clues[0].id; }, /en double/);
refuses("des étoiles qui ne vont pas avec le niveau", ([c]) => { c.stars = 3; }, /étoiles/);
refuses("une porte à sens unique", ([c]) => { by(c.rooms, "salon").doors.shift(); }, /hall_vers_salon.*revenir/);
refuses("une porte mal placée", ([c]) => { for (const r of c.rooms) for (const d of r.doors) if (d.x === 20 && d.y === 4) d.y = 8; }, /pas dans le mur/);
refuses("un meuble devant une porte", ([c]) => { Object.assign(by(by(c.rooms, "hall").objects, "fauteuil_hall"), { x: 12, y: 4 }); }, /fauteuil_hall.*bloque/);
refuses("un suspect dans une pièce qui n'existe pas", ([c]) => { c.suspects[0].start_room_id = "grenier"; }, /solange_bellecour.*grenier/);
refuses("un suspect dans un meuble", ([c]) => { Object.assign(c.suspects[0], { x: 24, y: 4 }); }, /occupée par « canape »/);
refuses("une patrouille entre deux pièces sans porte commune", ([c]) => { const s = by(c.suspects, "firmin_delatour"); s.patrol_room_ids[1] = "bibliotheque"; s.patrol_room_ids[0] = "salon"; }, /aucune porte entre/);
refuses("une contradiction vers une preuve inconnue", ([c]) => { statement(c, "basile_cle").contradicts_clue_id = "rien"; }, /basile_cle.*« rien » introuvable/);
refuses("un indice vide", ([c]) => { statement(c, "basile_cle").graduated_hints[1] = " "; }, /graduated_hints\.1.*vide/);
refuses("un indice qui donne la réponse", ([c]) => { statement(c, "basile_cle").graduated_hints[2] = "Tu dois trouver 35 min."; }, /indice 3 donne la réponse/);
refuses("un mensonge qui dit vrai", ([c]) => { const s = statement(c, "basile_cle"); s.math_check.claim = "35"; s.text = "Je l'ai rendue au bout de 35 minutes."; }, /marquée contradictoire/);
refuses("une déclaration vraie dont le calcul est faux", ([c]) => { const m = statement(c, "capucine_four").math_check; m.relation = m.relation === "<=" ? ">=" : "<="; }, /capucine_four.*marquée vraie/);
refuses("une réponse déjà donnée par la déclaration", ([c]) => { statement(c, "capucine_four").text += " C'est cuit en " + Math.round(evaluate(statement(c, "capucine_four").math_check.actual, (id, key) => by(c.clues, id).math_data[key].value)) + " min."; }, /capucine_four.*écrite dans cette déclaration/);
refuses("une réponse écrite telle quelle sur la preuve", (cases) => { by(by(cases, "case-15-3e").clues, "bon_commande").inspect_view.rows[2][1] = "18 ballotins"; }, /ernest_ballotins.*éviter le calcul/);
refuses("un calcul qui n'est qu'une lecture", ([c]) => { statement(c, "capucine_tarte").math_check.actual = "carnet_cuisine.parts"; }, /capucine_tarte.*telle quelle/);
refuses("un nombre du calcul absent de la déclaration", ([c]) => { statement(c, "basile_cle").text = "Je l'ai rendue très vite."; }, /« 15 » du calcul/);
refuses("une donnée que l'on ne peut pas lire sur la preuve", ([c]) => { by(c.clues, "registre_cles").inspect_view.rows[1][3] = "21 h 20"; }, /registre_cles\.retour/);
refuses("une figure dessinée avec un angle faux", ([, c]) => { by(c.clues, "schema_alarme").inspect_view.points.C.at = [30, 60]; }, /schema_alarme angle en/);
refuses("une valeur qui n'est pas sur la courbe", ([, , c]) => { by(c.clues, "courbe_radar").math_data.distance_60.graph.y = 12; }, /pas sur la courbe/);
refuses("une preuve enfermée avec sa propre clé", ([c]) => { const o = by(c.rooms.flatMap((r: any) => r.objects), "palmier"), k = by(c.rooms.flatMap((r: any) => r.objects), "mallette"); delete o.item_id; k.item_id = "petite_cle"; by(c.items, "petite_cle").room_id = "vestiaire"; }, /facture_baguette le joueur ne peut jamais/);
refuses("une autre preuve acceptée qui n'existe pas", ([c]) => { c.solution.other_method_clue_ids = ["fantome"]; }, /solution.*introuvable/);
refuses("une déclaration clé qui n'est pas celle du coupable", ([c]) => { c.solution.key_contradiction_statement_id = "capucine_tarte"; }, /solution.*pas une déclaration/);
refuses("un niveau oublié", (cases) => { for (const c of cases) if (c.level_label === "3e") { c.level_label = "4e"; c.stars = 3; } }, /aucune enquête de 3e/);
refuses("un succès impossible", (_, a) => { a.find((x) => x.id === "fin_limier_6e").condition.count = 9; }, /fin_limier_6e.*que 6/);

test("les calculs suivent les priorités habituelles", () => {
  const values: [string, number][] = [["2 + 3 * 4", 14], ["2 * (3 + 4)", 14], ["-2 ^ 2", -4], ["2 ^ 3 ^ 2", 512], ["10 - 4 - 3", 3], ["10 ^ -2", 0.01], ["h(20, 50)", 1250], ["median(3, 1, 2, 10)", 2.5], ["pgcd(126, 90)", 18], ["plus_petit_diviseur(91)", 7], ["plus_petit_diviseur(13)", 13], ["sqrt(6.5 ^ 2 - 2.5 ^ 2)", 6]];
  for (const [source, expected] of values) assert.ok(Math.abs(evaluate(source, none) - expected) < 1e-9, source);
  assert.ok(Math.abs(evaluate("sin(30)", none) - 0.5) < 1e-9);
  assert.equal(evaluate("mean(a.liste)", () => [2, 4, 9]), 5);
});
test("un calcul illisible est refusé", () => {
  for (const source of ["2 +", "2 3", "(2", "1 / 0", "toto(2)", "constructor(1)", "a.b + 1; 2", "sqrt(1, 2)"]) assert.throws(() => evaluate(source, () => [1]), Error, source);
});
test("lecture et écriture des nombres à la française", () => {
  assert.equal(french(-1250.5), "−1 250,5");
  const read: [string, number][] = [["−13 °C", -13], ["2,10 m", 2.1], ["40 000 €", 40000], ["20 h 50", 1250], ["10⁴ codes", 10000], ["1/50", 0.02]];
  for (const [text, value] of read) assert.equal(readNumber(text), value);
  assert.ok(mentions("en tout : 35 min", "35"));
  assert.ok(!mentions("1 350 m", "350") && !mentions("6,5 m", "6") && !mentions("−4 °C", "4"));
  assert.deepEqual(cluesIn("a.x - b_2.y + a.z"), ["a", "b_2"]);
  assert.deepEqual(spokenNumbers("2 * (50 + 0.5) + h(9, 5) + 10 ^ 6"), ["50", "0,5", "9 h 05", "10⁶"]);
});

const refusesSetup = (name: string, change: (raw: any) => void, expected: RegExp) => test("la validation repère : " + name, () => {
  const raw: any = structuredClone(loadContent()); change(raw);
  const { content, problems } = validateContent(raw);
  assert.equal(content, null);
  assert.match(problems.map((p) => `${p.file} ${p.where} ${p.message}`).join("\n"), expected);
});
refusesSetup("un bruitage oublié", (r) => { delete r.audio.sfx.door; }, /audio\.json sfx\.door/);
refusesSetup("des rangs dans le désordre", (r) => { r.rules.scoring.ranks[1].max_penalty = 0; }, /rules\.json scoring\.ranks/);
refusesSetup("un volume impossible", (r) => { r.settings.music_volume = 3; }, /settings\.json music_volume/);
refusesSetup("une valeur à arrondir sans le dire", (r) => { delete statement(r.cases[3].data, "leon_cable").math_check.answer_decimals; }, /leon_cable.*answer_decimals/);

refuses("un meuble sans image", ([c]) => { c.rooms[0].objects[0].kind = "licorne"; }, /case-01.*« licorne »/);
refuses("un meuble d'une taille qui n'existe pas", ([c]) => { const o = c.rooms[0].objects.find((x: any) => !x.solid) ?? c.rooms[0].objects[0]; o.kind = "computer"; o.w = 1; o.h = 1; }, /taille 1x1.*tailles/);
refuses("un sol inconnu", ([c]) => { c.rooms[0].look.floor = "floor_lave"; }, /floor_lave/);
refuses("un personnage inconnu", ([c]) => { c.suspects[0].figure = "colonel"; }, /colonel/);
refusesSetup("une ambiance inconnue", (r) => { r.cases[0].data.ambience.mood = "tropiques"; }, /ambience\.mood ambiance « tropiques » absente/);
refusesSetup("une lumière sans meuble", (r) => { r.lights.soleil = { radius: 2, color: "#ffffff", height: 1 }; }, /lights\.json soleil/);
refusesSetup("une porte sans image", (r) => { r.sprites.fixtures.door = "porte_perdue"; }, /porte_perdue/);

test("chaque pièce est décorée, et on peut toucher à son décor", () => {
  for (const { data } of loadContent().cases) for (const r of (data as any).rooms) {
    assert.ok(r.objects.length + (r.decor?.length ?? 0) >= 7, `${r.id} est trop vide`);
    assert.ok(r.objects.some((o: any) => o.reaction), `${r.id} : rien ne réagit`);
  }
});

const firstSaid = (c: any) => c.suspects[0].statements[0];
refuses("une erreur courante qui est la bonne réponse", ([c]) => { firstSaid(c).common_mistakes[0].value = "45"; }, /donne la bonne réponse/);
refuses("deux erreurs courantes identiques", ([c]) => { firstSaid(c).common_mistakes[1].value = "85"; }, /déjà prévue/);
refuses("un conseil qui donne la réponse", ([c]) => { firstSaid(c).common_mistakes[0].tip = "Tu devais trouver 45 minutes."; }, /donne la réponse/);
refuses("un conseil avec une formule", ([c]) => { firstSaid(c).common_mistakes[0].tip = "Pense à 3 × 5."; }, /formule/);
refusesSetup("une bulle qui attend une action inconnue", (r) => { r.guide[0].until = "danser"; }, /guide\.json/);
