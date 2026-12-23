import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { generateMap, reachableNodes } from "../src/engine/map.ts";
import type { ActMap } from "../src/engine/map.ts";
import { rngFromSeed } from "../src/engine/rng.ts";
import { content } from "./helpers.ts";

const { rules } = content;
const make = (seed: string, act = 1): ActMap => generateMap(rules, act, rngFromSeed(seed, "map"));
const SEEDS = Array.from({ length: 150 }, (_, i) => `graine-${i}`);

describe("carte d'acte", () => {
  it("même graine → même carte", () => {
    assert.deepEqual(make("ABC"), make("ABC"));
    assert.notDeepEqual(make("ABC"), make("ABD"));
  });
  it("structure : départs en combat, repos avant le boss, tout mène au boss", () => {
    for (const seed of SEEDS) {
      const map = make(seed);
      const nodes = Object.values(map.nodes);
      assert.ok(map.start.length >= 2, `${seed} : au moins deux départs`);
      for (const n of nodes) {
        if (n.id === map.boss) { assert.equal(n.type, "boss"); assert.deepEqual(n.next, []); continue; }
        assert.ok(n.next.length >= 1, `${seed} ${n.id} : cul-de-sac`);
        if (n.row === 1) assert.equal(n.type, "combat");
        if (n.row === map.rows) { assert.equal(n.type, "campfire"); assert.deepEqual(n.next, [map.boss]); }
        for (const id of n.next) {
          const to = map.nodes[id]!;
          assert.equal(to.row, n.row + 1);
          if (to.id !== map.boss) assert.ok(Math.abs(to.lane - n.lane) <= 1);
        }
      }
      // toute salle est accessible depuis un départ
      const seen = new Set<string>(map.start);
      const queue = [...map.start];
      while (queue.length) for (const id of map.nodes[queue.pop()!]!.next) if (!seen.has(id)) { seen.add(id); queue.push(id); }
      assert.equal(seen.size, nodes.length, `${seed} : salle inaccessible`);
    }
  });
  it("règles de placement : rangées minimales, pas deux élites / repos / boutiques de suite", () => {
    for (const seed of SEEDS) {
      const map = make(seed);
      for (const n of Object.values(map.nodes)) {
        if (n.type === "elite") assert.ok(n.row >= rules.map.min_row.elite, `${seed} : élite trop tôt`);
        if (n.type === "shop") assert.ok(n.row >= rules.map.min_row.shop);
        if (n.type === "campfire") assert.ok(n.row >= rules.map.min_row.campfire);
        for (const id of n.next) {
          const to = map.nodes[id]!;
          if (rules.map.no_repeat.includes(n.type)) assert.notEqual(to.type, n.type, `${seed} : ${n.type} → ${to.type}`);
        }
      }
    }
  });
  it("chaque acte propose une boutique et une élite, et des salles variées", () => {
    const totals: Record<string, number> = {};
    for (const seed of SEEDS) {
      const types = Object.values(make(seed).nodes).map((n) => n.type);
      assert.ok(types.includes("shop"), `${seed} : pas de boutique`);
      assert.ok(types.includes("elite"), `${seed} : pas d'élite`);
      for (const t of types) totals[t] = (totals[t] ?? 0) + 1;
    }
    for (const t of ["combat", "elite", "event", "campfire", "shop", "boss"]) assert.ok(totals[t]! > 0, t);
    assert.ok(totals.combat! > totals.event! && totals.event! > totals.elite!, JSON.stringify(totals));
  });
  it("pas de chemins qui se croisent", () => {
    for (const seed of SEEDS) {
      const map = make(seed);
      const edges = Object.values(map.nodes).flatMap((n) => n.next.filter((id) => id !== map.boss).map((id) => ({ row: n.row, from: n.lane, to: map.nodes[id]!.lane })));
      for (const a of edges) for (const b of edges) {
        if (a.row === b.row) assert.ok(!(a.from < b.from && a.to > b.to), `${seed} : croisement rangée ${a.row}`);
      }
    }
  });
  it("le nombre de rangées suit l'acte", () => {
    assert.equal(make("x", 1).rows, 6);
    assert.equal(make("x", 2).rows, 5);
    assert.throws(() => make("x", 9));
  });
  it("salles accessibles : les départs, puis les suivantes de la salle courante", () => {
    const map = make("chemin");
    assert.deepEqual(reachableNodes(map, null), map.start);
    assert.deepEqual(reachableNodes(map, map.start[0]!), map.nodes[map.start[0]!]!.next);
    assert.deepEqual(reachableNodes(map, map.boss), []);
  });
});
