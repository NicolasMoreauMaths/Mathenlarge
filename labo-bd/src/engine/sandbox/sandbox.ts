// Bac à sable : joue les scripts d'une scène dans un temps simulé, instant par instant. Aucun hasard, aucune horloge :
// le même script dans le même essai donne toujours exactement les mêmes évènements.
//
// À chaque instant, dans cet ordre : zones qui clignotent, effets retardés du décor, messages de l'essai, puis chaque script à son tour.
// Un script rend la main après un déplacement, un tour de boucle ou une attente. Le détail des règles est dans LISEZMOI.md.
import { isNode, type Effect, type Expr, type Given, type PlayScene, type Rules, type Script, type Stmt, type TestCase, type Trigger, type Zone } from "../../schemas/index.ts";
import type { Notice } from "../../schemas/rules.ts";
import { childRef } from "../blocks/refs.ts";
import { applyEvent, cycleState, openingView, type SceneChange, type SceneEvent, type SceneView } from "./events.ts";
import { entry, inside, normalizeDirection, type Point } from "./geometry.ts";
import { compare, same, tidy, toNumber, toText, type Value } from "./values.ts";

/** Deux personnages se touchent quand leurs pieds sont plus proches que cela. */
const TOUCH_RADIUS = 24;
const EPS = 1e-6;

/** Arrêt immédiat de tous les scripts, pour une raison qu'on expliquera à l'élève. */
class Halt extends Error {
  readonly notice: Notice;
  constructor(notice: Notice) { super(notice); this.notice = notice; }
}

type Run = Generator<void, boolean>;
interface Thread { script: Script; run: Run; done: boolean; /** Réveillé, mais pas encore joué. */ fresh: boolean; /** Longueur de la chaîne de messages qui a mené ici. */ depth: number }
interface Frame { thread: Thread; actor: string; params: Record<string, Value>; /** Blocs personnalisés en cours, l'un dans l'autre. */ calls: number; ref: string }
export interface Line { actor: string; text: string; at: number; end: number }
export type SandboxRules = Pick<Rules, "sandbox">;

export class Sandbox {
  readonly events: SceneEvent[] = [];
  readonly opening: SceneView;
  readonly view: SceneView;
  /** Répliques dites par les scripts (pas celles du décor), messages envoyés et zones touchées pour la première fois, dans l'ordre. */
  readonly said: Line[] = [];
  /** Ce que dit le décor, à part : l'élève ne l'a pas programmé. */
  readonly replies: Line[] = [];
  readonly messages: string[] = [];
  readonly touched: Record<string, string[]> = {};
  notice: Notice | null = null;
  over = false;

  readonly #scene: Pick<PlayScene, "stage" | "validation_rules">;
  readonly #scripts: readonly Script[];
  readonly #limits: Rules["sandbox"];
  readonly #zones: Zone[];
  readonly #programmable: Set<string>;
  readonly #answers: (number | string)[];
  #asked = 0;
  readonly #incoming: { at: number; message: string }[];
  #delayed: { at: number; do: readonly Effect[] }[] = [];
  #threads: Thread[] = [];
  #instant = 0;
  #now = 0;
  #steps = 0;
  #reactionDepth = 0;

