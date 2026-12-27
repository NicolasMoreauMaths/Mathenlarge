import { z } from "zod";
import { Couleur, EntierNaturel, EntierPositif, Formule, Id, Part, Texte } from "./commun.ts";
import { RIVAL_GROUPES } from "./cartes.ts";

const Ms = EntierNaturel.describe("millisecondes");
const Touche = z.string().regex(/^[A-Z]$/, "une lettre majuscule");
export const Reglages = z.strictObject({
  partie: z.strictObject({
    cartes: z.strictObject({ de: EntierPositif, a: EntierPositif }), tailleMain: EntierPositif, mainMinimum: EntierPositif, mainMinimumDemiVie: EntierPositif,
    maxJouees: EntierPositif, cordees: EntierPositif, echanges: EntierNaturel, maxCompagnons: EntierPositif, indicesIllimites: EntierPositif,
  }),
  doubleCordee: z.strictObject({ points: Part, coef: Part }).describe("quand les mêmes cartes forment deux types : part du barème du deuxième type qui s'ajoute au premier"),
  difficultes: z.array(z.strictObject({
    id: Id, icone: Id, nom: Texte, sous: Texte, desc: Texte, objectifX: z.number().positive(), pieces: EntierNaturel, echanges: z.number().int(),
    indices: EntierNaturel, annote: z.boolean(), guide: z.boolean(),
  })).min(1),
  parDefaut: z.strictObject({ difficulte: Id, paquet: Id }),
  defiDuJour: z.strictObject({ difficulte: Id, paquet: Id, prefixe: z.string().regex(/^[A-Z]{4}$/, "quatre majuscules"), indices: EntierNaturel.describe("indices par étape"), objectifX: z.record(Id, z.number().positive()).describe("les objectifs du défi, adaptés à chaque classe : 0.5 les divise par deux") }),
  parcours: z.strictObject({
    objectifs: z.array(EntierPositif).min(1),
    etapes: z.array(z.strictObject({ id: Id, nom: Texte, franchi: Texte, lieu: Texte, pieces: EntierPositif, meteo: z.literal(true).optional(), duel: z.literal(true).optional() })).min(1),
    massifs: z.array(z.strictObject({ nom: Texte, decor: Id.describe("une scène de decors.json"), rival: z.enum(RIVAL_GROUPES), intro: Texte })).min(1),
    meteoDesEtape: EntierPositif,
    sansFin: z.strictObject({ nom: Texte, decor: Id, facteur: z.number().min(1), rivaux: z.array(z.enum(RIVAL_GROUPES)).min(1) }),
    arrondis: z.array(z.strictObject({ sous: EntierPositif.optional(), pas: EntierPositif })).min(1),
  }),
  gains: z.strictObject({ parCordeeEnReserve: EntierNaturel, interets: z.strictObject({ tranche: EntierPositif.describe("pièces gardées"), pieces: EntierPositif, max: EntierPositif }), question: EntierPositif }),
  questions: z.strictObject({ poidsNotionDuMoment: EntierPositif }),
  entrainement: z.strictObject({ questions: EntierPositif, essaisSansRepetition: EntierPositif, tresBien: EntierPositif, bien: EntierPositif }),
  codePartie: z.strictObject({ lettres: z.string().min(10), longueur: EntierPositif, longueurMax: EntierPositif }),
  guide: z.strictObject({ rapport: z.number().min(1), ecart: EntierNaturel }).describe("quand signaler une meilleure cordée"),
  conseilsDeFin: z.array(z.strictObject({ si: Formule, texte: Texte })).min(1).describe("le premier dont la condition est vraie"),
  astucesJusquaEtape: EntierNaturel,
  grosseCordee: z.strictObject({ partObjectif: Part, points: EntierPositif }),
  animations: z.strictObject({
    rapide: Part, accelere: Part, calme: Part, calcul: z.array(z.strictObject({ plusDe: EntierNaturel, ms: Ms })).min(1), partCarteNeutre: Part,
    distribution: Ms,
    avantCorde: Ms, doubleCordee: Ms.describe("l'annonce d'une double cordée"), nomCordee: Ms, avantTotal: Ms, collision: Ms.describe("points et coef se percutent"), pluie: Ms.describe("lecture du total avant la pluie d'étincelles"),
    compteur: Ms, compteurCalme: Ms, apresCompteur: Ms, sortie: Ms, echange: Ms, finEtape: Ms,
    montee: z.strictObject({ depart: Ms, marche: Ms, duree: Ms, drapeau: Ms, conquete: Ms, dureeSommet: Ms }).describe("la cordée monte dans la montagne après une étape réussie"),
    duel: z.strictObject({ duree: Ms, choc: Ms }).describe("l'entrée du rival"),
   
    annonce: Ms, annonceSortie: Ms, annoncesMax: EntierPositif, flottant: Ms, depart: z.strictObject({ attente: Ms, entre: Ms, duree: Ms }).describe("ce que l'équipe apporte au début d'une étape"), glisse: Ms, confettis: Ms,
    tampon: z.strictObject({ attente: Ms, frappe: Ms.describe("du haut de sa course jusqu'au papier"), entre: Ms.describe("avant un tampon spécial, s'il y en a un") }).describe("le gardien tamponne le passeport après un défi du jour"),
  }),
  touches: z.strictObject({ echanger: Touche, indice: Touche, loupe: Touche }).describe("raccourcis du clavier (1 à 9 et Entrée sont fixes)"),
  accueil: z.strictObject({ cartes: z.array(EntierPositif).min(1), compagnons: EntierPositif, eventail: EntierPositif.describe("largeur, en pixels, des éventails de cartes qui présentent les paquets") }).describe("décor de l'écran titre"),
  delais: z.strictObject({ rang: Ms, succes: Ms, entreAnnonces: Ms, quete: Ms, deblocage: Ms, entreDeblocages: Ms, appuiLong: Ms, survol: Ms.describe("la souris s'arrête : temps avant la bulle") }),
  confettis: z.strictObject({
    bonneReponse: EntierNaturel, sommet: EntierNaturel, victoire: EntierNaturel, entrainement: EntierNaturel, sansFaute: EntierNaturel,
    couleurs: z.array(Couleur).min(1),
  }),
});
export type Reglages = z.infer<typeof Reglages>;

