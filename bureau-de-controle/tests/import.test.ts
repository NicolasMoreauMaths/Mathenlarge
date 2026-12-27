import assert from "node:assert/strict";
import { test } from "node:test";
import { splitLatexText, splitRich } from "../src/content/latex.ts";
import { addToBanks, parseSource } from "../src/engine/bank/import.ts";

test("textes avec maths : découpage", () => {
  assert.deepEqual(splitRich("Calcule $a$."), [{ math: false, value: "Calcule " }, { math: true, value: "a" }, { math: false, value: "." }]);
  assert.deepEqual(splitLatexText("\\text{Donc {x} } \\dfrac{\\text{a}}{b} = 8 \\text{ cm}"), [
    { math: false, value: "Donc {x} " }, { math: true, value: " \\dfrac{\\text{a}}{b} = 8 " }, { math: false, value: " cm" },
  ]);
  assert.deepEqual(splitLatexText("x + 1"), [{ math: true, value: "x + 1" }]);
  assert.deepEqual(splitLatexText("20 \\text{ \\% de } 80").map((p) => p.value), ["20 ", " % de ", " 80"]);
});

test("import : une banque par thème et niveau, préfixe, fusion avec l'existant", () => {
  const csv = "theme;level;prompt\nnombres;5e;a\nnombres;4e;b\nnombres;5e;c\n";
  const first = addToBanks([], parseSource(csv, "csv"), { known: [], mode: "skip", prefix: "perso-" });
  assert.deepEqual(first.counts.map((c) => [c.file, c.added]), [["perso-nombres-5e.json", 2], ["perso-nombres-4e.json", 1]]);
  const again = addToBanks(first.banks, parseSource('[{"id":"nombres-5e-001","theme":"nombres","level":"5e"}]', "json"), { known: [], mode: "skip", prefix: "perso-" });
  assert.deepEqual(again.counts, [{ file: "perso-nombres-5e.json", added: 0, replaced: 0, skipped: 1 }]);
});

test("import : fichier inutilisable, message clair", () => {
  assert.throws(() => parseSource("{oups", "json"), /JSON illisible/);
  assert.throws(() => parseSource('{"a":1}', "json"), /JSON attendu/);
  assert.throws(() => parseSource("", "csv"), /aucun dossier/);
});
