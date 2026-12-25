// La montagne, chapitre par chapitre : le renard court de salle en salle. La voie normale monte vers la droite,
// la face B (« réciproque ») revient sur ses pas, plus haut.
import type { Content } from "../content/types.ts";
import type { FaceRef, Profile } from "../engine/profile.ts";
import { broughtBack, faceCleared, faceOf, isCleared, medalRank, reachable, unlocked } from "../engine/profile.ts";
import { MEDALS } from "../schemas/common.ts";
import { backdrop, type Ctx, type Decor, decorOf, dice, frames, H, nine, sheet, sizeOf, sprite, tileAt, view, W, weather, widthOf, write, MX, MY } from "./art.ts";
import type { Nav } from "./controls.ts";

type Node = { face: "a" | "b"; i: number; x: number; row: number };
type Page = { decor: Decor; nodes: Node[]; ground: (c: number) => number; still: HTMLCanvasElement };
export type Spot = FaceRef & { room: string };
export type MapDeps = { content: Content; profile: () => Profile; calm: () => boolean; free: boolean; onPlay: (s: Spot) => void; onMove: () => void; onStep: (chapter: string) => void; onBack: () => void };

const T = 16;
export class MapScene {
  readonly d: MapDeps; page = 0; #at = 0; #fox = { x: 0, y: 0, vy: 0, face: 1 }; #clock = 0; #pages: Page[] = []; #turn: { from: number; t: number } | null = null; #hop = 0; #deny = 0; #hover = -1; #quiet = false;
  constructor(d: MapDeps) { this.d = d; this.rebuild(); this.goTo(d.profile().resume); }

