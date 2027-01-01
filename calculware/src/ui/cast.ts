// Portrait animé d'un personnage : corps, tête, visage interchangeable, accessoires.

import cast from "virtual:cast";
import style from "virtual:style";
import type { Mood } from "../content/check-art.ts";
import type { Scenes } from "../schemas/scenes.ts";
import type { Dye } from "../engine/friendship.ts";
import { icon } from "./art.ts";
import { h, replay } from "./dom.ts";

/** Tenue : l'or, ou des aplats qui changent de couleur ; null pour celle d'origine. */
export type Look = { id: string; dyes: Dye[] | "gold" } | null;
const painted = new Map<string, string | Promise<string>>();
/** De l'encre au reflet : les couleurs d'une statue dorée, du plus sombre au plus clair. */
const GOLD: [number, number, number, number][] = [[0, 30, 16, 20], [0.09, 74, 38, 6], [0.3, 166, 98, 8], [0.55, 240, 172, 22], [0.78, 255, 214, 64], [1, 255, 249, 214]];
const shade = Array.from({ length: 256 }, (_, i) => { const v = i / 255, k = Math.max(1, GOLD.findIndex((g) => g[0] >= v)), a = GOLD[k - 1]!, b = GOLD[k]!, u = (v - a[0]) / (b[0] - a[0]); return [1, 2, 3].map((c) => a[c]! + (b[c]! - a[c]!) * u) as [number, number, number]; });

/** Ce qui est plus sombre que ce seuil est de l'encre ; elle n'est pas noire dans tous les styles. */
const INKY = Math.max(42, 18 + style.ink.match(/\w\w/g)!.map((c) => parseInt(c, 16)).reduce((s, v, k) => s + v * [0.35, 0.5, 0.15][k]!, 0));

/** En or, avec deux reflets en biais. */
function gild(d: Uint8ClampedArray, w: number): void {
  for (let i = 0; i < d.length; i += 4) {
    if (!d[i + 3]) continue;
    const lum = 0.35 * d[i]! + 0.5 * d[i + 1]! + 0.15 * d[i + 2]!, at = ((i / 4) % w) + 0.45 * Math.floor(i / 4 / w), wave = (at / w) % 0.62;
    // L'encre reste de l'encre : les reflets ne touchent que les aplats.
    const flat = lum > INKY ? 92 + lum * 0.62 : Math.min(lum, 42), shine = lum > INKY ? (wave > 0.3 && wave < 0.38 ? 46 : wave > 0.41 && wave < 0.43 ? 34 : 0) : 0;
    const [r, v, b] = shade[Math.min(255, Math.round(flat + shine))]!;
    d[i] = r; d[i + 1] = v; d[i + 2] = b;
  }
}
const OUTLINE = [20, 16, 28];
const rgb = (hex: string): number[] => [1, 3, 5].map((k) => parseInt(hex.slice(k, k + 2), 16));
/** Teint les aplats choisis. Un bord est un mélange d'encre et de couleur : il garde la même part d'encre. */
function dye(d: Uint8ClampedArray, dyes: Dye[]): void {
  const jobs = dyes.map((x) => { const from = rgb(x.from).map((v, k) => v - OUTLINE[k]!), to = rgb(x.to).map((v, k) => v - OUTLINE[k]!); return { from, to, len: from.reduce((s, v) => s + v * v, 0) }; });
  for (let i = 0; i < d.length; i += 4) {
    if (!d[i + 3]) continue;
    const v = [0, 1, 2].map((k) => d[i + k]! - OUTLINE[k]!);
    let best: (typeof jobs)[number] | null = null, share = 0, miss = 30;
    for (const j of jobs) {
      const t = (v[0]! * j.from[0]! + v[1]! * j.from[1]! + v[2]! * j.from[2]!) / j.len, off = Math.hypot(...v.map((x, k) => x - t * j.from[k]!));
      if (t > 0.12 && t < 1.16 && off < miss) { best = j; share = Math.min(1, t); miss = off; }
    }
    if (best) for (let k = 0; k < 3; k++) d[i + k] = OUTLINE[k]! + share * best.to[k]!;
  }
}

