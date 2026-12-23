import { z } from "zod";
import { Color, Id } from "./common.ts";

const Size = z.string().regex(/^\d+x\d+$/, "taille attendue : « largeurxhauteur », par exemple « 2x1 »");
/** Les images du jeu. Fichier fabriqué par atelier/manifeste.py à partir de modèles et de textures libres : ne pas le modifier à la main. */
export const Sprites = z.strictObject({
  objects: z.record(Id, z.record(Size, z.tuple([z.number(), z.number(), z.number().positive(), z.number().positive()])))
    .describe("meuble → taille au sol → place de l'image par rapport à la case du haut à gauche (x, y, largeur, hauteur, en cases) ; fichier images/objets/<meuble>-<taille>.webp"),
  textures: z.record(Id, z.number().int().positive()).describe("sol ou mur → largeur en cases avant de se répéter ; fichier images/textures/<nom>.webp"),
  figures: z.array(Id).min(1).describe("personnages ; fichiers images/personnages/<nom>.webp et <nom>-calm, -uneasy, -caught"),
  player: Id.describe("le personnage du joueur"),
  fixtures: z.strictObject({ water: Id, sill: Id, door: Id, window: Id, sconce: Id }).describe("ce que l'enquête ne décrit pas pièce par pièce : deux textures, puis trois objets de taille 1x1"),
  sheet: z.strictObject({ width: z.number().int(), height: z.number().int(), cell: z.number(), foot: z.number(), steps: z.number().int() }).describe("planche de marche : taille d'une image, points par case, distance des pieds au bas, nombre de pas"),
});
export type Sprites = z.infer<typeof Sprites>;

/** La lumière que donnent certains meubles */
export const Lights = z.record(Id, z.strictObject({ radius: z.number().min(0.5).max(6), color: Color, height: z.number().min(0).max(2), flicker: z.boolean().optional() }));
export type Lights = z.infer<typeof Lights>;
