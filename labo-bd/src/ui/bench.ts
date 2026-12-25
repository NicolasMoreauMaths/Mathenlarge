// L'atelier de blocs, puis la scène jouée à côté du script : on voit chaque bloc s'allumer pendant que le héros obéit.
import { addScript, drop, History, lift, liftValue, menuChoices, newPiece, removeScript, setValue, spotRef, spotsFor, toolbox, type Bench, type Piece, type Spot } from "../engine/blocks/edit.ts";
import { openingView } from "../engine/sandbox/events.ts";
import { pace } from "../engine/sandbox/pace.ts";
import { Playback } from "../engine/sandbox/playback.ts";
import { launch, passTime, resetScript, withScript, type Session, type Summary } from "../engine/session.ts";
import { countBlocks } from "../content/ast-tools.ts";
import { recordBlocked, recordChallenge, recordScene, saveDraft } from "../engine/profile.ts";
import { culprit, type Attempt } from "../engine/judge.ts";
import { isNode, type Ast, type Block, type Challenge, type Expr, type Scene, type Script } from "../schemas/index.ts";
import { arcScreen } from "./arcs.ts";
import { place, ui } from "./art.ts";
import { drawBlocks, fitBlocks, pieceView, sampleView, scriptView, type BlockView } from "./blocks.ts";
import { bubble, drawBubble, pow } from "./bubbles.ts";
import { button, clamp, h, icon, iconButton, plural, steps, tidyText } from "./dom.ts";
import type { Game, Screen, ScreenMaker } from "./game.ts";
import { boom, centre, focus, overlay, puff, scatter, spark } from "./effects.ts";
import { hintButton, stopwatch } from "./hints.ts";
import { openWords, topBar } from "./hud.ts";
import { keep } from "./play.ts";
import { StageView } from "./stage.ts";
import { challengeWonScreen, summaryScreen } from "./summary.ts";
import { bans } from "./challenges.ts";

interface Hand { piece: Piece; /** Le script d'avant, pour tout remettre en place. */ before: Ast; from: "reserve" | "etabli"; spots: Spot[] }

