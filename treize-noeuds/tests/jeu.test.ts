// Le mouvement, la corde, les données, la sauvegarde et l'histoire.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { readContent } from "../src/engine/load.ts";
import { readRaw } from "../src/engine/load-node.ts";
import { throwRope } from "../src/engine/physics.ts";
import { Keeper, newSave } from "../src/engine/save.ts";
import type { GameEvent } from "../src/engine/types.ts";
import { setLayout, spawn } from "../src/engine/world.ts";
import { content, fresh, key, NONE, play } from "./outils.ts";
const root = join(import.meta.dirname, ".."), json = (f: string) => JSON.parse(readFileSync(join(root, "src/data", f), "utf8"));

test("le dash part dans les huit directions, et seulement là où on appuie", () => {
  const { world: w } = fresh(), f = w.fires[0]!;
  for (const h of [-1, 0, 1] as const) for (const v of [-1, 0, 1] as const) {
    if (!h && !v) continue; const s = spawn(w, f.x + 40, f.y); s.y -= 60; s.ry = 0; play(w, s, [[NONE, 1]]); const x = s.x, y = s.y;
    play(w, s, [[key({ h, v, dash: true }), 7]]);
    assert.equal(Math.sign(Math.round((s.x - x) / 6)), h, `h ${h} ${v}`); if (v <= 0) assert.equal(Math.sign(Math.round((s.y - y) / 6)), v, `v ${h} ${v}`); else assert.ok(s.y > y + 6);
  }
});
test("le mouvement est déterministe : mêmes touches, même trajet", () => {
  const run = () => { const { world: w } = fresh(), s = spawn(w, w.fires[0]!.x, w.fires[0]!.y); play(w, s, [[key({ h: 1 }), 50], [key({ h: 1, jump: true }), 20], [key({ h: 1, v: -1, dash: true }), 12], [NONE, 40]]); return s; };
  assert.deepEqual(run(), run());
});
test("bonne longueur : le plus petit nombre entier dont le carré suffit", () => {
  for (const r of fresh().world.rings) for (const l of r.layouts) {
    const m = l.marks[l.good]!, q = m.dx ** 2 + m.dy ** 2; assert.ok(l.length ** 2 >= q && (l.length - 1) ** 2 < q, `${r.data.id} ${m.dx} ${m.dy} → ${l.length}`); assert.ok(l.length <= r.data.corde);
    if (r.data.genre === "anneau") assert.equal(l.marks.filter((k) => k.dx ** 2 + k.dy ** 2 <= r.data.corde ** 2).length, 1, "un seul anneau à portée");
  }
});
test("additionner ne marche jamais : ni pour la longueur, ni pour le choix de l'anneau", () => {
  for (const r of fresh().world.rings) for (const l of r.layouts) {
    const m = l.marks[l.good]!; if (r.data.genre === "longueur") assert.notEqual(m.dx + m.dy, l.length, r.data.id);
    else assert.ok(l.marks.some((k, i) => i !== l.good && k.dx + k.dy < m.dx + m.dy), `${r.data.id} : l'anneau au plus petit total doit être un piège`);
  }
});
test("après une erreur, la réponse d'avant ne suffit pas à tout coup : les mesures changent", () => {
  for (const r of fresh().world.rings) if (!("aide" in r.data && r.data.aide === "cercle") && r.layouts.length > 1) assert.ok(r.layouts.every((l, i) => JSON.stringify(l.marks) !== JSON.stringify(r.layouts[(i + 1) % r.layouts.length]!.marks)), r.data.id);
});
test("lancer : trop court, la corde retombe et rien ne bouge ; assez long, elle accroche", () => {
  const { world: w } = fresh(), r = w.rings[0]!, f = w.fires.find((q) => q.ring === 0)!, l = r.layouts[0]!;
  const s = spawn(w, f.x, f.y), before = JSON.stringify(s), e: GameEvent[] = [];
  assert.equal(throwRope(w, s, r, l.good, l.length - 1, e), false); assert.equal(s.rope, -1); assert.equal(JSON.parse(before).x, s.x);
  assert.equal(throwRope(w, s, r, l.good, l.length, e), true); assert.ok(s.rope >= 0);
  setLayout(w, r, r.layouts.length); assert.equal(r.layout, 0, "les dispositions tournent");
});
test("un mètre de trop finit dans les ronces", () => {
  const { world: w } = fresh(), r = w.rings[0]!, f = w.fires.find((q) => q.ring === 0)!, l = r.layouts[0]!, s = spawn(w, f.x, f.y);
  throwRope(w, s, r, l.good, l.length + 1, []); play(w, s, [[NONE, 240]]); assert.ok(s.dead);
});
test("données : tout est lu, et une erreur est dite au lieu d'être avalée", () => {
  const raw = structuredClone(readRaw()); assert.ok(readContent(raw).content); const a = raw as unknown as { physics: { rope: { reach: unknown } } }; a.physics.rope.reach = "loin";
  assert.ok(readContent(raw).problems.length > 0);
});
test("histoire : les scènes ne dépassent pas 13 mètres de corde, et la fin est la dernière étape", () => {
  const scenes = Object.values(content.story.scenes); for (const s of scenes) for (const e of s) if ("corde" in e) assert.ok(e.corde <= 13);
  const ends = scenes.filter((s) => s.some((e) => "fin" in e)); assert.equal(ends.length, 1); assert.ok("fin" in ends[0]!.at(-1)!);
  assert.doesNotMatch(JSON.stringify(json("histoire.json")), /\p{Extended_Pictographic}/u);
});
test("sauvegarde : elle revient telle quelle, et un texte abîmé redonne une partie neuve", () => {
  const box = new Map<string, string>(), store = { getItem: (k: string) => box.get(k) ?? null, setItem: (k: string, v: string) => void box.set(k, v), removeItem: (k: string) => void box.delete(k) };
  const k = new Keeper(store as never, "essai"), s = newSave(); s.fire = "pitons-2"; s.seen.push("depart"); s.flies.push(4); k.save(s); assert.deepEqual(k.load(), s);
  box.set("essai", "{abîmé"); assert.deepEqual(k.load(), newSave());
});
test("images et touches : chaque dessin cité existe, aucune touche ne sert deux fois", () => {
  const art = json("art.json"); for (const list of Object.values(art.layers) as { file: string }[][]) for (const l of list) assert.ok(existsSync(join(root, "public/images", l.file)), l.file);
  for (const who of ["renard", "nour", "ombre"]) for (const p of ["idle", "run", "jump"]) assert.ok(art.sprites[`${who}-${p}`]?.length, `${who}-${p}`);
  const seen = new Set<string>(); for (const a of json("controls.json").actions) for (const c of a.codes) { assert.ok(!seen.has(c), c); seen.add(c); }
});
test("aucun hasard caché dans l'interface", () => { for (const f of ["game.ts", "scene.ts", "ui.ts", "main.ts", "fx.ts", "art.ts"]) assert.ok(!readFileSync(join(root, "src/app", f), "utf8").includes("Math.random"), f); });
