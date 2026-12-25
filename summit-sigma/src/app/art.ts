// Les images du jeu : une planche de sprites, des décors en couches, une police de pixels. Tout est décrit par des données.
import artJson from "../data/art.json";
import decorsJson from "../data/decors.json";

export type Rect = [number, number, number, number];
export type Layer = { file: string; w: number; h: number; y: number; speed: number; top: string | null; bottom: string | null };
export type Decor = { tiles: string; spikes: string; crumble: string; deco: string; deco_chance: number; tree: string[]; tree_chance: number; layers: string; top: string; bottom: string; weather: string; tint: string[]; tint_to?: string[]; tint_alpha: number; ink: string; leaf: string[] };
const art = artJson as unknown as { roles: string[]; sprites: Record<string, Rect[]>; layers: Record<string, Layer[]> };
const decors = decorsJson as unknown as { title: Decor; chapters: Record<string, Decor> };
export const decorOf = (chapter: string): Decor => decors.chapters[chapter] ?? decors.title;
export const layersOf = (d: Decor): Layer[] => art.layers[d.layers]!;
export const ROLE = Object.fromEntries(art.roles.map((r, i) => [r, i]));
export const FONT = "'Sigma Pixel'";

export type Ctx = CanvasRenderingContext2D;
/** Taille du dessin : deux pixels d'image pour un pixel du moteur. */
export const Z = 2, W = 640, H = 352;
/** Ce que l'écran montre : au moins une salle entière, et plus si la fenêtre est large ou haute. (ox, oy) : le coin de la salle. */
export const view = { w: W, h: H, ox: 0, oy: 0 };
/** Débord dessiné autour d'une salle, en tuiles : la roche continue au-delà des bords. */
export const MX = 8, MY = 4;
export function fit(width: number, height: number): void {
  const k = Math.min(width / W, height / H);
  view.w = Math.min(W + MX * 32, Math.ceil(width / k / 2) * 2); view.h = Math.min(H + MY * 32, Math.ceil(height / k / 2) * 2);
  view.ox = Math.round((view.w - W) / 2); view.oy = Math.round((view.h - H) / 2);
}
export function sheet(w: number, h: number): { c: HTMLCanvasElement; g: Ctx } {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  const g = c.getContext("2d")!; g.imageSmoothingEnabled = false;
  return { c, g };
}
let atlas: HTMLImageElement;
const pictures = new Map<string, HTMLImageElement>();
export const picture = (file: string): HTMLImageElement => pictures.get(file)!;

const load = (src: string) => new Promise<HTMLImageElement>((done, fail) => { const i = new Image(); i.onload = () => done(i); i.onerror = () => fail(new Error(`image absente : ${src.slice(0, 60)}`)); i.src = src; });
/** « url » donne l'adresse d'un fichier de public/ (ou son contenu, dans la version en un seul fichier). */
export async function loadArt(url: (path: string) => string): Promise<void> {
  const files = Object.values(art.layers).flat().map((l) => l.file), face = new FontFace("Sigma Pixel", `url(${url("polices/sigma-pixel.woff2")})`);
  document.fonts.add(face);
  const [a] = await Promise.all([load(url("images/planche.png")), face.load(), ...files.map(async (f) => pictures.set(f, await load(url(`images/${f}`))))]);
  atlas = a;
}

export const frames = (name: string): number => art.sprites[name]!.length;
export const sizeOf = (name: string, k = 0): { w: number; h: number } => { const r = art.sprites[name]![k]!; return { w: r[2], h: r[3] }; };
export function sprite(g: Ctx, name: string, k: number, x: number, y: number, w?: number, h?: number): void {
  const list = art.sprites[name]!, r = list[((k % list.length) + list.length) % list.length]!;
  g.drawImage(atlas, r[0], r[1], r[2], r[3], Math.round(x), Math.round(y), w ?? r[2], h ?? r[3]);
}
/** Morceau d'un sprite. */
export function piece(g: Ctx, name: string, k: number, sx: number, sy: number, sw: number, sh: number, x: number, y: number, w = sw, h = sh): void {
  const r = art.sprites[name]![k]!;
  g.drawImage(atlas, r[0] + sx, r[1] + sy, sw, sh, x, y, w, h);
}
/** Cadre de 48 × 48 étiré sans déformer ses coins (8 pixels). */
export function nine(g: Ctx, name: string, x: number, y: number, w: number, h: number): void {
  const c = Math.min(8, w >> 1, h >> 1), xs: [number, number, number, number][] = [[0, c, x, c], [48 - c, c, x + w - c, c]];
  const tile = (sx: number, sy: number, sw: number, sh: number, dx: number, dy: number, dw: number, dh: number) => {
    for (let a = 0; a < dw; a += sw) for (let b = 0; b < dh; b += sh) piece(g, name, 0, sx, sy, Math.min(sw, dw - a), Math.min(sh, dh - b), dx + a, dy + b);
  };
  tile(16, 16, 16, 16, x + c, y + c, w - 2 * c, h - 2 * c);
  tile(16, 0, 16, c, x + c, y, w - 2 * c, c); tile(16, 48 - c, 16, c, x + c, y + h - c, w - 2 * c, c);
  for (const [sx, sw, dx] of xs) { tile(sx, 16, sw, 16, dx, y + c, sw, h - 2 * c); tile(sx, 0, sw, c, dx, y, sw, c); tile(sx, 48 - c, sw, c, dx, y + h - c, sw, c); }
}

