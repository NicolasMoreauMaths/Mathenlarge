import type { EndRecord, Player, RunConfig } from "../../engine/run.ts";
import { canOpen } from "../../engine/capsules.ts";
import { beatenCharacters, openDifficulties } from "../../engine/progress.ts";
import { formatNumber } from "../../engine/math/quantity.ts";
import type { App, Screen } from "../app.ts";
import { icon } from "../art.ts";
import { h } from "../dom.ts";
import { confetti, sceneOf } from "../scene.ts";
import { capsules } from "./capsules.ts";
import { hub } from "./hub.ts";
import { avatarPic } from "../avatar.ts";
import { bookButton, copyButton, squares, stampLine, triedToday } from "./daily.ts";
import type { Haul } from "./play.ts";
import { freeSetup, setup } from "./setup.ts";
import { trinket } from "../trinket.ts";

type Result = { end: EndRecord; haul: Haul; players: Player[]; config: RunConfig; who: string; again: () => Screen };

export const ending = (app: App, r: Result): Screen => {
  const { t, content } = app, { end, haul } = r, c = app.character(r.who), relay = end.mode === "relay" && end.outcome === "done";
  // L'essai qui compte montre ses cases ; un essai de plus rappelle le score du jour.
  const mine = end.mode === "daily" ? triedToday(app) : null, counted = end.day !== null && mine?.day === end.day;
  const party = haul.record || haul.gold !== null || end.outcome === "won" || relay || end.flawless || (counted && end.outcome === "done");
  const title = relay ? (end.winner === null ? t("end.draw") : t("end.winner", { name: t(end.winner ? "relay.p2" : "relay.p1") })) : t(`end.${end.outcome}`);
  const total = end.scores[0]!;
  // Un boss battu ouvre des portes : son trophée, la difficulté suivante, et la toute première fois, le jeu libre.
  const prize = haul.trophy ? content.collectibles.find((x) => x.id === haul.trophy)! : null, { difficulties } = content.rules;
  const harder = end.outcome === "won" && end.target.kind === "character" ? difficulties[difficulties.findIndex((d) => d.id === end.difficulty) + 1] ?? null : null;
  const opened = harder !== null && prize?.won_by?.difficulty === end.difficulty && openDifficulties(content, app.profile, r.who).includes(harder.id);
  const freeNow = prize !== null && beatenCharacters(content, app.profile).length === 1 && end.difficulty === difficulties[0]!.id;
  const medals = content.rules.mastery.map((m) => ({ m, n: haul.medals.filter((x) => x === m.id).length })).filter((x) => x.n);
  const score = h("strong", { class: "final" }, t("end.score", { n: formatNumber(app.calm ? total : 0) }));
  const home = () => app.go(() => hub(app));
  const win = c.reactions.win_run, line = end.outcome === "won" ? win[total % win.length]! : c.motto;
  const el = h("main", { class: `screen ending ${party ? "party" : ""}`, style: `--main:${c.archetype_color};--accent:${c.accent_color}` }, sceneOf(app, r.who),
    h("section", { class: "poster result" },
      haul.record ? h("div", { class: "ribbon" }, icon("trophee"), t("end.record")) : null,
      h("div", { class: "result-body" },
        h("h1", {}, title),
        relay ? h("div", { class: "versus" }, ...r.players.map((p, i) => h("div", { class: `side p${i} ${end.winner === i ? "best" : ""}` }, h("small", {}, t(i ? "relay.p2" : "relay.p1")), h("b", {}, formatNumber(p.score)), end.winner === i ? icon("couronne") : null)))
          : score,
        counted ? squares(app, mine!) : mine ? h("p", { class: "one-try" }, icon("livre"), h("span", {}, t("daily.off_record", { n: formatNumber(mine.score) }))) : null,
        counted ? h("div", { class: "stamp-row" }, stampLine(app, mine!), bookButton(app)) : null,
        h("ul", { class: "facts" }, h("li", {}, icon("manette"), t("end.rounds", { n: end.rounds })), relay ? null : h("li", {}, icon("flamme"), t("end.streak", { n: haul.bestStreak })), h("li", { class: "won" }, icon("jeton"), t("end.tokens", { n: haul.tokens }))),
        prize ? h("div", { class: "won-prize" }, h("div", { class: "vitrine" }, trinket(prize)), h("div", {}, h("small", {}, t("end.trophy")), h("b", {}, prize.name), opened ? h("span", {}, icon(content.scenes.difficulties[harder!.id]!), `${t("end.harder_text")} : ${harder!.label}`) : null)) : null,
        haul.gold ? h("div", { class: "gold-won" }, h("div", { class: "gold-pic" }, app.bust(haul.gold, "triomphe").el), h("div", {}, h("b", {}, t("gold.won", { name: app.character(haul.gold).name })), h("span", {}, t("gold.won_text", { n: content.rules.gold.tokens })))) : null,
        freeNow ? h("div", { class: "free-now" }, icon(content.scenes.menu.free), h("div", {}, h("b", {}, t("end.free_open")), h("span", {}, t("end.free_open_text")))) : null,
        medals.length ? h("div", { class: "medal-row" }, h("small", {}, t("end.medals")), ...medals.map(({ m, n }) => h("span", {}, icon(content.scenes.medals[m.id]!, "", m.label), `× ${n}`))) : null,
        haul.avatars.length ? h("div", { class: "new-face" }, h("small", {}, t("end.avatar")), ...haul.avatars.map((a) => h("span", {}, avatarPic(app, a), a.name))) : null,
        haul.unlocked.length ? h("div", { class: "unlocked" }, h("small", {}, t("end.unlocked")), ...haul.unlocked.map((a) => h("span", { class: "medal-chip" }, icon("medaille"), a.name))) : null,
      ),
      // Les boutons restent toujours visibles, même quand il y a beaucoup à fêter.
      h("div", { class: "row result-foot" }, counted ? copyButton(app, mine!) : null, app.button(t(counted ? "daily.replay" : "end.again"), () => app.go(r.again), { cls: counted ? "" : "go", art: "recommencer", focus: true }),
        harder ? app.button(t("end.harder", { name: harder.label }), () => app.go(() => setup(app, { mode: "story", target: end.target, difficulty: harder.id }, () => hub(app))), { cls: "hot", art: content.scenes.difficulties[harder.id] }) : null,
        freeNow ? app.button(t("end.free_play"), () => app.go(() => freeSetup(app)), { cls: "gold", art: content.scenes.menu.free }) : null,
        canOpen(content, app.profile) ? app.button(t("end.capsule"), () => app.go(() => capsules(app)), { cls: "gold", art: "ticket" }) : null,
        app.button(t("end.menu"), home, { cls: "quiet" }))),
    h("aside", { class: "ending-who" }, h("p", { class: "bubble on" }, line), app.bust(r.who, end.outcome === "won" || haul.record ? "triomphe" : end.outcome === "lost" ? "rate" : "joie").el));
  let frame = 0, thud: ReturnType<typeof setTimeout> | undefined;
  return {
    el, back: home, theme: content.audio.screens.title,
    shown: () => {
      if (haul.record) app.cue("record");
      if (counted && el.querySelector(".seal")) thud = setTimeout(() => app.cue("box_land"), app.calm ? 0 : 1050);
      if (party) confetti(app, el);
      if (app.calm || relay) { score.textContent = t("end.score", { n: formatNumber(total) }); return; }
      const start = performance.now();
      const run = (now: number) => { const k = Math.min(1, Math.max(0, now - start) / 900); score.textContent = t("end.score", { n: formatNumber(Math.round(total * (1 - (1 - k) ** 3))) }); if (k < 1) frame = requestAnimationFrame(run); };
      frame = requestAnimationFrame(run);
    },
    destroy: () => { cancelAnimationFrame(frame); clearTimeout(thud); },
  };
};
