// Le vestiaire : tenues, sillages et cris gagnés avec les rangs et les défis. Tout se voit, même ce qui reste à gagner.
import { allRewards, owns, rewardProgress, SLOTS, wear, type Reward, type Slot } from "../engine/rewards.ts";
import { arcsScreen } from "./arcs.ts";
import { castFigure, place } from "./art.ts";
import { pow } from "./bubbles.ts";
import { button, h, icon, tidyText } from "./dom.ts";
import { boom, scatter, shard, spark, trail } from "./effects.ts";
import type { Game, Screen, ScreenMaker } from "./game.ts";
import { topBar } from "./hud.ts";
import { comicPage } from "./page.ts";

/** Portrait dans une tenue donnée. */
function bust(g: Game, outfit: string | null): HTMLElement { const f = castFigure(g.hero.id, "héros", "neutre", outfit); return h("img", { src: f.src, alt: "", loading: "lazy", style: { "--h": f.h } }); }
/** Un échantillon du sillage, immobile. */
const sample = (r: Extract<Reward, { slot: "trail" }>): HTMLElement => h("span", { class: "echantillon" }, [0, 1, 2, 3, 4].map((i) => h("span", { class: "bout", style: { "--i": i } }, shard(r.item, r.item.colors[i % r.item.colors.length]!))));
const picture = (g: Game, r: Reward): HTMLElement => (r.slot === "outfit" ? bust(g, r.item.id) : r.slot === "trail" ? sample(r) : pow(r.item.word.text, r.item.word.style, r.item.word.text.length));

