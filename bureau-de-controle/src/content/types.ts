import type { Directive, Mix } from "../schemas/directives.ts";
import type { BankMeta, Dossier } from "../schemas/dossiers.ts";
import type { Achievement } from "../schemas/achievements.ts";
import type { FaultCode } from "../schemas/fault-codes.ts";
import type { HouseholdFile } from "../schemas/household.ts";
import type { StoryFile } from "../schemas/story.ts";
import type { Texts } from "../schemas/texts.ts";
import type { VisitorsFile } from "../schemas/visitors.ts";
import type { DayCoverage } from "./coverage.ts";

/** Contenu brut, tel que lu dans les fichiers JSON (pas encore vérifié). */
export type RawContent = {
  faultCodes: unknown;
  directives: unknown;
  texts: unknown;
  visitors: unknown;
  household: unknown;
  story: unknown;
  achievements: unknown;
  banks: { file: string; data: unknown }[];
};

/** Contenu vérifié : c'est tout ce que le moteur connaîtra du jeu. */
export type Content = {
  faultCodes: Record<string, FaultCode>;
  mix: Mix;
  minBalance: number;
  directives: Directive[];
  banks: BankMeta[];
  dossiers: Dossier[];
  /** textes de l'interface */
  texts: Texts;
  /** décor vivant du guichet ; le moteur ne s'en sert pas */
  visitors: VisitorsFile;
  /** le budget du soir : dépenses, évènements, conséquences */
  household: HouseholdFile;
  /** le fil rouge : rencontres, objectif, fins */
  story: StoryFile;
  achievements: Achievement[];
};

export type Issue = { level: "error" | "warning"; file: string; where: string; message: string };

export type ValidationReport = {
  ok: boolean;
  issues: Issue[];
  /** null dès qu'il y a une erreur */
  content: Content | null;
  stats: {
    faultCodes: number;
    days: number;
    banks: number;
    dossiers: number;
    valid: number;
    invalid: number;
    /** nombre de copies fautives par code */
    byCode: Record<string, number>;
    /** codes qu'aucun jour ne vérifie encore */
    idleCodes: string[];
    /** vide si une erreur empêche de compter les copies de façon fiable */
    coverage: DayCoverage[];
  };
};
