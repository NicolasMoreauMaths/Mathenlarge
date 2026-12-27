import { compteDe, debut, arrivee, bonne, chiffres, assez, COULEURS_J, CENT, COUPS, COUTS, faux, LIEUX, nombre, piege, restent, solutions, somme } from "./enigmes.ts";
import type { Couleur, Etape, Mot, NomCache, NomLieu, Pesee, Suite, Tirage } from "./enigmes.ts";

// Tous les mots de « Heure de colle ». Le scénario a été validé : ne pas changer les phrases de M. Malice sans accord (celles de l'essai de cache-cache et de la salle de sciences ont été réécrites le 27/12/2026, à la demande de Nicolas). L'élève n'est jamais accordé au masculin ni au féminin.
export const objectifs: Record<Etape, string> = {
  billet: "Lis ton billet de retenue",
  punition: "La porte a un cadenas. La punition est au tableau.",
  cache1: "Dans le couloir, il y a quelqu'un",
  trousses: "Va en salle de sciences, dans le couloir",
  cache2: "Traverse le hall : le gymnase est au fond de la cantine",
  sac: "Dans la réserve, ouvre le coffre",
  profs: "La clé est dans la salle des profs, dans le couloir",
  notice: "Il y a un registre dans l'armoire. Lis-le.",
  cache3: "Il siffle. Ça vient du CDI, à droite dans le hall.",
  duel: "Dans le hall, approche-toi de la cloche",
  compter: "Fais-lui la surprise : compte à ton tour",
  mots: "Trouve où il se cache",
  dessin: "Prends la craie, au tableau",
  fin: "C'est l'heure. Sors de la salle.",
};
export const OBJ_REGLE = "Trouve sa règle, et note ta prévision dans ton carnet", OBJ_LIGNE = "Passe la ligne de craie, et file à ta cachette", OBJ_COURSE = "Cache-toi avant son dernier coup de craie", OBJ_ABRI = "Chut. Attends qu'il passe.", OBJ_DUEL = "Prends la dernière craie", OBJ_CORDE = "Pose les trois pièces sur la cloche", OBJ_TIRER = "Tire la corde", OBJ_TROUVE = "Il est là. Touche le tableau.", OBJ_SORTIR = "Il est parti. Sors de ta cachette.";
/** L'essai sans danger, avant la première partie. */
export const OBJ_ESSAI = { aller: "Un essai : cache-toi sous le bureau, au fond de la classe", dedans: "Chut. Regarde par la fente.", sortir: "Sors de ta cachette" } as const;
export const objTrousses = (n: number) => (n < 9 ? `Ramasse les trousses sur les tables des élèves : ${n} sur 9` : "Avec la balance, trouve la trousse qui pèse un peu plus");

