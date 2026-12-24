// Le fil de l'interface : quel écran, quelle décision, quand sauvegarder. Les règles et les calculs restent dans src/engine.
import type { Content } from "../content/validate.ts";
import { createEngine } from "../engine/engine.ts";
import type { Engine } from "../engine/engine.ts";
import { changeSettings, playDay, startGame, submitAudit } from "../engine/session.ts";
import { loadGame, resetGame, saveGame } from "../engine/storage.ts";
import type { AuditResult } from "../engine/audits.ts";
import type { Achievement, DayReport, Decisions, FilledAudit, RunState, Save, Settings, Tab } from "../schemas/index.ts";
import { createAudio } from "./audio.ts";
import type { Audio } from "./audio.ts";
import { createDialogs } from "./dialogs.ts";
import type { Dialogs } from "./dialogs.ts";
import { eur, h, int, percent, pic, reducedMotion } from "./dom.ts";
import { createGuide } from "./guide.ts";
import { desk, hud, news } from "./morning.ts";
import { auditSheet, endScreen, eveningTicket } from "./reports.ts";
import { createStage } from "./stage.ts";
import type { Stage, Tick } from "./stage.ts";
import { titleScreen } from "./title.ts";

export type Phase = "title" | "morning" | "service" | "evening" | "audit" | "end";
export type App = {
  engine: Engine; stage: Stage; audio: Audio; save: Save; phase: Phase; tab: Tab; draft: Decisions; dialogs: Dialogs;
  /** la partie telle qu'elle était ce matin : c'est elle qu'on montre pendant le service, pour ne pas dévoiler le bilan */
  before: RunState | null;
  /** la réponse tapée, l'indice ouvert et la correction de l'audit affiché */
  audit: { typed: string; hint: boolean; filled: FilledAudit | null; result: AuditResult | null; error: string };
  readonly run: RunState; readonly last: DayReport;
  keep(save?: Save): void; term(id: string): void; revealed(feature: "promo" | "shop" | "ledger"): boolean;
  start(scenarioId: string): void; resume(): void; toTitle(): void; choose(change: (d: Decisions) => void): void; setTab(t: Tab): void; open(): Promise<void>; speed(n: number): void; skip(): void;
  afterEvening(): void; answer(value: number): void; afterAudit(): void; change(patch: Partial<Settings>): void; reset(): void; markSeen(ids: string[]): void; render(): void;
};
const $ = (id: string) => document.getElementById(id)!;

