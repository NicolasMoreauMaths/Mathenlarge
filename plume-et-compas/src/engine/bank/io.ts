// Conversion des banques d'exercices entre JSON et CSV (tableur), fusion de
// banques. Fonctions pures : utilisées par le script import-bank et par
// l'éditeur de banque du jeu.

import type { BankFile, Exercise } from "../../schemas/math-bank.ts";
import { parseCsv, toCsv } from "./csv.ts";

export const CSV_COLUMNS = [
  "id", "theme", "level", "difficulty", "type", "prompt", "choices", "answer", "tolerance",
  "hint", "solution_steps", "tags", "unit", "answer_form", "accept", "table", "solution_table", "figure", "calculator",
] as const;
type Column = (typeof CSV_COLUMNS)[number];

/** En-têtes acceptés en français dans un tableur. */
const ALIASES: Record<string, Column> = {
  identifiant: "id", theme: "theme", "thème": "theme", niveau: "level", difficulte: "difficulty", "difficulté": "difficulty",
  enonce: "prompt", "énoncé": "prompt", question: "prompt", propositions: "choices", choix: "choices",
  reponse: "answer", "réponse": "answer", tolerance: "tolerance", "tolérance": "tolerance", indice: "hint",
  etapes: "solution_steps", "étapes": "solution_steps", correction: "solution_steps", etiquettes: "tags", "étiquettes": "tags",
  unite: "unit", "unité": "unit", forme: "answer_form", accepte: "accept", "accepté": "accept",
  calculatrice: "calculator", tableau: "table", "tableau correction": "solution_table",
};

const LIST_SEPARATOR = "|";
const splitList = (s: string) => s.split(LIST_SEPARATOR).map((x) => x.trim()).filter(Boolean);
/** Tableau dans une cellule de tableur : les cases séparées par « | », les lignes par « // ». */
const ROW_SEPARATOR = "//";
const splitTable = (s: string) => s.split(ROW_SEPARATOR).map(splitList);
const joinTable = (t: string[][] | undefined) => (t ?? []).map((r) => r.join(` ${LIST_SEPARATOR} `)).join(` ${ROW_SEPARATOR} `);
const toNumber = (s: string): number | string => {
  const n = Number(s.trim().replace(",", "."));
  return s.trim() !== "" && Number.isFinite(n) ? n : s;
};

export type CsvImport = { exercises: Record<string, unknown>[]; problems: string[] };

/** Lit un CSV d'exercices. Les objets renvoyés restent à valider (schéma + cohérence). */
export function csvToExercises(text: string, defaults: { theme?: string; level?: string } = {}): CsvImport {
  const rows = parseCsv(text);
  const problems: string[] = [];
  if (rows.length === 0) return { exercises: [], problems: ["fichier vide"] };
  const header = rows[0]!.map((h) => {
    const key = h.trim().toLowerCase();
    return (CSV_COLUMNS as readonly string[]).includes(key) ? (key as Column) : ALIASES[key];
  });
  rows[0]!.forEach((h, i) => { if (!header[i] && h.trim()) problems.push(`colonne inconnue « ${h.trim()} » (ignorée)`); });
  for (const required of ["prompt", "answer"] as const) {
    if (!header.includes(required)) problems.push(`colonne obligatoire absente : ${required}`);
  }
  const exercises = rows.slice(1).map((cells) => {
    const get = (col: Column) => { const i = header.indexOf(col); return i >= 0 ? (cells[i] ?? "").trim() : ""; };
    const type = get("type") || (get("choices") ? "qcm" : "numeric");
    const ex: Record<string, unknown> = {
      id: get("id"),
      theme: get("theme") || defaults.theme || "",
      level: get("level") || defaults.level || "",
      difficulty: toNumber(get("difficulty") || "1"),
      type,
      prompt: get("prompt"),
      answer: type === "numeric" ? toNumber(get("answer")) : get("answer"),
      hint: get("hint"),
      solution_steps: splitList(get("solution_steps")),
      tags: splitList(get("tags")),
    };
    if (get("choices")) ex.choices = splitList(get("choices"));
    if (get("tolerance")) ex.tolerance = toNumber(get("tolerance"));
    if (get("unit")) ex.unit = get("unit");
    if (get("answer_form")) ex.answer_form = get("answer_form");
    if (get("accept")) ex.accept = splitList(get("accept"));
    if (get("table")) ex.table = splitTable(get("table"));
    if (get("solution_table")) ex.solution_table = splitTable(get("solution_table"));
    if (get("calculator")) ex.calculator = /^(oui|vrai|true|1|x)$/i.test(get("calculator"));
    if (get("figure")) {
      try { ex.figure = JSON.parse(get("figure")); } catch { problems.push(`figure illisible pour « ${get("prompt")} » (ignorée)`); }
    }
    return ex;
  });
  return { exercises, problems };
}

