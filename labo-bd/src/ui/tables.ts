// D'autres tables de jeu : plier un script, la boîte à rythmes, la boîte noire, la serrure, l'ordinateur en panne, le tri, les câbles, la planche en vrac, le bouton STOP.
// Même contrat que dans desk.ts : la table remplace l'éditeur, et le verdict vient toujours du script joué dans le bac à sable.
import { countBlocks } from "../content/ast-tools.ts";
import { judge, playCase } from "../engine/judge.ts";
import { blockAt } from "../engine/blocks/refs.ts";
import { openingView } from "../engine/sandbox/events.ts";
import { pace } from "../engine/sandbox/pace.ts";
import { same as alike, toText } from "../engine/sandbox/values.ts";
import { bundle, fold, putAnswers, unfold } from "../engine/sketches.ts";
import { interrogate, momentsOf, quizOf, still } from "../engine/tables.ts";
import { isNode, type Ast, type Expr, type Script, type SketchGame, type Stmt } from "../schemas/index.ts";
import { tool, ui } from "./art.ts";
import { fitBlocks, scriptView } from "./blocks.ts";
import type { Desk, DeskOptions } from "./desk.ts";
import { button, clamp, h, icon, plural, svg, tidyText, type Kid } from "./dom.ts";
import { centre, overlay, spark } from "./effects.ts";
import type { Game } from "./game.ts";
import { phone } from "./phone.ts";
import { StageView } from "./stage.ts";

/** Ce que desk.ts prête à chaque table. */
export interface Table {
  g: Game; o: DeskOptions; desk: Desk; own: (a: Ast) => Script; actor: string; name: string;
  script: (a: Ast, s?: Script) => HTMLElement; fit: () => void; set: (a: Ast) => void; title: (t: Kid) => void; lights: Desk["lights"];
}
type Play<T extends SketchGame["type"]> = Extract<SketchGame, { type: T }>;
const minus = (s: string) => s.replace("-", "−"), num = (s: string) => Number(s.replace("−", "-").replace(",", "."));

/** Un appui, un cran ; un appui long, et ça défile. */
export function holdButton(label: Kid, title: string, act: () => void, cls = ""): HTMLButtonElement {
  let first = 0, loop = 0; const stop = () => { clearTimeout(first); clearInterval(loop); };
  return h("button", { type: "button", class: `btn b-papier cran-table ${cls}`, "aria-label": title, onpointerdown: (e: PointerEvent) => { if (e.button) return; e.preventDefault(); act(); stop(); first = window.setTimeout(() => { loop = window.setInterval(act, 90); }, 380); }, onpointerup: stop, onpointerleave: stop, onpointercancel: stop, onclick: (e: MouseEvent) => { if (!e.detail && !(e as PointerEvent).pointerType) act(); } }, label);
}
/** Un compteur à deux boutons. */
export function dialOf(o: { label: string; min: number; max: number; step?: number; value: number; tick: () => void; changed: (n: number) => void }): { el: HTMLElement; value: number; turn: (d: 1 | -1) => void } {
  const out = h("output", null, minus(String(o.value))), r = { value: o.value, turn: (d: 1 | -1) => { const n = clamp(r.value + d * (o.step ?? 1), o.min, o.max); if (n === r.value) return; r.value = n; out.textContent = minus(String(n)); o.tick(); o.changed(n); } } as { el: HTMLElement; value: number; turn: (d: 1 | -1) => void };
  r.el = h("div", { class: "compteur-tours", role: "group", "aria-label": o.label }, holdButton("−", `${o.label} : moins`, () => r.turn(-1)), out, holdButton("+", `${o.label} : plus`, () => r.turn(1))); return r;
}
/** Un clavier posé sur la table : le même sur ordinateur et sur téléphone. */
function keypad(o: { letters?: boolean; negative?: boolean; press: (k: string) => void; ok?: { label: string; act: () => void } }): HTMLElement {
  const key = (k: string, face: Kid = k) => h("button", { type: "button", class: "btn b-papier", tabindex: -1, "data-k": k, "aria-label": k === "⌫" ? "Effacer" : k === "−" ? "Moins" : k, onpointerdown: (e: PointerEvent) => { e.preventDefault(); if (!e.button) o.press(k); }, onclick: (e: MouseEvent) => { if (!e.detail && !(e as PointerEvent).pointerType) o.press(k); } }, face);
  return h("div", { class: `clavier-table ${o.letters ? "touches-lettres" : "touches-chiffres"}` }, ...(o.letters ? ["AZERTYUIOP", "QSDFGHJKLM", "WXCVBN⌫"].map((r) => h("div", null, [...r].map((k) => key(k, k === "⌫" ? icon("backspace") : k)))) : [h("div", null, [..."789456123", o.negative ? "−" : "", "0", "⌫"].map((k) => (k ? key(k, k === "⌫" ? icon("backspace") : k) : h("i"))))]), o.ok && button(o.ok.label, o.ok.act, { look: "vert", cls: "valider-table" }));
}
/** Ajoute ou efface un signe dans un nombre ou un mot. */
const typed = (v: string, k: string, most: number): string => (k === "⌫" ? v.slice(0, -1) : k === "−" ? (v.startsWith("−") ? v.slice(1) : `−${v}`) : v.replace("−", "").length < most ? (v === "0" && /\d/.test(k) ? k : v === "−0" ? `−${k}` : v + k) : v);
/** Le clavier de l'ordinateur tape sur le même pavé. */
const physical = (e: KeyboardEvent, letters: boolean, negative: boolean): string | null => (e.ctrlKey || e.metaKey || e.altKey ? null : e.key === "Backspace" ? "⌫" : /^\d$/.test(e.key) && !letters ? e.key : e.key === "-" && negative ? "−" : letters && /^[a-zàâéèêëîïôöùûüç]$/i.test(e.key) ? e.key.normalize("NFD")[0]!.toUpperCase() : null);
const hidden = (e: KeyboardEvent) => e.target instanceof Element && !!e.target.closest(".dialogue");

export const TABLES: { [K in SketchGame["type"]]?: (t: Table, game: Play<K>) => void } = {
  plier: (t) => folding(t, null), fabriquer: (t, game) => folding(t, game.block), rythmer: rhythm, interroger: blackBox, crocheter: lock, calculer: computer, repérer: spotter, aiguiller: sorter, câbler: cables, ranger: strip, stopper: stopIt,
};