/** Ce qui s'écrit. « malice » : à la craie, sur le mur. « moi » : l'élève, dans son carnet. « obs » : une observation, en rouge dans le carnet. */
export interface Ligne { de: "malice" | "moi" | "obs" | "surveillante"; t: string }
const P = (t: string): Ligne => ({ de: "malice", t }), M = (t: string): Ligne => ({ de: "moi", t }), O = (t: string): Ligne => ({ de: "obs", t }), S = (t: string): Ligne => ({ de: "surveillante", t });
export const annonce = (n: NomCache, s: Suite) => (n === 1 ? `On joue à cache-cache ? Je compte. À ${s.seuil} ou plus, j'arrive.` : n === 2 ? "Cette fois, je compte à l'envers. À zéro ou moins, j'arrive." : `Encore une ! Même règle que la première fois. Ou presque. À ${s.seuil} ou plus, j'arrive.`);
export const lignes = {
  billet: [M("Une heure de colle pour un bonhomme à la craie…")],
  debut: [P("Bonsoir. L'heure n'est pas finie."), M("Vous êtes qui ?"), P("Le prof. Ça se voit, non ? J'ai un nœud papillon."), P("Tu sortiras quand la cloche sonnera. Enfin, si elle sonne.")],
  punition: [O("a triché en réfléchissant.")],
  essai: [P("Tu sais jouer à cache-cache ? Montre-moi."), P("Un essai. Cache-toi sous le bureau : cette fois, je ne viens pas.")],
  essai2: [O("sait se cacher. On va pouvoir jouer.")],
  cache1: [O("cachette correcte. Peut mieux faire.")],
  trousses: [P("Une trousse par place, comme en cours. Le battant de la cloche est dans l'une des neuf : elle pèse un peu plus."), M("Je peux toutes les ouvrir ?"), P("Une seule. Les autres sont pleines de craie. Et deux pesées, pas une de plus.")],
  soleil: [P("1, 2, 3, soleil ! Je compte. À chaque nombre premier, je me retourne.")],
  soleil2: [O("sait ne plus bouger. C'est louche.")],
  battant: [O("fouille dans les affaires des autres. Avec méthode.")],
  cache2: [O("sent le vieux ballon. C'était une bonne idée.")],
  sac: [P("Prends une poignée. Une seule. Et pas un jeton de trop : j'entends tout.")],
  corde: [O("n'a pas cru à la chance. Dommage.")],
  profs: [M("C'est donc ça, la salle des profs."), P("Moi aussi, je m'attendais à mieux.")],
  cle: [P("Je n'avais choisi aucun nombre. Je gardais toujours le côté le plus long."), O("coupe tout en deux, même mes farces.")],
  registre: [M("Un faux prof… avec un quoi ?")],
  cache3: [M("Vous êtes plat."), P("La faute à qui ?")],
  duel: [P("Dernier jeu. Chacun son tour, on prend une, deux ou trois craies."), P("Celui qui prend la dernière gagne. Honneur aux élèves.")],
  gagne: [O("a gagné. C'est contrariant.")],
  corde2: [M("Pourquoi ça ne marche pas ?"), P("Parce que la partie n'est pas finie. Je t'ai cherché trois fois. Moi, personne ne m'a cherché."), M("Le nœud papillon. Le sourire. C'est moi qui vous ai dessiné.")],
  souvenir: [P("Au tableau, à 15 h 20. Et dessous, tu as écrit : Cap de me trouver ?")],
  trouve: [M("Trouvé !"), P("C'était bien. Les dessins, d'habitude, on les efface avant la fin.")],
  eponge: [M("Elle est sèche. Elle n'efface rien.")],
  surveillante: [S("C'est l'heure, tu peux y aller. Tiens, il y en a deux, maintenant ?")],
  fin: [O("à demain. C'est toi qui comptes.")],
} satisfies Record<string, readonly Ligne[]>;
export const MOTIF = "a dessiné au tableau au lieu de copier la leçon";
/** Quand il te trouve : il se moque de la cachette, jamais de l'élève. */
export const VUS = ["choisit des cachettes d'où l'on voit les chaussures.", "respire plus fort que la chaudière.", "bavarde avec les murs. Les murs n'ont rien dit.", "a choisi une cachette avec vue. Sur moi."];
export const JE_TE_VOIS = "Je te vois !";
/** Il a gagné le duel : il se moque gentiment. */
export const DUELS = ["La dernière est pour moi. On recommence ?", "Encore gagné. Je pourrais faire ça toute la nuit.", "Tu y étais presque. Enfin, non."];
/** Ce qui arrive à la cachette pendant qu'il regarde : à retenir, vite. */
export const RETENIR: Record<"fentes" | "bas" | "bord" | "rond", string> = { fentes: "Il tire la porte. Retiens-la !", bas: "De la poussière… Retiens ton éternuement !", bord: "Ça glisse ! Retiens tout !", rond: "Ça roule ! Rattrape-les !" };
export const RATTRAPER = "Ça tombe ! Rattrape tout !", NE_BOUGE_PLUS = { doigt: "Ne bouge plus ton téléphone", sans: "Ne touche plus l'écran", clavier: "Ne touche plus à rien" }, OBJ_SOLEIL = "Avance jusqu'à la cantine, sans bouger quand il te regarde";
export const PARTIR = "Il est parti sans te voir. Tu peux sortir.", ABRI = "Te voilà à l'abri. Plus un bruit.";
/** Sous le titre d'un réflexe : le geste à faire. */
export const GESTE = { marteler: { clavier: "Tape cette touche très vite, plusieurs fois", doigt: "Tape le rond très vite, plusieurs fois" }, suite: { clavier: "Tape les touches, de gauche à droite", doigt: "Touche les ronds, l'un après l'autre" } } as const;
export const ESSAI = { abri: "Te voilà à l'abri : par la fente, tu vois dehors.", guet: "Quand il est tout près : ne bouge plus.", bouge: "Tu as bougé. En vrai, il t'aurait vu. Essaie encore.", reflexe: "Parfois, la cachette bouge. Retiens-la !", rate: "Trop tard. En vrai, il t'aurait vu. Essaie encore.", fin: "C'est tout. Tu peux sortir." } as const;

