// Les tables de jeu des esquisses : la télécommande, l'intrus à barrer, le piège à poser, les suspects, la poursuite.
// Chacune remplace l'éditeur de blocs dans l'atelier. Le script, lui, reste un vrai script : on le voit s'écrire et se jouer.
import { menuChoices } from "../engine/blocks/edit.ts";
import { chase, judge, pathOf, playCase } from "../engine/judge.ts";
import { pressed, putTrap, without } from "../engine/sketches.ts";
import type { Hole } from "../engine/judge.ts";
import type { Ast, Scene, Script, Sketch, SketchGame, Stmt } from "../schemas/index.ts";
import { tool } from "./art.ts";
import { drawBlocks, fitBlocks, scriptView, type BlockView } from "./blocks.ts";
import { button, clamp, h, icon, tidyText, type Kid } from "./dom.ts";
import { centre, overlay, puff } from "./effects.ts";
import type { Game } from "./game.ts";
import { byFinger, phone } from "./phone.ts";
import type { Reel } from "./reel.ts";
import type { StageView } from "./stage.ts";
import { dialOf, suspects, TABLES } from "./tables.ts";

/** Ce que l'atelier attend d'un éditeur, quel qu'il soit. */
export interface Desk {
  plan: HTMLElement; tabs: HTMLElement; reserve: HTMLElement; bar: HTMLElement;
  readonly now: Ast; actor: string; readonly holding: boolean; readonly chosen: string | null; guilty: string | null;
  paint(): void; shelve(): void; choose(ref: string | null): void; putBack(quiet?: boolean): void; showHoles(holes: readonly Hole[]): void;
  lights(lit: ReadonlySet<string>): void; restart(ast: Ast): void; key(e: KeyboardEvent): boolean | void; open(): void; close(): void;
  /** Ce qui empêche de lancer la scène, dit à l'élève. */
  ready?: () => string | null;
  /** Remplace la scène tant qu'on n'a pas lancé. */
  board?: HTMLElement;
  /** La table répond elle-même à ce lancement : la scène ne se joue pas. */
  launch?: () => boolean;
  /** Le film à revoir en ce moment, quand il change d'une manche à l'autre. */
  film?: () => Ast | null;
}
export interface DeskOptions {
  scene: Scene; sketch: Sketch; ast: Ast; stage: StageView; reel: Reel;
  busy: () => boolean; changed: (ast: Ast) => void;
  /** Essais déjà ratés. */
  failed: number;
  /** Le but est atteint pendant qu'on pilote : la scène se rejoue en entier. */
  won: () => void;
  /** Montre le film du moment. */
  replay?: () => void;
  /** Le gag d'un obstacle. */
  gag: (id: string | undefined, actor?: string) => Promise<void>;
}
const DESKS = new Set<SketchGame["type"]>(["piloter", "poursuivre", "viser", "intrus", "piège", "détective", "plier", "fabriquer", "rythmer", "interroger", "crocheter", "calculer", "repérer", "aiguiller", "câbler", "ranger", "stopper"]);
export const hasDesk = (k: Pick<Sketch, "game">): boolean => DESKS.has(k.game.type);

