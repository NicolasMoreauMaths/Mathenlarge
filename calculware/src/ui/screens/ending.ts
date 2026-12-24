import type { EndRecord, Player, RunConfig } from "../../engine/run.ts";
import { canOpen } from "../../engine/capsules.ts";
import { formatNumber } from "../../engine/math/quantity.ts";
import type { App, Screen } from "../app.ts";
import { icon } from "../art.ts";
import { Bust } from "../cast.ts";
import { h } from "../dom.ts";
import { confetti, sceneOf } from "../scene.ts";
import { capsules } from "./capsules.ts";
import { hub } from "./hub.ts";
import { copyButton, squares, triedToday } from "./daily.ts";
import type { Haul } from "./play.ts";

type Result = { end: EndRecord; haul: Haul; players: Player[]; config: RunConfig; who: string; again: () => Screen };

export const ending = (app: App, r: Result): Screen => {
  const { t, content } = app, { end, haul } = r, c = app.character(r.who), relay = end.mode === "relay" && end.outcome === "done";
  // L'essai qui compte montre ses cases ; un essai de plus rappelle le score du jour.
  const mine = end.mode === "daily" ? triedToday(app) : null, counted = end.day !== null && mine?.day === end.day;
  const party = haul.record || end.outcome === "won" || relay || end.flawless || (counted && end.outcome === "done");
  const title = relay ? (end.winner === null ? t("end.draw") : t("end.winner", { name: t(end.winner ? "relay.p2" : "relay.p1") })) : t(`end.${end.outcome}`);
  const total = end.scores[0]!;
  const score = h("strong", { class: "final" }, t("end.score", { n: formatNumber(app.calm ? total : 0) }));
  const home = () => app.go(() => hub(app));
  const win = c.reactions.win_run, line = end.outcome === "won" ? win[total % win.length]! : c.motto;
  const el = h("main", { class: `screen ending ${party ? "party" : ""}`, style: `--main:${c.archetype_color};--accent:${c.accent_color}` }, sceneOf(app, r.who),
    h("section", { class: "poster result" },
      haul.record ? h("div", { class: "ribbon" }, icon("trophee"), t("end.record")) : null,
      h("h1", {}, title),
      relay ? h("div", { class: "versus" }, ...r.players.map((p, i) => h("div", { class: `side p${i} ${end.winner === i ? "best" : ""}` }, h("small", {}, t(i ? "relay.p2" : "relay.p1")), h("b", {}, formatNumber(p.score)), end.winner === i ? icon("couronne") : null)))
        : score,
      counted ? squares(app, mine!) : mine ? h("p", { class: "one-try" }, icon("livre"), h("span", {}, t("daily.off_record", { n: formatNumber(mine.score) }))) : null,
      h("ul", { class: "facts" }, h("li", {}, icon("manette"), t("end.rounds", { n: end.rounds })), relay ? null : h("li", {}, icon("flamme"), t("end.streak", { n: haul.bestStreak })), h("li", { class: "won" }, icon("jeton"), t("end.tokens", { n: haul.tokens }))),
      haul.unlocked.length ? h("div", { class: "unlocked" }, h("small", {}, t("end.unlocked")), ...haul.unlocked.map((a) => h("span", { class: "medal-chip" }, icon("medaille"), a.name))) : null,
      h("div", { class: "row" }, counted ? copyButton(app, mine!) : null, app.button(t(counted ? "daily.replay" : "end.again"), () => app.go(r.again), { cls: counted ? "" : "go", art: "recommencer", focus: true }),
        canOpen(content, app.profile) ? app.button(t("end.capsule"), () => app.go(() => capsules(app)), { cls: "gold", art: "ticket" }) : null,
        app.button(t("end.menu"), home, { cls: "quiet" }))),
    h("aside", { class: "ending-who" }, h("p", { class: "bubble on" }, line), new Bust(r.who, content.scenes, end.outcome === "won" || haul.record ? "triomphe" : end.outcome === "lost" ? "rate" : "joie").el));
  let frame = 0;
  return {
    el, back: home, theme: content.audio.screens.title,
    shown: () => {
      if (haul.record) app.cue("record");
      if (party) confetti(app, el);
      if (app.calm || relay) { score.textContent = t("end.score", { n: formatNumber(total) }); return; }
      const start = performance.now();
      const run = (now: number) => { const k = Math.min(1, Math.max(0, now - start) / 900); score.textContent = t("end.score", { n: formatNumber(Math.round(total * (1 - (1 - k) ** 3))) }); if (k < 1) frame = requestAnimationFrame(run); };
      frame = requestAnimationFrame(run);
    },
    destroy: () => cancelAnimationFrame(frame),
  };
};
