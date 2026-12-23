import assert from "node:assert/strict";
import { test } from "node:test";
import { has, inside, walkable } from "../src/content/grid.ts";
import { Scene } from "../src/engine/scene.ts";
import type { SceneEvent } from "../src/engine/scene.ts";
import { content, dice } from "./helpers.ts";

const { rules, cases } = content, manor = cases[0]!;
const run = (s: Scene, seconds: number, each?: (e: SceneEvent[]) => void) => { for (let t = 0; t < seconds; t += 1 / 60) each?.(s.update(1 / 60)) ?? undefined; };

for (const c of cases) test(`${c.id} : appuyer n'importe où ne fait jamais traverser un mur ni un meuble`, () => {
  const s = new Scene(c, rules), free = walkable(c), roll = dice(404), r = rules.movement.player_radius - 1e-6;
  for (let i = 0; i < 4000; i++) {
    if (i % 12 === 0) { if (roll() < 0.3) s.walkTo({ x: roll() * 36, y: roll() * 24 }); else s.setInput(Math.floor(roll() * 3) - 1, Math.floor(roll() * 3) - 1); }
    s.update(roll() < 0.02 ? 5 : roll() * 0.05);
    for (const dx of [-r, r]) for (const dy of [-r, r]) assert.ok(has(free, { x: Math.floor(s.player.x + dx), y: Math.floor(s.player.y + dy) }), `dans un mur en ${s.player.x} ; ${s.player.y}`);
  }
});
for (const c of cases) test(`${c.id} : les suspects en patrouille font leur ronde, et rien qu'elle`, () => {
  const s = new Scene(c, rules), free = walkable(c), seen = new Map(c.suspects.map((x) => [x.id, new Set<string>()]));
  s.player.x = -50; // le joueur est loin : personne ne l'attend
  let moving = 0;
  for (let t = 0; t < 240; t += 0.05) {
    s.update(0.05);
    for (const a of s.suspects) { seen.get(a.id)!.add(a.room_id); if (a.walking) { moving++; assert.ok(has(free, { x: Math.floor(a.x), y: Math.floor(a.y) })); } }
  }
  assert.equal(moving > 0, c.suspects.some((x) => x.movement_mode === "patrol"));
  for (const x of c.suspects) assert.deepEqual([...seen.get(x.id)!].sort(), (x.movement_mode === "patrol" ? [...x.patrol_room_ids] : [x.start_room_id]).sort(), x.id);
});

test("la vitesse est la même en diagonale et ne dépend pas du nombre d'images", () => {
  const go = (x: number, y: number, fps: number) => { const s = new Scene(manor, rules, { x: 15.5, y: 8.5 }), from = { ...s.player }; s.setInput(x, y); for (let i = 0; i < fps / 2; i++) s.update(1 / fps); return Math.hypot(s.player.x - from.x, s.player.y - from.y); };
  const straight = go(0, 1, 60);
  assert.ok(Math.abs(straight - rules.movement.player_speed / 2) < 0.01);
  assert.ok(Math.abs(go(1, 1, 60) - straight) < 0.01 && Math.abs(go(0, 1, 20) - straight) < 0.01);
});
test("une porte un peu décalée se passe au clavier sans rester coincé", () => {
  const s = new Scene(manor, rules, { x: 13.5, y: 4.85 }), events: SceneEvent[] = [];
  s.setInput(-1, 0);
  run(s, 1.5, (e) => events.push(...e));
  assert.equal(s.room_id, "bibliotheque");
  assert.deepEqual(events.filter((e) => e.type !== "step"), [{ type: "door" }, { type: "room", id: "bibliotheque" }]);
  assert.ok(events.filter((e) => e.type === "step").length >= 4);
});
test("au clic : aller jusqu'à un objet, une personne, ou l'endroit accessible le plus proche", () => {
  const s = new Scene(manor, rules);
  let arrived: SceneEvent | undefined;
  const until = (n: number) => { arrived = undefined; for (let t = 0; t < n && !arrived; t += 1 / 60) arrived = s.update(1 / 60).find((e) => e.type === "arrived"); };
  s.approach({ kind: "object", id: "comptoir_cles" }); until(15);
  assert.deepEqual(arrived, { type: "arrived", target: { kind: "object", id: "comptoir_cles" } });
  assert.deepEqual(s.nearby(), { kind: "object", id: "comptoir_cles" });
  s.approach({ kind: "suspect", id: "firmin_delatour" }); until(30); // il bouge peut-être
  assert.ok(arrived);
  assert.deepEqual(s.nearby(), { kind: "suspect", id: "firmin_delatour" });
  assert.ok(s.walkTo({ x: -5, y: -5 })); until(30);
  assert.equal(s.room_id, "bibliotheque");
  s.walkTo({ x: 15.5, y: 14.5 }); s.setInput(1, 0); s.setInput(0, 0); until(3);
  assert.equal(arrived, undefined, "le clavier annule le trajet");
});
test("un suspect qui parle reste sur place et regarde le joueur", () => {
  const s = new Scene(manor, rules), f = s.suspects.find((x) => x.id === "firmin_delatour")!;
  s.approach({ kind: "suspect", id: f.id }); run(s, 6);
  s.talkTo(f.id);
  const at = { x: f.x, y: f.y };
  s.player.x = -50; // même si le joueur n'était plus à côté
  run(s, 40, () => assert.deepEqual({ x: f.x, y: f.y }, at));
});
test("une position de départ impossible est ignorée", () => {
  for (const p of [{ x: 0.5, y: 0.5 }, { x: 24.5, y: 4.5 }, { x: 999, y: 1 }]) { const s = new Scene(manor, rules, p); assert.ok(inside({ x: Math.floor(s.player.x), y: Math.floor(s.player.y) }, manor.rooms.find((r) => r.id === "hall")!)); }
});