export const wardrobeScreen = (back?: () => void): ScreenMaker => (g: Game): Screen => {
  g.audio.playTheme(g.content.audio.screens.title); g.audio.playBackdrop("vestiaire");
  const bank = g.content.rewards, all = allRewards(g.content), leave = back ?? (() => void g.go(arcsScreen()));
  const doll = h("img", { class: "heros", alt: g.hero.name }), air = h("div", { class: "air" }), label = h("div", { class: "etiquette", "aria-live": "polite" });
  const pose = (name: string, outfit?: string | null) => { const f = castFigure(g.hero.id, "héros", name, outfit); doll.src = f.src; doll.style.setProperty("--h", String(f.h)); };
  const spot = () => ({ x: air.clientWidth * 0.5, y: air.clientHeight * 0.9 });
  const tell = (name: string, text: string, note: string) => label.replaceChildren(h("b", null, tidyText(name)), h("p", null, tidyText(text)), h("small", null, note));
  const shout = () => { const w = g.gear.shout?.word ?? bank.none.word; boom(air, w.text, w.style, air.clientWidth * 0.5, air.clientHeight * 0.2, air.clientWidth * 0.72, 1100); };
  let calmDown = 0, seen = false;
  const cheer = (outfit?: string | null) => { pose("victoire", outfit); clearTimeout(calmDown); calmDown = window.setTimeout(() => pose("neutre"), 1500); };
  const tiles: { slot: Slot; id: string | null; el: HTMLElement }[] = [];
  function choose(slot: Slot, r: Reward | null): void {
    if (r && !owns(g.profile, slot, r.item.id)) { const { value, goal } = rewardProgress(g.content, g.profile, r); g.cue("lock_wrong"); tell(r.item.name, r.item.how, goal > 1 ? `À gagner : ${Math.min(value, goal)} sur ${goal}` : "À gagner"); if (slot === "outfit") cheer(r.item.id); return; }
    g.save(wear(g.profile, slot, r?.item.id ?? null)); g.cue("costume"); paint(); tell(r?.item.name ?? bank.none[slot], r ? r.item.how : "Comme au premier jour.", "Porté"); const c = spot();
    if (slot === "outfit") { cheer(); spark(air, c.x, c.y - air.clientHeight * 0.4, 260); scatter(air, c.x, c.y - air.clientHeight * 0.4, 14, 260); } else if (slot === "shout") shout(); else cheer();
  }
  const tile = (slot: Slot, r: Reward | null): HTMLElement => {
    const mine = !r || owns(g.profile, slot, r.item.id), step = r && !mine ? rewardProgress(g.content, g.profile, r) : null, name = r?.item.name ?? bank.none[slot];
    const el = h("button", { type: "button", role: "radio", class: `piece ${mine ? "" : "fermee"}`, title: r ? `${r.item.name} : ${r.item.how}` : name, onclick: () => choose(slot, r) }, h("span", { class: "vue-piece" }, r ? picture(g, r) : slot === "outfit" ? bust(g, null) : slot === "shout" ? pow(bank.none.word.text, bank.none.word.style, 6) : icon("prohibit")), h("b", null, tidyText(name)), step && h("span", { class: "reste" }, icon("lock-key"), `${Math.min(step.value, step.goal)}/${step.goal}`));
    tiles.push({ slot, id: r?.item.id ?? null, el }); return el;
  };
  const paint = () => { for (const t of tiles) { const on = (g.profile.gear[t.slot] && owns(g.profile, t.slot, g.profile.gear[t.slot]!) ? g.profile.gear[t.slot] : null) === t.id; t.el.setAttribute("aria-checked", String(on)); } if (!seen) { seen = true; pose("neutre"); } };
  const shelves = SLOTS.map((slot) => { const list = all.filter((r) => r.slot === slot), got = list.filter((r) => owns(g.profile, slot, r.item.id)).length; return h("section", { class: `etagere e-${slot}`, role: "radiogroup", "aria-label": bank.shelves[slot] }, h("h2", null, bank.shelves[slot], h("small", null, `${got} sur ${list.length}`)), h("div", { class: "rangee" }, tile(slot, null), list.map((r) => tile(slot, r)))); });
  const total = all.filter((r) => owns(g.profile, r.slot, r.item.id)).length, page = comicPage([{ el: h("div", { class: "cabine" }, h("img", { class: "lieu", src: place("vestiaire"), alt: "" }), h("i", { class: "rayons" }), h("i", { class: "socle" }), doll), over: h("div", { class: "dessus-cabine" }, air, label) }, { el: h("div", { class: "etageres" }, shelves) }], () => matchMedia("(max-aspect-ratio: 1/1)").matches ? { lines: [[0, 0], [36, 32], [100, 100]], cuts: [[], []] } : { lines: [[0, 0], [100, 100]], cuts: [[[36, 29]]] }, { cls: "vestiaire" });
  const el = h("main", { class: "ecran-vestiaire avec-barre", style: { "--decor": `url(${place("vestiaire")})` } }, topBar(g, { back: { label: "Retour", go: leave }, title: tidyText(bank.title), sub: `${total} récompenses sur ${all.length}` }), h("div", { class: "contenu" }, page.el));
  for (const m of document.querySelectorAll("#messages .message")) m.remove();
  paint(); tell(g.hero.name, bank.intro, "Clique sur une pièce pour l'essayer.");
  const breeze = setInterval(() => { const t = g.gear.trail, c = spot(); if (t && !document.hidden) trail(air, c.x - air.clientWidth * 0.12, c.y - 10, air.clientWidth * 0.075, -air.clientWidth * 0.2, t, 1); }, 170);
  return { el, back: leave, leave: () => { clearInterval(breeze); clearTimeout(calmDown); page.watch.disconnect(); }, key: (e) => {
    const i = tiles.findIndex((t) => t.el === document.activeElement), d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (i >= 0 && d) { const mates = tiles.filter((t) => t.slot === tiles[i]!.slot), k = mates.indexOf(tiles[i]!); mates[(k + d + mates.length) % mates.length]!.el.focus(); return true; }
    if (e.key === "Escape") { leave(); return true; } } };
};
/** Dans un bilan : ce qui vient d'arriver au vestiaire. Un clic, et c'est porté. */
export function giftsOf(g: Game): HTMLElement | null {
  const list = g.gifts; if (!list.length) return null;
  return h("div", { class: "cadeaux" }, h("h3", null, icon("t-shirt"), list.length > 1 ? "Nouveau au vestiaire" : "Une récompense au vestiaire", button("Tout voir", () => void g.go(wardrobeScreen()), { cls: "plat" })), h("div", { class: "rangee" }, list.slice(0, 5).map((r, i) => { const b = h("button", { type: "button", class: "piece", style: { "--i": i }, title: `Porter : ${r.item.name}`, onclick: () => { g.save(wear(g.profile, r.slot, r.item.id)); g.cue("costume"); b.parentElement!.querySelectorAll(`.piece[data-slot="${r.slot}"]`).forEach((x) => x.classList.toggle("portee", x === b)); if (r.slot === "outfit") { const hero = document.querySelector<HTMLImageElement>(".gloire .heros"), f = castFigure(g.hero.id, "héros", "victoire"); if (hero) { hero.src = f.src; hero.style.setProperty("--h", String(f.h)); } } }, "data-slot": r.slot }, h("span", { class: "vue-piece" }, picture(g, r)), h("b", null, tidyText(r.item.name)), h("small", null, "Porter")); return b; })));
}
