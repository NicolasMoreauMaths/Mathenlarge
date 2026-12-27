import assert from "node:assert/strict";
import { test } from "node:test";
import { readRawContent } from "../src/content/load-node.ts";
import { validateContent } from "../src/content/validate.ts";
import { activeCodes, proposedCodes, hintsFor, feasibleValidRange, isCompatible, validCountRange } from "../src/engine/eligibility.ts";
import { drawPile } from "../src/engine/pile.ts";
import { nextFloat, nextInt, rngFromSeed, shuffle } from "../src/engine/rng.ts";
import type { Level } from "../src/schemas/common.ts";
import { fakeContent } from "./helpers.ts";

const content = fakeContent();
const [day1, day2] = content.directives as [typeof content.directives[0], typeof content.directives[0]];
const byId = new Map(content.dossiers.map((d) => [d.id, d]));
const draw = (seed: string, directive = day1, level: Level = "3e", seen: string[] = []) =>
  drawPile({ content, directive, level, rng: rngFromSeed(seed), seen });
const seeds = Array.from({ length: 300 }, (_, i) => `graine-${i}`);

test("hasard : même graine, même suite ; bornes respectées", () => {
  const run = (s: string) => { const r = rngFromSeed(s); return Array.from({ length: 20 }, () => nextFloat(r)); };
  assert.deepEqual(run("A"), run("A"));
  assert.notDeepEqual(run("A"), run("B"));
  const r = rngFromSeed("bornes");
  const drawn = new Set(Array.from({ length: 500 }, () => nextInt(r, 2, 4)));
  assert.deepEqual([...drawn].sort(), [2, 3, 4]);
  assert.deepEqual(shuffle(r, [1, 2, 3, 4, 5]).sort(), [1, 2, 3, 4, 5]);
});

test("pile : même graine, même pile ; graines différentes, piles différentes", () => {
  assert.deepEqual(draw("CLASSE"), draw("CLASSE"));
  assert.ok(new Set(seeds.map((s) => draw(s).join())).size > 250);
});

test("pile : quota exact, sans doublon, équilibre respecté", () => {
  const validCounts = new Set<number>();
  for (const s of seeds) {
    const pile = draw(s);
    assert.equal(pile.length, day1.dossier_count);
    assert.equal(new Set(pile).size, pile.length);
    validCounts.add(pile.filter((id) => byId.get(id)!.is_valid).length);
  }
  assert.deepEqual([...validCounts].sort(), [2, 3], "le nombre de copies valides varie, donc ne se devine pas");
});

test("pile : aucune copie hors des règles du jour ni au-dessus du niveau", () => {
  for (const s of seeds) {
    for (const id of draw(s, day1, "3e")) assert.ok(isCompatible(byId.get(id)!, day1), id);
    for (const id of draw(s, day2, "4e")) assert.equal(byId.get(id)!.level, "5e");
  }
});

test("pile : chaque nouvelle règle du jour est mise à l'épreuve", () => {
  for (const s of seeds) {
    const codes = draw(s, day2, "3e").map((id) => byId.get(id)!.fault_code);
    assert.ok(codes.includes("BLUE") && codes.includes("GREEN"), codes.join());
  }
});

test("pile : les copies déjà vues ressortent en dernier, la plus ancienne d'abord", () => {
  const reds = ["red-1", "red-2", "red-3", "red-4", "red-5", "red-6"];
  for (const s of seeds) {
    const invalid = draw(s, day1, "3e", reds).filter((id) => id.startsWith("red"));
    assert.deepEqual(invalid.sort(), reds.slice(0, invalid.length));
    const fresh = draw(s, day1, "3e", reds.slice(0, 3)).filter((id) => id.startsWith("red"));
    assert.ok(fresh.every((id) => !reds.slice(0, 3).includes(id)));
  }
});

test("pile : stock insuffisant, erreur claire", () => {
  const poor = { ...content, dossiers: content.dossiers.filter((d) => d.is_valid) };
  assert.throws(() => drawPile({ content: poor, directive: day1, level: "3e", rng: rngFromSeed("x") }), /pas assez de copies/);
});

test("mémo : une phrase ajoutée n'apparaît qu'à partir de son niveau", () => {
  const code = { short_hint: "a", level_hints: [{ level: "4e" as const, text: "b" }, { level: "3e" as const, text: "c" }] };
  assert.deepEqual((["5e", "4e", "3e"] as const).map((l) => hintsFor(code, l)), [["a"], ["a", "b"], ["a", "b", "c"]]);
});

test("motifs proposés : seulement ceux qui existent au niveau de l'élève", () => {
  assert.deepEqual(activeCodes(content, day2, "5e"), ["RED", "BLUE"]);
  assert.deepEqual(activeCodes(content, day2, "3e"), ["RED", "BLUE", "GREEN"]);
});

test("équilibre : bornes et faisabilité", () => {
  const { mix } = content;
  assert.deepEqual(validCountRange(5, mix), [2, 3]);
  assert.deepEqual(validCountRange(1, mix), [0, 1]);
  assert.deepEqual(feasibleValidRange(5, mix, 9, 9), [2, 3]);
  assert.deepEqual(feasibleValidRange(5, mix, 2, 9), [2, 2]);
  assert.equal(feasibleValidRange(5, mix, 5, 1), null, "assez de copies au total, mais trop peu de fausses");
});

test("fiche d'erreur : huit cases au plus, avec toujours l'erreur, et les mêmes à chaque ouverture", () => {
  const real = validateContent(readRawContent()).content!, last = real.directives.at(-1)!;
  for (const level of ["5e", "4e", "3e"] as const) for (const d of real.dossiers) {
    const codes = activeCodes(real, last, level);
    if (!d.directive_tags.every((c) => codes.includes(c))) continue;
    const shown = proposedCodes(real, d, codes);
    assert.equal(shown.length, Math.min(8, codes.length), d.id);
    if (!d.is_valid) assert.ok(shown.includes(d.fault_code), d.id);
    assert.deepEqual(proposedCodes(real, d, codes), shown);
  }
});
