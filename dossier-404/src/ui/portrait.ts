// Le portrait d'un suspect.
import type { Suspect } from "../schemas/suspect.ts";
import { h } from "./dom.ts";
import { portraitUrl } from "./images.ts";

export type Mood = "calm" | "uneasy" | "caught";
export function portrait(s: Suspect, mood: Mood = "calm", className = ""): HTMLElement {
  return h("span", { class: `portrait ${mood} ${className}`, style: `--tint:${s.avatar_color}` }, h("img", { src: portraitUrl(s.figure, mood), alt: "", draggable: "false" }));
}
