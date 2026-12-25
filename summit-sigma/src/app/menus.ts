// Les menus, posés sur la scène vivante. Tout se fait au clavier, à la manette, à la souris ou au doigt.
import type { Content } from "../content/types.ts";
import type { Summary } from "../engine/achievements.ts";
import type { RoomResult } from "../engine/climb.ts";
import { faceOf, isCleared, medalRank, unlocked } from "../engine/profile.ts";
import type { Profile } from "../engine/profile.ts";
import { MEDALS } from "../schemas/common.ts";
import { ACTIONS } from "./controls.ts";
import type { Nav } from "./controls.ts";
import { sheet, sizeOf, sprite } from "./art.ts";

type Kid = Node | string | null | undefined | false;
type Props = Record<string, unknown>;
export function h(tag: string, props: Props = {}, ...kids: (Kid | Kid[])[]): HTMLElement {
  const [name, ...cls] = tag.split("."), e = document.createElement(name || "div");
  if (cls.length) e.className = cls.join(" ");
  for (const [k, v] of Object.entries(props)) { if (v === false || v === null || v === undefined) continue; if (k.startsWith("on")) e.addEventListener(k.slice(2), v as EventListener); else if (k === "style") e.style.cssText = String(v); else e.setAttribute(k, v === true ? "" : String(v)); }
  for (const c of kids.flat()) if (c !== null && c !== undefined && c !== false) e.append(c);
  return e;
}
const icons = new Map<string, string>();
/** Image d'un sprite de la planche, pour les menus. */
export function icon(name: string, scale = 1, k = 0, dim = false): HTMLElement {
  const key = `${name}/${k}`; if (!icons.has(key)) { const s = sizeOf(name, k), { c, g } = sheet(s.w, s.h); sprite(g, name, k, 0, 0); icons.set(key, c.toDataURL()); }
  const s = sizeOf(name, k); return h(`i.icone${dim ? ".sombre" : ""}`, { style: `width:${(s.w * scale) / 10}rem;height:${(s.h * scale) / 10}rem;background-image:url(${icons.get(key)})`, "aria-hidden": "true" });
}
const seconds = (frames: number): string => { const s = frames / 60, m = Math.floor(s / 60); return m ? `${m} min ${Math.floor(s % 60)} s` : `${s.toFixed(1).replace(".", ",")} s`; };
const plural = (n: number, w: string) => `${n} ${w}${n > 1 ? "s" : ""}`;

export type MenuDeps = {
  root: HTMLElement; content: Content; profile: () => Profile; free: boolean;
  sound: (cue: "menu-move" | "menu-ok" | "menu-back") => void; changed: () => void; reset: (keep: boolean) => void; device: () => string;
};
type Screen = { el: HTMLElement; back: () => void };

