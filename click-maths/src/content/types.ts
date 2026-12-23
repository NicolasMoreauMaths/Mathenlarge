import type { Amelioration, Bulletin, Classe, Competence, Images, Listes, Personnalisation, Reglages, Reponses, Scenes, Sons, Succes } from "../schemas/jeu.ts";
import type { Methode, Questions } from "../schemas/savoir.ts";

export type ArbreTextes = { [cle: string]: string | string[] | ArbreTextes };

/** Les fichiers de src/data/ (sans leur « .json »). Les questions, elles, ont un fichier par thème. */
export const FICHIERS = ["classes", "ameliorations", "reglages", "methodes", "listes", "reponses", "competences", "succes", "bulletin", "sons", "textes", "images", "scenes", "personnalisation"] as const;
export type Fichier = (typeof FICHIERS)[number];
/** Contenu brut, tel que lu dans les fichiers JSON (pas encore vérifié). */
export type ContenuBrut = Record<Fichier, unknown> & { questions: { fichier: string; donnees: unknown }[] };

/** Contenu vérifié : c'est tout ce que le moteur et l'interface connaissent du jeu. */
export type Contenu = {
  classes: Classe[]; ameliorations: Amelioration[]; reglages: Reglages; questions: Questions[]; methodes: Methode[]; listes: Listes; reponses: Reponses;
  competences: Competence[]; succes: Succes[]; bulletin: Bulletin; sons: Sons; images: Images; scenes: Scenes; personnalisation: Personnalisation; textes: ArbreTextes;
};

export type Probleme = { niveau: "erreur" | "avertissement"; fichier: string; ou: string; message: string };
export type Rapport = { problemes: Probleme[]; contenu: Contenu | null; bilan: Record<string, number> };
