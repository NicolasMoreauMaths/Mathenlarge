// Ce que l'affichage calcule sans écran : le rythme de lecture et le découpage des planches.
import assert from "node:assert/strict";
import { test } from "node:test";
import { pace, PACE } from "../src/engine/sandbox/pace.ts";
import { boardMesh, coverMesh, inset, polygons, span, storyMesh, type Point } from "../src/ui/mesh.ts";
import { neededImages } from "../src/content/look.ts";
import { existsSync } from "node:fs";
import { content, costume, dx, flag, move, play, repeat, sayf, wait } from "./kit.ts";

const strip = (events: readonly { at: number }[]) => events.map((x) => { const { at: _, until: __, ...rest } = x as { at: number; until?: number }; return rest; });

test("rythme : mêmes évènements, même ordre, plus lisibles", () => {
  const box = play([flag("hero", costume("héros"), move(100), wait(2), sayf("là", 2), repeat(12, [dx(5)]))]), tape = { opening: box.opening, events: box.events }, slow = pace(tape);
  assert.deepEqual(strip(slow.events), strip(tape.events));
  slow.events.forEach((x, i) => { assert.ok(x.at + 1e-9 >= tape.events[i]!.at); if (i) assert.ok(x.at + 1e-9 >= slow.events[i - 1]!.at, "le temps ne recule pas"); });
  assert.ok(slow.events.at(-1)!.at > tape.events.at(-1)!.at);
  assert.ok(slow.events.at(-1)!.at - tape.events.at(-1)!.at <= PACE.most + 1);
  for (const x of slow.events) if (x.type === "say" && x.until !== null) assert.ok(x.until - x.at >= 2 - 1e-6, "une bulle garde au moins sa durée");
});

const area = (p: readonly Point[]) => Math.abs(p.reduce((s, [x, y], i) => { const [u, w] = p[(i + 1) % p.length]!; return s + x * w - u * y; }, 0)) / 2;
test("planches : les cases couvrent toute la page, sans se chevaucher", () => {
  const meshes = [0, 1, 2, 3].flatMap((i) => [boardMesh(i, false), boardMesh(i, true), coverMesh(i)]);
  for (const rows of [[[1]], [[3, 3]], [[6], [3, 3]], [[2, 2, 2], [4, 2], [6]]]) for (const seed of [1, 2, 3]) meshes.push(storyMesh(rows, seed));
  for (const m of meshes) {
    const cells = polygons(m); assert.ok(Math.abs(cells.reduce((s, c) => s + area(c), 0) - 10000) < 60, "aire totale");
    for (const c of cells) { assert.ok(area(c) > 150); for (const [x, y] of c) assert.ok(x > -0.01 && x < 100.01 && y > -0.01 && y < 100.01); const small = inset(c, 1, 100, 100); assert.ok(area(small) < area(c) + 1e-6); }
  }
});
test("largeur libre à une hauteur donnée", () => {
  const [l, r] = span([[0, 0], [100, 0], [80, 100], [0, 100]], 45, 55); assert.ok(l === 0 && Math.abs(r - 89) < 0.01);
});
test("images : aucune ne manque au jeu", () => { assert.deepEqual([...neededImages(content)].filter((f) => !existsSync(new URL(`../images/${f}`, import.meta.url)) && !existsSync(new URL(`../${f}`, import.meta.url))), []); });
