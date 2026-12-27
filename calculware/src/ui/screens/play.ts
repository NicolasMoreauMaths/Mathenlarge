// La partie : fait avancer la machine à états et montre ce qu'elle dit. Aucune règle ici.

import { BOOM_MS, RUBBLE_MS, boom, rubble } from "../boom.ts";
import { viewOf } from "../../engine/round-view.ts";
import { asked, houseRule, houseText, startRun, step } from "../../engine/run.ts";
import type { Effect, EndRecord, RoundRecord, RunConfig, RunEvent, RunState } from "../../engine/run.ts";
import { applyEnd, applyRound } from "../../engine/profile.ts";
import { prankOf, stagingOf } from "../../engine/pranks.ts";
import { solve } from "../../engine/math/solve.ts";
import { formatNumber } from "../../engine/math/quantity.ts";
import type { HouseRule } from "../../schemas/characters.ts";
import type { Achievement } from "../../schemas/achievements.ts";
import type { Avatar } from "../../schemas/avatars.ts";
import type { Mechanic as Gesture } from "../../schemas/common.ts";
import type { Microgame } from "../../schemas/microgames.ts";
import type { App, Screen } from "../app.ts";
import { icon } from "../art.ts";
import { Bust } from "../cast.ts";
import type { Mood } from "../../content/check-art.ts";
import { h, replay } from "../dom.ts";
import { mathHtml } from "../math-text.ts";
import { createMechanic } from "../mechanics/index.ts";
import type { Mechanic } from "../mechanics/index.ts";
import { PrankShow, SHAKEABLE } from "../prank-show.ts";
import { sceneOf } from "../scene.ts";
import { ending } from "./ending.ts";
import { hub } from "./hub.ts";

/** Gestes qui se jouent aussi en penchant l'appareil. */
const LEANS: Gesture[] = ["catch", "drive", "swipe", "roll", "crane", "land", "pour", "level", "rescue"];
/** Délai pendant lequel un appui ne passe pas l'écran qui vient d'arriver : il visait le précédent. */
const GRACE_MS = 420;
/** Le même délai quand une question en remplace une autre sans rideau (boss, rafale), et quand le rideau vient de s'ouvrir. */
const SETTLE_MS = 450, CURTAIN_MS = 200;
const TOUCHES = ["pointerdown", "pointerup", "pointercancel", "click", "contextmenu"] as const;

export type Haul = { tokens: number; unlocked: Achievement[]; record: boolean; bestStreak: number; successes: number; medals: string[]; trophy: string | null; gold: string | null; avatars: Avatar[] };

export function play(app: App, config: RunConfig, again: () => Screen): Screen { return new Play(app, config, again); }

class Play implements Screen {
  readonly el: HTMLElement;
  theme: string;
  #app: App;
  #config: RunConfig;
  #again: () => Screen;
  #s: RunState;
  #pending: Effect[];
  #haul: Haul = { tokens: 0, unlocked: [], record: false, bestStreak: 0, successes: 0, medals: [], trophy: null, gold: null, avatars: [] };
  #known: Set<string>;
  #mech: Mechanic | null = null;
  #show: PrankShow | null = null;
  #bust: Bust | null = null;
  /** Règle de la maison de ce chapitre ; null dans les autres modes. */
  #rule: HouseRule | null;
  #who = "";
  #drawn = "";
  #since = 0;
  #frame = 0;
  #last = 0;
  #closePause: (() => void) | null = null;
  #dead = false;
  /** Doigts et boutons enfoncés, ceux qui l'étaient déjà quand la question est arrivée, et l'heure où elle écoute. */
  #down = new Set<number>();
  #stale = new Set<number>();
  #listens = 0;

  #scene = h("div", { class: "play-scene" });
  #lives = h("div", { class: "lives" });
  #road = h("div", { class: "road" });
  #score = h("div", { class: "score" });
  #banner = h("div", { class: "banner", "aria-live": "polite" });
  #cabinet = h("div", { class: "cabinet" });
  #hero = h("div", { class: "hero" });
  #bubble = h("p", { class: "bubble", "aria-live": "polite" });
  #fuse = h("div", { class: "fuse", "aria-hidden": "true" }, h("i", { class: "wick" }), icon("flamme", "spark"), icon("bombe", "bomb"));
  #curtain = h("div", { class: "curtain" });
  #next = h("div", { class: "go-on" });
  #stamp = h("div", { class: "stamp-zone", "aria-live": "polite" });
  #flash = h("div", { class: "flash-zone", role: "status" });

