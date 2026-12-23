// Espace enseignant : importer une banque, récupérer un modèle, essayer une copie.

import type { Content, Issue, RawContent } from "../content/types.ts";
import { validateContent } from "../content/validate.ts";
import { addToBanks, parseSource } from "../engine/bank/import.ts";
import type { BankData, ImportCount } from "../engine/bank/import.ts";
import { CSV_COLUMNS, blankBank, dossiersToCsv, toPrettyJson } from "../engine/bank/io.ts";
import { toCsv } from "../engine/bank/csv.ts";
import { filterDossiers } from "../engine/sandbox.ts";
import type { DossierFilter } from "../engine/sandbox.ts";
import { LEVELS } from "../schemas/common.ts";
import type { BankFile } from "../schemas/dossiers.ts";
import { themeTitle } from "./copy.ts";
import { download, fill, h } from "./dom.ts";
import type { Child } from "./dom.ts";

const PREFIX = "perso-";

export type TeacherProps = {
  content: Content;
  /** contenu livré avec le jeu, sans les ajouts */
  builtin: RawContent;
  custom: BankData[];
  filter: DossierFilter;
  /** enregistre les banques ajoutées ; faux si l'appareil refuse */
  setCustom: (banks: BankData[]) => boolean;
  /** message à montrer après un import (la page est redessinée) */
  report: Child[];
  setReport: (r: Child[]) => void;
  tryDossier: (id: string) => void;
  home: () => void;
};

type Outcome = { ok: boolean; banks: BankData[]; counts: ImportCount[]; ignored: number; issues: Issue[]; problems: string[] };

/** Vérifie un fichier importé avec tout le reste du contenu. Lève une erreur si le fichier est illisible. */
export function checkImport(builtin: RawContent, custom: BankData[], content: Content, name: string, text: string): Outcome {
  const source = parseSource(text, /\.json$/i.test(name) ? "json" : "csv");
  const shipped = new Set(builtin.banks.flatMap((b) => (b.data as BankFile).dossiers.map((d) => d.id)));
  const news = source.dossiers.filter((d) => !shipped.has(d.id as string));
  const ignored = source.dossiers.length - news.length;
  if (!news.length) return { ok: true, banks: custom, counts: [], ignored, issues: [], problems: source.problems };
  const { banks, counts } = addToBanks(custom, { ...source, dossiers: news }, { known: content.dossiers, mode: "skip", prefix: PREFIX });
  const report = validateContent({ ...builtin, banks: [...builtin.banks, ...banks] });
  return { ok: report.ok, banks, counts, ignored, issues: report.issues, problems: source.problems };
}

