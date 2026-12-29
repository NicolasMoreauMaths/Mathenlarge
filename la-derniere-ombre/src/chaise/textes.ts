import { heure } from "../enigmes.ts";
import { CARAFES, PLACES, PRENOMS, TEMOINS, arrets, bonnesTables, distances, heures, phrase, ppcm, temoignage } from "./enigmes.ts";
import type { Etape, Lettre, Tirage } from "./enigmes.ts";

// Tous les mots de « La chaise vide ». Après y avoir joué (29/12/2026), Nicolas a demandé des dialogues sans sous-entendus : un élève de 4e doit comprendre
// ce qui est arrivé à Noé, qui l'a vu et pourquoi personne n'a rien dit. Clair, sans insulte ni détail violent. Ne pas changer les phrases de Noé, de l'inconnu et de l'écran calme sans accord.
export const objectifs: Record<Etape, string> = {
  classe: "Au tableau, remets les cinq prénoms à leur place",
  chaise: "Quelqu'un a renversé la chaise de Noé. Agis.",
  couloir: "Dans le couloir, des insultes sont affichées sur le casier de Noé. Agis.",
  casier: "Ouvre le casier de Noé avec son vieux mot",
  cantine: "À la cantine, trouve une place pour tout le monde",
  plateau: "Le plateau de Noé est tout seul, loin des autres. Agis.",
  gymnase: "Au gymnase, retrouve la clé de la réserve",
  panier: "Quelqu'un a accroché le sac de Noé en haut du panier. Agis.",
  cdi: "Au CDI, remets les cinq messages dans l'ordre",
  epaule: "Dans le hall, quelqu'un porte tes vêtements. Agis.",
  micro: "Règle le micro de l'accueil pour que tout le collège entende",
  marche: "Avance vers le Silence",
  message: "Écris à Noé, pour de vrai",
  matin: "Va retrouver Noé devant la grille",
};

/** Un message du téléphone. « moi » : ce que l'élève répond. */
export interface Sms { de: "inconnu" | "moi" | "noe"; t: string; /** L'inconnu écrit, puis s'arrête. */ rien?: boolean }
export const FRAPPE = "est en train d'écrire…";
const I = (t: string): Sms => ({ de: "inconnu", t }), M = (t: string): Sms => ({ de: "moi", t }), N = (t: string): Sms => ({ de: "noe", t });
export const sms = {
  debut: [M("C'est qui ?"), I("Quelqu'un que tu connais bien."), I("Regarde la photo de classe. Un élève est en train de s'effacer."), M("C'est Noé. Il n'est pas venu au collège depuis lundi."), I("Des élèves se moquent de lui tous les jours. Il n'ose plus venir, et personne n'en parle."), I("Tu te rappelles où il s'assoit ? Personne d'autre ne s'en souvient.")],
  chaise: [I("La table vide, c'est celle de Noé."), I("Quelqu'un a renversé sa chaise, et personne ne l'a relevée.")],
  vu: [I("Tu as vu, non ? Si personne ne fait rien, ça va continuer.")],
  couloir: [I("Tu l'as relevée. Personne ne l'avait fait."), I("Sors dans le couloir. Son casier est à droite.")],
  feuille: [I("C'étaient des insultes contre Noé. Tout le monde est passé devant, et personne ne les a enlevées."), M("Moi aussi ?"), { de: "inconnu", t: "", rien: true }, I("Oui. Toi aussi.")],
  casier: [M("Il m'avait donné son code. On était amis en 6e."), I("Et puis vous avez arrêté de vous parler. Ça peut encore changer."), I("Prends sa carte. La cantine est dans le hall, à gauche.")],
  cantine: [I("Ici, plus personne ne voulait manger avec Noé. Il disait qu'il préférait être seul."), M("C'était vrai ?"), I("Sûrement pas. Mais personne ne lui a posé la question. Toi non plus.")],
  plateau: [I("28 places : le compte est bon quand on n'oublie pas Noé. Quelqu'un avait rayé son nom de la liste."), I("Son plateau est encore tout seul, à l'écart.")],
  cle: [I("La clé du gymnase. C'est la porte au fond de la cantine.")],
  gymnase: [M("Des élèves ont caché le sac de Noé ici. Il l'a cherché pendant une heure."), M("Il m'a demandé où il était, et j'ai dit que je ne savais pas."), I("Mais tu savais."), M("J'avais peur qu'ils s'en prennent à moi aussi."), I("C'est normal d'avoir peur. Noé aussi avait peur, et personne ne l'aidait.")],
  temoins: [I("Ces trois élèves ont entendu tomber la clé. Ils n'ont rien dit, et personne ne leur a posé la question."), I("Va les voir, un par un.")],
  ensemble: [M("Ils savaient tous quelque chose."), I("Oui. Et si chacun dit ce qu'il sait, on peut trouver. Va au plan, à côté de la réserve.")],
  panier: [I("La manivelle ! Elle fait descendre le panier.")],
  sac: [I("Son carnet, et sa carte du CDI. Le CDI est en face de la cantine, de l'autre côté du hall.")],
  cdi: [I("Quelqu'un a écrit ces messages à Noé, le même soir, sans jamais les envoyer. Remets la soirée dans l'ordre.")],
  revelation: [M("C'est moi qui ai écrit ces messages à Noé."), I("Oui. Tu voulais l'aider, mais tu n'as pas osé les envoyer."), M("Alors toi, tu es qui ?")],
  moi: [I("Je suis toi. La partie de toi qui voulait en parler."), I("Pendant trois semaines, des élèves se sont moqués de Noé dans le groupe de la classe."), I("Ça s'appelle du harcèlement."), I("Tu n'as pas commencé, et tu n'as pas ri. Mais tu as tout vu, et tu n'as rien dit."), I("Il n'est pas trop tard pour l'aider. Il est en ligne.")],
  micro: [I("C'est toi. Toi aussi, tu tournais le dos à Noé. Maintenant, tu peux parler."), I("Le micro de l'accueil s'entend dans tout le collège. Dis tout haut ce que tu n'as pas osé lui envoyer.")],
  message: [I("Il reste une chose à faire : écrire à Noé, et cette fois, envoyer le message.")],
  fin: [N("Tout n'est pas réglé, mais des adultes s'en occupent. Et je ne mange plus seul.")],
} satisfies Record<string, readonly Sms[]>;

