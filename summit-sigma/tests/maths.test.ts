// Les mathématiques dans le mouvement : ce que l'étiquette annonce est exactement ce que fait le moteur.
import assert from "node:assert/strict";
import { test } from "node:test";
import { applyVariant } from "../src/content/resolve.ts";
import { blocked } from "../src/engine/collide.ts";
import { isOpen } from "../src/engine/maths/charge.ts";
import { imageOf } from "../src/engine/maths/mirror.ts";
import { active, count, forecast, truthTable } from "../src/engine/maths/pulse.ts";
import { fieldValue, gravity } from "../src/engine/maths/sign.ts";
import { buildWorld, spawn } from "../src/engine/world.ts";
import { image, inverse } from "../src/maths/geometry.ts";
import { gcd, holds, isPrime } from "../src/maths/predicates.ts";
import { ratioLabel, times } from "../src/maths/ratio.ts";
import { evalExpr, signChanges } from "../src/maths/sign.ts";
import type { Transform } from "../src/schemas/maths.ts";
import { content, FLOOR, JUMP, key, kinds, NONE, physics, place, play, RIGHT, rules, world } from "./outils.ts";

/** Toutes les salles du jeu, avec tous leurs tirages. */
const all = content.chapters.flatMap((c) => c.faces.flatMap((f) => f.rooms.flatMap((r) => r.variants.map((v) => { const room = applyVariant(r, v); return { name: `${r.id}/${v.id}`, room, w: buildWorld(room, rules()) }; }))));

test("nombre du renard : il part de « start », gagne 1 à chaque dash, et repart à 1 au bout de la série", () => {
  const w = world({ pulse: { cycle: 6, start: 5 } });
  assert.deepEqual([0, 1, 2, 3, 7].map((used) => count(w, used)), [5, 6, 1, 2, 6]);
  // Attendre, courir et sauter ne changent rien : on réfléchit autant qu'on veut.
  const { events, s } = play(w, [[RIGHT, 1], [NONE, 200], [JUMP, 5], [NONE, 60]]);
  assert.ok(!events.some((e) => e.type === "count")); assert.equal(s.used, 0);
  const dash = play(w, [[RIGHT, 1], [key({ h: 1, dash: true }), 3], [NONE, 60], [key({ h: -1, dash: true }), 3], [NONE, 60]]);
  assert.deepEqual(dash.events.filter((e) => e.type === "count").map((e) => (e as { n: number }).n), [6, 1]);
});

test("bloc à nombre : solide exactement quand ce qui est écrit dessus est vrai, dans toutes les salles", () => {
  let seen = 0;
  for (const { name, room, w } of all) for (const b of w.pulse_blocks) {
    const e = room.entities.find((x) => x.id === b.id)!, s = place(w, -100, -100);
    if (e.kind !== "pulse-block") throw new Error(name);
    // Seul dans un monde vide : rien d'autre ne peut bloquer.
    const alone = { ...w, solid: w.solid.map(() => 0) as unknown as Uint8Array, blocks: [], strips: [], crumbles: [], doors: [], pulse_blocks: [b] };
    for (s.used = 0; s.used < w.cycle; s.used++) { assert.equal(blocked(alone, s, b.x + 1, b.y + 1), holds(e.when, count(w, s.used)), `${name} ${b.id} pour ${count(w, s.used)}`); seen++; }
  }
  assert.ok(seen > 400, `${seen}`);
});

test("un dash en vol crée le sol sous les pieds, et un rayon s'éteint de la même façon", () => {
  const w = world({ pulse: { cycle: 4, start: 1 }, entities: [{ kind: "pulse-beam", id: "r", x: 9, y: 15, w: 1, h: 3, when: { type: "equals", value: 1 } }] });
  assert.equal(play(w, [[RIGHT, 60]]).s.dead, "beam");
  assert.equal(play(w, [[RIGHT, 2], [key({ h: 1, dash: true }), 12], [RIGHT, 30]]).s.dead, null);
  const gap = world({ pulse: { cycle: 4, start: 1 }, entities: [{ kind: "pulse-block", id: "b", x: 9, y: 18, w: 6, h: 1, when: { type: "multiple", of: 2 } }] }, { hole: [8, 16] });
  assert.ok(play(gap, [[RIGHT, 70]]).s.dead); assert.ok(!play(gap, [[RIGHT, 6], [key({ h: 1, dash: true }), 12], [NONE, 60]]).s.dead);
});

