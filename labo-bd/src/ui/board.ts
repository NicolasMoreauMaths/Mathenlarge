// La planche de l'élève, dessinée d'un seul tenant : ce qu'on voit à l'écran est exactement l'image enregistrée.
import { castFigure, place, propSprite } from "./art.ts";
import { bubbleShape, pow } from "./bubbles.ts";
import { clamp, tidyText } from "./dom.ts";
import type { Game } from "./game.ts";
import type { Creation, Photo, PhotoActor } from "../schemas/index.ts";
import { inset, polygons, span, storyMesh, type Point } from "./mesh.ts";

/** Taille de la planche, en pixels de l'image enregistrée. */
export const BOARD = { w: 1600, h: 1200, margin: 34, title: 124, foot: 30 };
const INK = "#17121f";

/** Les cases de la planche, dans l'ordre de lecture. `layout` fait varier les biais et l'ordre des rangées. */
export function boardCells(g: Game, x: Pick<Creation, "photos" | "layout">): Point[][] {
  const n = Math.max(1, x.photos.length), base = g.content.studio.layouts[n - 1]!, rows = x.layout % 4 > 1 ? [...base].reverse().map((r) => [...r].reverse()) : base, { w, h, margin, title, foot } = BOARD, W = w - margin * 2, H = h - margin - title - foot;
  return polygons(storyMesh(rows, x.layout)).map((p) => inset(p.map(([a, b]) => [(a * W) / 100, (b * H) / 100] as Point), 9, W, H).map(([a, b]) => [a + margin, b + title] as Point));
}
const pictures = new Map<string, HTMLImageElement>();
const picture = (src: string): HTMLImageElement => { let i = pictures.get(src); if (!i) { i = new Image(); i.src = src; pictures.set(src, i); } return i; };
const isProp = (g: Game, who: string): boolean => g.content.rules.props.some((p) => p.id === who);
/** Où et à quelle taille : tout est mesuré en pas de la scène, depuis les pieds. */
function sprite(g: Game, backdrop: string, a: PhotoActor): { src: string; x: number; y: number; w: number; h: number; mouth: Point; tall: number } {
  if (isProp(g, a.who)) { const s = propSprite(a.who, a.costume), k = s.w ? s.h : 0; return { src: s.src, x: s.x, y: s.y, w: s.w, h: k, mouth: [0, s.y * 0.75], tall: -s.y }; }
  const m = 60 * (g.content.rules.backdrops.find((b) => b.id === backdrop)?.cast_scale ?? 1), f = castFigure(a.who, a.costume, a.pose, a.outfit); return { src: f.src, x: -f.fx * m, y: -f.fy * m, w: f.w * m, h: f.h * m, mouth: [(f.mx - f.fx) * m, (f.my - f.fy) * m], tall: f.fy * m };
}
export const photoImages = (g: Game, p: Photo): string[] => [place(p.backdrop), ...p.actors.map((a) => sprite(g, p.backdrop, a).src)];
export const loadPhotos = async (g: Game, photos: readonly Photo[]): Promise<void> => { await Promise.all([document.fonts.load("20px Titre"), document.fonts.load("700 20px Texte"), ...photos.flatMap((p) => photoImages(g, p)).map((s) => picture(s).decode().catch(() => {}))]); };

