// Le décor vivant : le guichet et sa file d'attente, la façade de l'accueil, la
// cheffe. Il réagit à ce qui se passe mais ne décide de rien.

import type { Content } from "../content/types.ts";
import type { StampResult } from "../schemas/save.ts";
import type { Look, Souvenir } from "../schemas/visitors.ts";
import { glue, h } from "../ui/dom.ts";
import { reaction } from "./casting.ts";
import type { Guest, Mood } from "./casting.ts";
import { figureSvg } from "./figure.ts";
import { souvenirArt } from "./souvenirs.ts";

export type Scene = {
  el: HTMLElement;
  /** le visiteur n° i se présente ; les suivants avancent dans la file */
  call: (i: number) => void;
  /** renvoie aussi la réaction en petit, pour la répéter près de la correction sur téléphone */
  react: (r: StampResult, strict: boolean) => HTMLElement | null;
  /** quelqu'un se présente sans copie, avant la copie n° i ; puis répond */
  visit: (person: Speaker, i: number) => void;
  answer: (text: string, mood: Mood) => HTMLElement;
  dismiss: () => void;
};
export type Speaker = { name: string; look: Look; text: string };

function figure(look: Look, view: "bust" | "full", mood: Mood): HTMLElement {
  const el = h("div", { class: `figure ${view} ${mood}`, "aria-hidden": "true" });
  el.innerHTML = figureSvg(look, view);
  return el;
}
const setMood = (el: HTMLElement, mood: Mood) => { el.classList.remove("neutral", "happy", "sad", "shocked"); el.classList.add(mood); };

/** Le ciel par les fenêtres du hall : matin, midi, soir. */
const SKY = [[196, 211, 205], [158, 200, 214], [222, 160, 98]] as const;
function sky(p: number): string {
  const x = Math.min(p, 0.999) * (SKY.length - 1), i = Math.floor(x);
  return `rgb(${SKY[i]!.map((c, k) => Math.round(c + (SKY[i + 1]![k]! - c) * (x - i))).join(" ")})`;
}

export function createScene(content: Content, guests: Guest[], souvenirs: Souvenir[], heard: (s: Speaker) => void = () => {}): Scene {
  const t = content.texts.scene;
  const bubble = h("p", { class: "bubble", "aria-live": "polite" }), who = h("strong", {}), says = h("span", {});
  bubble.append(who, says);
  const plate = h("p", { class: "plate" }, t.counter);
  const pane = h("div", { class: "window" }, h("div", { class: "shutter" }, h("span", {}, t.counter)));
  const queue = h("div", { class: "queue", "aria-hidden": "true" });
  const clock = h("div", { class: "wall-clock", "aria-hidden": "true" }, h("i", {}), h("i", {}));
  const hall = h("div", { class: "hall" },
    h("div", { class: "wall", "aria-hidden": "true" },
      h("span", { class: "sign" }, t.hall_sign), h("i", { class: "sky" }), clock, h("i", { class: "sky" }), h("i", { class: "sky" }), h("span", { class: "door" }, h("span", {}, t.exit))),
    queue, bubble);
  const el = h("section", { class: "scene" }, pane, hall,
    h("div", { class: "ledge" }, plate, h("div", { class: "souvenirs" }, souvenirs.map((s) => souvenirArt(s.kind)))));

  // chacun attend dans la file, et y garde sa place d'une copie à l'autre
  const waiting = guests.map((g, i) => {
    const f = figure(g.visitor.look, "full", "neutral");
    f.style.setProperty("--k", String(i % 5));
    return f;
  });
  let current: { look: Look; name: string; guest: Guest | null; bust: HTMLElement } | null = null;
  const speak = (name: string, look: Look, text: string) => {
    heard({ name, look, text });
    who.textContent = name;
    says.textContent = glue(text);
    bubble.classList.remove("pop");
    void bubble.offsetWidth; // relance l'animation
    bubble.classList.add("pop");
  };

  /** la file à partir du visiteur n° `from`, et l'heure qu'il est */
  const lineUp = (from: number, i: number) => {
    waiting.forEach((f, k) => {
      if (k < from) f.remove();
      else {
        f.style.setProperty("--i", String(k - from));
        if (!f.isConnected) queue.append(f);
      }
    });
    const p = Math.min(1, i / Math.max(1, guests.length - 1));
    hall.style.setProperty("--sky", sky(p));
    // de 8 h le matin à 17 h le soir
    clock.style.setProperty("--h", `${(8 + 9 * p) * 30}deg`);
    clock.style.setProperty("--m", `${(8 + 9 * p) * 360}deg`);
  };
  const come = (name: string, look: Look, text: string, guest: Guest | null) => {
    current?.bust.remove();
    const bust = figure(look, "bust", "neutral");
    pane.append(bust);
    current = { look, name, guest, bust };
    speak(name, look, text);
  };
  const reply = (text: string, mood: Mood): HTMLElement => {
    const { bust, name, look } = current!;
    setMood(bust, mood);
    bust.classList.add("bounce");
    speak(name, look, text);
    return h("div", { class: "echo", "aria-hidden": "true" }, figure(look, "bust", mood), h("p", { class: "bubble" }, h("span", {}, text)));
  };

  return {
    el,
    call(i) {
      const guest = guests[i];
      if (!guest) return;
      lineUp(i + 1, i);
      come(guest.visitor.name, guest.visitor.look, guest.arrive, guest);
    },
    visit(person, i) {
      lineUp(i, i);
      come(person.name, person.look, person.text, null);
    },
    answer: reply,
    react(r, strict) {
      if (!current?.guest) return null;
      const { text, mood } = reaction(current.guest, r, strict);
      return reply(text, mood);
    },
    dismiss() {
      if (!current) return;
      const { bust, look } = current;
      const mood = (["happy", "sad", "shocked"] as const).find((m) => bust.classList.contains(m)) ?? "neutral";
      bust.classList.add("out");
      setTimeout(() => bust.remove(), 420);
      // on le revoit traverser le hall vers la sortie
      const walker = figure(look, "full", mood);
      walker.classList.add("walker");
      walker.addEventListener("animationend", (e) => { if (e.target === walker) walker.remove(); });
      hall.insertBefore(walker, queue);
      current = null;
    },
  };
}

