// Le poste de travail : la copie, le surligneur, la fiche d'erreur, les tampons,
// les papiers de la cheffe, et les rencontres. Un poste dure toute une journée ;
// main.ts décide de ce qui s'y passe.

import type { Content } from "../content/types.ts";
import { hintsFor } from "../engine/eligibility.ts";
import type { Option } from "../engine/story.ts";
import { isHalf, secondLook } from "../engine/verdict.ts";
import type { StampProblem } from "../engine/verdict.ts";
import { reaction } from "../scene/casting.ts";
import type { Guest } from "../scene/casting.ts";
import { TABLE, picture } from "../scene/decor.ts";
import { FACE, Office } from "../scene/office.ts";
import type { Person } from "../scene/office.ts";
import type { Level } from "../schemas/common.ts";
import type { Directive } from "../schemas/directives.ts";
import type { Dossier } from "../schemas/dossiers.ts";
import type { Memory } from "../engine/story.ts";
import { photo } from "./memories.ts";
import type { Choice, Encounter } from "../schemas/story.ts";
import type { Settings, StampInput, StampResult } from "../schemas/save.ts";
import type { Souvenir } from "../schemas/visitors.ts";
import { copySheet, oneLine, lineNumber, stampMark } from "./copy.ts";
import { dialog, dialogOpen, fill, glue, h, iconButton, icon, reducedMotion, rich, signed } from "./dom.ts";
import { createRadio } from "./radio.ts";
import { sound } from "./sound.ts";

type Stamp = StampInput["stamp"];
export type Status = { done: number; total: number; money: number; note: string | null };
export type DeskProps = {
  content: Content;
  day: number;
  title: string;
  timed: boolean;
  souvenirs: Souvenir[];
  settings: () => Settings;
  change: (part: Partial<Settings>) => void;
  status: () => Status;
  /** ce qui est écrit sur les boutons de la bande de gauche */
  menu: { home: () => void; rules: () => void; help: () => void; mute: () => void; settings: () => void; memories: () => void };
  /** photos déjà punaisées */
  memories: Memory[];
};
export type CopyTask = {
  dossier: Dossier; directive: Directive; guest: Guest; codes: string[]; fresh: string[]; strict: boolean;
  /** avancement de la journée, pour la lumière */
  part: number;
  nextPortrait: string | null;
  /** la copie est lisible : le chrono peut partir */
  ready: () => void;
  stamp: (input: StampInput) => { ok: true; result: StampResult } | { ok: false; problem: StampProblem | "day_over" };
  next: () => void;
};
/** Les places des photos sur le tableau de liège du mur, en points de l'image du guichet. */
const BOARD = { left: 1500, top: 96 }, SPOTS = [1572, 1720, 1864], PHOTO_W = 128, PHOTO_V = 108;

export type MeetTask = { encounter: Encounter; person: Person; options: Option[]; timed: boolean; part: number; choose: (c: Choice) => Memory | null; next: () => void };

const STAMPS = ["approve", "reject"] as const;
const SHAKE: Keyframe[] = [{ translate: "-9px 0" }, { translate: "9px 0" }, { translate: "0 0" }];
const art = (name: string, cls = "") => h("img", { src: picture(name), alt: "", draggable: "false", class: cls });
const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));

export function ruleCard(content: Content, code: string, isNew: boolean, level: Level): HTMLElement {
  const c = content.faultCodes[code]!;
  return h("li", { class: isNew ? "rule new" : "rule" },
    h("strong", {}, c.label, isNew && h("em", {}, content.texts.briefing.new_badge)), hintsFor(c, level).map((x) => h("span", {}, x)));
}

export class Desk {
  readonly office: Office;
  readonly clock: HTMLElement | null;
  readonly opened: Promise<void>;
  private p: DeskProps;
  private guided: boolean;
  private advice = h("div", { class: "postit", "aria-live": "polite" }, h("p"));
  private sheet = h("div", { class: "sheet-slot" });
  private zone = h("div", { class: "zone" });
  private form = h("section", { class: "fault-form" });
  private copy: HTMLElement;
  private papers: HTMLElement;
  private stamps: HTMLElement;
  private options = h("aside", { class: "options-pile" });
  private highlighter = art("surligneur", "tool highlighter");
  private pen = art("stylo", "tool pen");
  private shade = h("div", { class: "shade" });
  private printer = h("div", { class: "printer-out" });
  private meter = h("dl", { class: "meter" });
  private radio: ReturnType<typeof createRadio>;
  private things: { el: HTMLElement; front: HTMLElement; top: HTMLElement; kind: string }[];
  private thingSays = h("p", { class: "radio-says thing-says", "aria-live": "polite" });
  private ground: Partial<Record<Stamp, { px: number; py: number; x: number; y: number; w: number }>> = {};
  private task: CopyTask | null = null;
  private free = false;
  private line: string | null = null;
  /** le deuxième regard du premier jour, une fois par copie */
  private looked = false;
  private reason: string | null = null;
  private stroke = 0;
  private notes = 0;
  private pinned = 0;
  private board!: HTMLElement;
  private endDrag: (() => void) | null = null;