test("un bloc qui apparaît sur le renard ne l'écrase pas, et le retient dès qu'il en est sorti", () => {
  const w = world({ pulse: { cycle: 4, start: 1 }, entities: [{ kind: "pulse-block", id: "b", x: 5, y: 15, w: 2, h: 3, when: { type: "multiple", of: 2 } }] }), s = spawn(w);
  play(w, [[RIGHT, 2], [NONE, 10]], s); s.used = 1;
  assert.equal(count(w, s.used), 2); assert.ok(!s.dead); assert.ok(!blocked(w, s, s.x + 1, s.y));
  s.x = 100; assert.ok(blocked(w, s, 50, s.y));
});

test("prévision : elle annonce dans combien de dashs un bloc change", () => {
  assert.deepEqual(truthTable({ type: "multiple", of: 3 }, 6), [false, false, false, true, false, false, true]);
  for (const { name, w } of all) for (const b of [...w.pulse_blocks, ...w.beams]) for (const used of [0, 1, 4]) {
    const f = forecast(w, b.on, used);
    assert.equal(f.active, active(w, b.on, used));
    if (f.in === null) continue;
    assert.equal(active(w, b.on, used + f.in - 1), f.active, name);
    assert.equal(active(w, b.on, used + f.in), !f.active, name);
  }
});

test("champ de signe : la pesanteur suit le signe calculé à l'endroit du grimpeur, dans toutes les salles", () => {
  let seen = 0;
  for (const { name, room, w } of all) for (const f of w.fields) for (let i = 0; i < 40; i++) {
    const s = place(w, Math.round(f.x + (f.w * i) / 40 - 4), Math.round(f.y + (f.h * ((i * 7) % 40)) / 40 - 5)), v = fieldValue(w, s);
    if (v === null || !w.fields.some((q) => q === f)) continue;
    const fr = room.frame!, x = ((s.x + 4) / 8 - fr.col) / fr.unit, y = (fr.row - (s.y + 5.5) / 8) / fr.unit;
    const field = w.fields.find((q) => s.x + 4 >= q.x && s.x + 4 < q.x + q.w && s.y + 5.5 >= q.y && s.y + 5.5 < q.y + q.h)!;
    assert.equal(v, evalExpr(field.e.expr, field.e.variable === "x" ? x : y), name);
    assert.equal(gravity(w, s), v > 0 ? 1 : v < 0 ? -1 : s.g);
    // Le nombre de zéros déjà passés donne le même signe : le tableau de signes dit vrai.
    const roots = signChanges(field.e.expr), at = field.e.variable === "x" ? x : y, far = evalExpr(field.e.expr, 1e4) > 0;
    if (v !== 0) assert.equal(v > 0, roots.filter((r) => r > at).length % 2 === 0 ? far : !far, `${name} en ${at}`);
    seen++;
  }
  assert.ok(seen > 1000);
});

test("plafond et sol se valent : le même saut, à l'envers", () => {
  const field = (a: number) => world({ frame: { col: 20, row: 11, unit: 1, show: "both" }, entities: [{ kind: "sign-field", id: "f", x: 1, y: 1, w: 38, h: 17, expr: { form: "canonical", k: a, b: 0, c: a }, variable: "x" }] });
  const down = play(field(1), [[JUMP, 9], [NONE, 40]], place(field(1), 150, FLOOR, { ground: true })), up = play(field(-1), [[JUMP, 9], [NONE, 40]], place(field(-1), 150, 8, { ground: true, g: -1 }));
  assert.equal(down.s.y, FLOOR); assert.equal(up.s.y, 8);
  down.path.forEach((p, i) => assert.equal(FLOOR - p.y, up.path[i]!.y - 8));
});

