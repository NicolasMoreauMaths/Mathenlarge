// Un objet en gros plan : on le lit, on le manipule, et ce qu'il cachait se note dans le carnet.
import { tryGesture, type Gesture } from "../engine/investigation.ts";
import { withInvestigation, type Session } from "../engine/session.ts";
import type { EscapeClue, Scene } from "../schemas/index.ts";
import { support } from "./art.ts";
import { button, h, icon, tidyText, type Kid } from "./dom.ts";
import { centre, overlay, spark } from "./effects.ts";
import type { Game } from "./game.ts";
import { fitGesture, phone } from "./phone.ts";
import { GESTURES, SHOWS_TEXT } from "./gestures/index.ts";
import type { Bench, GestureView } from "./gestures/kit.ts";

/** Les lignes d'une affiche sont séparées par une barre dans les données. */
export const lines = (g: Game, s: string): Kid => s.split(/\s*[|/]\s+/).length > 2 ? h("span", { class: "vers" }, s.split(/\s*[|/]\s+/).map((x) => h("span", null, g.text(x)))) : g.text(s);

export function examine(g: Game, scene: Scene, c: EscapeClue, get: () => Session, set: (s: Session) => void, first: boolean, closed: () => void): void {
  const i = c.interaction, known = () => get().investigation.understood.includes(c.id), before = known(), guide = g.content.guide.gestures, stops: (() => void)[] = [];
  const status = h("p", { class: "consigne", role: "status" }), ok = button("Ranger", () => g.closeDialog(), { look: "jaune", big: true, icon: "notebook" }), text = h("p", { class: "ecrit" }, lines(g, c.text)), area = h("div", { class: "zone-geste", "data-tip": "gesture" }), tool = h("div", { class: "geste", "data-tip": "gesture" });
  const front = h("div", { class: "face avant" }, h("h2", null, tidyText(c.name)), text), thing = h("div", { class: `gros-objet s-${c.kind} g-${i.type}`, style: { "--support": `url(${support(c.kind)})` } }, front);
  const done = () => { box.classList.add("compris"); status.classList.remove("tremble"); status.replaceChildren(icon("check"), " Noté dans le carnet"); help.hidden = true; ok.hidden = false; };
  /** Le texte caché vient de sortir. */
  const reveal = () => { if (!("hidden_text" in i) || SHOWS_TEXT.has(i.type)) return; front.append(h("div", { class: "trouve" }, h("p", { class: "ecrit main" }, lines(g, i.hidden_text)))); front.classList.add("resolu"); };
  const attempt = (x: Gesture): boolean => {
    if (known()) return true; const r = tryGesture(scene, get().investigation, c.id, x, g.content.rules); if (!r.ok) return false;
    set(withInvestigation(get(), r.inv)); g.cue("gesture_ok"); done();
    setTimeout(() => { reveal(); const at = centre(status); spark(overlay(), at.x, at.y - 10, 150, "eclair"); ok.focus({ preventScroll: true }); }, g.calm || SHOWS_TEXT.has(i.type) || i.type === "flip" ? 0 : 850); return true;
  };
  let assist: (() => void) | undefined, late = 0; const help = button("Coup de pouce", () => { assist?.(); g.cue("hint_open"); }, { icon: "lightbulb", look: "papier", cls: "pouce" }); help.hidden = true;

  if (i.type === "flip") {
    const turn = () => { g.cue("clue_flip"); thing.classList.toggle("retourne"); if (thing.classList.contains("retourne")) setTimeout(() => attempt({ type: "flip" }), g.calm ? 0 : 420); };
    thing.append(h("div", { class: "face dos" }, h("h2", null, "Au dos"), h("p", { class: "ecrit main" }, lines(g, i.back_text)))); thing.addEventListener("click", turn); thing.classList.add("tournable"); tool.append(button("Retourner", turn, { icon: "arrows-clockwise", look: "bleu", big: true })); if (before) thing.classList.add("retourne");
  } else if (i.type !== "inspect") {
    if (before && !SHOWS_TEXT.has(i.type)) reveal(); // déjà résolu : on relit, sans rejouer
    else {
      front.append(area); const say = (m: string) => { if (!known()) status.textContent = g.text(m); };
      const b: Bench = { g, scene, clue: c, play: i, seed: get().seed, area, tool, thing, front, text, known, attempt, tell: say, onLeave: (f) => stops.push(f), wrong: () => { g.cue("gesture_wrong"); say(guide[i.type].wrong ?? guide[i.type].todo); status.classList.remove("tremble"); void status.offsetWidth; status.classList.add("tremble"); } };
      assist = (GESTURES[i.type] as GestureView<typeof i.type>)(b as never)?.assist;
      if (assist && !before) late = window.setTimeout(() => { if (!known()) { help.hidden = false; g.cue("ask"); } }, g.content.rules.investigation.help_after * 1000);
    }
  }
  const low = h("div", { class: "bas" }, status, help, ok);
  if (phone && area.parentElement) low.prepend(h("div", { class: "legende" }, front.querySelector("h2"), text)); // toute la fiche pour le geste
  const box = h("div", { class: `examen ${first ? "neuf" : ""}` }, thing, tool, low);
  if (before) done(); else { status.textContent = i.type === "inspect" ? "" : g.text(guide[i.type].todo); ok.hidden = true; }
  g.dialog(box, { label: c.name, cls: "sombre", closed: () => { clearTimeout(late); for (const f of stops) f(); closed(); } });
  if (phone && area.parentElement) fitGesture(area);
  if (before) ok.focus({ preventScroll: true }); else g.tip("gesture");
}
