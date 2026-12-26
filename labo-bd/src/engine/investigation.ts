// L'enquête : ouvrir les indices, faire le bon geste, noter ce qu'on apprend, puis ouvrir le verrou.
// Toutes les fonctions rendent un nouvel état ; rien n'est modifié sur place.
import { factsUsed } from "../content/clue-check.ts";
import { plainText, readNumber, sameAnswer } from "../content/text.ts";
import type { CipherSpec, EscapeClue, Fact, Rules, Scene } from "../schemas/index.ts";
import { shuffled, solved, type Gesture } from "./gestures.ts";

export type { Gesture } from "./gestures.ts";

export interface Investigation {
  /** Indices ouverts, dans l'ordre. */
  opened: string[];
  /** Indices dont le geste est fait : leur texte caché est lisible. */
  understood: string[];
  wrong_answers: string[];
  unlocked: boolean;
}
export const newInvestigation = (): Investigation => ({ opened: [], understood: [], wrong_answers: [], unlocked: false });

/** `sealed` : il faut d'abord comprendre un autre indice. `opened` : ouvert, mais son geste reste à faire. */
export type ClueStatus = "sealed" | "closed" | "opened" | "understood";
const clueOf = (scene: Scene, id: string): EscapeClue => {
  const c = scene.escape_clues.find((x) => x.id === id);
  if (!c) throw new Error(`indice inconnu « ${id} » dans ${scene.id}`);
  return c;
};
export function clueStatus(scene: Scene, inv: Investigation, id: string): ClueStatus {
  if (inv.understood.includes(id)) return "understood";
  if (inv.opened.includes(id)) return "opened";
  return (clueOf(scene, id).requires ?? []).every((r) => inv.understood.includes(r)) ? "closed" : "sealed";
}
/** Les indices qu'il faut encore comprendre avant celui-ci. */
export const missingFor = (scene: Scene, inv: Investigation, id: string): string[] => (clueOf(scene, id).requires ?? []).filter((r) => !inv.understood.includes(r));

const understand = (inv: Investigation, id: string): Investigation => (inv.understood.includes(id) ? inv : { ...inv, understood: [...inv.understood, id] });

/** Ouvre un indice. Sans effet s'il est encore fermé à clé. */
export function openClue(scene: Scene, inv: Investigation, id: string): Investigation {
  if (clueStatus(scene, inv, id) !== "closed") return inv;
  const next = { ...inv, opened: [...inv.opened, id] };
  return clueOf(scene, id).interaction.type === "inspect" ? understand(next, id) : next;
}

/** L'ordre dans lequel les morceaux sont présentés : jamais le bon, toujours le même pour une même partie. */
export const shuffledPieces = (clue: EscapeClue, seed: number): number[] => { const i = clue.interaction; return i.type === "assemble" ? shuffled(i.pieces.length, clue.id, seed) : i.type === "jigsaw" ? shuffled(i.cols * i.rows, clue.id, seed) : []; };

/** Fait tourner la roue de décodage : ce qu'on lit avec ce réglage. */
export function decodeWith(coded: string, c: CipherSpec): string {
  switch (c.type) {
    case "mirror": return [...coded].reverse().join("");
    case "caesar": return coded.replace(/[A-Z]/g, (l) => String.fromCharCode(((l.charCodeAt(0) - 65 - c.shift + 26) % 26) + 65));
    case "letter_numbers": return coded.split(" ").map((w) => w.split("-").map((n) => { const k = Number(n) - c.shift; return k >= 1 && k <= 26 ? String.fromCharCode(64 + k) : "?"; }).join("")).join(" ");
  }
}

/** Tente un geste sur un indice ouvert. Se tromper ne coûte rien : on recommence. */
export function tryGesture(scene: Scene, inv: Investigation, id: string, g: Gesture, rules: Pick<Rules, "investigation">): { inv: Investigation; ok: boolean } {
  const { interaction: i } = clueOf(scene, id), status = clueStatus(scene, inv, id);
  if (status === "understood") return { inv, ok: true };
  if (status !== "opened" || i.type !== g.type) return { inv, ok: false };
  const ok = solved(i, g, id, rules);
  return { inv: ok ? understand(inv, id) : inv, ok };
}

/** Le carnet : ce qu'on a pu lire jusqu'ici. Une information écrite en clair se lit dès l'ouverture, avant le geste. */
export function notebook(scene: Scene, inv: Investigation): (Fact & { clue: string })[] {
  return scene.escape_clues.flatMap((c) => c.reveals
    .filter((f) => inv.understood.includes(c.id) || (inv.opened.includes(c.id) && plainText(c.text).includes(plainText(f.evidence))))
    .map((f) => ({ ...f, clue: c.id })));
}

/** Ce qu'un indice résolu apprend, en entier : c'est ce que l'élève relit dans son carnet pendant qu'il programme. */
export function noteOf(c: EscapeClue): string {
  const i = c.interaction;
  if (i.type === "decode") return `${c.text} → ${i.plain}`;
  return "hidden_text" in i ? i.hidden_text : i.type === "flip" ? i.back_text : i.type === "assemble" ? i.pieces.join(" ") : c.text;
}

/** Les informations sans lesquelles on ne peut ni ouvrir le verrou, ni écrire le script. */
export function missingFacts(scene: Scene, inv: Investigation): string[] {
  const known = new Set(notebook(scene, inv).map((f) => f.id));
  return [...factsUsed(scene.unlock.derivation), ...scene.unlock.also_needed].filter((id) => !known.has(id));
}

/** `missing` : il reste des indices à lire (rien n'est compté). `repeated` : déjà essayé (compté une seule fois). */
export type LockResult = "open" | "wrong" | "repeated" | "empty" | "missing";
export function tryLock(scene: Scene, inv: Investigation, answer: string | number): { inv: Investigation; result: LockResult } {
  if (inv.unlocked) return { inv, result: "open" };
  const { unlock } = scene, typed = String(answer).trim();
  // Un verrou à nombre accepte « 200 pas » aussi bien que « 200 ».
  const given = unlock.lock === "number" && readNumber(typed) === undefined ? typed.replace(/[^\d,.\-−]/g, "") : typed;
  if (plainText(given) === "") return { inv, result: "empty" };
  if (missingFacts(scene, inv).length) return { inv, result: "missing" };
  if ([unlock.answer, ...(unlock.accept ?? [])].some((a) => sameAnswer(a, given))) return { inv: { ...inv, unlocked: true }, result: "open" };
  if (inv.wrong_answers.some((w) => sameAnswer(w, given))) return { inv, result: "repeated" };
  return { inv: { ...inv, wrong_answers: [...inv.wrong_answers, given] }, result: "wrong" };
}
