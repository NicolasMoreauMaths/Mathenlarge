import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { Reader, sentences, spoken } from "../src/audio/reader.ts";
import { DATA } from "../src/content/load.ts";
import { notionReport } from "../src/engine/notions.ts";
import { content, explore, memory, newGame, solve } from "./helpers.ts";

const say = (t: string) => spoken(t, content.voices.spoken);
test("les symboles et les unités sont dits en toutes lettres", () => {
  for (const [text, said] of [
    ["J'ai fait 7 500 m, soit 7,5 km à 20 km/h.", "J'ai fait 7500 mètres, soit 7,5 kilomètres à 20 kilomètres à l'heure."],
    ["45 min, soit 3/4 d'heure", "45 minutes, soit trois quarts d'heure"], ["Les 3/4 de 12", "Les trois quarts de 12"], ["à 20 h 45", "à 20 h 45"],
    ["10 % de 40 000 €", "10 pour cent de 40000 euros"], ["−4 − (−13) = 9 °C", "moins 4 moins moins 13 égale 9 degrés"], ["un angle de 57°.", "un angle de 57 degrés."],
    ["6,5² = 42,25", "6,5 au carré égale 42,25"], ["10⁴ ÷ 10² = 100", "10 puissance 4 divisé par 10 au carré égale 100"], ["10¹⁰ secondes", "10 puissance 10 secondes"],
    ["15 + 8h", "15 plus 8 hache"], ["à l'échelle 1/50", "à l'échelle 1 sur 50"], ["cos(25°)", "cosinus de 25 degrés"], ["f(20) = 60", "f de 20 égale 60"], ["16 s et 400 g, 6 L, 60 kW", "16 secondes et 400 grammes, 6 litres, 60 kilowatts"],
  ]) assert.equal(say(text!), said);
});
test("aucun symbole muet ne reste dans ce qui est lu, dans aucune enquête", () => {
  const texts = content.cases.flatMap((c) => [...c.briefing, c.solution.final_explanation, ...c.suspects.flatMap((s) => [s.greeting, s.if_accused, ...s.statements.flatMap((x) => [x.text, x.explanation, x.reaction, ...x.graduated_hints])])]);
  for (const t of texts) assert.doesNotMatch(say(t), /[×÷=≈≠²³⁰¹⁴-⁹°%€−/«»]|\d ?(?:km|cm|m|min|s|g|L)(?!\p{L})/u, t);
});
test("un long texte est lu phrase par phrase, sans rien perdre", () => {
  assert.deepEqual(sentences("Bon… J'ai menti ! Vraiment ? 2,5 km."), ["Bon…", "J'ai menti !", "Vraiment ?", "2,5 km."]);
  for (const c of content.cases) assert.equal(sentences(c.solution.final_explanation).join("").replace(/\s/g, ""), c.solution.final_explanation.replace(/\s/g, ""));
});

