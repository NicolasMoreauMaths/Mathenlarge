import assert from "node:assert/strict";
import { test } from "node:test";
import { content, memory, newGame, solve, walk } from "./helpers.ts";

const id = (g: ReturnType<typeof newGame>["game"], place: "map" | "talk" | "confront") => g.guideStep(place)?.id ?? null;

test("les bulles suivent les premiers pas, puis ne reviennent plus", () => {
  const store = memory(), { game } = newGame(store), inv = game.open("case-01-6e"), first = content.guide.filter((s) => s.place === "map").map((s) => s.id);
  assert.equal(id(game, "map"), first[0]);
  assert.equal(id(game, "talk"), null, "rien à confronter sans preuve");
  walk(game, { kind: "object", id: "comptoir_cles" }); assert.equal(id(game, "map"), first[1]);
  game.inspect("comptoir_cles"); assert.equal(id(game, "map"), first[2]);
  game.talk("basile_courtois"); assert.equal(id(game, "talk"), "confronter");
  game.guideNote("confronting"); assert.equal(id(game, "talk"), null); assert.equal(id(game, "confront"), "preuve");
  game.guideNote("proof_chosen"); assert.equal(id(game, "confront"), "valeur");
  game.guideNote("answered"); solve(game, "basile_cle"); assert.equal(id(game, "confront"), null);
  assert.equal(id(game, "map"), "accuser");
  for (const s of inv.statements.values()) if (s.statement.is_contradictory) inv.state.judged[s.statement.id] = "found";
  for (const p of ["map", "talk", "confront"] as const) assert.equal(id(game, p), null);
  const later = newGame(store).game; later.open("case-02-5e");
  for (const p of ["map", "talk", "confront"] as const) assert.equal(id(later, p), null, "une autre enquête, un autre jour");
});
test("on peut fermer une bulle ou les refuser toutes ; tout effacer les fait revenir", () => {
  const store = memory(), { game } = newGame(store); game.open("case-03-4e");
  const one = id(game, "map")!; game.guideSeen(one); assert.notEqual(id(game, "map"), one);
  game.guideOff(); assert.equal(id(game, "map"), null);
  const back = newGame(store).game; back.open("case-03-4e"); assert.equal(id(back, "map"), null);
  back.resetProgress(); back.open("case-03-4e"); assert.equal(id(back, "map"), one);
});
