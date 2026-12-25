// Tout ce qui s'écrit par-dessus la scène : bulles, récit, lettres, carnet, choix, menus. Un seul écran à la fois,
// au clavier, à la manette, à la souris ou au doigt.
import type { Story } from "../schemas/story.ts";
import { sheet, sizeOf, sprite } from "./art.ts";
import type { Nav } from "./controls.ts";

type Kid = Node | string | null | undefined | false;
export function h(tag: string, props: Record<string, unknown> = {}, ...kids: (Kid | Kid[])[]): HTMLElement {
  const [name, ...cls] = tag.split("."), e = document.createElement(name || "div"); if (cls.length) e.className = cls.join(" ");
  for (const [k, v] of Object.entries(props)) { if (v === false || v == null) continue; if (k.startsWith("on")) e.addEventListener(k.slice(2), v as EventListener); else if (k === "style") e.style.cssText = String(v); else e.setAttribute(k, v === true ? "" : String(v)); }
  for (const c of kids.flat()) if (c) e.append(c);
  return e;
}
const icons = new Map<string, string>();
export function icon(name: string, scale = 1, k = 0): HTMLElement {
  const key = `${name}/${k}`, s = sizeOf(name, k); if (!icons.has(key)) { const { c, g } = sheet(s.w, s.h); sprite(g, name, k, 0, 0); icons.set(key, c.toDataURL()); }
  return h("i.icone", { style: `width:${(s.w * scale) / 10}rem;height:${(s.h * scale) / 10}rem;background-image:url(${icons.get(key)})`, "aria-hidden": "true" });
}
/** Portrait : la tête du renard, agrandie. */
function face(who: string, mood: string): HTMLElement {
  const name = `${who}-${mood === "surpris" ? "hurt" : "idle"}`, key = `tete ${name}`; if (!icons.has(key)) { const { c, g } = sheet(24, 24); sprite(g, name, 0, mood === "surpris" ? -4 : -5, mood === "surpris" ? -5 : -8); icons.set(key, c.toDataURL()); }
  return h("i.portrait", { style: `background-image:url(${icons.get(key)})`, "aria-hidden": "true" });
}
const SPRITE = { milo: "renard", nour: "nour", ombre: "ombre" } as const;

export type UiDeps = { root: HTMLElement; story: Story; sound: (c: "menu-move" | "menu-ok" | "menu-back" | "page") => void; key: (action: string) => string };
type Screen = { el: HTMLElement; next?: () => void; back?: () => void };

