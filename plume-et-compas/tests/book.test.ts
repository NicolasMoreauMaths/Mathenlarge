import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { loadContent } from "../src/content/load-node.ts";
import { bookChapters, bookTally, noteBeaten, noteMet } from "../src/engine/book.ts";
import type { Book } from "../src/engine/book.ts";
import { newlyEarned } from "../src/engine/progress.ts";

const content = loadContent();
const ids = Object.keys(content.enemies);

describe("carnet des monstres", () => {
  it("compte les rencontres et les victoires, et signale les nouveaux", () => {
    const book: Book = {};
    assert.deepEqual(noteMet(book, [ids[0]!, ids[0]!, ids[1]!]), [ids[0], ids[1]]);
    assert.deepEqual(noteMet(book, [ids[0]!]), []);
    noteBeaten(book, [ids[0]!, ids[0]!]);
    noteBeaten(book, [ids[2]!]); // combat commencé avant l'arrivée du carnet
    assert.deepEqual(book, { [ids[0]!]: { met: 2, beaten: 2 }, [ids[1]!]: { met: 1, beaten: 0 }, [ids[2]!]: { met: 1, beaten: 1 } });
    assert.deepEqual(bookTally({ ...book, disparu: { met: 4, beaten: 4 } }, content), { foes_met: 3, foes_beaten: 2 });
  });
  it("chaque monstre a sa page, dans un seul chapitre", () => {
    const all = bookChapters(content).flatMap((c) => c.foes.map((f) => f.id));
    assert.deepEqual([...all].sort(), [...ids].sort());
    for (const c of bookChapters(content)) assert.ok(c.foes.length > 5 && c.foes.at(-1)!.tier === "boss", `chapitre ${c.act}`);
  });
  it("le carnet complet se mérite avec tous les monstres du jeu, pas un de moins", () => {
    const earned = (n: number) => newlyEarned(content.achievements, [], { career: bookTally(Object.fromEntries(ids.slice(0, n).map((id) => [id, { met: 1, beaten: 1 }])), content), run: null }, false);
    assert.ok(earned(ids.length).includes("carnet-complet"));
    assert.ok(!earned(ids.length - 1).includes("carnet-complet"));
  });
});