export function sketchDesk(g: Game, o: DeskOptions): Desk {
  const { scene, stage, reel } = o, game = o.sketch.game, bench = { scene, palette: g.content.palette }, own = (a: Ast): Script => a.scripts.find((s) => !s.locked)!, actor = own(scene.starter_ast).actor, first = scene.stage.actors.find((a) => a.id === actor)!;
  const plan = h("div", { class: "plan", "data-tip": "script" }), tabs = h("div", { class: "onglets" }), reserve = h("aside", { class: "reserve telecommande" }), bar = h("footer", { class: "actions" });
  const same = (a: Ast, b: Ast) => JSON.stringify(own(a)) === JSON.stringify(own(b));
  let ast = o.ast, watch: ResizeObserver | null = null;
  const view = (a: Ast): BlockView => ({ bench, ast: a, script: own(a), live: false, refs: true, text: (t) => g.text(t) });
  const script = (a: Ast, s: Script = own(a)) => scriptView({ ...view(a), script: s }, s);
  const fit = () => { const cards = plan.querySelectorAll<HTMLElement>(".suspect"); if (cards.length) cards.forEach((c) => fitBlocks(c, 0.55)); else fitBlocks(plan, 0.62);
    // « Le bon bloc », au téléphone : tout le script se voit d'un coup, aucune réponse n'attend sous le bord.
    for (let z = Number(plan.style.getPropertyValue("--z")) || 1; phone && plan.classList.contains("a-montrer") && z > 0.66 && plan.scrollHeight > plan.clientHeight + 1; ) { z -= 0.03; plan.style.setProperty("--z", z.toFixed(2)); drawBlocks(plan); } };
  const set = (a: Ast) => { ast = a; o.changed(a); };
  const title = (t: Kid) => tabs.replaceChildren(h("h2", null, t));
  title(g.text(`Script : ${first.name}`));

  const base: Omit<Desk, "now"> = {
    plan, tabs, reserve, bar, actor, holding: false, chosen: null, guilty: null,
    paint: () => { plan.replaceChildren(script(ast)); fit(); }, shelve: () => {}, choose: () => {}, putBack: () => {}, showHoles: () => {}, restart: (a) => { ast = a; },
    lights: (lit) => {
      plan.querySelectorAll<HTMLElement>(".joue").forEach((b) => { if (!lit.has(b.dataset.ref!)) b.classList.remove("joue"); });
      for (const r of lit) { const b = plan.querySelector<HTMLElement>(`[data-ref="${r}"]`); if (!b || b.classList.contains("joue")) continue; b.classList.add("joue"); const q = b.getBoundingClientRect(), p = plan.getBoundingClientRect(); if (q.top < p.top || q.bottom > p.bottom - 8) plan.scrollTop += q.top - p.top - p.height / 2; }
    },
    key: () => {}, open: () => { desk.paint(); watch = new ResizeObserver(fit); watch.observe(plan); }, close: () => { watch?.disconnect(); reel.stop(); },
  };
  // `guilty` reste vide : montrer le bloc fautif donnerait la réponse.
  const desk: Desk = Object.defineProperties({ ...base } as Desk, { now: { get: () => ast }, guilty: { configurable: true, get: () => null, set: () => {} } });
  const table = { g, o, desk, own, actor, name: first.name, script, fit, set, title, lights: base.lights }; let film: Ast | null = null;
  (TABLES[game.type] as ((t: Parameters<NonNullable<typeof TABLES.plier>>[0], game: SketchGame) => void) | undefined)?.(table, game);

  // ── Au volant : chaque ordre s'ajoute au script et se joue aussitôt ──
  if (game.type === "piloter" || game.type === "poursuivre" || game.type === "viser") {
    const chasing = game.type === "poursuivre", aiming = game.type === "viser", most = game.most ?? 60, mine = new Set([own(scene.starter_ast).id]), goal = scene.validation_rules.cases[0]!.goals.find((x) => x.type === "meets"), record = (a: Ast) => judge(scene, a, g.content.rules).cases[0]!; let shut = false;
    const again = button("Recommencer", () => { if (shut) return; g.cue("block_trash"); start(); }, { icon: "eraser", cls: "plat" }), back = button("Effacer le dernier", () => { const body = own(ast).body; if (shut || o.busy() || !body.length) return; g.cue("rub"); set(without(ast, body.length - 1)); desk.paint(); }, { icon: "backspace", cls: "effacer" }), score = h("div", { class: "tours", role: "status" });
    const empty = scene.starter_ast; bar.append(...(chasing || aiming ? [score, again] : [again]));
    const start = () => { set(empty); desk.paint(); };
    const lamps = aiming && !goal ? scene.validation_rules.cases[0]!.goals.filter((x) => x.type === "zone") : [];
    const state = () => { const n = own(ast).body.length; if (lamps.length) { const at = record(ast).events.reduce((s, e) => { if (e.type === "zone") s.set(e.zone, e.state); return s; }, new Map<string, string>()); score.replaceChildren(h("span", null, lamps.map((x) => h("i", { class: x.type === "zone" && at.get(x.zone) === x.state ? "plein" : "" }, icon("star"))))); } back.disabled = again.disabled = !n; if (!goal) return; const c = record(ast), hits = n ? chase(c.opening, c.events, goal.actor, goal.other) : 0; score.replaceChildren(h("span", null, Array.from({ length: goal.times }, (_, i) => h("i", { class: i < hits ? "plein" : "" }, icon("lightning")))), h("small", null, `Tour ${n}/${most}`)); };
    desk.paint = () => { base.paint(); state(); plan.scrollTop = plan.scrollHeight; if (!o.busy()) reel.settle(record(ast)); };
    const press = (key: Stmt, el: HTMLElement) => {
      if (shut || o.busy()) return; reel.finish(); if (shut) return; const before = ast, n = own(ast).body.length; if (n >= most) return;
      g.cue("dial_tick"); el.classList.remove("appui"); void el.offsetWidth; el.classList.add("appui"); set(pressed(ast, key)); base.paint(); state(); plan.scrollTop = plan.scrollHeight; plan.querySelector(`[data-ref="${own(ast).id}/${n}"]`)?.classList.add("pose"); g.cue("block_snap");
      const c = record(ast), hits = goal ? chase(c.opening, c.events, goal.actor, goal.other) : 0, trap = c.events.find((e) => e.type === "blocked");
      reel.play(c, { skip: n, scripts: mine, done: () => {
        // Un tir dans le vide s'efface : on a vu où il tombait.
        if (aiming && !goal && !c.events.slice(c.events.findLastIndex((e) => e.type === "block" && mine.has(e.script))).some((e) => e.type === "touch" && e.actor === actor)) { shut = true; g.cue("splash"); g.toast(tidyText(`À côté ! Le tir est tombé en x : ${key.args!.x}, y : ${key.args!.y}.`.replace(/-/g, "−")), { cls: "alerte" }); setTimeout(() => { shut = false; if (o.busy()) return; set(before); desk.paint(); }, g.calm ? 200 : 900); return; }
        if (trap?.type === "blocked") { shut = true; void o.gag(trap.gag, trap.actor).then(() => { shut = false; if (o.busy()) return; g.toast(trap.text, { cls: "alerte" }); set(before); desk.paint(); }); return; }
        if (hits) { stage.shout(["PAF !", "PIF !", "POUF !"][(hits - 1) % 3]!); g.cue("thump"); }
        if (c.outcome === "success") { shut = true; setTimeout(() => { shut = false; if (o.busy()) return; g.toast(g.content.rules.sketches.written); o.won(); }, g.calm ? 200 : 900); }
        else if (own(ast).body.length >= most) { g.cue("block_bad"); g.toast(g.content.rules.sketches.lost, { cls: "alerte" }); start(); }
      } });
    };
    if (game.type === "viser") {
      const step = game.step, v = scene.stage.view, tick = () => g.cue("dial_tick"), me = scene.stage.actors.find((q) => q.id === own(scene.starter_ast).actor)!, X = dialOf({ label: "x", min: v.x_min, max: v.x_max, step, value: game.axis === "y" ? me.x : 0, tick, changed: () => {} }), Y = dialOf({ label: "y", min: v.y_min, max: v.y_max, step, value: game.axis === "x" ? me.y : 0, tick, changed: () => {} });
      const fire: HTMLButtonElement = h("button", { type: "button", class: "gros-stop feu", onclick: () => press({ op: "go_to_xy", args: { x: X.value, y: Y.value } }, fire) }, h("b", null, "Feu !"));
      reserve.className = "reserve pupitre canon"; reserve.append(h("h2", null, h("img", { src: tool("faisceau"), alt: "" }), "Le viseur"), h("div", { class: "axes-tir" }, game.axis === "y" ? null : h("label", null, h("b", null, "x"), X.el), game.axis === "x" ? null : h("label", null, h("b", null, "y"), Y.el)), fire);
      desk.key = (e) => { if (e.ctrlKey || e.metaKey || e.altKey || o.busy()) return; const d = { ArrowLeft: [X, -1], ArrowRight: [X, 1], ArrowUp: [Y, 1], ArrowDown: [Y, -1] }[e.key] as [typeof X, 1 | -1] | undefined; if (d && d[0] === (game.axis === "x" ? Y : game.axis === "y" ? X : null)) return true; if (d) { d[0].turn(d[1]); return true; } if (e.key === " " && !(e.target instanceof HTMLButtonElement)) { if (!e.repeat) fire.click(); return true; } };
    }
    const keys = (game.type === "viser" ? [] : game.keys).map((key, i) => {
      const words = blockWords(key);
      // En course-poursuite, on touche directement le lieu, sur la scène.
      if (chasing) { const z = scene.stage.zones.find((x) => x.id === key.args?.target)!, el: HTMLButtonElement = h("button", { type: "button", class: "cible", "aria-label": words, onclick: (e: Event) => { e.stopPropagation(); press(key, el); } }); stage.pin(el, z.x, z.y, Math.max(z.w, z.h) + 34); return el; }
      const el: HTMLButtonElement = h("button", { type: "button", class: "touche-tele", style: { "--touche": `url(${tool(`touche-${i % 5}` as "touche-0")})` }, title: `Touche ${i + 1}`, "aria-label": words, onclick: () => press(key, el) }, h("i", null, pictogram(key)), h("span", null, tidyText(key.op === "broadcast" ? String(key.args?.message) : words))); return el;
    });
    if (game.type === "piloter") reserve.append(h("h2", null, h("img", { src: tool("robot"), alt: "" }), "Télécommande"), h("div", { class: "boitier-tele" }, keys), back);
    if (!aiming) desk.key = (e) => { if (e.ctrlKey || e.metaKey || e.altKey) return; const k = Number(e.key); if (k >= 1 && k <= keys.length) { keys[k - 1]!.click(); return true; } if (e.key === "Backspace" && !chasing) { back.click(); return true; } };
  }

  // ── L'intrus : un bloc à barrer ──
  if (game.type === "intrus") {
    const full = scene.starter_ast, n = own(full).body.length; let out: number | null = [...Array(n).keys()].find((i) => same(without(full, i), o.ast)) ?? null;
    const mark = () => { plan.querySelectorAll<HTMLElement>("[data-ref]").forEach((b, i) => { b.classList.toggle("raye", i === out); b.setAttribute("aria-pressed", String(i === out)); }); bar.replaceChildren(h("p", null, icon(out === null ? "hand-pointing" : "eraser"), out === null ? "Touche un bloc pour le barrer." : "Bloc barré. Touche-le encore pour le remettre.")); };
    const strike = (i: number) => { if (o.busy()) return; out = out === i ? null : i; g.cue(out === null ? "block_pick" : "rub"); set(without(full, out)); mark(); const b = plan.querySelectorAll<HTMLElement>("[data-ref]")[i]; if (b && out !== null) { const c = centre(b); puff(overlay(), c.x, c.y, 80); } };
    desk.paint = () => { plan.replaceChildren(script(full)); fit(); mark(); };
    // Une fois un bloc barré, les autres changent de numéro.
    desk.lights = (lit) => base.lights(new Set([...lit].map((r) => { const [id, i] = r.split("/"); return out !== null && Number(i) >= out ? `${id}/${Number(i) + 1}` : r; })));
    plan.classList.add("a-barrer");
    plan.addEventListener("click", (e) => { const b = (e.target as Element).closest<HTMLElement>("[data-ref]"); if (b) strike(Number(b.dataset.ref!.split("/")[1])); });
    plan.addEventListener("keydown", (e) => { const b = (e.target as Element).closest<HTMLElement>("[data-ref]"); if (b && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); strike(Number(b.dataset.ref!.split("/")[1])); } });
  }

  // ── Le piège : un objet à poser sur la scène ──
  if (game.type === "piège") {
    const z = scene.stage.zones.find((x) => x.id === game.zone)!, v = scene.stage.view, STEP = game.step, home = { x: z.x, y: z.y }, el = h("button", { type: "button", class: "piege-libre", "aria-label": `${z.name} : déplace-la avec les flèches` }, h("i", { "aria-hidden": "true" }, icon("fleches")));
    const place = (x: number, y: number) => { const X = game.along === "y" ? home.x : clamp(Math.round(x / STEP) * STEP, v.x_min + z.w / 2, v.x_max - z.w / 2), Y = game.along === "x" ? home.y : clamp(Math.round(y / STEP) * STEP, v.y_min + z.h / 2 + 5, v.y_max - z.h / 2 - 5); if (X === z.x && Y === z.y) return; putTrap(scene, z.id, X, Y); stage.moved(z.id); stage.pin(el, X, Y, z.w + 26, z.h + 26); g.cue("dial_tick"); };
    stage.pin(el, z.x, z.y, z.w + 26, z.h + 26); stage.moved(z.id);
    el.addEventListener("pointerdown", (e) => {
      if (o.busy() || e.button !== 0) return; e.preventDefault(); e.stopPropagation(); el.setPointerCapture(e.pointerId); el.classList.add("tenu"); g.cue("block_pick"); const a = stage.locate(e.clientX, e.clientY), dx = z.x - a.x, dy = z.y - a.y;
      const move = (m: PointerEvent) => { const p = stage.locate(m.clientX, m.clientY); place(p.x + dx, p.y + dy); }, end = () => { el.classList.remove("tenu"); g.cue("block_snap"); el.removeEventListener("pointermove", move); el.removeEventListener("pointerup", end); el.removeEventListener("pointercancel", end); };
      el.addEventListener("pointermove", move); el.addEventListener("pointerup", end); el.addEventListener("pointercancel", end);
    });
    el.addEventListener("keydown", (e) => { const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key]; if (!d || o.busy()) return; e.preventDefault(); e.stopPropagation(); place(z.x + d[0]! * STEP, z.y + d[1]! * STEP); });
    bar.append(h("p", null, icon("hand-pointing"), byFinger ? "Fais glisser l'objet en pointillé." : "Attrape l'objet en pointillé, et pose-le au bon endroit."));
  }

  // ── L'enquête : trois scripts, un coupable ──
  if (game.type === "détective") {
    // L'indice change avec le coupable : ses traces de pas, ou son film.
    const trail = scene.validation_rules.cases[0]!.goals.find((x) => x.type === "path");
    suspects(table, game.scripts, game.answer, { title: "Les trois suspects", ask: phone ? "Touche A, B ou C pour lire et accuser." : "Touche le script que tu soupçonnes.", chosen: (l) => `Tu accuses le script ${l}. Lance la scène pour vérifier.`,
      clue: (culprit, again) => { film = culprit; if (game.clue === "traces" && trail?.type === "path") { const c = playCase(scene, culprit, scene.validation_rules.cases[0]!, g.content.rules); stage.tracks(pathOf(c.opening.actors[trail.actor]!, c.events, trail.actor)); } else if (again) setTimeout(() => o.replay?.(), g.calm ? 300 : 900); } });
    desk.film = () => film;
  }
  return desk;

  /** Le bloc écrit en mots : « avancer de 80 pas ». */
  function blockWords(s: Stmt): string {
    const d = bench.palette.blocks.find((b) => b.op === s.op)!;
    return d.label.replace(/\{([a-z_]+)\}/g, (_, n: string) => { const p = d.params.find((x) => x.name === n)!, v = String(s.args?.[n] ?? ""), c = menuChoices(bench, own(scene.starter_ast), p, scene.starter_ast).find((x) => String(x.value) === v); return p.type === "text" && !c ? `« ${v} »` : (p.type === "direction" ? /\((.+)\)/.exec(c?.label ?? "")?.[1] : c?.label) ?? v; }).replace(/\s+/g, " ").replace("à vers", "vers").trim();
  }
  function pictogram(s: Stmt): Node {
    if (s.op === "broadcast") { const to = scene.starter_ast.scripts.find((x) => x.hat.op === "when_receive" && x.hat.args?.message === s.args?.message)?.actor, who = scene.stage.actors.find((x) => x.id === to); if (who && g.content.casting.cast.some((m) => m.id === who.sprite)) return g.face(who.sprite, who.costume, "neutre"); return icon("megaphone"); }
    if (s.op === "turn_left" || s.op === "turn_right") return icon(s.op === "turn_left" ? "arrow-counter-clockwise" : "arrow-clockwise");
    if (s.op !== "point_direction") return icon(({ move_steps: "footprints", say_for: "chat-circle-text" } as const)[s.op as "move_steps"] ?? "play");
    const el = icon("arrow-fat-up"); el.style.rotate = `${Number(s.args?.degrees)}deg`; return el;
  }
}
