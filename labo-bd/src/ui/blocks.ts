// Le dessin des blocs : mêmes emboîtements que Scratch, contours encrés. Le tracé est calculé sur la taille réelle du texte.
import { menuChoices, newPiece, spotRef, type Bench, type Piece } from "../engine/blocks/edit.ts";
import { toText } from "../engine/sandbox/values.ts";
import { isNode, type Ast, type Block, type Expr, type Param, type Script, type Stmt } from "../schemas/index.ts";
import { h, icon, svg, type Kid } from "./dom.ts";

export interface BlockView { bench: Bench; ast: Ast; script: Pick<Script, "actor" | "hat">; /** Faux dans la réserve : rien ne se modifie. */ live: boolean; /** Des pièces déjà réglées : on les déplace, mais on ne touche pas à leurs cases. */ set?: boolean; /** Un script qu'on ne modifie pas, mais dont on montre ou touche les blocs. */ refs?: boolean; text: (s: string) => string; change?: (ref: string, slot: string[], value: string) => boolean; /** Sur téléphone : ouvre une grande fiche pour remplir une case. */ fill?: (input: HTMLInputElement, label: string, number: boolean, negative: boolean) => void; /** Sur téléphone : le bouton qui ouvre la liste des choix. */ choose?: (name: string, now: string, choices: { value: string; label: string }[], done: (v: string) => void) => HTMLElement }
const def = (v: BlockView, op: string): Block => v.bench.palette.blocks.find((b) => b.op === op)!;
const shape = () => svg("svg", { class: "forme", "aria-hidden": "true" }, svg("path", {}));
const colors = (v: BlockView, d: Block) => { const f = v.bench.palette.families.find((x) => x.id === d.family)!; return { "--c": f.color, "--b": f.border, "--t": f.text }; };
/** Mesure les phrases tapées : une case à leur taille laisse plus de place au script, surtout sur téléphone. */
const ruler = typeof document === "undefined" ? null : document.createElement("canvas").getContext("2d"); if (ruler) ruler.font = "700 100px Texte";
const shown = (e: Expr | undefined): string => (e === null || e === undefined || isNode(e) ? "" : toText(e));

