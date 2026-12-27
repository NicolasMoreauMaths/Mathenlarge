// L'état d'une partie. C'est lui qui est enregistré dans le navigateur des
// élèves : ne renommer ni supprimer aucun champ (voir migrer dans partie.ts).

export type Carte = { uid: number; n: number; bonus: string | null };
/** Compagnon engagé : fin = finition, x = compteur (Euler, Conway, Robinson). */
export type Engage = { id: string; x?: number; fin?: string };

export type Manche = {
  rival: string | null; meteo: string | null; objectif: number; score: number; cordees: number; echanges: number;
  tailleMain: number; tailleMainMax: number; maxCartes: number; indices: number; numero: number;
  typesJoues: string[]; dernierType: string | null; echangesFaits: number; tri: boolean;
  pioche: number[]; main: number[]; indicesPris?: number;
};
export type QuestionPosee = { theme: string; notion: string; enonce: string; choix: string[]; bonne: number; explication: string; reponse: number | null };
export type EtatRefuge = {
  compagnons: (string | null)[]; fins: (string | null)[]; fiches: (string | null)[]; outils: (string | null)[];
  relance: number; gratuites?: number; question: QuestionPosee;
};
export type Partie = {
  v: number; code: string; graine: number; defi: string | null; difficulte: string; depart: string; classe: string | null;
  etape: number; pieces: number; prochainUid: number; paquet: Carte[]; niveaux: Record<string, number>; compagnons: Engage[]; rivaux: string[];
  stats: {
    joues: Record<string, number>; meilleure: { total: number; nom: string; double?: string; cartes: number[] } | null;
    cordees: number; total: number; questions: number; bonnes: number; indices: number; rivaux: string[]; parfaites?: number;
  };
  phase: "intro" | "jeu" | "bilan" | "refuge"; manche: Manche | null; refuge: EtatRefuge | null; victoire: boolean; meteo: boolean;
  /** défi du jour seulement. facteur : objectifs adaptés à la classe ; camp : la partie telle qu'elle était au dernier sommet conquis ; retours : combien de fois l'élève en est reparti */
  facteur?: number; camp?: Partie | null; retours?: number;
  /** champs ajoutés par l'interface */
  [autre: string]: unknown;
};

/** Une cordée repérée dans des cartes. info : les « valeurs » de cordees.json. */
export type Candidate = { combo: string; cartes: Carte[]; ordre?: Carte[]; info: Record<string, number>; sansType?: boolean;
  /** Tous les types que forment ces mêmes cartes, et leur plus grand diviseur commun : ce que regardent les compagnons */
  types?: string[]; diviseur?: number;
  /** Un autre type formé par les mêmes cartes (double cordée) */
  double?: { combo: string; info: Record<string, number> } };
/** i, id : le compagnon qui agit (pour une carte rejouée : celui qui la fait marquer encore) */
export type EtapeCalcul = {
  t: "base" | "double" | "carte" | "comp" | "main" | "neutre"; points: number; coef: number;
  uid?: number; n?: number; i?: number; id?: string; fin?: string | undefined; rejoue?: boolean; dp?: number; dc?: number; xc?: number; pieces?: number;
};
export type Resultat = { points: number; coef: number; total: number; pieces: number; etapes: EtapeCalcul[]; base: { points: number; coef: number }; niveau: number };
export type Meilleure = { cand: Candidate; res: Resultat; nom: string; explication: string; niveau: number; 
  double?: { combo: string; nom: string; explication: string; points: number; coef: number }; premiereFois?: boolean; gainOrdre?: number;
  /** places des compagnons qui viennent de grandir */
  grandis?: number[] };
/** Ce que fait un compagnon avec les cartes choisies. manque : ce qui l'empêche d'agir. */
export type EtatCompagnon = { etat: "endormi" | "personne" | "depart" | "refuge" | "fin" | "attend" | "agit" | "peut_etre" | "muet"; manque?: "cordee" | "cartes" | "nombre" | "condition" };

export type Quete = { id: string; type: string; param: string | null; cible: number; n: number; fait: boolean };
/** Ce qui vient de se passer. Les champs sont utilisables dans les formules de progression.json. */
export type Evenement =
  | { t: "cordee"; cordee: string; types: string[]; cartes: number[]; total: number; parfaite: boolean; diviseur: number; gain_ordre: number }
  | { t: "question"; juste: boolean } | { t: "entrainement"; note: number } | { t: "etape"; indices: number }
  | { t: "victoire"; difficulte: string; indices: number } | { t: "rival" } | { t: "recrue" } | { t: "finition" };
/** Résumé du profil d'un élève, utilisable dans les formules de progression.json sous le nom « profil ». */
export type ResumeSucces = {
  types: number; cordees: number; parfaites: number; rivaux: string[]; victoires: number; niveaux_gagnes: string[]; etape_max: number; paquets_gagnes: number;
  pieces: number; bonnes: number; etoiles_max: number; notions_etoilees: number; recrues: string[]; raretes: string[]; meteos: number; paquets: number;
  quetes: number; trios: number; serie: number; defis: number; rang: number;
  /** jours où au moins une étape du défi a été franchie, avec ou sans tampon */
  defis_entames: number;
  /** le passeport des défis du jour : semaines complètes, mois complets, défis gravis jusqu'en haut */
  semaines_defi: number; mois_defi: number; sommets_defi: number;
};
