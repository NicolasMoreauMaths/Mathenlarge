// Conversion des banques de dossiers entre JSON et CSV (tableur), fusion.
// Fonctions pures : utilisées par le script import-bank, puis par l'import dans le jeu.

import { VALID_COPY } from "../../schemas/common.ts";
import type { BankFile, Dossier } from "../../schemas/dossiers.ts";
import { parseCsv, toCsv } from "./csv.ts";

/** Dossier lu dans un fichier externe, pas encore vérifié. */
export type RawDossier = Record<string, unknown>;

export const CSV_COLUMNS = [
  "id", "theme", "level", "difficulty", "student_alias", "directive_tags", "prompt",
  "lines", "lines_latex", "arrows", "is_valid", "fault_line", "fault_code", "explanation",
] as const;
type Column = (typeof CSV_COLUMNS)[number];

/** En-têtes acceptés en français (sans tenir compte des accents ni des majuscules). */
const ALIASES: Record<string, Column> = {
  identifiant: "id", niveau: "level", difficulte: "difficulty", alias: "student_alias", copie: "student_alias",
  etiquettes: "directive_tags", regles: "directive_tags", enonce: "prompt", lignes: "lines", latex: "lines_latex", fleches: "arrows",
  valide: "is_valid", juste: "is_valid", "ligne fautive": "fault_line", fault_line_id: "fault_line", erreur: "fault_code", motif: "fault_code",
  explication: "explanation", correction: "explanation",
};
const YES = new Set(["oui", "vrai", "true", "1", "valide", "juste"]);
const NO = new Set(["non", "faux", "false", "0", "invalide", "fausse"]);

const plain = (s: string) => s.trim().toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
/** Plusieurs valeurs dans une cellule : séparées par | ou par un retour à la ligne ; || écrit une vraie barre (tableaux LaTeX). */
const cells = (s: string) => s.split(/(?<!\|)\|(?!\|)|\r?\n/).map((x) => x.trim().replaceAll("||", "|"));

export function csvToDossiers(text: string): { dossiers: RawDossier[]; problems: string[] } {
  const [head, ...rows] = parseCsv(text);
  if (!head) return { dossiers: [], problems: ["fichier vide"] };
  const problems: string[] = [];
  const header = head.map((h) => (CSV_COLUMNS as readonly string[]).includes(plain(h)) ? (plain(h) as Column) : ALIASES[plain(h)]);
  head.forEach((h, i) => { if (!header[i] && h.trim()) problems.push(`colonne inconnue « ${h.trim()} » (ignorée)`); });

  const dossiers = rows.map((row, n) => {
    const get = (c: Column) => { const i = header.indexOf(c); return i < 0 ? "" : (row[i] ?? "").trim(); };
    const texts = cells(get("lines")).filter(Boolean);
    const latex = get("lines_latex") ? cells(get("lines_latex")) : [];
    if (latex.length && latex.length !== texts.length) {
      problems.push(`ligne ${n + 2} du tableau : ${texts.length} lignes de copie, mais ${latex.length} en LaTeX`);
    }
    // flèches : « −7 ; −7 » (gauche ; droite), ou « −7 » si c'est la même des deux côtés ; case vide pour une ligne sans flèches
    const arrows = get("arrows") ? cells(get("arrows")) : [];
    if (arrows.length && arrows.length !== texts.length) {
      problems.push(`ligne ${n + 2} du tableau : ${texts.length} lignes de copie, mais ${arrows.length} cases de flèches`);
    }
    const ops = (cell = "") => {
      const [left, right = left] = cell.split(";").map((x) => x.trim());
      return left || right ? { op_left: left, op_right: right } : {};
    };
    const answer = plain(get("is_valid"));
    const is_valid = YES.has(answer) ? true : NO.has(answer) ? false : get("is_valid");
    const fault = get("fault_line"), code = get("fault_code").toUpperCase();
    const tags = cells(get("directive_tags").toUpperCase()).filter(Boolean);
    return {
      id: get("id"), theme: get("theme"), level: get("level"),
      difficulty: Number(get("difficulty") || "1"),
      student_alias: get("student_alias"),
      directive_tags: tags.length || is_valid !== false || !code ? tags : [code],
      prompt: get("prompt"),
      lines: texts.map((t, i) => ({ id: `l${i + 1}`, text: t, ...(latex[i] ? { math_latex: latex[i] } : {}), ...ops(arrows[i]) })),
      is_valid,
      fault_line_id: fault ? (/^\d+$/.test(fault) ? `l${fault}` : fault) : null,
      fault_code: code || (is_valid === true ? VALID_COPY : ""),
      explanation: get("explanation"),
    };
  });
  return { dossiers, problems };
}

