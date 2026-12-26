// Le guide : un conseil à la fois, montré du doigt là où il sert, une seule fois par partie. Il ne bloque jamais le jeu.
import type { Tip, TipMoment } from "../schemas/index.ts";
import { button, clamp, h, plural } from "./dom.ts";
import type { Game } from "./game.ts";
import { phone } from "./phone.ts";

export class Coach {
  readonly #g: Game;
  #queue: Tip[] = [];
  #now: { tip: Tip; el: HTMLElement; ring: HTMLElement | null; stop: () => void } | null = null;
  /** Conseils à garder pour plus tard : ce niveau n'en a pas besoin. */
  hush: readonly TipMoment[] = [];
  constructor(g: Game) { this.#g = g; }

  moment(when: TipMoment): void {
    if (this.hush.includes(when)) return;
    const p = this.#g.profile, fresh = this.#g.content.guide.tips.filter((t) => t.when === when && !p.tips.includes(t.id) && !this.#queue.includes(t) && this.#now?.tip !== t);
    if (!fresh.length) return;
    this.#queue.push(...fresh);
    if (!this.#now) this.#next();
  }
  /** Retire le conseil affiché. Rend vrai s'il y en avait un. */
  hide(): boolean { const had = this.#now !== null; this.#close(); this.#queue = []; return had; }
  #close(): void { this.#now?.stop(); this.#now?.el.remove(); this.#now?.ring?.remove(); this.#now = null; }
  #next(): void {
    this.#close();
    const tip = this.#queue.shift(); if (!tip) return;
    setTimeout(() => { if (!this.#now) this.#show(tip); }, 350);
  }
  #show(tip: Tip): void {
    const g = this.#g, seek = () => (tip.target ? [...document.querySelectorAll<HTMLElement>(`[data-tip~="${tip.target}"]`)].filter((e) => e.getClientRects().length).at(0) ?? null : null);
    if (tip.target && !seek()) { this.#next(); return; }
    // Une fiche est ouverte par-dessus : le conseil attend qu'on la ferme.
    const sheets = document.querySelectorAll("[role=dialog]"), sheet = sheets[sheets.length - 1]; if (sheet && !sheet.contains(seek())) { this.#queue.unshift(tip); this.#next(); return; }
    g.save({ ...g.profile, tips: [...g.profile.tips, tip.id] });
    const left = this.#queue.length, costume = g.content.casting.cast.find((m) => m.id === tip.who)!.costumes, look = tip.who === "croquis" ? "allumé" : costume[0]!.id;
    const el = h("div", { class: "conseil", role: "status" }, g.face(tip.who, look, "parle"), h("div", null, h("b", null, g.nameOf(tip.who)), h("p", null, g.text((phone && tip.phone) || tip.text)), button(left ? "Suite" : "Compris !", () => { g.cue("ui_click"); this.#next(); }, { look: "jaune", title: left ? `Encore ${plural(left, "conseil")}` : undefined })));
    const ring = tip.target ? h("div", { class: "anneau", "aria-hidden": "true" }) : null;
    document.body.append(...(ring ? [ring, el] : [el])); g.cue("think");
    let raf = 0;
    const follow = () => {
      const t = seek(), W = innerWidth, H = innerHeight, b = el.getBoundingClientRect();
      if ((tip.target && !t) || (tip.when === "run" && document.querySelector(".verdict:not([hidden])"))) { this.#next(); return; }
      if (t && ring) {
        const r = t.getBoundingClientRect(), pad = 8; Object.assign(ring.style, { left: `${r.left - pad}px`, top: `${r.top - pad}px`, width: `${r.width + pad * 2}px`, height: `${r.height + pad * 2}px` });
        // À côté de ce qu'on montre, jamais dessus.
        const spots: [number, number][] = [[r.right + 18, r.top + r.height / 2 - b.height / 2], [r.left - b.width - 18, r.top + r.height / 2 - b.height / 2], [r.left + r.width / 2 - b.width / 2, r.top - b.height - 18], [r.left + r.width / 2 - b.width / 2, r.bottom + 18]];
        const fits = spots.map(([x, y]) => { const X = clamp(x, 10, W - b.width - 10), Y = clamp(y, 10, H - b.height - 10); return { X, Y, over: Math.max(0, Math.min(X + b.width, r.right) - Math.max(X, r.left)) * Math.max(0, Math.min(Y + b.height, r.bottom) - Math.max(Y, r.top)) + Math.hypot(X - x, Y - y) * 0.2 }; }).sort((a, c) => a.over - c.over)[0]!;
        el.style.left = `${fits.X}px`; el.style.top = `${fits.Y}px`;
        // Sur téléphone, le conseil reste au bas du script : la scène qui se joue à côté doit se voir.
        if (phone && tip.target === "script") { el.style.width = `${r.width - 12}px`; el.style.left = `${r.left + 6}px`; el.style.top = `${r.bottom - b.height - 6}px`; }
      } else { el.style.left = `${(W - b.width) / 2}px`; el.style.top = `${H - b.height - 24}px`; }
      raf = requestAnimationFrame(follow);
    };
    // Faire ce qui est demandé suffit : le conseil s'en va tout seul.
    const act = (e: Event) => { const t = seek(); if (t && e.target instanceof Node && t.contains(e.target) && tip.target !== "script" && tip.target !== "stage") this.#next(); };
    addEventListener("click", act, true); this.#now = { tip, el, ring, stop: () => { cancelAnimationFrame(raf); removeEventListener("click", act, true); } };
    follow();
  }
}
