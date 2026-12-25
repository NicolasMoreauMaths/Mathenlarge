import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { loadContent } from "../src/content/load-node.ts";
import { canPlay, intentOf } from "../src/engine/combat.ts";
import type { CombatState } from "../src/engine/combat.ts";
import { guidedRun } from "../src/engine/guide.ts";
import { combatEndTurn, combatPlay } from "../src/engine/run.ts";

const content = loadContent();
const { fight } = content.guide;

describe("premier combat guidé", () => {
  for (const deck of content.decks) for (const outcome of ["correct", "hinted", "wrong"] as const) {
    it(`va au bout de ses étapes (${deck.name}, réponses : ${outcome})`, () => {
      const run = guidedRun(content, { seed: `GUIDE${outcome}`, level: "5e", deck: deck.id });
      const combat = (): CombatState => { assert.equal(run.screen.kind, "combat", "le monstre tombe trop tôt : les étapes ne sont pas finies"); return (run.screen as { combat: CombatState }).combat; };
      const play = (id: string) => {
        const c = combat().hand.find((x) => x.id === id);
        assert.ok(c, `« ${id} » n'est pas dans la main`);
        combatPlay(run, content, c.uid, content.cards[id]!.target === "enemy" ? 1 : undefined, content.cards[id]!.type === "attack" ? outcome : "none");
      };
      assert.deepEqual(combat().hand.map((c) => c.id), fight.hand);
      assert.ok(intentOf(combat(), content, combat().enemies[0]!).damage, "l'étape « ce qu'il prépare » annonce une attaque");
      // les cartes demandées par le guide, dans l'ordre, puis une au choix (la plus forte)
      for (const s of fight.steps) if (s.at?.startsWith("card:")) play(s.at.slice(5));
      play("coup-de-plume");
      assert.ok(!combat().hand.some((c) => canPlay(combat(), content, c.uid).ok), "plus rien à jouer : on montre « Fin du tour »");
      combatEndTurn(run, content);
      assert.equal(combat().turn, 2);
      assert.deepEqual(combat().hand.map((c) => c.id), fight.draw.slice(0, 5));
      for (let t = 0; t < 12 && run.screen.kind === "combat"; t++) {
        for (;;) { const c = run.screen.kind === "combat" && run.screen.combat.hand.find((x) => x.id === "coup-de-plume" && canPlay(combat(), content, x.uid).ok); if (!c) break; play(c.id); }
        if ((run.screen as { kind: string }).kind === "combat") combatEndTurn(run, content);
      }
      assert.equal(run.screen.kind, "reward", "même en se trompant tout le temps, on gagne");
    });
  }
});