function slot(v: BlockView, p: Param | null, e: Expr | undefined, ref: string, path: string[]): HTMLElement {
  const spot = v.live ? spotRef({ kind: "slot", ref, slot: path }) : null, type = p?.type ?? "text", name = p?.name ?? "valeur";
  if (isNode(e ?? null)) return h("span", { class: "case-bloc", "data-spot": spot }, valueBlock(v, e as Stmt, ref, path));
  if (type === "boolean") return h("span", { class: "case-bloc trou pointu", "data-spot": spot, "aria-label": "case vide : pose ici un bloc pointu" }, shape());
  const typed = type === "number" || type === "text";
  if (typed && !p?.options) {
    const hole = e === null || e === undefined;
    if (!v.live || v.set) return h("span", { class: `champ ${type === "number" ? "rond" : ""} ${hole ? "trou" : ""}` }, shown(e) || "\u2003");
    const input = h("input", { type: "text", class: `champ ${type === "number" ? "rond" : ""} ${hole ? "trou" : ""}`, value: shown(e), inputmode: type === "number" && v.bench.scene.stage.view.x_min >= 0 ? "decimal" : "text", autocomplete: "off", spellcheck: "false", "aria-label": hole ? "case vide" : name, "data-spot": spot });
    const fit = () => { input.style.width = type === "number" || !ruler ? `calc(${Math.max(1.2, input.value.length) * 0.9}ch + 1.3em)` : `${(ruler.measureText(input.value).width / 100 + 1.25).toFixed(2)}em`; }; fit(); input.addEventListener("blur", () => setTimeout(fit)); input.addEventListener("input", () => { fit(); input.dispatchEvent(new CustomEvent("mesure", { bubbles: true })); });
    input.addEventListener("focus", () => { if (!input.readOnly) input.select(); }); input.addEventListener("keydown", (k) => { if (k.key === "Enter" || k.key === "Escape") { if (k.key === "Escape") input.value = shown(e); input.blur(); } k.stopPropagation(); });
    input.addEventListener("change", () => { if (v.change && !v.change(ref, path, input.value)) { input.value = shown(e); fit(); input.classList.remove("tremble"); void input.offsetWidth; input.classList.add("tremble"); } else input.classList.toggle("trou", input.value.trim() === "" && type === "number"); }); v.fill?.(input, name, type === "number", v.bench.scene.stage.view.x_min < 0 || type === "number"); return input;
  }
  const options = p ? menuChoices(v.bench, v.script, p, v.ast) : [], label = options.find((o) => String(o.value) === shown(e))?.label ?? shown(e);
  if (!v.live || v.set || options.length < 2 && type !== "direction") return h("span", { class: "menu-bloc" }, v.text(label));
  const free = type === "direction" && !options.some((o) => String(o.value) === shown(e)) && shown(e) !== "";
  if (v.choose) return h("span", { class: "menu-bloc" }, v.choose(name, shown(e), [...(free ? [{ value: shown(e), label: `${shown(e)}°` }] : []), ...options.map((q) => ({ value: String(q.value), label: v.text(q.label) }))], (x) => v.change?.(ref, path, x)), icon("caret-down"));
  const size = Math.max(1, (free ? `${shown(e)}°` : label).length) * 0.9;
  return h("span", { class: "menu-bloc" }, h("select", { "aria-label": name, style: { width: `calc(${size}ch + 1.6em)` }, onchange: (x: Event) => v.change?.(ref, path, (x.target as HTMLSelectElement).value) }, free && h("option", { value: shown(e), selected: true }, `${shown(e)}°`), options.map((o) => h("option", { value: String(o.value), selected: String(o.value) === shown(e) }, v.text(o.label)))), icon("caret-down"));
}
const GLYPH: Record<string, Parameters<typeof icon>[0]> = { "↻": "arrow-clockwise", "↺": "arrow-counter-clockwise", "⚑": "drapeau" };
function words(v: BlockView, d: Block, s: { args?: Record<string, Expr>; call_args?: Expr[] }, ref: string, path: string[], label = d.label): Kid[] {
  return label.split(/(\{[a-z_0-9]+\}|[↻↺⚑])/).filter(Boolean).map((t) => {
    if (GLYPH[t]) return icon(GLYPH[t]!, t === "⚑" ? "drapeau vert" : t === "↻" ? "vers la droite" : "vers la gauche");
    const name = /^\{(.+)\}$/.exec(t)?.[1]; if (!name) return t.trim() ? h("span", null, t.trim()) : null;
    const p = d.params.find((x) => x.name === name)!, e = s.args?.[name];
    return d.op === "variable" || d.op === "param" || d.op === "call_block" || d.op === "define_block" ? h("b", null, shown(e)) : slot(v, p, e, ref, [...path, name]);
  });
}
function valueBlock(v: BlockView, n: Stmt, ref: string, path: string[]): HTMLElement {
  const d = def(v, n.op); return h("span", { class: `b v ${d.shape === "boolean" ? "pointu" : "ovale"}`, style: colors(v, d), "data-value": v.live ? spotRef({ kind: "slot", ref, slot: path }) : null, "data-op": n.op }, shape(), h("span", { class: "mots" }, words(v, d, n, ref, path)));
}
const gap = (v: BlockView, pile: string, i: number): HTMLElement | null => (v.live ? h("i", { class: "fente", "data-spot": `${pile}@${i}` }) : null);
export function stackBlock(v: BlockView, s: Stmt, ref: string): HTMLElement {
  const d = def(v, s.op), [head, mid] = d.shape === "c_else" ? d.label.split("…") : [d.label, null], call = s.call_args?.map((e, i) => { const params = v.ast.scripts.find((x) => x.hat.op === "define_block" && x.hat.args?.block === s.args?.block)?.hat.params ?? []; return [h("small", null, params[i] ?? ""), slot(v, null, e, ref, [String(i)])]; });
  return h("div", { class: `b s f-${d.shape}`, style: colors(v, d), "data-ref": v.live || v.refs ? ref : null, "data-op": s.op, tabindex: v.live || v.refs ? 0 : null }, shape(), h("div", { class: "mots tete" }, words(v, d, s, ref, [], head!.trim()), call),
    s.body && pileOf(v, s.body, `${ref}/body`, "creux"), mid && h("div", { class: "mots milieu" }, mid.trim()), s.else && pileOf(v, s.else, `${ref}/else`, "creux"), s.body && h("div", { class: "pied" }, s.op !== "forever" && ["repeat", "repeat_until"].includes(s.op) ? icon("arrow-u-up-left") : null));
}
/** `ref` : nom de la pile (« script », ou « script/0/body »). */
export function pileOf(v: BlockView, body: readonly Stmt[], ref: string, cls: string): HTMLElement { return h("div", { class: `pile ${cls}`, "data-pile": ref }, gap(v, ref, 0), body.flatMap((s, i) => [stackBlock(v, s, `${ref}/${i}`), gap(v, ref, i + 1)])); }
export function scriptView(v: BlockView, s: Script): HTMLElement {
  const d = def(v, s.hat.op), hat = h("div", { class: "b chapeau", style: colors(v, d), "data-hat": s.id, tabindex: v.live ? 0 : null }, shape(), h("div", { class: "mots tete" }, words(v, d, s.hat, s.id, []), s.hat.params?.map((x) => { const pd = def(v, "param"); return h("span", { class: "b v ovale", style: colors(v, pd) }, shape(), h("span", { class: "mots" }, h("b", null, x))); })));
  return h("div", { class: `script ${s.locked ? "verrou" : ""}`, "data-script": s.id }, s.locked && h("p", { class: "etiquette" }, icon("lock-key"), "Script d'un complice : on ne peut que le lire"), hat, pileOf(v, s.body, s.id, "tronc"));
}
export function pieceView(v: BlockView, p: Piece): HTMLElement { const still = { ...v, live: false }; return p.kind === "value" ? valueBlock(still, p.node, "", []) : h("div", { class: "pile tronc" }, p.blocks.map((s, i) => stackBlock(still, s, String(i)))); }
export function sampleView(v: BlockView, d: Block, given: Record<string, Expr>): HTMLElement {
  if (d.shape === "hat") return h("div", { class: "b chapeau", style: colors(v, d) }, shape(), h("div", { class: "mots tete" }, words({ ...v, live: false }, d, { args: Object.fromEntries(d.params.map((p) => [p.name, given[p.name] ?? menuChoices(v.bench, v.script, p, v.ast)[0]?.value ?? ""])) }, "", [])));
  return pieceView(v, newPiece(v.bench, d.op, v.script, v.ast, given));
}

