// Le salon, le soir. Les dépenses cochées et les situations en cours changent
// le décor : soupe fumante, pain sec, givre, médecin… Rien n'est décidé ici.

import type { Content } from "../content/types.ts";
import type { EFFECTS, Expense } from "../schemas/household.ts";
import { houseStage } from "./river.ts";
import { glue, h } from "../ui/dom.ts";

type Effect = (typeof EFFECTS)[number];
/** Calques posés sur l'image du salon (1600 × 900) : gauche, haut, largeur, hauteur. */
const LAYERS: Record<string, [number, number, number, number]> = {"docteur": [21, 374, 334, 396], "frere_content": [561, 342, 261, 299], "frere_malade": [554, 320, 275, 329], "frere_triste": [540, 378, 287, 276], "froid": [137, 142, 312, 270], "gateau": [524, 462, 221, 108], "medicament": [469, 509, 76, 59], "pain": [412, 509, 319, 41], "panne": [218, 261, 254, 385], "papi_content": [320, 335, 212, 337], "papi_malade": [308, 289, 302, 399], "papi_triste": [303, 367, 245, 308], "reparation": [0, 334, 365, 327], "repas": [353, 401, 444, 206]};
const ORDER = ["froid", "panne", "reparation", "docteur", "papi_content", "papi_triste", "papi_malade", "frere_content", "frere_triste", "frere_malade", "repas", "pain", "medicament", "gateau"] as const;
type Layer = (typeof ORDER)[number];
const PAID: Partial<Record<Expense["picture"], Layer>> = { meal: "repas", cake: "gateau", medicine: "medicament", doctor: "docteur", repair: "reparation" };
/** où commence la bulle de chacun, en % de l'image */
const MOUTH: Record<string, [number, number]> = { papi: [27.8, 36], frere: [43, 35.5] };

export type Mood = { effects: Effect[]; sad: string[]; sick: string[] };

export function homeroom(content: Content, says: { speaker: string; name: string; text: string } | null, pieces: number) {
  const layers = new Map<Layer, HTMLImageElement>(ORDER.map((n) => {
    const [x, y, w, height] = LAYERS[n] ?? [0, 0, 0, 0];
    return [n, h("img", { class: "layer", alt: "", draggable: "false", src: `images/salon-${n}.webp`, style: `left:${x / 16}%;top:${y / 9}%;width:${w / 16}%;height:${height / 9}%` })];
  }));
  const at = says && (MOUTH[says.speaker] ?? MOUTH.papi!);
  const bubble = says && at && h("p", { class: "room-says" }, h("strong", {}, says.name), h("span", {}, glue(says.text)));
  const stage = houseStage(pieces), outside = h("i", { class: "outside", style: `background-position:${(stage % 3) * 50}% ${Math.floor(stage / 3) * 100}%` });
  const el = h("div", { class: "room", role: "img", "aria-label": content.texts.evening.heading },
    h("img", { class: "base", alt: "", draggable: "false", src: "images/salon.webp" }), outside, [...layers.values()], h("i", { class: "glow" }), h("i", { class: "chill" }),
    bubble);
  // la bulle reste entière : elle glisse à côté du papier et des boutons, et sa pointe continue de viser la tête
  const settle = () => {
    if (!bubble || !at || !el.isConnected) return;
    const r = el.getBoundingClientRect(), panel = document.querySelector<HTMLElement>(".sheet-panel"), beside = panel && panel.offsetLeft > innerWidth * 0.3;
    const w = bubble.offsetWidth, mouth = r.left + (r.width * at[0]) / 100, right = beside ? panel.offsetLeft - 14 : innerWidth - 10;
    const left = Math.max(10, Math.min(mouth - w * 0.34, right - w)), menu = document.querySelector(".corner")?.getBoundingClientRect(), free = menu && left < menu.right + 6 ? menu.bottom + 5 : 6;
    const top = Math.max(free - (beside ? 0 : scrollY), r.top + 6, r.top + (r.height * at[1]) / 100 - bubble.offsetHeight - 16);
    bubble.style.left = `${left - r.left}px`;
    bubble.style.top = `${top - r.top}px`;
    bubble.style.setProperty("--p", `${Math.max(26, Math.min(w - 26, mouth - left))}px`);
  };
  if (bubble) new ResizeObserver(settle).observe(el);
  const update = (pictures: Expense["picture"][], mood: Mood) => {
    const on = new Set<Layer>();
    for (const p of pictures) { const l = PAID[p]; if (l) on.add(l); }
    if (!pictures.includes("meal")) on.add("pain");
    if (mood.effects.includes("cold")) on.add("froid");
    if (mood.effects.includes("broken")) on.add("panne");
    for (const who of ["papi", "frere"] as const) on.add(`${who}_${mood.sick.includes(who) ? "malade" : mood.sad.includes(who) ? "triste" : "content"}`);
    for (const [n, img] of layers) img.classList.toggle("on", on.has(n));
    el.classList.toggle("warm", pictures.includes("heating") || pictures.includes("repair"));
    el.classList.toggle("cold", mood.effects.includes("cold") || mood.effects.includes("broken"));
  };
  // tout le salon apparaît d'un coup, pas image par image
  const show = () => { el.classList.add("ready"); settle(); };
  queueMicrotask(() => {
    const seen = [...el.querySelectorAll<HTMLImageElement>(".base, .layer.on")];
    void Promise.race([Promise.allSettled(seen.map((x) => x.decode())), new Promise((ok) => setTimeout(ok, 1500))]).then(show);
  });
  return { el, update };
}
