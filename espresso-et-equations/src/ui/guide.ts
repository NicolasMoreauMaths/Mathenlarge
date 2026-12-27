// Les conseils de la tante : une bulle près de ce qu'il faut regarder, un geste à la fois. Le texte est dans data/guide.json.
import type { Content } from "../content/validate.ts";
import type { Decisions, GuideStep, RunState, Save, Tab } from "../schemas/index.ts";
import { guideFor } from "../engine/path.ts";
import { eur, h, plural, portrait, rich } from "./dom.ts";

export type Moment = GuideStep["moment"];
type Context = { save: Save; run: RunState; moment: Moment; day: number; tab: Tab; draft: Decisions; /** l'étape du chemin franchie ce matin */ fresh: string | null; enough: (ingredientId: string) => boolean; clients: number; costs: number };
export type GuideActions = { seen: (ids: string[]) => void; setTab: (t: Tab) => void; off: () => void; term: (id: string) => void; prepare: (recipeId: string) => void; nudge: () => void };
/** Pendant une étape qui bloque l'écran, voilà ce qui répond encore en plus de la cible */
const ALLOWED = ".coach, dialog, .scene, .toast, .hud-nav, .workshop";

export function createGuide(content: Content, actions: GuideActions) {
  const ring = h("div", { class: "coach-ring", hidden: true }), hand = h("img", { class: "coach-hand", src: "images/objets/main.webp", alt: "", hidden: true }), bubble = h("div", { class: "coach", hidden: true, role: "dialog", "aria-label": `Conseil de ${content.guide.host.name}` }); document.body.append(ring, hand, bubble);
  let current: GuideStep | null = null, scrolled = "", tried = false, kept: string[] = [];
  const { steps } = content.guide;
  const now = (s: GuideStep, c: Context) => (s.after ? c.fresh === s.after : !s.scenario_id || s.day === c.day);
  const mine = (c: Context) => guideFor(steps, content.scenarios.find((x) => x.id === c.run.scenario_id)!);
  const pending = (c: Context) => (c.save.settings.guide ? mine(c).filter((s) => s.moment === c.moment && now(s, c) && !c.save.profile.seen.includes(s.id)) : []);
  const done = ({ until: u }: GuideStep, c: Context) => (u.type === "tab" ? c.tab === u.tab : u.type === "order" ? (c.draft.orders[u.ingredient_id] ?? 0) >= u.packs : u.type === "enough" ? c.enough(u.ingredient_id) : u.type === "price" ? (c.draft.prices[u.recipe_id] ?? 0) >= u.at_least : false);
  const where = (s: GuideStep) => (s.target === "ingredient" ? `[data-ingredient="${s.ingredient_id}"]` : s.target === "item" ? `[data-item="${s.recipe_id}"]` : `[data-guide="${s.target}"]`);
  const target = (s: GuideStep) => (s.target === "none" ? null : [...document.querySelectorAll<HTMLElement>(where(s))].filter((x, _, all) => all.length < 2 || x.offsetWidth > 0).at(-1) ?? null);
  const words = (text: string, c: Context) => text.replace("{clients}", `environ ${plural(c.clients, "client")}`).replace("{couts}", eur(c.costs));

  // Une étape qui bloque l'écran : seul le bon geste répond, le reste secoue la bulle.
  const guard = (e: Event) => {
    if (!current || bubble.hidden) return;
    const at = e.target as Element, el = target(current), here = !!el?.contains(at);
    if (here && current.until.type === "recipe") { e.preventDefault(); e.stopImmediatePropagation(); if (e.type === "click") actions.prepare(current.until.recipe_id); return; }
    if (!current.lock || here || at.closest?.(ALLOWED)) return;
    e.preventDefault(); e.stopImmediatePropagation(); if (e.type !== "click") return;
    bubble.classList.remove("shake"); void bubble.offsetWidth; bubble.classList.add("shake"); actions.nudge();
  };
  for (const type of ["click", "pointerdown"]) document.addEventListener(type, guard, true);

  function place() {
    if (!current) return;
    const el = target(current), W = innerWidth, H = innerHeight, r = el?.getBoundingClientRect(), whole = !r || !r.width || current.target === "scene";
    bubble.style.width = r && !whole && H <= 500 && r.left > 260 ? `${Math.min(400, r.left - 30)}px` : ""; // téléphone couché : la bulle tient à gauche de sa cible
    const bw = bubble.offsetWidth, bh = bubble.offsetHeight;
    ring.hidden = whole; hand.hidden = whole || tried || current.until.type === "next"; bubble.classList.toggle("free", whole);
    if (whole || !r) { const s = document.getElementById("scene")!.getBoundingClientRect(), beside = s.height > H * 0.6; bubble.style.left = `${Math.max(8, beside ? s.left + (s.width - bw) / 2 : (W - bw) / 2)}px`; bubble.style.top = `${Math.max(8, Math.min(H - bh - 8, beside ? s.bottom - bh - 30 : s.bottom + 8))}px`; return; }
    const top = Math.max(4, r.top - 5), bottom = Math.min(H - 4, r.bottom + 5), left = Math.max(4, r.left - 5), right = Math.min(W - 4, r.right + 5);
    Object.assign(ring.style, { left: `${left}px`, top: `${top}px`, width: `${right - left}px`, height: `${Math.max(0, bottom - top)}px` });
    // La main montre où toucher : le bouton + s'il faut commander ou changer un prix, sinon la cible entière
    const spot0 = (/order|enough|price/.test(current.until.type) ? el!.querySelector(".step:last-of-type")?.getBoundingClientRect() : null) ?? (current.target === "item" ? el!.querySelector(".pic")?.getBoundingClientRect() : null) ?? r;
    Object.assign(hand.style, { left: `${Math.min(W - 46, spot0.left + spot0.width / 2 - 12)}px`, top: `${Math.min(H - 50, spot0.top + spot0.height * 0.55)}px` });
    // À gauche s'il y a la place (PC), sinon dessous, sinon dessus : jamais sur ce que la bulle montre.
    const spots = [{ x: left - bw - 18, y: Math.min(H - bh - 10, Math.max(10, (top + bottom - bh) / 2)) }, { x: Math.min(W - bw - 8, Math.max(8, (left + right - bw) / 2)), y: bottom + (hand.hidden ? 16 : 40) }, { x: Math.min(W - bw - 8, Math.max(8, (left + right - bw) / 2)), y: top - bh - 16 }];
    const spot = spots.find((p) => p.x >= 6 && p.y >= 6 && p.y + bh <= H - 6) ?? { x: spots[1]!.x, y: top > H / 2 ? 6 : H - bh - 6 };
    bubble.style.left = `${spot.x}px`; bubble.style.top = `${spot.y}px`; bubble.dataset.side = spot === spots[0] ? "left" : spot === spots[1] ? "below" : spot === spots[2] ? "above" : "";
  }
  function hide() { current = null; ring.hidden = hand.hidden = bubble.hidden = true; document.body.classList.remove("coached"); }

  /** À appeler après chaque affichage : montre l'étape en cours, ou rien. */
  function update(c: Context | null) {
    if (!c) return hide();
    const todo = pending(c); let step = todo[0];
    if (step && done(step, c)) { const finished: string[] = []; while (todo[0] && done(todo[0], c)) finished.push(todo.shift()!.id); actions.seen(finished); return; }
    if (!step) return hide();
    if (step.tab && c.tab !== step.tab && step.id !== current?.id) { current = step; actions.setTab(step.tab); return; }
    if (step.id !== bubble.dataset.step || bubble.hidden) {
      const s = step, group = steps.filter((x) => x.scenario_id === s.scenario_id && x.day === s.day && x.after === s.after && x.moment === s.moment && (kept.includes(x.id) || todo.includes(x))); kept = group.map((x) => x.id);
      bubble.dataset.step = s.id; ring.classList.toggle("lock", s.lock); bubble.replaceChildren(
        portrait(content.guide.host.image, "coach-face"),
        h("div", { class: "coach-body" },
          h("p", { class: "coach-who" }, content.guide.host.name, group.length > 1 && h("span", null, `${group.indexOf(s) + 1} / ${group.length}`)), h("h3", null, s.title), h("p", null, rich(words(s.text, c), actions.term)),
          h("div", { class: "coach-foot" }, h("button", { type: "button", class: "link", on: { click: actions.off } }, "Couper les conseils"),
            s.until.type === "next" ? h("button", { type: "button", class: "btn vert small", "data-coach": "next", on: { click: () => actions.seen([s.id]) } }, "J'ai compris") : !s.lock && h("button", { type: "button", class: "btn creme small", "data-coach": s.until.type === "open" ? "later" : "skip", on: { click: () => actions.seen([s.id]) } }, s.until.type === "open" ? "Pas encore" : "Passer"))));
    }
    const u = step.until; tried = u.type === "price" && (c.draft.prices[u.recipe_id] ?? 0) !== c.run.prices[u.recipe_id]; // la main ne cache plus la marge qui change
    current = step; bubble.hidden = false; document.body.classList.add("coached");
    const el = target(step);
    if (scrolled !== step.id && el && step.target !== "scene") { scrolled = step.id; el.scrollIntoView({ block: step.target === "ingredient" ? "center" : "nearest" }); }
    place(); requestAnimationFrame(place);
  }
  addEventListener("resize", place); document.addEventListener("scroll", place, true);
  return { update, hide, place, locked: () => !!current?.lock && !bubble.hidden, opened: (c: Context) => pending(c).map((s) => s.id), step: () => current?.id ?? null,
    /** Un article que l'atelier recette va faire découvrir : son coût reste caché d'ici là */
    secret: (c: Context, recipeId: string) => pending(c).some((s) => s.until.type === "recipe" && s.until.recipe_id === recipeId) };
}
export type GuideUI = ReturnType<typeof createGuide>;