// ── Plier un script, ou en faire un bloc ──
function folding(t: Table, block: string | null): void {
  const { g, o, desk, own, set } = t, start = o.scene.starter_ast, id = own(start).id, most = o.scene.validation_rules.structure.find((r) => r.type === "max_blocks")!.count; let pick: [number, number] | null = null, times = 2;
  const body = () => own(desk.now).body, size = h("b", { class: "memoire" }), swap = (b: Stmt[] | Ast) => { set(Array.isArray(b) ? { scripts: desk.now.scripts.map((s) => (s.id === id ? { ...s, body: b } : s)) } : b); pick = null; times = 2; desk.paint(); };
  const all = () => desk.now.scripts.filter((s) => !s.locked);
  const show = () => {
    const n = countBlocks(desk.now), one = pick && pick[0] === pick[1] ? body()[pick[0]] : null; size.textContent = `${n} / ${plural(most, "bloc")}`; size.classList.toggle("trop", n > most);
    desk.plan.querySelectorAll<HTMLElement>(`[data-script="${id}"] > .tronc > .s`).forEach((b, i) => { const on = !!pick && i >= pick[0] && i <= pick[1]; b.classList.toggle("motif", on); b.classList.toggle("motif-debut", on && i === pick![0]); b.classList.toggle("motif-fin", on && i === pick![1]); });
    const again = countBlocks(desk.now) !== countBlocks(start) && button("Tout déplier", () => { g.cue("block_trash"); swap(structuredClone(start)); }, { icon: "arrow-counter-clockwise", cls: "plat" });
    desk.bar.replaceChildren(...[size, !pick ? h("p", null, icon(n <= most && again ? "check" : "hand-pointing"), n <= most && again ? "Ça tient ! Lance la scène pour vérifier que rien n'a changé." : block ? "Touche le premier bloc du groupe qui revient." : "Cherche des blocs qui reviennent de suite. Touche le premier.") : one?.op === "repeat" && !block ? button("Déplier cette boucle", () => { g.cue("block_trash"); swap(unfold(body(), pick![0])); }, { icon: "arrows-clockwise", look: "jaune" })
      : h("div", { class: "pliage" }, block ? button(tidyText(`Fabriquer « ${block} »`), make, { icon: "wrench", look: "jaune" }) : [dialOf({ label: "Nombre de tours", min: 2, max: 12, value: times, tick: () => g.cue("dial_tick"), changed: (n) => { times = n; } }).el, h("span", null, phone ? "fois" : "fois de suite"), button("Plier", make, { icon: "corners-in", look: "jaune" })]), again].filter((x): x is HTMLElement => !!x));
  };
  const miss = (text: string) => { g.cue("block_bad"); g.toast(text, { cls: "alerte" }); desk.plan.querySelectorAll(".motif").forEach((b) => { b.classList.remove("tremble"); void (b as HTMLElement).offsetWidth; b.classList.add("tremble"); }); };
  function make(): void {
    const [a, b] = pick!; if (o.busy()) return;
    if (block) { if (desk.now.scripts.some((s) => s.hat.op === "define_block")) { miss("Tu as déjà fabriqué ce bloc. Déplie tout pour en faire un autre."); return; } if (a === b) { miss("Un bloc tout seul ? Choisis un morceau plus long : touche son début, puis sa fin."); return; } const r = bundle(desk.now, a, b, block); if (!r) { miss("Ce morceau ne revient nulle part ailleurs. Cherche encore."); return; } g.cue("stamp"); swap(r); flash("call_block"); return; }
    const r = fold(body(), a, b, times); if (!r) {
      // Le piège classique : des blocs qui reviennent, mais plus loin. Une boucle ne répète que ce qui se suit.
      const all = body(), L = b - a + 1, motif = JSON.stringify(all.slice(a, b + 1)), next = JSON.stringify(all.slice(b + 1, b + 1 + L)) === motif, later = all.some((_, i) => i > b + 1 && JSON.stringify(all.slice(i, i + L)) === motif);
      const these = L === 1 ? "Ce bloc revient" : "Ces blocs reviennent";
      miss(next ? `${these} bien juste après, mais pas ${times} fois de suite. Recompte.` : later ? `${these}, mais plus loin : il y a autre chose entre deux. Une boucle répète sans rien entre. Agrandis ton groupe !` : `Juste après ${L === 1 ? "ce bloc" : "ces blocs"}, le script ne refait pas la même chose. Compare bloc par bloc.`); return; }
    g.cue("stamp"); swap(r); flash("repeat");
  }
  const flash = (op: string) => { for (const b of desk.plan.querySelectorAll<HTMLElement>(`[data-op="${op}"]`)) { b.classList.add("pose"); const c = centre(b); spark(overlay(), c.x, c.y, 110); } };
  desk.plan.classList.add("a-plier");
  const touch = (el: Element) => { if (o.busy()) return; const b = el.closest<HTMLElement>(`[data-script="${id}"] > .tronc > .s`); if (!b) { pick = null; show(); return; } const i = Number(b.dataset.ref!.split("/")[1]); g.cue("block_pick"); pick = !pick ? [i, i] : pick[0] === pick[1] ? (pick[0] === i ? null : [Math.min(pick[0], i), Math.max(pick[0], i)]) : i < pick[0] || i > pick[1] ? [Math.min(pick[0], i), Math.max(pick[1], i)] : [i, i]; show(); };
  desk.plan.addEventListener("click", (e) => touch(e.target as Element)); desk.plan.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); touch(e.target as Element); } });
  desk.paint = () => { desk.plan.replaceChildren(...all().map((s) => t.script(desk.now, s))); t.fit(); show(); };
}

// ── La boîte à rythmes ──
function rhythm(t: Table, game: Play<"rythmer">): void {
  const { g, o, desk, own, set } = t, quiet = game.sounds.length - 1, id = own(o.scene.starter_ast).id, first = own(desk.now).body[0], word = (s: Stmt) => game.sounds.findIndex((x) => x.word === s.args?.text);
  const beats = Array.from({ length: game.beats }, (_, i) => { const s = first?.body?.[i]; return s ? Math.max(0, word(s)) : quiet; }), laps = dialOf({ label: "Nombre de tours", min: 1, max: 9, value: Number(first?.args?.times ?? 1), tick: () => g.cue("dial_tick"), changed: () => write() });
  const write = () => { set({ scripts: desk.now.scripts.map((s) => (s.id === id ? { ...s, body: [{ op: "repeat", args: { times: laps.value }, body: beats.map((b) => ({ op: "say_for", args: { text: game.sounds[b]!.word, seconds: game.seconds } })) }] } : s)) }); below.replaceChildren(t.script(desk.now)); fit(); };
  const pads = game.sounds.map((s, r) => Array.from({ length: game.beats }, (_, c) => { const el: HTMLButtonElement = h("button", { type: "button", class: `pion p${r === quiet ? "s" : r}`, "aria-label": `${s.word}, temps ${c + 1}`, onclick: () => { if (o.busy()) return; beats[c] = r; if (s.cue) g.cue(s.cue); else g.cue("block_pick"); mark(); write(); } }); return el; }));
  const mark = () => pads.forEach((row, r) => row.forEach((p, c) => p.setAttribute("aria-pressed", String(beats[c] === r))));
  const below = h("div", { class: "partition" }), fit = () => { fitBlocks(below, 0.55); }, board = h("div", { class: "boite-rythme", style: { "--temps": game.beats } }, game.sounds.map((s, r) => [h("b", null, s.word), ...pads[r]!]), h("b", null, "Tours"), h("div", { class: "tours-rythme" }, laps.el));
  desk.plan.classList.add("a-rythmer"); desk.paint = () => { if (!below.parentElement) desk.plan.replaceChildren(board, below); if (!own(desk.now).body.length) below.replaceChildren(t.script(desk.now)); else write(); fit(); mark(); };
  desk.lights = (lit) => { t.lights(lit); const at = [...lit].map((r) => new RegExp(`^${id}/0/body/(\\d+)$`).exec(r)?.[1]).find((x) => x !== undefined); pads.forEach((row) => row.forEach((p, c) => p.classList.toggle("joue-ici", c === Number(at ?? -1)))); };
  desk.ready = () => (own(desk.now).body.length ? null : "Compose d'abord ta boucle : une pastille par temps.");
}