/* ── Les cachettes, dans le même ordre que COUTS ── */
export const CACHETTES: Record<NomCache, readonly { nom: string; geste: string }[]> = {
  1: [{ nom: "Derrière la porte de la B12", geste: "Se cacher derrière la porte" }, { nom: "Le grand casier vide", geste: "Se cacher dans le casier" }, { nom: "Sous le banc du hall", geste: "Se cacher sous le banc" }, { nom: "Derrière le comptoir de l'accueil", geste: "Se cacher derrière le comptoir" }, { nom: "Derrière les cartons du couloir", geste: "Se cacher derrière les cartons" }],
  2: [{ nom: "Derrière les tapis", geste: "Se cacher derrière les tapis" }, { nom: "Sous les gradins", geste: "Se cacher sous les gradins" }, { nom: "La réserve, derrière les ballons", geste: "Se cacher derrière les ballons" }, { nom: "La cabine du tableau des scores", geste: "Se cacher dans la cabine" }, { nom: "Derrière le banc du fond", geste: "Se cacher derrière le banc" }],
  3: [{ nom: "Sous le bureau du CDI", geste: "Se cacher sous le bureau" }, { nom: "Derrière le rideau", geste: "Se cacher derrière le rideau" }, { nom: "Le coin lecture, sous les coussins", geste: "Se cacher sous les coussins" }, { nom: "L'armoire aux manuels, dans le couloir", geste: "Se cacher dans l'armoire" }, { nom: "Derrière le dernier rayonnage", geste: "Se cacher derrière le rayonnage" }],
};
export const REGLE_CACHE = "Il fouille d'abord les cachettes les plus proches, puis il se lasse. Choisis la plus éloignée où tu peux être avant son dernier coup de craie.";
/** La page du carnet, pendant le cache-cache : ce qu'il a écrit, la prévision de l'élève, le plan. */
export const PLAN = { question: "Un nouveau nombre, c'est un coup de craie. À quel coup arrive-t-il ?", prevision: "Il arrive au coup", numero: (n: number) => (n ? `n° ${n}` : "?"), rien: "Note ta prévision avec les boutons − et +.", donc: (n: number) => `Il faut donc être à l'abri avant le coup n° ${n}. Tu retiendras ton souffle à ce coup-là : trop tôt ou trop tard, il t'entend.`, suite: (n: number) => (n ? `Ma prévision : il arrive au coup n° ${n}` : "Ma prévision : ?"), coup: (n: number, prevu: number) => `Coup n° ${n} sur ${prevu} prévu${prevu > 1 ? "s" : ""}`, ligne: "Avant de passer la ligne de craie, note ta prévision : à quel coup de craie arrive-t-il ?", change: "Trop tard pour changer : il compte déjà." } as const;
export const signe = (n: NomCache, s: Suite) => (n === 2 ? "à zéro ou moins, il arrive" : `à ${s.seuil} ou plus, il arrive`);
export const coups = (n: number) => `${n} coup${n > 1 ? "s" : ""} de craie`;

export const NOMS_COULEUR: Record<Couleur, readonly [string, string]> = { rouge: ["rouge", "rouges"], bleu: ["bleu", "bleus"], jaune: ["jaune", "jaunes"], vert: ["vert", "verts"], violet: ["violet", "violets"] };
export const etiquetteSac = (T: Tirage) => T.sac.jetons.map((j) => `${j.n} ${NOMS_COULEUR[j.c][1]}`).join(", ");
export const LIEU: Record<NomLieu, { nom: string; a: string; de: string }> = { classe: { nom: "la salle B12", a: "en B12", de: "en B12" }, cantine: { nom: "la cantine", a: "à la cantine", de: "à la cantine" }, gymnase: { nom: "le gymnase", a: "au gymnase", de: "au gymnase" }, profs: { nom: "la salle des profs", a: "en salle des profs", de: "en salle des profs" }, cdi: { nom: "le CDI", a: "au CDI", de: "au CDI" } };
export const phrase = (m: Mot) => (m.g === "ou" ? `Je suis ${LIEU[m.a].a} ou ${LIEU[m.b].a}.` : m.g === "ni" ? `Je ne suis ni ${LIEU[m.a].a}, ni ${LIEU[m.b].a}.` : m.g === "pas" ? `Je ne suis pas ${LIEU[m.a].a}.` : `Je suis ${LIEU[m.a].a}.`);
export const CONSIGNE_MOTS = "Un de ces mots est faux. Un seul.";

