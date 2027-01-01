// La scène jouée : elle ne décide de rien, elle montre l'état calculé par le bac à sable.
import type { SceneEvent, SceneView } from "../engine/sandbox/events.ts";
import type { Playback } from "../engine/sandbox/playback.ts";
import { toText } from "../engine/sandbox/values.ts";
import type { Gag, PlayScene, Reveal } from "../schemas/index.ts";
import { place, propSprite, stageFigure, ui, zoneSprite } from "./art.ts";
import { bubble, drawBubble, pow } from "./bubbles.ts";
import { boom, focus, ghost, puff, scatter, shake, shock, spark, trail } from "./effects.ts";
import { rub, rubbed } from "./noir.ts";
import { clamp, h, icon, svg } from "./dom.ts";
import { playGag, type Prank } from "./gags.ts";
import { playReveal, type Running } from "./reveal.ts";
import type { Show } from "../engine/reveal.ts";
import type { Game } from "./game.ts";

interface Puppet { id: string; sprite: string; el: HTMLElement; img: HTMLImageElement; arrow: HTMLElement; shadow: HTMLElement; x: number; y: number; face: 1 | -1; look: string; walked: number; still: number; bubble: { key: string; el: HTMLElement } | null; person: boolean; rush: boolean; mouth: { x: number; y: number }; height: number }

type Pin = { el: HTMLElement; x: HTMLElement; y: HTMLElement; at: string };
type Track = NonNullable<PlayScene["stage"]["tracks"]>[number];
/** Une piste graduée et ses curseurs : le personnage programmé (`moi`), ses buts (`but`), l'objet qu'on déplace (`objet`). */
type Lane = { t: Track; el: HTMLElement; top: HTMLElement; min: number; len: number; dir: 1 | -1; zero: number; riders: Map<string, { el: HTMLElement; n: HTMLElement; wire: HTMLElement; trail?: HTMLElement; home?: number }> };
const minus = (n: number): string => String(Math.round(n)).replace("-", "−");
export class StageView {
  readonly el: HTMLElement;
  readonly #g: Game; readonly #scene: PlayScene; readonly #world: HTMLElement; readonly #air: HTMLElement; readonly #boxes: HTMLElement; readonly #zones = new Map<string, { el: HTMLImageElement; state: string; at: string }>(); readonly #puppets: Puppet[] = [];
  readonly #view: PlayScene["stage"]["view"]; readonly #size: number; readonly #watch: ResizeObserver; #scale = 1; #last: SceneView; #shown = new Map<string, string>(); #turns: boolean; #prank: Prank | null = null; #night = h("div", { class: "nuit", hidden: true, "aria-hidden": "true" });

