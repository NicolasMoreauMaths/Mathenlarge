// Le mouvement : collisions, tolérances (coyote, mémoire d'appui, coins), dash, murs, déterminisme.
import assert from "node:assert/strict";
import { test } from "node:test";
import { blocked } from "../src/engine/collide.ts";
import { stepPhysics } from "../src/engine/stepPhysics.ts";
import type { Input } from "../src/engine/types.ts";
import { spawn } from "../src/engine/world.ts";
import { FLOOR, JUMP, key, kinds, LEFT, NONE, physics, place, play, RIGHT, world } from "./outils.ts";

test("le temps attend le premier geste, et une touche déjà tenue n'en est pas un", () => {
  const w = world(), s = { ...spawn(w), jump_held: true };
  play(w, [[NONE, 50], [key({ v: 1 }), 20]], s);
  assert.equal(s.t, 0);
  const held = { ...spawn(w), jump_held: true };
  play(w, [[JUMP, 40]], held);
  assert.equal(held.t, 0);
  play(w, [[NONE, 1], [JUMP, 1]], held);
  assert.equal(held.t, 1);
});

test("stepPhysics ne touche pas à l'état reçu, et rend toujours le même résultat", () => {
  const w = world({ entities: [{ kind: "refill", id: "r", x: 9, y: 16 }] }), s = place(w, 60, FLOOR, { vx: 90, dashes: 0 }), before = structuredClone(s);
  const a = stepPhysics(w, s, RIGHT), b = stepPhysics(w, s, RIGHT);
  assert.deepEqual(s, before);
  assert.deepEqual(a, b);
  assert.notDeepEqual(a, s);
});

test("collisions : jamais dans la roche, même à toute vitesse", () => {
  // Touches désordonnées mais toujours les mêmes, dans une salle pleine d'obstacles.
  const w = world({ entities: [{ kind: "block", id: "b", x: 20, y: 12, w: 1, h: 3 }, { kind: "spring", id: "s", x: 12, y: 17, dir: "up", power: "high" }] }, { cells: [[10, 14, "#"], [15, 17, "#"], [15, 16, "#"], [25, 13, "#"], [26, 13, "="], [27, 13, "="]], rules: { infinite_dash: true } });
  let s = spawn(w), n = 12345;
  for (let i = 0; i < 6000; i++) {
    if (i % 7 === 0) n = (Math.imul(n, 1103515245) + 12345) >>> 0;
    s = stepPhysics(w, s, key({ h: (((n >> 8) % 3) - 1) as Input["h"], v: (((n >> 12) % 3) - 1) as Input["v"], jump: (n >> 16) % 2 === 1, dash: (n >> 18) % 3 === 0 }));
    if (s.out) { s = spawn(w); continue; }
    assert.ok(!s.dead);
    assert.ok(!blocked(w, s, s.x, s.y), `dans un mur à l'image ${i} (${s.x} ; ${s.y})`);
    assert.ok(Number.isInteger(s.x) && Number.isInteger(s.y));
  }
});

test("saut : plus on appuie, plus on monte, et on retombe exactement au sol", () => {
  const top = (hold: number) => { const { path, s } = play(world(), [[JUMP, hold], [NONE, 60]]); assert.equal(s.y, FLOOR); return FLOOR - Math.min(...path.map((p) => p.y)); };
  const small = top(1), middle = top(6), big = top(20);
  assert.ok(small < middle && middle < big, `${small} ${middle} ${big}`);
  assert.ok(big >= 24 && big <= 32, `saut plein de ${big} px : les salles comptent sur 3 à 4 tuiles`);
});

