import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";
import { readRawContent } from "../src/content/load-node.ts";
import { validateContent } from "../src/content/validate.ts";
import { castDay, reaction } from "../src/scene/casting.ts";
import { STATIONS } from "../src/ui/sound.ts";
import { VisitorsFile } from "../src/schemas/visitors.ts";

const visitor = (id: string) => ({
  id, name: id, arrive: [`${id}-a`, `${id}-b`], approved: [`${id}-oui`], rejected: [`${id}-non`], loves: "tango", dance: `${id}-danse`,
});
const file = VisitorsFile.parse({
  version: 1, chief: { false_alarm: ["x"], missed: ["x"], wrong_reason: ["x"], wrong_line: ["x"] }, visitors: ["a", "b", "c", "d", "e"].map(visitor), wronged: ["injuste"], missed: ["ratée"],
  scripted: [{ day: 2, position: 3, visitor: "a", arrive: "encore moi" }],
  souvenirs: [{ kind: "plant", label: "plante", price: 30, says: "x" }, { kind: "mug", label: "tasse", price: 10, says: "x" }],
});
const cast = (o = {}) => castDay(file, { seed: "X", day: 1, count: 4, before: 0, run: 0, ...o });

test("visiteurs : même graine, mêmes visiteurs, sans doublon dans la journée", () => {
  assert.deepEqual(cast(), cast());
  for (const seed of ["A", "B", "C", "D"]) assert.equal(new Set(cast({ seed }).map((g) => g.visitor.id)).size, 4);
  // la ronde continue le lendemain : le cinquième visiteur ouvre la journée suivante
  const first = cast().map((g) => g.visitor.id);
  assert.ok(!first.includes(cast({ day: 3, before: 4 })[0]!.visitor.id));
});

test("visiteurs : un rendez-vous fixe est à sa place, une seule fois", () => {
  const day = cast({ day: 2, before: 4 });
  assert.deepEqual([day[2]!.visitor.id, day[2]!.arrive], ["a", "encore moi"]);
  assert.deepEqual(day.map((g) => g.fixed), [false, false, true, false], "sa réplique reste celle de l'histoire, même si sa musique passe");
  assert.equal(day.filter((g) => g.visitor.id === "a").length, 1);
});

test("réactions : en mode strict, elles ne dépendent que du tampon", () => {
  const g = cast()[0]!, fault_code = "VALID_COPY";
  for (const stamp of ["approve", "reject"] as const) {
    assert.deepEqual(reaction(g, { stamp, correct: true, fault_code }, true), reaction(g, { stamp, correct: false, fault_code }, true));
    assert.notDeepEqual(reaction(g, { stamp, correct: true, fault_code }, false), reaction(g, { stamp, correct: false, fault_code }, false));
  }
  assert.equal(reaction(g, { stamp: "reject", correct: false, fault_code }, false).text, "injuste");
  assert.equal(reaction(g, { stamp: "reject", correct: false, fault_code: "RED" }, false).text, g.rejected, "bien refusée, mauvaise ligne : le visiteur n'a rien à redire");
});

test("visitors.json : rendez-vous impossibles et répliques trop longues signalés", () => {
  const raw = readRawContent();
  const base = raw.visitors as { scripted: object[]; visitors: { arrive: string[] }[] };
  const errors = (visitors: unknown) => validateContent({ ...raw, visitors }).issues.filter((i) => i.level === "error").map((i) => i.message).join(" ");
  assert.equal(errors(base), "");
  assert.match(errors({ ...base, scripted: [{ day: 1, position: 1, visitor: "inconnu", arrive: "x" }] }), /visiteur inconnu/);
  assert.match(errors({ ...base, scripted: [{ day: 1, position: 99, visitor: "chat", arrive: "x" }] }), /que 4 copies/);
  assert.match(errors({ ...base, visitors: [{ ...base.visitors[0], arrive: ["x".repeat(96)] }, ...base.visitors.slice(1)] }), /trop longue/);
});

test("radio : chaque station a au moins deux amateurs, et chacun sait danser", () => {
  const { visitors } = VisitorsFile.parse(readRawContent().visitors), image = (name: string) => existsSync(new URL(`../images/${name}.webp`, import.meta.url));
  for (const { id } of STATIONS) assert.ok(visitors.filter((v) => v.loves === id).length >= 2, id);
  assert.deepEqual(visitors.map((v) => v.portrait ?? v.id).filter((id) => !image(`danse-${id}`) || !image(`danse-${id}-pied`)), []);
});
