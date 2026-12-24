import { canOpen, openCapsule, ownedCount } from "../../engine/capsules.ts";
import type { Opened } from "../../engine/capsules.ts";
import { reward } from "../../engine/profile.ts";
import type { App, Screen } from "../app.ts";
import { h, replay } from "../dom.ts";
import { icon } from "../art.ts";
import { INK, ink } from "../mechanics/draw.ts";
import { placeOf } from "../scene.ts";
import { trinket } from "../trinket.ts";
import { hub } from "./hub.ts";
import { museum } from "./museum.ts";

const BALL = ["#FF5A36", "#FFD23F", "#0077FF", "#7CFFCB", "#D81159", "#C6FF00", "#8AF3FF", "#9B4DFF"];
const ball = (x: number, y: number, r: number, c: string, rot: number) =>
  `<g transform="translate(${x} ${y}) rotate(${rot})"><circle r="${r}" fill="#fff" ${ink(4)}/><path d="M${-r} 0A${r} ${r} 0 0 1 ${r} 0Z" fill="${c}" ${ink(4)}/><path d="M${-r * 0.55} ${-r * 0.42}Q${-r * 0.3} ${-r * 0.72} 0 ${-r * 0.72}" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/></g>`;

/** Le distributeur : globe rempli, manivelle, trappe. */
function machine(): string {
  const spots = [[92, 206], [134, 214], [178, 216], [222, 210], [262, 196], [112, 172], [154, 178], [198, 176], [240, 164], [84, 158], [134, 140], [176, 142], [218, 134], [264, 152]];
  return `<svg viewBox="0 0 352 520" aria-hidden="true">
    <ellipse cx="180" cy="506" rx="136" ry="12" fill="${INK}" opacity=".25"/>
    <path d="M70 250H290L312 486Q312 500 298 500H62Q48 500 48 486Z" fill="${INK}" transform="translate(9 9)"/>
    <circle cx="180" cy="140" r="126" fill="${INK}" transform="translate(9 9)"/>
    <circle cx="180" cy="140" r="126" fill="#D8F3FF" ${ink(7)}/>
    <g class="balls">${spots.map(([x, y], i) => ball(x!, y!, 24, BALL[i % BALL.length]!, (i * 67) % 360)).join("")}</g>
    <path d="M86 108Q104 52 160 36" fill="none" stroke="#fff" stroke-width="13" stroke-linecap="round" opacity=".9"/><path d="M80 142v-4" stroke="#fff" stroke-width="13" stroke-linecap="round"/>
    <path d="M128 14H232Q246 14 246 28V34H114V28Q114 14 128 14Z" fill="#FF5A36" ${ink(7)}/><rect x="160" y="2" width="40" height="14" rx="7" fill="#FFD23F" ${ink(6)}/>
    <path d="M70 250H290L312 486Q312 500 298 500H62Q48 500 48 486Z" fill="#FF5A36" ${ink(7)}/>
    <path d="M70 250H290L293 282H67Z" fill="#FFD23F" ${ink(7)}/>
    <path d="M80 300L66 470" stroke="#FF9478" stroke-width="10" stroke-linecap="round"/>
    <rect x="226" y="306" width="46" height="62" rx="10" fill="#C3CBDD" ${ink(5)}/><rect x="244" y="318" width="10" height="38" rx="5" fill="${INK}"/>
    <circle cx="150" cy="346" r="47" fill="#fff" ${ink(6)}/>
    <g class="crank"><circle cx="150" cy="346" r="30" fill="#0077FF" ${ink(5)}/><rect x="102" y="333" width="96" height="26" rx="13" fill="#FFD23F" ${ink(5)}/><circle cx="150" cy="346" r="6" fill="${INK}"/></g>
    <path d="M120 418H240V474Q240 484 230 484H130Q120 484 120 474Z" fill="#3B1230" ${ink(6)}/><path class="flap" d="M120 418H240V442H120Z" fill="#FFD23F" ${ink(6)}/>
  </svg>`;
}
const capsule = (color: string) => `<svg viewBox="0 0 200 200" aria-hidden="true">
  <g class="cap-bottom"><path d="M18 100A82 82 0 0 0 182 100Z" fill="#fff" ${ink(7)}/><path d="M40 128Q58 160 96 167" fill="none" stroke="#DDE3F0" stroke-width="9" stroke-linecap="round"/></g>
  <g class="cap-top"><path d="M18 100A82 82 0 0 1 182 100Z" fill="${color}" ${ink(7)}/><path d="M42 78Q56 42 94 35" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round"/></g></svg>`;