/** Une fausse voix : on décide quand chaque phrase se termine */
function fake(voices: [string, string, boolean][]) {
  const said: any[] = [], changes: (string | null)[] = [];
  let cancelled = 0;
  const synth = { getVoices: () => voices.map(([name, lang, localService]) => ({ name, lang, localService })) as SpeechSynthesisVoice[], speak: (u: any) => { said.push(u); }, cancel: () => { cancelled++; said.at(-1)?.onerror?.(); } };
  const reader = new Reader(content.voices, { synth, utter: (text) => ({ text }) as any });
  reader.onchange = (t) => changes.push(t);
  return { reader, said, changes, end: () => said.at(-1).onend(), cancelled: () => cancelled };
}
const low = { timbre: "low", pitch: 0.8, rate: 1 } as const, high = { timbre: "high", pitch: 1.2, rate: 1 } as const;
test("la voix choisie est française, sur l'appareil d'abord, et du bon timbre", () => {
  const f = fake([["Samantha", "en-US", true], ["Voix en ligne", "fr-FR", false], ["Amélie", "fr-CA", true], ["Microsoft Hortense", "fr_FR", true], ["Thomas", "fr-FR", true]]);
  f.reader.say("Un.", low); f.reader.say("Deux.", high);
  assert.deepEqual(f.said.map((u) => [u.voice.name, u.pitch]), [["Thomas", 0.8], ["Microsoft Hortense", 1.2]]);
  const only = fake([["Google français", "fr-FR", false]]);
  only.reader.say("Un.", low); assert.equal(only.said[0].voice.name, "Google français", "à défaut, celle qui existe");
});
test("une voix naturelle passe avant les voix robotiques, et sa hauteur est à peine changée", () => {
  const f = fake([["Microsoft Paul", "fr-FR", true], ["Google français", "fr-FR", false], ["Microsoft Henri Online (Natural)", "fr-FR", false], ["Microsoft Denise Online (Natural)", "fr-FR", false]]);
  f.reader.say("Un.", low); f.reader.say("Deux.", high);
  assert.deepEqual(f.said.map((u) => u.voice.name), ["Microsoft Henri Online (Natural)", "Microsoft Denise Online (Natural)"]);
  assert.ok(f.said[0].pitch > 0.9 && f.said[0].pitch < 1 && f.said[1].pitch > 1 && f.said[1].pitch < 1.1);
});
test("les voix sont coupées au départ, même si on les avait choisies avant ; les autres réglages restent", () => {
  assert.equal(content.settings.voices, false);
  const store = memory(), { game } = newGame(store); game.changeSettings({ music_volume: 0.2 });
  const [key, old] = [...store.data].find(([k]) => k.endsWith("settings"))!;
  store.data.set(key, JSON.stringify({ ...JSON.parse(old), voices: undefined, read_aloud: true }));
  const again = newGame(store).game;
  assert.deepEqual([!!again.settings.voices, again.settings.music_volume], [false, 0.2]);
});
test("sans voix française, le jeu reste muet et ne plante pas", () => {
  const f = fake([["Samantha", "en-US", true]]);
  assert.equal(f.reader.available, false); assert.equal(f.reader.say("Bonjour."), false); f.reader.stop(); assert.equal(f.said.length, 0);
  assert.equal(new Reader(content.voices, { synth: null }).say("Bonjour."), false);
});
test("les textes se suivent ; arrêter vide la file", () => {
  const f = fake([["Thomas", "fr-FR", true]]);
  f.reader.say("Bonjour. Ça va ?"); f.reader.say("La suite.", low, true);
  assert.deepEqual(f.said.map((u) => u.text), ["Bonjour."]);
  f.end(); f.end(); f.end();
  assert.deepEqual(f.said.map((u) => u.text), ["Bonjour.", "Ça va ?", "La suite."]);
  assert.deepEqual(f.changes, ["Bonjour. Ça va ?", "La suite.", null]);
  f.reader.say("Un. Deux."); f.reader.stop();
  assert.deepEqual([f.reader.reading, f.said.at(-1).text, f.cancelled()], [null, "Un.", 1]);
});

test("les leçons du bilan existent sur le site, au bon niveau", () => {
  for (const { level, lesson } of content.lessons.notions) if (lesson) {
    // Le site range la leçon sur le théorème de Thalès dans le menu de 3e, sous un nom de page de 4e
    assert.ok(lesson.page.startsWith(level + "me_") || lesson.page === "4eme_ch8_lecon1.html" && level === "3e", lesson.page);
    assert.ok(existsSync(join(DATA, "..", "..", content.lessons.base, lesson.page)), lesson.page);
  }
});
test("le bilan dit ce qui est solide et ce qu'il faut revoir", () => {
  const { game } = newGame(), inv = game.open("case-01-6e"), of = (n: string) => notionReport(inv, content.rules).find((x) => x.notion === n)!.status;
  explore(game);
  assert.ok(notionReport(inv, content.rules).every((x) => x.status === "unseen"));
  const [table] = [...inv.statements.values()].filter((x) => x.statement.math_check.notion === "Lecture de tableau"), fractions = [...inv.statements.values()].filter((x) => x.statement.math_check.notion === "Fractions simples");
  game.hint(table!.statement.id); solve(game, table!.statement.id);
  assert.equal(of("Lecture de tableau"), "solid", "le premier indice est gratuit");
  const f = fractions[0]!.statement.id;
  while (game.hint(f).code === "hint"); solve(game, f);
  assert.equal(of("Fractions simples"), "practice");
  const g = [...inv.statements.values()].find((x) => x.statement.math_check.notion === "Périmètre du rectangle")!.statement.id;
  while (game.hint(g).code === "hint"); game.reveal(g);
  assert.equal(of("Périmètre du rectangle"), "review");
});
