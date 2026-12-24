// Portrait animé d'un personnage : corps, tête, visage interchangeable, accessoires.

import cast from "virtual:cast";
import type { Mood } from "../content/check-art.ts";
import type { Scenes } from "../schemas/scenes.ts";
import { icon } from "./art.ts";
import { h, replay } from "./dom.ts";

export class Bust {
  readonly el: HTMLElement;
  #face: HTMLImageElement;
  #id: string;

  constructor(id: string, scenes: Scenes, mood: Mood = "calme") {
    this.#id = id;
    const layers = cast[id]!;
    const image = (k: string) => { const l = layers[k]; if (!l) return null; const [x, y, w, ht] = l.box; return h("img", { src: l.src, alt: "", draggable: "false", style: `left:${x}%;top:${y}%;width:${w}%;height:${ht}%` }); };
    this.#face = h("img", { alt: "", draggable: "false" });
    const props = scenes.characters[id]!.companions.map((p) => {
      const el = icon(p.art, `prop ${p.motion}`);
      el.style.cssText = `left:${p.x}%;top:${p.y}%;width:${p.size}%;--rot:${p.rot}deg`;
      return el;
    });
    this.el = h("div", { class: "bust", "data-character": id, "aria-hidden": "true" }, h("div", { class: "bust-body" }, image("corps")), h("div", { class: "bust-head" }, image("tete"), this.#face, image("devant")), ...props);
    this.mood(mood);
  }

  mood(mood: Mood, move = ""): void {
    const { src, box: [x, y, w, ht] } = cast[this.#id]![`visage-${mood}`]!;
    this.#face.src = src;
    this.#face.style.cssText = `left:${x}%;top:${y}%;width:${w}%;height:${ht}%`;
    this.el.dataset.mood = mood;
    if (move) { this.el.classList.remove("jump", "shake", "pop"); replay(this.el, move); }
  }
}
