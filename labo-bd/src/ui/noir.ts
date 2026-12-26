// L'album sombre : encre noire, taches rouges, personnages gommés morceau par morceau, et le Gommeur qui rôde.
// Tout ce qui se règle est dans l'arc (`noir`) ; ici, on ne fait que dessiner. Rien ne change le résultat d'une scène.
import { blockAt } from "../engine/blocks/refs.ts";
import { baseScene } from "../engine/challenges.ts";
import type { Arc, Ast, Noir, Scene } from "../schemas/index.ts";
import { castFigure } from "./art.ts";
import { clamp, h, svg } from "./dom.ts";
import { boom, overlay, puff, shake, spark } from "./effects.ts";
import type { Game } from "./game.ts";

/** Le filtre d'encre : tout passe en gris, sauf ce qui est vraiment rouge. */
export const inkFilter = (): SVGElement => svg("svg", { width: 0, height: 0, style: "position:absolute", "aria-hidden": "true" }, svg("filter", { id: "encre-noire", "color-interpolation-filters": "sRGB", x: "0%", y: "0%", width: "100%", height: "100%" },
  svg("feColorMatrix", { in: "SourceGraphic", type: "matrix", values: ".42 .72 .16 0 -.1 .4 .72 .16 0 -.1 .42 .72 .2 0 -.09 0 0 0 1 0", result: "gris" }), svg("feColorMatrix", { in: "SourceGraphic", type: "matrix", values: ".86 0 0 0 0 0 .1 0 0 .02 0 .1 0 0 .08 4.4 -4.6 -1.5 0 -1.1", result: "rouge" }), svg("feComposite", { in: "rouge", in2: "SourceGraphic", operator: "in", result: "sang" }), svg("feMerge", {}, svg("feMergeNode", { in: "gris" }), svg("feMergeNode", { in: "sang" }))),
  // Le trait à la main des pistes à la craie ou au crayon : il tremble un peu.
  svg("filter", { id: "trait-main", x: "-2%", y: "-40%", width: "104%", height: "180%" }, svg("feTurbulence", { type: "fractalNoise", baseFrequency: "0.07", numOctaves: 1, seed: 7, result: "grain" }), svg("feDisplacementMap", { in: "SourceGraphic", in2: "grain", scale: 2.4, xChannelSelector: "R", yChannelSelector: "G" })));