  constructor(p: DeskProps, people: string[], first: string | null, hour: number) {
    this.p = p;
    const { content, menu } = p, t = content.texts, o = this.office = new Office(t.desk.opening);
    this.copy = h("article", { class: "copy" }, this.sheet, this.zone);
    this.papers = h("div", { class: "papers" }, this.form, this.copy, art("agrafe", "staple"));
    this.stamps = h("div", { class: "stamps", role: "group", "aria-label": t.desk.stamp_title }, STAMPS.map((s) => this.stampButton(s)));
    this.papers.style.visibility = "hidden";
    this.clock = p.timed ? h("p", { class: "clock", role: "timer" }) : null;
    this.radio = createRadio(content, p.settings, p.change);
    this.things = p.souvenirs.map((s) => {
      const front = art(`deco-${s.kind}`), top = art(`deco-${s.kind}-dessus`), el = h("button", { type: "button", class: `thing ${s.kind}`, "aria-label": s.label, onclick: () => this.touch(el, s) }, front, top);
      return { el, front, top, kind: s.kind };
    });
    const mute = iconButton("sound", "", menu.mute);
    const items = [["home", t.common.home, menu.home], ["rules", t.desk.notebook, menu.rules], ["help", t.common.help, menu.help]] as const;
    const radio = iconButton("radio", t.radio.label, () => this.radio.take());
    radio.classList.replace("radio", "only-mid");
    const strip = h("nav", { class: "strip" }, items.map(([i, label, act]) => iconButton(i, label, act)), mute, radio, iconButton("gear", t.settings.title, menu.settings));
    const more = iconButton("menu", t.desk.menu, () => dialog(fill(t.common.day, { n: p.day }), [h("p", { class: "small" }, p.title), this.meter.cloneNode(true)],
      [...items.map(([, label, act]) => ({ label, act })), { label: t.memories.title, act: menu.memories }, { label: t.settings.title, act: menu.settings }, { label: t.common.close, primary: true }], "menu"));
    more.classList.add("more");
    o.wall.append(art("plan", "plan"), h("div", { class: "today" }, h("b", {}, fill(t.common.day, { n: p.day })), h("span", {}, p.title), h("ol")));
    this.board = h("button", { type: "button", class: "board-button", "aria-label": t.memories.open, title: t.memories.title, onclick: () => { sound.effect("fiche"); menu.memories(); } });
    o.wall.append(this.board);
    p.memories.slice(-3).forEach((m) => this.pin(m));
    this.advice.addEventListener("click", () => { if (this.free && (o.narrow || o.mid) && this.reason) this.tick(null); });
    o.table.append(this.advice, this.papers, this.options, this.highlighter, this.pen);
    o.el.append(...this.things.map((x) => x.el), this.thingSays, o.table, this.stamps, ...this.radio.parts, h("div", { class: "side" }, strip, h("div", { class: "gauges" }, this.clock, this.meter)), more, this.shade, this.printer);
    o.el.insertBefore(h("h1", { tabindex: "-1", class: "unseen" }, `${fill(t.common.day, { n: p.day })} · ${p.title}`), o.el.firstChild);
    o.loves = Object.fromEntries(content.visitors.visitors.map((v) => [v.portrait ?? v.id, v.loves]));
    this.advice.dataset.change = content.texts.desk.change;
    o.el.classList.toggle("guided", this.guided = p.day === 1);
    o.el.classList.toggle("timed", p.timed);
    o.onLayout.push(() => this.layout());
    o.followers.push((at, clear) => this.follow(at, clear));
    o.setHour(hour, true);
    this.showStatus();
    this.opened = o.open(people, first);
    document.addEventListener("keydown", this.key);
  }
  destroy(): void {
    this.endDrag?.();
    this.office.destroy();
    this.radio.destroy();
    sound.hush(1);
    document.removeEventListener("keydown", this.key);
  }
  get gone(): boolean { return this.office.gone; }
  refresh(): void { this.radio.refresh(); this.office.layout(); }

  // ── ce qui suit la caméra ──
  private layout(): void {
    const { w, h: height, view, S } = this.office.decor;
    for (const kind of STAMPS) {
      const b = this.stamps.querySelector<HTMLElement>(`.${kind}`)!;
      b.style.transform = "";
      const z = b.getBoundingClientRect(), px = z.left + z.width / 2, py = z.bottom - z.height * 0.15, q = (view.b[2]! - TABLE) / (S * view.F);
      this.ground[kind] = { px, py, x: view.b[0]! + (px - w / 2) * q, y: view.b[1]! - (py - height / 2) * q, w: view.b[2]! - TABLE };
    }
    void this.rest();
    this.placeRadio();
    this.fit();
    const ticket = this.printer.querySelector<HTMLElement>(".ticket.ready");
    if (ticket) this.centre(ticket);
  }
  private placeRadio(animate = false): void {
    const o = this.office;
    this.radio.replace(() => {
      const { w, h: height } = o.decor, k = o.k, narrow = o.narrow, a = o.point(-0.86, 0.5, 0.78, 0), b = o.point(-0.38, 0.5, 0.78, 0), z = (b.x - a.x) / 600;
      const wide = o.radio, zt = wide / 600, tableY = o.low ? 78 : height - 430 * zt - (narrow ? 2 : 14 * k);
      // sur grand écran, une longue fiche ouverte fait sortir la radio ; une courte lui laisse sa place
      const pushed = !narrow && !o.mid && o.el.classList.contains("marked") && height / 2 - 408 * k + (110 + 65 * (this.task?.codes.length ?? 0)) * k > tableY + 40 * k;
      const right = narrow ? Math.max((w - 236) / 2, wide + 20) - 10 : Math.min((w / 2 - 316 * k) / 2 + wide / 2 + 20 * k, w / 2 - 340 * k);
      const zm = Math.min(1, (w - 16) / 600, (height - 40) / 526);
      return {
        desk: { x: (a.x + b.x) / 2 - 300 * z, y: a.y - 400 * z, z, r: 0 }, table: { x: o.low ? this.stamps.offsetLeft + 112 - wide / 2 : o.mid || pushed ? -wide - 30 : right - wide, y: tableY, z: zt, r: narrow ? -3 : -7 },
        hand: { x: (w - 600 * zm) / 2, y: (height - 514 * zm) / 2, z: zm, r: 0 },
      };
    }, animate);
  }
  private follow(at: number, clear: number): void {
    const o = this.office;
    this.radio.follow(at);
    this.advice.style.opacity = this.stamps.style.opacity = clear < 1 ? String(clear) : "";
    this.highlighter.style.opacity = this.pen.style.opacity = String(clear);
    for (const kind of STAMPS) {
      const g = this.ground[kind], q = g && o.point(g.x, g.y, TABLE, at);
      if (g && q) this.stamps.querySelector<HTMLElement>(`.${kind}`)!.style.transform = at === 1 ? "" : `translate(${q.x - g.px}px,${q.y - g.py}px) scale(${g.w / q.w})`;
    }
    this.placeThings(at);
  }

