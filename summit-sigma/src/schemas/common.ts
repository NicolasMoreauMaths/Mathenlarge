import { z } from "zod";

/** Identifiant : minuscules, chiffres et tirets (ex. « c1-a3 »). */
export const Id = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "identifiant attendu en minuscules-avec-tirets (sans accent ni espace)");

export const Text = z.string().trim().min(1, "texte vide");
export const shortText = (max: number) => Text.max(max, `texte trop long (${max} caractères au plus)`);

export const Color = z.string().regex(/^#[0-9A-F]{6}$/, "couleur attendue sous la forme #RRGGBB en majuscules");
export const PosInt = z.number().int().positive();
export const NonZeroInt = z.number().int().refine((n) => n !== 0, "zéro interdit ici");

/** Dimensions d'une salle, en tuiles : une salle = un écran, toujours entier à l'écran. */
export const TILE = 8, COLS = 40, ROWS = 22;

/** Coordonnée en tuiles, au demi près. */
export const Tiles = z.number().multipleOf(0.5);
export const TileSize = Tiles.positive();
/** Rectangle en tuiles : coin haut gauche, largeur, hauteur. */
export const rect = { x: Tiles.min(0), y: Tiles.min(0), w: TileSize, h: TileSize };
/** Objet rond posé sur son centre. */
export const point = { x: Tiles.min(0), y: Tiles.min(0) };

export const LEVELS = ["6e", "5e", "4e", "3e", "2nde", "1ère"] as const;
export const Level = z.enum(LEVELS);
export type Level = z.infer<typeof Level>;

export const MECHANICS = ["pulse", "sign", "vector", "mirror", "ratio", "charge"] as const;
export const MechanicId = z.enum(MECHANICS);
export type MechanicId = z.infer<typeof MechanicId>;

export const TECHNIQUES = ["jump", "dash", "wall-jump", "climb", "dash-jump", "spring", "refill"] as const;
export const Technique = z.enum(TECHNIQUES);

export const MEDALS = ["argent", "or", "sigma"] as const;
export const Medal = z.enum(MEDALS);
export type Medal = z.infer<typeof Medal>;