const dice = (seed: number) => () => ((seed = (seed * 16807 + 11) % 2147483647) % 1000) / 1000;
/** Où la gomme passe, dans l'ordre : d'abord les bords, le visage en dernier. En % du dessin. */
const PATCHES: readonly (readonly [number, number, number])[] = [[24, 90, 15], [84, 62, 14], [70, 95, 14], [14, 58, 14], [46, 76, 15], [86, 22, 15], [60, 60, 13], [14, 12, 16], [78, 40, 12], [30, 66, 12], [50, 4, 14], [22, 38, 11]];
const scribble = (x: number, y: number, r: number, roll: () => number): string => { const a = roll() * 0.8 - 0.4; let d = ""; for (let i = 0; i < 7; i++) { const u = (i / 6 - 0.5) * 2 * r, v = (i % 2 ? 1 : -1) * r * (0.75 + roll() * 0.35); d += `${i ? "L" : "M"}${(x + u * Math.cos(a) - v * Math.sin(a)).toFixed(1)},${(y + u * Math.sin(a) + v * Math.cos(a)).toFixed(1)}`; } return d; };
/** Un masque troué de `n` coups de gomme. Il reste une trace de crayon dans les trous. */
export function rubMask(n: number, seed: number): string { const roll = dice(seed * 131 + 7), d = PATCHES.slice(0, n).map(([x, y, r]) => scribble(x + roll() * 8 - 4, y + roll() * 6 - 3, r, roll)).join(""); return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" preserveAspectRatio="none"><mask id="m"><rect width="100" height="100" fill="#fff"/><path d="${d}" fill="none" stroke="#1c1c1c" stroke-width="7.5" stroke-linecap="round" stroke-linejoin="round"/></mask><rect width="100" height="100" mask="url(#m)"/></svg>`)}")`; }
export function rub(img: HTMLElement, n: number, seed: number): void { const v = n > 0 ? rubMask(n, seed) : "none"; for (const p of ["-webkit-mask-image", "mask-image"]) img.style.setProperty(p, v); for (const p of ["-webkit-mask-size", "mask-size"]) img.style.setProperty(p, "100% 100%"); }
/** Combien de morceaux manquent à ce personnage, dans cette scène ? */
export function rubbed(g: Game, scene: Pick<Scene, "id"> | null, who: string, more = 0): number { const arc = g.dark, i = arc && scene ? arc.scenes.findIndex((s) => s.id === baseScene(scene.id)) : -1; return !arc || i < 0 || arc.noir!.spared.includes(who) ? 0 : Math.min(12, arc.noir!.erased[i]! + more); }

/** Des éclaboussures d'encre rouge, au bord de la page. */
export function stains(n: number, seed: number, spots: readonly (readonly [number, number])[] = [[3, 8], [97, 88], [92, 4], [6, 95], [55, 99]]): SVGElement {
  const roll = dice(seed * 57 + 3), marks: SVGElement[] = [];
  for (let i = 0; i < n; i++) {
    const [x, y] = spots[(i + seed) % spots.length]!, r = 4.5 + roll() * 4, pts = 30, at = Array.from({ length: pts }, (_, k) => { const a = (k / pts) * Math.PI * 2, q = r * (k % 3 === 0 && roll() > 0.45 ? 1.15 + roll() * 0.65 : 0.7 + roll() * 0.16); return [x + Math.cos(a) * q * 0.62, y + Math.sin(a) * q] as const; }), mid = (k: number) => { const p = at[k % pts]!, q = at[(k + 1) % pts]!; return `${((p[0] + q[0]) / 2).toFixed(2)},${((p[1] + q[1]) / 2).toFixed(2)}`; }; let d = `M${mid(0)}`; for (let k = 1; k <= pts; k++) { const p = at[k % pts]!; d += `Q${p[0].toFixed(2)},${p[1].toFixed(2)} ${mid(k)}`; }
    marks.push(svg("path", { d: `${d}Z` })); for (let k = 0; k < 9; k++) { const a = roll() * Math.PI * 2, q = r * (1.3 + roll() * 1.7), t = 0.25 + roll() * 0.75; marks.push(svg("ellipse", { cx: (x + Math.cos(a) * q * 0.62).toFixed(2), cy: (y + Math.sin(a) * q).toFixed(2), rx: (t * 0.62).toFixed(2), ry: t.toFixed(2) })); }
  }
  return svg("svg", { class: "taches", viewBox: "0 0 100 100", preserveAspectRatio: "none", "aria-hidden": "true" }, ...marks);
}
/** Il passe à travers la planche et laisse une traînée de gomme derrière lui, sous les bulles. */
export function crossPage(g: Game, page: HTMLElement, noir: Noir, seed: number): void {
  const roll = dice(seed * 91 + 5), W = page.clientWidth, H = page.clientHeight, y0 = H * (0.74 + roll() * 0.06), size = Math.min(H * 0.62, W * 0.34), reach = H * 0.05; let d = ""; const n = Math.ceil(W / (reach * 0.85)); for (let i = 0; i <= n; i++) d += `${i ? "L" : "M"}${((i / n) * W * 1.04 - W * 0.02).toFixed(0)},${(y0 + (i % 2 ? reach : -reach) * (0.7 + roll() * 0.5) + Math.sin(i / 4) * H * 0.05).toFixed(0)}`;
  const line = svg("path", { d, pathLength: 1 }), wake = svg("svg", { class: "trainee", viewBox: `0 0 ${W} ${H}`, "aria-hidden": "true" }, line); page.insertBefore(wake, page.querySelector(".dessus-case")); if (g.calm) return;
  const f = castFigure(noir.prowler.who, noir.prowler.costume, noir.prowler.pose), man = h("img", { class: "passant", src: f.src, alt: "", style: { height: `${size}px`, top: `${y0 - size * 0.8}px` } }); page.append(man); g.cue("rub"); setTimeout(() => g.cue("rub"), 650); setTimeout(() => g.cue("thump"), 1250);
  line.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 1700, easing: "linear" }); const w = size * (f.w / f.h);
  man.animate(Array.from({ length: 13 }, (_, i) => ({ transform: `translate(${-w + ((W + w * 1.6) * i) / 12}px, ${i % 2 ? -size * 0.07 : 0}px) rotate(${i % 2 ? 5 : -4}deg)` })), { duration: 1900, easing: "linear", fill: "forwards" }).finished.then(() => man.remove(), () => man.remove()); setTimeout(() => shake(page), 700);
}