test("bulle : elle emporte exactement de son vecteur, depuis son centre", () => {
  for (const [a, b] of [[4, -1], [-3, 2], [0, 3], [5, -3]] as const) {
    const w = world({ frame: { col: 20, row: 11, unit: 2, show: "both" }, entities: [{ kind: "vector-bubble", id: "m", x: 20, y: 9, vector: { form: "coords", a, b } }] }), s = place(w, 155, 68);
    const { events, path } = play(w, [[NONE, 120]], s), out = events.find((e) => e.type === "bubble-out");
    if (out?.type !== "bubble-out") throw new Error(`(${a} ; ${b}) : jamais sorti`);
    // Arrivée relevée à l'instant de la sortie, au pixel près.
    assert.ok(Math.abs(out.x - (160 + a * 16)) <= 1 && Math.abs(out.y - 0.5 - (72 - b * 16)) <= 1, `(${a} ; ${b}) arrive en (${out.x} ; ${out.y})`);
    assert.ok(path.length > 0);
  }
});

test("bulle : saut ou dash pour partir sans attendre", () => {
  const w = world({ frame: { col: 20, row: 11, unit: 1, show: "both" }, entities: [{ kind: "vector-bubble", id: "m", x: 20, y: 9, vector: { form: "coords", a: 3, b: 0 } }] });
  const wait = (first: [ReturnType<typeof key>, number][]) => { const s = place(w, 156, 67); return play(w, [...first, [NONE, 80]], s).events.length && play(w, [...first, [NONE, 80]], place(w, 156, 67)).path.findIndex((p) => p.x > 170); };
  assert.ok(wait([[NONE, 2], [JUMP, 1]]) < wait([]) - 8);
});

test("reflet : deux fois l'image, retour au départ ; les distances sont gardées", () => {
  const list: Transform[] = [{ type: "axis-x", at: 2 }, { type: "axis-y", at: -1 }, { type: "central", cx: 1, cy: 3 }, { type: "translation", a: 4, b: -2 }, { type: "quarter-turn", cx: 1, cy: 0, direct: true }, { type: "quarter-turn", cx: -2, cy: 1, direct: false }];
  const p = { x: 3.5, y: -2 }, q = { x: -1, y: 4 }, d = (a: typeof p, b: typeof p) => Math.hypot(a.x - b.x, a.y - b.y);
  for (const t of list) {
    assert.deepEqual(image(inverse(t), image(t, p)), p, t.type);
    assert.ok(Math.abs(d(image(t, p), image(t, q)) - d(p, q)) < 1e-9, t.type);
  }
  // À l'écran, y descend : la symétrie d'axe x = 2 garde la hauteur, celle d'axe y = −1 la retourne.
  const at = (mirror: Transform) => imageOf(world({ frame: { col: 20, row: 11, unit: 2, show: "both" }, mirror }), 160, 88);
  assert.deepEqual(at({ type: "axis-x", at: 2 }), { x: 224, y: 88 });
  assert.deepEqual(at({ type: "axis-y", at: -1 }), { x: 160, y: 120 });
  assert.deepEqual(at({ type: "quarter-turn", cx: 1, cy: 0, direct: true }), { x: 176, y: 104 });
});

test("l'image ramasse son éclat, craint son danger, et traverse la roche", () => {
  const base = { frame: { col: 20, row: 11, unit: 1, show: "both" }, mirror: { type: "axis-x", at: 0 } };
  const w = world({ ...base, entities: [{ kind: "shard", id: "e", x: 34.5, y: 17.5, by: "image" }, { kind: "door", id: "p", x: 30, y: 15, w: 1, h: 3, opens: { type: "shards" } }] }), s = spawn(w);
  assert.ok(!isOpen(w, s, w.doors[0]!.e));
  const { events } = play(w, [[RIGHT, 3]], s);
  assert.deepEqual(kinds(events).filter((k) => k !== "land"), ["shard", "door"]);
  const d = world({ ...base, entities: [{ kind: "echo-hazard", id: "z", x: 30, y: 15, w: 2, h: 3 }] });
  const r = play(d, [[RIGHT, 80]]);
  assert.equal(r.s.dead, "echo"); // L'image touche quand 320 − (x + 4) − 4 passe sous 256 : au premier pas après x = 56.
  assert.ok(r.s.x > 56 && r.s.x <= 58, `mort en x = ${r.s.x}`);
});

