// Habillage hors partie : lien de retour vers le site qui héberge le jeu,
// page des paramètres, textes des succès et du défi du jour, lexique.
// L'interface connaît une liste fermée de réglages ; libellés, valeurs par
// défaut et regroupements vivent dans interface.json.

import { z } from "zod";
import { Id, PosInt, Text } from "./common.ts";
import { MODIFIER_KINDS, RANKS } from "./progress.ts";

/** Réglages que l'interface sait appliquer, et leur forme. */
export const SETTING_KINDS = {
  sound: "toggle",
  music_volume: "range",
  sfx_volume: "range",
  reduce_motion: "toggle",
  effects: "choice",
  auto_continue: "toggle",
  reset_progress: "action",
} as const;
export type SettingId = keyof typeof SETTING_KINDS;
const SettingIdEnum = z.enum(Object.keys(SETTING_KINDS) as [SettingId, ...SettingId[]]);

const Base = { id: SettingIdEnum, label: Text, text: Text.optional(), icon: z.string().optional() };
export const Setting = z.discriminatedUnion("type", [
  z.strictObject({ ...Base, type: z.literal("toggle"), default: z.boolean() }),
  z.strictObject({ ...Base, type: z.literal("range"), min: z.number().int(), max: z.number().int(), default: z.number().int() })
    .refine((s) => s.min < s.max && s.default >= s.min && s.default <= s.max, "attendu : min < max, et default entre les deux"),
  z.strictObject({ ...Base, type: z.literal("choice"), options: z.array(z.strictObject({ id: Id, label: Text })).min(2), default: Id })
    .refine((s) => s.options.some((o) => o.id === s.default), "default : une des options"),
  z.strictObject({ ...Base, type: z.literal("action"), button: Text, confirm: Text, yes: Text, done: Text }),
]);
export type Setting = z.infer<typeof Setting>;

export const Interface = z.strictObject({
  version: z.literal(1),
  /** lien « retour au site » ; null si le jeu est installé seul (ENT, clé USB…) */
  home: z.strictObject({ url: Text, label: Text, hint: Text, menu: Text }).nullable(),
  menu: z.strictObject({ daily: Text, stamps: Text, book: Text, achievements: Text, settings: Text, help: Text, banks: Text, sound_on: Text, sound_off: Text, back: Text }),
  settings: z.strictObject({
    title: Text,
    groups: z.array(z.strictObject({ label: Text, items: z.array(Setting).min(1) })).min(1),
    credits: z.strictObject({ title: Text, text: Text, line: Text }),
    /** auteurs des dessins repris d'ailleurs (mêmes lignes que les crédits sonores) */
    drawing_credits: z.strictObject({
      title: Text, text: Text,
      sources: z.array(z.strictObject({ id: Id, title: Text, author: Text, license: Text, url: z.url() })).min(1),
    }),
  }),
  /** pendant une grande scène d'effets */
  effects: z.strictObject({ skip: Text }),
  achievements: z.strictObject({
    title: Text, lead: Text, count: Text, progress: Text, unlocked: Text, earned: Text,
    secret_name: Text, secret_text: Text,
    ranks: z.record(z.enum(RANKS), Text),
    /** XP gagnée sur Mathenlarge pour chaque succès, une seule fois (../xp-ateliers.js) */
    site_xp: z.record(z.enum(RANKS), PosInt), site_lead: Text, site_gain: Text, site_each: Text,
  }),
  /** carnet des monstres */
  book: z.strictObject({
    title: Text, lead: Text, count: Text, unknown: Text, weak: Text, advice: Text, no_weak: Text, met: Text, beaten: Text, never_beaten: Text,
    moves: Text, moves_hidden: Text, first: Text, fresh: Text,
  }),
  daily: z.strictObject({
    title: Text, lead: Text, code: Text, start: Text, retry: Text, replace: Text,
    best: Text, none: Text, todo: Text, points: Text, levels: Text, today: Text, streak: Text, week: Text, score: Text, record: Text, done: Text,
    kinds: z.record(z.enum(MODIFIER_KINDS), Text),
  }),
  /** carnet de tampons du défi du jour */
  stamps: z.strictObject({
    title: Text, lead: Text, rule: Text, short: Text, count: Text, none: Text,
    total: Text, streak: Text, best: Text, month: Text,
    kinds: z.record(z.enum(["done", "won"]), Text),
    today: Text, prev: Text, next: Text, before: Text,
    milestones: Text, milestones_lead: Text, earned: Text,
    todo: Text, go: Text, open: Text,
    /** fin d'une partie du jour, et tampon gagné en cours de partie */
    got: z.record(z.enum(["done", "won"]), Text), missing: Text, old: Text, already: Text, toast: Text, toast_text: Text,
    /** dessins de ce qui pose le tampon (effets) */
    tools: z.strictObject({ done: z.string(), won: z.string() }),
  }),
  /** choix du deck au début d'une partie */
  decks: z.strictObject({ title: Text, lead: Text, styles: Text, styles_lead: Text, cards: Text, relic: Text, more: Text, own: Text, daily: Text, legendary: Text, legendary_text: Text }),
  glossary: z.strictObject({ title: Text, lead: Text, also: Text }),
});
export type Interface = z.infer<typeof Interface>;
