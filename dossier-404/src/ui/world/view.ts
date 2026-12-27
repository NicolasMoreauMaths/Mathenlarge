// Le plan à l'écran : des images posées sur une grille. Le sol et les murs sont assemblés une fois ;
// à chaque instant, on pose les meubles et les personnes du fond vers l'avant, puis la lumière et la météo.
import { inside } from "../../content/grid.ts";
import type { Plan } from "../../schemas/case.ts";
import type { Room, RoomObject } from "../../schemas/room.ts";
import type { Scene, Target } from "../../engine/scene.ts";
import { onWall } from "../../schemas/room.ts";
import { content } from "../app.ts";
import { figureImage, image, objectImage, spot } from "../images.ts";
import { Pen, shade, speck } from "./pen.ts";
import type { Ctx } from "./pen.ts";
import type { Mood } from "../../schemas/moods.ts";
import { Ambience } from "./ambience.ts";
import type { Light } from "./ambience.ts";

export type Mark = "new" | "talk" | "done";
export type Frame = { seconds: number; near: Target | null; glint: (o: RoomObject) => boolean; mark: (suspectId: string) => Mark; visited: (roomId: string) => boolean; calm: boolean; zoom: number; /** part de la largeur cachée par un panneau à droite */ shift: number; /** part de la hauteur cachée par un panneau en bas */ lift: number; /** lampe éteinte par le joueur */ off: (o: RoomObject) => boolean; /** lumières, ombres et météo */ effects: boolean; /** lampe de poche : direction visée, ou null */ torch: number | null };
type Thing = { kind: string; x: number; y: number; w: number; h: number };
/** Un passage entre deux lieux : sa case, les deux lieux, et son sens (upright : on le franchit du nord au sud) */
export type Way = { x: number; y: number; rooms: [string, string]; upright: boolean };
const { sheet, fixtures } = content.sprites, FACE = 96; // points par case dans les textures

