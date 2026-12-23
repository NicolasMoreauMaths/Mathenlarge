// L'écran titre : quatre dossiers sous une lampe de bureau.
import { audio, closeSheets, content, game, setBaseMusic, T } from "../app.ts";
import { $, fill, h, svg } from "../dom.ts";
import { icon } from "../icons.ts";
import { confirmReplay, openAchievements, openHelp, openSettings } from "./menus.ts";
import { leavePlay, openCase } from "./play.ts";

/** Le numéro du dossier, dont le zéro est barré par un fil rouge tendu entre deux punaises */
const EMBLEM = `<svg viewBox="0 0 520 200"><text x="260" y="168" text-anchor="middle" class="digits">404</text>
  <path d="M34 150C150 168 330 62 486 44" class="thread-shadow"/><path d="M34 146C150 164 330 58 486 40" class="thread"/>
  <g class="pin"><circle cx="34" cy="146" r="11"/><circle cx="31" cy="142" r="3.500" class="shine"/></g><g class="pin"><circle cx="486" cy="40" r="11"/><circle cx="483" cy="36" r="3.500" class="shine"/></g></svg>`;

export function showTitle(): void {
  closeSheets(); leavePlay(); document.body.dataset.screen = "title"; setBaseMusic("title"); audio.setAmbience([]);
  const won = game.progress.unlocked.length;
  fill($("title"),
    h("header", { class: "title-head" }, h("h1", { "aria-label": T("page.title") }, h("span", { class: "dossier" }, T("title.dossier")), svg(EMBLEM, "emblem"), h("span", { class: "word" }, T("title.word"))), h("p", { class: "tagline" }, T("title.tagline"))),
    h("h2", { class: "sr" }, T("title.cases")),
    h("ul", { class: "folders" }, game.overview().map(({ case: c, best_rank, status }, i) => h("li", { class: "folder", style: `--i:${i}` },
      h("div", { class: "tab" }, h("b", {}, c.level_label), h("span", { class: "stars", role: "img", "aria-label": T("title.stars", { n: c.stars }) }, [1, 2, 3, 4].map((n) => icon("star", n <= c.stars ? "on" : "")))),
      h("div", { class: "leaf" }, h("h3", {}, c.title), h("p", {}, c.synopsis), h("ul", { class: "chips" }, c.notions.map((n) => h("li", {}, n))),
        h("div", { class: "folder-foot" }, h("button", { type: "button", class: "btn", onclick: () => openCase(c.id) }, T(status === "new" ? "title.start" : status === "open" ? "title.resume" : "title.review")), status === "closed" && h("button", { type: "button", class: "btn ghostly inked", onclick: () => confirmReplay(c.id) }, T("title.replay")))),
      best_rank && h("div", { class: "stamp rank-" + best_rank, role: "img", "aria-label": T("title.best_rank", { rank: best_rank }) }, best_rank)))),
    h("nav", { class: "title-nav" }, h("a", { class: "btn small ghostly", href: T("page.site_url"), target: "_top" }, icon("back"), T("page.site_name")), h("button", { type: "button", class: "btn small ghostly", onclick: openHelp }, icon("help"), T("title.help")), h("button", { type: "button", class: "btn small ghostly", onclick: openAchievements }, icon("trophy"), T("title.achievements"), h("small", {}, `${won}/${content.achievements.length}`)), h("button", { type: "button", class: "btn small ghostly", onclick: openSettings }, icon("gear"), T("title.settings"))));
}
