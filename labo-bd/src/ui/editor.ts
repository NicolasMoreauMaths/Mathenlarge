// L'éditeur de blocs : la réserve, le script et les gestes. Il sert à l'atelier d'une scène et à l'atelier libre.
import { addScript, drop, History, lift, liftValue, menuChoices, newPiece, removeScript, setValue, spotRef, spotsFor, toolbox, type Bench, type Piece, type Spot } from "../engine/blocks/edit.ts";
import { countBlocks } from "../content/ast-tools.ts";
import { changes, leftOver, used } from "../engine/sketches.ts";
import type { Hole } from "../engine/judge.ts";
import type { Ast, Block, Expr, PlayScene, Script, Stmt } from "../schemas/index.ts";
import { ui } from "./art.ts";
import { drawBlocks, fitBlocks, pieceView, sampleView, scriptView, type BlockView } from "./blocks.ts";
import { button, clamp, h, icon, iconButton, plural, tidyText } from "./dom.ts";
import { centre, overlay, puff, spark } from "./effects.ts";
import type { Game } from "./game.ts";
import { bigChoice, bigField } from "./pad.ts";
import { byFinger, phone } from "./phone.ts";
import { stopPan } from "./touch.ts";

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
  /** Un seul script : le chapeau ne revient dans la réserve que si l'élève l'a retiré. */
  oneHat?: boolean;
  /** Ce qu'on a le droit de faire : tout, seulement changer l'ordre des blocs, ou seulement remplir les cases. */
  touch?: "all" | "order" | "values" | "slots";
  /** Un script en pièces détachées : la réserve ne contient que ces pièces-là, une fois chacune. */
  kit?: readonly Stmt[];
  /** Des blocs comptés : la réserve dit combien il en reste, et n'en donne pas plus. */
  stock?: Readonly<Record<string, number>>;
  /** Les blocs déjà fabriqués s'utilisent sans montrer leur définition. */
  sealed?: boolean;
  /** Une seule case de ce script est à changer : en changer une autre remet la précédente comme avant. */
  broken?: Ast;
  /** Un personnage dont le script reste secret. */
  secret?: string;
}
export type Editor = ReturnType<typeof blockEditor>;