/** Repeint une image de personnage. Le calcul est fait une fois par image et par tenue, puis gardé. */
function repaint(src: string, look: NonNullable<Look>): Promise<string> {
  const key = look.id + src;
  const job = (async () => {
    const img = new Image(); img.src = src; await img.decode();
    const c = document.createElement("canvas"), w = c.width = img.naturalWidth, ht = c.height = img.naturalHeight, g = c.getContext("2d", { willReadFrequently: true })!;
    g.drawImage(img, 0, 0);
    const px = g.getImageData(0, 0, w, ht);
    if (look.dyes === "gold") gild(px.data, w); else dye(px.data, look.dyes);
    g.putImageData(px, 0, 0);
    const blob = await new Promise<Blob | null>((ok) => c.toBlob(ok, "image/webp", 0.92));
    const url = blob ? URL.createObjectURL(blob) : src;
    painted.set(key, url);
    return url;
  })().catch(() => { painted.set(key, src); return src; });
  painted.set(key, job);
  return job;
}

export class Bust {
  readonly el: HTMLElement;
  #face: HTMLImageElement;
  #id: string;
  #look: Look;

  constructor(id: string, scenes: Scenes, mood: Mood = "calme", look: Look = null) {
    this.#id = id; this.#look = look;
    const layers = cast[id]!;
    const gold = look?.dyes === "gold";
    // Toutes les humeurs sont dorées d'avance : aucun changement de visage ne fait attendre.
    if (gold) for (const l of Object.values(layers)) if (!painted.has(look.id + l.src)) void repaint(l.src, look);
    const image = (k: string) => { const l = layers[k]; if (!l) return null; const [x, y, w, ht] = l.box; const img = h("img", { alt: "", draggable: "false", style: `left:${x}%;top:${y}%;width:${w}%;height:${ht}%` }) as HTMLImageElement; this.#paint(img, l.src, l.outfits); return img; };
    this.#face = h("img", { alt: "", draggable: "false" });
    const props = scenes.characters[id]!.companions.map((p) => {
      const el = icon(p.art, `prop ${p.motion}`);
      el.style.cssText = `left:${p.x}%;top:${p.y}%;width:${p.size}%;--rot:${p.rot}deg`;
      return el;
    });
    this.el = h("div", { class: `bust ${gold ? "golden" : ""}`, "data-character": id, "aria-hidden": "true" }, h("div", { class: "bust-body" }, image("corps")), h("div", { class: "bust-head" }, image("tete"), this.#face, image("devant")), ...props, ...(gold ? [0, 1, 2].map((i) => icon("etincelles", `glint g${i}`)) : []));
    this.mood(mood);
  }

  /** Pose une image, repeinte si besoin. Une tenue de couleur laisse le visage tel quel.
   *  Hors du style d'origine, les tenues sont des images déjà prêtes, chargées quand on les porte. */
  #paint(img: HTMLImageElement, src: string, outfits?: Record<string, string>): void {
    if (style.id !== "original" && this.#look && this.#look.dyes !== "gold") { img.src = outfits?.[this.#look.id] ?? src; return; }
    img.dataset.want = src;
    const look = img === this.#face && this.#look?.dyes !== "gold" ? null : this.#look, ready = look ? painted.get(look.id + src) : src;
    if (typeof ready === "string") { img.src = ready; return; }
    if (!img.src) img.style.visibility = "hidden";
    void (ready ?? repaint(src, look!)).then((url) => { if (img.dataset.want === src) { img.src = url; img.style.visibility = ""; } });
  }

  mood(mood: Mood, move = ""): void {
    const { src, box: [x, y, w, ht] } = cast[this.#id]![`visage-${mood}`]!;
    this.#face.style.cssText = `left:${x}%;top:${y}%;width:${w}%;height:${ht}%`;
    this.#paint(this.#face, src);
    this.el.dataset.mood = mood;
    if (move) { this.el.classList.remove("jump", "shake", "pop"); replay(this.el, move); }
  }
}
