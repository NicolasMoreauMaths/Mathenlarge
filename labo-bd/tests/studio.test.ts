// L'atelier libre, sans navigateur : troupe, script, photos, sauvegarde.
import assert from "node:assert/strict";
import { test } from "node:test";
import { problems } from "../src/engine/blocks/edit.ts";
import { newProfile, readProfile, resetProfile } from "../src/engine/profile.ts";
import { Sandbox } from "../src/engine/sandbox/sandbox.ts";
import { addActor, dropCreation, dropPhoto, movePhoto, newCreation, photoPose, removeActor, saveCreation, setActor, setPhoto, setPhotoActor, studioBlocks, studioScene, takePhoto, troupe } from "../src/engine/studio.ts";
import { LEVELS, type Creation, type PhotoActor } from "../src/schemas/index.ts";
import { errorsAfter } from "./broken.ts";
import { content } from "./kit.ts";

const heroes = content.casting.heroes.map((h) => h.id), me = heroes[0]!, fresh = () => newCreation(content, newProfile(content, 1), me);
const cat = (who = me): PhotoActor => ({ who, outfit: null, costume: "héros", pose: "neutre", x: 0, y: 0, flip: false, bubble: null });
const run = (x: Creation) => new Sandbox(studioScene(content, x, me), x.ast.scripts, { setup: {} }, content.rules).run();

test("la scène de départ se joue avec chaque héros", () => {
  for (const id of heroes) { const x = newCreation(content, newProfile(content, 1), id), box = new Sandbox(studioScene(content, x, id), x.ast.scripts, { setup: {} }, content.rules).run(); assert.equal(box.notice, null, id); assert.equal(box.said.length, 1); }
});
test("chaque décor, chaque personnage et chaque objet peut entrer en scène", () => {
  for (const t of troupe(content, me)) { let x = fresh(); if (!x.actors.some((a) => a.sprite === t.sprite)) x = addActor(content, x, t.sprite, me); assert.ok(x.actors.some((a) => a.sprite === t.sprite), t.sprite); assert.deepEqual(problems({ scene: studioScene(content, x, me), palette: content.palette }, x.ast), []); assert.equal(run(x).notice, null, t.sprite); }
});
test("quatre en scène au plus, jamais deux fois le même, jamais une scène vide", () => {
  let x = fresh(); for (const t of troupe(content, me)) x = addActor(content, x, t.sprite, me); assert.equal(x.actors.length, content.studio.max_actors); assert.equal(new Set(x.actors.map((a) => a.sprite)).size, x.actors.length);
  for (const a of [...x.actors]) x = removeActor(x, a.sprite); assert.equal(x.actors.length, 1);
});
test("faire sortir quelqu'un emporte ses scripts et vide les cases qui parlaient de lui", () => {
  let x = fresh(); const other = x.actors[1]!.sprite;
  x = { ...x, ast: { scripts: [{ id: "a", actor: "hero", hat: { op: "when_flag" }, body: [{ op: "if", args: { condition: { op: "touching", args: { target: other } } }, body: [{ op: "wait", args: { seconds: 1 } }] }] }, { id: "b", actor: other, hat: { op: "when_flag" }, body: [] }] } as unknown as Creation["ast"] };
  assert.deepEqual(problems({ scene: studioScene(content, x, me), palette: content.palette }, x.ast), []);
  const y = removeActor(x, other); assert.equal(y.ast.scripts.length, 1); assert.deepEqual(problems({ scene: studioScene(content, y, me), palette: content.palette }, y.ast), []); assert.equal(y.ast.scripts[0]!.body[0]!.args!.condition, null);
});
test("les blocs suivent la classe choisie, et un bloc déjà posé ne disparaît pas", () => {
  const n = LEVELS.map((level) => studioBlocks(content, { ...fresh(), level }).length); assert.deepEqual([...n].sort((a, b) => a - b), n); assert.equal(n.at(-1), content.studio.blocks.length);
  const x: Creation = { ...fresh(), level: "6e", ast: { scripts: [{ id: "a", actor: "hero", hat: { op: "when_flag" }, body: [{ op: "forever", body: [] }] }] } }; assert.ok(studioBlocks(content, x).includes("forever")); assert.ok(!studioBlocks(content, { ...x, ast: { scripts: [] } }).includes("forever"));
});
test("photos : prendre, retoucher, déplacer, jeter", () => {
  let x = fresh(); for (let i = 0; i < 9; i++) x = takePhoto(content, x, [cat()]); assert.equal(x.photos.length, content.studio.max_photos);
  x = setPhoto(x, 0, { caption: "un" }); x = setPhoto(x, 1, { caption: "deux", framing: "serré" }); x = setPhotoActor(x, 1, 0, { bubble: { text: "Oh", kind: "shout" } }); x = movePhoto(x, 1, 0); assert.deepEqual(x.photos.slice(0, 2).map((p) => p.caption), ["deux", "un"]); assert.equal(x.photos[0]!.actors[0]!.bubble!.text, "Oh"); assert.equal(movePhoto(x, 0, -1), x);
  assert.equal(dropPhoto(x, 0).photos[0]!.caption, "un"); assert.equal(photoPose(true, true, (p) => p === "parle"), "parle"); assert.equal(photoPose(true, false, () => true), "court"); assert.equal(photoPose(false, true, () => false), "neutre");
});
test("sauvegarde : relue telle quelle, rien n'est perdu quand un morceau est abîmé", () => {
  let x = takePhoto(content, setActor(fresh(), "hero", { x: 33 }), [cat("croquis")]), p = saveCreation(newProfile(content, 1), x); x = { ...x, title: "Bis" }; p = saveCreation(p, x); assert.equal(p.creations.length, 1);
  assert.deepEqual(readProfile(content, JSON.parse(JSON.stringify(p)))!.creations, [x]);
  const second = newCreation(content, p, me); assert.notEqual(second.id, x.id); p = saveCreation(p, second);
  const { creations: _, ...old } = p; assert.deepEqual(readProfile(content, old)!.creations, []);
  const hurt = readProfile(content, { ...p, creations: ["?", { ...x, backdrop: "disparu", ast: { scripts: [{ id: "a", actor: "personne", hat: { op: "when_flag" }, body: [] }] } }, second] })!.creations; assert.equal(hurt.length, 2); assert.equal(hurt[0]!.title, "Bis"); assert.equal(hurt[0]!.photos.length, 1); assert.deepEqual(hurt[0]!.ast.scripts, []); assert.equal(hurt[0]!.backdrop, content.studio.start.backdrop);
  assert.equal(resetProfile(content, p, false).creations.length, 2); assert.equal(dropCreation(p, x.id).creations.length, 1);
});
test("le contrôle du contenu voit un bloc, un décor ou une mise en page impossibles", () => {
  assert.match(errorsAfter((b) => { b.studio.blocks[0] = "voler_haut"; }), /bloc inconnu/); assert.match(errorsAfter((b) => { b.studio.start.backdrop = "lune"; }), /décor inconnu/); assert.match(errorsAfter((b) => { b.studio.layouts[2] = [[1]]; }), /1 cases, pas 3/); assert.match(errorsAfter((b) => { b.studio.start.partner = "fantome"; }), /personnage inconnu/);
});
