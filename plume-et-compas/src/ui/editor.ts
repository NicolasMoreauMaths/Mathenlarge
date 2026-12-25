// Banques d'exercices dans le navigateur : voir ce qui est installé, importer
// un fichier CSV ou JSON, écrire un exercice, l'essayer, exporter. Tout passe
// par la même vérification que les banques livrées (content/validate.ts).

import { assignIds, bankToJson, csvToExercises, exercisesToCsv } from "../engine/bank/io.ts";
import type { Issue } from "../content/types.ts";
import { validateBank } from "../content/validate.ts";
import { EXPRESSION_FORMS, NUMERIC_FORMS } from "../schemas/math-bank.ts";
import type { BankFile, Exercise } from "../schemas/math-bank.ts";
import { app, bankTemplate, builtin, loadContent } from "./app.ts";
import { $, download, esc, icon } from "./dom.ts";
import { answerHtml, mathText } from "./mathview.ts";
import { openQuiz } from "./quizview.ts";
import { store } from "./store.ts";
import type { CustomBank } from "./store.ts";

type Draft = Record<string, string>;
type Pending = { file: string; data: BankFile | null; issues: Issue[]; problems: string[]; count: number };

const OWN_FILE = "mes-exercices.json";
const ed = {
  tab: "list" as "list" | "import" | "write",
  pending: null as Pending | null,
  draft: null as Draft | null,
  editing: null as string | null, // identifiant de l'exercice en cours de modification
  issues: [] as Issue[],
  notice: "",
};

const FORM_LABELS: Record<string, string> = {
  any: "indifférente", integer: "nombre entier", decimal: "écriture décimale", fraction: "fraction", irreducible: "fraction irréductible",
  expanded: "développée et réduite", factored: "factorisée",
};
const TYPE_LABELS: Record<string, string> = { qcm: "QCM", numeric: "Nombre à saisir", expression: "Expression littérale", figure: "Réponse sur la figure" };

const builtinIds = (): Set<string> => new Set(builtin.banks.flatMap((b) => ((b.data as BankFile).exercises ?? []).map((e) => e.id)));
const themes = (): string[] => app.content.rules.themes.map((t) => t.id);
const slug = (s: string): string => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "banque";

function saveBanks(banks: CustomBank[]): void {
  store.saveBanks(banks);
  loadContent();
}

function emptyDraft(): Draft {
  return {
    theme: themes()[0] ?? "", level: app.profile.level ?? app.content.rules.levels[0]!.id, difficulty: "2", type: "numeric", prompt: "", choices: "", answer: "",
    tolerance: "", unit: "", answer_form: "any", hint: "", solution_steps: "", tags: "", extra: "",
  };
}

function draftToExercise(d: Draft, id: string): Record<string, unknown> {
  const lines = (s: string) => s.split("\n").map((x) => x.trim()).filter(Boolean);
  const ex: Record<string, unknown> = {
    id, theme: d.theme, level: d.level, difficulty: Number(d.difficulty), type: d.type, prompt: d.prompt!.trim(),
    answer: d.type === "numeric" && /^-?\d+([.,]\d+)?$/.test(d.answer!.trim()) ? Number(d.answer!.trim().replace(",", ".")) : d.answer!.trim(),
    hint: d.hint!.trim(), solution_steps: lines(d.solution_steps!),
    tags: d.tags!.split(/[,;]/).map((t) => t.trim()).filter(Boolean).map(slug),
  };
  if (d.type === "qcm") ex.choices = lines(d.choices!);
  if (d.type === "numeric" && d.tolerance!.trim()) ex.tolerance = Number(d.tolerance!.trim().replace(",", "."));
  // tableaux et figures ne s'écrivent pas ici : on garde ceux de l'exercice importé
  if (d.extra) Object.assign(ex, JSON.parse(d.extra));
  if (d.type !== "qcm" && d.unit!.trim()) ex.unit = d.unit!.trim();
  if (d.type !== "qcm" && d.answer_form && d.answer_form !== "any") ex.answer_form = d.answer_form;
  return ex;
}