test("coyote : on peut encore sauter quelques images après le bord, pas plus", () => {
  // Trou à partir de la colonne 10 (x = 80).
  const jumpAfter = (delay: number) => {
    const w = world({}, { hole: [10, 30] }), s = spawn(w);
    let left = 0;
    for (let i = 1; i < 200 && left === 0; i++) { play(w, [[RIGHT, 1]], s); if (!s.ground) left = i; }
    // On rejoue en appuyant à la « delay »-ième image dans le vide.
    Object.assign(s, spawn(w));
    const { events } = play(w, [[RIGHT, left + delay - 2], [key({ h: 1, jump: true }), 1]], s);
    return kinds(events).includes("jump");
  };
  const last = physics.jump.coyote_frames;
  assert.ok(jumpAfter(1) && jumpAfter(last));
  assert.ok(!jumpAfter(last + 1) && !jumpAfter(last + 6));
});

test("mémoire d'appui : un saut demandé juste avant de toucher le sol part à l'atterrissage", () => {
  const early = (frames: number) => {
    const w = world(), fall = () => place(w, 100, FLOOR - 30, { vy: 100 });
    const landing = play(w, [[NONE, 60]], fall()).path.findIndex((p) => p.y === FLOOR);
    const { events } = play(w, [[NONE, landing + 1 - frames], [JUMP, 1], [NONE, frames + 4]], fall());
    return kinds(events).includes("jump");
  };
  assert.ok(early(1) && early(physics.jump.buffer_frames));
  assert.ok(!early(physics.jump.buffer_frames + 1));
});

test("dash : même longueur dans les quatre directions droites, une seule fois en l'air, rechargé au sol", () => {
  const w = world(), run = (h: Input["h"], v: Input["v"]) => { const s = place(w, 150, 70); play(w, [[key({ h, v, dash: true }), physics.dash.frames]], s); return { dx: s.x - 150, dy: s.y - 70 }; };
  const r = run(1, 0), l = run(-1, 0), u = run(0, -1), d = run(0, 1);
  assert.equal(r.dx, -l.dx); assert.equal(r.dy, 0); assert.equal(d.dy, r.dx);
  // Vers le haut, la dernière image est un peu freinée.
  assert.ok(r.dx + u.dy >= 0 && r.dx + u.dy <= 1);
  const diagonal = run(1, -1);
  assert.ok(Math.abs(diagonal.dx + diagonal.dy) <= 1);
  assert.ok(Math.abs(Math.hypot(diagonal.dx, diagonal.dy) - r.dx) <= 1.5);
  const s = place(w, 150, 60);
  assert.equal(kinds(play(w, [[key({ h: 1, dash: true }), 1], [NONE, 13], [key({ h: 1, dash: true }), 1]], s).events).filter((e) => e === "dash").length, 1);
  play(w, [[NONE, 80]], s);
  assert.equal(s.y, FLOOR); assert.equal(s.dashes, 1);
});

test("saut sorti d'un dash au sol : la vitesse est gardée", () => {
  const s = spawn(world());
  const { events } = play(world(), [[key({ h: 1, dash: true }), 4], [key({ h: 1, jump: true }), 1]], s);
  assert.ok(kinds(events).includes("jump"));
  assert.ok(s.vx >= physics.dash.jump_out_speed * 0.95);
  play(world(), [[key({ h: 1, jump: true }), 8]], s);
  assert.ok(s.vx > physics.run.max_speed * 1.5, `vitesse ${s.vx}`);
});

test("mur : on glisse doucement, et le saut repousse du bon côté", () => {
  const w = world({}, { cells: Array.from({ length: 12 }, (_, i) => [20, 4 + i, "#"] as [number, number, string]) }), s = place(w, 152, 60, { vy: 60 });
  play(w, [[RIGHT, 12]], s);
  assert.equal(s.x, 152); assert.ok(s.vy < physics.wall.slide_speed * 2, `glisse à ${s.vy}`);
  const { events } = play(w, [[key({ h: 1, jump: true }), 1]], s);
  assert.deepEqual(kinds(events), ["wall-jump"]);
  assert.equal(s.vx, -physics.wall.jump_push);
  play(w, [[key({ h: 1, jump: true }), 6]], s);
  assert.ok(s.x < 142, "on s'écarte du mur même en poussant vers lui");
});

