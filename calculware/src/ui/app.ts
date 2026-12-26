// Le cœur de l'interface : contenu, profil, son, écran affiché. Les écrans passent tous par lui.

import type { Content } from "../content/types.ts";
import { fill, holesOf } from "../engine/math/template.ts";
import type { Profile, Progress } from "../engine/profile.ts";
import type { ProfileStorage } from "../engine/storage.ts";
import type { AudioEngine } from "../engine/audio/audio-engine.ts";
import type { Character } from "../schemas/characters.ts";
import type { Achievement } from "../schemas/achievements.ts";
import type { Avatar } from "../schemas/avatars.ts";
import type { Cue } from "../schemas/audio.ts";
import type { ByDevice } from "../schemas/common.ts";
import { icon } from "./art.ts";
import type { Mood } from "../content/check-art.ts";
import { GOLD, lookOf } from "../engine/friendship.ts";
import { avatarPic } from "./avatar.ts";
import { Bust } from "./cast.ts";
import type { Look } from "./cast.ts";
import { h, replay } from "./dom.ts";
import { creditSite } from "./site.ts";
import { Tilt } from "./tilt.ts";

export interface Screen {
  el: HTMLElement;
  /** Musique de l'écran ; undefined : on ne change rien. */
  theme?: string | null;
  /** Échap ou bouton Retour. */
  back?: () => void;
  key?: (e: KeyboardEvent) => boolean;
  shown?: () => void;
  destroy?: () => void;
}

export class App {
  readonly content: Content;
  readonly audio: AudioEngine;
  /** Pencher, secouer : seulement si le joueur l'a demandé et si l'appareil sait faire. */
  readonly tilt = new Tilt();
  profile: Profile;
  readonly storage: ProfileStorage;
  #root: HTMLElement;
  #wipe: HTMLElement;
  #toasts: HTMLElement;
  #screen: Screen | null = null;
  #moving = false;

