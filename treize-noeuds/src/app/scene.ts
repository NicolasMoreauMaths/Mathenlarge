// Le dessin du monde : décor, roche, corde, renards, lumières, brouillard. Un pixel du moteur vaut deux pixels d'image.
import type { Section, Zone } from "../schemas/world.ts";
import { METRE } from "../schemas/common.ts";
import { target } from "../engine/physics.ts";
import type { Placed } from "../engine/world.ts";
import type { Ring, State, World } from "../engine/types.ts";
import { backdrop, type Ctx, dice, frames, mix, nine, sheet, sizeOf, sprite, tileAt, view, weather, write, Z } from "./art.ts";
import type { Fx } from "./fx.ts";

const CHUNK = 16, SIDE = CHUNK * 16;
export type Pose = { x: number; y: number; name: string; k: number; face: 1 | -1 };
type Light = { x: number; y: number; r: number; color: string; a: number };
type Prop = { x: number; y: number; w: number; image: string; k: number; flip: boolean };
export type Aim = { ring: Ring; len: number; which: number; /** 0 à 1 : la corde part, puis retombe. */ miss: number; show: "cercle" | "carreaux" | "nombres" | "anneau" };
export type Look = {
  s: State; clock: number; fires: Set<string>; flies: Set<number>; aim: Aim | null; near: Ring | null;
  /** Longueur trop grande, montrée un instant après la chute. */ ghost: { x: number; y: number; r: number; t: number } | null;
  /** Triangle allumé quand l'anneau est pris. */ proof: { ring: Ring; t: number } | null;
  throwing: number; blink: number; ombre: Pose | null; ombreAlpha: number; nour: Pose | null; carried: number; lamps: Record<string, boolean>; far: number; fog: number; dead: number;
};

export class Scene {
  readonly w: World; readonly #zones: Zone[]; readonly #placed: Placed[]; readonly fx: Fx;
  readonly #chunks = new Map<string, HTMLCanvasElement>(); readonly #zoneAt: Uint8Array; #props: Prop[] = []; readonly #things: { x: number; y: number; image: string; id: string; section: string }[] = [];
  #mist: HTMLCanvasElement | null = null; #dark = sheet(8, 8); #blend = sheet(8, 8);
  /** Centre de la caméra, en pixels de dessin. */ cam = { x: 0, y: 0 };
  calm = false;

