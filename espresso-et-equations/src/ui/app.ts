// Le fil de l'interface : quel écran, quelle décision, quand sauvegarder. Les règles et les calculs restent dans src/engine.
import type { Content } from "../content/validate.ts";
import { createEngine } from "../engine/engine.ts";
import type { Engine } from "../engine/engine.ts";
import { autoOrders, morningDraft } from "../engine/automation.ts";
import { forecast, pantry } from "../engine/dashboard.ts";
import { freshOf, goalDuring } from "../engine/path.ts";
import { cafeOf, campaignOf, changeAutomation, changeCafe, changeSettings, chooseInScene, delegate, openGame, playDay, startGame, submitAccounts, submitAudit, takeKeys } from "../engine/session.ts";
import { loadGame, resetGame, saveGame } from "../engine/storage.ts";
import type { AuditResult } from "../engine/audits.ts";
import type { Achievement, Cafe, DayReport, Decisions, Feature, FilledAudit, RunState, Save, Scene, Settings, Tab } from "../schemas/index.ts";
import { newCalc } from "./calculator.ts";
import type { Calc } from "./calculator.ts";
import { createAudio } from "./audio.ts";
import type { AudioKit } from "./audio.ts";
import { createDialogs } from "./dialogs.ts";
import type { Dialogs } from "./dialogs.ts";
import { showNovelty } from "./novelty.ts";
import { creditSite } from "./site.ts";
import { openWorkshop } from "./workshop.ts";
import { eur, h, int, percent, pic, reducedMotion } from "./dom.ts";
import { createGuide } from "./guide.ts";
import { TABS, desk, goalLine, hud, news } from "./morning.ts";
import { auditCalc, auditSheet, endScreen, eveningTicket, keepPhoto, polaroid } from "./reports.ts";
import { createStage } from "./stage.ts";
import type { Look, Stage, Tick } from "./stage.ts";
import { playScene } from "./story.ts";
import type { Talk } from "./story.ts";
import { managerReport } from "./team.ts";
import { titleScreen } from "./title.ts";

/** L'écran titre montre le café rêvé : tout le monde est là */
const TITLE_CAST: Look["cast"] = [{ who: "malik", table: 2, side: "o", prop: "ordi" }, { who: "lea", table: 1, side: "n", prop: "cafe" }, { who: "tom", table: 1, side: "o" }, { who: "gaspard", table: 3, side: "n", prop: "journal" }];
/** Les invités sans histoire particulière */
const STRANGERS = ["claire", "nora", "victor", "mei", "karim", "rosa", "leon", "ines", "paul", "sara"];
export type Phase = "title" | "morning" | "service" | "evening" | "audit" | "party" | "end";
export type App = {
  engine: Engine; stage: Stage; audio: AudioKit; save: Save; phase: Phase; tab: Tab; draft: Decisions; dialogs: Dialogs;
  /** la commande du jour a été corrigée à la main : l'automatisation n'y touche plus */
  manual: boolean;
  /** la partie telle qu'elle était ce matin : c'est elle qu'on montre pendant le service, pour ne pas dévoiler le bilan */
  before: RunState | null;
  /** la réponse tapée, l'indice ouvert et la correction de l'audit affiché */
  audit: { typed: string; hint: boolean; filled: FilledAudit | null; result: AuditResult | null; error: string; calc: Calc };
  /** la photo de la soirée de fin */
  photo: HTMLCanvasElement | null;
  readonly run: RunState; readonly last: DayReport;
  keep(save?: Save): void; term(id: string): void; /** le chemin l'a-t-il ouvert ? */ revealed(feature: Feature): boolean; /** ce que coûte cet article reste à découvrir dans l'atelier recette */ secret(recipeId: string): boolean; /** au kiosque, pas au café */ small(): boolean; tabs(): typeof TABS;
  /** la journée est en pause : le temps, les clients et les bruits de la salle attendent */
  paused: boolean;
  /** une nouvelle histoire : elle commence par le kiosque de ce café */ start(cafeId: string): void; resume(cafeId: string, kind: "campaign" | "free"): void; /** le kiosque est fini : on prend les clés du café */ keys(cafeId: string): void; toTitle(): void; choose(change: (d: Decisions) => void): void; order(change: (d: Decisions) => void): void; buy(id: string): void; /** acheter un objet de décoration ce matin, ou annuler */ buyDecor(id: string): void; automate(patch: Partial<RunState["automation"]>): void; delegate(days: number): void; accounts(): void; checkAccounts(typed: number): ReturnType<typeof submitAccounts>; decorate(patch: Partial<Cafe>): void; setTab(t: Tab): void; open(sure?: boolean): Promise<void>; speed(n: number): void; /** met la journée en pause, ou la relance à la même vitesse */ pause(on?: boolean): void; skip(): void;
  afterEvening(): void; answer(value: number): void; afterAudit(): void; change(patch: Partial<Settings>): void; reset(): void; markSeen(ids: string[]): void; render(): void;
};
const $ = (id: string) => document.getElementById(id)!;

