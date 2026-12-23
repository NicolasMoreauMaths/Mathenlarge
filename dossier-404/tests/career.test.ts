// Le mystère des pages, les grades et le bureau.
import assert from "node:assert/strict";
import { test } from "node:test";
import { Scene } from "../src/engine/scene.ts";
import { content, memory, newGame, playPerfectly, walk } from "./helpers.ts";
import { validateContent } from "../src/content/validate.ts";
import { loadContent } from "../src/content/load.ts";

const { mystery, career, cases } = content, last = mystery.final_case_id;

test("une page se trouve une seule fois, sans rien calculer, et reste acquise en rejouant", () => {
  const { game, unlocked } = newGame(), p = mystery.pages[0]!;
  assert.equal(game.overview().find((o) => o.case.id === p.case_id)!.page, "hidden");
  game.open(p.case_id); walk(game, { kind: "object", id: p.object_id });
  const r = game.inspect(p.object_id);
  assert.deepEqual([r.page?.page.text, r.page?.number, r.page?.opens], [p.text, 1, false]);
  assert.equal(game.inspect(p.object_id).page, null);
  assert.equal(game.overview().find((o) => o.case.id === p.case_id)!.page, "found");
  assert.deepEqual(game.pages().map((x) => x.number), [1]);
  assert.ok(unlocked().includes("premiere_page"));
  game.replay(p.case_id);
  assert.equal(game.inspect(p.object_id).page, null);
});
test("la dernière enquête s'ouvre pile quand il y a assez de pages, quelles qu'elles soient", () => {
  const store = memory(), { game } = newGame(store), chosen = [...mystery.pages].reverse().slice(0, mystery.needed);
  chosen.forEach((p, i) => {
    assert.ok(game.overview().find((o) => o.case.id === last)!.locked);
    assert.throws(() => game.open(last), /fermée/);
    game.open(p.case_id);
    assert.equal(game.inspect(p.object_id).page!.opens, i === mystery.needed - 1);
  });
  assert.equal(newGame(store).game.overview().find((o) => o.case.id === last)!.locked, false);
  assert.equal(game.open(last).case.id, last);
});
test("les grades montent avec les enquêtes, et chacun est annoncé une fois", () => {
  const { game, events } = newGame();
  assert.deepEqual([game.standing().points, game.standing().index], [0, 0]);
  for (const c of cases) { playPerfectly(game, c.id); playPerfectly(game, c.id); }
  const total = cases.reduce((n, c) => n + career.points[c.format], 0), s = game.standing();
  assert.deepEqual([s.points, s.index, s.next], [total, career.ranks.length - 1, null]);
  assert.deepEqual(events.flatMap((e) => (e.type === "rank" ? [e.name] : [])), career.ranks.slice(1).map((r) => r.name));
});
test("le bureau se remplit de souvenirs et change d'allure avec les grades", () => {
  const store = memory(), { game } = newGame(store), first = career.office.styles[0]!, second = career.office.styles[1]!;
  assert.equal(game.office().earned, 0);
  assert.ok([...game.office().things.values()].every((t) => t.kind !== "souvenir"));
  game.chooseStyle(second.id);
  assert.equal(game.office().plan.rooms[0]!.look.wall, first.look.wall, "un style encore fermé ne s'applique pas");
  playPerfectly(game, "case-01-6e");
  const { plan, things, earned, styles } = game.office(), got = career.office.souvenirs.find((x) => x.case_id === "case-01-6e")!;
  assert.equal(earned, 1);
  assert.equal(things.get("souvenir_case-01-6e")!.kind, "souvenir");
  assert.equal(plan.rooms[0]!.objects.find((o) => o.id === "souvenir_case-01-6e")!.kind, got.kind);
  assert.deepEqual(styles.filter((x) => x.chosen).map((x) => x.style.id), [second.id]);
  assert.equal(newGame(store).game.office().plan.rooms[0]!.look.wall, second.look.wall, "le choix est enregistré");
  const scene = new Scene(plan, content.rules); // on y marche comme dans une enquête
  assert.ok(plan.rooms[0]!.objects.every((o) => scene.approach({ kind: "object", id: o.id })));
});
test("une ancienne sauvegarde, sans page ni bureau, se lit toujours", () => {
  const store = memory(), { game } = newGame(store);
  playPerfectly(game, "case-01-6e");
  for (const [k, v] of store.data) { const d = JSON.parse(v), p = d.data ?? d; if (p.cases) { delete p.pages; delete p.office_style; store.data.set(k, JSON.stringify(d)); } }
  const again = newGame(store).game;
  assert.deepEqual([again.pages().length, again.standing().points, again.office().earned], [0, career.points.big, 1]);
});

for (const [what, change, message] of [
  ["une enquête sans page", (r: any) => { r.mystery.pages.pop(); }, /mystery\.json/],
  ["une page sur un objet qui sert à l'enquête", (r: any) => { r.mystery.pages[0].object_id = "etiquette_inconnue"; }, /introuvable/],
  ["trop de pages demandées", (r: any) => { r.mystery.needed = 99; }, /99 pages/],
  ["une enquête sans souvenir", (r: any) => { r.career.office.souvenirs.pop(); }, /souvenir/],
  ["un grade hors d'atteinte", (r: any) => { r.career.ranks.at(-1).points = 999; }, /999/],
  ["un souvenir posé sur un meuble", (r: any) => { const [a, b] = r.career.office.souvenirs; b.x = a.x; b.y = a.y; }, /career\.json/],
  ["une petite affaire sans décor", (r: any) => { const c = r.cases.find((x: any) => x.data.format === "small").data; c.rooms[0].objects = c.rooms[0].objects.filter((o: any) => o.clue_id); }, /case-05/],
] as const) test("la validation repère : " + what, () => {
  const raw = structuredClone(loadContent()); change(raw);
  const { ok, problems } = validateContent(raw);
  assert.equal(ok, false);
  assert.match(problems.map((p) => `${p.file} ${p.where} ${p.message}`).join("\n"), message);
});