/** Après une erreur : ce qui se voit d'abord, une question ensuite. */
export const ratees: Record<string, string> = {
  cadenas: "Le cadenas résiste. As-tu utilisé tous les nombres, une seule fois chacun ?",
  traine: "Il est arrivé : tu étais encore dehors. Réfléchis avant de passer la ligne de craie, puis vas-y sans t'arrêter.",
  bouge: "Ta cachette a bougé : il fallait ne toucher à rien, puis taper à temps la touche du rond. Elle était bonne, et tes calculs restent justes. Reprends la même.",
  bruit: "Tout ce bruit l'a fait venir plus vite. Tes calculs restent justes : recommence, en passant loin des piles.",
  pile: "Une pile est tombée, et il s'est retourné. Passe plus loin des piles.",
  sacPeu: "Rien que des couleurs différentes. Avec ce nombre de jetons, était-ce vraiment impossible ?",
  sacTrop: "Un jeton de trop : il a tout entendu. Avec un de moins, pourraient-ils être tous différents ?",
  secret: "Sept essais, et il restait encore des nombres possibles. Quel essai en a éliminé le moins ?",
  duel: "Il a pris la dernière. Combien en restait-il quand tu as commencé à perdre ?",
  compter: "Il boude : ce n'était pas quatre coups. Où en étais-tu au troisième ?",
  mots: "Personne ici. Dans ce lieu, combien de mots seraient faux ?",
};
/** Il t'a trouvé : ce qui s'est passé, puis l'erreur, sans dire sa règle. prevu : le coup de craie noté dans le carnet ; cout : les coups de craie de la cachette choisie, ou −1 si l'on marchait encore. */
export function pourquoiVu(r: Vu, s: Suite, prevu: number, cout: number): string {
  if (r === "bouge" || r === "bruit" || r === "traine") return ratees[r]!;
  const N = arrivee(s), fait = `Il a encore écrit ${Array.from({ length: N }, (_, i) => ecrit(nombre(s, 4 + i))).join(", ")} : il est arrivé au coup numéro ${N}.`;
  const p = piege(s) === prevu ? s.g : "", erreur = [
    p === "double" ? "As-tu ajouté le même nombre à chaque fois ? Entre ses quatre premiers nombres, l'écart change." : p === "grandit" ? "As-tu doublé à chaque fois ? Essaie ta règle sur son quatrième nombre." : "",
    prevu === N + 4 ? "As-tu compté les quatre nombres déjà écrits ? Seuls les nouveaux comptent." : "",
    prevu === N + 1 ? `Il arrive dès que son nombre est ${s.g === "moins" ? "à zéro ou moins" : `à ${s.seuil} ou plus`}.` : "",
    prevu === N - 1 ? "As-tu compté aussi le dernier nombre, celui où il arrive ?" : ""].filter(Boolean).join(" ") || "Ta règle doit marcher pour ses quatre nombres.";
  const prevision = prevu === N ? "Ta prévision était juste." : `Tu avais prévu le coup numéro ${prevu}. ${erreur}`;
  const cachette = r === "souffle" ? "Ta cachette était bonne, mais tu as retenu ton souffle au mauvais moment : il t'a entendu." : r === "pres" ? "Il fouille d'abord les cachettes les plus proches : tu avais le temps d'aller plus loin." : cout >= 0 ? `Cette cachette demande ${coups(cout)} : c'était trop loin.` : `Tu marchais encore à son dernier coup.${prevu === N ? " Choisis une cachette moins loin." : ""}`;
  return `${fait} ${prevision} ${cachette} Il change ses nombres.`;
}
export type Vu = "loin" | "pres" | "traine" | "bouge" | "bruit" | "souffle";
/** Dans la cachette, on retient son souffle au coup de craie que l'on a prévu : si la prévision est fausse, il entend. */
export const SOUFFLE = { retenu: (n: number) => `Coup numéro ${n} : tu retiens ton souffle.`, trop: "Il n'est pas là… Tu n'en peux plus, tu reprends ton souffle.", tard: "Il est déjà là, et tu respires encore fort." } as const;
/** La mauvaise trousse : combien pouvaient encore être la bonne, sans dire lesquelles. */
export function rateeTrousse(l: readonly { g: readonly number[]; d: readonly number[]; r: Pesee }[], choisie: number): string {
  const r = restent(l), fin = " Il a remis le battant dans une autre trousse : il faut tout repeser.";
  if (!r.includes(choisie)) return `De la craie ! Tes pesées montraient déjà que la trousse ${choisie + 1} n'était pas la bonne. Relis-les une par une.${fin}`;
  return `De la craie ! ${l.length === 0 ? "Sans pesée" : l.length === 1 ? "Après une seule pesée" : "Après tes deux pesées"}, ${r.length} trousses pouvaient encore être la bonne : tu en as ouvert une au hasard. Il ne doit en rester qu'une.${fin}`;
}
export const INEGAL = "Pas le même nombre de trousses de chaque côté : le plateau le plus chargé descend, et cette pesée ne t'apprend rien.", RAPPEL_TROUSSES = "<p><b>Le battant de la cloche est dans une des 9 trousses.</b> Elle pèse un peu plus. Les 8 autres pèsent toutes pareil.</p><p>Tu as 2 pesées. Ensuite, ouvre une seule trousse.</p>";
export const manque = (n: number) => `Il te manque des trousses : ${n} sur 9. Ramasse-les sur les tables des élèves.`, TOUTES = "Les neuf trousses sont près de la balance.";
export const vuSoleil = (n: number) => `Il a dit ${n}, et tu marchais encore. Combien ${n} a-t-il de diviseurs ?`;
export const recouvert = "De la craie partout. Respire, puis reprends l'énigme : les nombres n'ont pas changé.";

