// Bulles du guide : une seule à la fois, posée à côté de ce qu'elle montre.
// Pendant une bulle, le reste de l'écran s'assombrit et ne répond pas : on ne
// peut faire que le geste demandé. Textes et ordre des étapes : guide.json.

import type { GuideStep, GuideWait } from "../schemas/guide.ts";
import { $, art, btnHtml, esc, isWide } from "./dom.ts";

/** Où trouver ce que montre chaque bulle (le premier élément visible de la liste). */
const WHERE: Record<string, string> = {
  enemy: ".enemy:not(.dead)", intent: ".enemy:not(.dead) .intent", energy: "[data-energy]",
  play: "[data-act=play]", quiz: ".quiz-wrap .q-prompt", hint: ".quiz-wrap [data-q=hint]", streak: "[data-streak]",
  weak: ".enemy:not(.dead) .aff.weak", hero: ".combat .hero", hand: ".focus, .hand", endturn: "[data-act=endturn]",
  room: ".node.open", cards: ".pending .offer", choices: ".choices-list", wares: ".shop-cards", items: ".items",
};

type Current = { steps: GuideStep[]; i: number; hero: string; next: string; skip?: { label: string; act: () => void }; done: () => void };
let now: Current | null = null;
let frame = 0;
let drawnAt = "";

const layer = document.createElement("div");
layer.id = "guide";
document.body.append(layer);

const step = (): GuideStep | null => now?.steps[now.i] ?? null;
const passive = (s: GuideStep): boolean => !s.until;

/** Texte prêt à lire : le geste dépend de l'appareil, les nombres viennent du combat. */
let vars: () => Record<string, string | number> = () => ({});
const say = (text: string): string => {
  const v = vars();
  return text.replace("{Touche}", isWide() ? "Clique sur" : "Touche").replace("{touche}", isWide() ? "clique sur" : "touche").replace(/\{(\w+)\}/g, (m, k: string) => String(v[k] ?? m));
};

function target(at: string): HTMLElement | null {
  const sel = at.startsWith("card:") ? `.hand [data-card="${at.slice(5)}"]` : WHERE[at];
  if (!sel) return null;
  // l'ordre de la liste compte : la fiche de la carte passe avant la main
  for (const one of sel.split(", ")) { const el = $(one); if (el && el.getClientRects().length) return el; }
  return null;
}

/** Le jeu est en train de bouger (animation, question d'une autre étape) : la bulle attend. */
let paused: (at: string) => boolean = () => false;

function place(): void {
  frame = requestAnimationFrame(place);
  const s = step();
  const el = s?.at && !paused(s.at) ? target(s.at) : null;
  if (!s || !el || !now) { if (layer.childElementCount) { layer.replaceChildren(); drawnAt = ""; } return; }
  // une carte montrée passe devant ses voisines
  if (s.at?.startsWith("card:") && !el.classList.contains("g-top")) el.classList.add("g-top");
  const r = el.getBoundingClientRect();
  const W = window.innerWidth, H = window.innerHeight;
  const key = [now.i, s.at, r.left, r.top, r.width, r.height, W, H].map((x) => (typeof x === "number" ? Math.round(x) : x)).join("|");
  if (key === drawnAt) return;
  const fresh = !layer.querySelector(`[data-step="${now.i}"]`);
  drawnAt = key;
  if (fresh) {
    const long = now.steps.filter((x) => x.text);
    layer.innerHTML =
      `<div class="g-hole"></div>` +
      `<div class="g-bubble" role="dialog" aria-live="polite" data-step="${now.i}"><span class="g-face">${art(now.hero)}</span><p>${esc(say(s.text!))}</p>` +
      `<div class="g-foot">${now.skip ? `<button type="button" class="g-skip" data-g="skip">${esc(now.skip.label)}</button>` : ""}` +
      (long.length > 1 ? `<span class="g-count">${long.indexOf(s) + 1}/${long.length}</span>` : "") +
      (passive(s) ? btnHtml(esc(now.next), "primary small", 'data-g="next"') : "") + `</div></div>`;
  }
  const pad = 6;
  const hole = $(".g-hole", layer)!, bubble = $(".g-bubble", layer)!;
  const top = Math.max(0, r.top - pad), bottom = Math.min(H, r.bottom + pad), left = Math.max(0, r.left - pad), right = Math.min(W, r.right + pad);
  Object.assign(hole.style, { left: `${left}px`, top: `${top}px`, width: `${right - left}px`, height: `${bottom - top}px` });
  hole.classList.toggle("tap", !passive(s));
  // au-dessous si la place suffit, sinon au-dessus, sinon à côté, sinon en bas de l'écran
  const w = bubble.offsetWidth, h = bubble.offsetHeight, gap = 14;
  const cx = Math.min(W - w / 2 - 8, Math.max(w / 2 + 8, (left + right) / 2));
  let x = cx - w / 2, y: number, side: string;
  if (H - bottom >= h + gap + 4) { y = bottom + gap; side = "up"; }
  else if (top >= h + gap + 4) { y = top - h - gap; side = "down"; }
  else if (W - right >= w + gap + 4) { x = right + gap; y = Math.min(H - h - 8, Math.max(8, (top + bottom - h) / 2)); side = "none"; }
  else if (left >= w + gap + 4) { x = left - gap - w; y = Math.min(H - h - 8, Math.max(8, (top + bottom - h) / 2)); side = "none"; }
  else { y = H - h - 10; side = "none"; }
  Object.assign(bubble.style, { left: `${x}px`, top: `${y}px` });
  bubble.dataset.side = side;
  bubble.style.setProperty("--tail", `${Math.min(w - 26, Math.max(26, (left + right) / 2 - x))}px`);
  if (fresh && passive(s)) $("[data-g=next]", bubble)?.focus({ preventScroll: true });
}

