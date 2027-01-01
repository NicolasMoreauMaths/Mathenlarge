// Le dénouement, joué sur la scène avant le verdict : ce qu'il faut montrer vient de engine/reveal.ts, ici on ne fait que le mettre en scène.
// Un clic l'abrège ; avec les animations réduites, on voit tout de suite l'image finale. `stop` remet tout en place.
import type { Show } from "../engine/reveal.ts";
import { propSprite } from "./art.ts";
import { boom, puff, scatter, shake, shock, spark } from "./effects.ts";
import { h } from "./dom.ts";
import type { Act, Cue, Reveal } from "../schemas/index.ts";

/** Quelqu'un de la scène : `el` se déplace, `img` se tord. Les places sont en pas, aux pieds. */
export interface Player { el: HTMLElement; img: HTMLImageElement; x: number; y: number; height: number; person: boolean; face: 1 | -1 }
export interface Set0 {
  calm: boolean; speed: number; world: HTMLElement; air: HTMLElement; stage: HTMLElement; view: { x_min: number; y_max: number };
  /** Un pas, en pixels. */ unit: () => number; /** Un endroit de la scène, en pixels, pour les effets. */ point: (x: number, y: number) => { x: number; y: number };
  player: (id: string) => Player; cue: (c: Cue) => void;
  /** L'image d'un personnage dans un autre costume. */ dress: (id: string, costume: string) => string;
}
export interface Scenario { show: Show; /** Ceux qui jouent, par rôle. */ cast: { who: string; on?: string; train?: string; others: string[] }; /** Le centre de la porte. */ door?: number; unit?: string }
export interface Running { done: Promise<void>; stop: () => void }

/** Les objets d'une mise en scène : chacun avec le dessin voulu, ou le premier qu'il a. */
const LOOKS: Record<string, string> = { pigeon: "jour", caisse: "fermée" };
const lookOf = (prop: string, look?: string): string => look ?? LOOKS[prop] ?? "neutre";
/** Les images d'un dénouement, à charger pendant qu'on écrit le script. */
export function revealImages(r: Reveal): string[] {
  const own = { nuée: [["pigeon", "jour"], ["pigeon", "nuit"], ["pigeon", "vexé"]], montage: [["skateboard", "neutre"], ["roue", "neutre"]], départ: [["metro", "fermé"], ["pigeon", "jour"]], gag: [] as [string, string][] }[r.type] as [string, string][];
  if (r.type !== "gag") return own.map(([id, k]) => propSprite(id, k).src);
  const all = Object.values(r.acts).flatMap((x) => (x ?? []).flat()), named = new Map<string, string>();
  for (const a of all) { if (!("prop" in a)) continue; for (const id of a.prop === "cas" ? Object.values(r.vary ?? {}) : [a.prop]) own.push([id, lookOf(id, a.look)]); if (a.do === "pose") named.set(a.name, a.prop); }
  for (const a of all) if (a.do === "change" && named.has(a.who)) own.push([named.get(a.who)!, a.look]);
  return [...new Set(own.map(([id, k]) => propSprite(id, k).src))];
}

type Frames = Keyframe[];
const u = (n: number): string => `calc(var(--u) * ${Math.round(n * 100) / 100})`, go = (x: number, y: number): string => `${u(x)} ${u(-y)}`;
/** Où se posent les premiers pigeons : la tête, les épaules, les bras, puis autour. `h` : taille de la personne. */
const PERCHES = (t: number): [number, number][] => [[2, t - 5], [-25, t * 0.66], [27, t * 0.64], [-40, t * 0.34], [42, t * 0.32], [-52, 0], [54, 0], [-26, -16], [30, -16], [2, -24], [-76, -10], [78, -10]];