export function indices(_T: Tirage): Partial<Record<Etape | "soleil", readonly string[]>> {
  const caches = ["Comment passe-t-on d'un nombre au suivant ? Vérifie ta règle sur les quatre nombres.", "Continue la suite sur ton brouillon, jusqu'à ce qu'il arrive.", "Compte tes nouveaux nombres : un nombre, un coup de craie. Quelle est la cachette la plus éloignée que tu peux atteindre avant ?"];
  return {
    punition: ["Rien n'oblige à additionner dans l'ordre.", "Colle le plus petit nombre avec le plus grand. Fais pareil avec les deux suivants.", "Que remarques-tu sur toutes tes paires ? Combien y en a-t-il ?"],
    cache1: caches, cache2: caches, cache3: caches,
    soleil: ["Un nombre premier a exactement deux diviseurs. Lesquels ?", "Quand il dit un nombre, cherche déjà si le suivant est premier.", "Certains nombres impairs ont l'air premiers. Essaie de les diviser par 3, puis par 7."],
    trousses: ["Une pesée peut donner trois résultats. Lesquels ?", "Rien n'oblige à poser toutes les trousses sur la balance.", "Fais des groupes de même taille. Que sais-tu si les plateaux restent droits ?"],
    sac: ["Imagine que tu n'as vraiment pas de chance.", "Que peux-tu avoir en main avec deux jetons ? Et avec trois ?", "Combien de couleurs différentes y a-t-il dans le sac ?"],
    profs: ["Après chaque réponse, note les nombres encore possibles.", "Un bon essai élimine beaucoup de nombres, que la réponse soit « plus grand » ou « plus petit ».", "Où faut-il couper pour que les deux côtés aient presque la même taille ?"],
    duel: ["Commence par la fin. S'il reste trois craies et que c'est ton tour, que fais-tu ?", "S'il en reste quatre et que c'est à lui de jouer, que peut-il faire ?", "Cherche les autres nombres de craies qui le mettent dans le même embarras."],
    compter: ["Choisis un nombre, et compte les coups pour voir.", "Trop de coups, ou pas assez ? Change ton nombre dans le bon sens.", `Regarde le troisième coup : il ne doit pas encore atteindre ${CENT}.`],
    mots: ["Choisis un lieu, et fais comme s'il y était.", "Pour ce lieu, compte les mots vrais et les mots faux.", "Relis bien la consigne : combien de mots doivent être faux ?"],
    billet: ["Tu tiens ton carnet de correspondance.", "Le billet est collé à la page du jour.", "Lis-le, puis ferme-le."],
    notice: ["L'armoire est ouverte.", "Il y a un vieux registre sur l'étagère, à côté de la clé.", "Vise-le, puis prends-le."],
    dessin: ["L'éponge est à gauche, la craie est à droite.", "Prends la craie, puis dessine à côté de lui.", "Tout est permis. Quand ça te plaît, repose la craie."],
    fin: ["La porte est ouverte.", "La surveillante t'attend.", "Va vers elle."],
  };
}

