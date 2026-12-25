// L'éditeur de blocs : la réserve, le script et les gestes. Il sert à l'atelier d'une scène et à l'atelier libre.
import { addScript, drop, History, lift, liftValue, menuChoices, newPiece, removeScript, setValue, spotRef, spotsFor, toolbox, type Bench, type Piece, type Spot } from "../engine/blocks/edit.ts";
import { countBlocks } from "../content/ast-tools.ts";
import type { Hole } from "../engine/judge.ts";
import type { Ast, Block, Expr, PlayScene, Script } from "../schemas/index.ts";
import { ui } from "./art.ts";
import { drawBlocks, fitBlocks, pieceView, sampleView, scriptView, type BlockView } from "./blocks.ts";
import { button, clamp, h, icon, iconButton, plural, tidyText } from "./dom.ts";
import { centre, overlay, puff, spark } from "./effects.ts";
import type { Game } from "./game.ts";
import { bigField, phone } from "./phone.ts";

interface Hand { piece: Piece; /** Le script d'avant, pour tout remettre en place. */ before: Ast; from: "reserve" | "etabli"; spots: Spot[] }
export interface EditorOptions {
  scene: PlayScene; ast: Ast;
  /** L'écran entier : il change d'allure quand on tient un bloc. */
  root: () => HTMLElement;
  /** Vrai pendant que la scène se joue : on ne touche plus au script. */
  busy: () => boolean;
  /** Le script vient de changer. */
  changed: (ast: Ast) => void;
  /** Rend les blocs du début. Sans cette fonction, le bouton n'existe pas. */
  reset?: () => Ast;
  /** Le script vient d'être redessiné. */
  painted?: () => void;
  max?: number; par?: number; beginner?: boolean;
}
export type Editor = ReturnType<typeof blockEditor>;

