import assert from "node:assert/strict";
import { test } from "node:test";
import { isRight, parseAnswer } from "../src/engine/answer.ts";
import { addLink, boardNodes, editLink, moveCard, removeLink } from "../src/engine/board.ts";
import { calculate, convert } from "../src/engine/calculator.ts";
import { accuseRight, content, explore, newGame, openCase, playPerfectly, solve } from "./helpers.ts";

for (const c of content.cases) test(`${c.id} : un robot la résout à pied, sans faute, avec le rang S`, () => {
  const { game } = newGame(), r = playPerfectly(game, c.id);
  assert.equal(r.code, "solved");
  assert.ok(r.code === "solved" && r.score.rank === "S" && r.score.errors === 0 && r.score.paid_hints === 0);
  const { state } = game.investigation!;
  assert.equal(state.evidence.length, c.clues.length + c.items.length);
  assert.equal(state.rooms.length, c.rooms.length);
  assert.equal(game.investigation!.contradictions().found.length, c.suspects.flatMap((s) => s.statements).filter((s) => s.is_contradictory).length);
});
/** L'enquête de 6e, tout fouillé et tout entendu */
function ready() { const g = newGame(); g.game.open("case-01-6e"); explore(g.game); return { ...g, inv: g.game.investigation! }; }

test("un meuble fermé demande sa clé, et une déclaration peut attendre un objet", () => {
  const { game } = newGame(), inv = game.open("case-01-6e");
  assert.equal(game.inspect("mallette").code, "locked");
  assert.ok(!inv.has("facture_baguette"));
  const before = game.talk("basile_courtois");
  assert.ok(before.waiting && !before.statements.some((s) => s.id === "basile_baguette"));
  assert.throws(() => game.hint("basile_baguette"), /pas encore entendue/);
  game.inspect("tapis_biblio");
  assert.deepEqual(game.talk("basile_courtois").fresh, ["basile_baguette"]);
  game.inspect("palmier");
  assert.equal(game.inspect("mallette").code, "found");
  assert.equal(game.inspect("mallette").code, "seen");
});

test("confronter demande la bonne preuve ET la bonne valeur", () => {
  const { game, inv } = ready(), go = (clue: string, v: string) => game.confront("basile_cle", clue, v);
  assert.equal(go("registre_cles", "beaucoup").code, "unreadable");
  assert.equal(go("registre_cles", "35 cm").code, "wrong_unit");
  assert.equal(inv.score().errors, 0);
  const clue = go("carnet_cuisine", "35");
  assert.ok(clue.code === "wrong_clue" && clue.reply.length > 0);
  assert.equal(go("carnet_cuisine", "35").code, "already_tried");
  assert.equal(inv.score().errors, 1);
  assert.deepEqual(go("registre_cles", "15"), { code: "wrong_value", counted: false, is_claim: true, tip: null });
  assert.equal(go("registre_cles", "15 min").code, "already_tried");
  const wrong = go("registre_cles", "75"), again = go("registre_cles", "75 min");
  assert.ok(wrong.code === "wrong_value" && wrong.counted && !wrong.is_claim && wrong.tip);
  assert.deepEqual(again, { code: "already_tried", tip: wrong.tip }, "le conseil se relit sans rien coûter");
  assert.equal(inv.score().errors, 2);
  assert.equal(go("registre_cles", "35 minutes").code, "contradiction");
  assert.equal(go("registre_cles", "35").code, "already_judged");
  assert.throws(() => game.confront("firmin_ronde", "inconnue", "1"), /inventaire/);
});
test("vérifier une déclaration vraie ne coûte rien", () => {
  const { game, inv } = ready();
  assert.equal(solve(game, "firmin_jardin").code, "verified");
  assert.equal(inv.score().penalty, 0);
  assert.equal(inv.contradictions().solved.length, 0);
});
test("quand il faut deux documents, le second met sur la voie sans pénalité", () => {
  const { game } = newGame(), inv = game.open("case-03-4e");
  explore(game);
  assert.equal(game.confront("adele_location", "affiche_tarifs", "4").code, "partial_clue");
  assert.equal(inv.score().errors, 0);
  assert.equal(game.confront("adele_location", "bon_location", "4 h").code, "contradiction");
});
test("un résultat arrondi est accepté au rang demandé, ou plus précis", () => {
  for (const [v, code] of [["13,2", "contradiction"], ["13,24", "contradiction"], ["13", "wrong_value"], ["13,3", "wrong_value"]] as const) {
    const { game } = newGame(); game.open("case-04-3e"); explore(game);
    assert.equal(game.confront("leon_cable", "plan_coupe", v).code, code, v);
  }
});

