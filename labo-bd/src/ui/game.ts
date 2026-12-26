// Le chef d'orchestre : la partie en cours, l'écran affiché, le son, les messages. Chaque écran est une fonction qui reçoit le jeu.
import type { Content } from "../content/types.ts";
import { AudioEngine, followFocus } from "../engine/audio/audio-engine.ts";
import { siteXp, unlockAchievements } from "../engine/achievements.ts";
import { unlockRewards, worn, type Reward } from "../engine/rewards.ts";
import { isDone, type Profile } from "../engine/profile.ts";
import { browserStore, ProfileStorage } from "../engine/storage.ts";
import type { Achievement, Arc, Cue, Hero, Scene, TipMoment } from "../schemas/index.ts";
import { castFigure, dress, ui } from "./art.ts";
import { pow } from "./bubbles.ts";
import { Coach } from "./coach.ts";
import { inkFilter } from "./noir.ts";
import { h, icon, tidyText, wait, type Kid } from "./dom.ts";

export interface Screen { el: HTMLElement; /** Après l'affichage : c'est le moment de mesurer. */ ready?: () => void; leave?: () => void; key?: (e: KeyboardEvent) => boolean | void; /** Bouton « retour » de l'appareil. */ back?: () => void }
export type ScreenMaker = (g: Game) => Screen;

export class Game {
  readonly content: Content;
  readonly store: ProfileStorage;
  readonly audio: AudioEngine;
  readonly coach: Coach;
  profile: Profile;
  #root = h("div", { id: "ecran" });
  #wipe = h("div", { id: "volet", "aria-hidden": "true" });
  #toasts = h("div", { id: "messages", role: "status", "aria-live": "polite" });
  #screen: Screen | null = null;
  #turn = 0;
  #dialogs: { el: HTMLElement; close: () => void; focus: Element | null }[] = [];