/** Les quatre messages possibles à Noé. Aucun ne fait perdre. */
export const CHOIX: readonly { t: string; noe: readonly string[]; compris: string }[] = [
  { t: "Ça va ?", noe: ["Oui oui."], compris: "Noé ne va pas bien, mais il n'ose pas le dire. Il ne sait pas que tu as tout vu : dis-le-lui." },
  { t: "Dis-moi qui a fait ça, je m'en occupe.", noe: ["Non, s'il te plaît. Ce sera pire après."], compris: "Noé a peur que les autres se vengent sur lui. On ne règle pas ça seul, ni par la force." },
  { t: "Raconte-moi. Je te promets de ne le dire à personne.", noe: ["Alors rien ne va changer."], compris: "On ne promet pas de garder ce secret : il faut un adulte pour que ça s'arrête." },
  { t: "J'ai vu ce qui se passe. Ce n'est pas ta faute. On va en parler à un adulte, ensemble ?", noe: ["…", "OK. Demain, 8 h, devant la grille ?"], compris: "" },
];

/** Les cinq brouillons, dans l'ordre de la soirée. */
export const BROUILLONS: Record<Lettre, string> = { P: "Pourquoi tu n'es pas venu aujourd'hui ?", A: "Attends, je ne savais pas que ça durait depuis si longtemps.", R: "Rien de tout ça n'est ta faute.", L: "Le groupe se moquait de toi. J'aurais dû dire stop.", E: "Est-ce que je peux m'asseoir avec toi demain ?" };
export const COURTS: Record<Lettre, string> = { P: "Pourquoi…", A: "Attends…", R: "Rien de tout ça…", L: "Le groupe…", E: "Est-ce que…" };
export const duree = (m: number) => (m < 60 ? `${m} minutes` : m % 60 ? `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, "0")}` : `${m / 60} h`);
export function regleHeure(l: Lettre, T: Tirage): string {
  const s = T.soiree; switch (l) { case "P": return `écrit ${duree(s.avant)} avant « Rien de tout ça… »`; case "A": return "écrit pile au milieu, entre « Pourquoi… » et « Rien de tout ça… »"; case "R": return `écrit à ${heure(s.r)}`; case "L": return `écrit ${duree(s.apres)} après « Rien de tout ça… »`; case "E": return "entre « Rien de tout ça… » et ce message, deux fois plus de temps qu'entre « Rien de tout ça… » et « Le groupe… »"; }
}