function exerciseToDraft(ex: Exercise): Draft {
  return {
    theme: ex.theme, level: ex.level, difficulty: String(ex.difficulty), type: ex.type, prompt: ex.prompt, choices: (ex.choices ?? []).join("\n"),
    answer: String(ex.answer).replace(".", ex.type === "numeric" ? "," : "."), tolerance: ex.tolerance !== undefined ? String(ex.tolerance).replace(".", ",") : "",
    unit: ex.unit ?? "", answer_form: ex.answer_form ?? "any", hint: ex.hint, solution_steps: ex.solution_steps.join("\n"), tags: ex.tags.join(", "),
    extra: JSON.stringify({ table: ex.table, solution_table: ex.solution_table, figure: ex.figure, accept: ex.accept }),
  };
}

function ownBank(banks: CustomBank[]): BankFile {
  const found = banks.find((b) => b.file === OWN_FILE);
  return found ? (found.data as BankFile) : { version: 1, bank: { id: "mes-exercices", title: "Mes exercices" }, exercises: [] };
}

function checkDraft(): { ex: Exercise | null; issues: Issue[] } {
  const banks = store.banks();
  const own = ownBank(banks);
  const taken = new Set([...builtinIds(), ...banks.flatMap((b) => ((b.data as BankFile).exercises ?? []).map((e) => e.id))]);
  let id = ed.editing;
  if (!id) {
    const tmp = [{ id: "", theme: ed.draft!.theme, level: ed.draft!.level }] as Record<string, unknown>[];
    assignIds(tmp, taken, `perso-${ed.draft!.theme}-${ed.draft!.level}`);
    id = String(tmp[0]!.id);
  }
  const raw = draftToExercise(ed.draft!, id);
  const { bank, issues } = validateBank({ version: 1, bank: own.bank, exercises: [raw] }, OWN_FILE, { themes: themes() });
  return { ex: bank && !issues.some((i) => i.level === "error") ? bank.exercises[0]! : null, issues };
}

// ── Affichage ─────────────────────────────────────────────────────────────

function issuesHtml(issues: Issue[], problems: string[] = []): string {
  if (!issues.length && !problems.length) return "";
  const li = (cls: string, where: string, msg: string) => `<li class="${cls}"><b>${esc(where)}</b> ${esc(msg)}</li>`;
  return `<ul class="issues">${problems.map((p) => li("warning", "fichier", p)).join("")}${issues.slice(0, 40).map((i) => li(i.level, i.where, i.message)).join("")}${issues.length > 40 ? `<li>… et ${issues.length - 40} autre(s)</li>` : ""}</ul>`;
}

