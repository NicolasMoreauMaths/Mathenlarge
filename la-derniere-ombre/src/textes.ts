import { MESSAGE, decaler, geste, heure, solutions } from "./enigmes.ts";
import type { Dessin, Etape, Geste, Tirage } from "./enigmes.ts";
import { calcul, picto } from "./dessins.ts";

// Tous les mots du jeu. Indices : mots simples, deux phrases courtes au plus, ni formule ni réponse (notes/regles_indices.md).
export const objectifs: Record<Etape, string> = {
  classe: "Trouve le code du cadenas pour sortir de la classe",
  couloir: "Trouve les trois papiers du gardien, puis le bon casier",
  local: "Remets le courant dans le local électrique",
  hall: "Mets l'horloge du hall à l'heure de la prochaine sonnerie",
  labo: "Au labo de SVT, pose la bonne quantité d'eau sur la balance",
  cdi: "Au CDI, décode le message du mur",
  retour: "Retourne dans le hall. Sans te retourner.",
  symboles: "Suis les traces violettes et trouve les quatre dessins du code",
  fuite: "COURS !",
};

/** Un message du téléphone. « moi » : ce que l'élève répond. */
export interface Sms { de: "lina" | "moi" | "inconnu"; t: string; /** La photo reçue cette nuit-là. */ photo?: boolean }
/** Ce qui s'affiche sous le nom de Lina, étape par étape. */
export const statuts: Record<Etape, string> = { classe: "En ligne", couloir: "En ligne", local: "En ligne", hall: "En ligne", labo: "En ligne, tout près", cdi: "Tout près de toi", retour: "Derrière toi", symboles: "Avec toi", fuite: "Avec toi" };
export const FRAPPE = "est en train d'écrire…";
const L = (t: string): Sms => ({ de: "lina", t }), M = (t: string): Sms => ({ de: "moi", t });
export const sms = {
  debut: [L("T'es où ??"), M("En B12. J'ai dû m'endormir en étude. Il fait nuit !"), L("Le collège est fermé depuis longtemps. Je suis devant la grille."), L("Ton téléphone fait lampe. Cherche le code du cadenas, et ne fais pas de bruit.")],
  coups: [M("Quelqu'un vient de frapper à la porte."), L("N'ouvre pas tout de suite.")],
  couloir: [L("Tu es dehors ? Le gardien cachait la clé du local électrique dans un casier."), L("Il a laissé trois papiers dans le couloir pour s'en souvenir. Trouve-les.")],
  silhouette: [M("Il y a quelqu'un au bout du couloir."), L("Il n'y a personne d'autre que toi dans le collège.")],
  cle: [L("Tu as la clé ! Le local électrique est au fond du couloir, à droite.")],
  local: [L("Un disjoncteur, c'est un gros interrupteur de sécurité. Chacun laisse passer un certain courant, en ampères (A)."), L("Pas assez de courant, rien ne s'allume. Trop, tout saute. Le total qu'il faut est affiché en haut du tableau.")],
  hall: [M("La lumière est revenue. Elle était là, juste devant moi."), L("Avance. Dans le hall, les salles s'ouvrent quand ça sonne."), L("Le carnet du gardien est à l'accueil. Lis-le.")],
  labo: [L("Le labo de SVT s'est ouvert. Il y a une lampe spéciale dans la vitrine, au-dessus de l'évier.")],
  oscar: [M("Le squelette a bougé."), L("Les squelettes ne bougent pas.")],
  uv: [L("Une lampe violette ! Elle montre les encres invisibles. Allume-la et regarde les murs."), M("Il y a des mains partout.")],
  cdi: [L("Le CDI est ouvert, juste en face. La suite est écrite sur son mur.")],
  claque: [M("La porte s'est refermée toute seule."), L("Tu n'es pas au CDI par hasard. Lis le mur.")],
  statue: [L("Quand tu la regardes, elle ne bouge pas.")],
  decode: [L("Alors ? Ça dit quoi ?"), M("Ne te retourne pas."), L("Fais ce qui est écrit. Marche jusqu'au hall. Ne regarde pas derrière toi.")],
  hallsauf: [M("C'est bon. Je n'entends plus rien."), L("Il te manque le code de la grille. Quatre dessins, dans quatre pièces. Suis les traces.")],
  cote: [L("Je te vois."), { de: "lina", t: "Photo", photo: true }, L("C'est qui, à côté de toi ?"), M("Cette photo est prise DANS la pièce. Tu es où ?!")],
  tous: [L("Tu as les quatre dessins. Va au clavier de la grille, dans le hall.")],
  fuite: [L("COURS.")],
  fin: [L("Désolée, je me suis endormie à 22 h ! Tu voulais quoi ?"), M("Tu m'as écrit toute la nuit."), L("Non. Mon téléphone était éteint.")],
} satisfies Record<string, readonly Sms[]>;