export class Menus {
  readonly d: MenuDeps; #stack: Screen[] = [];
  constructor(d: MenuDeps) { this.d = d; }
  get open(): boolean { return this.#stack.length > 0; }
  #show(el: HTMLElement, back: () => void, focus?: string): void {
    for (const s of this.#stack) s.el.inert = true;
    this.#stack.push({ el, back }); this.d.root.append(el);
    (el.querySelector<HTMLElement>(focus ?? "[data-debut]") ?? el.querySelector<HTMLElement>("button"))?.focus({ preventScroll: true });
  }
  close(): void { const s = this.#stack.pop(); s?.el.remove(); const t = this.#stack.at(-1); if (t) { t.el.inert = false; (t.el.querySelector<HTMLElement>("[data-ici]") ?? t.el.querySelector<HTMLElement>("button"))?.focus({ preventScroll: true }); } }
  clear(): void { while (this.#stack.length) this.close(); }
  #button(label: Kid | Kid[], act: () => void, cls = "", props: Props = {}): HTMLElement {
    return h(`button.bouton${cls}`, { type: "button", ...props, onclick: (e: Event) => { this.d.sound("menu-ok"); for (const x of this.#stack.at(-1)?.el.querySelectorAll("[data-ici]") ?? []) x.removeAttribute("data-ici"); (e.currentTarget as HTMLElement).setAttribute("data-ici", ""); act(); } }, label);
  }

  /** Flèches : on passe à l'élément le plus proche dans cette direction. */
  nav(k: Nav): void {
    const s = this.#stack.at(-1); if (!s) return;
    if (k === "back") { this.d.sound("menu-back"); return s.back(); }
    const all = [...s.el.querySelectorAll<HTMLElement>("button, input")].filter((e) => e.offsetParent !== null && !(e as HTMLButtonElement).disabled), now = document.activeElement as HTMLElement | null;
    if (!now || !all.includes(now)) { all[0]?.focus({ preventScroll: true }); return; }
    if (k === "ok") return now.click();
    if (now instanceof HTMLInputElement && now.type === "range" && (k === "left" || k === "right")) { now.value = String(Number(now.value) + (k === "right" ? 1 : -1) * Number(now.step || 1)); now.dispatchEvent(new Event("input")); return; }
    const a = now.getBoundingClientRect(), cx = a.left + a.width / 2, cy = a.top + a.height / 2, [ux, uy] = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] }[k] as [number, number];
    let best: HTMLElement | null = null, least = Infinity;
    for (const e of all) {
      if (e === now) continue;
      const b = e.getBoundingClientRect(), along = ux ? (ux > 0 ? b.left - a.right : a.left - b.right) : uy > 0 ? b.top - a.bottom : a.top - b.bottom; if (along < -4) continue;
      const side = ux ? Math.max(0, b.top - cy, cy - b.bottom) : Math.max(0, b.left - cx, cx - b.right), cost = along + side * 3 + Math.abs(ux ? b.top + b.height / 2 - cy : b.left + b.width / 2 - cx) * 0.2;
      if (cost < least) { least = cost; best = e; }
    }
    if (best) { best.focus({ preventScroll: true }); this.d.sound("menu-move"); }
  }

  // ── Titre et pause ───────────────────────────────────────────
  title(o: { onPlay: () => void; onFull: (() => void) | null }): void {
    const p = this.d.profile(), started = p.totals.clears > 0 || p.totals.deaths > 0;
    this.#show(h("section.titre", { "aria-label": "Menu principal" }, h("h1.cache", {}, "Summit Sigma"),
      this.#button(started ? "Reprendre l'ascension" : "Commencer l'ascension", o.onPlay, ".grand", { "data-debut": true }),
      h(".rangee", {}, this.#button("Carnet", () => this.notebook()), this.#button("Réglages", () => this.settings()), o.onFull && this.#button("Plein écran", o.onFull))), () => {});
  }
  pause(o: { room: string; deaths: number; onResume: () => void; onRetry: () => void; onLeave: () => void }): void {
    const resume = () => { this.close(); o.onResume(); };
    this.#show(h("section.voile", {}, h(".panneau.etroit", { role: "dialog", "aria-label": "Pause" }, h("h2", {}, "Pause"), h("p.doux", {}, o.room),
      h(".colonne", {}, this.#button("Reprendre", resume, "", { "data-debut": true }), this.#button("Recommencer la salle", () => { this.close(); o.onResume(); o.onRetry(); }), this.#button("Carnet", () => this.notebook("regles")), this.#button("Aides", () => this.settings("aides")), this.#button("Réglages", () => this.settings()), this.#button("Quitter vers la carte", () => { this.clear(); o.onLeave(); })))), resume);
  }

  #tabs(title: string, list: { id: string; name: string; make: () => Kid | Kid[] }[], first: string): void {
    const body = h(".corps"), bar = h(".onglets", { role: "tablist" });
    const go = (id: string, focus = false) => { body.replaceChildren(...[list.find((t) => t.id === id)!.make()].flat().filter((x): x is Node => x instanceof Node)); body.dataset.page = id; for (const b of bar.children) b.setAttribute("aria-selected", String((b as HTMLElement).dataset.id === id)); if (focus) bar.querySelector<HTMLElement>(`[data-id=${id}]`)?.focus({ preventScroll: true }); };
    for (const t of list) bar.append(h("button.onglet", { type: "button", role: "tab", "data-id": t.id, onclick: () => { this.d.sound("menu-ok"); go(t.id); }, onfocus: () => { if (body.dataset.page !== t.id) go(t.id); } }, t.name));
    const back = () => { this.close(); };
    this.#show(h("section.voile", {}, h(".panneau.large", { role: "dialog", "aria-label": title }, h(".tete", {}, h("h2", {}, title), bar, this.#button("Fermer", back, ".petit")), body)), back, `[data-id=${first}]`);
    go(first);
  }

  // ── Carnet ───────────────────────────────────────────────────
  notebook(first = "nombres"): void {
    this.#tabs("Carnet", [{ id: "nombres", name: "Nombres", make: () => this.#numbers() }, { id: "regles", name: "Règles", make: () => this.#rules() }, { id: "mots", name: "Mots", make: () => this.#words() }, { id: "succes", name: "Succès", make: () => this.#wins() }], first);
  }
  /** Une grille à gauche, le détail de la case choisie à droite. */
  #grid<X>(items: X[], cell: (x: X) => { kids: Kid[]; cls: string; name: string }, detail: (x: X) => Kid[], cls: string, start = 0): HTMLElement {
    const side = h(".detail", { "aria-live": "polite" }), box = h(`.grille${cls}`), pick = (i: number) => { side.replaceChildren(...detail(items[i]!).filter((x): x is Node => x instanceof Node)); [...box.children].forEach((b, k) => b.setAttribute("aria-pressed", String(k === i))); };
    items.forEach((x, i) => { const c = cell(x); box.append(h(`button.case${c.cls}`, { type: "button", "aria-label": c.name, onclick: () => { this.d.sound("menu-move"); pick(i); }, onfocus: () => pick(i) }, c.kids)); });
    pick(start); return h(".deux", {}, box, side);
  }
  #numbers(): HTMLElement {
    const { content: c } = this.d, p = this.d.profile(), list = c.collectibles, got = (id: string) => p.collectibles.includes(id), n = list.filter((b) => got(b.id)).length, where = (room: string) => { for (const ch of c.chapters) for (const f of ch.faces) { const i = f.rooms.findIndex((r) => r.id === room); if (i >= 0) return `${ch.name}, ${f.id === "b" ? "face B, " : ""}salle ${i + 1}`; } return ""; };
    const el = this.#grid(list, (b) => { const k = b.kind === "cristal" ? "cristal" : "cerise"; return { kids: [icon(k, 1.4, 0, !got(b.id))], cls: got(b.id) ? ".eu" : "", name: got(b.id) ? b.name : "Pas encore trouvé" }; }, (b) => got(b.id)
      ? [h("strong.nombre", {}, b.treasure.number), h("h3", {}, b.name), h("p", {}, b.treasure.fact), h("p.doux", {}, where(b.room))]
      : [h("strong.nombre", {}, "?"), h("h3", {}, b.kind === "cristal" ? "Un cristal t'attend" : b.kind === "fraise-ailee" ? "Une cerise ailée t'attend" : "Une cerise t'attend"), h("p", {}, b.kind === "fraise-ailee" ? "Elle s'envole au premier dash. " : b.kind === "cristal" ? "Il ne se laisse prendre qu'avec le bon nombre. " : "Chacune cache un nombre remarquable. "), h("p.doux", {}, where(b.room))], ".petites", Math.max(0, list.findIndex((b) => got(b.id))));
    el.prepend(h("p.compte", {}, `${n} sur ${list.length}`)); return el;
  }
  #rules(): HTMLElement {
    const { content: c } = this.d, p = this.d.profile(), met = (id: string) => this.d.free || c.chapters.some((ch) => ch.faces.some((f) => f.rooms.some((r) => (r.mechanics as string[]).includes(id) && (isCleared(p, r.id) || (p.rooms[r.id]?.deaths ?? 0) > 0 || p.resume?.room === r.id))));
    return this.#grid(c.mechanics, (m) => ({ kids: [h("span", {}, met(m.id) ? m.name : "?")], cls: met(m.id) ? ".eu" : "", name: met(m.id) ? m.name : "Règle à découvrir" }), (m) => met(m.id)
      ? [h("h3", {}, m.rule), h("ul.regle", {}, ...m.page.map((s) => h("li", {}, s))), h("p.doux", {}, m.signal)]
      : [h("h3", {}, "Règle à découvrir"), h("p", {}, "Elle s'écrira ici quand tu la rencontreras.")], ".liste");
  }
  #words(): HTMLElement {
    return this.#grid(this.d.content.mechanics.flatMap((m) => m.words), (w) => ({ kids: [h("span", {}, w.word)], cls: ".eu", name: w.word }), (w) => [h("h3", {}, w.word), h("p", {}, w.meaning), h("p.exemple", {}, w.example)], ".mots");
  }
  #wins(): HTMLElement {
    const { content: c } = this.d, p = this.d.profile(), got = (id: string) => p.achievements.includes(id), n = c.achievements.filter((a) => got(a.id)).length;
    const el = this.#grid(c.achievements, (a) => ({ kids: [icon(a.site_xp === 50 ? "piece-sigma" : a.site_xp === 25 ? "piece-or" : "piece-argent", 1.6, 0, !got(a.id))], cls: got(a.id) ? ".eu" : "", name: a.secret && !got(a.id) ? "Succès secret" : a.name }), (a) => [icon(a.site_xp === 50 ? "piece-sigma" : a.site_xp === 25 ? "piece-or" : "piece-argent", 3, 0, !got(a.id)), h("h3", {}, a.secret && !got(a.id) ? "Succès secret" : a.name), h("p", {}, a.secret && !got(a.id) ? "Continue de fouiller la montagne." : a.description), h("p.doux", {}, `${got(a.id) ? "Obtenu" : "À obtenir"} · ${a.site_xp} XP sur Mathenlarge`)], ".petites");
    el.prepend(h("p.compte", {}, `${n} sur ${c.achievements.length}`)); return el;
  }

  // ── Réglages ─────────────────────────────────────────────────
  settings(first = "son"): void {
    this.#tabs("Réglages", [{ id: "son", name: "Son", make: () => this.#sound() }, { id: "jeu", name: "Jeu", make: () => this.#game() }, { id: "aides", name: "Aides", make: () => this.#assist() }, { id: "touches", name: "Touches", make: () => this.#keys() }, { id: "partie", name: "Partie", make: () => this.#save() }], first);
  }
  #toggle(name: string, help: string, get: () => boolean, set: (v: boolean) => void): HTMLElement {
    const b = h("button.option", { type: "button", role: "switch", "aria-checked": String(get()), onclick: () => { set(!get()); b.setAttribute("aria-checked", String(get())); this.d.sound("menu-ok"); this.d.changed(); } }, h("span.nom", {}, name, help && h("small", {}, help)), h("span.levier", {}, h("i")));
    return b;
  }
  #slider(name: string, min: number, max: number, step: number, get: () => number, set: (v: number) => void, unit = "%"): HTMLElement {
    const out = h("output", {}, `${get()} ${unit}`), i = h("input", { type: "range", min, max, step, value: get(), "aria-label": name, oninput: () => { set(Number((i as HTMLInputElement).value)); out.textContent = `${get()} ${unit}`; this.d.changed(); this.d.sound("menu-move"); } });
    return h("label.option", {}, h("span.nom", {}, name), i, out);
  }
  #sound(): Kid[] {
    const s = this.d.profile().settings, vol = (name: string, k: "music_volume" | "ambience_volume" | "sfx_volume") => this.#slider(name, 0, 100, 5, () => Math.round(s[k] * 100), (v) => { s[k] = v / 100; });
    return [h(".options", {}, vol("Musique", "music_volume"), vol("Vent et ambiance", "ambience_volume"), vol("Bruitages", "sfx_volume"), this.#toggle("Muet", "Coupe tout le son d'un coup.", () => s.muted, (v) => { s.muted = v; }))];
  }
  #game(): Kid[] {
    const s = this.d.profile().settings, ph = this.d.content.physics, calm = () => s.reduced_motion === "on" || (s.reduced_motion === "auto" && matchMedia("(prefers-reduced-motion: reduce)").matches);
    const row = h(".choix", { role: "radiogroup", "aria-label": "Difficulté" }), draw = () => row.replaceChildren(...ph.profiles.map((q) => h("button.carte", { type: "button", role: "radio", "aria-checked": String(q.id === s.difficulty), onclick: () => { s.difficulty = q.id; this.d.sound("menu-ok"); this.d.changed(); draw(); row.querySelector<HTMLElement>("[aria-checked=true]")?.focus({ preventScroll: true }); } }, h("strong", {}, q.name), h("small", {}, q.description)))); draw();
    return [row, h(".options.double", {}, this.#toggle("Animations réduites", "Moins de mouvements à l'écran.", calm, (v) => { s.reduced_motion = v ? "on" : "off"; }), this.#toggle("Secousses", "L'écran tremble un court instant.", () => s.shake, (v) => { s.shake = v; }), this.#toggle("Fantôme", "Ton meilleur essai court avec toi.", () => s.ghost, (v) => { s.ghost = v; }), this.#toggle("Chrono", "Le temps s'affiche en haut à droite.", () => s.chrono, (v) => { s.chrono = v; }))];
  }
  #assist(): Kid[] {
    const a = this.d.profile().settings.assist, kids = this.d.content.physics.assist.map((o) => o.type === "game-speed" ? this.#slider(o.name, Math.min(...o.choices), Math.max(...o.choices), 10, () => a["game-speed"], (v) => { a["game-speed"] = v; }) : this.#toggle(o.name, o.description, () => a[o.type], (v) => { a[o.type] = v; }));
    return [h("p.doux", {}, "Grimpe comme tu veux : la montagne reste la même. Avec une aide, les records et les médailles attendent."), h(".options.double", {}, ...kids)];
  }
  #keys(): Kid[] {
    return [h("table.touches", {}, h("tbody", {}, ...ACTIONS.map((a) => h("tr", {}, h("th", {}, a.name), h("td", {}, ...a.keys.map((k) => h("kbd", {}, k))))))), h("p.doux", {}, "Une manette branchée marche aussi. Au doigt, les boutons apparaissent sur l'écran.")];
  }
  #save(): Kid[] {
    const t = this.d.profile().totals, ask = (keep: boolean) => this.confirm(keep ? "Recommencer l'ascension ? Tes salles, tes records et ton carnet s'effacent. Tes succès restent." : "Tout effacer, succès compris ? C'est définitif.", keep ? "Recommencer" : "Tout effacer", () => { this.close(); this.d.reset(keep); });
    return [h(".chiffres", {}, ...([[String(t.clears), "salles franchies"], [String(t.dashes), "dashs"], [seconds(t.frames), "de grimpe"], [String(t.deaths), "chutes, donc essais"]] as const).map(([n, w]) => h("div", {}, h("strong", {}, n), h("span", {}, w)))), h("p.doux", {}, "Ta partie est gardée sur cet appareil, sans date limite."), h(".rangee", {}, this.#button("Recommencer en gardant mes succès", () => ask(true)), this.#button("Tout effacer", () => ask(false), ".rouge"))];
  }
  confirm(text: string, yes: string, act: () => void): void {
    this.#show(h("section.voile", {}, h(".panneau.etroit", { role: "alertdialog" }, h("p", {}, text), h(".rangee", {}, this.#button("Annuler", () => this.close(), "", { "data-debut": true }), this.#button(yes, () => { this.close(); act(); }, ".rouge")))), () => this.close());
  }

  // ── Bilan de face ────────────────────────────────────────────
  summary(s: Summary, results: RoomResult[], o: { onAgain: () => void; onMap: () => void; opened: string[]; wins: string[] }): void {
    const { content: c } = this.d, p = this.d.profile(), { chapter, face } = faceOf(c, s), last = new Map(results.map((r) => [r.room, r])), found = results.filter((r) => r.berry).map((r) => c.collectibles.find((b) => b.id === r.berry!.id)!);
    const rooms = h(".salles", {}, ...face.rooms.map((r, i) => { const q = last.get(r.id), m = p.rooms[r.id]?.medal ?? null; return h(".salle", { title: r.name }, h("b", {}, String(i + 1)), m ? icon(`piece-${m}`, 1.8) : h("i.icone.creux", {}), h("span", {}, q ? seconds(q.frames) : "–")); }));
    const goal = face.rooms.filter((r) => medalRank(p.rooms[r.id]?.medal ?? null) < medalRank("or")).length;
    this.#show(h("section.voile.bas", {}, h(".panneau.large.bilan", { role: "dialog", "aria-label": "Bilan" }, h(".tete.centre", {}, h("h2", {}, face.id === "a" ? "Voie normale franchie !" : "Face B franchie !"), h("span.doux", {}, chapter.name)),
      h(".chiffres", {}, ...([[seconds(s.frames), "de grimpe"], [String(s.deaths), s.deaths > 1 ? "chutes" : "chute"], [String(s.dashes), "dashs utiles"], [String(found.length), found.length > 1 ? "trouvailles" : "trouvaille"]] as const).map(([n, w]) => h("div", {}, h("strong", {}, n), h("span", {}, w)))),
      rooms,
      found.length ? h(".secrets", {}, ...found.slice(0, o.wins.length ? 1 : 2).map((b) => h("p", {}, icon(b.kind === "cristal" ? "cristal" : "cerise", 1.2), h("b", {}, b.treasure.number), ` ${b.treasure.fact}`))) : h("p.doux", {}, goal ? `${plural(goal, "salle")} encore sans médaille d'or.` : face.rooms.every((r) => p.rooms[r.id]?.medal === "sigma") ? "Σ partout. La face est à toi." : "De l'or partout. Il reste les médailles Σ."),
      o.wins.length ? h("p.gagne", {}, icon("piece-or", 1.2), ` Succès : ${o.wins.slice(0, 3).join(", ")}${o.wins.length > 3 ? ` et ${o.wins.length - 3} de plus` : ""}`) : null,
      o.opened.length ? h("p.ouvert", {}, `Nouveau chemin ouvert : ${o.opened.join(", ")}.`) : null,
      h(".rangee", {}, this.#button("Continuer", o.onMap, "", { "data-debut": true }), this.#button("Refaire la face", o.onAgain)))), o.onMap);
  }
  /** Fin de l'ascension. */
  summit(onNext: () => void): void {
    const t = this.d.profile().totals;
    this.#show(h("section.titre.sommet", {}, h(".ruban", {}, h("h2", {}, "4 096 mètres. Tu es au sommet."), h("p", {}, `${t.deaths ? `${plural(t.deaths, "chute")}, et autant de nouveaux départs.` : "Sans une seule chute."} ${plural(t.dashes, "dash")}, chacun compté.`)), this.#button("Regarder le chemin parcouru", onNext, ".grand", { "data-debut": true })), onNext);
  }
  /** Faces ouvertes en ce moment : pour annoncer les nouvelles. */
  static opened(c: Content, p: Profile): string[] { return c.chapters.flatMap((ch) => ch.faces.filter((f) => unlocked(c, p, f.unlock)).map((f) => `${ch.name}${f.id === "b" ? ", face B" : ""}`)); }
  static medals(c: Content, p: Profile): number { return c.chapters.flatMap((x) => x.faces.flatMap((f) => f.rooms)).filter((r) => MEDALS.includes(p.rooms[r.id]?.medal as never)).length; }
}

/** Un succès vient de tomber : une petite plaque passe dans le coin, l'une après l'autre. Le détail est dans le carnet. */
const waiting: { name: string; xp: number }[] = []; let plate: HTMLElement | null = null;
export function toast(name: string, xp: number): void { waiting.push({ name, xp }); if (!plate) next(); }
function next(): void {
  const n = waiting.shift(); if (!n) { plate = null; return; }
  const e = (plate = h(".plaque", { role: "status" }, icon(n.xp === 50 ? "piece-sigma" : n.xp === 25 ? "piece-or" : "piece-argent", 1.2), h("small", {}, "Succès"), h("strong", {}, n.name)));
  document.body.append(e); setTimeout(() => e.classList.add("part"), 2600); setTimeout(() => { e.remove(); if (plate === e) next(); }, 3000);
}
/** Le bilan reprend les succès de la face : les plaques s'effacent. */
export function hush(): void { waiting.length = 0; plate?.remove(); plate = null; }
