// Les esquisses à l'écran : la fiche d'une scène avec ses petits niveaux, et la carte qui explique comment on joue.
import { isDone } from "../engine/profile.ts";
import { isSketched, isSketchOpen, nextSketch } from "../engine/sketches.ts";
import type { Ast, Scene, Script, Sketch, Stmt } from "../schemas/index.ts";
import { tool } from "./art.ts";
import { drawBlocks, sampleView, scriptView } from "./blocks.ts";
import { bubble, drawBubble } from "./bubbles.ts";
import { button, h, icon, tidyText, type Kid } from "./dom.ts";
import type { Game } from "./game.ts";
import { playScene, playSketch } from "./play.ts";
import { stolenCorner } from "./stolen.ts";

/** « Esquisse 2/5 », en petites pastilles. */
export const sketchSteps = (g: Game, of: Scene, k: Sketch): HTMLElement => h("span", { class: "pastilles" }, `${g.content.rules.sketches.name} ${of.sketches.indexOf(k) + 1}/${of.sketches.length}`, h("span", { "aria-hidden": "true" }, of.sketches.map((x) => h("i", { class: `${isSketched(g.profile, of, x) ? "plein" : ""} ${x === k ? "ici" : ""}` })), h("i", { class: "grande" })));

/** Joue ce qui vient ensuite : la prochaine esquisse, ou la grande scène quand elle est prête. */
export function playNext(g: Game, of: Scene, number: number): void { const k = nextSketch(g.profile, of); if (k) playSketch(g, of, k); else playScene(g, of, { word: `SCÈNE ${number}` }); }

/** La fiche d'une scène : ses esquisses dans l'ordre, puis la grande scène. */
export function chapterOf(g: Game, of: Scene, number: number): void {
  const p = g.profile, w = g.content.rules.sketches, next = nextSketch(p, of), go = (f: () => void) => () => { g.closeDialog(); g.cue("ui_click"); f(); };
  const level = (o: { cls: string; n: Kid; sign: Kid; kind: string; title: string; open: boolean; done: boolean; play: () => void }) => h("li", null, h("button", { type: "button", class: `niveau-carte ${o.cls} ${o.done ? "fait" : ""}`, disabled: !o.open, title: o.open ? null : w.locked, onclick: go(o.play) }, h("b", { class: "rond" }, o.done ? icon("check") : o.open ? o.n : icon("lock-key")), h("span", null, h("small", null, o.sign, o.kind), h("em", null, tidyText(o.title)))));
  g.cue("panel_in"); g.coach.hide();
  g.dialog(h("div", { class: "feuille chapitre" }, h("h2", null, h("b", null, String(number)), tidyText(of.title)), stolenCorner(g, of),
    h("ol", null, of.sketches.map((k, i) => level({ cls: k === next ? "suivant" : "", n: String(i + 1), sign: h("img", { src: tool(w.games[k.game.type].art as "loupe"), alt: "" }), kind: w.games[k.game.type].name, title: k.title, open: isSketchOpen(p, of, k), done: isSketched(p, of, k), play: () => playSketch(g, of, k) })),
      level({ cls: `grande ${next ? "" : "suivant"}`, n: icon("star"), sign: null, kind: w.big, title: of.title, open: next === null, done: isDone(p, of.id), play: () => playScene(g, of, { word: `SCÈNE ${number}` }) }))), { label: of.title });
}