test("élan : le vol est proportionnel au coefficient", () => {
  const flight = (num: number, den: number) => {
    const w = world({ entities: [{ kind: "launch-strip", id: "p", x: 5, y: 18, w: 6, dir: "right" }, ...(num === den ? [] : [{ kind: "ratio-gate", id: "g", x: 7, y: 14, w: 1, h: 4, ratio: { form: "fraction", num, den } }])] }, {});
    const s = spawn(w);
    let from = 0;
    for (let i = 0; i < 400; i++) {
      const jump = s.x >= 76 || from > 0;
      if (jump && !from) from = s.x;
      play(w, [[jump ? JUMP : i === 0 ? RIGHT : NONE, 1]], s);
      if (from && s.ground && s.x > from + 5) return s.x - from;
    }
    throw new Error("jamais retombé");
  };
  const one = flight(1, 1);
  for (const [n, d] of [[3, 2], [5, 4], [3, 4], [2, 1]] as const) { const f = flight(n, d); assert.ok(Math.abs(f - (one * n) / d) <= 5, `×${n}/${d} : ${f} px au lieu de ${(one * n) / d}`); }
});

test("élan : l'ordre des portes ne compte pas, et +25 % suivi de −20 % ramène à 1", () => {
  const p = { num: 5, den: 4 }, q = { num: 2, den: 3 }, r = { num: 9, den: 10 };
  assert.deepEqual(times(times(p, q), r), times(times(r, p), q));
  const w = world({ entities: [{ kind: "launch-strip", id: "p", x: 5, y: 18, w: 20, dir: "right" }, { kind: "ratio-gate", id: "g", x: 9, y: 14, w: 1, h: 4, ratio: { form: "percent", change: 25 } }, { kind: "ratio-gate", id: "h", x: 14, y: 14, w: 1, h: 4, ratio: { form: "percent", change: -20 } }] });
  const { s, events } = play(w, [[RIGHT, 1], [NONE, 60]]);
  assert.deepEqual(events.flatMap((e) => (e.type === "gate" ? [e.k] : [])), [{ num: 5, den: 4 }, { num: 1, den: 1 }]);
  assert.deepEqual([s.kn, s.kd], [1, 1]);
  assert.equal(ratioLabel({ form: "percent", change: -20 }), "−20 %");
});

test("nombre porté : +4 puis ×2 n'est pas ×2 puis +4, et chaque cristal ne sert qu'une fois", () => {
  const orbs = (first: object, second: object) => world({ charge_start: 3, entities: [{ kind: "charge-orb", id: "u", x: 9, y: 17, op: first, refills: false }, { kind: "charge-orb", id: "v", x: 14, y: 17, op: second, refills: true }, { kind: "door", id: "p", x: 20, y: 15, w: 1, h: 3, opens: { type: "charge", when: { type: "equals", value: 14 } } }] });
  const add = { type: "add", value: 4 }, twice = { type: "multiply", value: 2 }, there = [[RIGHT, 70], [key({ h: -1 }), 60], [RIGHT, 60]] as [ReturnType<typeof key>, number][];
  const good = orbs(add, twice), bad = orbs(twice, add);
  const a = play(good, there), b = play(bad, there);
  assert.equal(a.s.charge, 14); assert.equal(b.s.charge, 10);
  assert.ok(isOpen(good, a.s, good.doors[0]!.e)); assert.ok(!isOpen(bad, b.s, bad.doors[0]!.e));
  assert.equal(kinds(a.events).filter((k) => k === "orb").length, 2);
});

test("arithmétique : les définitions que le jeu applique", () => {
  assert.deepEqual(Array.from({ length: 31 }, (_, n) => n).filter(isPrime), [2, 3, 5, 7, 11, 13, 17, 19, 23, 29]);
  assert.ok(!holds({ type: "prime" }, 1)); assert.ok(holds({ type: "remainder", by: 3, remainder: 2 }, -1));
  for (let n = 1; n <= 36; n++) { assert.equal(holds({ type: "divisor", of: 36 }, n), 36 % n === 0); assert.equal(holds({ type: "square" }, n), [1, 4, 9, 16, 25, 36].includes(n)); assert.equal(gcd(n, 36) * Math.round((n * 36) / gcd(n, 36)), n * 36); }
  assert.equal(physics.fps, 60);
});