// ── Dans l'atelier ─────────────────────────────────────────────────────────────
export interface Prowler { /** Une seconde passe. */ tick: () => void; /** Le script vient d'être redessiné. */ painted: () => void; /** Des blocs sont-ils encore gommés ? */ stuck: () => boolean; close: () => void }
/** Le rôdeur : il s'approche d'un bloc et le gomme si on le laisse faire. Le script, lui, n'est jamais modifié : un clic repasse le bloc à l'encre. */
export function prowler(g: Game, noir: Noir, o: { plan: HTMLElement; free: () => boolean; ast: () => Ast; /** Montre le script d'un autre personnage. */ show: (actor: string) => void }): Prowler {
  const { visits, lines, prowler: man } = noir, f = castFigure(man.who, man.costume, man.pose), gone = new Map<string, string>(); let wait = visits.first, visit: { ref: string; op: string; left: number } | null = null, times = 0, chases = 0;
  const el = h("button", { type: "button", class: "rodeur", title: "Chasser le Gommeur", onclick: () => chase() }, h("img", { src: f.src, alt: "Le Gommeur" })), find = (ref: string) => o.plan.querySelector<HTMLElement>(`[data-ref="${ref}"]`), words = (b: HTMLElement) => b.querySelector<HTMLElement>(":scope > .mots") ?? b, op = (ref: string) => blockAt(o.ast(), ref)?.op;
  function painted(): void {
    // Un bloc déplacé, retiré ou remplacé n'est plus gommé.
    for (const [ref, was] of gone) if (op(ref) !== was) gone.delete(ref); if (visit && op(visit.ref) !== visit.op) leave(); for (const b of o.plan.querySelectorAll(".gomme, .menace")) b.classList.remove("gomme", "menace");
    for (const ref of gone.keys()) { const b = find(ref); if (b) { b.classList.add("gomme"); words(b).title = "Repasser à l'encre"; } }
    const b = visit && find(visit.ref); if (!b) { el.remove(); return; } b.classList.add("menace"); b.style.setProperty("--reste", `${visits.warning}s`); if (!el.isConnected) o.plan.append(el);
    const p = o.plan.getBoundingClientRect(), r = words(b).getBoundingClientRect(), size = el.offsetWidth || 90; el.style.left = `${clamp(r.right - p.left + o.plan.scrollLeft - 14, 4, Math.max(4, o.plan.scrollLeft + o.plan.clientWidth - size - 4))}px`; el.style.top = `${Math.max(o.plan.scrollTop + 2, r.top - p.top + o.plan.scrollTop - el.offsetHeight * 0.42)}px`;
  }
  function leave(): void { visit = null; el.remove(); wait = visits.every; }
  function come(): void {
    const p = o.plan.getBoundingClientRect(), all = [...o.plan.querySelectorAll<HTMLElement>("[data-ref]")].filter((b) => !b.closest(".verrou") && b.dataset.ref!.includes("/") && !gone.has(b.dataset.ref!)).filter((b) => { const r = words(b).getBoundingClientRect(); return r.top > p.top && r.bottom < p.bottom; }); if (all.length < 2) { wait = 12; return; }
    const b = all[Math.floor(Math.random() * all.length)]!; times++; visit = { ref: b.dataset.ref!, op: op(b.dataset.ref!)!, left: visits.warning }; g.cue("alarm"); painted(); if (times === 1) g.toast(lines.arrives, { cls: "alerte", ms: 6500 });
  }
  function chase(): void { if (!visit) return; const r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; boom(overlay(), noir.cry.text, noir.cry.style, x, y, 230, 800); for (const q of [-26, 0, 26]) puff(overlay(), x + q, y + 20, 60, q); g.cue("zap"); g.toast(lines.chased[chases++ % lines.chased.length]!); const back = visit.ref; leave(); painted(); find(back)?.focus({ preventScroll: true }); }
  function wipe(): void { const { ref, op: was } = visit!, b = find(ref); leave(); gone.set(ref, was); painted(); g.cue("rub"); if (b) { const r = words(b).getBoundingClientRect(); for (let i = 0; i < 4; i++) puff(overlay(), r.left + (r.width * (i + 0.5)) / 4, r.top + r.height / 2, 46, i % 2 ? 14 : -14); } g.toast(lines.rubbed, { cls: "alerte", ms: 6000 }); }
  function redraw(ref: string): void { gone.delete(ref); painted(); const b = find(ref); if (b) { const r = words(b).getBoundingClientRect(); spark(overlay(), r.left + 6, r.top + r.height / 2, 80); spark(overlay(), r.right - 4, r.top + r.height / 2, 60, "eclair"); } g.cue("gesture_ok"); g.toast(lines.redrawn, { ms: 2200 }); }
  /** Un clic sur le bloc visé chasse le rôdeur ; sur un bloc gommé, il le redessine. L'éditeur ne voit pas ce clic-là. */
  const touch = (e: Event) => { const b = (e.target as Element).closest?.<HTMLElement>("[data-ref]"), ref = b?.dataset.ref; if (!ref || (e.target as Element).closest(".rodeur")) return; if (e instanceof KeyboardEvent && e.key !== "Enter" && e.key !== " ") return; if (gone.has(ref)) redraw(ref); else if (visit?.ref === ref && !(e.target as Element).closest("input,select,.liste")) chase(); else return; e.preventDefault(); e.stopPropagation(); };
  o.plan.addEventListener("pointerdown", touch, true); o.plan.addEventListener("keydown", touch, true);
  return { painted, stuck: () => { if (!gone.size) return false; g.cue("block_bad"); g.toast(lines.not_ready, { cls: "alerte" }); if (![...gone.keys()].some(find)) { const a = o.ast().scripts.find((x) => x.id === [...gone.keys()][0]!.split("/")[0])?.actor; if (a) o.show(a); } for (const ref of gone.keys()) { const b = find(ref); b?.classList.remove("appel"); void b?.offsetWidth; b?.classList.add("appel"); b?.scrollIntoView({ block: "nearest" }); } return true; },
    tick: () => { if (!o.free() || document.hidden || g.busy) return; if (visit && !find(visit.ref)) { leave(); return; } if (visit) { if (--visit.left <= 0) wipe(); return; } if (times >= visits.max || gone.size) return; if (document.activeElement instanceof HTMLInputElement) return; if (--wait <= 0) come(); }, close: () => { el.remove(); o.plan.removeEventListener("pointerdown", touch, true); o.plan.removeEventListener("keydown", touch, true); } };
}
