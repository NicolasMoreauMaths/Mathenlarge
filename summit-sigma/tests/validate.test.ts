// Le validateur doit accepter les vraies données, et attraper chaque faute que l'on y glisse exprès.

import assert from "node:assert/strict";
import { test } from "node:test";
import { readRawContent } from "../src/content/load-node.ts";
import { contrast, reachableCharges, reachableRatios, validateContent } from "../src/content/validate.ts";

const good = readRawContent();
type Any = any;
/** Copie des données, avec une faute. */
const broken = (spoil: (d: { ch: Any[]; berries: Any[]; wins: Any[]; physics: Any; room: (id: string) => Any; obj: (room: string, id: string) => Any; robot: Any; audio: Any }) => void) => {
  const raw = structuredClone(good), ch = raw.chapters.map((c) => c.data) as Any[];
  const room = (id: string) => ch.flatMap((c) => c.faces.flatMap((f: Any) => f.rooms)).find((r) => r.id === id);
  spoil({ ch, berries: (raw.collectibles as Any).collectibles, wins: (raw.achievements as Any).achievements, physics: raw.physics, room, obj: (r, id) => room(r).entities.find((e: Any) => e.id === id), robot: raw.robot, audio: raw.audio });
  return validateContent(raw).issues.filter((i) => i.level === "error").map((i) => `${i.where} : ${i.message}`);
};
const caught = (name: string, spoil: Parameters<typeof broken>[0], expected: RegExp) => test(`faute : ${name}`, () => {
  const list = broken(spoil);
  assert.ok(list.some((m) => expected.test(m)), `aucun message ne correspond à ${expected} :\n${list.slice(0, 8).join("\n") || "(aucune erreur)"}`);
});
const row = (r: Any, y: number, x: number, c: string) => { r.map[y] = r.map[y].slice(0, x) + c + r.map[y].slice(x + 1); };

test("les vraies données sont valides", () => assert.deepEqual(validateContent(good).issues.filter((i) => i.level === "error"), []));

