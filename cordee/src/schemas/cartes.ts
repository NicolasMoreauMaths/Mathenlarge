// Cordées, familles de nombres, compagnons, rivaux, météo, paquets, refuge.
import { z } from "zod";
import { Bornes, Condition, EntierNaturel, EntierPositif, Formule, Id, Montant, Part, PointsCoef, Texte, TexteATrous } from "./commun.ts";

export const Nombres = z.strictObject({
  familles: z.array(z.strictObject({
    id: Id,
    valeurs: z.array(EntierPositif).min(1).optional().describe("si la liste est donnée, elle fait foi ; la formule sert à la vérifier"),
    formule: Formule.optional(),
    note: Texte.optional(),
  }).refine((f) => f.valeurs || f.formule, "donner « valeurs » ou « formule »")),
  fiche: z.strictObject({ proprietes: z.array(z.strictObject({ si: Formule, texte: TexteATrous })), decomposition: TexteATrous }),
  reperes: z.array(z.strictObject({ si: Formule, style: Id, texte: TexteATrous, nom: Texte })),
});
export type Nombres = z.infer<typeof Nombres>;

export const Cordee = z.strictObject({
  id: Id, nom: Texte,
  nomPrecis: TexteATrous.optional().describe("« Table de {n} »"),
  repli: z.literal(true).optional().describe("cordée de secours, quand les cartes n'ont rien en commun"),
  valeurs: z.record(z.string(), Formule).optional().describe("nombres utiles à la condition et aux textes"),
  condition: Formule.describe("ns : les nombres dans l'ordre croissant ; k : le nombre de cartes"),
  implique: z.array(Id).min(1).optional().describe("types que ces cartes forment toujours aussi, quand leur nombre le permet : rien à trouver, donc pas de double cordée"),
  bareme: z.array(PointsCoef.extend({ cartes: EntierPositif })).min(1),
  parNiveau: PointsCoef,
  coefDepuis: z.string().optional().describe("la valeur qui sert de coef (Table : le plus grand diviseur commun)"),
  regle: Texte, explication: TexteATrous, enBref: TexteATrous.optional().describe("la même raison en quelques mots, quand ce type est le deuxième d'une double cordée"), exemple: z.array(EntierPositif).min(1),
  cibleQuete: EntierPositif.optional().describe("nombre de cordées à jouer dans la quête du jour ; absent : jamais proposée"),
});
export type Cordee = z.infer<typeof Cordee>;
export const Cordees = z.array(Cordee).min(1);

const gains = { points: Montant.optional(), coef: Montant.optional(), fois: Montant.optional().describe("multiplie le coef"), pieces: Montant.optional() };
/** Ce que fait un compagnon. « quand » : pour chaque carte qui marque, une fois par cordée, pour chaque carte gardée en main, ou à la fin d'une étape réussie. */
export const Effet = z.discriminatedUnion("quand", [
  z.strictObject({ quand: z.literal("carte"), si: Condition.optional(), ...gains, rejoue: EntierPositif.optional().describe("la carte marque autant de fois en plus") }),
  z.strictObject({ quand: z.literal("cordee"), si: Condition.optional(), ...gains }),
  z.strictObject({ quand: z.literal("main"), si: Condition.optional(), ...gains }),
  z.strictObject({ quand: z.literal("finEtape"), pieces: Montant.optional(), ameliore: Id.optional().describe("bonus posé sur une carte du paquet, au hasard"), note: TexteATrous.optional() }),
]);
export type Effet = z.infer<typeof Effet>;

export const Passif = z.strictObject({
  main: z.number().int().optional(), cordees: z.number().int().optional(), echanges: z.number().int().optional(),
  prixFiche: z.number().int().optional(), prixCompagnon: z.number().int().optional(), relanceGratuite: z.number().int().optional(),
});
export type Passif = z.infer<typeof Passif>;

export const Compagnon = z.strictObject({
  id: Id, nom: Texte, nomCourt: Texte.optional(), rarete: Id, effet: Texte,
  effets: z.array(Effet).min(1).optional(),
  passif: Passif.optional().describe("ajouté à chaque étape"),
  compteur: z.strictObject({ depart: z.number(), ajoute: z.number(), quand: z.enum(["finEtape", "nouvelleCordee"]), affichage: TexteATrous }).optional().describe("nombre x qui grandit pendant la partie"),
  copie: z.literal("droite").optional(),
  proposeSi: Formule.optional().describe("le refuge ne le propose que si c'est vrai ; doublons : cartes en double dans le paquet, ameliorees : cartes améliorées"),
  ordre: z.literal(true).optional().describe("son effet dépend de l'ordre des cartes"),
  montreSomme: z.literal(true).optional().describe("l'aperçu écrit la somme des cartes"),
  notion: Texte.optional(), histoire: Texte,
});
export type Compagnon = z.infer<typeof Compagnon>;
export const Compagnons = z.array(Compagnon).min(1);