/** Après une erreur : ce qui se voit d'abord, une question ensuite. */
export const ratees: Record<string, string> = {
  cadenas: "Le cadenas reste fermé. As-tu suivi les dessins de l'étiquette, de haut en bas ?",
  casier: "Vide. Est-ce que ce numéro va avec les trois papiers ?",
  disj4: "Il faut quatre interrupteurs levés, pas un de plus ni de moins.",
  disjPlus: "Trop de courant, tout saute ! Par quel interrupteur plus faible peux-tu remplacer l'un des tiens ?",
  disjMoins: "Pas assez de courant. Par quel interrupteur plus fort peux-tu remplacer l'un des tiens ?",
  horlogePasse: "Rien ne sonne : cette heure est déjà passée. Quelle heure indique ton téléphone ?",
  horlogeFaux: "Rien ne sonne. Combien de minutes y a-t-il entre deux sonneries ?",
  horlogeTrop: "Rien ne sonne : une autre sonnerie arrive avant celle-ci. Laquelle ?",
  balance: "La balance bipe : ce n'est pas la bonne masse. 1 litre d'eau pèse 1 kilogramme.",
  message: "Ça ne veut rien dire. As-tu bien compté les absents, et reculé dans le bon sens ?",
  sortie: "Code refusé. Dans quel ordre sont les dessins au-dessus du clavier ?",
};
export const attrapee = ["Elle a tout entendu. Fais moins de bruit : réfléchis avant de valider.", "Elle sort quand il y a trop de bruit. Prends ton temps, puis essaie."];

export const indices: Record<Exclude<Etape, "retour" | "fuite">, readonly string[]> = {
  classe: ["Regarde la première ligne du tableau. Elle ne parle que d'un seul dessin.", "Un dessin cache toujours le même chiffre. Quand tu en connais un, sers-t'en dans une autre ligne.", "Il manque une ligne au tableau : cherche un papier sur le bureau du prof. L'ordre des chiffres est dessiné sur l'étiquette du cadenas."],
  couloir: ["Il y a un papier sur le panneau d'affichage, un par terre et un sur la grande porte. Chacun élimine des casiers.", "Choisis un papier. Barre à la craie tous les casiers qui ne vont pas avec lui.", "Regarde les casiers sans croix. Est-ce qu'ils vont aussi avec les deux autres papiers ?"],
  local: ["Il faut exactement le nombre écrit en haut du tableau. Combien d'interrupteurs as-tu le droit de lever ?", "Lève d'abord un grand nombre. Combien te manque-t-il pour les trois autres ?", "Tu es tout près du total ? Échange un interrupteur contre un autre presque pareil."],
  hall: ["Le carnet du gardien donne la première sonnerie et le temps entre deux sonneries. Continue la liste.", "Une heure, c'est 60 minutes. Que se passe-t-il quand tu passes minuit ?", "Compare ta liste avec l'heure de ton téléphone. Quelle sonnerie vient juste après ?"],
  labo: ["Les bidons n'ont pas de traits. Tu peux seulement les remplir en entier, les vider, ou verser l'un dans l'autre.", "Quand tu verses, ça s'arrête dès que l'autre bidon est plein. Combien reste-t-il alors dans le premier ?", "Remplis le grand, verse dans le petit, vide le petit quand il est plein. Recommence et regarde ce qui reste à chaque fois."],
  cdi: ["Compte les élèves sur la photo de classe. Combien étaient inscrits dans le registre ?", "Le nombre d'absents te dit de combien de lettres il faut reculer. Essaie sur la première lettre du mur.", "Sur le disque, place la lettre du mur en face de la lettre qui vient plus tôt dans l'alphabet. Puis lis tout le message."],
  symboles: ["Les traces mènent au labo, au CDI, à un casier du couloir et à la classe. Allume la lampe violette dans chaque pièce.", "Commence par le dessin qui est tout seul dans son calcul. Il te servira pour un autre.", "L'ordre des chiffres est dessiné au-dessus du clavier. Relis les calculs dans ton téléphone."],
};

