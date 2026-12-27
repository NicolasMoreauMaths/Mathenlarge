import { z } from "zod";
import { Id, PosInt, Text } from "./common.ts";

/** Les panneaux du matin, et ce que le guide peut montrer du doigt */
export const TABS = ["menu", "pantry", "shop", "team", "decor", "ledger"] as const;
export type Tab = (typeof TABS)[number];
export const TARGETS = ["none", "scene", "news", "tab_menu", "tab_pantry", "tab_shop", "tab_ledger", "tab_team", "tab_decor", "radio", "automation", "first_item", "first_price", "first_promo", "ingredient", "item", "goal", "till", "forecast", "break_even", "open", "ticket", "profit", "next", "audit"] as const;

/** Un conseil de la tante. {clients} : clients attendus aujourd'hui ; {couts} : coûts fixes d'une journée. Dans le texte, [[marge_unitaire|ta marge]] ouvre le mot du lexique. */
export const GuideStep = z.strictObject({
  id: Id,
  /** absent : tous les scénarios (au premier passage seulement) */
  scenario_id: Id.optional(),
  /** montrée ce jour-là… */
  day: PosInt.optional(),
  /** … ou le matin où cette étape du chemin vient d'être franchie */
  after: Id.optional(),
  /** dans un kiosque qui reprend les conseils d'un autre (guide_from) : ce conseil prend la place de celui-là */
  replaces: Id.optional(),
  /** le reste de l'écran attend : on avance en faisant le geste */
  lock: z.boolean().default(false),
  moment: z.enum(["morning", "evening", "audit"]),
  target: z.enum(TARGETS),
  /** l'ingrédient montré, si target = ingredient */
  ingredient_id: Id.optional(),
  /** l'article montré, si target = item */
  recipe_id: Id.optional(),
  /** ouvre ce panneau en arrivant à l'étape */
  tab: z.enum(TABS).optional(),
  title: Text.max(50),
  text: Text.max(330),
  /** ce que le joueur doit faire pour continuer ; next : lire, puis toucher le bouton */
  until: z.discriminatedUnion("type", [
    z.strictObject({ type: z.literal("next") }),
    z.strictObject({ type: z.literal("tab"), tab: z.enum(TABS) }),
    z.strictObject({ type: z.literal("order"), ingredient_id: Id, packs: PosInt }),
    /** de quoi servir tous les clients attendus */
    z.strictObject({ type: z.literal("enough"), ingredient_id: Id }),
    /** monter le prix de cet article au moins jusque-là */
    z.strictObject({ type: z.literal("price"), recipe_id: Id, at_least: z.number().positive() }),
    /** préparer cet article dans l'atelier recette */
    z.strictObject({ type: z.literal("recipe"), recipe_id: Id }),
    z.strictObject({ type: z.literal("open") }),
  ]),
});
export type GuideStep = z.infer<typeof GuideStep>;

export const GuideFile = z.strictObject({
  version: z.literal(1),
  host: z.strictObject({ name: Text.max(30), image: Text }),
  steps: z.array(GuideStep).min(1),
});
export type Guide = z.infer<typeof GuideFile>;