export function createApp(content: Content): App {
  const engine = createEngine(content), root = $("app"), stage = createStage($("stage") as HTMLCanvasElement), audio: Audio = createAudio(() => app.save.settings);
  const store = { getItem: (k: string) => localStorage.getItem(k), setItem: (k: string, v: string) => localStorage.setItem(k, v), removeItem: (k: string) => localStorage.removeItem(k) };
  let warned = false, speed = 1;

  const app: App = {
    engine, stage, audio, save: loadGame(store, engine), phase: "title", tab: "menu", draft: null as unknown as Decisions, dialogs: null as unknown as Dialogs, before: null, render,
    audit: { typed: "", hint: false, filled: null, result: null, error: "" },
    get run(): RunState { if (!app.save.run) throw new Error("Aucune partie en cours."); return app.save.run; },
    get last(): DayReport { return app.run.history.at(-1)!; },

    keep(save = app.save) {
      app.save = save;
      if (!saveGame(store, save) && !warned) { warned = true; toast("alerte", "Sauvegarde impossible", "Ton navigateur refuse d'enregistrer : la partie sera perdue en fermant la page."); }
    },
    term: (id) => app.dialogs.term(id),
    revealed: (feature) => guide.revealed(app.save, app.run, feature),

    // ─── Partie ───
    start(scenarioId: string) {
      app.keep(startGame(engine, app.save, scenarioId, `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`));
      stage.clear(); audio.play("click"); morning();
    },
    resume() { const { run } = app; audio.play("click"); if (run.history.length) go("evening"); else morning(); } /* le dernier ticket sert de rappel, même si la page a été fermée en plein service */,
    toTitle() { stage.clear(); go("title"); },
    choose(change: (d: Decisions) => void) { change(app.draft); render(); },
    setTab(t: Tab) { if (t === app.tab) return; app.tab = t; audio.play("click"); document.querySelector(".desk-scroll")?.scrollTo(0, 0); render(); },
    async open() {
      const problems = engine.checkDecisions(app.run, app.draft);
      if (problems.length) { audio.play("alert"); toast("alerte", "Impossible d'ouvrir", problems.join(" ")); return; }
      const events = engine.eventsOn(app.run).map((e) => e.id), seen = guide.opened(guideContext()!), { save, unlocked } = playDay(engine, app.save, app.draft);
      app.before = app.run;
      app.keep({ ...save, profile: { ...save.profile, seen: [...save.profile.seen, ...seen] } });
      go("service", { events }); audio.play("machine");
      if (app.save.settings.speed === "animated") { await stage.loading; speed = 1; const doing = stage.play(app.last, speed, tick, (kind) => { if (kind === "sale") audio.play("coin"); else if (kind === "enter" && Math.random() < 0.18) audio.play("bell"); else if (kind === "lost" && Math.random() < 0.35) audio.play("alert"); }); await doing; }
      if (app.phase !== "service") return; // le joueur est reparti au menu
      go("evening", { events }); audio.play("register"); celebrate(unlocked);
    },
    speed(n: number) { speed = n; stage.speed(n); audio.play("click"); live(); },
    skip() { stage.skip(); },
    afterEvening() { audio.play("click"); if (app.run.pending_audit) openAudit(); else next(); },
    answer(value: number) {
      const { save, unlocked, result } = submitAudit(engine, app.save, value);
      app.audit.result = result; app.keep(save); audio.play(result.right ? "right" : "wrong"); render(); document.querySelector(".verdict")?.scrollIntoView({ block: "nearest", behavior: reducedMotion() ? "auto" : "smooth" }); celebrate(unlocked);
    },
    afterAudit() { audio.play("click"); next(); },
    change(patch: Partial<Settings>) { app.keep(changeSettings(app.save, patch)); audio.refresh(); if (patch.volume != null || patch.muted === false) audio.play("coin"); render(); },
    reset() { app.keep(resetGame(store)); stage.clear(); go("title"); },
    markSeen(ids: string[]) { app.keep({ ...app.save, profile: { ...app.save.profile, seen: [...new Set([...app.save.profile.seen, ...ids])] } }); render(); },
  };
  const next = () => { if (app.run.status === "running") morning(); else { go("end"); audio.play(app.run.status === "bankrupt" ? "wrong" : "fanfare"); } };
  function morning() { app.draft = engine.defaultDecisions(app.run); app.tab = "menu"; go("morning"); }
  function openAudit() { app.audit = { typed: "", hint: false, filled: app.run.pending_audit, result: null, error: "" }; go("audit"); audio.play("alert"); }

  function go(phase: Phase, { events }: { events?: string[] } = {}) {
    app.phase = phase; root.dataset.phase = phase;
    const run = app.save.run, playing = phase !== "title" && run;
    stage.set({ upgrades: playing ? run.upgrades : content.upgrades.map((u) => u.id), events: events ?? (playing && phase === "morning" ? engine.eventsOn(run).map((e) => e.id) : []), mood: phase === "evening" || phase === "audit" || phase === "end" ? "evening" : "day", crowd: phase === "title" });
    document.querySelectorAll<HTMLDialogElement>("dialog[open]").forEach((d) => d.close());
    document.querySelector(".desk-scroll")?.scrollTo(0, 0);
    root.classList.add("fresh"); render(); requestAnimationFrame(stage.resize); waiting.length = 0;
    const focus = root.querySelector<HTMLElement>("[data-focus]"); if (focus && phase !== "title") focus.focus({ preventScroll: true });
  }
  const guideContext = () => (app.save.run && (app.phase === "morning" || app.phase === "evening" || app.phase === "audit") && !(app.phase === "audit" && app.audit.result)
    ? { save: app.save, run: app.run, moment: app.phase, day: app.phase === "morning" ? app.run.day : app.last.day, tab: app.tab, draft: app.draft } : null);

  // ─── Affichage ───
  function render() {
    // On reconstruit les panneaux ; le défilement et le focus restent où ils étaient.
    const active = document.activeElement as HTMLElement | null, key = active?.dataset?.key, scroll = document.querySelector(".desk-scroll")?.scrollTop ?? 0;
    const p = app.phase, playing = !!app.save.run && p !== "title";
    if (playing && p === "morning") stage.set({ upgrades: [...app.run.upgrades, ...app.draft.buy_upgrades] });
    $("hud").replaceChildren(...(playing ? hud(app) : []));
    $("side").replaceChildren(...(p === "morning" ? [news(app)] : p === "service" ? [liveBoard()] : []));
    $("desk").replaceChildren(...(p === "morning" ? desk(app) : p === "evening" ? eveningTicket(app) : p === "audit" ? auditSheet(app) : []));
    $("page").replaceChildren(...(p === "title" ? titleScreen(app) : p === "end" ? endScreen(app) : []));
    hotspots();
    const box = document.querySelector(".desk-scroll"); if (box) box.scrollTop = scroll;
    if (key) document.querySelector<HTMLElement>(`[data-key="${key}"]`)?.focus({ preventScroll: true });
    guide.update(guideContext());
    setTimeout(() => root.classList.remove("fresh"), 1700); // les lignes du ticket ne s'animent qu'à l'arrivée
  }
  /** Les objets de la salle ouvrent le panneau qui leur correspond. */
  function hotspots() {
    const spots: { tab: Tab; at: [number, number, number]; name: string; icon: string }[] = [
      { tab: "menu", at: [3.3, 6.3, 2.95], name: "La carte", icon: "carte" }, { tab: "pantry", at: [0.45, 5.75, 1.45], name: "La réserve", icon: "reserve" },
      { tab: "ledger", at: [3.4, 4.7, 1.85], name: "Le carnet", icon: "carnet" }, { tab: "shop", at: [5.55, 4.7, 2.0], name: "Améliorer", icon: "ameliorations" }];
    const list = app.phase === "morning" ? spots.filter((s) => s.tab === "menu" || s.tab === "pantry" || app.revealed(s.tab)) : [];
    $("spots").replaceChildren(...list.map((s) => { const [x, y] = stage.locate(...s.at); return h("button", { type: "button", class: `spot${app.tab === s.tab ? " on" : ""}`, style: `left:${x}px;top:${y}px`, on: { click: () => app.setTab(s.tab) } }, pic(s.icon), h("span", null, s.name)); }));
  }
  $("stage").addEventListener("stage-resize", hotspots);

  // ─── Pendant la journée ───
  const out = { revenue: h("b", null, eur(0)), sold: h("b", null, "0"), lost: h("b", null, "0"), slot: h("strong", null, ""), bar: h("i"), speeds: h("div", { class: "speeds", role: "group", "aria-label": "Vitesse" }) };
  function liveBoard(): HTMLElement {
    live(); out.revenue.textContent = eur(0); out.sold.textContent = out.lost.textContent = "0"; out.bar.style.width = "0"; out.slot.textContent = engine.scenarioOf(app.run).service.slots[0]!.name;
    return h("section", { class: "live", "aria-label": "La journée en cours" }, h("p", { class: "live-slot" }, out.slot, h("span", { class: "live-bar" }, out.bar)),
      h("dl", null, h("div", null, pic("pieces"), h("dt", null, "En caisse aujourd'hui"), h("dd", null, out.revenue)), h("div", null, pic("sourire"), h("dt", null, "Clients servis"), h("dd", null, out.sold)), h("div", null, pic("perte"), h("dt", null, "Clients repartis"), h("dd", null, out.lost))), out.speeds);
  }
  function live() { out.speeds.replaceChildren(...[1, 2, 4].map((n) => h("button", { type: "button", class: `btn small ${n === speed ? "cuivre" : "creme"}`, "aria-pressed": n === speed, on: { click: () => app.speed(n) } }, `×${n}`)), h("button", { type: "button", class: "btn small vert", "data-key": "skip", on: { click: () => app.skip() } }, "Voir le bilan")); }
  function tick(t: Tick) { out.revenue.textContent = eur(t.revenue); out.sold.textContent = int(t.sold); out.lost.textContent = int(t.lost); out.slot.textContent = engine.scenarioOf(app.run).service.slots[t.slot]!.name; out.bar.style.width = percent(t.progress * 100, 1).replace(",", ".").replace("\u00a0", ""); }

  // ─── Messages ───
  function toast(icon: string, title: string, text: string, cls = "") {
    const el = h("div", { class: `toast ${cls}` }, pic(icon), h("div", null, h("strong", null, title), h("p", null, text)), h("button", { type: "button", class: "toast-close", "aria-label": "Fermer", on: { click: () => el.remove() } }, "×"));
    $("toasts").replaceChildren(el); setTimeout(() => el.remove(), 5000); // un seul message à la fois
  }
  const waiting: Achievement[] = []; let showing = 0;
  function celebrate(list: Achievement[]) { waiting.push(...list); clearTimeout(showing); showing = window.setTimeout(nextTrophy, 1500); }
  function nextTrophy() { const a = waiting.shift(); if (!a) return; toast("succes", `Succès : ${a.title}`, a.text, "gold"); audio.play("unlock"); showing = window.setTimeout(nextTrophy, 3200); }

  app.dialogs = createDialogs(app);
  const guide = createGuide(content, { seen: app.markSeen, setTab: (t) => { app.tab = t; document.querySelector(".desk-scroll")?.scrollTo(0, 0); render(); }, off: () => { app.change({ guide: false }); toast("lexique", "Conseils coupés", "Tu peux les remettre dans les réglages."); }, term: app.term });
  stage.preloadIcons([...content.recipes.map((r) => r.id), "attente", "alerte"]);
  let timer = 0; addEventListener("resize", () => { clearTimeout(timer); timer = window.setTimeout(render, 160); });
  stage.start(); go("title");
  return app;
}
