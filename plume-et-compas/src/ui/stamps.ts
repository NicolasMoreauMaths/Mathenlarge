// Carnet de tampons du défi du jour : un tampon par jour où le défi a été
// relevé, rangés par mois, avec les compteurs et les tampons spéciaux. C'est un
// écran pour l'élève : rien n'en sort. Les règles sont dans le moteur
// (engine/daily.ts) ; dessins, seuil et paliers viennent de daily.json.

import { monthDays, shiftMonth, stampMonths, stampStats } from "../engine/daily.ts";
import type { StampKind } from "../engine/daily.ts";
import { progressOf } from "../engine/progress.ts";
import { app } from "./app.ts";
import { cue } from "./audio.ts";
import { fmt } from "./describe.ts";
import { $, esc, icon, reducedMotion } from "./dom.ts";
import { effets } from "./effets.ts";
import { progressContext, stampSeen, today } from "./meta.ts";

const C = () => app.content;

export const frDate = (date: string, opts: Intl.DateTimeFormatOptions): string => {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(y!, m! - 1, d ?? 1).toLocaleDateString("fr-FR", opts);
};

/** Un tampon n'est jamais posé bien droit : chaque jour a son petit angle, toujours le même. */
function tilt(key: string): number {
  let h = 7;
  for (const c of key) h = (h * 31 + c.charCodeAt(0)) % 997;
  return (h % 19) - 9;
}

/** Le dessin d'un tampon. `ink` : tampon encreur (il prend la couleur de l'encre) ; sinon c'est un cachet de cire. */
function mark(art: string, key: string, cls: string, ink: boolean, attrs = ""): string {
  return `<span class="stamp ${ink ? "ink" : "wax"} ${cls}" style="--tilt:${tilt(key)}deg" ${attrs}>${icon(art)}</span>`;
}
/** Le tampon d'un jour ; `fresh` : il n'a pas encore été vu, il se posera sous les yeux de l'élève. */
export function dayStamp(kind: StampKind, date: string, fresh = false): string {
  return mark(C().daily.stamp.art[kind], date, `k-${kind}${fresh ? " fresh" : ""}`, kind === "done", `data-kind="${kind}"`);
}

/** Le compteur du carnet, pour l'accueil. */
export function stampButton(): string {
  const t = C().ui.stamps, s = stampStats(app.progress.daily, today());
  return `<button type="button" class="btn stamp-btn" data-act="nav" data-arg="stamps" aria-label="${esc(`${t.title} : ${fmt(t.count, { n: s.total })}`)}" title="${esc(t.title)}">` +
    `${mark(C().daily.stamp.art.done, "accueil", "k-done", true)}<b>${s.total}</b><small>${esc(t.short)}</small></button>`;
}

function counters(): string {
  const t = C().ui.stamps, s = stampStats(app.progress.daily, today());
  const one = (n: number, label: string, cls = "") => `<li class="${cls}"><b>${n}</b><span>${esc(fmt(label, { n }))}</span></li>`;
  return `<ul class="stamp-counts">${one(s.total, t.total, "total")}${one(s.streak, t.streak, s.streak > 1 ? "hot" : "")}${one(s.best, t.best)}${one(s.month, t.month)}</ul>`;
}

/** La page d'un mois : une case par jour, du lundi au dimanche. */
function monthPage(month: string): string {
  const t = C().ui.stamps, day = today(), state = app.progress.daily, { first, last } = stampMonths(state, day);
  const heads = ["2024-01-01", "2024-01-02", "2024-01-03", "2024-01-04", "2024-01-05", "2024-01-06", "2024-01-07"]
    .map((d) => `<li class="head" aria-hidden="true">${esc(frDate(d, { weekday: "narrow" }).toUpperCase())}</li>`).join("");
  const cells = monthDays(month).map((d) => {
    if (!d) return `<li class="cell void" aria-hidden="true"></li>`;
    const kind = state.stamps[d], label = `${frDate(d, { weekday: "long", day: "numeric", month: "long" })}${kind ? ` : ${t.kinds[kind]}` : ""}`;
    return `<li class="cell ${d === day ? "today" : ""} ${d > day ? "later" : ""} ${kind ? "has" : ""}" aria-label="${esc(label)}" title="${esc(label)}"><span class="num">${Number(d.slice(8))}</span>` +
      (kind ? dayStamp(kind, d, state.fresh === d) : "") + (d === day ? `<small>${esc(t.today)}</small>` : "") + `</li>`;
  }).join("");
  const nav = (step: number, label: string, off: boolean) =>
    `<button type="button" class="hud-btn" data-act="stampmonth" data-arg="${step}" aria-label="${esc(label)}" title="${esc(label)}" ${off ? "disabled" : ""}>${icon("ui-fleche", step < 0 ? "flip" : "")}</button>`;
  const n = Object.keys(state.stamps).filter((d) => d.startsWith(month)).length;
  return `<section class="stamp-month"><header>${nav(-1, t.prev, month <= first)}<h2>${esc(frDate(`${month}-01`, { month: "long", year: "numeric" }))}<small>${esc(n ? fmt(t.count, { n }) : t.none)}</small></h2>${nav(1, t.next, month >= last)}</header>` +
    `<ol class="stamp-grid">${heads}${cells}</ol>` +
    `<p class="stamp-legend"><span>${dayStamp("done", "legende")}${esc(t.kinds.done)}</span><span>${dayStamp("won", "legende")}${esc(t.kinds.won)}</span><span class="now">${esc(t.today)}</span></p>` +
    `<p class="lead small">${esc(fmt(t.rule, { n: C().daily.stamp.min_good }))}</p></section>`;
}

