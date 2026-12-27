import { MESSAGE, hauteur, heure, nombres, puissance, solutions } from "./enigmes.ts";
import type { Besoin, Dessin, Eclairage, Etape, FauteLettre, NomPiege, Tirage } from "./enigmes.ts";
import { calcul, picto } from "./dessins.ts";

// Tous les mots du jeu. Indices : mots simples, deux phrases courtes au plus, ni formule ni réponse (notes/regles_indices.md).
export const objectifs: Record<Etape, string> = {
  classe: "Trouve le code du cadenas pour sortir de la classe",
  couloir: "Trouve les trois papiers du gardien, puis le bon casier",
  local: "Local électrique : lance le groupe de secours sans le faire sauter",
  hall: "Mets l'horloge du hall à l'heure de la prochaine sonnerie",
  labo: "Au labo de SVT, fais remonter la lampe violette du fond de la colonne d'eau",
  cdi: "Au CDI, trouve le message du mur et change ses nombres en lettres",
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
  local: [L("Il y a un groupe de secours. C'est un moteur qui fabrique du courant quand tout est coupé."), L("Il n'est pas bien puissant. Si tu allumes trop de choses, il saute, et ça s'entend dans tout le collège.")],
  hall: [M("La lumière est revenue. Elle était là, juste devant moi."), L("Avance. Dans le hall, les salles s'ouvrent quand ça sonne."), L("Le carnet du gardien est à l'accueil. Lis-le.")],
  labo: [L("Le labo de SVT s'est ouvert. Quelqu'un a jeté une lampe spéciale dans la grande colonne d'eau, au fond."), L("Ton bras ne passe pas. Mais elle flotte.")],
  oscar: [M("Le squelette a bougé."), L("Les squelettes ne bougent pas.")],
  uv: [L("Une lampe violette ! Elle montre les encres invisibles. Allume-la et regarde les murs."), M("Il y a des mains partout.")],
  cdi: [L("Le CDI est ouvert, de l'autre côté du hall. La suite est écrite sur son mur, à l'encre invisible.")],
  claque: [M("La porte s'est refermée toute seule."), L("Tu n'es pas au CDI par hasard. Lis le mur.")],
  statue: [L("Quand tu la regardes, elle ne bouge pas. Et elle n'aime pas la lumière blanche.")],
  decode: [L("Alors ? Ça dit quoi ?"), M("Ne te retourne pas."), L("Fais ce qui est écrit. Marche jusqu'au hall. Ne regarde pas derrière toi.")],
  hallsauf: [M("C'est bon. Je n'entends plus rien."), L("Il te manque le code de la grille. Quatre dessins, dans quatre pièces. Suis les traces."), L("Dans chaque pièce, un calcul cache un chiffre.")],
  cote: [L("Je te vois."), { de: "lina", t: "Photo", photo: true }, L("C'est qui, à côté de toi ?"), M("Cette photo est prise DANS la pièce. Tu es où ?!")],
  tous: [L("Tu as les quatre dessins. Va au clavier de la grille, dans le hall.")],
  rode: [M("J'entends des pas derrière moi."), L("Elle te suit, maintenant.")],
  fuite: [L("COURS.")],
  porte: [L("Attends."), L("Ne pars pas sans moi."), M("Lina ? Tu es où ?"), L("Derrière toi.")],
  fin: [L("Désolée, je me suis endormie à 22 h ! Tu voulais quoi ?"), M("Tu m'as écrit toute la nuit."), L("Non. Mon téléphone était éteint.")],
} satisfies Record<string, readonly Sms[]>;

