import { heure } from "../enigmes.ts";
import { arrets, codes, grandes, heures, phrase, ppcm, PRENOMS } from "./enigmes.ts";
import type { Etape, Lettre, Tirage } from "./enigmes.ts";

// Tous les mots de « La chaise vide ». Le scénario a été validé tel quel : ne pas changer les phrases de Noé, de l'inconnu et de l'écran calme sans accord.
export const objectifs: Record<Etape, string> = {
  classe: "Au tableau, remets les cinq prénoms à leur place",
  chaise: "Une chaise est par terre. Agis.",
  couloir: "Dans le couloir, il y a une feuille sur un casier. Agis.",
  casier: "Ouvre le casier de Noé avec son vieux mot",
  cantine: "À la cantine, trouve une place pour tout le monde",
  plateau: "Un plateau est resté tout seul. Agis.",
  gymnase: "Au gymnase, trouve le code de la réserve",
  panier: "Le sac de Noé est en haut du panier. Agis.",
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
  debut: [M("C'est qui ?"), I("Quelqu'un que tu connais bien."), I("Regarde la photo. Il manque presque quelqu'un."), M("C'est Noé. Il n'est pas venu depuis lundi."), I("Tu te rappelles où il s'assoit ? Personne d'autre ne s'en souvient.")],
  chaise: [I("La table vide, c'est la sienne. Et sa chaise ?")],
  vu: [I("Tu as vu, non ?")],
  couloir: [I("Tu l'as relevée. Personne ne l'avait fait."), I("Sors dans le couloir. Son casier est à droite.")],
  feuille: [I("Tout le monde est passé devant."), M("Moi aussi ?"), { de: "inconnu", t: "", rien: true }],
  casier: [M("Il m'avait donné son code. On était amis."), I("Vous l'êtes peut-être encore."), I("Prends sa carte. La cantine est dans le hall, à gauche.")],
  cantine: [I("Il disait qu'il préférait manger seul."), M("C'était vrai ?"), I("Tu ne lui as pas demandé.")],
  plateau: [I("28. Personne n'est oublié. Il reste un plateau tout seul.")],
  cle: [I("La clé du gymnase. C'est la porte au fond de la cantine.")],
  gymnase: [M("Il a cherché son sac pendant une heure. J'ai dit que je ne savais pas."), I("Tu savais."), M("J'avais peur que ça tombe sur moi."), I("Je sais. C'est normal d'avoir peur. Lui, il était seul avec la sienne.")],
  panier: [I("La manivelle ! Elle fait descendre le panier.")],
  sac: [I("Son carnet, et sa carte du CDI. Le CDI est en face de la cantine, de l'autre côté du hall.")],
  cdi: [I("Ces messages ont tous été écrits le même soir. Remets la soirée dans l'ordre.")],
  revelation: [M("C'est moi qui les ai écrits."), I("Oui."), M("Alors toi, tu es qui ?")],
  moi: [I("Tu n'as pas commencé. Tu n'as pas ri. Mais tu as vu."), I("Il n'est pas trop tard. Il est en ligne.")],
  micro: [I("Le micro de l'accueil parle à tout le collège. Fais-toi entendre.")],
  message: [I("Il reste une chose à faire. Écris-lui, pour de vrai.")],
  fin: [N("Tout n'est pas réglé. Mais on s'en occupe, et je ne mange plus seul.")],
} satisfies Record<string, readonly Sms[]>;

/** Les quatre messages possibles à Noé. Aucun ne fait perdre. */
export const CHOIX: readonly { t: string; noe: readonly string[]; compris: string }[] = [
  { t: "Ça va ?", noe: ["Oui oui."], compris: "Il ne sait pas que tu as vu. Dis-le-lui." },
  { t: "Dis-moi qui a fait ça, je m'en occupe.", noe: ["Non, s'il te plaît. Ce sera pire après."], compris: "On ne règle pas ça seul, ni par la force." },
  { t: "Raconte-moi. Je te promets de ne le dire à personne.", noe: ["Alors rien ne va changer."], compris: "On ne promet pas de garder ce secret : il faut un adulte pour que ça s'arrête." },
  { t: "J'ai vu ce qui se passe. Ce n'est pas ta faute. On va en parler à quelqu'un, ensemble ?", noe: ["…", "OK. Demain, 8 h, devant la grille ?"], compris: "" },
];