function listTab(): string {
  const { rules } = app.content;
  const custom = store.banks();
  const base = builtin.banks.flatMap((b) => (b.data as BankFile).exercises);
  const count = (theme: string, level: string) => base.filter((e) => e.theme === theme && e.level === level).length;
  const table =
    `<div class="table-wrap"><table class="coverage"><thead><tr><th>Thème</th>${rules.levels.map((l) => `<th>${esc(l.label)}</th>`).join("")}</tr></thead><tbody>` +
    rules.themes.map((t) => `<tr><th style="--theme:${t.color}">${icon(t.icon)}${esc(t.short)}</th>${rules.levels.map((l) => `<td>${count(t.id, l.id)}</td>`).join("")}</tr>`).join("") +
    `</tbody></table></div>`;
  const mine = custom.map((b, i) => {
    const data = b.data as BankFile;
    return `<section class="bank ${b.enabled ? "" : "off"}"><header><div><b>${esc(data.bank?.title ?? b.file)}</b><small>${data.exercises?.length ?? 0} exercice(s) · ${b.enabled ? "utilisée en jeu" : "désactivée"}</small></div>` +
      `<button type="button" class="btn small" data-act="bk-toggle" data-arg="${i}">${b.enabled ? "Désactiver" : "Activer"}</button></header>` +
      `<details><summary>Voir les exercices</summary><ul class="ex-list">${(data.exercises ?? []).map((ex) =>
        `<li><span>${mathText(ex.prompt)} <em>→ ${answerHtml(ex.answer, ex.type)}</em></span><span class="row">` +
        `<button type="button" class="btn small ghost" data-act="bk-try" data-arg="${i}:${esc(ex.id)}">Essayer</button>` +
        (b.file === OWN_FILE ? `<button type="button" class="btn small ghost" data-act="bk-edit" data-arg="${esc(ex.id)}">Modifier</button><button type="button" class="btn small ghost" data-act="bk-delex" data-arg="${esc(ex.id)}">Supprimer</button>` : "") +
        `</span></li>`).join("")}</ul></details>` +
      `<div class="row"><button type="button" class="btn small ghost" data-act="bk-json" data-arg="${i}">Exporter en JSON</button><button type="button" class="btn small ghost" data-act="bk-csv" data-arg="${i}">Exporter en CSV</button>` +
      `<button type="button" class="btn small ghost" data-act="bk-del" data-arg="${i}">Supprimer la banque</button></div></section>`;
  }).join("");
  return (
    `<h2>Banques livrées avec le jeu</h2><p class="lead small">${base.length} exercices, vérifiés automatiquement. Nombre d'exercices par thème et par niveau :</p>${table}` +
    `<h2>Mes banques</h2>` +
    (app.customIssues.length ? `<p class="why">Une banque ajoutée pose problème : elle n'est pas utilisée en jeu.</p>${issuesHtml(app.customIssues)}` : "") +
    (mine || `<p class="lead small">Aucune banque ajoutée pour l'instant. Importe un fichier ou écris un exercice : il sera posé en jeu sur les cartes du même thème et du même niveau.</p>`) +
    (custom.length ? `<label class="check"><input type="checkbox" data-act="bk-prefer" ${app.profile.preferCustom ? "checked" : ""}> Poser plus souvent mes exercices que ceux du jeu</label>` : "") +
    `<p class="lead small">Les banques ajoutées restent dans ce navigateur. Pour les partager, exporte-les et fais-les importer sur les autres appareils, ou dépose le fichier JSON dans <code>src/data/math-bank/</code> avant de reconstruire le jeu.</p>`
  );
}

function importTab(): string {
  const p = ed.pending;
  const errors = p?.issues.filter((i) => i.level === "error").length ?? 0;
  return (
    `<h2>Importer une banque</h2><p class="lead small">Fichier CSV (tableur, séparateur « ; ») ou JSON. Chaque exercice est vérifié : réponse lisible, bonne réponse présente dans les propositions, niveau et thème connus…</p>` +
    `<div class="row"><button type="button" class="btn small" data-act="bk-tpl-csv">${icon("card-copie")}Modèle CSV</button><button type="button" class="btn small" data-act="bk-tpl-json">${icon("card-copie")}Modèle JSON</button></div>` +
    `<label class="file"><span class="btn primary">${icon("ui-deck")}Choisir un fichier</span><input type="file" id="bank-file" accept=".csv,.json,.txt,text/csv,application/json"></label>` +
    (p
      ? `<section class="bank"><header><div><b>${esc(p.file)}</b><small>${p.count} exercice(s) lus · ${errors} erreur(s) · ${p.issues.length - errors} avertissement(s)</small></div></header>` +
        issuesHtml(p.issues, p.problems) +
        (p.data && errors === 0
          ? `<p class="ok">${icon("ui-ok")}Tout est en ordre.</p><button type="button" class="btn primary wide" data-act="bk-add">Ajouter cette banque au jeu</button>`
          : `<p class="why">Corrige le fichier puis importe-le à nouveau : rien n'a été ajouté.</p>`) +
        `</section>`
      : "")
  );
}