function advance(): void {
  if (!now) return;
  now.i++;
  drawnAt = "";
  layer.replaceChildren();
  if (now.i >= now.steps.length) { const { done } = now; stopGuide(); done(); }
}

export const guideOn = (): boolean => now !== null;

export function startGuide(opts: Omit<Current, "i"> & { vars?: () => Record<string, string | number>; paused?: (at: string) => boolean }): void {
  stopGuide();
  vars = opts.vars ?? (() => ({}));
  paused = opts.paused ?? (() => false);
  now = { ...opts, i: 0 };
  frame = requestAnimationFrame(place);
}
export function stopGuide(): void {
  now = null;
  drawnAt = "";
  cancelAnimationFrame(frame);
  layer.replaceChildren();
}
/** Le jeu signale un geste ; l'étape qui l'attendait est franchie. */
export function guideSees(what: GuideWait): void {
  if (step()?.until === what) advance();
}

// Gestes : tant qu'une bulle est affichée, seuls la bulle et ce qu'elle montre répondent.
function allowed(ev: Event): boolean {
  const s = step();
  if (!s || !layer.childElementCount) return true;
  const el = ev.target as Element;
  if (el.closest?.("#guide")) return true;
  return !passive(s) && !!target(s.at!)?.contains(el);
}
function nudge(): void {
  const b = $(".g-bubble", layer);
  if (!b) return;
  b.classList.remove("nudge");
  void b.offsetWidth;
  b.classList.add("nudge");
}
for (const type of ["click", "pointerdown"] as const) {
  window.addEventListener(type, (ev) => {
    if (!now || allowed(ev)) return;
    ev.stopPropagation();
    ev.preventDefault();
    if (type === "click") nudge();
  }, true);
}
window.addEventListener("keydown", (ev) => {
  const s = step();
  if (!now || !s || !layer.childElementCount || ev.key === "Tab") return;
  const inBubble = (ev.target as Element).closest?.("#guide");
  if (inBubble && (ev.key === "Enter" || ev.key === " ")) { ev.stopPropagation(); return; } // le bouton choisi répond
  if (!passive(s) && target(s.at!)?.contains(ev.target as Element)) return;
  ev.stopPropagation();
  if (ev.key !== "Enter") return;
  ev.preventDefault();
  if (passive(s)) advance();
  else if (s.at !== "hand") target(s.at!)?.click();
}, true);
layer.addEventListener("click", (ev) => {
  ev.stopPropagation();
  const g = (ev.target as Element).closest<HTMLElement>("[data-g]")?.dataset.g;
  if (g === "next") advance();
  if (g === "skip") { const act = now?.skip?.act; stopGuide(); act?.(); }
});