const MARGIN = 2, LIGHT = 14; // cases de vide autour du plan ; points de la carte de lumière par case
const canvasOf = (w: number, h: number) => { const c = document.createElement("canvas"); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join();

/** Cet appareil ne suit pas : plus de lumières jusqu'à la fin de la visite */
let weak = false;

export class View {
  readonly canvas: HTMLCanvasElement;
  /** là où l'on dessine : l'écran, ou une feuille transparente que les lumières reprennent */
  #c: Ctx;
  readonly #screen: Ctx;
  readonly #back = canvasOf(1, 1);
  #amb: Ambience | null = null;
  #effects = false;
  #panes: { x: number; y: number }[] = [];
  readonly #case: Plan;
  readonly #size: { w: number; h: number };
  readonly #reveal = new Map<string, number>();
  readonly #light = canvasOf(1, 1);
  #unit = 0;
  #floor = canvasOf(1, 1);
  #sconces: Thing[] = [];
  #cell = 60;
  #dpr = 1;
  #cam: { x: number; y: number; zoom: number } | null = null;
  #steps = new Map<string, { x: number; y: number; d: number }>();
  #time = 0;
  readonly #mood: Mood;
  #zoom = 1;
  /** Les passages du plan, une fois chacun */
  readonly ways: Way[] = [];

  constructor(canvas: HTMLCanvasElement, c: Plan) {
    this.canvas = canvas; this.#c = this.#screen = canvas.getContext("2d", { alpha: false })!; this.#case = c; this.#mood = content.moods[c.ambience.mood]!;
    this.#size = { w: Math.max(...c.rooms.map((r) => r.x + r.w)) + 1, h: Math.max(...c.rooms.map((r) => r.y + r.h)) + 1 };
    for (const r of c.rooms) for (const d of r.doors) if (!this.ways.some((w) => w.x === d.x && w.y === d.y)) this.ways.push({ x: d.x, y: d.y, rooms: [r.id, d.to_room_id], upright: !!this.#roomAt(d.x, d.y - 1) });
    this.resize();
  }
  /** Molette ou pincement ; 1 : la vue normale */
  magnify(ratio: number): void { this.#zoom = Math.min(1.6, Math.max(0.7, this.#zoom * ratio)); }
  /** À appeler quand la fenêtre change de taille */
  resize(): void {
    const w = this.canvas.clientWidth || 1, h = this.canvas.clientHeight || 1;
    this.#dpr = Math.min(2, window.devicePixelRatio || 1);
    this.canvas.width = Math.round(w * this.#dpr); this.canvas.height = Math.round(h * this.#dpr);
    this.#cell = Math.min(96, Math.max(44, Math.min(w / (w < 700 ? 7.6 : 17), h / (h < 500 ? 6.4 : 9.6))));
    // Le décor tient dans environ douze millions de points, même sur un petit appareil
    const unit = Math.round(Math.min(this.#cell * this.#dpr, 120, Math.sqrt(12e6 / (this.#size.w * this.#size.h))));
    if (unit !== this.#unit) { this.#unit = unit; this.#paint(); this.#amb?.floor(this.#floor); }
    this.#pace = { n: 0, time: 0, slow: 0, before: 0, done: false, weak: 0 };
  }
  #pace = { n: 0, time: 0, slow: 0, before: 0, done: false, weak: 0 };
  /** Appareil trop lent : l'image est dessinée un peu moins fine, pour rester fluide. Si cela n'y change rien
   *  (téléphone en économie d'énergie, limité à 30 images par seconde), la finesse d'origine revient.
   *  Les lumières supportent une image plus grossière ; si cela rame encore, le jeu revient au dessin simple. */
  adapt(seconds: number): void {
    const p = this.#pace, rich = this.lit, least = rich ? 0.6 : 1;
    if (p.done || (seconds >= 0.1 && !rich)) return;
    p.n++; p.time += seconds;
    if (p.time < 1.5) return;
    const mean = p.time / p.n, full = Math.min(2, window.devicePixelRatio || 1); p.n = p.time = 0;
    if (rich && mean > 0.045 && (p.before ? mean > p.before * 0.9 : this.#dpr <= least)) { if (++p.weak > 1 || p.before) { weak = true; this.#fine(full); this.#pace = { ...p, before: 0, slow: 0, done: full <= 1 }; return; } }
    if (p.before) {
      if (mean > p.before * 0.9) { this.#fine(full); p.done = true; return; }
      p.before = 0;
    }
    p.slow = mean > 0.028 ? p.slow + 1 : 0;
    if (p.slow < 2 || this.#dpr <= least) return;
    p.slow = 0; p.before = mean; this.#fine(Math.max(least, this.#dpr * 0.75));
  }
  #fine(dpr: number): void {
    this.#dpr = dpr; this.canvas.width = Math.round(this.canvas.clientWidth * dpr); this.canvas.height = Math.round(this.canvas.clientHeight * dpr);
  }

  /** Assemble le sol, les murs, les portes et tout ce qui ne dépasse pas ; à refaire quand les images sont arrivées */
  #paint(): void {
    const { w, h } = this.#size, u = this.#unit, { rooms, ambience } = this.#case;
    this.#floor = canvasOf(w * u, h * u); this.#sconces = []; this.#panes = [];
    const c = this.#floor.getContext("2d")!, p = new Pen(c);
    c.scale(u, u); c.imageSmoothingQuality = "high";
    p.rect(0, 0, w, h, shade(rooms[0]!.look.dark, -0.45));
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (this.#roomAt(x, y) || this.#isDoor(x, y)) continue;
      const near = [[0, 1], [0, -1], [1, 0], [-1, 0], [1, 1], [-1, 1], [1, -1], [-1, -1]].map(([dx, dy]) => this.#roomAt(x + dx!, y + dy!)), around = near.filter((r) => r !== undefined), south = near[0];
      if (!around.length) continue;
      if (around.every((r) => r.outdoor)) { this.#tile(c, `textures/${around[0]!.look.edge ?? fixtures.water}`, x, y, 1, 1); continue; }
      p.rect(x, y, 1.01, 1.01, shade(rooms[0]!.look.dark, 0.06));
      if (!south) continue;
      // La face du mur, visible au nord de chaque pièce
      const face = image(`textures/${south.look.wall}`);
      if (face) c.drawImage(face, (x % 2) * FACE, 0, FACE, face.height, x, y, 1.01, 1);
      const covered = south.objects.some((o) => (o.solid || onWall(o.kind)) && o.y === south.y && x >= o.x && x < o.x + o.w), beside = this.#isDoor(x - 1, y) || this.#isDoor(x + 1, y);
      if (covered || beside || south.outdoor || (x - south.x) % 3 !== 1) continue;
      const thing = { kind: ambience.weather === "none" ? fixtures.sconce : fixtures.window, x, y: y + 1, w: 1, h: 1 };
      if (thing.kind === fixtures.sconce) this.#sconces.push(thing); else this.#panes.push({ x, y: y + 1 });
      this.#put(c, thing);
    }
    for (const r of rooms) {
      this.#tile(c, `textures/${r.look.floor}`, r.x, r.y, r.w, r.h);
      const fall = (x: number, y: number, w: number, h: number, dx: number, dy: number, a: number) => { const g = c.createLinearGradient(dx < 0 ? x + w : x, y, dx < 0 ? x + w + dx : x + dx, y + dy); g.addColorStop(0, `rgba(8,5,10,${a})`); g.addColorStop(1, "rgba(8,5,10,0)"); p.rect(x, y, w, h, g); };
      if (!r.outdoor) { fall(r.x, r.y, r.w, 0.7, 0, 0.7, 0.5); fall(r.x, r.y, 0.4, r.h, 0.4, 0, 0.4); fall(r.x + r.w - 0.3, r.y, 0.3, r.h, -0.3, 0, 0.3); }
      for (const o of [...r.decor, ...r.objects.filter((o) => !o.solid)]) this.#put(c, o);
      for (const d of r.doors) { this.#tile(c, `textures/${fixtures.sill}`, d.x, d.y, 1, 1); p.rect(d.x, d.y, 1, 1, "rgba(20,10,14,.2)"); }
    }
  }
  /** Répète une texture sur un rectangle */
  #tile(c: Ctx, name: string, x: number, y: number, w: number, h: number): void {
    const img = image(name), cells = content.sprites.textures[name.split("/")[1]!] ?? 1;
    if (!img) return;
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
    for (let i = Math.floor(x / cells) * cells; i < x + w; i += cells) for (let j = Math.floor(y / cells) * cells; j < y + h; j += cells) c.drawImage(img, i, j, cells + 0.01, cells + 0.01);
    c.restore();
  }
  /** Pose l'image d'un objet sur la grille ; un rectangle discret la remplace tant qu'elle n'est pas là */
  #put(c: Ctx, o: Thing): void {
    const img = image(objectImage(o)), at = spot(o);
    if (img && at) c.drawImage(img, o.x + at[0], o.y + at[1], at[2], at[3]);
    else { c.fillStyle = "rgba(245,233,206,.12)"; c.fillRect(o.x + 0.1, o.y + 0.1, o.w - 0.2, o.h - 0.2); }
  }
  /** À appeler quand les images sont prêtes */
  repaint(): void {
    this.#paint();
    if (!this.#amb && !weak) try { this.#amb = new Ambience(this.#case, this.#size, this.#mood, this.#panes, (o) => -(spot(o)?.[1] ?? -0.5) - 0.2); } catch (e) { console.warn(e); }
    this.#amb?.floor(this.#floor);
  }
  /** Les lumières sont-elles affichées ? */
  get lit(): boolean { return this.#effects && !weak && !!this.#amb && !this.#amb.lost; }
  /** Un lieu où le détective sort sa lampe de poche */
  get dark(): boolean { return this.#mood.torch; }
  close(): void { this.#amb?.close(); this.#amb = null; }

  #roomAt(x: number, y: number): Room | undefined { return this.#case.rooms.find((r) => inside({ x, y }, r)); }
  #isDoor(x: number, y: number): boolean { return this.#case.rooms.some((r) => r.doors.some((d) => d.x === x && d.y === y)); }

  /** Du point de l'écran (en pixels CSS, depuis le coin du canevas) à la position sur le plan, et inversement */
  toMap(px: number, py: number): { x: number; y: number } { const o = this.#origin(); return { x: (px - o.x) / o.k, y: (py - o.y) / o.k }; }
  toScreen(x: number, y: number): { x: number; y: number } { const o = this.#origin(); return { x: x * o.k + o.x, y: y * o.k + o.y }; }
  #origin(): { x: number; y: number; k: number } {
    const cam = this.#cam ?? { x: 0, y: 0, zoom: 1 }, k = this.#cell * cam.zoom;
    return { k, x: this.canvas.clientWidth / 2 - cam.x * k, y: this.canvas.clientHeight / 2 - cam.y * k };
  }
  /** Ce qui se trouve sous le pointeur ; les personnes passent avant les meubles */
  pick(scene: Scene, px: number, py: number): Target | null {
    const m = this.toMap(px, py);
    for (const s of scene.suspects) if (Math.abs(m.x - s.x) < 0.42 && m.y < s.y + 0.3 && m.y > s.y - 1.35) return { kind: "suspect", id: s.id };
    const objects = this.#case.rooms.flatMap((r) => r.objects);
    const over = (o: RoomObject, rise: number) => m.x >= o.x && m.x < o.x + o.w && m.y >= o.y - rise && m.y < o.y + o.h;
    const hit = objects.find((o) => o.solid && over(o, 0)) ?? objects.find((o) => o.solid && over(o, 0.9)) ?? objects.find((o) => onWall(o.kind) && over({ ...o, y: o.y - 1 }, 0)) ?? null;
    return hit && { kind: "object", id: hit.id };
  }

  /** Le passage sous le pointeur. La zone déborde de la case : le cadre, le mur au-dessus, un peu de sol de chaque côté. */
  pickWay(px: number, py: number): Way | null {
    const m = this.toMap(px, py);
    return this.ways.find((d) => m.x >= d.x - 0.35 && m.x < d.x + 1.35 && m.y >= d.y - (d.upright ? 0.8 : 0.5) && m.y < d.y + 1.35) ?? null;
  }
  /** De quel côté du passage se trouve ce lieu : le pas à faire pour y entrer depuis la case du passage */
  side(d: Way, roomId: string): { x: number; y: number } {
    const r = this.#case.rooms.find((x) => x.id === roomId)!;
    return d.upright ? { x: 0, y: r.y > d.y ? 1 : -1 } : { x: r.x > d.x ? 1 : -1, y: 0 };
  }

  #follow(scene: Scene, f: Frame): void {
    const { w, h } = this.#size, { x, y } = scene.player, k = this.#cell * (this.#cam?.zoom ?? this.#zoom), vw = this.canvas.clientWidth / k, vh = this.canvas.clientHeight / k;
    const hold = (v: number, view: number, size: number) => (size + 2 * MARGIN <= view ? size / 2 : Math.min(size + MARGIN - view / 2, Math.max(view / 2 - MARGIN, v)));
    const to = { x: hold(x, vw, w) + f.shift * vw, y: hold(y - 0.4, vh, h) + f.lift * vh, zoom: f.zoom * this.#zoom };
    if (!this.#cam) { this.#cam = to; return; }
    const ease = (speed: number) => (f.calm ? 1 : 1 - Math.exp(-speed * f.seconds)), c = this.#cam;
    c.x += (to.x - c.x) * ease(5); c.y += (to.y - c.y) * ease(5); c.zoom += (to.zoom - c.zoom) * ease(3);
  }
  #walked(id: string, a: { x: number; y: number }): number {
    const s = this.#steps.get(id) ?? { x: a.x, y: a.y, d: 0 };
    s.d += Math.hypot(a.x - s.x, a.y - s.y); s.x = a.x; s.y = a.y; this.#steps.set(id, s);
    return s.d;
  }

  draw(scene: Scene, f: Frame): void {
    if (!f.calm) this.#time += f.seconds;
    this.#follow(scene, f);
    this.#effects = f.effects;
    const rich = this.lit ? this.#amb : null, wide = this.canvas.clientWidth, high = this.canvas.clientHeight;
    if (rich) { if (this.#back.width !== this.canvas.width || this.#back.height !== this.canvas.height) { this.#back.width = this.canvas.width; this.#back.height = this.canvas.height; } this.#c = this.#back.getContext("2d")!; } else this.#c = this.#screen;
    let c = this.#c; const o = this.#origin(), t = this.#time; let p = new Pen(c);
    c.setTransform(this.#dpr, 0, 0, this.#dpr, 0, 0);
    if (rich) c.clearRect(0, 0, wide, high); else { c.fillStyle = shade(this.#case.rooms[0]!.look.dark, -0.6); c.fillRect(0, 0, wide, high); }
    c.translate(o.x, o.y); c.scale(o.k, o.k);
    if (!rich) c.drawImage(this.#floor, 0, 0, this.#size.w, this.#size.h);
    const { player } = scene;
    // Halo du joueur, au sol
    if (!rich) { const halo = c.createRadialGradient(player.x, player.y, 0.1, player.x, player.y, 1.5); halo.addColorStop(0, "rgba(255,205,120,.30)"); halo.addColorStop(1, "rgba(255,205,120,0)"); p.oval(player.x, player.y, 1.5, 1.1, halo); }
    if (f.near && !rich) this.#outline(p, scene, f.near, t);
    // Du fond vers l'avant
    const things: { y: number; paint: () => void }[] = [], left = -o.x / o.k - 1, top = -o.y / o.k - 1, right = left + this.canvas.clientWidth / o.k + 2, bottom = top + this.canvas.clientHeight / o.k + 3;
    for (const r of this.#case.rooms) {
      for (const b of r.objects) if (b.solid && b.x < right && b.x + b.w > left && b.y < bottom && b.y + b.h > top) things.push({ y: b.y + b.h - 0.2, paint: () => {
        const age = this.#shaken?.id === b.id ? t - this.#shaken.at : 9;
        if (age > 0.9) { this.#put(c, b); return; }
        const x = b.x + b.w / 2, y = b.y + b.h - 0.3;
        c.save(); c.translate(x, y); c.rotate(Math.sin(age * 26) * 0.07 * Math.exp(-age * 4)); c.translate(-x, -y); this.#put(c, b); c.restore();
      } });
      // Le cadre d'une porte se place devant la personne qui la franchit
      for (const d of r.doors) if (this.#roomAt(d.x, d.y - 1) === r) things.push({ y: d.y + 1, paint: () => this.#put(c, { kind: fixtures.door, x: d.x, y: d.y, w: 1, h: 1 }) });
    }
    const person = (id: string, figure: string | undefined, a: { x: number; y: number; facing: Scene["player"]["facing"]; walking: boolean }) => things.push({ y: a.y, paint: () => this.#person(p, figureImage(figure), a, a.walking && !f.calm ? 1 + Math.floor((this.#walked(id, a) * sheet.steps) / 1.5) % sheet.steps : 0, f.calm ? 0 : Math.sin(t * 2.2 + id.length) * 0.012) });
    for (const s of scene.suspects) person(s.id, this.#case.suspects.find((x) => x.id === s.id)!.figure, s);
    person("", undefined, player);
    for (const x of things.sort((a, b) => a.y - b.y)) x.paint();
    if (rich) {
      this.#shine(scene, f, o, t, rich);
      this.#c = c = this.#screen; p = new Pen(c);
      c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(rich.canvas, 0, 0); c.setTransform(this.#dpr, 0, 0, this.#dpr, 0, 0); c.translate(o.x, o.y); c.scale(o.k, o.k);
      for (const b of this.#bugs(scene, t)) { const g = c.createRadialGradient(b.x, b.y, 0, b.x, b.y, 0.14); g.addColorStop(0, `rgba(240,255,170,${b.a})`); g.addColorStop(0.3, `rgba(200,240,110,${b.a * 0.5})`); g.addColorStop(1, "rgba(180,230,90,0)"); p.oval(b.x, b.y, 0.14, 0.14, g); }
      if (f.near) this.#outline(p, scene, f.near, t);
    } else {
      this.#lights(scene, f, o, t);
      this.#weather(scene, p, t);
      if (!f.calm) this.#dust(p, scene, t);
    }
    this.#arrows(p, scene, f, t);
    for (const r of this.#case.rooms) if (r.id === scene.room_id) for (const x of r.objects) if (f.glint(x)) this.#glint(p, x, t);
    for (const s of scene.suspects) if ((this.#reveal.get(s.room_id) ?? 0) > 0.4 && s.room_id === scene.room_id) this.#bubble(p, s.x, s.y - 1.5 + (f.calm ? 0 : Math.sin(t * 2 + s.x) * 0.03), f.mark(s.id));
  }

  /** Une image de la planche : une ligne par direction (de face, de profil, de dos), la première colonne est l'arrêt */
  #person(p: Pen, name: string, a: { x: number; y: number; facing: Scene["player"]["facing"] }, step: number, breath: number): void {
    const { c } = p, img = image(name), w = sheet.width / sheet.cell, h = sheet.height / sheet.cell, row = a.facing === "down" ? 0 : a.facing === "up" ? 2 : 1;
    p.oval(a.x, a.y + 0.2, 0.3, 0.13, "rgba(8,5,10,.28)"); p.oval(a.x, a.y + 0.2, 0.22, 0.09, "rgba(8,5,10,.28)");
    if (!img) return;
    c.save(); c.translate(a.x, a.y + 0.22 + sheet.foot / sheet.cell); if (a.facing === "left") c.scale(-1, 1); if (!step) c.scale(1, 1 + breath);
    c.drawImage(img, step * sheet.width, row * sheet.height, sheet.width, sheet.height, -w / 2, -h, w, h); c.restore();
  }

  /** Fait bouger un meuble que l'on vient de toucher */
  shake(id: string): void { this.#shaken = { id, at: this.#time }; }
  #shaken: { id: string; at: number } | null = null;

  #outline(p: Pen, scene: Scene, near: Target, t: number): void {
    const a = 0.65 + Math.sin(t * 4) * 0.2, { c } = p;
    c.save(); c.globalAlpha = a; c.shadowColor = "#ffcf7a"; c.shadowBlur = 14 * this.#dpr;
    if (near.kind === "suspect") { const s = scene.suspects.find((x) => x.id === near.id)!; c.strokeStyle = "#ffcf7a"; c.lineWidth = 0.05; c.beginPath(); c.ellipse(s.x, s.y + 0.22, 0.4, 0.19, 0, 0, 7); c.stroke(); }
    else { const o = this.#case.rooms.flatMap((r) => r.objects).find((x) => x.id === near.id)!; if (onWall(o.kind)) p.frame(o.x + 0.02, o.y - 0.97, o.w - 0.04, 0.86, "#ffcf7a", 0.05, 0.06); else p.frame(o.x - 0.04, o.y - 0.04, o.w + 0.08, o.h + 0.08, "#ffcf7a", 0.06, 0.12); }
    c.restore();
  }
  /** Le souffle lent de la veilleuse d'un passage, de 0 à 1 */
  #breath(d: Way, t: number, calm: boolean): number { return calm ? 0.6 : (Math.sin(t * 2.1 + d.x + d.y) + 1) / 2; }
  /** Deux chevrons dorés sur le seuil de chaque passage du lieu où l'on est : ils montrent par où l'on sort.
   *  Ils brillent plus fort tant que le lieu d'en face n'a pas été visité. */
  #arrows(p: Pen, scene: Scene, f: Frame, t: number): void {
    const { c } = p;
    for (const d of this.ways) {
      if (!d.rooms.includes(scene.room_id) || (this.#reveal.get(scene.room_id) ?? 0) < 0.5) continue;
      const to = d.rooms.find((id) => id !== scene.room_id)!, out = this.side(d, to), k = this.#breath(d, t, f.calm), fresh = !f.visited(to);
      // les chevrons s'effacent sous les pieds de celui qui passe : il marche dessus, pas dessous
      const under = Math.min(1, Math.max(0, Math.min(...[scene.player, ...scene.suspects].map((a) => Math.hypot(a.x - d.x - 0.5, a.y - 0.4 - d.y - 0.5))) - 0.6) * 2);
      if (!under) continue;
      c.save(); c.globalAlpha = (fresh ? 0.62 + k * 0.38 : 0.4 + k * 0.25) * under; c.shadowColor = "#ffb450"; c.shadowBlur = (fresh ? 12 : 7) * this.#dpr;
      for (const i of [0, 1]) {
        const s = -0.2 + i * 0.3 + (f.calm ? 0 : k * 0.07), x = d.x + 0.5 + out.x * s, y = d.y + 0.5 + out.y * s, a = 0.21, b = 0.13;
        p.line([x - out.y * a - out.x * b, y - out.x * a - out.y * b, x + out.x * b, y + out.y * b, x + out.y * a - out.x * b, y + out.x * a - out.y * b], i ? "#ffe2a6" : "#ffcf7a", 0.075);
      }
      c.restore();
    }
  }
  #glint(p: Pen, o: RoomObject, t: number): void {
    const x = o.x + o.w / 2, y = o.y - (o.solid ? 0.35 : -0.3), { c } = p;
    const g = c.createRadialGradient(x, y, 0, x, y, 0.95); g.addColorStop(0, "rgba(255,226,150,.38)"); g.addColorStop(1, "rgba(255,226,150,0)"); p.oval(x, y, 0.95, 0.95, g);
    for (let i = 0; i < 3; i++) {
      const k = (Math.sin(t * 2.6 + i * 2.1) + 1) / 2, s = 0.05 + k * 0.13, a = x + [-0.3, 0.28, 0.02][i]! * Math.min(o.w, 2), b = y + [-0.12, 0.08, -0.32][i]!;
      c.save(); c.globalAlpha = 0.35 + k * 0.65; p.shape([a, b - s, a + s * 0.2, b - s * 0.2, a + s, b, a + s * 0.2, b + s * 0.2, a, b + s, a - s * 0.2, b + s * 0.2, a - s, b, a - s * 0.2, b - s * 0.2], "#fff3c9"); c.restore();
    }
  }
  #bubble(p: Pen, x: number, y: number, mark: Mark): void {
    const ink = "#2a1d1a", fill = mark === "new" ? "#f2b45a" : mark === "done" ? "#cfe3cf" : "#f6ecd2";
    p.rect(x - 0.24, y - 0.2, 0.48, 0.34, fill, 0.13); p.shape([x - 0.07, y + 0.12, x + 0.07, y + 0.12, x, y + 0.24], fill);
    if (mark === "talk") for (const d of [-0.11, 0, 0.11]) p.oval(x + d, y - 0.03, 0.032, 0.032, ink);
    if (mark === "done") p.line([x - 0.09, y - 0.03, x - 0.02, y + 0.05, x + 0.11, y - 0.1], "#2f6b4c", 0.05);
    if (mark === "new") { p.line([x, y - 0.13, x, y - 0.02], ink, 0.055); p.oval(x, y + 0.07, 0.034, 0.034, ink); }
  }

  /** Les lucioles du jardin */
  #bugs(scene: Scene, t: number): { x: number; y: number; a: number }[] {
    const r = this.#case.rooms.find((x) => x.id === scene.room_id)!;
    if (!r.outdoor || !this.#mood.fireflies) return [];
    return Array.from({ length: this.#mood.fireflies }, (_, i) => ({ x: r.x + 0.5 + speck(i, 31) * (r.w - 1) + Math.sin(t * (0.3 + speck(i, 32) * 0.3) + i) * 1.1, y: r.y + 0.5 + speck(i, 33) * (r.h - 1) + Math.cos(t * (0.25 + speck(i, 34) * 0.3) + i * 2) * 0.7, a: Math.max(0, Math.sin(t * (0.7 + speck(i, 35) * 0.6) + i * 2.4)) ** 0.7 }));
  }
  /** Un double éclair doux toutes les douze secondes environ ; aucun si le joueur demande moins d'animations */
  #flash(t: number): number { const s = (t + 7) % 12; return Math.exp(-s * 5) * 0.75 + (s > 0.55 ? Math.exp(-(s - 0.55) * 2.4) * 0.5 : 0); }
  #shine(scene: Scene, f: Frame, o: { x: number; y: number; k: number }, t: number, amb: Ambience): void {
    const M = this.#mood, lights: Light[] = [], vec = (hex: string) => rgb(hex).split(",").map((v) => (Number(v) / 255) ** 1.25) as [number, number, number];
    for (const r of this.#case.rooms) {
      const to = r.id === scene.room_id ? 1 : f.visited(r.id) ? 0.42 : 0.03, now = this.#reveal.get(r.id) ?? to, v = now + (to - now) * (f.calm ? 1 : 1 - Math.exp(-4 * f.seconds)); this.#reveal.set(r.id, v);
      if (v < 0.04) continue;
      for (const x of [...r.objects.filter((x) => !f.off(x)), ...this.#sconces.filter((x) => inside(x, r))]) {
        const g = content.lights[x.kind]; if (!g) continue;
        const live = g.flicker && !f.calm ? 0.86 + Math.sin(t * 9 + x.x) * 0.07 + Math.sin(t * 23 + x.y) * 0.05 + Math.sin(t * 3.1 + x.x * 3) * 0.05 : 1;
        lights.push({ x: x.x + x.w / 2, y: x.y + x.h - 0.35 - g.height * 0.55, r: g.radius * 1.75, color: vec(g.color), a: 1.25 * live, skip: Math.max(x.w, x.h) / 2 + 0.25, bulb: 0.75 * live, up: g.height * 0.5 });
      }
      if (!r.outdoor) for (let i = 0, n = Math.max(1, Math.round(r.w / 8)); i < n; i++) lights.push({ x: r.x + (r.w * (i + 0.5)) / n, y: r.y + r.h * 0.45, r: Math.max(6, r.w * 0.75), color: [1, 0.72, 0.42], a: 0.42, skip: 9 });
    }
    // Une veilleuse chaude dans chaque passage : sa lumière s'étale sur le sol des deux côtés
    for (const d of this.ways) {
      const v = Math.max(...d.rooms.map((id) => this.#reveal.get(id) ?? 0)), k = 0.82 + this.#breath(d, t, f.calm) * 0.3;
      if (v > 0.2) lights.push({ x: d.x + 0.5, y: d.y + 0.5, r: 3.4, color: [1, 0.72, 0.4], a: 1.15 * k * Math.min(1, v + 0.25), skip: 0.05, bulb: 0.3 * k * v });
    }
    const me = scene.player;
    if (f.torch !== null) lights.push({ x: me.x + Math.cos(f.torch) * 0.2, y: me.y - 0.15 + Math.sin(f.torch) * 0.2, r: 8.5, color: [1, 0.93, 0.76], a: 1.5, skip: 0.45, dir: f.torch, cone: 0.86 });
    lights.push({ x: me.x, y: me.y - 0.2, r: 3, color: [1, 0.82, 0.58], a: f.torch === null ? 0.75 : 0.5, skip: 0.6 });
    const { beacon } = this.#case.ambience;
    if (beacon) lights.push({ x: beacon.x, y: beacon.y, r: beacon.radius, color: [1, 0.95, 0.78], a: 2.6, skip: 1.2, dir: f.calm ? 2.4 : t * 0.55, cone: 0.955, bulb: 1 });
    for (const b of this.#bugs(scene, t)) lights.push({ x: b.x, y: b.y, r: 1.4, color: [0.8, 0.9, 0.4], a: b.a * 0.32, skip: 9 });
    amb.render(this.#back, { x: o.x, y: o.y, k: o.k, dpr: this.#dpr, w: this.canvas.clientWidth, h: this.canvas.clientHeight }, { t, lights, people: [me, ...scene.suspects], reveal: (id) => this.#reveal.get(id) ?? 0, me, flash: M.storm && !f.calm ? this.#flash(t) : 0, calm: f.calm });
  }

  /** Une carte de lumière à faible résolution, multipliée au décor : sombre partout, chaude près des lampes */
  #lights(scene: Scene, f: Frame, o: { x: number; y: number; k: number }, t: number): void {
    const vw = this.canvas.clientWidth / o.k, vh = this.canvas.clientHeight / o.k, L = this.#light, w = Math.ceil(vw * LIGHT), h = Math.ceil(vh * LIGHT);
    if (L.width !== w || L.height !== h) { L.width = w; L.height = h; }
    const c = L.getContext("2d")!;
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = "source-over"; c.fillStyle = "#15111c"; c.fillRect(0, 0, w, h);
    c.setTransform(LIGHT, 0, 0, LIGHT, (o.x / o.k) * LIGHT, (o.y / o.k) * LIGHT); c.globalCompositeOperation = "lighter";
    const glow = (x: number, y: number, r: number, color: string, a: number) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${color},${a})`); g.addColorStop(0.45, `rgba(${color},${a * 0.42})`); g.addColorStop(1, `rgba(${color},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };
    for (const r of this.#case.rooms) {
      const here = r.id === scene.room_id, to = here ? 1 : f.visited(r.id) ? 0.36 : 0.03, now = this.#reveal.get(r.id) ?? to, v = now + (to - now) * (f.calm ? 1 : 1 - Math.exp(-4 * f.seconds));
      this.#reveal.set(r.id, v);
      if (v < 0.02) continue;
      c.save(); c.beginPath(); c.rect(r.x - 1, r.y - 1.8, r.w + 2, r.h + 2.8); c.clip();
      c.globalAlpha = v;
      c.fillStyle = r.outdoor ? "#7a93a3" : "#94808a"; c.fillRect(r.x - 1, r.y - 1, r.w + 2, r.h + 2);
      // Les meubles hauts dépassent du mur : la lumière s'éteint en douceur au-dessus
      const top = c.createLinearGradient(0, r.y - 1.8, 0, r.y - 1); top.addColorStop(0, "rgba(148,128,138,0)"); top.addColorStop(1, r.outdoor ? "#7a93a3" : "#94808a"); c.fillStyle = top; c.fillRect(r.x, r.y - 1.8, r.w, 0.8);
      // Le plafonnier
      if (!r.outdoor) for (let i = 0, n = Math.max(1, Math.round(r.w / 9)); i < n; i++) glow(r.x + (r.w * (i + 0.5)) / n, r.y + r.h * 0.45, Math.max(4.6, Math.min(r.w, r.h) * 0.85), "255,200,130", 0.7);
      for (const x of [...r.objects.filter((x) => !f.off(x)), ...this.#sconces.filter((x) => inside(x, r))]) { const g = content.lights[x.kind]; if (g) glow(x.x + x.w / 2, x.y + x.h - 0.4 - g.height, g.radius, rgb(g.color), 0.85 * (g.flicker && !f.calm ? 0.86 + Math.sin(t * 9 + x.x) * 0.06 + Math.sin(t * 23) * 0.05 : 1)); }
      c.restore();
    }
    for (const d of this.ways) { const v = Math.max(...d.rooms.map((id) => this.#reveal.get(id) ?? 0)); if (v > 0.2) { c.globalAlpha = Math.min(1, v + 0.2); glow(d.x + 0.5, d.y + 0.5, 1.9, "255,196,120", 0.62 + this.#breath(d, t, f.calm) * 0.22); } }
    c.globalAlpha = 1;
    glow(scene.player.x, scene.player.y - 0.4, 3, "255,214,150", 0.5);
    const m = this.#c;
    m.save(); m.setTransform(this.#dpr, 0, 0, this.#dpr, 0, 0); m.globalCompositeOperation = "multiply"; m.imageSmoothingEnabled = true; m.imageSmoothingQuality = "high"; m.drawImage(L, 0, 0, w, h, 0, 0, (w / LIGHT) * o.k, (h / LIGHT) * o.k); m.restore();
  }
  #weather(scene: Scene, p: Pen, t: number): void {
    const { weather } = this.#case.ambience, { c } = p;
    if (weather === "none") return;
    for (const r of this.#case.rooms) {
      if (!r.outdoor || (this.#reveal.get(r.id) ?? 0) < 0.2) continue;
      c.save(); c.globalAlpha = this.#reveal.get(r.id)!; c.beginPath(); c.rect(r.x - 1, r.y - 0.9, r.w + 2, r.h + 1.8); c.clip();
      if (weather === "fog") for (let i = 0; i < r.w; i++) { const x = r.x - 3 + ((speck(i, 1) * (r.w + 6) + t * (0.15 + speck(i, 2) * 0.25)) % (r.w + 6)), y = r.y + speck(i, 3) * r.h, s = 1.6 + speck(i, 4) * 1.8, g = c.createRadialGradient(x, y, 0, x, y, s); g.addColorStop(0, "rgba(190,206,214,.15)"); g.addColorStop(1, "rgba(190,206,214,0)"); p.oval(x, y, s, s * 0.6, g); }
      else for (let i = 0; i < r.w * r.h; i++) { const fast = weather === "rain" ? 9 : 1.2, x = r.x + speck(i, 5) * r.w + (weather === "snow" ? Math.sin(t + i) * 0.2 : 0), y = r.y + ((speck(i, 6) * r.h + t * fast) % r.h); if (weather === "rain") p.line([x, y, x - 0.04, y + 0.3], "rgba(190,215,230,.35)", 0.018); else p.oval(x, y, 0.035, 0.035, "rgba(255,255,255,.7)"); }
      c.restore();
    }
  }
  #dust(p: Pen, scene: Scene, t: number): void {
    const r = this.#case.rooms.find((x) => x.id === scene.room_id)!;
    if (r.outdoor) return;
    for (let i = 0; i < 22; i++) { const x = r.x + ((speck(i, 11) * r.w + t * 0.06 * (speck(i, 12) - 0.3) + r.w * 9) % r.w), y = r.y + ((speck(i, 13) * r.h - t * 0.05 * speck(i, 14) + r.h * 99) % r.h), a = 0.1 + 0.22 * (Math.sin(t * 0.9 + i * 3) + 1) / 2; p.oval(x, y, 0.018, 0.018, `rgba(255,232,180,${a})`); }
  }
}
