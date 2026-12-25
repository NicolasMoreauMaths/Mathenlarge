import type { Model } from "../engine/models.ts";
import type { CardDef } from "../schemas/cards.ts";
import type { DeckDef } from "../schemas/decks.ts";
import type { EnemyDef, Encounter } from "../schemas/enemies.ts";
import type { Rereads } from "../schemas/rereads.ts";
import type { SupplyDef } from "../schemas/supplies.ts";
import type { Guide } from "../schemas/guide.ts";
import type { EventDef } from "../schemas/events.ts";
import type { BankFile, Exercise } from "../schemas/math-bank.ts";
import type { RelicDef } from "../schemas/relics.ts";
import type { Rules } from "../schemas/rules.ts";
import type { StatusDef } from "../schemas/statuses.ts";
import type { Texts } from "../schemas/texts.ts";
import type { AudioFile } from "../schemas/audio.ts";
import type { Interface } from "../schemas/interface.ts";
import type { Achievement, Daily } from "../schemas/progress.ts";

/** Contenu brut, tel que lu dans les fichiers JSON (pas encore vérifié). */
export type RawContent = {
  rules: unknown;
  decks: unknown;
  cards: unknown;
  relics: unknown;
  statuses: unknown;
  enemies: unknown;
  events: unknown;
  texts: unknown;
  interface: unknown;
  audio: unknown;
  achievements: unknown;
  daily: unknown;
  guide: unknown;
  rereads: unknown;
  supplies: unknown;
  banks: { file: string; data: unknown }[];
};

/** Contenu vérifié, indexé par identifiant : c'est tout ce que le moteur connaît du jeu. */
export type Content = {
  rules: Rules;
  /** decks de départ ; le premier est celui proposé par défaut */
  decks: DeckDef[];
  cards: Record<string, CardDef>;
  relics: Record<string, RelicDef>;
  statuses: Record<string, StatusDef>;
  enemies: Record<string, EnemyDef>;
  encounters: Encounter[];
  events: Record<string, EventDef>;
  texts: Texts;
  /** habillage hors partie : paramètres, lien vers le site, textes des succès et du défi */
  ui: Interface;
  audio: AudioFile;
  achievements: Achievement[];
  daily: Daily;
  /** premier combat guidé et bulles de première fois */
  guide: Guide;
  /** relectures : règles qui s'ajoutent après chaque victoire avec un deck */
  rereads: Rereads;
  /** objets à usage unique */
  supplies: Record<string, SupplyDef>;
  banks: BankFile["bank"][];
  exercises: Exercise[];
  /** questions dont les nombres changent à chaque fois */
  models: Model[];
};

export type Issue = {
  level: "error" | "warning";
  file: string;
  where: string;
  message: string;
};

export type Coverage = Record<string, Record<string, number[]>>; // thème → niveau → [nb par difficulté 1..5]

export type ValidationReport = {
  ok: boolean;
  issues: Issue[];
  content: Content | null;
  stats: {
    cards: number;
    decks: number;
    relics: number;
    statuses: number;
    enemies: number;
    encounters: number;
    events: number;
    achievements: number;
    sounds: number;
    banks: number;
    exercises: number;
    models: number;
    coverage: Coverage;
  };
};