/** Les affaires qui traînent sur le bureau, sous la copie. */
export function deskThings(): HTMLElement {
  const el = h("div", { class: "things", "aria-hidden": "true" });
  const L = `stroke="#1f2421" stroke-width="3" stroke-linejoin="round"`;
  el.innerHTML = `<svg viewBox="0 0 600 70"><g transform="rotate(-4 160 40)"><path d="M40 30 H250 V48 H40Z" fill="#c58b1a" ${L}/><path d="M40 39 H250" stroke="#1f2421" stroke-width="1.5"/><path d="M250 30 L282 39 L250 48Z" fill="#e8c9a0" ${L}/><path d="M272 36 L282 39 L272 42Z" fill="#1f2421"/><path d="M24 30 H40 V48 H24Z" fill="#c77b78" ${L}/></g>`
    + `<g transform="rotate(7 390 38)"><path d="M352 22 H424 V54 H352Z" fill="#f4edd8" ${L}/><path d="M352 22 H388 V54 H352Z" fill="#4f6d7a" ${L}/></g>`
    + `<g fill="none" stroke="#a9b0ad" stroke-width="3.5" stroke-linecap="round"><path d="M486 24 L520 34 Q528 38 524 45 Q520 50 512 47 L482 38 Q474 34 478 28 Q482 24 490 27 L514 35"/><path d="M548 52 L562 22 Q567 15 574 19 Q580 23 576 30 L562 58 Q557 64 551 61"/></g></svg>`;
  return el;
}

/** La façade du Bureau, avec des passants. */
export function facade(content: Content, titleTag: "h1" | "p" = "h1"): HTMLElement {
  const { title, scene } = content.texts, people = content.visitors.visitors;
  const at = Math.floor(Math.random() * people.length);
  const pick = (n: number) => people[(at + n) % people.length]!.look;
  const pass = (n: number) => {
    const f = figure(pick(n), "full", n % 2 ? "happy" : "neutral");
    f.classList.add("passer");
    f.style.setProperty("--n", String(n));
    return f;
  };
  const windowRow = () => h("div", { class: "panes", "aria-hidden": "true" }, Array.from({ length: 7 }, (_, i) => h("i", { class: i % 3 === 1 ? "lit" : "" })));
  return h("header", { class: "facade" },
    h("div", { class: "building" }, windowRow(), h(titleTag, { class: "shop-sign", tabindex: "-1" }, title),
      h("div", { class: "ground", "aria-hidden": "true" }, h("i", { class: "shop" }), h("div", { class: "entrance" }, h("span", {}, scene.street_sign), h("i", {}, "")), h("i", { class: "shop" }))),
    h("div", { class: "street", "aria-hidden": "true" }, [0, 1, 2, 3, 4].map(pass)));
}

export function chiefSays(content: Content, text: string, mood: Mood): HTMLElement {
  return h("div", { class: "chief" }, figure(content.visitors.chief, "bust", mood),
    h("p", { class: "bubble pop" }, h("strong", {}, content.texts.scene.chief), h("span", {}, text)));
}