  constructor(g: Game, scene: PlayScene, opening: SceneView) {
    this.#g = g; this.#scene = scene; this.#last = opening; const v = this.#view = scene.stage.view, decor = g.content.rules.backdrops.find((b) => b.id === scene.stage.backdrop)!; this.#size = decor.cast_scale ?? 1;
    this.#turns = scene.available_blocks.some((b) => b.startsWith("turn_") || b === "point_direction");
    const H = v.y_max - v.y_min, W = v.x_max - v.x_min, floor = decor.floor ?? 63, drawn = scene.stage.zones.map((z) => { const el = h("img", { class: `zone z-${z.kind}`, alt: "", hidden: !!z.bare }); this.#zones.set(z.id, { el, state: "", at: "" }); return el; });
    const steps = scene.stage.actors.filter((a) => a.visible && this.#isPerson(a.sprite) && floor < 100 && ((v.y_max - a.y) / H) * 100 < floor - 4).map((a) => { const s = propSprite("estrade", "neutre"); return h("img", { class: "estrade", src: s.src, alt: "", style: { left: this.#u(a.x - v.x_min + s.x), top: this.#u(v.y_max - a.y + s.y), width: this.#u(s.w) } }); });
    for (const a of scene.stage.actors) { const img = h("img", { alt: g.nameOf(a.sprite === "hero" ? "hero" : a.sprite) }), arrow = h("i", { class: "cap" }, icon("arrow-fat-up")), shadow = h("i", { class: "ombre-sol" }), el = h("div", { class: "acteur" }, shadow, arrow, img); this.#puppets.push({ id: a.id, sprite: a.sprite, el, img, arrow, shadow, x: a.x, y: a.y, face: 1, look: "", walked: 0, still: 0, bubble: null, person: this.#isPerson(a.sprite), rush: false, mouth: { x: 0, y: 0 }, height: 0 }); }
    const grid = h("div", { class: "grille", "aria-hidden": "true" }); for (let x = Math.ceil(v.x_min / v.grid) * v.grid; x <= v.x_max; x += v.grid) grid.append(h("i", { class: `v ${x === 0 ? "axe" : ""}`, style: { left: `${((x - v.x_min) / W) * 100}%` } }, h("small", null, String(x).replace("-", "−")))); for (let y = Math.ceil(v.y_min / v.grid) * v.grid; y <= v.y_max; y += v.grid) grid.append(h("i", { class: `h ${y === 0 ? "axe" : ""}`, style: { top: `${((v.y_max - y) / H) * 100}%` } }, h("small", null, String(y).replace("-", "−"))));
    // Le repère : la place du personnage programmé et celle de ses cibles se lisent sur les deux axes, sans compter les carreaux à l'œil.
    const aims = new Set(scene.validation_rules.cases.flatMap((k) => k.goals).flatMap((x) => (x.type === "in_zone" || x.type === "zone" ? [x.zone] : x.type === "touched_in_order" ? x.zones : [])));
    for (const p of this.#puppets) if (scene.stage.actors.find((a) => a.id === p.id)!.editable) this.#marks.set(p.id, this.#mark("moi"));
    for (const z of scene.stage.zones) if (aims.has(z.id) && !z.hazard) { const m = this.#mark("but"); this.#aims.set(z.id, m); this.#place(m, z.x, z.y); }
    this.#probe = this.#mark("doigt"); this.#probe.el.hidden = true;
    // Les pistes graduées : la distance se lit dans le décor, sur un marquage qui a l'air d'en faire partie. Avec elles, pas de repère à deux axes.
    // Le marquage est peint au sol, sous les portes et les machines ; ses traits et ses nombres passent devant elles, pour rester lisibles.
    const lanes = h("div", { class: "voies", "aria-hidden": "true" }), tops = h("div", { class: "voies", "aria-hidden": "true" }), skin = decor.track ?? { skin: "peinture", paint: "#ffffff", ink: "#17121f" };
    for (const t of scene.stage.tracks ?? []) {
      const min = Math.min(t.from, t.to), len = Math.abs(t.to - t.from), dir = t.to > t.from ? 1 : -1, zero = t.zero ?? t.from, along = t.axis === "x";
      const box = { ...(along ? { left: `${((min - v.x_min) / W) * 100}%`, width: `${(len / W) * 100}%`, top: `${((v.y_max - t.at) / H) * 100}%` } : { left: `${((t.at - v.x_min) / W) * 100}%`, top: `${((v.y_max - min - len) / H) * 100}%`, height: `${(len / H) * 100}%` }), "--paint": skin.paint, "--ink": skin.ink, "--s": String(this.#size) };
      const cls = `voie p-${t.look} p-${t.axis} h-${skin.skin} ${dir > 0 ? "pos-a" : "pos-b"}`, el = h("div", { class: cls, style: box }, h("i", { class: "marquage" })), top = h("div", { class: `${cls} haut`, style: box });
      for (let c = zero + Math.ceil((min - zero) / t.step) * t.step; c <= min + len + 0.01; c += t.step) { const n = (c - zero) * dir, big = Math.round(n) % t.label === 0; top.append(h("i", { class: `t ${big ? "grand" : ""} ${n === 0 ? "zero" : ""}`, style: { "--p": `${(along ? (c - min) / len : (min + len - c) / len) * 100}%` } }, big ? h("small", null, minus(n)) : null)); }
      if (t.name && t.look === "droite") top.append(h("em", null, t.name));
      const lane: Lane = { t, el, top, min, len, dir, zero, riders: new Map() }; this.#lanes.push(lane); lanes.append(el); tops.append(top);
      // Le socle : le rond coloré sous les pieds dit quel point du personnage compte.
      for (const p of this.#puppets) { const mine = scene.stage.actors.find((a) => a.id === p.id)!.editable; if (mine || t.follow?.includes(p.id)) p.el.classList.add("suivi", mine ? "s-moi" : "s-autre"); }
    }
    // Le marquage passe sur ce qui est à plat (tapis, flaque) et sous ce qui est debout (porte, machine).
    const flat = (i: number) => ["floor", "ink"].includes(scene.stage.zones[i]!.kind);
    this.#world = h("div", { class: "monde" }, drawn.filter((_, i) => flat(i)), lanes, drawn.filter((_, i) => !flat(i)), steps, tops, this.#puppets.map((p) => p.el), grid, this.#pins);
    if (scene.stage.inked?.length) this.#world.prepend(svg("svg", { class: "esquisse-trait deja", viewBox: `${v.x_min} ${-v.y_max} ${v.x_max - v.x_min} ${v.y_max - v.y_min}`, "aria-hidden": "true" }, ...scene.stage.inked.map((line) => svg("polyline", { class: "trait", points: line.map(([x, y]) => `${x},${-y}`).join(" ") }))));
    this.#air = h("div", { class: "air" }); this.#boxes = h("div", { class: "boites", "data-tip": "boxes" }); const read = h("output", { class: "lecture", "aria-hidden": "true" });
    this.el = h("div", { class: `scene ${this.#lanes.length ? "a-pistes" : ""}`, "data-tip": "stage grid" }, h("img", { class: "fond", src: place(scene.stage.backdrop), alt: "" }), this.#world, this.#night, this.#boxes, this.#air, read);
    // Pointer un endroit donne ses coordonnées : la souris en passant, le doigt en touchant (au pas de 10, un doigt n'est pas une pointe).
    let fade = 0; const point = (e: PointerEvent, held: boolean) => {
      if (this.#lanes.length) return;
      const r = this.#world.getBoundingClientRect(), snap = e.pointerType === "mouse" ? 1 : 10, x = Math.round((v.x_min + ((e.clientX - r.left) / r.width) * W) / snap) * snap, y = Math.round((v.y_max - ((e.clientY - r.top) / r.height) * H) / snap) * snap, inside = x >= v.x_min && x <= v.x_max && y >= v.y_min && y <= v.y_max;
      read.textContent = inside ? `x : ${String(x).replace("-", "−")}   y : ${String(y).replace("-", "−")}` : ""; this.#probe.el.hidden = !inside; if (inside) this.#place(this.#probe, x, y);
      clearTimeout(fade); if (held) fade = window.setTimeout(() => { read.textContent = ""; this.#probe.el.hidden = true; }, 4000);
    };
    this.el.addEventListener("pointermove", (e) => point(e, e.pointerType !== "mouse")); this.el.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse") point(e, true); });
    this.el.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") { read.textContent = ""; this.#probe.el.hidden = true; } });
    this.#watch = new ResizeObserver(() => this.#fit()); this.#watch.observe(this.el); this.snap(opening);
  }
  readonly #lanes: Lane[] = [];
  /** Pose (ou déplace) un curseur sur une piste, si l'endroit est bien dessus. `told` : le curseur dit son nombre. */
  #ride(l: Lane, key: string, kind: "moi" | "autre" | "but" | "objet", x: number, y: number, reach: number, told: boolean, shown = true): void {
    const along = l.t.axis === "x", c = along ? x : y, gap = (along ? y : x) - l.t.at, off = Math.abs(gap), on = shown && (off <= reach || (!!l.t.far && kind !== "but")) && c >= l.min - 0.5 && c <= l.min + l.len + 0.5; let r = l.riders.get(key);
    if (!r) { if (!on) return; const n = h("small", l.t.look !== "droite" && l.t.name ? { "data-u": l.t.name } : null), wire = h("i", { class: "fil" }); r = { el: h("b", { class: `curseur c-${kind}` }, wire, kind === "but" && along ? h("i", { class: "anneau" }) : null, n), n, wire }; l.riders.set(key, r); l.top.append(r.el); }
    r.el.hidden = !on; if (!on) return; r.el.style.setProperty("--p", `${(along ? (c - l.min) / l.len : (l.min + l.len - c) / l.len) * 100}%`);
    // Loin de la piste, un fil pointillé relie le curseur à ce qu'il suit.
    const far = off > 14 ? (along ? (gap > 0 ? "f-haut" : "f-bas") : gap > 0 ? "f-droite" : "f-gauche") : ""; if (r.wire.className !== `fil ${far}`) r.wire.className = `fil ${far}`; if (far) r.wire.style.setProperty("--off", String(Math.round(off)));
    const said = told ? minus((c - l.zero) * l.dir) : ""; if (r.n.textContent !== said) r.n.textContent = said;
    // Le sillage : le trajet de celui qu'on programme reste peint sur la piste, du départ jusqu'à l'endroit où il est. Après un raté, on compare soi-même avec l'anneau.
    if (kind !== "moi") return; const start = this.#scene.stage.actors.find((a) => `moi:${a.id}` === key);
    if (!r.trail && start) { r.trail = h("i", { class: "sillage", hidden: true }); r.home = along ? start.x : start.y; l.el.append(r.trail); }
    // De retour au départ, le sillage du dernier essai reste, pâli, avec un rond en pointillé là où l'on s'était arrêté : il ne s'efface qu'au trajet suivant.
    if (r.trail) { const a = Math.max(l.min, Math.min(c, r.home!)), b = Math.min(l.min + l.len, Math.max(c, r.home!)), w = Math.max(0, b - a), back = w < 2; r.trail.classList.toggle("ancien", back && !r.trail.hidden); if (back) return;
      r.trail.hidden = false; r.trail.classList.toggle("recul", c < r.home!); r.trail.style.setProperty("--a", `${(along ? (a - l.min) / l.len : (l.min + l.len - b) / l.len) * 100}%`); r.trail.style.setProperty("--w", `${(w / l.len) * 100}%`); }
  }
  readonly #aims = new Map<string, Pin>(); readonly #pins = h("div", { class: "jalons", "aria-hidden": "true" }); readonly #marks = new Map<string, Pin>(); #probe!: Pin;
  #mark(kind: "moi" | "but" | "doigt"): Pin { const x = h("small", { class: "sur-x" }), y = h("small", { class: "sur-y" }), el = h("div", { class: `jalon j-${kind}` }, h("i", { class: "fil-v" }), h("i", { class: "fil-h" }), h("b"), x, y); this.#pins.append(el); return { el, x, y, at: "" }; }
  #place(m: Pin, x: number, y: number): void { const v = this.#view, at = `${Math.round(x)},${Math.round(y)}`; m.el.style.setProperty("--x", `${((x - v.x_min) / (v.x_max - v.x_min)) * 100}%`); m.el.style.setProperty("--y", `${((v.y_max - y) / (v.y_max - v.y_min)) * 100}%`); if (m.at === at) return; m.at = at; m.x.textContent = String(Math.round(x)).replace("-", "−"); m.y.textContent = String(Math.round(y)).replace("-", "−"); }
  #isPerson(sprite: string): boolean { return sprite === "hero" || this.#g.content.casting.cast.some((m) => m.id === sprite); }
  #u(n: number): string { return `calc(var(--u) * ${n})`; }
  /** Coups de gomme en plus : un par raté. */
  rubs = 0; #whole = false;
  /** Une scène réussie redessine tout le monde ; sinon la gomme revient. */
  set whole(on: boolean) { this.#whole = on; for (const p of this.#puppets) if (p.person) rub(p.img, on ? 0 : rubbed(this.#g, this.#scene, p.sprite, this.rubs), this.#puppets.indexOf(p) + 3); }
  clear(): void { this.#air.replaceChildren(); }
  /** Le raté de dessin animé. Un clic sur la scène l'abrège. */
  async prank(gag: Gag, actor?: string): Promise<void> {
    if (this.#g.calm) return; this.#prank?.stop(); const p = this.#puppets.find((x) => x.id === actor) ?? this.#puppets.find((x) => x.sprite === "hero") ?? this.#puppets[0]!, c = this.#point(p.x, p.y); if (p.el.hidden) return;
    const mine = this.#prank = playGag(gag, { el: p.el, img: p.img, height: p.height * this.#scale, unit: this.#scale, face: p.face, air: this.#air, stage: this.el, x: c.x, y: c.y }); const skip = () => mine.stop(); this.el.classList.add("en-gag"); this.el.addEventListener("pointerdown", skip); await mine.done; this.el.removeEventListener("pointerdown", skip);
  }
  #reveal: Running | null = null;
  /** Le dénouement : ce que le résultat du script provoque. Il reste à l'image jusqu'au prochain `snap`. */
  async reveal(r: Reveal, show: Show): Promise<void> {
    this.#undo(); this.clear(); const who = r.type === "départ" ? r.who : r.type === "gag" ? r.by : r.count, on = r.type === "nuée" ? r.on : r.type === "montage" ? r.rider : undefined, people = this.#puppets.filter((p) => p.person && p.id !== who && p.id !== on).map((p) => p.id);
    const mine = this.#reveal = playReveal({ calm: this.#g.calm, speed: this.#g.profile.settings.speed, world: this.#world, air: this.#air, stage: this.el, view: this.#view, unit: () => this.#scale, point: (x, y) => this.#point(x, y), player: (id) => this.#puppets.find((p) => p.id === id)!, cue: (c) => this.#g.cue(c), dress: (id, costume) => stageFigure(this.#g.who(this.#puppets.find((p) => p.id === id)!.sprite), costume, "debout").src },
      { show, cast: { who, ...(on ? { on } : {}), ...(r.type === "départ" ? { train: r.train } : {}), others: people }, ...(r.type === "départ" ? { door: this.#scene.stage.zones.find((z) => z.id === r.door)!.x } : r.unit ? { unit: r.unit } : {}) }); await mine.done;
  }
  #undo(): void { if (!this.#reveal) return; this.#reveal.stop(); this.#reveal = null; for (const p of this.#puppets) p.look = ""; }
  /** Ce qu'on voit en ce moment, pour une photo. Les places sont dans le repère de la scène. */
  snapshot(): { id: string; sprite: string; costume: string; x: number; y: number; face: 1 | -1; moving: boolean; said: { text: string; kind: "speech" | "thought" } | null }[] {
    return this.#puppets.filter((p) => this.#last.actors[p.id]!.visible).map((p) => { const [kind, ...text] = p.bubble?.key.split(":") ?? []; return { id: p.id, sprite: p.sprite, costume: this.#last.actors[p.id]!.costume, x: p.x, y: p.y, face: p.face, moving: p.still < 0.12, said: kind ? { kind: kind as "speech" | "thought", text: text.join(":") } : null }; });
  }
  /** Quel endroit de la scène est sous le pointeur ? */
  locate(clientX: number, clientY: number): { x: number; y: number } { const v = this.#view, r = this.#world.getBoundingClientRect(); return { x: clamp(Math.round(v.x_min + ((clientX - r.left) / r.width) * (v.x_max - v.x_min)), v.x_min, v.x_max), y: clamp(Math.round(v.y_max - ((clientY - r.top) / r.height) * (v.y_max - v.y_min)), v.y_min, v.y_max) }; }
  /** Le personnage sous le pointeur, celui de devant d'abord. */
  under(clientX: number, clientY: number): string | null { const c = this.locate(clientX, clientY); return [...this.#puppets].filter((p) => !p.el.hidden && Math.abs(p.x - c.x) < Math.max(22, p.height * 0.32) && c.y > p.y - 14 && c.y < p.y + p.height + 8).sort((a, b) => a.y - b.y || Math.abs(a.x - c.x) - Math.abs(b.x - c.x))[0]?.id ?? null; }
  /** Entoure le personnage choisi. */
  mark(id: string | null): void { for (const p of this.#puppets) p.el.classList.toggle("choisi", p.id === id); }
  /** Accroche un bouton à un endroit de la scène. `w`, `h` : sa taille, en pas. */
  pin(el: HTMLElement, x: number, y: number, w: number, height = w): void { const v = this.#view; Object.assign(el.style, { left: this.#u(x - v.x_min), top: this.#u(v.y_max - y), width: this.#u(w), height: this.#u(height) }); if (el.parentElement !== this.#world) this.#world.append(el); }
  /** Une zone vient de changer de place : on la redessine. */
  moved(id: string): void { const spot = this.#scene.stage.zones.find((x) => x.id === id)!; this.#last.spots[id] = { x: spot.x, y: spot.y }; this.#zones.get(id)!.state = ""; this.#paint(0, true); const z = this.#scene.stage.zones.find((x) => x.id === id)!; for (const l of this.#lanes) this.#ride(l, `objet:${id}`, "objet", z.x, z.y, (l.t.axis === "x" ? z.h : z.w) / 2 + 34, true); }
  /** Un grand mot au-dessus de la scène. */
  shout(text: string): void { boom(this.#air, text, "eclair", this.el.clientWidth / 2, this.el.clientHeight * 0.4, this.#scale * 230, 900); shake(this.#world); }
  /** Des empreintes de pas le long d'un trajet : le pied gauche, le pied droit, et le talon derrière. */
  tracks(points: readonly (readonly [number, number])[]): void {
    const v = this.#view, foot = "M0,-9C5,-9 6,-3 4,1L-3,1C-6,-3 -5,-9 0,-9ZM-3,4H3.5C4.5,9 2,10.5 0,10.5S-4,9 -3,4Z", box = svg("svg", { class: "empreintes", viewBox: `${v.x_min} ${-v.y_max} ${v.x_max - v.x_min} ${v.y_max - v.y_min}`, "aria-hidden": "true" }); let left = false;
    points.slice(1).forEach((b, i) => { const a = points[i]!, d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(d / 20)), ux = (b[0] - a[0]) / d, uy = (b[1] - a[1]) / d, turn = (Math.atan2(ux, uy) * 180) / Math.PI; for (let k = 1; k <= n; k++) { left = !left; const side = left ? -7 : 7, q = (d * (k - 0.5)) / n; box.append(svg("path", { d: foot, transform: `translate(${a[0] + ux * q + uy * side} ${-(a[1] + uy * q - ux * side)}) rotate(${turn})` })); } });
    this.#world.querySelector(".empreintes")?.remove(); this.#world.prepend(box);
  }
  /** Tout noir, sauf autour du héros. */
  set dark(on: boolean) { this.#night.hidden = !on; }
  destroy(): void { this.#undo(); this.#watch.disconnect(); }
  set grid(on: boolean) { this.el.classList.toggle("reperee", on && !this.#lanes.length); }
  /** La scène a ses pistes graduées : le repère à deux axes n'a rien à y faire. */
  get tracked(): boolean { return this.#lanes.length > 0; }
  #fit(): void { const v = this.#view, W = v.x_max - v.x_min, H = v.y_max - v.y_min, w = this.el.clientWidth, k = this.el.clientHeight; if (!w) return; this.#scale = Math.min(w / W, k / H); this.el.style.setProperty("--u", `${this.#scale}px`); this.#world.style.width = `${W * this.#scale}px`; this.#world.style.height = `${H * this.#scale}px`; this.#paint(0, true); }

  /** Place tout le monde d'un coup, sans mouvement. */
  snap(v: SceneView): void { this.#held = null; if (this.#ink) { this.#ink.points = []; this.#ink.line.setAttribute("points", ""); } this.#prank?.stop(); this.#undo(); this.el.classList.remove("en-gag"); this.#last = v; this.#air.replaceChildren(); this.el.classList.remove("figee"); for (const p of this.#puppets) { const a = v.actors[p.id]!; p.x = a.x; p.y = a.y; p.walked = 0; p.still = 9; } this.#paint(0, true); }
  #held: Playback | null = null; #ink: { actor: string; line: SVGElement; points: string[] } | null = null;
  /** Une image fixe, bulles comprises : elle reste en place même si la page change de taille. */
  hold(p: Playback): void { this.snap(p.view); this.#held = p; this.#paint(0, true, p); }
  /** Déplace un personnage à la main, sans script : un numéro en direct. */
  drift(id: string, x: number, y: number): void { const p = this.#puppets.find((q) => q.id === id)!; this.#held = null; this.#last = { ...this.#last, actors: { ...this.#last.actors, [id]: { ...this.#last.actors[id]!, x, y } } }; p.walked += Math.hypot(x - p.x, y - p.y); p.still = x === p.x && y === p.y ? 9 : 0; this.#paint(0, true); }
  /** Le dessin à repasser, en pointillé, et la plume de `pen` qui trace en marchant. */
  sketch(points: readonly (readonly [number, number])[], pen: string): void {
    this.#world.querySelectorAll(".estrade").forEach((e) => e.remove()); // on dessine sur une page : personne n'a besoin d'une estrade
    const v = this.#view, d = points.map(([x, y]) => `${x},${-y}`).join(" "), line = svg("polyline", { class: "trait" }), [a, b] = [points[0]!, points[1]!], turn = (Math.atan2(b[0] - a[0], b[1] - a[1]) * 180) / Math.PI;
    this.#world.prepend(svg("svg", { class: "esquisse-trait", viewBox: `${v.x_min} ${-v.y_max} ${v.x_max - v.x_min} ${v.y_max - v.y_min}`, "aria-hidden": "true" }, svg("polyline", { class: "modele", points: d }), line, svg("path", { class: "depart", d: "M0,-15L9,5L0,0L-9,5Z", transform: `translate(${a[0]} ${-a[1]}) rotate(${turn})` }))); this.#ink = { actor: pen, line, points: [] };
  }
  /** À chaque image : rapproche les dessins de l'état calculé. */
  frame(play: Playback, dt: number): void { this.#last = play.view; this.#paint(dt, false, play); }

  #paint(dt: number, jump: boolean, play: Playback | undefined = this.#held ?? undefined): void {
    const v = this.#last, view = this.#view, calm = this.#g.calm;
    // Une zone se dessine là où l'essai en cours la pose : la porte qui change de place chaque nuit se voit changer de place, avec son anneau sur la piste.
    for (const z0 of this.#scene.stage.zones) { const it = this.#zones.get(z0.id)!, state = v.zones[z0.id]!, z = { ...z0, ...(v.spots[z0.id] ?? {}) }, at = `${z.x},${z.y}`, turned = it.state !== state;
      if (it.at !== at) { const m = this.#aims.get(z.id); if (m) this.#place(m, z.x, z.y); for (const l of this.#lanes) if (m) this.#ride(l, `but:${z.id}`, "but", z.x, z.y, (l.t.axis === "x" ? z.h : z.w) / 2 + 34, false); }
      if (z.bare) { it.state = state; it.at = at; } else if (turned || it.at !== at) { it.state = state; it.at = at; const s = zoneSprite(this.#scene.id, z.id, state, z.art); it.el.src = s.src; Object.assign(it.el.style, { left: this.#u(z.x - view.x_min + s.x), top: this.#u(view.y_max - z.y + s.y), width: this.#u(s.w) }); if (!jump && turned) { it.el.classList.remove("bascule"); void it.el.offsetWidth; it.el.classList.add("bascule"); const c = this.#point(z.x, z.y); spark(this.#air, c.x, c.y, 120 * this.#scale, "eclair"); } } }
    // « demander » : celui qui demande dit sa question, puis celui qui répond dit la réponse. On voit ainsi d'où elle vient.
    const ask = v.asked && v.asked.until !== null && v.time <= v.asked.until + 1e-6 ? v.asked : null, heard = !!ask && v.time >= ask.at + (ask.until! - ask.at) * 0.4 - 1e-6, back = ask ? this.#replier(ask.actor, ask.nth, v) : null;
    this.#offstage(heard && back?.voice ? { who: back.voice, text: ask!.answer, asker: this.#puppets.find((p) => p.id === ask!.actor) } : null);
    for (const p of this.#puppets) {
      const a = v.actors[p.id]!, dx = a.x - p.x, dy = a.y - p.y, d = Math.hypot(dx, dy);
      if (jump || calm || d < 0.4) { p.x = a.x; p.y = a.y; p.still += dt; p.rush = false; } else { const q = Math.min(1, (dt * (p.rush ? Math.max(700, d * 6) : Math.max(255, (d - 160) * 3))) / d), mx = dx * q, my = dy * q; p.x += mx; p.y += my; const was = p.walked; p.walked += Math.hypot(mx, my); if (p.person && Math.floor(was / 34) !== Math.floor(p.walked / 34)) { const c = this.#point(p.x, p.y); if (p.rush) ghost(this.#world, p.img, { x: (p.x - view.x_min) * this.#scale, y: (view.y_max - p.y) * this.#scale }); puff(this.#air, c.x - Math.sign(dx) * 12 * this.#scale, c.y - 3 * this.#scale, 24 * this.#scale, -Math.sign(dx) * 14 * this.#scale); if (p.sprite === "hero" && this.#g.gear.trail) trail(this.#air, c.x - Math.sign(dx) * 10 * this.#scale, c.y - 6 * this.#scale, 17 * this.#scale, -Math.sign(dx) * 22 * this.#scale, this.#g.gear.trail); } p.still = 0; if (Math.abs(dx) > 1 && Math.abs(a.direction) !== 90) p.face = dx < 0 ? -1 : 1; }
      if (a.direction < 0 && a.direction > -180) p.face = -1; else if (a.direction > 0 && a.direction < 180) p.face = 1;
      const told = ask && p.id === ask.actor && ask.question !== "" ? { text: ask.question, kind: "speech" as const } : heard && back?.id === p.id && ask!.answer !== "" ? { text: ask!.answer, kind: "speech" as const } : null;
      const said = told ?? (play ? play.bubble(p.id) : jump ? null : a.bubble), pose = p.still < 0.12 ? `pas${(Math.floor(p.walked / 13) % 4) + 1}` : said?.kind === "speech" ? "dit" : "debout";
      p.el.style.transform = `translate(${(p.x - view.x_min) * this.#scale}px, ${(view.y_max - p.y) * this.#scale}px)`; p.el.style.zIndex = String(100 + Math.round(view.y_max - p.y)); p.el.hidden = !a.visible;
      const pin = this.#marks.get(p.id); if (pin) { pin.el.hidden = !a.visible; this.#place(pin, p.x, p.y); } for (const l of this.#lanes) if (pin || l.t.follow?.includes(p.id)) this.#ride(l, `moi:${p.id}`, pin ? "moi" : "autre", p.x, p.y, 34, true, a.visible);
      const look = `${a.costume}/${pose}`;
      if (p.look !== look) {
        const change = p.look !== "" && !p.look.startsWith(`${a.costume}/`); p.look = look;
        if (p.person) { const f = stageFigure(this.#g.who(p.sprite), a.costume, pose), m = 60 * this.#size; p.img.src = f.src; rub(p.img, this.#whole ? 0 : rubbed(this.#g, this.#scene, p.sprite, this.rubs), this.#puppets.indexOf(p) + 3); Object.assign(p.img.style, { left: this.#u(-f.fx * m), top: this.#u(-f.fy * m), width: this.#u(f.w * m), transformOrigin: `${(f.fx / f.w) * 100}% 100%` }); p.mouth = { x: (f.mx - f.fx) * m, y: (f.my - f.fy) * m }; p.height = f.fy * m; p.shadow.style.width = this.#u(46 * this.#size); }
        else { const s = propSprite(p.sprite, a.costume); p.img.src = s.src; Object.assign(p.img.style, { left: this.#u(s.x), top: this.#u(s.y), width: this.#u(s.w) }); p.height = -s.y; p.mouth = { x: 0, y: s.y * 0.75 }; p.shadow.hidden = !p.el.classList.contains("suivi"); p.shadow.style.width = this.#u(46 * this.#size); }
        if (change) { p.el.classList.remove("change"); void p.el.offsetWidth; p.el.classList.add("change"); const c = this.#point(p.x, p.y); for (const [ox, oy, q] of [[-14, 14, 46], [15, 24, 52], [-4, 44, 58], [10, 60, 40]] as const) puff(this.#air, c.x + ox * this.#scale, c.y - oy * this.#scale, q * this.#scale, ox * this.#scale); spark(this.#air, c.x, c.y - 36 * this.#scale, 130 * this.#scale); }
      }
      if (p.person) p.img.style.scale = `${p.face} 1`; if (this.#ink?.actor === p.id && !this.#held) { const q = `${Math.round(p.x * 10) / 10},${Math.round(-p.y * 10) / 10}`; if (this.#ink.points.at(-1) !== q) { this.#ink.points.push(q); this.#ink.line.setAttribute("points", this.#ink.points.join(" ")); } }
      p.arrow.hidden = !this.#turns || !this.#scene.stage.actors.find((x) => x.id === p.id)!.editable; p.arrow.style.rotate = `${a.direction}deg`;
      this.#say(p, said);
    }
    if (!this.#night.hidden) { const p = this.#puppets.find((x) => x.sprite === "hero") ?? this.#puppets[0]!, c = this.#point(p.x, p.y); this.#night.style.setProperty("--x", `${c.x}px`); this.#night.style.setProperty("--y", `${c.y - p.height * 0.55 * this.#scale}px`); this.#night.style.setProperty("--r", `${62 * this.#scale}px`); }
    this.#data(v, jump);
  }
  /** Qui répond à la question numéro `nth` de `asker` : celui que dit la scène (`reply`), sinon le premier autre personnage visible. */
  #replier(asker: string, nth: number, v: SceneView): { id?: string; voice?: string } | null {
    const r = this.#scene.stage.reply; if (r?.voice) return { voice: this.#g.text(r.voice) };
    if (r?.by) { const ids = typeof r.by === "string" ? [r.by] : r.by, id = ids[nth % ids.length]!; return id === asker ? null : { id }; }
    const other = this.#scene.stage.actors.find((a) => a.id !== asker && v.actors[a.id]?.visible); return other ? { id: other.id } : null;
  }
  /** La réponse de quelqu'un qu'on ne voit pas : une bulle qui arrive du bord de l'image, avec son nom. */
  #voice: { el: HTMLElement; key: string } | null = null;
  #offstage(say: { who: string; text: string; asker: Puppet | undefined } | null): void {
    const key = say ? `${say.who}:${say.text}` : ""; if (this.#voice?.key === key) return; this.#voice?.el.remove(); this.#voice = null; if (!say || say.text === "") return;
    const b = bubble("speech", say.text), left = !!say.asker && (say.asker.x - this.#view.x_min) / (this.#view.x_max - this.#view.x_min) > 0.5, el = h("div", { class: `voix-off ${left ? "a-gauche" : ""}` }, h("small", null, say.who), b); b.classList.add("naissante");
    this.el.append(el); this.#voice = { el, key }; drawBubble(b, { x: left ? -26 : b.offsetWidth + 26, y: b.offsetHeight * 0.5 });
  }
  #say(p: Puppet, said: { text: string; kind: "speech" | "thought" } | null): void {
    const key = said ? `${said.kind}:${said.text}` : "", W = this.el.clientWidth, H = this.el.clientHeight;
    if (!said) { p.bubble?.el.remove(); p.bubble = null; return; }
    if (p.bubble?.key !== key) { p.bubble?.el.remove(); const el = bubble(said.kind, this.#g.text(said.text)); el.classList.add("naissante"); p.bubble = { key, el }; this.el.append(el); }
    const el = p.bubble.el, r = this.#world.getBoundingClientRect(), o = this.el.getBoundingClientRect(), k = this.#scale, bx = r.left - o.left + (p.x - this.#view.x_min) * k, by = r.top - o.top + (this.#view.y_max - p.y) * k, w = el.offsetWidth, t = el.offsetHeight, mx = bx + p.mouth.x * p.face * k, my = by + p.mouth.y * k;
    let x = clamp(mx - w * 0.5, 6, W - w - 6), y = by - p.height * k - t - 16; if (y < 6) { y = 6; x = mx < W / 2 ? clamp(mx + 40 * k, 6, W - w - 6) : clamp(mx - 40 * k - w, 6, W - w - 6); }
    // Deux bulles ne se recouvrent jamais.
    for (const q of this.#puppets) if (q !== p && q.bubble && this.#puppets.indexOf(q) < this.#puppets.indexOf(p)) { const b = q.bubble.el, L = b.offsetLeft, T = b.offsetTop; if (x < L + b.offsetWidth + 6 && L < x + w + 6 && y < T + b.offsetHeight + 6 && T < y + t + 6) { const right = L + b.offsetWidth + 10, leftX = L - w - 10; if (mx > L + b.offsetWidth / 2 && right + w < W - 6) x = right; else if (leftX > 6) x = leftX; else y = T + b.offsetHeight + 10; } }
    y = Math.min(y, H - t - 6); el.style.left = `${x}px`; el.style.top = `${y}px`;
    const s = `${Math.round(mx - x)},${Math.round(my - y)},${w},${t}`; if (el.dataset.trait !== s) { el.dataset.trait = s; const sx = clamp(mx - x, 20, w - 20), sy = my > y + t ? t : t / 2, d = Math.hypot(mx - x - sx, my - y - sy) || 1, stop = Math.max(8, d - 11 * k); drawBubble(el, { x: sx + ((mx - x - sx) * stop) / d, y: sy + ((my - y - sy) * stop) / d }); }
  }
  #data(v: SceneView, jump: boolean): void {
    const { variables, lists } = this.#scene.stage; if (!variables.length && !lists.length) return;
    if (!this.#boxes.childElementCount) this.#boxes.append(...variables.map((x) => h("div", { class: "boite", "data-n": x.name, title: x.note }, h("span", null, x.name), h("b"))), ...lists.map((x) => h("div", { class: "boite liste", "data-n": x.name, title: x.note }, h("span", null, x.name), h("ol"))));
    for (const el of this.#boxes.children as Iterable<HTMLElement & Element>) {
      const n = (el as HTMLElement).dataset.n!, list = v.lists[n], text = list ? JSON.stringify(list) : toText(v.variables[n] ?? ""); if (this.#shown.get(n) === text) continue; this.#shown.set(n, text);
      if (list) { const ol = el.querySelector("ol")!; ol.replaceChildren(...list.map((x, i) => h("li", null, h("small", null, String(i + 1)), h("b", null, toText(x))))); if (!list.length) ol.append(h("li", { class: "rien" }, "vide")); ol.lastElementChild?.scrollIntoView({ block: "nearest" }); } else el.querySelector("b")!.textContent = text === "" ? "vide" : text;
      if (!jump) { el.classList.remove("saute"); void (el as HTMLElement).offsetWidth; el.classList.add("saute"); }
    }
  }
  /** Les petits effets : messages qui partent, onomatopées, arrêt sur image. */
  react(e: SceneEvent): void {
    if (e.type === "move" && e.how === "jump") { const p = this.#puppets.find((x) => x.id === e.actor); if (p) p.rush = true; }
    const at = (id: string | null | undefined) => { const p = this.#puppets.find((x) => x.id === id) ?? this.#puppets[0]!, r = this.#world.getBoundingClientRect(), o = this.el.getBoundingClientRect(); return { x: r.left - o.left + (p.x - this.#view.x_min) * this.#scale, y: r.top - o.top + (this.#view.y_max - p.y - p.height * 0.6) * this.#scale }; };
    const put = (el: HTMLElement, x: number, y: number, ms: number) => { el.style.left = `${x}px`; el.style.top = `${y}px`; this.#air.append(el); setTimeout(() => el.remove(), ms); };
    if (e.type === "message") { const p = at(this.#scene.starter_ast.scripts.find((s) => s.id === e.by)?.actor ?? e.by?.replace(/-[^-]+$/, "")); shock(this.#air, p.x, p.y, 260 * this.#scale); setTimeout(() => shock(this.#air, p.x, p.y, 380 * this.#scale, "#fff"), 130); put(h("div", { class: "onde" }, icon("flag"), h("b", null, e.message)), p.x, p.y, 1500); }
    if (e.type === "onomatopoeia") { boom(this.#air, e.text, this.#style(e.text), this.el.clientWidth * 0.64, this.el.clientHeight * 0.3, this.#scale * 215, 1300); shake(this.#world); }
    if (e.type === "touch" && this.#zones.has(e.zone)) { const z = this.#zones.get(e.zone)!.el; z.classList.remove("touche"); void z.offsetWidth; z.classList.add("touche"); }
    if (e.type === "blocked") { this.el.classList.add("figee"); if (e.zone) this.#zones.get(e.zone)?.el.classList.add("touche"); const p = at(e.actor); focus(this.#air, p.x, p.y, 2600, "#b3122e"); shake(this.el, true); }
  }
  /** Le grand moment : la case explose avant le verdict. */
  impact(text: string, style: string, won: boolean): void { this.clear(); const W = this.el.clientWidth, H = this.el.clientHeight; focus(this.#air, W / 2, H * 0.46, 1100, won ? "#fff" : "#b3122e"); boom(this.#air, text, style, W / 2, H * 0.46, Math.min(W * 0.72, H * 1.05), 1100); if (won) scatter(this.#air, W / 2, H * 0.46, 26, W * 0.46); shake(this.el, !won); }
  #point(x: number, y: number): { x: number; y: number } { const v = this.#view, k = this.#scale; return { x: this.el.clientWidth / 2 + (x - (v.x_min + v.x_max) / 2) * k, y: this.el.clientHeight / 2 - (y - (v.y_min + v.y_max) / 2) * k }; }
  #style(text: string): string { const all = [...Object.values(this.#scene.verdicts), ...this.#scene.comic_panels].flatMap((x) => (x.onomatopoeia ? [x.onomatopoeia] : [])); return all.find((x) => x.text === text)?.style ?? "splash"; }
}
export const boxIcon = (): HTMLImageElement => h("img", { src: ui("boite"), alt: "" });
