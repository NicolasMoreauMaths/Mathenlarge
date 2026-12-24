import assert from "node:assert/strict";
import { test } from "node:test";
import { averageFriends } from "../src/content/capsules.ts";
import { bestFriendFor, friendGauge, friendLevel, give, GOLD, lookOf, ownsLook, spareCount, spares, wearLook } from "../src/engine/friendship.ts";
import { configFrom, newProfile, readProfile, resetProfile, reward } from "../src/engine/profile.ts";
import type { Profile } from "../src/engine/profile.ts";
import { content } from "./bot.ts";

const { friendship: rules } = content.rules, TOP = rules.levels.length, ALL = rules.levels.at(-1)!.points;
const tata = content.characters[0]!, item = (id: string) => content.collectibles.find((c) => c.id === id)!;
const loved = tata.friend.loves[0]!, liked = content.collectibles.find((c) => tata.friend.likes.includes(c.category) && !tata.friend.loves.includes(c.id))!;
const plain = content.collectibles.find((c) => !c.won_by && !tata.friend.likes.includes(c.category) && !tata.friend.loves.includes(c.id))!;
const fresh = (over: Partial<Profile> = {}): Profile => ({ ...newProfile(content, 1), ...over });
const reload = (p: unknown) => readProfile(content, JSON.parse(JSON.stringify(p)), 1)!;

test("on n'offre que des doubles : le premier exemplaire et les trophées restent au musée", () => {
  const trophy = content.collectibles.find((c) => c.won_by)!;
  const p = fresh({ collection: { [loved]: 1, [liked.id]: 3, [trophy.id]: 4 } });
  assert.deepEqual(spares(content, p).map((x) => [x.item.id, x.n]), [[liked.id, 2]]);
  assert.equal(give(content, p, tata.id, loved), null);
  assert.equal(give(content, p, tata.id, trophy.id), null);
  assert.equal(give(content, p, "personne", liked.id), null);
  let q = p;
  for (let g = give(content, q, tata.id, liked.id); g; g = give(content, q, tata.id, liked.id)) q = g.profile;
  assert.equal(q.collection[liked.id], 1);
  assert.equal(spareCount(content, q), 0);
  assert.equal(p.collection[liked.id], 3, "le profil de départ ne change pas");
});

test("un coup de cœur compte plus qu'un cadeau aimé, et lui plus qu'un autre", () => {
  const p = fresh({ collection: { [loved]: 2, [liked.id]: 2, [plain.id]: 2 } });
  const [a, b, c] = [loved, liked.id, plain.id].map((id) => give(content, p, tata.id, id)!);
  assert.deepEqual([a!.taste, b!.taste, c!.taste], ["love", "like", "plain"]);
  assert.equal(a!.points, rules.gift_points[item(loved).rarity] * rules.taste_mult.love);
  assert.equal(b!.points, rules.gift_points[liked.rarity] * rules.taste_mult.like);
  assert.equal(c!.points, rules.gift_points[plain.rarity]);
});

test("l'amitié monte niveau par niveau, puis plus aucun cadeau n'est pris", () => {
  let p = fresh({ collection: { [plain.id]: 200 } });
  const reached: number[] = [];
  for (let g = give(content, p, tata.id, plain.id); g; g = give(content, p, tata.id, plain.id)) { p = g.profile; if (g.reached) reached.push(g.reached); }
  assert.deepEqual(reached, rules.levels.map((_, i) => i + 1));
  assert.deepEqual([friendLevel(content, p, tata.id), friendGauge(content, p, tata.id).goal], [TOP, null]);
  assert.ok(p.collection[plain.id]! > 1, "les doubles qui restent sont pour les autres");
});

test("niveau 3 : l'avatar du personnage ; les succès d'amitié tombent une fois", () => {
  const own = content.avatars.find((a) => a.condition?.type === "friend_of" && a.condition.character_id === tata.id)!;
  const p = fresh({ friendship: { [tata.id]: rules.levels[2]!.points }, gifts: { [`${tata.id}:${loved}`]: 1 } }), r = reward(content, p);
  assert.ok(r.avatars.includes(own));
  assert.deepEqual(r.unlocked.map((a) => a.condition.type), ["gifts"]);
  const all = reward(content, { ...r.profile, friendship: Object.fromEntries(content.characters.map((c) => [c.id, ALL])) });
  assert.equal(all.unlocked.filter((a) => a.condition.type === "friends").length, 2);
  assert.deepEqual(reward(content, all.profile).unlocked, []);
});

