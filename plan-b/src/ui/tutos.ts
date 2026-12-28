/** Les pas à pas des missions où un robot se présente. Chaque étape dit quoi faire et pourquoi, jamais la bonne case. */
import type { P } from "../moteur/geo.ts";
import type { Machine, Robot } from "../moteur/regles.ts";
/** Ce que le jeu sait de l'action en cours. */
export interface Vue { choisi: Robot | null; bouge: boolean; cible: boolean; regle: boolean; vers: boolean; prevu: boolean; agi: number; tour: number; info: boolean; saisi: boolean; seul: (t: Machine) => P | null; robot: (r: Robot) => P | null }
export interface Etape { t: string; ou?: (v: Vue) => P | null; bouton?: string; fini: (v: Vue) => boolean }
const choisir = (r: Robot, nom: string): Etape => ({ t: `Touche **${nom}** pour le choisir.`, ou: (v) => v.robot(r), fini: (v) => v.choisi === r });
const lancer: Etape = { t: "Prévision prête. **Lance** pour voir si tu avais raison.", bouton: ".lancer", fini: (v) => v.agi > 0 };
const finir = (t: string): Etape => ({ t, bouton: "#fin-tour", fini: (v) => v.tour > 1 });
export const TUTOS: Record<string, Etape[]> = {
  vecto: [choisir("vecto", "Vecto"), { t: "Les machines à sa portée sont entourées. **Touche le Rampant** : Vecto va l'emmener avec lui.", ou: (v) => v.seul("rampant"), fini: (v) => v.cible },
    { t: "Vecto va sauter, et le Rampant fera **le même trajet** : même direction, même sens, même longueur. Choisis la case où **Vecto** atterrit, pour que le Rampant finisse dans le trou.", fini: (v) => v.vers },
    { t: "Avant de lancer, **prévois**. Où arrive le Rampant ? Touche la case de son **image** (sa place d'arrivée).", fini: (v) => v.prevu }, lancer,
    { t: "Le Rampant est encore debout ? Termine le tour, tu rejoueras juste après. Ou recommence, c'est gratuit.", bouton: "#fin-tour", fini: (v) => v.tour > 1 }],
  attaque: [{ t: "Les cases rayées vont être attaquées à la fin du tour. **Touche le Tireur** pour savoir ce qu'il prépare.", ou: (v) => v.seul("tireur"), fini: (v) => v.info || !!v.choisi },
    { t: "Il tire droit devant lui, et s'arrête au premier obstacle. Si Vecto l'emmène ailleurs, il tirera **depuis sa nouvelle place**, dans le même sens. À toi de jouer.", fini: (v) => v.agi > 0 }, finir("Quand tu as fini, **termine le tour** : les machines attaquent.")],
  miro: [choisir("miro", "Miro"), { t: "Les cases bleues sont celles où Miro peut marcher. Son axe passera **par sa case** : place-le bien. S'il est déjà bien placé, touche directement le Rampant.", fini: (v) => v.bouge || v.cible },
    { t: "Touche maintenant le **Rampant**.", ou: (v) => v.seul("rampant"), fini: (v) => v.cible }, { t: "Choisis **l'axe de symétrie** : le plan se pliera le long de ce trait.", fini: (v) => v.regle },
    { t: "Si on plie le plan sur l'axe, sur quelle case tombe le Rampant ? **Touche son image.**", fini: (v) => v.prevu }, lancer, finir("Pas encore dans le trou ? Termine le tour et réessaie, ou recommence.")],
  retourne: [{ t: "Le Rampant attaque vers la gauche. Une machine posée **sur l'axe** ne bouge pas, mais son attaque passe de l'autre côté. Place Miro pour que ça arrive.", fini: (v) => v.agi > 0 }, finir("Regarde les cases rayées : si plus aucun immeuble n'est visé, **termine le tour**.")],
  pivo: [choisir("pivo", "Pivo"), { t: "Pivo est le **centre** : la machine tournera autour de lui. Déplace-le si tu veux, puis touche le Rampant.", ou: (v) => (v.bouge ? v.seul("rampant") : null), fini: (v) => v.cible },
    { t: "Choisis l'**angle** et le **sens**. Sens horaire : comme les aiguilles d'une montre. Antihoraire : le contraire.", fini: (v) => v.regle }, { t: "Le Rampant tourne en restant à la même distance de Pivo. **Touche la case où il arrive.**", fini: (v) => v.prevu }, lancer, finir("Pas encore dans le trou ? Termine le tour et réessaie, ou recommence.")],
  compa: [choisir("compa", "Compa"), { t: "Compa touche tout ce qui est **exactement** à la distance choisie. Touche le Rampant que tu veux atteindre.", ou: (v) => v.seul("rampant"), fini: (v) => v.cible },
    { t: "Compte les cases à l'horizontale, puis à la verticale : ce sont les deux petits côtés d'un triangle rectangle. Calcule le **carré de la distance** et écris-le sous la racine.", fini: (v) => v.saisi }, { t: "Prêt ? **Lance l'onde.**", bouton: ".lancer", fini: (v) => v.agi > 0 },
    finir("Il reste une machine ? Compa n'agit qu'une fois par tour : **termine le tour**, puis recommence avec l'autre.")],
  double: [{ t: "L'onde de Compa est un cercle : elle touche **toutes** les machines à la même distance, mais aussi les immeubles. Cherche une case d'où les trois machines sont à la même distance.", fini: (v) => v.agi > 0 }],
  zoom: [choisir("zoom", "Zoom"), { t: "Zoom est le **centre**. Touche le Rampant pour le viser. Si c'est nécessaire, déplace d'abord Zoom.", ou: (v) => v.seul("rampant"), fini: (v) => v.cible },
    { t: "Choisis le **rapport**. Avec 2, le Rampant sera 2 fois plus loin de Zoom, et 2 fois plus fort. Avec 1/2, 2 fois plus près et 2 fois plus faible.", fini: (v) => v.regle }, { t: "Zoom, le Rampant et son image sont **alignés**. Touche la case d'arrivée.", fini: (v) => v.prevu }, lancer, finir("Pas encore dans le trou ? Termine le tour et réessaie, ou recommence.")],
  reduit: [{ t: "Avec un rapport de 1/2, l'attaque du Tireur est divisée par 2, et il se rapproche de Zoom. L'image doit tomber **pile sur une case** : il faut des écarts pairs. Place bien Zoom.", fini: (v) => v.agi > 0 }, finir("Plus aucun immeuble en danger ? **Termine le tour.**")],
  rayo: [choisir("rayo", "Rayo"), { t: "Touche le Rampant que Rayo doit atteindre.", ou: (v) => v.seul("rampant"), fini: (v) => v.cible },
    { t: "Le rayon suit la droite **y = ax + b**. **a** (le coefficient directeur) dit de combien elle monte quand on avance de 1. **b** (l'ordonnée à l'origine) dit à quelle hauteur elle coupe l'axe vertical.", fini: (v) => v.saisi }, { t: "Vérifie : ta droite passe par Rayo **et** par la cible ? Alors tire.", bouton: ".lancer", fini: (v) => v.agi > 0 }, finir("Il reste une machine ? **Termine le tour**, puis vise l'autre.")],
  aligne: [{ t: "Les trois machines sont alignées. Trouve leur droite, puis une case **sur cette droite** où Rayo peut aller. Le rayon traverse tout, immeubles compris.", fini: (v) => v.agi > 0 }],
};