/* ── Boîtes d'aide, comme au début d'un jeu ── */
export interface Aide { titre: string; clavier: string; doigt?: string }
export const aides: Record<string, Aide> = {
  bouger: { titre: "Se déplacer", clavier: "<kbd>Z</kbd><kbd>Q</kbd><kbd>S</kbd><kbd>D</kbd> ou les flèches pour marcher, la souris pour regarder.", doigt: "Pouce gauche pour marcher, pouce droit pour regarder." },
  agir: { titre: "Regarder de près", clavier: "Approche-toi d'un objet, vise-le, puis appuie sur <kbd>E</kbd> ou clique.", doigt: "Approche-toi d'un objet, puis touche le bouton qui apparaît." },
  telephone: { titre: "Ton téléphone garde tout", clavier: "Appuie sur <kbd>T</kbd> : le jeu se met en pause. Tu y retrouves les papiers, les messages, un brouillon pour écrire tes calculs, et de l'aide si tu bloques.", doigt: "Touche « Téléphone » : tu y retrouves les papiers, les messages, un brouillon pour écrire tes calculs, et de l'aide si tu bloques." },
  craie: { titre: "Un bout de craie rouge", clavier: "Il était coincé derrière le papier. Vise un casier impossible et appuie sur <kbd>C</kbd> pour le barrer. Garde <kbd>C</kbd> appuyée en marchant pour en barrer plusieurs.", doigt: "Il était coincé derrière le papier. Vise un casier impossible et touche « Barrer ». Garde le doigt dessus en marchant pour en barrer plusieurs." },
  cadenas: { titre: "Tourner les molettes", clavier: "Clique à droite ou à gauche d'un chiffre, ou fais-le glisser. Au clavier : les flèches et les chiffres.", doigt: "Touche à droite ou à gauche d'un chiffre, ou fais-le glisser." },
  bruit: { titre: "Attention au bruit", clavier: "Chaque erreur fait du bruit, et le bruit l'attire. À trois barres, elle arrive : réfléchis avant de valider." },
  uv: { titre: "La lampe violette", clavier: "Appuie sur <kbd>F</kbd> pour l'allumer ou l'éteindre. Elle montre ce qui est écrit à l'encre invisible.", doigt: "Touche « Lampe violette » pour l'allumer ou l'éteindre. Elle montre ce qui est écrit à l'encre invisible." },
  statue: { titre: "Elle est là", clavier: "Elle avance quand tu ne la regardes pas. Éclaire-la assez longtemps : elle recule." },
  bidons: { titre: "Verser de l'eau", clavier: "Fais glisser un bidon vers le robinet, l'évier, l'autre bidon ou la balance. Tu peux aussi utiliser les boutons." },
  courir: { titre: "Courir", clavier: "Garde <kbd>Maj</kbd> appuyée pour courir.", doigt: "Pousse la manette jusqu'au bord pour courir." },
};

/* ── Les papiers ── */
export interface Papier { titre: string; html: string; genre?: "manuscrit" | "machine" | "photo" | "violet" | "carton" | "feuille-vieille" }
export type NomPapier = "ligne" | "tableau" | "note1" | "note2" | "note3" | "carnet" | "vitrine" | "registre" | "photo" | "mur" | Dessin;
const LIEUX: Record<Dessin, string> = { main: "au labo", cle: "au CDI", bougie: "dans le couloir", crane: "en B12" };
export function papier(n: NomPapier, T: Tirage): Papier {
  const c = T.cadenas, k = (i: number): Papier => ({ titre: `Papier du gardien (${i + 1} sur 3)`, html: `<p>${["Je n'arrive plus à retenir le numéro du casier. Alors je l'écris en trois morceaux.", "Suite. J'ai caché la clé du local électrique dans CE casier.", "Dernier morceau. Il en faut trois, sinon on se trompe. Et si on se trompe, elle entend."][i]}</p><p class="gros">${T.casier.indices[i]}</p>`, genre: "manuscrit" });
  switch (n) {
    case "ligne": return { titre: "Papier déchiré", html: `<p class="gros">${calcul(["etoile", "×", "oeil", "=", c.etoile * c.oeil])}</p><p>Ne l'écris surtout pas au tableau. Elle lit le tableau.</p>`, genre: "manuscrit" };
    case "tableau": return { titre: "Au tableau de B12", html: `<p class="gros">${calcul(["lune", "+", "lune", "+", "lune", "=", 3 * c.lune])}</p><p class="gros">${calcul(["lune", "+", "etoile", "+", "etoile", "=", c.lune + 2 * c.etoile])}</p><p>Chaque dessin cache un chiffre.</p>`, genre: "machine" };
    case "note1": return k(0); case "note2": return k(1); case "note3": return k(2);
    case "carnet": return { titre: "Carnet du gardien", html: `<p>Les portes des salles ne s'ouvrent que <b>pendant la sonnerie</b>. La sonnerie suit l'horloge du hall.</p><p class="gros">Première sonnerie : ${heure(T.horloge.debut)}.<br>Ensuite, une toutes les ${T.horloge.intervalle} minutes.</p><p>L'horloge s'est arrêtée. Il faut la mettre à l'heure de la prochaine sonnerie. Je n'irai pas : la dernière fois, quand ça a sonné, je n'étais pas seul.</p>`, genre: "carton" };
    case "vitrine": return { titre: "Étiquette de la vitrine", html: `<p>La vitrine s'ouvre avec <b>exactement ${T.bidons.cible} kg</b> d'eau sur la balance.</p><p>Un bidon de ${T.bidons.grand} litres, un bidon de ${T.bidons.petit} litres. 1 litre d'eau pèse 1 kg, et la balance ne compte pas le poids des bidons.</p>`, genre: "machine" };
    case "registre": return { titre: "Registre d'appel, 1987", html: `<p>Classe de 3e B</p><p class="gros">Élèves inscrits : ${T.message.inscrits}</p><p>Photo de classe : ceux qui manquent sont notés absents.</p><p class="gratte">Il y a toujours quelqu'un qui ne répond pas à l'appel.</p>`, genre: "feuille-vieille" };
    case "photo": return { titre: "Photo de classe, 3e B, 1987", html: `<img id="img-photo" alt="Photo de classe en noir et blanc : trois rangées de ${T.message.rangs[0]}, ${T.message.rangs[1]} et ${T.message.rangs[2]} élèves"><p>Sur le mur, derrière la classe, il y a une ombre de trop.</p>`, genre: "photo" };
    case "mur": return { titre: "Le mur du CDI", html: `<p class="gros code">${decaler(MESSAGE, T.message.absents)}</p><p>Recule chaque lettre du nombre d'absents.<br>(Exemple : si on recule de 2, C devient A. Avant A, on repart de Z.)</p>`, genre: "violet" };
    default: return { titre: `Dessin trouvé ${LIEUX[n]}`, html: `<p class="gros">${calcul(T.sortie.calculs[n])}</p>`, genre: "violet" };
  }
}

