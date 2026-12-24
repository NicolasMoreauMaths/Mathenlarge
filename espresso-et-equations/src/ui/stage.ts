// La salle du café, dessinée sur un canvas à partir des images de images/salle et images/gens (fabriquées dans atelier/).
// Aucune règle du jeu ici : l'animation raconte le bilan que le moteur a déjà calculé.
import scene from "./salle.json" with { type: "json" };
import { createRng } from "../engine/rng.ts";
import type { DayReport } from "../schemas/index.ts";
import { reducedMotion } from "./dom.ts";

const FW = 150, FH = 270, STEPS = 8, SEAT_W = 220, GUESTS = ["nora", "hugo", "lea", "malik", "ines", "tom", "gaspard", "odette", "claire", "victor"], STAFF = ["serveuse", "renfort"];
/** La partie de l'image réellement occupée par la salle et le trottoir */
const FRAME = [28, 28, 1644, 1272] as const;
type Pt = [number, number];
type LayerName = keyof typeof scene.layers;
/** Les places de la file : devant la caisse, puis en remontant vers la porte */
const QUEUE: Pt[] = [[3.4, 3.8], [3.4, 3.12], [3.4, 2.44], [3.62, 1.9], [4.3, 1.9], [4.98, 1.9], [5.66, 1.9], [6.34, 1.9], [7.02, 1.9]];
const DOOR: Pt = [8.6, 1.9], OUT: Pt = [9.1, 2.45];
const SEATS = scene.tables.flatMap(([x, y], k) => [{ table: k, x: x!, y: y! + 0.6, flip: false }, { table: k, x: x! - 0.6, y: y!, flip: true }]);
const FX: Record<string, "rain" | "snow" | "sun"> = { pluie: "rain", coup_de_froid: "snow", grand_soleil: "sun" };

type Outcome = { item: string | null; price: number; lost: "stock" | "menu" | "queue" | null };
type Guest = { who: string; x: number; y: number; path: Pt[]; row: 0 | 1 | 2; flip: boolean; step: number; walking: boolean; mode: "arrive" | "queue" | "sit" | "leave"; wait: number; out: Outcome; told: boolean; seat: number; bubble: { icon: string; bad: boolean; age: number } | null; speed: number };
type Float = { text: string; x: number; y: number; age: number; good: boolean };
export type Tick = { revenue: number; sold: number; lost: number; slot: number; progress: number };
export type Look = { upgrades: readonly string[]; events: readonly string[]; mood: "day" | "evening"; crowd: boolean };

