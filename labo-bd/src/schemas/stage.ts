import { z } from "zod";
import { Id, shortText, Text } from "./common.ts";

const Value = z.union([z.number(), z.string()]);

/** Un personnage ou une machine de la scène. « hero » est toujours le héros choisi. Un personnage est repéré par ses pieds (un point). */
export const StageActor = z.strictObject({
  id: Id,
  name: shortText(28),
  /** Dessin : « hero », un membre du casting, ou un objet de la réserve. */
  sprite: Id,
  x: z.number(), y: z.number(),
  direction: z.number(),
  costume: Text,
  costumes: z.array(Text).min(1),
  visible: z.boolean().default(true),
  /** L'élève peut-il lui donner des blocs ? */
  editable: z.boolean(),
});
export type StageActor = z.infer<typeof StageActor>;

/** Un rectangle de la scène (x, y : son centre). `hazard` : y passer quand elle est « on » bloque la scène. */
export const Zone = z.strictObject({
  id: Id,
  name: shortText(30),
  /** Dessin emprunté à une autre scène : « scène/zone ». */
  art: z.string().regex(/^[^/]+\/[^/]+$/).optional(),
  /** Pas de dessin : un objet de la scène la montre déjà (la porte d'un train, par exemple). */
  bare: z.literal(true).optional(),
  kind: z.enum(["goal", "door", "laser", "wall", "ink", "lamp", "button", "screen", "machine", "floor"]),
  x: z.number(), y: z.number(), w: z.number().positive(), h: z.number().positive(),
  state: z.enum(["on", "off"]),
  hazard: z.boolean(),
  /** Allumage régulier, en secondes. La boîte `variable` vaut 1 quand la zone est allumée, 0 sinon. */
  cycle: z.strictObject({ on: z.number().positive(), off: z.number().positive(), phase: z.number().min(0), variable: Text.optional() }).optional(),
  /** Ce que dit la case quand le héros s'y fait prendre. */
  blocked_text: shortText(130).optional(),
  /** Le raté de dessin animé qui va avec (voir gags.json). */
  gag: Id.optional(),
}).refine((z) => !z.hazard || (z.blocked_text !== undefined && z.gag !== undefined), "une zone dangereuse a besoin de `blocked_text` et de `gag`");
export type Zone = z.infer<typeof Zone>;

/** Une condition sur l'état de la scène. */
export const Given = z.discriminatedUnion("type", [
  z.strictObject({ type: z.literal("costume"), actor: Id, costume: Text }),
  z.strictObject({ type: z.literal("zone"), zone: Id, state: z.enum(["on", "off"]) }),
  z.strictObject({ type: z.literal("in_zone"), actor: Id, zone: Id }),
  z.strictObject({ type: z.literal("variable"), name: Text, equals: Value }),
]);
export type Given = z.infer<typeof Given>;

export const Trigger = z.discriminatedUnion("type", [
  z.strictObject({ type: z.literal("said"), actor: Id, text: Text }),
  z.strictObject({ type: z.literal("said_any"), actor: Id }),
  z.strictObject({ type: z.literal("message"), message: Text }),
  z.strictObject({ type: z.literal("touch"), actor: Id, zone: Id }),
  z.strictObject({ type: z.literal("costume"), actor: Id, costume: Text }),
]);
export type Trigger = z.infer<typeof Trigger>;

export const Effect = z.discriminatedUnion("type", [
  z.strictObject({ type: z.literal("say"), actor: Id, text: shortText(130) }),
  z.strictObject({ type: z.literal("zone"), zone: Id, state: z.enum(["on", "off"]) }),
  z.strictObject({ type: z.literal("costume"), actor: Id, costume: Text }),
  z.strictObject({ type: z.literal("onomatopoeia"), text: shortText(14) }),
  /** Une machine du décor ajoute un nombre à une boîte. */
  z.strictObject({ type: z.literal("variable"), name: Text, change: z.number() }),
  /** Blocage scénarisé : la scène s'arrête et explique ce qui s'est passé. */
  z.strictObject({ type: z.literal("block"), text: shortText(170), gag: Id, /** À qui il arrive ; par défaut, au héros. */ on: Id.optional() }),
]);
export type Effect = z.infer<typeof Effect>;

