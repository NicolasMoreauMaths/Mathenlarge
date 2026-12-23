import { court, fr } from "./maths.ts";
import type { Enigme, Erreur, Figure, Verdict } from "./maths.ts";

// Tous les mots du jeu. Indices : mots simples, sans formule, sans réponse (règles de notes/regles_indices.md).
export const objectifs = {
  avancer: "Avance dans le couloir B",
  mesurer1: "Mesure le lapin, la silhouette et la distance de la lampe à la porte",
  lapin: "Place le lapin pour que son ombre remplisse la silhouette",
  trou: "Traverse le couloir effondré en sautant de bloc en bloc",
  salle: "Va voir l'écran de surveillance, à gauche",
  regle: "Lis la hauteur de l'ombre sur la règle, à côté de la vitre",
  grille: "Avec la roue, ouvre la grille juste à la hauteur de la créature",
  sortie: "Va à la porte SORTIE avec le chat",
} as const;
export type Etape = keyof typeof objectifs;

export const lina = {
  debut: ["Allô ? C'est Lina, je suis dehors, devant la grille. Le collège a fermé sans toi !", "Il reste une sortie, au bout du couloir B. Garde le talkie-walkie, je reste avec toi."],
  passage: ["Tu as vu passer quelque chose ? Le gardien est parti depuis une heure…"],
  hall: ["Une porte sans poignée, avec une silhouette de lapin dessus… Je crois qu'elle s'ouvre avec une ombre.", "Il y a un vieux lapin en peluche et une lampe. Mesure tout ce que tu peux !"],
  pret: ["Tu as toutes les longueurs. Plus le lapin est près de la lampe, plus son ombre est grande. À toi de trouver la bonne distance !"],
  lapinBon: ["Pile dans la silhouette ! La porte s'ouvre !"],
  trou: ["Euh… il n'y a plus de sol. Saute de bloc en bloc, et ne regarde pas en bas."],
  chute: ["Aïe ! Ça va ? Prends ton élan et saute au dernier moment."],
  secours: ["Attends, j'ai trouvé un levier dehors… Voilà, des planches !"],
  salle: ["C'est quoi, ce grondement ?", "Il y a une ombre derrière la vitre. Elle est énorme ! Regarde l'écran de surveillance."],
  ecran: ["La créature est tout près de la lampe. Et c'est elle qui a le badge de sortie…"],
  regle: ["Attends. Si elle est tout près de la lampe, son ombre est bien plus grande qu'elle. Quelle taille fait-elle, en vrai ?", "Tourne la roue pour ouvrir la grille juste à sa hauteur. Surtout pas plus haut : on ne sait pas ce qu'il y a d'autre là-dedans."],
  chat: ["Un CHAT ? Tout ça pour un chat !", "C'est Pixel, le chat du gardien. Il a le badge autour du cou. Filez, tous les deux !"],
  fin: ["Je vous vois ! Trop mignon, le chat.", "Et derrière toi, c'est qui ? La personne qui fait coucou ?"],
} as const;

const GRAND_1 = "L'ombre est trop petite : le lapin est trop loin de la lampe.", PETIT_1 = "L'ombre est trop grande : le lapin est trop près de la lampe.";
/** Ce que Lina répond après un essai raté : d'abord ce qui se voit, puis une question. */
export function retour(e: Enigme, r: Erreur, v: Verdict): string[] {
  const vu = e === "lapin" ? (v === "grand" ? GRAND_1 : PETIT_1) : v === "petit" ? "Elle voudrait passer, mais la grille est trop basse." : "Trop haut ! Quelque chose de plus grand approchait… La grille est retombée toute seule.";
  const aide: Record<Erreur, string> = {
    morceau: e === "lapin" ? "As-tu compté la distance depuis la porte ? Sur ton dessin, regarde où commence la longueur que tu cherches." : "Sur ton dessin, où commence le grand triangle, et où finit-il ?",
    ajout: "Dans le théorème de Thalès, on compare des quotients. Est-ce que ton calcul part d'une égalité de quotients ?",
    inverse: "Vérifie quel triangle tu as mis en haut dans tes quotients.",
    sansCalcul: "Ça, c'est la hauteur de l'ombre. La créature est-elle aussi grande que son ombre ?",
    presque: "Tu y es presque ! Refais le calcul avec les nombres exacts de ton ardoise.",
    inconnue: "Reprends ton ardoise : quelles longueurs vont ensemble ?",
  };
  return [`${vu} ${aide[r]}`];
}
export const nouveau = "Les mesures ont changé ! La correction est sur ton ardoise : sers-t'en pour les nouveaux nombres.";