  constructor(content: Content) {
    this.content = content; this.store = new ProfileStorage(content, browserStore());
    const loaded = this.store.load(); this.profile = loaded.profile;
    // Une partie d'avant le vestiaire reçoit tout de suite ce qu'elle a déjà mérité.
    const due = unlockRewards(content, this.profile); if (due.unlocked.length) { this.profile = due.profile; this.store.save(this.profile); } this.#dress();
    this.audio = new AudioEngine(content.audio, this.profile.settings);
    this.coach = new Coach(this);
    document.body.append(inkFilter(), this.#root, this.#wipe, this.#toasts);
    const wake = () => { if (this.audio.unlock()) for (const t of ["pointerdown", "keydown"]) removeEventListener(t, wake, true); };
    for (const t of ["pointerdown", "keydown"]) addEventListener(t, wake, true);
    // Ou dès l'ouverture, si le navigateur le permet (../son-au-lancement.js) ; le premier appui reste le filet de sécurité.
    (window as { mlSonAuLancement?: (start: () => void) => void }).mlSonAuLancement?.(wake);
    followFocus(this.audio);
    addEventListener("keydown", (e) => this.#key(e));
    matchMedia("(prefers-reduced-motion: reduce)").addEventListener("change", () => this.applySettings());
    try { history.pushState(1, ""); addEventListener("popstate", () => { history.pushState(1, ""); if (this.#dialogs.length) this.closeDialog(); else this.#screen?.back?.(); }); } catch { /* page ouverte sans historique */ }
    this.applySettings(); this.credit();
    if (due.unlocked.length) this.toast(`Le vestiaire vient d'ouvrir : ${due.unlocked.length === 1 ? "une récompense t'attend" : `${due.unlocked.length} récompenses t'attendent`}.`);
    if (loaded.status === "replaced") this.toast("Ta sauvegarde était illisible : une nouvelle partie commence. L'ancienne est gardée de côté.");
    if (!this.store.persistent) this.toast("Ce navigateur n'enregistre rien : ta progression s'effacera à la fermeture de la page.");
  }

  // ── Partie ──
  get hero(): Hero { return this.content.casting.heroes.find((x) => x.id === this.profile.hero_id) ?? this.content.casting.heroes[0]!; }
  get calm(): boolean { return this.profile.settings.reduced_motion ?? matchMedia("(prefers-reduced-motion: reduce)").matches; }
  arcOf(scene: Scene): Arc { return this.content.arcs.find((a) => a.id === scene.arc_id)!; }
  isDone(scene: Scene): boolean { return isDone(this.profile, scene.id); }
  save(p: Profile): void { this.profile = p; this.store.save(p); this.#dress(); }
  /** L'album sombre qu'on est en train de lire, s'il y en a un. */
  dark: Arc | null = null;
  darken(arc: Arc | null): void { this.dark = arc?.noir ? arc : null; document.documentElement.classList.toggle("noir", this.dark !== null); }
  /** Ce que porte le héros. */
  gear!: ReturnType<typeof worn>;
  #dress(): void { this.gear = worn(this.content, this.profile); dress(this.hero.id, this.gear.outfit?.id ?? null); }
  /** Récompenses tombées avec les derniers succès : le bilan les montre. */
  gifts: Reward[] = [];
  /** Donne les succès gagnés, et l'XP du site quand le jeu y est. */
  award(): Achievement[] {
    const { profile, unlocked } = unlockAchievements(this.content, this.profile);
    const prize = unlockRewards(this.content, profile); this.gifts = prize.unlocked;
    this.save(prize.profile);
    if (unlocked.length) this.credit();
    return unlocked;
  }
  /** Déclare au site tous les succès gagnés. Il ne paie chacun qu'une fois : au lancement, cela rattrape ce qui n'aurait pas été compté. */
  credit(): void { const xp = window.mlXpAteliers?.crediter("labo-bd", siteXp(this.content, this.profile)) ?? 0; if (xp > 0) this.toast(`+${xp} XP sur Mathenlarge`); }
  applySettings(): void { this.audio.setSettings(this.profile.settings); document.documentElement.classList.toggle("calme", this.calm); }
  /** Le nom du héros prend la place de « {hero} ». */
  text(s: string): string { return tidyText(s.replaceAll("{hero}", this.hero.name)); }
  who(id: string): string { return id === "hero" ? this.hero.id : id; }
  nameOf(id: string): string { return id === "hero" ? this.hero.name : this.content.casting.cast.find((m) => m.id === id)?.name ?? id; }
  tip(when: TipMoment): void { this.coach.moment(when); }
  cue(c: Cue): void { this.audio.cue(c); }

  // ── Écrans ──
  async go(make: ScreenMaker, o: { word?: string; quick?: boolean } = {}): Promise<void> {
    const turn = ++this.#turn, calm = this.calm;
    this.coach.hide(); while (this.#dialogs.length) this.closeDialog();
    if (!o.quick && this.#screen) { this.#wipe.replaceChildren(h("i"), h("i"), h("i"), h("i"), h("i"), ...(o.word ? [h("div", { class: "mot" }, pow(o.word, "splash", o.word.length))] : [])); this.#wipe.className = "ferme"; if (o.word) this.cue("splash"); else this.cue("page_turn"); await wait(calm ? 90 : o.word ? 620 : 330); if (turn !== this.#turn) return; }
    this.#screen?.leave?.(); this.darken(null);
    const s = this.#screen = make(this);
    this.#root.replaceChildren(s.el);
    s.ready?.();
    this.#wipe.className = o.quick ? "" : "ouvre";
  }
  #key(e: KeyboardEvent): void {
    if (e.key === "Escape") { if (this.coach.hide()) return; if (this.#dialogs.length) { this.closeDialog(); e.preventDefault(); return; } }
    if (this.#dialogs.length) { if (e.key === "Tab") this.#trap(e); return; }
    if (this.#screen?.key?.(e)) e.preventDefault();
  }
  #trap(e: KeyboardEvent): void {
    const box = this.#dialogs.at(-1)!.el, all = [...box.querySelectorAll<HTMLElement>("button:not([disabled]),input,select,[tabindex='0']")].filter((x) => x.offsetParent !== null), first = all[0], last = all.at(-1);
    if (!first || !last) return;
    if (!box.contains(document.activeElement)) { first.focus(); e.preventDefault(); } else if (e.shiftKey && document.activeElement === first) { last.focus(); e.preventDefault(); } else if (!e.shiftKey && document.activeElement === last) { first.focus(); e.preventDefault(); }
  }
  /** Fenêtre posée par-dessus l'écran. `closed` est appelé quand elle se ferme, quelle qu'en soit la façon. */
  dialog(content: HTMLElement, o: { cls?: string; label: string; closed?: () => void; bare?: boolean } ): () => void {
    const close = () => { const i = this.#dialogs.findIndex((d) => d.el === el); if (i < 0) return; const [d] = this.#dialogs.splice(i, 1); el.remove(); (d!.focus as HTMLElement | null)?.focus?.({ preventScroll: true }); o.closed?.(); };
    const el = h("div", { class: `voile ${o.cls ?? ""}`, role: "dialog", "aria-modal": "true", "aria-label": o.label, onpointerdown: (e: PointerEvent) => { if (e.target === el) close(); } }, content);
    if (!o.bare) content.append(h("button", { type: "button", class: "btn b-rouge round fermer", title: "Fermer (Échap)", "aria-label": "Fermer", onclick: close }, icon("x")));
    this.#dialogs.push({ el, close, focus: document.activeElement });
    document.body.append(el);
    (content.querySelector<HTMLElement>("[autofocus]") ?? content.querySelector<HTMLElement>("button:not(.fermer):not([disabled]),input,select"))?.focus({ preventScroll: true });
    return close;
  }
  closeDialog(): void { this.#dialogs.at(-1)?.close(); }
  get busy(): boolean { return this.#dialogs.length > 0; }

  toast(text: Kid, o: { img?: string; cls?: string; ms?: number } = {}): void {
    const el = h("div", { class: `message ${o.cls ?? ""}` }, o.img && h("img", { src: o.img, alt: "" }), h("p", null, typeof text === "string" ? this.text(text) : text));
    for (const x of [...this.#toasts.children]) if (x.textContent === el.textContent) x.remove();
    while (this.#toasts.childElementCount > 2) this.#toasts.firstElementChild!.remove();
    this.#toasts.append(el); setTimeout(() => { el.classList.add("part"); setTimeout(() => el.remove(), 350); }, o.ms ?? 4200);
  }
  celebrate(list: readonly Achievement[]): void { list.forEach((a, i) => setTimeout(() => { this.cue("achievement"); this.toast(h("span", null, h("b", null, "Succès : " + tidyText(a.name)), h("br"), tidyText(a.description)), { img: ui(`succes-${a.id}`), cls: "succes", ms: 5600 }); }, 500 + i * 900)); }
  /** Portrait d'un personnage, cadré sur le visage. */
  face(who: string, costume: string, pose = "parle"): HTMLElement { const f = castFigure(this.who(who), costume, pose), z = 1.05; return h("span", { class: "visage", "aria-hidden": "true" }, h("img", { src: f.src, alt: "", style: { width: `${(f.w / z) * 100}%`, left: `${50 - (f.mx / z) * 100}%`, top: `${64 - (f.my / z) * 100}%` } })); }
}
