// Les conseils de la tante : une bulle près de ce qu'il faut regarder, un pas à la fois. Le texte est dans data/guide.json.
import type { Content } from "../content/validate.ts";
import type { Decisions, Guide, GuideStep, RunState, Save, Tab } from "../schemas/index.ts";
import { h, portrait, rich } from "./dom.ts";

export type Moment = GuideStep["moment"];
type Context = { save: Save; run: RunState; moment: Moment; day: number; tab: Tab; draft: Decisions };
export type GuideActions = { seen: (ids: string[]) => void; setTab: (t: Tab) => void; off: () => void; term: (id: string) => void };

export function createGuide(content: Content, actions: GuideActions) {
  const ring = h("div", { class: "coach-ring", hidden: true }), bubble = h("div", { class: "coach", hidden: true, role: "dialog", "aria-label": `Conseil de ${content.guide.host.name}` }); document.body.append(ring, bubble);
  let current: GuideStep | null = null, scrolled = "";
  const { steps, reveals } = content.guide;
  const pending = (c: Context) => (c.save.settings.guide ? steps.filter((s) => (!s.scenario_id || s.scenario_id === c.run.scenario_id) && s.moment === c.moment && (s.scenario_id ? s.day === c.day : true) && !c.save.profile.seen.includes(s.id)) : []);
  const done = (s: GuideStep, c: Context) => (s.until.type === "tab" ? c.tab === s.until.tab : s.until.type === "order" ? (c.draft.orders[s.until.ingredient_id] ?? 0) >= s.until.packs : s.until.type === "price" ? Object.entries(c.draft.prices).some(([id, p]) => p !== c.run.prices[id]) : false);
  const target = (s: GuideStep) => (s.target === "none" ? null : [...document.querySelectorAll<HTMLElement>(s.target === "ingredient" ? `[data-ingredient="${s.ingredient_id}"]` : `[data-guide="${s.target}"]`)].filter((x, _, all) => all.length < 2 || x.offsetWidth > 0).at(-1) ?? null);

  /** Une fonction nouvelle n'apparaît qu'après quelques jours, la première fois qu'on joue le scénario. */
  const revealed = (save: Save, run: RunState, feature: Guide["reveals"][number]["feature"]) => { const r = reveals.find((x) => x.feature === feature && x.scenario_id === run.scenario_id); return !r || run.day >= r.from_day || !!save.profile.best[run.scenario_id] || !save.settings.guide; };

  function place() {
    if (!current) return;
    const el = target(current), W = innerWidth, H = innerHeight, r = el?.getBoundingClientRect(), whole = !r || !r.width || current.target === "scene";
    bubble.style.width = r && !whole && H <= 500 && r.left > 260 ? `${Math.min(400, r.left - 30)}px` : ""; // téléphone couché : la bulle tient à gauche de sa cible
    const bw = bubble.offsetWidth, bh = bubble.offsetHeight;
    ring.hidden = whole; bubble.classList.toggle("free", whole);
    if (whole || !r) { const s = document.getElementById("scene")!.getBoundingClientRect(), beside = s.height > H * 0.6; bubble.style.left = `${Math.max(8, beside ? s.left + (s.width - bw) / 2 : (W - bw) / 2)}px`; bubble.style.top = `${Math.max(8, Math.min(H - bh - 8, beside ? s.bottom - bh - 30 : s.bottom + 8))}px`; return; }
    const top = Math.max(4, r.top - 5), bottom = Math.min(H - 4, r.bottom + 5), left = Math.max(4, r.left - 5), right = Math.min(W - 4, r.right + 5);
    Object.assign(ring.style, { left: `${left}px`, top: `${top}px`, width: `${right - left}px`, height: `${Math.max(0, bottom - top)}px` });
    // À gauche s'il y a la place (PC), sinon dessous, sinon dessus : jamais sur ce que la bulle montre.
    const spots = [{ x: left - bw - 18, y: Math.min(H - bh - 10, Math.max(10, (top + bottom - bh) / 2)) }, { x: Math.min(W - bw - 8, Math.max(8, (left + right - bw) / 2)), y: bottom + 16 }, { x: Math.min(W - bw - 8, Math.max(8, (left + right - bw) / 2)), y: top - bh - 16 }];
    const spot = spots.find((p) => p.x >= 6 && p.y >= 6 && p.y + bh <= H - 6) ?? { x: spots[1]!.x, y: top > H / 2 ? 6 : H - bh - 6 };
    bubble.style.left = `${spot.x}px`; bubble.style.top = `${spot.y}px`; bubble.dataset.side = spot === spots[0] ? "left" : spot === spots[1] ? "below" : spot === spots[2] ? "above" : "";
  }
  function hide() { current = null; ring.hidden = bubble.hidden = true; document.body.classList.remove("coached"); }

  /** À appeler après chaque affichage : montre l'étape en cours, ou rien. */
  function update(c: Context | null) {
    if (!c) return hide();
    const todo = pending(c); let step = todo[0];
    if (step && done(step, c)) { const finished: string[] = []; while (todo[0] && done(todo[0], c)) finished.push(todo.shift()!.id); actions.seen(finished); return; }
    if (!step) return hide();
    if (step.tab && c.tab !== step.tab && step.id !== current?.id) { current = step; actions.setTab(step.tab); return; }
    if (step.id !== bubble.dataset.step || bubble.hidden) {
      const s = step, n = c.moment === "morning" ? steps.filter((x) => x.scenario_id === s.scenario_id && x.day === s.day && x.moment === s.moment) : [];
      bubble.dataset.step = s.id; bubble.replaceChildren(
        portrait(content.guide.host.image, "coach-face"),
        h("div", { class: "coach-body" },
          h("p", { class: "coach-who" }, content.guide.host.name, n.length > 1 && h("span", null, `${n.indexOf(s) + 1} / ${n.length}`)), h("h3", null, s.title), h("p", null, rich(s.text, actions.term)),
          h("div", { class: "coach-foot" }, h("button", { type: "button", class: "link", on: { click: actions.off } }, "Couper les conseils"),
            s.until.type === "next" ? h("button", { type: "button", class: "btn vert small", "data-coach": "next", on: { click: () => actions.seen([s.id]) } }, "J'ai compris") : h("button", { type: "button", class: "btn creme small", "data-coach": s.until.type === "open" ? "later" : "skip", on: { click: () => actions.seen([s.id]) } }, s.until.type === "open" ? "Pas encore" : "Passer"))));
    }
    current = step; bubble.hidden = false; document.body.classList.add("coached");
    const el = target(step);
    if (scrolled !== step.id && el && step.target !== "scene") { scrolled = step.id; el.scrollIntoView({ block: step.target === "ingredient" ? "center" : "nearest" }); }
    place(); requestAnimationFrame(place);
  }
  addEventListener("resize", place); document.addEventListener("scroll", place, true);
  return { update, hide, place, revealed, opened: (c: Context) => pending(c).map((s) => s.id), step: () => current?.id ?? null };
}
export type GuideUI = ReturnType<typeof createGuide>;
