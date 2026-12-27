// Page d'essai : les nouveaux gestes, à part du jeu. Rien n'y est gardé, les records du joueur ne bougent pas.
//   npm run essai   construit ./essai.html (jamais publié : le fichier est ignoré par git)

import raw from "virtual:content";
import { validateContent } from "../content/validate.ts";
import { AudioEngine, followFocus } from "../engine/audio/audio-engine.ts";
import { evaluate } from "../engine/math/expr.ts";
import { itemsOf, solve, toEnv } from "../engine/math/solve.ts";
import { configFrom } from "../engine/profile.ts";
import { ProfileStorage } from "../engine/storage.ts";
import { LEVELS } from "../schemas/common.ts";
import type { Level, Mechanic } from "../schemas/common.ts";
import { App } from "../ui/app.ts";
import type { Screen } from "../ui/app.ts";
import { icon } from "../ui/art.ts";
import { h } from "../ui/dom.ts";
import { placeOf } from "../ui/scene.ts";
import { stall } from "../ui/screens/hub.ts";
import { play } from "../ui/screens/play.ts";
import { Tilt } from "../ui/tilt.ts";

const NEW: Mechanic[] = ["rescue","hammer","curling","bridge","lap","pivot","leveler","ride","lift","share","frame","mirror","zoom","glide","mix","beat","flash","pilot","unload","tug","wheel","bag","cube","flip","streak","bet","axle","rain","hoist","grow","swivel","ray","tear"];
/** Tempo au plus fort du jeu. */
const FULL = 1.6;

const { content } = validateContent(raw);
if (!content) throw new Error("contenu invalide");
const storage = new ProfileStorage(content, null), { profile } = storage.load();
const audio = new AudioEngine(content.audio, { music_volume: profile.settings.music_volume, sfx_volume: profile.settings.sfx_volume, muted: false });
followFocus(audio);

/** Le vrai jeu, sauf que ses sorties vers le menu ramènent ici. */
class Trial extends App {
  go(make: () => Screen, opts: { wipe?: boolean } = {}): void {
    super.go(() => { const s = make(); return s.el.classList.contains("hub") && !s.el.classList.contains("essai") ? menu() : s; }, opts);
  }
}
const app = new Trial(content, storage, profile, audio);
const { modes: { training }, difficulties } = content.rules, usual = training.max_mult, starts = difficulties.map((d) => d.start_mult);
let level: Level = "6e", difficulty = "normal", fast = false;

const games = content.microgames.filter((m) => NEW.includes(m.mechanic_type));
const start = (id: string): void => {
  difficulties.forEach((d, i) => { d.start_mult = fast ? FULL : starts[i]!; });
  training.max_mult = fast ? FULL : usual;
  const make = () => play(app, configFrom(app.profile, { mode: "training", target: { kind: "microgame", id }, seed: String(Math.random()), modifiers: [], level, difficulty }), make);
  app.go(make);
};

function pick<T>(options: [T, string][], now: () => T, set: (v: T) => void): HTMLElement {
  const row = h("div", { class: "essai-row" });
  const paint = () => row.replaceChildren(...options.map(([v, label]) => h("button", { type: "button", class: `btn ${now() === v ? "go" : ""}`, "aria-pressed": String(now() === v), onclick: () => { set(v); paint(); } }, h("span", {}, label))));
  paint();
  return row;
}

function menu(): Screen {
  const tilt = h("button", { type: "button", class: "btn", onclick: async () => {
    const on = await app.setTilt(!app.profile.settings.tilt);
    tilt.classList.toggle("go", on);
    tilt.lastElementChild!.textContent = on ? "Pencher le téléphone : oui" : app.t("set.tilt_no");
  } }, icon("telephone-penche"), h("span", {}, "Jouer en penchant le téléphone"));
  tilt.classList.toggle("go", app.profile.settings.tilt);
  return {
    theme: content!.audio.screens.title,
    el: h("main", { class: "screen in-place hub essai" }, h("style", {}, `
      .essai { display: grid; grid-template-rows: auto minmax(0, 1fr) auto; } .essai h1 { justify-self: center; background: #fff; border: 4px solid var(--ink); border-radius: 16px; padding: 6px 22px; margin: 14px; font-size: clamp(1.2rem, 3.4vw, 2.2rem); text-align: center; box-shadow: 0 5px 0 var(--ink); }
      .essai .stalls { display: grid; grid-template-columns: repeat(3, minmax(0, 340px)) !important; justify-content: center; align-content: center; gap: 22px; padding: 14px 20px; } .essai .stall { grid-column: auto !important; }
      .essai-set { display: grid; gap: 8px; justify-items: center; padding: 12px 10px 18px; background: #fffdf5ee; border-top: 4px solid var(--ink); } .essai-row { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; } .essai-set .btn { font-size: 1rem; padding: 6px 14px; min-height: 44px; } .essai-set .art { width: 28px; height: 28px; }
      @media (max-width: 700px) { .essai .stalls { grid-template-columns: repeat(3, minmax(0, 1fr)) !important; gap: 14px; padding: 0 4px; overflow: visible; } .essai .stall .window { height: 22vh !important; } .essai .stall .sign { min-height: 5.4rem; display: grid; place-items: center; padding: 4px; } .essai .stall .sign b { font-size: 1rem; white-space: normal; } .essai .stall .art { width: 60px; height: 60px; } }`),
      placeOf(app, "fair"),
      h("h1", {}, "Page d'essai : tous les nouveaux gestes"),
      h("div", { class: "stalls" }, ...games.map((m) => { const c = app.character(m.character_id), skin = content!.scenes.microgames[m.id]!; const art = "tool" in skin ? skin.tool : "ball" in skin ? skin.ball : "block" in skin ? skin.block : "cible"; return stall({ art: [art], name: m.name, text: `${c.name} · 10 questions`, main: c.archetype_color, accent: c.accent_color, onclick: () => start(m.id) }); })),
      h("div", { class: "essai-set" },
        pick(LEVELS.map((l) => [l, l] as [Level, string]), () => level, (v) => { level = v; }),
        pick(content!.rules.difficulties.map((d) => [d.id, d.label] as [string, string]), () => difficulty, (v) => { difficulty = v; }),
        pick([[false, "Vitesse normale"], [true, "Vitesse maximale"]], () => fast, (v) => { fast = v; }),
        Tilt.possible ? tilt : null)),
  };
}
/** Pour le robot qui joue tout seul : la question en cours et sa réponse. */
const now = () => {
  const id = document.querySelector<HTMLElement>("[data-preset]")?.dataset.preset, p = content.presets.find((x) => x.id === id), m = games.find((g) => g.id === p?.microgame_id);
  if (!m || !p) return null;
  const { params } = p, rule = m.validator_rule;
  return { id, params, view: m.view, game: m.id, mechanic: m.mechanic_type, truth: solve(m, params), order: "over" in rule ? itemsOf(m, params, rule.over).map((x) => x.label) : [] };
};
/** Une formule de la vue, calculée pour cette question. */
const calc = (formula: string, id: string) => { const p = content.presets.find((x) => x.id === id)!, m = games.find((g) => g.id === p.microgame_id)!; return evaluate(formula as never, toEnv(m, p.params)); };
Object.assign(window, { essai: { now, calc, content, games: games.map((g) => ({ id: g.id, mechanic: g.mechanic_type, levels: LEVELS.filter((l) => content.presets.some((p) => p.microgame_id === g.id && p.level === l)) })), start: (id: string, full: boolean, lv: Level = "6e") => { fast = full; level = lv; start(id); } } });
app.go(menu, { wipe: false });