type Ctx = CanvasRenderingContext2D;
const trace = (c: Ctx, poly: readonly Point[]): void => { c.beginPath(); poly.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); };
/** Coupe un texte en lignes équilibrées. */
function wrapText(c: Ctx, text: string, max: number): string[] {
  const cut = (limit: number): string[] => { const out: string[] = []; let line = ""; for (const w of tidyText(text).split(" ")) { const next = line ? `${line} ${w}` : w; if (line && c.measureText(next).width > limit) { out.push(line); line = w; } else line = next; } if (line) out.push(line); return out; };
  const n = cut(max).length; if (n < 2) return cut(max); let width = max; while (width > 60 && cut(width * 0.94).length === n) width *= 0.94; return cut(width);
}
/** Une onomatopée, avec les mêmes éclats et les mêmes lettres dansantes que dans le jeu. */
function drawPow(c: Ctx, text: string, style: string, seed: number, x: number, y: number, w: number): void {
  const el = pow(text, style, seed), k = w / 160; c.save(); c.translate(x, y); c.rotate(-0.1); c.scale(k, k); c.translate(-80, -50); c.lineJoin = "round";
  for (const e of el.querySelectorAll("svg > :not(defs)")) {
    const a = (n: string) => e.getAttribute(n), p = new Path2D(); c.save(); const shift = a("transform")?.match(/-?[\d.]+/g); if (shift) c.translate(Number(shift[0]), Number(shift[1]));
    if (e.tagName === "circle") p.arc(Number(a("cx")), Number(a("cy")), Number(a("r")), 0, 7); else if (e.tagName === "polygon") p.addPath(new Path2D(`M${a("points")!.replaceAll(" ", "L")}Z`)); else p.addPath(new Path2D(a("d")!));
    const fill = a("fill") ?? "none"; if (fill.startsWith("url")) { c.clip(p); c.fillStyle = style === "souffle" ? "#7fd3f28c" : "#ffffff8c"; for (let u = -20; u < 190; u += 5) for (let v = -14; v < 116; v += 5) { c.beginPath(); c.arc(u + (v % 10 ? 2.5 : 0), v, 1.2, 0, 7); c.fill(); } } else if (fill !== "none") { c.fillStyle = fill; c.fill(p); }
    if (a("stroke")) { c.strokeStyle = a("stroke")!; c.lineWidth = Number(a("stroke-width") ?? 1); c.stroke(p); } c.restore();
  }
  const size = (160 * 1.26) / Math.max(text.length, 5.4), letters = [...el.querySelectorAll<HTMLElement>("b:not(.contour) i")]; c.font = `${size}px Titre`; c.textBaseline = "middle"; c.textAlign = "center";
  const wide = letters.map((l) => (l.classList.contains("blanc") ? size * 0.24 : c.measureText(l.textContent!).width * Number(l.style.getPropertyValue("--g")))), all = wide.reduce((s, q) => s + q, 0), fit = Math.min(1, 128 / all);
  for (const back of [true, false]) { let at = 80 - (all * fit) / 2; letters.forEach((l, i) => { const v = (n: string) => parseFloat(l.style.getPropertyValue(n)), q = wide[i]! * fit; if (!l.classList.contains("blanc")) { c.save(); c.translate(at + q / 2, 52 + v("--y") * size); c.rotate((v("--r") * Math.PI) / 180); c.scale(v("--g") * fit, v("--g") * fit); if (back) { c.strokeStyle = c.fillStyle = INK; c.lineWidth = size * 0.24; c.strokeText(l.textContent!, size * 0.03, size * 0.05); } else { c.fillStyle = el.style.getPropertyValue("--mot"); c.fillText(l.textContent!, 0, 0); } c.restore(); } at += q; }); }
  c.restore();
}