export function createStage(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d")!, images = new Map<string, HTMLImageElement>(), rng = createRng("salle", "decor");
  let look: Look = { upgrades: [], events: [], mood: "day", crowd: false }, view = { k: 1, dx: 0, dy: 0 }, raf = 0, last = 0, clock = 0, dusk = 0;
  let guests: Guest[] = [], floats: Float[] = [], taken = new Set<number>(), nextWalker = 1, steam: { x: number; y: number; age: number; r: number }[] = [], still = false;
  const staff = STAFF.map((who, i) => ({ who, x: i ? 4.7 : 3.4, goal: i ? 4.7 : 3.4, wait: 1 + i, step: 0 }));
  let day: null | { queue: { at: number; slot: number; out: Outcome; show: boolean }[]; t: number; length: number; speed: number; tick: Tick; slotEnds: number[]; onTick: (t: Tick) => void; onEvent: (kind: "sale" | "lost" | "enter") => void; done: () => void } = null;

  const load = (path: string) => new Promise<void>((ok) => { if (images.has(path)) return ok(); const im = new Image(); im.onload = () => { images.set(path, im); ok(); }; im.onerror = () => ok(); im.src = path; });
  const loading = Promise.all([...Object.keys(scene.layers).map((n) => load(`images/salle/${n}.webp`)), ...[...GUESTS, ...STAFF].map((n) => load(`images/gens/${n}.webp`))]).then(() => { draw(); });
  const at = (x: number, y: number, z = 0): Pt => [0, 1].map((i) => scene.origin[i]! + x * scene.x[i]! + y * scene.y[i]! + z * scene.z[i]!) as Pt;

  function resize() {
    const w = canvas.clientWidth, hgt = canvas.clientHeight, dpr = Math.min(2, devicePixelRatio || 1);
    if (!w || !hgt) return;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(hgt * dpr);
    const [x0, y0, x1, y1] = FRAME, k = Math.min((w - 16) / (x1 - x0), (hgt - 12) / (y1 - y0));
    view = { k: k * dpr, dx: (w / 2 - ((x0 + x1) / 2) * k) * dpr, dy: (hgt / 2 - ((y0 + y1) / 2) * k) * dpr };
    canvas.dispatchEvent(new CustomEvent("stage-resize")); draw();
  }
  /** Où tombe un point de la salle, en pixels de la page, par rapport au coin du canvas */
  const locate = (x: number, y: number, z = 0): Pt => { const [a, b] = at(x, y, z), dpr = canvas.width / (canvas.clientWidth || 1); return [(a * view.k + view.dx) / dpr, (b * view.k + view.dy) / dpr]; };

  // ─── Dessin ───
  function layer(name: LayerName) { const im = images.get(`images/salle/${name}.webp`), b = scene.layers[name]; if (im) ctx.drawImage(im, b[0]!, b[1]!); }
  function person(who: string, x: number, y: number, row: number, col: number, flip: boolean, shadow = true) {
    const im = images.get(`images/gens/${who}.webp`), [px, py] = at(x, y);
    if (shadow) { ctx.fillStyle = "rgba(43,24,14,.22)"; ctx.beginPath(); ctx.ellipse(px, py, 30, 14, 0, 0, 7); ctx.fill(); }
    if (!im) return;
    ctx.save(); ctx.translate(px, py); if (flip) ctx.scale(-1, 1); const w = col > STEPS ? SEAT_W : FW; ctx.drawImage(im, col * FW, row * FH, w, FH, -FW / 2, -FH * 0.9, w, FH); ctx.restore();
  }
  const guest = (g: Guest) => person(g.who, g.x, g.y, g.mode === "sit" && !g.path.length ? 1 : g.row, g.mode === "sit" && !g.path.length ? STEPS + 1 : g.walking ? 1 + (Math.floor(g.step) % STEPS) : 0, g.flip, !(g.mode === "sit" && !g.path.length));
  function draw() {
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, canvas.width, canvas.height); ctx.setTransform(view.k, 0, 0, view.k, view.dx, view.dy); ctx.imageSmoothingQuality = "high";
    const has = (id: string) => look.upgrades.includes(id), on = (id: string) => look.events.includes(id);
    layer("fond"); if (has("isolation")) layer("am-isolation");
    for (const [i, p] of staff.entries()) if (!i || has("renfort")) { const moving = Math.abs(p.goal - p.x) > 0.02; person(p.who, p.x, 5.62, moving && p.goal < p.x ? 0 : 1, moving ? 1 + (Math.floor(p.step) % STEPS) : 0, moving && p.goal > p.x); }
    layer(has("machine_rapide") ? "comptoir-rapide" : "comptoir"); if (has("vitrine_froide")) layer("am-vitrine_froide"); if (has("carte_fidelite")) layer("am-carte_fidelite");
    for (const c of steam) { ctx.fillStyle = `rgba(255,250,240,${0.26 * (1 - c.age)})`; ctx.beginPath(); ctx.arc(c.x + Math.sin(c.age * 5 + c.r) * 5, c.y - c.age * 70, c.r * (0.6 + c.age), 0, 7); ctx.fill(); }
    const inside: { z: number; go: () => void }[] = [];
    scene.tables.forEach(([x, y], k) => {
      inside.push({ z: x! - y!, go: () => layer(`table${k}` as LayerName) }, { z: x! - y! - 0.62, go: () => layer(`chaise${k}n` as LayerName) }, { z: x! - 0.62 - y!, go: () => layer(`chaise${k}o` as LayerName) });
    });
    for (const g of guests) if (g.x < 8.05) inside.push({ z: g.mode === "sit" && !g.path.length ? scene.tables[SEATS[g.seat]!.table]![0]! - scene.tables[SEATS[g.seat]!.table]![1]! - 0.3 : g.x - g.y, go: () => guest(g) });
    for (const i of inside.sort((a, b) => a.z - b.z)) i.go();
    layer("facade"); if (on("fete_ecole")) layer("ev-fete_ecole");
    const outside: { z: number; go: () => void }[] = [{ z: 10.15 - 3.95, go: () => layer("reverbere") }, { z: 9.55 - 1.15, go: () => layer("chevalet") }];
    if (has("enseigne")) outside.push({ z: 9.15 - 5.95, go: () => layer("am-enseigne") });
    if (on("travaux_rue")) outside.push({ z: 9.6 - 3.6, go: () => layer("ev-travaux_rue") });
    for (const g of guests) if (g.x >= 8.05) outside.push({ z: g.x - g.y, go: () => guest(g) });
    for (const i of outside.sort((a, b) => a.z - b.z)) i.go();
    weather(); evening(); bubbles();
  }
  function street() { ctx.beginPath(); ([[8.15, -0.1, 0], [10.6, -0.1, 0], [10.6, 6.6, 0], [10.6, 6.6, 3.2], [8.15, 6.6, 3.2], [8.15, -0.1, 3.2]] as const).forEach(([x, y, z], i) => { const [a, b] = at(x, y, z); if (i) ctx.lineTo(a, b); else ctx.moveTo(a, b); }); ctx.closePath(); }
  function weather() {
    for (const kind of new Set(look.events.map((e) => FX[e]))) {
      if (!kind) continue;
      ctx.save(); street();
      if (kind === "sun") { const [x, y] = at(9.4, 3, 0), g = ctx.createRadialGradient(x, y, 20, x, y, 620); g.addColorStop(0, "rgba(255,221,140,.5)"); g.addColorStop(1, "rgba(255,221,140,0)"); ctx.globalCompositeOperation = "soft-light"; ctx.fillStyle = g; ctx.fill(); ctx.restore(); continue; }
      ctx.clip(); ctx.fillStyle = kind === "rain" ? "rgba(60,85,115,.3)" : "rgba(235,245,252,.5)"; ctx.beginPath(); ([[8.15, -0.1], [10.6, -0.1], [10.6, 6.6], [8.15, 6.6]] as const).forEach(([x, y]) => ctx.lineTo(...at(x, y, 0.02))); ctx.fill(); // le trottoir mouillé, ou blanc de givre
      const [x0, y1] = [at(8, -0.1)[0] - 30, at(10.6, 0)[1] + 40], x1 = at(10.6, 6.6)[0] + 40, r = createRng("meteo", kind), n = kind === "rain" ? 130 : 90, t = still ? 0.4 : clock;
      ctx.strokeStyle = "rgba(225,238,248,.6)"; ctx.fillStyle = "rgba(255,255,255,.9)"; ctx.lineWidth = 2; ctx.beginPath();
      for (let i = 0; i < n; i++) {
        const x = x0 + r() * (x1 - x0), v = kind === "rain" ? 900 + r() * 300 : 70 + r() * 50, y = (r() * 1100 + t * v) % 1100 + y1 - 1100;
        if (kind === "rain") { ctx.moveTo(x, y); ctx.lineTo(x - 4, y + 22); } else { ctx.moveTo(x, y); ctx.arc(x + Math.sin(t + i) * 14, y, 2 + r() * 2.4, 0, 7); }
      }
      if (kind === "rain") ctx.stroke(); else ctx.fill();
      ctx.restore();
    }
  }
  /** Le soir : tout bleuit, sauf la lumière des lampes. On assombrit seulement ce qui est déjà dessiné. */
  function evening() {
    if (dusk < 0.01) return;
    ctx.save(); ctx.globalCompositeOperation = "source-atop"; ctx.fillStyle = `rgba(38,34,74,${0.46 * dusk})`; ctx.fillRect(-300, -300, scene.w + 600, scene.h + 600);
    ctx.globalCompositeOperation = "source-atop";
    for (const [x, y, z, r, a] of [[2.1, 4.6, 1.5, 330, 0.34], [3.9, 4.6, 1.5, 330, 0.34], [5.7, 4.6, 1.5, 330, 0.34], [10.15, 3.95, 2.8, 260, 0.42], [1.5, 2.4, 0.8, 300, 0.2]] as const) {
      const [a0, b0] = at(x, y, z), g = ctx.createRadialGradient(a0, b0, 4, a0, b0, r); g.addColorStop(0, `rgba(255,196,110,${a * dusk * 1.5})`); g.addColorStop(1, "rgba(255,196,110,0)"); ctx.fillStyle = g; ctx.fillRect(a0 - r, b0 - r, 2 * r, 2 * r);
    }
    ctx.restore();
  }
  function bubbles() {
    const small = Math.max(1, 0.62 / (view.k / Math.min(2, devicePixelRatio || 1)));
    for (const g of guests) if (g.bubble) {
      const [x, y0] = at(g.x, g.y, 2.05), pop = Math.min(1, g.bubble.age * 6), im = images.get(`images/objets/${g.bubble.icon}.webp`), r = 38 * pop * Math.min(1.5, small), y = y0 - r * 0.6;
      ctx.fillStyle = "#fffaf0"; ctx.strokeStyle = g.bubble.bad ? "#a83e22" : "#54705a"; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, y, r, 0.5 * Math.PI + 0.3, 2.5 * Math.PI - 0.3); ctx.lineTo(x, y + r * 1.35); ctx.closePath(); ctx.fill(); ctx.stroke();
      if (im) ctx.drawImage(im, x - r * 0.72, y - r * 0.72, r * 1.44, r * 1.44);
      if (g.bubble.bad && g.out.lost !== "queue") { ctx.beginPath(); ctx.moveTo(x - r * 0.62, y + r * 0.62); ctx.lineTo(x + r * 0.62, y - r * 0.62); ctx.lineWidth = 6; ctx.stroke(); }
    }
    ctx.textAlign = "center"; ctx.lineJoin = "round";
    for (const f of floats) { const a = Math.min(1, (1 - f.age) * 2.2); ctx.font = `${Math.round(34 * Math.min(1.5, small))}px Caprasimo, serif`; ctx.globalAlpha = a; ctx.lineWidth = 8; ctx.strokeStyle = "#fffaf0"; ctx.fillStyle = f.good ? "#3f6b3c" : "#a83e22"; ctx.strokeText(f.text, f.x, f.y - f.age * 80); ctx.fillText(f.text, f.x, f.y - f.age * 80); ctx.globalAlpha = 1; }
  }

  // ─── Mouvement ───
  const PRICE = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" });
  function spawn(out: Outcome, passer = false) {
    const free = GUESTS.filter((w) => !guests.some((g) => g.who === w)), who = (free.length ? free : GUESTS)[Math.floor(rng() * (free.length || GUESTS.length))]!, far = rng() < 0.6, y = far ? 6.3 : -0.1;
    const g: Guest = { who, x: 9.25 + rng() * 0.5, y, path: [], row: far ? 1 : 0, flip: !far, step: rng() * 8, walking: true, mode: "arrive", wait: 0, out, told: false, seat: -1, bubble: null, speed: 2.3 + rng() * 0.4 };
    g.path = passer ? [[g.x, far ? -0.3 : 6.5]] : [[g.x, DOOR[1]], [DOOR[0] - 0.9, DOOR[1]]];
    if (passer) g.mode = "leave";
    guests.push(g); return g;
  }
  function tell(g: Guest) {
    if (g.told) return;
    g.told = true;
    const { item, price, lost } = g.out, d = day;
    if (d) { if (lost) d.tick.lost++; else { d.tick.sold++; d.tick.revenue += price; } d.onEvent(lost ? "lost" : "sale"); }
    if (lost) g.bubble = { icon: lost === "queue" ? "attente" : item ?? "alerte", bad: true, age: 0 };
    else if (price) { const [x, y] = at(3.4, 4.7, 1.7); floats.push({ text: "+" + PRICE.format(price), x: x + (rng() - 0.5) * 40, y, age: 0, good: true }); }
  }
  function leave(g: Guest) {
    g.mode = "leave"; const north = rng() < 0.6, x = g.x, y = g.y;
    g.path = [...(x < 2.9 ? [[x, 2.58], [7.3, 2.58]] as Pt[] : y > 2.7 ? [[Math.max(x, 7.25), y], [Math.max(x, 7.25), OUT[1]]] as Pt[] : [[x, OUT[1]]] as Pt[]), [OUT[0], OUT[1]], [OUT[0], north ? 6.6 : -0.4]];
  }
  function sit(g: Guest) {
    if (day && taken.size >= 4) return false; // il faut garder du monde pour la file
    const seat = SEATS.findIndex((_, i) => !taken.has(i) && rng() < 0.6); if (seat < 0) return false;
    const c = SEATS[seat]!; taken.add(seat); g.seat = seat; g.mode = "sit"; g.wait = day ? 4 + rng() * 3 : 14 + rng() * 20;
    g.path = c.y > 3 ? (c.flip ? [[2.7, g.y], [2.7, 4.05], [c.x, 4.05], [c.x, c.y]] : [[2.7, g.y], [2.7, c.y], [c.x, c.y]]) : c.x < 3 ? [[2.7, g.y], [2.7, 2.58], [c.x, 2.58], [c.x, c.y]] : [[4.6, g.y], [4.6, c.flip ? c.y : 1.62], [c.x, c.flip ? c.y : 1.62], [c.x, c.y]];
    return true;
  }
  function move(g: Guest, dt: number) {
    const goal = g.path[0]; g.walking = !!goal;
    if (!goal) return;
    const [dx, dy] = [goal[0] - g.x, goal[1] - g.y], dist = Math.abs(dx) + Math.abs(dy), step = g.speed * dt * (day ? 1.35 : 1);
    if (dist <= step) { [g.x, g.y] = goal; g.path.shift(); return; }
    const alongX = Math.abs(dx) > 0.01; g.step += dt * g.speed * 5.2;
    if (alongX) g.x += Math.sign(dx) * Math.min(step, Math.abs(dx)); else g.y += Math.sign(dy) * Math.min(step, Math.abs(dy));
    const cup = g.told && !g.out.lost;
    [g.row, g.flip] = alongX ? (dx < 0 ? [0, false] : [cup ? 2 : 1, true]) : dy > 0 ? [0, true] : [cup ? 2 : 1, false];
  }
  function update(dt: number) {
    const fast = day ? day.speed : 1, d = dt * fast, line = guests.filter((g) => g.mode === "queue");
    clock += dt; dusk += Math.sign((look.mood === "evening" ? 1 : 0) - dusk) * Math.min(dt * 0.9, Math.abs((look.mood === "evening" ? 1 : 0) - dusk));
    if (day) {
      day.t += d; const T = day.t / day.length;
      while (day.queue.length && day.queue[0]!.at <= day.t) {
        const c = day.queue.shift()!;
        if (c.show && guests.length < GUESTS.length) { spawn(c.out); // jamais deux fois la même personne dans la salle
          day.onEvent("enter"); } else { const { lost, price } = c.out; if (lost) day.tick.lost++; else { day.tick.sold++; day.tick.revenue += price; } }
      }
      day.tick.progress = Math.min(1, T); day.tick.slot = Math.max(0, day.slotEnds.findIndex((e) => day!.t <= e)); if (day.t > day.slotEnds.at(-1)!) day.tick.slot = day.slotEnds.length - 1;
      day.onTick(day.tick);
      if (!day.queue.length && day.t > day.length && (guests.every((g) => g.told) || day.t > day.length + 14)) finish();
    } else if ((nextWalker -= dt) < 0) { // la vie du quartier, entre deux journées
      nextWalker = look.crowd ? 1.6 + rng() * 1.8 : 4 + rng() * 5;
      if (guests.length < 9) spawn({ item: "cafe_au_lait", price: 0, lost: null }, !look.crowd || rng() < 0.25);
    }
    line.sort((a, b) => a.wait - b.wait);
    for (const g of guests) {
      move(g, d); if (g.bubble) { g.bubble.age += d; if (g.bubble.age > 2.4) g.bubble = null; }
      if (g.path.length) continue;
      if (g.mode === "arrive") {
        if (g.out.lost === "queue") { tell(g); leave(g); } else if (line.length >= QUEUE.length) { if (g.wait === 0) g.wait = clock; } else { g.mode = "queue"; g.wait = clock; line.push(g); }
      } else if (g.mode === "sit" && (g.wait -= d) < 0) { taken.delete(g.seat); g.seat = -1; leave(g); }
      else if (g.mode === "sit") { g.row = 1; g.flip = SEATS[g.seat]!.flip; }
    }
    line.forEach((g, i) => {
      const goal = QUEUE[Math.min(i, QUEUE.length - 1)]!;
      if (g.path.at(-1) === goal) return; // déjà en chemin vers sa place
      if (Math.abs(g.x - goal[0]) + Math.abs(g.y - goal[1]) > 0.03) g.path = goal[0] <= 3.4 && g.y < goal[1] ? [[3.4, g.y], goal] : g.y !== goal[1] && g.x > goal[0] ? [[g.x, goal[1]], goal] : [goal];
      else if (!g.path.length) { g.row = 0; g.flip = goal[0] <= 3.5; if (i === 0 && (serving += d) > 0.22) { serving = 0; tell(g); if (g.out.lost || !sit(g)) { leave(g); } } }
    });
    guests = guests.filter((g) => !(g.mode === "leave" && !g.path.length));
    floats = floats.filter((f) => (f.age += dt * 0.8) < 1);
    for (const p of staff) { const gap = p.goal - p.x; if (Math.abs(gap) > 0.02) { p.x += Math.sign(gap) * Math.min(Math.abs(gap), 1.5 * d); p.step += d * 8; } else if ((p.wait -= d) < 0) { const spots = p.who === "serveuse" ? [3.4, 5.5, 3.4, 4.4] : [4.7, 2.2, 5.9]; p.goal = spots[Math.floor(rng() * spots.length)]!; p.wait = 1 + rng() * (day ? 1 : 3); } }
    if (rng() < dt * 7) { const [x, y] = at(5.55, 4.75, 2); steam.push({ x: x + (rng() - 0.5) * 60, y, age: 0, r: 9 + rng() * 9 }); }
    steam = steam.filter((c) => (c.age += dt * 0.7) < 1);
  }
  let serving = 0;
  function frame(now: number) { raf = requestAnimationFrame(frame); const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; if (document.hidden || !canvas.clientWidth) return; update(dt); draw(); }
  function finish() { const d = day; if (!d) return; day = null; empty(); d.done(); }
  /** Plus de service : ceux qui sont encore dans la file ou à la porte s'en vont */
  const empty = () => { for (const g of guests) if (g.mode === "queue" || g.mode === "arrive") { g.told = true; g.bubble = null; leave(g); } };

  /** Raconte une journée. Un client sur `k` est montré quand il y a trop de monde ; les compteurs, eux, comptent tout le monde. */
  function play(report: DayReport, speed: number, onTick: (t: Tick) => void, onEvent: (kind: "sale" | "lost" | "enter") => void): Promise<void> {
    guests = guests.filter((g) => g.mode === "sit"); floats = [];
    const r = createRng(`jour-${report.day}`, `${report.customers}`), length = Math.min(38, 15 + report.customers * 0.14), each = length / report.slots.length, list: { at: number; slot: number; out: Outcome; show: boolean }[] = [];
    report.slots.forEach((slot, i) => {
      const outs: Outcome[] = Object.entries(slot.sold).flatMap(([item, n]) => Array.from({ length: n }, () => ({ item, price: report.items[item]!.price, lost: null })));
      const short = Object.entries(report.items).filter(([, x]) => x.wanted > x.sold).map(([id]) => id), pickItem = () => short[Math.floor(r() * short.length)] ?? null;
      for (let n = 0; n < slot.lost_stock; n++) outs.push({ item: pickItem(), price: 0, lost: "stock" });
      for (let n = 0; n < slot.lost_menu; n++) outs.push({ item: Object.entries(report.items).find(([, x]) => !x.on_menu)?.[0] ?? null, price: 0, lost: "menu" });
      for (let n = 0; n < slot.lost_queue; n++) outs.push({ item: null, price: 0, lost: "queue" });
      for (let j = outs.length - 1; j > 0; j--) { const k = Math.floor(r() * (j + 1)); [outs[j], outs[k]] = [outs[k]!, outs[j]!]; }
      outs.forEach((out, j) => list.push({ at: each * (i + (j + r() * 0.6) / outs.length), slot: i, out, show: false }));
    });
    list.sort((a, b) => a.at - b.at);
    let shown = -9; for (const c of list) if (c.at - shown >= 0.62) { c.show = true; shown = c.at; }
    return new Promise((done) => { day = { queue: list, t: -0.6, length, speed, tick: { revenue: 0, sold: 0, lost: 0, slot: 0, progress: 0 }, slotEnds: report.slots.map((_, i) => each * (i + 1)), onTick, onEvent, done }; });
  }
  const preloadIcons = (names: readonly string[]) => names.forEach((n) => void load(`images/objets/${n}.webp`));
  addEventListener("resize", resize); new ResizeObserver(resize).observe(canvas);
  still = reducedMotion();
  return {
    loading, resize, locate, play, preloadIcons,
    start() { cancelAnimationFrame(raf); last = performance.now(); raf = requestAnimationFrame(frame); },
    set(next: Partial<Look>) { const before = look; look = { ...look, ...next }; if (before.crowd && !look.crowd) empty(); },
    /** Le café se vide (changement de partie) */
    clear() { guests = []; taken.clear(); floats = []; day = null; },
    speed(n: number) { if (day) day.speed = n; },
    skip: finish,
    playing: () => !!day,
    counters: () => day?.tick ?? null,
  };
}
export type Stage = ReturnType<typeof createStage>;