test("coins : un saut qui accroche de peu un plafond se décale au lieu de s'arrêter", () => {
  const up = (x: number) => { const w = world({}, { cells: [[20, 14, "#"], [21, 14, "#"]] }), s = place(w, x, FLOOR, { ground: true }); return Math.min(...play(w, [[JUMP, 16]], s).path.map((p) => p.y)); };
  const free = up(100), nudge = physics.corner_correction.jump_px;
  assert.equal(up(160 - 8 + nudge), free, "dépasse de 4 px : corrigé");
  assert.ok(up(160 - 8 + nudge + 1) > free, "dépasse de 5 px : la tête cogne");
});

test("passerelle : traversée par en dessous, solide par en dessus", () => {
  const w = world({}, { cells: [[12, 15, "="], [13, 15, "="]] }), s = place(w, 100, FLOOR, { ground: true });
  play(w, [[JUMP, 14], [NONE, 60]], s);
  assert.equal(s.y, 15 * 8 - 11); assert.ok(s.ground);
});

test("pics : mortels en arrivant dessus, pas en s'en éloignant ; la tolérance du profil les raccourcit", () => {
  const cells: [number, number, string][] = [[12, 17, "^"]];
  const fall = (r = {}) => play(world({}, { cells, rules: r }), [[NONE, 40]], place(world(), 96, 100)).s;
  assert.equal(fall().dead, "spikes");
  assert.equal(fall({ invulnerable: true }).dead, null);
  const rise = place(world(), 96, 131, { vy: -200 });
  play(world({}, { cells }), [[NONE, 1]], rise);
  assert.equal(rise.dead, null);
});

test("chute hors de l'écran, et état figé après la mort", () => {
  const w = world({}, { hole: [8, 30] }), { s, events } = play(w, [[RIGHT, 200]]);
  assert.equal(s.dead, "fall");
  assert.equal(events.filter((e) => e.type === "death").length, 1);
  const t = s.t; play(w, [[RIGHT, 5]], s); assert.equal(s.t, t);
});

test("ressort, recharge et dalle qui s'effrite", () => {
  const w = world({ entities: [{ kind: "spring", id: "s", x: 12, y: 17, dir: "up", power: "normal" }] }), s = place(w, 96, 100, { dashes: 0 });
  const a = play(w, [[NONE, 60]], s);
  assert.ok(kinds(a.events).includes("spring")); assert.equal(Math.max(s.dashes), 1);
  assert.ok(Math.min(...a.path.map((p) => p.y)) < 90, "le ressort monte plus haut que le point de chute");
  const r = world({ entities: [{ kind: "refill", id: "r", x: 12.5, y: 10 }] }), q = place(r, 96, 70, { dashes: 0 });
  assert.ok(kinds(play(r, [[NONE, 10]], q).events).includes("refill")); assert.equal(q.dashes, 1);
  const c = world({ entities: [{ kind: "crumble", id: "d", x: 12, y: 12, w: 2, h: 1 }] }), z = place(c, 98, 85, { vy: 10 });
  play(c, [[NONE, 5]], z); assert.equal(z.y, 85);
  play(c, [[NONE, physics.crumble.delay_frames + 6]], z); assert.ok(z.y > 86, "la dalle a lâché");
});

test("gauche et droite se valent au pixel près", () => {
  const w = world(), go = (h: 1 | -1) => play(w, [[key({ h, jump: true }), 9], [key({ h }), 6], [key({ h, dash: true }), 10], [key({ h }), 20]], place(w, 150, FLOOR, { ground: true })).path;
  const r = go(1), l = go(-1);
  r.forEach((p, i) => { assert.equal(p.x - 150, 150 - l[i]!.x); assert.equal(p.y, l[i]!.y); });
  assert.ok(LEFT.h === -1);
});