// ── La boîte noire ──
const SIGNS = [["add", "+"], ["subtract", "−"], ["multiply", "×"]] as const;
function blackBox(t: Table, game: Play<"interroger">): void {
  const { g, o, desk, own, set } = t, id = own(o.scene.starter_ast).id, memory = !!game.scripts; let machine = game.machine; const laps = Number(own(game.machine).body.find((s) => s.op === "repeat")?.args?.times ?? 9), seen: string[] = [], tries: { n: number; out: string; row: HTMLElement }[] = [], log = h("ol", { class: "journal", "aria-live": "polite" }), field = h("output", { class: "ecran-table" }), palette = own(game.machine).body[0]!; let v = "", asking = false;
  const show = () => { field.replaceChildren(h("span", null, v || " "), h("i", { class: "curseur" })); };
  const press = (k: string) => { if (o.busy()) return; g.cue("dial_tick"); v = typed(v, k, 3); show(); };
  const test = () => {
    if (o.busy() || asking) return; if (v === "" || v === "−") { g.cue("block_bad"); g.toast("Tape d'abord un nombre.", { cls: "alerte" }); return; }
    if (memory && seen.length >= laps) { seen.length = 0; tries.length = 0; log.replaceChildren(); g.toast("La machine a tout oublié : on repart de zéro."); }
    const n = String(num(v)); seen.push(n); asking = true; const { out, tape, skip } = interrogate(o.scene, machine, memory ? seen : [n], g.content.rules); v = ""; show(); g.cue("machine");
    const row = h("li", null, h("b", null, minus(n)), icon("arrow-right"), h("b", { class: "sorti" }, "?")); log.append(row); log.scrollTop = log.scrollHeight;
    o.reel.play(tape, { ...(memory && skip ? { skip } : {}), scripts: new Set([id]), done: () => { asking = false; row.querySelector(".sorti")!.textContent = minus(out); row.classList.add("neuf"); g.cue("gesture_ok"); tries.push({ n: num(n), out, row }); tested(); } });
  };
  let tested = (): void => {};
  desk.reserve.className = "reserve pupitre"; desk.reserve.append(h("h2", null, h("img", { src: tool("tiroir"), alt: "" }), "La machine"), h("p", { class: "entetes-journal", "aria-hidden": "true" }, h("span", null, "Tu donnes"), h("span", null, "Elle répond")), log, field, keypad({ negative: true, press, ok: { label: "Essayer", act: test } })); show();
  desk.key = (e) => { if (hidden(e) || o.busy()) return; if (e.key === "Enter" && !(e.target instanceof HTMLButtonElement)) { test(); return true; } const k = physical(e, false, true); if (k) { press(k); return true; } };
  if (game.scripts) { suspects(t, game.scripts, game.scripts.findIndex((a) => JSON.stringify(a) === JSON.stringify(game.machine)), { machine: true, title: "Trois scripts possibles", ask: "Quel script est caché dans la machine ? Teste-la, puis choisis.", chosen: (l) => `Tu as choisi le script ${l}. Lance pour vérifier.`, clue: (c, again) => { machine = c; seen.length = 0; tries.length = 0; log.replaceChildren(); if (again) o.stage.snap(openingView(o.scene, o.scene.validation_rules.cases[0]!)); } }); return; }

  // L'idée de l'élève : une opération et un nombre par étape.
  const from = (own(desk.now).body[1]?.args?.text ?? null) as Expr, back: { op: string; by: number | "réponse" }[] = []; for (let e = from; isNode(e) && e.op !== "answer"; e = e.args!.a ?? null) back.unshift({ op: e.op, by: isNode(e.args!.b ?? null) ? "réponse" : Number(e.args!.b ?? 0) });
  const steps = Array.from({ length: game.steps ?? 1 }, (_, i) => back[i] ?? { op: "", by: 1 as number | "réponse" }), below = h("div", { class: "partition" });
  const write = () => { if (steps.some((s) => !s.op)) return; const told = steps.reduce<Expr>((a, s) => ({ op: s.op, args: { a, b: s.by === "réponse" ? { op: "answer" } : s.by } }), { op: "answer" }); set({ scripts: desk.now.scripts.map((s) => (s.id === id ? { ...s, body: [structuredClone(palette), { op: "say_for", args: { text: told, seconds: 2 } }] } : s)) }); below.replaceChildren(t.script(desk.now)); fitBlocks(below, 0.55); };
  // Ce que l'idée de l'élève donnerait pour un nombre : chaque essai dit tout de suite si elle colle à la machine.
  const guess = (n: number): number | null => (steps.some((x) => !x.op) ? null : steps.reduce((a, x) => { const b = x.by === "réponse" ? n : x.by; return x.op === "add" ? a + b : x.op === "subtract" ? a - b : a * b; }, n));
  const MIN = 2, fits = () => tries.length >= MIN && tries.every((x) => guess(x.n) === Number(x.out));
  const rows = steps.map((s, i) => {
    const dial = dialOf({ label: "Nombre", min: 1, max: 20, value: s.by === "réponse" ? 1 : s.by, tick: () => g.cue("dial_tick"), changed: (n) => { s.by = n; mark(); write(); tested(); } });
    const signs = SIGNS.map(([op, sign]) => h("button", { type: "button", class: "btn b-papier signe", "aria-label": sign, onclick: () => { if (o.busy()) return; s.op = op; g.cue("gear"); mark(); write(); tested(); } }, sign)), own2 = game.self ? h("button", { type: "button", class: "btn b-papier lui-meme", onclick: () => { if (o.busy()) return; s.by = s.by === "réponse" ? dial.value : "réponse"; g.cue("gear"); mark(); write(); tested(); } }, "lui-même") : null;
    const mark = () => { signs.forEach((b, k) => b.setAttribute("aria-pressed", String(SIGNS[k]![0] === s.op))); own2?.setAttribute("aria-pressed", String(s.by === "réponse")); dial.el.classList.toggle("eteint", s.by === "réponse"); }; mark();
    return h("div", { class: "etape-calcul" }, h("b", null, i ? "puis le résultat" : "ton nombre"), h("span", null, signs), dial.el, own2);
  });
  const lock = h("p", { class: "note attente-essais" }, icon("lock-key"), tidyText(`Ici, tu diras quel calcul fait la machine. Mais d'abord, donne-lui au moins ${MIN} nombres, et regarde ce qu'elle répond.`)), ask = h("h3", { class: "question-calcul" }, tidyText("Que fait la machine avec ton nombre ?")), mine = h("p", { class: "legende-blocs" }, tidyText("Ton idée, écrite en blocs :")), sums = h("div", { class: "calculs" }, rows);
  // La table dit toujours quoi faire maintenant : essayer, proposer, comparer, puis lancer.
  tested = () => {
    const open = tries.length >= MIN, set2 = !steps.some((x) => !x.op); lock.hidden = open; ask.hidden = sums.hidden = !open; mine.hidden = below.hidden = !open || !set2;
    for (const x of tries) { const mineOut = guess(x.n), old = x.row.querySelector("em"); old?.remove(); if (mineOut !== null) { const ok = mineOut === Number(x.out); x.row.append(h("em", { class: ok ? "colle" : "cloche" }, ok ? icon("check") : tidyText(`toi : ${minus(String(mineOut))}`))); } }
    const say = !tries.length ? ["hand-pointing", "Tape un nombre, puis « Essayer » : la machine va te répondre."] : !open ? ["hand-pointing", "Encore un essai, avec un autre nombre. Que lui fait-elle, à chaque fois ?"] : !set2 ? ["lightbulb", "Tu as une idée de son calcul ? Choisis une opération et un nombre."] : !fits() ? ["x", "Ton idée ne donne pas comme la machine. Compare tes essais, et corrige."] : ["check", "Ton idée colle à tous tes essais. Lance la scène : la machine sera vérifiée !"];
    desk.bar.replaceChildren(h("p", null, icon(say[0] as "check"), tidyText(say[1]!)));
  };
  t.title("Ton idée"); desk.plan.classList.add("a-regler"); desk.paint = () => { if (!below.parentElement) desk.plan.replaceChildren(lock, ask, sums, mine, below); if (!steps.some((s) => !s.op)) write(); tested(); };
  desk.ready = () => (tries.length < MIN ? `Donne d'abord au moins ${MIN} nombres à la machine, pour voir ce qu'elle répond.` : steps.some((s) => !s.op) ? "Dis d'abord quel calcul fait la machine : une opération et un nombre." : null);
}