  constructor(content: Content, storage: ProfileStorage, profile: Profile, audio: AudioEngine) {
    this.content = content; this.storage = storage; this.profile = profile; this.audio = audio;
    this.#root = document.getElementById("app")!;
    this.#wipe = document.getElementById("wipe")!;
    this.#toasts = document.getElementById("toasts")!;
    matchMedia("(prefers-reduced-motion: reduce)").addEventListener("change", () => this.applySettings());
    this.applySettings();
    // Le navigateur ne laisse le son démarrer qu'après un appui.
    for (const type of ["pointerdown", "keydown"]) addEventListener(type, () => this.audio.unlock(), { capture: true });
    // Ou dès l'ouverture, si le navigateur le permet (../son-au-lancement.js)
    (window as { mlSonAuLancement?: (demarrer: () => void) => void }).mlSonAuLancement?.(() => this.audio.unlock());
    addEventListener("pointerdown", (e) => { this.#touch = e.pointerType !== "mouse"; }, { capture: true });
    // Les capteurs aussi attendent un appui : certains appareils redemandent la permission à chaque visite.
    addEventListener("click", () => { if (this.profile.settings.tilt && !this.tilt.on) void this.setTilt(true); }, { once: true });
    addEventListener("click", (e) => { if ((e.target as Element).closest?.("button[data-cue], .btn, .tab, .stall, .choice")) this.cue("ui_click"); });
    // À la souris, les personnages du titre et les yeux du manoir suivent le curseur.
    addEventListener("pointermove", (e) => {
      const el = this.#screen?.el;
      if (e.pointerType !== "mouse" || this.calm || !el?.matches(".title, .play, .in-place")) return;
      const x = e.clientX / innerWidth, y = e.clientY / innerHeight;
      for (const [k, v] of [["--mx", `${x * 100}%`], ["--my", `${y * 100}%`], ["--lx", String(x * 2 - 1)], ["--ly", String(y * 2 - 1)]] as const) el.style.setProperty(k, v);
    }, { passive: true });
    addEventListener("keydown", (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || document.querySelector("dialog[open]")) return;
      if (e.target instanceof HTMLInputElement && e.key !== "Escape") return;
      if (this.#screen?.key?.(e)) { e.preventDefault(); return; }
      if (e.key === "Escape" && this.#screen?.back) { e.preventDefault(); this.cue("ui_click"); this.#screen.back(); }
    });
  }

  // ── Textes ──
  /** Joue-t-on au doigt ? D'abord d'après l'appareil, puis d'après le dernier geste : un portable tactile a les deux. */
  #touch = matchMedia("(pointer: coarse)").matches;
  /** La consigne qui va avec la façon de jouer. */
  say = (text: ByDevice): string => (typeof text === "string" ? text : this.#touch ? text.touch : text.mouse);
  t = (key: string, holes: Record<string, unknown> = {}): string => {
    const raw = this.content.texts.ui[key];
    if (raw === undefined) throw new Error(`texte absent : ${key}`);
    const s = this.say(raw);
    return holesOf(s).length ? fill(s, holes) : s;
  };
  character(id: string): Character { return this.content.characters.find((c) => c.id === id)!; }

  // ── Profil ──
  update(profile: Profile): void { this.profile = profile; this.storage.save(profile); }
  /** Enregistre un progrès et annonce les succès. */
  gain(p: Progress): void { this.update(p.profile); for (const a of p.unlocked) this.#announce(a); for (const a of p.avatars) this.#welcome(a); }
  applySettings(): void {
    const s = this.profile.settings;
    this.audio.setSettings({ music_volume: s.music_volume, sfx_volume: s.sfx_volume, muted: s.muted });
    document.documentElement.classList.toggle("calm", this.calm);
  }
  /** Allume ou coupe le jeu en mouvement. Rend ce qui est vraiment en place. */
  async setTilt(wanted: boolean): Promise<boolean> {
    if (!wanted) this.tilt.stop();
    const tilt = wanted && await this.tilt.start();
    this.update({ ...this.profile, settings: { ...this.profile.settings, tilt } });
    return tilt;
  }
  get calm(): boolean {
    const { reduced_motion: m } = this.profile.settings;
    return m === "on" || (m === "system" && matchMedia("(prefers-reduced-motion: reduce)").matches);
  }
  cue = (cue: Cue): void => { this.audio.cue(cue); };

  #announce(a: Achievement): void {
    const xp = creditSite([a]);
    const el = h("div", { class: "toast", role: "status" }, icon("trophee"), h("div", {}, h("small", {}, this.t("end.unlocked")), h("b", {}, a.name), h("span", {}, icon("jeton"), this.t("museum.reward", { n: a.reward_tokens }) + (xp ? ` · ${this.t("museum.site_xp", { n: xp })}` : ""))));
    this.#toasts.append(el);
    this.cue("achievement");
    setTimeout(() => el.remove(), 4200);
  }

  #welcome(a: Avatar): void {
    const el = h("div", { class: "toast", role: "status" }, avatarPic(this, a), h("div", {}, h("small", {}, this.t("end.avatar")), h("b", {}, a.name)));
    this.#toasts.append(el);
    this.cue("achievement");
    setTimeout(() => el.remove(), 4200);
  }

  // ── Écrans ──
  /** Change d'écran derrière un rideau. */
  go(make: () => Screen, opts: { wipe?: boolean } = {}): void {
    if (this.#moving) return;
    const swap = () => {
      this.#screen?.destroy?.();
      const next = (this.#screen = make());
      this.#root.replaceChildren(next.el);
      this.#root.scrollTop = 0;
      if (next.theme !== undefined) { this.audio.setTimbreOf(null); this.audio.setPace(1); this.audio.playTheme(next.theme); }
      next.shown?.();
      if (matchMedia("(pointer: fine)").matches) next.el.querySelector<HTMLElement>("[data-focus]")?.focus({ preventScroll: true });
    };
    if (opts.wipe === false || this.calm || !this.#screen) return swap();
    this.#moving = true;
    this.cue("curtain");
    this.#wipe.classList.remove("out");
    replay(this.#wipe, "in");
    setTimeout(() => { try { swap(); } finally { this.#moving = false; this.#wipe.classList.remove("in"); replay(this.#wipe, "out"); } }, 300);
  }

  /** Fenêtre : une seule à la fois, fermée par Échap ou par son bouton. */
  dialog(content: HTMLElement, opts: { cls?: string; onclose?: () => void; closable?: boolean } = {}): () => void {
    const el = h("dialog", { class: `sheet ${opts.cls ?? ""}` });
    const close = () => el.close();
    if (opts.closable !== false) el.append(h("button", { type: "button", class: "btn round close", "aria-label": this.t("nav.close"), onclick: close }, icon("croix")));
    el.append(content);
    el.addEventListener("click", (e) => { if (e.target === el && opts.closable !== false) close(); });
    el.addEventListener("close", () => { el.remove(); opts.onclose?.(); });
    document.body.append(el);
    el.showModal();
    return close;
  }

  /** Une seule fois, sur un téléphone : sans cette question, on penche l'appareil et rien ne bouge. */
  offerTilt(): void {
    const { settings } = this.profile;
    if (!Tilt.possible || settings.tilt || settings.tilt_offered) return;
    this.update({ ...this.profile, settings: { ...settings, tilt_offered: true } });
    const close = this.dialog(h("div", { class: "tilt-offer" }, icon("telephone-penche"), h("h2", {}, `${this.t("set.tilt")} ?`), h("p", {}, this.t("set.tilt_help")),
      h("div", { class: "row" }, this.button(this.t("set.tilt_yes"), async () => { await this.setTilt(true); close(); }, { cls: "go", focus: true }), this.button(this.t("set.tilt_later"), () => close()))));
  }

  // ── Morceaux communs ──
  button(label: string, onclick: () => void, opts: { cls?: string; art?: string; focus?: boolean; disabled?: boolean } = {}): HTMLButtonElement {
    return h("button", { type: "button", class: `btn ${opts.cls ?? ""}`, onclick, disabled: opts.disabled, "data-focus": opts.focus }, opts.art ? icon(opts.art) : null, h("span", {}, label));
  }
  /** Barre du haut des menus : retour, titre, jetons. */
  /** Le portrait d'un personnage, dans la tenue qu'il porte ou dans celle demandée. */
  bust(id: string, mood: Mood = "calme", look = lookOf(this.content, this.profile, id)): Bust {
    const outfit = this.character(id).friend.outfits.find((o) => o.id === look), worn: Look = look === GOLD ? { id: GOLD, dyes: "gold" } : outfit ? { id: outfit.id, dyes: outfit.dyes } : null;
    return new Bust(id, this.content.scenes, mood, worn);
  }

  bar(title: string, back: () => void, tokens = true): HTMLElement {
    return h("header", { class: "bar" },
      h("button", { type: "button", class: "btn round back", "aria-label": this.t("nav.back"), onclick: back }, h("i", { class: "chevron" })),
      h("h1", {}, title),
      tokens ? this.purse() : null);
  }
  purse(): HTMLElement { return h("div", { class: "purse", "aria-label": this.t("hub.tokens", { n: this.profile.tokens }) }, icon("jeton"), h("b", {}, String(this.profile.tokens))); }
}