/** Après une erreur : ce qui ne va pas dans la réponse de l'élève, et pourquoi. Jamais la bonne réponse. */
export const ratees = {
  plan: (p: string) => `Relis cette phrase : « ${p} » Sur ton plan, ce n'est pas le cas.`,
  casier: (i: number, n: number, T: Tirage) => { const { a, b } = T.cadran, y = arrets(T.cadran)[1]; return i < 1 ? "Le casier reste fermé. Le 1er arrêt n'est pas bon : pars de 0, puis avance." : i > 1 ? "Les deux premiers arrêts sont bons, pas le 3e. Repars du 2e arrêt. Et après 39, on retombe sur 0." : n === b - a ? "Le 1er arrêt est bon, pas le 2e. Tu as reculé plus loin que 0, et ce cadran n'a pas de nombres négatifs : juste avant 0, il y a 39." : Math.abs(n - y) === 1 ? "Le 1er arrêt est bon. Au 2e, tu es à un cran près : en reculant de 1 depuis 0, on arrive sur 39, pas sur 40." : "Le 1er arrêt est bon, pas le 2e. Pars du 1er arrêt, et recule. Juste avant 0, il y a 39."; },
  cantine: (places: number, carafes: number, T: Tirage) => (places < T.cantine.eleves ? `Quelqu'un reste debout : tes tables font ${places} places. As-tu compté tout le monde ?` : places > T.cantine.eleves ? `Une chaise reste vide : tes tables font ${places} places. Combien êtes-vous en tout ?` : `Tout le monde est assis. Mais avec ces tables, il faudrait ${carafes} carafes, et le chef en a ${T.cantine.carafes}. Trouve une autre façon d'asseoir tout le monde.`),
  terrain: (i: number, trop: "près" | "loin") => (i === 0 ? `Rien ici. Ta croix est trop ${trop} d'Aya. Avec le compas, tu vois tous les endroits à la bonne distance d'elle.` : i === 1 ? `Rien ici. Aya est d'accord, mais ta croix est trop ${trop} de Hugo. Relis sa phrase : sa distance dépend de celle d'Aya.` : `Rien ici. Aya et Hugo sont d'accord, mais ta croix est trop ${trop} de Sacha. Deux témoins ne suffisent pas : il y a un autre endroit possible.`),
  brouillons: (l: Lettre, t: Record<Lettre, number>, T: Tirage) => {
    const e = (a: Lettre, b: Lettre) => duree(Math.abs(t[a] - t[b])), sens = (a: number) => (a < 0 ? "avant" : "après"), soixante = Math.abs(t[l] - heures(T.soiree)[l]) === 40 ? " Attention : une heure, c'est 60 minutes, pas 100." : "";
    if (l === "A") return `Sur ta frise, « Attends… » est à ${e("A", "P")} de « Pourquoi… » et à ${e("A", "R")} de « Rien… ». Au milieu, ce serait la même durée des deux côtés.`;
    if (l === "E" && t.E === t.L + 2 * T.soiree.apres) return "Pour « Est-ce que… », la durée se compte à partir de « Rien de tout ça… », pas à partir de « Le groupe… ».";
    if (l === "E") return `Sur ta frise, il y a ${e("R", "L")} entre « Rien… » et « Le groupe… », et ${e("R", "E")} entre « Rien… » et « Est-ce que… ». Ce n'est pas le double.`;
    return t[l] === t.R ? `« ${COURTS[l].replace("…", "")}… » ne peut pas être à la même heure que « Rien de tout ça… ».` : `Sur ta frise, « ${COURTS[l]} » est ${e(l, "R")} ${sens(t[l] - t.R)} « Rien de tout ça… ». Ce n'est pas ce que dit le papier.${soixante}`;
  },
  passe: () => "Mot de passe refusé. Lis la première lettre de chaque message, dans l'ordre de la soirée.",
  micro: (n: number, z: readonly number[], T: Tirage) => `À la seconde ${n}, ${z.map((i) => ZONES[i]).join(" et ")} : voyant éteint. ${n} n'est pas dans la table de ${z.map((i) => T.micro[i]).join(", ni dans celle de ")}.`,
};
export const recouvert = "Plus aucun son. Le Silence recouvre tout. Respire, puis reprends l'énigme : les nombres n'ont pas changé.";
export const ZONES = ["la cour", "les couloirs", "les salles"] as const;