const Frequence = z.union([z.number().positive(), Formule]).describe("en hertz, ou formule avec les notes et « gamme »");
const ONDES = z.enum(["sine", "triangle", "sawtooth", "square"]);
const commun = {
  f: Frequence.optional(), notes: z.array(Frequence).min(1).optional(), pas: z.number().min(0).optional().describe("secondes entre deux notes"),
  quand: z.number().min(0).optional(), vol: z.number().positive().max(1).optional(), dur: z.number().positive().optional(),
};
export const Sons = z.strictObject({
  sortie: z.strictObject({
    volume: z.number().positive(),
    compresseur: z.strictObject({ seuil: z.number(), genou: z.number(), rapport: z.number(), attaque: z.number(), relache: z.number() }),
    reverberation: z.strictObject({ duree: z.number().positive(), extinction: z.number().positive(), volume: Part }),
    dureeBruit: z.number().positive(), frequenceMax: z.number().positive(), avance: z.number().min(0),
  }),
  notes: z.record(z.string(), z.number().positive()),
  gamme: z.strictObject({ depart: z.number().positive(), demiTons: z.array(EntierNaturel).min(1) }).describe("notes qui montent pendant le calcul"),
  timbres: z.record(Id, z.strictObject({
    vol: z.number().positive(), dur: z.number().positive(),
    voix: z.array(z.strictObject({
      f: z.number().positive().describe("rapport à la note"), vol: z.number().positive().describe("part du volume"),
      dur: z.number().positive().optional().describe("part de la durée"), duree: z.number().positive().optional().describe("durée fixe, en secondes"),
      type: ONDES.optional(), filtre: z.number().positive().optional(), att: z.number().positive().optional(),
    })).min(1),
  })),
  bruitages: z.record(Id, z.array(z.union([
    z.strictObject({ timbre: z.literal("voix"), ...commun, type: ONDES.optional(), filtre: z.number().positive().optional(), glisse: z.number().positive().optional(), att: z.number().positive().optional() }),
    z.strictObject({ timbre: z.literal("souffle"), ...commun, q: z.number().positive().optional(), glisse: z.number().positive().optional(), att: z.number().positive().optional() }),
    z.strictObject({ timbre: Id, ...commun }),
  ]).refine((v) => (v.f != null) !== (v.notes != null), "donner « f » (une note) ou « notes » (une suite)")).min(1)),
});
export type Sons = z.infer<typeof Sons>;
