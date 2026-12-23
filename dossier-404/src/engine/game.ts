// Le chef d'orchestre : relie l'enquête, le plan, la progression, les succès et la sauvegarde.
// L'interface appelle ces méthodes, puis écoute les évènements (succès à annoncer, bruitages à jouer).
import { drawCount, drawnCase } from "../content/draws.ts";
import type { Achievement } from "../schemas/achievement.ts";
import type { Cue } from "../schemas/audio.ts";
import type { Case } from "../schemas/case.ts";
import type { Deed, Guide, GuideStep, Place } from "../schemas/guide.ts";
import type { Replay } from "../schemas/replay.ts";
import type { Rules, Tools } from "../schemas/rules.ts";
import type { GuideState, Progress, Settings } from "../schemas/save.ts";
import { addLink, removeLink } from "./board.ts";
import type { LinkColor } from "./board.ts";
import { deeds, nextStep } from "./guide.ts";
import { Investigation } from "./investigation.ts";
import type { Accusation } from "./investigation.ts";
import { bestRank, caseProgress, recordResult, unlock } from "./progress.ts";
import { Save } from "./save.ts";
import type { Store } from "./save.ts";
import { Scene } from "./scene.ts";

export type GameContent = { cases: Case[]; replays: Replay[]; achievements: Achievement[]; rules: Rules; tools: Tools; settings: Settings; guide: Guide };
export type GameEvent = { type: "achievement"; achievement: Achievement } | { type: "cue"; cue: Cue } | { type: "settings"; settings: Settings };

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

  /** L'état des quatre enquêtes, pour l'écran titre */
  overview(): { case: Case; best_rank: ReturnType<typeof bestRank>; status: "new" | "open" | "closed" }[] {
    return this.content.cases.map((c) => { const s = this.save.case(c); return { case: c, best_rank: bestRank(this.progress, c.id), status: !s ? "new" : s.closed ? "closed" : "open" }; });
  }

  /** Commence l'enquête, ou la reprend là où elle en était (alors son tirage est déjà choisi) */
  open(caseId: string, draw = 0): Investigation {
    const base = this.content.cases.find((x) => x.id === caseId);
    if (!base) throw new Error(`enquête « ${caseId} » inconnue`);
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
  inspect(objectId: string) {
    const { inv } = this.#current(), r = inv.inspect(objectId);
    if (r.code === "found" && inv.case.clues.some((c) => c.id === r.evidence!.id)) this.progress.counters.clues_collected++;
    this.cue(r.code === "found" ? "pickup" : (r.code === "seen" && r.object.reaction?.sound) || "inspect");
    this.commit();
    return r;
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
    const { inv } = this.#current(), r = inv.accuse(a);
    if (r.code === "solved") { recordResult(this.progress, inv.case.id, r.score); this.cue("case_closed"); }
    if (r.code === "wrong") this.cue("error");
    this.commit();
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