export function indices(T: Tirage): Partial<Record<Etape, readonly string[]>> {
  const r = T.plan.regles, d = r.find((x) => x.g === "double") as { a: string; b: string }, f = r.find((x) => x.g === "devant") as { a: string; b: string };
  return {
    classe: ["Commence par les élèves dont la place dépend d'un autre.", `${f.a} est juste devant ${f.b}. À quelles tables peuvent-ils être, tous les deux ?`, `Essaie ${d.b} aux tables 1, 2, puis 3. Où irait ${d.a} à chaque fois ?`],
    casier: ["Avance, puis recule, en partant toujours de l'endroit où tu t'es arrêté.", "Que se passe-t-il quand tu recules plus loin que 0 ?", "Juste avant 0, il y a 39. Continue de reculer à partir de là."],
    cantine: ["Relis la liste au mur, même ce qui est rayé. Combien êtes-vous en tout ?", "Oublie d'abord les carafes. Cherche toutes les façons d'asseoir tout le monde : il y en a plusieurs.", "Pour chaque façon, compte les carafes. Une seule utilise tout ce que le chef a préparé."],
    gymnase: ["Trois élèves sont debout sur le terrain. Approche-toi de chacun et pose-lui la question.", "Tous les endroits à la même distance d'une personne forment un cercle autour d'elle. C'est ce que trace le compas.", "Trouve d'abord la distance de chaque témoin, en mètres. La clé est là où les trois cercles se croisent."],
    cdi: ["Une seule heure est donnée. Pars d'elle.", "Une heure, c'est 60 minutes. Recule ou avance en deux petites étapes.", "Pour le milieu, cherche la durée totale, puis partage-la en deux."],
    micro: ["Écris les secondes où s'allume le voyant le plus lent.", "Dans ta liste, lesquelles sont aussi dans la table d'un deuxième voyant ?", "Garde la première qui va avec les trois voyants."],
    chaise: ["Quelque chose ne va pas au fond de la classe.", "Approche-toi de la chaise renversée.", "Vise-la, puis maintiens le geste jusqu'à ce qu'elle soit debout."],
    couloir: ["Cherche la lumière, dans le couloir.", "Une feuille est scotchée sur un casier, à droite.", "Approche-toi, puis maintiens le geste jusqu'à ce qu'elle se décolle."],
    plateau: ["Quelqu'un mange loin des autres.", "Son plateau est sous la lampe, au fond à droite.", "Prends-le, puis pose-le à la table éclairée, avec les autres."],
    panier: ["Le panier est trop haut pour toi.", "La manivelle est dans la réserve, contre le mur.", "Prends-la, va au boîtier rouge à gauche du panier, puis tourne sans lâcher."],
    epaule: ["Ils te tournent tous le dos, dans le hall.", "L'un d'eux est au milieu, dans la lumière.", "Approche-toi, et garde la main sur son épaule."],
    marche: ["Le Silence recule quand on parle.", "Avance vers lui, au bout du hall.", "Continue : tu ne peux pas perdre."],
    message: ["Aucun message ne fait perdre. Essaie.", "Lis la réponse de Noé. De quoi a-t-il besoin ?", "Dis-lui que tu as vu, et qu'il n'est pas seul."],
    matin: ["Le jour est levé. Sors dans la cour.", "Noé est devant la grille, au bout de l'allée.", "Va jusqu'à lui."],
  };
}