/** `trial` : la scène est un défi tiré de `of`. */
export const benchScreen = (scene: Scene, start: Session, trial?: { of: Scene; c: Challenge }): ScreenMaker => (g: Game): Screen => {
  let s = start; const arc = g.arcOf(scene), bench: Bench = { scene, palette: g.content.palette }, beginner = Object.keys(g.profile.scenes).length === 0, words = g.content.rules.challenges;
  g.audio.setMood("workshop"); g.audio.playBackdrop(scene.stage.backdrop); let history = new History(s.ast);
  const stop = stopwatch((t) => { if (mode === "ecrire") s = passTime(s, t); });
  let mode: "ecrire" | "jouer" = "ecrire", hand: Hand | null = null, chosen: string | null = null, moved = false, guilty: string | null = null;
  const editable = scene.stage.actors.filter((a) => a.editable), first = s.ast.scripts.find((x) => !x.locked)?.actor ?? editable[0]!.id; let actor = first;
  const stage = new StageView(g, scene, openingView(scene, scene.validation_rules.cases[0]!));
  const coords = scene.available_blocks.some((b) => ["go_to_xy", "glide_to_xy", "change_x", "change_y", "x_position", "y_position"].includes(b)); stage.grid = coords;

  // ── Le script ──
  const view = (): BlockView => ({ bench, ast: history.now, script: s.ast.scripts.find((x) => x.actor === actor && !x.locked) ?? ({ actor, hat: { op: "when_flag" } } as Script), live: true, text: (t) => g.text(t), change: (ref, slot, v) => { const n = setValue(bench, history.now, ref, slot, v); if (!n) { g.cue("block_bad"); g.toast(/[a-zà-ÿ]/i.test(v) ? "Cette case attend un nombre." : "Cette valeur ne va pas dans cette case."); return false; } g.cue("block_snap"); commit(n, false); return true; } });
  const plan = h("div", { class: "plan", "data-tip": "script" }), tabs = h("div", { class: "onglets", role: "tablist", "aria-label": "Personnages à programmer" }), shelf = h("div", { class: "rayon" }), help = h("p", { class: "aide" }), tools = h("div", { class: "outils", hidden: true, role: "toolbar", "aria-label": "Bloc choisi" });
  const undo = iconButton("arrow-counter-clockwise", "Annuler", () => { if (history.canUndo) { g.cue("block_pick"); commit(history.undo(), true, true); } }, { key: "Ctrl+Z" }), redo = iconButton("arrow-clockwise", "Rétablir", () => { if (history.canRedo) { g.cue("block_pick"); commit(history.redo(), true, true); } }, { key: "Ctrl+Y" });
  const again = button("Blocs du début", () => { commit(resetScript(scene, s).ast, true); g.toast("Les blocs du début sont revenus. Tu peux encore annuler."); }, { title: "Remettre les blocs du début", icon: "arrow-u-up-left", cls: "plat" }), counter = h("span", { class: "compte" });

  function commit(ast: Ast, redraw: boolean, still = false): void { if (guilty) { guilty = null; blame(); } if (!still) history.push(ast); s = withScript(s, history.now); keep(g, s); if (redraw) paint(); else state(); }
  function state(): void { undo.disabled = !history.canUndo; redo.disabled = !history.canRedo; const early = beginner && !moved && !history.canUndo; undo.hidden = redo.hidden = again.hidden = early; const n = countBlocks(history.now); counter.textContent = trial?.c.max_blocks ? `${n} / ${plural(trial.c.max_blocks, "bloc")}` : plural(n, "bloc"); counter.classList.toggle("trop", !!trial?.c.max_blocks && n > trial.c.max_blocks); counter.title = `Référence : ${scene.par_block_count}`; if (n && !hand && (moved || !beginner)) g.tip("placed"); }
  function paint(): void {
    const v = view(), mine = history.now.scripts.filter((x) => x.actor === actor), scroll = [plan.scrollLeft, plan.scrollTop];
    plan.replaceChildren(...(mine.length ? mine.map((x) => scriptView(v, x)) : [h("p", { class: "vide-plan" }, icon("drapeau"), g.text("Aucun script ici. Commence par poser un chapeau : il dit quand le script démarre."))]), tools);
    tabs.replaceChildren(...(editable.length > 1 || s.ast.scripts.some((x) => x.locked) ? scene.stage.actors.filter((a) => a.editable || s.ast.scripts.some((x) => x.actor === a.id)).map((a) => { const on = a.id === actor, n = history.now.scripts.filter((x) => x.actor === a.id).length, person = a.sprite === "hero" || g.content.casting.cast.some((m) => m.id === a.sprite); return h("button", { type: "button", role: "tab", class: "onglet", "aria-selected": String(on), onclick: () => { if (hand) putBack(); actor = a.id; chosen = null; g.cue("ui_click"); shelve(); paint(); } }, person && g.face(a.sprite === "hero" ? "hero" : a.sprite, a.costume, "neutre"), h("span", null, g.text(a.name)), h("small", null, String(n))); }) : [h("h2", null, g.text(`Script : ${scene.stage.actors.find((a) => a.id === actor)!.name}`))]));
    plan.scrollTo(scroll[0]!, scroll[1]!); fitPlan(); if (hand) light(); choose(chosen); state(); blame();
  }
  /** Marque le bloc qui a tout fait rater, jusqu'à ce que l'élève change son script. */
  function blame(): void { for (const b of plan.querySelectorAll<HTMLElement>(".coupable")) { b.classList.remove("coupable"); b.querySelector(".faute")?.remove(); } const b = guilty && plan.querySelector<HTMLElement>(`[data-ref="${guilty}"]`); if (b) { b.classList.add("coupable"); (b.querySelector(":scope > .mots") ?? b).append(h("span", { class: "faute" }, "Ça casse ici")); } }
  /** Un très long bloc fait d'abord maigrir la réserve et la scène, puis le texte. */
  function fitPlan(): void { const wide = plan.closest(".contenu"); if (!fitBlocks(plan) && wide && !wide.classList.contains("large")) { wide.classList.add("large"); fitBlocks(plan, 0.64); } else if (wide?.classList.contains("large")) fitBlocks(plan, 0.64); }
  plan.addEventListener("mesure", () => fitPlan());

  // ── La réserve ──
  function shelve(): void {
    const v = view(), own = history.now.scripts.find((x) => x.actor === actor && !x.locked);
    const families = toolbox(bench, own ?? { actor, hat: { op: "when_flag" } }, history.now).map((f) => ({ ...f, blocks: f.blocks.filter((b) => b.def.op !== "define_block" && !(b.def.op === "call_block" && b.given.block === "undefined")) })).filter((f) => f.blocks.length);
    shelf.replaceChildren(...families.map((f) => { const fam = g.content.palette.families.find((x) => x.id === f.family)!; return h("section", { style: { "--c": fam.color, "--b": fam.border } }, h("h3", { title: fam.description }, icon(fam.icon as "fleches"), fam.name), f.blocks.map(({ def, given }) => { const el = h("div", { class: "article", role: "button", tabindex: 0, "aria-label": `${tidyText(def.label.replace(/[{}]/g, ""))}. ${def.help}` }, sampleView(v, def, given)); const explain = () => { help.textContent = tidyText(def.help); }; el.addEventListener("pointerenter", explain); el.addEventListener("focus", explain); el.addEventListener("pointerdown", (e) => grab(e, () => fromShelf(def, given), el)); el.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); e.stopPropagation(); pick(fromShelf(def, given), true); } }); return el; })); }));
    help.textContent = "Passe sur un bloc pour savoir ce qu'il fait."; fitBlocks(shelf, 0.6);
  }
  type Source = { kind: "hat"; def: Block; given: Record<string, Expr> } | { kind: "piece"; piece: Piece; ast: Ast; from: Hand["from"] };
  const fromShelf = (def: Block, given: Record<string, Expr>): Source => def.shape === "hat" ? { kind: "hat", def, given } : { kind: "piece", piece: newPiece(bench, def.op, history.now.scripts.find((x) => x.actor === actor && !x.locked) ?? { actor, hat: { op: "when_flag" } }, history.now, given), ast: history.now, from: "reserve" };

  function hat(def: Block): void {
    // Deux chapeaux « quand je reçois » : on propose le premier message pas encore écouté.
    const heard = new Set(history.now.scripts.filter((x) => x.actor === actor && x.hat.op === def.op).map((x) => String(x.hat.args?.message))), p = def.params[0], free = p && menuChoices(bench, { actor, hat: { op: def.op } }, p, history.now).find((c) => !heard.has(String(c.value)));
    const r = addScript(bench, history.now, actor, def.op, p && free ? { [p.name]: free.value } : {}); if (!r) { g.cue("block_bad"); g.toast("Ce chapeau ne va pas ici."); return; }
    g.cue("block_snap"); moved = true; commit(r.ast, true); shelve(); plan.querySelector(`[data-script="${r.id}"]`)?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }
  /** Prend un bloc en main : les endroits possibles s'allument, on clique où on veut le poser. */
  function pick(x: Source, focus = false): void {
    if (x.kind === "hat") { hat(x.def); return; }
    if (hand) putBack(true); const before = history.now; hold(x, before); g.cue("block_pick");
    if (!hand!.spots.length) { const need = x.piece.kind === "value"; putBack(true); g.toast(need ? "Ce bloc se pose dans une case. Prends d'abord un bloc qui a une case de cette forme." : history.now.scripts.some((q) => q.actor === actor && !q.locked) ? "Ce bloc n'a pas de place dans ce script." : "Pose d'abord un chapeau : il dit quand le script démarre."); g.cue("block_bad"); return; }
    paint(); g.tip("hand"); if (focus) (plan.querySelector(".possible") as HTMLElement | null)?.focus(); else help.textContent = "Clique sur un endroit allumé pour poser le bloc. Échap pour le lâcher.";
  }
  function hold(x: Extract<Source, { kind: "piece" }>, before: Ast): void { history.now = x.ast; hand = { piece: x.piece, before, from: x.from, spots: spotsFor(bench, x.ast, x.piece).filter((q) => x.ast.scripts.find((z) => z.id === (q.kind === "pile" ? q.pile.script : q.ref.split("/")[0]))?.actor === actor) }; el.classList.add("en-main"); }
  function light(): void {
    for (const q of hand!.spots) { const e = plan.querySelector<HTMLElement>(`[data-spot="${CSS.escape(spotRef(q))}"]`); if (!e) continue; e.classList.add("possible"); e.tabIndex = 0; e.setAttribute("role", "button"); if (q.kind === "pile") e.setAttribute("aria-label", "Poser ici"); e.dataset.tip = "spots"; e.onclick = (ev) => { ev.preventDefault(); ev.stopPropagation(); put(q); }; e.onkeydown = (ev) => { const all = [...plan.querySelectorAll<HTMLElement>(".possible")], d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[ev.key]; if (d) { all[(all.indexOf(e) + d + all.length) % all.length]!.focus(); } else if (ev.key === "Enter" || ev.key === " ") put(q); else if (ev.key === "Escape") putBack(); else return; ev.preventDefault(); ev.stopPropagation(); }; }
  }
  function put(q: Spot): void {
    const x = hand!; const r = drop(bench, history.now, x.piece, q); hand = null; el.classList.remove("en-main"); history.now = x.before; if (!r) { paint(); g.cue("block_bad"); return; }
    moved = true; chosen = null; g.cue("block_snap"); commit(r.ast, true); if (r.displaced) g.toast("Le bloc qui était dans la case est retourné dans la réserve."); shelve();
    const at = q.kind === "pile" ? plan.querySelector<HTMLElement>(`[data-ref="${[q.pile.script, ...q.pile.path, q.index].join("/")}"]`) : plan.querySelector<HTMLElement>(`[data-value="${CSS.escape(spotRef(q))}"]`); at?.classList.add("pose"); if (at) { const c = (at.querySelector(".mots") ?? at).getBoundingClientRect(); spark(overlay(), c.left + 4, c.top + c.height / 2, 78); spark(overlay(), c.right - 2, c.top + c.height / 2, 54, "eclair"); } at?.scrollIntoView({ block: "nearest", inline: "nearest" });
    // Une case vide dans le bloc posé : on y met le curseur, c'est la suite logique.
    const hole = at?.querySelector<HTMLInputElement>("input.trou") ?? at?.querySelector<HTMLInputElement>("input"); if (hole && x.from === "reserve" && matchMedia("(hover: hover)").matches) hole.focus({ preventScroll: true }); else if (q.kind === "pile") at?.focus({ preventScroll: true });
  }
  function putBack(quiet = false): void { if (!hand) return; history.now = hand.before; hand = null; el.classList.remove("en-main"); if (!quiet) g.cue("block_bad"); paint(); help.textContent = ""; }
  function remove(ref: string, alone = true): void { const r = lift(history.now, ref, alone), was = plan.querySelector(`[data-ref="${ref}"] > .mots`); if (r) { if (was) { const c = centre(was); puff(overlay(), c.x, c.y, 90); } g.cue("block_trash"); chosen = null; moved = true; commit(r.ast, true); } }

  // ── Glisser-déposer ──
  function grab(e: PointerEvent, make: () => Source | null, origin: HTMLElement): void {
    if (e.button !== 0 || mode !== "ecrire") return; const x0 = e.clientX, y0 = e.clientY, box = origin.getBoundingClientRect(), touch = e.pointerType !== "mouse", inShelf = shelf.contains(origin); let drag: { ghost: HTMLElement; places: { spot: Spot; r: DOMRect; el: HTMLElement }[]; hot: Spot | null } | null = null, dead = false, src: Source | null = null, ghostHat = false;
    const begin = () => {
      src = make(); if (!src) { dead = true; return; } if (hand) putBack(true); g.coach.hide(); chosen = null; const v = view(); ghostHat = src.kind === "hat";
      const ghost = h("div", { class: "fantome" }, src.kind === "hat" ? sampleView(v, src.def, src.given) : pieceView(v, src.piece)); document.body.append(ghost); drawBlocks(ghost); g.cue("block_pick");
      if (src.kind === "piece") { hold(src, history.now); paint(); } drag = { ghost, places: [], hot: null }; measure();
    };
    const measure = () => { if (drag && hand) drag.places = hand.spots.flatMap((spot) => { const q = plan.querySelector<HTMLElement>(`[data-spot="${CSS.escape(spotRef(spot))}"]`); return q ? [{ spot, el: q, r: q.getBoundingClientRect() }] : []; }); };
    const move = (m: PointerEvent) => {
      if (m.pointerId !== e.pointerId || dead) return; const dx = m.clientX - x0, dy = m.clientY - y0;
      if (!drag) { // Au doigt, un geste vertical dans la réserve fait défiler ; un geste de côté prend le bloc.
        if (Math.hypot(dx, dy) < (touch ? 9 : 5)) return; if (touch && inShelf && shelf.scrollHeight > shelf.clientHeight + 4 && Math.abs(dy) > Math.abs(dx) * 1.3) { dead = true; end(m); return; } begin(); if (!drag) return; }
      m.preventDefault(); const { ghost, places } = drag!, left = m.clientX - Math.min(x0 - box.left, ghost.offsetWidth - 10), top = m.clientY - Math.min(y0 - box.top, 26) - (touch ? 34 : 0); ghost.style.transform = `translate(${left}px, ${top}px)`;
      const p = plan.getBoundingClientRect(), edge = 40; if (m.clientX > p.left && m.clientX < p.right) { if (m.clientY > p.bottom - edge && m.clientY < p.bottom + 30) { plan.scrollTop += 9; measure(); } else if (m.clientY < p.top + edge && m.clientY > p.top - 30) { plan.scrollTop -= 9; measure(); } }
      const reach = g.profile.settings.snap_help ? 120 : 42, value = hand?.piece.kind === "value"; let best: (typeof places)[number] | null = null, score = reach;
      for (const q of places) { const X = value ? clamp(m.clientX, q.r.left, q.r.right) : q.r.left, Y = value ? clamp(m.clientY - (touch ? 34 : 0), q.r.top, q.r.bottom) : q.r.top, d = value ? Math.hypot(m.clientX - X, m.clientY - (touch ? 34 : 0) - Y) + (q.r.width > 90 ? 4 : 0) : Math.hypot((left - X) * 0.45, top - Y); if (d < score) { score = d; best = q; } }
      if (drag!.hot !== (best?.spot ?? null)) { plan.querySelector(".chaud")?.classList.remove("chaud"); best?.el.classList.add("chaud"); drag!.hot = best?.spot ?? null; }
      el.classList.toggle("jette", hand?.from === "etabli" && !best && over(m, reserve)); plan.classList.toggle("accueille", ghostHat && over(m, plan));
    };
    const over = (m: PointerEvent, z: Element) => { const r = z.getBoundingClientRect(); return m.clientX > r.left && m.clientX < r.right && m.clientY > r.top && m.clientY < r.bottom; };
    const end = (m: PointerEvent) => {
      if (m.pointerId !== e.pointerId) return; for (const [t, f] of [["pointermove", move], ["pointerup", end], ["pointercancel", end]] as const) removeEventListener(t, f as EventListener); removeEventListener("touchmove", block);
      el.classList.remove("jette"); plan.classList.remove("accueille");
      if (!drag) { if (!dead && m.type === "pointerup") click(); return; } drag.ghost.remove(); const cancelled = m.type === "pointercancel";
      if (src?.kind === "hat") { if (!cancelled && over(m, plan)) hat(src.def); else g.cue("block_bad"); }
      else if (drag.hot && !cancelled) put(drag.hot);
      else if (hand?.from === "etabli" && !cancelled && over(m, reserve)) { const r = history.now, b = hand.before; hand = null; el.classList.remove("en-main"); history.now = b; g.cue("block_trash"); for (const q of [-30, 0, 30]) puff(overlay(), m.clientX + q, m.clientY - Math.abs(q) / 2, 70, q); moved = true; commit(r, true); shelve(); }
      else { const was = hand?.from; putBack(); help.textContent = was === "etabli" ? "Le bloc est revenu à sa place. Pour le jeter, lâche-le sur la réserve." : "Lâche le bloc près d'un endroit allumé."; }
    };
    const click = () => { if (inShelf) pick(make()!); else { const ref = origin.dataset.ref ?? null; g.cue("ui_click"); choose(ref === chosen ? null : ref); } };
    const block = (t: TouchEvent) => { if (drag) t.preventDefault(); };
    addEventListener("pointermove", move, { passive: false }); addEventListener("pointerup", end); addEventListener("pointercancel", end); addEventListener("touchmove", block, { passive: false });
  }
  plan.addEventListener("pointerdown", (e) => {
    const t = e.target as Element; if (t.closest("input,select,.outils,.possible") || t.closest(".verrou")) return; if (hand) { putBack(); return; }
    const value = t.closest<HTMLElement>("[data-value]"), stack = t.closest<HTMLElement>("[data-ref]"), hatEl = t.closest<HTMLElement>("[data-hat]");
    if (value && plan.contains(value) && (!stack || stack.contains(value))) { e.preventDefault(); const [ref, slot] = value.dataset.value!.split("#"); grab(e, () => { const r = liftValue(bench, history.now, ref!, slot!.split(".")); return r && { kind: "piece", ...r, from: "etabli" }; }, value); }
    else if (stack) { e.preventDefault(); stack.focus({ preventScroll: true }); grab(e, () => { const r = lift(history.now, stack.dataset.ref!); return r && { kind: "piece", ...r, from: "etabli" }; }, stack); }
    else choose(hatEl ? hatEl.dataset.hat! : null);
  });
  /** Un bloc choisi montre ses outils : déplacer, copier, retirer. */
  function choose(ref: string | null): void {
    plan.querySelector(".choisi")?.classList.remove("choisi"); chosen = ref; const b = ref ? plan.querySelector<HTMLElement>(`[data-ref="${ref}"],[data-hat="${ref}"]`) : null; tools.hidden = !b || !!hand || mode !== "ecrire"; if (!b || tools.hidden) { chosen = null; return; } b.classList.add("choisi"); tools.classList.remove("serre");
    const isHat = b.dataset.hat !== undefined, script = history.now.scripts.find((x) => x.id === ref!.split("/")[0])!; if (isHat && (script.hat.op === "define_block" || script.locked)) { tools.hidden = true; return; }
    tools.replaceChildren(...(isHat ? [button("Retirer le script", () => { const n = removeScript(bench, history.now, ref!); if (n) { g.cue("block_trash"); chosen = null; commit(n, true); shelve(); } }, { icon: "trash", look: "rouge" })] : [button("Déplacer", () => { const r = lift(history.now, ref!, true); if (r) pick({ kind: "piece", ...r, from: "etabli" }); }, { icon: "hand-pointing", look: "jaune", title: "Déplacer ce bloc seul" }), button("Copier", () => { const r = lift(history.now, ref!, true); if (r) pick({ kind: "piece", piece: r.piece, ast: history.now, from: "reserve" }); }, { icon: "copy", key: "D" }), button("Retirer", () => remove(ref!), { icon: "trash", look: "rouge", key: "Suppr" })]));
    const p = plan.getBoundingClientRect(), r = (b.querySelector(":scope > .mots") ?? b).getBoundingClientRect(); if (r.right - p.left + 14 + tools.offsetWidth > plan.clientWidth) tools.classList.add("serre"); tools.style.left = `${clamp(r.right - p.left + plan.scrollLeft + 12, 4, Math.max(4, plan.scrollLeft + plan.clientWidth - tools.offsetWidth - 6))}px`; let y = r.top - p.top + plan.scrollTop + r.height / 2 - tools.offsetHeight / 2; if (r.right - p.left + 12 + tools.offsetWidth > plan.clientWidth) y = r.top - p.top + plan.scrollTop - tools.offsetHeight - 6; tools.style.top = `${Math.max(plan.scrollTop + 2, y)}px`;
  }

  // ── La scène jouée ──
  let play: Playback | null = null, attempt: Attempt | null = null, shown = 0, summary: Summary | null = null, paused = false, raf = 0, last = 0;
  const frame = h("div", { class: "cadre" }, stage.el), clock = h("input", { type: "range", class: "temps", min: 0, max: 1000, value: 0, "aria-label": "Avancement de la scène", oninput: () => { if (!play) return; pause(true); play.seek((Number(clock.value) / 1000) * play.duration); stage.snap(play.view); stage.frame(play, 0); lights(); verdict.hidden = true; } });
  const run = button("Lancer la scène", () => begin(), { look: "vert", big: true, icon: "play", tip: "launch", key: "Ctrl+Entrée" }), halt = iconButton("pause", "Pause", () => { if (play?.done) show(shown); else pause(!paused); }, { look: "jaune", key: "Espace" }), step = button("Pas à pas", () => { if (!play) return; pause(true); for (const e of play.stepBlock(new Set(own()))) react(e); lights(); if (play.done) void finish(); }, { icon: "footprints", key: "→" }), replay = iconButton("skip-back", "Revoir depuis le début", () => show(shown), { key: "R" }), leave = button("Retour à l'atelier", () => edit(), { icon: "wrench", look: "bleu" });
  const speed = h("button", { type: "button", class: "btn b-papier vitesse", title: "Changer la vitesse", onclick: () => { const all = g.content.rules.settings.speeds, i = all.findIndex((x) => x.value === g.profile.settings.speed); g.save({ ...g.profile, settings: { ...g.profile.settings, speed: all[(i + 1) % all.length]!.value } }); g.cue("ui_click"); label(); } }), label = () => { speed.replaceChildren(h("span", null, `× ${String(g.profile.settings.speed).replace(".", ",")}`)); }; label();
  const trials = h("div", { class: "essais", role: "tablist", "aria-label": "Essais" }), controls = h("div", { class: "commandes" }, run, replay, halt, step, speed, clock, leave), mission = h("div", { class: "mission", "data-tip": "mission" }, h("img", { src: ui("cadenas-ouvert"), alt: "" }), h("div", null, h("b", null, "Mission"), h("p", null, g.text(scene.unlock.mission)))), verdict = h("div", { class: "verdict", hidden: true, "data-tip": "verdict" });
  const own = () => history.now.scripts.filter((x) => !x.locked).map((x) => x.id);

  function begin(): void {
    if (mode === "jouer") return; if (hand) putBack(true); (document.activeElement as HTMLElement | null)?.blur?.(); s = withScript(s, history.now); const r = launch(scene, s, g.content.rules);
    if (!r.ready) { g.cue("block_bad"); const at = r.holes[0]; g.toast(g.content.rules.notices[r.notice], { cls: "alerte" }); if (at) { const a = s.ast.scripts.find((x) => x.id === at.ref.split("/")[0])!.actor; if (a !== actor) { actor = a; shelve(); paint(); } } for (const q of r.holes) { const e = plan.querySelector<HTMLElement>(`[data-spot="${CSS.escape(spotRef({ kind: "slot", ref: q.ref, slot: q.slot }))}"]`); e?.classList.add("manque"); if (q === at) e?.scrollIntoView({ block: "center" }); } return; }
    s = r.session; attempt = r.attempt; summary = r.summary; if (attempt.outcome === "blocked" && !trial) g.save(recordBlocked(g.profile, scene.id)); if (!summary) keep(g, s);
    chosen = null; choose(null); mode = "jouer"; el.dataset.mode = "jouer"; g.coach.hide(); g.audio.setMood("run"); g.cue("run_start"); trials.hidden = attempt.cases.length < 2;
    stage.dark = trial?.c.twist === "noir"; show(attempt.shown, true); g.tip("run"); if (scene.stage.variables.length) g.tip("boxes");
  }
  function show(i: number, opening = false): void {
    shown = i; fall = null; ending = false; const c = attempt!.cases[i]!; play = new Playback(pace({ opening: c.opening, events: c.events })); verdict.hidden = true; stage.snap(play.view); clock.value = "0"; lights(); pause(false); trials.replaceChildren(...attempt!.cases.map((x, k) => h("button", { type: "button", role: "tab", class: `essai ${x.outcome}`, "aria-selected": String(k === i), title: x.label, onclick: () => { g.cue("ui_click"); show(k); } }, icon(x.outcome === "success" ? "check" : "x"), h("span", null, attempt!.cases.length > 3 ? String(k + 1) : tidyText(x.label)))));
    if (opening) requestAnimationFrame(() => { const W = frame.clientWidth, H = frame.clientHeight; if (g.calm) return; focus(stage.el, W / 2, H / 2, 850, "#fff"); const cry = g.gear.shout?.word ?? g.content.rewards.none.word; boom(frame, cry.text, cry.style, W / 2, H / 2, Math.min(W * 0.66, H), 850); });
    cancelAnimationFrame(raf); last = performance.now() + (opening && !g.calm ? 750 : 0); raf = requestAnimationFrame(loop);
  }
  function loop(now: number): void { if (!play || mode !== "jouer") return; const dt = clamp((now - last) / 1000, 0, 0.1); if (now > last) { last = now; if (!paused && !play.done) { for (const e of play.advance(dt * g.profile.settings.speed)) react(e); lights(); if (play.done) halt.replaceChildren(icon("arrow-counter-clockwise")); if (play.done) setTimeout(() => void finish(), g.calm ? 150 : fall ? 60 : 750 / Math.max(1, g.profile.settings.speed)); } stage.frame(play, dt * Math.max(1, g.profile.settings.speed)); clock.value = String(play.duration ? (play.time / play.duration) * 1000 : 1000); } raf = requestAnimationFrame(loop); }
  const react = (e: Parameters<StageView["react"]>[0]) => { stage.react(e); g.audio.playEvent(e, scene.stage.zones); if (e.type === "blocked") fall = tumble(e.gag, e.actor); };
  // ── Les ratés ──
  let fall: Promise<void> | null = null, ending = false;
  /** Joue un raté : celui du piège, sinon le suivant dans la liste de la scène. */
  function tumble(id: string | undefined, actor?: string): Promise<void> { const gag = g.content.gags.find((x) => x.id === (id ?? scene.gags[Math.max(0, s.failed_attempts - 1) % scene.gags.length])); if (!gag || g.calm) return Promise.resolve(); g.cue(gag.cue); return stage.prank(gag, actor); }
  function pause(on: boolean): void { paused = on; halt.replaceChildren(icon(on ? "play" : "pause")); halt.title = on ? "Reprendre (Espace)" : "Pause (Espace)"; halt.setAttribute("aria-label", on ? "Reprendre" : "Pause"); }
  function lights(): void {
    const lit = new Set(play ? [...play.current.values()] : []); plan.querySelectorAll(".joue").forEach((b) => { if (!lit.has((b as HTMLElement).dataset.ref!)) b.classList.remove("joue"); });
    for (const r of lit) { let b = plan.querySelector<HTMLElement>(`[data-ref="${r}"]`); if (!b && lit.size === 1) { const a = history.now.scripts.find((x) => x.id === r.split("/")[0])?.actor; if (a && a !== actor) { actor = a; paint(); b = plan.querySelector(`[data-ref="${r}"]`); } } if (b && !b.classList.contains("joue")) { b.classList.add("joue"); const q = b.getBoundingClientRect(), p = plan.getBoundingClientRect(); if (q.top < p.top || q.top > p.bottom - 40) plan.scrollTop += q.top - p.top - p.height / 3; } }
  }
  async function finish(): Promise<void> {
    if (mode !== "jouer" || !verdict.hidden || !play?.done || ending) return; ending = true; const tape = play, a = attempt!, c = a.cases[shown]!, outcome = a.outcome === "success" ? "success" : c.outcome === "success" ? (a.structure.length && shown === a.shown ? "logic_gap" : "ok") : c.outcome;
    if (outcome === "ok") { const bad = a.cases.findIndex((x) => x.outcome !== "success"); verdict.replaceChildren(h("p", { class: "gros" }, "Cet essai-là fonctionne."), h("p", null, bad >= 0 ? `Mais pas « ${g.text(a.cases[bad]!.label)} ». Un bon script marche à tous les coups.` : g.text(a.structure[0] ?? "")), h("div", { class: "boutons" }, bad >= 0 && button("Voir l'essai raté", () => show(bad), { look: "jaune", icon: "eye" }), button("Corriger mon script", () => edit(), { look: "bleu", icon: "wrench" }))); verdict.className = "verdict gap"; verdict.hidden = false; return; }
    if (outcome !== "success") {
      guilty = culprit(c, s.ast); const at = guilty && history.now.scripts.find((x) => x.id === guilty!.split("/")[0])?.actor; if (at && at !== actor) { actor = at; paint(); } else blame(); plan.querySelector(".coupable")?.scrollIntoView({ block: "nearest" });
      await (fall ?? tumble(undefined, c.events.findLast((e) => e.type === "block")?.actor)); if (mode !== "jouer" || play !== tape || !verdict.hidden) return;
    }
    const v = scene.verdicts[outcome], lines = g.hero.lines[outcome], text = v.bubbles[0]!, costume = play.view.actors[scene.stage.actors.find((x) => x.sprite === "hero")?.id ?? ""]?.costume ?? "héros", bang = pow(v.onomatopoeia.text, v.onomatopoeia.style, 4);
    g.cue(outcome === "success" ? "scene_win" : outcome === "blocked" ? "blocked" : "logic_gap");
    const say = bubble(text.kind === "caption" ? "speech" : text.kind, g.text(text.text)), who = text.who ?? "hero", member = scene.stage.actors.find((x) => x.sprite === who), look = who === "hero" ? costume : (member && play.view.actors[member.id]?.costume) ?? g.content.casting.cast.find((m) => m.id === who)!.costumes[0]!.id, face = g.face(who, look, who !== "hero" ? "parle" : outcome === "success" ? "victoire" : outcome === "blocked" ? "surpris" : "réfléchit");
    const why = outcome === "success" ? [] : [...new Set([c.blocked_text, c.notice && g.content.rules.notices[c.notice], ...(c.blocked_text ? [] : c.feedback.slice(0, 2)), ...(c.outcome === "success" || !c.blocked_text ? a.structure.slice(0, 1) : [])].filter((x): x is string => !!x))].slice(0, 3);
    const failed = a.cases.filter((x) => x.outcome !== "success").length;
    verdict.replaceChildren(bang, h("div", { class: "replique" }, face, say), h("h2", null, outcome === "success" ? "Réussi !" : outcome === "blocked" ? "Bloqué !" : "Presque..."), why.length ? h("ul", null, why.map((x) => h("li", null, g.text(x)))) : h("p", null, a.cases.length > 1 ? `Les ${a.cases.length} essais fonctionnent.` : tidyText(lines[s.seed % lines.length]!)), ...(outcome !== "success" && a.cases.length > 1 ? [h("p", { class: "note" }, `Essai : ${g.text(c.label)}. ${failed} sur ${a.cases.length} à corriger.`)] : []), ...(guilty && outcome !== "success" ? [h("p", { class: "note faute-note" }, "Dans ton script, le bloc marqué en rouge a tout déclenché.")] : []),
      h("div", { class: "boutons" }, outcome === "success" ? button(trial ? "Défi relevé !" : "Voir le bilan", () => finishScene(), { look: "jaune", big: true, icon: "trophy" }) : button("Corriger mon script", () => edit(), { look: "jaune", big: true, icon: "wrench" }), button("Revoir", () => show(shown), { icon: "skip-back" })));
    const reveal = () => { if (mode !== "jouer" || play !== mine) return; stage.clear(); verdict.className = `verdict ${outcome}`; verdict.hidden = false; requestAnimationFrame(() => drawBubble(say, { x: -14, y: say.offsetHeight * 0.62 })); verdict.querySelector<HTMLElement>(".btn")?.focus({ preventScroll: true }); if (outcome !== "success") g.tip("fail"); else { const c = centre(verdict); scatter(overlay(), c.x, c.y, 18, 420); } }, mine = play;
    if (g.calm || outcome === "logic_gap") reveal(); else { stage.impact(v.onomatopoeia.text, v.onomatopoeia.style, outcome === "success"); setTimeout(reveal, 900); }
  }
  function finishScene(): void {
    if (trial) { g.save(recordChallenge(g.profile, scene.id, summary!)); const got = g.award(); void g.go(challengeWonScreen(trial.of, trial.c, summary!, got), { word: "RELEVÉ !" }); return; }
    const r = recordScene(g.content, g.profile, summary!); g.save(r.profile); const won = g.award(); void g.go(summaryScreen(scene, summary!, r, won), { word: "FIN !" }); }
  function edit(): void {
    cancelAnimationFrame(raf); play = null; mode = "ecrire"; el.dataset.mode = "ecrire"; verdict.hidden = true; g.audio.setMood("workshop"); g.cue("page_turn");
    // Réussie mais pas validée par le bilan : l'élève préfère retoucher son script.
    if (s.phase === "done") { s = { ...s, phase: "workshop" }; keep(g, s); }
    stage.dark = false; if (trial?.c.twist === "un-coup" && attempt?.outcome !== "success") wipe(words.wiped); stage.snap(openingView(scene, scene.validation_rules.cases[attempt?.shown ?? 0]!)); lights(); paint();
  }

  // ── Les gênes d'un défi ──
  function wipe(why: string): void { guilty = null; if (hand) putBack(true); history = new History(structuredClone(scene.starter_ast)); s = withScript(s, history.now); keep(g, s); chosen = null; state(); g.cue("rub"); g.toast(why, { cls: "alerte", ms: 5200 }); }
  const total = trial?.c.seconds ?? 0, timer = total ? h("div", { class: "minuteur", role: "timer" }, icon("chrono"), h("b")) : null; let left = total;
  const tick = timer ? setInterval(() => { if (mode !== "ecrire" || document.hidden || g.busy) return; left--; if (left === 10) g.cue("alarm"); else if (left < 10 && left > 0) g.cue("dial_tick"); if (left <= 0) { left = total; if (!g.calm) boom(overlay(), "DRIIING !", "eclair", innerWidth / 2, innerHeight / 2, Math.min(innerWidth, innerHeight) * 0.8, 1000); wipe(words.time_out); shelve(); paint(); } clockFace(); }, 1000) : 0;
  function clockFace(): void { if (!timer) return; timer.querySelector("b")!.textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`; timer.classList.toggle("presse", left <= 15); } clockFace();
  if (trial) { mission.classList.add("defi"); mission.querySelector("img")!.replaceWith(icon("epees")); mission.querySelector("b")!.remove(); mission.querySelector("p")!.after(bans(g, trial.of, trial.c)); }

  const reserve = h("aside", { class: "reserve", "data-tip": "toolbox" }, h("div", { class: "corbeille" }, h("img", { src: ui("corbeille"), alt: "" }), "Lâche ici pour jeter"), shelf, help), back = () => { if (mode === "jouer") edit(); else void g.go(arcScreen(arc)); };
  const gridButton = iconButton("map-trifold", "Montrer le repère", () => { stage.grid = !stage.el.classList.contains("reperee"); g.cue("ui_click"); });
  const el = h("main", { class: "ecran-atelier avec-barre", "data-mode": "ecrire", style: { "--decor": `url(${place(scene.stage.backdrop)})` } }, topBar(g, { back: { label: "Retour", go: back }, title: tidyText(scene.title), sub: trial ? tidyText(`Défi · ${trial.of.title}`) : steps("atelier"), right: trial ? [timer, iconButton("book-open", "Lexique", () => openWords(g))] : [iconButton("notebook", "Relire le carnet", () => recall()), iconButton("book-open", "Lexique", () => openWords(g)), hintButton(g, scene, () => s, (n) => { s = n; keep(g, s); })] }),
    h("div", { class: "contenu" }, reserve, h("section", { class: "etabli" }, h("header", null, tabs), plan, h("footer", { class: "actions" }, counter, undo, redo, again)), h("section", { class: "vue" }, frame, verdict, trials, controls, mission)));
  gridButton.classList.add("btn-repere"); frame.append(gridButton); trials.hidden = true;
  function recall(): void { g.cue("page_turn"); const facts = scene.escape_clues.flatMap((c) => c.reveals.map((f) => ({ c, f }))).filter(({ c }) => s.skipped || s.investigation.opened.includes(c.id)); g.dialog(h("div", { class: "feuille petite rappel" }, h("h2", null, h("img", { src: ui("carnet"), alt: "" }), "Mon carnet"), h("p", { class: "mission-rappel" }, h("b", null, "Mission : "), g.text(scene.unlock.mission)), h("ul", null, facts.map(({ c, f }) => h("li", null, h("small", null, c.name), h("p", null, g.text(f.evidence.replace(/\s*[|/]\s+/g, " · "))))))), { label: "Carnet" }); }
  const watch = new ResizeObserver(() => { fitPlan(); fitBlocks(shelf, 0.6); }); void saveDraft; void isNode;

  return { el, back, leave: () => { cancelAnimationFrame(raf); clearInterval(tick); stop(); watch.disconnect(); stage.destroy(); if (hand) history.now = hand.before; if (s.phase === "workshop") { s = withScript(s, history.now); keep(g, s); } },
    ready: () => { void document.fonts.ready.then(() => { shelve(); paint(); watch.observe(plan); watch.observe(shelf); g.tip("bench"); if (coords) g.tip("coordinates"); }); },
    key: (e) => {
      const k = e.key, ctrl = e.ctrlKey || e.metaKey, inField = e.target instanceof HTMLInputElement && e.target.type === "text"; if (inField) return;
      if (ctrl && k === "Enter") { begin(); return true; } if (ctrl && k.toLowerCase() === "z") { (e.shiftKey ? redo : undo).click(); return true; } if (ctrl && k.toLowerCase() === "y") { redo.click(); return true; } if (ctrl || e.altKey) return;
      if (k === "Escape") { if (hand) putBack(); else if (chosen) choose(null); else if (mode === "jouer") edit(); return true; }
      if (k.toLowerCase() === "i") { (el.querySelector(".indice") as HTMLElement | null)?.click(); return true; } if (k.toLowerCase() === "m") { (el.querySelector(".son") as HTMLElement).click(); return true; }
      if (mode === "jouer") { if (k === " " && !(e.target instanceof HTMLButtonElement)) { halt.click(); return true; } if (k === "ArrowRight" && !(e.target as Element).closest("[type=range]")) { step.click(); return true; } if (k.toLowerCase() === "r") { show(shown); return true; } return; }
      const at = (e.target as HTMLElement).closest?.<HTMLElement>("[data-ref]"), ref = at?.dataset.ref ?? chosen; if (!ref) return;
      if ((k === "Delete" || k === "Backspace") && ref.includes("/")) { remove(ref); return true; } if (at && (k === "Enter" || k === " ")) { choose(ref); (tools.querySelector("button") as HTMLElement | null)?.focus(); return true; } if (k.toLowerCase() === "d" && ref.includes("/")) { choose(ref); (tools.children[1] as HTMLElement).click(); return true; }
      if (at && (k === "ArrowDown" || k === "ArrowUp")) { const all = [...plan.querySelectorAll<HTMLElement>("[data-ref]")]; all[clamp(all.indexOf(at) + (k === "ArrowDown" ? 1 : -1), 0, all.length - 1)]!.focus(); return true; }
    } };
};
