// Les esquisses à l'écran : la fiche d'une scène avec ses petits niveaux, et la carte qui présente un bloc nouveau.
import { isDone } from "../engine/profile.ts";
import { isSketched, isSketchOpen, isSpared, nextSketch } from "../engine/sketches.ts";
import type { Ast, Scene, Sketch } from "../schemas/index.ts";
import { ui } from "./art.ts";
import { drawBlocks, sampleView } from "./blocks.ts";
import { button, h, icon, tidyText, type Kid } from "./dom.ts";
import type { Game } from "./game.ts";
import { playScene, playSketch } from "./play.ts";

const SIGNS = { découvrir: "sparkle", refaire: "arrow-counter-clockwise", mélanger: "shuffle" } as const;
/** « Esquisse 2 sur 5 », en petites pastilles. */
export const sketchSteps = (g: Game, of: Scene, k: Sketch): HTMLElement => h("span", { class: "pastilles" }, `${g.content.rules.sketches.kinds[k.kind]} · ${of.sketches.indexOf(k) + 1}/${of.sketches.length}`, h("span", { "aria-hidden": "true" }, of.sketches.map((x) => h("i", { class: `${isSketched(g.profile, of, x) ? "plein" : ""} ${x === k ? "ici" : ""}` })), h("i", { class: "grande" })));

/** Joue ce qui vient ensuite : la prochaine esquisse, ou la grande scène quand elle est prête. */
export function playNext(g: Game, of: Scene, number: number): void { const k = nextSketch(g.profile, of); if (k) playSketch(g, of, k); else playScene(g, of, { word: `SCÈNE ${number}` }); }

/** La fiche d'une scène : ses esquisses dans l'ordre, puis la grande scène. */
export function chapterOf(g: Game, of: Scene, number: number): void {
  const p = g.profile, w = g.content.rules.sketches, next = nextSketch(p, of), go = (f: () => void) => () => { g.closeDialog(); g.cue("ui_click"); f(); };
  const level = (o: { cls: string; n: Kid; sign: Parameters<typeof icon>[0]; kind: string; title: string; open: boolean; done: boolean; play: () => void }) => h("li", null, h("button", { type: "button", class: `niveau-carte ${o.cls} ${o.done ? "fait" : ""}`, disabled: !o.open, title: o.open ? null : w.locked, onclick: go(o.play) }, h("b", { class: "rond" }, o.done ? icon("check") : o.open ? o.n : icon("lock-key")), h("span", null, h("small", null, icon(o.sign), o.kind), h("em", null, tidyText(o.title)))));
  g.cue("panel_in"); g.coach.hide();
  g.dialog(h("div", { class: "feuille chapitre" }, h("h2", null, h("b", null, String(number)), tidyText(of.title)), h("p", { class: "note" }, tidyText(w.chapter)),
    h("ol", null, of.sketches.map((k, i) => level({ cls: k === next ? "suivant" : isSpared(p, of, k) ? "dispense" : "", n: String(i + 1), sign: SIGNS[k.kind], kind: isSpared(p, of, k) ? w.skipped : w.kinds[k.kind], title: k.title, open: isSketchOpen(p, of, k), done: isSketched(p, of, k), play: () => playSketch(g, of, k) })),
      level({ cls: `grande ${next ? "" : "suivant"}`, n: icon("star"), sign: "star", kind: w.big, title: of.title, open: next === null, done: isDone(p, of.id), play: () => playScene(g, of, { word: `SCÈNE ${number}` }) }))), { label: of.title });
}

/** La carte d'un bloc jamais vu : son dessin, ce qu'il fait, puis on y va. */
export function presentBlock(g: Game, scene: Scene, op: string, then: () => void): void {
  const def = g.content.palette.blocks.find((b) => b.op === op)!, actor = scene.stage.actors.find((a) => a.editable)!.id, fam = g.content.palette.families.find((f) => f.id === def.family)!, ast: Ast = scene.starter_ast;
  const sample = h("div", { class: "vitrine", style: { "--c": fam.color } }, sampleView({ bench: { scene, palette: g.content.palette }, ast, script: { actor, hat: { op: "when_flag" } }, live: false, text: (t) => g.text(t) }, def, {}));
  g.cue("panel_in");
  g.dialog(h("div", { class: "feuille petite nouveau-bloc" }, h("h2", null, h("img", { src: ui("ampoule"), alt: "" }), g.content.rules.sketches.new_block), sample, h("p", null, tidyText(def.help)), button("Je l'essaie !", () => g.closeDialog(), { look: "jaune", big: true, icon: "play" })), { label: g.content.rules.sketches.new_block, closed: then });
  drawBlocks(sample);
}
