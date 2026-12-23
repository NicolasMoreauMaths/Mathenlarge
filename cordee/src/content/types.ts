import type { Compagnon, Cordee, Meteo, Nombres, Paquet, Refuge, Rival } from "../schemas/cartes.ts";
import type { Programme, Progression, Question } from "../schemas/savoir.ts";
import type { Reglages, Sons } from "../schemas/reglages.ts";
import type { Audio, Credits, Decors, Effets } from "../schemas/habillage.ts";
import type { Aide } from "../schemas/aide.ts";
import type { Dessins } from "../schemas/dessins.ts";

export type ArbreTextes = { [cle: string]: string | string[] | ArbreTextes };

/** Contenu brut, tel que lu dans les fichiers JSON (pas encore vérifié). */
export type ContenuBrut = {
  reglages: unknown; nombres: unknown; cordees: unknown; compagnons: unknown; rivaux: unknown; meteos: unknown; paquets: unknown;
  refuge: unknown; aide: unknown; programme: unknown; progression: unknown; textes: unknown; sons: unknown;
  decors: unknown; effets: unknown; audio: unknown; credits: unknown;
  questions: { fichier: string; donnees: unknown }[];
  dessins: { fichier: string; donnees: unknown }[];
};

/** Contenu vérifié : c'est tout ce que le moteur et l'interface connaissent du jeu. */
export type Contenu = {
  reglages: Reglages; nombres: Nombres; cordees: Cordee[]; compagnons: Compagnon[];
  disciplines: { id: string; nom: string; icone: string }[]; rivaux: Rival[]; meteos: Meteo[]; paquets: Paquet[];
  refuge: Refuge; aide: Aide; programme: Programme; progression: Progression; questions: Question[];
  textes: ArbreTextes; sons: Sons; dessins: Dessins;
  decors: Decors; effets: Effets; audio: Audio; credits: Credits;
};

export type Probleme = { niveau: "erreur" | "avertissement"; fichier: string; ou: string; message: string };
export type Rapport = { ok: boolean; problemes: Probleme[]; contenu: Contenu | null; bilan: Record<string, number> };
