// Une montée : les salles d'une face, l'une après l'autre. Morts, tirages, trouvailles, médailles et succès.
// Aucun affichage ni horloge : on l'avance image par image, avec tick(), et on lit ce qui s'est passé.

import type { Content } from "../content/types.ts";
import type { Achievement } from "../schemas/achievements.ts";
import type { Room } from "../schemas/chapters.ts";
import type { Medal } from "../schemas/common.ts";
import { award } from "./achievements.ts";
import type { Summary } from "./achievements.ts";
import { faceKey, faceOf, medalFor, medalRank, reachable, roomOf } from "./profile.ts";
import type { FaceRef, Profile } from "./profile.ts";
import { Recorder } from "./replay.ts";
import type { Recording } from "./replay.ts";
import { hintsLit, isAssisted, profileOf, rulesFor } from "./rules.ts";
import { advance, ENGINE_VERSION } from "./stepPhysics.ts";
import type { GameEvent, Input, State, World } from "./types.ts";
import { NO_INPUT } from "./types.ts";
import { buildVariant, spawn } from "./world.ts";

export type RoomResult = {
  room: string; frames: number; deaths: number; medal: Medal | null;
  /** Meilleur temps battu (sans aide) : ses touches, à garder pour le fantôme. */
  record: Recording | null;
  /** Trouvaille rapportée ; « first » la première fois. */
  berry: { id: string; first: boolean } | null;
};
export type ClimbEvent =
  | GameEvent
  | { type: "respawn" }
  | { type: "room-cleared"; result: RoomResult }
  | { type: "room-entered"; room: string }
  | { type: "face-cleared"; summary: Summary }
  | { type: "achievement"; achievement: Achievement };

export class Climb {
  readonly content: Content;
  readonly profile: Profile;
  readonly at: FaceRef;
  readonly rooms: Room[];
  index: number;
  world!: World;
  state!: State;
  phase: "climbing" | "dying" | "done" = "climbing";
  /** Images avant la réapparition. */
  wait = 0;
  /** Rang du tirage en cours, et morts depuis l'arrivée dans la salle. */
  variant = 0;
  deaths_here = 0;
  /** Bilan depuis le départ. Les dashs comptés sont ceux des essais réussis. */
  frames = 0; deaths = 0; dashes = 0; assisted = false;
  readonly #full: boolean;
  #recorder = new Recorder();
  #held = 0;
  /** Une aide a-t-elle servi pendant cet essai ? */
  #helped = false;
  #last: Input = NO_INPUT;

  /** « free » : version d'essai, toutes les salles sont ouvertes. */
  constructor(content: Content, profile: Profile, at: FaceRef, room?: string, free = false) {
    const { chapter, face } = faceOf(content, at), open = free ? face.rooms : reachable(content, profile, at);
    this.index = room === undefined ? 0 : face.rooms.findIndex((r) => r.id === room);
    if (!open.includes(face.rooms[this.index]!)) throw new Error(`salle fermée ou inconnue « ${room ?? faceKey(at)} »`);
    this.content = content; this.profile = profile; this.at = { chapter: at.chapter, face: at.face }; this.rooms = face.rooms;
    this.#full = this.index === 0;
    this.#enter();
  }

  get room(): Room { return this.rooms[this.index]!; }
  /** Indices de maths éclairés : aide choisie, ou profil qui les montre après quelques morts. */
  get hints(): boolean { const s = this.profile.settings; return hintsLit(this.content.physics, s.difficulty, s.assist, this.deaths_here); }

  /** Avance d'une image. */
  tick(input: Input): ClimbEvent[] {
    const events: ClimbEvent[] = [];
    if (this.phase === "done") return events;
    this.#last = input;
    if (this.phase === "dying") {
      if (--this.wait > 0) return events;
      this.#place();
      events.push({ type: "respawn" });
      return events;
    }
    if (isAssisted(this.profile.settings.assist)) this.#helped = this.assisted = true;
    const before = this.state.t;
    advance(this.world, this.state, input, events as GameEvent[]);
    if (this.state.t > before) this.#recorder.add(input);
    else this.#held = (input.jump ? 1 : 0) + (input.dash ? 2 : 0);
    if (this.state.dead) this.#die(this.state.dead === "fall" && this.world.rules.invulnerable, events);
    else if (this.state.out) this.#clear(events);
    return events;
  }