function writeTab(): string {
  const d = (ed.draft ??= emptyDraft());
  const { rules } = app.content;
  const opt = (v: string, label: string, cur: string) => `<option value="${esc(v)}" ${v === cur ? "selected" : ""}>${esc(label)}</option>`;
  const field = (name: string, label: string, control: string, help = "") => `<label class="f f-${name}"><span>${label}</span>${control}${help ? `<small>${help}</small>` : ""}</label>`;
  const text = (name: string, rows: number, ph = "") => `<textarea name="${name}" rows="${rows}" placeholder="${esc(ph)}">${esc(d[name] ?? "")}</textarea>`;
  const input = (name: string, ph = "") => `<input name="${name}" type="text" value="${esc(d[name] ?? "")}" placeholder="${esc(ph)}" autocomplete="off" autocapitalize="off" spellcheck="false">`;
  const forms = d.type === "numeric" ? NUMERIC_FORMS : d.type === "expression" ? EXPRESSION_FORMS : [];
  return (
    `<h2>${ed.editing ? "Modifier l'exercice" : "Écrire un exercice"}</h2>` +
    `<p class="lead small">Les maths s'écrivent entre deux <code>$</code> : <code>$3/4 + 5/6$</code>, <code>$x^2$</code>, <code>$sqrt(49)$</code>, <code>$3 * 4$</code>, <code>$12 : 4$</code>.</p>` +
    `<form class="ex-form" onsubmit="return false">` +
    `<div class="f-row">${field("theme", "Thème", `<select name="theme">${rules.themes.map((t) => opt(t.id, t.label, d.theme!)).join("")}</select>`)}` +
    `${field("level", "Niveau", `<select name="level">${rules.levels.map((l) => opt(l.id, l.label, d.level!)).join("")}</select>`)}</div>` +
    `<div class="f-row">${field("type", "Type", `<select name="type" data-rerender>${Object.entries(TYPE_LABELS).filter(([k]) => k !== "figure" || d.type === "figure").map(([k, v]) => opt(k, v, d.type!)).join("")}</select>`)}` +
    `${field("difficulty", "Difficulté", `<select name="difficulty">${[1, 2, 3, 4, 5].map((n) => opt(String(n), `${n} ${"●".repeat(n)}`, d.difficulty!)).join("")}</select>`)}</div>` +
    field("prompt", "Énoncé", text("prompt", 3, "Calcule : $3/4 + 1/8$")) +
    (d.type === "qcm" ? field("choices", "Propositions (une par ligne, 2 à 6)", text("choices", 4, "$7/8$\n$4/12$\n$1/2$\n$4/8$")) : "") +
    field("answer", d.type === "qcm" ? "Bonne réponse (recopie exactement la proposition)" : "Réponse", input("answer", d.type === "expression" ? "3x + 6" : d.type === "qcm" ? "$7/8$" : "7/8")) +
    (d.type !== "qcm"
      ? `<div class="f-row">${field("answer_form", "Forme attendue", `<select name="answer_form">${forms.map((f) => opt(f, FORM_LABELS[f] ?? f, d.answer_form!)).join("")}</select>`)}` +
        `${field("unit", "Unité (facultatif)", input("unit", "cm"))}</div>` +
        (d.type === "numeric" ? field("tolerance", "Écart accepté (facultatif)", input("tolerance", "0,1"), "Pour une valeur approchée.") : "")
      : "") +
    field("hint", "Indice (visible avant de répondre)", text("hint", 2, "Mets les fractions au même dénominateur.")) +
    field("solution_steps", "Correction : une étape par ligne (1 à 6)", text("solution_steps", 3, "$3/4 = 6/8$\n$6/8 + 1/8 = 7/8$")) +
    field("tags", "Étiquettes (facultatif, séparées par des virgules)", input("tags", "addition, denominateurs")) +
    `</form>` +
    `<section class="preview"><small>Aperçu</small><p class="q-prompt" id="pv-prompt">${d.prompt ? mathText(d.prompt) : "…"}</p><p id="pv-answer">${d.answer ? `Réponse : <b>${answerHtml(d.answer, d.type!)}</b>` : ""}</p></section>` +
    issuesHtml(ed.issues) +
    `<div class="row sticky"><button type="button" class="btn" data-act="ed-try">${icon("ui-indice")}Essayer</button><button type="button" class="btn primary" data-act="ed-save">${icon("ui-ok")}${ed.editing ? "Enregistrer" : "Ajouter"}</button>` +
    (ed.editing ? `<button type="button" class="btn ghost" data-act="ed-cancel">Annuler</button>` : "") + `</div>`
  );
}