test("le premier indice est gratuit, les suivants comptent, et la solution débloque toujours", () => {
  const { game, inv } = ready(), id = "basile_cle";
  assert.equal(game.reveal(id).code, "hints_left");
  const paid = [1, 2, 3].map(() => { const h = game.hint(id); return h.code === "hint" && h.paid; });
  assert.deepEqual(paid, [false, true, true]);
  assert.equal(game.hint(id).code, "no_more_hints");
  assert.equal(inv.openedHints(id).length, 3);
  assert.deepEqual([inv.score().paid_hints, inv.score().penalty, inv.score().rank], [2, 2, "A"]);
  const r = game.reveal(id);
  assert.ok(r.code === "revealed" && r.is_contradictory && /35/.test(r.explanation));
  assert.deepEqual([inv.score().paid_hints, inv.score().penalty], [3, 5]);
  assert.deepEqual([inv.contradictions().solved.length, inv.contradictions().found.length], [1, 0]);
});
test("un joueur qui ne trouve rien peut quand même finir, avec le rang C", () => {
  const { game, inv } = ready();
  for (const id of inv.contradictions().solved.length ? [] : inv.statements.keys()) { while (game.hint(id).code === "hint"); game.reveal(id); }
  const r = accuseRight(game);
  assert.ok(r.code === "solved" && r.score.rank === "C");
});

test("accuser demande assez de contradictions, et chaque accusation ratée compte une fois", () => {
  const { game, inv } = ready();
  assert.equal(accuseRight(game).code, "not_ready");
  solve(game, "basile_cle");
  assert.deepEqual(inv.accusation(), { ready: false, solved: 1, needed: 2 });
  solve(game, "capucine_tarte");
  assert.ok(inv.accusation().ready);
  const wrong = { culprit_id: "capucine_roche", method_clue_id: "facture_baguette", statement_id: "capucine_tarte" };
  const r = game.accuse(wrong);
  assert.ok(r.code === "wrong" && !r.culprit_ok && r.method_ok && !r.statement_ok && r.if_accused);
  game.accuse(wrong);
  assert.equal(inv.score().accusation_errors, 1);
  const half = game.accuse({ culprit_id: "basile_courtois", method_clue_id: "plan_jardin", statement_id: "basile_cle" });
  assert.ok(half.code === "wrong" && half.culprit_ok && half.if_accused === null);
  assert.equal(game.accuse({ culprit_id: "basile_courtois", method_clue_id: "facture_baguette", statement_id: "firmin_ronde" }).code, "not_ready");
  const end = accuseRight(game);
  assert.ok(end.code === "solved" && end.score.rank === "B" && end.final_explanation.includes("Basile"));
  assert.equal(accuseRight(game).code, "already_closed");
  assert.equal(game.hint("firmin_ronde").code, "no_more_hints");
});

test("une autre preuve ou un autre mensonge tout aussi juste suffit pour accuser, dans chaque enquête", () => {
  for (const { id, solution: s } of content.cases) for (const method_clue_id of [s.method_clue_id, ...(s.other_method_clue_ids ?? [])]) for (const statement_id of [s.key_contradiction_statement_id, ...(s.other_statement_ids ?? [])]) {
    const { game } = newGame(); openCase(game, id);
    const inv = game.investigation!;
    for (const c of inv.case.clues) inv.state.evidence.push(c.id);
    for (const x of inv.statements.keys()) inv.state.judged[x] = "found";
    assert.equal(game.accuse({ culprit_id: s.culprit_id, method_clue_id, statement_id }).code, "solved", `${id} : ${method_clue_id}, ${statement_id}`);
  }
});