/** Pour les robots d'essai seulement : ils laissent ce mot dans la mémoire du navigateur, et la table leur dit alors où est quoi. */
const probe = typeof localStorage !== "undefined" && !!localStorage.getItem("test");
const turned = <T,>(a: readonly T[]): T[] => [...a.slice(1), a[0]!];
const shuffled = <T,>(all: readonly T[]): T[] => { const a = [...all]; for (let i = a.length - 1; i > 0; i--) { const k = Math.floor(Math.random() * (i + 1)); [a[i], a[k]] = [a[k]!, a[i]!]; } return a; };
/**
 * Trois scripts côte à côte, un seul coupable. On ne gagne pas en accusant au hasard : il y a plusieurs enquêtes de suite, le coupable change
 * de l'une à l'autre, les scripts changent de place, et une seule erreur fait tout recommencer. La dernière enquête est celle du niveau : c'est
 * elle que la scène vérifie. `clue` montre l'indice laissé par le coupable du moment.
 */
export function suspects(t: Table, scripts: readonly Ast[], answer: number, w: { title: string; ask: string; chosen: (letter: string) => string; rounds?: number; machine?: boolean; clue?: (culprit: Ast, again: boolean) => void; failed?: () => void }): void {
  const { g, o, desk, set } = t, words = g.content.rules.sketches.slips, letters = "ABC", rounds = w.rounds ?? 2, others = scripts.map((_, i) => i).filter((i) => i !== answer);
  let round = 0, culprit = answer, order: number[] = [], pick = -1, cards: HTMLElement[] = [], stale = false;
  const dots = h("div", { class: "fil-ordi", "aria-hidden": "true" }, Array.from({ length: rounds }, () => h("i")));
  const choose = (k: number) => { if (o.busy()) return; pick = k; g.cue("block_snap"); set(scripts[k]!); mark(); };
  const mark = () => {
    cards.forEach((c, at) => { c.setAttribute("aria-checked", String(order[at] === pick)); c.classList.toggle("vu", pick < 0 ? at === 0 : order[at] === pick); }); t.fit(); [...dots.children].forEach((x, i) => x.classList.toggle("plein", i < round));
    desk.bar.replaceChildren(...(rounds > 1 ? [h("b", { class: "manche" }, `${round + 1}/${rounds}`), dots] : []), h("p", null, icon(pick < 0 ? "hand-pointing" : "magnifying-glass"), pick < 0 ? w.ask : w.chosen(letters[order.indexOf(pick)]!)));
  };
  /** Une nouvelle enquête : un coupable, et des scripts rangés autrement. */
  function open(again: boolean): void {
    // Après une erreur, le coupable n'est jamais le même qu'à l'enquête d'avant.
    const free = others.filter((i) => !again || i !== culprit), from = free.length ? free : others; culprit = round === rounds - 1 ? answer : from[Math.floor(Math.random() * from.length)]!; const before = order.join(); order = shuffled(scripts.map((_, i) => i)); if (again && order.join() === before) order = turned(order); pick = -1; if (probe) desk.plan.dataset.coupable = String(culprit); set(o.scene.starter_ast);
    cards = order.map((k, at) => h("section", { class: "suspect", role: "radio", tabindex: 0, "data-k": probe ? k : null, "aria-label": `Script ${letters[at]}`, onclick: () => choose(k), onkeydown: (e: KeyboardEvent) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); choose(k); } } }, h("h3", null, letters[at]!), t.script(scripts[k]!)));
    desk.plan.replaceChildren(...cards); w.clue?.(scripts[culprit]!, again); mark();
  }
  desk.paint = () => { desk.plan.classList.add("suspects"); t.title(w.title); if (stale) { stale = false; open(true); return; } if (!cards.length) open(false); else { if (!desk.plan.contains(cards[0]!)) desk.plan.replaceChildren(...cards); mark(); } };
  desk.lights = (lit) => { if (o.busy()) cards.forEach((c, at) => c.querySelectorAll<HTMLElement>("[data-ref]").forEach((b) => b.classList.toggle("joue", order[at] === pick && lit.has(b.dataset.ref!)))); };
  desk.ready = () => (pick < 0 ? "Choisis d'abord un script : A, B ou C." : null);
  // Avant la dernière enquête, c'est la table qui répond : la scène, elle, ne connaît que le coupable du niveau.
  desk.launch = () => {
    if (round === rounds - 1) return false; const right = pick === culprit; g.cue(right ? "gesture_ok" : "block_bad");
    if (right) { o.stage.shout("BIEN VU !"); round++; } else round = 0; g.toast(tidyText(w.machine ? (right ? words.machine_twice : words.machine_again) : right ? words.twice : words.again), { cls: right ? "" : "alerte", ms: 5200 }); open(true); return true;
  };
  const key = desk.key; desk.key = (e) => { const i = letters.toLowerCase().indexOf(e.key.toLowerCase()); if (e.key.length === 1 && i >= 0 && i < order.length && !e.ctrlKey && !e.metaKey && !hidden(e) && !o.busy()) { choose(order[i]!); return true; } return key(e); };
  // Une accusation ratée à la dernière enquête : on reprend tout, avec un autre coupable.
  Object.defineProperty(desk, "guilty", { configurable: true, get: () => null, set: () => { round = 0; stale = true; w.failed?.(); } });
}

