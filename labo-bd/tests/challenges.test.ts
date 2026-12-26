// Les défis : la scène dérivée, ce qu'elle retire, et ce que le profil en retient.
import assert from "node:assert/strict";
import { test } from "node:test";
import { baseScene, challengeId, challengeScene } from "../src/engine/challenges.ts";
import { siteXp, unlockAchievements } from "../src/engine/achievements.ts";
import { judge, notReady } from "../src/engine/judge.ts";
import { isWon, newProfile, readDraft, readProfile, recordChallenge, saveDraft } from "../src/engine/profile.ts";
import { launch, newSession, withScript, type Session } from "../src/engine/session.ts";
import { countBlocks } from "../src/content/ast-tools.ts";
import { errorsAfter } from "./broken.ts";
import { allScenes, content } from "./kit.ts";

const words = content.rules.challenges, all = allScenes.flatMap((s) => s.challenges.map((c) => ({ s, c, t: challengeScene(s, c, words) })));
const begun = (t: (typeof all)[number]["t"]): Session => { const x = newSession(t, "pixelle", 7); return { ...x, phase: "workshop", investigation: { ...x.investigation, unlocked: true } }; };

test("chaque scène a son défi : faisable, pas déjà gagné, et introuvable avec les blocs retirés", () => {
  for (const s of allScenes) assert.ok(s.challenges.length, s.id);
  for (const { s, c, t } of all) {
    assert.equal(baseScene(t.id), s.id);
    for (const b of c.ban) assert.ok(!t.available_blocks.includes(b), `${t.id} : ${b}`);
    assert.ok(notReady(t.starter_ast) || judge(t, t.starter_ast, content.rules).outcome !== "success", `${t.id} : gagné sans rien faire`);
    assert.equal(judge(t, c.solution_ast, content.rules).outcome, "success", t.id);
  }
});

test("un défi trop long échoue avec sa raison", () => {
  const { t, c } = all.find((x) => x.c.max_blocks === 3)!, long = structuredClone(c.solution_ast); long.scripts[0]!.body.unshift({ op: "wait", args: { seconds: 1 } });
  assert.ok(countBlocks(long) > 3);
  const a = judge(t, long, content.rules); assert.equal(a.outcome, "logic_gap"); assert.match(a.structure[0]!, /trop long : 3 blocs/);
});

test("relever un défi : noté à part, sans toucher au rang, avec ses succès et leur XP", () => {
  let p = newProfile(content, 1); const { t, c, s } = all[0]!, id = challengeId(s, c), session = withScript(begun(t), c.solution_ast);
  p = saveDraft(p, session); assert.ok(readDraft(content, p, t), "le brouillon du défi se relit");
  const r = launch(t, session, content.rules); assert.ok(r.ready && r.summary);
  p = recordChallenge(p, id, r.summary!);
  assert.ok(isWon(p, id)); assert.equal(p.scenes[s.id], undefined); assert.equal(p.arcs[s.arc_id], undefined); assert.equal(p.drafts[id], undefined);
  const again = recordChallenge(p, id, { ...r.summary!, blocks: 9 }).challenges[id]!; assert.deepEqual([again.wins, again.best_blocks], [2, 3]);
  const { profile, unlocked } = unlockAchievements(content, p); assert.deepEqual(unlocked.map((a) => a.id), ["premier-defi"]); assert.equal(siteXp(content, profile)["premier-defi"], 10);
  assert.ok(isWon(readProfile(content, JSON.parse(JSON.stringify(p)))!, id));
});

test("une sauvegarde d'avant les défis se relit sans rien perdre", () => {
  const { challenges: _, ...old } = { ...newProfile(content, 3), achievements: ["premiere-case"] }, p = readProfile(content, old)!;
  assert.deepEqual(p.challenges, {}); assert.deepEqual(p.achievements, ["premiere-case"]);
});

test("le contrôle du contenu voit les défis abîmés", () => {
  type Bank = Parameters<Parameters<typeof errorsAfter>[0]>[0];
  const says = (change: (b: Bank) => void, what: RegExp) => assert.match(errorsAfter(change), what);
  says((b) => { b.scene("6e-02").challenges[0].ban = ["repeat", "wait"]; }, /la scène ne le propose pas/);
  says((b) => { b.scene("6e-02").challenges[0].solution_ast.scripts[0].body.pop(); }, /la solution ne réussit pas/);
  says((b) => { const s = b.scene("4e-04"); delete s.challenges[0].cases; }, /l'ancienne solution réussit déjà|la solution ne réussit pas/);
  says((b) => { delete b.scene("6e-03").challenges[0].seconds; }, /chrono/);
  says((b) => { b.scene("6e-04").challenges[0].patch = { zones: { mars: { x: 1 } } }; }, /zone absente/);
});