export function createApp(content: Content): App {
  const engine = createEngine(content), root = $("app"), saved = { getItem: (k: string) => localStorage.getItem(k), setItem: (k: string, v: string) => localStorage.setItem(k, v), removeItem: (k: string) => localStorage.removeItem(k) }, first = loadGame(saved, engine);
  const stage = createStage($("stage") as HTMLCanvasElement, cafeOf(engine, first)), audio: AudioKit = createAudio(() => app.save.settings, content.radio, () => { stage.set({ music: audio.playing() }); hotspots(); document.dispatchEvent(new CustomEvent("radio")); });
  const store = saved;
  let warned = false;
  const seed = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

  const app: App = {
    engine, stage, audio, save: first, manual: false, phase: "title", tab: "menu", photo: null, draft: null as unknown as Decisions, dialogs: null as unknown as Dialogs, before: null, render,
    audit: { typed: "", hint: false, filled: null, result: null, error: "", calc: newCalc() },
    get run(): RunState { if (!app.save.run) throw new Error("Aucune partie en cours."); return app.save.run; },
    get last(): DayReport { return app.run.history.at(-1)!; },

    keep(save = app.save) {
      app.save = save;
      if (!saveGame(store, save) && !warned) { warned = true; toast("alerte", "Sauvegarde impossible", "Ton navigateur refuse d'enregistrer : la partie sera perdue en fermant la page."); }
    },
    term: (id) => app.dialogs.term(id),
    secret: (id) => app.phase === "morning" && guide.secret(guideContext()!, id),
    small: () => app.phase !== "title" && !!app.save.run && engine.scenarioOf(app.run).place === "kiosque", paused: false,
    revealed: (feature) => engine.opened(app.run).features.includes(feature) && (feature !== "team" || engine.scenarioOf(app.run).staff.length > 0),
    tabs: () => TABS.filter((t) => t.id === "menu" || app.revealed(t.id)),

    // ─── Partie ───
    start(cafeId: string) {
      app.keep(startGame(engine, app.save, cafeId, seed()));
      stage.clear(); audio.play("click"); const hello = engine.scenarioOf(app.run).prologue;
      morning(hello ? { title: engine.scenarioOf(app.run).title, small: "Bienvenue", lines: hello.welcome, choices: [], last: hello.welcome_last } : undefined);
    },
    keys(cafeId: string) { const now = campaignOf(engine, app.save, cafeId); if (now?.stage !== "keys") return; app.keep(openGame(engine, app.save, cafeId, "campaign")); audio.play("click"); farewell(app.run); },
    resume(cafeId, kind) {
      app.keep(openGame(engine, app.save, cafeId, kind)); const { run } = app; audio.play("click"); stage.clear();
      if (run.free?.since === run.day) { const words = engine.party(run, cafeOf(engine, app.save).name).free; morning({ title: "Le mode libre", small: "Ton café continue", lines: words, choices: [], last: "J'ouvre !" }); }
      else if (run.history.length) go("evening"); else morning();
    } /* le dernier ticket sert de rappel, même si la page a été fermée en plein service */,
    toTitle() { stage.clear(); go("title"); },
    choose(change: (d: Decisions) => void) { change(app.draft); reorder(); render(); },
    order(change: (d: Decisions) => void) { change(app.draft); app.manual = true; render(); },
    buyDecor(id: string) { const chosen = app.draft.buy_decor.includes(id); audio.play(chosen ? "click" : "register"); app.choose((d) => { d.buy_decor = chosen ? d.buy_decor.filter((x) => x !== id) : [...d.buy_decor, id]; }); },
    buy(id: string) {
      const chosen = app.draft.buy_upgrades.includes(id), big = content.upgrades.find((u) => u.id === id)!.kind === "extension";
      audio.play(chosen ? "click" : big ? "tools" : "register"); app.choose((d) => { d.buy_upgrades = chosen ? d.buy_upgrades.filter((x) => x !== id) : [...d.buy_upgrades, id]; });
      if (big && !chosen) { stage.build(id); setTimeout(() => audio.play("hammer"), 380); setTimeout(() => audio.play("hammer"), 640); setTimeout(() => audio.play("level"), 900); }
    },
    automate(patch) { app.keep(changeAutomation(engine, app.save, patch)); app.manual = false; if (!app.run.automation.orders) app.draft.orders = {}; reorder(); audio.play("page"); render(); },
    delegate(days: number) {
      const problems = engine.checkDecisions(app.run, app.draft); if (problems.length) { audio.play("alert"); toast("alerte", "Impossible d'ouvrir", problems.join(" ")); return; }
      const day = app.run.day, r = delegate(engine, app.save, days, { ...app.draft, orders: app.manual || Object.keys(app.draft.orders).length ? app.draft.orders : autoOrders(engine, app.run, app.draft) });
      app.keep(r.save); audio.play("door"); go("evening"); showAccounts(r.from, r.to, r.recall); celebrate(r.unlocked);
    },
    accounts() { const a = app.run.accounts; if (a) showAccounts(a.from, a.to, null); },
    checkAccounts(typed: number) { const r = submitAccounts(app.save, typed); app.keep(r.save); if (r.done) render(); return r; },
    decorate(patch) { app.keep(changeCafe(engine, app.save, patch)); stage.set({ cafe: cafeOf(engine, app.save) }); if (patch.items) reorder(); audio.play(patch.name != null ? "page" : "pose"); render(); },
    setTab(t: Tab) { if (t === app.tab) return; app.tab = t; audio.play("click"); document.querySelector(".desk-scroll")?.scrollTo(0, 0); render(); },
    async open(sure = false) {
      const problems = engine.checkDecisions(app.run, app.draft);
      if (problems.length) { audio.play("alert"); toast("alerte", "Impossible d'ouvrir", problems.join(" ")); return; }
      // Au kiosque, la tante arrête le joueur qui va manquer de quelque chose ; ailleurs, seulement s'il n'a rien à vendre
      const rows = pantry(engine, app.run, app.draft), short = app.small() ? rows.filter((r) => r.uses.length && !r.enough) : [], empty = engine.quote(app.run, app.draft).items.every((i) => !i.onMenu || !i.servings);
      if (!sure && app.revealed("pantry") && (short.length || empty)) { audio.play("alert"); app.setTab("pantry"); app.dialogs.confirm("Attends !", short.length ? `Regarde bien ta réserve : tu ne pourras pas servir tout le monde. Il va manquer de : ${short.map((r) => r.ingredient.name.toLowerCase()).join(", ")}.` : "Ta réserve est vide : tu n'as rien à vendre aujourd'hui.", "Ouvrir quand même", () => void app.open(true), "Je m'en occupe"); return; }
      const events = engine.eventsOn(app.run).map((e) => e.id), seen = guide.opened(guideContext()!), { save, unlocked } = playDay(engine, app.save, app.draft);
      app.before = app.run;
      app.keep({ ...save, profile: { ...save.profile, seen: [...save.profile.seen, ...seen] } });
      go("service", { events }); audio.play("door"); setTimeout(() => audio.play("steam"), 500);
      // La vitesse choisie reste d'un jour à l'autre : elle est dans les réglages, et c'est là que le bouton allumé et la salle la lisent tous les deux
      if (app.save.settings.speed === "animated") { await stage.loading; const doing = stage.play(app.last, app.save.settings.pace, tick, (kind) => {
        const luck = Math.random(); if (kind === "sale") { audio.play("coin"); if (luck < 0.14) setTimeout(() => audio.play("steam"), 200); else if (luck < 0.22) setTimeout(() => audio.play("stir"), 300); } else if (kind === "enter" && luck < 0.2) audio.play("bell"); else if (kind === "cup") audio.play("cup"); else if (kind === "lost" && luck < 0.3) audio.play("alert");
      }); await doing; }
      if (app.phase !== "service") return; // le joueur est reparti au menu
      go("evening", { events }); audio.play("register"); celebrate(unlocked);
    },
    speed(n: number) { if (n !== 1 && n !== 2 && n !== 4) return; app.keep(changeSettings(app.save, { pace: n })); stage.speed(n); audio.play("click"); if (app.paused) app.pause(false); else live(); },
    pause(on = !app.paused) { if (app.phase !== "service" || on === app.paused) return; app.paused = on; stage.pause(on); audio.play(on ? "close" : "open"); live(); },
    skip() { unpause(); stage.skip(); },
    afterEvening() { audio.play("page"); const scene = engine.sceneNow(app.run, "evening"), then = () => { if (app.run.pending_audit) openAudit(); else next(); }; if (scene) tellScene(scene, then); else then(); },
    answer(value: number) {
      const { save, unlocked, result } = submitAudit(engine, app.save, value);
      app.audit.result = result; app.keep(save); audio.play(result.right ? "right" : "wrong"); render(); document.querySelector(".verdict")?.scrollIntoView({ block: "nearest", behavior: reducedMotion() ? "auto" : "smooth" }); celebrate(unlocked);
    },
    afterAudit() { audio.play("click"); next(); },
    change(patch: Partial<Settings>) { app.keep(changeSettings(app.save, patch)); audio.refresh(); if (patch.volume != null || patch.muted === false) audio.play("coin"); render(); },
    reset() { app.keep(resetGame(store)); stage.clear(); go("title"); },
    markSeen(ids: string[]) { app.keep({ ...app.save, profile: { ...app.save.profile, seen: [...new Set([...app.save.profile.seen, ...ids])] } }); render(); },
  };
  const next = () => { if (app.run.status === "running") morning(); else if (engine.scenarioOf(app.run).prologue) farewell(app.run); else if (app.run.status === "finished") party(); else { app.photo = null; go("end"); audio.play("wrong"); } };
  /** Le dernier soir du kiosque : on reçoit les clés, et le café ouvre le lendemain avec l'argent gagné. Si la page se ferme avant, la carte du café propose « Prendre les clés ». */
  function farewell(kiosk: RunState) {
    const { prologue: p, title } = engine.scenarioOf(kiosk), m = engine.summarize(kiosk); guide.hide(); talking = true; audio.play("fanfare");
    playScene(app, { title, small: "Le dernier soir", lines: p!.farewell.map((l) => ({ ...l, text: l.text.replace("{clients}", int(m.sold)).replace("{benefice}", eur(m.netProfit)) })), choices: [], last: p!.farewell_last }, () => {}, () => {
      talking = false; app.keep(takeKeys(engine, app.save, p!.leads_to, seed())); stage.clear(); audio.play("fanfare"); morning();
    });
  }
  /** Le dernier soir : la fête dans le café, la photo, puis le grand bilan */
  function party() {
    const p = engine.party(app.run, cafeOf(engine, app.save).name), away = [...p.seats.map((x) => x.who), ...p.standing], cafe = cafeOf(engine, app.save), wide = innerWidth > innerHeight;
    app.photo = null; stage.clear(); app.phase = "party"; talking = true; guide.hide(); go("party");
    setStage({ party: [...p.standing, ...(app.run.staff.some((x) => x.id === "jules") ? ["jules"] : []), ...STRANGERS.filter((w) => !away.includes(w)).slice(0, Math.max(0, p.guests - p.standing.length))], cast: p.seats, cafe: { ...cafe, items: [...new Set([...cafe.items, "guirlande"])] }, vacant: false, events: [], pad: wide ? [8, 0, Math.min(165, innerHeight * 0.24), 0] : [70, 0, Math.min(330, innerHeight * 0.38), 0] });
    audio.play("fanfare"); playScene(app, { title: p.title, small: cafe.name, lines: p.lines, choices: [], last: "Prendre la photo", party: true }, () => {}, () => void shoot());
  }
  async function shoot() {
    audio.play("bell"); await stage.pose(); if (app.phase !== "party") return;
    const flash = h("div", { class: "flash" }); document.body.append(flash); audio.play("shutter"); app.photo = stage.photo(); setTimeout(() => flash.remove(), 900);
    await new Promise((ok) => setTimeout(ok, 350)); if (app.phase !== "party") return;
    const done = () => { root.classList.add("out"); document.removeEventListener("keydown", hold); setTimeout(() => { root.remove(); talking = false; go("end"); audio.play("fanfare"); }, reducedMotion() ? 0 : 220); }, see = h("button", { type: "button", class: "btn vert", "data-scene": "end", on: { click: done } }, "Voir le grand bilan");
    const root = h("div", { class: "scene shot", role: "dialog", "aria-modal": "true", "aria-label": "La photo de la soirée" }, polaroid(app), h("div", { class: "row" }, keepPhoto(app), see)), hold = (e: KeyboardEvent) => { if (e.key !== "Tab" || !root.isConnected || document.querySelector("dialog[open]")) return; const list = [...root.querySelectorAll("button")], i = list.indexOf(document.activeElement as HTMLButtonElement); e.preventDefault(); list[(i + 1) % list.length]?.focus(); };
    document.addEventListener("keydown", hold); document.body.append(root); see.focus({ preventScroll: true });
  }
  function morning(words?: Talk) { app.draft = morningDraft(engine, app.run); app.manual = false; app.tab = "menu"; go("morning");
    const meet = () => { const scene = engine.sceneNow(app.run, "morning"); if (scene) tellScene(scene, () => { app.draft = morningDraft(engine, app.run); render(); }); };
    const step = freshOf(engine.scenarioOf(app.run), app.run);
    if (step) { guide.hide(); talking = true; showNovelty(app, step, app.run.path!.gift, () => { talking = false; render(); meet(); }); }
    else if (words) { guide.hide(); talking = true; playScene(app, words, () => {}, () => { talking = false; render(); meet(); }); } else meet(); }
  /** La responsable des achats refait la commande à chaque changement, tant qu'on ne l'a pas corrigée */
  function reorder() { if (!app.manual && app.run.automation.orders && engine.can(engine.setupAfter(app.run, app.draft), "orders")) app.draft.orders = autoOrders(engine, app.run, app.draft); }
  function tellScene(scene: Scene, end: () => void) { guide.hide(); talking = true; playScene(app, { ...scene, small: content.story.threads.find((t) => t.id === scene.thread_id)!.title }, (choice) => { app.keep(chooseInScene(engine, app.save, scene.id, choice)); setStage(); }, () => { talking = false; end(); }); }
  let talking = false;
  /** Ce que montre la salle */
  function setStage(extra: Partial<Look> = {}) {
    const { save, phase } = app, run = save.run, playing = phase !== "title" && !!run, setup = playing ? (phase === "morning" && app.draft ? engine.setupAfter(run, app.draft) : run) : null, wide = innerWidth > 800 && innerHeight > 500 && !(innerWidth <= 1100 && innerHeight > innerWidth);
    stage.set({ upgrades: setup ? setup.upgrades : app.small() ? [] : content.upgrades.map((u) => u.id), staff: setup ? setup.staff.map((x) => x.id) : app.small() ? [] : content.staff.map((x) => x.id), cast: playing ? engine.cast(run) : app.small() ? [] : TITLE_CAST, cafe: ((c) => (playing && phase === "morning" && app.draft?.buy_decor.length ? { ...c, items: [...c.items, ...app.draft.buy_decor] } : c))(cafeOf(engine, save)), place: app.small() ? "kiosque" : "salle", vacant: playing && engine.scenarioOf(run).upgrades.includes("grande_salle"),
      party: null, mood: phase === "party" || phase === "evening" || phase === "audit" || phase === "end" ? "evening" : "day", crowd: phase === "title", pad: phase === "title" && wide ? [Math.min(128, innerHeight * 0.14), 0, Math.max(230, innerHeight - (document.querySelector(".scenarios")?.getBoundingClientRect().top ?? innerHeight * 0.62) - 24), 0] : [0, 0, 0, 0], ...extra });
  }
  function openAudit() { app.audit = { typed: "", hint: false, filled: app.run.pending_audit, result: null, error: "", calc: newCalc() }; go("audit"); audio.play("alert"); }

  function go(phase: Phase, { events }: { events?: string[] } = {}) {
    if (phase === "title") { document.querySelectorAll(".scene, .workshop").forEach((x) => x.remove()); talking = false; } // on peut quitter en pleine scène, depuis les réglages
    unpause(); if (phase === "service") clearBoard();
    app.phase = phase; root.dataset.phase = phase; root.dataset.place = app.small() ? "kiosque" : "salle";
    const run = app.save.run, playing = phase !== "title" && run;
    audio.radio(phase !== "end"); setStage({ events: events ?? (playing && phase === "morning" ? engine.eventsOn(run).map((e) => e.id) : []) });
    document.querySelectorAll<HTMLDialogElement>("dialog[open]").forEach((d) => d.close());
    document.querySelector(".desk-scroll")?.scrollTo(0, 0);
    root.classList.add("fresh"); render(); requestAnimationFrame(stage.resize); waiting.length = 0;
    const focus = root.querySelector<HTMLElement>("[data-focus]"); if (focus && phase !== "title") focus.focus({ preventScroll: true });
  }
  const guideContext = () => (app.save.run && !talking && (app.phase === "morning" || app.phase === "evening" || app.phase === "audit") && !(app.phase === "audit" && app.audit.result)
    ? { save: app.save, run: app.run, moment: app.phase, day: app.phase === "morning" ? app.run.day : app.last.day, tab: app.tab, draft: app.draft, fresh: app.phase === "morning" ? (freshOf(engine.scenarioOf(app.run), app.run)?.id ?? null) : null,
      enough: (id: string) => !!pantry(engine, app.run, app.draft).find((r) => r.ingredient.id === id)?.enough, clients: app.phase === "morning" ? forecast(engine, app.run, app.draft) : 0, costs: engine.fixedCostsOf(app.run) } : null);

  // ─── Affichage ───
  function render() {
    // On reconstruit les panneaux ; le défilement et le focus restent où ils étaient.
    const active = document.activeElement as HTMLElement | null, key = active?.dataset?.key, scroll = document.querySelector(".desk-scroll")?.scrollTop ?? 0;
    const p = app.phase, playing = !!app.save.run && p !== "title";
    if (playing && p === "morning") setStage();
    $("hud").replaceChildren(...(playing && p !== "party" ? hud(app) : []));
    const calc = playing ? auditCalc(app) : null; root.toggleAttribute("data-calc", !!calc);
    $("side").replaceChildren(...(calc ? [calc] : p === "morning" ? (app.revealed("news") ? [news(app)] : []) : p === "service" ? [liveBoard()] : []));
    $("desk").replaceChildren(...(p === "morning" ? desk(app) : p === "evening" ? eveningTicket(app) : p === "audit" ? auditSheet(app) : []));
    $("page").replaceChildren(...(p === "title" ? titleScreen(app) : p === "end" ? endScreen(app) : []));
    if (p === "title") setStage();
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
      { tab: "ledger", at: [3.4, 4.7, 1.85], name: "Le carnet", icon: "carnet" }, { tab: "shop", at: [7.95, -0.4, 0.7], name: "Travaux", icon: "ameliorations" }, { tab: "team", at: [7.3, 5.7, 2.2], name: "L'équipe", icon: "equipe" }, { tab: "decor", at: [0.05, 2.5, 2.55], name: "Déco", icon: "deco" }];
    const small = app.small(), list = app.phase === "morning" && !small ? spots.filter((s) => app.tabs().some((t) => t.id === s.tab)) : [];
    const [rx, ry] = stage.locate(6.28, 4.68, 1.62), radio = small || app.phase === "title" || app.phase === "party" || app.phase === "end" ? [] : [h("button", { type: "button", class: `spot mini radio${audio.playing() ? " plays" : ""}`, "data-guide": "radio", style: `left:${rx}px;top:${ry}px`, "aria-label": "La radio : changer de musique", on: { click: () => app.dialogs.radio() } }, pic("musique"), h("span", null, "Radio"))];
    // Deux étiquettes ne se touchent jamais : la seconde devient une simple icône
    const tidy = () => { const seen: DOMRect[] = []; for (const el of $("spots").children) { const hit = () => seen.some((q) => { const r = el.getBoundingClientRect(); return r.left < q.right + 2 && r.right > q.left - 2 && r.top < q.bottom + 2 && r.bottom > q.top - 2; }); if (hit()) el.classList.add("mini"); if (hit()) (el as HTMLElement).hidden = true; else seen.push(el.getBoundingClientRect()); } };
    queueMicrotask(tidy); $("spots").replaceChildren(...radio, ...list.map((s) => { const [x, y] = stage.locate(...s.at); return h("button", { type: "button", class: `spot${app.tab === s.tab ? " on" : ""}`, style: `left:${x}px;top:${y}px`, on: { click: () => app.setTab(s.tab) } }, pic(s.icon), h("span", null, s.name)); }));
  }
  $("stage").addEventListener("stage-resize", hotspots);

  // ─── Pendant la journée ───
  const out = { revenue: h("b", null, eur(0)), sold: h("b", null, "0"), lost: h("b", null, "0"), slot: h("strong", null, ""), bar: h("i"), items: h("ul", { class: "live-items", "aria-label": "Ventes par article" }), speeds: h("div", { class: "speeds", role: "group", "aria-label": "Vitesse" }) };
  /** Au début de la journée seulement : changer un réglage en plein service ne remet pas les compteurs à zéro */
  function clearBoard() { cheered = false; out.items.replaceChildren(); delete out.items.dataset.now; out.revenue.textContent = eur(0); out.sold.textContent = out.lost.textContent = "0"; out.bar.style.width = "0"; out.slot.textContent = engine.scenarioOf(app.run).service.slots[0]!.name; }
  function liveBoard(): HTMLElement {
    live();
    return h("section", { class: "live", "aria-label": "La journée en cours" }, h("p", { class: "live-slot" }, out.slot, h("span", { class: "live-bar" }, out.bar)),
      h("dl", null, h("div", null, pic("pieces"), h("dt", null, "En caisse aujourd'hui"), h("dd", null, out.revenue)), h("div", null, pic("sourire"), h("dt", null, "Clients servis"), h("dd", null, out.sold)), h("div", null, pic("perte"), h("dt", null, "Clients repartis"), h("dd", null, out.lost))), out.items, out.speeds);
  }
  /** Les boutons disent toujours vrai : la vitesse allumée est celle des réglages, que la salle suit ; en pause, c'est le bouton pause qui est allumé, et la vitesse reste marquée pour la reprise */
  function live() {
    const { pace } = app.save.settings, on = app.paused;
    out.speeds.replaceChildren(h("button", { type: "button", class: `btn small pause ${on ? "cuivre" : "creme"}`, "aria-pressed": on, "data-key": "pause", "aria-label": on ? "Reprendre la journée" : "Mettre la journée en pause", title: on ? "Reprendre (Espace)" : "Pause (Espace)", on: { click: () => app.pause() } }, h("i", { class: on ? "ico-play" : "ico-pause", "aria-hidden": "true" })),
      ...([1, 2, 4] as const).map((n) => h("button", { type: "button", class: `btn small ${n === pace && !on ? "cuivre" : n === pace ? "creme kept" : "creme"}`, "aria-pressed": n === pace && !on, "data-key": `pace-${n}`, "aria-label": `Vitesse ×${n}`, on: { click: () => app.speed(n) } }, `×${n}`)),
      h("button", { type: "button", class: "btn small vert", "data-key": "skip", on: { click: () => app.skip() } }, "Voir le bilan"));
    veil.hidden = !on;
  }
  const veil = h("button", { type: "button", class: "pause-veil", hidden: true, "aria-label": "La journée est en pause. Reprendre", on: { click: () => app.pause(false) } }, h("strong", null, "Pause"), h("small", null, "Touche ici pour reprendre")); $("spots").after(veil);
  function unpause() { if (!app.paused) return; app.paused = false; stage.pause(false); veil.hidden = true; }
  /** L'objectif avance sous les yeux du joueur, vente après vente */
  let cheered = false;
  function chase(t: Tick) {
    const goal = app.before && engine.goalOf(app.before), so = goal && goalDuring(goal, t.sold, t.items), el = document.querySelector<HTMLElement>(".hud-goal"); if (!goal || !so || !el) return;
    goalLine(el, goal, so); if (so.reached && !cheered) { cheered = true; el.classList.add("won"); audio.play("right"); }
  }
  function tick(t: Tick) {
    chase(t);
    const list = Object.entries(t.items).sort(([, a], [, b]) => b - a); if (list.map(([id, n]) => id + n).join() !== out.items.dataset.now) { out.items.dataset.now = list.map(([id, n]) => id + n).join(); out.items.replaceChildren(...list.map(([id, n]) => h("li", { title: engine.shelf.recipes.get(id)!.name }, pic(id), h("b", null, int(n))))); }
    out.revenue.textContent = eur(t.revenue); out.sold.textContent = int(t.sold); out.lost.textContent = int(t.lost); out.slot.textContent = engine.scenarioOf(app.run).service.slots[t.slot]!.name; out.bar.style.width = percent(t.progress * 100, 1).replace(",", ".").replace("\u00a0", ""); }

  // ─── Messages ───
  function toast(icon: string, title: string, text: string, cls = "") {
    const el = h("div", { class: `toast ${cls}` }, pic(icon), h("div", null, h("strong", null, title), h("p", null, text)), h("button", { type: "button", class: "toast-close", "aria-label": "Fermer", on: { click: () => el.remove() } }, "×"));
    $("toasts").replaceChildren(el); setTimeout(() => el.remove(), 5000); // un seul message à la fois
  }
  const waiting: { a: Achievement; xp: number }[] = []; let showing = 0;
  function showAccounts(from: number, to: number, recall: Parameters<typeof managerReport>[3]) { const d = app.dialogs.open("equipe", to > from ? `Jours ${from} à ${to}` : `Jour ${from}`, managerReport(app, from, to, recall, () => d.close())); }
  function celebrate(list: Achievement[]) { waiting.push(...list.map((a) => ({ a, xp: creditSite([a]) }))); clearTimeout(showing); showing = window.setTimeout(nextTrophy, 1500); }
  function nextTrophy() { const next = waiting.shift(); if (!next) return; const { a, xp } = next; toast("succes", `Succès : ${a.title}`, xp ? `${a.text} +${xp} XP` : a.text, "gold"); audio.play("unlock"); showing = window.setTimeout(nextTrophy, 3200); }

  const prepare = (id: string) => { guide.hide(); talking = true; openWorkshop(app, id, !app.save.profile.seen.includes(content.guide.steps.find((s) => s.until.type === "recipe")!.id), () => { talking = false; app.markSeen(content.guide.steps.filter((s) => s.until.type === "recipe" && s.until.recipe_id === id).map((s) => s.id)); }); };
  app.dialogs = createDialogs(app);
  const guide = createGuide(content, { seen: app.markSeen, setTab: (t) => { app.tab = t; document.querySelector(".desk-scroll")?.scrollTo(0, 0); render(); }, off: () => { app.change({ guide: false }); toast("lexique", "Conseils coupés", "Tu peux les remettre dans les réglages."); }, term: app.term, prepare, nudge: () => audio.play("alert") });
  stage.preloadIcons([...content.recipes.map((r) => r.id), "attente", "alerte"]);
  let timer = 0; addEventListener("resize", () => { clearTimeout(timer); timer = window.setTimeout(() => { if (app.phase !== "party") setStage(); render(); }, 160); });
  // Échap met en pause et ouvre les réglages, partout où aucune fenêtre n'attend d'être fermée (<dialog> se ferme déjà tout seul). Pas pendant que la photo se prend.
  addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || e.repeat || e.defaultPrevented || document.querySelector("dialog[open], .novelty") || (app.phase === "party" && !document.querySelector(".scene"))) return;
    e.preventDefault(); app.dialogs.settings();
  });
  // Au clavier : 1 à 6 pour les onglets, O pour ouvrir, R pour la radio ; pendant la journée, 1 2 4 pour la vitesse, Espace ou P pour la pause
  const typing = (e: KeyboardEvent) => e.ctrlKey || e.metaKey || e.altKey || talking || guide.locked() || !!document.querySelector("dialog[open]") || !!(e.target as HTMLElement).matches?.("input, textarea");
  // Espace sur un bouton le « clique » au relâchement : pendant la journée, Espace ne fait que la pause, quel que soit le bouton qui a le focus
  addEventListener("keyup", (e) => { if (e.key === " " && app.phase === "service" && !typing(e)) e.preventDefault(); });
  addEventListener("keydown", (e) => {
    if (typing(e)) return;
    const k = e.key.toLowerCase(), n = Number(k);
    if (app.phase === "service" && (k === " " || k === "p")) { if (!e.repeat) app.pause(); }
    else if (k === " ") return;
    else if (app.phase === "morning" && n >= 1 && app.tabs()[n - 1]) app.setTab(app.tabs()[n - 1]!.id); else if (app.phase === "morning" && k === "o") void app.open(); else if (app.phase === "service" && [1, 2, 4].includes(n)) app.speed(n); else if (k === "r" && app.phase !== "title") app.dialogs.radio(); else return;
    e.preventDefault();
  });
  creditSite(content.achievements.filter((a) => app.save.profile.achievements.includes(a.id))); // les succès déjà gagnés comptent aussi
  stage.start(); go("title");
  return app;
}
