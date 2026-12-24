// Portrait animé d'un personnage : corps, tête, visage interchangeable, accessoires.

import cast from "virtual:cast";
import type { Mood } from "../content/check-art.ts";
import type { Scenes } from "../schemas/scenes.ts";
import { icon } from "./art.ts";
import { h, replay } from "./dom.ts";

const gilded = new Map<string, string | Promise<string>>();
/** De l'encre au reflet : les couleurs d'une statue dorée, du plus sombre au plus clair. */
const GOLD: [number, number, number, number][] = [[0, 30, 16, 20], [0.09, 74, 38, 6], [0.3, 166, 98, 8], [0.55, 240, 172, 22], [0.78, 255, 214, 64], [1, 255, 249, 214]];
const shade = Array.from({ length: 256 }, (_, i) => { const v = i / 255, k = Math.max(1, GOLD.findIndex((g) => g[0] >= v)), a = GOLD[k - 1]!, b = GOLD[k]!, u = (v - a[0]) / (b[0] - a[0]); return [1, 2, 3].map((c) => a[c]! + (b[c]! - a[c]!) * u) as [number, number, number]; });

/** Change une image de personnage en or, avec deux reflets en biais. */
function gild(src: string): Promise<string> {
  const job = (async () => {
    const img = new Image(); img.src = src; await img.decode();
    const c = document.createElement("canvas"), w = c.width = img.naturalWidth, ht = c.height = img.naturalHeight, g = c.getContext("2d", { willReadFrequently: true })!;
    g.drawImage(img, 0, 0);
    const px = g.getImageData(0, 0, w, ht), d = px.data;
    for (let i = 0; i < d.length; i += 4) {
      if (!d[i + 3]) continue;
      const lum = 0.35 * d[i]! + 0.5 * d[i + 1]! + 0.15 * d[i + 2]!, at = ((i / 4) % w) + 0.45 * Math.floor(i / 4 / w), wave = (at / w) % 0.62;
      // L'encre reste de l'encre : les reflets ne touchent que les aplats.
      const flat = lum > 42 ? 92 + lum * 0.62 : lum, shine = lum > 42 ? (wave > 0.3 && wave < 0.38 ? 46 : wave > 0.41 && wave < 0.43 ? 34 : 0) : 0;
      const [r, v, b] = shade[Math.min(255, Math.round(flat + shine))]!;
      d[i] = r; d[i + 1] = v; d[i + 2] = b;
    }
    g.putImageData(px, 0, 0);
    const blob = await new Promise<Blob | null>((ok) => c.toBlob(ok, "image/webp", 0.92));
    const url = blob ? URL.createObjectURL(blob) : src;
    gilded.set(src, url);
    return url;
  })().catch(() => { gilded.set(src, src); return src; });
  gilded.set(src, job);
  return job;
}

export class Bust {
  readonly el: HTMLElement;
  #face: HTMLImageElement;
  #id: string;
  #gold: boolean;

  constructor(id: string, scenes: Scenes, mood: Mood = "calme", gold = false) {
    this.#id = id; this.#gold = gold;
    const layers = cast[id]!;
    // Toutes les humeurs sont dorées d'avance : aucun changement de visage ne fait attendre.
    if (gold) for (const l of Object.values(layers)) if (!gilded.has(l.src)) void gild(l.src);
    const image = (k: string) => { const l = layers[k]; if (!l) return null; const [x, y, w, ht] = l.box; const img = h("img", { alt: "", draggable: "false", style: `left:${x}%;top:${y}%;width:${w}%;height:${ht}%` }) as HTMLImageElement; this.#paint(img, l.src); return img; };
    this.#face = h("img", { alt: "", draggable: "false" });
    const props = scenes.characters[id]!.companions.map((p) => {
      const el = icon(p.art, `prop ${p.motion}`);
      el.style.cssText = `left:${p.x}%;top:${p.y}%;width:${p.size}%;--rot:${p.rot}deg`;
      return el;
    });
    this.el = h("div", { class: `bust ${gold ? "golden" : ""}`, "data-character": id, "aria-hidden": "true" }, h("div", { class: "bust-body" }, image("corps")), h("div", { class: "bust-head" }, image("tete"), this.#face, image("devant")), ...props, ...(gold ? [0, 1, 2].map((i) => icon("etincelles", `glint g${i}`)) : []));
    this.mood(mood);
  }

  /** Pose une image, dorée si besoin. La dorure est calculée une fois par image, puis gardée. */
  #paint(img: HTMLImageElement, src: string): void {
    img.dataset.want = src;
    const ready = this.#gold ? gilded.get(src) : src;
    if (typeof ready === "string") { img.src = ready; return; }
    if (!img.src) img.style.visibility = "hidden";
    void (ready ?? gild(src)).then((url) => { if (img.dataset.want === src) { img.src = url; img.style.visibility = ""; } });
  }

  mood(mood: Mood, move = ""): void {
    const { src, box: [x, y, w, ht] } = cast[this.#id]![`visage-${mood}`]!;
    this.#face.style.cssText = `left:${x}%;top:${y}%;width:${w}%;height:${ht}%`;
    this.#paint(this.#face, src);
    this.el.dataset.mood = mood;
    if (move) { this.el.classList.remove("jump", "shake", "pop"); replay(this.el, move); }
  }
}
