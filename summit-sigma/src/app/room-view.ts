// Dessine une salle : ce qui ne bouge pas une fois pour toutes, le reste à chaque image. Ne décide jamais de rien.
import { active, count, forecast } from "../engine/maths/pulse.ts";
import { isOpen, orbBit, shardBit } from "../engine/maths/charge.ts";
import { imageOf } from "../engine/maths/mirror.ts";
import { gravity } from "../engine/maths/sign.ts";
import type { State, World } from "../engine/types.ts";
import { minus } from "../maths/format.ts";
import { image, transformLabel, vectorLabel } from "../maths/geometry.ts";
import { opLabel, predicateWords } from "../maths/predicates.ts";
import { ratioLabel } from "../maths/ratio.ts";
import { exprLabel, signChanges } from "../maths/sign.ts";
import type { Palette } from "../schemas/chapters.ts";
import { COLS, ROWS } from "../schemas/common.ts";
import type { Entity } from "../schemas/entities.ts";
import { type Ctx, type Decor, dice, frames, H, MX, MY, nine, piece, sheet, sizeOf, sprite, tileAt, W, widthOf, write, Z } from "./art.ts";

const T = 16;
type Hint = { hints: boolean; calm: boolean };

export class RoomView {
  readonly w: World; readonly d: Decor; readonly pal: Palette;
  readonly #still: HTMLCanvasElement;
  /** Derniers changements, pour animer : objet → instant. */
  readonly #since = new Map<string, number>(); readonly #was = new Map<string, boolean>();
  #clock = 0;
  constructor(w: World, d: Decor, pal: Palette, o: Hint) { this.w = w; this.d = d; this.pal = pal; this.#still = this.#paint(o); }

  // ── Ce qui ne bouge pas ──────────────────────────────────────
  #solid(c: number, r: number): boolean { return this.w.solid[Math.min(ROWS - 1, Math.max(0, r)) * COLS + Math.min(COLS - 1, Math.max(0, c))] === 1; }
  #spikes(g: Ctx, x: number, y: number, dir: string): void {
    g.save(); g.translate(x + 8, y + 8); g.rotate({ up: 0, right: Math.PI / 2, down: Math.PI, left: -Math.PI / 2 }[dir]!); sprite(g, this.d.spikes, 0, -8, -8); g.restore();
  }
  #paint(o: Hint): HTMLCanvasElement {
    const { c: canvas, g } = sheet(W + MX * 32, H + MY * 32), { w, d, pal } = this, room = w.room, map = room.map, solid = (c: number, r: number) => this.#solid(c, r);
    const f = room.frame, u = f ? f.unit * T : 0, px = (x: number) => f!.col * T + x * u, py = (y: number) => f!.row * T - y * u;
    const taken = (c: number, r: number) => room.entities.some((e) => { const q = e as { x: number; y: number; w?: number; h?: number }; return c >= q.x - 1.4 && c < q.x + (q.w ?? 1) + 0.4 && r >= q.y - 1.4 && r < q.y + (q.h ?? 1) + 0.4; }) || (w.berry !== null && Math.abs(w.berry.x - c - 0.5) < 2 && Math.abs(w.berry.y - r - 0.5) < 2);
    g.translate(MX * T, MY * T);
    const full = (f: () => void) => { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); f(); g.restore(); };
    // Grands arbres, derrière la roche, là où il y a la place.
    if (d.tree.length) for (let c = 2; c < COLS - 2; c++) for (let r = 7; r < ROWS; r++) {
      if (!solid(c, r) || map[r - 1]![c] !== "." || !solid(c - 1, r) || !solid(c + 1, r) || dice(c, r, 21, room.id.charCodeAt(4)) > d.tree_chance) continue;
      const name = d.tree[Math.floor(dice(c, r, 5) * d.tree.length)]!, s = sizeOf(name); let free = 0; while (free < 12 && r - 1 - free >= 0 && !solid(c, r - 1 - free)) free++;
      if (free * T < s.h * 0.62) continue;
      g.globalAlpha = 0.94; sprite(g, name, 0, c * T + 8 - s.w / 2, r * T - s.h + 5);
      g.globalAlpha = 1; c += 5; break;
    }
    if (d.tree.length) { g.globalCompositeOperation = "source-atop"; g.globalAlpha = 0.34; g.fillStyle = d.bottom; full(() => g.fillRect(0, 0, canvas.width, canvas.height)); g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; }

    // Champ de signe et quadrillage, derrière la roche aussi.
    for (const e of room.entities) if (e.kind === "sign-field") {
      const x = e.x * T, y = e.y * T, ww = e.w * T, hh = e.h * T;
      g.globalAlpha = 0.2; g.fillStyle = pal.maths; g.fillRect(x, y, ww, hh); g.globalAlpha = 1;
    }
    if (f?.show === "both") {
      g.fillStyle = "#FFFFFF";
      for (let c = f.col % f.unit; c <= COLS; c += f.unit) { g.globalAlpha = c === f.col ? 0.5 : 0.13; g.fillRect(c * T - 1, 0, c === f.col ? 2 : 1, H); }
      for (let r = f.row % f.unit; r <= ROWS; r += f.unit) { g.globalAlpha = r === f.row ? 0.5 : 0.13; g.fillRect(0, r * T - 1, W, r === f.row ? 2 : 1); }
      g.globalAlpha = 1;
    }

    // Petites plantes, puis roche, pics et passerelles.
    for (let c = 0; c < COLS; c++) for (let r = 1; r < ROWS; r++) {
      if (!solid(c, r) || map[r - 1]![c] === "#" || "^=".includes(map[r - 1]![c]!) || taken(c, r - 1) || dice(c, r, 7) > d.deco_chance) continue;
      const k = Math.floor(dice(c, r, 8) ** 1.7 * frames(d.deco)), s = sizeOf(d.deco, k), wide = s.w > 18;
      if (wide && (!solid(c + 1, r) || !solid(c - 1, r) || solid(c + 1, r - 1) || solid(c - 1, r - 1) || solid(c, r - 2))) continue;
      sprite(g, d.deco, k, c * T + 8 - s.w / 2, r * T - s.h + (d.tiles === "tuiles-grotte" ? 1 : 2));
    }
    for (let r = -MY; r < ROWS + MY; r++) for (let c = -MX; c < COLS + MX; c++) if (solid(c, r)) tileAt(g, d.tiles, c, r, solid);
    // Plus on s'enfonce dans la roche, plus il fait sombre : l'œil va vers le vide.
    const CW = COLS + 2 * MX, RH = ROWS + 2 * MY, depth = new Float32Array(CW * RH).fill(9);
    for (let pass = 0; pass < 6; pass++) for (let r = 0; r < RH; r++) for (let c = 0; c < CW; c++) {
      if (!solid(c - MX, r - MY)) { depth[r * CW + c] = 0; continue; }
      for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]] as const) { const cc = c + x, rr = r + y; if (cc >= 0 && rr >= 0 && cc < CW && rr < RH) depth[r * CW + c] = Math.min(depth[r * CW + c]!, depth[rr * CW + cc]! + 1); }
    }
    g.fillStyle = d.ink;
    for (let r = 0; r < RH; r++) for (let c = 0; c < CW; c++) { const q = depth[r * CW + c]!; if (q > 1) { g.globalAlpha = Math.min(0.72, (q - 1) * 0.2); g.fillRect((c - MX) * T, (r - MY) * T, T, T); } }
    // Hors de la salle, l'ombre gagne : on voit que la grotte continue, et où s'arrête l'écran de jeu.
    for (let k = 0; k < MX; k++) { g.globalAlpha = Math.min(0.8, 0.16 + k * 0.13); g.fillRect(-(k + 1) * T, -MY * T, T, canvas.height); g.fillRect((COLS + k) * T, -MY * T, T, canvas.height); }
    for (let k = 0; k < MY; k++) { g.globalAlpha = Math.min(0.7, 0.12 + k * 0.16); g.fillRect(0, -(k + 1) * T, W, T); g.fillRect(0, (ROWS + k) * T, W, T); }
    g.globalAlpha = 1;
    map.forEach((row, r) => [...row].forEach((ch, c) => {
      const dir = { "^": "up", v: "down", "<": "left", ">": "right" }[ch];
      if (dir) this.#spikes(g, c * T, r * T, dir);
      if (ch === "=") { piece(g, "passerelle", 0, (c % 2) * 16, 0, 16, 6, c * T, r * T); if (row[c - 1] !== "=" || row[c + 1] !== "=") { g.fillStyle = d.ink; g.fillRect(row[c - 1] !== "=" ? c * T : c * T + 14, r * T, 2, 6); } }
    }));
    for (const e of room.entities) switch (e.kind) {
      case "spikes": for (let x = 0; x < e.w; x++) for (let y = 0; y < e.h; y++) this.#spikes(g, (e.x + x) * T, (e.y + y) * T, e.dir); break;
      case "block": { const inside = (c: number, r: number) => c >= e.x && r >= e.y && c < e.x + e.w && r < e.y + e.h; for (let x = 0; x < e.w; x++) for (let y = 0; y < e.h; y++) tileAt(g, d.tiles, e.x + x, e.y + y, inside); break; }
      case "launch-strip": nine(g, "cadre-or", e.x * T, e.y * T, e.w * T, T); break;
      case "ratio-mark": { const x = e.x * T, y = e.y * T; g.fillStyle = "#FFC857"; g.fillRect(x - 1, y + 4, 2, 10); g.fillRect(x - 4, y + 10, 8, 2); write(g, ratioLabel(e.ratio), x, y, { color: "#FFC857", ink: d.ink }); break; }
      case "sign-field": {
        const x = e.x * T, y = e.y * T, ww = e.w * T, hh = e.h * T;
        g.strokeStyle = pal.maths; g.lineWidth = 2; g.setLineDash([6, 6]); g.globalAlpha = 0.8; g.strokeRect(x + 1, y + 1, ww - 2, hh - 2); g.setLineDash([]); g.globalAlpha = 1;
        if (o.hints && f) { g.fillStyle = "#FFFFFF"; for (const q of signChanges(e.expr)) for (let a = 0; a < (e.variable === "x" ? hh : ww); a += 8) if (e.variable === "x") g.fillRect(px(q) - 1, y + a, 2, 4); else g.fillRect(x + a, py(q) - 1, 4, 2); }
        const s = exprLabel(e.expr, e.variable), big = widthOf(s) * 2 < ww - 24; write(g, s, x + ww / 2, y + hh * 0.3 + 8, { color: pal.maths, ink: d.ink, scale: big ? 2 : 1 });
        break;
      }
      case "hidden-platform": {
        if (o.hints) { g.strokeStyle = "#FFFFFF"; g.globalAlpha = 0.6; g.setLineDash([3, 3]); g.strokeRect(e.x * T + 1, e.y * T + 1, e.w * T - 2, e.h * T - 2); g.setLineDash([]); g.globalAlpha = 1; }
        if (room.mirror && f) {
          const p = image(room.mirror, { x: (e.x - f.col) / f.unit, y: (f.row - e.y) / f.unit }), q = image(room.mirror, { x: (e.x + e.w - f.col) / f.unit, y: (f.row - e.y - e.h) / f.unit });
          const x = Math.min(px(p.x), px(q.x)), y = Math.min(py(p.y), py(q.y)), ww = Math.abs(px(p.x) - px(q.x)), hh = Math.abs(py(p.y) - py(q.y));
          g.globalAlpha = 0.62; nine(g, "bloc-nombre", x, y, ww, hh); g.globalAlpha = 0.35; g.fillStyle = pal.maths; g.fillRect(x, y, ww, hh); g.globalAlpha = 1;
        }
        break;
      }
      default: break;
    }
    if (room.mirror && f) {
      const m = room.mirror; g.fillStyle = "#FFFFFF"; g.globalAlpha = 0.85;
      if (m.type === "axis-x") for (let y = 0; y < H; y += 18) { g.fillRect(px(m.at) - 1, y, 2, 11); g.fillRect(px(m.at) - 1, y + 14, 2, 2); }
      if (m.type === "axis-y") for (let x = 0; x < W; x += 18) { g.fillRect(x, py(m.at) - 1, 11, 2); g.fillRect(x + 14, py(m.at) - 1, 2, 2); }
      if (m.type === "central" || m.type === "quarter-turn") { g.fillRect(px(m.cx) - 10, py(m.cy) - 1, 20, 2); g.fillRect(px(m.cx) - 1, py(m.cy) - 10, 2, 20); }
      g.globalAlpha = 1; write(g, transformLabel(m), W - 24, 34, { ink: d.ink, align: -1 });
    }
    for (const [k, p] of Object.entries(room.points ?? {})) if (f) { g.fillStyle = d.ink; g.fillRect(px(p.x) - 4, py(p.y) - 4, 8, 8); g.fillStyle = "#FFFFFF"; g.fillRect(px(p.x) - 2, py(p.y) - 2, 4, 4); write(g, k, px(p.x) + 13, py(p.y) - 4, { ink: d.ink }); }
    if (room.vectors) write(g, Object.entries(room.vectors).map(([k, v]) => `${k}→ (${minus(v.a)} ; ${minus(v.b)})`).join("    "), 24, 34, { ink: d.ink, align: 1 });
    if (f && f.show !== "none") {
      if (f.show !== "y") for (let c = f.col % f.unit; c < COLS; c += f.unit) if (c > 0) { g.fillStyle = "#FFFFFF"; g.fillRect(c * T - 1, H - 22, 2, 4); write(g, minus((c - f.col) / f.unit), c * T, H - 4, { ink: d.ink, alpha: 0.95 }); }
      if (f.show !== "x") for (let r = f.row % f.unit; r < ROWS; r += f.unit) if (r > 0) { g.fillStyle = "#FFFFFF"; write(g, minus((f.row - r) / f.unit), 10, r * T + 6, { ink: d.ink, alpha: 0.95 }); }
    }
    return canvas;
  }

  /** Depuis combien d'images cet objet est-il dans cet état ? */
  #age(id: string, on: boolean): number {
    if (this.#was.get(id) !== on) { this.#since.set(id, this.#was.has(id) ? this.#clock : -999); this.#was.set(id, on); }
    return this.#clock - this.#since.get(id)!;
  }

  // ── Ce qui bouge ─────────────────────────────────────────────
  draw(g: Ctx, s: State, clock: number, o: Hint): void {
    const { w, d, pal } = this; this.#clock = clock;
    const find = (id: string) => w.room.entities.find((e) => e.id === id) as Entity;
    // Dans un champ, de petits grains montrent le sens où l'on tombe en ce moment.
    for (const q of w.fields) {
      const x = q.x * Z, y = q.y * Z, ww = q.w * Z, hh = q.h * Z, cx = s.x + 4, cy = s.y + 5, inside = cx >= q.x && cx < q.x + q.w && cy >= q.y && cy < q.y + q.h, sign = inside ? gravity(w, s) : 0;
      if (sign) { g.globalAlpha = 0.14; g.fillStyle = sign > 0 ? "#5CC8FF" : "#FF7AC8"; g.fillRect(x, y, ww, hh); }
      g.fillStyle = sign > 0 ? "#BFEAFF" : sign < 0 ? "#FFC2E8" : pal.maths;
      for (let i = 0; i < 26; i++) { const a = x + dice(i, 41) * ww, b = (((dice(i, 42) * hh + clock * (sign || 0.12) * (0.7 + dice(i, 43))) % hh) + hh) % hh; g.globalAlpha = 0.5; g.fillRect(a | 0, (y + b) | 0, 2, sign ? 7 : 2); }
      g.globalAlpha = 1;
    }
    g.drawImage(this.#still, -MX * T, -MY * T);

    for (const b of w.pulse_blocks) {
      const e = find(b.id) as Extract<Entity, { kind: "pulse-block" }>, on = active(w, b.on, s.used), age = this.#age(b.id, on), x = b.x * Z, y = b.y * Z, ww = b.w * Z, hh = b.h * Z, pop = o.calm ? 0 : Math.max(0, 1 - age / 9);
      if (on) {
        const k = Math.round(pop * 5); nine(g, "bloc-nombre", x - k, y - k, ww + 2 * k, hh + 2 * k);
        if (pop > 0) { g.globalAlpha = pop; g.fillStyle = "#FFFFFF"; g.fillRect(x - k, y - k, ww + 2 * k, hh + 2 * k); }
        g.globalAlpha = 0.16 + 0.06 * Math.sin(clock / 16); g.fillStyle = "#FFE9A8"; g.fillRect(x - 4, y - 4, ww + 8, hh + 8); g.globalAlpha = 1;
      } else {
        g.globalAlpha = 0.3; g.fillStyle = d.ink; g.fillRect(x, y, ww, hh); g.globalAlpha = 0.95; g.fillStyle = "#FFC857";
        const step = (clock >> 3) % 8;
        for (let a = -step; a < ww; a += 8) { const p = Math.max(0, a), q = Math.min(ww, a + 4); if (q > p) { g.fillRect(x + p, y, q - p, 2); g.fillRect(x + ww - q, y + hh - 2, q - p, 2); } }
        for (let a = -step; a < hh; a += 8) { const p = Math.max(0, a), q = Math.min(hh, a + 4); if (q > p) { g.fillRect(x + ww - 2, y + p, 2, q - p); g.fillRect(x, y + hh - q, 2, q - p); } }
        g.globalAlpha = 1;
        const f = forecast(w, b.on, s.used);
        if (o.hints && f.in !== null) for (let i = 0; i < Math.min(8, f.in); i++) { g.fillStyle = "#8CF5B0"; g.fillRect(x + ww / 2 - f.in * 4 + i * 8 + 1, y + (hh >> 1) - 3, 6, 6); }
      }
      const tag = { color: on ? "#FFF2B0" : "#FFFFFF", ink: d.ink, alpha: on ? 1 : 0.92 }, words = predicateWords(e.when);
      if (b.h > b.w) { const right = this.#solid((b.x >> 3) + 1, b.y >> 3); write(g, words, right ? x + ww + 8 : x - 8, y + hh / 2 + 6, { ...tag, align: right ? 1 : -1 }); }
      else write(g, words, x + ww / 2, y - 6, tag);
    }
    for (const b of w.beams) {
      const e = find(b.id) as Extract<Entity, { kind: "pulse-beam" }>, on = active(w, b.on, s.used), age = this.#age(b.id, on), x = b.x * Z, y = b.y * Z, ww = b.w * Z, hh = b.h * Z;
      if (on) {
        const q = Math.min(1, age / 5), wide = Math.round(ww * q);
        g.globalCompositeOperation = "lighter"; g.globalAlpha = 0.28; g.fillStyle = pal.danger; g.fillRect(x - 6, y, ww + 12, hh); g.globalCompositeOperation = "source-over";
        g.globalAlpha = 0.9; g.fillStyle = pal.danger; g.fillRect(x + (ww - wide) / 2, y, wide, hh);
        g.fillStyle = "#FFE3E8"; for (let a = 0; a < hh; a += 4) g.fillRect(x + ww / 2 - 3 + Math.round(Math.sin((a + clock * 5) / 13) * 3), y + a, 6, 4);
        g.globalAlpha = 1;
      } else { g.globalAlpha = 0.6; g.fillStyle = pal.danger; for (let a = (clock >> 2) % 12; a < hh; a += 12) g.fillRect(x + ww / 2 - 1, y + a, 2, 4); g.globalAlpha = 1; }
      nine(g, "cadre-pierre", x - 4, y - 8, ww + 8, 12); nine(g, "cadre-pierre", x - 4, y + hh - 4, ww + 8, 10);
      write(g, predicateWords(e.when), x + ww / 2, y - 12, { color: on ? "#FF9AAE" : "#FFFFFF", ink: d.ink });
    }
    w.crumbles.forEach((c, i) => {
      const t = s.timers[w.refills.length + i]!, p = w.rules.physics.crumble, solid = t === 0 || t > p.respawn_frames, gone = p.respawn_frames - t;
      for (let k = 0; k < c.w / 8; k++) for (let j = 0; j < c.h / 8; j++) {
        const x = (c.x + k * 8) * Z, y = (c.y + j * 8) * Z;
        if (solid) sprite(g, d.crumble, 0, x + (t ? Math.round(Math.sin(clock * 1.7 + k * 2)) : 0), y + (t ? ((clock + k) >> 1) % 2 : 0));
        else { if (gone < 26) { g.globalAlpha = 1 - gone / 26; sprite(g, d.crumble, 0, x, y + (gone * gone) / 7 + dice(k, 4) * 6); } g.globalAlpha = 0.4; g.fillStyle = "#FFFFFF"; g.fillRect(x + 6, y + 6, 4, 2); g.globalAlpha = 1; }
      }
    });
    for (const q of w.springs) {
      const x = q.x * Z, y = q.y * Z, cx = s.x + 4 - (q.x + 4), cy = s.y + 5 - (q.y + 4), hot = Math.abs(cx) < 8 && Math.abs(cy) < 14 && s.spring_v > 0, k = hot ? 0 : 5;
      g.save(); g.translate(x + 8, y + 8); if (q.e.dir !== "up") g.rotate(q.e.dir === "right" ? Math.PI / 2 : -Math.PI / 2);
      g.fillStyle = "#D8DEE9"; for (let a = 0; a < 8 - k; a += 3) g.fillRect(-4 + (a % 2) * 2, 5 - a, 7, 2);
      nine(g, "cadre-or", -8, k ? 0 : -6, 16, 8); g.restore();
    }
    for (const q of w.strips) { g.fillStyle = "#3B1D4F"; for (let a = (clock >> 1) % 24; a < q.w * Z - 10; a += 24) { const x = q.dir > 0 ? q.x * Z + a : (q.x + q.w) * Z - a - 10, y = q.y * Z; for (let i = 0; i < 4; i++) { g.fillRect(x + (q.dir > 0 ? i * 2 : 8 - i * 2), y + 4 + i, 3, 1); g.fillRect(x + (q.dir > 0 ? i * 2 : 8 - i * 2), y + 11 - i, 3, 1); } } }
    w.gates.forEach((q, i) => {
      const x = q.x * Z, y = q.y * Z, ww = q.w * Z, hh = q.h * Z, on = s.gate === i, e = w.room.entities.filter((z) => z.kind === "ratio-gate")[i] as Extract<Entity, { kind: "ratio-gate" }>;
      g.globalAlpha = on ? 0.8 : 0.3; g.fillStyle = pal.maths; g.fillRect(x, y, ww, hh); g.globalAlpha = 0.9; for (let a = 0; a < 3; a++) g.fillRect(x + (((clock >> 1) + a * 7) % ww), y + 3, 2, hh - 6); g.globalAlpha = 1;
      nine(g, "cadre-pierre", x - 6, y - 6, 8, hh + 6); nine(g, "cadre-pierre", x + ww - 2, y - 6, 8, hh + 6); nine(g, "cadre-pierre", x - 8, y - 12, ww + 16, 10);
      write(g, ratioLabel(e.ratio), x + ww / 2, y - 17, { color: "#FFFFFF", ink: d.ink });
    });
    w.doors.forEach((q, i) => {
      const open = isOpen(w, s, q.e), age = this.#age(`porte${i}`, open), k = Math.min(1, age / 14), up = open ? k : 1 - k, x = q.x * Z, y = q.y * Z, ww = q.w * Z, hh = q.h * Z, left = Math.round(hh * (1 - up));
      if (left > 6) { nine(g, "cadre-pierre", x, y, ww, left); g.fillStyle = pal.maths; g.globalAlpha = 0.65; g.fillRect(x + 6, y + 8, ww - 12, Math.max(0, left - 16)); g.globalAlpha = 1; }
      const s0 = q.e.opens.type === "charge" ? predicateWords(q.e.opens.when) : `${w.shards.filter((_, j) => !(s.taken & shardBit(j))).length}`;
      if (q.e.opens.type === "charge") write(g, s0, x + ww / 2, y - 6, { color: open ? "#8CF5B0" : "#FFFFFF", ink: d.ink });
      else if (!open) { sprite(g, "eclat", 0, x + ww / 2 - 7, y - 20); }
    });
    for (const b of w.echoes) { const x = b.x * Z, y = b.y * Z, ww = b.w * Z, hh = b.h * Z; g.globalAlpha = 0.26 + 0.08 * Math.sin(clock / 12); g.fillStyle = pal.danger; g.fillRect(x, y, ww, hh); g.globalAlpha = 0.9; g.strokeStyle = pal.danger; g.lineWidth = 2; g.setLineDash([4, 4]); g.lineDashOffset = -(clock >> 2); g.strokeRect(x + 1, y + 1, ww - 2, hh - 2); g.setLineDash([]); g.globalAlpha = 1; }

    const bob = (i: number) => (o.calm ? 0 : Math.round(Math.sin(clock / 15 + i * 1.3) * 2)), halo = (x: number, y: number, r: number, c: string, a: number) => { g.globalCompositeOperation = "lighter"; g.fillStyle = c; for (const [k, q] of [[1, 0.35], [0.66, 0.5], [0.36, 0.6]] as const) { g.globalAlpha = a * q; g.beginPath(); g.arc(x, y, r * k, 0, 7); g.fill(); } g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; };
    w.refills.forEach((r, i) => { const x = r.x * Z, y = r.y * Z, gone = s.timers[i]! > 0; if (!gone) halo(x, y, 20, "#3BE08A", 0.3); g.globalAlpha = gone ? 0.25 : 1; sprite(g, "recharge", clock >> 3, x - 7, y - 6 + bob(i)); g.globalAlpha = 1; });
    w.orbs.forEach((q, i) => {
      if (s.taken & orbBit(w, i)) return;
      const x = q.x * Z, y = q.y * Z + bob(i), label = opLabel(q.op), c = q.refills ? "#2FA36E" : "#6A4FB8";
      halo(x, y, 24, q.refills ? "#3BE08A" : pal.maths, 0.28); g.fillStyle = d.ink; g.beginPath(); g.arc(x, y, 14, 0, 7); g.fill(); g.fillStyle = c; g.beginPath(); g.arc(x, y, 12, 0, 7); g.fill(); g.fillStyle = "#FFFFFF"; g.globalAlpha = 0.5; g.fillRect(x - 7, y - 9, 6, 2); g.fillRect(x - 9, y - 7, 2, 5); g.globalAlpha = 1;
      write(g, label, x, y + 6, { ink: d.ink });
    });
    w.shards.forEach((q, i) => { if (s.taken & shardBit(i)) return; const x = q.x * Z, y = q.y * Z; halo(x, y, 20, "#FFC857", 0.3); if (q.by_image) { g.strokeStyle = pal.maths; g.lineWidth = 2; g.beginPath(); g.arc(x, y, 12, 0, 7); g.stroke(); } sprite(g, "eclat", (clock >> 3) + i, x - 7, y - 6 + bob(i)); });
    w.bubbles.forEach((b, i) => {
      const x = b.x * Z, y = b.y * Z, gone = s.timers[w.refills.length + w.crumbles.length + i]! > 0, inside = s.bubble === i && s.bubble_wait > 0, r = 18 + (inside ? 2 : 0) + bob(i) / 2, e = w.room.entities.filter((z) => z.kind === "vector-bubble")[i] as Extract<Entity, { kind: "vector-bubble" }>;
      if (o.hints || inside) { g.strokeStyle = "#FFFFFF"; g.lineWidth = 2; g.globalAlpha = inside ? 0.9 : 0.5; g.setLineDash([6, 4]); g.beginPath(); g.moveTo(x, y); g.lineTo(x + b.tx * Z, y + b.ty * Z); g.stroke(); g.setLineDash([]); g.globalAlpha = 1; }
      if (!(s.bubble === i && !inside)) {
        g.globalAlpha = gone ? 0.18 : 0.34; g.fillStyle = pal.maths; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.globalAlpha = gone ? 0.3 : 1; g.strokeStyle = "#FFFFFF"; g.lineWidth = 2; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); g.strokeStyle = pal.maths; g.beginPath(); g.arc(x, y, r - 3, 0, 7); g.stroke();
        g.fillStyle = "#FFFFFF"; g.fillRect(x - 11, y - 9, 6, 3); g.fillRect(x - 12, y - 6, 3, 4); g.globalAlpha = 1;
      }
      write(g, vectorLabel(e.vector), x, y - 24, { ink: d.ink });
    });
    if (w.berry && s.berry === "there") {
      const b = w.berry, x = b.x * 8 * Z, y = b.y * 8 * Z + bob(7);
      halo(x, y, 24, b.kind === "cristal" ? "#7DE3FF" : "#FF6B8A", 0.3);
      if (b.kind === "fraise-ailee") { const f = Math.sin(clock / 5) > 0 ? -5 : 1; g.fillStyle = "#FFFFFF"; for (const k of [-1, 1]) for (let q = 0; q < 4; q++) g.fillRect(x + k * (9 + q * 3) - 2, y + f + q * (f < 0 ? -2 : 2), 4, 5 - q); }
      if (b.kind === "cristal") sprite(g, "cristal", clock >> 3, x - 8, y - 7); else sprite(g, "cerise", clock >> 3, x - 10, y - 11);
      if (b.condition) write(g, predicateWords(b.condition.when), x, y - 14, { ink: d.ink, color: "#BDF3FF" });
    }
  }

  // ── Le renard ────────────────────────────────────────────────
  /** Quelle image du renard pour cet état ? */
  pose(s: State, clock: number): [string, number] {
    if (s.dash > 0) return ["jump", 0];
    if (s.bubble >= 0) return ["crouch", clock >> 4];
    if (s.grip) return ["climb", s.vy ? clock >> 3 : 0];
    if (!s.ground) return ["jump", s.vy * s.g < 0 ? 0 : 1];
    return Math.abs(s.vx) > 12 ? ["run", Math.floor(s.x / 6.5)] : ["idle", clock >> 3];
  }
  fox(g: Ctx, coat: string, x: number, y: number, s: { g: number; face: number; grip?: number }, pose: [string, number], alpha = 1): void {
    g.save(); g.globalAlpha *= alpha; g.translate(Math.round((x + 4) * Z) + (s.grip ?? 0) * 3, Math.round((s.g > 0 ? y + 11 : y) * Z)); g.scale(s.face, s.g); sprite(g, `${coat}-${pose[0]}`, pose[1], -16, -32); g.restore();
  }
  /** L'image du joueur par la transformation de la salle, tournée ou retournée comme il faut. */
  echo(g: Ctx, s: State, pose: [string, number]): void {
    const cx = s.x + 4, cy = s.y + 5.5, a = imageOf(this.w, cx, cy), x = imageOf(this.w, cx + 1, cy), y = imageOf(this.w, cx, cy + 1);
    g.save(); g.globalAlpha = 0.5; g.strokeStyle = this.pal.maths; g.lineWidth = 2; g.setLineDash([2, 6]); g.beginPath(); g.moveTo(cx * Z, cy * Z); g.lineTo(a.x * Z, a.y * Z); g.stroke(); g.setLineDash([]);
    g.globalAlpha = 0.85; g.transform(x.x - a.x, x.y - a.y, y.x - a.x, y.y - a.y, a.x * Z, a.y * Z); g.translate(0, s.g * 11); g.scale(s.face, s.g); sprite(g, `bleu-${pose[0]}`, pose[1], -16, -32); g.restore();
  }
  number(s: State): string | null {
    const { w } = this;
    if (w.cycle > 1 && w.room.charge_start !== null) return `${minus(s.charge)}`;
    if (w.cycle > 1) return String(count(w, s.used));
    if (w.room.charge_start !== null) return minus(s.charge);
    if (s.kn > 0 && w.gates.length) return ratioLabel({ form: "fraction", num: s.kn, den: s.kd });
    return null;
  }
}