export const RARITY_COLORS: Record<string, string> = { "commun": "#8AF3FF", "peu-commun": "#7CFFCB", "rare": "#FF5CA8", "legendaire": "#FFD23F" };
export const rarityKey = (r: string) => `rarity.${r.replace("-", "_")}`;

export const capsules = (app: App): Screen => {
  const { content, t } = app, price = content.rules.capsules.price_tokens;
  const back = () => app.go(() => hub(app));
  const purse = h("div", { class: "purse-slot" }), rig = h("div", { class: "machine-rig", html: machine() }), side = h("section", { class: "poster caps-side", "aria-live": "polite" });
  const timers: ReturnType<typeof setTimeout>[] = [];
  const later = (ms: number, f: () => void) => { timers.push(setTimeout(f, app.calm ? Math.min(ms, 120) : ms)); };
  let busy = false;

  const refresh = () => purse.replaceChildren(app.purse());
  const turn = () => {
    if (busy) return;
    const r = openCapsule(content, app.profile);
    if (!r) return;
    busy = true;
    // Enregistré tout de suite : fermer la page pendant l'animation ne fait rien perdre.
    const p = reward(content, r.profile);
    app.update(p.profile);
    refresh();
    side.querySelectorAll("button").forEach((b) => (b.disabled = true));
    replay(rig, "turning");
    app.cue("capsule_spring");
    later(950, () => { rig.classList.remove("turning"); app.cue("piece_drop"); drop(r.opened, () => app.gain({ ...p, profile: app.profile })); });
  };
  const drop = (o: Opened, after: () => void) => {
    const color = RARITY_COLORS[o.item.rarity]!;
    const shell = h("button", { type: "button", class: "capsule", "aria-label": t("caps.open"), html: capsule(color) });
    side.replaceChildren(h("p", { class: "caps-hint" }, t("caps.open")), shell);
    shell.focus({ preventScroll: true });
    let opened = false;
    shell.addEventListener("click", () => {
      if (opened) return;
      opened = true;
      shell.classList.add("opening");
      app.cue(o.item.rarity === "rare" || o.item.rarity === "legendaire" ? "capsule_rare" : "capsule_open");
      later(420, () => { busy = false; show(o); if (o.duplicate) app.cue("duplicate"); after(); });
    });
  };
  const again = () => canOpen(content, app.profile)
    ? app.button(t("caps.again"), turn, { cls: "go", focus: true })
    : h("p", { class: "caps-missing" }, t("caps.missing", { n: price - app.profile.tokens, a: content.rules.capsules.tokens_per_success, b: content.rules.capsules.tokens_per_boss }));
  const show = (o: Opened) => {
    side.replaceChildren(
      h("div", { class: "prize", style: `--ray:${RARITY_COLORS[o.item.rarity]}` }, h("i", { class: "rays" }), trinket(o.item), o.duplicate ? h("span", { class: "tagline double" }, t("caps.double", { n: o.points })) : h("span", { class: "tagline new" }, t("caps.new"))),
      h("h2", {}, o.item.name), h("span", { class: "rarity", "data-rarity": o.item.rarity }, t(rarityKey(o.item.rarity))), h("p", {}, o.item.quirky_note),
      h("div", { class: "row" }, again(), app.button(t("caps.see"), () => app.go(() => museum(app, "items", o.item.id)), { cls: "quiet" })));
  };
  const idle = () => {
    const n = ownedCount(content, app.profile), m = content.collectibles.length;
    side.replaceChildren(h("div", { class: "caps-count" }, icon("musee"), h("b", {}, t("caps.owned", { n, m }))), h("div", { class: "meter", style: `--p:${n / m}` }, h("i")),
      canOpen(content, app.profile) ? app.button(t("caps.turn"), turn, { cls: "go huge", focus: true }) : again(),
      h("p", { class: "caps-price" }, icon("jeton"), t("caps.price", { n: price })), h("p", { class: "small" }, t("caps.points_help")));
  };
  refresh(); idle();
  rig.addEventListener("click", () => { if (canOpen(content, app.profile) && !side.querySelector(".capsule")) turn(); });
  const bar = app.bar(t("caps.title"), back, false);
  bar.append(purse);
  return { theme: content.audio.screens.museum, back, el: h("main", { class: "screen in-place capsules" }, placeOf(app, "capsules"), bar, h("div", { class: "caps-body" }, rig, side)), destroy: () => timers.forEach(clearTimeout) };
};
