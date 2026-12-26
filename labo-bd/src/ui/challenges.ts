// Les défis d'une scène : la fiche qui les présente, et les étiquettes de ce qui est confisqué, prêté ou gênant.
import { challengeId } from "../engine/challenges.ts";
import { isWon } from "../engine/profile.ts";
import type { Challenge, Scene } from "../schemas/index.ts";
import { ui } from "./art.ts";
import { button, h, icon, tidyText } from "./dom.ts";
import type { Game } from "./game.ts";
import { playChallenge } from "./play.ts";

const SIGNS = { noir: "moon", chrono: "timer", "un-coup": "eraser" } as const;
/** Le nom court d'un bloc, tel qu'on le lit dans la réserve. */
const named = (g: Game, op: string): string => tidyText(g.content.palette.blocks.find((b) => b.op === op)!.label.replace(/\{[^}]*\}/g, "…").replace(/\s+/g, " ").trim());
export function bans(g: Game, _scene: Scene, c: Challenge): HTMLElement {
  const w = g.content.rules.challenges, chip = (cls: string, title: string, kids: (Node | string)[]) => h("li", { class: cls, title }, kids), color = (op: string) => g.content.palette.families.find((f) => f.id === g.content.palette.blocks.find((b) => b.op === op)!.family)!.color;
  return h("ul", { class: "regles-defi" },
    c.ban.map((op) => { const el = chip("vole", tidyText(w.banned), [icon("prohibit"), h("s", null, named(g, op))]); el.style.setProperty("--c", color(op)); return el; }), (c.lend ?? []).map((op) => { const el = chip("prete", tidyText(w.lent), [icon("hand-pointing"), named(g, op)]); el.style.setProperty("--c", color(op)); return el; }),
    c.max_blocks && chip("limite", "", [icon("puzzle-piece"), w.max_blocks.replaceAll("{n}", String(c.max_blocks))]), c.twist && chip("gene", "", [icon(SIGNS[c.twist]), tidyText(w.twists[c.twist].replaceAll("{n}", String(c.seconds)))]));
}
export function challengesOf(g: Game, scene: Scene): void {
  const groups = [false, true].map((bonus) => [bonus, scene.challenges.filter((c) => !!c.hors_serie === bonus)] as const).filter(([, l]) => l.length);
  g.cue("panel_in"); g.coach.hide();
  g.dialog(h("div", { class: "feuille defis" }, h("h2", null, h("img", { src: ui("defi"), alt: "" }), "Défi"), h("p", { class: "note" }, tidyText(`Même décor que « ${scene.title} », mais Méli-Mélo s'en mêle.`)), groups.map(([bonus, list]) => [bonus && h("div", { class: "bandeau-hs" }, h("h3", null, g.content.rules.challenges.hors_serie), h("p", null, tidyText(g.content.rules.challenges.beyond))), list.map((c) => { const won = isWon(g.profile, challengeId(scene, c)), rec = g.profile.challenges[challengeId(scene, c)]?.best_blocks; return h("section", { class: won ? "releve" : "" }, h("h3", null, tidyText(c.title), won && h("small", null, icon("check"), `Relevé en ${rec} blocs`)), h("p", null, g.text(c.text)), bans(g, scene, c), button(won ? "Recommencer" : "Relever le défi", () => { g.closeDialog(); playChallenge(g, scene, c); }, { look: won ? "papier" : "jaune", big: !won, icon: "sword" })); })])), { label: "Défi" });
}
