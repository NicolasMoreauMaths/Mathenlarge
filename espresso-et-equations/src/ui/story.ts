// Une scène : le portrait de celui qui parle, sa bulle, puis tes réponses. Les textes sont dans data/story.json.
import type { Character, Line, Scene } from "../schemas/index.ts";
import { canChoose } from "../engine/story.ts";
import type { App } from "./app.ts";
import { h, int, pic, portrait, reducedMotion, signed, tidy } from "./dom.ts";

export const faceOf = (who: string, mood = "calme") => `visage-${who}-${mood}`;
/** small : le nom du fil ; last : le bouton de la dernière réplique, s'il n'y a rien à choisir ; party : la salle reste visible derrière */
export type Talk = Pick<Scene, "title" | "lines" | "choices"> & { small: string; last?: string; party?: boolean };
/** Joue une scène ; `choose` reçoit le numéro du choix dès qu'il est fait, puis la scène se referme toute seule */
export function playScene(app: App, scene: Talk, choose: (choice: number) => void, end: () => void) {
  const { story } = app.engine.content, sc = app.engine.scenarioOf(app.run), people = new Map<string, Character>([...story.characters, ...app.engine.content.staff.map((x): Character => ({ id: x.id, name: x.name, who: x.job, moods: ["calme", "joie"] }))].map((c) => [c.id, c])), root = h("div", { class: `scene${scene.party ? " party" : ""}`, role: "dialog", "aria-modal": "true", "aria-label": scene.title });
  const cast = [...new Set([...scene.lines, ...scene.choices.flatMap((c) => c.reply)].map((l) => l.who).filter((w) => w !== "narrateur"))], faces = h("div", { class: "scene-faces" }), box = h("div", { class: "scene-box" });
  root.append(h("p", { class: "scene-title" }, pic("histoires"), h("span", null, h("small", null, scene.small), scene.title)), faces, box); document.body.append(root);
  const mood = new Map<string, string>(); let on: string[] = [], timer = 0;
  for (const c of cast) for (const m of people.get(c)!.moods) { const im = new Image(); im.src = `images/gens/${faceOf(c, m)}.webp`; }

  function show(l: Line) {
    if (l.who !== "narrateur") { mood.set(l.who, l.mood); if (!on.includes(l.who)) on = [...on, l.who].slice(-2); }
    faces.replaceChildren(...on.map((w, i) => { const img = portrait(faceOf(w, mood.get(w)), `${w === l.who ? "speaks" : ""}${on.length > 1 && i ? " right" : ""}`); if (faces.dataset.seen?.includes(w)) img.classList.add("here"); return img; })); faces.dataset.seen = on.join(" ");
  }
  function say(lines: readonly Line[], done: () => void, i = 0) {
    const l = { ...lines[i]!, text: tidy(lines[i]!.text) }, who: Character | undefined = people.get(l.who), text = h("p", { class: "scene-text", "aria-live": "polite" }); clearInterval(timer); show(l);
    let shown = reducedMotion() ? l.text.length : 0; const next = () => { if (shown < l.text.length) { shown = l.text.length; write(); return; } clearInterval(timer); app.audio.play("page"); if (i + 1 < lines.length) say(lines, done, i + 1); else done(); };
    // Le texte entier garde sa place : la bulle ne grandit pas pendant qu'il s'écrit
    const write = () => { text.replaceChildren(l.text.slice(0, shown), h("span", { class: "ghost" }, l.text.slice(shown))); if (shown >= l.text.length) { clearInterval(timer); more.classList.add("ready"); } };
    const more = h("button", { type: "button", class: "btn vert small", "data-scene": "next", on: { click: (e: Event) => { e.stopPropagation(); next(); } } }, i + 1 === lines.length && !scene.choices.length && scene.last ? scene.last : "Suite");
    box.className = `scene-box${who ? "" : " tells"}`; box.replaceChildren(who ? h("p", { class: "scene-who" }, who.name, h("small", null, who.who)) : "", text, h("div", { class: "scene-foot" }, h("span", { class: "scene-steps", "aria-hidden": "true" }, "●".repeat(i + 1), "○".repeat(lines.length - i - 1)), more)); box.onclick = next;
    timer = window.setInterval(() => { if (!root.isConnected) clearInterval(timer); else if (!document.querySelector("dialog[open]")) { shown += 2; write(); } }, 26); write(); more.focus({ preventScroll: true });
  }
  const quit = () => { clearInterval(timer); root.classList.add("out"); document.removeEventListener("keydown", stay); setTimeout(() => { if (root.isConnected) { root.remove(); end(); } }, reducedMotion() ? 0 : 220); };
  function ask() {
    if (!scene.choices.length) return quit();
    box.onclick = null; box.className = "scene-box asks";
    box.replaceChildren(h("p", { class: "scene-who" }, "Que fais-tu ?"), h("ul", null, scene.choices.map((c, i) => { const can = canChoose(sc, app.run, c); return h("li", null, h("button", { type: "button", class: "scene-choice", disabled: !can, "data-scene": `choice-${i}`, on: { click: () => {
      choose(i); app.audio.play(c.cash ? "register" : "pose"); say(c.reply, () => close(c.cash, c.reputation));
    } } }, h("span", null, c.text), (c.cash !== 0 || !can) && h("b", { class: c.cash < 0 ? "loss" : "" }, can ? signed(c.cash) : "Caisse trop vide"))); })));
    box.querySelector<HTMLElement>("button:not(:disabled)")?.focus({ preventScroll: true });
  }
  function close(cash: number, reputation: number) {
    const gains = [cash !== 0 && { icon: "pieces", text: signed(cash) }, reputation !== 0 && { icon: "reputation", text: `${reputation > 0 ? "+" : ""}${int(reputation)} de réputation` }].filter((x) => !!x), c = app.run.story.at(-1), ending = c && scene.choices[c.choice]!.ending;
    if (!gains.length && !ending) return quit();
    faces.replaceChildren(); box.className = "scene-box tells"; box.replaceChildren(ending ? h("p", { class: "scene-text" }, h("b", { class: "scene-end" }, "Fin de l'histoire. "), ending) : "", h("ul", { class: "scene-gains" }, gains.map((g) => h("li", null, pic(g.icon), g.text))), h("div", { class: "scene-foot" }, h("span"), h("button", { type: "button", class: "btn vert small ready", "data-scene": "end", on: { click: quit } }, "Retour au café")));
    if (ending) app.audio.play("unlock"); box.querySelector<HTMLElement>("button")!.focus({ preventScroll: true });
  }
  /** Le clavier reste dans la scène */
  const stay = (e: KeyboardEvent) => { if (e.key !== "Tab" || !root.isConnected || document.querySelector("dialog[open]")) return; const list = [...root.querySelectorAll<HTMLElement>("button:not(:disabled)")], i = list.indexOf(document.activeElement as HTMLElement); e.preventDefault(); list[(i + (e.shiftKey ? -1 : 1) + list.length) % list.length]?.focus(); };
  document.addEventListener("keydown", stay); if (scene.party) root.append(h("button", { type: "button", class: "btn creme small scene-skip", "data-scene": "skip", on: { click: quit } }, "Passer")); else app.audio.play("bell"); say(scene.lines, ask);
}