/** Après une erreur : ce qui se voit d'abord, pourquoi ensuite. Jamais la réponse. */
export const ratees = {
  cadenasManque: "Le cadenas reste fermé. Il te manque encore une ligne de calcul : fouille la classe.",
  cadenasDeux: "Le cadenas reste fermé. Sur l'étiquette, un dessin est là deux fois : il cache toujours le même chiffre.",
  cadenasOrdre: "Tu as les bons chiffres, mais pas dans le bon ordre. Suis l'étiquette, de haut en bas.",
  cadenas: "Le cadenas reste fermé. Remplace chaque dessin par ton chiffre dans les trois calculs : est-ce que tout est juste ?",
  horlogePasse: "Rien ne sonne : cette heure est déjà passée. Quelle heure indique ton téléphone ?",
  horlogeFaux: "Rien ne sonne : ce n'est pas l'heure d'une sonnerie. Repars de la première et avance de sonnerie en sonnerie. Attention, une heure fait 60 minutes.",
  horlogeTrop: "Rien ne sonne : une autre sonnerie arrive avant celle-ci. Laquelle ?",
  sortieOrdre: "Code refusé. Tu as les bons chiffres, mais pas dans le bon ordre. Suis les dessins au-dessus du clavier.",
  sortie: "Code refusé. Remplace chaque dessin par ton chiffre dans son calcul : un des quatre ne tombe pas juste.",
} as const;
const PAPIERS_GARDIEN = ["du panneau d'affichage", "trouvé par terre", "de la grande porte"];
export const casierVide = (n: number, faux: number) => `Casier ${n} : vide. Relis le papier ${PAPIERS_GARDIEN[faux]!} : ce numéro ne va pas avec lui.`;
export const casierTropTot = (k: number) => `${k ? `Tu as ${k} papier${k > 1 ? "s" : ""} sur 3` : "Tu n'as encore aucun papier"} : il reste trop de casiers possibles, et chaque porte grince. Trouve d'abord les autres papiers.`;
export const tropDePuissance = (total: number, max: number, double: boolean) => `Tout saute ! Tes appareils demandent ${total} W, et le groupe ne donne que ${max} W. ${double ? "Un seul éclairage suffit par endroit." : "Pour chaque éclairage, calcule la puissance de toutes ses ampoules ensemble, puis compare."}`;
const BESOINS: Record<Besoin, string> = { couloir: "le couloir reste dans le noir", porte: "la grande porte n'a pas de courant", hall: "le hall reste dans le noir", horloge: "l'horloge ne marche pas" };
export const pasAssez = (m: readonly Besoin[]) => `Le groupe tient, mais ${m.map((x) => BESOINS[x]).join(", et ").replace(/, et (?=.*, et )/g, ", ")}. Relis ce qu'il te faut.`;
export const EAU = {
  bas: (h: number, bord: number, p: NomPiege | null) => `L'eau s'arrête à ${h} cm, puis redescend par la fente. Le bord est à ${bord} cm. ${p === "proportion" ? "Attention : la colonne n'est jamais vide. Deux fois plus de litres ne donnent donc pas une eau deux fois plus haute." : "Regarde la fiche : de combien monte l'eau pour chaque litre en plus ?"}`,
  haut: (p: NomPiege | null) => `Trop d'eau ! Ça déborde sur la multiprise. ${p === "depart" ? "Il y avait déjà de l'eau au fond avant de pomper. Tu n'as pas à la verser." : "Regarde la fiche : de combien monte l'eau pour chaque litre en plus ?"}`,
};
export const FAUTES: Record<Exclude<FauteLettre, null>, string> = { oubli: "tu as oublié les absents", ordre: "tu as défait les deux calculs dans le mauvais ordre. Le mur a ajouté les absents en dernier", aller: "tu as refait le calcul du mur. Toi, tu dois revenir en arrière, du nombre à la lettre", compte: "ton nombre d'absents n'est pas bon. Recompte les élèves de la photo" };
export const lettresFausses = (n: number, f: FauteLettre) => `${n > 1 ? `${n} nombres ne donnent pas la bonne lettre` : "Un nombre ne donne pas la bonne lettre"}. ${f ? `On dirait que ${FAUTES[f]}.` : "Pour chaque lettre, refais le calcul du mur : retombes-tu sur le nombre écrit ?"}`;
export const attrapee = ["Elle a tout entendu. Fais moins de bruit : réfléchis avant de valider.", "Elle sort quand il y a trop de bruit. Prends ton temps, puis essaie."];