/** Les cinq brouillons, dans l'ordre de la soirée. */
export const BROUILLONS: Record<Lettre, string> = { P: "Pourquoi tu n'es pas venu aujourd'hui ?", A: "Attends, je ne savais pas que ça durait depuis si longtemps.", R: "Rien de tout ça n'est ta faute.", L: "Le groupe, c'était nul. J'aurais dû le dire.", E: "Est-ce que je peux m'asseoir avec toi demain ?" };
export const COURTS: Record<Lettre, string> = { P: "Pourquoi…", A: "Attends…", R: "Rien de tout ça…", L: "Le groupe…", E: "Est-ce que…" };
export const duree = (m: number) => (m < 60 ? `${m} minutes` : m % 60 ? `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, "0")}` : `${m / 60} h`);
export function regleHeure(l: Lettre, T: Tirage): string {
  const s = T.soiree; switch (l) { case "P": return `écrit ${duree(s.avant)} avant « Rien de tout ça… »`; case "A": return "écrit pile au milieu, entre « Pourquoi… » et « Rien de tout ça… »"; case "R": return `écrit à ${heure(s.r)}`; case "L": return `écrit ${duree(s.apres)} après « Rien de tout ça… »`; case "E": return "écrit après « Rien de tout ça… », avec une attente deux fois plus longue que pour « Le groupe… »"; }
}

/** Après une erreur : ce qui se voit d'abord, une question ensuite. */
export const ratees: Record<string, string> = {
  plan: "Un prénom n'est pas à sa place. As-tu relu les cinq phrases une par une ?",
  casier: "Le casier reste fermé. À chaque étape, repars-tu du nombre trouvé juste avant ?",
  cantineTrop: "Une chaise reste vide. As-tu compté tout le monde ?",
  cantinePeu: "Quelqu'un reste debout. As-tu compté tout le monde ?",
  score: "La réserve reste fermée. Ton code respecte-t-il aussi le mot du gardien ?",
  brouillons: "Une bande n'est pas à la bonne heure. Avant ou après « Rien de tout ça… » ?",
  passe: "Mot de passe refusé. Lis la première lettre de chaque message, dans l'ordre de la soirée.",
  micro: "Une zone n'a rien entendu. Laquelle n'était pas allumée ?",
};
export const recouvert = "Plus aucun son. Le Silence recouvre tout. Respire, puis reprends l'énigme : les nombres n'ont pas changé.";
export const ZONES = ["la cour", "les couloirs", "les salles"] as const;

