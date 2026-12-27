// Sons du jeu. L'interface ne connaît que des MOMENTS (liste fermée
// ci-dessous) ; quel son joue à quel moment, à quel volume, avec quelle
// musique de fond, et d'où viennent les fichiers : tout est dans audio.json.

import { z } from "zod";
import { Id, PosInt, Text } from "./common.ts";

/** Moments où l'interface peut faire entendre un bruitage. */
export const CUES = [
  "ui.click", "ui.back", "ui.open", "ui.close", "ui.toggle",
  "card.select", "card.play", "card.draw", "card.add", "card.upgrade", "card.remove",
  "turn.start", "turn.end",
  "quiz.open", "quiz.key", "quiz.hint", "quiz.correct", "quiz.combo", "quiz.wrong",
  "hit.enemy", "hit.player", "hit.blocked", "block.gain", "heal", "status.buff", "status.debuff",
  "enemy.move", "enemy.death", "gold", "relic.gain", "relic.trigger", "shop.buy", "rest",
  "screen.map", "screen.room", "screen.combat", "act.intro", "run.start", "run.victory", "run.defeat",
  "achievement", "daily.record", "daily.earned", "daily.stamp", "daily.seal",
  "legend.play", "hit.reflect", "ink.drip", "boss.enter", "boss.special", "boss.fall",
  "elite.enter", "elite.blow", "combo.up", "combo.max",
  "attack.bite", "attack.throw", "attack.punch", "attack.jump", "attack.roll", "attack.slide", "attack.fall", "attack.whip",
  "attack.slash", "attack.beam", "attack.cloud", "attack.wave", "attack.void", "attack.bang", "attack.zap",
  "supply.use", "reward.flip", "reward.rare", "reward.legend", "card.copy", "map.path", "lock.open", "lock.stuck", "ink.flood",
  "card.erase", "ink.pour", "points.join",
] as const;
export type Cue = (typeof CUES)[number];

/** Ambiances : l'interface dit où se trouve le joueur, les données choisissent la musique. */
export const SCENES = ["title", "map", "room", "combat", "elite", "boss", "end"] as const;
export type Scene = (typeof SCENES)[number];

const FileName = z.string().regex(/^[a-z0-9-]+\.mp3$/, "nom de fichier attendu : minuscules, chiffres, tirets, extension .mp3");
const Volume = z.number().min(0).max(1);

export const AudioFile = z.strictObject({
  version: z.literal(1),
  /** dossier des fichiers, à côté de index.html */
  folder: z.string().regex(/^[a-z0-9-]+$/),
  /** durée des fondus entre deux musiques */
  fade_ms: PosInt.max(5000),
  /** d'où viennent les fichiers : affiché dans les crédits du jeu */
  sources: z.array(z.strictObject({ id: Id, title: Text, author: Text, license: Text, url: z.url() })).min(1),
  sounds: z.array(z.strictObject({
    id: Id,
    /** plusieurs fichiers = variantes tirées au hasard */
    files: z.array(FileName).min(1),
    volume: Volume,
    /** légère variation de hauteur à chaque lecture : [min, max], 1 = inchangé */
    pitch: z.tuple([z.number().min(0.5).max(2), z.number().min(0.5).max(2)]).optional(),
    /** un mélange (src/assets/sons/sons.py) cite toutes ses sources */
    source: z.union([Id, z.array(Id).min(1)]),
  })).min(1),
  music: z.array(z.strictObject({ id: Id, file: FileName, volume: Volume, source: Id })).min(1),
  /** moment → bruitage (null = silence voulu) */
  cues: z.record(z.enum(CUES), Id.nullable()),
  /** mêmes moments, mais un autre bruitage pour un deck (d'après son id)… */
  decks: z.record(Id, z.partialRecord(z.enum(CUES), Id)),
  /** … ou pour un monstre */
  enemies: z.record(Id, z.partialRecord(z.enum(CUES), Id)),
  /** … ou pour un objet, gardé ou à usage unique */
  items: z.record(Id, z.partialRecord(z.enum(CUES), Id)).default({}),
  /** première règle qui convient ; sans « act », la règle vaut pour tous les chapitres */
  scenes: z.array(z.strictObject({ scene: z.enum(SCENES), act: PosInt.optional(), music: Id.nullable() })).min(1),
});
export type AudioFile = z.infer<typeof AudioFile>;