export const indices: Record<Exclude<Etape, "retour" | "fuite">, readonly string[]> = {
  classe: ["Regarde la première ligne du tableau. Elle ne parle que d'un seul dessin.", "Un dessin cache toujours le même chiffre. Quand tu en connais un, sers-t'en dans une autre ligne.", "Il manque une ligne au tableau : cherche un papier sur le bureau du prof. L'ordre des chiffres est dessiné sur l'étiquette du cadenas."],
  couloir: ["Il y a un papier sur le panneau d'affichage, un par terre et un sur la grande porte. Chacun élimine des casiers.", "Choisis un papier. Barre à la craie tous les casiers qui ne vont pas avec lui.", "Regarde les casiers sans croix. Est-ce qu'ils vont aussi avec les deux autres papiers ?"],
  local: ["Il te faut quatre choses, écrites sur la feuille du gardien. Combien d'éclairages gardes-tu pour le couloir ? Et pour le hall ?", "12 × 40 W veut dire 12 ampoules de 40 W chacune. Combien demandent-elles toutes ensemble ?", "Pour chaque endroit, compare les trois éclairages. Puis ajoute la porte et l'horloge, et vérifie que tu ne dépasses pas."],
  hall: ["Le carnet du gardien donne la première sonnerie et le temps entre deux sonneries. Continue la liste.", "Une heure, c'est 60 minutes. Que se passe-t-il quand tu passes minuit ?", "Compare ta liste avec l'heure de ton téléphone. Quelle sonnerie vient juste après ?"],
  labo: ["Une fiche d'essais traîne sur une paillasse du labo. Elle donne deux essais de la pompe. Qu'est-ce qui change entre les deux ?", "Entre les deux essais, combien de litres en plus ? Et combien de centimètres en plus ? Cherche alors ce que fait un seul litre.", "Pars du deuxième essai. Combien de centimètres manque-t-il pour arriver au bord ? Combien de litres faut-il ajouter ?"],
  cdi: ["Le registre est sur le bureau, la photo de classe au mur juste à côté. Combien d'élèves manquent sur la photo ?", "Le mur a multiplié, puis il a ajouté. Pour revenir à la lettre, par quoi faut-il commencer ?", "Prends le premier nombre du mur. Enlève les absents, puis cherche par quel nombre il a été multiplié : c'est le rang de la lettre."],
  symboles: ["Les traces mènent au labo, au CDI, à un casier du couloir et à la classe. Allume la lampe violette dans chaque pièce, et regarde le plan dans ton téléphone.", "Chaque dessin a son propre calcul : tu peux les prendre dans l'ordre que tu veux. Pour la bougie, combien de fois multiplie-t-on le nombre par lui-même ?", "Pour la main, enlève la même chose des deux côtés du signe égal. L'ordre des chiffres est dessiné au-dessus du clavier."],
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
  secours: { titre: "Le groupe de secours", clavier: "Lève les interrupteurs des appareils que tu veux allumer, puis baisse le grand levier rouge. Les touches 1 à 8 marchent aussi.", doigt: "Touche les interrupteurs des appareils que tu veux allumer, puis le grand levier rouge." },
  pompe: { titre: "Régler la pompe", clavier: "Tourne la molette, ou utilise les flèches, pour choisir le nombre de litres. Puis appuie sur « Pomper ».", doigt: "Tourne la molette avec le doigt pour choisir le nombre de litres. Puis touche « Pomper »." },
  machine: { titre: "Changer les nombres en lettres", clavier: "Choisis un nombre, puis clique sur sa lettre à droite, ou tape-la au clavier. Le petit numéro à côté de chaque lettre est son rang.", doigt: "Touche un nombre, puis sa lettre à droite. Le petit numéro à côté de chaque lettre est son rang." },
  rode: { titre: "Elle te suit", clavier: "Elle avance dans ton dos. Retourne-toi et garde-la dans ta lampe blanche : elle recule. La lampe violette (<kbd>F</kbd>) ne lui fait rien. Avec <kbd>Maj</kbd>, tu cours.", doigt: "Elle avance dans ton dos. Retourne-toi et garde-la dans ta lampe blanche : elle recule. La lampe violette ne lui fait rien. Manette à fond, tu cours." },
  courir: { titre: "Courir", clavier: "Garde <kbd>Maj</kbd> appuyée pour courir.", doigt: "Pousse la manette jusqu'au bord pour courir." },
};

