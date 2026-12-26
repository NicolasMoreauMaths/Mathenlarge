import { z } from "zod";
import { Ast } from "./ast.ts";
import { Id, OpId, PosInt, shortText } from "./common.ts";
import { VerdictPanel } from "./panels.ts";
import { ValidationRules } from "./rules-of-scene.ts";
import { Stage } from "./stage.ts";

/** Ce qu'on fait dans une esquisse : rencontrer une seule nouveauté, la refaire ailleurs, ou la mélanger à ce qu'on sait déjà. */
export const SKETCH_KINDS = ["découvrir", "refaire", "mélanger"] as const;
export const SketchKind = z.enum(SKETCH_KINDS);
export type SketchKind = z.infer<typeof SketchKind>;

/** Une esquisse : un niveau court avant une grande scène. Ni histoire ni enquête : une petite mission, droit à l'atelier. */
export const Sketch = z.strictObject({
  id: Id,
  kind: SketchKind,
  title: shortText(34),
  mission: shortText(110),
  /** Le bloc rencontré ici pour la première fois : une fiche le présente avant de commencer. */
  new_block: OpId.optional(),
  /** L'unique idée du niveau : dite en réussissant. */
  idea: shortText(130),
  /** Conseils du guide qui n'ont rien à faire dans ce niveau : ils attendent le suivant. */
  hush: z.array(z.enum(["slot", "menu", "coordinates", "boxes"])).optional(),
  /** Le quadrillage aide à compter les pas. */
  grid: z.boolean().default(false),
  /** Les zones reprennent des objets déjà dessinés pour la grande scène : même nom, mêmes mesures, autre place. */
  stage: Stage,
  available_blocks: z.array(OpId).min(1),
  starter_ast: Ast,
  solution_ast: Ast,
  validation_rules: ValidationRules,
  hints: z.array(shortText(190)).min(1).max(3),
  par_block_count: PosInt,
  verdicts: z.strictObject({ success: VerdictPanel, missed: VerdictPanel }),
});
export type Sketch = z.infer<typeof Sketch>;

/** Les mots communs à toutes les esquisses. */
export const SketchWords = z.strictObject({
  name: shortText(20), names: shortText(20), big: shortText(30),
  kinds: z.strictObject({ découvrir: shortText(24), refaire: shortText(24), mélanger: shortText(24) }),
  new_block: shortText(24), remember: shortText(20), skipped: shortText(24), chapter: shortText(120), locked: shortText(60),
});