export function playReveal(s: Set0, k: Scenario): Running {
  const made: HTMLElement[] = [], running = new Set<Animation>(), freed: HTMLElement[] = [], waits = new Set<() => void>(); let fast = s.calm, over = false;
  const rate = Math.max(1, s.speed);
  const pause = (ms: number): Promise<void> => (fast || over ? Promise.resolve() : new Promise((r) => { const end = () => { clearTimeout(t); waits.delete(end); r(); }, t = setTimeout(end, ms / rate); waits.add(end); }));
  const run = (el: Element, f: Frames, ms: number, o: { delay?: number; ease?: string; times?: number } = {}): Promise<void> => {
    if (over) return Promise.resolve(); const a = el.animate(f, { duration: ms / rate, delay: (o.delay ?? 0) / rate, easing: o.ease ?? "linear", iterations: o.times ?? 1, fill: "both" }); running.add(a); if (fast) a.finish(); return a.finished.then(() => {}, () => {});
  };
  const skip = () => { fast = true; for (const a of running) if (a.playState !== "finished") a.finish(); for (const w of [...waits]) w(); };
  const fx = (f: () => void) => { if (!fast && !over) f(); }, cue = (c: Cue) => fx(() => s.cue(c));
  const word = (text: string, style: string, x: number, y: number, size = 190, ms = 950) => fx(() => { const p = s.point(x, y), l = size * s.unit(); boom(s.air, text, style, Math.min(s.stage.clientWidth - l / 2, Math.max(l / 2, p.x)), Math.max(l * 0.3, p.y), l, ms); });
  const hit = (x: number, y: number, hard = true) => fx(() => { const p = s.point(x, y); shock(s.air, p.x, p.y, 220 * s.unit()); spark(s.air, p.x, p.y, 150 * s.unit(), "craquement"); shake(s.stage, hard); });
  const dust = (x: number, y: number, n = 3) => fx(() => { const p = s.point(x, y); for (let i = 0; i < n; i++) puff(s.air, p.x + (i - (n - 1) / 2) * 16 * s.unit(), p.y, 30 * s.unit(), (i - (n - 1) / 2) * 20 * s.unit()); });
  /** Un endroit de la scène où poser des images : il se déplace d'un bloc. */
  const spot = (x: number, y: number, z: number, ...kids: HTMLElement[]): HTMLElement => { const el = h("div", { class: "denouement", "aria-hidden": "true", style: { left: u(x - s.view.x_min), top: u(s.view.y_max - y), "z-index": z } }, ...kids); made.push(el); s.world.append(el); return el; };
  const sprite = (id: string, costume: string, q = 1, flip = false): HTMLImageElement => { const a = propSprite(id, costume); return h("img", { src: a.src, alt: "", style: { left: u(a.x * q), top: u(a.y * q), width: u(a.w * q), "transform-origin": `${(-a.x / a.w) * 100}% ${(-a.y / a.h) * 100}%`, scale: flip ? "-1 1" : "1 1" } }); };
  const front = (p: Player) => { p.el.classList.add("devant"); freed.push(p.el); };
  /** Le compteur : le nombre annoncé défile pendant que les objets arrivent. */
  const counter = (n: number): ((i: number) => void) => { if (!k.unit) return () => {}; const b = h("b", null, "0"), el = h("div", { class: "compteur", "aria-hidden": "true" }, b, h("span", null, k.unit)); made.push(el); s.stage.append(el); if (fast) b.textContent = String(n); return (i) => { b.textContent = String(i); }; };
  let flapped = 0; const flap = () => { const now = performance.now(); if (now - flapped > 110) { flapped = now; cue("flap"); } };

  // ── Les pigeons ──
  async function swarm(w: Extract<Show, { type: "nuée" }>): Promise<void> {
    const on = s.player(k.cast.on!), by = s.player(k.cast.who), crowd = w.fresh + w.old, heap = crowd > PERCHES(0).length, tick = counter(crowd), birds: { el: HTMLElement; img: HTMLImageElement }[] = [];
    const places: [number, number, number][] = []; if (heap) { let wide = 1; while ((wide * (wide + 1)) / 2 < crowd) wide++; for (let row = 0; places.length < crowd; row++) for (let i = 0; i < wide - row && places.length < crowd; i++) places.push([(i - (wide - row - 1) / 2) * 23, -22 + row * 15, 700 - row]); } else PERCHES(on.height).slice(0, crowd).forEach(([x, y], i) => places.push([x, y, 600 + i]));
    const land = async (who: Player, kind: string, [x, y, z]: readonly [number, number, number], i: number, delay: number, last?: () => void) => {
      const left = i % 2 === 0, img = sprite("pigeon", kind, heap ? 0.74 : 0.8, left), el = spot(who.x + x, who.y + y, z, img); if (who === on) birds.push({ el, img });
      void run(img, [{ transform: "scaleY(1)" }, { transform: "scaleY(0.55) translateY(-20%)" }, { transform: "scaleY(1)" }], 170, { delay, times: 5 });
      await run(el, [{ translate: go(left ? -420 : 420, 190 + (i % 5) * 30), opacity: 1 }, { translate: go(left ? -60 : 60, 60), offset: 0.75 }, { translate: "0 0", opacity: 1 }], 850, { delay, ease: "ease-out" }); if (over) return;
      flap(); last?.(); void run(img, [{ transform: "scale(1.15, 0.75)" }, { transform: "scale(0.95, 1.1)" }, { transform: "none" }], 200);
    };
    let seen = 0; const up = () => tick(++seen), sink = (q: number) => run(on.img, [{ transform: `scale(${1 + q * 0.5}, ${1 - q})` }], 120);
    const first = places.slice(0, w.fresh), rest = places.slice(w.fresh);
    await Promise.all(first.map((p, i) => land(on, "jour", p, i, i * 230, up)));
    if (rest.length) { await pause(450); word("HIER !", "eclair", on.x - 110, on.y + 190, 170, 1100); cue("alarm"); await pause(350); const gap = Math.min(150, 2300 / rest.length); await Promise.all(rest.map((p, i) => land(on, "nuit", p, i, i * gap, () => { up(); if (seen % 9 === 0) void sink(Math.min(0.35, seen / 150)); }))); hit(on.x, on.y + 60); cue("thump"); void sink(0.4); for (const b of birds) void run(b.img, [{ transform: "none" }, { transform: "scale(1.1, 0.85)" }, { transform: "none" }], 500, { times: 2 }); word("MMMPF !", "splash", on.x - 20, on.y + 70, 180, 1100); await pause(900); }
    if (w.forgotten) {
      await pause(crowd ? 250 : 0); word("ET NOUS ?", "eclair", by.x - 30, by.y + 185, 190, 1200); cue("static"); const at = PERCHES(by.height), angry: HTMLImageElement[] = [];
      await Promise.all(at.slice(0, w.forgotten).map(([x, y], i) => land(by, "vexé", [x, y, 600 + i], i, i * 150).then(() => { const img = made.at(-1 - (w.forgotten - 1 - i))?.querySelector("img"); if (img) angry.push(img); })));
      cue("drum_snare"); for (const [i, img] of angry.entries()) void run(img, [{ rotate: "0deg" }, { rotate: i % 2 ? "24deg" : "-24deg" }, { rotate: "0deg" }], 190, { delay: (i * 60) % 190, times: 7 });
      await run(by.img, [{ rotate: "0deg" }, { rotate: "-5deg" }, { rotate: "5deg" }, { rotate: "0deg" }], 240, { times: 6 });
    }
    // Le compte est bon : les pigeons ont bien vu qui a les miettes. Ils l'emportent.
    if (w.ending === "right") { await pause(350); word("ROU ROU !", "splash", on.x - 120, on.y + 175, 190, 1100); cue("flow"); for (const b of birds) { void run(b.img, [{ transform: "scaleY(1)" }, { transform: "scaleY(0.55) translateY(-20%)" }, { transform: "scaleY(1)" }], 170, { times: 11 }); void run(b.el, [{ translate: "0 0" }, { translate: go(-8, 34), offset: 0.45 }, { translate: go(6, 66) }], 1800, { ease: "ease-in-out" }); } void run(on.img, [{ rotate: "0deg" }, { rotate: "7deg" }, { rotate: "-7deg" }, { rotate: "4deg" }], 1800); await run(on.el, [{ translate: "0 0" }, { translate: go(-8, 34), offset: 0.45 }, { translate: go(6, 66) }], 1800, { ease: "ease-in-out" }); }
  }

  // ── Les skateboards ──
  async function workshop(w: Extract<Show, { type: "montage" }>): Promise<void> {
    const rider = s.player(k.cast.on!), n = w.wheels.length, cols = n <= 5 ? n : Math.ceil(n / 2), step = Math.min(150, 420 / cols), q = Math.min(1, (step - 8) / 120), total = w.wheels.reduce((a, b) => a + b, 0) + w.spare, tick = counter(total);
    const boards = w.wheels.map((_, i) => { const row = Math.floor(i / cols), inRow = Math.min(cols, n - row * cols), x = ((i % cols) - (inRow - 1) / 2) * step, y = n > cols ? -128 - row * 36 : -148, deck = sprite("skateboard", "neutre", q), el = spot(x, y, 500 + row * 4, deck); el.style.transformOrigin = `${u(-26 * q)} 0`; return { el, x, y, deck, wheels: [] as HTMLElement[] }; });
    cue("drawer"); await Promise.all(boards.map((b, i) => run(b.el, [{ translate: go(0, 330) }, { translate: "0 0", offset: 0.7 }, { translate: go(0, 12), offset: 0.85 }, { translate: "0 0" }], 480, { delay: (i * 500) / n, ease: "ease-in" }).then(() => { dust(b.x, b.y, 2); cue("thump"); })));
    let seen = 0; const gap = Math.min(190, 2400 / Math.max(1, total)), r = 0.62 * q, jobs: Promise<void>[] = []; let at = 0;
    const fall = (el: HTMLElement, spin: HTMLElement, side: number) => { const delay = at++ * gap; void run(spin, [{ rotate: `${side * 500}deg` }, { rotate: "0deg" }], 620, { delay, ease: "ease-out" }); jobs.push(run(el, [{ translate: go(side * 30, 340) }, { translate: "0 0", offset: 0.62 }, { translate: go(side * 3, 20), offset: 0.8 }, { translate: "0 0" }], 620, { delay, ease: "ease-in" }).then(() => { tick(++seen); cue("block_snap"); })); };
    // Deux roues à gauche, puis deux à droite : s'il en manque, la planche penche du côté vide.
    for (const [i, b] of boards.entries()) for (let c = 0; c < w.wheels[i]!; c++) { const far = c % 2 === 1, img = sprite("roue", "neutre", r), el = h("div", { class: "denouement", style: { left: u((c < 2 ? -26 : 26) * q + (far ? 5 * q : 0)), top: u(far ? -5 * q : 0) } }, img); made.push(el); if (far) b.el.prepend(el); else b.el.append(el); b.wheels.push(el); fall(el, img, c % 2 ? 1 : -1); }
    const pile = Array.from({ length: w.spare }, (_, i) => { const x = rider.x - 42 + ((i * 37) % 120), y = rider.y - 6 - ((i * 23) % 44), img = sprite("roue", "neutre", 0.62), el = spot(x, y, 480 - Math.round(y + 100), img); fall(el, img, i % 2 ? 1 : -1); return { el, img, x }; });
    await Promise.all(jobs); await pause(200);
    const slump = (i: number) => { const c = w.wheels[i]!; return c === 4 ? 0 : c === 0 ? 0 : c === 3 ? 4 : 11; };
    await Promise.all(boards.map((b, i) => w.wheels[i] === 0 ? run(b.el, [{ translate: "0 0" }, { translate: go(0, -9 * q) }], 160, { ease: "ease-in" }) : slump(i) ? run(b.el, [{ rotate: "0deg" }, { rotate: `${slump(i) * 1.4}deg`, offset: 0.6 }, { rotate: `${slump(i)}deg` }], 260) : Promise.resolve()));
    if (w.ending === "more") {
      const dx = pile.length ? 34 : 0; await run(rider.el, [{ translate: "0 0" }, { translate: go(dx, 0) }], 350); word("ZWIIIP !", "eclair", rider.x - 60, rider.y + 150); cue("splash"); front(rider);
      void run(rider.img, [{ rotate: "0deg" }, { rotate: "-30deg", offset: 0.2 }, { rotate: "-170deg", offset: 0.6 }, { rotate: "-90deg" }], 900); for (const [i, p] of pile.entries()) void run(p.el, [{ translate: "0 0" }, { translate: go((i % 2 ? 1 : -1) * (40 + ((i * 53) % 150)), (i * 17) % 30) }], 1100, { ease: "ease-out", delay: 200 }), void run(p.img, [{ rotate: "0deg" }, { rotate: `${(i % 2 ? 1 : -1) * 600}deg` }], 1100, { ease: "ease-out", delay: 200 });
      await run(rider.el, [{ translate: go(dx, 0) }, { translate: go(dx + 20, 70), offset: 0.45 }, { translate: go(dx + 46, 6) }], 900, { ease: "ease-in" }); hit(rider.x + dx, rider.y + 20); cue("thump"); dust(rider.x + dx, rider.y, 4); await pause(700); return;
    }
    const bad = w.wheels.findIndex((c) => c < 4 && c > 0), lame = bad >= 0 ? bad : w.wheels.findIndex((c) => c === 0), deck = (b: (typeof boards)[number]) => b.y + 27 * q;
    const mount = async (p: Player, b: (typeof boards)[number], down = 0) => { front(p); b.el.classList.add("devant"); const X = b.x - p.x, Y = deck(b) - p.y - down; await run(p.el, [{ translate: "0 0" }, { translate: go(X / 2, Y / 2 + 60), offset: 0.5 }, { translate: go(X, Y) }], 480, { ease: "ease-in-out" }); cue("thump"); void run(p.img, [{ transform: "scale(1.15, 0.8)" }, { transform: "none" }], 180); return [X, Y] as const; };
    if (w.ending === "right") {
      // Tout roule : on sort d'un côté, on revient de l'autre, avec une figure au passage.
      const team = [rider, ...(boards.length > 1 ? [s.player(k.cast.others[0]!)] : [])];
      await Promise.all(team.map(async (p, i) => { const b = boards[i]!; await pause(i * 260); const [X, Y] = await mount(p, b); cue("gear"); word(i ? "YOUHOU !" : "VROUM !", i ? "splash" : "eclair", i ? -60 : 90, i ? 120 : 60, 170, 900); const path = (x: number, y: number): Frames => [{ translate: go(x, y), offset: 0 }, { translate: go(x - 24, y), offset: 0.1 }, { translate: go(x + 560, y), offset: 0.42, easing: "step-end" }, { translate: go(x - 560, y), offset: 0.421 }, { translate: go(x - 190, y), offset: 0.66 }, { translate: go(x - 90, y + 84), offset: 0.78 }, { translate: go(x - 20, y), offset: 0.9 }, { translate: go(x, y), offset: 1 }]; for (const q0 of b.wheels) void run(q0.querySelector("img")!, [{ rotate: "0deg" }, { rotate: "2600deg" }], 2300); void run(b.el, path(0, 0), 2300); void run(p.img, [[0, 0], [0.66, 0], [0.72, 90], [0.78, 180], [0.84, 270], [0.9, 360], [1, 360]].map(([t, a]) => ({ offset: t!, transform: `translateY(-50%) rotate(${a}deg) translateY(50%)` })), 2300); await run(p.el, path(X, Y), 2300); dust(b.x, b.y, 3); cue("thump"); }));
      fx(() => { const c = s.point(0, 20); scatter(s.air, c.x, c.y, 24, 240 * s.unit()); }); await pause(350); return;
    }
    // Il manque des roues : l'essai tourne court, et le distributeur de gadgets est juste derrière.
    const b = boards[Math.max(0, lame)]!, zero = w.wheels[Math.max(0, lame)] === 0, [X, Y] = await mount(rider, b, zero ? 9 * q : 0); await pause(300);
    if (zero) { void run(b.el, [{ translate: go(0, -9 * q) }, { translate: go(7, -9 * q) }, { translate: go(0, -9 * q) }], 130, { times: 6 }); cue("machine"); await run(rider.img, [{ rotate: "0deg" }, { rotate: "-10deg" }, { rotate: "8deg" }, { rotate: "0deg" }], 400, { times: 2 }); word("CRRRK...", "souffle", b.x, b.y + 150); await run(rider.img, [{ rotate: "0deg" }, { rotate: "18deg", offset: 0.5 }, { rotate: "88deg" }], 620, { ease: "ease-in" }); hit(b.x + 50, b.y + 20); cue("thump"); dust(b.x + 50, b.y, 4); await pause(700); return; }
    const tilt = slump(Math.max(0, lame)), roll = 74; cue("gear"); void run(b.el, [{ translate: "0 0", rotate: `${tilt}deg` }, { translate: go(roll * 0.5, 0), rotate: `${tilt - 7}deg`, offset: 0.5 }, { translate: go(roll, 0), rotate: `${tilt + 16}deg` }], 620, { ease: "ease-in" }); void run(rider.img, [{ rotate: "0deg" }, { rotate: "-14deg" }, { rotate: "16deg" }, { rotate: "-10deg" }, { rotate: "28deg" }], 620);
    await run(rider.el, [{ translate: go(X, Y) }, { translate: go(X + roll, Y) }], 620, { ease: "ease-in" }); const lost = b.wheels.at(-1); if (lost) { void run(lost, [{ translate: "0 0" }, { translate: go(-520, 0) }], 2200, { ease: "ease-out" }); void run(lost.querySelector("img")!, [{ rotate: "0deg" }, { rotate: "-1900deg" }], 2200, { ease: "ease-out" }); }
    word("OUAAAH !", "eclair", b.x + roll - 40, 110, 170, 800); cue("zap"); const mx = 104 - rider.x, high = 150 - rider.y; void run(rider.img, [{ rotate: "28deg" }, { rotate: "560deg" }], 720);
    await run(rider.el, [{ translate: go(X + roll, Y) }, { translate: go((X + roll + mx) / 2, high), offset: 0.5 }, { translate: go(mx, 62 - rider.y) }], 720, { ease: "ease-in-out" }); hit(104, 20); cue("splash"); word("BADABOUM !", "craquement", 20, 110, 210, 1100); await run(rider.el, [{ translate: go(mx, 62 - rider.y) }, { translate: go(mx, 62 - rider.y), offset: 0.3 }, { translate: go(mx, rider.height - 62 - rider.y) }], 800, { ease: "ease-in" });
    cue("thump"); await run(rider.img, [{ rotate: "560deg" }, { rotate: "530deg" }, { rotate: "550deg" }, { rotate: "540deg" }], 700);
  }

  // ── Le métro ──
  async function depart(w: Extract<Show, { type: "départ" }>): Promise<void> {
    const me = s.player(k.cast.who), train = s.player(k.cast.train!), door = k.door!, far = 700, ease = "cubic-bezier(0.6, 0, 0.9, 0.6)"; let gone = false;
    const shut = () => { train.img.src = propSprite("metro", "fermé").src; cue("door_close"); void run(train.img, [{ transform: "translateX(0)" }, { transform: "translateX(-0.6%)" }, { transform: "translateX(0.4%)" }, { transform: "translateX(0)" }], 200); };
    const leave = async (...along: [HTMLElement, number, number][]) => { word("TCHOU !", "eclair", 150, 300, 210, 1000); cue("drum_kick"); /* Sans animations, on garde l'image qui explique : le héros à la fenêtre, à la porte ou sur le pare-brise. */ if (s.calm && w.ending !== "less" && w.ending !== "none") return; await run(train.img, [{ transform: "translateY(0)" }, { transform: "translateY(-1.6%)" }, { transform: "translateY(0)" }], 130, { times: 4 }); cue("flow"); gone = true; for (const [el, x, y] of along) void run(el, [{ translate: go(x, y) }, { translate: go(x + far, y) }], 1500, { ease }); await run(train.el, [{ translate: "0 0" }, { translate: go(far, 0) }], 1500, { ease }); };
    if (w.ending === "right") {
      const X = door - me.x; void run(me.img, [{ transform: "none", opacity: 1 }, { transform: "scale(0.94)", opacity: 1, offset: 0.7 }, { transform: "scale(0.9)", opacity: 0 }], 520); await run(me.el, [{ translate: "0 0" }, { translate: go(X, 22) }], 520); shut(); await pause(350);
      // On le retrouve à la fenêtre, avec son goûter pas loin.
      const a = propSprite("metro", "fermé"), inside = h("img", { src: me.img.src, alt: "", style: { left: u(-4), top: u(4), width: me.img.style.width } }), glass = h("div", { class: "hublot", style: { left: u(a.x + 292), top: u(a.y + 47.5), width: u(37), height: u(42) } }, inside); made.push(glass); train.el.append(glass);
      await run(inside, [{ translate: "0 110%" }, { translate: "0 0" }], 260, { ease: "ease-out" }); cue("gesture_ok"); void run(inside, [{ rotate: "0deg" }, { rotate: "9deg" }, { rotate: "-9deg" }, { rotate: "0deg" }], 420, { times: 5 }); await pause(700); await leave(); return;
    }
    if (w.ending === "near") {
      const X = door - 30 - me.x; front(me); await run(me.el, [{ translate: "0 0" }, { translate: go(X, 4) }], 240, { ease: "ease-in" }); shut(); hit(door - 20, me.y + 60); word("BONG !", "craquement", door - 120, me.y + 150, 180); cue("thump"); await run(me.img, [{ transform: "none" }, { transform: "scale(0.35, 1.12)", offset: 0.25 }, { transform: "scale(0.62, 1.04)", offset: 0.6 }, { transform: "scale(0.5, 1.08)" }], 420); await pause(500);
      // Le nez coincé dans la porte, il part avec le train, les pieds à l'horizontale.
      void run(me.img, [{ rotate: "0deg", transform: "scale(0.5, 1.08)" }, { rotate: "0deg", transform: "scale(0.8, 1)", offset: 0.35 }, { rotate: "72deg", transform: "none" }], 1700); await leave([me.el, X, 4]); return;
    }
    if (w.ending === "more") {
      // Il a dépassé la porte : il est devant le train quand il démarre.
      shut(); await pause(350); const nose = 424 - me.x, high = 138 - me.y; front(me); word("POUËT !", "eclair", 250, 300, 180, 700); cue("alarm"); await pause(450); void run(me.img, [{ rotate: "0deg" }, { rotate: "-20deg" }], 260); await run(me.el, [{ translate: "0 0" }, { translate: go(nose, high) }], 260, { ease: "ease-in" }); hit(405, 190); word("SPLATCH !", "splash", 330, 260, 200); cue("splash"); void run(me.img, [{ transform: "none" }, { transform: "scale(0.35, 1.15)", offset: 0.3 }, { transform: "scale(0.62, 1.04)" }], 360); await pause(750); await leave([me.el, nose, high]); return;
    }
    shut(); await pause(450); const goes = leave(); await pause(900); if (gone) void run(me.img, [{ transform: "scaleX(1)" }, { transform: "scaleX(-1)" }, { transform: "scaleX(1)" }], 260, { times: 5 }); dust(me.x, me.y, 3); await goes;
    // Plus personne sur le quai. Enfin, presque.
    const bird = sprite("pigeon", "jour", 1, false), walker = spot(510, me.y - 26, 600, bird); cue("flap"); void run(bird, [{ transform: "translateY(0)" }, { transform: "translateY(-9%) rotate(-6deg)" }, { transform: "translateY(0)" }], 240, { times: 7 }); await run(walker, [{ translate: "0 0" }, { translate: go(me.x + 62 - 510, 0) }], 1650); word("ROU ?", "souffle", me.x + 90, me.y + 90, 130, 800); await pause(450);
  }

  // ── Le gag : une mise en scène écrite dans la banque ──
  async function gag(w: Extract<Show, { type: "gag" }>): Promise<void> {
    /** `dx`, `dy` : chemin fait depuis sa place. Le reste : la pose, qui dure. */
    interface Thing { el: HTMLElement; img: HTMLImageElement; x: number; y: number; h: number; dx: number; dy: number; sx: number; sy: number; r: number; up: number; face: number; id: string; prop: string | null }
    const things = new Map<string, Thing>(), SHOW = 60;
    const thing = (id: string): Thing => { let t = things.get(id); if (!t) { const p = s.player(id); if (!p.person) p.img.style.transformOrigin = "50% 100%"; t = { el: p.el, img: p.img, x: p.x, y: p.y, h: p.height, dx: 0, dy: 0, sx: 1, sy: 1, r: 0, up: 0, face: p.person ? p.face : 0, id, prop: null }; things.set(id, t); } return t; };
    const place = (q: string | readonly [number, number]): { x: number; y: number; h: number } => { if (typeof q !== "string") return { x: q[0], y: q[1], h: 0 }; const t = thing(q); return { x: t.x + t.dx, y: t.y + t.dy, h: t.h * Math.abs(t.sy) }; };
    const pose = (t: Thing, o: Partial<Pick<Thing, "sx" | "sy" | "r" | "up">> = {}): string => { const q = { ...t, ...o }; return `translateY(${q.up}%) rotate(${q.r}deg) scale(${q.sx}, ${q.sy})`; };
    const settle = (t: Thing, o: Partial<Pick<Thing, "sx" | "sy" | "r" | "up">>, ms: number, ease = "cubic-bezier(0.3, 1.7, 0.5, 1)"): Promise<void> => { const from = pose(t); Object.assign(t, o); return run(t.img, [{ transform: from }, { transform: pose(t) }], ms, { ease }); };
    const count = (n: number | string, per = 1): number => Math.max(0, Math.round((n === "dit" ? w.said ?? 0 : n === "juste" ? w.right ?? 0 : n === "réponse" ? w.answer ?? 0 : n === "tours" ? w.turns : Number(n)) * per)), named = (prop: string) => (prop === "cas" ? w.prop ?? "caisse" : prop);
    /** Le panneau affiche ce que le script a annoncé (ou gagné), jamais le nombre d'objets du décor. */
    const counted = (n: unknown): boolean => n === "dit" || n === "tours", meter = (by: unknown, total: number): ((shown: number, of: number) => void) => { if (!counted(by)) return () => {}; const t = counter(total); return (i, of) => t(Math.round((total * i) / of)); };
    const bodies: Record<string, (t: Thing, n: number) => Promise<void>> = {
      saute: (t, n) => run(t.img, [{ transform: pose(t) }, { transform: pose(t, { up: t.up - 42, sy: t.sy * 1.08 }), offset: 0.45 }, { transform: pose(t, { sy: t.sy * 0.78 }), offset: 0.9 }, { transform: pose(t) }], 460, { times: n || 2 }),
      tremble: (t, n) => run(t.img, [{ transform: pose(t, { r: t.r - 3 }) }, { transform: pose(t, { r: t.r + 3 }) }, { transform: pose(t, { r: t.r - 3 }) }], 90, { times: n || 10 }),
      secoue: (t, n) => run(t.img, [{ transform: pose(t) }, { transform: pose(t, { r: t.r - 16 }) }, { transform: pose(t, { r: t.r + 16 }) }, { transform: pose(t) }], 300, { times: n || 4 }),
      danse: (t, n) => run(t.img, [{ transform: pose(t, { r: t.r - 9 }) }, { transform: pose(t, { up: t.up - 12 }) }, { transform: pose(t, { r: t.r + 9 }) }, { transform: pose(t, { up: t.up - 12 }) }, { transform: pose(t, { r: t.r - 9 }) }], 620, { times: n || 3 }),
      tourne: (t, n) => run(t.img, [{ transform: pose(t) }, { transform: pose(t, { sx: -t.sx }) }, { transform: pose(t) }], 240, { times: n || 4 }),
      bat: (t, n) => run(t.img, [{ transform: pose(t) }, { transform: pose(t, { sy: t.sy * 0.6 }) }, { transform: pose(t) }], 160, { times: n || 8 }),
      pompe: async (t, n) => { await settle(t, { r: 82 }, 260, "ease-in"); const tick = meter("dit", n), total = Math.min(n, 40), each = Math.max(60, Math.min(260, 2600 / Math.max(1, total))); for (let i = 1; i <= total; i++) { if (over) return; await run(t.img, [{ transform: pose(t) }, { transform: pose(t, { r: 64 }) }, { transform: pose(t) }], each); tick(i, total); cue("step"); } },
      tombe: async (t) => { await settle(t, { r: t.r > 80 ? t.r : 88 }, 380, "ease-in"); const p = place([t.x + t.dx, t.y + t.dy]); cue("thump"); dust(p.x + 20, p.y, 3); },
      aplati: async (t) => { await settle(t, { sx: 1.45 * Math.sign(t.sx), sy: 0.16, r: 0, up: 0 }, 130, "ease-in"); cue("thump"); dust(t.x + t.dx, t.y + t.dy, 4); },
      gonfle: (t) => settle(t, { sx: t.sx * 1.5, sy: t.sy * 1.12 }, 420), énorme: (t) => settle(t, { sx: t.sx * 2.1, sy: t.sy * 2.1 }, 620), rapetisse: (t) => settle(t, { sx: t.sx * 0.42, sy: t.sy * 0.42 }, 520),
      "tête-en-bas": (t) => settle(t, { r: 180, up: -100 }, 420), penche: (t) => settle(t, { r: t.r + 24 }, 320), retourne: (t) => settle(t, { sx: -t.sx }, 160, "ease"), debout: (t) => settle(t, { r: 0, up: 0, sx: Math.sign(t.sx), sy: 1 }, 320),
      disparaît: (t) => run(t.el, [{ opacity: 1 }, { opacity: 0 }], 180),
      dort: async (t) => { const p = place([t.x + t.dx, t.y + t.dy]); void settle(t, { r: 14 }, 600, "ease"); word("Zzz...", "souffle", p.x + 30, p.y + t.h + 26, 120, 1500); await run(t.img, [{ transform: pose(t, { r: 14 }) }, { transform: pose(t, { r: 14, sy: 1.05 }) }, { transform: pose(t, { r: 14 }) }], 900, { times: 2 }); },
    };
    const act = async (a: Act): Promise<void> => {
      if (over) return;
      switch (a.do) {
        case "attend": return pause(a.ms);
        case "son": return cue(a.cue);
        case "fête": return fx(() => { const c = s.point((s.view.x_min + s.view.x_min + 480) / 2, s.view.y_max - 160); scatter(s.air, c.x, c.y, 28, 260 * s.unit()); });
        case "mot": { const p = place(a.at); word(a.text, a.style, p.x, p.y + (p.h ? p.h + 24 : 0), a.size ?? 180, 1050); return; }
        case "choc": { const p = place(a.at); hit(p.x, p.y + p.h * 0.5); cue("thump"); return; }
        case "poussière": { const p = place(a.at); dust(p.x, p.y, 4); return; }
        case "corps": { const t = thing(a.who); return bodies[a.how]!(t, a.times === undefined ? 0 : count(a.times)); }
        case "change": { const t = thing(a.who); if (t.prop) { const q = propSprite(t.prop, a.look); t.img.src = q.src; } else t.img.src = s.dress(a.who, a.look); cue("costume"); const p = place(a.who); dust(p.x, p.y + p.h * 0.4, 3); return; }
        case "va": {
          const t = thing(a.who), X = a.to ? a.to[0] - t.x : t.dx + (a.by?.[0] ?? 0), Y = a.to ? a.to[1] - t.y : t.dy + (a.by?.[1] ?? 0), far = Math.hypot(X - t.dx, Y - t.dy), from = [t.dx, t.dy] as const, ms = a.ms ?? (a.how === "fonce" ? Math.max(180, far * 1.1) : a.how === "bond" ? 560 : a.how === "vol" ? 900 : Math.min(1500, Math.max(350, far * 3.6))), up = Math.max(from[1], Y) + 70;
          const turn = a.how === "marche" && t.face && Math.abs(X - t.dx) > 4 ? Math.sign(X - t.dx) * t.face * Math.abs(t.sx) : t.sx; t.sx = turn; t.dx = X; t.dy = Y; const was = t.r; t.r += a.spin ?? 0;
          if (a.how === "marche") void run(t.img, [{ transform: pose(t, { r: t.r - 4 }) }, { transform: pose(t, { up: t.up - 5 }) }, { transform: pose(t, { r: t.r + 4 }) }, { transform: pose(t, { up: t.up - 5 }) }, { transform: pose(t, { r: t.r - 4 }) }], 360, { times: Math.max(1, Math.round(ms / 360)) }).then(() => run(t.img, [{ transform: pose(t) }, { transform: pose(t) }], 1)); else if (a.spin) void run(t.img, [{ transform: pose(t, { r: was }) }, { transform: pose(t) }], ms);
          return run(t.el, a.how === "bond" ? [{ translate: go(...from) }, { translate: go((from[0] + X) / 2, up), offset: 0.5, easing: "ease-in" }, { translate: go(X, Y) }] : [{ translate: go(...from) }, { translate: go(X, Y) }], ms, { ease: a.how === "fonce" ? "ease-in" : a.how === "bond" ? "ease-out" : a.how === "marche" ? "linear" : "ease-in-out" });
        }
        case "pose": {
          const q = (a.size ?? 1) * (a.ratio && w.right ? Math.max(0.3, Math.min(2.3, (w.said ?? 0) / w.right)) : 1), prop = named(a.prop), m = propSprite(prop, lookOf(prop, a.look)), img = sprite(prop, lookOf(prop, a.look), q, !!a.flip), el = spot(a.at[0], a.at[1], a.behind ? 90 : 620, img), t: Thing = { el, img, x: a.at[0], y: a.at[1], h: -m.y * q, dx: 0, dy: 0, sx: 1, sy: 1, r: 0, up: 0, face: 0, id: a.name, prop }; things.set(a.name, t);
          const from = a.from ?? "haut"; if (from === "rien") { cue("block_snap"); return run(img, [{ transform: "scale(0)" }, { transform: "scale(1.2)", offset: 0.7 }, { transform: "scale(1)" }], 260); }
          if (from === "haut") { await run(el, [{ translate: go(0, 380) }, { translate: "0 0" }], 430, { ease: "ease-in" }); cue("thump"); dust(t.x, t.y, 3); return run(img, [{ transform: "scale(1.2, 0.7)" }, { transform: "scale(0.94, 1.08)" }, { transform: "scale(1)" }], 220); }
          return run(el, [{ translate: from === "bas" ? go(0, -260) : go(from === "gauche" ? -520 : 520, 0) }, { translate: "0 0" }], 620, { ease: "ease-out" });
        }
        case "pluie": {
          const total = count(a.n, a.per), n = Math.min(SHOW, total), on = place(a.on), prop = named(a.prop), look = lookOf(prop, a.look), m = propSprite(prop, look), q = a.size ?? 1, tick = meter(a.n, total), wide = a.wide ?? 120, cols = Math.max(2, Math.ceil(wide / (m.w * q * 0.62))), few = n <= 6, gap = Math.min(230, 2100 / Math.max(1, n)); let seen = 0, row = 0, col = 0;
          if (n === 0) { await pause(300); return; }
          await Promise.all(Array.from({ length: n }, (_, i) => {
            let x: number, y: number; if (few) { x = (i % 2 ? 1 : -1) * (36 + Math.floor(i / 2) * m.w * q * 0.72); y = -6 - (i % 3) * 4; } else { const here = Math.max(1, cols - row); x = (col - (here - 1) / 2) * m.w * q * 0.62 + ((i * 37) % 9) - 4; y = -16 + row * m.h * q * 0.42; if (++col >= here) { col = 0; row = here <= 2 ? 0 : row + 1; } }
            const img = sprite(prop, look, q), el = spot(on.x + x, on.y + y, few ? 610 + i : 640 + i, img), delay = i * gap, tilt = ((i * 47) % 50) - 25; void run(img, [{ rotate: `${tilt * 9}deg` }, { rotate: `${tilt}deg` }], 560, { delay, ease: "ease-out" });
            return run(el, [{ translate: go(tilt, 400) }, { translate: "0 0", offset: 0.72, easing: "ease-out" }, { translate: go(0, 14), offset: 0.86, easing: "ease-in" }, { translate: "0 0" }], 560, { delay, ease: "ease-in" }).then(() => { tick(++seen, n); cue("block_snap"); });
          })); return;
        }
        case "lance": {
          const total = count(a.n), n = Math.min(40, total), A = place(a.from), B = place(a.to), prop = named(a.prop), look = lookOf(prop, a.look), q = a.size ?? 1, tick = meter(a.n, total), gap = Math.min(240, 1900 / Math.max(1, n)), y0 = A.y + A.h * 0.55; let seen = 0;
          await Promise.all(Array.from({ length: n }, (_, i) => {
            const spread = a.gone ? 0 : (((i * 41) % 90) - 45) * Math.min(1, n / 6), x1 = B.x + spread, y1 = B.y + (a.gone ? B.h * 0.5 : -4 + ((i * 7) % 12)), img = sprite(prop, look, q), el = spot(A.x, y0, 650 + i, img), delay = i * gap; void run(img, [{ rotate: "0deg" }, { rotate: `${(x1 > A.x ? 1 : -1) * (360 + ((i * 31) % 40))}deg` }], 620, { delay });
            return run(el, [{ translate: "0 0", opacity: 0 }, { translate: "0 0", opacity: 1, offset: 0.02, easing: "ease-out" }, { translate: go((x1 - A.x) / 2, Math.max(y1 - y0, 0) + 80), offset: 0.5, easing: "ease-in" }, { translate: go(x1 - A.x, y1 - y0), opacity: 1, offset: 0.98 }, { translate: go(x1 - A.x, y1 - y0), opacity: a.gone ? 0 : 1 }], 620, { delay }).then(() => { tick(++seen, n); cue("block_snap"); });
          })); return;
        }
      }
    };
    if (w.said !== null && !w.acts.flat().some((a) => counted("n" in a ? a.n : "times" in a ? a.times : null))) counter(w.said)(w.said);
    for (const step of w.acts) { if (over) return; await ("do" in step ? act(step) : Promise.all(step.map(act)).then(() => {})); }
    await pause(450);
  }

  let finish = () => {}; const done = new Promise<void>((r) => { finish = r; }); s.stage.classList.add("en-gag"); s.stage.addEventListener("pointerdown", skip);
  const end = () => { s.stage.removeEventListener("pointerdown", skip); finish(); };
  void (k.show.type === "nuée" ? swarm(k.show) : k.show.type === "montage" ? workshop(k.show) : k.show.type === "gag" ? gag(k.show) : depart(k.show)).then(() => (over ? undefined : new Promise<void>((r) => setTimeout(r, fast ? 1100 : 350)))).then(end, (e) => { console.error(e); end(); });
  return { done, stop: () => { if (over) return; over = true; for (const a of running) a.cancel(); for (const w of [...waits]) w(); for (const x of made) x.remove(); for (const x of freed) x.classList.remove("devant"); s.stage.classList.remove("en-gag"); end(); } };
}