/* ── Boîtes d'aide, comme au début d'un jeu ── */
export interface Aide { titre: string; clavier: string; doigt?: string }
export const aides: Record<string, Aide> = {
  bouger: { titre: "Se déplacer", clavier: "<kbd>Z</kbd><kbd>Q</kbd><kbd>S</kbd><kbd>D</kbd> ou les flèches pour marcher, la souris pour regarder.", doigt: "Pouce gauche pour marcher, pouce droit pour regarder." },
  but: { titre: "Une punition t'attend", clavier: "Approche-toi du tableau, vise-le, puis appuie sur <kbd>E</kbd> ou clique. La réponse ouvrira le cadenas de la porte.", doigt: "Approche-toi du tableau, puis touche le bouton qui apparaît. La réponse ouvrira le cadenas de la porte." },
  cloche: { titre: "La cloche du hall peut finir l'heure", clavier: "Il lui manque trois pièces, et c'est M. Malice qui les garde. La première est le battant : la pièce de fer qui frappe la cloche. Elle est en salle de sciences, dans le couloir." },
  essai: { titre: "Se cacher", clavier: "Une cachette est marquée à la craie : un rond au sol, un signe au-dessus. Approche-toi, vise-la, puis appuie sur <kbd>E</kbd>.", doigt: "Une cachette est marquée à la craie : un rond au sol, un signe au-dessus. Approche-toi, regarde-la, puis touche le bouton « Se cacher »." },
  aimants: { titre: "Des aimants", clavier: "Fais glisser un nombre sur un autre : leur somme s'affiche. Pour les séparer, fais-les glisser plus loin." },
  cadenas: { titre: "Trois chiffres", clavier: "Règle les molettes avec les flèches. Rien ne presse : essaie quand tu connais la réponse.", doigt: "Règle les molettes avec les flèches. Rien ne presse : essaie quand tu connais la réponse." },
  compte: { titre: "Il compte", clavier: "À chaque coup de craie, il écrit un nombre de plus. Trouve sa règle : à quel coup de craie arrive-t-il ? Note ta prévision dans ton carnet, avec le plan des cachettes : <kbd>T</kbd>. Tant que tu ne passes pas la ligne de craie, au sol, il attend.", doigt: "À chaque coup de craie, il écrit un nombre de plus. Trouve sa règle : à quel coup de craie arrive-t-il ? Note ta prévision dans ton carnet, avec le plan des cachettes. Tant que tu ne passes pas la ligne de craie, au sol, il attend." },
  pas: { titre: "À pas de loup", clavier: "Il écrit pendant que tu avances. Va droit à la cachette que tu as choisie, sans toucher aux piles. Son numéro flotte au-dessus. Devant elle, appuie sur <kbd>E</kbd>.", doigt: "Il écrit pendant que tu avances. Va droit à la cachette que tu as choisie, sans toucher aux piles. Son numéro flotte au-dessus. Devant elle, touche le bouton « Se cacher »." },
  fente: { titre: "Regarde par la fente", clavier: "Quand il s'arrête devant toi, lâche tout : ni souris, ni clavier. Si un rond apparaît, tape vite la touche écrite dedans.", doigt: "Quand il s'arrête devant toi, garde ton téléphone bien immobile. Si un rond apparaît, touche-le vite." },
  soleil: { titre: "1, 2, 3, soleil", clavier: "Avance vers la cantine pendant qu'il a le dos tourné. Sur un nombre premier, il se retourne : arrête-toi juste avant." },
  carnet: { titre: "Ton carnet garde tout", clavier: "Appuie sur <kbd>T</kbd> : il garde les papiers, ce que vous vous écrivez, un brouillon pour tes calculs et trois indices par énigme.", doigt: "Touche « Carnet » : il garde les papiers, ce que vous vous écrivez, un brouillon pour tes calculs et trois indices par énigme." },
  trait: { titre: "Une erreur, un trait de craie", clavier: "Au troisième trait, il arrive, et l'énigme recommence avec les mêmes nombres. Prends ton temps." },
  balance: { titre: "La balance", clavier: "Fais glisser des trousses sur les deux plateaux, puis pèse : le plateau le plus lourd descend. Tu peux en laisser sur la table. Au clavier : les touches <kbd>1</kbd> à <kbd>9</kbd> déplacent une trousse.", doigt: "Fais glisser des trousses sur les deux plateaux, puis pèse : le plateau le plus lourd descend. Tu peux en laisser sur la table." },
  jetons: { titre: "Il fait noir", clavier: "Clique le sac pour prendre un jeton de plus dans ta main. Quand tu en as assez, ouvre la main.", doigt: "Touche le sac pour prendre un jeton de plus dans ta main. Quand tu en as assez, ouvre la main." },
  secret: { titre: "Un nombre entre 1 et 100", clavier: "Tape un nombre, puis valide. Il répond à la craie : « plus grand » ou « plus petit ». Tu as sept essais.", doigt: "Touche les chiffres, puis valide. Il répond à la craie : « plus grand » ou « plus petit ». Tu as sept essais." },
  duel: { titre: "Le duel des craies", clavier: "Clique une, deux ou trois craies, puis prends-les. Perdre ne coûte rien : on recommence autant qu'on veut.", doigt: "Touche une, deux ou trois craies, puis prends-les. Perdre ne coûte rien : on recommence autant qu'on veut." },
  compter: { titre: "À toi de compter", clavier: `Il veut ${COUPS} coups de craie, pas un de plus, pas un de moins, pour atteindre ou dépasser ${CENT}. Choisis le nombre que tu ajoutes à chaque fois.` },
  chercher: { titre: "Il se cache quelque part", clavier: "Lis les trois mots accrochés à la cloche. Ensuite, va dans la salle que tu as choisie et cherche-le." },
  craie: { titre: "Le dernier dessin", clavier: "Dessine ce que tu veux à côté de lui, à la souris : un ami, un chien, une porte. Il n'est plus seul.", doigt: "Dessine ce que tu veux à côté de lui, avec ton doigt : un ami, un chien, une porte. Il n'est plus seul." },
};