caught("identifiant de salle en double", (d) => { d.room("c1-a2").id = "c1-a1"; }, /salle en double/);
caught("champ inconnu", (d) => { d.room("c1-a2").bonus = 1; }, /bonus|Unrecognized/);
caught("ligne de carte trop courte", (d) => { d.room("c1-a2").map[3] = "###"; }, /40 caractères/);
caught("deux départs", (d) => { row(d.room("c1-a1"), 16, 5, "S"); }, /2 départs/);
caught("départ dans le vide", (d) => { row(d.room("c1-a1"), 17, 2, "."); }, /ne repose sur rien/);
caught("trou dans le bord", (d) => { row(d.room("c1-a1"), 2, 0, "."); }, /bord left ouvert/);
caught("sortie bouchée", (d) => { row(d.room("c1-a1"), 6, 39, "#"); }, /sortie bouchée/);
caught("salles qui ne se suivent pas", (d) => { const r = d.room("c1-a2"); r.entry = { side: "left", from: 4, to: 7 }; }, /ne tombe pas en face/);
caught("objet hors de la salle", (d) => { const b = d.obj("c1-a2", "bloc-1"); b.x = 38; b.w = 6; }, /sort de la salle/);
caught("bloc jamais solide", (d) => { d.obj("c1-a2", "bloc-1").when = { type: "multiple", of: 29 }; }, /jamais vrai/);
caught("reste impossible", (d) => { d.obj("c1-a2", "bloc-1").when = { type: "remainder", by: 3, remainder: 5 }; }, /plus petit que 3/);
caught("compteur retiré", (d) => { d.room("c1-a2").pulse = null; }, /compteur sans objet/);
caught("racine hors du champ", (d) => { d.obj("c2-a1", d.room("c2-a1").entities.find((e: Any) => e.kind === "sign-field").id).expr = { form: "affine", a: 1, b: 19 }; }, /hors du champ/);
caught("point absent de la figure", (d) => { d.obj("c3-a3", "m-1").vector = { form: "points", from: "A", to: "Z" }; }, /absent de la salle/);
caught("reflet sans axe", (d) => { d.room("c3-a4").mirror = null; }, /sans transformation/);
caught("aucune porte ne donne le bon élan", (d) => { d.obj("c4-a1", "arrivee").ratio = { form: "fraction", num: 7, den: 5 }; }, /aucun choix de portes/);
caught("porte à nombre impossible", (d) => { d.obj("c4-a4", "porte").opens.when = { type: "equals", value: 777 }; }, /aucun ordre de cristaux/);
caught("porte ouverte au départ", (d) => { d.obj("c4-a4", "porte").opens.when = { type: "less", than: 100 }; }, /déjà ouverte/);
caught("tirage qui vise un objet absent", (d) => { d.room("c1-a2").variants[1].set = { fantome: { x: 3 } }; }, /n'existe pas/);
caught("tirage identique à un autre", (d) => { const v = d.room("c1-a2").variants; v[2].set = structuredClone(v[1].set); delete v[2].pulse; }, /identique à un autre/);
caught("médaille plus rapide que le robot", (d) => { d.room("c1-a2").medals = { argent: 9, or: 5, sigma: 1 }; }, /médaille Σ/);
caught("salle changée depuis le passage du robot", (d) => { d.room("c1-a2").dashes = 1; d.room("c1-a2").techniques.push("dash"); }, /a changé depuis/);
caught("mêmes touches pour tous les tirages", (d) => { d.robot.rooms["c1-a2"].replays = { ok: 12, total: 12 }; }, /ne changent rien/);
caught("touches du robot faussées", (d) => { const v = d.robot.rooms["c2-a3"].variants[1]; v.keys = v.keys.slice(0, -8); }, /ne franchissent plus/);
caught("fraise dans la roche", (d) => { d.berries.find((b) => b.id === "un").y = 20; }, /dans la roche/);
caught("fraise dans une salle inconnue", (d) => { d.berries[0].room = "c9-a9"; }, /n'existe pas/);
caught("fraise ailée sans dash", (d) => { d.berries[0].room = "c1-a4"; }, /ne s'envolerait jamais/);
caught("cristal sans condition", (d) => { d.berries.find((b) => b.kind === "cristal").condition = null; }, /un cristal a une condition/);
caught("face impossible à débloquer", (d) => { d.ch[1].faces[0].unlock = { type: "face-cleared", chapter: d.ch[1].id, face: "b" }; }, /impossible à débloquer/);
caught("trop de trouvailles demandées", (d) => { d.ch[1].faces[1].unlock.collectibles = 40; }, /il n'y en a que/);
caught("succès hors de portée", (d) => { d.wins.find((a) => a.id === "cristallographe").condition.count = 60; }, /il n'y en a que 6/);
caught("chrono intenable", (d) => { d.wins.find((a) => a.id === "minute").condition.seconds = 5; }, /le robot met déjà/);
caught("dashs trop comptés", (d) => { d.wins.find((a) => a.id === "zero-dash-gaspille").condition.max_dashes = 2; }, /dashs permis/);
caught("succès automatique", (d) => { d.wins.find((a) => a.id === "les-pieds-seulement").condition.room = "c1-a2"; }, /automatique/);
caught("étiquette à double sens", (d) => { d.berries.find((b) => b.id === "l-effeuille").condition.when = { type: "multiple", of: 2 }; }, /comme une multiplication/);
caught("bruitage manquant", (d) => { d.audio.cues.dash = "pouet"; }, /« pouet » absent/);
caught("mesure trop courte", (d) => { d.audio.tracks[0].voices.bass.bars[0] = "0 . 0 ."; }, /16 pas/);
caught("chapitre sans morceau", (d) => { d.audio.tracks[1].id = "perdu"; }, /aucun morceau/);
caught("musique sans rythme", (d) => { d.ch[1].audio.layers = ["pad", "bells", "choir", "arp"]; }, /endort/);
caught("palette illisible", (d) => { d.ch[0].theme.from.player = "#201A44"; }, /se détache mal/);
caught("traversée des pics à grande vitesse", (d) => { d.physics.physics.dash.speed = 900; }, /passer à travers/);

test("charges atteignables : l'ordre compte", () => {
  const orb = (id: string, op: Any) => ({ id, kind: "charge-orb" as const, x: 1, y: 1, refills: true, op });
  assert.deepEqual([...reachableCharges(2, [orb("a", { type: "add", value: 4 }), orb("b", { type: "multiply", value: 3 })]).keys()].sort((a, b) => a - b), [2, 6, 10, 18]);
});
test("produits de portes exacts", () => {
  const gate = (num: number, den: number) => ({ id: "g", kind: "ratio-gate" as const, x: 0, y: 0, w: 1, h: 2, ratio: { form: "fraction" as const, num, den } });
  assert.ok(reachableRatios([gate(1, 3), gate(3, 1)]).some((r) => r.num === 1 && r.den === 1));
});
test("contraste : noir sur blanc", () => assert.equal(Math.round(contrast("#000000", "#FFFFFF")), 21));