  constructor(w: World, placed: Placed[], zones: Zone[], fx: Fx) {
    this.w = w; this.#placed = placed; this.#zones = zones; this.fx = fx; this.#zoneAt = new Uint8Array(w.cols);
    for (const p of placed) this.#zoneAt.fill(zones.findIndex((z) => z.id === p.section.zone), p.col, p.col + p.section.largeur);
    this.#plant();
  }
  zoneAt(x: number): Zone { return this.#zones[this.#zoneAt[Math.max(0, Math.min(this.w.cols - 1, x >> 3))]!]!; }
  sectionAt(x: number): Section { return this.#placed.findLast((p) => p.col * 8 <= Math.max(0, x))!.section; }
  thing(id: string, section?: string): { x: number; y: number } | undefined { return this.#things.find((t) => t.id === id && (!section || t.section === section)); }
  /** Première ligne de roche sous le ciel, à cette colonne. */
  #ground(c: number, from = 0): number { for (let r = from; r < this.w.rows; r++) if (this.w.solid[r * this.w.cols + c] === 1) return r; return this.w.rows; }

  /** Arbres, herbes et objets : leur place dépend seulement de la colonne, le décor ne change jamais. */
  #plant(): void {
    const w = this.w, busy = new Set<number>();
    for (const f of w.fires) for (let d = -3; d < 4; d++) busy.add((f.x >> 3) + d);
    for (const { section: s, col, row } of this.#placed) for (const o of s.objets) {
      const g = s.sol.findLast((q) => q[0] <= o.x)![1], z = sizeOf(o.image), x = (col + o.x) * 16, y = (row + (o.y ?? g)) * 16;
      if (o.image !== "lampadaire") this.#props.push({ x, y: y - z.h, w: z.w, image: o.image, k: 0, flip: o.miroir });
      this.#things.push({ x: x + z.w / 2, y, image: o.image, id: o.id ?? "", section: s.id });
      for (let c = Math.floor(o.x) - 1; c <= o.x + z.w / 16; c++) busy.add(col + c);
    }
    for (let c = 1; c < w.cols - 1; c++) {
      const z = this.#zones[this.#zoneAt[c]!]!, r = this.#ground(c, z.couches === "grotte" ? 24 : 0);
      if (busy.has(c) || r >= w.rows || w.thorns[(r - 1) * w.cols + c]) continue;
      const flat = this.#ground(c + 1, z.couches === "grotte" ? 24 : 0) === r && this.#ground(c - 1, z.couches === "grotte" ? 24 : 0) === r;
      if (flat && z.arbres.length && dice(c, 5) < z.arbres_part) {
        const image = z.arbres[Math.floor(dice(c, 6) * z.arbres.length)]!, q = sizeOf(image); this.#props.unshift({ x: c * 16 + 8 - q.w / 2, y: r * 16 - q.h + 3, w: q.w, image, k: 0, flip: dice(c, 7) > 0.5 });
      }
      if (dice(c, 8) < z.deco_part) { const k = Math.floor(dice(c, 9) * frames(z.deco)), q = sizeOf(z.deco, k); if (q.w <= 18 || flat) this.#props.push({ x: c * 16 + 8 - q.w / 2, y: r * 16 - q.h, w: q.w, image: z.deco, k, flip: false }); }
    }
    this.#props.sort((a, b) => a.x - b.x);
  }

  /** Un grand lancer a bougé : les morceaux de roche du trou sont à redessiner. */
  refresh(r: Ring): void { for (const k of [...this.#chunks.keys()]) { const cx = Number(k.split(",")[0]); if ((cx + 1) * CHUNK > r.gap[0] - 2 && cx * CHUNK < r.gap[1] + 2) this.#chunks.delete(k); } }

  #chunk(cx: number, cy: number): HTMLCanvasElement {
    const key = `${cx},${cy}`, old = this.#chunks.get(key);
    if (old) return old;
    const { c: canvas, g } = sheet(SIDE, SIDE), w = this.w, solid = (c: number, r: number) => r >= w.rows || (r >= 0 && w.solid[r * w.cols + Math.max(0, Math.min(w.cols - 1, c))] === 1);
    g.translate(-cx * SIDE, -cy * SIDE);
    for (let r = Math.max(0, cy * CHUNK); r < (cy + 1) * CHUNK; r++) for (let c = Math.max(0, cx * CHUNK); c < Math.min(w.cols, (cx + 1) * CHUNK); c++) {
      const z = this.#zones[this.#zoneAt[c]!]!, i = r * w.cols + c, v = r < w.rows ? w.solid[i] : 1, t = r < w.rows ? w.thorns[i]! : 0;
      if (v === 1) {
        tileAt(g, z.tuiles, c, r, solid);
        // La roche s'assombrit en profondeur.
        let d = 0; while (d < 7 && solid(c, r - d - 1)) d++;
        if (d > 2) { g.globalAlpha = Math.min(0.55, (d - 2) * 0.12); g.fillStyle = z.encre; g.fillRect(c * 16, r * 16, 16, 16); g.globalAlpha = 1; }
      } else if (v === 2) { g.save(); g.beginPath(); g.rect(c * 16, r * 16, 16, 8); g.clip(); sprite(g, "passerelle", 0, (c - (c & 1)) * 16, r * 16); g.restore(); }
      if (t) {
        g.save(); g.translate(c * 16 + 8, r * 16 + 8); g.rotate([0, 0, Math.PI, -Math.PI / 2, Math.PI / 2][t]!); sprite(g, z.ronces, 0, -8, -8); g.restore();
      }
    }
    if (this.#chunks.size > 60) this.#chunks.delete(this.#chunks.keys().next().value!);
    this.#chunks.set(key, canvas);
    return canvas;
  }

  // ── Une image ────────────────────────────────────────────────
  draw(g: Ctx, o: Look): void {
    const { w: vw, h: vh } = view, w = this.w, off = this.fx.offset, x0 = Math.round(this.cam.x - vw / 2) + off.x, y0 = Math.round(this.cam.y - vh / 2) + off.y, s = o.s, zone = this.zoneAt(this.cam.x / Z), shiftY = y0 - w.rows * 8;
    // Passage d'une région à l'autre : les deux décors se fondent.
    const c = this.cam.x / 16, before = this.#zoneAt[Math.max(0, Math.floor(c - 9))]!, after = this.#zoneAt[Math.min(w.cols - 1, Math.floor(c + 9))]!; let part = 0;
    backdrop(g, this.#zones[before]!, x0, shiftY);
    if (before !== after) {
      let edge = Math.floor(c - 9); while (this.#zoneAt[Math.max(0, edge)] === before) edge++;
      part = Math.max(0, Math.min(1, (c + 9 - edge) / 18));
      if (this.#blend.c.width !== vw || this.#blend.c.height !== vh) this.#blend = sheet(vw, vh);
      backdrop(this.#blend.g, this.#zones[after]!, x0, shiftY); g.globalAlpha = part; g.drawImage(this.#blend.c, 0, 0); g.globalAlpha = 1;
    }
    const night = this.#zones[before]!.nuit * (1 - part) + this.#zones[after]!.nuit * part;
    if (o.far > 0) this.#farLight(g, zone.id === "nour" ? 0.18 : 0.74, o.far, o.clock);
    weather(g, zone, o.clock, zone.vent, false, this.calm);

    g.save(); g.translate(-x0, -y0);
    const lights: Light[] = [], see = (x: number, m = 200) => x > x0 - m && x < x0 + vw + m;
    for (const p of this.#props) if (p.x + p.w > x0 && p.x < x0 + vw) { if (!p.flip) sprite(g, p.image, p.k, p.x, p.y); else { g.save(); g.translate(Math.round(p.x + p.w), p.y); g.scale(-1, 1); sprite(g, p.image, p.k, 0, 0); g.restore(); } }
    for (const t of this.#things) if (t.image === "lampadaire" && see(t.x)) { const on = o.lamps[t.id] ?? false; sprite(g, on ? "lampadaire" : "lampadaire-eteint", 0, t.x - 12, t.y - 125); if (on) lights.push({ x: t.x, y: t.y - 108, r: 150, color: "#FFC857", a: 0.5 }); }
    for (let cy = Math.max(0, Math.floor(y0 / SIDE)); cy <= Math.floor((y0 + vh) / SIDE); cy++) for (let cx = Math.max(0, Math.floor(x0 / SIDE)); cx <= Math.floor((x0 + vw) / SIDE); cx++) g.drawImage(this.#chunk(cx, cy), cx * SIDE, cy * SIDE);
    this.#aimUnder(g, o);

    w.fires.forEach((f, i) => {
      if (!see(f.x * 2, 80)) return;
      if (f.ring >= 0) return this.#stone(g, f.x * 2, f.y * 2, o.near === w.rings[f.ring]);
      if (i === 0) return;
      const on = o.fires.has(f.id); sprite(g, on ? "feu" : "feu-froid", o.clock >> 3, f.x * 2 - 13, f.y * 2 - 25);
      if (on) lights.push({ x: f.x * 2, y: f.y * 2 - 14, r: 130, color: "#FF9A3C", a: 0.4 });
    });
    w.gems.forEach((q, i) => { if (see(q.x * 2, 20)) { if (s.gems[i] === 0) { sprite(g, "recharge", o.clock >> 3, q.x * 2 - 7, q.y * 2 - 7 + Math.sin(o.clock / 20 + i) * 2); lights.push({ x: q.x * 2, y: q.y * 2, r: 44, color: "#8CF5B0", a: 0.3 }); } else { g.globalAlpha = 0.25; sprite(g, "recharge", 2, q.x * 2 - 7, q.y * 2 - 7); g.globalAlpha = 1; } } });
    w.flies.forEach((q, i) => { if (!o.flies.has(i) && see(q.x * 2, 20)) { const x = q.x * 2 + Math.sin(o.clock / 31 + i * 2) * 4, y = q.y * 2 + Math.cos(o.clock / 23 + i) * 4; this.#fly(g, x, y, o.clock + i * 9); lights.push({ x, y, r: 34, color: "#FFE08A", a: 0.35 }); } });
    this.#hooks(g, o, lights, see);

    if (o.nour) { this.fox(g, "nour", o.nour); lights.push({ x: o.nour.x * 2, y: o.nour.y * 2 - 10, r: 90, color: "#C8D6EA", a: 0.12 }); }
    this.#rope(g, o);
    if (!s.dead) {
      this.fox(g, "renard", this.pose(s, o.clock));
      if (s.dashes === 0 && !s.ground) { g.globalAlpha = 0.5; this.fox(g, "bleu", this.pose(s, o.clock)); g.globalAlpha = 1; }
    }
    const hx = s.x * 2 + 8, hy = s.y * 2 + 11;
    lights.push({ x: hx, y: hy, r: 128, color: "#FFE3C0", a: 0.1 });
    for (let i = 0; i < Math.min(7, o.carried); i++) { const a = o.clock / (26 + i * 3) + i * 2.4, r = 17 + 5 * Math.sin(o.clock / 37 + i); this.#fly(g, hx + Math.cos(a) * r, hy - 4 + Math.sin(a * 1.3) * r * 0.6, o.clock + i * 7); }
    this.fx.draw(g);
    g.restore();

    this.#lights(g, lights, x0, y0, night, o.fog);
    weather(g, zone, o.clock, zone.vent, true, this.calm);
    // L'Ombre passe devant le brouillard : elle en vient.
    g.save(); g.translate(-x0, -y0);
    if (o.ombre && o.ombreAlpha > 0.02) { g.globalAlpha = o.ombreAlpha * (0.8 + 0.12 * Math.sin(o.clock / 11)); this.fox(g, "ombre", o.ombre); g.globalAlpha = 1; }
    this.#aimOver(g, o); g.restore();
  }

  pose(s: State, clock: number): Pose {
    const at = (name: string, k: number): Pose => ({ x: s.x + 4, y: s.y + 11, name, k, face: s.face });
    if (s.dash > 0) return at("jump", 0);
    if (s.grip) return at("climb", s.vy ? clock >> 3 : 0);
    if (!s.ground) return at("jump", s.vy < 20 ? 0 : 1);
    return Math.abs(s.vx) > 12 ? at("run", Math.floor(s.x / 6.5)) : at("idle", clock >> 3);
  }
  /** Un renard, posé sur ses pieds. */
  fox(g: Ctx, who: string, p: Pose): void { g.save(); g.translate(Math.round(p.x * 2), Math.round(p.y * 2)); g.scale(p.face, 1); sprite(g, `${who}-${p.name}`, p.k, -17, -32); g.restore(); }

  #fly(g: Ctx, x: number, y: number, t: number): void { const p = 0.6 + 0.4 * Math.sin(t / 9); g.globalAlpha = 0.35 * p; g.fillStyle = "#FFE08A"; g.fillRect(Math.round(x) - 3, Math.round(y) - 1, 8, 4); g.fillRect(Math.round(x) - 1, Math.round(y) - 3, 4, 8); g.globalAlpha = 1; g.fillStyle = "#FFF9D8"; g.fillRect(Math.round(x), Math.round(y), 2, 2); }
  #farLight(g: Ctx, at: number, a: number, t: number): void {
    const x = Math.round(view.w * at), y = Math.round(view.h * 0.46), r = 26 + 3 * Math.sin(t / 18), k = g.createRadialGradient(x, y, 0, x, y, r);
    k.addColorStop(0, "rgba(255,216,120,.9)"); k.addColorStop(0.25, "rgba(255,190,90,.4)"); k.addColorStop(1, "rgba(255,190,90,0)");
    g.globalAlpha = a; g.fillStyle = k; g.fillRect(x - r, y - r, r * 2, r * 2); g.fillStyle = "#FFF6D0"; g.fillRect(x - 2, y - 2, 4, 4); g.globalAlpha = 1;
  }
  /** La pierre gravée par Nour, et la place d'où l'on lance la corde. */
  #stone(g: Ctx, x: number, y: number, near: boolean): void {
    nine(g, "cadre-pierre", x - 38, y - 30, 26, 30); g.fillStyle = near ? "#FFE08A" : "#3A1C2C";
    for (const [a, b, w, h] of [[-32, -13, 12, 2], [-23, -15, 2, 6], [-26, -24, 2, 9], [-28, -22, 6, 2]] as const) g.fillRect(x + a, y + b, w, h);
    g.fillStyle = near ? "#FFC857" : "#8A5A4A"; g.fillRect(x - 9, y - 1, 18, 2);
  }

  #hooks(g: Ctx, o: Look, lights: Light[], see: (x: number, m?: number) => boolean): void {
    const w = this.w, next = o.aim || o.s.rope >= 0 || o.s.dead ? -1 : target(w, o.s);
    w.hooks.forEach((h, i) => {
      if (!see(h.x * 2, 40)) return;
      const x = h.x * 2, y = h.y * 2;
      if (h.ring < 0) {
        const sway = Math.round(Math.sin(o.clock / 40 + i) * 1.5);
        sprite(g, "lanterne", 0, x - 12 + sway, y - 14); lights.push({ x, y, r: 76, color: "#FFC857", a: 0.32 });
        if (i === next) { const r = 21 + Math.sin(o.clock / 7) * 2; g.strokeStyle = "#FFF6D0"; g.lineWidth = 2; for (let k = 0; k < 4; k++) { const a = o.clock / 30 + (k * Math.PI) / 2; g.beginPath(); g.arc(x, y, r, a, a + 0.8); g.stroke(); } }
        return;
      }
      const r = w.rings[h.ring]!, hidden = r.data.genre === "longueur" && r.data.aide === "nombres" && o.fog > 0.5 && o.s.rope !== i;
      if (hidden) return;
      const chosen = o.aim?.ring === r && r.hooks[o.aim.which] === i;
      g.lineWidth = 7; g.strokeStyle = "#2B1420"; g.beginPath(); g.arc(x, y, 9, 0, 7); g.stroke(); g.lineWidth = 4; g.strokeStyle = chosen || o.s.rope === i ? "#FFE9A8" : "#E0A33A"; g.beginPath(); g.arc(x, y, 9, 0, 7); g.stroke(); g.lineWidth = 1; g.strokeStyle = "#FFF6D0"; g.beginPath(); g.arc(x, y, 10, 3.6, 5.2); g.stroke();
      lights.push({ x, y, r: 70, color: "#FFC857", a: chosen ? 0.5 : 0.28 });
      if (r.data.genre === "anneau") { const m = r.layouts[r.layout]!.marks[r.hooks.indexOf(i)]!; write(g, `${m.dx} →  ${m.dy} ↑`, x + 18, y + 6, { color: chosen ? "#FFE08A" : "#FFFFFF", ink: "#170730", align: 1 }); }
    });
  }

  /** La corde, avec un nœud tous les mètres comptés depuis la main. */
  #rope(g: Ctx, o: Look): void {
    const s = o.s, w = this.w; let ax: number, ay: number, len: number, hx = (s.x + 4) * 2, hy = (s.y + w.physics.rope.hand_y) * 2;
    if (s.rope >= 0 && !s.dead) { const h = w.hooks[s.rope]!; ax = h.x * 2; ay = h.y * 2; len = s.len * 2; if (o.throwing < 1) { ax = hx + (ax - hx) * o.throwing; ay = hy + (ay - hy) * o.throwing; } }
    else if (o.aim && o.aim.miss > 0) {
      // La corde part vers l'anneau, s'arrête à sa longueur, puis retombe.
      const m = o.aim.ring.layouts[o.aim.ring.layout]!.marks[o.aim.which]!, d = Math.sqrt(m.dx * m.dx + m.dy * m.dy), t = o.aim.miss, L = o.aim.len * METRE * 2, k = Math.min(1, t * 2.5), fall = Math.max(0, t - 0.45) * 1.8;
      ax = hx + (m.dx / d) * L * k; ay = hy - (m.dy / d) * L * k + fall * fall * 190; len = L;
    } else return;
    const dx = ax - hx, dy = ay - hy, d = Math.hypot(dx, dy) || 1, slack = o.throwing < 1 && s.rope >= 0 ? 0 : Math.max(0, len - d), sag = Math.min(140, Math.sqrt(slack * (d + slack)) * 0.62), at = (t: number) => ({ x: hx + dx * t, y: hy + dy * t + 4 * sag * t * (1 - t) });
    for (const [width, color] of [[5, "#2B1420"], [2, "#F2C48A"]] as const) { g.strokeStyle = color; g.lineWidth = width; g.beginPath(); g.moveTo(hx, hy); for (let k = 1; k <= 20; k++) { const q = at(k / 20); g.lineTo(q.x, q.y); } g.stroke(); }
    const n = Math.round(len / (METRE * 2)); for (let k = 1; k <= n; k++) { const q = at(Math.min(1, (k * METRE * 2) / Math.max(len, d))); g.fillStyle = "#2B1420"; g.fillRect(Math.round(q.x) - 3, Math.round(q.y) - 3, 7, 7); g.fillStyle = "#FFE9A8"; g.fillRect(Math.round(q.x) - 2, Math.round(q.y) - 2, 5, 5); }
  }

  /** Aides de visée qui passent sous Milo : cercle de la corde, carreaux d'un mètre. */
  #aimUnder(g: Ctx, o: Look): void {
    const dots = (x: number, y: number, r: number, color: string, turn: number) => { const n = Math.round((r * 6.283) / 9); g.fillStyle = color; for (let i = 0; i < n; i++) { const a = ((i + turn) / n) * Math.PI * 2; g.fillRect(Math.round(x + Math.cos(a) * r) - 1, Math.round(y + Math.sin(a) * r) - 1, 3, 3); } };
    if (o.ghost) { g.globalAlpha = Math.min(1, o.ghost.t / 30); dots(o.ghost.x * 2, o.ghost.y * 2, o.ghost.r * 2, "#FF6B5C", 0); g.globalAlpha = 1; }
    const a = o.aim; if (!a) return;
    const r = a.ring, m = r.layouts[r.layout]!.marks[a.which]!, hx = r.hand.x * 2, hy = r.hand.y * 2, M = METRE * 2, rx = hx + m.dx * M, ry = hy - m.dy * M;
    if (a.show === "carreaux") { g.fillStyle = "rgba(255,255,255,.22)"; for (let i = -1; i <= m.dx + 2; i++) g.fillRect(hx + i * M, ry - M, 1, hy - ry + 2 * M); for (let j = -1; j <= m.dy + 1; j++) g.fillRect(hx - M, hy - j * M, rx - hx + 3 * M, 1); }
    if (a.show === "cercle") dots(rx, ry, a.len * M, a.len * a.len >= m.dx * m.dx + m.dy * m.dy ? "#FFE08A" : "#FFFFFF", o.clock / 40);
  }
  /** Les deux trajets, écrits en mètres : à droite, puis en haut. */
  #legs(g: Ctx, r: Ring, which: number, alpha: number): void {
    const m = r.layouts[r.layout]!.marks[which]!, hx = r.hand.x * 2, hy = r.hand.y * 2, M = METRE * 2, rx = hx + m.dx * M, ry = hy - m.dy * M;
    g.globalAlpha = alpha; g.fillStyle = "#FFF6D0";
    for (let x = hx; x < rx; x += 8) g.fillRect(x, hy - 1, 5, 2);
    for (let y = hy; y > ry; y -= 8) g.fillRect(rx - 1, y - 5, 2, 5);
    for (let i = 1; i <= m.dx; i++) g.fillRect(hx + i * M - 1, hy - 4, 2, 8);
    for (let j = 1; j <= m.dy; j++) g.fillRect(rx - 4, hy - j * M - 1, 8, 2);
    write(g, `${m.dx} m`, (hx + rx) / 2, hy - 9, { color: "#FFE08A" }); write(g, `${m.dy} m`, rx + 10, (hy + ry) / 2 + 6, { color: "#FFE08A", align: 1 });
    g.globalAlpha = 1;
  }
  #aimOver(g: Ctx, o: Look): void {
    if (o.aim && (o.aim.show === "carreaux" || o.aim.show === "cercle")) this.#legs(g, o.aim.ring, o.aim.which, 1);
    if (o.proof) {
      const r = o.proof.ring, l = r.layouts[r.layout]!, m = l.marks[l.good]!, q = m.dx * m.dx + m.dy * m.dy, a = Math.min(1, o.proof.t / 24, (200 - o.proof.t) / 14);
      this.#legs(g, r, l.good, a);
      write(g, `${m.dx * m.dx} + ${m.dy * m.dy} = ${q}`, r.hand.x * 2 + m.dx * METRE * 2, r.hand.y * 2 - m.dy * METRE * 2 - 46, { alpha: a });
      write(g, l.length * l.length === q ? `${q} = ${l.length} × ${l.length}` : `${l.length} × ${l.length} = ${l.length * l.length}, ça suffit`, r.hand.x * 2 + m.dx * METRE * 2, r.hand.y * 2 - m.dy * METRE * 2 - 24, { color: "#FFE08A", alpha: a });
    }
  }

  // ── Lumière et brouillard ────────────────────────────────────
  #lights(g: Ctx, list: Light[], x0: number, y0: number, night: number, fog: number): void {
    const { w, h } = view, S = 4, dw = Math.ceil(w / S), dh = Math.ceil(h / S);
    if (this.#dark.c.width !== dw || this.#dark.c.height !== dh) this.#dark = sheet(dw, dh);
    const d = this.#dark.g, glow = (t: Ctx, l: Light, k: number, from: string, to: string) => { const x = (l.x - x0) / k, y = (l.y - y0) / k, r = l.r / k, q = t.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, from); q.addColorStop(1, to); t.fillStyle = q; t.fillRect(x - r, y - r, r * 2, r * 2); };
    const veil = Math.min(0.9, night + fog * 0.3);
    if (veil > 0.02 || fog > 0.02) {
      d.globalCompositeOperation = "source-over"; d.clearRect(0, 0, dw, dh); d.globalAlpha = 1; d.fillStyle = mix("#0A0A26", "#8093B8", fog * 0.72); d.globalAlpha = Math.min(0.94, veil + fog * 0.24); d.fillRect(0, 0, dw, dh);
      if (fog > 0.02) { const m = this.#clouds(), t = performance.now() / 1000; for (const [v, y, a] of [[7, 0, 0.5], [-4, 40, 0.4]] as const) { d.globalAlpha = a * fog; const o = (((-x0 * 0.25) / S + t * v) % 256 + 256) % 256; for (let x = o - 256; x < dw; x += 256) d.drawImage(m, x, y - 60, 256, dh + 100); } }
      d.globalAlpha = 1; d.globalCompositeOperation = "destination-out";
      for (const l of list) if (l.r > 60) glow(d, { ...l, r: l.r * (fog > 0.5 ? 0.85 : 1) }, S, "rgba(0,0,0,.95)", "rgba(0,0,0,0)");
      g.drawImage(this.#dark.c, 0, 0, dw * S, dh * S);
    }
    g.globalCompositeOperation = "lighter";
    for (const l of list) { g.globalAlpha = l.a * (0.35 + 0.65 * Math.min(1, night * 2 + fog)); glow(g, l, 1, l.color, `${l.color}00`); }
    g.globalAlpha = 1; g.globalCompositeOperation = "source-over";
  }
  /** Nappes de brouillard : des boules douces posées par le même compteur que le reste du décor. */
  #clouds(): HTMLCanvasElement {
    if (this.#mist) return this.#mist;
    const { c, g } = sheet(256, 128);
    for (let i = 0; i < 46; i++) { const x = dice(i, 41) * 256, y = dice(i, 42) * 128, r = 16 + dice(i, 43) * 34; for (const dx of [-256, 0, 256]) { const k = g.createRadialGradient(x + dx, y, 0, x + dx, y, r); k.addColorStop(0, "rgba(214,226,246,.34)"); k.addColorStop(1, "rgba(214,226,246,0)"); g.fillStyle = k; g.fillRect(x + dx - r, y - r, r * 2, r * 2); } }
    return (this.#mist = c);
  }
}
