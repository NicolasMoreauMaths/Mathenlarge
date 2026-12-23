// Le chef d'orchestre : relie l'enquête, le plan, la progression, les succès et la sauvegarde.
// L'interface appelle ces méthodes, puis écoute les évènements (succès à annoncer, bruitages à jouer).
import { drawCount, drawnCase } from "../content/draws.ts";
import type { Achievement } from "../schemas/achievement.ts";
import type { Cue } from "../schemas/audio.ts";
import type { Career } from "../schemas/career.ts";
import type { Case } from "../schemas/case.ts";
import type { Deed, Guide, GuideStep, Place } from "../schemas/guide.ts";
import type { Mystery, Page } from "../schemas/mystery.ts";
import type { Replay } from "../schemas/replay.ts";
import type { Rules, Tools } from "../schemas/rules.ts";
import type { GuideState, Progress, Settings } from "../schemas/save.ts";
import { office, standing } from "./career.ts";
import { addLink, removeLink } from "./board.ts";
import type { LinkColor } from "./board.ts";
import { deeds, nextStep } from "./guide.ts";
import { Investigation } from "./investigation.ts";
import type { Accusation } from "./investigation.ts";
import { bestRank, caseProgress, recordResult, unlock } from "./progress.ts";
import { Save } from "./save.ts";
import type { Store } from "./save.ts";
import { Scene } from "./scene.ts";

export type GameContent = { cases: Case[]; replays: Replay[]; achievements: Achievement[]; rules: Rules; tools: Tools; settings: Settings; guide: Guide; mystery: Mystery; career: Career };
export type GameEvent = { type: "achievement"; achievement: Achievement } | { type: "cue"; cue: Cue } | { type: "settings"; settings: Settings } | { type: "rank"; name: string };

export class Game {
  readonly content: GameContent;
  readonly save: Save;
  settings: Settings;
  progress: Progress;
  investigation: Investigation | null = null;
  scene: Scene | null = null;
  readonly #listeners = new Set<(e: GameEvent) => void>();
  #sinceSave = 0;
  #guide: GuideState;
  readonly #noted = new Set<Deed>();