  // ── les objets achetés le soir : debout près de l'imprimante, puis vus de dessus à gauche de la copie ──
  private placeThings(at: number): void {
    const o = this.office, d = o.decor, n = this.things.length;
    if (!n) return;
    const phone = d.name === "tel", scale = d.S * d.view.F;
    // la place visible sur le bureau, entre l'imprimante et le bord de l'écran ; s'il n'y en a pas, devant la radio
    const from = 0.36, visible = ((d.w / 2 - d.shift) / scale) * 2.2, front = phone || visible < from + 0.5, to = Math.max(from + 0.1, Math.min(1.24, visible - 0.12)), gap = Math.min(0.23, (to - from) / Math.max(1, n - 1));
    const left = o.narrow ? 0 : 66, room = d.w / 2 - 330 * o.k - left, tall = d.h - 262 * o.k, size = Math.min(230 * o.k, room * 0.62);
    const SPOTS = [[0.27, 0.17], [0.73, 0.2], [0.3, 0.52], [0.72, 0.57], [0.45, 0.86]] as const;
    this.things.forEach((x, i) => {
      const deep = front ? (i % 2 ? -0.08 : 0.08) : gap < 0.19 && i % 2 ? 0.66 : 0.86, a = o.point(from + gap * i, deep, TABLE, 0), across = d.w * (0.5 + (i - (n - 1) / 2) * 0.15), za = (0.32 * scale) / a.w / 320;
      const [u, v] = SPOTS[i % SPOTS.length]!, b = { x: left + room * u, y: tall * v };
      const zb = size / 320, ax = front ? across : a.x, X = ax + (b.x - ax) * at, Y = a.y - 0.38 * 320 * za * (1 - at) + (b.y - a.y) * at, z = za * (zb / za) ** at;
      x.el.style.transform = `translate(${(X - 160 * z).toFixed(1)}px,${(Y - 160 * z).toFixed(1)}px) scale(${z.toFixed(4)})`;
      const seen = clamp((at - 0.35) / 0.3, 0, 1);
      x.front.style.opacity = String(1 - seen);
      x.top.style.opacity = String(seen);
      // pas de place à côté de la copie sur un écran étroit : l'objet reste au bord du bureau
      const hide = o.narrow || o.mid ? clamp(at * 3, 0, 1) : 0;
      x.el.style.opacity = hide ? String(1 - hide) : "";
      x.el.style.visibility = hide === 1 ? "hidden" : "";
    });
  }
  private saidAt = 0;
  private touch(el: HTMLElement, s: Souvenir): void {
    sound.effect(s.kind === "photo" ? "tampon-pose" : "cran", { v: 0.6, pitch: s.kind === "fish" ? 1.5 : 1 });
    if (!reducedMotion()) el.animate([{ rotate: "0deg" }, { rotate: "-5deg" }, { rotate: "4deg" }, { rotate: "-2deg" }, { rotate: "0deg" }], { duration: 480 });
    const says = this.thingSays, r = el.getBoundingClientRect();
    says.textContent = glue(s.says);
    says.style.left = `${clamp(r.left + r.width / 2 - says.offsetWidth / 2, 8, Math.max(8, innerWidth - says.offsetWidth - 8))}px`;
    says.style.top = `${Math.max(8, r.top + r.height * 0.1 - says.offsetHeight)}px`;
    says.classList.add("on");
    const mine = ++this.saidAt;
    setTimeout(() => { if (mine === this.saidAt) says.classList.remove("on"); }, 2600);
  }

