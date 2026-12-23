// Import d'une banque externe : même chemin pour la commande import-bank et
// pour l'espace enseignant du jeu. Rien n'est vérifié ici : l'appelant passe le
// résultat à validateContent avant de l'enregistrer.

import type { Dossier } from "../../schemas/dossiers.ts";
import { csvToDossiers, fillBlanks, mergeDossiers } from "./io.ts";
import type { MergeMode, RawDossier } from "./io.ts";

export type Source = { dossiers: RawDossier[]; bank?: { id?: string; title?: string }; problems: string[] };
export type BankData = { file: string; data: unknown };
export type ImportCount = { file: string; added: number; replaced: number; skipped: number };

/** Lit le texte d'un fichier. Lève une erreur lisible s'il est inutilisable. */
export function parseSource(text: string, format: "json" | "csv"): Source {
  if (format === "csv") {
    const source = csvToDossiers(text);
    if (!source.dossiers.length) throw new Error("aucun dossier dans ce fichier");
    return source;
  }
  let data: { bank?: Source["bank"]; dossiers?: unknown } | unknown[] | null;
  try { data = JSON.parse(text.replace(/^\uFEFF/, "")); } catch (e) { throw new Error(`JSON illisible (${(e as Error).message})`); }
  const list = Array.isArray(data) ? data : data?.dossiers;
  if (!Array.isArray(list) || list.some((d) => !d || typeof d !== "object")) throw new Error("JSON attendu : { bank, dossiers: […] } ou une liste de dossiers");
  if (!list.length) throw new Error("aucun dossier dans ce fichier");
  return { dossiers: list as RawDossier[], bank: (!Array.isArray(data) && data?.bank) || undefined, problems: [] };
}

export type ImportOptions = {
  /** tous les dossiers déjà connus, pour numéroter sans collision */
  known: Dossier[];
  mode: MergeMode;
  /** tout ranger dans cette banque ; sinon celle du fichier, sinon une par thème et par niveau */
  into?: string;
  title?: string;
  /** ajouté devant l'identifiant des banques */
  prefix?: string;
};

export function addToBanks(banks: BankData[], source: Source, o: ImportOptions): { banks: BankData[]; counts: ImportCount[] } {
  const single = o.into || source.bank?.id;
  const groups = new Map<string, RawDossier[]>();
  for (const d of fillBlanks(source.dossiers, o.known)) {
    const id = (o.prefix ?? "") + (single || `${d.theme}-${d.level}`);
    groups.set(id, [...(groups.get(id) ?? []), d]);
  }
  const all = new Map(banks.map((b) => [b.file, b]));
  const counts: ImportCount[] = [];
  for (const [id, incoming] of groups) {
    const file = `${id}.json`;
    const old = all.get(file)?.data as { bank: object; dossiers: RawDossier[] } | undefined;
    const { dossiers, ...count } = mergeDossiers(old?.dossiers ?? [], incoming, o.mode);
    const { theme, level } = incoming[0]!;
    const bank = old?.bank ?? (single ? { ...source.bank, id, title: o.title || source.bank?.title || id } : { id, title: o.title || id, theme, level });
    all.set(file, { file, data: { version: 1, bank, dossiers } });
    counts.push({ file, ...count });
  }
  return { banks: [...all.values()], counts };
}