/* ── Les papiers collés dans le carnet ── */
export interface Papier { titre: string; html: string; genre?: "manuscrit" | "machine" | "carton" | "feuille-vieille" | "ardoise" }
export type NomPapier = "billet" | "punition" | "carton" | "sac" | "registre" | "mots";
export function papier(n: NomPapier, T: Tirage): Papier {
  switch (n) {
    case "billet": return { titre: "Carnet de correspondance : billet de retenue", html: `<p class="gros">Retenue, de 17 h à 18 h.</p><p class="gros">Motif : ${MOTIF}.</p><p>Salle B12. À rapporter avec la signature des parents.</p><p class="moi">Une heure de colle pour un bonhomme à la craie…</p>`, genre: "machine" };
    case "punition": return { titre: "La punition", html: `<p class="gros">Additionne tous les nombres de 1 à ${T.fin}.</p><p>La réponse ouvre le cadenas de la porte.</p>`, genre: "ardoise" };
    case "carton": return { titre: "Sur le carton, vu par la fente du casier", html: `<p class="gros">Trousses oubliées. Salle de sciences.</p><p>Il y en a neuf. Il glisse quelque chose de lourd dans l'une d'elles.</p>`, genre: "carton" };
    case "sac": return { titre: "Étiquette du sac", html: `<p class="gros">${etiquetteSac(T)}.</p><p>Le coffre s'ouvre avec deux jetons de la même couleur.</p><p>Prends une seule poignée : assez de jetons pour en avoir deux pareils à coup sûr, et pas un de trop.</p>`, genre: "carton" };
    case "registre": return { titre: "Registre des retenues", html: `<p>B12, 17 h à 18 h.</p><p class="gros">Motif : a dessiné au tableau un faux prof, avec un…</p><p>La suite est déchirée.</p>`, genre: "feuille-vieille" };
    case "mots": return { titre: "Trois mots accrochés à la cloche", html: `<p>${CONSIGNE_MOTS}</p><ol>${T.mots.map((m) => `<li class="gros">${phrase(m)}</li>`).join("")}</ol>`, genre: "manuscrit" };
  }
}