// ── La serrure ──
function lock(t: Table, game: Play<"crocheter">): void {
  const { g, o, desk, own } = t, asks: string[] = [], look = (b: readonly Stmt[]): void => b.forEach((s) => { if (s.op === "ask") asks.push(toText(String(s.args?.question ?? ""))); look(s.body ?? []); look(s.else ?? []); }); look(own(o.scene.starter_ast).body);
  const said = asks.map(() => ""); let at = 0;
  const slots = asks.map((q, i) => h("button", { type: "button", class: "demande", onclick: () => { at = i; g.cue("ui_click"); show(); } }, h("small", null, tidyText(q)), h("output")));
  const show = () => { slots.forEach((s, i) => { s.setAttribute("aria-pressed", String(i === at)); s.querySelector("output")!.replaceChildren(h("span", null, said[i] || " "), ...(i === at ? [h("i", { class: "curseur" })] : [])); }); putAnswers(o.scene, said.map((x) => (game.letters ? x : x === "" || x === "−" ? "" : num(x)))); };
  const press = (k: string) => { if (o.busy()) return; g.cue("dial_tick"); said[at] = typed(said[at]!, k, game.letters ? 12 : 4); show(); };
  desk.reserve.className = "reserve pupitre serrure"; desk.reserve.append(h("h2", null, h("img", { src: tool("prise"), alt: "" }), asks.length > 1 ? "Tes réponses" : "Ta réponse"), h("div", { class: "questions" }, slots), keypad({ letters: !!game.letters, negative: !game.letters, press })); show();
  desk.key = (e) => { if (hidden(e) || o.busy()) return; if (e.key === "Tab") return; const k = physical(e, !!game.letters, !game.letters); if (k) { press(k); return true; } if ((e.key === "ArrowDown" || e.key === "ArrowUp") && asks.length > 1) { at = (at + (e.key === "ArrowDown" ? 1 : asks.length - 1)) % asks.length; show(); return true; } };
  desk.bar.append(h("p", null, icon("eye"), "Lis le script : que fait-il de ta réponse ?")); desk.ready = () => { const i = said.findIndex((x) => x === "" || x === "−"); if (i < 0) return null; at = i; show(); return asks.length > 1 ? "Il manque une réponse." : "Tape d'abord ta réponse."; };
}

// ── L'ordinateur en panne ──
function computer(t: Table): void {
  const { g, o, desk } = t, words = g.content.rules.sketches.slips, ast = o.scene.starter_ast, c = judge(o.scene, ast, g.content.rules).cases[0]!, tape = pace({ opening: c.opening, events: c.events }), quiz = quizOf(ast, tape.events, c.opening.variables), choices = [...new Set([...Object.values(c.opening.variables).map(toText), ...quiz.flatMap((q) => (q.kind === "test" ? [] : [q.answer]))])], wordy = choices.some((x) => x.trim() === "" || Number.isNaN(Number(x)));
  let i = 0, v = "", rest = false; const ask = h("p", { class: "question-ordi" }), zone = h("div", { class: "reponse-ordi" }), trail = h("div", { class: "fil-ordi", "aria-hidden": "true" }, quiz.map(() => h("i"))), field = h("output", { class: "ecran-table" }), op = (ref: string) => desk.plan.querySelector<HTMLElement>(`[data-ref="${ref}"]`)?.dataset.op;
  const show = () => field.replaceChildren(h("span", null, v || " "), h("i", { class: "curseur" })), press = (k: string) => { if (o.busy() || rest) return; g.cue("dial_tick"); v = typed(v, k, 4); show(); };
  const pad = keypad({ negative: true, press, ok: { label: "Valider", act: () => { if (v && v !== "−") say(String(num(v))); } } }), two = [true, false].map((b) => button(b ? "Vrai" : "Faux", () => say(b), { look: b ? "vert" : "rouge", big: true })), names = choices.map((x) => button(tidyText(x), () => say(x), { look: "jaune", big: true }));
  function say(a: string | boolean): void {
    const q = quiz[i]; if (!q || o.busy() || rest) return; const ok = typeof a === "boolean" || typeof q.answer === "boolean" ? a === q.answer : alike(a, q.answer);
    if (!ok) { g.cue("block_bad"); v = ""; show(); zone.classList.remove("tremble"); void zone.offsetWidth; zone.classList.add("tremble"); const guess = q.kind === "test" || wordy, why = q.kind === "test" ? words.test : q.kind === "say" ? (JSON.stringify(blockAt(ast, q.ref)?.args?.text ?? "").includes('"op":"variable"') ? words.say_box : words.say) : op(q.ref) === "set_variable" ? words.set : words.change;
      // Une réponse à choisir se devine : une erreur, et on reprend au premier bloc. Un nombre à taper, lui, se retente.
      g.toast(tidyText(guess && i > 0 ? `${why} ${words.first}` : why), { cls: "alerte", ms: 5600 }); if (guess && i > 0) { i = 0; [...trail.children].forEach((x) => x.classList.remove("plein")); next(); } return; }
    g.cue("gesture_ok"); const b = desk.plan.querySelector(`[data-ref="${q.ref}"] > .mots`); if (b) { const p = centre(b); spark(overlay(), p.x, p.y, 90, "eclair"); } trail.children[i]!.classList.add("plein"); i++; v = "";
    if (i < quiz.length) next(); else { rest = true; desk.lights(new Set()); setTimeout(() => { if (o.busy()) return; g.toast(words.done); o.won(); i = 0; rest = false; [...trail.children].forEach((x) => x.classList.remove("plein")); }, g.calm ? 200 : 700); }
  }
  function next(): void {
    const q = quiz[i]!; o.reel.freeze(tape, q.at); desk.lights(new Set([q.ref])); show();
    ask.replaceChildren(...(q.kind === "box" ? [h("img", { src: ui("boite"), alt: "" }), h("span", null, "Que contient ", h("b", null, q.name), tidyText(" après ce bloc ?"))] : q.kind === "test" ? [h("span", null, tidyText(q.loop ? "La condition de la boucle est-elle vraie ?" : "Cette condition est-elle vraie ?"))] : [h("span", null, tidyText(`Que va dire ${g.text(t.name)} ?`))]));
    zone.replaceChildren(...(q.kind === "test" ? two : wordy ? names : [field, pad])); zone.classList.toggle("a-choix", q.kind === "test" || wordy);
  }
  desk.reserve.className = "reserve pupitre ordi"; desk.reserve.append(h("h2", null, h("img", { src: tool("robot"), alt: "" }), "L'ordinateur, c'est toi"), trail, ask, zone); desk.bar.append(h("p", null, icon("eye"), "Le bloc allumé est celui qu'il faut jouer."));
  desk.paint = () => { desk.plan.replaceChildren(t.script(ast)); t.fit(); if (!o.busy()) next(); };
  desk.key = (e) => { if (hidden(e) || o.busy() || rest) return; const q = quiz[i]; if (!q) return; if (q.kind === "test") { const k = e.key.toLowerCase(); if (k === "v" || k === "f") { say(k === "v"); return true; } return; } if (wordy) return; if (e.key === "Enter" && !(e.target instanceof HTMLButtonElement)) { if (v && v !== "−") say(String(num(v))); return true; } const k = physical(e, false, true); if (k) { press(k); return true; } };
}