/* ── Boîtes d'aide, comme au début d'un jeu ── */
export interface Aide { titre: string; clavier: string; doigt?: string }
export const aides: Record<string, Aide> = {
  bouger: { titre: "Se déplacer", clavier: "<kbd>Z</kbd><kbd>Q</kbd><kbd>S</kbd><kbd>D</kbd> ou les flèches pour marcher, la souris pour regarder.", doigt: "Pouce gauche pour marcher, pouce droit pour regarder." },
  but: { titre: "Une place est vide dans ta classe", clavier: "Souviens-toi de qui s'y assoit. L'inconnu t'aide par messages. Approche-toi du tableau, vise-le, puis appuie sur <kbd>E</kbd> ou clique.", doigt: "Souviens-toi de qui s'y assoit. L'inconnu t'aide par messages. Approche-toi du tableau, puis touche le bouton qui apparaît." },
  plan: { titre: "Le plan de classe", clavier: "Fais glisser chaque prénom sur une table, ou clique un prénom puis une table. Les cinq phrases sont écrites à droite.", doigt: "Fais glisser chaque prénom sur une table, ou touche un prénom puis une table. Les cinq phrases sont écrites à droite." },
  geste: { titre: "Quelque chose ne va pas ici", clavier: "Approche-toi, puis garde <kbd>E</kbd> ou le clic enfoncé jusqu'au bout. Quand personne ne réagit, le Silence, une grande forme grise, s'approche.", doigt: "Approche-toi, puis garde le doigt sur le bouton jusqu'au bout. Quand personne ne réagit, le Silence, une grande forme grise, s'approche." },
  sons: { titre: "Écoute : la pluie s'est arrêtée", clavier: "Quand il n'y aura plus aucun son, le Silence sera là. Un geste ou une bonne réponse fait revenir les sons." },
  telephone: { titre: "Ton téléphone garde tout", clavier: "Appuie sur <kbd>T</kbd> : il garde les papiers, les messages, un brouillon pour tes calculs et trois indices par énigme.", doigt: "Touche « Téléphone » : il garde les papiers, les messages, un brouillon pour tes calculs et trois indices par énigme." },
  couleur: { titre: "Les couleurs reviennent", clavier: "Les élèves gris ont vu ce qui arrivait à Noé, et n'ont rien dit. Quand tu agis, l'un d'eux retrouve son visage, et le collège retrouve un peu de ses couleurs." },
  casier: { titre: "Trois arrêts à trouver", clavier: "Suis le mot de Noé dans ta tête ou sur ton brouillon. À chaque fois que tu t'arrêtes, tu tombes sur un nombre du cadran : règle-le sur la molette de cet arrêt.", doigt: "Suis le mot de Noé dans ta tête ou sur ton brouillon. À chaque fois que tu t'arrêtes, tu tombes sur un nombre du cadran : règle-le sur la molette de cet arrêt." },
  tables: { titre: "Des tables de 4, 6 ou 8", clavier: "Clique une table pour changer son nombre de places. Les ronds bleus au milieu sont ses carafes d'eau. Quand tout va avec la liste, appelle les élèves.", doigt: "Touche une table pour changer son nombre de places. Les ronds bleus au milieu sont ses carafes d'eau. Quand tout va avec la liste, appelle les élèves." },
  terrain: { titre: "Où est tombée la clé ?", clavier: "Clique un témoin, puis règle son compas : le cercle montre tous les endroits à cette distance de lui. Clique ensuite sur le quadrillage pour poser ta croix.", doigt: "Touche un témoin, puis règle son compas : le cercle montre tous les endroits à cette distance de lui. Touche ensuite le quadrillage pour poser ta croix." },
  frise: { titre: "La frise de la soirée", clavier: "Fais glisser chaque bande sur la bonne heure. Au clavier : les flèches déplacent la bande choisie.", doigt: "Fais glisser chaque bande sur la bonne heure, ou choisis une bande et sers-toi des flèches." },
  micro: { titre: "Trois voyants viennent de s'allumer ensemble", clavier: "Chacun se rallume à son rythme, écrit dessous. Règle le bouton sur la prochaine seconde où les trois s'allumeront en même temps." },
  marche: { titre: "Avance vers lui", clavier: "Cette fois, on ne fuit pas. Marche vers le Silence : à chaque pas, tout le collège entend un des messages que tu n'avais pas envoyés à Noé." },
};