// ── Texte de pixels ────────────────────────────────────────────
/** Taille où un carreau de la police vaut un nombre entier de pixels : les points des i restent détachés. */
const PX = `${56 / 3}px ${FONT}`;
const texts = new Map<string, HTMLCanvasElement>();
/** Texte net, cerné d'un trait sombre, dessiné une fois puis gardé. */
export function textImage(s: string, color: string, ink: string): HTMLCanvasElement {
  const key = `${s}|${color}|${ink}`, old = texts.get(key);
  if (old) return old;
  const probe = sheet(8, 8).g; probe.font = PX;
  // « AB→ » : le vecteur s'écrit avec sa flèche au-dessus des deux lettres.
  const plain = s.replace(/([A-Z]{2})→/g, "$1"), long = (q: string) => Math.round(probe.measureText(q).width), marks: [number, number][] = []; let cut = 0; for (const m of s.matchAll(/([A-Z]{2})→/g)) { const from = m.index - cut++; marks.push([long(plain.slice(0, from)), long(plain.slice(0, from + 2))]); }
  const w = Math.ceil(probe.measureText(plain).width) + 6, base = sheet(w, 28), one = sheet(w, 28);
  base.g.font = PX; base.g.textBaseline = "alphabetic"; base.g.fillStyle = "#FFFFFF"; base.g.fillText(plain, 3, 20);
  for (const [a, b] of marks) { base.g.fillRect(a + 3, 5, b - a - 1, 1); base.g.fillRect(b, 4, 1, 3); base.g.fillRect(b - 1, 3, 1, 5); }
  const d = base.g.getImageData(0, 0, w, 28);
  for (let i = 3; i < d.data.length; i += 4) d.data[i] = d.data[i]! > 110 ? 255 : 0;
  base.g.putImageData(d, 0, 0);
  const tint = (c: string) => { const t = sheet(w, 28); t.g.drawImage(base.c, 0, 0); t.g.globalCompositeOperation = "source-in"; t.g.fillStyle = c; t.g.fillRect(0, 0, w, 28); return t.c; };
  const dark = tint(ink), light = tint(color);
  for (const [x, y] of [[-2, 0], [2, 0], [0, -2], [0, 2], [-1, -1], [1, -1], [-1, 1], [1, 1], [0, 3]] as const) one.g.drawImage(dark, x, y);
  one.g.drawImage(light, 0, 0);
  if (texts.size > 600) texts.clear();
  texts.set(key, one.c);
  return one.c;
}
/** Écrit, centré en x (align 0), à droite de x (1) ou à gauche (−1) ; y : la ligne du bas des lettres. */
export function write(g: Ctx, s: string, x: number, y: number, o: { color?: string; ink?: string; scale?: number; align?: -1 | 0 | 1; alpha?: number } = {}): void {
  const { color = "#FFFFFF", ink = "#1B1733", scale = 1, align = 0, alpha = 1 } = o, i = textImage(s, color, ink), w = i.width * scale, h = 28 * scale, a = g.globalAlpha;
  g.globalAlpha = a * alpha;
  g.drawImage(i, Math.round(align === 0 ? x - w / 2 : align > 0 ? x : x - w), Math.round(y - 20 * scale), Math.round(w), Math.round(h));
  g.globalAlpha = a;
}
export const widthOf = (s: string): number => textImage(s, "#FFFFFF", "#1B1733").width - 6;

/** Nombre entre 0 et 1, toujours le même pour les mêmes entrées : le décor ne change jamais d'une visite à l'autre. */
export function dice(...n: number[]): number {
  let h = 2166136261;
  for (const v of n) { h ^= Math.round(v * 16) + 0x9e37; h = Math.imul(h, 16777619); h ^= h >>> 13; }
  h = Math.imul(h ^ (h >>> 15), 0x5bd1e995); h ^= h >>> 14;
  return (h >>> 0) / 4294967296;
}
export const mix = (a: string, b: string, t: number): string => { const p = (s: string, i: number) => parseInt(s.slice(i, i + 2), 16); return "#" + [1, 3, 5].map((i) => Math.round(p(a, i) * (1 - t) + p(b, i) * t).toString(16).padStart(2, "0")).join(""); };