/* ── Les papiers ── */
export interface Papier { titre: string; html: string; genre?: "manuscrit" | "machine" | "photo" | "violet" | "carton" | "feuille-vieille" }
export type NomPapier = "ligne" | "tableau" | "note1" | "note2" | "note3" | "secours" | "carnet" | "vitrine" | "registre" | "photo" | "mur" | Dessin;
const LIEUX: Record<Dessin, string> = { main: "au labo", cle: "au CDI", bougie: "dans le couloir", crane: "en B12" };
export function papier(n: NomPapier, T: Tirage): Papier {
  const c = T.cadenas, k = (i: number): Papier => ({ titre: `Papier du gardien (${i + 1} sur 3)`, html: `<p>${["Je n'arrive plus à retenir le numéro du casier. Alors je l'écris en trois morceaux.", "Suite. J'ai caché la clé du local électrique dans CE casier.", "Dernier morceau. Il en faut trois, sinon on se trompe. Et si on se trompe, elle entend."][i]}</p><p class="gros">${T.casier.indices[i]}</p>`, genre: "manuscrit" });
  switch (n) {
    case "ligne": return { titre: "Papier déchiré", html: `<p class="gros">${calcul(["etoile", "×", "oeil", "=", c.etoile * c.oeil])}</p><p>Ne l'écris surtout pas au tableau. Elle lit le tableau.</p>`, genre: "manuscrit" };
    case "tableau": return { titre: "Au tableau de B12", html: `<p class="gros">${calcul(["lune", "+", "lune", "+", "lune", "=", 3 * c.lune])}</p><p class="gros">${calcul(["lune", "+", "etoile", "+", "etoile", "=", c.lune + 2 * c.etoile])}</p><p>Chaque dessin cache un chiffre.</p>`, genre: "machine" };
    case "note1": return k(0); case "note2": return k(1); case "note3": return k(2);
    case "carnet": return { titre: "Carnet du gardien", html: `<p>Les portes des salles ne s'ouvrent que <b>pendant la sonnerie</b>. La sonnerie suit l'horloge du hall.</p><p class="gros">Première sonnerie : ${heure(T.horloge.debut)}.<br>Ensuite, une toutes les ${T.horloge.intervalle} minutes.</p><p>L'horloge s'est arrêtée. Il faut la mettre à l'heure de la prochaine sonnerie. Je n'irai pas : la dernière fois, quand ça a sonné, je n'étais pas seul.</p>`, genre: "carton" };
    case "secours": return { titre: "Feuille collée sur le tableau électrique", html: `<p>Groupe de secours : <b>${T.disj.max} W au maximum</b>.</p><p class="gros">Il me faut : la grande porte, l'horloge, de la lumière dans le couloir, de la lumière dans le hall.</p><p>Un seul éclairage suffit par endroit. Le watt (W), c'est ce qu'un appareil demande pour marcher. « 12 × 40 W » : 12 ampoules de 40 W chacune.</p>`, genre: "machine" };
    case "vitrine": { const p = T.pompe; return { titre: "Fiche d'essais de la colonne d'eau", html: `<p>Essais de la pompe :</p>${p.essais.map((x) => `<p class="gros">avec ${x} litres, l'eau monte à ${hauteur(p, x)} cm.</p>`).join("")}<p>La colonne est fendue vers le bas : l'eau redescend toujours au même niveau, jamais plus bas. La multiprise est juste à côté, il ne faut pas que ça déborde.</p><p>J'y ai jeté la lampe violette. Elle flotte, mais personne n'ira la chercher.</p>`, genre: "manuscrit" }; }
    case "registre": return { titre: "Registre d'appel, 1987", html: `<p>Classe de 3e B</p><p class="gros">Élèves inscrits : ${T.message.inscrits}</p><p>Photo de classe : ceux qui manquent sont notés absents.</p><p class="gratte">Il y a toujours quelqu'un qui ne répond pas à l'appel.</p>`, genre: "feuille-vieille" };
    case "photo": return { titre: "Photo de classe, 3e B, 1987", html: `<img id="img-photo" alt="Photo de classe en noir et blanc : trois rangées de ${T.message.rangs[0]}, ${T.message.rangs[1]} et ${T.message.rangs[2]} élèves"><p>Sur le mur, derrière la classe, il y a une ombre de trop.</p>`, genre: "photo" };
    case "mur": return { titre: "Le mur du CDI", html: `<p class="gros code">${nombres(T.message).map((m) => m.join(" ")).join("<br>")}</p><p class="gros">Rang de la lettre × ${T.message.fois}, puis + les absents.</p><p>Le rang : A = 1, B = 2, C = 3…</p>`, genre: "violet" };
    default: return { titre: `Dessin trouvé ${LIEUX[n]}`, html: `<p class="gros">${T.sortie.calculs[n].map(calcul).join("<br>")}</p>`, genre: "violet" };
  }
}

/* ── Le bilan : la solution de chaque énigme ── */
export function bilan(T: Tirage): { titre: string; html: string }[] {
  const c = T.cadenas, h = T.horloge, m = T.message, s = T.sortie, p = T.pompe, l: number[] = [], [x, y] = p.essais, [a, b] = [hauteur(p, x), hauteur(p, y)]; for (let t = h.debut; t <= h.prochaine; t += h.intervalle) l.push(t);
  const choix = solutions(T.disj)[0]!, eclaire = (z: readonly Eclairage[], i: number) => `${z[i]!.nom.toLowerCase()} (${z[i]!.n} × ${z[i]!.w} = ${puissance(z[i]!)} W)`, n0 = nombres(m)[0]![0]!, N = MESSAGE[0]!, r0 = (n0 - m.absents) / m.fois;
  return [
    { titre: "Le cadenas", html: `${picto("lune")} = ${c.lune}, ${picto("etoile")} = ${c.etoile}, ${picto("oeil")} = ${c.oeil}. Dans l'ordre de l'étiquette : <b>${c.ordre.map((q) => c[q as "lune"]).join(" ")}</b>.` },
    { titre: "Le casier", html: `${T.casier.indices.join(" ")} Un seul casier va avec les trois : le <b>${T.casier.numero}</b>.` },
    { titre: "Le groupe de secours", html: `Couloir : ${eclaire(T.disj.couloir, choix[0]!)}. Hall : ${eclaire(T.disj.hall, choix[2]! - 4)}. Avec la porte (${T.disj.porte} W) et l'horloge (${T.disj.horloge} W), cela fait <b>${puissance(T.disj.couloir[choix[0]!]!) + puissance(T.disj.hall[choix[2]! - 4]!) + T.disj.porte + T.disj.horloge} W</b>, sous les ${T.disj.max} W. Tout autre choix dépasse.` },
    { titre: "L'horloge", html: `${l.map((t) => heure(t)).join(", ")}. Il était ${heure(h.maintenant)} : la prochaine sonnerie est à <b>${heure(h.prochaine)}</b>.` },
    { titre: "La colonne d'eau", html: `De ${x} à ${y} litres, l'eau monte de ${b - a} cm : c'est ${p.parLitre} cm par litre. De ${b} cm au bord (${p.bord} cm), il reste ${p.bord - b} cm, donc ${(p.bord - b) / p.parLitre} litres de plus : <b>${p.litres} litres</b>. C'est une fonction affine : la hauteur vaut ${p.parLitre} × litres + ${p.fond}.` },
    { titre: "Le mur", html: `${m.inscrits} inscrits, ${m.inscrits - m.absents} sur la photo : <b>${m.absents} absents</b>. Pour ${n0} : ${n0} − ${m.absents} = ${n0 - m.absents}, puis ${n0 - m.absents} ÷ ${m.fois} = ${r0}, le rang de ${N}. Le mur donnait l'image de chaque rang, tu as cherché les antécédents : « ${MESSAGE} ».` },
    { titre: "Le code de sortie", html: `${s.ordre.map((d) => `${picto(d)} = ${s[d]}`).join(", ")} : <b>${s.ordre.map((d) => s[d]).join(" ")}</b>.` },
  ];
}
/** Les deux fins : on n'en voit qu'une par partie. */
export const fins = {
  sans: { titre: "Fin 1 sur 2 : sans elle", mots: ["La porte est fermée derrière toi. Il fait jour.", "Le banc, les arbres, la grille : tout a une ombre, ce matin.", "Pas toi.", "Elle est restée dedans. Elle te fait signe."], bilan: "Tu es dehors, mais ton ombre est restée dedans. Une autre fin existe : à la dernière porte, quelqu'un t'a demandé d'attendre." },
  avec: { titre: "Fin 2 sur 2 : avec elle", mots: ["La porte est fermée derrière toi. Il fait jour.", "Le banc, les arbres, la grille : tout a une ombre, ce matin.", "Toi aussi. La tienne est un peu trop grande.", "Tu ne bouges pas. Elle, si."], bilan: "Tu as répondu à l'appel, et elle est sortie avec toi. Une autre fin existe : que se passe-t-il si tu pars sans l'attendre ?" },
} as const;
