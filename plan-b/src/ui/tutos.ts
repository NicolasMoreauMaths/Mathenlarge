/** Les pas à pas des missions où un robot se présente. Chaque étape dit quoi faire et pourquoi, jamais la bonne case. */
import type { P } from "../moteur/geo.ts";
import type { Machine, Robot } from "../moteur/regles.ts";
/** Ce que le jeu sait de l'action en cours. */
export interface Vue { choisi: Robot | null; bouge: boolean; cible: boolean; regle: boolean; vers: boolean; prevu: boolean; agi: number; tour: number; info: boolean; saisi: boolean; essai: boolean; portee: boolean; fige: boolean; robotActif: Robot | null; sens: number | null; k: number | null; libre: boolean; seul: (t: Machine) => P | null; robot: (r: Robot) => P | null; machine: () => P | null }
export interface Etape { t: string; ou?: (v: Vue) => P | null; bouton?: string; fini: (v: Vue) => boolean }
const finir = (t: string): Etape => ({ t, bouton: "#fin-tour", fini: (v) => v.tour > 1 });
/** Les missions calmes : une seule phrase à la fois, selon où en est l'élève. */
const SUR = "Sûr de toi ? Si elle rate le trou, elle **attaque**.";
const PIEGE = "**Pose ton piège** sur la case où elle va arriver.";
export const GUIDES: Record<string, (v: Vue) => string> = {
  miroir: (v) => (v.libre && v.robotActif && !v.regle ? "Choisis le sens du **miroir**, puis fais glisser Miro." : v.essai ? "Le **reflet** est sur le trou ? Alors, vas-y !" : "**Fais glisser Miro** : son miroir bouge, et le reflet aussi."),
  vecto: (v) => (v.essai ? "Elle arrive sur le trou ? Alors, saute !" : "**Fais glisser Vecto**, et regarde où va la machine."),
  prevoir: (v) => ({ vecto: `Vecto va suivre la flèche. La machine fera **le même chemin**. ${PIEGE}`, miro: `La machine va passer dans son **reflet**. ${PIEGE}`, pivo: `La machine va faire un **${v.sens === 180 ? "demi-tour" : "quart de tour"}** autour de Pivo${v.sens === 180 ? "" : v.sens === 90 ? ", sens **antihoraire**" : ", sens **horaire**"}. ${PIEGE}`, zoom: `La machine va être **2 fois plus ${v.k === 2 ? "loin" : "près"}** de Zoom. ${PIEGE}`, compa: "", rayo: "" })[v.robotActif ?? "vecto"],
  saut: (v) => (!v.cible ? "**Touche** la machine que tu veux emmener." : v.vers ? SUR : "Où doit atterrir **Vecto** pour que la machine tombe dans le trou ?"),
  choc: (v) => (v.cible ? v.vers ? "Sûr de toi ? Si elle ne cogne rien, elle **attaque**." : "Où doit atterrir Vecto pour que la machine en **cogne une autre** ?" : "**Touche une machine** pour l'emmener. Tu peux d'abord déplacer Vecto (cases bleues)."),
  cages: () => "**Place Miro**, choisis le sens du miroir, et envoie la machine entourée sur une **plaque bleue**.",
  miro: (v) => (v.regle ? "Miro est bien placé ? Compte les cases de chaque côté du miroir, puis lance." : "**Déplace Miro** et choisis le sens du **miroir**, pour que le reflet tombe dans le trou."),
  manege: (v) => (v.fige && v.regle ? "Suis le **demi-tour** autour de Pivo. La machine tombe dans le trou ? Alors, vas-y !" : !v.libre ? "La machine tourne **autour de Pivo**. Regarde où elle arrive." : v.fige ? "Choisis un **sens**, et regarde où elle arrive." : "**Déplace Pivo** et choisis un angle, pour amener la machine sur le trou."),
  pivo: (v) => (v.regle ? "Pivo est au bon endroit ? Compte les cases entre lui et la machine, puis lance." : "**Déplace Pivo** (le centre), et choisis l'**angle** et le **sens**."),
  centre: (v) => (v.essai ? "L'image est sur le trou ? Alors, vas-y !" : "**Fais glisser Pivo**, et regarde où arrive la machine."),
  milieu: () => "**Déplace Pivo** (cases bleues). Il doit être le **centre** du demi-tour qui amène la machine dans le trou.",
  trous: () => "Il se cache ! Envoie les machines **dans les trous** : ça le secoue autant.",
  boss: (v) => (v.vers ? "Sûr de toi ? Si elle le rate, c'est **lui** qui attaque." : ({ miro: "Place **Miro** et son miroir pour renvoyer la machine **sur lui**. Il est bien trop lourd pour bouger.", vecto: "Touche une machine, puis choisis où **Vecto** atterrit : elle doit s'écraser **sur lui**.", pivo: "Place **Pivo**, le centre, pour que la machine tourne et s'écrase **sur lui**.", zoom: "Place **Zoom**, choisis le rapport, et envoie la machine **sur lui**." } as Record<string, string>)[v.robotActif ?? "miro"] ?? ""),
  loupe: (v) => (!v.libre ? `La machine va être **2 fois plus ${v.k === 2 ? "loin" : "près"}** de Zoom, tout droit. Regarde !` : "**Déplace Zoom** (le centre) et choisis un rapport, pour amener la machine sur le trou."),
  onde: () => "Écris un nombre sous la racine : le cercle doit passer **pile sur la machine**.",
  cote: () => "Quelle est la longueur du trajet ? Écris un nombre **sous la racine**.",
  rayon: () => "Lis **b** sur l'axe vertical. De là, avance de 1 vers la droite : tu montes ou tu descends de **a**.",
};
/** Les combats : deux ou trois phrases, pas plus. Le reste se découvre en jouant, ou dans l'aide. */
export const TUTOS: Record<string, Etape[]> = {
  danger: [{ t: "La machine va frapper les **cases rayées**. Envoie-la ailleurs : son attaque part **avec elle**, à l'envers.", fini: (v) => v.agi > 0 }, finir("Plus d'immeuble sous les rayures ? **Termine le tour**.")],
  garde: [{ t: "À chaque tour, Miro peut **marcher**, puis **agir**. Ensuite, les machines attaquent.", fini: (v) => v.agi > 0 || v.tour > 1 }, { t: "**Cercle rouge** : une machine va sortir là. Mets quelqu'un dessus pour la bloquer.", fini: (v) => v.tour > 2 }],
  petard: [{ t: "**Pétard** : à la fin du tour, il explose sur les **4 cases** autour de lui. Envoie-le loin des immeubles… ou près d'une autre machine.", ou: (v) => (v.cible ? null : v.seul("petard")), fini: (v) => v.agi > 0 || v.tour > 1 }],
  choisir: [{ t: "**Miro** ou **Pivo** ? Pour chaque machine, regarde le chemin jusqu'à un trou. Lequel des deux peut le faire ?", fini: (v) => v.agi > 0 }],
  deux: [{ t: "Un seul tour, deux robots : chacun agit **une fois**. Par qui commencer ?", fini: (v) => v.agi > 0 }],
  attaque: [{ t: "Le Tireur tire tout droit, jusqu'au premier obstacle. Si Vecto l'emmène, il tirera **depuis sa nouvelle place**, dans le même sens.", ou: (v) => (v.cible ? null : v.seul("tireur")), fini: (v) => v.agi > 0 }, finir("**Termine le tour** : les machines attaquent.")],
  retourne: [{ t: "Une machine posée **sur l'axe** ne bouge pas, mais son attaque passe de l'autre côté. Place Miro pour que ça arrive.", fini: (v) => v.agi > 0 }, finir("Plus d'immeuble visé ? **Termine le tour**.")],
  compa: [{ t: "Compte les cases jusqu'à la machine, à l'horizontale et à la verticale : ce sont les petits côtés d'un **triangle rectangle**. Écris le **carré de la distance** sous la racine.", ou: (v) => (v.cible ? null : v.seul("rampant")), fini: (v) => v.agi > 0 }, finir("Compa n'agit qu'une fois par tour : **termine le tour**, puis vise l'autre.")],
  double: [{ t: "L'onde touche **toutes** les machines à la même distance, et les immeubles aussi. Trouve la case à égale distance des trois.", fini: (v) => v.agi > 0 }],
  zoom: [{ t: "Zoom est le **centre**. Avec un rapport de 2, le Rampant ira 2 fois plus loin de lui, tout droit, et frappera 2 fois plus fort.", ou: (v) => (v.cible ? null : v.seul("rampant")), fini: (v) => v.regle }, { t: "Zoom, le Rampant et son image sont **alignés**. Touche la case d'arrivée, puis lance.", fini: (v) => v.agi > 0 }],
  reduit: [{ t: "L'image doit tomber **pile sur une case** : il faut des écarts pairs entre Zoom et le Tireur. Place bien Zoom.", fini: (v) => v.agi > 0 }, finir("Plus d'immeuble en danger ? **Termine le tour**.")],
  rayo: [{ t: "La droite est en pointillé. **b** : la hauteur où elle coupe l'axe vertical. **a** : de combien elle monte quand on avance de 1.", ou: (v) => (v.cible ? null : v.seul("rampant")), fini: (v) => v.agi > 0 }, finir("**Termine le tour**, puis vise l'autre.")],
  aligne: [{ t: "Les trois machines sont alignées. Trouve leur droite, puis place Rayo **dessus**. Le rayon traverse tout, immeubles compris.", fini: (v) => v.agi > 0 }],
};