export function blockEditor(g: Game, o: EditorOptions) {
  const bench: Bench = { scene: o.scene, palette: g.content.palette }, beginner = !!o.beginner, rights = o.touch ?? "all", others = () => history.now.scripts.filter((x) => x.locked && x.actor !== o.secret && !(o.sealed && x.hat.op === "define_block")); let history = new History(o.ast), hand: Hand | null = null, chosen: string | null = null, moved = false, posing = false, guilty: string | null = null, held: HTMLElement | null = null, grabbing = false;
  const editable = () => bench.scene.stage.actors.filter((a) => a.editable); let actor = history.now.scripts.find((x) => !x.locked)?.actor ?? editable()[0]!.id;

  // ── Le script ──
  const view = (): BlockView => ({ bench, ast: history.now, script: history.now.scripts.find((x) => x.actor === actor && !x.locked) ?? ({ actor, hat: { op: "when_flag" } } as Script), live: true, set: !!o.kit, text: (t) => g.text(t), change: (ref, slot, v) => { const n = setValue(bench, o.broken ?? history.now, ref, slot, v); if (!n) { g.cue("block_bad"); g.toast(/[a-zà-ÿ]/i.test(v) ? "Cette case attend un nombre." : "Cette valeur ne va pas dans cette case."); return false; } const swapped = o.broken && changes(o.broken, history.now) === 1 && (changes(history.now, n) ?? 0) > 1; g.cue(o.broken ? "gear" : "block_snap"); if (swapped) { g.toast("Ta clé ne sert qu'une fois : l'autre case est redevenue comme avant."); setTimeout(paint); } commit(n, false); return true; },
    ...(phone ? {
      fill: (input: HTMLInputElement, label: string, number: boolean, negative: boolean) => bigField(input, { ...sheet(label, "Que mettre dans cette case ?"), number, negative, done: (v) => { input.value = v; input.dispatchEvent(new Event("change")); if (input.value === v) input.dispatchEvent(new CustomEvent("mesure", { bubbles: true })); paint(); } }),
      choose: (name: string, now: string, choices: { value: string; label: string }[], done: (v: string) => void) => bigChoice(name, now, choices, { ...sheet(name, "Que choisir ici ?"), done: (v) => { done(v); paint(); } }),
    } : {}) });
  /** La fiche d'une case, sur téléphone. Un nom de réglage en minuscules ne dit rien à l'élève : on pose une question. */
  const sheet = (name: string, question: string) => ({ label: /^[a-z]/.test(name) ? question : name, tick: () => g.cue("dial_tick"), dialog: (el: HTMLElement, label: string) => g.dialog(el, { label, cls: "haut", bare: true }) });
  const plan = h("div", { class: "plan", "data-tip": "script" }), tabs = h("div", { class: "onglets", role: "tablist", "aria-label": "Personnages à programmer" }), shelf = h("div", { class: "rayon" }), help = h("p", { class: "aide" }), tools = h("div", { class: "outils", hidden: true, role: "toolbar", "aria-label": "Bloc choisi" });
  const undo = iconButton("arrow-counter-clockwise", "Annuler", () => { if (history.canUndo) { g.cue("block_pick"); commit(history.undo(), true, true); } }, { key: "Ctrl+Z" }), redo = iconButton("arrow-clockwise", "Rétablir", () => { if (history.canRedo) { g.cue("block_pick"); commit(history.redo(), true, true); } }, { key: "Ctrl+Y" });
  const again = button("Recommencer", () => { commit(o.reset!(), true); g.toast("Ton script est revenu au début. Tu peux encore annuler."); }, { title: "Remettre le script comme au début", icon: "eraser", cls: "plat" }), counter = h("span", { class: "compte" });

  function commit(ast: Ast, redraw: boolean, still = false): void { if (guilty) { guilty = null; blame(); } if (!still) history.push(ast); if (o.kit || o.stock) setTimeout(shelve); o.changed(history.now); if (redraw) paint(); else state(); }
  function state(): void { undo.disabled = !history.canUndo; redo.disabled = !history.canRedo; const early = beginner && !moved && !history.canUndo; undo.hidden = redo.hidden = early; again.hidden = early || !o.reset; const n = countBlocks(history.now); counter.textContent = o.max ? `${n} / ${plural(o.max, "bloc")}` : plural(n, "bloc"); counter.classList.toggle("trop", !!o.max && n > o.max); if (o.par) counter.title = `Référence : ${o.par}`; if (n && !hand && !posing && moved) g.tip("placed"); }
  function paint(): void {
    const v = view(), mine = history.now.scripts.filter((x) => x.actor === actor && !(o.sealed && x.locked && x.hat.op === "define_block")), scroll = [plan.scrollLeft, plan.scrollTop];
    const fresh = [...(mine.length ? mine.map((x) => scriptView(v, x)) : [h("p", { class: "vide-plan" }, icon("drapeau"), g.text("Aucun script ici. Commence par poser un chapeau : il dit quand le script démarre."))]), tools];
    // Le bloc sous le doigt reste dans la page, caché, jusqu'à ce qu'on le lâche : sans lui, le téléphone couperait le geste.
    const old = held && [...plan.children].find((c) => c.contains(held)); for (const c of [...plan.children]) if (c !== old) c.remove(); plan.prepend(...fresh);
    if (old) { old.classList.add("ancien"); for (const x of [old, ...old.querySelectorAll("*")]) for (const k of ["ref", "spot", "value", "hat", "script", "pile"]) x.removeAttribute(`data-${k}`); }
    tabs.replaceChildren(...(editable().length > 1 || others().length ? bench.scene.stage.actors.filter((a) => a.editable || others().some((x) => x.actor === a.id)).map((a) => { const on = a.id === actor, n = history.now.scripts.filter((x) => x.actor === a.id).length, person = a.sprite === "hero" || g.content.casting.cast.some((m) => m.id === a.sprite); return h("button", { type: "button", role: "tab", class: "onglet", "aria-selected": String(on), onclick: () => { if (hand) putBack(); actor = a.id; chosen = null; g.cue("ui_click"); shelve(); paint(); } }, person && g.face(a.sprite === "hero" ? "hero" : a.sprite, a.costume, "neutre"), h("span", null, g.text(a.name)), h("small", null, String(n))); }) : [h("h2", null, g.text(`Script : ${bench.scene.stage.actors.find((a) => a.id === actor)!.name}`))]));
    plan.scrollTo(scroll[0]!, scroll[1]!); fitPlan(); if (hand) light(); choose(chosen); state(); blame(); track(); o.painted?.();
  }
  /** Marque le bloc qui a tout fait rater, jusqu'à ce que l'élève change son script. */
  function blame(): void { for (const b of plan.querySelectorAll<HTMLElement>(".coupable")) { b.classList.remove("coupable"); b.querySelector(".faute")?.remove(); } const b = guilty && plan.querySelector<HTMLElement>(`[data-ref="${guilty}"]`); if (b) { b.classList.add("coupable"); (b.querySelector(":scope > .mots") ?? b).append(h("span", { class: "faute" }, "Ça casse ici")); } }
  /** Un très long bloc fait d'abord maigrir la réserve et la scène, puis le texte. */
  function fitPlan(): void { if (phone) { fitBlocks(plan, 0.68); return; } const wide = plan.closest(".contenu"); if (!fitBlocks(plan) && wide && !wide.classList.contains("large")) { wide.classList.add("large"); fitBlocks(plan, 0.64); } else if (wide?.classList.contains("large")) fitBlocks(plan, 0.64); }
  plan.addEventListener("mesure", () => { fitPlan(); track(); });

  // ── L'ascenseur ──
  // Au doigt, toucher un bloc l'attrape. Un long script se parcourt donc par le fond, ou par cette poignée.
  const thumb = h("i"), rail = h("div", { class: "ascenseur", hidden: true, "aria-hidden": "true" }, thumb);
  function track(): void {
    if (!byFinger || !plan.parentElement) return; if (!rail.isConnected) plan.after(rail); const long = plan.scrollHeight - plan.clientHeight; rail.hidden = long < 8 || !plan.clientHeight; plan.classList.toggle("long", !rail.hidden); if (rail.hidden) return;
    rail.style.top = `${plan.offsetTop}px`; rail.style.height = `${plan.clientHeight}px`; const k = Math.max(0.22, plan.clientHeight / plan.scrollHeight); thumb.style.height = `${k * 100}%`; thumb.style.top = `${(plan.scrollTop / long) * (1 - k) * 100}%`;
  }
  if (byFinger) {
    plan.addEventListener("scroll", track, { passive: true });
    rail.addEventListener("pointerdown", (e) => { e.preventDefault(); rail.setPointerCapture(e.pointerId); const y0 = e.clientY, room = rail.clientHeight - thumb.offsetHeight, r = thumb.getBoundingClientRect(), long = plan.scrollHeight - plan.clientHeight; if (e.clientY < r.top || e.clientY > r.bottom) plan.scrollTop = ((e.clientY - rail.getBoundingClientRect().top - thumb.offsetHeight / 2) / room) * long; const from = plan.scrollTop; const move = (m: PointerEvent) => { plan.scrollTop = from + ((m.clientY - y0) / room) * long; }; const end = () => { rail.removeEventListener("pointermove", move); rail.removeEventListener("pointerup", end); rail.removeEventListener("pointercancel", end); }; rail.addEventListener("pointermove", move); rail.addEventListener("pointerup", end); rail.addEventListener("pointercancel", end); });
  }

  // ── La réserve ──
  /** Dans la réserve, les blocs rétrécissent tous ensemble ; sur téléphone, seulement ceux qui dépassent. */
  const fitShelf = () => { if (!phone) { fitBlocks(shelf, 0.6); return; } const all = [...shelf.querySelectorAll<HTMLElement>(".article")], room = shelf.clientWidth - 14; for (const a of all) a.style.setProperty("--z", "1"); const wide = all.map((a) => a.offsetWidth); all.forEach((a, i) => { if (wide[i]! > room && room > 0) a.style.setProperty("--z", String(Math.max(0.66, (room / wide[i]!) * 0.97))); }); drawBlocks(shelf); };
  /** Ce que fait le bloc tenu en main. */
  const meaning = (p: Piece): string => { const op = p.kind === "value" ? p.node.op : p.blocks[0]!.op; return tidyText(o.sealed && op === "call_block" ? g.content.rules.sketches.gesture : g.content.palette.blocks.find((b) => b.op === op)!.help); };
  function shelve(): void {
    const v = view(), own = history.now.scripts.find((x) => x.actor === actor && !x.locked);
    if (o.kit) { const left = leftOver(o.kit, history.now); shelf.replaceChildren(h("section", { class: "kit" }, h("h3", null, icon("package"), left.length ? plural(left.length, "pièce") : "Boîte vide"), left.map((x) => { const piece: Piece = { kind: "stack", blocks: [structuredClone(x)] }, el = h("div", { class: "article", role: "button", tabindex: 0, "aria-label": "Pièce" }, pieceView(v, piece)), make = (): Source => ({ kind: "piece", piece, ast: history.now, from: "reserve" }); el.addEventListener("pointerdown", (e) => grab(e, make, el)); el.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); e.stopPropagation(); pick(make(), true); } }); return el; }))); help.textContent = left.length ? "Prends une pièce, et trouve sa place." : "Toutes les pièces sont posées. Lance la scène !"; fitShelf(); return; }
    const families = toolbox(bench, own ?? { actor, hat: { op: "when_flag" } }, history.now).map((f) => ({ ...f, blocks: f.blocks.filter((b) => !(o.oneHat && own && b.def.shape === "hat") && !(rights === "slots" && b.def.shape !== "reporter" && b.def.shape !== "boolean") && b.def.op !== "define_block" && !(b.def.op === "call_block" && b.given.block === "undefined")) })).filter((f) => f.blocks.length);
    shelf.replaceChildren(...families.map((f) => { const fam = g.content.palette.families.find((x) => x.id === f.family)!; return h("section", { style: { "--c": fam.color, "--b": fam.border } }, h("h3", { title: fam.description }, icon(fam.icon as "fleches"), fam.name), f.blocks.map(({ def, given }) => { const key = def.op === "call_block" ? String(given.block) : def.op, most = o.stock?.[key], left = most === undefined ? null : Math.max(0, most - used(history.now, key)), el = h("div", { class: `article ${left === null ? "" : left ? "compte" : "compte vide"}`, role: "button", tabindex: 0, "aria-disabled": left === 0 ? "true" : null, "aria-label": `${tidyText(def.label.replace(/[{}]/g, ""))}. ${def.help}` }, sampleView(v, def, given), left === null ? null : h("b", { class: "stock" }, `× ${left}`)); const explain = () => { help.textContent = tidyText(left === 0 ? g.content.rules.sketches.stolen : o.sealed && def.op === "call_block" ? g.content.rules.sketches.gesture : def.help); }; el.addEventListener("pointerenter", explain); el.addEventListener("focus", explain); if (left === 0) { el.addEventListener("pointerdown", () => { explain(); g.cue("block_bad"); el.classList.remove("tremble"); void el.offsetWidth; el.classList.add("tremble"); }); return el; } el.addEventListener("pointerdown", (e) => grab(e, () => fromShelf(def, given), el)); el.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); e.stopPropagation(); pick(fromShelf(def, given), true); } }); return el; })); }));
    help.textContent = rights === "slots" ? (families.length ? "Glisse le bon bloc dans la case vide." : "Écris le bon nombre dans la case vide.") : matchMedia("(hover: hover)").matches ? "Passe sur un bloc pour savoir ce qu'il fait." : "Touche un bloc pour savoir ce qu'il fait."; fitShelf();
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
    for (const e of plan.querySelectorAll("[data-tip=slots]")) e.removeAttribute("data-tip"); (at?.querySelector<HTMLElement>("select, input, .liste"))?.setAttribute("data-tip", "slots");
    if (x.from === "reserve" && at) { if (at.querySelector("select, .liste")) g.tip("menu"); else if (hole) g.tip("slot"); } g.tip("placed");
  }
  function putBack(quiet = false): void { if (!hand) return; history.now = hand.before; hand = null; o.root().classList.remove("en-main"); if (!quiet) g.cue("block_bad"); paint(); help.textContent = ""; }
  function remove(ref: string, alone = true): void { const r = lift(history.now, ref, alone), was = plan.querySelector(`[data-ref="${ref}"] > .mots`); if (r) { if (was) { const c = centre(was); puff(overlay(), c.x, c.y, 90); } g.cue("block_trash"); chosen = null; moved = true; commit(r.ast, true); } }

  // ── Glisser-déposer ──
  /** `field` : le doigt s'est posé sur une case ou un menu du bloc. S'il ne bouge pas, c'est la case qu'il touche. */
  function grab(e: PointerEvent, make: () => Source | null, origin: HTMLElement, field = false): void {
    if (e.button !== 0 || o.busy() || grabbing || !e.isPrimary || rights === "values") return; grabbing = true; let last = e, raf = 0; const x0 = e.clientX, y0 = e.clientY, box = origin.getBoundingClientRect(), touch = e.pointerType !== "mouse", inShelf = shelf.contains(origin); let drag: { ghost: HTMLElement; places: { spot: Spot; r: DOMRect; el: HTMLElement }[]; hot: Spot | null } | null = null, dead = false, src: Source | null = null, ghostHat = false;
    const begin = () => {
      src = make(); if (!src) { dead = true; return; } stopPan(); if (plan.contains(origin)) held = origin; if (hand) putBack(true); g.coach.hide(); chosen = null; const v = view(); ghostHat = src.kind === "hat";
      const ghost = h("div", { class: "fantome" }, src.kind === "hat" ? sampleView(v, src.def, src.given) : pieceView(v, src.piece)); document.body.append(ghost); drawBlocks(ghost); g.cue("block_pick");
      if (src.kind === "piece") { hold(src, history.now); paint(); help.textContent = meaning(src.piece); } drag = { ghost, places: [], hot: null }; measure(); raf = requestAnimationFrame(edges); o.root().classList.add("glisse");
    };
    /** Près du haut ou du bas du script, il défile tout seul, même si le doigt ne bouge plus. */
    const edges = () => { if (!drag) return; raf = requestAnimationFrame(edges); const p = plan.getBoundingClientRect(), edge = Math.min(40, p.height / 5), y = last.clientY, was = plan.scrollTop; if (last.clientX < p.left || last.clientX > p.right) return; if (y > p.bottom - edge && y < p.bottom + 40) plan.scrollTop += 6; else if (y < p.top + edge && y > p.top - 40) plan.scrollTop -= 6; if (plan.scrollTop !== was) { measure(); move(last); } };
    const measure = () => { if (drag && hand) drag.places = hand.spots.flatMap((spot) => { const q = plan.querySelector<HTMLElement>(`[data-spot="${CSS.escape(spotRef(spot))}"]`); return q ? [{ spot, el: q, r: q.getBoundingClientRect() }] : []; }); };
    const move = (m: PointerEvent) => {
      if (m.pointerId !== e.pointerId || dead) return; last = m; const dx = m.clientX - x0, dy = m.clientY - y0;
      if (!drag) { // Au doigt, un geste vertical dans la réserve fait défiler ; un geste de côté prend le bloc.
        if (Math.hypot(dx, dy) < (touch ? 9 : 5)) return; if (touch && inShelf && shelf.scrollHeight > shelf.clientHeight + 4 && Math.abs(dy) > Math.abs(dx) * 1.3) { dead = true; end(m); return; } begin(); if (!drag) return; }
      m.preventDefault(); const { ghost, places } = drag!, left = m.clientX - Math.min(x0 - box.left, ghost.offsetWidth - 10), top = m.clientY - Math.min(y0 - box.top, 26) - (touch ? 34 : 0); ghost.style.transform = `translate(${left}px, ${top}px)`;
      const reach = g.profile.settings.snap_help ? 120 : 42, value = hand?.piece.kind === "value"; let best: (typeof places)[number] | null = null, score = reach;
      // Le doigt sur la réserve : on range ou on jette, on ne pose pas.
      if (!over(m, reserve)) for (const q of places) { const X = value ? clamp(m.clientX, q.r.left, q.r.right) : q.r.left, Y = value ? clamp(m.clientY - (touch ? 34 : 0), q.r.top, q.r.bottom) : q.r.top, d = value ? Math.hypot(m.clientX - X, m.clientY - (touch ? 34 : 0) - Y) + (q.r.width > 90 ? 4 : 0) : Math.hypot((left - X) * 0.45, top - Y); if (d < score) { score = d; best = q; } }
      if (drag!.hot !== (best?.spot ?? null)) { plan.querySelector(".chaud")?.classList.remove("chaud"); best?.el.classList.add("chaud"); drag!.hot = best?.spot ?? null; }
      o.root().classList.toggle("jette", hand?.from === "etabli" && !best && over(m, reserve)); plan.classList.toggle("accueille", ghostHat && over(m, plan));
    };
    const over = (m: PointerEvent, z: Element) => { const r = z.getBoundingClientRect(); return m.clientX > r.left && m.clientX < r.right && m.clientY > r.top && m.clientY < r.bottom; };
    const end = (m: PointerEvent) => {
      if (m.pointerId !== e.pointerId) return; grabbing = false; held = null; cancelAnimationFrame(raf); for (const [t, f] of [["pointermove", move], ["pointerup", end], ["pointercancel", end]] as const) removeEventListener(t, f as EventListener); removeEventListener("touchmove", block);
      o.root().classList.remove("jette", "glisse"); plan.classList.remove("accueille");
      if (!drag) { if (!dead && !field && m.type === "pointerup") click(); return; } drag.ghost.remove(); const late = performance.now() + 300; addEventListener("click", (c) => { if (performance.now() < late) { c.stopPropagation(); c.preventDefault(); } }, { capture: true, once: true }); const cancelled = m.type === "pointercancel";
      if (src?.kind === "hat") { if (!cancelled && over(m, plan)) hat(src.def); else g.cue("block_bad"); }
      else if (drag.hot && !cancelled) put(drag.hot);
      else if (hand?.from === "etabli" && !cancelled && over(m, reserve)) { const r = history.now, b = hand.before; hand = null; o.root().classList.remove("en-main"); history.now = b; g.cue("block_trash"); for (const q of [-30, 0, 30]) puff(overlay(), m.clientX + q, m.clientY - Math.abs(q) / 2, 70, q); moved = true; commit(r, true); shelve(); }
      else { const was = hand?.from; putBack(); help.textContent = was === "etabli" ? "Le bloc est revenu à sa place. Pour le jeter, lâche-le sur la réserve." : "Lâche le bloc près d'un endroit allumé."; }
    };
    const click = () => { if (inShelf) pick(make()!); else { const ref = origin.dataset.ref ?? null; g.cue("ui_click"); choose(ref === chosen ? null : ref); } };
    const block = (t: TouchEvent) => { if (drag && t.cancelable) t.preventDefault(); };
    addEventListener("pointermove", move, { passive: false }); addEventListener("pointerup", end); addEventListener("pointercancel", end); addEventListener("touchmove", block, { passive: false });
  }
  plan.addEventListener("pointerdown", (e) => {
    const t = e.target as Element, touch = e.pointerType !== "mouse", field = !!t.closest("input,select,.liste"); if (field && !touch || t.closest(".outils,.possible,.verrou")) return;
    // Au doigt, un bloc en main ne se lâche que sur un vrai appui : faire défiler le script le garde.
    if (hand) { if (!touch) { putBack(); return; } const up = (m: PointerEvent) => { if (m.pointerId !== e.pointerId) return; removeEventListener("pointerup", up); removeEventListener("pointercancel", up); if (m.type === "pointerup" && Math.hypot(m.clientX - e.clientX, m.clientY - e.clientY) < 9) putBack(); }; addEventListener("pointerup", up); addEventListener("pointercancel", up); return; }
    const value = t.closest<HTMLElement>("[data-value]"), stack = t.closest<HTMLElement>("[data-ref]"), hatEl = t.closest<HTMLElement>("[data-hat]");
    if (value && plan.contains(value) && (!stack || stack.contains(value))) { if (!field) e.preventDefault(); const [ref, slot] = value.dataset.value!.split("#"); grab(e, () => { const r = liftValue(bench, history.now, ref!, slot!.split(".")); return r && { kind: "piece", ...r, from: "etabli" }; }, value, field); }
    else if (stack && rights !== "slots") { if (!field) { e.preventDefault(); stack.focus({ preventScroll: true }); } grab(e, () => { const r = lift(history.now, stack.dataset.ref!, rights === "order"); return r && { kind: "piece", ...r, from: "etabli" }; }, stack, field); }
    else choose(hatEl ? hatEl.dataset.hat! : null);
  });
  /** Un bloc choisi montre ses outils : déplacer, copier, retirer. */
  function choose(ref: string | null): void {
    plan.querySelector(".choisi")?.classList.remove("choisi"); chosen = ref; const b = ref ? plan.querySelector<HTMLElement>(`[data-ref="${ref}"],[data-hat="${ref}"]`) : null; tools.hidden = !b || !!hand || o.busy() || (rights !== "all" || !!o.kit) && (rights === "values" || rights === "slots" || b.dataset.hat !== undefined); if (!b || tools.hidden) { chosen = null; return; } b.classList.add("choisi"); tools.classList.remove("serre");
    const isHat = b.dataset.hat !== undefined, script = history.now.scripts.find((x) => x.id === ref!.split("/")[0])!; if (isHat && (script.hat.op === "define_block" || script.locked)) { tools.hidden = true; return; }
    tools.replaceChildren(...(isHat ? [button("Retirer le script", () => { const n = removeScript(bench, history.now, ref!); if (n) { g.cue("block_trash"); chosen = null; commit(n, true); shelve(); } }, { icon: "trash", look: "rouge" })] : [button("Déplacer", () => { const r = lift(history.now, ref!, true); if (r) pick({ kind: "piece", ...r, from: "etabli" }); }, { icon: "hand-pointing", look: "jaune", title: "Déplacer ce bloc seul" }), ...(rights === "order" ? [] : [!o.kit && !o.stock && button("Copier", () => { const r = lift(history.now, ref!, true); if (r) pick({ kind: "piece", piece: r.piece, ast: history.now, from: "reserve" }); }, { icon: "copy", key: "D" }), button("Retirer", () => remove(ref!), { icon: "trash", look: "rouge", key: "Suppr" })])].filter((x) => x !== false)));
    const p = plan.getBoundingClientRect(), r = (b.querySelector(":scope > .mots") ?? b).getBoundingClientRect(); if (r.right - p.left + 14 + tools.offsetWidth > plan.clientWidth) tools.classList.add("serre"); tools.style.left = `${clamp(r.right - p.left + plan.scrollLeft + 12, 4, Math.max(4, plan.scrollLeft + plan.clientWidth - tools.offsetWidth - 6))}px`; let y = r.top - p.top + plan.scrollTop + r.height / 2 - tools.offsetHeight / 2; if (r.right - p.left + 12 + tools.offsetWidth > plan.clientWidth) y = r.top - p.top + plan.scrollTop - tools.offsetHeight - 6; tools.style.top = `${Math.max(plan.scrollTop + 2, y)}px`;
  }

  const reserve = h("aside", { class: "reserve", "data-tip": "toolbox" }, h("div", { class: "corbeille" }, h("img", { src: ui("corbeille"), alt: "" }), "Lâche ici pour jeter"), shelf, help), bar = h("footer", { class: "actions" }, counter, undo, redo, again);
  const watch = new ResizeObserver(() => { fitPlan(); fitShelf(); track(); });
  /** Allume les blocs en train de se jouer. */
  function lights(lit: ReadonlySet<string>): void {
    plan.querySelectorAll(".joue").forEach((b) => { if (!lit.has((b as HTMLElement).dataset.ref!)) b.classList.remove("joue"); });
    for (const r of lit) { let b = plan.querySelector<HTMLElement>(`[data-ref="${r}"]`); if (!b && lit.size === 1) { const a = history.now.scripts.find((x) => x.id === r.split("/")[0])?.actor; if (a && a !== actor && a !== o.secret) { actor = a; paint(); b = plan.querySelector(`[data-ref="${r}"]`); } } if (b && !b.classList.contains("joue")) { b.classList.add("joue"); const q = b.getBoundingClientRect(), p = plan.getBoundingClientRect(); if (q.top < p.top || q.top > p.bottom - 40) plan.scrollTop += q.top - p.top - p.height / 3; } }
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
    if (rights !== "all" && (k === "Delete" || k === "Backspace" || k.toLowerCase() === "d")) return;
    if ((k === "Delete" || k === "Backspace") && ref.includes("/")) { remove(ref); return true; } if (at && (k === "Enter" || k === " ")) { choose(ref); (tools.querySelector("button") as HTMLElement | null)?.focus(); return true; } if (k.toLowerCase() === "d" && ref.includes("/") && !o.kit && !o.stock) { choose(ref); (tools.children[1] as HTMLElement).click(); return true; }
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