/* ── Les papiers ── */
export interface Papier { titre: string; html: string; genre?: "manuscrit" | "machine" | "photo" | "violet" | "carton" | "feuille-vieille" }
export type NomPapier = "plan" | "mot" | "casier" | "liste" | "gardien" | "temoins" | "carnet" | "brouillons" | "notice";
export const NOMS_LISTE = ["Aya", "Hugo", "Lina", "Sacha", "Yanis", "Zoé"];
export function papier(n: NomPapier, T: Tirage): Papier {
  switch (n) {
    case "plan": return { titre: "Plan de classe, B12", html: `<p>Premier rang : tables 1, 2, 3. Juste derrière : tables 4, 5, 6.</p><ul>${T.plan.regles.map((r) => `<li>${phrase(r)}</li>`).join("")}</ul>`, genre: "machine" };
    case "mot": return { titre: "Un vieux mot de Noé, en 6e", html: `<p>Le code de mon casier, si un jour j'oublie.</p><p class="gros">Pars de 0.<br>Avance de ${T.cadran.a}.<br>Recule de ${T.cadran.b}.<br>Avance de ${T.cadran.c}.</p><p>Note chaque nombre où tu t'arrêtes. Le cadran va de 0 à 39 : après 39, on retombe sur 0.</p>`, genre: "manuscrit" };
    case "casier": return { titre: "La BD de Noé", html: `<img id="img-bd" src="chaise/bd.webp" alt="Une bande dessinée au crayon : deux élèves avec des capes traversent la cour du collège, côte à côte"><p>Les deux héros, c'est lui et toi.</p>`, genre: "photo" };
    case "liste": return { titre: "Cantine : la liste au mur", html: `<p class="gros">Aujourd'hui : ${T.cantine.eleves - 1} élèves</p><p><s>+ 1 : Noé</s></p><p>${T.cantine.tables} tables, de ${PLACES[0]}, ${PLACES[1]} ou ${PLACES[2]} places.</p><p><b>Tout le monde assis, aucune chaise vide.</b></p><p>Eau : ${CARAFES[0]} carafe pour une table de 4, ${CARAFES[1]} pour une table de 6 ou de 8.</p><p><b>${T.cantine.carafes} carafes prêtes, toutes à poser.</b> Le chef</p>`, genre: "feuille-vieille" };
    case "gardien": return { titre: "Mot du gardien", html: `<p>La clé de la réserve (la pièce où l'on range le matériel) est tombée quelque part sur le terrain. Dans le noir, je ne la retrouve pas.</p><p class="gros">Trois élèves étaient là : Aya, Hugo et Sacha.</p><p>Ils n'ont rien voulu me dire. Demande-leur, toi. Puis cherche l'endroit sur le plan, de l'autre côté de la porte.</p>`, genre: "manuscrit" };
    case "temoins": return { titre: "Ce que disent les témoins", html: `<ul>${TEMOINS.map((n, i) => `<li data-t="${i}"><b>${n}</b> : ${temoignage(T.temoins, i)}</li>`).join("")}</ul>`, genre: "manuscrit" };
    case "carnet": return { titre: "Le carnet de Noé", html: `<p>Des dessins, partout. Le gymnase vu d'en haut. Le chat du voisin. Ta vieille trousse.</p><p class="gros">À la dernière page : une classe entière, dessinée au crayon. 28 élèves. Il n'a oublié personne.</p>`, genre: "carton" };
    case "brouillons": return { titre: "Cinq messages jamais envoyés", html: `<ul>${T.soiree.melange.map((l) => `<li><b>« ${BROUILLONS[l]} »</b><br>${regleHeure(l, T)}</li>`).join("")}</ul>`, genre: "machine" };
    case "notice": return { titre: "Notice du micro", html: `<p>Chaque voyant montre quand sa zone écoute.</p><ul>${T.micro.map((s, i) => `<li>${ZONES[i]} : toutes les <b>${s} secondes</b></li>`).join("")}</ul><p>Les trois viennent de s'allumer ensemble. Règle le bouton, de 1 à 99, sur la prochaine seconde où ils s'allumeront tous les trois.</p>`, genre: "machine" };
  }
}