/** Une façon de jouer qu'on n'a encore jamais réussie. */
export const isNewGame = (g: Game, k: Sketch): boolean => !g.content.arcs.some((a) => a.scenes.some((s) => s.sketches.some((x) => x.game.type === k.game.type && isSketched(g.profile, s, x))));
/** La carte d'un niveau : comment on y joue et, à la demande, le rappel de son bloc nouveau. */
export function presentGame(g: Game, scene: Scene, k: Sketch, then: () => void = () => {}, recap = true): void {
  const w = g.content.rules.sketches, how = w.games[k.game.type], def = recap ? g.content.palette.blocks.find((b) => b.op === k.new_block) : undefined;
  const block = def && (() => {
    const actor = scene.stage.actors.find((a) => a.editable)!.id, fam = g.content.palette.families.find((f) => f.id === def.family)!, ast: Ast = scene.starter_ast;
    return h("section", null, h("h3", null, w.powers[def.op]?.name ?? w.new_block), h("div", { class: "vitrine", style: { "--c": fam.color } }, sampleView({ bench: { scene, palette: g.content.palette }, ast, script: { actor, hat: { op: "when_flag" } }, live: false, text: (t) => g.text(t) }, def, {})), h("p", null, tidyText(w.powers[def.op]?.text ?? def.help)));
  })();
  // Plier se comprend mieux sur un exemple : un petit script, qui n'est celui d'aucun niveau, avant et après.
  const demo = !block && k.game.type === "plier" ? (() => {
    const actor = scene.stage.actors.find((a) => a.editable)!.id, group: Stmt[] = [{ op: "move_steps", args: { steps: 10 } }, { op: "wait", args: { seconds: 1 } }], draw = (body: Stmt[]) => { const s: Script = { id: "exemple", actor, hat: { op: "when_flag" }, body }; return scriptView({ bench: { scene, palette: g.content.palette }, ast: { scripts: [s] }, script: s, live: false, text: (t) => g.text(t) }, s); };
    return h("section", { class: "exemple-pli", "aria-hidden": "true" }, h("h3", null, w.example), h("div", null, draw([...group, ...group, ...group]), icon("arrow-right"), draw([{ op: "repeat", args: { times: 3 }, body: group }])));
  })() : null, side = block ?? demo;
  g.cue("panel_in"); g.coach.hide();
  g.dialog(h("div", { class: `feuille petite regle-jeu ${side ? "avec-bloc" : ""}` }, h("section", { class: null }, h("img", { class: "embleme", src: tool(how.art as "loupe"), alt: "" }), h("h2", null, how.name), h("p", null, tidyText(how.how))), side, button("C'est parti !", () => g.closeDialog(), { look: "jaune", big: true, icon: "play" })), { label: how.name, closed: then });
  if (side) drawBlocks(side);
}
/** Un bloc nouveau arrive comme un pouvoir : seul au milieu de l'écran, avec ce qu'il permet, en une phrase. */
export function presentPower(g: Game, scene: Scene, k: Sketch, then: () => void = () => {}): void {
  const w = g.content.rules.sketches, def = g.content.palette.blocks.find((b) => b.op === k.new_block); if (!def) { then(); return; }
  const actor = scene.stage.actors.find((a) => a.editable)!.id, fam = g.content.palette.families.find((f) => f.id === def.family)!, p = w.powers[def.op];
  const block = h("div", { class: "pouvoir-bloc" }, sampleView({ bench: { scene, palette: g.content.palette }, ast: scene.starter_ast, script: { actor, hat: { op: "when_flag" } }, live: false, text: (t) => g.text(t) }, def, {}));
  g.coach.hide(); g.cue("achievement");
  g.dialog(h("div", { class: "pouvoir", style: { "--c": fam.color, "--b": fam.border } }, h("i", { class: "eclat", "aria-hidden": "true" }), h("p", { class: "cri" }, w.power), block, h("h2", null, tidyText(p?.name ?? def.label.replace(/\s*\{[^}]*\}\s*/g, " ").trim())), h("p", { class: "effet" }, tidyText(p?.text ?? def.help)), button(w.take, () => g.closeDialog(), { look: "jaune", big: true, icon: "lightning" })), { label: w.power, cls: "sombre", bare: true, closed: then });
  drawBlocks(block);
}
/** Le coup de théâtre d'un niveau en étapes : quelqu'un vient de tout chambouler, et s'en vante. */
export function presentTwist(g: Game, k: Sketch, then: () => void = () => {}): void {
  const t = k.twist!, costume = g.content.casting.cast.find((m) => m.id === t.who)?.costumes[0]?.id ?? "héros", say = bubble("speech", g.text(t.text));
  g.coach.hide(); g.cue("blocked");
  g.dialog(h("div", { class: "feuille petite coup-de-theatre" }, h("h2", null, tidyText(t.word)), h("div", { class: "replique" }, g.face(t.who, costume, "parle"), say), button("Oh non !", () => g.closeDialog(), { look: "rouge", big: true, icon: "arrow-right" })), { label: t.word, bare: true, closed: then });
  requestAnimationFrame(() => drawBubble(say, { x: -14, y: say.offsetHeight * 0.62 }));
}
