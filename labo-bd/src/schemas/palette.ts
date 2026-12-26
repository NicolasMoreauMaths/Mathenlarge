import { z } from "zod";
import { Color, Id, Level, OpId, shortText, Text } from "./common.ts";

export const SHAPES = ["hat", "stack", "c_block", "c_else", "cap", "reporter", "boolean"] as const;
export const Shape = z.enum(SHAPES);
export type Shape = z.infer<typeof Shape>;

/** Où un bloc peut s'accrocher. `previous`/`next` : au-dessus/au-dessous ; `body`/`else` : dans un creux ; `value`/`condition` : dans une case. */
export const PORTS = ["previous", "next", "body", "else", "value", "condition"] as const;
export const Port = z.enum(PORTS);

/** Une forme : son contour, ses ports, et ce qui la distingue sans la couleur (daltonisme). */
export const ShapeDef = z.strictObject({
  id: Shape,
  name: shortText(40),
  outline: z.enum(["bombé", "encoche", "mâchoire", "double-mâchoire", "fond-plat", "arrondi", "hexagone"]),
  ports: z.array(Port).min(1),
  meaning: shortText(140),
});

/** Le type d'une case. Les trois premiers acceptent un bloc rond ou pointu ; les autres sont des menus. */
export const PARAM_TYPES = ["number", "text", "boolean", "direction", "variable", "list", "message", "costume", "target", "actor", "key", "stop", "custom_block", "param"] as const;
export const ParamType = z.enum(PARAM_TYPES);
export type ParamType = z.infer<typeof ParamType>;

export const Param = z.strictObject({
  name: z.string().regex(/^[a-z][a-z0-9_]*$/),
  type: ParamType,
  /** Valeur posée d'avance dans la case ; absente : la case arrive vide ou prend le premier choix du menu. */
  default: z.union([z.number(), z.string()]).optional(),
  min: z.number().optional(),
  max: z.number().optional(),
  options: z.array(z.strictObject({ value: z.union([z.number(), z.string()]), label: Text })).min(1).optional(),
});
export type Param = z.infer<typeof Param>;

export const Family = z.strictObject({
  id: Id,
  name: shortText(30),
  /** Fond du bloc, contour encré et texte : le contraste texte/fond est vérifié (7:1 au moins). */
  color: Color,
  border: Color,
  text: Color,
  /** Pictogramme de la famille, pour ne pas s'appuyer sur la seule couleur. */
  icon: Id,
  description: shortText(140),
});

export const Block = z.strictObject({
  op: OpId,
  family: Id,
  shape: Shape,
  /** Le texte du bloc, comme dans Scratch : « avancer de {steps} pas ». */
  label: shortText(80),
  /** La classe où le programme officiel l'introduit. */
  level: Level,
  /** Hors programme au collège : jamais dans l'histoire principale, seulement dans les hors-série et l'atelier libre. */
  bonus: z.boolean().optional(),
  params: z.array(Param),
  /** Ce que rend un bloc rond. */
  returns: z.enum(["number", "text", "any", "boolean"]).optional(),
  help: shortText(170),
});
export type Block = z.infer<typeof Block>;

export const Palette = z.strictObject({
  shapes: z.array(ShapeDef).length(SHAPES.length),
  families: z.array(Family).length(8, "8 familles attendues"),
  blocks: z.array(Block).min(1),
});
export type Palette = z.infer<typeof Palette>;
