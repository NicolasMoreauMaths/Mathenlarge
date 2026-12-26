// L'ouverture : on commence par la fin. Un script déjà prêt, un seul bouton, et tout explose. L'histoire vient après.
import { openingScene } from "../engine/opening.ts";
import { openingView } from "../engine/sandbox/events.ts";
import { pace } from "../engine/sandbox/pace.ts";
import { Playback } from "../engine/sandbox/playback.ts";
import { Sandbox } from "../engine/sandbox/sandbox.ts";
import { place, preload, stageFigure } from "./art.ts";
import { drawBlocks, fitBlocks, scriptView } from "./blocks.ts";
import { button, clamp, h, tidyText } from "./dom.ts";
import { boom, centre, focus, overlay, scatter, shake } from "./effects.ts";
import type { Game, Screen } from "./game.ts";
import { heroScreen } from "./heroes.ts";
import { comicScreen } from "./comic.ts";
import { phone } from "./phone.ts";
import { StageView } from "./stage.ts";
import { STAGE_POSES } from "../content/look.ts";

export function openingScreen(g: Game): Screen {
  const o = g.content.opening, scene = openingScene(o), first = { setup: o.setup }, stage = new StageView(g, scene, openingView(scene, first)), script = o.script.scripts[0]!;
  g.audio.playArc(g.content.arcs[0]!.id); g.audio.setMood("workshop"); g.audio.playBackdrop(o.stage.backdrop);
  void preload(["civil", "héros"].flatMap((k) => STAGE_POSES.map((p) => stageFigure(g.hero.id, k, p).src)));
  const plan = h("div", { class: "plan" }), go = button(o.button, () => start(), { look: "rouge", big: true, icon: "play", cls: "gros-bouton" }), guide = h("div", { class: "invite" }, g.face("phylactere", "terrain"), h("p", null, tidyText(o.invite)));
  let play: Playback | null = null, raf = 0, last = 0, struck = false;
  const story = () => void g.go(comicScreen(o.panels, null, tidyText(o.title), () => void g.go(heroScreen), { last: "Choisir mon héros", sub: "Prologue", back: () => void g.go(heroScreen) }), {});
  function start(): void {
    if (play) return; go.disabled = true; guide.classList.add("parti"); go.classList.add("parti"); g.audio.setMood("run"); g.cue("run_start");
    const box = new Sandbox(scene, o.script.scripts, first, g.content.rules).run(); play = new Playback(pace({ opening: box.opening, events: box.events })); last = performance.now(); raf = requestAnimationFrame(loop);
    if (!g.calm) focus(stage.el, stage.el.clientWidth / 2, stage.el.clientHeight / 2, 700, "#fff");
  }
  function loop(now: number): void {
    const dt = clamp((now - last) / 1000, 0, 0.1); last = now;
    for (const e of play!.advance(dt * 1.15)) { stage.react(e); g.audio.playEvent(e, []); if (e.type === "onomatopoeia" && !struck) { struck = true; g.cue("splash"); const c = centre(stage.el), w = Math.min(innerWidth * 0.8, innerHeight * 1.3); boom(overlay(), o.boom.text, o.boom.style, c.x, c.y, w, 1100); if (!g.calm) { scatter(overlay(), c.x, c.y, 46, innerWidth * 0.5); shake(el, true); } } }
    const lit = new Set(play!.current.values()); for (const b of plan.querySelectorAll<HTMLElement>("[data-ref]")) b.classList.toggle("joue", lit.has(b.dataset.ref!));
    stage.frame(play!, dt * 1.15);
    if (play!.done) setTimeout(story, g.calm ? 300 : 900); else raf = requestAnimationFrame(loop);
  }
  const el = h("main", { class: "ecran-ouverture", style: { "--decor": `url(${place(o.stage.backdrop)})` } }, h("div", { class: "cadre" }, stage.el), h("div", { class: "cote" }, guide, plan, go), button("Passer", () => void g.go(heroScreen), { cls: "passer", icon: "skip-forward" }));
  return { el, back: () => void g.go(heroScreen), leave: () => { cancelAnimationFrame(raf); stage.destroy(); },
    ready: () => void document.fonts.ready.then(() => { plan.replaceChildren(scriptView({ bench: { scene, palette: g.content.palette }, ast: o.script, script, live: false, text: (t: string) => g.text(t), change: () => false }, script)); drawBlocks(plan); fitBlocks(plan, 0.7); /* Sur téléphone, tout le script se voit d'un coup : c'est le premier que l'élève regarde. */ for (let z = Number(plan.style.getPropertyValue("--z")); phone && z > 0.6 && plan.scrollHeight > plan.clientHeight + 1;) { z -= 0.04; plan.style.setProperty("--z", z.toFixed(2)); drawBlocks(plan); } go.focus({ preventScroll: true }); }),
    key: (e) => { if (e.key === " " && !(e.target instanceof HTMLButtonElement)) { start(); return true; } if (e.key === "Escape") { void g.go(heroScreen); return true; } } };
}