  // ── le surligneur et le stylo ──
  private async move(tool: HTMLElement, x: number, y: number, angle: number, ms: number, easing = "cubic-bezier(.4,0,.3,1)"): Promise<void> {
    const tip = tool === this.highlighter ? 0.21 : 0.22, to = `translate(${x - tool.offsetWidth * tip}px,${y - tool.offsetHeight / 2}px) rotate(${angle}deg)`;
    const a = tool.animate([{ transform: tool.style.transform || to }, { transform: to }], { duration: reducedMotion() ? 1 : ms, easing });
    tool.style.transform = to;
    await a.finished.catch(() => {});
  }
  private rest(ms = 1): Promise<unknown> {
    const { narrow, low, mid, k, centre: c, el, decor: { w, h: height } } = this.office, away = narrow || low || (mid && el.classList.contains("marked") && !el.classList.contains("ticked"));
    return away ? Promise.all([this.move(this.highlighter, w + 40, height * 0.6, -30, ms), this.move(this.pen, w + 40, height * 0.75, -30, ms)])
      : Promise.all([this.move(this.highlighter, c + 395 * k, height / 2 - 12 * k, 7, ms), this.move(this.pen, c + 400 * k, height / 2 + 62 * k, -3, ms)]);
  }
  private setFree(yes: boolean): void { this.free = yes; this.office.el.classList.toggle("free", yes); }
  private say(text: string): void { this.advice.firstChild!.textContent = glue(text); this.advice.classList.toggle("empty", !text); }
  /** Le petit papier jaune guide la première journée. Ensuite, il ne revient que si un tampon est refusé. */
  private advise(): void {
    const label = this.reason && this.label(this.reason);
    this.advice.classList.toggle("chosen", !this.guided && !!label);
    if (!this.guided) { this.say(this.free && label && (this.office.narrow || this.office.mid) ? label : ""); return; }
    const t = this.p.content.texts.desk, touch = this.office.narrow || this.office.mid, required = this.task?.directive.reason_required;
    this.say(!this.free ? "" : !this.line ? (this.office.narrow || this.office.low ? t.advice_read_touch : t.advice_read) : !this.reason ? (required ? t.advice_reason : t.advice_reason_free)
      : fill(touch ? t.advice_reject_touch : t.advice_reject, { label: this.label(this.reason) }));
  }
  /** Le mode d'emploi de la radio, une fois : à côté d'elle, ou sur le petit papier s'il n'y a pas la place. */
  private showRadio(): void {
    const o = this.office;
    if (!this.guided || (o.mid && !o.low)) return;
    if (!o.narrow && !o.low) { this.radio.hint(); return; }
    if (!this.p.status().done) return;
    this.radio.hint((text) => { this.say(text); setTimeout(() => { if (!this.gone && this.free && !this.line) this.advise(); }, 5000); });
  }
  private label(code: string): string { return this.p.content.faultCodes[code]!.label; }

