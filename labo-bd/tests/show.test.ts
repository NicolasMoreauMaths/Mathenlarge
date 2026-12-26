// Les ratés de dessin animé, le bloc en cause et l'ouverture.
import assert from "node:assert/strict";
import { test } from "node:test";
import { culprit, playCase } from "../src/engine/judge.ts";
import { openingScene } from "../src/engine/opening.ts";
import { Sandbox } from "../src/engine/sandbox/sandbox.ts";
import { errorsAfter } from "./broken.ts";
import { allScenes, ast, bare, content, flag, glide, move, say, send, wait } from "./kit.ts";

test("chaque piège et chaque blocage a son raté, et chaque scène en a pour les simples erreurs", () => {
  const ids = new Set(content.gags.map((g) => g.id));
  for (const s of allScenes) {
    assert.ok(s.gags.length >= 2, `${s.id} : un seul raté, il lasserait vite`);
    const used = [...s.gags, ...s.stage.zones.flatMap((z) => (z.hazard ? [z.gag ?? "?"] : [])), ...s.stage.reactions.flatMap((r) => r.do.flatMap((e) => (e.type === "block" ? [e.gag] : [])))];
    for (const id of used) assert.ok(ids.has(id), `${s.id} : ${id}`);
  }
});

test("bloc en cause : le dernier joué avant l'accident, pas le premier ni le suivant", () => {
  const s = bare((x) => { x.stage.zones = [{ id: "mare", name: "Mare", kind: "ink", x: 200, y: 0, w: 60, h: 60, state: "on", hazard: true, blocked_text: "Plouf.", gag: "encre" } as never]; });
  const script = flag("hero", move(20), glide(1, 200, 0), say("trop tard")), c = playCase(s, ast(script), s.validation_rules.cases[0]!, content.rules);
  const fall = c.events.find((e) => e.type === "blocked");
  assert.equal(fall?.type === "blocked" && fall.gag, "encre");
  assert.equal(culprit(c, ast(script)), `${script.id}/1`);
});

test("bloc en cause : rien à montrer du doigt quand rien n'a été arrêté", () => {
  const s = bare(), script = flag("hero", move(10));
  assert.equal(culprit(playCase(s, ast(script), s.validation_rules.cases[0]!, content.rules), ast(script)), null);
});

test("bloc en cause : jamais dans le script verrouillé d'un complice", () => {
  const s = bare((x) => { x.stage.reactions = [{ id: "non", when: { type: "message", message: "PONG" }, do: [{ type: "block", text: "Raté.", gag: "enclume" }] } as never]; });
  const mine = flag("hero", move(10), wait(3)), ally = { ...flag("ami", wait(1), send("PONG")), locked: true as const }, all = ast(mine, ally);
  assert.equal(culprit(playCase(s, all, s.validation_rules.cases[0]!, content.rules), all)?.split("/")[0], mine.id);
});

test("ouverture : le script prêt va au bout et tout explose", () => {
  const o = content.opening, box = new Sandbox(openingScene(o), o.script.scripts, { setup: o.setup }, content.rules).run();
  assert.equal(box.notice, null);
  assert.ok(box.events.some((e) => e.type === "onomatopoeia" && e.text === o.boom.text));
});

test("le contrôle du contenu voit les ratés et l'ouverture abîmés", () => {
  type Bank = Parameters<Parameters<typeof errorsAfter>[0]>[0];
  const says = (change: (b: Bank) => void, what: RegExp) => assert.match(errorsAfter(change), what);
  says((b) => { b.scene("6e-01").gags = ["inconnu"]; }, /raté inconnu/);
  says((b) => { b.gags.gags[0].props[0].image = "piano"; }, /accessoire sans dessin/);
  says((b) => { b.gags.gags.push(b.gags.gags[0]); }, /identifiant en double/);
  says((b) => { delete b.scene("6e-02").stage.zones.find((z: { hazard: boolean }) => z.hazard).gag; }, /gag/);
  says((b) => { b.opening.script.scripts[0].body.splice(4, 1); }, /devrait finir par/);
  says((b) => { b.opening.stage.backdrop = "lune"; }, /décor inconnu/);
});