  /** Recommencer la salle. Cela compte comme une mort si l'essai avait commencé. */
  retry(): ClimbEvent[] {
    const events: ClimbEvent[] = [];
    if (this.phase === "climbing" && this.state.t > 0) this.#die(false, events);
    return events;
  }
  /** À appeler quand les réglages changent : les nouvelles tolérances et aides valent tout de suite. */
  refresh(): void { if (this.phase !== "done") this.world = this.#build(); }

  #enter(): void {
    this.deaths_here = 0;
    this.variant = roomOf(this.profile, this.room.id).next % this.room.variants.length;
    this.profile.resume = { ...this.at, room: this.room.id };
    this.#place();
  }
  #build(): World {
    const s = this.profile.settings, berry = this.content.collectibles.find((b) => b.room === this.room.id) ?? null;
    return buildVariant(this.room, this.room.variants[this.variant]!, rulesFor(this.content.physics, s.difficulty, s.assist), berry);
  }
  #place(): void {
    this.world = this.#build();
    this.state = spawn(this.world);
    // Une touche restée enfoncée n'est pas un nouvel appui.
    this.state.jump_held = this.#last.jump; this.state.dash_held = this.#last.dash;
    this.#held = (this.#last.jump ? 1 : 0) + (this.#last.dash ? 2 : 0);
    this.#recorder.clear(); this.#helped = false; this.phase = "climbing";
  }
  /** Au tirage suivant, sauf si le joueur a choisi de garder les mêmes nombres. */
  #turn(): void {
    if (!this.profile.settings.assist["freeze-numbers"]) this.variant = (this.variant + 1) % this.room.variants.length;
    roomOf(this.profile, this.room.id).next = this.variant;
  }
  #spend(): void { const { t, used } = this.state; this.frames += t; this.profile.totals.frames += t; this.profile.totals.dashes += used; }

  #die(spared: boolean, events: ClimbEvent[]): void {
    const d = this.content.physics.physics.death;
    this.phase = "dying"; this.wait = d.freeze_frames + d.respawn_frames;
    this.#spend();
    // Invulnérable : une chute ramène au départ, sans compter de mort ni changer les nombres.
    if (spared) return;
    const p = this.profile, r = roomOf(p, this.room.id);
    this.deaths++; this.deaths_here++; p.totals.deaths++; r.deaths++; r.since_clear++; r.streak = [];
    for (const m of this.room.mechanics) if (p.streaks[m]) p.streaks[m].rooms = [];
    this.#turn();
    this.#award(null, events);
  }

  #clear(events: ClimbEvent[]): void {
    const p = this.profile, room = this.room, r = roomOf(p, room.id), s = this.state, frames = s.t;
    this.#spend();
    this.dashes += s.used;
    const allowed = !this.#helped && profileOf(this.content.physics, p.settings.difficulty).medals_allowed, medal = allowed ? medalFor(room, frames) : null;
    const best = allowed && (r.best_frames === null || frames < r.best_frames);
    const record: Recording | null = best ? { engine: ENGINE_VERSION, variant: room.variants[this.variant]!.id, profile: p.settings.difficulty, held: this.#held, keys: this.#recorder.keys } : null;
    if (best) r.best_frames = frames;
    if (medalRank(medal) > medalRank(r.medal)) r.medal = medal;
    r.clears++; p.totals.clears++;
    r.tenacity = Math.max(r.tenacity, r.since_clear); r.since_clear = 0;
    if (s.used === 0) r.no_dash = true;
    const id = room.variants[this.variant]!.id;
    if (!r.streak.includes(id)) r.streak.push(id);
    if (room.variants.every((v) => r.streak.includes(v.id))) r.mastered = true;
    if (this.deaths_here === 0) for (const m of room.mechanics) {
      const k = (p.streaks[m] ??= { rooms: [], best: 0 });
      if (!k.rooms.includes(room.id)) k.rooms.push(room.id);
      k.best = Math.max(k.best, k.rooms.length);
    }
    let berry: RoomResult["berry"] = null;
    if (this.world.berry && s.berry === "held") {
      berry = { id: this.world.berry.id, first: !p.collectibles.includes(this.world.berry.id) };
      if (berry.first) p.collectibles.push(berry.id);
    }
    events.push({ type: "room-cleared", result: { room: room.id, frames, deaths: this.deaths_here, medal, record, berry } });
    this.#turn();

    if (this.index + 1 < this.rooms.length) {
      this.#award(null, events);
      this.index++;
      this.#enter();
      events.push({ type: "room-entered", room: this.room.id });
      return;
    }
    this.phase = "done"; p.resume = null;
    const summary: Summary = { ...this.at, full: this.#full, assisted: this.assisted, frames: this.frames, deaths: this.deaths, dashes: this.dashes };
    if (summary.full && !summary.assisted) {
      const f = (p.faces[faceKey(this.at)] ??= { frames: null, deaths: null, dashes: null });
      for (const k of ["frames", "deaths", "dashes"] as const) f[k] = Math.min(f[k] ?? Infinity, summary[k]);
    }
    events.push({ type: "face-cleared", summary });
    this.#award(summary, events);
  }
  #award(last: Summary | null, events: ClimbEvent[]): void { for (const achievement of award(this.content, this.profile, last)) events.push({ type: "achievement", achievement }); }
}
