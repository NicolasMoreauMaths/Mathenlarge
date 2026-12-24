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
declare const __SPECTACLE__: boolean;
declare module "virtual:spectacle" {
  import type { Outcome } from "./quizview.ts";
  import type { Spectacle } from "./spectacle/spectacle.ts";
  export const spectacle: {
    effets: Spectacle | null;
    /** réponse donnée d'office, pour comparer les effets sans répondre aux questions */
    reponse(): Outcome | null;
    fini(): void;
  } | null;
}
declare module "*.webp" { const url: string; export default url; }