/** Dessine les blocs, un peu plus petits s'il le faut pour qu'un long script tienne en largeur. */
export function fitBlocks(root: HTMLElement, smallest = 0.76): boolean {
  root.style.setProperty("--z", "1"); drawBlocks(root); let z = 1;
  for (let k = 0; k < 4 && root.scrollWidth > root.clientWidth + 1 && z > smallest; k++) { z = Math.max(smallest, z * (root.clientWidth / root.scrollWidth) * 0.975); root.style.setProperty("--z", String(z)); drawBlocks(root); }
  return root.scrollWidth <= root.clientWidth + 1;
}

// ── Contours ──
const N = 5; // profondeur de l'encoche
const down = `l4,${N}h12l4,-${N}`, back = `l-4,${N}h-12l-4,-${N}`;
/** Trace tous les blocs contenus dans `root`. À rappeler dès qu'un texte change de taille. */
export function drawBlocks(root: Element): void {
  // Lire toutes les tailles d'abord, écrire ensuite : la page ne se recalcule qu'une fois.
  const todo: [SVGElement, number, number, string][] = [];
  for (const el of root.querySelectorAll<HTMLElement>(".b, .trou.pointu")) {
    const f = el.firstElementChild as unknown as SVGElement; if (!f?.classList.contains("forme")) continue; const w = el.offsetWidth, k = el.offsetHeight; if (!w) continue;
    if (el.classList.contains("pointu")) { const q = Math.min(k / 2, 15); todo.push([f, w, k, `M${q},0H${w - q}L${w},${k / 2}L${w - q},${k}H${q}L0,${k / 2}Z`]); continue; }
    if (el.classList.contains("ovale")) { const r = Math.min(k / 2, 16); todo.push([f, w, k, `M${r},0H${w - r}a${r},${r} 0 0 1 ${r},${r}V${k - r}a${r},${r} 0 0 1 ${-r},${r}H${r}a${r},${r} 0 0 1 ${-r},${-r}V${r}a${r},${r} 0 0 1 ${r},${-r}Z`]); continue; }
    const r = 5, kids = [...el.children] as HTMLElement[], heads = kids.filter((x) => x.classList.contains("mots")), W = Math.max(...heads.map((x) => x.offsetWidth), el.classList.contains("chapeau") ? 110 : 60), cap = el.classList.contains("f-cap"), caves = kids.filter((x) => x.classList.contains("creux")), last = [...el.querySelectorAll(":scope > .creux:last-of-type")];
    void last; const top = el.classList.contains("chapeau") ? `M0,14C14,-7 74,-7 92,9H${W - r}` : `M0,${r}a${r},${r} 0 0 1 ${r},${-r}H12${down}H${W - r}`;
    let d = `${top}a${r},${r} 0 0 1 ${r},${r}`, x = W;
    for (const c of caves) { const y0 = c.offsetTop, y1 = y0 + c.offsetHeight, i = c.offsetLeft; d += `V${y0 - r}a${r},${r} 0 0 1 ${-r},${r}H${i + 32}${back}H${i + r}a${r},${r} 0 0 0 ${-r},${r}V${y1 - r}a${r},${r} 0 0 0 ${r},${r}H${i + 12}${down}H${x - r}a${r},${r} 0 0 1 ${r},${r}`; }
    d += `V${k - r}a${r},${r} 0 0 1 ${-r},${r}`; d += cap || el.dataset.op === "forever" ? `H${r}` : `H32${back}H${r}`; d += `a${r},${r} 0 0 1 ${-r},${-r}Z`; todo.push([f, w, k + N, d]);
  }
  for (const [f, w, k, d] of todo) { f.setAttribute("width", String(w)); f.setAttribute("height", String(k)); f.firstElementChild!.setAttribute("d", d); }
}