  constructor(content: GameContent, store: Store | null) {
    this.content = content; this.save = new Save(store);
    this.settings = this.save.settings(content.settings); this.progress = this.save.progress(); this.#guide = this.save.guide();
  }
  on(listener: (e: GameEvent) => void): () => void { this.#listeners.add(listener); return () => this.#listeners.delete(listener); }
  #emit(e: GameEvent): void { for (const l of this.#listeners) l(e); }
  cue(cue: Cue): void { this.#emit({ type: "cue", cue }); }

  /** L'état de chaque enquête, pour l'écran titre */
  overview(): { case: Case; best_rank: ReturnType<typeof bestRank>; status: "new" | "open" | "closed"; page: "none" | "hidden" | "found"; locked: boolean }[] {
    return this.content.cases.map((c) => { const s = this.save.case(c); return { case: c, best_rank: bestRank(this.progress, c.id), status: !s ? "new" : s.closed ? "closed" : "open", page: !this.#page(c.id) ? "none" : this.#hasPage(c.id) ? "found" : "hidden", locked: this.#locked(c.id) }; });
  }

  /** Commence l'enquête, ou la reprend là où elle en était (alors son tirage est déjà choisi) */
  open(caseId: string, draw = 0): Investigation {
    const base = this.content.cases.find((x) => x.id === caseId);
    if (!base) throw new Error(`enquête « ${caseId} » inconnue`);
    if (this.#locked(caseId)) throw new Error(`enquête « ${caseId} » encore fermée`);
    this.leave(); this.#noted.clear();
    const saved = this.save.case(base), c = drawnCase(base, this.content.replays, saved ? saved.draw ?? 0 : draw);
    this.investigation = new Investigation(c, this.content.rules, this.content.tools, saved ?? undefined);
    if (!saved && draw) this.investigation.state.draw = draw;
    this.scene = new Scene(c, this.content.rules, this.investigation.state.player);
    this.scene.sensitivity = this.settings.move_sensitivity;
    this.commit();
    return this.investigation;
  }
  /** Efface l'affaire en cours (notes et tableau compris) et la recommence avec d'autres nombres ; succès et meilleurs rangs restent */
  replay(caseId: string): Investigation {
    const c = this.content.cases.find((x) => x.id === caseId);
    const before = c && this.save.case(c), draw = before ? ((before.draw ?? 0) + 1) % drawCount(this.content.replays, caseId) : 0;
    if (before?.closed) this.progress.counters.cases_replayed++;
    if (this.investigation?.case.id === caseId) { this.investigation = null; this.scene = null; }
    this.save.removeCase(caseId);
    return this.open(caseId, draw);
  }
  leave(): void { if (this.investigation) this.commit(); this.investigation = null; this.scene = null; }
  resetProgress(): void {
    this.investigation = null; this.scene = null;
    this.save.reset(this.content.cases); this.progress = this.save.progress(); this.#guide = this.save.guide();
  }
  changeSettings(change: Partial<Settings>): void {
    this.settings = { ...this.settings, ...change };
    this.save.writeSettings(this.settings);
    if (this.scene) this.scene.sensitivity = this.settings.move_sensitivity;
    this.#emit({ type: "settings", settings: this.settings });
  }

  #current(): { inv: Investigation; scene: Scene } {
    if (!this.investigation || !this.scene) throw new Error("aucune enquête ouverte");
    return { inv: this.investigation, scene: this.scene };
  }
  /** Enregistre l'affaire et la progression, et débloque les succès mérités. À appeler aussi après une modification des notes ou du tableau. */
  commit(): void {
    if (this.investigation && this.scene) {
      const { case: c, state } = this.investigation, p = caseProgress(this.progress, c.id);
      state.player = { x: this.scene.player.x, y: this.scene.player.y };
      p.rooms ||= c.rooms.every((r) => state.rooms.includes(r.id));
      p.clues ||= c.clues.every((x) => state.evidence.includes(x.id));
      const k = this.investigation.contradictions();
      p.contradictions ||= k.found.length === k.total;
      this.save.writeCase(state);
    }
    const fresh = unlock(this.progress, this.content.achievements, this.content.cases);
    this.save.writeProgress(this.progress);
    this.#sinceSave = 0;
    for (const achievement of fresh) { this.#emit({ type: "achievement", achievement }); this.cue("achievement"); }
  }

  /** La bulle d'aide à montrer à cet endroit, s'il y en a une */
  guideStep(place: Place): GuideStep | null {
    if (!this.investigation || !this.scene) return null;
    const { step, over } = nextStep(this.content.guide, this.#guide, place, deeds(this.investigation, this.scene.player, this.#noted));
    if (over.length) this.#keepGuide({ seen: [...this.#guide.seen, ...over] });
    return step;
  }
  guideNote(deed: Deed): void { this.#noted.add(deed); }
  guideSeen(id: string): void { this.#keepGuide({ seen: [...new Set([...this.#guide.seen, id])] }); }
  guideOff(): void { this.#keepGuide({ off: true }); }
  #keepGuide(change: Partial<GuideState>): void { this.#guide = { ...this.#guide, ...change }; this.save.writeGuide(this.#guide); }

  /** À appeler à chaque image, tant que le joueur est sur le plan */
  tick(seconds: number) {
    const { inv, scene } = this.#current(), events = scene.update(seconds);
    inv.state.elapsed_seconds += Math.min(Math.max(0, seconds), 1);
    this.#sinceSave += Math.max(0, seconds);
    let changed = this.#sinceSave >= this.content.rules.autosave_seconds;
    for (const e of events) {
      if (e.type === "step" || e.type === "door") this.cue(e.type);
      if (e.type === "room") changed = inv.enterRoom(e.id) || changed;
    }
    if (changed) this.commit();
    return events;
  }
  /* Le mystère : une page du dossier 404 par enquête */
  #page(caseId: string): Page | undefined { return this.content.mystery.pages.find((x) => x.case_id === caseId); }
  #hasPage(caseId: string): boolean { return (this.progress.pages ?? []).includes(caseId); }
  #locked(caseId: string): boolean { const m = this.content.mystery; return caseId === m.final_case_id && this.pages().length < m.needed; }
  /** L'objet derrière lequel se cache encore la page de l'enquête ouverte */
  hiddenPage(): string | null { const id = this.investigation?.case.id, p = id && this.#page(id); return p && !this.#hasPage(id) ? p.object_id : null; }
  /** Les pages retrouvées, avec leur numéro, dans l'ordre du dossier */
  pages(): { page: Page; number: number }[] { return this.content.mystery.pages.map((page, i) => ({ page, number: i + 1 })).filter(({ page }) => this.#hasPage(page.case_id)); }

  /* La carrière */
  standing() { return standing(this.content.career, this.progress, this.content.cases); }
  office() { return office(this.content.career, this.progress, this.content.cases); }
  chooseStyle(id: string): void { this.progress.office_style = id; this.commit(); }
  chooseLevel(label: string): void { this.progress.level = label; this.commit(); }

  /** page : le numéro de la page du dossier 404 que l'on vient de trouver */
  inspect(objectId: string) {
    const { inv } = this.#current(), r = inv.inspect(objectId), hidden = this.#page(inv.case.id);
    let page: { page: Page; number: number; opens: boolean } | null = null;
    if (r.code === "seen" && hidden?.object_id === objectId && !this.#hasPage(inv.case.id)) {
      this.progress.pages = [...(this.progress.pages ?? []), inv.case.id];
      page = { page: hidden, number: this.content.mystery.pages.indexOf(hidden) + 1, opens: this.pages().length === this.content.mystery.needed };
    }
    if (r.code === "found" && inv.case.clues.some((c) => c.id === r.evidence!.id)) this.progress.counters.clues_collected++;
    this.cue(r.code === "found" || page ? "pickup" : (r.code === "seen" && r.object.reaction?.sound) || "inspect");
    this.commit();
    return { ...r, page };
  }
  talk(suspectId: string) {
    const { inv, scene } = this.#current(), r = inv.talk(suspectId);
    scene.talkTo(suspectId);
    this.commit();
    return r;
  }
  endTalk(): void { this.scene?.talkTo(null); }
  hint(statementId: string) {
    const r = this.#current().inv.hint(statementId);
    if (r.code === "hint") { this.cue("hint"); this.commit(); }
    return r;
  }
  confront(statementId: string, clueId: string, answer: string) {
    const r = this.#current().inv.confront(statementId, clueId, answer);
    if (r.code === "contradiction") this.progress.counters.contradictions_found++;
    this.cue(r.code === "contradiction" || r.code === "verified" ? r.code : r.code === "wrong_clue" || r.code === "wrong_value" ? "error" : "click");
    this.commit();
    return r;
  }
  reveal(statementId: string) {
    const r = this.#current().inv.reveal(statementId);
    if (r.code === "revealed") { this.cue("stamp"); this.commit(); }
    return r;
  }
  accuse(a: Accusation) {
    const { inv } = this.#current(), before = this.standing().index, r = inv.accuse(a);
    if (r.code === "solved") { recordResult(this.progress, inv.case.id, r.score); this.cue("case_closed"); }
    if (r.code === "wrong") this.cue("error");
    this.commit();
    if (this.standing().index > before) this.#emit({ type: "rank", name: this.standing().rank.name });
    return r;
  }
  link(from: string, to: string, color: LinkColor, label = "") {
    const r = addLink(this.#current().inv, this.content.rules, from, to, color, label);
    if (r) { this.progress.counters.board_links_created++; this.cue("thread"); this.commit(); }
    return r;
  }
  unlink(id: string): boolean {
    const done = removeLink(this.#current().inv, id);
    if (done) { this.cue("click"); this.commit(); }
    return done;
  }
}