export const indices: Record<Enigme, readonly string[]> = {
  lapin: ["Le lapin et la porte sont tous les deux verticaux. Que sais-tu alors des droites (MN) et (BC) ?", "Il y a un petit triangle et un grand triangle dans ton dessin. Quel point ont-ils en commun ?", "Écris les trois quotients de Thalès, avec les côtés du grand triangle en haut. Garde celui où se trouve la longueur cherchée, et celui dont tu connais les deux longueurs."],
  grille: ["C'est la même figure que pour le lapin. Cette fois, quelle longueur ne connais-tu pas ?", "Sur l'écran, compte les carreaux à partir de la lampe : jusqu'à la créature, puis jusqu'à la vitre.", "Écris les trois quotients de Thalès, avec les côtés du grand triangle en haut. Garde celui de la hauteur cherchée, et celui dont tu connais les deux longueurs."],
};

const fraction = (h: string, b: string) => `<span class="frac"><span>${h}</span><span>${b}</span></span>`;
/** Correction rédigée comme dans la leçon : On a / Or / Donc, grand triangle en haut. */
export function redaction(e: Enigme, f: Figure): string {
  const lapin = e === "lapin";
  return `<p><b>On a :</b> A, M, B alignés<br>A, N, C alignés<br>(MN) et (BC) sont perpendiculaires au sol (AB), donc (MN) est parallèle à (BC).</p>
    <p><b>Or :</b> d'après le théorème de Thalès</p>
    <p class="suite">${fraction("AB", "AM")} = ${fraction("AC", "AN")} = ${fraction("BC", "MN")}</p>
    <p class="suite">${lapin ? `${fraction(court(f.AB), "AM")} = ${fraction(court(f.BC), court(f.MN))}` : `${fraction(court(f.AB), court(f.AM))} = ${fraction(court(f.BC), "MN")}`}</p>
    <p class="suite">${lapin ? `AM = ${court(f.AB)} × ${court(f.MN)} ÷ ${court(f.BC)} = ${court(f.AM)} m` : `MN = ${court(f.BC)} × ${court(f.AM)} ÷ ${court(f.AB)} = ${court(f.MN)} m`}</p>
    <p><b>Donc :</b> ${lapin ? `le lapin doit être à <b>${court(f.AM)} m</b> de la lampe.` : `la créature mesure <b>${court(f.MN)} m</b>, soit ${fr(f.MN * 100, 0)} cm.`}</p>`;
}

export type Connues = Partial<Record<"AB" | "AM" | "MN" | "BC", string>>;
/** Le dessin de l'ardoise : la lampe à droite, l'ombre à gauche. Les longueurs s'écrivent au fur et à mesure. */
export function croquis(e: Enigme, k: Connues, couleurs: boolean): string {
  const A = [306, 158], B = [66, 158], C = [66, 30], M = [226, 158], N = [226, 115.3], p = (...q: number[][]) => q.map((x) => x.join(" ")).join("L"), inconnue = e === "lapin" ? "AM" : "MN";
  const mot = (x: number, y: number, t: string, a = "middle", c = "#fff") => `<text x="${x}" y="${y}" text-anchor="${a}" fill="${c}" stroke="none">${t}</text>`, valeur = (n: keyof Connues) => (n === inconnue ? "?" : k[n]), teinte = (n: string) => (n === inconnue ? "#ffc928" : "#fff");
  const cote = (x1: number, x2: number, y: number, n: keyof Connues) => (valeur(n) ? `<path d="M${x1} ${y}H${x2}M${x1} ${y - 5}v10M${x2} ${y - 5}v10" stroke="${teinte(n)}" stroke-width="1.6"/>${mot((x1 + x2) / 2, y + 17, valeur(n)!, "middle", teinte(n))}` : "");
  const nom = e === "lapin" ? "le lapin" : "la créature";
  return `<svg viewBox="0 8 340 214" role="img" aria-label="Dessin : A la lampe au sol, M le pied et N le sommet de ${nom}, B le bas et C le haut de l'ombre"><g fill="none" stroke="#aeb9ff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
    <path d="M20 158H326" stroke="#6f79b8"/><path d="M${p(B, C)}"/><path d="M${p(A, C)}" stroke="#ffe08a" stroke-dasharray="1 6"/><path d="M${p(M, N)}" stroke-width="4"/><circle cx="306" cy="158" r="5" fill="#ffe08a" stroke="none"/>
    ${couleurs ? `<path d="M${p(A, B, C)}Z" stroke="#ff7d7d" stroke-width="3.4"/><path d="M${p(A, M, N)}Z" stroke="#5dffa0" stroke-width="3.4" fill="rgba(93,255,160,.18)"/>` : ""}${cote(M[0]!, A[0]!, 176, "AM")}${cote(B[0]!, A[0]!, 200, "AB")}</g>
    <g font-size="16" font-weight="800">${mot(66, 24, "C")}${mot(52, 154, "B", "end")}${mot(318, 154, "A", "start")}${mot(236, 152, "M", "start")}${mot(228, 109, "N", "start")}${valeur("BC") ? mot(56, 98, valeur("BC")!, "end", teinte("BC")) : ""}${valeur("MN") ? mot(218, 143, valeur("MN")!, "end", teinte("MN")) : ""}</g></svg>`;
}
