import assert from "node:assert/strict";
import { test } from "node:test";
import { achievementProgress, bestRank, newProgress, recordResult } from "../src/engine/progress.ts";
import { accuseRight, content, explore, memory, newGame, playPerfectly, solve } from "./helpers.ts";

test("toutes les enquêtes, sans faute, débloquent tout ce qui ne dépend pas des fils ni d'une nouvelle partie", () => {
  const { game, unlocked } = newGame();
  for (const c of content.cases) playPerfectly(game, c.id);
  const missing = content.achievements.map((a) => a.id).filter((id) => !unlocked().includes(id));
  assert.deepEqual(missing, ["fil_rouge", "affaire_rouverte"]);
  assert.equal(new Set(unlocked()).size, unlocked().length, "un succès n'est annoncé qu'une fois");
  assert.deepEqual(game.overview().map((o) => [o.status, o.best_rank]), content.cases.map(() => ["closed", "S"]));
  game.open("case-04-3e");
  const { evidence } = game.investigation!.state;
  for (let i = 1; i <= 10; i++) game.link(evidence[0]!, i < evidence.length ? evidence[i]! : game.investigation!.state.heard[i]!, "red");
  assert.ok(unlocked().includes("fil_rouge"));
  game.replay("case-01-6e");
  assert.ok(unlocked().includes("affaire_rouverte"));
});
test("rejouer remet l'affaire à zéro mais garde les succès et le meilleur rang", () => {
  const { game } = newGame();
  playPerfectly(game, "case-01-6e");
  game.investigation!.state.notes = "c'est lui"; game.commit();
  const won = [...game.progress.unlocked], inv = game.replay("case-01-6e");
  assert.deepEqual([inv.state.evidence, inv.state.notes, inv.state.closed, inv.state.board.links], [[], "", null, []]);
  assert.ok(won.every((id) => game.progress.unlocked.includes(id)));
  explore(game); // deuxième partie bien moins bonne
  for (const id of inv.statements.keys()) { while (game.hint(id).code === "hint"); solve(game, id); }
  const r = accuseRight(game);
  assert.ok(r.code === "solved" && r.score.rank !== "S");
  assert.equal(bestRank(game.progress, "case-01-6e"), "S");
});
test("les contradictions révélées ne comptent pas pour les succès", () => {
  const { game, unlocked } = newGame(), inv = game.open("case-01-6e");
  explore(game);
  for (const id of inv.statements.keys()) { while (game.hint(id).code === "hint"); game.reveal(id); }
  accuseRight(game);
  for (const id of ["premiere_contradiction", "detecteur_de_mensonges", "detective_silencieux", "rang_s"]) assert.ok(!unlocked().includes(id), id);
  assert.ok(unlocked().includes("sans_faute") && unlocked().includes("fin_limier_6e"));
});
test("un succès exige toutes ses conditions dans la même partie", () => {
  const p = newProgress(), both = { ...content.achievements[0]!, condition: { type: "cases_closed" as const, max_errors: 0, max_paid_hints: 0, count: 1 } };
  recordResult(p, "case-01-6e", { rank: "A", errors: 0, paid_hints: 3 });
  recordResult(p, "case-01-6e", { rank: "A", errors: 2, paid_hints: 0 });
  assert.equal(p.cases["case-01-6e"]!.results.length, 2);
  assert.equal(achievementProgress(both, p, content.cases).value, 0);
  recordResult(p, "case-01-6e", { rank: "S", errors: 0, paid_hints: 0 });
  assert.equal(p.cases["case-01-6e"]!.results.length, 1);
  assert.equal(achievementProgress(both, p, content.cases).value, 1);
  recordResult(p, "case-01-6e", { rank: "C", errors: 6, paid_hints: 4 });
  assert.deepEqual(p.cases["case-01-6e"]!.results, [{ rank: "S", errors: 0, paid_hints: 0 }], "un moins bon résultat n'est pas gardé");
});

test("on retrouve sa partie en revenant", () => {
  const store = memory(), a = newGame(store).game, inv = a.open("case-02-5e");
  explore(a); solve(a, "irene_motoneige"); a.hint("nour_tri"); inv.state.notes = "15 km !"; a.link("irene_valmont", "carnet_motoneige", "red");
  a.changeSettings({ music_volume: 0.2, controls: "keyboard" });
  a.leave();
  const b = newGame(store).game, again = b.open("case-02-5e");
  assert.deepEqual(again.state, inv.state);
  assert.deepEqual([b.scene!.player.x, b.scene!.player.y], [inv.state.player.x, inv.state.player.y]);
  assert.deepEqual([b.settings.music_volume, b.settings.controls], [0.2, "keyboard"]);
  b.resetProgress();
  assert.deepEqual([b.overview()[1]!.status, b.progress.unlocked, b.settings.music_volume], ["new", [], 0.2]);
  assert.deepEqual([...store.data.keys()], ["dossier404.v1.settings"]);
});
test("une sauvegarde abîmée, ancienne ou interdite n'empêche pas de jouer", () => {
  for (const bad of ["{", "null", "[]", '{"case_id":"case-01-6e"}', '{"music_volume":9}']) {
    const store = memory();
    for (const k of ["settings", "progress", "case.case-01-6e"]) store.setItem("dossier404.v1." + k, bad);
    const { game } = newGame(store);
    assert.deepEqual(game.settings, content.settings);
    assert.deepEqual(game.open("case-01-6e").state.evidence, [], bad);
  }
  const store = memory(), { game } = newGame(store), inv = game.open("case-01-6e");
  game.inspect("comptoir_cles"); inv.state.evidence.push("preuve_supprimee"); inv.state.hints["disparue"] = 2; game.leave();
  const s = newGame(store).game.open("case-01-6e").state;
  assert.deepEqual([s.evidence, s.hints], [["registre_cles"], {}]);
  const refuse = () => { throw new Error("QuotaExceeded"); };
  for (const denied of [null, { getItem: refuse, setItem: refuse, removeItem: refuse }]) {
    const { game: g } = newGame(denied);
    assert.equal(playPerfectly(g, "case-01-6e").code, "solved");
    assert.equal(g.save.persistent, false);
    g.leave();
    assert.equal(g.open("case-01-6e").state.closed?.rank, "S", "gardé au moins jusqu'à la fermeture de la page");
  }
});
test("la partie s'enregistre toute seule pendant qu'on marche", () => {
  const store = memory(), { game } = newGame(store);
  game.open("case-01-6e"); game.scene!.setInput(0, -1);
  for (let t = 0; t < 6; t += 0.05) game.tick(0.05);
  const s = JSON.parse(store.data.get("dossier404.v1.case.case-01-6e")!);
  assert.ok(s.elapsed_seconds >= 5 && s.player.y < 14);
});
