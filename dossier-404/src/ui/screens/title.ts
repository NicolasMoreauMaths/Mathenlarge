// L'écran titre : les dossiers de chaque niveau, sous une lampe de bureau.
import { audio, closeSheets, content, game, setBaseMusic, T } from "../app.ts";
import { $, fill, h, svg } from "../dom.ts";
import { icon } from "../icons.ts";
import type { IconName } from "../icons.ts";
import { souvenirUrl } from "../images.ts";
import { confirmReplay, openAchievements, openHelp, openSettings } from "./menus.ts";
import { openPages, pagesLeft } from "./mystery.ts";
import { openOffice } from "./office.ts";
import { leavePlay, openCase } from "./play.ts";

/** Le numéro du dossier, dont le zéro est barré par un fil rouge tendu entre deux punaises */
const EMBLEM = `<svg viewBox="0 0 520 200"><text x="260" y="168" text-anchor="middle" class="digits">404</text>
  <path d="M34 150C150 168 330 62 486 44" class="thread-shadow"/><path d="M34 146C150 164 330 58 486 40" class="thread"/>
  <g class="pin"><circle cx="34" cy="146" r="11"/><circle cx="31" cy="142" r="3.500" class="shine"/></g><g class="pin"><circle cx="486" cy="40" r="11"/><circle cx="483" cy="36" r="3.500" class="shine"/></g></svg>`;

type Entry = ReturnType<typeof game.overview>[number];
const go = (e: Entry) => T(e.status === "new" ? "title.start" : e.status === "open" ? "title.resume" : "title.review");
const stamp = (e: Entry) => e.best_rank && h("span", { class: "stamp rank-" + e.best_rank, role: "img", "aria-label": T("title.best_rank", { rank: e.best_rank }) }, e.best_rank);
/** Reste-t-il une page du dossier 404 à trouver dans cette enquête ? */
const pageMark = (e: Entry) => { const label = T(e.page === "found" ? "title.page_found" : "title.page_hidden"); return e.page !== "none" && h("span", { class: "page-mark " + e.page, role: "img", "aria-label": label, title: label }, icon("page")); };
/** Chaque affaire est illustrée par le souvenir qu'elle laissera dans le bureau */
const picture = (e: Entry) => h("img", { src: souvenirUrl(content.career.office.souvenirs.find((s) => s.case_id === e.case.id)!), alt: "", loading: "lazy" });

const bigFolder = (e: Entry, i: number) => h("article", { class: "folder", style: `--i:${i}` },
  h("div", { class: "tab" }, h("b", {}, e.case.level_label), h("span", { class: "stars", role: "img", "aria-label": T("title.stars", { n: e.case.stars }) }, [1, 2, 3, 4].map((n) => icon("star", n <= e.case.stars ? "on" : ""))), pageMark(e)),
  h("div", { class: "leaf" }, h("p", { class: "length" }, T("title.big_time")), h("h3", {}, e.case.title), h("p", {}, e.case.synopsis), h("ul", { class: "chips" }, e.case.notions.map((n) => h("li", {}, n))),
    h("div", { class: "folder-foot" }, h("button", { type: "button", class: "btn", onclick: () => openCase(e.case.id) }, go(e)), e.status === "closed" && h("button", { type: "button", class: "btn ghostly inked", onclick: () => confirmReplay(e.case.id) }, T("title.replay")))),
  stamp(e));
const slip = (e: Entry) => h("li", {}, h("button", { type: "button", class: "slip " + e.status, onclick: () => openCase(e.case.id) }, picture(e), h("span", { class: "slip-text" }, h("b", {}, e.case.title), h("small", {}, e.case.notions.join(", ")), e.status === "open" && h("em", {}, go(e))), pageMark(e), stamp(e)));
const plaque = (name: string, i: IconName, title: string, text: string, run: () => void, ...more: (Node | false | null)[]) => h("li", {}, h("button", { type: "button", class: "plaque " + name, onclick: run }, h("span", { class: "medal" }, icon(i)), h("span", { class: "plaque-text" }, h("b", {}, title), h("small", {}, text)), more));

export function showTitle(): void {
  closeSheets(); leavePlay(); document.body.dataset.screen = "title"; setBaseMusic("title"); audio.setAmbience([]);
  const all = game.overview(), won = game.progress.unlocked.length, { rank, points, next } = game.standing(), found = game.pages().length, total = content.mystery.pages.length, last = all.find((e) => e.case.id === content.mystery.final_case_id)!;
  const big = all.filter((e) => e.case.format === "big"), levels = big.map((e) => e.case.level_label), special = all.filter((e) => e.case.format === "special");
  const shown = levels.find((l) => l === game.progress.level) ?? levels[0]!;
  // Sur PC, les niveaux sont côte à côte ; sur téléphone, on en choisit un
  const columns = big.map((e, i) => h("section", { class: "level", "data-level": e.case.level_label, "aria-label": e.case.level_label, "data-shown": String(e.case.level_label === shown) }, bigFolder(e, i),
    h("div", { class: "small-cases" }, h("h3", {}, T("title.small"), h("small", {}, T("title.small_time"))), h("ul", {}, all.filter((x) => x.case.format === "small" && x.case.level_label === e.case.level_label).map(slip)))));
  const chips = levels.map((label) => h("button", { type: "button", "aria-pressed": String(label === shown), onclick: () => { game.chooseLevel(label); for (const c of chips) c.setAttribute("aria-pressed", String(c.textContent === label)); for (const c of columns) c.dataset.shown = String(c.dataset.level === label); } }, label));
  fill($("title"),
    h("header", { class: "title-head" }, h("h1", { "aria-label": T("page.title") }, h("span", { class: "dossier" }, T("title.dossier")), svg(EMBLEM, "emblem"), h("span", { class: "word" }, T("title.word"))), h("p", { class: "tagline" }, T("title.tagline"))),
    h("ul", { class: "plaques" },
      special.map((e) => plaque("special", "gift", e.case.title, `${T("title.special")} · ${T("title.all_levels", { level: e.case.level_label })}`, () => openCase(e.case.id), picture(e), pageMark(e), stamp(e))),
      plaque("mystery" + (!last.locked && last.status === "new" ? " ready" : ""), "page", T("mystery.title"), `${T("mystery.count", { n: found, total })} · ${pagesLeft()}`, () => openPages(() => openCase(last.case.id)), stamp(last)),
      plaque("office", "desk", T("title.office"), `${rank.name} · ${T("career.points", { n: points })}`, () => openOffice(), next && h("progress", { max: next.points - rank.points, value: points - rank.points, "aria-label": next.name }))),
    h("h2", { class: "sr" }, T("title.cases")),
    h("div", { class: "level-pick", role: "group", "aria-label": T("title.levels") }, chips),
    h("div", { class: "levels" }, columns),
    h("nav", { class: "title-nav" }, h("a", { class: "btn small ghostly", href: T("page.site_url"), target: "_top" }, icon("back"), T("page.site_name")), h("button", { type: "button", class: "btn small ghostly", onclick: openHelp }, icon("help"), T("title.help")), h("button", { type: "button", class: "btn small ghostly", onclick: openAchievements }, icon("trophy"), T("title.achievements"), h("small", {}, `${won}/${content.achievements.length}`)), h("button", { type: "button", class: "btn small ghostly", onclick: openSettings }, icon("gear"), T("title.settings"))));
}