  private async mark(id: string): Promise<void> {
    if (!this.free) return;
    const turn = ++this.stroke, o = this.office, find = (x: string | null) => (x ? this.sheet.querySelector<HTMLElement>(`[data-line="${x}"] button`) : null);
    find(this.line)?.querySelector("mark")?.remove();
    this.line = this.line === id ? null : id;
    this.tick(null);
    for (const b of this.sheet.querySelectorAll("button.line")) b.setAttribute("aria-pressed", String(b === find(this.line)));
    if (!this.line) {
      sound.effect("rend", { v: 0.6 });
      o.el.classList.remove("marked");
      this.placeRadio(true);
      this.advise();
      void this.rest(300);
      return;
    }
    const b = find(this.line)!, m = h("mark"), z = b.getBoundingClientRect(), range = document.createRange();
    range.selectNodeContents(b.querySelector(".tex")!);
    b.prepend(m);
    const x1 = z.left + 4, x2 = Math.min(z.right, range.getBoundingClientRect().right + 14), y = z.top + z.height / 2;
    m.style.right = `${z.right - x2}px`;
    sound.effect("bouchon", { v: 0.8 });
    await this.move(this.highlighter, x1, y, -38, 240);
    if (turn !== this.stroke || this.gone) return;
    sound.effect("surligne", { v: 0.9, pan: o.pan(x1) });
    const easing = "cubic-bezier(.45,.1,.4,1)";
    m.animate([{ clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0 0 0)" }], { duration: reducedMotion() ? 1 : 380, fill: "forwards", easing });
    await this.move(this.highlighter, x2, y - 2, -34, 380, easing);
    if (turn !== this.stroke || this.gone) return;
    if (!o.el.classList.contains("marked")) {
      sound.effect("fiche", { pan: o.narrow ? 0 : o.mid ? 0.35 : -0.35 });
      if (!o.narrow && !o.mid) sound.effect("agrafe", { at: 0.42, pan: -0.25 });
    }
    if (o.narrow && !o.el.classList.contains("marked")) {
      // la fiche monte par-dessus la copie : si elle cachait un calcul, la copie remonte d'autant
      const top = this.papers.getBoundingClientRect().top, low = Math.max(...[...this.sheet.querySelectorAll(".tex")].map((x) => { const r = document.createRange(); r.selectNodeContents(x); return Math.max(...[...r.getClientRects()].map((q) => q.bottom)); }));
      this.papers.style.setProperty("--lift", `${clamp(Math.round(low - top - this.form.offsetTop + 8), 0, Math.max(0, z.top - 64))}px`);
    }
    o.el.classList.add("marked");
    this.placeRadio(true);
    this.advise();
    void this.rest(380);
  }

  // ── la fiche d'erreur ──
  private fillForm(task: CopyTask): void {
    const t = this.p.content.texts.desk;
    this.form.setAttribute("aria-label", t.form_title);
    this.form.style.setProperty("--n", String(task.codes.length));
    this.form.replaceChildren(h("h2", {}, t.form_title), h("div", { class: "cases" }, task.codes.map((c, i) => {
      const box = h("i");
      box.innerHTML = `<svg viewBox="0 0 40 40"><path pathLength="1" d="M5 22L15 33 37 5"/></svg>`;
      return h("button", { type: "button", "aria-pressed": "false", "data-code": c, onclick: () => void this.pick(c, i) }, box, h("span", {}, this.label(c), task.fresh.includes(c) && h("em", {}, this.p.content.texts.briefing.new_badge)));
    })));
  }
  private paintCases(code: string | null): void { for (const b of this.form.querySelectorAll<HTMLElement>(".cases button")) b.setAttribute("aria-pressed", String(b.dataset.code === code)); }
  private tick(code: string | null): void {
    this.reason = code;
    this.paintCases(code);
    this.office.el.classList.toggle("ticked", code !== null);
    this.advise();
  }
  private async pick(code: string, i: number): Promise<void> {
    if (!this.free) return;
    if (this.reason === code) { this.tick(null); return; }
    const c = this.form.querySelector(`[data-code="${code}"] i`)!.getBoundingClientRect(), turn = this.stroke, { narrow, mid } = this.office;
    this.office.el.classList.remove("ticked");
    this.reason = code;
    this.paintCases(code);
    await this.move(this.pen, c.left, c.top + c.height * 0.5, -48, 200);
    sound.effect(i % 2 ? "coche-2" : "coche-1", { pan: this.office.pan(c.left) });
    await this.move(this.pen, c.left + c.width * 0.45, c.bottom - 3, -48, 90);
    await this.move(this.pen, c.right + 6, c.top - 6, -44, 170);
    if (!mid) void this.rest(380);
    if (narrow || mid) await this.office.wait(260);
    if (turn === this.stroke && this.reason === code && !this.gone) { this.tick(code); if (mid) void this.rest(380); }
  }

  /** La feuille est réduite juste ce qu'il faut pour tenir dans son cadre. */
  private fit(): void {
    const s = this.sheet;
    if (!s.firstElementChild) return;
    for (let f = 1; f > 0.5; f -= 0.04) {
      s.style.setProperty("--fit", f.toFixed(2));
      const lines = s.querySelector<HTMLElement>(".lines");
      if (lines) oneLine(lines);
      if (s.scrollHeight <= s.clientHeight + 1) break;
    }
  }
  private blank(): void {
    this.line = this.reason = null;
    this.stroke++;
    const c = this.office.el.classList;
    c.remove("marked", "ticked", "meeting", "decided");
    this.papers.classList.remove("shock");
    this.options.replaceChildren();
    this.zone.replaceChildren();
    this.placeRadio();
    this.say("");
  }

  // ── une copie ──
  async inspect(task: CopyTask): Promise<void> {
    const { content } = this.p, o = this.office, g = task.guest;
    this.blank();
    this.task = task;
    this.looked = false;
    this.showStatus();
    o.setHour(task.part);
    this.sheet.replaceChildren(copySheet(content, task.dossier, (id) => void this.mark(id)));
    this.zone.append(h("span", { class: "typed" }, content.texts.desk.zone));
    this.fillForm(task);
    o.setPaper(this.papers);
    this.fit();
    await o.enter({ portrait: g.visitor.portrait ?? g.visitor.id, name: g.visitor.name, voice: g.visitor.voice }, true);
    // sa musique préférée passe à la radio : c'est la première chose qu'il dit
    await o.say(!g.fixed && sound.beat()?.track === g.visitor.loves ? g.visitor.dance : g.arrive);
    await o.lean();
    this.setFree(true);
    this.advise();
    this.showRadio();
    task.ready();
    o.soon(task.nextPortrait);
  }

  // ── les tampons : à glisser sur la copie, ou un simple clic ──
  private stampButton(kind: Stamp): HTMLElement {
    const label = this.p.content.texts.common[kind], b = h("button", { type: "button", class: `stamp ${kind}`, "aria-label": label },
      art(kind === "approve" ? "encreur-vert" : "encreur-rouge", "ink"), art(kind === "approve" ? "tampon-valide" : "tampon-refuse", "body"));
    let ghost: HTMLElement | null = null, start: { x: number; y: number } | null = null, dragged = false;
    const over = (e: PointerEvent) => { const r = this.copy.getBoundingClientRect(); return e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom; };
    const drop = () => { ghost?.remove(); ghost = start = null; b.classList.remove("taken"); this.copy.classList.remove("aimed"); this.endDrag = null; };
    const lift = (x: number, y: number) => {
      sound.effect("tampon-prend", { pan: 0.4 });
      ghost = this.flying(kind, x, y);
      b.classList.add("taken");
      this.endDrag = drop;
    };
    b.addEventListener("pointerdown", (e) => { if (!this.free || e.button) return; start = { x: e.clientX, y: e.clientY }; b.setPointerCapture(e.pointerId); });
    b.addEventListener("pointermove", (e) => {
      if (!start) return;
      if (!ghost && Math.hypot(e.clientX - start.x, e.clientY - start.y) > 7) lift(e.clientX, e.clientY);
      if (ghost) { ghost.style.transform = `translate(${e.clientX}px,${e.clientY}px)`; this.copy.classList.toggle("aimed", over(e)); }
    });
    b.addEventListener("pointercancel", drop);
    b.addEventListener("pointerup", (e) => {
      if (!start) return;
      start = null;
      if (!ghost) return;
      dragged = true; // le clic qui suit un glisser ne compte pas
      setTimeout(() => { dragged = false; }, 50);
      if (!over(e)) { sound.effect("tampon-pose", { pan: 0.4 }); drop(); return; }
      void this.press(kind, ghost, e.clientX, e.clientY).then(drop);
    });
    b.addEventListener("click", () => {
      if (dragged || !this.free || ghost) return;
      if (this.blocked(kind)) return;
      const r = this.zone.getBoundingClientRect(), d = b.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
      lift(d.left + d.width / 2, d.top + d.height / 2);
      const g = ghost!;
      this.setFree(false);
      void this.fly(g, x, y).then(() => { if (this.gone) return; this.setFree(true); return this.press(kind, g, x, y).then(drop); });
    });
    return b;
  }
  private flying(kind: Stamp, x: number, y: number): HTMLElement {
    const g = h("div", { class: "flying", style: `transform:translate(${x}px,${y}px)` }, art(kind === "approve" ? "tampon-valide" : "tampon-refuse"));
    this.office.el.append(g);
    return g;
  }
  private async fly(g: HTMLElement, x: number, y: number): Promise<void> {
    const to = `translate(${x}px,${y}px)`;
    await g.animate([{ transform: g.style.transform }, { transform: to }], { duration: reducedMotion() ? 1 : 330, easing: "ease-out" }).finished.catch(() => {});
    g.style.transform = to;
  }
  /** Refuser peut demander un motif, et le motif se coche une fois la ligne surlignée. */
  private blocked(kind: Stamp): boolean {
    if (kind === "approve" || !this.task?.directive.reason_required || this.reason) return false;
    this.complain(this.line ? this.p.content.texts.desk.need_reason : this.p.content.texts.desk.need_line);
    return true;
  }
  private complain(text: string): void {
    this.advice.classList.remove("chosen");
    sound.effect("non", { pan: 0.35 });
    this.say(text);
    if (!reducedMotion()) this.advice.animate(SHAKE, { duration: 90, iterations: 3 });
  }
  private async press(kind: Stamp, ghost: HTMLElement, x: number, y: number): Promise<void> {
    this.copy.classList.remove("aimed");
    const task = this.task;
    if (!task || !this.free || this.blocked(kind)) return;
    const look = this.looked || task.strict ? null : secondLook(task.dossier, { stamp: kind, reason: this.reason, line_id: this.line }, task.directive);
    if (look) {
      this.looked = true;
      const t = this.p.content.texts.desk;
      this.complain(fill(look === "line" ? t.look_line : t.look_reason, { n: lineNumber(task.dossier, this.line) }));
      return;
    }
    const out = task.stamp({ stamp: kind, reason: kind === "reject" ? this.reason : null, line_id: kind === "reject" ? this.line : null });
    if (!out.ok) { this.complain(this.p.content.texts.problems[out.problem]); return; }
    this.setFree(false);
    this.say("");
    await this.strike(kind, ghost, x, y);
    void this.verdict(task, out.result);
  }
  /** Le tampon s'abat : il marque le papier, puis repart. */
  private async strike(kind: Stamp, ghost: HTMLElement, x: number, y: number): Promise<void> {
    const o = this.office;
    ghost.classList.add("hits");
    await o.wait(115);
    sound.effect(kind === "approve" ? "tampon-valide" : "tampon-refuse", { pan: o.pan(x) });
    await o.wait(15);
    const m = stampMark(this.p.content, kind), z = this.zone.getBoundingClientRect(), inside = y > z.top - 20 && y < z.bottom + 20;
    this.zone.replaceChildren(m);
    m.style.left = `${clamp(x - z.left - m.offsetWidth / 2, 2, Math.max(2, z.width - m.offsetWidth - 2))}px`;
    m.style.top = `${inside ? clamp(y - z.top - m.offsetHeight / 2, 0, Math.max(0, z.height - m.offsetHeight)) : (z.height - m.offsetHeight) / 2}px`;
    this.papers.classList.add("shock");
    navigator.vibrate?.(30);
    await o.wait(190);
    ghost.classList.add("leaves");
    sound.effect("tampon-pose", { v: 0.6, pan: 0.45, at: 0.26 });
    await o.wait(420);
    this.papers.classList.remove("shock");
  }

  private async verdict(task: CopyTask, r: StampResult): Promise<void> {
    const { content } = this.p, o = this.office, d = task.dossier, t = content.texts;
    const { text, mood } = reaction(task.guest, r, task.strict);
    if (task.strict) this.say(t.feedback.filed);
    else if (r.correct || isHalf(r)) { this.gain(r.reward + r.bonus); sound.effect(r.bonus ? "bonus" : "right"); }
    this.showStatus();
    o.face(mood === "happy" ? FACE.happy : FACE.sad);
    await o.rise();
    this.say("");
    await o.say(text);
    await o.leave();
    if (!task.strict) {
      const label = (c: string) => this.label(c).toLowerCase(), chief = content.visitors.chief, one = (list: string[]) => list[Math.floor(Math.random() * list.length)]!, w = t.warning;
      const where = d.is_valid ? null : fill(w.where, { label: label(d.fault_code), n: lineNumber(d, d.fault_line_id) });
      if (!r.correct && !isHalf(r)) await this.ticket({ title: w.title, angry: true, says: one(d.is_valid ? chief.false_alarm : chief.missed), where, why: d.explanation, fine: r.fine });
      else if (r.stamp === "reject" && !r.bonus) {
        // bien refusée, mais la prime est manquée : un mot, sans amende
        const says = r.exact_line === false ? one(chief.wrong_line) : r.exact_reason === false ? one(chief.wrong_reason) : w.incomplete;
        await this.ticket({ title: w.note, angry: false, says, where, why: d.explanation, fine: 0 });
      }
    }
    this.task = null;
    task.next();
  }

  // ── les papiers de la cheffe : ils sortent de l'imprimante, viennent sous nos yeux, puis vont au tableau ──
  private centre(k: HTMLElement): void {
    const z = Math.min(1, (innerHeight - 12) / k.offsetHeight);
    k.style.transform = `translate(${(innerWidth - k.offsetWidth * z) / 2}px,${(innerHeight - k.offsetHeight * z) / 2}px) scale(${z})`;
  }
  private async ticket(p: { title: string; angry: boolean; says: string; where: string | null; why: string; fine: number }): Promise<void> {
    const o = this.office, t = this.p.content.texts, w = t.warning, calm = reducedMotion();
    const pen = h("span", {}, w.sign), sign = h("button", { type: "button", class: "sign" }, pen);
    sign.insertAdjacentHTML("beforeend", `<svg viewBox="0 0 220 50" aria-hidden="true"><path pathLength="1" d="M8 34C20 6 34 4 30 26S18 44 30 36 52 14 56 20 46 40 58 34 74 18 78 24 72 38 84 32 96 8 104 10 92 44 106 34 124 20 128 26 126 38 140 30 160 16 212 22"/></svg>`);
    const k = h("section", { class: `ticket ${p.angry ? "angry" : "note"}`, role: "alertdialog", "aria-label": p.title }, p.angry && art("cheffe-tete", "chief-head"), h("h2", {}, p.title),
      h("p", { class: "says" }, p.says), p.where && h("p", { class: "where" }, p.where), h("p", { class: "why" }, rich(p.why)),
      p.fine > 0 && h("p", { class: "fine" }, h("span", {}, w.fine), h("b", {}, fill(t.common.money, { n: signed(-p.fine) }))), sign);
    this.printer.append(k);
    const H = k.offsetHeight, a = o.point(-0.035, 0.862, 0.962, 0), b = o.point(0.155, 0.862, 0.962, 0), z = (b.x - a.x) / k.offsetWidth;
    // la fente cache ce qui n'est pas encore imprimé
    const out = (x: number) => { k.style.transform = `translate(${a.x}px,${a.y - H * x * z}px) scale(${z})`; };
    this.printer.style.height = `${a.y}px`;
    out(0);
    this.radio.putDown();
    sound.hush(0.35);
    if (!calm) sound.effect("imprime", { pan: 0.15 });
    await o.play(1300, (x) => out(Math.min(1, (Math.floor(x * 11) + clamp(((x * 11) % 1) * 2.2, 0, 1)) / 11) * 0.7));
    await o.wait(120);
    sound.effect("arrache", { pan: 0.15 });
    await o.play(200, (x) => out(0.7 + 0.32 * x * x));
    this.printer.style.height = "100%";
    sound.effect("ticket", { at: 0.12 });
    this.shade.classList.add("on");
    const from = k.style.transform;
    this.centre(k);
    await k.animate([{ transform: from }, { transform: k.style.transform }], { duration: calm ? 1 : 560, easing: "cubic-bezier(.3,.9,.3,1)" }).finished.catch(() => {});
    if (this.gone) return;
    k.classList.add("ready");
    sign.focus({ preventScroll: true });
    await new Promise<void>((ok) => sign.addEventListener("click", () => ok(), { once: true }));
    k.classList.remove("ready");
    k.classList.add("signed");
    sound.effect("signe");
    sound.effect("point", { at: 0.66 });
    await o.wait(700);
    this.shade.classList.remove("on");
    sound.hush(1);
    sound.effect("rend");
    // punaisé au mur, à gauche du tableau
    const d = o.decor, n = this.notes++, u = [1400, 1285, 1400, 1285][n % 4]!, v = [96, 128, 300, 322][n % 4]!, zz = 105 / k.offsetWidth, angle = [-4, 3, -2, 5][n % 4]!, pinned = k.cloneNode(true) as HTMLElement;
    pinned.removeAttribute("role");
    pinned.style.cssText = `left:${u - k.offsetWidth / 2}px;top:${v}px;width:${k.offsetWidth}px;transform:scale(${zz}) rotate(${angle}deg)`;
    const x = d.w / 2 + d.shift + (u - 1170) * d.S, y = d.h / 2 + (v - 450) * d.S, away = d.name === "tel" || x > d.w - 30;
    const to = away ? `translate(${d.w * 1.1}px,${d.h * 0.3}px) rotate(12deg) scale(.5)` : `translate(${x - (k.offsetWidth * zz * d.S) / 2}px,${y}px) rotate(${angle}deg) scale(${zz * d.S})`;
    await k.animate([{ transform: k.style.transform }, { transform: to }], { duration: calm ? 1 : 560, easing: "cubic-bezier(.5,0,.3,1)" }).finished.catch(() => {});
    if (this.gone) return;
    sound.effect(away ? "tampon-pose" : "punaise", { pan: away ? 0.8 : 0.5 });
    o.wall.append(pinned);
    k.remove();
    await o.wait(250);
  }

  // ── l'avancée de la journée ──
  showStatus(): void {
    const s = this.p.status(), t = this.p.content.texts;
    this.meter.replaceChildren(h("div", { title: t.desk.progress }, h("dt", {}, icon("papers"), h("span", { class: "unseen" }, t.desk.progress)), h("dd", {}, `${s.done}\u00a0/\u00a0${s.total}`)),
      h("div", { title: s.note ?? t.desk.balance }, h("dt", {}, icon("coin"), h("span", { class: "unseen" }, t.desk.balance)), h("dd", {}, signed(s.money))), ...(s.note ? [h("p", { class: "unseen" }, s.note)] : []));
    this.office.wall.querySelector(".today ol")!.replaceChildren(...Array.from({ length: s.total }, (_, i) => h("li", { class: i < s.done ? "done" : i === s.done ? "now" : "" })));
  }
  private gain(n: number): void {
    if (!n) return;
    const g = h("p", { class: `gain ${n < 0 ? "minus" : ""}` }, fill(this.p.content.texts.common.money, { n: signed(n, true) })), r = this.zone.getBoundingClientRect();
    g.style.left = `${r.left + r.width / 2}px`;
    g.style.top = `${r.top}px`;
    this.office.el.append(g);
    setTimeout(() => g.remove(), 1500);
  }

  // ── une rencontre : un document à la place de la copie, des cartes à la place des tampons ──
  async meet(task: MeetTask): Promise<void> {
    const { content } = this.p, o = this.office, e = task.encounter, t = content.texts.story;
    this.blank();
    this.task = null;
    this.showStatus();
    o.setHour(task.part);
    o.el.classList.add("meeting");
    this.sheet.replaceChildren(h("div", { class: "letter-sheet" }, h("h2", {}, e.document.title), h("ul", {}, e.document.lines.map((x) => h("li", {}, x))), e.document.fake_stamp && h("span", { class: "fake-stamp" }, e.document.fake_stamp)));
    o.setPaper(this.papers);
    this.fit();
    if (e.document.fake_stamp) sound.effect("mystery");
    await o.enter(task.person, false);
    await o.say(e.says);
    const effect = (n: number, text: string) => n !== 0 && h("em", { class: n > 0 ? "plus" : "minus" }, fill(text, { n: signed(n, true) }).replace("(s)", Math.abs(n) > 1 ? "s" : ""));
    const decided = new Promise<Choice>((ok) => this.options.replaceChildren(h("header", {}, h("h2", {}, t.choices), h("p", {}, `« ${e.says} »`), h("small", {}, `${t.no_copy}${task.timed ? ` ${t.clock_stopped}` : ""}`)),
      ...task.options.map(({ choice, affordable }) => h("button", { type: "button", class: `card ${choice.stamp ?? ""}`, disabled: !affordable, onclick: () => ok(choice) },
        choice.stamp && h("b", {}, content.texts.common[choice.stamp]), h("span", {}, choice.label), h("span", { class: "effects" }, effect(choice.money, t.money_effect), effect(choice.pieces, t.piece_effect), !affordable && h("small", {}, t.too_dear))))));
    await o.lean();
    sound.effect("fiche");
    this.options.querySelector<HTMLElement>(".card:not(:disabled)")?.focus({ preventScroll: true });
    const c = await decided;
    if (this.gone) return;
    const memory = task.choose(c);
    o.el.classList.add("decided");
    if (c.stamp) {
      const r = this.zone.getBoundingClientRect(), g = this.flying(c.stamp, innerWidth * 0.86, innerHeight * 0.8), x = r.left + r.width / 2, y = r.top + r.height / 2;
      sound.effect("tampon-prend", { pan: 0.4 });
      await this.fly(g, x, y);
      if (this.gone) return;
      await this.strike(c.stamp, g, x, y);
      g.remove();
    } else { sound.effect("coche-1"); await o.wait(300); }
    if (c.money) { sound.effect("coin"); this.gain(c.money); }
    if (c.pieces > 0) sound.effect("piece", { v: 0.7 });
    this.showStatus();
    o.face(c.mood === "happy" ? FACE.happy : c.mood === "neutral" ? FACE.neutral : FACE.sad);
    await o.rise();
    this.options.replaceChildren();
    await o.say(c.reply);
    await o.leave();
    if (memory) await this.develop(memory);
    if (!this.gone) task.next();
  }
  /** La photo de la rencontre : elle se révèle, puis va se punaiser au tableau. Un clic la fait partir plus vite. */
  private async develop(m: Memory): Promise<void> {
    const o = this.office, d = o.decor, calm = reducedMotion(), el = photo(m);
    el.classList.add("fresh");
    el.setAttribute("role", "status");
    el.prepend(h("small", { class: "unseen" }, this.p.content.texts.memories.new));
    o.el.append(el);
    sound.effect("cran");
    sound.effect("ticket", { at: 0.1, v: 0.7 });
    const W = el.offsetWidth, x = (d.w - W) / 2, y = Math.max(12, (d.h - el.offsetHeight) / 2), rest = `translate(${x}px,${y}px) rotate(-2deg)`;
    el.style.transform = rest;
    if (!calm) void el.animate([{ transform: `translate(${x}px,${-el.offsetHeight * 1.1}px) rotate(9deg)` }, { transform: rest }], { duration: 620, easing: "cubic-bezier(.2,1.2,.4,1)" });
    await o.pause(900 + m.text.length * 42);
    if (this.gone) return;
    const u = SPOTS[this.pinned % SPOTS.length]!, X = d.w / 2 + d.shift + (u - 1170) * d.S, Y = d.h / 2 + (PHOTO_V - 450) * d.S, away = d.name === "tel" || X > d.w - 30, k = (PHOTO_W * d.S) / W;
    const to = away ? "translate(14px,14px) scale(.06)" : `translate(${X - (PHOTO_W * d.S) / 2}px,${Y}px) scale(${k})`;
    el.classList.add("flies");
    await el.animate([{ transform: rest }, { transform: to }], { duration: calm ? 1 : 520, easing: "cubic-bezier(.5,0,.3,1)" }).finished.catch(() => {});
    if (this.gone) return;
    sound.effect("punaise", { pan: away ? -0.6 : 0.5 });
    el.remove();
    this.pin(m);
    await o.wait(300);
  }
  private pin(m: Memory): void {
    const n = this.pinned++, u = SPOTS[n % SPOTS.length]!, el = photo(m, "span");
    el.classList.add("pinned");
    el.setAttribute("aria-hidden", "true");
    el.style.left = `${u - PHOTO_W / 2 - BOARD.left}px`;
    el.style.top = `${PHOTO_V - BOARD.top}px`;
    // trois places : la nouvelle photo recouvre la plus ancienne
    if (this.board.children.length >= SPOTS.length * 2) this.board.firstElementChild!.remove();
    this.board.append(el);
  }

  // ── clavier : 1 à 9 pour une ligne, V et R pour les tampons ──
  private key = (e: KeyboardEvent): void => {
    if (!this.free || !this.task || dialogOpen() || e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
    const n = Number(e.key), line = this.task.dossier.lines[n - 1], k = e.key.toLowerCase();
    if (n >= 1 && line) void this.mark(line.id).then(() => { if (this.line) this.form.querySelector<HTMLElement>(".cases button")?.focus({ preventScroll: true }); });
    else if (k === "v" || k === "r") this.stamps.querySelector<HTMLElement>(k === "v" ? ".approve" : ".reject")!.click();
  };
}
