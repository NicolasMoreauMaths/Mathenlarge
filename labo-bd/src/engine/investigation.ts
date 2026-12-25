// L'enquête : ouvrir les indices, faire le bon geste, noter ce qu'on apprend, puis ouvrir le verrou.
// Toutes les fonctions rendent un nouvel état ; rien n'est modifié sur place.
import { factsUsed } from "../content/clue-check.ts";
import { plainText, readNumber, sameAnswer } from "../content/text.ts";
import type { CipherSpec, EscapeClue, Fact, Rules, Scene } from "../schemas/index.ts";
import { makeRng, seedFrom } from "./rng.ts";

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
export function shuffledPieces(clue: EscapeClue, seed: number): number[] {
  if (clue.interaction.type !== "assemble") return [];
  const rng = makeRng(seedFrom(clue.id, seed)), order = clue.interaction.pieces.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [order[i], order[j]] = [order[j]!, order[i]!]; }
  if (order.every((x, i) => x === i)) order.push(order.shift()!);
  return order;
}

/** Fait tourner la roue de décodage : ce qu'on lit avec ce réglage. */
export function decodeWith(coded: string, c: CipherSpec): string {
  switch (c.type) {
    case "mirror": return [...coded].reverse().join("");
    case "caesar": return coded.replace(/[A-Z]/g, (l) => String.fromCharCode(((l.charCodeAt(0) - 65 - c.shift + 26) % 26) + 65));
    case "letter_numbers": return coded.split(" ").map((w) => w.split("-").map((n) => { const k = Number(n) - c.shift; return k >= 1 && k <= 26 ? String.fromCharCode(64 + k) : "?"; }).join("")).join(" ");
  }
}

export type Gesture =
  | { type: "flip" }
  /** Part de l'objet déjà éclairée, entre 0 et 1. */
  | { type: "lamp"; share: number }
  /** L'ordre proposé : rangs des morceaux dans la banque. */
  | { type: "assemble"; order: readonly number[] }
  | { type: "decode"; text: string };

/** Tente un geste sur un indice ouvert. Se tromper ne coûte rien : on recommence. */
export function tryGesture(scene: Scene, inv: Investigation, id: string, g: Gesture, rules: Pick<Rules, "investigation">): { inv: Investigation; ok: boolean } {
  const { interaction: i } = clueOf(scene, id), status = clueStatus(scene, inv, id);
  if (status === "understood") return { inv, ok: true };
  if (status !== "opened" || i.type !== g.type) return { inv, ok: false };
  const ok = g.type === "flip" ? true
    : g.type === "lamp" ? g.share >= rules.investigation.lamp_share
    : g.type === "assemble" ? i.type === "assemble" && g.order.length === i.pieces.length && new Set(g.order).size === g.order.length && g.order.every((x, k) => i.pieces[x] === i.pieces[k])
    : i.type === "decode" && plainText(g.text) !== "" && sameAnswer(g.text, i.plain);
  return { inv: ok ? understand(inv, id) : inv, ok };
}

/** Le carnet : ce qu'on a pu lire jusqu'ici. Une information écrite en clair se lit dès l'ouverture, avant le geste. */
export function notebook(scene: Scene, inv: Investigation): (Fact & { clue: string })[] {
  return scene.escape_clues.flatMap((c) => c.reveals
    .filter((f) => inv.understood.includes(c.id) || (inv.opened.includes(c.id) && plainText(c.text).includes(plainText(f.evidence))))
    .map((f) => ({ ...f, clue: c.id })));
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
