import { z } from "zod";

/** Identifiant : minuscules, chiffres et tirets. */
export const Id = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "identifiant attendu en minuscules-avec-tirets (sans accent ni espace)");
export const Text = z.string().trim().min(1, "texte vide");
export const shortText = (max: number) => Text.max(max, `texte trop long (${max} caractères au plus)`);
export const PosInt = z.number().int().positive();
export const Color = z.string().regex(/^#[0-9A-F]{6}$/, "couleur attendue sous la forme #RRGGBB en majuscules");

/** Une tuile fait 8 pixels du moteur ; un mètre (un nœud de la corde) fait deux tuiles. */
export const TILE = 8, METRE = 16;
export const Tiles = z.number().multipleOf(0.5);