export function indices(T: Tirage): Partial<Record<Etape, readonly string[]>> {
  const r = T.plan.regles, d = r.find((x) => x.g === "double") as { a: string; b: string }, f = r.find((x) => x.g === "devant") as { a: string; b: string };
  return {
    classe: ["Commence par les élèves dont la place dépend d'un autre.", `${f.a} est juste devant ${f.b}. À quelles tables peuvent-ils être, tous les deux ?`, `Essaie ${d.b} aux tables 1, 2, puis 3. Où irait ${d.a} à chaque fois ?`],
    casier: ["Avance, puis recule, en partant toujours de l'endroit où tu t'es arrêté.", "Que se passe-t-il quand tu recules plus loin que 0 ?", "Juste avant 0, il y a 39. Continue de reculer à partir de là."],
    cantine: ["Commence avec des petites tables partout. Combien d'élèves sont assis ?", "Combien de places gagnes-tu quand une petite table devient grande ?", "Relis la liste au mur, même ce qui est rayé."],
    gymnase: ["Dessine un 8 avec ses sept traits, puis efface les deux traits cassés.", "Fais pareil avec les autres chiffres. Lesquels se ressemblent ?", "Écris tous les codes possibles. Comment reconnaît-on un nombre divisible par 3 ?"],
    cdi: ["Une seule heure est donnée. Pars d'elle.", "Une heure, c'est 60 minutes. Recule ou avance en deux petites étapes.", "Pour le milieu, cherche la durée totale, puis partage-la en deux."],
    micro: ["Écris les secondes où s'allume le voyant des salles.", "Dans ta liste, lesquelles vont aussi avec les couloirs ?", "Garde la première qui va avec les trois voyants."],
    chaise: ["Quelque chose ne va pas au fond de la classe.", "Approche-toi de la chaise renversée.", "Vise-la, puis relève-la."],
    couloir: ["Cherche la lumière, dans le couloir.", "Une feuille est scotchée sur un casier, à droite.", "Approche-toi, puis arrache-la."],
    plateau: ["Quelqu'un mange loin des autres.", "Son plateau est sous la lampe, au fond à droite.", "Prends-le, puis pose-le à la grande table du milieu."],
    panier: ["Le panier est trop haut pour toi.", "La manivelle est dans la réserve, contre le mur.", "Prends-la, puis tourne-la sous le panier."],
    epaule: ["Ils te tournent tous le dos, dans le hall.", "L'un d'eux est au milieu, dans la lumière.", "Approche-toi de lui, puis pose la main sur son épaule."],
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
  geste: { titre: "Quelque chose ne va pas dans cette scène", clavier: "Approche-toi de ce qui ne va pas : quand tu le regardes de près, le geste possible s'affiche." },
  sons: { titre: "Écoute : la pluie s'est arrêtée", clavier: "Quand il n'y aura plus aucun son, il sera là. Un geste ou une bonne réponse fait revenir les sons." },
  telephone: { titre: "Ton téléphone garde tout", clavier: "Appuie sur <kbd>T</kbd> : il garde les papiers, les messages, un brouillon pour tes calculs et trois indices par énigme.", doigt: "Touche « Téléphone » : il garde les papiers, les messages, un brouillon pour tes calculs et trois indices par énigme." },
  couleur: { titre: "Les couleurs reviennent", clavier: "Quand quelqu'un agit, un Muet retrouve son visage. Et le collège retrouve ses couleurs, un morceau à la fois." },
  casier: { titre: "Un cadran rouillé", clavier: "Il ne tourne plus. Trouve les trois nombres dans ta tête ou sur ton brouillon, puis règle les trois molettes avec les flèches.", doigt: "Il ne tourne plus. Trouve les trois nombres dans ta tête ou sur ton brouillon, puis règle les trois molettes avec les flèches." },
  tables: { titre: "Des tables de 4 ou de 6", clavier: "Clique le levier d'une table pour changer son nombre de places. Quand tout le monde a une chaise, appelle les élèves.", doigt: "Touche le levier d'une table pour changer son nombre de places. Quand tout le monde a une chaise, appelle les élèves." },
  score: { titre: "La réserve", clavier: "C'est la petite pièce où l'on range le matériel de sport. Son code est affiché sur le tableau des scores, mais il est abîmé." },
  frise: { titre: "La frise de la soirée", clavier: "Fais glisser chaque bande sur la bonne heure. Au clavier : les flèches déplacent la bande choisie.", doigt: "Fais glisser chaque bande sur la bonne heure, ou choisis une bande et sers-toi des flèches." },
  micro: { titre: "Trois voyants viennent de s'allumer ensemble", clavier: "Chacun se rallume à son rythme, écrit dessous. Règle le bouton sur la prochaine seconde où les trois s'allumeront en même temps." },
  marche: { titre: "Avance vers lui", clavier: "Cette fois, on ne fuit pas. Marche vers le Silence : à chaque pas, le collège t'entend." },
};

/* ── Les papiers ── */
export interface Papier { titre: string; html: string; genre?: "manuscrit" | "machine" | "photo" | "violet" | "carton" | "feuille-vieille" }
export type NomPapier = "plan" | "mot" | "casier" | "liste" | "gardien" | "carnet" | "brouillons" | "notice";
export const NOMS_LISTE = ["Aya", "Hugo", "Lina", "Sacha", "Yanis", "Zoé"];
export function papier(n: NomPapier, T: Tirage): Papier {
  switch (n) {
    case "plan": return { titre: "Plan de classe, B12", html: `<p>Premier rang : tables 1, 2, 3. Juste derrière : tables 4, 5, 6.</p><ul>${T.plan.regles.map((r) => `<li>${phrase(r)}</li>`).join("")}</ul>`, genre: "machine" };
    case "mot": return { titre: "Un vieux mot de Noé, en 6e", html: `<p>Le code de mon casier, si un jour j'oublie.</p><p class="gros">Pars de 0.<br>Avance de ${T.cadran.a}.<br>Recule de ${T.cadran.b}.<br>Avance de ${T.cadran.c}.</p><p>Note chaque nombre où tu t'arrêtes. Le cadran va de 0 à 39 : après 39, on retombe sur 0.</p>`, genre: "manuscrit" };
    case "casier": return { titre: "La BD de Noé", html: `<img id="img-bd" src="chaise/bd.webp" alt="Une bande dessinée au crayon : deux élèves avec des capes traversent la cour du collège, côte à côte"><p>Les deux héros, c'est lui et toi.</p>`, genre: "photo" };
    case "liste": return { titre: "Cantine : la liste au mur", html: `<p class="gros">Aujourd'hui : ${T.cantine.eleves - 1} élèves</p><p><s>+ 1 : Noé</s></p><p>${T.cantine.tables} tables, de 4 ou 6 places chacune.</p><p><b>Tout le monde assis, aucune chaise vide.</b> Le chef</p>`, genre: "feuille-vieille" };
    case "gardien": return { titre: "Mot du gardien", html: `<p>Le code de la réserve est affiché sur le tableau des scores. Mais le tableau est abîmé.</p><p class="gros">Sur chaque chiffre, les deux petits traits verticaux du haut ne s'allument plus.</p><p class="gros">Le code est divisible par 3.</p>`, genre: "manuscrit" };
    case "carnet": return { titre: "Le carnet de Noé", html: `<p>Des dessins, partout. Le gymnase vu d'en haut. Le chat du voisin. Ta vieille trousse.</p><p class="gros">À la dernière page : une classe entière, dessinée au crayon. 28 élèves. Il n'a oublié personne.</p>`, genre: "carton" };
    case "brouillons": return { titre: "Cinq messages jamais envoyés", html: `<ul>${T.soiree.melange.map((l) => `<li><b>« ${BROUILLONS[l]} »</b><br>${regleHeure(l, T)}</li>`).join("")}</ul>`, genre: "machine" };
    case "notice": return { titre: "Notice du micro", html: `<p>Chaque voyant montre quand sa zone écoute.</p><ul>${T.micro.map((s, i) => `<li>${ZONES[i]} : toutes les <b>${s} secondes</b></li>`).join("")}</ul><p>Les trois viennent de s'allumer ensemble. Règle le bouton, de 1 à 99, sur la prochaine seconde où ils s'allumeront tous les trois.</p>`, genre: "machine" };
  }
}

/* ── À la fin : les solutions expliquées, si l'élève veut les revoir ── */
export function bilan(T: Tirage): { titre: string; html: string }[] {
  const [x, y, z] = arrets(T.cadran), k = grandes(T.cantine)!, c = T.cantine, h = heures(T.soiree), p = T.plan, m = ppcm(T.micro), liste = codes(T.score).sort((a, b) => a - b), j = (t: readonly (string | number)[]) => t.join(", ");
  return [
    { titre: "Le plan de classe", html: `${[...PRENOMS].sort((a, b) => p.places[a] - p.places[b]).map((n) => `${n} : table ${p.places[n]}`).join(", ")}. La table <b>${p.vide}</b> reste vide : c'est celle de Noé.` },
    { titre: "Le cadran du casier", html: `De 0, on avance de ${T.cadran.a} : <b>${x}</b>. On recule de ${T.cadran.b} en repassant par 0 : <b>${y}</b>. On avance de ${T.cadran.c} : <b>${z}</b>.` },
    { titre: "Les tables de la cantine", html: `Ils sont <b>${c.eleves}</b>, avec le nom rayé. ${c.tables} tables de 4 font ${4 * c.tables} places : il en manque ${c.eleves - 4 * c.tables}. Une grande table en ajoute 2, donc il en faut <b>${k}</b>. Avec ${c.eleves - 1} élèves, c'était impossible : le nombre de places est toujours pair.` },
    { titre: "Le tableau des scores", html: `Les codes possibles : ${j(liste)}. Un nombre est divisible par 3 quand la somme de ses chiffres l'est : il ne reste que <b>${T.score.code.join("")}</b>.` },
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
