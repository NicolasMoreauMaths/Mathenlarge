import assert from "node:assert/strict";
import { test } from "node:test";
import { applyDraw, drawCount, drawnCase, swapper } from "../src/content/draws.ts";
import { loadContent } from "../src/content/load.ts";
import { validateContent } from "../src/content/validate.ts";
import { sumProblems } from "../src/content/views.ts";
import { content, memory, newGame, playPerfectly } from "./helpers.ts";

test("un nombre n'est jamais changé au milieu d'un autre, ni deux fois", () => {
  const go = swapper({ "5": "6", "6": "7", "10": "12", "500": "600", "20 h 50": "20 h 45" });
  assert.equal(go("5 et 6, pas 15, ni 1,5, ni −5, ni 5,2, ni 7 500, ni 5 000"), "6 et 7, pas 15, ni 1,5, ni −5, ni 5,2, ni 7 500, ni 5 000");
  assert.equal(go("De 20 h 50 à 21 h : 10 min, 500 m"), "De 20 h 45 à 21 h : 12 min, 600 m");
  assert.deepEqual(go({ id: "salle_5", value: 5, points: [[5, 10]], voice: { rate: 5 } }), { id: "salle_5", value: 6, points: [[6, 12]], voice: { rate: 5 } });
});
test("les additions fausses d'une explication sont repérées", () => {
  assert.deepEqual(sumProblems("60 + 45 = 105, et 105 × 2 = 210. De 20 h 50 à 21 h, il y a 10 min. 2 000 ÷ 5 = 400. −4 − (−13) = −4 + 13 = 9 °C. 10⁴ ÷ 10² = 10² = 100"), []);
  for (const t of ["60 + 45 = 115", "2 000 ÷ 5 = 500", "De 20 h 50 à 21 h, il y a 15 min", "3 × 5 = 16 km"]) assert.equal(sumProblems(t).length, 1, t);
});

for (const c of content.cases) test(`${c.id} : chaque tirage se joue jusqu'au bout, avec d'autres réponses et le même coupable`, () => {
  const n = drawCount(content.replays, c.id), store = memory(), { game } = newGame(store), seen: string[] = [];
  assert.ok(n >= 3);
  for (let i = 0; i <= n; i++) {
    if (i) game.replay(c.id);
    const r = playPerfectly(game, c.id), inv = game.investigation!;
    assert.ok(r.code === "solved" && r.score.rank === "S");
    assert.equal(inv.state.draw ?? 0, i % n);
    assert.equal(inv.case.solution.culprit_id, c.solution.culprit_id);
    seen.push([...inv.statements.values()].filter((x) => x.statement.is_contradictory).map((x) => `${x.claim}/${x.exact}`).join(" "));
    assert.equal(newGame(store).game.open(c.id).case.solution.final_explanation, inv.case.solution.final_explanation, "on retrouve les mêmes nombres en revenant");
  }
  assert.equal(new Set(seen.slice(0, n)).size, n, "chaque tirage a ses nombres");
  assert.equal(seen[n], seen[0], "après le dernier, on revient au premier");
  assert.deepEqual(drawnCase(c, content.replays, 0), c);
});
test("dans un tirage, chaque preuve qui sert à un calcul a changé", () => {
  // Ces preuves gardent leurs nombres : l'histoire repose dessus
  const fixed = ["journal_coffre"];
  for (const c of content.cases) for (const d of [1, 2]) {
    const x = drawnCase(c, content.replays, d);
    for (const [i, clue] of c.clues.entries()) if (!fixed.includes(clue.id)) assert.notDeepEqual(x.clues[i], clue, `${c.id}, tirage ${d}, ${clue.id}`);
  }
});

const refuses = (name: string, change: (r: any) => void, expected: RegExp) => test("la validation repère : " + name, () => {
  const raw = structuredClone(loadContent()); change(raw);
  const { ok, problems } = validateContent(raw);
  assert.equal(ok, false); assert.match(problems.map((p) => `${p.file} ${p.where} ${p.message}`).join("\n"), expected);
});
refuses("un changement qui ne touche rien", (r) => { r.replays[0].data.draws[0][0].swap["99 h"] = "98 h"; }, /tirage 1.*99 h.*ne s'y trouve pas/);
refuses("un élément inconnu dans un tirage", (r) => { r.replays[0].data.draws[1][0].in.push("fantome"); }, /tirage 2, fantome/);
refuses("un tirage dont le calcul ne tombe plus juste", (r) => { delete r.replays[0].data.draws[0].find((x: any) => x.in[0] === "facture_baguette").swap["2.1"]; }, /replays\/case-01.*tirage 1/);
refuses("une notion sans leçon indiquée", (r) => { r.lessons.notions.pop(); }, /lessons\.json.*Agrandissement/);
test("un tirage ne modifie pas l'enquête d'origine", () => {
  const c = content.cases[0]!, before = structuredClone(c);
  applyDraw(c, content.replays.find((r) => r.case_id === c.id)!.draws[0]!);
  assert.deepEqual(c, before);
});