  rebuild(): void { this.#pages = this.d.content.chapters.map((_, k) => this.#paint(k)); }
  get chapter() { return this.d.content.chapters[this.page]!; }
  get #nodes(): Node[] { return this.#pages[this.page]!.nodes; }
  get spot(): Spot { const n = this.#nodes[this.#at]!; return { chapter: this.chapter.id, face: n.face, room: faceOf(this.d.content, { chapter: this.chapter.id, face: n.face }).face.rooms[n.i]!.id }; }
  /** Se place sur une salle, ou sur la première salle pas encore franchie. */
  goTo(s: Spot | null): void {
    const { content: c } = this.d, p = this.d.profile();
    if (!s) for (const ch of c.chapters) { const open = reachable(c, p, { chapter: ch.id, face: "a" }), next = open.find((r) => !isCleared(p, r.id)); if (next) { s = { chapter: ch.id, face: "a", room: next.id }; break; } }
    const k = Math.max(0, c.chapters.findIndex((x) => x.id === s?.chapter)); this.page = k;
    this.#at = Math.max(0, this.#nodes.findIndex((n) => n.face === s?.face && c.chapters[k]!.faces.find((f) => f.id === n.face)!.rooms[n.i]!.id === s?.room));
    this.#land();
  }
  #land(): void { const n = this.#nodes[this.#at]!; this.#fox = { x: n.x * T, y: n.row * T, vy: 0, face: 1 }; }
  open(n: Node): boolean { const f = { chapter: this.chapter.id, face: n.face }; return this.d.free || reachable(this.d.content, this.d.profile(), f).some((r) => r === faceOf(this.d.content, f).face.rooms[n.i]); }

  #paint(k: number): Page {
    const ch = this.d.content.chapters[k]!, decor = decorOf(ch.id), a = ch.faces[0]!.rooms.length, b = ch.faces[1]!.rooms.length, nodes: Node[] = [];
    const xa = (i: number) => 5 + (i * 30) / (a - 1), rise = (i: number) => 17 - Math.round((i * 3) / (a - 1));
    for (let i = 0; i < a; i++) nodes.push({ face: "a", i, x: Math.round(xa(i)) + 0.5, row: rise(i) });
    for (let i = 0; i < b; i++) nodes.push({ face: "b", i, x: 33.5 - i * 7, row: 9 - (i >> 1) });
    const ground = (c: number) => { let q = 17; for (const n of nodes) if (n.face === "a" && c >= n.x - 1.6) q = n.row; return q; };
    const high = (c: number, r: number) => nodes.some((n) => n.face === "b" && Math.abs(c + 0.5 - n.x) < 2.6 && r >= n.row && r < n.row + 2);
    const solid = (c: number, r: number) => r >= ground(c) || high(c, r), { c: still, g } = sheet(W + MX * 32, H + MY * 32);
    g.translate(MX * T, MY * T);
    const put = (name: string, x: number, row: number, dy = 2) => { const s = sizeOf(name); sprite(g, name, 0, x * T - s.w / 2, row * T - s.h + dy); };
    if (decor.tree.length) { for (let c = -7; c < 48; c += 3) if (dice(c, k, 31) > 0.62 && !nodes.some((n) => n.face === "a" && Math.abs(n.x - c) < 1.4)) put(decor.tree[Math.floor(dice(c, k, 2) * decor.tree.length)]!, c + 0.5, ground(c), 5); g.globalCompositeOperation = "source-atop"; g.globalAlpha = 0.42; g.fillStyle = decor.bottom; g.fillRect(-MX * T, -MY * T, still.width, still.height); g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; }
    if (k === 0) put("maison", 0.5, ground(0), 2);
    for (let c = -MX; c < 40 + MX; c++) for (let r = 0; r < 22 + MY; r++) if (solid(c, r) && !solid(c, r - 1) && dice(c, r, k) < 0.5 && !nodes.some((n) => Math.abs(n.x - c - 0.5) < 1.2 && n.row === r)) { const q = Math.floor(dice(c, r, 8) ** 1.7 * frames(decor.deco)), s = sizeOf(decor.deco, q); if (s.w > 18 && (!solid(c + 1, r) || solid(c + 1, r - 1) || !solid(c - 1, r) || solid(c - 1, r - 1))) continue; sprite(g, decor.deco, q, c * T + 8 - s.w / 2, r * T - s.h + 2); }
    for (let c = -MX; c < 40 + MX; c++) for (let r = 0; r < 22 + MY; r++) if (solid(c, r)) { tileAt(g, decor.tiles, c, r, solid); const deep = r - ground(c); if (deep > 0) { g.globalAlpha = Math.min(0.8, deep * 0.24); g.fillStyle = decor.ink; g.fillRect(c * T, r * T, T, T); g.globalAlpha = 1; } }
    // De petites dalles relient les deux voies.
    const last = nodes[a - 1]!, first = nodes[a]!; for (let i = 0; i < 2; i++) sprite(g, decor.crumble, 0, (last.x + 1.6 - i * 0.6) * T, (last.row - 2 - i * 2) * T);
    void first;
    if (k === this.d.content.chapters.length - 1) { nine(g, "cadre-or", 36.6 * T, 11.8 * T, 2 * T, 2.2 * T); write(g, "Σ", 37.6 * T, 13.5 * T, { color: "#FFF2B0", ink: decor.ink, scale: 1.5 }); }
    return { decor, nodes, ground, still };
  }

  // ── Commandes ────────────────────────────────────────────────
  nav(k: Nav): void {
    if (this.#turn) return;
    const list = this.#nodes, n = list[this.#at]!;
    if (k === "back") return this.d.onBack();
    if (k === "ok") return this.play();
    if (k === "left" || k === "right") {
      const s = k === "right" ? 1 : -1, near = list.map((q, i) => ({ q, i })).filter(({ q }) => q.face === n.face && (q.x - n.x) * s > 0).sort((a, b) => (a.q.x - b.q.x) * s)[0];
      if (near) this.#move(near.i); else this.flip(s);
      return;
    }
    const to = list.map((q, i) => ({ q, i })).filter(({ q }) => q.face === (k === "up" ? "b" : "a") && q.face !== n.face).sort((a, b) => Math.abs(a.q.x - n.x) - Math.abs(b.q.x - n.x))[0];
    if (to) this.#move(to.i);
  }
  #move(i: number): void { if (i === this.#at) return; this.#hop = this.#nodes[i]!.face !== this.#nodes[this.#at]!.face ? 1 : 0; this.#at = i; this.d.onStep(this.chapter.id); }
  /** Chapitre voisin. */
  flip(s: number): void {
    const to = this.page + s; if (to < 0 || to >= this.#pages.length) return;
    this.#turn = this.d.calm() ? null : { from: this.page, t: 0 }; this.page = to;
    const list = this.#nodes, a = list.map((q, i) => ({ q, i })).filter(({ q }) => q.face === "a"); this.#at = (s > 0 ? a[0]! : a.at(-1)!).i;
    this.#land(); this.#fox.face = s; this.d.onMove();
  }
  play(): void { const n = this.#nodes[this.#at]!; if (this.open(n)) this.d.onPlay(this.spot); else this.#deny = 14; }
  /** Souris ou doigt, en pixels du dessin. Renvoie vrai si quelque chose est sous le pointeur. */
  point(x: number, y: number, press: boolean): boolean {
    const X = x - view.ox, Y = y - view.oy, i = this.#nodes.findIndex((n) => Math.abs(n.x * T - X) < 24 && Y > n.row * T - 46 && Y < n.row * T + 14), side = x < 40 && this.page > 0 ? -1 : x > view.w - 40 && this.page < this.#pages.length - 1 ? 1 : 0;
    this.#hover = i;
    if (press && !this.#turn) { if (i >= 0) { if (i === this.#at) this.play(); else this.#move(i); } else if (side && Y > 60 && Y < 280) this.flip(side); }
    return i >= 0 || (side !== 0 && Y > 60 && Y < 280);
  }

  tick(): void {
    this.#clock++; if (this.#deny > 0) this.#deny--;
    if (this.#turn && ++this.#turn.t >= 30) this.#turn = null;
    const n = this.#nodes[this.#at]!, f = this.#fox, dx = n.x * T - f.x, pg = this.#pages[this.page]!;
    if (this.#hop) {
      // D'une voie à l'autre : un grand bond, en bleu.
      const dy = n.row * T - f.y; f.x += dx * 0.16; f.y += dy * 0.16; f.face = Math.abs(dx) > 2 ? Math.sign(dx) : f.face; if (Math.hypot(dx, dy) < 2) { f.x = n.x * T; f.y = n.row * T; this.#hop = 0; }
      return;
    }
    if (Math.abs(dx) > 0.5) { const v = Math.min(Math.abs(dx), Math.max(2.6, Math.abs(dx) * 0.09)); f.x += Math.sign(dx) * v; f.face = Math.sign(dx); }
    const floor = n.face === "a" ? pg.ground(Math.floor(f.x / T)) * T : n.row * T;
    if (f.y > floor + 1) f.y = Math.max(floor, f.y - 5); else if (f.y < floor - 1) f.y = Math.min(floor, f.y + 4);
  }

  /** « quiet » : un menu est ouvert, on ne garde que le paysage. */
  draw(g: Ctx, quiet = false): void {
    this.#quiet = quiet;
    const t = this.#turn, calm = this.d.calm(), p = t ? 1 - (1 - t.t / 30) ** 3 : 1;
    if (!t) return this.#page(g, this.page, true, calm);
    const s = this.page > t.from ? 1 : -1, edge = Math.round(s > 0 ? view.w * (1 - p) : view.w * p);
    for (const [k, x, lo, hi] of [[t.from, s > 0 ? edge - view.w : edge, s > 0 ? 0 : edge, s > 0 ? edge : view.w], [this.page, s > 0 ? edge : edge - view.w, s > 0 ? edge : 0, s > 0 ? view.w : edge]] as const) { g.save(); g.beginPath(); g.rect(lo, 0, hi - lo, view.h); g.clip(); g.translate(x, 0); this.#page(g, k, false, calm); g.restore(); }
  }
  #page(g: Ctx, k: number, live: boolean, calm: boolean): void {
    const { content: c } = this.d, p = this.d.profile(), pg = this.#pages[k]!, ch = c.chapters[k]!, d = pg.decor, ink = d.ink;
    backdrop(g, d, 300 + k * 260 + (calm ? 0 : this.#clock * 0.12), 0, false); weather(g, d, this.#clock, ch.theme.wind, false, calm);
    g.save(); g.translate(view.ox, view.oy); g.drawImage(pg.still, -MX * T, -MY * T);
    const shut = !this.d.free && !unlocked(c, p, ch.faces[0]!.unlock);
    pg.nodes.forEach((n, i) => {
      const r = ch.faces.find((f) => f.id === n.face)!.rooms[n.i]!, q = p.rooms[r.id], done = isCleared(p, r.id), at = live && i === this.#at, x = n.x * T, y = n.row * T, open = this.d.free || reachable(c, p, { chapter: ch.id, face: n.face }).includes(r), here = live && this.#hover === i;
      // Un socle de pierre, doré quand la salle est franchie.
      nine(g, done ? "cadre-or" : "cadre-pierre", x - 14, y - 6, 28, 12); if (!open) { g.globalAlpha = 0.6; g.fillStyle = ink; g.fillRect(x - 14, y - 6, 28, 12); g.globalAlpha = 1; }
      if (q?.medal) sprite(g, `piece-${q.medal}`, calm ? 0 : (this.#clock >> 3) + i, x - 8, y - (at ? 58 : 28) + Math.round(Math.sin(this.#clock / 18 + i) * 2));
      else if (open && !done && !at) { const b = Math.round(Math.sin(this.#clock / 12) * 3); g.fillStyle = "#FFC857"; g.fillRect(x - 2, y - 26 + b, 4, 10); g.fillRect(x - 5, y - 18 + b, 10, 3); g.fillRect(x - 3, y - 15 + b, 6, 3); }
      const berry = c.collectibles.find((b) => b.room === r.id); if (berry && p.collectibles.includes(berry.id)) sprite(g, berry.kind === "cristal" ? "cristal" : "cerise", 0, x + 8, y - 22);
      write(g, `${n.i + 1}`, x, y + 6, { ink, color: at ? "#FFC857" : open ? "#FFFFFF" : "#8F86AE" });
      if (at || here) { g.strokeStyle = "#FFC857"; g.lineWidth = 2; g.strokeRect(x - 17, y - 9, 34, 18); }
    });
    for (const f of ch.faces) if (f.id === "b") { const n = pg.nodes.find((q) => q.face === "b")!; write(g, "Face B", n.x * T - 8, (n.row + 3) * T + 4, { ink, color: "#FFD9A0" }); }
    if (live) {
      const f = this.#fox, n = pg.nodes[this.#at]!, run = Math.abs(n.x * T - f.x) > 1, x = f.x + (this.#deny ? Math.sin(this.#deny * 2) * 3 : 0);
      g.save(); g.translate(Math.round(x), Math.round(f.y - (this.#hop ? 0 : 6))); g.scale(f.face, 1); sprite(g, `${this.#hop ? "bleu" : "renard"}-${this.#hop ? "jump" : run ? "run" : "idle"}`, run ? this.#clock >> 2 : this.#clock >> 3, -16, -32); g.restore();
    }
    g.restore(); weather(g, d, this.#clock, ch.theme.wind, true, calm);
    if (!this.#quiet) this.#words(g, k, live, shut);
  }
  #words(g: Ctx, k: number, live: boolean, shut: boolean): void {
    const { content: c } = this.d, p = this.d.profile(), ch = c.chapters[k]!, ink = this.#pages[k]!.decor.ink, mid = view.w / 2, top = Math.max(0, view.oy) + 52;
    g.globalAlpha = 0.3; g.fillStyle = ink; g.fillRect(0, top - 24, view.w, 64); g.globalAlpha = 1;
    write(g, `${ch.order}. ${ch.name}`, mid, top + 8, { ink, scale: 2 });
    write(g, `${ch.altitude.from} m → ${ch.altitude.to.toLocaleString("fr-FR")} m`, mid, top + 32, { ink, color: "#FFE3A0" });
    for (const s of [-1, 1]) if (c.chapters[k + s] && live) { const x = s < 0 ? 22 : view.w - 22, y = view.h / 2 - 14 + (this.d.calm() ? 0 : 0), b = Math.round(Math.sin(this.#clock / 16) * 2) * s; g.fillStyle = ink; for (let i = 0; i < 12; i++) g.fillRect(x + b + s * (6 - i) - 3, y - i - 2, 7, 2 * i + 5); g.fillStyle = "#FFC857"; for (let i = 0; i < 9; i++) g.fillRect(x + b + s * (4 - i) - 1, y - i, 3, 2 * i + 1); }
    if (!live) return;
    // La salle choisie, écrite dans la roche.
    const n = this.#nodes[this.#at]!, r = ch.faces.find((f) => f.id === n.face)!.rooms[n.i]!, q = p.rooms[r.id], open = this.open(n), y = view.oy + H - 22, face = ch.faces.find((f) => f.id === n.face)!;
    g.globalAlpha = 0.72; g.fillStyle = ink; g.fillRect(0, y - 34, view.w, 60); g.globalAlpha = 1;
    write(g, open ? r.name : "Pas encore ouverte", mid, y - 3, { ink, scale: 2, color: open ? "#FFFFFF" : "#C3B8E6" });
    const sec = (v: number) => `${v.toFixed(1).replace(".", ",")} s`, next = MEDALS.filter((m) => medalRank(m) > medalRank(q?.medal ?? null))[0], berry = c.collectibles.find((b) => b.room === r.id);
    const say = !open ? (n.i ? "Franchis d'abord la salle d'avant." : shut ? "Termine d'abord la voie normale du chapitre d'avant." : lockText(c, p, face.unlock)) : [q?.best_frames ? `Record ${sec(q.best_frames / 60)}` : q?.clears ? "Franchie" : "À découvrir", next && q?.clears ? `${{ argent: "Argent", or: "Or", sigma: "Σ" }[next]} sous ${sec(r.medals[next])}` : "", berry ? (p.collectibles.includes(berry.id) ? (berry.kind === "cristal" ? "Cristal rapporté" : "Cerise rapportée") : berry.kind === "cristal" ? "Un cristal à trouver" : "Une cerise à trouver") : ""].filter(Boolean).join("   ·   ");
    write(g, say, mid, y + 16, { ink, color: "#FFE3A0" });
  }
}
function lockText(c: Content, p: Profile, u: { type: string; chapter?: string; face?: string; collectibles?: number }): string {
  if (!u.chapter) return "";
  const name = c.chapters.find((x) => x.id === u.chapter)!.name;
  if (!faceCleared(c, p, { chapter: u.chapter, face: u.face as "a" })) return `Termine d'abord la voie normale : ${name}.`;
  const left = (u.collectibles ?? 0) - broughtBack(c, p, u.chapter).length;
  return left > 0 ? `Rapporte encore ${left} cerise${left > 1 ? "s" : ""} ou cristal de ce chapitre.` : "";
}