interface Box { kind: Parameters<typeof bubbleShape>[0]; lines: string[]; x: number; y: number; w: number; h: number; size: number; actor: PhotoActor | null }
/** Dessine une photo dans une case. */
export function drawPhoto(c: Ctx, g: Game, p: Photo, poly: readonly Point[], seed = 1, frame = 7): void {
  const x0 = Math.min(...poly.map((q) => q[0])), y0 = Math.min(...poly.map((q) => q[1])), W = Math.max(...poly.map((q) => q[0])) - x0, H = Math.max(...poly.map((q) => q[1])) - y0, own = poly.map((q) => [q[0] - x0, q[1] - y0] as Point);
  const cast = p.actors.map((a) => ({ a, s: sprite(g, p.backdrop, a) })).sort((q, r) => r.a.y - q.a.y), star = cast.find((q) => q.a.bubble?.text) ?? cast.find((q) => q.a.who === g.hero.id) ?? cast[0];
  // De près, celui qui parle passe devant les autres.
  if (star && p.framing !== "large") { cast.splice(cast.indexOf(star), 1); cast.push(star); }
  // La caméra : elle ne sort jamais du décor (640 pas sur 360).
  const wide = Math.max(W / 640, H / 360), near = star ? H / star.s.tall : wide, scale = p.framing === "large" || !star ? wide : p.framing === "moyen" ? clamp(near * 0.82, wide * 1.25, wide * 2.2) : clamp(near * 1.5, wide * 1.9, wide * 4.6);
  const many = cast.length ? cast.reduce((s, q) => s + q.a.x, 0) / cast.length : 0, seen = { w: W / scale, h: H / scale }; let cx = p.framing === "serré" && star ? star.a.x : many, cy = p.framing === "large" || !star ? 0 : star.a.y + star.s.tall * (p.framing === "moyen" ? 0.62 : 0.8);
  if (p.framing === "moyen" && star) cx = clamp(many, star.a.x - seen.w * 0.3, star.a.x + seen.w * 0.3); const hold = () => { cx = clamp(cx, -320 + seen.w / 2, 320 - seen.w / 2); cy = clamp(cy, -180 + seen.h / 2, 180 - seen.h / 2); }; hold();
  const X = (x: number) => W / 2 + (x - cx) * scale, Y = (y: number) => H / 2 - (y - cy) * scale, mouth = (q: (typeof cast)[number]): Point => [X(q.a.x) + q.s.mouth[0] * (q.a.flip ? -1 : 1) * scale, Y(q.a.y) + q.s.mouth[1] * scale];
  const room = (y: number, k: number): [number, number] => { const [a, b] = span(own, Math.max(1, y), Math.min(H - 1, Math.max(2, y + k))); return [a + 12, b - 12]; };

  // Les textes, rangés de haut en bas et de gauche à droite.
  const talkers = cast.filter((q) => q.a.bubble?.text && q.s.w).sort((q, r) => q.a.x - r.a.x), boxes: Box[] = []; let bottom = 0;
  for (let size = clamp(Math.min(W / 19, H / 12.5), 21, 40); size > 14; size *= 0.92) {
    boxes.length = 0; let y = 14, row = 0, right = -Infinity;
    for (const t of [...(p.caption ? [{ kind: "caption" as const, text: p.caption, q: null }] : []), ...talkers.map((q) => ({ kind: q.a.bubble!.kind, text: q.a.bubble!.text, q }))]) {
      const loud = t.kind === "shout", f = loud ? size * 1.1 : size, px = f * (loud ? 1.25 : t.kind === "caption" ? 0.75 : t.kind === "thought" ? 1.15 : 0.95), py = f * (loud ? 0.75 : t.kind === "thought" ? 0.85 : 0.5); c.font = `700 ${f}px Texte`;
      const lines = wrapText(c, t.text, t.kind === "caption" ? W * 0.74 : Math.min(W * 0.6, f * 15)), w = Math.max(...lines.map((l) => c.measureText(l).width)) + px * 2, h = lines.length * f * 1.18 + py * 2, at = t.q ? mouth(t.q)[0] : 0;
      let [L, R] = room(y, h); const sink = () => { while (R - L < w && y < H * 0.4) { y += 6; [L, R] = room(y, h); } }; sink(); let x = clamp(at - w / 2, L, Math.max(L, R - w));
      if (right > -Infinity && x < right + 16) { if (t.kind !== "caption" && right + 16 + w <= R && at > right - 40) x = right + 16; else { y += row + 14; row = 0; [L, R] = room(y, h); sink(); x = clamp(at - w / 2, L, Math.max(L, R - w)); } }
      boxes.push({ kind: t.kind, lines, x, y: y + (row ? 8 : 0), w, h, size: f, actor: t.q?.a ?? null }); row = Math.max(row, h + (row ? 8 : 0)); right = x + w;
    }
    bottom = y + row; if (bottom < H * 0.46) break;
  }
  // Un visage caché par une bulle : la caméra monte, tant que le décor le permet.
  if (talkers.length) { const top = Math.min(...talkers.map((q) => Y(q.a.y) - q.s.tall * scale)); if (top < bottom + 8) { cy += (bottom + 8 - top) / scale; hold(); } }

  c.save(); c.translate(x0, y0); c.save(); trace(c, own); c.clip(); c.fillStyle = INK; c.fillRect(0, 0, W, H); c.imageSmoothingQuality = "high";
  const draw = (src: string, x: number, y: number, w: number, h: number) => { const i = picture(src); if (i.complete && i.naturalWidth) c.drawImage(i, x, y, w, h || (w * i.naturalHeight) / i.naturalWidth); };
  draw(place(p.backdrop), X(-320), Y(180), 640 * scale, 360 * scale);
  c.fillStyle = "#17121f24"; const dot = Math.max(5, W / 90); for (let v = 0; v * dot < H; v++) for (let u = 0; u * dot < W; u++) { const r = dot * 0.3 * clamp((v * dot) / H + (u * dot) / W - 0.75, 0, 1); if (r > 0.4) { c.beginPath(); c.arc((u + (v % 2) / 2) * dot, v * dot, r, 0, 7); c.fill(); } }
  for (const { a, s } of cast) {
    if (!isProp(g, a.who)) { c.fillStyle = "#17121f66"; c.beginPath(); c.ellipse(X(a.x), Y(a.y), s.tall * 0.24 * scale, s.tall * 0.05 * scale, 0, 0, 7); c.fill(); }
    c.save(); c.shadowColor = "#17121f70"; const t = c.getTransform(); c.shadowOffsetX = 5 * t.a; c.shadowOffsetY = 3 * t.a; c.translate(X(a.x), Y(a.y)); if (a.flip) c.scale(-1, 1); draw(s.src, s.x * scale, s.y * scale, s.w * scale, s.h * scale); c.restore();
  }
  c.restore(); trace(c, own); c.strokeStyle = INK; c.lineWidth = frame; c.lineJoin = "miter"; c.stroke();
  if (p.word) { const mean = star?.a.x ?? 40, w = clamp(Math.min(W * 0.48, H * 0.85), 90, 420), k = w * 0.62; let y = H - k * 0.62, [L, R] = room(y - k * 0.43, k * 0.9); while (R - L < W * 0.86 && y > H * 0.5) { y -= 6; [L, R] = room(y - k * 0.43, k * 0.9); } drawPow(c, tidyText(p.word.text), p.word.style, seed, X(mean) > W / 2 ? L + w * 0.5 : R - w * 0.5, y, w); }
  for (const b of boxes) {
    const q = b.actor && cast.find((z) => z.a === b.actor)!, m = q ? mouth(q) : null; let target: { x: number; y: number } | null = null; if (m) { const sx = clamp(m[0], b.x + 20, b.x + b.w - 20), sy = m[1] > b.y + b.h ? b.y + b.h : b.y + b.h / 2, d = Math.hypot(m[0] - sx, m[1] - sy) || 1, stop = Math.max(10, d - q!.s.tall * scale * 0.12); target = { x: sx + ((m[0] - sx) * stop) / d - b.x, y: sy + ((m[1] - sy) * stop) / d - b.y }; }
    const look = bubbleShape(b.kind, b.w, b.h, target); c.save(); c.translate(b.x, b.y); c.strokeStyle = INK; c.lineWidth = 6; c.lineJoin = "round"; if (look.dash) c.setLineDash(look.dash.split(" ").map(Number)); for (const d of look.paths) c.stroke(new Path2D(d)); c.fillStyle = look.fill; for (const d of look.paths) c.fill(new Path2D(d));
    c.setLineDash([]); c.fillStyle = INK; c.font = `700 ${b.size}px Texte`; c.textBaseline = "middle"; c.textAlign = b.kind === "caption" ? "left" : "center"; b.lines.forEach((l, i) => c.fillText(l, b.kind === "caption" ? b.size * 0.75 : b.w / 2, b.h / 2 + (i - (b.lines.length - 1) / 2) * b.size * 1.18 + b.size * 0.06)); c.restore();
  }
  c.restore();
}
/** Toute la planche : titre, cases, signature. */
export function drawBoard(canvas: HTMLCanvasElement, g: Game, x: Creation, zoom = 1): void {
  const { w, h, margin, title } = BOARD; canvas.width = w * zoom; canvas.height = h * zoom; const c = canvas.getContext("2d")!; c.scale(zoom, zoom); c.fillStyle = "#fffdf6"; c.fillRect(0, 0, w, h);
  c.fillStyle = "#17121f12"; for (let v = 0; v < h; v += 16) for (let u = (v / 16) % 2 ? 8 : 0; u < w; u += 16) { c.beginPath(); c.arc(u, v, 2.6, 0, 7); c.fill(); }
  const name = tidyText(x.title || g.content.studio.untitled); let size = 66; c.font = `${size}px Titre`; while (size > 30 && c.measureText(name).width > w - margin * 2 - 120) { size -= 3; c.font = `${size}px Titre`; } const tw = c.measureText(name).width + 74;
  c.save(); c.translate(margin - 6, 18); c.rotate(-0.008); for (const [d, fill] of [[7, INK], [0, "#ffc928"]] as const) { c.fillStyle = fill; c.beginPath(); c.moveTo(d, 6 + d); c.lineTo(tw + d, d - 2); c.lineTo(tw - 20 + d, 90 + d); c.lineTo(12 + d, 86 + d); c.closePath(); c.fill(); if (!d) { c.strokeStyle = INK; c.lineWidth = 7; c.stroke(); } }
  c.textBaseline = "middle"; c.textAlign = "left"; c.fillStyle = INK; c.fillText(name, 36, 53); c.restore();
  boardCells(g, x).forEach((poly, i) => { const p = x.photos[i]; if (p) drawPhoto(c, g, p, poly, i + 3); });
  c.font = "700 17px Texte"; c.textAlign = "right"; c.textBaseline = "middle"; c.fillStyle = "#5b5070"; c.fillText("Dessiné avec Labo BD : Code-Héros", w - margin, h - 15);
}
/** L'image de la planche. `null` quand le navigateur l'interdit (jeu ouvert depuis un fichier). */
export function boardImage(g: Game, x: Creation): Promise<Blob | null> { const canvas = document.createElement("canvas"); drawBoard(canvas, g, x, 1.5); return new Promise((done) => { try { canvas.toBlob(done, "image/png"); } catch { done(null); } }); }