export function exercisesToCsv(exercises: Exercise[], separator = ";"): string {
  const rows: string[][] = [[...CSV_COLUMNS]];
  for (const ex of exercises) {
    const num = (n: number | string | undefined) => (n === undefined ? "" : String(n).replace(".", ","));
    rows.push([
      ex.id, ex.theme, ex.level, String(ex.difficulty), ex.type, ex.prompt,
      (ex.choices ?? []).join(` ${LIST_SEPARATOR} `),
      ex.type === "qcm" ? String(ex.answer) : num(ex.answer),
      num(ex.tolerance), ex.hint, ex.solution_steps.join(` ${LIST_SEPARATOR} `), ex.tags.join(LIST_SEPARATOR),
      ex.unit ?? "", ex.answer_form ?? "", (ex.accept ?? []).map(String).join(` ${LIST_SEPARATOR} `),
      joinTable(ex.table), joinTable(ex.solution_table), ex.figure ? JSON.stringify(ex.figure) : "",
      ex.calculator === undefined ? "" : ex.calculator ? "oui" : "non",
    ]);
  }
  return toCsv(rows, separator);
}

/** Donne un identifiant aux exercices qui n'en ont pas (thème-niveau-numéro), sans collision. */
export function assignIds(exercises: Record<string, unknown>[], taken: Set<string>, prefix?: string): void {
  const used = new Set(taken);
  for (const ex of exercises) if (typeof ex.id === "string" && ex.id) used.add(ex.id);
  let n = 1;
  for (const ex of exercises) {
    if (typeof ex.id === "string" && ex.id) continue;
    const base = prefix ?? `${String(ex.theme || "exercice")}-${String(ex.level || "x")}`;
    let id: string;
    do { id = `${base}-${String(n++).padStart(3, "0")}`; } while (used.has(id));
    ex.id = id;
    used.add(id);
  }
}

export type MergeMode = "skip" | "replace";
export type MergeResult = { bank: BankFile; added: number; replaced: number; skipped: number };

/** Fusionne des exercices dans une banque. Même identifiant : on garde l'ancien (skip) ou on le remplace (replace). */
export function mergeExercises(base: BankFile, incoming: Exercise[], mode: MergeMode): MergeResult {
  const byId = new Map(base.exercises.map((e) => [e.id, e]));
  let added = 0, replaced = 0, skipped = 0;
  for (const ex of incoming) {
    if (!byId.has(ex.id)) { byId.set(ex.id, ex); added++; }
    else if (mode === "replace") { byId.set(ex.id, ex); replaced++; }
    else skipped++;
  }
  return { bank: { ...base, exercises: [...byId.values()] }, added, replaced, skipped };
}

/** Écrit une banque en JSON lisible (un exercice par bloc, champs dans l'ordre du schéma). */
export function bankToJson(bank: BankFile): string {
  return JSON.stringify(bank, null, 2) + "\n";
}