// ── Le bon bloc : montrer du doigt ──
function spotter(t: Table, game: Play<"repérer">): void {
  const { g, o, desk } = t, words = g.content.rules.sketches.slips, ast = o.scene.starter_ast, c = judge(o.scene, ast, g.content.rules).cases[0]!, tape = pace({ opening: c.opening, events: c.events }), mine = new Set(ast.scripts.filter((s) => !s.locked).map((s) => s.id));
  let i = 0, rest = false; const trail = h("div", { class: "fil-ordi", "aria-hidden": "true" }, game.finds.map(() => h("i"))), ask = h("p", { class: "question-bloc", "aria-live": "polite" });
  /** La scène juste après ce bloc : on voit ce qu'il vient de faire. */
  const after = (ref: string): number => { const from = tape.events.findIndex((e) => e.type === "block" && e.ref === ref), next = tape.events.findIndex((e, k) => k > from && e.type === "block" && mine.has(e.script)); return next < 0 ? tape.events.length - 1 : next; };
  const show = () => { ask.replaceChildren(icon("hand-pointing"), h("span", null, tidyText(game.finds[i]!.ask))); [...trail.children].forEach((x, k) => x.classList.toggle("plein", k < i)); };
  const touch = (el: Element) => {
    const b = el.closest<HTMLElement>("[data-ref]"), f = game.finds[i]; if (!b || !f || rest || o.busy() || o.reel.busy) return; const ref = b.dataset.ref!; if (!ref.includes("/")) { g.cue("blocked"); g.toast("Le bloc bombé donne seulement le départ. Touche un bloc accroché en dessous."); return; }
    if (!f.at.includes(ref)) {
      // Une erreur, et on reprend à la première question : toucher tous les blocs un par un ne mène à rien.
      g.cue("block_bad"); b.classList.remove("tremble"); void b.offsetWidth; b.classList.add("tremble"); g.toast(tidyText(i > 0 ? `${f.why} ${words.restart}` : f.why), { cls: "alerte", ms: 6000 });
      if (i > 0) { i = 0; plan().forEach((x) => x.classList.remove("montre")); o.stage.snap(openingView(o.scene, o.scene.validation_rules.cases[0]!)); } show(); return; }
    g.cue("gesture_ok"); plan().forEach((x) => x.classList.toggle("montre", x === b)); const p = centre(b.querySelector(".mots") ?? b); spark(overlay(), p.x, p.y, 90, "eclair"); o.reel.freeze(tape, after(ref)); i++; rest = true; [...trail.children].forEach((x, k) => x.classList.toggle("plein", k < i));
    setTimeout(() => { rest = false; if (o.busy()) return; plan().forEach((x) => x.classList.remove("montre")); if (i < game.finds.length) { show(); return; } i = 0; g.toast(tidyText(words.found)); o.won(); show(); }, g.calm ? 400 : 1000);
  };
  const plan = () => desk.plan.querySelectorAll<HTMLElement>("[data-ref]");
  desk.plan.classList.add("a-montrer"); desk.plan.addEventListener("click", (e) => touch(e.target as Element)); desk.plan.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); touch(e.target as Element); } });
  desk.bar.append(trail, h("p", null, tidyText("Touche le bloc qui répond à la question."))); desk.paint = () => { desk.plan.replaceChildren(ask, ...ast.scripts.filter((s) => !s.locked).map((s) => t.script(ast, s))); show(); t.fit(); };
}

// ── Le tri ──
function sorter(t: Table, game: Play<"aiguiller">): void {
  const { g, o, desk } = t, words = g.content.rules.sketches.slips, cases = o.scene.validation_rules.cases, ast = o.scene.starter_ast; let line = cases.map((_, i) => i), moving = false; const label = h("b", { class: "arrivant" }), left = h("div", { class: "fil-ordi", "aria-hidden": "true" }, cases.map(() => h("i")));
  desk.bar.append(label, left);
  const pins = game.routes.map((id) => { const z = o.scene.stage.zones.find((x) => x.id === id)!, el: HTMLButtonElement = h("button", { type: "button", class: "cible route", "aria-label": `Envoyer vers : ${z.name}`, onclick: (e: Event) => { e.stopPropagation(); send(id, el); } }); o.stage.pin(el, z.x, z.y, z.w + 34, z.h + 34); return el; });
  const show = () => { const c = cases[line[0]!]!; label.textContent = g.text(c.label); label.classList.remove("neuf"); void label.offsetWidth; label.classList.add("neuf"); o.stage.snap(openingView(o.scene, c)); [...left.children].forEach((x, i) => x.classList.toggle("plein", i < cases.length - line.length)); };
  function send(id: string, el: HTMLElement): void {
    if (o.busy() || moving) return; const c = cases[line[0]!]!, goal = c.goals.find((x) => x.type === "in_zone" && x.actor === game.who)!, right = goal.type === "in_zone" && goal.zone === id; moving = true; g.cue("dial_tick"); el.classList.remove("appui"); void el.offsetWidth; el.classList.add("appui"); el.classList.add(right ? "juste" : "faux");
    const r = playCase(o.scene, ast, c, g.content.rules);
    o.reel.play(r, { done: () => { el.classList.remove("juste", "faux"); if (right) { g.cue("gesture_ok"); o.stage.shout(["OUI !", "PILE !", "TOC !", "BIEN VU !"][line.length % 4]!); line = line.slice(1); } else { g.cue("block_bad"); const begun = line.length < cases.length; g.toast(tidyText(begun ? `${g.text(goal.feedback)} ${words.line}` : g.text(goal.feedback)), { cls: "alerte", ms: 5600 }); line = shuffled(cases.map((_, i) => i)); if (line[0] === cases.indexOf(c)) line = turned(line); }
      setTimeout(() => { moving = false; if (o.busy()) return; if (line.length) show(); else { line = cases.map((_, i) => i); o.won(); } }, g.calm ? 200 : right ? 750 : 1500); } });
  }
  desk.paint = () => { desk.plan.replaceChildren(t.script(ast)); t.fit(); if (!o.busy()) { moving = false; show(); } };
  desk.key = (e) => { const i = Number(e.key) - 1; if (!e.ctrlKey && !e.metaKey && pins[i]) { pins[i]!.click(); return true; } };
}

