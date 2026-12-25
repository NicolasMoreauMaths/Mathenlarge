// Ce que tous les écrans partagent : la barre du haut, le menu, les réglages, le lexique.
import { resetProfile } from "../engine/profile.ts";
import type { Settings } from "../schemas/index.ts";
import { ui } from "./art.ts";
import { button, h, icon, iconButton, tidyText, type Kid } from "./dom.ts";
import type { Game } from "./game.ts";
import { arcsScreen } from "./arcs.ts";
import { titleScreen } from "./title.ts";
import { studioScreen } from "./studio.ts";
import { wardrobeScreen } from "./wardrobe.ts";
import { trophiesScreen } from "./trophies.ts";
import { phone } from "./phone.ts";

export function topBar(g: Game, o: { back?: { label: string; go: () => void }; title: Kid; sub?: Kid; right?: Kid }): HTMLElement {
  return h("header", { class: "barre" }, o.back && iconButton("arrow-left", o.back.label, () => { g.cue("ui_click"); o.back!.go(); }, { key: "Échap" }), h("div", { class: "titre" }, h("h1", null, o.title), o.sub && h("div", { class: "sous" }, o.sub)), h("div", { class: "droite" }, o.right, !phone && muteButton(g), iconButton("gear-six", "Menu et réglages", () => openMenu(g))));
}
export function muteButton(g: Game): HTMLButtonElement {
  const b = iconButton("speaker-high", "Couper le son", () => { const s = g.profile.settings; g.save({ ...g.profile, settings: { ...s, muted: !s.muted } }); g.applySettings(); paint(); }, { key: "M", cls: "son" });
  const paint = () => { const m = g.profile.settings.muted; b.replaceChildren(icon(m ? "speaker-slash" : "speaker-high")); b.title = `${m ? "Remettre" : "Couper"} le son`; b.setAttribute("aria-label", b.title); b.setAttribute("aria-pressed", String(m)); };
  paint(); return b;
}
export function openMenu(g: Game): void {
  g.cue("panel_in"); g.coach.hide();
  const { settings: s } = g.profile, set = (x: Partial<Settings>) => { g.save({ ...g.profile, settings: { ...g.profile.settings, ...x } }); g.applySettings(); document.querySelectorAll(".son").forEach((b) => b.replaceWith(muteButton(g))); };
  const volume = (k: "music" | "ambience" | "sfx", name: string) => { const out = h("output", null, `${Math.round(s[k] * 100)} %`); return h("label", { class: "ligne" }, h("span", null, name), h("input", { type: "range", min: 0, max: 100, step: 5, value: Math.round(s[k] * 100), style: { "--v": s[k] }, oninput: (e: Event) => { const v = Number((e.target as HTMLInputElement).value) / 100; (e.target as HTMLElement).style.setProperty("--v", String(v)); out.textContent = `${Math.round(v * 100)} %`; set({ [k]: v, muted: false }); (box.querySelector("[data-k=muted]") as HTMLInputElement).checked = false; }, onchange: () => k === "sfx" && g.cue("block_snap") }), out); };
  const check = (k: "muted" | "snap_help" | "reduced_motion", name: string, help: string, on: boolean) => h("label", { class: "ligne coche" }, h("input", { type: "checkbox", "data-k": k, checked: on, onchange: (e: Event) => { set({ [k]: (e.target as HTMLInputElement).checked }); g.cue("ui_click"); } }), h("span", null, name, h("small", null, help)));
  const speeds = h("div", { class: "vitesses", role: "group", "aria-label": "Vitesse de la scène" }, g.content.rules.settings.speeds.map((v) => h("button", { type: "button", class: `btn ${v.value === s.speed ? "b-jaune" : "b-papier"}`, "aria-pressed": String(v.value === s.speed), onclick: (e: Event) => { set({ speed: v.value }); g.cue("ui_click"); speeds.querySelectorAll("button").forEach((b) => { const on = b === e.currentTarget; b.className = `btn ${on ? "b-jaune" : "b-papier"}`; b.setAttribute("aria-pressed", String(on)); }); } }, h("span", null, v.label))));
  const box = h("div", { class: "feuille menu" }, h("h2", null, "Pause"),
    h("nav", null, button("Écran titre", () => void g.go(titleScreen), { icon: "house" }), button("Albums", () => void g.go(arcsScreen()), { icon: "map-trifold" }), button("Succès", () => void g.go(trophiesScreen), { icon: "trophy" }), g.profile.hero_id && button("Atelier libre", () => void g.go(studioScreen), { icon: "paint-brush" }), g.profile.hero_id && button("Vestiaire", () => void g.go(wardrobeScreen()), { icon: "t-shirt" }), button("Lexique", () => openWords(g), { icon: "book-open" }), document.fullscreenEnabled && button(document.fullscreenElement ? "Quitter le plein écran" : "Plein écran", () => { void (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => {}); g.closeDialog(); }, { icon: document.fullscreenElement ? "corners-in" : "corners-out" })),
    h("section", null, h("h3", null, "Son"), volume("music", "Musique"), volume("ambience", "Ambiance"), volume("sfx", "Bruitages"), check("muted", "Tout couper", "Musique, ambiance et bruitages.", s.muted)),
    h("section", null, h("h3", null, "Jeu"), h("div", { class: "ligne" }, h("span", null, "Vitesse"), speeds), check("snap_help", "Aide au collage", "Les blocs sont attirés de plus loin.", s.snap_help), check("reduced_motion", "Animations réduites", "Moins de mouvements à l'écran.", g.calm)),
    h("section", { class: "danger" }, button("Tout recommencer", () => askReset(g), { icon: "trash", look: "rouge" })));
  g.dialog(box, { label: "Menu et réglages" });
}
function askReset(g: Game): void {
  const reset = (keep: boolean) => { g.save(resetProfile(g.content, g.profile, keep)); g.closeDialog(); void g.go(titleScreen); g.toast(keep ? "Nouvelle partie. Tes succès sont toujours là." : "Nouvelle partie, page blanche."); };
  g.dialog(h("div", { class: "feuille petite" }, h("h2", null, "Tout recommencer ?"), h("p", null, tidyText("Les scènes, les rangs et les scripts seront effacés. Tes réglages et les planches de l'atelier libre restent. Et tes succès ?")), h("div", { class: "boutons" }, button("Garder mes succès", () => reset(true), { look: "jaune" }), button("Tout effacer", () => reset(false), { look: "rouge" }), button("Annuler", () => g.closeDialog()))), { label: "Tout recommencer", bare: true });
}
/** Lexique : les mots du jeu, et ceux des scènes déjà rencontrées. */
export function openWords(g: Game, first?: string): void {
  g.cue("page_turn");
  const met = g.content.arcs.flatMap((a) => a.scenes.flatMap((s) => [...s.new_words, ...(s.hors_serie?.new_words ?? [])])).filter((w) => g.profile.words.includes(w.word)), seen = new Set<string>(), all = [...met, ...g.content.guide.words].filter((w) => !seen.has(w.word) && seen.add(w.word)).sort((a, b) => a.word.localeCompare(b.word, "fr"));
  const families = g.content.palette.families;
  g.dialog(h("div", { class: "feuille lexique" }, h("h2", null, h("img", { src: ui("carnet"), alt: "" }), "Lexique"), h("dl", null, all.map((w) => h("div", { class: w.word === first ? "vise" : "" }, h("dt", null, w.word), h("dd", null, tidyText(w.meaning))))), h("h3", null, "Les familles de blocs"), h("dl", { class: "familles" }, families.map((f) => h("div", null, h("dt", { style: { background: f.color, "border-color": f.border } }, icon(f.icon), f.name), h("dd", null, tidyText(f.description)))))), { label: "Lexique" });
}