/* ── À la fin : les solutions expliquées, si l'élève veut les revoir ── */
const MOINS = "−"; export const ecrit = (x: number) => (x < 0 ? MOINS + -x : String(x));
export function regle(s: Suite): string { return s.g === "double" ? "Chaque nombre est le double du précédent." : s.g === "moins" ? `Il enlève ${s.pas} à chaque fois.` : `Il ajoute ${s.a}, puis ${2 * s.a}, puis ${3 * s.a}, puis ${4 * s.a}… : ce qu'il ajoute grandit.`; }
export function bilan(T: Tirage): { titre: string; html: string }[] {
  const cache = (n: NomCache) => { const c = T.caches[n], s = c.suite, N = arrivee(s), b = bonne(n, c); return { titre: `Cachette ${n}`, html: `${debut(s).join(", ")}… ${regle(s)} Viennent ensuite ${Array.from({ length: N }, (_, i) => ecrit(nombre(s, 4 + i))).join(", ")} : il arrive au coup numéro <b>${N}</b>. La cachette la plus éloignée que l'on peut atteindre avant demande ${coups(COUTS[n][b]!)} : « ${CACHETTES[n][b]!.nom} ».` }; };
  const n = T.fin, k = solutions(T.compte), k0 = k[0]!;
  return [
    { titre: "La punition", html: `Le plus petit avec le plus grand : 1 + ${n} = ${n + 1}. Puis 2 + ${n - 1} = ${n + 1}, et ainsi de suite. Il y a ${n / 2} paires, donc ${n / 2} × ${n + 1} = <b>${chiffres(n).join("")}</b>.<br>On raconte que Carl Friedrich Gauss, un futur grand mathématicien, avait reçu à l'école la même punition avec les nombres de 1 à 100. Il aurait répondu presque aussitôt : ${somme(100)}.` },
    cache(1),
    { titre: "Les neuf trousses", html: "Le battant de la cloche, en fer, rend une trousse un peu plus lourde. On pèse <b>trois trousses contre trois</b>. Si un plateau descend, la lourde est dedans. Sinon, elle est dans les trois qui restent. Puis on pèse <b>une contre une</b> dans ce groupe : si les plateaux restent droits, c'est la troisième." },
    cache(2),
    { titre: "Le sac dans le noir", html: `Il y a ${T.sac.jetons.length} couleurs. Avec ${T.sac.jetons.length} jetons, on peut encore avoir une couleur de chaque. Le jeton suivant est forcément pareil qu'un autre : il en faut <b>${assez(T.sac)}</b>. Les nombres de l'étiquette ne servaient à rien.` },
    { titre: "Le nombre secret", html: "On propose chaque fois <b>le nombre du milieu</b> de ce qui reste : 50, puis 25 ou 75, et ainsi de suite. Il reste au plus 50 nombres, puis 25, 12, 6, 3 et 1 : sept essais suffisent toujours. Il n'avait choisi aucun nombre, donc la chance ne pouvait pas aider." },
    cache(3),
    { titre: "Le duel des craies", html: "On lui laisse toujours <b>un multiple de 4</b> : on prend une craie, il en reste 20. Ensuite, s'il en prend une, on en prend trois ; s'il en prend deux, on en prend deux ; s'il en prend trois, on en prend une." },
    { titre: "À toi de compter", html: `En partant de ${T.compte.depart}, le troisième coup doit rester sous ${CENT} et le quatrième doit l'atteindre. Tous les nombres de <b>${k0} à ${k.at(-1)}</b> marchent. Avec ${k0} : ${compteDe(T.compte, k0).join(", ")}.` },
    { titre: "Les trois mots", html: `On compte les mots faux pour chaque lieu. ${LIEUX.map((l) => `${LIEU[l].nom[0]!.toUpperCase() + LIEU[l].nom.slice(1)} : ${faux(T.mots, l)}`).join(". ")}. Il en faut un seul : il était <b>en B12</b>.` },
  ];
}