  constructor(app: App, config: RunConfig, again: () => Screen) {
    this.#app = app; this.#config = config; this.#again = again;
    this.#known = new Set(config.seen);
    const { screens } = app.content.audio;
    this.#rule = houseRule(app.content, config);
    const first = startRun(app.content, config);
    this.#s = first.state;
    this.#pending = first.effects;
    this.theme = config.mode === "mixtape" || config.mode === "free" ? screens.mixtape : config.mode === "daily" ? screens.daily : config.mode === "relay" ? screens.relay : app.audio.themeOfCharacter(app.content.microgames.find((m) => m.id === first.state.current.microgame_id)!.character_id);
    const pause = h("button", { type: "button", class: "btn round pause", "data-cue": true, "aria-label": app.t("play.pause"), onclick: () => this.pause() }, h("i", { class: "bars" }));
    // Sans les effets de décor, le chrono caché serait invisible : on garde alors la mèche.
    const dark = this.#rule?.type === "hidden_clock" && app.profile.settings.gimmicks && !app.calm;
    this.el = h("main", { class: `screen play mode-${config.mode} ${dark ? "no-clock" : ""}`, "data-difficulty": config.difficulty }, this.#scene,
      h("header", { class: "hud" }, this.#lives, this.#road, this.#score, pause),
      this.#banner, this.#cabinet, h("aside", { class: "wing" }, this.#bubble, this.#hero), this.#fuse, this.#next, this.#stamp, this.#flash, this.#curtain);
    this.#curtain.addEventListener("click", () => this.#skip());
    this.el.addEventListener("click", (e) => { if (!(e.target as Element).closest(".pause, .curtain") && this.#s.stage.id !== "playing") this.#skip(); });
    document.addEventListener("visibilitychange", this.#hidden);
    for (const type of TOUCHES) window.addEventListener(type, this.#filter as EventListener, { capture: true });
    app.tilt.onshake = () => { if (this.#s.stage.id === "playing" && !this.#s.paused && !this.#mech?.shake()) this.#show?.shake(); };
  }

  shown(): void {
    this.#take(this.#pending);
    this.#draw();
    this.#last = performance.now();
    this.#frame = requestAnimationFrame(this.#loop);
  }
  destroy(): void {
    this.#dead = true;
    cancelAnimationFrame(this.#frame);
    this.#mech?.destroy();
    this.#show?.destroy();
    this.#app.tilt.onshake = null;
    document.removeEventListener("visibilitychange", this.#hidden);
    for (const type of TOUCHES) window.removeEventListener(type, this.#filter as EventListener, { capture: true });
  }
  /** Un appui commencé sur la question d'avant, ou lancé pendant que la suivante arrive, ne répond jamais à sa place. */
  #filter = (e: PointerEvent): void => {
    const inside = this.#cabinet.contains(e.target as Node);
    if (e.type === "pointerdown") {
      this.#down.add(e.pointerId);
      if (inside && performance.now() < this.#listens) this.#stale.add(e.pointerId); else this.#stale.delete(e.pointerId);
    } else if (e.type !== "click" && e.type !== "contextmenu") this.#down.delete(e.pointerId);
    // Le « click » suit le relâchement : l'appui reste écarté jusqu'au prochain.
    if (inside && this.#stale.has(e.pointerId)) { e.stopPropagation(); e.preventDefault(); }
  };
  back = (): void => this.pause();
  #hidden = (): void => { if (document.hidden) this.pause(); };

  key(e: KeyboardEvent): boolean {
    if (e.key.toLowerCase() === "p") { this.pause(); return true; }
    if (this.#s.stage.id === "playing") {
      // Un bouton qui a le focus garde sa barre d'espace, mais pas les chiffres ni Entrée.
      if (e.repeat && (e.key === "Enter" || e.key === " ")) return true;
      if (performance.now() < this.#listens) return true;
      return this.#mech?.key(e.key) ?? false;
    }
    if ((e.key === "Enter" || e.key === " ") && !e.repeat) { this.#skip(); return true; }
    return false;
  }

  // ── Moteur ──
  #send(event: RunEvent): void {
    const { state, effects } = step(this.#app.content, this.#s, event);
    this.#s = state;
    this.#take(effects);
    this.#draw();
  }
  #loop = (now: number): void => {
    if (this.#dead) return;
    const dt = Math.min(0.1, (now - this.#last) / 1000);
    this.#last = now;
    // Relais : l'annonce attend que le joueur suivant ait pris la tablette.
    const waiting = this.#config.mode === "relay" && this.#s.stage.id === "announce";
    if (!this.#s.paused && !waiting) {
      this.#send({ type: "tick", dt });
      const { stage } = this.#s;
      if (!this.#dead && stage.id === "playing") { const { side, forth } = this.#app.tilt; if (side !== null) this.#mech?.tilt(side, forth ?? 0); this.#mech?.tick(dt); this.#show?.tick(dt, 1 - stage.left! / stage.total!); }
      else if (!this.#dead) this.#mech?.after(dt);
    }
    if (!this.#dead) this.#frame = requestAnimationFrame(this.#loop);
  };
  #skip(): void { if (performance.now() - this.#since > GRACE_MS) this.#send({ type: "continue" }); }

  #take(effects: Effect[]): void {
    const { audio, content } = this.#app;
    for (const e of effects) {
      if (e.type === "cue") { audio.cue(e.cue); if (e.cue === "boss_hit") this.#hit(); }
      else if (e.type === "pace") audio.setPace(e.mult);
      else if (e.type === "reaction") this.#say(e.line);
      else {
        const p = e.type === "round" ? applyRound(content, this.#app.profile, e) : applyEnd(content, this.#app.profile, e);
        this.#app.update(p.profile);
        this.#haul.tokens += p.tokens + p.unlocked.reduce((n, a) => n + a.reward_tokens, 0);
        this.#haul.unlocked.push(...p.unlocked);
        this.#haul.avatars.push(...p.avatars);
        this.#haul.record ||= p.record;
        if (p.medal) this.#haul.medals.push(p.medal.id);
        this.#medal = p.medal?.id ?? null;
        this.#haul.trophy ??= p.trophy;
        this.#haul.gold ??= p.gold;
        if (e.type === "round") this.#scored(e); else this.#finish(e);
      }
    }
  }
  #medal: string | null = null;
  /** Une question du boss est réussie : la suivante arrive déjà, alors tout l'écran le dit en vert. */
  #hit(): void {
    this.#blink(icon("coche"), asked(this.#app.content, this.#s).mg);
    this.#flash.setAttribute("aria-label", this.#app.t("play.step", { n: this.#s.current.index }));
    this.#bust?.mood("joie", "jump");
  }
  #blinkId = 0;
  /** next : l'épreuve suivante d'un boss ne se joue pas pareil, son verbe claque à l'écran. */
  #blink(mark: HTMLElement | null = null, next: Microgame | null = null): void {
    clearTimeout(this.#blinkId);
    const f = h("i", { class: "glow" });
    this.#flash.replaceChildren(f, ...(mark ? [next && this.#s.current.games.length > 1 && this.#s.current.games[this.#s.current.index - 1] !== next.id ? h("div", { class: "next-call" }, mark, h("strong", { class: "verb" }, next.verb_call)) : h("div", { class: "bravo" }, mark)] : []));
    this.#blinkId = window.setTimeout(() => this.#flash.replaceChildren(), 820);
  }
  /** La bombe saute : temps écoulé ou mauvaise réponse. Rien n'attend la fin de l'explosion. */
  #explode(timeout: boolean): void {
    clearTimeout(this.#blinkId);
    const { booms } = this.#app.content.texts, words = timeout ? booms.time_up : booms.wrong;
    this.#flash.replaceChildren(boom(words[this.#s.round % words.length]!));
    this.#rubble?.stop();
    if (!this.#app.calm) { const r = this.#rubble = rubble(this.el); this.el.append(r.el); setTimeout(r.stop, RUBBLE_MS); }
    if (!this.#app.calm) navigator.vibrate?.(timeout ? [40, 20, 160] : 90);
    this.#blinkId = window.setTimeout(() => this.#flash.replaceChildren(), BOOM_MS);
  }
  #rubble: { stop: () => void } | null = null;
  /** Ce que la règle de la maison vient de faire, à dire avec le résultat. */
  #fired: string | null = null;
  #scored(r: RoundRecord): void {
    this.#haul.bestStreak = Math.max(this.#haul.bestStreak, r.streak);
    if (r.won) this.#haul.successes++;
    const c = r.house && this.#app.character(r.character_id), rule = c && c.house_rule;
    this.#fired = rule?.stamp ? houseText(rule, rule.stamp, r.house!.n) : null;
    if (!r.won) return;
    this.#blink();
    this.#stamp.replaceChildren(h("div", { class: `stamp ${r.perfect && r.is_boss ? "gold" : ""}` }, h("b", {}, this.#app.t(r.is_boss && r.perfect ? "play.perfect" : "play.right")), h("span", {}, this.#app.t("play.points", { n: r.points })), this.#fired ? h("em", {}, this.#fired) : null,
      this.#medal ? h("em", { class: "medal-line" }, icon(this.#app.content.scenes.medals[this.#medal]!), this.#app.content.rules.mastery.find((m) => m.id === this.#medal)!.label) : null));
  }
  #finish(e: EndRecord): void {
    const { config, players } = this.#s;
    const who = e.target.kind === "character" ? e.target.id : this.#who;
    setTimeout(() => { if (!this.#dead) this.#app.go(() => e.outcome === "quit" && e.rounds <= 1 ? hub(this.#app) : ending(this.#app, { end: e, haul: this.#haul, players, config, who, again: this.#again })); }, 0);
  }

  // ── Pause ──
  pause(): void {
    if (this.#closePause || this.#dead || this.#s.stage.id === "over") return;
    this.#send({ type: "pause" });
    this.#app.audio.setAway(true);
    const { t } = this.#app;
    let next = () => this.#send({ type: "resume" });
    const act = (f: () => void) => () => { next = f; this.#closePause?.(); };
    this.#closePause = this.#app.dialog(h("div", { class: "pause-box" }, h("h2", {}, t("pause.title")),
      this.#app.button(t("pause.resume"), () => this.#closePause?.(), { cls: "go", focus: true }),
      // Défi du jour : un seul essai compte, on ne le recommence pas.
      this.#config.day ? h("p", { class: "one-try" }, icon("bombe"), h("span", {}, t("daily.quit_warning"))) : this.#app.button(t("pause.restart"), act(() => this.#app.go(this.#again)), {}),
      this.#app.button(t("pause.quit"), act(() => this.#send({ type: "quit" })), { cls: "quiet" })), {
      closable: false,
      onclose: () => { this.#closePause = null; this.#app.audio.setAway(document.hidden); this.#last = performance.now(); next(); },
    });
  }

  // ── Affichage ──
  #say(line: string): void { this.#bubble.textContent = line; this.#bubble.classList.add("on"); replay(this.#bubble, "pop"); }

  #draw(): void {
    const s = this.#s, { stage, current } = s;
    if (stage.id === "over") return;
    if (stage.total) {
      const left = (stage.id === "playing" ? stage.left! : stage.id === "boss_slip" ? current.paused_left ?? 0 : null);
      if (left !== null) { this.el.style.setProperty("--dread", String(1 - left / (stage.id === "playing" ? stage.total : this.#bossTotal))); this.#fuse.style.setProperty("--left", String((stage.id === "playing" ? left / stage.total : left / this.#bossTotal) * this.#cut)); this.#fuse.classList.toggle("hurry", stage.id === "playing" && left <= this.#app.content.rules.tempo.last_seconds); }
    }
    const key = `${s.round}.${stage.id}.${current.index}.${current.presets[current.index]}`;
    if (key === this.#drawn) return;
    this.#drawn = key;
    this.#since = performance.now();
    this.el.dataset.stage = stage.id;
    this.#hud();
    this.#next.replaceChildren();
    if (stage.id === "announce" || stage.id === "boss_intro") { this.#cast(); this.#announce(); }
    else if (stage.id === "playing") { this.#bossTotal = stage.total ?? 1; this.#open(); this.#question(); }
    else if (stage.id === "success") { this.#show?.hide(true); this.#mech?.lock(); this.#bust?.mood("joie", "jump"); }
    else if (stage.id === "speed_up") this.#faster();
    else this.#correction();
  }
  #bossTotal = 1;
  /** Mèche courte : elle part déjà entamée. */
  #cut = 1;

  /** Le personnage du micro-jeu, son décor et sa couleur. */
  #cast(): void {
    const mg = this.#app.content.microgames.find((m) => m.id === this.#s.current.microgame_id)!;
    if (mg.character_id !== this.#who) {
      this.#who = mg.character_id;
      const c = this.#app.character(this.#who);
      this.el.style.setProperty("--main", c.archetype_color);
      this.el.style.setProperty("--accent", c.accent_color);
      this.#scene.replaceChildren(sceneOf(this.#app, this.#who, true));
      this.#bust = this.#app.bust(this.#who);
      this.#hero.replaceChildren(this.#bust.el);
      if (this.#config.mode !== "story" && this.#config.mode !== "training") this.#app.audio.setTimbreOf(this.#who);
      if (this.#s.stage.id !== "boss_intro") this.#bubble.classList.remove("on");
    }
    this.#bust?.mood(mg.is_boss ? "defi" : "calme");
  }

  #hud(): void {
    const s = this.#s, { t, content } = this.#app, rules = content.rules.modes[s.config.mode];
    const p = s.players[s.turn]!, relay = s.players.length > 1;
    this.el.dataset.player = relay ? String(s.turn) : "";
    const hearts = (n: number, lost: boolean) => h("span", { class: "hearts", role: "img", "aria-label": t("play.lives", { n }) }, ...Array.from({ length: Math.min(n, 7) }, () => icon("coeur")), lost ? icon("coeur-brise", "broken") : null);
    // Une vie n'est pas toujours perdue : la règle de la maison peut l'éviter.
    this.#lives.replaceChildren(...(p.lives === null ? [] : [hearts(p.lives, s.stage.id === "correction" && !this.#fired && s.current.special !== "replay")]), ...this.#keepsake());
    this.#score.replaceChildren(...s.players.map((q, i) => h("span", { class: `points p${i} ${relay && i !== s.turn ? "idle" : ""}`, "aria-label": relay ? t(i ? "relay.p2" : "relay.p1") : t("play.score") }, formatNumber(q.score))));
    const boss = content.microgames.find((m) => m.id === s.current.microgame_id)!.is_boss;
    if (boss || s.current.presets.length > 1) this.#road.replaceChildren(...[h("span", { class: "steps" }, ...s.current.presets.map((_, i) => h("i", { class: i < s.current.index || (i === s.current.index && s.stage.id === "success") ? "done" : i === s.current.index ? "now" : "" }, i <= s.current.index ? icon("coche") : null))), boss ? h("b", {}, t("play.boss")) : null].filter((x) => x !== null));
    else if (rules.rounds_before_boss !== null) {
      const n = rules.rounds_before_boss;
      this.#road.replaceChildren(h("span", { class: "track", style: `--p:${Math.min(1, s.since_boss / n)}`, role: "img", "aria-label": t("play.boss_in", { n: Math.max(1, n - s.since_boss) }) }, h("i"), icon("couronne")));
    } else this.#road.replaceChildren(h("b", {}, rules.rounds_total ? t("play.round_of", { n: s.round, m: rules.rounds_total }) : t("play.round", { n: s.round })));
  }

  /** Ce que la règle de la maison garde en réserve : erreurs gratuites, secondes pour le boss, questions à revoir. */
  #keepsake(): HTMLElement[] {
    const { house, config } = this.#s;
    if (!this.#rule || config.target.kind !== "character") return [];
    const chip = (n: number, text: string) => n ? [h("span", { class: "keepsake", title: this.#rule!.label, "aria-label": `${this.#rule!.label} : ${text}` }, icon(this.#app.content.scenes.characters[(config.target as { id: string }).id]!.house_rule), text)] : [];
    switch (this.#rule.type) {
      case "detour": return chip(house.free, `× ${house.free}`);
      case "save_time": return chip(house.saved, `+ ${formatNumber(house.saved)} s`);
      case "replay": return chip(house.owed.length, `× ${house.owed.length}`);
      default: return [];
    }
  }
  /** Manche spéciale : ce que le rideau en dit. */
  #special(boss: boolean): string | null {
    const { house, current } = this.#s, rule = this.#rule;
    if (!rule?.announce || !(current.special || (boss && rule.type === "save_time" && house.saved > 0))) return null;
    return houseText(rule, rule.announce, house.saved);
  }

  /** Le rideau : verbe, personnage, vies. */
  #announce(): void {
    const s = this.#s, { t, content } = this.#app, boss = s.stage.id === "boss_intro", mg = boss ? content.microgames.find((m) => m.id === s.current.microgame_id)! : asked(content, s).mg, c = this.#app.character(mg.character_id);
    /** Épreuves surprises avant la question du boss. */
    const guests = s.current.games.filter((id) => id !== mg.id).length;
    const fresh = !this.#known.has(mg.id), special = this.#special(boss), relay = this.#config.mode === "relay", p = s.players[s.turn]!;
    this.#stamp.replaceChildren();
    this.#show?.destroy(); this.#show = null;
    this.#flash.replaceChildren();
    this.#cabinet.replaceChildren(); this.#banner.replaceChildren(); this.#banner.className = "banner";
    this.#place(false);
    this.#mech?.destroy(); this.#mech = null;
    const pranks = s.current.pranks.map((id) => prankOf(content, id));
    this.#cut = pranks.reduce((k, x) => k * x.time_mult, 1);
    this.#fuse.style.setProperty("--left", String(this.#cut));
    this.#fuse.classList.remove("hurry");
    this.#curtain.className = `curtain shut ${boss ? "boss" : ""}`;
    this.#curtain.replaceChildren(h("div", { class: "half left" }), h("div", { class: "half right" }),
      h("div", { class: "card-title" },
        h("div", { class: "cart-bust" }, this.#app.bust(c.id, boss ? "defi" : "malice").el),
        h("div", { class: "cart-text" },
          relay ? h("div", { class: `turn p${s.turn}` }, t(s.turn ? "relay.p2" : "relay.p1"), " · ", t("relay.turn")) : null,
          boss ? h("div", { class: "alert" }, t("play.boss_alert")) : fresh ? h("div", { class: "fresh" }, t("play.new")) : null,
          h("strong", { class: "verb" }, boss ? mg.name : mg.verb_call),
          special ? h("div", { class: "house-call" }, special) : null,
          fresh || boss ? h("div", { class: "how" }, icon("main"), h("span", {}, boss && guests ? t("play.boss_plan", { n: guests }) : [this.#app.say(mg.gesture_hint), this.#moves(mg.mechanic_type)].filter(Boolean).join(" "))) : null,
          // La première fois, la farce s'explique ; ensuite son nom suffit.
          pranks.length ? h("div", { class: "tricks" }, ...pranks.map((x) => h("div", { class: "trick" }, icon(content.scenes.pranks[x.id]!), h("span", {}, h("b", {}, x.label), this.#app.tilt.live && SHAKEABLE.includes(x.type) ? h("small", {}, t("gesture.shake_off")) : this.#app.profile.pranks_seen.includes(x.id) ? null : h("small", {}, this.#app.say(x.description)))))) : null,
          p.lives !== null && !pranks.length ? h("div", { class: "cart-lives" }, ...Array.from({ length: Math.min(p.lives, 7) }, () => icon("coeur"))) : null,
          relay ? h("div", { class: "ready" }, t("relay.ready")) : null)));
  }
  #open(): void { if (this.#curtain.classList.contains("shut")) { this.#curtain.classList.remove("shut"); this.#curtain.classList.add("open"); } this.#stamp.replaceChildren(); }

  #faster(): void {
    this.#curtain.className = "curtain shut faster";
    this.#stamp.replaceChildren();
    this.#curtain.replaceChildren(h("div", { class: "half left" }), h("div", { class: "half right" }), h("div", { class: "rush" }, h("i"), h("strong", { class: "verb" }, this.#app.t("play.faster")), h("i")));
    this.#curtain.classList.remove("open");
  }

  /** La question change de place à chaque fois : « now » joue aussi son entrée. */
  #place(now: boolean): void {
    const { content, profile } = this.#app, { current } = this.#s, { place, entry, motion } = stagingOf(content, current.stagings[current.index]!);
    // Sans les effets de décor, elle change de place mais arrive et reste tranquille.
    const quiet = !profile.settings.gimmicks, how = quiet ? "drop" : entry;
    Object.assign(this.el.dataset, { place, entry: how, motion: quiet ? "still" : motion });
    this.el.classList.remove("travel");
    if (!now) return;
    // Première question : le rideau finit de s'ouvrir avant que la question n'arrive.
    this.el.style.setProperty("--wait", current.index || !this.#curtain.classList.contains("open") ? "0s" : ".16s");
    if (how === "elevator" || how === "pan") { replay(this.el, "travel"); return; }
    if (how === "plane" || how === "balloon") this.#banner.append(h("span", { class: `carrier ${how}`, "aria-hidden": "true" }, ...Array.from({ length: how === "plane" ? 1 : 3 }, () => icon(content.scenes.carriers[how]))));
    replay(this.#banner, "come");
  }

  #question(): void {
    const { content, t, cue } = this.#app, s = this.#s, view = viewOf(content, s), { mg, preset } = asked(content, s);
    const fresh = !this.#known.has(mg.id);
    this.#known.add(mg.id);
    this.#listens = performance.now() + (s.current.index ? SETTLE_MS : CURTAIN_MS);
    for (const id of this.#down) this.#stale.add(id);
    this.#mech?.destroy();
    this.#bust?.mood(mg.is_boss ? "defi" : "calme");
    this.#banner.className = "banner";
    this.#banner.replaceChildren(h("p", { class: `prompt ${view.prompt.length <= 14 ? "flash" : ""}`, html: mathHtml(view.prompt) }));
    this.#place(true);
    this.#mech = createMechanic({
      view, params: preset.params, skin: content.scenes.microgames[mg.id]!, solution: solve(mg, preset.params), t, cue,
      draft: (answer) => { this.#helped(); this.#s = step(content, this.#s, { type: "draft", answer }).state; },
      answer: (answer) => { this.#helped(); this.#send({ type: "answer", answer }); },
    });
    this.#mech.el.classList.toggle("mirror", view.mirror);
    this.#cabinet.dataset.mechanic = mg.mechanic_type;
    this.#cabinet.dataset.preset = preset.id;
    this.#cabinet.replaceChildren(this.#mech.el, ...(fresh ? [h("div", { class: `demo of-${mg.mechanic_type}`, "aria-hidden": "true" }, icon("main"), h("b", {}, t(`gesture.${mg.mechanic_type}`), this.#moves(mg.mechanic_type) ? h("span", { class: "tilt-tip" }, this.#moves(mg.mechanic_type)) : null))] : []));
    if (s.current.pranks.length) {
      this.#show ??= new PrankShow(s.current.pranks.map((id) => prankOf(content, id)), { cabinet: this.#cabinet, banner: this.#banner, page: this.el, gesture: mg.mechanic_type, calm: this.#app.calm, art: (id) => content.scenes.pranks[id]!, ads: content.texts.ads, shoo: () => cue("cut") });
      this.#show.mount(mg.mechanic_type);
      this.#show.hide(false);
    }
    this.#mech.measure();
    this.#app.tilt.center();
    this.#app.tilt.calm = mg.mechanic_type === "shake" ? 260 : 700;
  }
  /** Le joueur a trouvé le geste : la main de démonstration s'en va. */
  /** Ce que le téléphone sait faire en plus du doigt, seulement s'il répond vraiment. */
  #moves(gesture: Gesture): string { return !this.#app.tilt.live ? "" : gesture === "shake" ? this.#app.t("gesture.shake_too") : LEANS.includes(gesture) ? this.#app.t("gesture.tilt") : ""; }
  #helped(): void { this.#cabinet.querySelector(".demo")?.remove(); }

  #correction(): void {
    const s = this.#s, { t } = this.#app, shown = s.shown!;
    this.#helped();
    this.#explode(shown.timeout);
    this.#show?.hide(true);
    this.#mech?.lock();
    this.#mech?.reveal();
    this.#bust?.mood("rate", "shake");
    this.#fuse.classList.remove("hurry");
    this.#banner.className = "banner fix";
    this.#banner.replaceChildren(
      h("div", { class: "fix-head" }, h("b", {}, t(shown.timeout ? "play.time_up" : "play.wrong")), s.stage.id === "boss_slip" ? h("small", {}, t("play.forgiven")) : this.#fired ? h("small", {}, this.#fired) : null),
      h("p", { class: "fix-answer", html: mathHtml(shown.answer) }), h("p", { class: "fix-trap", html: mathHtml(shown.trap) }));
    if (s.stage.left === null) this.#next.replaceChildren(h("button", { type: "button", class: "btn go", "data-cue": true }, h("span", {}, t("play.continue"))));
    replay(this.#banner, "slam");
  }
}