/** Les tampons spéciaux : chacun est le tampon d'un succès, posé le jour où il a été obtenu. */
function milestones(): string {
  const t = C().ui.stamps, ctx = progressContext();
  const items = C().daily.milestones.map((m) => {
    const a = C().achievements.find((x) => x.id === m.achievement);
    if (!a) return "";
    const date = app.progress.earned[a.id], p = date ? null : progressOf(a.condition, ctx);
    return `<li class="${date ? "got" : "todo"} rank-${a.rank}">${mark(m.stamp, a.id, "special", true)}<div><b>${esc(a.name)}</b><p>${esc(a.description)}</p>` +
      (date ? `<small class="when">${esc(fmt(t.earned, { date: frDate(date, { day: "numeric", month: "long", year: "numeric" }) }))}</small>`
        : p ? `<div class="ach-bar"><span class="meter"><i style="width:${Math.round((p.value / p.target) * 100)}%"></i></span><small>${esc(fmt(C().ui.achievements.progress, { n: p.value, total: p.target }))}</small></div>` : "") +
      `</div></li>`;
  }).join("");
  return `<section class="stamp-miles"><h2>${esc(t.milestones)}</h2><p class="lead small">${esc(t.milestones_lead)}</p><ul>${items}</ul></section>`;
}

/** Le mois affiché : celui qu'on a choisi, ramené entre le premier tampon et aujourd'hui. */
export function shownMonth(): string {
  const { first, last } = stampMonths(app.progress.daily, today()), m = app.stampMonth ?? last;
  return m < first ? first : m > last ? last : m;
}
export function turnMonth(step: number): void {
  app.stampMonth = shiftMonth(shownMonth(), step);
  app.stampMonth = shownMonth();
}

export function stampsScreen(back: string): string {
  const t = C().ui.stamps, state = app.progress.daily, day = today();
  return (
    `<main class="page paper stamps">${back}` +
    `<p class="lead">${esc(t.lead)}</p>` +
    `<div class="stamp-book">${counters()}${monthPage(shownMonth())}${milestones()}</div>` +
    (state.before ? `<p class="lead small">${esc(fmt(t.before, { n: state.before }))}</p>` : "") +
    (state.stamps[day] ? "" : `<p class="stamp-todo"><span>${esc(t.todo)}</span><button type="button" class="btn primary" data-act="nav" data-arg="daily">${icon("card-calendrier")}${esc(t.go)}</button></p>`) +
    `</main>`
  );
}

/** Fin d'une partie du jour : la case du jour, avec son tampon (ou ce qu'il manquait pour l'avoir). */
export function stampNews(date: string, good: number): string {
  const t = C().ui.stamps, state = app.progress.daily, kind = state.stamps[date], s = stampStats(state, today());
  const text = kind ? (app.recap.stamp || state.fresh === date ? t.got[kind] : t.already)
    : date === today() ? fmt(t.missing, { n: Math.max(1, C().daily.stamp.min_good - good) }) : t.old;
  return `<section class="stamp-news ${kind ? "got" : "none"}"><div class="stamp-slot"><small>${esc(frDate(date, { day: "numeric", month: "short" }))}</small>${kind ? dayStamp(kind, date, state.fresh === date) : "<i></i>"}</div>` +
    `<div><b>${esc(text)}</b>` + (s.total ? `<p>${esc(fmt(t.count, { n: s.total }))}${s.streak > 1 ? ` · ${esc(fmt(C().ui.daily.streak, { n: s.streak }))}` : ""}</p>` : "") +
    `<button type="button" class="btn small" data-act="nav" data-arg="stamps">${esc(t.open)}</button></div></section>`;
}

/** Tampon gagné en cours de partie : une annonce, sans arrêter le jeu. Il se posera dans le carnet à la fin. */
export function stampToast(kind: StampKind): void {
  const t = C().ui.stamps, el = document.createElement("div");
  el.className = "toast stamp-toast";
  el.setAttribute("role", "status");
  el.innerHTML = `${dayStamp(kind, "annonce")}<span><small>${esc(t.toast)}</small><b>${esc(t.toast_text)}</b></span>`;
  $("#toasts")!.append(el);
  cue("daily.earned");
  setTimeout(() => el.remove(), 4200);
}

/**
 * Le tampon tout neuf affiché à l'écran se pose : l'outil descend (effets), la marque claque sur le papier.
 * Sans les effets, ou animations réduites, la marque apparaît seule. À appeler après chaque affichage.
 */
export function poseFresh(): void {
  const el = $(".stamp.fresh");
  if (!el || el.dataset.posing) return;
  el.dataset.posing = "1";
  const kind: StampKind = el.dataset.kind === "won" ? "won" : "done";
  stampSeen();
  let struck = false;
  const strike = (): void => {
    if (struck) return;
    struck = true;
    cue(kind === "won" ? "daily.seal" : "daily.stamp");
    if (!el.isConnected) return;
    el.classList.remove("fresh");
    if (!reducedMotion()) { el.classList.add("posed"); el.parentElement?.classList.add("stamped"); }
  };
  if (reducedMotion()) { strike(); return; }
  (el.closest(".stamp-news") ?? el).scrollIntoView({ block: "nearest" });
  void (async () => {
    const fx = effets();
    try {
      await fx?.libre(); // après la scène de fin de partie, jamais par-dessus
      if (fx?.enMarche && el.isConnected) await fx.moment("tampon", el, kind === "won", strike);
      else await new Promise((r) => setTimeout(r, 350));
    } finally { strike(); }
  })();
}