export function teacherPage(p: TeacherProps): HTMLElement {
  const { content } = p;
  const t = content.texts.teacher;

  async function importFile(file: File | undefined) {
    if (!file) return;
    const list = (items: string[]) => items.length > 0 && h("ul", {}, items.map((x) => h("li", {}, x)));
    const issue = (i: Issue) => `${i.where} : ${i.message}`;
    try {
      const out = checkImport(p.builtin, p.custom, content, file.name, await file.text());
      if (!out.ok) {
        p.setReport([h("strong", { class: "no" }, t.import_fail), list([...out.problems, ...out.issues.filter((i) => i.level === "error").map(issue)])]);
        return;
      }
      const saved = !out.counts.length || p.setCustom(out.banks);
      const notes = [...out.problems, ...out.issues.map(issue)];
      p.setReport([h("strong", { class: "yes" }, t.import_ok),
        list([...out.counts.map((c) => fill(t.import_line, { bank: c.file.replace(/\.json$/, ""), added: c.added, skipped: c.skipped })), ...(out.ignored ? [fill(t.import_ignored, { n: out.ignored })] : [])]),
        !saved && h("p", { class: "no" }, t.not_saved),
        notes.length > 0 && [h("strong", {}, t.warnings), list(notes)]]);
    } catch (e) {
      p.setReport([h("strong", { class: "no" }, t.import_fail), h("p", {}, (e as Error).message)]);
    }
  }
  const picker = h("input", { type: "file", id: "bank-file", class: "file", accept: ".json,.csv,.txt,application/json,text/csv", onchange: () => void importFile(picker.files?.[0]) });

  const added = p.custom.map((b) => {
    const bank = b.data as BankFile;
    return h("li", {}, h("span", {}, fill(t.added_line, { title: bank.bank.title, n: bank.dossiers.length })),
      h("button", { class: "btn", type: "button", onclick: () => download(b.file, toPrettyJson(bank)) }, t.export),
      h("button", { class: "btn", type: "button", onclick: () => { p.setCustom(p.custom.filter((x) => x !== b)); p.setReport([]); } }, t.remove));
  });

  // ── recherche ──
  const f = p.filter;
  const results = h("ul", { class: "results" }), count = h("p", { class: "small", role: "status" });
  function search() {
    const found = filterDossiers(content.dossiers, f);
    count.textContent = found.length ? fill(t.found, { n: found.length }) : t.none_found;
    results.replaceChildren(...found.map((d) => h("li", {},
      h("span", {}, h("strong", { class: "typed" }, d.id), h("small", {}, [d.student_alias, themeTitle(content, d.theme), d.level, content.faultCodes[d.fault_code]!.label, fill(t.difficulty, { n: d.difficulty })].join(" · "))),
      h("button", { class: "btn", type: "button", onclick: () => p.tryDossier(d.id) }, t.try))));
  }
  const select = (key: "theme" | "level" | "code", label: string, options: [string, string][]) => h("label", {}, h("span", {}, label),
    h("select", { onchange: (e: Event) => { f[key] = (e.target as HTMLSelectElement).value as never; search(); } },
      h("option", { value: "" }, t.all), options.map(([v, text]) => h("option", { value: v, selected: f[key] === v }, text))));
  const themes = [...new Set(content.dossiers.map((d) => d.theme))].sort();
  search();

  return h("div", { class: "page teacher" },
    h("header", { class: "title" }, h("h1", { tabindex: "-1" }, t.title), h("p", {}, t.intro), h("button", { class: "btn", type: "button", onclick: p.home }, `← ${content.texts.common.home}`)),
    h("main", {},
      h("section", { class: "paper" }, h("h2", {}, t.browse_title),
        h("div", { class: "filters" }, select("theme", t.theme, themes.map((x) => [x, themeTitle(content, x)])), select("level", t.level, LEVELS.map((l) => [l, l])),
          select("code", t.code, Object.values(content.faultCodes).map((c) => [c.code, c.label])),
          h("label", {}, h("span", {}, t.id), h("input", { type: "search", value: f.id ?? "", placeholder: t.id_hint, oninput: (e: Event) => { f.id = (e.target as HTMLInputElement).value; search(); } }))),
        count, results),
      h("section", { class: "paper" }, h("h2", {}, t.import_title), h("p", {}, t.import_note), picker, h("label", { class: "btn primary", for: "bank-file" }, t.import_button),
        h("div", { class: "report", role: "status" }, p.report),
        h("h2", {}, t.added_title), added.length ? h("ul", { class: "register" }, added) : h("p", { class: "small" }, t.added_none),
        h("h2", {}, t.models_title), h("p", {}, t.models_note),
        h("div", { class: "row" },
          h("button", { class: "btn", type: "button", onclick: () => download("modele-dossiers.csv", toCsv([[...CSV_COLUMNS]])) }, t.model_csv),
          h("button", { class: "btn", type: "button", onclick: () => download("modele-dossiers.json", toPrettyJson(blankBank())) }, t.model_json),
          h("button", { class: "btn", type: "button", onclick: () => download("exemple.csv", dossiersToCsv(content.dossiers.slice(0, 4))) }, t.model_example)))));
}
