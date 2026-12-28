/** Les pas à pas des missions où un robot se présente. Chaque étape dit quoi faire et pourquoi, jamais la bonne case. */
import type { P } from "../moteur/geo.ts";
import type { Machine, Robot } from "../moteur/regles.ts";
/** Ce que le jeu sait de l'action en cours. */
export interface Vue { choisi: Robot | null; bouge: boolean; cible: boolean; regle: boolean; vers: boolean; prevu: boolean; agi: number; tour: number; info: boolean; saisi: boolean; essai: boolean; portee: boolean; fige: boolean; robotActif: Robot | null; sens: number | null; k: number | null; libre: boolean; seul: (t: Machine) => P | null; robot: (r: Robot) => P | null; machine: () => P | null }
export interface Etape { t: string; ou?: (v: Vue) => P | null; bouton?: string; fini: (v: Vue) => boolean }
const choisir = (r: Robot, nom: string): Etape => ({ t: `Touche **${nom}** pour le choisir.`, ou: (v) => v.robot(r), fini: (v) => v.choisi === r });
const lancer: Etape = { t: "Prévision prête. **Lance** pour voir si tu avais raison.", bouton: ".lancer", fini: (v) => v.agi > 0 };
const finir = (t: string): Etape => ({ t, bouton: "#fin-tour", fini: (v) => v.tour > 1 });
/** Les missions calmes : une seule phrase à la fois, selon où en est l'élève. */
const LOIN = "La machine est trop loin. Touche une case bleue pour **marcher**.", SUR = "Sûr de toi ? Si elle rate le trou, elle **attaque**.";
const PIEGE = "**Pose ton piège** sur la case où elle va arriver.";
export const GUIDES: Record<string, (v: Vue) => string> = {
  miroir: (v) => (v.libre && v.robotActif && !v.regle ? "Choisis un **miroir**. Ensuite, fais glisser Miro." : v.essai ? "Le **reflet** est au-dessus du trou ? Alors, vas-y !" : "**Fais glisser Miro** : son miroir bouge, et le reflet de la machine aussi."),
  vecto: (v) => (v.essai ? "Elle arrive au-dessus du trou ? Alors, saute !" : "Vecto et la machine sont **attachés**. Fais glisser Vecto, et regarde où elle va."),
  prevoir: (v) => ({ vecto: `Vecto va suivre la flèche. La machine fera **le même chemin**. ${PIEGE}`, miro: `La machine va passer dans son **reflet**. ${PIEGE}`, pivo: `La machine va faire un **${v.sens === 180 ? "demi-tour" : "quart de tour"}** autour de Pivo${v.sens === 180 ? "" : v.sens === 90 ? ", sens **antihoraire**" : ", sens **horaire**"}. ${PIEGE}`, zoom: `La machine va être **2 fois plus ${v.k === 2 ? "loin" : "près"}** de Zoom. ${PIEGE}`, compa: "", rayo: "" })[v.robotActif ?? "vecto"],
  saut: (v) => (!v.cible ? "Deux machines, deux trous. **Touche** celle que tu veux emmener." : v.vers ? SUR : "Quel saut amène la machine dans le trou ? **Choisis où Vecto atterrit.**"),
  choc: (v) => (v.cible ? v.vers ? "Sûr de toi ? Si elle ne cogne rien, elle **attaque**." : "Quel saut envoie cette machine **sur une autre** ? Choisis où Vecto atterrit." : v.portee ? "**Touche une machine** pour t'accrocher, ou marche sur une case bleue." : LOIN),
  cages: (v) => (v.cible ? v.regle ? "C'est le bon miroir ? Alors, vas-y." : "Choisis dans quel sens tenir le **miroir**." : v.portee ? "Quel miroir l'enverrait sur une **plaque bleue** ? Place Miro, puis touche la machine." : LOIN),
  miro: (v) => (!v.cible ? v.portee ? "Pas de reflet cette fois. **Place Miro** où il faut, puis touche la machine." : LOIN : v.regle ? SUR : "Choisis dans quel sens tenir le **miroir**."),
  manege: (v) => (!v.libre ? "La machine va tourner **autour de Pivo**. Regarde où elle arrive, puis fais-la tourner." : v.fige ? "Choisis un **sens**, et regarde où la machine arrive." : "Pivo est le **centre**. Déplace-le, choisis un angle, et amène la machine sur le trou."),
  pivo: (v) => (!v.cible ? v.portee ? "Pivo est le **centre**. Place-le bien, puis **touche la machine**." : LOIN : v.regle ? SUR : "Choisis l'**angle** et le **sens**."),
  loupe: (v) => (!v.libre ? v.k === 2 ? "La machine va être **2 fois plus loin** de Zoom, tout droit. Regarde, puis lance !" : "La machine va être **2 fois plus près** de Zoom. Regarde, puis lance !" : "Zoom est le **centre**. Déplace-le, choisis un rapport, et amène la machine sur le trou."),
  onde: () => "Écris un nombre sous la racine : le cercle doit passer **pile sur la machine**.",
  rayon: () => "Règle **a** et **b** : la droite doit passer par Rayo **et** par la machine.",
};
export const TUTOS: Record<string, Etape[]> = {
  danger: [{ t: "**Cases rayées** : la machine va frapper là, à la fin du tour. **Touche la machine** pour voir ce qu'elle prépare.", ou: (v) => v.machine(), fini: (v) => v.info || v.cible || v.agi > 0 }, { t: "Envoie-la ailleurs avec **Miro** : son attaque part avec elle, à l'envers.", ou: (v) => (v.choisi ? null : v.robot("miro")), fini: (v) => v.agi > 0 }, finir("Plus d'immeuble sous les rayures ? **Termine le tour** : elle va frapper dans le vide.")],
  garde: [{ t: "À chaque tour, Miro peut **marcher**, puis **agir** une fois. Ensuite, tu termines le tour et les machines attaquent.", fini: (v) => v.agi > 0 || v.tour > 1 }, { t: "Un **cercle rouge** au sol ? Une machine va sortir là. Mets quelqu'un dessus pour la bloquer.", fini: (v) => v.tour > 2 }],
  deux: [{ t: "Un seul tour, deux robots. Chacun marche et agit **une fois**. Par qui commencer ?", fini: (v) => v.agi > 0 }, { t: "Bien. Au tour de **l'autre robot**.", fini: (v) => v.agi > 1 }],
  attaque: [{ t: "Les cases rayées vont être attaquées à la fin du tour. **Touche le Tireur** pour savoir ce qu'il prépare.", ou: (v) => v.seul("tireur"), fini: (v) => v.info || !!v.choisi },
    { t: "Il tire droit devant lui, et s'arrête au premier obstacle. Si Vecto l'emmène ailleurs, il tirera **depuis sa nouvelle place**, dans le même sens. À toi de jouer.", fini: (v) => v.agi > 0 }, finir("Quand tu as fini, **termine le tour** : les machines attaquent.")],
  retourne: [{ t: "Le Rampant attaque vers la gauche. Une machine posée **sur l'axe** ne bouge pas, mais son attaque passe de l'autre côté. Place Miro pour que ça arrive.", fini: (v) => v.agi > 0 }, finir("Regarde les cases rayées : si plus aucun immeuble n'est visé, **termine le tour**.")],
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