// ── S'agripper ─────────────────────────────────────────────────────────────────
const GRAB = key({ grab: true }), UP = key({ grab: true, v: -1 }), DOWN = key({ grab: true, v: 1 });
/** Un mur de 8 cases en colonne 20, dont le haut est en ligne 6. Le grimpeur est à sa gauche. */
const cliff = () => world({ entities: [{ kind: "block", id: "b", x: 20, y: 6, w: 3, h: 8 }] });

test("prise : on tient au mur sans glisser, on monte, on descend ; lâcher fait tomber", () => {
  const w = cliff(), s = place(w, 151, 90, { face: 1 });
  const { events } = play(w, [[GRAB, 40]], s);
  assert.deepEqual(kinds(events), ["grab"]); assert.equal(s.x, 152); assert.equal(s.y, 90); assert.equal(s.grip, 1);
  play(w, [[UP, 20]], s); assert.equal(s.y, 90 - 15);
  play(w, [[DOWN, 15]], s); assert.equal(s.y, 90 - 15 + 20);
  const y = s.y; play(w, [[NONE, 20]], s); assert.ok(s.y > y + 8); assert.equal(s.grip, 0);
});

test("endurance : elle s'use, monter coûte le double, on finit par lâcher, et le sol rend tout", () => {
  const w = cliff(), max = physics.climb.stamina, s = place(w, 152, 90, { face: 1 });
  play(w, [[GRAB, 10]], s); assert.equal(s.stamina, max - 10);
  play(w, [[UP, 5]], s); assert.equal(s.stamina, max - 20);
  const { events } = play(w, [[GRAB, max]], s);
  assert.ok(kinds(events).includes("tired")); assert.equal(s.grip, 0);
  play(w, [[NONE, 90]], s); assert.ok(s.ground); assert.equal(s.stamina, max);
});

test("prise : en haut du mur, on passe le rebord tout seul", () => {
  const w = cliff(), s = place(w, 152, 60, { face: 1 });
  play(w, [[UP, 50], [NONE, 30]], s);
  assert.ok(s.x > 156 && s.ground, `arrivé en (${s.x} ; ${s.y})`); assert.equal(s.y, 6 * 8 - 11);
});

test("saut depuis la prise : le long du mur il coûte cher, vers l'extérieur c'est un saut de mur", () => {
  const w = cliff(), a = place(w, 152, 100, { face: 1 }), b = place(w, 152, 100, { face: 1 });
  const up = play(w, [[GRAB, 3], [key({ grab: true, jump: true }), 12]], a);
  assert.ok(kinds(up.events).includes("climb-jump")); assert.ok(a.y < 85); assert.equal(a.x, 152); assert.equal(a.stamina, physics.climb.stamina - 3 - physics.climb.jump_cost);
  const out = play(w, [[GRAB, 3], [key({ grab: true, jump: true, h: -1 }), 6]], b);
  assert.ok(kinds(out.events).includes("wall-jump")); assert.ok(b.x < 145);
});

test("prise : elle ne coupe pas la montée d'un saut, et marche aussi la tête en bas", () => {
  const w = cliff(), s = place(w, 152, 100, { face: 1, vy: -100 });
  play(w, [[GRAB, 2]], s); assert.equal(s.grip, 0);
  const flat = world({ entities: [{ kind: "block", id: "b", x: 20, y: 4, w: 3, h: 10 }, { kind: "sign-field", id: "f", x: 1, y: 1, w: 38, h: 17, variable: "x", expr: { form: "canonical", k: -1, b: 0, c: -1 } }], frame: { col: 20, row: 11, unit: 2, show: "x" } });
  const u = place(flat, 152, 60, { face: 1, g: -1 });
  play(flat, [[GRAB, 5]], u); assert.equal(u.grip, 1); const y = u.y;
  play(flat, [[key({ grab: true, v: 1 }), 8]], u); assert.ok(u.y > y, "monter, c'est s'éloigner du sol où l'on tombe");
});