  constructor(scene: Pick<PlayScene, "stage" | "validation_rules">, scripts: readonly Script[], test: Pick<TestCase, "setup">, rules: SandboxRules) {
    const { setup } = test;
    this.#scene = scene;
    this.#scripts = scripts;
    this.#limits = rules.sandbox;
    this.#zones = scene.stage.zones.map((z) => {
      const own = setup.zones?.[z.id];
      return { ...z, x: own?.x ?? z.x, y: own?.y ?? z.y, ...(z.cycle ? { cycle: { ...z.cycle, phase: own?.phase ?? z.cycle.phase } } : {}) };
    });
    this.#programmable = new Set(scene.stage.actors.filter((a) => a.editable).map((a) => a.id));
    this.#answers = [...(setup.answers ?? [])];
    this.#incoming = [...(setup.events ?? [])].sort((a, b) => a.at - b.at);
    this.opening = openingView(scene, test);
    this.view = structuredClone(this.opening);
    for (const a of scene.stage.actors) this.touched[a.id] = this.#zones.filter((z) => inside(a, z)).map((z) => z.id);
    for (const s of scripts) if (s.hat.op === "when_flag") this.#start(s, 0);
  }

  /** Les zones de cet essai, déplacées s'il le demande. */
  get zones(): readonly Zone[] { return this.#zones; }

  /** Joue l'instant suivant. Rend faux quand la scène est finie. */
  step(): boolean {
    if (this.over) return false;
    this.#now = tidy(this.#instant * this.#limits.tick);
    this.#instant++;
    try {
      this.#blink();
      for (const d of this.#due()) this.#effects(d.do);
      while (!this.over && this.#incoming.length && this.#incoming[0]!.at <= this.#now + EPS) this.#send(this.#incoming.shift()!.message, null, 0);
      // Un script réveillé à cet instant commence au suivant, avant les autres : comme dans Scratch, renvoyer le même message n'empêche pas son premier bloc d'être joué.
      for (const h of [...this.#threads.filter((x) => x.fresh), ...this.#threads.filter((x) => !x.fresh)]) if (!this.over && !h.done) { h.fresh = false; if (h.run.next().done) this.#finish(h); }
    } catch (e) {
      if (!(e instanceof Halt)) throw e;
      this.#emit({ type: "notice", notice: e.notice });
      this.notice = e.notice;
      this.over = true;
    }
    this.#threads = this.#threads.filter((h) => !h.done);
    if (!this.over && !this.#threads.length && !this.#incoming.length && !this.#delayed.length) this.over = true;
    // À la télécommande, la scène s'arrête avec le joueur : on laisse seulement finir ceux qu'un message vient de réveiller.
    if (!this.over && this.#scene.validation_rules.stops_with_player && !this.#delayed.length && !this.#threads.some((h) => !h.script.locked || h.script.hat.op === "when_receive")) this.over = true;
    if (!this.over && this.#now >= this.#scene.validation_rules.time_limit - EPS) {
      this.over = true;
      if (this.#threads.some((h) => !h.script.locked)) this.notice = "time_up";
    }
    if (this.over) this.#emit({ type: "end" });
    return !this.over;
  }

  run(): this { while (this.step()); return this; }

  // ── Le temps et le décor ─────────────────────────────────────────────────────

  #emit(change: SceneChange): void {
    const e: SceneEvent = { ...change, at: this.#now };
    this.events.push(e);
    applyEvent(this.view, e);
  }

  #due(): { do: readonly Effect[] }[] {
    const due = this.#delayed.filter((d) => d.at <= this.#now + EPS);
    this.#delayed = this.#delayed.filter((d) => d.at > this.#now + EPS);
    return due;
  }

  #blink(): void {
    for (const z of this.#zones) {
      if (!z.cycle) continue;
      const state = cycleState(z.cycle, this.#now);
      if (state !== this.view.zones[z.id]) {
        this.#emit({ type: "zone", zone: z.id, state });
        if (z.cycle.variable) this.#emit({ type: "variable", name: z.cycle.variable, value: state === "on" ? 1 : 0 });
      }
      if (z.hazard && state === "on") for (const a of this.#programmable) if (inside(this.view.actors[a]!, z)) this.#block(z.blocked_text!, z.gag, z.id, a);
    }
  }

  #block(text: string, gag?: string, zone?: string, actor?: string): void {
    if (this.over) return;
    this.over = true;
    this.#emit({ type: "blocked", text, ...(zone ? { zone } : {}), ...(actor ? { actor } : {}), ...(gag ? { gag } : {}) });
  }

  #holds(g: Given): boolean {
    const { actors, zones, variables } = this.view;
    switch (g.type) {
      case "costume": return actors[g.actor]!.costume === g.costume;
      case "zone": return zones[g.zone] === g.state;
      case "in_zone": return inside(actors[g.actor]!, this.#zone(g.zone));
      case "variable": return same(variables[g.name]!, g.equals);
    }
  }
  #zone(id: string): Zone { return this.#zones.find((z) => z.id === id)!; }

  /** Pour un évènement, seule la première réaction dont les conditions sont remplies se joue. */
  #react(matches: (t: Trigger) => boolean): void {
    const r = this.#scene.stage.reactions.find((x) => matches(x.when) && (x.given ?? []).every((g) => this.#holds(g)));
    if (!r) return;
    if (r.delay) { this.#delayed.push({ at: this.#now + r.delay, do: r.do }); return; }
    if (++this.#reactionDepth > this.#limits.message_depth) throw new Error(`réactions en chaîne sans fin (${r.id})`);
    this.#effects(r.do);
    this.#reactionDepth--;
  }

  #effects(list: readonly Effect[]): void {
    for (const e of list) {
      if (this.over) return;
      switch (e.type) {
        case "say": this.#emit({ type: "say", actor: e.actor, text: e.text, bubble: "speech", until: tidy(this.#now + this.#limits.scenery_bubble), by: "scenery" }); this.replies.push({ actor: e.actor, text: e.text, at: this.#now, end: this.#now + this.#limits.scenery_bubble }); break;
        case "zone": if (this.view.zones[e.zone] !== e.state) this.#emit({ type: "zone", zone: e.zone, state: e.state }); break;
        case "costume": this.#dress(e.actor, e.costume); break;
        case "onomatopoeia": this.#emit({ type: "onomatopoeia", text: e.text }); break;
        case "variable": this.#emit({ type: "variable", name: e.name, value: tidy(toNumber(this.view.variables[e.name] ?? 0) + e.change) }); break;
        case "block": this.#block(e.text, e.gag, undefined, e.on); break;
      }
    }
  }

  // ── Ce que font les personnages ──────────────────────────────────────────────

  #dress(actor: string, costume: string): void {
    this.#emit({ type: "costume", actor, costume });
    this.#react((t) => t.type === "costume" && t.actor === actor && t.costume === costume);
  }

  #speak(actor: string, value: Value, seconds: number | null): void {
    const text = toText(value);
    this.#emit({ type: "say", actor, text, bubble: "speech", until: seconds === null ? null : tidy(this.#now + seconds), by: "script" });
    if (text === "") return;
    this.said.push({ actor, text, at: this.#now, end: this.#now + (seconds ?? 0) });
    this.#react((t) => (t.type === "said" && t.actor === actor && same(t.text, text)) || (t.type === "said_any" && t.actor === actor));
  }

  /** `jump` se téléporte ; les autres déplacements touchent tout ce qui est sur le trajet. */
  #travel(actor: string, to: Point, how: "step" | "glide" | "jump"): void {
    const me = this.view.actors[actor]!, from = { x: me.x, y: me.y };
    const met = this.#zones
      .map((z) => ({ z, at: how === "jump" ? (inside(to, z) ? 1 : undefined) : entry(from, to, z) }))
      .filter((m): m is { z: Zone; at: number } => m.at !== undefined)
      .sort((a, b) => a.at - b.at);
    const trap = this.#programmable.has(actor) ? met.findIndex((m) => m.z.hazard && this.view.zones[m.z.id] === "on") : -1;
    // Pris au piège, le personnage s'arrête au bord de la zone dangereuse et ne touche rien de ce qui est derrière.
    const stop = met[trap], end = stop && how !== "jump" ? { x: from.x + (to.x - from.x) * stop.at, y: from.y + (to.y - from.y) * stop.at } : to;
    this.#emit({ type: "move", actor, x: tidy(end.x), y: tidy(end.y), how });
    for (const { z } of stop ? met.slice(0, trap) : met) {
      if (inside(from, z)) continue;
      if (!this.touched[actor]!.includes(z.id)) this.touched[actor]!.push(z.id);
      this.#emit({ type: "touch", actor, zone: z.id });
      this.#react((t) => t.type === "touch" && t.actor === actor && t.zone === z.id);
      if (this.over) return;
    }
    if (stop) this.#block(stop.z.blocked_text!, stop.z.gag, stop.z.id, actor);
  }

  #touches(actor: string, target: string): boolean {
    const me = this.view.actors[actor]!, { view } = this.#scene.stage;
    if (target === "bord") return me.x <= view.x_min || me.x >= view.x_max || me.y <= view.y_min || me.y >= view.y_max;
    const other = this.view.actors[target];
    if (other) return other.visible && Math.hypot(other.x - me.x, other.y - me.y) <= TOUCH_RADIUS;
    const z = this.#zones.find((x) => x.id === target);
    return z !== undefined && inside(me, z);
  }

  // ── Les scripts ──────────────────────────────────────────────────────────────

  #start(script: Script, depth: number): Thread {
    const thread: Thread = { script, done: false, fresh: true, depth, run: undefined as unknown as Run };
    thread.run = this.#play(script.body, { thread, actor: script.actor, params: {}, calls: 0, ref: script.id });
    this.#threads.push(thread);
    return thread;
  }
  #finish(h: Thread): void {
    h.done = true;
    this.#emit({ type: "script_end", script: h.script.id, actor: h.script.actor });
  }

  /** Envoie un message : un script qui l'attendait et tournait déjà repart du début. */
  #send(message: string, by: string | null, depth: number): Script[] {
    if (depth > this.#limits.message_depth) throw new Halt("message_echo");
    this.messages.push(message);
    this.#emit({ type: "message", message, by });
    this.#react((t) => t.type === "message" && t.message === message);
    const called = this.#scripts.filter((s) => s.hat.op === "when_receive" && s.hat.args?.message === message);
    if (!this.over) for (const s of called) {
      for (const h of this.#threads) if (h.script === s) h.done = true;
      this.#start(s, depth);
    }
    return called;
  }

  #value(e: Expr | undefined, f: Frame): Value {
    if (e === null || e === undefined) return "";
    if (!isNode(e)) return e;
    const { args = {} } = e, v = (name: string) => this.#value(args[name], f), n = (name: string) => toNumber(v(name)), name = (key: string) => String(args[key]);
    const me = this.view.actors[f.actor]!;
    switch (e.op) {
      case "variable": return this.view.variables[name("variable")] ?? 0;
      case "param": return f.params[name("param")] ?? "";
      case "answer": return this.view.answer;
      case "x_position": return me.x;
      case "y_position": return me.y;
      case "touching": return this.#touches(f.actor, name("target"));
      case "add": return tidy(n("a") + n("b"));
      case "subtract": return tidy(n("a") - n("b"));
      case "multiply": return tidy(n("a") * n("b"));
      case "divide": case "modulo": {
        const a = n("a"), b = n("b");
        if (b === 0) throw new Halt("divide_by_zero");
        return tidy(e.op === "divide" ? a / b : a - b * Math.floor(tidy(a / b)));
      }
      case "equals": return compare(v("a"), v("b")) === 0;
      case "greater": return compare(v("a"), v("b")) > 0;
      case "less": return compare(v("a"), v("b")) < 0;
      case "and": return v("a") === true && v("b") === true;
      case "or": return v("a") === true || v("b") === true;
      case "not": return v("a") !== true;
      case "join": return toText(v("a")) + toText(v("b"));
      case "letter_of": return [...toText(v("text"))][Math.floor(n("index")) - 1] ?? "";
      case "list_item": return this.view.lists[name("list")]?.[Math.floor(n("index")) - 1] ?? "";
      case "list_length": return this.view.lists[name("list")]?.length ?? 0;
      case "list_contains": { const x = v("value"); return (this.view.lists[name("list")] ?? []).some((y) => same(x, y)); }
      default: throw new Error(`bloc rond inconnu du bac à sable : « ${e.op} »`);
    }
  }

  /** Où se trouve un lieu (son centre) ou un personnage. */
  #placeOf(id: string | undefined): { x: number; y: number } | undefined { const q = id === undefined ? undefined : this.#zones.find((z) => z.id === id) ?? this.view.actors[id]; return q && { x: q.x, y: q.y }; }
  #count(): void { if (++this.#steps > this.#limits.max_steps) throw new Halt("too_many_steps"); }

  *#pause(seconds: number): Generator<void, void> {
    const end = this.#now + seconds;
    while (this.#now < end - EPS) yield;
  }

  /** Joue une pile. Rend vrai si « stop » a été rencontré. */
  *#play(body: readonly Stmt[], f: Frame, branch?: "body" | "else"): Run {
    for (const [i, s] of body.entries()) {
      // Un script relancé ou une scène arrêtée ne joue plus rien.
      if (this.over || f.thread.done) return true;
      this.#count();
      const ref = childRef(f.ref, i, branch);
      this.#emit({ type: "block", ref, script: f.thread.script.id, actor: f.actor });
      if (yield* this.#one(s, ref, f)) return true;
    }
    return false;
  }

  *#one(s: Stmt, ref: string, f: Frame): Run {
    const { actor } = f, me = this.view.actors[actor]!, args = s.args ?? {};
    const v = (name: string) => this.#value(args[name], f), n = (name: string) => toNumber(v(name));
    /** Le choix d'un menu, ou `undefined` si rien n'est choisi. */
    const pick = (name: string) => { const x = v(name); return x === "" ? undefined : String(x); };
    const inner = { ...f, ref }, test = () => v("condition") === true;

    switch (s.op) {
      // Mouvement
      case "move_steps": { const r = (me.direction * Math.PI) / 180, d = n("steps"); this.#travel(actor, { x: me.x + d * Math.sin(r), y: me.y + d * Math.cos(r) }, "step"); yield; return false; }
      case "turn_right": this.#emit({ type: "turn", actor, direction: normalizeDirection(me.direction + n("degrees")) }); return false;
      case "turn_left": this.#emit({ type: "turn", actor, direction: normalizeDirection(me.direction - n("degrees")) }); return false;
      case "point_direction": this.#emit({ type: "turn", actor, direction: normalizeDirection(n("degrees")) }); return false;
      case "change_x": this.#travel(actor, { x: me.x + n("dx"), y: me.y }, "step"); yield; return false;
      case "change_y": this.#travel(actor, { x: me.x, y: me.y + n("dy") }, "step"); yield; return false;
      case "go_to_xy": this.#travel(actor, { x: n("x"), y: n("y") }, "jump"); yield; return false;
      case "glide_to": case "glide_to_xy": {
        const place = s.op === "glide_to" ? this.#placeOf(pick("target")) : undefined; if (s.op === "glide_to" && !place) return false;
        const from = { x: me.x, y: me.y }, to = place ?? { x: n("x"), y: n("y") }, seconds = place ? 1 : n("seconds"), start = this.#now;
        while (this.#now - start < seconds - EPS) {
          yield;
          if (this.over || f.thread.done) return true;
          const part = Math.min(1, (this.#now - start) / seconds);
          this.#travel(actor, { x: from.x + (to.x - from.x) * part, y: from.y + (to.y - from.y) * part }, "glide");
        }
        if (!this.over && (me.x !== tidy(to.x) || me.y !== tidy(to.y))) this.#travel(actor, to, "glide");
        return false;
      }
      // Apparence
      case "say_for": { const seconds = n("seconds"); this.#speak(actor, v("text"), seconds); yield* this.#pause(seconds); return false; }
      case "say": this.#speak(actor, v("text"), null); return false;
      case "think_for": { const seconds = n("seconds"); this.#emit({ type: "say", actor, text: toText(v("text")), bubble: "thought", until: tidy(this.#now + seconds), by: "script" }); yield* this.#pause(seconds); return false; }
      case "switch_costume": { const c = pick("costume"); if (c) this.#dress(actor, c); return false; }
      case "next_costume": { const list = this.#scene.stage.actors.find((a) => a.id === actor)!.costumes; this.#dress(actor, list[(list.indexOf(me.costume) + 1) % list.length]!); return false; }
      case "show": case "hide": this.#emit({ type: "visible", actor, visible: s.op === "show" }); return false;
      // Contrôle
      case "wait": yield* this.#pause(n("seconds")); return false;
      case "wait_until": {
        for (let last: boolean | undefined; ; ) {
          const now = test();
          if (now !== last) this.#emit({ type: "test", ref, result: now });
          if (now) return false;
          last = now;
          yield;
          if (this.over || f.thread.done) return true;
        }
      }
      case "if": case "if_else": {
        const yes = test();
        this.#emit({ type: "test", ref, result: yes });
        return yes ? yield* this.#play(s.body ?? [], inner, "body") : yield* this.#play(s.else ?? [], inner, "else");
      }
      case "repeat": case "repeat_until": case "forever": {
        const of = s.op === "repeat" ? Math.max(0, Math.round(n("times"))) : null;
        for (let lap = 1; of === null || lap <= of; lap++) {
          if (this.over || f.thread.done) return true;
          this.#count();
          if (s.op === "repeat_until") {
            const enough = test();
            this.#emit({ type: "test", ref, result: enough });
            if (enough) return false;
          }
          this.#emit({ type: "lap", ref, lap, of });
          if (yield* this.#play(s.body ?? [], inner, "body")) return true;
          yield;
        }
        return false;
      }
      case "stop":
        if (args.what === "tout") for (const h of this.#threads) h.done = true;
        return true;
      // Capteurs et boîtes
      case "ask": this.#emit({ type: "ask", actor, question: toText(v("question")), answer: String(this.#answers.shift() ?? ""), nth: this.#asked++, until: null }); yield; return false;
      case "set_variable": case "change_variable": {
        const name = String(args.variable), old = this.view.variables[name];
        if (old === undefined) return false;
        const value = s.op === "change_variable" ? tidy(toNumber(old) + n("delta")) : v("value");
        this.#emit({ type: "variable", name, value: typeof value === "boolean" ? toText(value) : value });
        return false;
      }
      case "list_add": case "list_clear": {
        const name = String(args.list), old = this.view.lists[name];
        if (!old) return false;
        const value = s.op === "list_add" ? v("value") : "";
        this.#emit({ type: "list", name, items: s.op === "list_clear" ? [] : [...old, typeof value === "boolean" ? toText(value) : value] });
        return false;
      }
      // Messages et blocs personnalisés
      case "broadcast": case "broadcast_wait": {
        const message = pick("message");
        if (!message) return false;
        const called = this.#send(message, actor, f.thread.depth + 1);
        if (s.op === "broadcast_wait") do yield; while (!this.over && !f.thread.done && this.#threads.some((h) => !h.done && h !== f.thread && called.includes(h.script)));
        return false;
      }
      case "call_block": {
        const def = this.#scripts.find((d) => d.hat.op === "define_block" && d.actor === actor && d.hat.args?.block === args.block);
        if (!def) return false;
        if (f.calls >= this.#limits.message_depth) throw new Halt("call_echo");
        const params = Object.fromEntries((def.hat.params ?? []).map((p, i) => [p, this.#value(s.call_args?.[i], f)]));
        // Dans un bloc personnalisé, « stop ce script » n'arrête que ce bloc.
        yield* this.#play(def.body, { ...f, params, calls: f.calls + 1, ref: def.id });
        return false;
      }
      default: throw new Error(`bloc inconnu du bac à sable : « ${s.op} »`);
    }
  }
}