export const RIVAL_GROUPES = ["doux", "dur", "final"] as const;
/** Règles spéciales d'une étape : défi d'un rival ou météo. */
export const Regles = z.strictObject({
  main: z.number().int().optional(), cordees: z.number().int().optional(), echanges: z.number().int().optional(),
  echangesFixes: EntierNaturel.optional(), maxCartes: EntierPositif.optional(), minCartes: EntierPositif.optional(),
  parite: z.enum(["pair", "impair"]).optional().describe("nombre de cartes à jouer"),
  objectifX: z.number().positive().optional(),
  neutralise: Condition.optional().describe("les cartes qui ne marquent pas"),
  typesUniques: z.literal(true).optional().describe("chaque type de cordée ne sert qu'une fois"),
  pasDeSuite: z.literal(true).optional().describe("pas deux fois de suite le même type de cordée"),
  niveauxUn: z.literal(true).optional().describe("les fiches de révision ne comptent plus"),
  sansBonus: z.literal(true).optional().describe("les cartes améliorées perdent leur bonus"),
  plusPetite: z.literal(true).optional().describe("la plus petite carte de la cordée ne marque pas"),
  plusGrande: z.literal(true).optional().describe("la plus grande carte de la cordée ne marque pas"),
  aveugle: z.literal(true).optional().describe("pas d'aperçu du score"),
  mainNeuve: z.literal(true).optional().describe("la main est remplacée après chaque cordée"),
  endort: z.literal(true).optional().describe("le compagnon le plus à gauche ne fait rien"),
  pousse: z.literal(true).optional().describe("la main gagne une carte après chaque cordée"),
  demiVie: z.literal(true).optional().describe("la main perd une carte après chaque cordée"),
});
export type Regles = z.infer<typeof Regles>;

export const Rival = z.strictObject({
  id: Id, nom: Texte, nomCourt: Texte.optional(), femme: z.literal(true).optional(), discipline: Id, groupe: z.enum(RIVAL_GROUPES),
  defi: Texte, desc: Texte, regles: Regles,
  note: z.strictObject({ si: Formule.optional(), texte: TexteATrous }).optional().describe("rappel affiché pendant l'étape"),
  replique: Texte, histoire: Texte,
});
export type Rival = z.infer<typeof Rival>;
export const Rivaux = z.strictObject({ disciplines: z.array(z.strictObject({ id: Id, nom: Texte, icone: Id })), rivaux: z.array(Rival).min(1) });

export const Meteo = z.strictObject({ id: Id, nom: Texte, icone: Id, desc: Texte, regles: Regles, prime: EntierPositif.optional() });
export type Meteo = z.infer<typeof Meteo>;
export const Meteos = z.array(Meteo).min(1);

export const Paquet = z.strictObject({
  id: Id, nom: Texte, vitrine: z.strictObject({ cartes: z.array(z.union([EntierPositif, z.strictObject({ n: EntierPositif, bonus: Id })])).min(1), icone: Id.optional() }).describe("les cartes montrées en éventail pour présenter le paquet"), desc: Texte, passif: Passif.optional(),
  depart: z.strictObject({
    garde: Bornes.optional().describe("seulement ces cartes"),
    copies: z.strictObject({ nombre: Id, nb: EntierPositif }).optional().describe("exemplaires en plus de chaque nombre de la famille"),
    pieces: EntierPositif.optional(), compagnon: Id.optional().describe("rareté du compagnon tiré au sort"),
    ameliorees: z.array(Id).min(1).optional(),
  }).optional(),
  deblocage: z.strictObject({ texte: Texte, si: Formule }).optional(),
});
export type Paquet = z.infer<typeof Paquet>;
export const Paquets = z.array(Paquet).min(1);

const amelioration = { id: Id, nom: Texte, icone: Id, effet: TexteATrous, points: EntierPositif.optional(), coef: EntierPositif.optional(), fois: z.number().positive().optional(), pieces: EntierPositif.optional() };
const Tirage = z.array(z.strictObject({ id: Id, chance: Part.optional() })).min(1);
export const Refuge = z.strictObject({
  raretes: z.array(z.strictObject({ id: Id, nom: Texte, prix: EntierPositif })),
  tirageRaretes: Tirage.describe("la dernière, sans « chance », prend tout le reste"),
  bonusCartes: z.array(z.strictObject(amelioration)),
  finitions: z.array(z.strictObject({ ...amelioration, nomFeminin: Texte, surcout: EntierNaturel, sansPlace: z.literal(true).optional() })),
  tirageFinitions: Tirage.describe("le reste du temps, pas de finition"),
  outils: z.array(z.strictObject({
    id: Id, nom: Texte, prix: EntierPositif, action: z.enum(["retirer", "copier", "ameliorer"]), bonus: Id.optional(), surCompagnon: z.literal(true).optional(),
    effet: TexteATrous, effetCompagnon: TexteATrous.optional(),
  })),
  offres: z.strictObject({ compagnons: EntierPositif, fiches: EntierPositif, fichesFavorites: EntierPositif, outils: EntierPositif }),
  prix: z.strictObject({ fiche: EntierPositif, relance: EntierPositif, hausseRelance: EntierNaturel, outilSurCompagnon: EntierPositif, partRevente: Part }),
  paquetMinimum: EntierPositif, chanceConseil: Part,
});
export type Refuge = z.infer<typeof Refuge>;
export type Amelioration = { id: string; nom: string; icone: string; effet: string; points?: number | undefined; coef?: number | undefined; fois?: number | undefined; pieces?: number | undefined };