/** Décor lointain. « shift » : déplacement de la caméra en pixels ; « far » : avancée dans la face, de 0 à 1 (la lumière change). */
export function backdrop(g: Ctx, d: Decor, shift: number, far: number, tinted = true): void {
  const list = layersOf(d), { w, h, oy } = view;
  g.fillStyle = d.top; g.fillRect(0, 0, w, h);
  for (const l of list) {
    const x = -((((shift * l.speed) % l.w) + l.w) % l.w), im = picture(l.file), y = l.y + oy;
    if (l.top && y > 0 && l === list[0]) { g.fillStyle = l.top; g.fillRect(0, 0, w, y); }
    for (let a = Math.round(x); a < w; a += l.w) g.drawImage(im, a, y);
    if (l.bottom && y + l.h < h) { g.fillStyle = l.bottom; g.fillRect(0, y + l.h, w, h - y - l.h); }
  }
  if (!tinted) return;
  const to = d.tint_to ?? d.tint, k = g.createLinearGradient(0, 0, 0, h);
  k.addColorStop(0, mix(d.tint[0]!, to[0]!, far)); k.addColorStop(1, mix(d.tint[1]!, to[1]!, far));
  g.globalAlpha = d.tint_alpha + far * 0.12; g.fillStyle = k; g.fillRect(0, 0, w, h); g.globalAlpha = 1;
}

/** Tuile assemblée par quarts, selon ses voisines : bords, coins et intérieurs se raccordent toujours. */
export function tileAt(g: Ctx, tiles: string, c: number, r: number, solid: (c: number, r: number) => boolean): void {
  for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) {
    const v = solid(c, r + dy), h = solid(c + dx, r), odd = dice(c, r, 3) > 0.5 ? "2" : "", left = dx < 0, up = dy < 0;
    const role = !v && !h ? (up ? (left ? "tl" : "tr") : left ? "bl" : "br") : !v ? (up ? "t" : "b") + odd : !h ? (left ? "l" : "r") + odd : dice(c, r, 9) > 0.86 ? "f2" : "f";
    const sx = left ? 0 : 8, sy = up ? 0 : 8;
    piece(g, tiles, ROLE[role]!, sx, sy, 8, 8, c * 16 + sx, r * 16 + sy);
  }
}

/** Feuilles, neige, lucioles ou braises : leur place dépend seulement du temps, rien n'est tiré au sort. */
export function weather(g: Ctx, d: Decor, t: number, wind: number, front: boolean, calm: boolean): void {
  const n = calm ? 14 : 44, W = view.w, H = view.h;
  for (let i = front ? 0 : 1; i < n; i += 2) {
    const a = dice(i, 1), b = dice(i, 2), c = dice(i, 3), sp = 0.5 + c;
    g.fillStyle = d.leaf[i % d.leaf.length]!;
    if (d.weather === "snow") { const y = (b * H + t * sp * 0.9) % (H + 8) - 4, x = (((a * W + Math.sin(t / 50 + i) * 9 + t * wind * sp * 1.4) % W) + W) % W, s = c > 0.7 ? 3 : 2; g.globalAlpha = front ? 0.9 : 0.55; g.fillRect(x | 0, y | 0, s, s); }
    else if (d.weather === "leaves") { const x = (a * W + t * sp * (0.5 + Math.abs(wind) * 2)) % (W + 12) - 6, y = (b * H + t * 0.24 * sp + Math.sin(t / 34 + i * 2) * 12 + H) % H, f = Math.sin(t / 9 + i) > 0; g.globalAlpha = front ? 0.85 : 0.5; g.fillRect(x | 0, y | 0, f ? 4 : 2, f ? 2 : 3); }
    else if (d.weather === "motes") { const x = (a * W + Math.sin(t / 90 + i) * 26 + W) % W, y = (b * H - t * 0.13 * sp + H * 9999) % H, p = 0.5 + 0.5 * Math.sin(t / 24 + i * 1.7); g.globalAlpha = 0.15 + 0.6 * p; g.fillRect(x | 0, y | 0, 2, 2); if (p > 0.85) { g.fillRect((x | 0) - 2, y | 0, 6, 2); g.fillRect(x | 0, (y | 0) - 2, 2, 6); } }
    else { const x = (a * W + t * sp * (1 + wind * 3)) % (W + 8) - 4, y = (b * H - t * 0.4 * sp + Math.sin(t / 22 + i) * 7 + H * 9999) % H; g.globalAlpha = (front ? 0.9 : 0.5) * (0.5 + 0.5 * Math.sin(t / 7 + i)); g.fillRect(x | 0, y | 0, c > 0.5 ? 3 : 2, 2); }
  }
  g.globalAlpha = 1;
}