// ── Les câbles ──
const WIRES = ["#ff5f94", "#4fb8f5", "#ffc928", "#7ed348", "#b06bff"];
function cables(t: Table): void {
  const { g, o, desk, set } = t, messages = o.scene.stage.messages, name = (id: string) => g.text(o.scene.stage.actors.find((a) => a.id === id)!.name), sends = (s: Script): string[] => { const out: string[] = [], look = (b: readonly Stmt[]): void => b.forEach((x) => { if (x.op === "broadcast") out.push(String(x.args?.message)); look(x.body ?? []); look(x.else ?? []); }); look(s.body); return out; };
  const wait = o.scene.starter_ast.scripts.filter((s) => !s.locked && s.hat.op === "when_receive").map((s) => s.id), wires = svg("svg", { class: "fils", "aria-hidden": "true" }), board = h("div", { class: "tableau-cables" }); let held: string | null = null, tip: { x: number; y: number } | null = null, lifted = false, note = "";
  // Le script de départ ressemble aux autres, mais il démarre au drapeau : on le dit dès qu'on essaie d'y brancher un câble.
  const refuse = (el: HTMLElement) => { held = null; tip = null; note = "Ce script démarre tout seul, au drapeau : il n'attend aucun message. Branche ceux du dessous."; g.cue("blocked"); el.classList.remove("refuse"); void el.offsetWidth; el.classList.add("refuse"); mark(); draw(); };
  const heard = (id: string) => { const m = desk.now.scripts.find((s) => s.id === id)!.hat.args?.message; return m === null || m === undefined ? null : String(m); };
  const plug = (script: string, m: string | null) => { set({ scripts: desk.now.scripts.map((s) => (s.id === script ? { ...s, hat: { ...s.hat, args: { ...s.hat.args, message: m } } } : s)) }); g.cue(m ? "plug" : "block_trash"); held = null; tip = null; desk.paint(); const at = board.querySelector(`[data-douille="${script}"]`); if (at && m) { const c = centre(at); spark(overlay(), c.x, c.y, 80, "eclair"); } };
  const draw = () => {
    const box = board.getBoundingClientRect(); if (!box.width) return; const at = (el: Element) => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2 - box.left, y: r.top + r.height / 2 - box.top }; }, out: SVGElement[] = [];
    const wire = (a: { x: number; y: number }, b: { x: number; y: number }, color: string) => { const d = Math.max(40, Math.abs(b.x - a.x) * 0.5), p = `M${a.x},${a.y}C${a.x + d},${a.y + 24} ${b.x - d},${b.y + 24} ${b.x},${b.y}`; out.push(svg("path", { d: p, class: "cable-gaine" }), svg("path", { d: p, style: `stroke:${color}` })); };
    for (const id of wait) { const m = heard(id), a = m && board.querySelector(`[data-prise="${CSS.escape(m)}"] i`), b = board.querySelector(`[data-douille="${id}"]`); if (a && b) wire(at(a), at(b), WIRES[messages.indexOf(m!) % WIRES.length]!); }
    if (held && tip) wire(at(board.querySelector(`[data-prise="${CSS.escape(held)}"] i`)!), tip, WIRES[messages.indexOf(held) % WIRES.length]!);
    wires.setAttribute("width", String(board.clientWidth)); wires.setAttribute("height", String(board.scrollHeight)); wires.replaceChildren(...out);
  };
  const mark = () => { board.querySelectorAll<HTMLElement>("[data-prise]").forEach((p) => p.setAttribute("aria-pressed", String(p.dataset.prise === held))); board.classList.toggle("en-cours", !!held); desk.bar.replaceChildren(h("p", { class: note ? "alerte" : null }, icon(note ? "warning" : "hand-pointing"), note || (held ? tidyText(`« ${held} » : touche le script qui doit l'entendre.`) : "Touche une prise à gauche, puis un script à droite."))); note = ""; };
  const grab = (e: PointerEvent, m: string) => { if (o.busy() || e.button) return; e.preventDefault(); lifted = held !== m; held = m; g.cue("block_pick"); mark(); const x0 = e.clientX, y0 = e.clientY; let far = false;
    const move = (q: PointerEvent) => { if (!far && Math.hypot(q.clientX - x0, q.clientY - y0) < 10) return; far = true; const b = board.getBoundingClientRect(); tip = { x: q.clientX - b.left, y: q.clientY - b.top }; draw(); board.querySelectorAll(".vise").forEach((x) => x.classList.remove("vise")); (document.elementFromPoint(q.clientX, q.clientY)?.closest(".recepteur"))?.classList.add("vise"); };
    const end = (q: PointerEvent) => { removeEventListener("pointermove", move); removeEventListener("pointerup", end); removeEventListener("pointercancel", end); board.querySelectorAll(".vise").forEach((x) => x.classList.remove("vise")); tip = null; const to = far && q.type === "pointerup" ? document.elementFromPoint(q.clientX, q.clientY)?.closest<HTMLElement>(".recepteur") : null; if (to?.dataset.pour) { plug(to.dataset.pour, m); return; } if (to?.classList.contains("depart")) { refuse(to); return; } if (!far && !lifted) held = null; if (far) held = null; mark(); draw(); };
    addEventListener("pointermove", move); addEventListener("pointerup", end); addEventListener("pointercancel", end); };
  // Les prises restent en haut quand le tableau défile : les câbles les suivent.
  desk.plan.addEventListener("scroll", () => draw(), { passive: true }); desk.plan.classList.add("a-cabler"); t.title("Le tableau de câblage");
  desk.paint = () => {
    const senders = desk.now.scripts.flatMap((s) => sends(s).map((m) => ({ m, who: s.actor }))), starts = desk.now.scripts.filter((s) => s.hat.op === "when_flag");
    board.replaceChildren(wires, h("div", { class: "prises" }, h("h3", null, "Messages"), senders.map(({ m, who }) => h("button", { type: "button", class: "prise-cable", "data-prise": m, style: { "--fil": WIRES[messages.indexOf(m) % WIRES.length]! }, onpointerdown: (e: PointerEvent) => grab(e, m), onkeydown: (e: KeyboardEvent) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); held = held === m ? null : m; mark(); } } }, h("span", null, h("small", null, name(who)), h("b", null, tidyText(m))), h("i")))),
      h("div", { class: "recepteurs" }, starts.map((s) => h("section", { class: "recepteur depart", onclick: (e: Event) => { if (!o.busy() && held) refuse(e.currentTarget as HTMLElement); } }, h("h3", null, name(s.actor)), h("p", { class: "sans-prise" }, icon("flag"), "Départ : rien à brancher ici."), scriptOf(s))), wait.map((id) => { const s = desk.now.scripts.find((x) => x.id === id)!, m = heard(id); return h("section", { class: `recepteur ${m ? "branche" : ""}`, "data-pour": id, tabindex: 0, role: "button", "aria-label": `Script de ${name(s.actor)}`, onclick: () => { if (o.busy()) return; if (held) plug(id, held); else if (m) plug(id, null); }, onkeydown: (e: KeyboardEvent) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); (e.currentTarget as HTMLElement).click(); } } }, h("h3", null, name(s.actor)), h("i", { class: "douille", "data-douille": id, style: m ? { "--fil": WIRES[messages.indexOf(m) % WIRES.length]! } : {} }), scriptOf(s)); })));
    if (!board.parentElement) desk.plan.replaceChildren(board); t.fit(); mark(); draw();
  };
  const scriptOf = (s: Script) => t.script(desk.now, s), watch = new ResizeObserver(() => draw()), open = desk.open, close = desk.close; desk.open = () => { open(); watch.observe(board); }; desk.close = () => { close(); watch.disconnect(); };
  desk.ready = () => (wait.some((id) => !heard(id)) ? "Un script n'est branché à rien : il ne se réveillera jamais." : null);
}

