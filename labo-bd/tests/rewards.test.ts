// Le vestiaire : gagner, porter, garder.
import assert from "node:assert/strict";
import { test } from "node:test";
import { outfitPoses } from "../src/content/look.ts";
import { newProfile, readProfile, resetProfile, type Profile } from "../src/engine/profile.ts";
import { allRewards, owns, rewardKey, rewardProgress, unlockRewards, wear, worn } from "../src/engine/rewards.ts";
import { SceneRecord } from "../src/schemas/index.ts";
import { errorsAfter } from "./broken.ts";
import { allScenes, content } from "./kit.ts";

const fresh = () => newProfile(content, 5);
const played = (n: number, more: object = {}): Profile => ({ ...fresh(), scenes: Object.fromEntries(allScenes.slice(0, n).map((s) => [s.id, SceneRecord.parse({ done: true, best_points: 100, ...more })])) });

test("rien n'est offert d'avance, et tout peut se gagner", () => {
  assert.deepEqual(unlockRewards(content, fresh()).unlocked, []);
  for (const r of allRewards(content)) { const { value, goal } = rewardProgress(content, fresh(), r); assert.ok(value === 0 && goal > 0, r.item.id); }
});
test("un élève qui ne fait que l'album de sa classe peut tout gagner", () => {
  for (const arc of content.arcs) {
    const p: Profile = { ...fresh(), scenes: Object.fromEntries(arc.scenes.map((s) => [s.id, SceneRecord.parse({ done: true, best_points: 100, first_try: true, at_par: true, was_blocked: true, lock_first_try: true })])),
      arcs: { [arc.id]: { run: {}, best_points: 100, finished: 1 } }, challenges: Object.fromEntries(arc.scenes.flatMap((s) => s.challenges.map((c) => [`${s.id}~${c.id}`, { wins: 1, fails: 0, best_blocks: 4 }]))) };
    const missing = allRewards(content).filter((r) => !unlockRewards(content, p).profile.rewards.includes(rewardKey(r.slot, r.item.id))).map((r) => r.item.id);
    assert.deepEqual(missing, [], arc.level);
  }
});
test("gagner, porter, ranger ; on ne porte pas ce qu'on n'a pas", () => {
  const { profile: p, unlocked } = unlockRewards(content, played(3));
  assert.ok(unlocked.some((r) => r.slot === "outfit" && r.item.id === "givre")); assert.equal(unlockRewards(content, p).unlocked.length, 0);
  assert.equal(wear(p, "outfit", "or"), p); assert.ok(!owns(p, "outfit", "or"));
  const dressed = wear(wear(p, "outfit", "givre"), "trail", "etoiles"); assert.equal(worn(content, dressed).outfit?.id, "givre"); assert.equal(worn(content, dressed).trail?.id, "etoiles"); assert.equal(worn(content, dressed).shout, null);
  assert.equal(worn(content, wear(dressed, "outfit", null)).outfit, null);
  assert.equal(worn(content, { ...dressed, gear: { ...dressed.gear, outfit: "tenue-disparue" } }).outfit, null);
});
test("sauvegarde : relue telle quelle, abîmée sans casse, et d'avant le vestiaire", () => {
  const p = wear(unlockRewards(content, played(3)).profile, "outfit", "givre");
  assert.deepEqual(readProfile(content, JSON.parse(JSON.stringify(p))), p);
  const { rewards: _, gear: __, ...old } = p, back = readProfile(content, old)!; assert.deepEqual([back.rewards, back.gear], [[], { outfit: null, trail: null, shout: null }]); assert.deepEqual(back.scenes, p.scenes);
  assert.deepEqual(readProfile(content, { ...p, gear: 12, rewards: "x" })!.scenes, p.scenes);
  assert.deepEqual(resetProfile(content, p, true).gear, p.gear); assert.deepEqual(resetProfile(content, p, false).rewards, []);
});
test("chaque tenue a les mêmes attitudes que le costume d'origine", () => {
  const { panels, stage } = outfitPoses(content); assert.equal(stage.length, content.casting.heroes.length * 6); assert.ok(panels.length >= content.casting.heroes.length * 8);
});
test("le contrôle du contenu voit une récompense impossible ou en double", () => {
  assert.match(errorsAfter((b) => { b.rewards.outfits[0].condition.count = 99; }), /impossible à obtenir/);
  assert.match(errorsAfter((b) => { b.rewards.trails[1].id = b.rewards.trails[0].id; }), /en double/);
  assert.match(errorsAfter((b) => { b.rewards.outfits[0].dye.ramp = ["#FFF"]; }), /couleur attendue|ramp/);
});