export function banksScreen(): string {
  const tab = (id: typeof ed.tab, label: string) => `<button type="button" class="tab ${ed.tab === id ? "on" : ""}" data-act="bk-tab" data-arg="${id}">${label}</button>`;
  return (
    `<main class="page paper banks"><header class="topbar"><button type="button" class="hud-btn" data-act="nav" data-arg="title" aria-label="Retour">${icon("ui-fleche", "flip")}</button><h1>Banques d'exercices</h1></header>` +
    `<nav class="tabs">${tab("list", "Banques")}${tab("import", "Importer")}${tab("write", "Écrire")}</nav>` +
    (ed.notice ? `<p class="ok">${icon("ui-ok")}${esc(ed.notice)}</p>` : "") +
    (ed.tab === "list" ? listTab() : ed.tab === "import" ? importTab() : writeTab()) +
    `</main>`
  );
}

// ── Actions ───────────────────────────────────────────────────────────────

function readFile(file: File, render: () => void): void {
  const reader = new FileReader();
  reader.onload = () => {
    const text = String(reader.result ?? "");
    const base = slug(file.name.replace(/\.[^.]+$/, ""));
    const problems: string[] = [];
    let data: unknown;
    const taken = new Set([...builtinIds(), ...store.banks().flatMap((b) => ((b.data as BankFile).exercises ?? []).map((e) => e.id))]);
    try {
      if (/\.json$/i.test(file.name) || /^\s*[[{]/.test(text)) {
        const json = JSON.parse(text) as unknown;
        data = Array.isArray(json) ? { version: 1, bank: { id: base, title: file.name }, exercises: json } : json;
      } else {
        const csv = csvToExercises(text);
        problems.push(...csv.problems);
        assignIds(csv.exercises, taken, undefined);
        data = { version: 1, bank: { id: base, title: file.name.replace(/\.[^.]+$/, "") }, exercises: csv.exercises };
      }
    } catch (e) {
      ed.pending = { file: file.name, data: null, issues: [{ level: "error", file: file.name, where: "fichier", message: `illisible : ${(e as Error).message}` }], problems, count: 0 };
      render();
      return;
    }
    const { bank, issues } = validateBank(data, file.name, { themes: themes(), known: taken });
    const count = Array.isArray((data as { exercises?: unknown[] }).exercises) ? (data as { exercises: unknown[] }).exercises.length : 0;
    ed.pending = { file: file.name, data: bank, issues, problems, count };
    render();
  };
  reader.readAsText(file);
}

function syncDraft(): void {
  const form = $<HTMLFormElement>(".ex-form");
  if (!form || !ed.draft) return;
  for (const el of form.querySelectorAll<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>("[name]")) ed.draft[el.name] = el.value;
}

document.addEventListener("input", (ev) => {
  const el = ev.target as HTMLElement;
  if (!el.closest?.(".ex-form")) return;
  syncDraft();
  const d = ed.draft!;
  const pv = $("#pv-prompt"), pa = $("#pv-answer");
  if (pv) pv.innerHTML = d.prompt ? mathText(d.prompt) : "…";
  if (pa) pa.innerHTML = d.answer ? `Réponse : <b>${answerHtml(d.answer, d.type!)}</b>` : "";
});
document.addEventListener("change", (ev) => {
  const el = ev.target as HTMLInputElement;
  if (el.id === "bank-file" && el.files?.[0]) readFile(el.files[0], () => document.dispatchEvent(new CustomEvent("banks-render")));
  if (el.dataset?.act === "bk-prefer") { app.profile.preferCustom = el.checked; store.saveProfile(app.profile); }
  if (el.matches?.(".ex-form [data-rerender]")) { syncDraft(); ed.draft!.answer_form = "any"; document.dispatchEvent(new CustomEvent("banks-render")); }
});

export function onBanksAction(act: string, arg: string, _el: HTMLElement, render: () => void): boolean {
  if (!act.startsWith("bk-") && !act.startsWith("ed-")) return false;
  const banks = store.banks();
  ed.notice = "";
  syncDraft();
  switch (act) {
    case "bk-tab": ed.tab = arg as typeof ed.tab; ed.issues = []; break;
    case "bk-prefer": return true;
    case "bk-tpl-json": download("modele-banque.json", JSON.stringify(bankTemplate, null, 2)); return true;
    case "bk-tpl-csv": download("modele-banque.csv", exercisesToCsv((bankTemplate as BankFile).exercises), "text/csv"); return true;
    case "bk-add": {
      const p = ed.pending;
      if (!p?.data) break;
      const file = `${slug(p.data.bank.id)}.json`;
      saveBanks([...banks.filter((b) => b.file !== file), { file, enabled: true, data: p.data }]);
      ed.notice = `Banque ajoutée : ${p.data.exercises.length} exercice(s).`;
      ed.pending = null;
      ed.tab = "list";
      break;
    }
    case "bk-toggle": { const b = banks[Number(arg)]; if (b) { b.enabled = !b.enabled; saveBanks(banks); } break; }
    case "bk-del": { banks.splice(Number(arg), 1); saveBanks(banks); break; }
    case "bk-json": { const b = banks[Number(arg)]; if (b) download(b.file, bankToJson(b.data as BankFile)); return true; }
    case "bk-csv": { const b = banks[Number(arg)]; if (b) download(b.file.replace(/\.json$/, ".csv"), exercisesToCsv((b.data as BankFile).exercises), "text/csv"); return true; }
    case "bk-try": {
      const [i, id] = [Number(arg.split(":")[0]), arg.slice(arg.indexOf(":") + 1)];
      const ex = (banks[i]?.data as BankFile | undefined)?.exercises.find((e) => e.id === id);
      if (ex) openQuiz(app.content, ex, { title: "Essai", practice: true }, () => {});
      return true;
    }
    case "bk-edit": {
      const ex = ownBank(banks).exercises.find((e) => e.id === arg);
      if (ex) { ed.draft = exerciseToDraft(ex); ed.editing = ex.id; ed.tab = "write"; ed.issues = []; }
      break;
    }
    case "bk-delex": {
      const own = ownBank(banks);
      const rest = own.exercises.filter((e) => e.id !== arg);
      saveBanks(rest.length ? banks.map((b) => (b.file === OWN_FILE ? { ...b, data: { ...own, exercises: rest } } : b)) : banks.filter((b) => b.file !== OWN_FILE));
      break;
    }
    case "ed-cancel": ed.draft = null; ed.editing = null; ed.issues = []; ed.tab = "list"; break;
    case "ed-try": {
      const { ex, issues } = checkDraft();
      ed.issues = issues;
      if (ex) openQuiz(app.content, ex, { title: "Essai", practice: true }, () => {});
      break;
    }
    case "ed-save": {
      const { ex, issues } = checkDraft();
      ed.issues = issues;
      if (!ex) break;
      const own = ownBank(banks);
      const exercises = ed.editing ? own.exercises.map((e) => (e.id === ed.editing ? ex : e)) : [...own.exercises, ex];
      const entry: CustomBank = { file: OWN_FILE, enabled: banks.find((b) => b.file === OWN_FILE)?.enabled ?? true, data: { ...own, exercises } };
      saveBanks([...banks.filter((b) => b.file !== OWN_FILE), entry]);
      ed.notice = ed.editing ? "Exercice modifié." : "Exercice ajouté à « Mes exercices ».";
      ed.draft = { ...emptyDraft(), theme: ex.theme, level: ex.level, type: ex.type, difficulty: String(ex.difficulty) };
      ed.editing = null;
      ed.issues = issues.filter((i) => i.level !== "error");
      break;
    }
  }
  render();
  return true;
}