// ── La planche en vrac ──
function strip(t: Table, game: Play<"ranger">): void {
  const { g, o, desk } = t, words = g.content.rules.sketches.slips, ast = o.scene.starter_ast, c = judge(o.scene, ast, g.content.rules).cases[0]!, tape = pace({ opening: c.opening, events: c.events }), n = game.frames.length, order: number[] = [];
  // Un mélange qui ne laisse aucune image à sa place, toujours le même pour ce joueur.
  const turn = 1 + (g.profile.seed % (n - 1)); let mixed = Array.from({ length: n }, (_, i) => (i + turn) % n); if (n > 3 && g.profile.seed % 2) [mixed[0], mixed[2]] = [mixed[2]!, mixed[0]!];
  const views = momentsOf(ast, tape, game.frames).map((i) => { const p = still(tape, i), s = new StageView(g, o.scene, p.view); s.grid = false; return { s, p }; });
  const cards = views.map((_, k) => h("button", { type: "button", class: "case-vrac", "data-k": probe ? k : null, "aria-label": "Une case de la planche", onclick: () => { if (o.busy() || rest) return; const i = order.indexOf(k); if (i >= 0) { order.splice(i, 1); g.cue("block_trash"); } else { order.push(k); g.cue("page_turn"); } mark(); if (order.length === n) check(); } }, views[k]!.s.el, h("b"))); let rest = false;
  const mark = () => { cards.forEach((el, k) => { const at = order.indexOf(k); el.classList.toggle("placee", at >= 0); el.querySelector(":scope > b")!.textContent = at < 0 ? "" : String(at + 1); }); desk.bar.replaceChildren(h("p", null, icon("hand-pointing"), order.length ? `Et la case n° ${Math.min(n, order.length + 1)} ?` : "Quelle case arrive en premier ?")); };
  const check = () => {
    rest = true; const good = order.filter((k, i) => k === i).length; if (good === n) { g.cue("gesture_ok"); setTimeout(() => { if (o.busy()) return; g.toast(words.strip); order.length = 0; rest = false; o.won(); }, g.calm ? 200 : 800); return; }
    // On ne dit pas combien de cases sont bien placées, et elles changent de place : sinon, on finirait par trouver sans lire le script.
    g.cue("block_bad"); g.toast(tidyText(words.order), { cls: "alerte", ms: 5600 }); setTimeout(() => { order.length = 0; rest = false; for (let tries = 0; tries < 30; tries++) { mixed = shuffled(mixed); if (!mixed.some((k, i) => k === i)) break; } if (mixed.some((k, i) => k === i)) mixed = turned(Array.from({ length: n }, (_, i) => i)); deal(); mark(); }, g.calm ? 300 : 1100);
  };
  const board = h("div", { class: "planche-vrac", style: { "--cases": n } }), deal = () => board.replaceChildren(...mixed.map((k) => cards[k]!)); deal(); desk.board = board; desk.paint = () => { desk.plan.replaceChildren(t.script(ast)); t.fit(); mark(); requestAnimationFrame(() => views.forEach(({ s, p }) => s.hold(p))); };
  const close = desk.close; desk.close = () => { close(); views.forEach(({ s }) => s.destroy()); };
}

// ── Le bouton STOP ──
function stopIt(t: Table, game: Play<"stopper">): void {
  const { g, o, desk } = t, words = g.content.rules.sketches.slips, v = o.scene.stage.view, who = o.scene.stage.actors.find((a) => a.id === game.who)!, z = o.scene.stage.zones.find((x) => x.id === game.zone)!, half = (game.axis === "x" ? z.w : z.h) / 2, from = game.axis === "x" ? who.x : who.y, goal = game.axis === "x" ? z.x : z.y, sign = Math.sign(goal - from), end = game.axis === "x" ? (sign > 0 ? v.x_max : v.x_min) : sign > 0 ? v.y_max : v.y_min; let round = 0, fails = 0, raf = 0, at = from, live = false, sensor = o.failed > 0;
  const blank = structuredClone(game.scripts[game.answer]!); const loop = blank.scripts.find((s) => !s.locked)!.body.find((b) => b.op === "repeat_until"); if (loop?.args) loop.args.condition = null;
  const info = h("div", { class: "fil-ordi" }, game.speeds.map(() => h("i"))), text = h("p", { class: "question-ordi" }), red = h("button", { type: "button", class: "gros-stop", onpointerdown: (e: PointerEvent) => { e.preventDefault(); if (!e.button) hit(); }, onclick: (e: MouseEvent) => { if (!e.detail && !(e as PointerEvent).pointerType) hit(); } });
  const move = (x: number) => { at = x; o.stage.drift(game.who, game.axis === "x" ? x : who.x, game.axis === "y" ? x : who.y); };
  const label = () => { red.replaceChildren(h("b", null, live ? "STOP !" : "Partez")); red.classList.toggle("en-marche", live); [...info.children].forEach((x, i) => x.classList.toggle("plein", i < round)); text.textContent = tidyText(`Manche ${round + 1} sur ${game.speeds.length}`); };
  const rest = () => { cancelAnimationFrame(raf); live = false; move(from); label(); };
  function hit(): void {
    if (o.busy() || sensor) return; if (live) { stop(); return; } live = true; label(); g.cue("run_start"); o.stage.clear(); move(from); const delay = 350 + Math.random() * (round ? 1100 : 300), t0 = performance.now() + delay, speed = game.speeds[round]!;
    const tick = (now: number) => { if (!live) return; if (now > t0) { move(clamp(from + (sign * (now - t0) * speed) / 1000, Math.min(from, end), Math.max(from, end))); if (at === end) { stop(); return; } } raf = requestAnimationFrame(tick); }; raf = requestAnimationFrame(tick);
  }
  function stop(): void {
    cancelAnimationFrame(raf); live = false; red.classList.remove("en-marche"); const good = Math.abs(at - goal) <= half, last = round === game.speeds.length - 1; g.cue(good ? "gesture_ok" : "blocked");
    if (good) { o.stage.shout("PILE !"); fails = 0; round++; } else { o.stage.shout(sign * (at - goal) < 0 ? "TROP TÔT !" : "TROP TARD !"); fails++; }
    setTimeout(() => { if (o.busy()) return; if ((last && good) || fails >= (last ? 2 : 3)) { sensor = true; g.toast(tidyText(good ? words.lucky : words.tired), { ms: 5600 }); o.stage.snap(openingView(o.scene, o.scene.validation_rules.cases[0]!)); desk.paint(); } else rest(); }, g.calm ? 300 : 1100);
  }
  const root = () => desk.plan.closest(".ecran-atelier"), manual = () => { desk.reserve.replaceChildren(h("h2", null, "Arrête-le !"), info, text, red); desk.plan.replaceChildren(t.script(blank)); t.fit(); desk.bar.replaceChildren(h("p", null, icon("hand-pointing"), phone ? "Le capteur, c'est ton doigt." : "Clique, ou appuie sur Espace.")); label(); };
  let cards: (() => void) | null = null; desk.reserve.className = "reserve pupitre stoppeur"; const name = desk.tabs.firstElementChild?.textContent ?? "";
  // Un mauvais capteur ne s'élimine pas en essayant les deux autres : on reprend le bouton en main, pour bien regarder où il faut s'arrêter.
  const paint = () => { root()?.classList.toggle("a-lancer", sensor); if (!sensor) { desk.plan.classList.remove("suspects"); t.title(name); manual(); rest(); return; } if (!cards) { suspects(t, game.scripts, game.answer, { title: "Trois capteurs", ask: "Quel capteur arrête la machine au bon endroit ?", chosen: (l) => `Tu as choisi le capteur ${l}. Lance pour vérifier.`, rounds: 1, failed: () => { sensor = false; round = 0; fails = 0; g.toast(tidyText(words.sensor), { cls: "alerte", ms: 5600 }); } }); cards = desk.paint; desk.paint = paint; } cards(); };
  desk.paint = paint;
  desk.key = (e) => { if ((e.key === " " || e.key === "Enter") && !sensor && !o.busy() && !hidden(e)) { if (!e.repeat) hit(); return true; } }; const close = desk.close; desk.close = () => { live = false; cancelAnimationFrame(raf); close(); };
}