/* ── À la fin : les solutions expliquées, si l'élève veut les revoir ── */
export function bilan(T: Tirage): { titre: string; html: string }[] {
  const [x, y, z] = arrets(T.cadran), k = bonnesTables(T.cantine)[0]!, c = T.cantine, h = heures(T.soiree), p = T.plan, m = ppcm(T.micro), d = distances(T.temoins), t = T.temoins;
  return [
    { titre: "Le plan de classe", html: `${[...PRENOMS].sort((a, b) => p.places[a] - p.places[b]).map((n) => `${n} : table ${p.places[n]}`).join(", ")}. La table <b>${p.vide}</b> reste vide : c'est celle de Noé.` },
    { titre: "Le cadran du casier", html: `De 0, on avance de ${T.cadran.a} : <b>${x}</b>. On recule de ${T.cadran.b} en repassant par 0 : <b>${y}</b>. On avance de ${T.cadran.c} : <b>${z}</b>.` },
    { titre: "Les tables de la cantine", html: `Vous êtes <b>${c.eleves}</b>, avec le nom rayé. Avec ${c.eleves - 1}, c'était impossible : 4, 6 et 8 sont pairs, donc le nombre de places l'est toujours. Il y a plusieurs façons de faire ${c.eleves} places avec ${c.tables} tables, mais une seule prend ${c.carafes} carafes : ${["de 4", "de 6", "de 8"].map((x, i) => (k[i] ? `<b>${k[i]} table${k[i]! > 1 ? "s" : ""} ${x}</b>` : "")).filter(Boolean).join(", ")}.` },
    { titre: "Les trois témoins", html: `Aya est à ${d[0]} m de la clé, Hugo à ${d[1]} m, Sacha à ${d[2]} m. Les cercles d'Aya et de Hugo se croisent à deux endroits ; celui de Sacha n'en garde qu'un. On peut le vérifier avec le théorème de Pythagore : de la clé à Aya, il y a ${Math.abs(t.cle[0] - t.ou[0][0])} carreaux d'un côté et ${Math.abs(t.cle[1] - t.ou[0][1])} de l'autre, et ${Math.abs(t.cle[0] - t.ou[0][0])}² + ${Math.abs(t.cle[1] - t.ou[0][1])}² = ${d[0]! ** 2} = ${d[0]}².` },
    { titre: "Les cinq messages", html: `${heure(h.P)}, ${heure(h.A)}, ${heure(h.R)}, ${heure(h.L)}, ${heure(h.E)}. Dans l'ordre, les premières lettres écrivent <b>PARLE</b>.` },
    { titre: "Le micro", html: `On cherche le premier nombre qui est à la fois dans les tables de ${T.micro[0]}, de ${T.micro[1]} et de ${T.micro[2]} : c'est <b>${m}</b>.` },
  ];
}

/** L'écran calme : texte validé avec les ressources officielles (livret « Non au harcèlement » 2026, pages 21 à 25). */
export const CALME = `<p>Cette histoire est inventée. Le harcèlement, lui, existe : ce sont des moqueries, des coups, des messages ou une mise à l'écart qui se répètent.</p>
<p><b>Si tu le vis :</b> ce n'est pas ta faute. Parles-en à un adulte en qui tu as confiance. Si le premier ne t'aide pas, parles-en à un autre.</p>
<p><b>Si tu le vois :</b> ne partage pas, ne commente pas, va vers la personne et préviens un adulte. Ce n'est pas à toi de tout régler.</p>
<p><b>Si tu y as participé :</b> tu peux arrêter aujourd'hui, et en parler toi aussi.</p>`;
export const AIDE_3018 = `<p class="n3018"><a href="tel:3018">3018</a></p><p>Gratuit, anonyme et confidentiel, tous les jours de 9 h à 23 h. Par téléphone, par tchat sur <a href="https://3018.fr" target="_blank" rel="noopener">3018.fr</a> ou sur l'application 3018.</p><p>En danger tout de suite : <a href="tel:17"><b>17</b></a> ou <a href="tel:112"><b>112</b></a>.</p>`;
