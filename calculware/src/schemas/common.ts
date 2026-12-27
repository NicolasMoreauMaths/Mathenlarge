import { z } from "zod";

/** Identifiant : minuscules, chiffres et tirets (ex. « tartine-baguette-03 »). */
export const Id = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "identifiant attendu en minuscules-avec-tirets (sans accent ni espace)");

export const Text = z.string().trim().min(1, "texte vide");
/** Texte court, affiché pendant l'action. */
export const shortText = (max: number) => Text.max(max, `texte trop long (${max} caractères au plus)`);

/** Une consigne qui parle du geste : la même pour tous, ou une au doigt et une à la souris. */
export const byDevice = <T extends z.ZodType<string>>(text: T) => z.union([text, z.strictObject({ touch: text, mouse: text })]);
export type ByDevice = string | { touch: string; mouse: string };

export const Color = z.string().regex(/^#[0-9A-F]{6}$/, "couleur attendue sous la forme #RRGGBB en majuscules");
export const PosInt = z.number().int().positive();

/** Une formule du petit langage de src/engine/math/expr.ts (ex. « 180 - a - b »). */
export const Formula = Text.brand<"Formula">();
/** Un texte à trous : « {a|part|parts} de sirop » est rempli avec les paramètres. */
export const Template = Text;

export const LEVELS = ["6e", "5e", "4e", "3e"] as const;
export const Level = z.enum(LEVELS);
export type Level = z.infer<typeof Level>;

export const THEMES = ["fractions", "angles", "ratios", "mental", "graphs", "conversions", "algebra", "geometry", "probability"] as const;
export const Theme = z.enum(THEMES);
export type Theme = z.infer<typeof Theme>;

export const MECHANICS = ["click_target", "slider_match", "drag_sort", "keypad_fast", "angle_dial", "cut_bar", "swipe", "catch", "whack", "stop", "hop", "link", "fill_up", "tap_count", "paint", "place_point", "pop_order", "hold_fill", "slice", "drive", "sling", "roll", "stack", "knock", "balance", "crane", "pull", "rope", "catapult",
  "fish", "cannon", "maze", "scratch", "memory", "shell", "combo", "abacus", "stamp", "trace", "snake", "flap", "bump", "kick", "dart", "vacuum", "rails", "crank", "search", "cross", "invaders", "orbit", "land", "laser", "chute", "dig", "lasso", "swing", "photo", "steps", "shake", "pour", "pinch", "level", "duo", "thumbs", "scroll",
  "rescue", "hammer", "curling", "bridge", "lap", "pivot", "leveler", "ride", "lift", "share", "frame", "mirror", "zoom", "glide", "mix", "beat", "flash", "pilot", "unload", "tug",
  "wheel", "bag", "cube", "flip", "streak", "bet", "axle", "rain", "hoist", "grow", "swivel", "ray", "tear"] as const;
export const Mechanic = z.enum(MECHANICS);
export type Mechanic = z.infer<typeof Mechanic>;

export const RARITIES = ["commun", "peu-commun", "rare", "legendaire"] as const;
export const Rarity = z.enum(RARITIES);
export type Rarity = z.infer<typeof Rarity>;

export const MODES = ["story", "mixtape", "free", "training", "relay", "daily"] as const;
export const Mode = z.enum(MODES);
export type Mode = z.infer<typeof Mode>;