export function dossiersToCsv(dossiers: Dossier[]): string {
  const join = (list: string[]) => list.map((x) => x.replaceAll("|", "||")).join(" | ");
  return toCsv([[...CSV_COLUMNS], ...dossiers.map((d) => [
    d.id, d.theme, d.level, String(d.difficulty), d.student_alias, join(d.directive_tags), d.prompt,
    join(d.lines.map((l) => l.text)),
    d.lines.some((l) => l.math_latex) ? join(d.lines.map((l) => l.math_latex ?? "")) : "",
    d.lines.some((l) => l.op_left) ? join(d.lines.map((l) => (l.op_left ? `${l.op_left} ; ${l.op_right}` : ""))) : "",
    d.is_valid ? "oui" : "non",
    d.is_valid ? "" : String(d.lines.findIndex((l) => l.id === d.fault_line_id) + 1),
    d.is_valid ? "" : d.fault_code,
    d.explanation,
  ])]);
}

/** Complète les identifiants et alias laissés vides, sans collision avec l'existant ; retire les LaTeX vides du modèle. */
export function fillBlanks(incoming: RawDossier[], existing: Dossier[]): RawDossier[] {
  const ids = new Set<unknown>([...existing, ...incoming].map((d) => d.id));
  const aliases = new Set<unknown>([...existing, ...incoming].map((d) => d.student_alias));
  const free = (used: Set<unknown>, make: (n: number) => string) => {
    let n = 1;
    while (used.has(make(n))) n++;
    used.add(make(n));
    return make(n);
  };
  return incoming.map((d) => ({
    ...d,
    id: d.id || free(ids, (n) => `${d.theme}-${d.level}-${String(n).padStart(3, "0")}`),
    student_alias: d.student_alias || free(aliases, (n) => `Copie #P-${String(n).padStart(2, "0")}`),
    lines: Array.isArray(d.lines) ? d.lines.map(dropEmptyLatex) : d.lines,
  }));
}

function dropEmptyLatex(line: unknown): unknown {
  if (!line || typeof line !== "object" || !("math_latex" in line) || line.math_latex !== "") return line;
  const { math_latex: _, ...rest } = line;
  return rest;
}

export type MergeMode = "skip" | "replace";

/** Même identifiant : on garde l'ancien dossier (skip) ou on le remplace (replace). */
export function mergeDossiers<T extends { id?: unknown }>(base: T[], incoming: T[], mode: MergeMode) {
  const byId = new Map(base.map((d) => [d.id, d]));
  let added = 0, replaced = 0, skipped = 0;
  for (const d of incoming) {
    if (!byId.has(d.id)) added++;
    else if (mode === "replace") replaced++;
    else { skipped++; continue; }
    byId.set(d.id, d);
  }
  return { dossiers: [...byId.values()], added, replaced, skipped };
}

/** Modèle vierge : une copie juste et une copie fausse à remplir. */
export function blankBank() {
  const copy = { id: "", theme: "", level: "", difficulty: 1, student_alias: "", directive_tags: [""], prompt: "" };
  const lines = ["l1", "l2", "l3"].map((id) => ({ id, text: "", math_latex: "" }));
  return {
    version: 1,
    bank: { id: "", title: "" },
    dossiers: [
      { ...copy, lines, is_valid: true, fault_line_id: null, fault_code: VALID_COPY, explanation: "" },
      { ...copy, lines, is_valid: false, fault_line_id: "", fault_code: "", explanation: "" },
    ],
  };
}

/** JSON lisible et stable : ce qui ne contient que des valeurs simples tient sur une ligne. */
export function toPrettyJson(value: unknown): string {
  const write = (v: unknown, indent: string): string => {
    if (v === null || typeof v !== "object") return JSON.stringify(v);
    const list = Array.isArray(v);
    const inner = indent + "  ";
    const values = Object.values(v);
    const leaf = values.every((x) => x === null || typeof x !== "object");
    const parts = list ? v.map((x) => write(x, inner)) : Object.entries(v).map(([k, x]) => `${JSON.stringify(k)}: ${write(x, inner)}`);
    if (!parts.length) return list ? "[]" : "{}";
    if (leaf) return list ? `[${parts.join(", ")}]` : `{ ${parts.join(", ")} }`;
    return `${list ? "[" : "{"}\n${parts.map((p) => inner + p).join(",\n")}\n${indent}${list ? "]" : "}"}`;
  };
  return write(value, "") + "\n";
}

export const bankToJson = (bank: BankFile): string => toPrettyJson(bank);