export class Ui {
  readonly d: UiDeps; #stack: Screen[] = []; readonly #hint: HTMLElement; #typing: { el: HTMLElement; text: string; n: number } | null = null; #hintText = "";
  constructor(d: UiDeps) { this.d = d; this.#hint = h("p", { id: "aide", hidden: true, "aria-live": "polite" }); d.root.append(this.#hint); }
  get open(): boolean { return this.#stack.length > 0; }
  word(k: string): string { return this.d.story.mots[k] ?? k; }
  /** {saut}, {corde}… deviennent les touches de l'appareil utilisé. */
  keys(text: string): string { return text.replace(/\{(gauche|droite|haut|bas|saut|dash|prise|corde)\}/g, (_, k: string) => this.d.key({ gauche: "left", droite: "right", haut: "up", bas: "down", saut: "jump", dash: "dash", prise: "grab", corde: "rope" }[k]!)); }
  #keyed(text: string): Node[] { return text.split(/(\{(?:gauche|droite|haut|bas|saut|dash|prise|corde)\})/).filter(Boolean).map((p) => (p.startsWith("{") ? h("kbd", {}, this.keys(p)) : document.createTextNode(p))); }

  hint(text: string): void { if (text === this.#hintText) return; this.#hintText = text; this.#hint.hidden = !text; if (text) this.#hint.replaceChildren(...this.#keyed(text)); }
  redraw(): void { const t = this.#hintText; this.#hintText = ""; this.hint(t); }

  #show(s: Screen, focus = true): void { for (const x of this.#stack) x.el.inert = true; this.#stack.push(s); this.d.root.append(s.el); if (focus) (s.el.querySelector<HTMLElement>("[data-debut]") ?? s.el.querySelector<HTMLElement>("button"))?.focus({ preventScroll: true }); }
  close(): void { const s = this.#stack.pop(); s?.el.remove(); this.#typing = null; const t = this.#stack.at(-1); if (t) { t.el.inert = false; (t.el.querySelector<HTMLElement>("[data-ici]") ?? t.el.querySelector<HTMLElement>("button"))?.focus({ preventScroll: true }); } }
  clear(): void { while (this.#stack.length) this.close(); }

  /** Une lettre toutes les images : à appeler à chaque image de jeu. */
  tick(): void { const t = this.#typing; if (!t) return; t.n += 1.4; t.el.textContent = t.text.slice(0, Math.floor(t.n)); if (t.n >= t.text.length) { this.#typing = null; t.el.parentElement?.classList.add("fini"); } }
  #type(el: HTMLElement, text: string): void { el.textContent = ""; this.#typing = { el, text, n: 0 }; }
  /** Appui sur « suite » : finit d'écrire, ou passe. */
  advance(): void { const s = this.#stack.at(-1); if (!s?.next) return; if (this.#typing) { this.#typing.n = 1e6; this.tick(); } else { this.d.sound("menu-ok"); s.next(); } }

  say(who: "milo" | "nour" | "ombre", text: string, mood: string, done: () => void): void {
    const name = { milo: "Milo", nour: "Nour", ombre: "L'Ombre" }[who], p = h("p.dit"), size = h("p.gabarit", { "aria-hidden": "true" }, text), el = h(`div.bulle.${who}`, { onclick: () => this.advance() }, face(SPRITE[who], mood), h("div.texte", {}, h("strong", {}, name), h("div.lignes", {}, size, p)), h("i.suite"));
    this.#show({ el, next: () => { this.close(); done(); } }, false); this.#type(p, text);
  }
  tell(text: string, done: () => void): void {
    const p = h("p.dit"), el = h("div.recit", { onclick: () => this.advance() }, h("div.lignes", {}, h("p.gabarit", { "aria-hidden": "true" }, text), p), h("i.suite"));
    this.#show({ el, next: () => { this.close(); done(); } }, false); this.#type(p, text);
  }
  /** Lettre, puis les pages du carnet qu'elle contient. */
  letter(id: string, done: () => void): void {
    const l = this.d.story.lettres[id]!, pages: (() => HTMLElement)[] = [() => this.#paper(l.titre, l.texte), ...l.carnet.map((k) => () => this.#notes(k))];
    this.#pages(pages, done);
  }
  #paper(title: string, lines: string[]): HTMLElement { return h("article.papier", { "aria-label": title }, lines.map((t, i) => h(i === lines.length - 1 && t.length < 24 ? "p.signe" : "p", {}, t))); }
  #notes(k: string): HTMLElement { const p = this.d.story.carnet[k]!; return h("article.papier.carnet", {}, h("h2", {}, p.titre), h("div.page", {}, p.mesure ? squares(...p.mesure) : circle(), h("div.colonnes", {}, p.lignes.map((t) => h("p", {}, t))))); }
  #pages(pages: (() => HTMLElement)[], done: () => void, at = 0): void {
    this.d.sound("page"); const el = h("div.voile", { onclick: () => this.advance() }, pages[at]!(), h("p.passer", {}, this.#keyed("{saut}"), ` ${this.word("suite")}`));
    this.#show({ el, next: () => { this.close(); if (at + 1 < pages.length) this.#pages(pages, done, at + 1); else done(); }, back: () => this.advance() }, false);
  }
  choose(id: string, done: (k: number) => void): void {
    const c = this.d.story.choix[id]!, el = h("div.voile", {}, h("article.papier.choix", {}, h("h2", {}, c.question), c.phrases.map((t, i) => h("button.phrase", { type: "button", "data-debut": i === 0, onclick: () => { this.d.sound("menu-ok"); this.close(); done(i); } }, t))));
    this.#show({ el });
  }
  reply(choices: Record<string, number>, done: () => void): void { this.#pages([() => this.#paper(this.word("ma-lettre"), this.#mine(choices))], done); }
  #mine(choices: Record<string, number>): string[] { const c = this.d.story.choix, l = Object.keys(c).filter((k) => k in choices).map((k) => c[k]!.phrases[choices[k]!]!); return ["Nour,", ...l, "Milo"]; }

  // ── Menus ────────────────────────────────────────────────────
  #button(label: Kid | Kid[], act: () => void, cls = "", props: Record<string, unknown> = {}): HTMLElement { return h(`button.bouton${cls}`, { type: "button", ...props, onclick: (e: Event) => { this.d.sound("menu-ok"); for (const x of this.#stack.at(-1)?.el.querySelectorAll("[data-ici]") ?? []) x.removeAttribute("data-ici"); (e.currentTarget as HTMLElement).setAttribute("data-ici", ""); act(); } }, label); }
  title(o: { saved: boolean; start: () => void; restart: () => void; settings: () => void }): void {
    const again = () => this.#show({ el: h("div.voile", {}, h("section.panneau.etroit", {}, h("h2", {}, this.word("sur")), h("div.colonne", {}, this.#button(this.word("non"), () => this.close(), "", { "data-debut": true }), this.#button(this.word("oui"), () => { this.clear(); o.restart(); }, ".rouge")))), back: () => this.close() });
    this.#show({ el: h("div.titre", {}, h("h1", {}, this.word("titre")), h("div.colonne", {}, this.#button(this.word(o.saved ? "continuer" : "commencer"), () => { this.clear(); o.start(); }, ".grand", { "data-debut": true }), o.saved && this.#button(this.word("recommencer"), again), this.#button(this.word("reglages"), o.settings))) });
  }
  pause(o: { resume: () => void; settings: () => void; book: () => void; home: () => void }): void {
    const resume = () => { this.clear(); o.resume(); };
    this.#show({ el: h("div.voile", {}, h("section.panneau.etroit", {}, h("h2", {}, this.word("pause")), h("div.colonne", {}, this.#button(this.word("reprendre"), resume, ".grand", { "data-debut": true }), this.#button(this.word("carnet"), o.book), this.#button(this.word("reglages"), o.settings), this.#button(this.word("accueil"), o.home)))), back: resume });
  }
  /** Lettres déjà lues, pages du carnet et brouillon de la réponse. */
  book(letters: string[], choices: Record<string, number>, done: () => void = () => {}): void {
    const s = this.d.story, pages: [string, () => HTMLElement][] = [];
    for (const k of letters) for (const p of s.lettres[k]!.carnet) pages.push([s.carnet[p]!.titre, () => this.#notes(p)]);
    for (const k of letters) pages.push([s.lettres[k]!.titre, () => this.#paper(s.lettres[k]!.titre, s.lettres[k]!.texte)]);
    if (Object.keys(choices).length) pages.push([this.word("ma-lettre"), () => this.#paper(this.word("ma-lettre"), this.#mine(choices))]);
    const back = () => { this.close(); done(); }, open = (p: () => HTMLElement) => this.#pages([p], () => {});
    this.#show({ el: h("div.voile", {}, h("section.panneau.etroit", {}, h("h2", {}, this.word("carnet")), pages.length ? h("div.colonne.serree", {}, pages.map(([t, p], i) => this.#button(t, () => open(p), ".petit", { "data-debut": i === 0 }))) : h("p", {}, this.word("vide")), h("div.colonne", {}, this.#button(this.word("retour"), back)))), back });
  }
  settings(o: { values: { music: number; sfx: number; wind: number; calm: boolean }; changed: () => void; keys: { name: string; keys: string[] }[] }): void {
    const v = o.values, slide = (k: "music" | "sfx" | "wind", label: string) => h("label.option", {}, h("span", {}, label), h("input", { type: "range", min: 0, max: 10, value: Math.round(v[k] * 10), oninput: (e: Event) => { v[k] = Number((e.target as HTMLInputElement).value) / 10; o.changed(); } }));
    const calm = h("button.option", { type: "button", role: "switch", "aria-checked": String(v.calm), onclick: () => { v.calm = !v.calm; calm.setAttribute("aria-checked", String(v.calm)); o.changed(); this.d.sound("menu-ok"); } }, h("span", {}, this.word("calme")), h("i.levier", {}, h("i")));
    this.#show({ el: h("div.voile", {}, h("section.panneau.large", {}, h("h2", {}, this.word("reglages")), h("div.deux", {}, h("div.options", {}, slide("music", this.word("musique")), slide("sfx", this.word("bruits")), slide("wind", this.word("ambiance")), calm), h("table.touches", {}, o.keys.map((k) => h("tr", {}, h("th", {}, k.name), h("td", {}, k.keys.map((q) => h("kbd", {}, q))))))), h("div.colonne", {}, this.#button(this.word("retour"), () => this.close(), "", { "data-debut": true })))), back: () => this.close() });
  }
  end(flies: string, home: () => void): void {
    this.#show({ el: h("div.voile.fin", {}, h("section.haut", {}, h("h1", {}, this.word("titre")), h("p", {}, this.word("fin-1")), h("p", {}, this.word("fin-2"))), h("section.sous", {}, h("p", {}, this.word("fin-3")), h("p.doux", {}, flies), this.#button(this.word("accueil"), home, "", { "data-debut": true }))) });
  }

  /** Flèches : on passe à l'élément le plus proche dans cette direction. */
  nav(k: Nav): void {
    const s = this.#stack.at(-1); if (!s) return;
    if (s.next) { if (k === "ok") this.advance(); return; }
    if (k === "back") { if (s.back) { this.d.sound("menu-back"); s.back(); } return; }
    const all = [...s.el.querySelectorAll<HTMLElement>("button, input")], now = document.activeElement as HTMLElement | null;
    if (!now || !all.includes(now)) { all[0]?.focus({ preventScroll: true }); return; }
    if (k === "ok") return now.click();
    if (now instanceof HTMLInputElement && (k === "left" || k === "right")) { now.value = String(Number(now.value) + (k === "right" ? 1 : -1)); now.dispatchEvent(new Event("input")); return; }
    const step = k === "down" || k === "right" ? 1 : -1, to = all[(all.indexOf(now) + step + all.length) % all.length]!;
    this.d.sound("menu-move"); to.focus({ preventScroll: true });
  }
}

/** Les carrés construits sur les deux trajets, carreau par carreau, et la corde entre les deux. */
function squares(a: number, b: number): HTMLElement {
  const m = 14, pad = 4, W = (a + b) * m + pad * 2, H = (a + b) * m + pad * 2 + 6, { c, g } = sheet(W * 2, H * 2); g.scale(2, 2);
  // Le triangle : « a » vers la droite, « b » vers le haut, à droite. Un carré sous le premier, un à droite du second.
  const x0 = pad, y0 = pad + b * m, x1 = x0 + a * m, cell = (x: number, y: number, n: number, dark: string, light: string) => { for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = (i + j) % 2 ? dark : light; g.fillRect(x + i * m, y + j * m, m - 1, m - 1); } };
  cell(x0, y0 + 2, a, "#D9713C", "#E88E54"); cell(x1 + 2, y0 - b * m, b, "#3F78C4", "#5E97DC");
  g.strokeStyle = "#3A1C2C"; g.lineWidth = 2; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y0); g.lineTo(x1, y0 - b * m); g.stroke();
  g.strokeStyle = "#A8661E"; g.lineWidth = 3; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y0 - b * m); g.stroke();
  g.fillStyle = "#FFF6E3"; g.font = "18.6667px 'Sigma Pixel'"; g.textAlign = "center"; g.textBaseline = "middle";
  const tag = (s: string, x: number, y: number) => { g.fillStyle = "#3A1C2C"; const w = g.measureText(s).width + 8; g.fillRect(x - w / 2, y - 9, w, 18); g.fillStyle = "#FFF6E3"; g.fillText(s, x, y); };
  tag(String(a * a), x0 + (a * m) / 2, y0 + 2 + (a * m) / 2); tag(String(b * b), x1 + 2 + (b * m) / 2, y0 - (b * m) / 2);
  c.className = "dessin"; c.style.cssText = `width:${W * 0.2}rem;height:${H * 0.2}rem`; return c;
}
/** Le cercle de la corde, avec l'anneau au centre. */
function circle(): HTMLElement {
  const { c, g } = sheet(280, 230); g.scale(2, 2); const x = 74, y = 44, r = 60;
  g.fillStyle = "#6B8F5A"; g.fillRect(0, 76, 32, 39); g.fillStyle = "#4A6B40"; g.fillRect(0, 76, 32, 3); g.fillStyle = "#6B8F5A"; g.fillRect(122, 76, 18, 39); g.fillStyle = "#4A6B40"; g.fillRect(122, 76, 18, 3);
  g.fillStyle = "#8A3B3B"; for (let i = 32; i < 122; i += 6) { g.beginPath(); g.moveTo(i, 115); g.lineTo(i + 3, 107); g.lineTo(i + 6, 115); g.fill(); }
  g.fillStyle = "#A8661E"; for (let i = 0; i < 66; i++) { const a = (i / 66) * Math.PI * 2, py = y + Math.sin(a) * r; if (py > 1) g.fillRect(x + Math.cos(a) * r - 1, py - 1, 2, 2); }
  g.strokeStyle = "#A8661E"; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(24, 70); g.stroke(); g.strokeStyle = "#E0A33A"; g.lineWidth = 4; g.beginPath(); g.arc(x, y, 5, 0, 7); g.stroke();
  sprite(g, "renard-idle", 0, 6, 46, 33, 32); c.className = "dessin"; c.style.cssText = "width:35rem;height:28.75rem"; return c;
}