export function blockEditor(g: Game, o: EditorOptions) {
  const bench: Bench = { scene: o.scene, palette: g.content.palette }, beginner = !!o.beginner; let history = new History(o.ast), hand: Hand | null = null, chosen: string | null = null, moved = false, posing = false, guilty: string | null = null;
  const editable = () => bench.scene.stage.actors.filter((a) => a.editable); let actor = history.now.scripts.find((x) => !x.locked)?.actor ?? editable()[0]!.id;

  // ── Le script ──
  const view = (): BlockView => ({ bench, ast: history.now, script: history.now.scripts.find((x) => x.actor === actor && !x.locked) ?? ({ actor, hat: { op: "when_flag" } } as Script), live: true, text: (t) => g.text(t), change: (ref, slot, v) => { const n = setValue(bench, history.now, ref, slot, v); if (!n) { g.cue("block_bad"); g.toast(/[a-zà-ÿ]/i.test(v) ? "Cette case attend un nombre." : "Cette valeur ne va pas dans cette case."); return false; } g.cue("block_snap"); commit(n, false); return true; },
    ...(phone ? { fill: (input: HTMLInputElement, label: string, number: boolean, negative: boolean) => bigField(input, { label: /^[a-z]/.test(label) ? `Que mettre dans cette case ?` : label, number, negative, tick: () => g.cue("dial_tick"), dialog: (el, name) => g.dialog(el, { label: name, cls: "haut", bare: true }), done: (v) => { input.value = v; input.dispatchEvent(new Event("change")); if (input.value === v) { input.dispatchEvent(new CustomEvent("mesure", { bubbles: true })); } paint(); } }) } : {}) });
  const plan = h("div", { class: "plan", "data-tip": "script" }), tabs = h("div", { class: "onglets", role: "tablist", "aria-label": "Personnages à programmer" }), shelf = h("div", { class: "rayon" }), help = h("p", { class: "aide" }), tools = h("div", { class: "outils", hidden: true, role: "toolbar", "aria-label": "Bloc choisi" });
  const undo = iconButton("arrow-counter-clockwise", "Annuler", () => { if (history.canUndo) { g.cue("block_pick"); commit(history.undo(), true, true); } }, { key: "Ctrl+Z" }), redo = iconButton("arrow-clockwise", "Rétablir", () => { if (history.canRedo) { g.cue("block_pick"); commit(history.redo(), true, true); } }, { key: "Ctrl+Y" });
  const again = button("Blocs du début", () => { commit(o.reset!(), true); g.toast("Les blocs du début sont revenus. Tu peux encore annuler."); }, { title: "Remettre les blocs du début", icon: "arrow-u-up-left", cls: "plat" }), counter = h("span", { class: "compte" });

  function commit(ast: Ast, redraw: boolean, still = false): void { if (guilty) { guilty = null; blame(); } if (!still) history.push(ast); o.changed(history.now); if (redraw) paint(); else state(); }
  function state(): void { undo.disabled = !history.canUndo; redo.disabled = !history.canRedo; const early = beginner && !moved && !history.canUndo; undo.hidden = redo.hidden = early; again.hidden = early || !o.reset; const n = countBlocks(history.now); counter.textContent = o.max ? `${n} / ${plural(o.max, "bloc")}` : plural(n, "bloc"); counter.classList.toggle("trop", !!o.max && n > o.max); if (o.par) counter.title = `Référence : ${o.par}`; if (n && !hand && !posing && (moved || !beginner)) g.tip("placed"); }
  function paint(): void {
    const v = view(), mine = history.now.scripts.filter((x) => x.actor === actor), scroll = [plan.scrollLeft, plan.scrollTop];
    plan.replaceChildren(...(mine.length ? mine.map((x) => scriptView(v, x)) : [h("p", { class: "vide-plan" }, icon("drapeau"), g.text("Aucun script ici. Commence par poser un chapeau : il dit quand le script démarre."))]), tools);
    tabs.replaceChildren(...(editable().length > 1 || history.now.scripts.some((x) => x.locked) ? bench.scene.stage.actors.filter((a) => a.editable || history.now.scripts.some((x) => x.actor === a.id)).map((a) => { const on = a.id === actor, n = history.now.scripts.filter((x) => x.actor === a.id).length, person = a.sprite === "hero" || g.content.casting.cast.some((m) => m.id === a.sprite); return h("button", { type: "button", role: "tab", class: "onglet", "aria-selected": String(on), onclick: () => { if (hand) putBack(); actor = a.id; chosen = null; g.cue("ui_click"); shelve(); paint(); } }, person && g.face(a.sprite === "hero" ? "hero" : a.sprite, a.costume, "neutre"), h("span", null, g.text(a.name)), h("small", null, String(n))); }) : [h("h2", null, g.text(`Script : ${bench.scene.stage.actors.find((a) => a.id === actor)!.name}`))]));
    plan.scrollTo(scroll[0]!, scroll[1]!); fitPlan(); if (hand) light(); choose(chosen); state(); blame(); o.painted?.();
  }
  /** Marque le bloc qui a tout fait rater, jusqu'à ce que l'élève change son script. */
  function blame(): void { for (const b of plan.querySelectorAll<HTMLElement>(".coupable")) { b.classList.remove("coupable"); b.querySelector(".faute")?.remove(); } const b = guilty && plan.querySelector<HTMLElement>(`[data-ref="${guilty}"]`); if (b) { b.classList.add("coupable"); (b.querySelector(":scope > .mots") ?? b).append(h("span", { class: "faute" }, "Ça casse ici")); } }
  /** Un très long bloc fait d'abord maigrir la réserve et la scène, puis le texte. */
  function fitPlan(): void { if (phone) { fitBlocks(plan, 0.88); return; } const wide = plan.closest(".contenu"); if (!fitBlocks(plan) && wide && !wide.classList.contains("large")) { wide.classList.add("large"); fitBlocks(plan, 0.64); } else if (wide?.classList.contains("large")) fitBlocks(plan, 0.64); }
  plan.addEventListener("mesure", () => fitPlan());

  // ── La réserve ──
  /** Dans la réserve, les blocs rétrécissent tous ensemble ; sur téléphone, seulement ceux qui dépassent. */
  const fitShelf = () => { if (!phone) { fitBlocks(shelf, 0.6); return; } const all = [...shelf.querySelectorAll<HTMLElement>(".article")], room = shelf.clientWidth - 14; for (const a of all) a.style.setProperty("--z", "1"); const wide = all.map((a) => a.offsetWidth); all.forEach((a, i) => { if (wide[i]! > room && room > 0) a.style.setProperty("--z", String(Math.max(0.66, (room / wide[i]!) * 0.97))); }); drawBlocks(shelf); };
  /** Ce que fait le bloc tenu en main. */
  const meaning = (p: Piece): string => { const op = p.kind === "value" ? p.node.op : p.blocks[0]!.op; return tidyText(g.content.palette.blocks.find((b) => b.op === op)!.help); };
  function shelve(): void {
    const v = view(), own = history.now.scripts.find((x) => x.actor === actor && !x.locked);
    const families = toolbox(bench, own ?? { actor, hat: { op: "when_flag" } }, history.now).map((f) => ({ ...f, blocks: f.blocks.filter((b) => b.def.op !== "define_block" && !(b.def.op === "call_block" && b.given.block === "undefined")) })).filter((f) => f.blocks.length);
    shelf.replaceChildren(...families.map((f) => { const fam = g.content.palette.families.find((x) => x.id === f.family)!; return h("section", { style: { "--c": fam.color, "--b": fam.border } }, h("h3", { title: fam.description }, icon(fam.icon as "fleches"), fam.name), f.blocks.map(({ def, given }) => { const el = h("div", { class: "article", role: "button", tabindex: 0, "aria-label": `${tidyText(def.label.replace(/[{}]/g, ""))}. ${def.help}` }, sampleView(v, def, given)); const explain = () => { help.textContent = tidyText(def.help); }; el.addEventListener("pointerenter", explain); el.addEventListener("focus", explain); el.addEventListener("pointerdown", (e) => grab(e, () => fromShelf(def, given), el)); el.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); e.stopPropagation(); pick(fromShelf(def, given), true); } }); return el; })); }));
    help.textContent = matchMedia("(hover: hover)").matches ? "Passe sur un bloc pour savoir ce qu'il fait." : "Touche un bloc pour savoir ce qu'il fait."; fitShelf();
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
    paint(); g.tip("hand"); if (focus) (plan.querySelector(".possible") as HTMLElement | null)?.focus(); else help.replaceChildren(h("b", null, meaning(x.piece)), matchMedia("(hover: hover)").matches ? " Touche un endroit allumé pour poser le bloc. Échap pour le lâcher." : " Touche un endroit allumé pour le poser.");
  }
  function hold(x: Extract<Source, { kind: "piece" }>, before: Ast): void { history.now = x.ast; hand = { piece: x.piece, before, from: x.from, spots: spotsFor(bench, x.ast, x.piece).filter((q) => x.ast.scripts.find((z) => z.id === (q.kind === "pile" ? q.pile.script : q.ref.split("/")[0]))?.actor === actor) }; o.root().classList.add("en-main"); }
  function light(): void {
    for (const q of hand!.spots) { const e = plan.querySelector<HTMLElement>(`[data-spot="${CSS.escape(spotRef(q))}"]`); if (!e) continue; e.classList.add("possible"); e.tabIndex = 0; e.setAttribute("role", "button"); if (q.kind === "pile") e.setAttribute("aria-label", "Poser ici"); e.dataset.tip = "spots"; e.onclick = (ev) => { ev.preventDefault(); ev.stopPropagation(); put(q); }; e.onkeydown = (ev) => { const all = [...plan.querySelectorAll<HTMLElement>(".possible")], d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[ev.key]; if (d) { all[(all.indexOf(e) + d + all.length) % all.length]!.focus(); } else if (ev.key === "Enter" || ev.key === " ") put(q); else if (ev.key === "Escape") putBack(); else return; ev.preventDefault(); ev.stopPropagation(); }; }
  }
  function put(q: Spot): void {
    const x = hand!; const r = drop(bench, history.now, x.piece, q); hand = null; o.root().classList.remove("en-main"); history.now = x.before; if (!r) { paint(); g.cue("block_bad"); return; }
    moved = true; posing = true; chosen = null; g.cue("block_snap"); commit(r.ast, true); posing = false; if (r.displaced) g.toast("Le bloc qui était dans la case est retourné dans la réserve."); shelve();
    const at = q.kind === "pile" ? plan.querySelector<HTMLElement>(`[data-ref="${[q.pile.script, ...q.pile.path, q.index].join("/")}"]`) : plan.querySelector<HTMLElement>(`[data-value="${CSS.escape(spotRef(q))}"]`); at?.classList.add("pose"); if (at) { const c = (at.querySelector(".mots") ?? at).getBoundingClientRect(); spark(overlay(), c.left + 4, c.top + c.height / 2, 78); spark(overlay(), c.right - 2, c.top + c.height / 2, 54, "eclair"); } at?.scrollIntoView({ block: "nearest", inline: "nearest" });
    // Une case vide dans le bloc posé : on y met le curseur, c'est la suite logique.
    const hole = at?.querySelector<HTMLInputElement>("input.trou") ?? at?.querySelector<HTMLInputElement>("input"); if (hole && x.from === "reserve" && matchMedia("(hover: hover)").matches) hole.focus({ preventScroll: true }); else if (q.kind === "pile") at?.focus({ preventScroll: true });
    for (const e of plan.querySelectorAll("[data-tip=slots]")) e.removeAttribute("data-tip"); (at?.querySelector<HTMLElement>("select, input"))?.setAttribute("data-tip", "slots");
    if (x.from === "reserve" && at) { if (at.querySelector("select")) g.tip("menu"); else if (hole) g.tip("slot"); } g.tip("placed");
  }
  function putBack(quiet = false): void { if (!hand) return; history.now = hand.before; hand = null; o.root().classList.remove("en-main"); if (!quiet) g.cue("block_bad"); paint(); help.textContent = ""; }
  function remove(ref: string, alone = true): void { const r = lift(history.now, ref, alone), was = plan.querySelector(`[data-ref="${ref}"] > .mots`); if (r) { if (was) { const c = centre(was); puff(overlay(), c.x, c.y, 90); } g.cue("block_trash"); chosen = null; moved = true; commit(r.ast, true); } }

  // ── Glisser-déposer ──
  function grab(e: PointerEvent, make: () => Source | null, origin: HTMLElement): void {
    if (e.button !== 0 || o.busy()) return; const x0 = e.clientX, y0 = e.clientY, box = origin.getBoundingClientRect(), touch = e.pointerType !== "mouse", inShelf = shelf.contains(origin); let drag: { ghost: HTMLElement; places: { spot: Spot; r: DOMRect; el: HTMLElement }[]; hot: Spot | null } | null = null, dead = false, src: Source | null = null, ghostHat = false;
    const begin = () => {
      src = make(); if (!src) { dead = true; return; } if (hand) putBack(true); g.coach.hide(); chosen = null; const v = view(); ghostHat = src.kind === "hat";
      const ghost = h("div", { class: "fantome" }, src.kind === "hat" ? sampleView(v, src.def, src.given) : pieceView(v, src.piece)); document.body.append(ghost); drawBlocks(ghost); g.cue("block_pick");
      if (src.kind === "piece") { hold(src, history.now); paint(); help.textContent = meaning(src.piece); } drag = { ghost, places: [], hot: null }; measure();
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
      o.root().classList.toggle("jette", hand?.from === "etabli" && !best && over(m, reserve)); plan.classList.toggle("accueille", ghostHat && over(m, plan));
    };
    const over = (m: PointerEvent, z: Element) => { const r = z.getBoundingClientRect(); return m.clientX > r.left && m.clientX < r.right && m.clientY > r.top && m.clientY < r.bottom; };
    const end = (m: PointerEvent) => {
      if (m.pointerId !== e.pointerId) return; for (const [t, f] of [["pointermove", move], ["pointerup", end], ["pointercancel", end]] as const) removeEventListener(t, f as EventListener); removeEventListener("touchmove", block);
      o.root().classList.remove("jette"); plan.classList.remove("accueille");
      if (!drag) { if (!dead && m.type === "pointerup") click(); return; } drag.ghost.remove(); const cancelled = m.type === "pointercancel";
      if (src?.kind === "hat") { if (!cancelled && over(m, plan)) hat(src.def); else g.cue("block_bad"); }
      else if (drag.hot && !cancelled) put(drag.hot);
      else if (hand?.from === "etabli" && !cancelled && over(m, reserve)) { const r = history.now, b = hand.before; hand = null; o.root().classList.remove("en-main"); history.now = b; g.cue("block_trash"); for (const q of [-30, 0, 30]) puff(overlay(), m.clientX + q, m.clientY - Math.abs(q) / 2, 70, q); moved = true; commit(r, true); shelve(); }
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
    plan.querySelector(".choisi")?.classList.remove("choisi"); chosen = ref; const b = ref ? plan.querySelector<HTMLElement>(`[data-ref="${ref}"],[data-hat="${ref}"]`) : null; tools.hidden = !b || !!hand || o.busy(); if (!b || tools.hidden) { chosen = null; return; } b.classList.add("choisi"); tools.classList.remove("serre");
    const isHat = b.dataset.hat !== undefined, script = history.now.scripts.find((x) => x.id === ref!.split("/")[0])!; if (isHat && (script.hat.op === "define_block" || script.locked)) { tools.hidden = true; return; }
    tools.replaceChildren(...(isHat ? [button("Retirer le script", () => { const n = removeScript(bench, history.now, ref!); if (n) { g.cue("block_trash"); chosen = null; commit(n, true); shelve(); } }, { icon: "trash", look: "rouge" })] : [button("Déplacer", () => { const r = lift(history.now, ref!, true); if (r) pick({ kind: "piece", ...r, from: "etabli" }); }, { icon: "hand-pointing", look: "jaune", title: "Déplacer ce bloc seul" }), button("Copier", () => { const r = lift(history.now, ref!, true); if (r) pick({ kind: "piece", piece: r.piece, ast: history.now, from: "reserve" }); }, { icon: "copy", key: "D" }), button("Retirer", () => remove(ref!), { icon: "trash", look: "rouge", key: "Suppr" })]));
    const p = plan.getBoundingClientRect(), r = (b.querySelector(":scope > .mots") ?? b).getBoundingClientRect(); if (r.right - p.left + 14 + tools.offsetWidth > plan.clientWidth) tools.classList.add("serre"); tools.style.left = `${clamp(r.right - p.left + plan.scrollLeft + 12, 4, Math.max(4, plan.scrollLeft + plan.clientWidth - tools.offsetWidth - 6))}px`; let y = r.top - p.top + plan.scrollTop + r.height / 2 - tools.offsetHeight / 2; if (r.right - p.left + 12 + tools.offsetWidth > plan.clientWidth) y = r.top - p.top + plan.scrollTop - tools.offsetHeight - 6; tools.style.top = `${Math.max(plan.scrollTop + 2, y)}px`;
  }

  const reserve = h("aside", { class: "reserve", "data-tip": "toolbox" }, h("div", { class: "corbeille" }, h("img", { src: ui("corbeille"), alt: "" }), "Lâche ici pour jeter"), shelf, help), bar = h("footer", { class: "actions" }, counter, undo, redo, again);
  const watch = new ResizeObserver(() => { fitPlan(); fitShelf(); });
  /** Allume les blocs en train de se jouer. */
  function lights(lit: ReadonlySet<string>): void {
    plan.querySelectorAll(".joue").forEach((b) => { if (!lit.has((b as HTMLElement).dataset.ref!)) b.classList.remove("joue"); });
    for (const r of lit) { let b = plan.querySelector<HTMLElement>(`[data-ref="${r}"]`); if (!b && lit.size === 1) { const a = history.now.scripts.find((x) => x.id === r.split("/")[0])?.actor; if (a && a !== actor) { actor = a; paint(); b = plan.querySelector(`[data-ref="${r}"]`); } } if (b && !b.classList.contains("joue")) { b.classList.add("joue"); const q = b.getBoundingClientRect(), p = plan.getBoundingClientRect(); if (q.top < p.top || q.top > p.bottom - 40) plan.scrollTop += q.top - p.top - p.height / 3; } }
  }
  /** Montre les cases restées vides. */
  function showHoles(holes: readonly Hole[]): void {
    const at = holes[0]; if (at) { const a = history.now.scripts.find((x) => x.id === at.ref.split("/")[0])!.actor; if (a !== actor) { actor = a; shelve(); paint(); } }
    for (const q of holes) { const e = plan.querySelector<HTMLElement>(`[data-spot="${CSS.escape(spotRef({ kind: "slot", ref: q.ref, slot: q.slot }))}"]`); e?.classList.add("manque"); if (q === at) e?.scrollIntoView({ block: "center" }); }
  }
  function key(e: KeyboardEvent): boolean | void {
    const k = e.key, ctrl = e.ctrlKey || e.metaKey;
    if (ctrl && k.toLowerCase() === "z") { (e.shiftKey ? redo : undo).click(); return true; } if (ctrl && k.toLowerCase() === "y") { redo.click(); return true; } if (ctrl || e.altKey) return;
    if (k === "Escape" && (hand || chosen)) { if (hand) putBack(); else choose(null); return true; }
    const at = (e.target as HTMLElement).closest?.<HTMLElement>("[data-ref]"), ref = at?.dataset.ref ?? chosen; if (!ref || o.busy()) return;
    if ((k === "Delete" || k === "Backspace") && ref.includes("/")) { remove(ref); return true; } if (at && (k === "Enter" || k === " ")) { choose(ref); (tools.querySelector("button") as HTMLElement | null)?.focus(); return true; } if (k.toLowerCase() === "d" && ref.includes("/")) { choose(ref); (tools.children[1] as HTMLElement).click(); return true; }
    if (at && (k === "ArrowDown" || k === "ArrowUp")) { const all = [...plan.querySelectorAll<HTMLElement>("[data-ref]")]; all[clamp(all.indexOf(at) + (k === "ArrowDown" ? 1 : -1), 0, all.length - 1)]!.focus(); return true; }
  }
  /** Le premier dessin, une fois l'écran affiché : il faut pouvoir mesurer. */
  function open(): void { shelve(); paint(); watch.observe(plan); watch.observe(shelf); }
  return {
    plan, tabs, reserve, bar, shelf, help, paint, shelve, commit, choose, putBack, remove, lights, showHoles, key, open,
    /** Le script de l'élève. Un bloc tenu en main compte encore à sa place d'avant. */
    get now(): Ast { return hand ? hand.before : history.now; },
    get holding(): boolean { return hand !== null; },
    get chosen(): string | null { return chosen; },
    get actor(): string { return actor; }, set actor(a: string) { actor = a; },
    get guilty(): string | null { return guilty; }, set guilty(ref: string | null) { guilty = ref; blame(); },
    /** Repart d'un script neuf : plus rien à annuler. */
    restart(ast: Ast, scene?: PlayScene): void { if (hand) putBack(true); if (scene) bench.scene = scene; guilty = null; chosen = null; history = new History(ast); if (!editable().some((a) => a.id === actor)) actor = editable()[0]!.id; state(); },
    /** Même script, autre scène (un décor ou une place a changé). */
    rescene(scene: PlayScene): void { bench.scene = scene; },
    close(): void { watch.disconnect(); if (hand) history.now = hand.before; },
  };
}