test("lecture des réponses tapées", () => {
  const read = (t: string, u: string) => { const r = parseAnswer(t, u, content.tools); return r.ok ? r.value : r.why; };
  const cases: [string, string, number | string][] = [
    ["35", "min", 35], [" 35 min ", "min", 35], ["1 h 35", "min", 95], ["1h05", "min", 65], ["1 min 40 s", "s", 100], ["20 h 50", "heure", 1250], ["20:50", "heure", 1250], ["20h5", "heure", 1205], ["50", "heure", "unreadable"],
    ["13,2", "m", 13.2], ["13.2 m", "m", 13.2], ["32 000 €", "€", 32000], ["32\u202f000", "€", 32000], ["−4", "°C", -4], ["-4°c", "°C", -4], ["0,75 m/s", "m par seconde", 0.75], ["3/4", "m par seconde", 0.75], ["10²", "s", 100], ["10^2", "s", 100], ["10", "s", 10],
    ["1,5 h", "h", 1.5], ["18km/h", "km/h", 18], ["67°", "°", 67], ["6 parts", "parts", 6], ["35 km", "min", "wrong_unit"], ["", "min", "unreadable"], ["1/0", "min", "unreadable"], ["12 13", "min", "unreadable"], ["1,2,3", "min", "unreadable"], ["3+4", "min", "unreadable"], ["1e9", "min", "wrong_unit"],
  ];
  for (const [t, u, expected] of cases) assert.equal(read(t, u), expected, `« ${t} » en ${u}`);
  assert.ok(isRight(0.1 + 0.2, 0.3) && !isRight(35.01, 35));
});
test("calculatrice et convertisseur", () => {
  const cases: [string, number | null][] = [["2 × (60 + 45)", 210], ["12 ÷ cos(25)", 13.2405350284], ["6,5² − 2,5²", 36], ["√36", 6], ["√(6,5² − 2,5²)", 6], ["10⁴ ÷ 10²", 100], ["32 000 : 2", 16000], ["0,1 + 0,2", 0.3], ["2 +", null], ["1 ÷ 0", null], ["median(1, 2)", null], ["", null]];
  for (const [t, expected] of cases) { const r = calculate(t); assert.ok(expected === null ? r === null : r !== null && Math.abs(r - expected) < 1e-9, `${t} → ${r}`); }
  assert.equal(convert(2.1, "length", "m", "cm", content.tools), 210);
  assert.equal(convert(90, "time", "min", "h", content.tools), 1.5);
  assert.equal(convert(1, "length", "m", "L", content.tools), null);
});

test("tableau de liens : seulement les cartes connues, un seul fil par paire", () => {
  const { game } = newGame(), inv = game.open("case-01-6e"), { rules } = content;
  assert.deepEqual(boardNodes(inv), []);
  game.talk("basile_courtois"); game.inspect("comptoir_cles");
  assert.deepEqual(boardNodes(inv).map((n) => n.id), ["basile_courtois", "basile_cle", "basile_expert", "registre_cles"]);
  const link = game.link("basile_cle", "registre_cles", "red", "  35 min  ")!;
  assert.equal(link.label, "35 min");
  assert.equal(game.link("registre_cles", "basile_cle", "green"), null);
  assert.equal(game.link("basile_cle", "basile_cle", "red"), null);
  assert.equal(addLink(inv, rules, "basile_cle", "facture_baguette", "red"), null);
  assert.ok(editLink(inv, rules, link.id, { color: "yellow", label: "x".repeat(99) }));
  assert.deepEqual([link.color, link.label.length], ["yellow", rules.board.max_label_length]);
  moveCard(inv, "registre_cles", 1.4, -2);
  assert.deepEqual(inv.state.board.positions, { registre_cles: { x: 1, y: 0 } });
  assert.ok(removeLink(inv, link.id) && !removeLink(inv, link.id));
});

test("chaque erreur courante reçoit son propre conseil, même arrondie", () => {
  for (const c of content.cases) for (const { statement: s, mistakes } of openCase(newGame().game, c.id).statements.values()) for (const m of mistakes) for (const digits of [2, 3, 6]) {
    const { game } = newGame(); openCase(game, c.id);
    const inv = game.investigation!; inv.state.heard = [...inv.statements.keys()]; inv.state.evidence = [...c.clues.map((x) => x.id), ...c.items.map((x) => x.id)];
    const clue = inv.statements.get(s.id)!.clue, typed = s.math_check.unit === "heure" ? `${Math.floor(m.value / 60)} h ${m.value % 60}` : String(Number(m.value.toFixed(digits))).replace(".", ",");
    const r = game.confront(s.id, clue, typed);
    assert.ok(r.code === "wrong_value" && r.tip === m.tip, `${s.id} : « ${typed} » → ${JSON.stringify(r)}`);
  }
});
