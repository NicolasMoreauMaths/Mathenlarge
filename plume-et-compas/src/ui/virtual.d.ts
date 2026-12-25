declare module "virtual:content" {
  import type { RawContent } from "../content/types.ts";
  const data: { raw: RawContent; template: unknown };
  export default data;
}
declare module "virtual:assets" {
  const svgs: Record<string, string>;
  export default svgs;
}
/** Vrai seulement dans l'essai des effets de combat (src/scripts/build-essai.ts) ; faux dans le jeu publié. */
declare const __ESSAI__: boolean;
/** Adresse du fichier des effets, avec son numéro de version. */
declare const __EFFETS__: string;
declare module "virtual:essai" {
  import type { Outcome } from "./quizview.ts";
  export const essai: {
    /** réponse donnée d'office, pour comparer les effets sans répondre aux questions */
    reponse(): Outcome | null;
    fini(): void; exercice(tags: string[]): import("../ui/spectacle/preuve.ts").Question | null;
  } | null;
}
declare module "*.webp" { const url: string; export default url; }
declare module "*.svg" { const texte: string; export default texte; }
declare module "*.css" { const texte: string; export default texte; }