/** Le décor réagit à l'élève. Pour un même évènement, seule la première réaction dont les conditions sont remplies se joue. */
export const Reaction = z.strictObject({
  id: Id,
  when: Trigger,
  given: z.array(Given).optional(),
  /** Attente avant l'effet, en secondes. */
  delay: z.number().positive().optional(),
  do: z.array(Effect).min(1),
});
export type Reaction = z.infer<typeof Reaction>;

/**
 * Une piste graduée posée dans le décor : une distance se lit dessus, sans repère.
 * `piste` : un couloir de course ; `ruban` : un mètre déroulé ; `droite` : la droite graduée des maths.
 * Elle va de `from` à `to` le long de `axis`, à la hauteur (ou à l'abscisse) `at`. Le 0 est en `zero` (par défaut au départ, `from`).
 */
export const Track = z.strictObject({
  look: z.enum(["piste", "ruban", "droite"]),
  axis: z.enum(["x", "y"]),
  at: z.number(), from: z.number(), to: z.number(),
  zero: z.number().optional(),
  /** Un trait tous les `step`, un nombre tous les `label`. */
  step: z.number().positive(), label: z.number().positive(),
  /** Le mot écrit au bout : « pas », « x »… */
  name: shortText(10).optional(),
  /** Les personnages (en plus de celui qu'on programme) dont la place se lit sur la piste : le modèle à imiter, par exemple. */
  follow: z.array(Id).max(3).optional(),
  /** Le curseur suit le personnage même de loin : deux pistes ainsi réglées font les deux axes d'un repère, sans le quadrillage. */
  far: z.boolean().optional(),
});
export type Track = z.infer<typeof Track>;

export const Stage = z.strictObject({
  backdrop: Id,
  /** Le repère affiché. En 6e, l'origine est dans le coin : aucun nombre négatif. */
  view: z.strictObject({ x_min: z.number(), x_max: z.number(), y_min: z.number(), y_max: z.number(), grid: z.number().positive() }),
  actors: z.array(StageActor).min(1),
  zones: z.array(Zone),
  /** Les boîtes (variables). `note` dit à l'élève ce qu'elle contient. */
  variables: z.array(z.strictObject({ name: shortText(24), initial: Value, note: shortText(110) })),
  lists: z.array(z.strictObject({ name: shortText(24), initial: z.array(Value), note: shortText(110) })),
  messages: z.array(shortText(24)),
  reactions: z.array(Reaction),
  /**
   * Qui répond au bloc « demander » : `by`, un personnage ou une machine de la scène (plusieurs : chacun son tour) ;
   * `voice`, quelqu'un qu'on ne voit pas (« Phylactère, dans l'oreillette »). Sans rien : le premier autre personnage visible.
   */
  reply: z.strictObject({ by: z.union([Id, z.array(Id).min(1).max(6)]).optional(), voice: shortText(34).optional(), /** La question déjà écrite dans le bloc « demander » de la réserve. Elle ne change rien au résultat : elle dit à qui on parle. */ question: shortText(40).optional() }).refine((r) => !(r.by !== undefined && r.voice !== undefined), "`reply` : `by` ou `voice`, pas les deux").optional(),
  /** Les pistes graduées. Quand il y en a, la scène ne montre pas le repère à deux axes. */
  tracks: z.array(Track).max(4).optional(),
  /** Des traits déjà tracés au sol avant que la scène commence : ce qu'un niveau d'avant a dessiné, et qui reste. */
  inked: z.array(z.array(z.tuple([z.number(), z.number()])).min(2)).max(6).optional(),
});
export type Stage = z.infer<typeof Stage>;