test("tenues : gagnées avec l'amitié, elles cohabitent avec l'or", () => {
  const [first, last] = tata.friend.outfits, id = tata.id;
  const p = fresh({ friendship: { [id]: rules.levels[first!.level - 1]!.points }, gold: [id] });
  assert.equal(lookOf(content, p, id), GOLD);
  assert.ok(ownsLook(content, p, id, first!.id) && !ownsLook(content, p, id, last!.id));
  assert.equal(wearLook(content, p, id, last!.id), p, "pas encore gagnée");
  const dressed = wearLook(content, p, id, first!.id);
  assert.equal(lookOf(content, reload(dressed), id), first!.id);
  const bare = wearLook(content, dressed, id, "");
  assert.equal(lookOf(content, bare, id), "");
  assert.equal(lookOf(content, wearLook(content, bare, id, GOLD), id), GOLD);
  // Sans l'or, revenir à la tenue d'origine ne range rien d'avance.
  assert.deepEqual(wearLook(content, { ...p, gold: [] }, id, "").gold_off, []);
});

test("une sauvegarde d'avant l'amitié se relit, et ses doubles sont bons à offrir", () => {
  const old = JSON.parse(JSON.stringify(fresh({ tokens: 12, points: 45, collection: { [liked.id]: 3 }, gold: [tata.id] })));
  for (const k of ["friendship", "gifts", "outfits"]) delete old[k];
  const p = reload(old);
  assert.deepEqual([p.tokens, p.points, p.friendship, p.gifts, p.outfits, spareCount(content, p), lookOf(content, p, tata.id)], [12, 45, {}, {}, {}, 2, GOLD]);
  assert.equal(give(content, p, tata.id, liked.id)!.profile.points, 45, "offrir ne reprend pas les points du double");
});

test("aucun avantage en jeu : l'amitié ne change rien à la partie lancée", () => {
  const run = { mode: "story", target: { kind: "character", id: tata.id }, seed: "a", modifiers: [], level: "6e", difficulty: content.rules.difficulties[0]!.id } as const;
  assert.deepEqual(configFrom(fresh({ friendship: { [tata.id]: ALL } }), { ...run, modifiers: [] }), configFrom(fresh(), { ...run, modifiers: [] }));
});

test("recommencer : la collection gardée garde l'amitié, tout effacer l'efface", () => {
  const p = reward(content, fresh({ friendship: { [tata.id]: ALL }, gifts: { [`${tata.id}:${loved}`]: 2 }, outfits: { [tata.id]: tata.friend.outfits[0]!.id } })).profile;
  const kept = resetProfile(content, p, true, 2), gone = resetProfile(content, p, false, 2);
  assert.deepEqual([kept.friendship, kept.gifts, kept.outfits], [p.friendship, p.gifts, p.outfits]);
  assert.deepEqual(reward(content, kept).unlocked, [], "aucun succès payé deux fois");
  assert.deepEqual([gone.friendship, gone.gifts, gone.outfits], [{}, {}, {}]);
});

test("le jeu propose un ami qui aime ce bibelot, sans souffler les coups de cœur", () => {
  const p = fresh();
  assert.ok(content.characters.find((c) => c.id === bestFriendFor(content, p, liked))!.friend.likes.includes(liked.category));
  const secret = item(loved), fan = bestFriendFor(content, p, secret);
  assert.notEqual(fan, tata.id);
  assert.equal(bestFriendFor(content, { ...p, gifts: { [`${tata.id}:${loved}`]: 1 } }, secret), tata.id);
  assert.equal(bestFriendFor(content, { ...p, friendship: Object.fromEntries(content.characters.map((c) => [c.id, ALL])) }, liked), null);
});

test("devenir l'ami de tout le monde demande à peu près autant de capsules que finir la collection", () => {
  const n = averageFriends(content.collectibles.filter((c) => !c.won_by), content.characters, content.rules, 100);
  assert.ok(n > 80 && n <= rules.max_average_capsules, `${n.toFixed(0)} capsules`);
  console.log(`amitiés au sommet : ${n.toFixed(0)} capsules`);
});