/* ── Le bilan : la solution de chaque énigme ── */
export function bilan(T: Tirage): { titre: string; html: string }[] {
  const c = T.cadenas, h = T.horloge, m = T.message, s = T.sortie, lev = solutionsTexte(T), l: number[] = []; for (let t = h.debut; t <= h.prochaine; t += h.intervalle) l.push(t);
  return [
    { titre: "Le cadenas", html: `${picto("lune")} = ${c.lune}, ${picto("etoile")} = ${c.etoile}, ${picto("oeil")} = ${c.oeil}. Dans l'ordre de l'étiquette : <b>${c.ordre.map((x) => c[x as "lune"]).join(" ")}</b>.` },
    { titre: "Le casier", html: `${T.casier.indices.join(" ")} Un seul casier va avec les trois : le <b>${T.casier.numero}</b>.` },
    { titre: "Les disjoncteurs", html: `<b>${lev}</b> = ${T.disj.cible} A.` },
    { titre: "L'horloge", html: `${l.map((t) => heure(t)).join(", ")}. Il était ${heure(h.maintenant)} : la prochaine sonnerie est à <b>${heure(h.prochaine)}</b>.` },
    { titre: "Les bidons", html: `Il fallait ${T.bidons.cible} litres dans le bidon de ${T.bidons.grand} litres. Un chemin : ${chemin(T)}.` },
    { titre: "Le message", html: `${m.inscrits} inscrits, ${m.inscrits - m.absents} sur la photo : <b>${m.absents} absents</b>. On recule de ${m.absents} lettres : « ${MESSAGE} ».` },
    { titre: "Le code de sortie", html: `${s.ordre.map((d) => `${picto(d)} = ${s[d]}`).join(", ")} : <b>${s.ordre.map((d) => s[d]).join(" ")}</b>.` },
  ];
}
const solutionsTexte = (T: Tirage) => solutions(T.disj)[0]!.join(" + ");
/** Le chemin le plus court, écrit avec le contenu des deux bidons. */
function chemin(T: Tirage): string {
  const b = T.bidons; let f: { e: [number, number]; c: string[] }[] = [{ e: [0, 0], c: [] }]; const vus = new Set(["0,0"]);
  while (f.length) { const s: typeof f = []; for (const { e, c } of f) { if (e[0] === b.cible) return c.join(" → "); for (const a of ["remplirG", "remplirP", "viderG", "viderP", "GversP", "PversG"] as Geste[]) { const x = geste(b, e, a); if (!vus.has(x.join())) { vus.add(x.join()); s.push({ e: x, c: [...c, `${x[0]} et ${x[1]}`] }); } } } f = s; } return "";
}
