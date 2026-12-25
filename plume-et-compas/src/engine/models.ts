// Modèles de questions : une question dont les nombres changent. À partir d'une
// graine, un modèle fabrique un exercice complet (énoncé, réponse, indice,
// correction) au même format que ceux des banques JSON. Même graine → même
// exercice, au mot près : son identifiant suffit à le retrouver (bilan, reprise).
// Aucun énoncé ici : les modèles eux-mêmes sont dans src/models.

import type { Level } from "../schemas/common.ts";
import type { Exercise } from "../schemas/math-bank.ts";
import { hashSeed, nextFloat, nextInt, pick, shuffle } from "./rng.ts";
import type { RngState } from "./rng.ts";

/** Ce qu'un modèle produit : un exercice sans son étiquetage (ajouté par `makeExercise`). */
export type Draft = Omit<Exercise, "id" | "theme" | "level" | "difficulty" | "tags">;

export type Model = {
  id: string;
  theme: string;
  level: Level;
  difficulty: number;
  tags: string[];
  /** la question se lit ou se répond sur un dessin */
  figure?: boolean;
  /** énigme à code : nom sous lequel une rencontre la demande (elle ne sort jamais en combat) */
  lock?: string;
  /** Fabrique une question, ou renvoie null si les nombres tirés ne conviennent pas (on retire). */
  make: (d: Dice) => Draft | null;
};

/** Lancée par un modèle (ou un de ses outils) quand le tirage ne convient pas : on retire. */
export class Reroll extends Error {}

/** Les dés d'un modèle : tous ses hasards passent par là. */
export class Dice {
  private r: RngState;
  constructor(r: RngState) { this.r = r; }
  int(min: number, max: number): number { return nextInt(this.r, min, max); }
  /** entier de [min, max] avec un signe au hasard */
  signed(min: number, max: number): number { return this.int(min, max) * (this.chance(0.5) ? 1 : -1); }
  /** entier non nul de [min, max] */
  nz(min: number, max: number): number {
    for (;;) { const n = this.int(min, max); if (n !== 0) return n; }
  }
  /** décimal de [min, max] avec `dec` chiffre(s) après la virgule, jamais entier */
  dec(min: number, max: number, dec = 1): number {
    const k = 10 ** dec;
    for (;;) { const n = this.int(min * k, max * k); if (n % 10 !== 0) return n / k; }
  }
  pick<T>(list: readonly T[]): T { return pick(this.r, list); }
  /** `n` éléments différents de la liste */
  some<T>(list: readonly T[], n: number): T[] { return shuffle(this.r, [...list]).slice(0, n); }
  /** `n` entiers différents de [min, max] */
  ints(n: number, min: number, max: number): number[] {
    return this.some(Array.from({ length: max - min + 1 }, (_, i) => min + i), n);
  }
  mix<T>(list: readonly T[]): T[] { return shuffle(this.r, [...list]); }
  chance(p: number): boolean { return nextFloat(this.r) < p; }
}

const MAX_TRIES = 400;
export const SEEDS = 36 ** 4;

/** Fabrique l'exercice n° `seed` d'un modèle. */
export function makeExercise(model: Model, seed: number): Exercise {
  const dice = new Dice({ s: hashSeed(`${model.id}#${seed}`) });
  for (let i = 0; i < MAX_TRIES; i++) {
    const draft = attempt(model, dice);
    if (draft) return { id: `${model.id}-${seed.toString(36)}`, theme: model.theme, level: model.level, difficulty: model.difficulty, tags: model.tags, ...draft };
  }
  throw new Error(`modèle ${model.id} : aucun tirage convenable en ${MAX_TRIES} essais (graine ${seed})`);
}

function attempt(model: Model, dice: Dice): Draft | null {
  try { return model.make(dice); } catch (e) { if (e instanceof Reroll) return null; throw e; }
}

/** Retrouve un exercice par son identifiant : dans les banques, sinon en refaisant tourner son modèle. */
export function exerciseById(content: { exercises: Exercise[]; models: Model[] }, id: string): Exercise | null {
  const fixed = content.exercises.find((e) => e.id === id);
  if (fixed) return fixed;
  const cut = id.lastIndexOf("-"), model = content.models.find((m) => m.id === id.slice(0, cut)), seed = parseInt(id.slice(cut + 1), 36);
  return model && Number.isInteger(seed) ? makeExercise(model, seed) : null;
}

/** Ce que l'élève voit d'une question, sous forme de nombre : deux questions identiques ont la même empreinte. */
export const fingerprint = (ex: Exercise): number => hashSeed(JSON.stringify([ex.prompt, ex.answer, [...(ex.choices ?? [])].sort(), ex.table ?? null, ex.figure ?? null, ...(ex.clues ? [ex.clues] : [])]));
