// Banques de dossiers : les copies à contrôler.
// Toutes les règles qui ne concernent qu'un seul dossier sont ici, pour servir
// aussi bien au script de vérification qu'à l'import d'une banque dans le jeu.

import { z } from "zod";
import { FaultCodeId, Id, Level, RichText, Text, VALID_COPY, uniqueList } from "./common.ts";

export const Line = z.strictObject({
  id: Id,
  /** la ligne en texte simple : toujours lisible seule (lecteur d'écran, secours) */
  text: Text,
  /** la même ligne en LaTeX, sans $ : affichée à la place du texte quand elle existe */
  math_latex: Text.refine((s) => !s.includes("$"), "écrire le LaTeX sans les $").optional(),
  /** méthode des flèches : l'opération écrite sur la flèche de gauche et sur celle de droite, entre la ligne d'avant et celle-ci */
  op_left: Text.optional(),
  op_right: Text.optional(),
});
export type Line = z.infer<typeof Line>;

const common = {
  id: Id,
  theme: Id,
  level: Level,
  difficulty: z.number().int().min(1).max(5),
  /** jamais de vrai nom d'élève : le format l'impose */
  student_alias: z.string().regex(/^Copie #[A-Z]{1,2}-\d{1,3}$/, "alias anonyme attendu, comme « Copie #A-14 »"),
  /** codes que cette copie permet de contrôler, qu'elle soit juste ou fausse */
  directive_tags: uniqueList(FaultCodeId.refine((c) => c !== VALID_COPY, `${VALID_COPY} n'est pas une règle à contrôler`)).min(1),
  /** énoncé et explication : maths possibles entre $…$ */
  prompt: RichText,
  lines: z.array(Line).min(2, "au moins 2 lignes attendues"),
  explanation: RichText,
};

const ValidDossier = z.strictObject({
  ...common,
  is_valid: z.literal(true),
  fault_line_id: z.null({ error: "copie valide : fault_line_id doit être null" }),
  fault_code: z.literal(VALID_COPY, { error: `copie valide : fault_code doit être « ${VALID_COPY} »` }),
});

const InvalidDossier = z.strictObject({
  ...common,
  is_valid: z.literal(false),
  /** la PREMIÈRE ligne fausse ; les suivantes peuvent en découler */
  fault_line_id: z.string({ error: "copie invalide : fault_line_id doit désigner la ligne fautive" }),
  fault_code: FaultCodeId.refine((c) => c !== VALID_COPY, `copie invalide : fault_code ne peut pas être « ${VALID_COPY} »`),
});

export const Dossier = z
  .discriminatedUnion("is_valid", [ValidDossier, InvalidDossier], { error: "is_valid attendu : true ou false" })
  .superRefine((d, ctx) => {
    const ids = d.lines.map((l) => l.id);
    const issue = (path: string, message: string) => ctx.addIssue({ code: "custom", path: [path], message });
    if (new Set(ids).size !== ids.length) issue("lines", "deux lignes portent le même id");
    d.lines.forEach((l, i) => {
      if (!l.op_left !== !l.op_right) issue("lines", `${l.id} : une flèche de chaque côté attendue (op_left et op_right)`);
      if (l.op_left && i === 0) issue("lines", `${l.id} : pas de flèches avant la première ligne`);
      if (l.op_left !== l.op_right && l.id !== d.fault_line_id) issue("lines", `${l.id} : flèches différentes à gauche et à droite, alors que l'erreur n'est pas sur cette ligne`);
    });
    if (d.is_valid) return;
    if (!ids.includes(d.fault_line_id)) {
      issue("fault_line_id", `« ${d.fault_line_id} » n'est l'id d'aucune ligne (lignes : ${ids.join(", ")})`);
    }
    if (!d.directive_tags.includes(d.fault_code)) {
      issue("directive_tags", `doit contenir le code de l'erreur (${d.fault_code})`);
    }
  });
export type Dossier = z.infer<typeof Dossier>;

export const BankMeta = z.strictObject({
  /** identique au nom du fichier, sans .json */
  id: Id,
  title: Text,
  /** si présents, tous les dossiers de la banque doivent avoir ce thème / ce niveau */
  theme: Id.optional(),
  level: Level.optional(),
  author: Text.optional(),
});
export type BankMeta = z.infer<typeof BankMeta>;

/** Enveloppe d'un fichier de banque ; les dossiers sont vérifiés un par un ensuite. */
export const BankEnvelope = z.strictObject({
  version: z.literal(1),
  bank: BankMeta,
  dossiers: z.array(z.unknown()).min(1),
});

export const BankFile = BankEnvelope.extend({ dossiers: z.array(Dossier).min(1) });
export type BankFile = z.infer<typeof BankFile>;
